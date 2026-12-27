// Who is waiting on each island, what comes after them, and two things that may be going on when you arrive.
import { T, Geo, TAU, lerp, clamp, rand, pick, cone, cyl, box, ico, tor, glowMat, pbr, angDiff } from './gfx.js';
import { stand, standAt, standHere } from './stands.js';
import { DANGER } from './fx.js';
import { sfx } from './audio.js';
import * as D from './data.js';
import { SHELF_FOES, shelfApproach } from './shelf.js';
import { ORCHARD_FOES, orchardApproach } from './orchard.js';
import { LAMP_FOES, lampApproach } from './lamplit.js';
import { STAIR_FOES, stairApproach } from './stairway.js';
import { tendOrchard } from './harvest.js';
import { tendWax } from './lamplit_ai.js';
import { procession, sentries } from './sites.js';
import { clearPanels } from './partitions.js';

// "swarm" is a few half-grown wisps at the head of two or three dozen of the horde (tide.js), "crowd" that many asleep on their feet,
// and { tide: 1 } is everybody at once. how: rise (over the rim), drop (from the sky), beam, vault (a leap from below)
const FIRST = {
  meadow: {
    stand: [
      { wisp: 4, votary: 1 },
      { usher: 1, votary: 1, choir: 1 },
    ],
    waves: [{ how: 'rise', swarm: 11 }, { tide: 1 }],
  },
  ruins: {
    stand: [{ votary: 3, choir: 1 }],
    waves: [
      { how: 'drop', votary: 2, choir: 2, weaver: 1 },
      { how: 'drop', sentinel: 1, choir: 1 },
      { how: 'rise', swarm: 16 },
    ],
  },
  grove: {
    stand: [{ hart: 1, crowd: 26 }],
    waves: [
      { how: 'rise', swarm: 12, choir: 3 },
      { how: 'vault', hart: 2, votary: 1 },
      { how: 'drop', votary: 3, candle: 1, lead: 1 },
    ],
  },
};
const WAVES = [
  { how: 'drop', votary: 4, choir: 1 },
  { how: 'drop', votary: 3, candle: 1, wisp: 3 },
  { how: 'vault', hart: 2, choir: 1 },
  { how: 'beam', choir: 4, candle: 1 },
  { how: 'vault', hart: 1, votary: 2, choir: 2 },
  { how: 'rise', swarm: 9, votary: 2 },
  { how: 'drop', sentinel: 1, votary: 2 },
  { how: 'beam', weaver: 2, votary: 2 },
  { how: 'rise', swarm: 8, weaver: 1 },
  { how: 'drop', solarius: 1, choir: 2 },
  { how: 'beam', seraph: 1, votary: 2 },
  { how: 'beam', seraph: 1, wisp: 4 },
  { how: 'drop', bellbearer: 1, choir: 2 },
];
const ALONE = ['candle', 'sentinel', 'solarius', 'bellbearer', 'keeper', 'runner', 'mason', 'gardener', 'maw', 'graft', ...Object.keys(LAMP_FOES), ...Object.keys(STAIR_FOES)]; // keep their authored counts even in larger packs
const ORDER = [...Object.keys(SHELF_FOES), ...Object.keys(ORCHARD_FOES), ...Object.keys(LAMP_FOES), ...Object.keys(STAIR_FOES), 'votary', 'solarius', 'sentinel', 'bellbearer', 'seraph', 'hart', 'choir', 'weaver', 'candle', 'wisp', 'swarm'];
const HEAD = { horde: 0.09, swarm: 0.18, wisp: 0.4 }; // how much of a handful each one is
const ALTAR = 28; // seconds
// the crystal over the altar: as it was painted, but lit from inside, most where the paint is hottest, and violet along its rim
function crystal() {
  const gem = stand('altar', 'gem'),
    paint = gem.material,
    m = pbr({}, 'soft'),
    lit = (m.userData.lit = { value: 1 });
  m.onBeforeCompile = (s) => {
    paint.onBeforeCompile(s);
    s.uniforms.uLit = lit;
    s.fragmentShader =
      'uniform float uLit;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `{ vec3 c=texture2D(uArt,vPaint.xy).rgb; float hot=smoothstep(.3,.95,max(c.r,c.b)), rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
          outgoingLight=outgoingLight*.55+(c*c*(1.2+3.*hot)+c*vec3(.3,.1,.5)+vec3(.2,.04,.42)*rim)*uLit; }
#include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => 'altar crystal';
  gem.material = m;
  gem.castShadow = false;
  return gem;
}

export const Encounters = (Base) =>
  class extends Base {
    populate(lay) {
      const S = this.s.first,
        t = this.threat;
      this.enc = {};
      this.parade = null;
      this.shrine = null;
      this.packN = 0;
      const land = lay.P.map((p, i) => i).filter((i) => i && !lay.P[i].boss && lay.P[i].kind !== 'vault');
      lay.P.forEach((p, i) => {
        if (p.kind === 'dock') {
          // these three let you find your feet first
          if (S) for (let k = 0; k < 3; k++) this.spawn('wisp', p.x + rand(-3, 3), p.z - 5 + rand(-0.8, 0.8), i, 'd').sense = 4.2;
          return;
        }
        if (p.boss) {
          this.bossAt = i;
          return;
        }
        const plan =
            p.kind === 'vault'
              ? { stand: [t > 1 ? { solarius: 1, votary: 2, candle: 1, lead: 1 } : { votary: 3, candle: 1, lead: 1 }], waves: [] }
              : S
                ? FIRST[p.kind]
                : {
                    stand: [(i === land[0] && (shelfApproach(this.node) || orchardApproach(this.node) || lampApproach(this.node) || stairApproach(this.node))) || pick(this.realm().packs), pick(this.realm().packs)],
                    waves: [
                      ...[{ how: 'rise', swarm: 13 + Math.min(9, t * 2) }, pick(WAVES), ...(t > 2 ? [pick(WAVES)] : [])].sort(
                        () => Math.random() - 0.5,
                      ),
                    ],
                  },
          b = lay.B.find((q) => q.b === i),
          from = lay.P[b.a],
          ux = p.x - from.x,
          uz = p.z - from.z,
          d = Math.hypot(ux, uz);
        plan.stand.forEach((w, n) => {
          const f = p.kind === 'vault' ? 0.1 : lerp(-0.1, 0.45, plan.stand.length > 1 ? n : 0.4),
            side = (n % 2 ? 1 : -1) * p.r * 0.22;
          this.muster(w, i, p.x + (ux / d) * p.r * f - (uz / d) * side, p.z + (uz / d) * p.r * f + (ux / d) * side);
        });
        this.enc[i] = { waves: plan.waves.slice(), t: 0 };
        // now and then a congregation is already there, asleep on its feet
        if (!S && p.kind !== 'vault' && Math.random() < 0.45)
          this.muster({ crowd: 20 + Math.min(20, t * 3) }, i, p.x + (ux / d) * p.r * 0.3, p.z + (uz / d) * p.r * 0.3);
      });
      // Dedicated routes reserve their events. In the Descent the order is fixed.
      if (this.node.key === 'descent') {
        this.parade = { i: land[0], t: 1, lost: 0 };
        this.enc[land[1]].waves = [{ tide: 1 }];
        this.raiseAltar(land[2], lay);
        return;
      }
      if (!this.s.boss || !land.length) return;
      // something else going on: seldom on the island where you land
      const spots = [...land].sort(() => Math.random() - 0.5),
        // the sea comes in on most islands, once, and where nothing else is going on
        sea = !S && land.length > 2 && Math.random() < 0.85 ? spots[2] || spots[0] : 0,
        walk = S ? 2 : Math.random() < 0.75 && spots[0] !== sea ? spots[0] : 0,
        altar = S ? 3 : Math.random() < 0.75 ? spots[1] : 0;
      if (sea) this.enc[sea].waves = [this.enc[sea].waves[0], { tide: 1 }];
      if (walk) this.parade = { i: walk, t: 1.6, on: false, lost: 0 };
      if (altar) this.raiseAltar(altar, lay);
    }
    // is anyone still to come here?
    pending(i) {
      return !!this.enc?.[i]?.waves.length;
    }
    // puts a group on the island: standing about if it is there from the start, arriving in style if not
    muster(w, i, x, z, o = {}) {
      const P = this.world.lay.P[i],
        mul = this.omen('horde') ? 1.4 : 1,
        pack = o.pack ?? i + '-' + this.packN++,
        out = [];
      let lead = w.lead || this.omen('elite') || (!this.s.first && !o.pack && !w.swarm && Math.random() < 0.26);
      const crew = (n) => Math.round(n * mul * (1 - 0.2 * (this.thin || 0)) * (this.quality > 1 ? 1.15 : 1));
      if (w.crowd)
        out.push(...this.flock(Math.random() < 0.7 ? 'pilgrim' : 'hound', crew(w.crowd), x, z, { plat: o.plat ?? i, home: i, pack, how: 'idle' }));
      if (w.swarm) {
        const [a, b] = ['hound', 'pilgrim', 'fledge'].sort(() => Math.random() - 0.5);
        for (const [k, n] of [
          [a, 1.7],
          [b, 0.8],
        ])
          for (const e of this.flock(k, crew(w.swarm * n), x, z, { plat: o.plat ?? i, home: i, pack, how: 'rim', over: 1.4, r: 4.5 })) {
            if (o.prey && Math.random() < 0.72) e.prey = o.prey;
            out.push(e);
          }
      }
      for (const k of ORDER) {
        if (!w[k]) continue;
        const weak = k === 'swarm'; // wisps lead the rest of a swarm in
        let n = Math.max(1, Math.round(w[k] * (weak ? 0.3 : 1) * (ALONE.includes(k) ? 1 : mul) * (weak && !this.quality ? 0.65 : 1)));
        if (w.how) n = Math.min(n, Math.max(1, 45 - this.folk() + this.asleep()));
        for (let j = 0; j < n; j++) {
          const el = lead && !weak && k !== 'wisp' && !ALONE.includes(k);
          if (el) lead = false;
          const a = rand(TAU),
            q = weak ? rand(1, 5) : rand(0.5, 3.2),
            c = { x: x + Math.sin(a) * q, z: z + Math.cos(a) * q };
          if (w.how) {
            // never outside the island, wherever it was meant to land
            const dx = c.x - P.x,
              dz = c.z - P.z,
              l = Math.hypot(dx, dz),
              m = P.r - 1.4;
            if (l > m) {
              c.x = P.x + (dx / l) * m;
              c.z = P.z + (dz / l) * m;
            }
          }
          const e = this.spawn(weak ? 'wisp' : k, c.x, c.z, o.plat ?? i, pack, el);
          e.home = i;
          if (weak) {
            e.weak = true;
            e.hp = e.max = e.max * 0.4;
            e.dmg *= 0.6;
            e.size = 0.8;
            e.r *= 0.85;
            e.guard = 0;
            e.xpk = 0.25;
            e.m.root.scale.setScalar(e.size);
          } else if (w.how) e.xpk = 0.7;
          if (w.how) this.entrance(e, w.how, weak ? j * 0.05 : out.length * 0.12 + 0.15);
          if (o.prey && Math.random() < 0.72) e.prey = o.prey;
          out.push(e);
        }
      }
      return out;
    }
    asleep() {
      return this.foes.reduce((n, e) => n + (e.st === 'idle' && !e.horde ? 1 : 0), 0);
    }
    updateEncounter(dt) {
      if (this.world.panels?.length) clearPanels(this);
      if (this.world.harvests) tendOrchard(this, dt);
      if (this.world.wax) tendWax(this, dt);
      this.loud = 0; // hits with full fireworks this frame
      const p = this.p;
      if (this.shrine) this.updateAltar(dt);
      if (this.parade) this.updateParade(dt);
      if (p.dead || this.boss) return;
      const here = this.world.platformAt(p.x, p.z),
        E = this.enc[here];
      if (this.tide && (this.tide.i === here || this.mob.length > 40)) return;
      if (!E || !E.waves.length) return;
      let left = 0;
      for (const e of this.foes) if (e.plat === here) left += e.horde ? HEAD.horde : e.weak ? HEAD.swarm : HEAD[e.kind] || 1;
      if (left > 3.05) {
        E.t = 0.45;
        return;
      }
      E.t -= dt;
      if (E.t > 0) return;
      if (E.waves[0].tide) {
        E.waves.shift();
        return this.startTide(here);
      }
      const w = E.waves.shift(),
        P = this.world.lay.P[here],
        // they come from the open side, but never from under your thumbs
        a = Math.PI + clamp(angDiff(Math.PI, Math.atan2(P.x - p.x, P.z - p.z)), -1.1, 1.1) + rand(-0.4, 0.4),
        d = Math.min(7.5, P.r * 0.6);
      if (w.swarm) {
        const side = a > Math.PI ? -1.9 : 1.9,
          half = { ...w, swarm: Math.ceil(w.swarm / 2) },
          rest = { how: w.how, swarm: w.swarm >> 1 },
          pack = here + '-' + this.packN++;
        this.muster(half, here, p.x + Math.sin(a) * d, p.z + Math.cos(a) * d, { pack });
        this.muster(rest, here, p.x + Math.sin(a + side) * d, p.z + Math.cos(a + side) * d, { pack });
        sfx('choir');
        this.after(1.5, () => this.tip('swarm', 'They come in crowds. Whirl through them'));
      } else {
        this.muster(w, here, p.x + Math.sin(a) * d, p.z + Math.cos(a) * d);
        sfx('warn');
      }
      E.t = 0.45;
    }

    /* ---------- a procession: harmless until you are not ---------- */
    updateParade(dt) {
      const V = this.parade,
        P = this.world.lay.P[V.i],
        p = this.p;
      if (V.done) return;
      if (!V.on) {
        if (this.world.platformAt(p.x, p.z) !== V.i || p.dead || (V.t -= dt) > 0) return;
        V.on = true;
        const s = Math.random() < 0.5 ? 1 : -1,
          a = P.a + (Math.PI / 2) * s,
          R = P.r - 1.6,
          fx = Math.sin(a),
          fz = -Math.cos(a),
          x0 = P.x - fx * R,
          z0 = P.z - fz * R,
          front = ['candle', 'votary', 'votary', 'choir', 'choir'],
          line = procession(this.node.id) || [...(this.threat > 1 ? ['bellbearer'] : []), ...front, 'hart', 'votary', 'votary', 'sentinel', ...(this.threat > 1 ? ['choir', 'choir'] : [])];
        let row = 0,
          col = 0;
        for (const k of line) {
          const one = k === 'graft' || k === 'keeper' || k === 'runner' || k === 'candle' || k === 'hart' || k === 'sentinel' || k === 'bellbearer';
          if (one && col) {
            row++;
            col = 0;
          }
          const o = one ? 0 : col ? 0.95 : -0.95,
            e = this.spawn(k, x0 + fz * o, z0 - fx * o, -5, 'parade');
          e.home = V.i;
          this.entrance(e, 'beam', row * 1.15);
          e.st = 'march';
          e.goal = [P.x + fx * R + fz * o, P.z + fz * R - fx * o];
          e.max = e.hp = e.max * 0.8;
          if (one || col) {
            row++;
            col = 0;
          } else col = 1;
        }
        sfx('choir');
        this.ui.toast('A procession. They have not noticed you', 3200);
        return;
      }
      let n = 0;
      for (const e of this.foes) if (e.pack === 'parade') n++;
      if (n) return;
      V.done = true;
      if (V.lost) return this.ui.toast('The procession has gone home');
      this.ui.toast('What they were carrying is yours');
      const x = V.x ?? p.x,
        z = V.z ?? p.z;
      this.fx.beam(x, z, 0.8, 0xffd24a, 1);
      for (let k = 0; k < 2; k++) this.after(0.2 + k * 0.15, () => this.toss(this.localDrop(this.il() + 1, 2 - k), x, z));
      this.coins(x, z, 8);
    }
    march(e, dt, go) {
      const dx = e.goal[0] - e.x,
        dz = e.goal[1] - e.z,
        d = Math.hypot(dx, dz),
        a = Math.atan2(dx, dz);
      if (e.pd < 2.4 && !this.p.dead) return this.alert(e);
      if (d > 0.8) {
        go(a, 1.5);
        e.face += angDiff(e.face, a) * (1 - Math.exp(-5 * dt));
        if (e.kind === 'candle' && Math.random() < dt * 8) this.fx.mote(e.x, 3.1, e.z, { c: 0xffd070, vy: 0.8, s: 0.3, l: 1.2 });
        return;
      }
      this.parade.lost++;
      this.fx.beam(e.x, e.z, 0.8, 0xffe7a8, 0.8);
      e.dead = true;
      e.m.free();
      this.foes = this.foes.filter((f) => f !== e);
    }

    /* ---------- an altar of the old dark, which the light would like put out ---------- */
    raiseAltar(i, lay) {
      const w = this.world,
        P = lay.P[i];
      let x = P.x,
        z = P.z,
        best = -1;
      const big = standHere('altar'), // the sculpted one: 3.5 m across its steps, 3 m to the tips of its horns
        wide = big ? 1.75 : 0.95;
      for (let k = 0; k < (big ? 90 : 60); k++) {
        const a = rand(TAU),
          d = rand(2, P.r - 5),
          X = P.x + Math.sin(a) * d,
          Z = P.z + Math.cos(a) * d;
        let room = 4 + wide;
        for (const s of w.solids) {
          room = Math.min(room, Math.hypot(s.x - X, s.z - Z) - s.r);
          if (s.z > Z && s.z < Z + 6 + wide && Math.abs(s.x - X) < 1.65 + wide) room = Math.min(room, 1); // a tree between it and the camera
        }
        for (const b of lay.B)
          if (b.a === i || b.b === i) {
            // off the path, so nobody wakes it by accident
            const o = lay.P[b.a === i ? b.b : b.a],
              l = Math.hypot(o.x - P.x, o.z - P.z),
              t = Math.max(0, ((X - P.x) * (o.x - P.x) + (Z - P.z) * (o.z - P.z)) / l);
            room = Math.min(room, Math.hypot(X - P.x - ((o.x - P.x) / l) * t, Z - P.z - ((o.z - P.z) / l) * t));
          }
        if (room > best) {
          best = room;
          x = X;
          z = Z;
        }
      }
      const g = new T.Group();
      let gem,
        ring = null;
      if (big) {
        gem = crystal();
        ring = stand('altar', 'ring');
        gem.position.fromArray(standAt('altar', 'gem'));
        ring.position.copy(gem.position);
        g.add(stand('altar'), gem, ring);
      } else {
        const S = new Geo(),
          G = new Geo();
        const stone = [0x141217, 0x4a434a],
          gold = [0xb98a42, 0xffe0a0];
        S.add(cyl(1.05, 1.25, 0.26, 8), stone, { p: [0, 0.13, 0], flat: true })
          .add(cyl(0.72, 0.95, 0.24, 8), stone, { p: [0, 0.38, 0], flat: true })
          .add(tor(0.86, 0.035, 24), gold, { p: [0, 0.29, 0], r: [1.57, 0, 0] });
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * TAU + 0.785;
          // four horns leaning in over the stone
          S.add(cone(0.17, 1.5, 5), stone, {
            p: [Math.sin(a) * 0.68, 1.15, Math.cos(a) * 0.68],
            r: [-Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32],
            flat: true,
          })
            .add(cone(0.05, 0.34, 5), gold, { p: [Math.sin(a) * 0.45, 1.95, Math.cos(a) * 0.45], r: [-Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32] })
            .add(box(0.3, 0.5, 0.06), [0x2a0d18, 0x7a2434], {
              p: [Math.sin(a + 0.785) * 0.84, 0.36, Math.cos(a + 0.785) * 0.84],
              r: [0, a + 0.785, 0],
            });
        }
        G.add(ico(0.42, 0), [0x3a0f3c, 0xd8452c], { s: [0.8, 1.5, 0.8], flat: true });
        const m = new T.Mesh(S.build(), pbr({}, 'metal'));
        m.castShadow = m.receiveShadow = true;
        gem = new T.Mesh(G.build(), glowMat(1.2));
        gem.position.y = 1.55;
        g.add(m, gem);
      }
      // smoke: round the old crystal, but only off the tip of the new one, which is worth seeing
      const ray = new T.Mesh(new T.CylinderGeometry(big ? 0.6 : 0.75, big ? 0.1 : 0.42, big ? 6.2 : 7, 14, 1, true), this.fx.smokeMat(big ? 0.7 : 0.85));
      ray.position.y = big ? 5.1 : 4.6;
      g.add(ray);
      g.position.set(x, 0, z);
      w.g.add(g);
      w.solids.push({ x, z, r: wide });
      this.shrine = { i, x, z, g, gem, ring, hang: gem.position.y, wide, ray, on: false, done: false, hp: 1, max: 1, left: ALTAR, wake: 0, next: 0, n: 0 };
    }
    updateAltar(dt) {
      const A = this.shrine,
        p = this.p,
        d = Math.hypot(p.x - A.x, p.z - A.z);
      A.pulse = Math.max(0, (A.pulse || 0) - dt * 4);
      A.gem.rotation.y += dt * (A.on ? 3 : 0.8);
      A.gem.position.y = A.hang + Math.sin(this.time * 2) * 0.08;
      if (A.ring) {
        // each ring keeps its slant and the pair of them goes round, the other way from the crystal
        if (A.done !== 'lost') A.ring.rotation.y -= dt * (A.on ? 1.1 : 0.35);
        A.ring.position.y = A.hang + Math.sin(this.time * 2 - 0.6) * 0.05;
        A.gem.material.userData.lit.value = (A.on ? 1.35 : 1) + Math.sin(this.time * 1.7) * 0.15 + A.pulse * 1.5;
      }
      A.gem.scale.setScalar(A.done === 'lost' ? 0.001 : (A.on ? 0.5 + 0.6 * (A.hp / A.max) : 1) * (1 + A.pulse * 0.25));
      A.ray.visible = !A.done;
      A.ray.material.uniforms.t.value = this.time * (A.on ? 0.7 : 0.35);
      if (A.done) return;
      if (!A.on) {
        if (d < 7) this.tip('altar', 'An altar of the old dark. Stand by it to wake it');
        A.wake = d < 2.7 && !p.dead && !this.fighting() ? A.wake + dt : 0;
        if (A.wake > 0 && Math.random() < dt * 30) this.fx.mote(A.x + rand(-1, 1) * A.wide, 0.2 + (A.ring ? 0.3 : 0), A.z + rand(-1, 1) * A.wide, { c: 0xd8452c, vy: 3, s: 0.3 });
        if (A.wake < 0.8) return;
        A.on = true;
        A.left = ALTAR;
        A.n = 0;
        A.next = 1.2;
        A.max = A.hp = 240 * D.scaleDmg(this.threat);
        this.ui.banner('Keep It Dark', 'Guard the altar until the light gives up. It will not give up quietly.');
        this.fx.ring(A.x, A.z, 9, 0x6b2468, 0.8);
        this.fx.beam(A.x, A.z, 1.4, 0x6b2468, 1);
        this.post.wave(A.x, 1, A.z, 1.4, this.cam);
        this.shake(0.5);
        sfx('roar');
        return;
      }
      A.left -= dt;
      if (Math.random() < dt * 14)
        this.fx.mote(A.x + rand(-0.6, 0.6), 1.2, A.z + rand(-0.6, 0.6), { c: pick([0x6b2468, 0xd8452c]), vy: 2.6, s: 0.35, l: 0.8 });
      if (A.left <= 0) return this.altarDone(true);
      A.next -= dt;
      const mine = this.foes.reduce((n, e) => n + (e.plat === -6 && !e.dead ? (e.horde ? 0.15 : e.weak ? 0.3 : 1) : 0), 0);
      if ((A.next <= 0 && mine < 9) || (A.next < 3 && mine < 1 && A.n)) {
        A.next = 6.2;
        const wave = A.n++;
        const w = sentries(this.node.id, wave) || [
          { how: 'rise', swarm: 9 },
          { how: 'drop', votary: 2, wisp: 2 },
          { how: 'rise', swarm: 7, choir: 2 },
          { how: 'drop', votary: 3, swarm: 5 },
          { how: 'vault', hart: 1, swarm: 8 },
        ][wave % 5];
        const a = rand(TAU);
        if (A.left > 4) this.muster(w, A.i, A.x + Math.sin(a) * 8, A.z + Math.cos(a) * 8, { pack: 'altar' + A.n, plat: -6, prey: A });
      }
    }
    // the light gets a blow in on something you were looking after
    scar(A, dmg) {
      if (!A.on) return;
      A.hp -= dmg;
      A.pulse = 1;
      this.fx.burst(A.x, 1.5, A.z, 6, [DANGER, 0xffffff], 5);
      this.fx.shards(A.x, 1.4, A.z, 3, [0x4a434a, 0xb0406f], 5);
      sfx('hit', 0.6, this.pan(A.x));
      if (A.hp <= 0) this.altarDone(false);
    }
    altarDone(won) {
      const A = this.shrine,
        p = this.p;
      A.on = false;
      A.done = won ? 'kept' : 'lost';
      if (!won) {
        this.ui.toast('The altar has gone bright. Pity', 2800);
        this.fx.shards(A.x, 1.5, A.z, 20, [0x4a434a, 0xb0406f, 0xffffff], 9);
        this.fx.beam(A.x, A.z, 1.2, 0xffe7a8, 0.8);
        sfx('shatter');
        return;
      }
      this.ui.toast('It stays dark. The old crowd is pleased', 3000);
      p.roar = Math.max(p.roar, 12);
      this.heal(this.st.life * 0.5);
      p.um = 100;
      this.boom(A.x, A.z, 9, 3, { knock: 15 });
      this.fx.beam(A.x, A.z, 2.2, 0x6b2468, 1.2, 22);
      this.shake(0.9);
      sfx('big');
      for (let k = 0; k < 3; k++)
        this.after(0.35 + k * 0.15, () => this.toss(this.localDrop(this.il() + 1, k ? 1 : Math.random() < 0.1 * this.luck() ? 3 : 2), A.x, A.z + 1.6));
      this.coins(A.x, A.z + 1.2, 10);
    }
    // after a death the altar sleeps again and its besiegers are gone; you may try once more
    eventReset() {
      if (this.shrine?.on) this.eventResetForAltar();
    }
    eventResetForAltar() {
      const A = this.shrine;
      A.done = false;
      A.on = false;
      A.wake = 0;
      A.left = ALTAR;
      this.foes = this.foes.filter((e) => (e.plat === -6 ? (this.cancel(e), e.m.free(), (e.dead = true), false) : true));
    }
  };
