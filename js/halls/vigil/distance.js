// What lies round the Vigil: Ignace's Candle Tower to the north, ruins adrift on rocks of their own, and the clouds under all of it.
import { closeArea } from '../pack.js';
import { cloud, mist } from '../air.js';
import { boulder } from '../stone.js';
import { taper } from './candles.js';
import { islet } from '../ruins.js';

const { sin, cos, PI, abs, max, min } = Math;
const ADRIFT = [[30, -230, 4, 13, 14], [215, -240, 10, 13, 13], [5, 25, -8, 8, 7], [40, 32, -6, 9, 8], [185, 15, -4, 11, 10], [-120, 50, -6, 10, 10], [160, -62, -3, 8, 8], [62, -200, -2, 11, 12], [176, -232, -4, 10, 11], [-60, 38, -9, 8, 9], [70, -286, 2, 11, 13], [172, -290, 6, 12, 12], [-190, -40, -7, 11, 12], [20, -140, -6, 12, 13]];

// The Candle Tower: a stair of ledges that winds up it seven times, buried under the wax of all the candles that ever stood on them. It is
// made of wax from top to bottom, as wax shines through the haze that hides every stone at this distance
const TURNS = 7;
function tower(q, x, y, z, H, R) {
  const { X } = q, at = (t) => R * (0.15 + 0.85 * (1 - t) ** 0.86), frac = (v) => v - Math.floor(v), run = (a) => 0.5 + 0.5 * sin(a * 5 + 1.7 * sin(a * 3)), thin = (a) => abs(sin(a * 11.5 + 2 * sin(a * 2)));
  const skin = (a, t) => { // f: how far up from one ledge to the next one above it
    const f = frac(t * TURNS - a / (2 * PI)), hang = 0.93 - 0.62 * run(a + t * 9) * (0.45 + 0.55 * thin(a + t * 5)), out = f < 0.07 ? 1 - (f / 0.07) * 0.24 : f > hang ? 0.76 + 0.27 * min(1, (f - hang) / 0.16) : 0.76;
    return [at(t) * (out + 0.02 * sin(a * 23 + 2 * sin(a * 5)) + 0.012 * sin(a * 41 + t * 3)), f, hang];
  };
  X.grid(196, 144, (t, u) => { const a = u * 2 * PI, [r, f, hang] = skin(a, t), lit = f < 0.24 ? 0.52 * (1 - f / 0.24) ** 1.6 : 0, lip = f > hang ? 0.2 - 0.12 * (f - hang) : 0.045; return [x + sin(a) * r, y + H * t, z + cos(a) * r, max(lit, lip) * (0.75 + 0.25 * sin(a * 7 + t * 30))]; });
  // the candles on its ledges
  for (let k = 0.35; k < TURNS - 0.05;) {
    const a = frac(k) * 2 * PI, t = (Math.floor(k) + frac(k) + 0.02) / TURNS, r = at(t) * 0.92; k += (1.5 + q.X.R(1.4)) / (2 * PI * at(t)); if (cos(a) < -0.45) continue;
    const s = 0.6 + 0.5 * (1 - t), n = 1 + (q.X.R(3) | 0); for (let i = 0; i < n; i++) taper(q, x + sin(a) * r + q.X.R(-0.7, 0.7) * s, y + H * t - 0.1, z + cos(a) * r + q.X.R(-0.4, 0.4) * s, q.X.R(0.2, 0.42) * s, q.X.R(1, 3.6) * s, { size: 1.35, cool: 0.22, floor: null });
    if (q.X.R() < 0.2) q.c.w.halos.push([x + sin(a) * r, y + H * t + 2, z + cos(a) * r + 1, 9 * s, 0xff9a48]);
  }
  taper(q, x, y + H * 0.985, z, 1.9, 7, { size: 3, halo: true, floor: null }); q.c.w.halos.push([x, y + H + 9, z, 24, 0xffa04a], [x, y + H * 0.6, z + R, 30, 0xb8652c], [x, y + H * 0.25, z + R, 42, 0xa85a28]);
}

export function abyss(c) {
  const x = 120, z = -330, y = -16, id = 'candle tower rock', { S, X } = c.area(id);
  S.part('adrift', () => { boulder(S, [x, y - 21, z], [27, 25, 24], 47, [0.27, 0.28, 0.32], { detail: 8 }); for (const [u, v, r] of [[-20, 6, 10], [19, 9, 12], [6, 17, 9], [-9, 18, 7]]) boulder(S, [x + u, y - 6 - r * 0.4, z + v], [r, r * 1.2, r], 50 + r, [0.27, 0.28, 0.32], { detail: 5 }); });
  tower({ c, S, X, y }, x, y - 2, z, 72, 19); c.far.push([x, z, 50]); closeArea(c, id);
  for (const [i, [u, v, h, w, H]] of ADRIFT.entries()) { const a = 'adrift ' + i, Q = c.plan.thrift(c.area(a).S, a); islet(c, Q, u, h, v, Math.atan2(100 - u, -60 - v) * 0.5, { w, h: H, seed: i + 3, tone: 0.4 }); closeArea(c, a); }
  if (c.w.fit) return; const R = c.R;
  mist(c, x, y + 46, z - 26, 120, 110, 0xa86a30, 0.3);
  for (let i = 0; i < 18; i++) { const v = 90 - i * 27; for (const s of [-1, 1]) cloud(c, 60 + s * R(60, 190), R(-22, -12), v + R(-8, 8), R(110, 180), R(30, 46), i % 2 ? 0x7f93b4 : 0x8ba4c0, 0.62); }
  for (const [u, v, w] of [[20, -40, 120], [-40, 30, 130], [60, 20, 90], [10, -70, 120], [90, -70, 60], [150, -70, 70], [40, -150, 110], [205, -150, 120], [70, -225, 90], [170, -225, 90], [120, -290, 170], [30, -300, 150], [215, -300, 150], [-130, 40, 110], [-150, -50, 120], [170, 30, 110]]) { cloud(c, u, -13, v, w, 26, 0x93a9c8, 0.7); mist(c, u, -7, v + 4, w * 0.9, 24, 0x6f88ae, 0.28); }
}
