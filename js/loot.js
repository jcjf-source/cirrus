// What falls, what you wear, and the forge.
import { T, Geo, TAU, lerp, rand, ico } from './gfx.js';
import { sfx } from './audio.js';
import * as D from './data.js';

export const Loot = (Base) =>
  class extends Base {
    /* ---------- loot ---------- */
    il() {
      return Math.max(1, Math.round(1 + this.s.tier * 2.4 + Math.min(3, (this.s.lvl - 1) * 0.35)));
    }
    luck() {
      return this.s.omens.reduce((a, o) => a * D.OMENS.find((q) => q.id === o).loot, 1) * (1 + this.s.tier * 0.06);
    }
    drop(e) {
      if (e.elite) {
        this.toss(D.makeItem(this.il(), Math.random() < 0.06 * this.luck() ? 3 : 2), e.x, e.z);
        this.toss(D.makeItem(this.il(), 1), e.x, e.z);
        this.coins(e.x, e.z, 6);
        return;
      }
      if (e.pack === 'boss') return;
      if (Math.random() < e.d.drop * Math.min(2, this.luck()) || (this.s.kills === 4 && this.s.first))
        this.toss(D.makeItem(this.il(), this.s.kills === 4 ? 1 : D.rollRarity(this.luck()), this.s.kills === 4 ? 'sword' : null), e.x, e.z);
      if (Math.random() < 0.45) this.coins(e.x, e.z, (1 + rand(3)) | 0);
    }
    coins(x, z, n) {
      for (let i = 0; i < n; i++) this.toss({ coin: Math.round(rand(2, 5) * (1 + this.s.tier * 0.35)) }, x, z);
    }
    toss(it, x, z) {
      const a = rand(TAU),
        d = it.coin ? rand(0.6, 2) : rand(1, 2.4),
        q = this.world.clampPos({ x: x + Math.sin(a) * d, z: z + Math.cos(a) * d }, 0.8),
        g = new T.Group();
      this.lg ??= {
        coin: new Geo().add(ico(0.15, 0), [0x3a2088, 0x9a6bff], { s: [0.8, 1.4, 0.8] }).build(),
        gem: new T.OctahedronGeometry(0.3),
        beam: new T.CylinderGeometry(0.13, 0.2, 5.5, 10, 1, true),
      };
      if (it.coin) g.add(new T.Mesh(this.lg.coin, this.world.mat));
      else {
        const c = D.RARITY[it.rarity].color,
          m = new T.Mesh(
            this.lg.gem,
            new T.MeshToonMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, gradientMap: this.world.mat.gradientMap }),
          );
        m.scale.set(0.8, 1.2, 0.8);
        m.castShadow = true;
        g.add(m);
        if (it.rarity) {
          const b = new T.Mesh(this.lg.beam, this.fx.beamMat(c, 0.5 + it.rarity * 0.12));
          b.position.y = 2.75;
          b.scale.set(1 + it.rarity * 0.45, 0.55 + it.rarity * 0.25, 1 + it.rarity * 0.45);
          b.position.y *= b.scale.y;
          b.renderOrder = 3;
          g.add(b);
          g.userData.beam = b;
        }
        this.after(0.35, () => {
          sfx('loot', it.rarity);
          if (it.rarity > 1) this.fx.ring(q.x, q.z, 1.8 + it.rarity * 0.4, c, 0.6);
        });
      }
      g.position.set(x, 0.6, z);
      this.scene.add(g);
      this.loot.push({ it, g, x0: x, z0: z, x: q.x, z: q.z, t: 0 });
    }
    updateLoot(dt) {
      const p = this.p;
      for (const l of this.loot) {
        l.t += dt;
        const k = Math.min(1, l.t / 0.45),
          b = l.g.children[0];
        if (!l.pull) {
          l.g.position.set(lerp(l.x0, l.x, k), 0.45 + Math.sin(k * Math.PI) * 1.7, lerp(l.z0, l.z, k));
          b.position.y = k < 1 ? 0 : Math.sin(this.time * 3 + l.x) * 0.09;
        }
        b.rotation.y += dt * 2.4;
        if (l.g.userData.beam) l.g.userData.beam.visible = k >= 1;
        const d = Math.hypot(p.x - l.x, p.z - l.z);
        if (l.t > 0.5 && !p.dead) {
          if (l.it.coin) {
            if (d < 4.2 || l.pull) {
              l.pull = 1;
              const q = 1 - Math.exp(-13 * dt);
              l.x += (p.x - l.x) * q;
              l.z += (p.z - l.z) * q;
              l.g.position.set(l.x, 0.8, l.z);
              if (d < 0.7) {
                l.gone = 1;
                this.s.shards += l.it.coin;
                sfx('coin');
              }
            }
          } else if (d < 2.1) {
            if (this.s.bag.length >= 30) {
              if (!this.fullT || this.time - this.fullT > 4) {
                this.fullT = this.time;
                this.ui.toast('Your bag is full');
              }
            } else {
              l.gone = 1;
              this.take(l.it);
            }
          }
        }
        if (l.gone) {
          l.g.removeFromParent();
          l.g.userData.beam?.material.dispose();
        }
      }
      this.loot = this.loot.filter((l) => !l.gone);
    }
    take(it) {
      this.s.bag.push(it);
      it.fresh = 1;
      sfx('ui');
      const bare = !this.s.gear[it.slot];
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
      const f = this.p ? this.p.hp / this.st.life : 1;
      this.stats();
      if (this.p) this.p.hp = f * this.st.life;
      if (it.slot === 'sword') this.refreshSword();
      if (!quiet) sfx('equip');
      this.save();
    }
    scrap(list) {
      let v = 0;
      for (const it of list) {
        const i = this.s.bag.indexOf(it);
        if (i >= 0) {
          this.s.bag.splice(i, 1);
          v += D.scrapValue(it);
        }
      }
      this.s.shards += v;
      sfx('shatter');
      this.save();
      return v;
    }
    temper(it) {
      const c = D.temperCost(it);
      if (this.s.shards < c || it.temper >= 6) return false;
      this.s.shards -= c;
      it.temper = (it.temper || 0) + 1;
      this.stats();
      sfx('forge');
      this.save();
      return true;
    }
  };
