// The creatures of light that have hands: the Gilded Votary, the Solarius Champion, the Weeping Sentinel, the Halo Weaver, the Choirling,
// the Candlemother, the Bellbearer and the Stained Seraph. One skeleton and one way of moving for them all; what differs is in KINDS. Their shapes are sculpted in tools/host.mjs.
import { T, clamp, lerp, damp, angDiff, TAU, CASTER, GLOW } from './gfx.js';
import { unpack } from './mesh.js';
import { standIn } from './standin.js';
import { BONES, FRAMES, LOW } from './hostrig.js';
import { Feet, Limbs, V, frame, glide, smooth, spring } from './limbs.js';
import mesh from './mesh/host.js';

const { sin, cos, max, min, abs, PI } = Math;
// where the Bellbearer's clapper hangs, from the bone the bell hangs on; and the Seraph's wings: joints, how late, which way they open
const PIVOT = V(0, 0.14, -0.24),
  WINGS6 = [
    ['wm', 'wn', 0, 0.16, 1],
    ['wi', 'wj', 0.7, 0.02, 0.8],
    ['wk', 'wl', 1.4, -0.16, 0.6],
  ];
// nobody has every bone there is: a shape's vertices are renumbered, once, to count only its own
const shapes = {};
function shapeOf(kind) {
  if (shapes[kind]) return shapes[kind];
  const o = mesh[kind],
    geo = ['main', 'glow', 'low'].filter((k) => o[k]).map((k) => [k, unpack(o[k])]),
    used = [];
  for (const [, g] of geo) {
    const { skinIndex: J, skinWeight: W } = g.attributes;
    for (let i = 0; i < J.array.length; i++) {
      if (!W.array[i]) J.array[i] = 0;
      else {
        let n = used.indexOf(J.array[i]);
        if (n < 0) n = used.push(J.array[i]) - 1;
        J.array[i] = n;
      }
    }
  }
  return (shapes[kind] = { used, ...Object.fromEntries(geo) });
}
/* ---------- poses ----------
   px py pz the right hand, from the middle of the waist; a p r where the shaft in it points (yaw, pitch) and how it is turned;
   lo how far along the shaft the left hand holds it, lh whether it does, fx fy fz where it is when it does not;
   tw twist, ln lean, sd lean to the side, cr crouch, hx hz weight shifted, st how wide he stands front to back, w wings opened, hd head bowed */
export const REST = { px: -0.44, py: -0.02, pz: 0.24, a: 0, p: 1.5, r: 0, lo: -0.45, lh: 0, fx: 0.42, fy: -0.13, fz: 0.1, tw: 0, ln: 0, sd: 0, cr: 0.02, hx: 0, hz: 0, st: 0.1, w: 0, hd: 0 };
const PK = Object.keys(REST);
const pose = (o, from = REST) => ({ ...from, ...o });
// a blow: drawn back while the warning fills, let go in `t` seconds, held until `hold`
const KINDS = {
  votary: (() => {
    const rest = pose({ st: 0.09 }),
      walk = pose({ ln: 0.1, pz: 0.28, p: 1.4, fy: -0.1 }),
      back = pose({ px: -0.34, py: 0.3, pz: 0.12, a: -2.15, p: 0.34, lo: -0.44, lh: 1, tw: -0.85, ln: 0.02, sd: -0.1, cr: 0.13, hz: -0.11, hx: -0.05, st: 0.27, w: 0.75, hd: 0.08 }),
      out = pose({ px: 0.02, py: 0.2, pz: 0.46, a: 1.25, p: -0.16, lo: -0.4, lh: 1, tw: 0.72, ln: 0.34, sd: 0.1, cr: 0.2, hz: 0.18, hx: 0.05, st: 0.3, w: -0.25 }),
      aim = pose({ px: -0.34, py: 0.2, pz: -0.1, a: 0.12, p: 0.02, lo: 0.5, lh: 1, tw: -0.6, ln: 0.06, cr: 0.15, hz: -0.13, st: 0.28, w: 0.6 }),
      thrust = pose({ px: -0.16, py: 0.22, pz: 0.44, a: 0.02, p: -0.02, lo: 0.32, lh: 1, tw: 0.32, ln: 0.38, cr: 0.21, hz: 0.2, st: 0.34, w: -0.2 });
    return {
      size: 1.06,
      h: 2.75,
      look: { trim: 0xc08d38, vein: 0, hone: 0.42 },
      rest,
      walk,
      moves: {
        blow: { wind: back, hit: out, t: 0.14, hold: 0.42 },
        thrust: { wind: aim, hit: thrust, t: 0.11, hold: 0.34 },
      },
    };
  })(),
  solarius: (() => {
    const rest = pose({ px: -0.46, fx: 0.36, fy: -0.02, fz: 0.24, st: 0.11, cr: 0.03 }),
      walk = pose({ ln: 0.08, p: 1.42, pz: 0.28 }, rest),
      guard = { fx: 0.2, fy: 0.16, fz: 0.42 };
    return {
      size: 1.36,
      h: 3.5,
      shield: true,
      look: { trim: 0xc89440, vein: 0, hone: 0.42 },
      rest,
      walk,
      moves: {
        // the axe goes right round behind him, and comes across
        blow: {
          wind: pose({ px: -0.42, py: 0.42, pz: -0.02, a: -2.3, p: 0.5, tw: -0.8, ln: -0.02, sd: -0.12, cr: 0.14, hz: -0.12, hx: -0.05, st: 0.3, w: 0.9, ...guard }),
          hit: pose({ px: 0.0, py: 0.16, pz: 0.52, a: 1.3, p: -0.2, tw: 0.75, ln: 0.36, sd: 0.1, cr: 0.22, hz: 0.18, hx: 0.05, st: 0.34, w: -0.3, fx: 0.5, fy: 0.1, fz: 0.05 }),
          t: 0.15,
          hold: 0.46,
        },
        // straight down
        slam: {
          wind: pose({ px: -0.24, py: 0.86, pz: 0.02, a: 0, p: 2.35, r: 1.57, tw: -0.25, ln: -0.24, cr: 0.0, hz: -0.14, st: 0.24, w: 1.15, hd: 0.1, ...guard }),
          hit: pose({ px: -0.1, py: 0.02, pz: 0.52, a: 0, p: -0.34, r: 1.57, tw: 0.14, ln: 0.62, cr: 0.34, hz: 0.2, st: 0.36, w: -0.45, fx: 0.44, fy: 0.12, fz: 0.2 }),
          t: 0.14,
          hold: 0.55,
        },
        // behind the shield, spear levelled
        charge: {
          wind: pose({ px: -0.4, py: 0.16, pz: -0.08, a: 0.05, p: 0.04, tw: -0.45, ln: 0.34, cr: 0.2, hz: -0.1, st: 0.34, w: 1.1, fx: 0.1, fy: 0.24, fz: 0.46 }),
          hit: pose({ px: -0.34, py: 0.18, pz: 0.36, a: 0.02, p: 0.0, tw: -0.1, ln: 0.5, cr: 0.2, hz: 0.12, st: 0.34, w: 0.5, fx: 0.08, fy: 0.24, fz: 0.48 }),
          t: 0.12,
          hold: 0.7,
        },
      },
      extra(h, t, dt, a, busy) {
        // the shield rides on the forearm and turns to face you
        const J = h.j,
          s = J.shield;
        s.position.copy(J.haL.position).add(G.set(0.04 - busy * 0.05, 0.04, 0.09));
        s.rotation.set(-0.08 + h.p.ln * -0.5, 0.42 - busy * 0.3 - h.p.tw * 0.6, -0.05);
      },
    };
  })(),
  sentinel: (() => {
    // the column is too heavy for him to carry gladly: it lies on his shoulder
    const rest = pose({ px: -0.36, py: 0.2, pz: 0.26, a: -2.95, p: 0.62, r: 0, fx: 0.43, fy: -0.15, fz: 0.08, st: 0.1, ln: 0.05, cr: 0.03, hd: 0.2 }),
      walk = pose({ ln: 0.14, py: 0.17, hd: 0.12 }, rest);
    return {
      size: 1.52,
      h: 3.7,
      odd: 0.25,
      slow: 1,
      look: { trim: 0xb98f45, vein: 0, hone: 0.5 },
      rest,
      walk,
      moves: {
        blow: {
          wind: pose({ px: -0.36, py: 0.5, pz: -0.06, a: -2.35, p: 0.34, lo: -0.3, lh: 1, tw: -0.95, ln: 0.0, sd: -0.14, cr: 0.12, hz: -0.14, hx: -0.06, st: 0.32, w: 0.8 }),
          hit: pose({ px: 0.06, py: 0.12, pz: 0.5, a: 1.5, p: -0.24, lo: -0.28, lh: 1, tw: 0.85, ln: 0.38, sd: 0.14, cr: 0.24, hz: 0.2, hx: 0.06, st: 0.38, w: -0.3 }),
          t: 0.19,
          hold: 0.62,
        },
        slam: {
          wind: pose({ px: -0.1, py: 0.92, pz: 0.02, a: 0, p: 2.45, lo: -0.28, lh: 1, tw: -0.12, ln: -0.3, cr: -0.02, hz: -0.15, st: 0.24, w: 1.1, hd: 0.12 }),
          hit: pose({ px: -0.05, py: -0.02, pz: 0.5, a: 0, p: -0.42, lo: -0.28, lh: 1, tw: 0.04, ln: 0.78, cr: 0.4, hz: 0.2, st: 0.4, w: -0.4 }),
          t: 0.15,
          hold: 0.75,
        },
      },
    };
  })(),
  weaver: (() => {
    const rest = pose({ px: -0.56, py: 0.4, pz: 0.3, fx: 0.56, fy: 0.4, fz: 0.3, cr: 0, hd: 0.08, w: 0.1 });
    return {
      size: 1.16,
      h: 2.9,
      empty: true,
      look: { trim: 0xc99a48, vein: 0, hone: 0.4 },
      rest,
      walk: pose({ ln: 0.16, w: 0.5 }, rest),
      floats: (t, a) => 0.26 + 0.05 * sin(t * 1.3) + 0.12 * a,
      moves: {
        // all four hands draw the light in, and give it back
        blow: {
          wind: pose({ px: -0.2, py: 0.62, pz: 0.32, fx: 0.2, fy: 0.62, fz: 0.32, ln: -0.14, w: 0.9, hd: -0.1 }, rest),
          hit: pose({ px: -0.5, py: 0.5, pz: 0.52, fx: 0.5, fy: 0.5, fz: 0.52, ln: 0.26, w: -0.2, hd: 0.1 }, rest),
          t: 0.16,
          hold: 0.5,
        },
        // or lift it over her head
        halo: {
          wind: pose({ px: -0.34, py: 1.0, pz: 0.1, fx: 0.34, fy: 1.0, fz: 0.1, ln: -0.2, w: 1.2, hd: -0.25 }, rest),
          hit: pose({ px: -0.6, py: 0.1, pz: 0.36, fx: 0.6, fy: 0.1, fz: 0.36, ln: 0.2, w: -0.2, hd: 0.16 }, rest),
          t: 0.18,
          hold: 0.5,
        },
      },
      extra(h, t, dt, a, busy) {
        // the lower pair follows the upper, a little late, and never quite still
        glide(h.f.lowx ??= { x: 0.44, v: 0 }, 0.8 * abs(h.p.fx) + 0.06 - 0.12 * busy, 7, dt);
        glide(h.f.lowy ??= { x: 0, v: 0 }, h.p.fy * 0.55 - 0.22 + 0.1 * busy, 7, dt);
        glide(h.f.lowz ??= { x: 0.34, v: 0 }, h.p.fz + 0.08, 7, dt);
        for (const [n, q] of [
          ['R2', -1],
          ['L2', 1],
        ]) {
          H.set(q * (h.f.lowx.x + 0.02 * sin(t * 1.1 + q)), h.f.lowy.x + 0.03 * sin(t * 1.4 + q * 0.7), h.f.lowz.x);
          h.arm(n, H, G.copy(H), 0, POLE.set(q * 0.7, -0.75, -0.3), Y);
        }
      },
    };
  })(),
  choir: (() => {
    const rest = pose({ px: -0.42, py: -0.03, pz: 0.14, fx: 0.42, fy: -0.03, fz: 0.14, cr: 0 });
    return {
      size: 0.82,
      h: 2.1,
      empty: true,
      legs: [0.9, -0.17],
      hem: 0.4,
      look: { trim: 0xc99a48, vein: 0, hone: 0.4 },
      rest,
      walk: pose({ ln: 0.2, pz: 0.04, fz: 0.04 }, rest),
      floats: (t, a) => 0.42 + 0.07 * sin(t * 1.9) + 0.2 * a,
      moves: {
        // it breathes in, all four wings spread, and lets go of one note
        blow: {
          wind: pose({ px: -0.5, py: 0.36, pz: 0.16, fx: 0.5, fy: 0.36, fz: 0.16, ln: -0.26, w: 1, hd: -0.34 }, rest),
          hit: pose({ px: -0.3, py: 0.16, pz: 0.42, fx: 0.3, fy: 0.16, fz: 0.42, ln: 0.36, w: -0.7, hd: 0.1 }, rest),
          t: 0.15,
          hold: 0.45,
        },
      },
      extra(h, t, dt, a, busy) {
        const J = h.j,
          F = h.f;
        // four wings, beating faster the closer it is to singing; the lower pair comes after
        F.beat = ((F.beat ?? h.ph * TAU) + dt * (5.6 + 3 * h.go + 6 * a)) % TAU;
        const amp = (0.3 + 0.08 * h.go) * (1 - 0.6 * a),
          b = (k) => sin(F.beat - k) * amp;
        for (const [n, q] of [
          ['R', -1],
          ['L', 1],
        ]) {
          const w = h.p.w;
          J['wi' + n].rotation.set(-0.12, q * (-0.1 * w - 0.12 * cos(F.beat)), q * (b(0) + 0.22 * w));
          J['wj' + n].rotation.set(0, q * -0.18 * cos(F.beat - 0.8) * (1 - 0.5 * a), q * (b(0.9) * 1.2 + 0.2 * w));
          J['wk' + n].rotation.set(-0.08, q * (-0.08 * w - 0.08 * cos(F.beat - 1)), q * (b(1.1) * 0.85 - 0.2 * w));
          J['wl' + n].rotation.set(0, 0, q * (b(1.9) * 1.1 - 0.15 * w));
        }
        // when nobody is looking the head tips further than a neck should allow, and ticks
        const odd = h.calm * smooth(0.35, 0.8, sin(t * 0.55 + F.seed));
        h.head.rotation.z += odd * 0.7 + (odd > 0.3 && sin(t * 23) > 0.93 ? 0.09 : 0);
        // the censer hangs true, whatever he does, and swings wide when the note is let go
        const g = J.gear,
          T1 = h.torso.rotation;
        spring((F.swing ??= { x: 0, v: 0 }), clamp(h.go * 0.35 - h.p.ln * 0.2, -0.6, 0.6) + (h.since < 0.3 ? -0.9 : 0), 42, 3.2, dt);
        g.position.set(0.16, 0.02, 0.25);
        g.rotation.set(-T1.x - h.hips.rotation.x + F.swing.x + 0.07 * sin(t * 2.2), 0, -T1.z + 0.1 * sin(t * 1.7) - F.sway.x * 0.5);
        h.glow.color.setScalar(GLOW * (0.8 + 0.1 * sin(t * 3.1) + 0.5 * a));
      },
    };
  })(),
  candle: (() => {
    const rest = pose({ px: -0.47, py: 0.06, pz: 0.26, a: 0, p: 1.52, fx: 0.46, fy: -0.06, fz: 0.18, st: 0.05, cr: 0.0, hd: 0.14 });
    return {
      size: 1.5,
      h: 3.3,
      odd: 0.35,
      slow: 1,
      look: { trim: 0xc08d38, vein: 0, hone: 0.3 },
      rest,
      walk: pose({ ln: 0.07, p: 1.46, pz: 0.3 }, rest),
      moves: {
        // she lifts the light over everyone, and brings it down
        blow: {
          wind: pose({ px: -0.4, py: 0.5, pz: 0.32, p: 1.56, fx: 0.5, fy: 0.62, fz: 0.26, ln: -0.12, cr: -0.03, hd: -0.26 }, rest),
          hit: pose({ px: -0.42, py: 0.02, pz: 0.42, p: 1.36, fx: 0.4, fy: 0.2, fz: 0.48, ln: 0.16, cr: 0.06, hd: 0.14 }, rest),
          t: 0.2,
          hold: 0.6,
        },
      },
      extra(h, t, dt, a) {
        h.glow.color.setScalar(GLOW * (0.84 + 0.05 * sin(t * 1.5) + 0.05 * sin(t * 13) * sin(t * 5.3) + 0.5 * smooth(0.05, 0.7, a)));
      },
    };
  })(),
  bellbearer: (() => {
    // the pole stands beside him like a staff; what he carries on his back bows him
    const rest = pose({ px: -0.5, py: 0.02, pz: 0.28, p: 1.5, fx: 0.47, fy: -0.08, fz: 0.14, st: 0.1, ln: 0.09, cr: 0.05, hd: 0.06 }),
      walk = pose({ ln: 0.17, p: 1.42, pz: 0.32 }, rest);
    return {
      size: 1.6,
      h: 4.1,
      odd: 0.2,
      slow: 1,
      look: { trim: 0xb98a42, vein: 0, hone: 0.42, crazed: 1 },
      rest,
      walk,
      moves: {
        blow: {
          wind: pose({ px: -0.4, py: 0.44, pz: -0.06, a: -2.3, p: 0.36, lo: -0.42, lh: 1, tw: -0.9, ln: 0.02, sd: -0.12, cr: 0.16, hz: -0.14, hx: -0.06, st: 0.33 }),
          hit: pose({ px: 0.05, py: 0.12, pz: 0.52, a: 1.45, p: -0.2, lo: -0.4, lh: 1, tw: 0.82, ln: 0.38, sd: 0.12, cr: 0.25, hz: 0.2, hx: 0.06, st: 0.38 }),
          t: 0.19,
          hold: 0.62,
        },
        slam: {
          wind: pose({ px: -0.12, py: 0.86, pz: 0.04, a: 0, p: 2.3, lo: -0.4, lh: 1, tw: -0.14, ln: -0.26, cr: 0.0, hz: -0.15, st: 0.26, hd: 0.1 }),
          hit: pose({ px: -0.05, py: -0.02, pz: 0.52, a: 0, p: -0.38, lo: -0.4, lh: 1, tw: 0.04, ln: 0.72, cr: 0.38, hz: 0.2, st: 0.4 }),
          t: 0.15,
          hold: 0.72,
        },
        // he plants the pole, leans back until the bell hangs clear, and throws himself forward
        toll: {
          wind: pose({ px: -0.4, py: 0.1, pz: 0.46, a: 0, p: 1.56, fx: 0.52, fy: 0.3, fz: 0.1, ln: -0.42, cr: 0.14, hz: 0.06, st: 0.24, hd: -0.3 }),
          hit: pose({ px: -0.38, py: -0.02, pz: 0.52, a: 0, p: 1.5, fx: 0.42, fy: -0.2, fz: 0.36, ln: 0.56, cr: 0.34, hz: -0.05, st: 0.34, hd: 0.3 }),
          t: 0.2,
          hold: 0.95,
        },
      },
      extra(h, t, dt, a) {
        // flames gutter; the lantern brightens before a blow
        h.glow.color.setScalar(GLOW * (0.86 + 0.05 * sin(t * 1.6 + h.f.seed) + 0.05 * sin(t * 13) * sin(t * 5.3) + 0.4 * smooth(0.1, 0.8, a)));
      },
      last(h, t, dt) {
        // the bell is chained to him, and gives a little; its clapper hangs true, and is always late
        const J = h.j,
          { f, p, s } = h,
          T1 = h.torso.rotation,
          toll = h.M.move === 'toll' && h.since < 1.1;
        spring((f.bell ??= { x: 0, v: 0 }), clamp(-p.ln * 0.22 - s.ln.v * 0.02 + 0.03 * h.go * sin(TAU * 2 * h.ph), -0.2, 0.2), 150, 9, dt);
        spring((f.roll ??= { x: 0, v: 0 }), clamp(-f.sway.x * 0.3 + 0.04 * h.go * sin(TAU * h.ph) - s.tw.v * 0.012, -0.16, 0.16), 120, 8, dt);
        J.cape.rotation.set(f.bell.x, 0, f.roll.x);
        J.cape.updateMatrix();
        J.shield.position.copy(PIVOT).applyEuler(J.cape.rotation).add(J.cape.position);
        spring((f.clap ??= { x: 0, v: 0 }), clamp(-T1.x - h.hips.rotation.x, -0.55, 0.35) + (toll ? 0.5 * sin(h.since * 15) * (1 - h.since / 1.1) : 0), 60, 2.6, dt);
        J.shield.rotation.set(f.clap.x, 0, clamp(-T1.z - f.roll.x * 2 + 0.05 * sin(t * 1.7), -0.3, 0.3));
      },
    };
  })(),
  seraph: (() => {
    const rest = pose({ px: -0.46, py: 0.04, pz: 0.26, p: 1.48, fx: 0.44, fy: -0.1, fz: 0.16, cr: 0, hd: 0.1 }),
      walk = pose({ ln: 0.24, p: 1.3, pz: 0.3, w: 0.2 }, rest);
    return {
      size: 1.34,
      h: 3.5,
      look: { trim: 0xc99a48, vein: 0, hone: 0.42, crazed: 1 },
      rest,
      walk,
      legs: [0.95, -0.1],
      floats: (t, a) => 0.36 + 0.06 * sin(t * 1.5) + 0.16 * a,
      moves: {
        // the wings are drawn in, and thrown open: glass goes everywhere
        blow: {
          wind: pose({ px: -0.3, py: 0.42, pz: 0.2, a: -0.3, p: 1.3, fx: 0.24, fy: 0.42, fz: 0.34, ln: 0.12, w: -1, hd: 0.3 }, rest),
          hit: pose({ px: -0.56, py: 0.3, pz: 0.16, a: -0.5, p: 1.2, fx: 0.58, fy: 0.3, fz: 0.2, ln: -0.12, w: 1.2, hd: -0.16 }, rest),
          t: 0.16,
          hold: 0.6,
        },
        // down along the spear
        charge: {
          wind: pose({ px: -0.34, py: 0.36, pz: -0.14, a: 0.1, p: -0.08, lo: 0.52, lh: 1, tw: -0.6, ln: -0.06, w: 1.2, hd: 0.05 }),
          hit: pose({ px: -0.18, py: 0.22, pz: 0.4, a: 0.02, p: -0.06, lo: 0.36, lh: 1, tw: 0.24, ln: 0.62, w: -1.1, hd: -0.1 }),
          t: 0.12,
          hold: 0.75,
        },
      },
      extra(h, t, dt, a) {
        h.glow.color.setScalar(GLOW * (0.72 + 0.07 * sin(t * 1.3 + h.f.seed) + 0.45 * smooth(0.05, 0.8, a) + (h.since < 0.35 ? 0.5 * (1 - h.since / 0.35) : 0)));
      },
      last(h, t) {
        // three pairs, one after another
        const J = h.j,
          w = h.p.w,
          rate = 2.1,
          amp = 0.1 + 0.05 * h.go,
          back = h.f.cape.x * 0.4;
        for (const [n, q] of [
          ['R', -1],
          ['L', 1],
        ])
          for (const [A2, B2, lag, up, reach] of WINGS6) {
            const b = sin(t * rate - lag) * amp,
              c = sin(t * rate - lag - 0.8) * amp;
            // drawn in they fold towards the front, open they stand back and spread
            J[A2 + n].rotation.set(-0.06 * w, q * (-0.1 - w * 0.5 * reach + back + b * 0.4), q * (b + w * up - h.s.w.v * 0.004));
            J[B2 + n].rotation.set(0, q * (-0.32 * w * reach - c * 0.5), q * (c * 1.1 + w * up * 0.6 - h.s.w.v * 0.01));
          }
      },
    };
  })(),
};
export const HOSTS = Object.keys(KINDS);
export const hostLook = (kind) => KINDS[kind].look;
// all that is particular to one of them, for whoever has a newer body for it (js/locals.js)
export const hostKind = (kind) => KINDS[kind];

const Y = V(),
  X = V(),
  Z = V(),
  G = V(),
  G2 = V(),
  H = V(),
  POLE = V(),
  M4 = new T.Matrix4(),
  OUT_R = V(-0.8, -0.62, -0.35),
  OUT_L = V(0.8, -0.62, -0.35),
  TUCK_R = V(-0.35, -0.8, -0.6),
  TUCK_L = V(0.3, -0.6, -1);
const HANG = { wiR: 'torso', wjR: 'wiR', wiL: 'torso', wjL: 'wiL', cape: 'torso', train: 'cape', gear: 'torso', shield: 'torso', wkR: 'torso', wlR: 'wkR', wkL: 'torso', wlL: 'wkL' };
for (const n of ['R', 'L']) (HANG['wm' + n] = 'torso'), (HANG['wn' + n] = 'wm' + n);
for (const n of ['R2', 'L2']) for (const k of ['ua', 'la', 'ha']) HANG[k + n] = 'torso';

class Host extends Limbs {
  // own: { k, shape, bones, frames, size, hang }, for somebody with a skeleton and a sculpture of their own (js/boss_shelf.js)
  constructor(M, mat, glow, kind, own) {
    super();
    const K = (this.k = own?.k ?? KINDS[kind]),
      shape = own?.shape ?? shapeOf(kind);
    if (own) this.size = own.size;
    this.span = this.size.thigh + this.size.shin - 0.045;
    this.M = M;
    this.glow = glow;
    this.root = M.root;
    this.body = M.body;
    this.body.scale.setScalar(K.size);
    const sk = this.bones(this.body, own?.bones ?? BONES, own?.frames ?? FRAMES, own ? { ...HANG, ...own.hang } : HANG, shape.used),
      here = new T.Matrix4(),
      reach = new T.Sphere(V(0, 1.2, 0), own ? 4 : 2.6),
      skin = (geo, m) => {
        const s = new T.SkinnedMesh(geo, m);
        s.bind(sk, here);
        s.boundingSphere = reach;
        this.body.add(s);
        return s;
      };
    const main = (this.main = skin(shape.main, mat));
    if (shape.glow) skin(shape.glow, glow);
    // a plain figure casts the shadow
    if (shape.low) {
      const low = skin(shape.low, mat);
      low.castShadow = true;
      low.layers.set(CASTER);
    } else standIn(main);
    this.sh.R2 = V(...LOW.R);
    this.sh.L2 = V(...LOW.L);
    M.drop = () => sk.dispose();
    M.h = K.h;
    this.p = { ...K.rest }; // the pose, and how fast each part of it is changing
    this.s = Object.fromEntries(PK.map((k) => [k, { x: K.rest[k], v: 0 }]));
    const s = (x = 0) => ({ x, v: 0 });
    this.f = { cape: s(), train: s(), sway: s(), front: s(), back: s(), head: s(), nod: s(), wing: s(), hip: s(this.size.hip), seed: Math.random() * TAU };
    this.feet = new Feet();
    this.home = [
      [0.2, 0],
      [-0.2, 0],
    ];
    this.at = { t: 0, x: 0, z: 0, yaw: 0, vx: 0, vz: 0, turn: 0 };
    this.go = 0;
    this.ph = Math.random();
    this.interrupt();
    this.calm = 1;
    this.quiet = 9;
    this.free = !!K.floats;
  }
  // Breaking guard during the final part of a warning must also arrest
  // the weapon. Let the pose ease back without carrying swing momentum.
  interrupt() {
    this.strike = null;
    this.since = 9;
    this.was = 0;
    this.hot = false;
    for (const c of PK) this.s[c].v = 0;
  }
  // what the pose should be now, channel by channel, and how hard to pull towards it
  aim() {
    const { k: K, M, p, since, go } = this,
      striking = this.strike && since < this.strike.hold,
      move = striking ? this.strike : K.moves[M.move] ?? K.moves.blow,
      a = M.atk;
    for (const c of PK) p[c] = lerp(K.rest[c], K.walk[c], go);
    if (a > 0 && a < 0.9 && !striking) {
      const q = smooth(0, 0.62, a),
        more = 0.08 * smooth(0.6, 0.9, a); // and a little further, just before
      for (const c of PK) p[c] = lerp(p[c], move.wind[c], q) + (c === 'lh' ? 0 : (move.wind[c] - move.hit[c]) * more);
      return 15;
    }
    if (striking) {
      const e = 1 - (1 - clamp(since / move.t, 0, 1)) ** 2,
        on = 0.06 * smooth(move.t, move.hold, since);
      for (const c of PK) p[c] = lerp(move.wind[c], move.hit[c], c === 'lh' ? 1 : e + on);
      return 62;
    }
    return 8.5;
  }
  update(t, dt, mv) {
    const { M, p, s, f, root, k: K, at, j: J } = this,
      a = M.atk,
      kk = root.scale.x * K.size;
    // reading the fight: when a wind-up lets go, the blow starts
    // (it starts a tenth of the wind-up early, so that steel and harm arrive together)
    // A rush keeps atk at 1 all the way across the floor. Start the clock
    // only once, and finish the sweep even if a follow-up slam is queued.
    if (!this.hot && (a > 0.9 || (a > 0 && a < this.was && this.was > 0.82))) {
      this.since = 0;
      this.hot = true;
      this.strike = K.moves[M.move] ?? K.moves.blow;
    } else this.since += dt;
    if (a < 0.3) this.hot = false;
    this.was = a;
    this.quiet = a > 0.02 || mv > 0.6 ? 0 : this.quiet + dt;
    this.calm = damp(this.calm, this.quiet > 1.6 ? 1 : 0, this.quiet > 1.6 ? 1.5 : 7, dt);

    // the ground really covered
    const yaw = root.rotation.y;
    if (dt > 1e-4) {
      const vx = (root.position.x - at.x) / dt,
        vz = (root.position.z - at.z) / dt,
        ok = vx * vx + vz * vz < 900 && at.t;
      at.vx = damp(at.vx, ok ? vx : 0, 14, dt);
      at.vz = damp(at.vz, ok ? vz : 0, 14, dt);
      at.turn = damp(at.turn, at.t ? clamp(angDiff(at.yaw, yaw) / dt, -8, 8) : 0, 10, dt);
      at.t = 1;
    }
    at.x = root.position.x;
    at.z = root.position.z;
    at.yaw = yaw;
    const cs = cos(yaw),
      sn = sin(yaw),
      side = (at.vx * cs - at.vz * sn) / kk,
      fore = (at.vx * sn + at.vz * cs) / kk,
      v = Math.hypot(side, fore),
      busy = this.since < 0.4 ? 1 : smooth(0, 0.3, a);
    this.go = damp(this.go, smooth(0.25, 1.1, v) * (1 - busy), 11, dt);
    const go = this.go,
      dir = v > 0.1 ? 1 / v : 0,
      // long steps, a few of them
      rate = 0.75 + 0.27 * v,
      stance = clamp(0.64 - v * 0.035, 0.42, 0.64);
    this.ph = (this.ph + dt * rate * (v > 0.2 ? 1 : 0)) % 1;
    const c = this.ph,
      beat = cos(TAU * (c - stance / 2)) * go,
      two = cos(TAU * 2 * (c - stance / 2)) * go,
      br = sin(t * 1.8),
      slow = sin(t * 0.62) * (1 - go) * (1 - busy);
    this.breath = br * 0.01;

    const w = this.aim();
    p.a = s.a.x + angDiff(s.a.x, p.a); // the shorter way round
    if (dt > 0) for (const q of PK) p[q] = glide(s[q], p[q], w, dt);
    else for (const q of PK) ((s[q].x = p[q]), (s[q].v = 0));

    // hips and feet
    const wide = (this.size.wide ?? 0.17) + 0.07 * busy,
      fall = 1 - go * 0.45;
    for (let i = 0; i < 2; i++) {
      const q = i ? -1 : 1;
      this.home[i][0] = q * wide * fall;
      this.home[i][1] = q * p.st * (1 - go);
    }
    let sink = 0;
    if (!this.free) {
      this.feet.update({ dt, x: at.x, z: at.z, yaw, k: kk, vx: at.vx, vz: at.vz, c, stance, period: 1 / rate, go, lift: 0.1 + 0.05 * v, loose: root.position.y > 0.05, quick: busy > 0.3, slack: 0.12 }, this.home);
      sink = max(0, this.size.hip + (this.size.hipY ?? -0.05) - (Math.sqrt(max(0.2, this.span ** 2 - this.feet.need ** 2)) + this.size.ankle));
    }
    const hy = glide(f.hip, this.size.hip - p.cr - 0.02 * go - sink * 0.8, 20, dt) - two * 0.022 + br * 0.004 + (K.floats ? K.floats(t, a) : 0),
      hipYaw = p.tw * 0.4 - beat * 0.0 + sin(TAU * (c - stance / 2)) * -0.12 * go + slow * 0.04;
    this.hips.position.set(p.hx + slow * 0.022 + beat * 0.028, hy, p.hz);
    this.hips.rotation.set(p.ln * 0.25, hipYaw, beat * 0.05 - slow * 0.03, 'YXZ');
    const chest = p.tw + sin(TAU * (c - stance / 2)) * 0.1 * go + slow * 0.05;
    this.torso.rotation.set(p.ln * 0.75 + br * 0.012 + fore * 0.012, chest - hipYaw, p.sd - beat * 0.035 + slow * 0.04 - clamp(at.turn * v * 0.012, -0.12, 0.12), 'YXZ');
    // the head keeps its eyes on you; when nobody is there it wanders, further than it ought to
    const odd = this.calm * smooth(0.3, 0.85, sin(t * 0.42)) * (K.odd ?? 1);
    glide(f.head, -chest * 0.85 + odd * 1.1 + sin(t * 0.5) * 0.12 * this.calm, 9, dt);
    glide(f.nod, p.hd - p.ln * 0.6 - 0.02 * br, 12, dt);
    this.head.rotation.set(f.nod.x, f.head.x, -p.sd * 0.6 + odd * 0.2 + sin(t * 0.7) * 0.03, 'YXZ');

    /* what he holds */
    const ca = cos(p.a),
      sa = sin(p.a),
      pp = p.p + two * 0.02 + br * 0.008,
      cp = cos(pp),
      sp = sin(pp),
      cr = cos(p.r),
      sr = sin(p.r);
    Y.set(sa * cp, sp, ca * cp);
    X.set(ca * cr - sa * sp * sr, cp * sr, -sa * cr - ca * sp * sr).normalize();
    Z.crossVectors(X, Y);
    const g = J.gear;
    g.quaternion.setFromRotationMatrix(M4.makeBasis(X, Y, Z));
    g.position.set(p.px, p.py + this.breath, p.pz + sin(TAU * c) * 0.03 * go);
    // empty hands drift
    if (K.empty) this.arm('R', H.copy(g.position), G.copy(H), 0, POLE.lerpVectors(TUCK_R, OUT_R, 0.8), Y);
    else this.arm('R', g.position, g.position, 1, POLE.lerpVectors(TUCK_R, OUT_R, busy), Y);
    H.set(p.fx, p.fy + this.breath + abs(beat) * 0.02, p.fz - sin(TAU * (c - 0.1)) * 0.16 * go * (K.shield ? 0.2 : 1));
    this.arm('L', G.copy(g.position).addScaledVector(Y, p.lo), G2.copy(H), clamp(p.lh, 0, 1), POLE.lerpVectors(TUCK_L, OUT_L, max(busy, p.lh)), Y);
    K.extra?.(this, t, dt, a, busy);

    /* legs */
    let up = 0,
      down = 0;
    for (let i = 0; i < 2; i++) {
      const q = i ? -1 : 1,
        F = this.feet.f[i];
      if (this.free) H.set(q * (K.legs?.[2] ?? 0.09), hy - (K.legs?.[0] ?? 0.93) + (i ? 0.03 : 0), (K.legs?.[1] ?? -0.12) - 0.16 * go + 0.03 * sin(t * 1.3 + i));
      else H.set(F.lx, this.size.ankle + F.y, F.lz);
      const phi = this.leg(i ? 'R' : 'L', q, H, this.free ? 0.95 : F.pitch, 0);
      up = max(up, phi);
      down = max(down, -phi);
    }
    /* whatever hangs lags behind */
    const hem = K.hem ?? 1;
    J.front.rotation.x = -max(up * 0.7 * hem, spring(f.front, up * 0.8 * hem - fore * 0.03, 120, 11, dt)) + sin(t * 2.3) * 0.02;
    J.back.rotation.x = max(down * 0.6, spring(f.back, down * 0.7 + max(0, fore) * 0.09, 110, 10, dt)) + sin(t * 2.1 + 1) * 0.02;
    const blow = this.since < 0.4 ? 0.35 : 0;
    spring(f.cape, clamp(fore * 0.085, -0.05, 0.45) + blow * 0.5, 60, 9, dt);
    spring(f.train, clamp(fore * 0.13, -0.1, 0.7) + blow, 38, 6, dt);
    spring(f.sway, clamp(at.turn * 0.07 + side * 0.08 - s.tw.v * 0.02, -0.5, 0.5), 45, 7, dt);
    J.cape.rotation.set(max(-0.05, f.cape.x - p.ln * 0.5) + 0.02 * br, -chest * 0.25, -f.sway.x * 0.5 + 0.02 * sin(t * 1.4));
    J.train.rotation.set(max(-0.12, f.train.x * 0.8 + 0.05 * sin(t * 1.9 - 1)), -chest * 0.2, -f.sway.x + 0.05 * sin(t * 1.4 - 1));
    // wings breathe, open for a blow, and beat down with it
    const open = p.w,
      flap = 0.04 * sin(t * 1.5) + 0.05 * two;
    for (const [n, q] of [
      ['R', -1],
      ['L', 1],
    ]) {
      J['wi' + n].rotation.set(-0.1 * open, q * (-0.12 - open * 0.55 + f.cape.x * 0.3), q * (flap + open * 0.34 + s.w.v * 0.01));
      J['wj' + n].rotation.set(0, q * -0.25 * open, q * (0.05 * sin(t * 1.5 - 0.9) + open * 0.5 - s.w.v * 0.03 + 0.05 * two));
    }
    K.last?.(this, t, dt, a, busy);
  }
}
export function hostModel(M, mat, glow, kind = M.kind, own = null) {
  const h = new Host(M, mat, glow, kind, own);
  M.host = h;
  M.update = (t, dt, mv) => h.update(t, dt, mv);
}
