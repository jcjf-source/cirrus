// What falls, what you wear, and the forge.
import { T, Geo, TAU, lerp, rand, pick, ico, pbr } from './gfx.js';
import { sfx } from './audio.js';
import * as D from './data.js';
import { REGIONAL, mythicFor } from './spoils.js';
import { applyBuild, syncLeap } from './loadouts.js';
import { wearSuggested, scrapQuote } from './bag_plan.js';
import { deliverDrops, onIsland, pickedUp, reserveDrop } from './hold.js';
import { protectedItem, manualOnly, graft, scrapBag } from './inventory.js';

export const Loot = (Base) =>
  class extends Base {
    /* ---------- loot ---------- */
    il() {
      return D.itemLevel(this.threat, this.s.lvl);
    }
    luck() {
      return (
        this.s.omens.reduce((a, o) => a * (D.OMENS.find((q) => q.id === o)?.loot || 1), 1) * (1 + this.threat * 0.06) * (1 + (this.st?.luck || 0))
      );
    }
    // every mythic power the player owns or has learned
    known() {
      const s = this.s;
      return new Set([...Object.values(s.gear), ...s.bag, ...s.parcel].map((i) => i?.myth).concat(Object.keys(s.codex)));
    }
    // Altars and processions already chose their rarity. Apply the regional
    // preferences there too, without advancing the ordinary dry counters.
    localDrop(il, r, slot) {
      const region = REGIONAL[this.s.realm];
      const myth = r === 3 ? mythicFor(D.MYTHICS, this.known(), slot, region,
        this.s.finished ? this.node?.boss : null) : null;
      return D.makeItem(il, r, slot, myth, null, region);
    }
    // makes one item. No rarity given: luck decides, and luck remembers how long it has been unkind
    make(r, slot, up = 0) {
      const s = this.s,
        dry = s.dry,
        luck = this.luck(),
        il = this.il() + up;
      if (r === undefined) {
        r = D.rollRarity(luck);
        if (r < 2 && dry.r >= 11) r = 2;
      }
      if (r < 3 && (dry.m >= 110 || Math.random() < (dry.m - 60) * 0.004)) r = 3;
      dry.r = r >= 2 ? 0 : dry.r + 1;
      dry.m = r === 3 ? 0 : dry.m + 1;
      if (r === 2 && Math.random() < 0.18) {
        const piece = this.setPiece(slot);
        if (piece) return D.makeItem(il, 2, null, null, piece);
      }
      return this.localDrop(il, r, slot);
    }
    // sets you have begun come up more often than sets you have not
    setPiece(slot) {
      const s = this.s,
        own = [...Object.values(s.gear), ...s.bag, ...s.parcel].filter((i) => i?.set),
        has = (S, p) => own.some((i) => i.set === S.id && i.slot === p.slot),
        all = D.SETS.flatMap((S) => S.pieces.map((p) => ({ S, p }))).filter((q) => !slot || q.p.slot === slot),
        want = all.filter((q) => !has(q.S, q.p) && own.some((i) => i.set === q.S.id));
      return pick(want.length && Math.random() < 0.6 ? want : all)?.p;
    }
    drop(e) {
      if (e.again) return;
      if (e.elite) {
        this.toss(this.make(Math.random() < 0.06 * Math.sqrt(this.luck()) ? 3 : 2), e.x, e.z);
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
      for (let i = 0; i < n; i++) this.toss({ coin: Math.round(rand(2, 5) * (1 + this.threat * 0.35) * (1 + (this.st.shards || 0))) }, x, z);
    }
    // Pay out boss rolls now. Only the existing animation waits. A fast
    // departure or reload will still find the actual rarest rolls on the ship.
    tossLater(it, x, z, delay) {
      const owner = this.s;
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
      if (reserveDrop(this.s, it)) this.save();
      const a = rand(TAU),
        r = it.coin ? 0 : it.rarity,
        d = it.coin ? rand(0.6, 2) : rand(1, 2.4),
        q = this.world.clampPos({ x: x + Math.sin(a) * d, z: z + Math.cos(a) * d }, 0.8),
        g = new T.Group(),
        l = { it, g, x0: x, z0: z, x: q.x, z: q.z, t: 0, fly: 0.45 + r * 0.13, arc: 1.7 + r * 0.7 };
      this.lg ??= {
        coin: new Geo().add(ico(0.15, 0), [0x3a2088, 0x9a6bff], { s: [0.8, 1.4, 0.8] }).build(),
        gem: new T.OctahedronGeometry(0.3),
      };
      if (it.coin) g.add(new T.Mesh(this.lg.coin, this.world.mat));
      else {
        const c = D.colorOf(it),
          m = new T.Mesh(
            this.lg.gem,
            pbr({ color: c, emissive: c, emissiveIntensity: 0.35, roughness: 0.3, vertexColors: false }, 'soft'),
          );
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
      l.sift = this.sifts(it);
      if (l.g.userData.beam) l.g.userData.beam.visible = !l.sift;
      if (l.sift) return;
      sfx('loot', r);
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
        v = (gear) => D.statsOf(gear, s.talents, s.lvl).worth;
      return v({ ...s.gear, [it.slot]: it }) / v(s.gear);
    }
    better(it) {
      return !this.s.gear[it.slot] || this.worth(it) > 1.01;
    }
    // s.sift: break down on pick-up everything below this rarity (0 = nothing). Keep upgrades, sets, trophies and mythics
    sifts(it) {
      return it.rarity < (this.s.sift || 0) && !protectedItem(this.s, it) && !this.better(it);
    }
    setSift(n) {
      this.s.sift = Math.max(0, Math.min(3, n | 0));
      for (const l of this.loot) {
        if (l.it.coin || !l.down) continue;
        l.sift = this.sifts(l.it);
        if (l.g.userData.beam) l.g.userData.beam.visible = !l.sift;
      }
      this.save();
    }
    // the same rule for what is already in the bag; returns the items, so the interface can show how many
    weaker(below = 3) {
      return this.s.bag.filter((b) => b.rarity < below && !protectedItem(this.s, b) && !this.better(b));
    }
    updateLoot(dt) {
      const p = this.p,
        calm = !this.foes.some((e) => !e.dead && e.st !== 'idle'),
        left = [];
      for (const l of this.loot) {
        l.t += dt;
        const k = Math.min(1, l.t / l.fly),
          b = l.g.children[0],
          own = l.it.coin || l.sift;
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
                this.s.shards += l.it.coin || D.scrapValue(l.it);
                sfx('coin');
              }
            }
          } else if (d < 2.1) {
            if (this.s.bag.length >= D.BAG_SIZE) {
              if (!this.fullT || this.time - this.fullT > 4) {
                this.fullT = this.time;
                this.ui.toast('Your bag is full. Scrap something', 2600);
              }
            } else {
              l.gone = 1;
              this.take(l.it);
            }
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
    }
    take(it) {
      pickedUp(this.s, it);
      this.s.bag.push(it);
      it.fresh = 1;
      sfx('ui');
      // Special boss rewards and locked items are always equipped by hand.
      const bare = !manualOnly(it) && !this.s.gear[it.slot];
      this.ui.got(it, bare);
      if (bare) this.equip(it, true);
    }
    equip(it, quiet) {
      const s = this.s,
        old = s.gear[it.slot],
        i = s.bag.indexOf(it);
      if (i < 0) return;
      s.bag.splice(i, 1);
      if (old) s.bag.splice(i, 0, old);
      s.gear[it.slot] = it;
      delete it.fresh;
      this.gearChanged(quiet);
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
    wearBuild(index) {
      const fraction = this.p ? this.p.hp / this.st.life : 1;
      const leap = this.s.mods.leap;
      const result = applyBuild(this.s, this.conquest, index);
      if (!result.change) return result;
      this.stats();
      if (this.p) this.p.hp = Math.min(1, fraction) * this.st.life;
      syncLeap(this.p, leap, this.s.mods.leap, this.cdOf('leap'));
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
      sfx('shatter');
      if (learned) this.ui.toast(`You remember the power of ${learned.name}`, 3200);
      this.save();
      return v;
    }
    graft(it, donor, out, incoming) {
      if (!graft(this.s, it, donor, out, incoming)) return false;
      return this.forged();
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
    forged() {
      const fraction = this.p ? this.p.hp / this.st.life : 1;
      this.stats();
      if (this.p) this.p.hp = Math.min(1, fraction) * this.st.life;
      sfx('forge');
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
      return this.forged();
    }
  };
