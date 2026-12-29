// What falls, what you wear, and the forge.
import { T, Geo, TAU, lerp, rand, ico, pbr } from './gfx.js';
import { landingSound, sfx } from './audio.js';
import * as D from './data.js';
import { DropTable } from './drop_table.js';
import { announceHunt } from './set_hunts.js';
import { applyBuild, syncLeap } from './loadouts.js';
import { wearSuggested, scrapQuote } from './bag_plan.js';
import { deliverDrops, onIsland, pickedUp, reserveDrop } from './hold.js';
import { protectedItem, manualOnly, graft, scrapBag, equipStored, unequip } from './inventory.js';
import { stowDrop } from './gear_copies.js';
import { wanted, readWanted, wantedRules } from './wanted.js';
import { lootRoute } from './loot_pin.js';

function setDropSift(drop, sift) {
  drop.sift = sift;
  if (!sift) drop.pull = 0;
  // A pull may already have moved the drop away from its landing spot.
  const beam = drop.g.userData.beam;
  if (beam) {
    beam.x = drop.x;
    beam.z = drop.z;
    beam.visible = !sift;
  }
}

export const Loot = (Base) =>
  class extends DropTable(Base) {
    drop(e) {
      if (this.practice?.lab || e.again) return;
      if (e.elite) {
        const prize = this.make(Math.random() < 0.06 * Math.sqrt(this.luck()) ? 3 : 2);
        prize.champion = e.kind;
        this.toss(prize, e.x, e.z);
        this.toss(this.make(1), e.x, e.z);
        this.coins(e.x, e.z, 6);
        return;
      }
      if (e.pack === 'boss') return;
      const gift = this.s.kills === 4 && this.s.first;
      if (gift) this.toss(this.make(1, 'sword'), e.x, e.z);
      else if (Math.random() < e.d.drop * Math.min(1.6, this.luck())) this.toss(this.make(), e.x, e.z);
      if (Math.random() < 0.45) this.coins(e.x, e.z, (1 + rand(3)) | 0);
    }
    coins(x, z, n) {
      if (this.practice?.lab) return;
      for (let i = 0; i < n; i++) this.toss({ coin: Math.round(rand(2, 5) * (1 + this.threat * 0.35) * (1 + (this.st.shards || 0))) }, x, z);
    }
    // Pay out boss rolls now. Only the existing animation waits. A fast
    // departure or reload will still find the actual rarest rolls on the ship.
    tossLater(it, x, z, delay) {
      if (this.practice?.lab) return;
      const owner = this.s;
      this.report?.spoils?.note(it);
      const reserved = reserveDrop(owner, it);
      this.after(delay, () => {
        if (!reserved || onIsland(owner, it)) this.toss(it, x, z);
      });
    }
    bankDrops() {
      const sent = deliverDrops(this.s);
      if (!sent) return;
      this.loot = this.loot.filter(l => {
        if (!sent.has(l.it)) return true;
        this.removeDrop(l);
        return false;
      });
      this.save();
    }
    removeDrop(l) {
      l.g.removeFromParent();
      l.g.userData.beam?.off();
    }
    toss(it, x, z) {
      if (this.practice?.lab) return;
      this.report?.spoils?.note(it);
      if (reserveDrop(this.s, it)) this.save();
      const a = rand(TAU),
        r = it.coin ? 0 : it.rarity,
        d = it.coin ? rand(0.6, 2) : rand(1, it.champion ? 1.6 : 2.4),
        q = this.world.clampPos({ x: x + Math.sin(a) * d, z: z + Math.cos(a) * d }, 0.8),
        g = new T.Group(),
        // Give the prize first chance at the last bag space, ahead of
        // its companion drop. Its rarity and both rolls stay unchanged.
        l = { it, g, x0: x, z0: z, x: q.x, z: q.z, t: 0, fly: it.champion ? 0.49 : 0.45 + r * 0.13, arc: 1.7 + r * 0.7 };
      this.lg ??= {
        coin: new Geo().add(ico(0.15, 0), [0x3a2088, 0x9a6bff], { s: [0.8, 1.4, 0.8] }).build(),
        gem: new T.OctahedronGeometry(0.3),
        facets: new Map(),
      };
      if (it.coin) g.add(new T.Mesh(this.lg.coin, this.world.mat));
      else {
        const c = D.colorOf(it), facets = this.lg.facets;
        if (!facets.has(c)) facets.set(c,
          pbr({ color: c, emissive: c, emissiveIntensity: 0.35, roughness: 0.3, vertexColors: false }, 'soft'));
        const m = new T.Mesh(this.lg.gem, facets.get(c));
        m.scale.set(0.8, 1.2, 0.8).multiplyScalar(1 + r * 0.12);
        m.castShadow = true;
        g.add(m);
        if (r) {
          g.userData.beam = this.fx.lootBeam(q.x, q.z, r, c);
        }
      }
      g.position.set(x, 0.6, z);
      this.scene.add(g);
      this.loot.push(l);
    }
    // the moment an item touches the ground
    landed(l) {
      const { it, x, z } = l,
        r = it.rarity,
        c = D.colorOf(it);
      setDropSift(l, this.sifts(it));
      if (l.sift) return;
      sfx(landingSound(it), r, this.pan(x));
      if (r > 1) {
        this.fx.ring(x, z, 1.8 + r * 0.4, c, 0.6);
        this.fx.burst(x, 0.4, z, 8 + r * 3, [c, 0xffffff], 5, { vy: 3 });
      }
      if (r === 3) {
        // the world holds its breath
        this.freeze = Math.max(this.freeze, 0.38);
        this.post.kick = Math.max(this.post.kick, 0.8);
        this.post.wave(x, 0.4, z, 1.1, this.cam);
        this.shake(0.35);
        this.punch(0.5);
        this.buzz(60);
        this.fx.beam(x, z, 1.1, c, 1.1, 20);
        this.fx.ring(x, z, 4.6, c, 0.9);
        this.fx.crack(x, z, 1.5);
        for (let k = 0; k < 14; k++)
          this.fx.mote(x + rand(-1, 1), rand(0.2, 1), z + rand(-1, 1), {
            vy: rand(2, 5),
            c: k % 2 ? c : 0xffffff,
            s: 0.3,
            l: rand(0.8, 1.6),
            drag: 1,
          });
      }
    }
    /* ---------- what is worth bending down for ---------- */
    worth(it) {
      const s = this.s,
        v = (gear) => D.statsOf(gear, s.talents, s.lvl, s).worth;
      return v({ ...s.gear, [it.slot]: it }) / v(s.gear);
    }
    better(it) {
      return !this.s.gear[it.slot] || this.worth(it) > 1.01;
    }
    stats() {
      const stats = super.stats();
      // A menu can change equipment or stars while the world is paused.
      // Show newly useful drops before the chart counts what gets left
      // behind. Only an explicit filter change may hide a visible piece.
      for (const l of this.loot) {
        if (l.sift && !l.gone && !this.sifts(l.it)) setDropSift(l, false);
      }
      return stats;
    }
    // Give the player a look at each champion prize before they decide
    // whether to scrap it. Ordinary bag and forge rules still apply.
    sifts(it) {
      return !it.champion && it.rarity < (this.s.sift || 0) && !onIsland(this.s, it) && !protectedItem(this.s, it) && !this.better(it);
    }
    setSift(n) {
      this.s.sift = Math.max(0, Math.min(3, n | 0));
      for (const l of this.loot) {
        if (l.it.coin || !l.down) continue;
        setDropSift(l, this.sifts(l.it));
      }
      this.save();
    }
    setStowCopies(enabled) {
      this.s.stowCopies = !!enabled;
      for (const drop of this.loot) delete drop.bagBlocked;
      this.save();
    }
    setWanted(rule, piece) {
      const next = rule === null ? null : readWanted(rule, this.s);
      if (rule !== null && !next) return false;
      if (piece !== undefined) {
        if (!wantedRules(next).some(r => r.piece === piece)) return false;
        const pin = lootRoute(this.conquest, 'piece/' + piece, this.s);
        if (!pin) return false;
        this.s.lootPin = pin.key;
      }
      if (rule === null) delete this.s.wanted;
      else this.s.wanted = next;
      // A new preference can rescue a drop already drifting towards the
      // player as shards. Never hide it again if the rule changes.
      for (const l of this.loot) {
        if (l.gone || l.it.coin || !wanted(this.s, l.it)) continue;
        reserveDrop(this.s, l.it);
        if (l.sift) setDropSift(l, false);
        delete l.bagBlocked;
      }
      this.save();
      return true;
    }
    // the same rule for what is already in the bag; returns the items, so the interface can show how many
    weaker(below = 3) {
      return this.s.bag.filter((b) => b.rarity < below && !protectedItem(this.s, b) && !this.better(b));
    }
    updateLoot(dt) {
      const p = this.p,
        calm = !this.foes.some((e) => !e.dead && e.st !== 'idle'),
        left = [];
      let blocked = false;
      for (const l of this.loot) {
        l.t += dt;
        const k = Math.min(1, l.t / l.fly),
          b = l.g.children[0];
        if (!l.pull) {
          // up, down, then one small bounce that dies away
          const h = l.t - l.fly,
            hop = h > 0 && h < 0.28 ? Math.sin((h / 0.28) * Math.PI) * l.arc * 0.16 : 0;
          l.g.position.set(lerp(l.x0, l.x, k), 0.45 + Math.sin(k * Math.PI) * l.arc + hop, lerp(l.z0, l.z, k));
          b.position.y = h < 0.28 ? 0 : Math.sin(this.time * 3 + l.x) * 0.09;
          if (k >= 1 && !l.down) {
            l.down = 1;
            if (!l.it.coin) this.landed(l);
          }
        }
        b.rotation.y += dt * (k < 1 ? 11 : 2.4);
        const d = Math.hypot(p.x - l.x, p.z - l.z);
        // Gear, stars or a build can change between landing and pickup.
        // Recheck before destroying a piece that may now be an upgrade.
        if (l.sift && d < 0.8 && !this.sifts(l.it)) setDropSift(l, false);
        const own = l.it.coin || l.sift;
        if (l.t > l.fly + 0.05 && !p.dead) {
          if (own) {
            // shards come to you: at once when near, from anywhere once the fight is over
            if (l.pull || d < 4.2 || (l.t > 1.1 && (calm || d < 11))) {
              l.pull = 1;
              const q = 1 - Math.exp(-(calm ? 9 : 13) * dt);
              l.x += (p.x - l.x) * q;
              l.z += (p.z - l.z) * q;
              l.g.position.set(l.x, 0.8, l.z);
              if (d < 0.8) {
                l.gone = 1;
                const value = l.it.coin || D.scrapValue(l.it);
                this.s.shards += value;
                this.report?.spoils?.collect(l.it, value);
                sfx('coin');
              }
            }
          } else if (d < (l.it.champion ? 3.5 : 2.1)) {
            // Avoid rescoring a blocked item every frame. Emptying a slot,
            // changing worn stats or toggling the rule retries the pickup.
            const full = this.s.bag.length >= D.BAG_SIZE;
            if (full && l.bagBlocked && l.bagBlocked === this.st) blocked = true;
            else if (this.take(l.it) === false) {
              l.bagBlocked = this.st;
              blocked = true;
            } else l.gone = 1;
          }
        }
        // once the island is dark, spoils left far behind find their way to you
        if (this.bossDead && !own && !l.gone && d > 18 && l.t > 5 && !p.dead && this.s.bag.length < D.BAG_SIZE) {
          l.gone = 1;
          left.push(l.it);
        }
        if (l.gone) this.removeDrop(l);
      }
      this.loot = this.loot.filter((l) => !l.gone);
      for (const it of left) this.toss(it, p.x, p.z);
      this.bagReminder(blocked);
    }
    // One reminder per visit to a pile. Wait out lessons and speeches
    // even if the player has already stepped past the missed drop.
    bagReminder(blocked) {
      if (this.fullMessage && this.s.bag.length < D.BAG_SIZE) this.clearBagReminder();
      if (blocked && !this.fullNear) this.bagNotice = true;
      this.fullNear = blocked;
      if (!this.bagNotice) return;
      if (this.s.bag.length < D.BAG_SIZE || !this.loot.some(l => l.down && !l.it.coin && !l.sift)) {
        this.bagNotice = false;
        return;
      }
      if (this.time < (this.fullT || 0) || this.cine || this.p.dead || this.ui.advising) return;
      this.fullT = this.time + 12;
      this.bagNotice = false;
      const secured = this.loot.some(l => l.down && l.it.champion && onIsland(this.s, l.it));
      this.fullMessage = secured ? 'Bag full · Your champion prize will go to the hold' : 'Bag full · Open Gear to scrap extras';
      this.ui.toast(this.fullMessage, 2600);
    }
    clearBagReminder() {
      if (this.fullMessage) this.ui.dismissToast(this.fullMessage);
      this.fullMessage = '';
    }
    take(it) {
      const stow = this.s.bag.length >= D.BAG_SIZE && wanted(this.s, it) || stowDrop(this.s, it, this.il());
      if (!stow && this.s.bag.length >= D.BAG_SIZE) return false;
      this.clearBagReminder();
      this.report?.spoils?.note(it, 'taken');
      const reserved = onIsland(this.s, it);
      pickedUp(this.s, it);
      if (stow) {
        this.s.parcel.push(it);
        if (it.set) announceHunt(this);
        sfx('prize');
        this.ui.got(it, false, true);
        this.save();
        return true;
      }
      this.s.bag.push(it);
      const completed = it.set && announceHunt(this);
      it.fresh = 1;
      sfx(it.signature || it.trophy ? 'medal' : it.rarity === 3 || it.champion || it.set ? 'prize' : 'pickup');
      // Special boss rewards and locked items are always equipped by hand.
      const bare = !manualOnly(it) && !this.s.gear[it.slot];
      this.ui.got(it, bare);
      if (bare) this.equip(it, true);
      else if (reserved || completed) this.save(); // Move the saved copy from the hold to the bag immediately.
      return true;
    }
    equip(it, quiet, place = 'bag') {
      if (!equipStored(this.s, it, place)) return false;
      this.gearChanged(quiet);
      return true;
    }
    unequip(it) {
      if (!unequip(this.s, it)) return false;
      this.gearChanged(false);
      return true;
    }
    wearSuggested(moves) {
      if (!wearSuggested(this.s, moves)) return false;
      this.gearChanged(false);
      return true;
    }
    gearChanged(quiet) {
      const f = this.p ? this.p.hp / this.st.life : 1;
      this.stats();
      if (this.p) this.p.hp = f * this.st.life;
      this.dressHero();
      if (!quiet) sfx('equip');
      this.save();
    }
    wearBuild(index, part) {
      const fraction = this.p ? this.p.hp / this.st.life : 1;
      const leap = this.s.mods.leap;
      const result = applyBuild(this.s, this.conquest, index, part);
      if (!result.change) return result;
      this.stats();
      if (this.p) this.p.hp = Math.min(1, fraction) * this.st.life;
      syncLeap(this.p, leap, this.s.mods.leap, this.cdOf('leap'));
      D.syncStarEffects(this.p, this.st, this.pw);
      if (this.practice) this.practice.kit = '';
      this.dressHero();
      result.persisted = this.dev || this.save();
      return result;
    }
    scrap(list, below) {
      if (below !== undefined && !scrapQuote(this.s, list, below)) return 0;
      const { value: v, learned: id } = scrapBag(this.s, list, D.scrapValue);
      if (!v) return 0;
      const learned = id && D.MYTHICS.find((m) => m.id === id);
      sfx(learned ? 'remember' : 'salvage');
      if (learned) this.ui.toast(`You remember the power of ${learned.name}`, 3200);
      this.save();
      return v;
    }
    graft(it, donor, out, incoming) {
      if (!graft(this.s, it, donor, out, incoming)) return false;
      return this.forged('graft');
    }
    temper(it) {
      if (!D.canTemper(it) || !this.spend(D.temperCost(it))) return false;
      it.temper = (it.temper || 0) + 1;
      return this.forged();
    }
    spend(c) {
      if (this.s.shards < c) return false;
      this.s.shards -= c;
      return true;
    }
    forged(sound = 'forge') {
      const fraction = this.p ? this.p.hp / this.st.life : 1;
      this.stats();
      if (this.p) this.p.hp = Math.min(1, fraction) * this.st.life;
      sfx(sound);
      this.save();
      return true;
    }
    // swap affix k for a random other one; returns the new affix
    reroll(it, k) {
      if (!D.canReroll(it, k) || !this.spend(D.rerollCost(it))) return false;
      const n = D.rerollAffix(it, k);
      this.forged();
      return n;
    }
    // lift an item to the level of what drops here
    canRaise(it) {
      return it.il < this.il();
    }
    raise(it) {
      const il = this.il();
      if (it.il >= il || !this.spend(D.raiseCost(it, il))) return false;
      D.raiseItem(it, il);
      return this.forged();
    }
    // powers learned from broken mythics that this item could carry
    imprints(it) {
      return D.canImprint(it) ? D.MYTHICS.filter((m) => m.slot === it.slot && this.s.codex[m.id] && it.myth !== m.id) : [];
    }
    imprint(it, id) {
      if (!this.imprints(it).some((m) => m.id === id) || !this.spend(D.imprintCost(it))) return false;
      it.myth = id;
      return this.forged('imprint');
    }
  };
