// Bent timber and what is built of it: the frames of wrecks, broken ends, planks on the salt, and the low banks the wrecks lie on.
import { TAU } from '../../../gfx.js';
import { angle, at, box2, len, lerp, rad } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { add, cross, dot, mix3, pick, sub, unit } from './bench.js';
import { INK, coat } from './materials.js';
import { Ch, F, ROPE, W, curve, lantern, place, shade } from './parts.js';

const { sin, cos, max, min, floor, ceil, hypot, round, PI } = Math;
// Timber that stood in the salt for years has gone grey as bone. The darkest is still tarred
export const grey = (color, r = 0.5) => { const c = coat(color); if (c[0] !== 'wood') return c; const l = c[1][0]; return l < 0.15 ? shade(W('timber'), 0.72 + 0.4 * r) : l < 0.3 ? shade(W('bone'), 0.62 + 0.3 * r) : shade(W('bone'), 0.85 + 0.3 * r); };
// A timber bent through points. size(t) gives [across the bend, along `side`]
export function bent(k, P, size, c, side, { tone, split = 0, seed = 1, cap = true } = {}) {
  const m = P.length, rows = P.map((p, i) => { const d = unit(sub(P[min(m - 1, i + 1)], P[max(0, i - 1)])), s = unit(add(side, d, -dot(side, d))), u = cross(s, d), t = i / (m - 1), [w, h] = size(t), g = 1 + 0.05 * sin(i * 2.7 + seed * 9), x = (h / 2) * g, y = (w / 2) * (2 - g), b = min(x, y) * 0.34; return [[-x + b, y], [x - b, y], [x, y - b], [x, -y + b], [x - b, -y], [-x + b, -y], [-x, -y + b], [-x, y - b]].map(([X, Y]) => [0, 1, 2].map((q) => p[q] + s[q] * X + u[q] * Y)); });
  for (let j = 0; j < 8; j++) k.sheet(rows.map((r) => [r[j], r[(j + 1) % 8]]), c, { along: true, tone: j % 2 ? (...a) => (tone?.(...a) ?? 1) * 1.18 : tone, flip: true });
  if (cap) { k.polygon(rows[0], c); k.polygon(rows.at(-1).slice().reverse(), c); }
  if (split) { const e = P.at(-1), d = unit(sub(e, P[m - 2])), s = unit(add(side, d, -dot(side, d))), u = cross(s, d), [w, h] = size(1); for (let j = 0; j < 4; j++) { const o = add(add(add(e, s, (pick(j, seed) - 0.5) * h * 0.7), u, ((j - 2) / 5) * w * 0.8), d, -0.1), l = split * (0.2 + 0.55 * pick(seed, j)); k.tube([o, add(o, d, l)], (f) => (w * 0.26) * (1 - f) + 0.004, c, { n: 4, cap: false }); } }
  return rows;
}
const sideOf = (P) => sub(P(0, 0, 1), P(0, 0, 0));
const crust = (k, P, r, seed, n = 9) => { for (let i = 0; i < n; i++) { const t = pick(seed, i) * TAU, q = P(cos(t) * r * (0.75 + 0.5 * pick(i, seed)), 0, sin(t) * r * (0.7 + 0.5 * pick(i, seed, 2))), s = r * (0.22 + 0.3 * pick(seed, i, 4)); k.lump(q, [s, s * (0.4 + 0.5 * pick(i, 7)), s], i + seed, Ch(i % 3 ? 'pale' : 'sand'), { detail: 2, rough: 0.12, base: -0.3 }); } };

WORKS.rib = (k, p, a, rows, color, face) => { // rows: [across, deep, high, how wide, how thick]
  const P = place(k, p, a), far = k.layer === 'surrounds', per = far ? 3 : 5, pts = curve(rows.map(([x, z, y]) => [x, y, z]), per), n = pts.length, first = Array.isArray(color) ? color[0] : color, seed = pick(p[0], rows.at(-1)[2]), c = grey(first, seed), base = rows[0][2], z = sideOf(P);
  const size = (f) => (t) => { const x = min(rows.length - 1.0001, t * (rows.length - 1)), i = floor(x), q = x - i; return [3, 4].map((e) => (rows[i][e] + (rows[i + 1][e] - rows[i][e]) * q) * f); };
  const path = pts.map(([x, y, v], i) => P(x, i ? y : y - (base < 0.2 ? 0.4 : 0), v)); const w = rows.at(-1)[3];
  bent(k, path, size(0.84), c, z, { seed, split: w > 0.12 ? min(1.4, w * 1.8) : 0, tone: (t) => (base < 0.2 ? 0.55 + 0.6 * min(1, t * 2.2) : 0.95) });
  if (face && !far) { const [, d] = [0, rows[0][4]]; bent(k, pts.map(([x, y, v], i) => { const s = size(1)(i / (n - 1))[1]; return P(x, y, v + s * 0.5); }), (t) => [size(0.7)(t)[0], 0.12], grey(Array.isArray(face) ? face[0] : face, 1 - seed), z); void d; }
  if (far) return; const [w0, d0] = [rows[0][3], rows[0][4]];
  if (coat(first)[0] === 'wood') for (const f of [0.2, 0.52]) { const i = round(f * (n - 1)), o = path[i], d = unit(sub(path[i + 1], path[i - 1])), s = size(0.9)(f); bent(k, [add(o, d, -0.09), add(o, d, 0.09)], () => s, shade(F('iron'), 0.6), z); }
  if (base < 0.2) crust(k, (u, y, v) => P(rows[0][0] + u, y, rows[0][1] + v), (w0 + d0) * 0.42, seed * 50);
};
WORKS.frames = (k, p, a, heights, step = 6.8, bow = 2.4, bays = []) => {
  const far = k.layer === 'surrounds', R = heights.map((h, i) => { const t = (2 * i) / (heights.length - 1) - 1, q = at(p, a, (t * step * (heights.length - 1)) / 2, bow * t * t), S = [[0, 0, 0, 1.7, 1.15], [-1.15, 0, 1.65, 1.4, 1.1], [-2.1, 0, h * 0.53, 1.36, 0.96], [-1.85, 0, h * 0.81, 1.12, 0.88], [-0.85 + 0.36 * sin(i * 3.4), 0, h, 0.7, 0.6]]; WORKS.rib(k, q, rad(90) + a, S, i % 3 === 0 ? 0x806e5e : 0x474a4b); if (!far) { k.box(q, 1.5, 1.8, -0.2, 0.62, F('iron'), a); k.box(at(q, a, 0, -1.22), 1.21, 1.55, 1.4, 0.24, F('rust'), a); }
    const C = curve(S.map((r) => [r[0], r[2]]), 8); return { on: (y, out = 0) => { let j = 1; while (j < C.length - 1 && C[j][1] < y) j++; const [u0, y0] = C[j - 1], [u1, y1] = C[j], f = max(0, min(1, (y - y0) / (y1 - y0 || 1))), [x, z] = at(q, rad(90) + a, u0 + (u1 - u0) * f - out); return k.v([x, z], y); }, h }; });
  for (const [i, n] of bays) for (let j = 0; j < n; j++) { const y = 0.42 + j * 0.72, r = pick(i, j, p[0]); if (r < 0.08 || !R[i + 1]) continue; const A = R[i].on(min(y, R[i].h - 0.3), 0.6), B = R[i + 1].on(min(y, R[i + 1].h - 0.3), 0.6), cut = j === n - 1 ? 0.62 : r < 0.24 ? 0.55 + r : 1.04, m = 5, from = pick(j, i, 5) < 0.3 ? -0.14 : -0.03; const path = Array.from({ length: m }, (_, e) => { const t = from + ((cut - from) * e) / (m - 1), v = mix3(A, B, t); v[1] -= 0.05 * sin(PI * t) + (cut < 1 ? 0.12 * t * t : 0); return v; }); k.beam(path, 0.15, 0.68, shade(W(j % 3 === 0 ? 'timber' : 'oak'), 0.62 + 0.42 * r)); if (!far) for (const o of [A, B]) k.lump(o, [0.07, 0.07, 0.07], 1, F('rust'), { detail: 1 }); }
};
WORKS.crook = (k, p, a, path, depth, color = 0x806e5e) => { // path: [across, high, thick]
  const P = place(k, p, a), per = path.length > 2 ? 4 : 1, C = per > 1 ? curve(path.map(([u, y]) => [u, y]), per) : path, n = path.length - 1, w = (t) => { const x = min(n - 1e-4, t * n), i = floor(x); return path[i][2] + (path[i + 1][2] - path[i][2]) * (x - i); }, seed = pick(p[0] + depth, path.at(-1)[1]), tip = w(1); bent(k, C.map(([u, y]) => P(u, y)), (t) => [max(0.03, w(t)), depth * (0.45 + 0.55 * min(1, w(t) / w(0)))], grey(color, seed), sideOf(P), { seed, split: tip > 0.3 ? tip * 1.3 : 0, tone: (t) => 0.7 + 0.4 * min(1, t * 2.5) }); };
WORKS['short-boards'] = (k, p, a, l, n) => WORKS.boards(k, p, a, l, 0.52 * n, n);
// A low bank of salt round a foundation, worn by the tide, with the stones it caught on
const bank = (k, p, a, R0, R1, high = 0.07, seed = p[0] * 0.7 + p[1]) => { const n = 44, rows = [], E = (t, f) => [R0 + (R1 - R0) * f, 0]; void E;
  for (const [f, y] of [[0.02, 1], [0.45, 0.95], [0.78, 0.7], [0.92, 0.2], [1, -0.9], [1.1, -6], [1.32, -26]]) rows.push(Array.from({ length: n }, (_, j) => { const t = (j / n) * TAU, r = f * (1 + (f > 0.5 ? 1 : 0.3) * (0.07 * sin(3 * t + seed) + 0.05 * sin(5 * t - seed * 2) + 0.025 * sin(11 * t + seed))); return k.v(at(p, a, R0 * r * cos(t), R1 * r * sin(t)), y * high + 0.012 * sin(j * 2.1)); }));
  k.sheet(rows, ['crust', INK.salt], { around: true, uv: (i, j, q) => [q[0], -q[2]], tone: (u) => (u > 0.55 ? 1 - (u - 0.55) * 1.1 : 1) }); for (let i = 0; i < 9; i++) { const t = pick(seed, i) * TAU, q = at(p, a, R0 * cos(t) * 0.99, R1 * sin(t) * 0.99), r = min(R0, R1) * (0.05 + 0.09 * pick(i, seed)); k.lump(k.v(q, -0.25), [r * 1.5, r * 0.75, r], i + seed, i % 3 ? Ch('pale') : ['stone', INK.wall], { detail: 3, a: a + t, rough: 0.09, base: -0.4 }); } };
WORKS.shoal = (k, p, a, w, d) => bank(k, p, a, w * 0.55, d * 0.55);
WORKS.keelbed = (k, p, a, s) => bank(k, p, a, 4.4 * s, 4.95 * s, 0.24);
WORKS.skid = (k, p, a, s, paired = false) => { bank(k, at(p, a, 0, 1.6 * s), a, 11.2 * s, 3.5 * s, 0.22); const P = place(k, p, a), S = 0xaa9175; for (let i = -4; i <= 4; i++) { const r = pick(i, p[0]); if (r < 0.12) continue; k.box(at(p, a, i * 1.75 * s, (1.38 + 0.3 * (r - 0.5)) * s), 1.5 * s, (4.7 - 0.116 * i * i) * s * (0.8 + 0.2 * r), 0.16, 0.14, shade(W('oak'), 0.6 + 0.4 * r), a + 0.06 * (r - 0.5)); } for (const e of [-1, 1]) { k.beam(curve([P(5 * e * s, 0.2, 0.9 * s), P(8.6 * e * s, 0.55 * s, s), P(11.5 * e * s, 2.7 * s, 1.17 * s)], 4), 0.6 * s, 0.56 * s, shade(W('timber'), 1.1), { taper: (t) => 1 - 0.4 * t }); }
  if (paired) { for (const [i, h] of [[-3, 2.34], [-2, 2.67], [0, 3.19], [1, 2.57], [2, 1.36], [3, 2.88]]) WORKS.crook(k, at(p, a, 2.1 * i * s, 3.25 * s), a - rad(90), [[0, 0.05, 0.58 * s], [-0.6 * s, 1.1 * s, 0.6 * s], [-0.4 * s, h * s, 0.5 * s], [0.32 * s, (h + 0.58) * s, 0.3 * s]], 0.46 * s, S); k.beam([P(-7.2 * s, 1.1 * s, 3.9 * s), P(0, 1 * s, 4 * s), P(7.2 * s, 1.2 * s, 3.9 * s)], 0.14 * s, 0.5 * s, shade(W('oak'), 0.8)); } };
WORKS.cage = (k, p, y, s = 1) => lantern(k, [p[0], k.y + y, p[1]], 1.5 * s);
WORKS.buoy = (k, p, r = 1) => WORKS.floatLight(k, p, r * 1.28);
WORKS.lightBuoy = (k, p, s = 1) => { WORKS.floatLight(k, p, 2.5 * s); };
WORKS.coils = (k, p, s = 1) => WORKS.coil(k, p, p[0], 0.82 * s);
WORKS.floodlight = (k, p, a, h = 4.8) => WORKS.lamp(k, p, h, 1.15);
// A rib of something that swam. It stands in its own crust of shell
WORKS.seaRib = (k, p, a, s) => { const P = place(k, p, a), T = [[0, 0, 1.26], [1.21, 5.6, 1.03], [0.78, 10.4, 0.88], [-1.37, 14.7, 0.68], [-4.15, 17.8, 0.44], [-7.1, 19.5, 0.13]], C = curve(T, 5); k.tube(C.map(([u, y]) => P(u * s, (y ? y : -0.6) * s)), (t) => { const x = t * (C.length - 1), i = min(C.length - 2, floor(x)); return s * (C[i][2] + (C[i + 1][2] - C[i][2]) * (x - i)) * (1 + 0.04 * sin(x * 1.9)); }, ['chalk', [0.5, 0.45, 0.37]], { n: 14, wide: 0.86, tone: (t, v) => (0.6 + 0.5 * min(1, t * 1.8)) * (0.9 + 0.12 * sin(v * 40)) });
  for (const [y, r, h] of [[10, 1.0, 0.7]]) for (let i = 0; i < 6; i++) k.tube(Array.from({ length: 18 }, (_, j) => { const t = (j / 18) * TAU; return P((0.78 + r * cos(t)) * s, (y + (i * h) / 5 + 0.03 * sin(t + i)) * s, r * 0.92 * sin(t) * s); }), 0.08 * s, i % 5 ? ROPE : F('rust'), { n: 5, closed: true }); crust(k, P, 1.5 * s, p[0], 26); for (let i = 0; i < 26; i++) { const f = 0.5 + 4.6 * pick(i, s) ** 2, t = pick(i, p[1]) * TAU, r = (1.2 - f * 0.05) * s, q = P((f * 0.19 + r * cos(t) * 0.86) * s, f * s, r * sin(t)); k.lump(q, [0.24 * s, 0.24 * s, 0.24 * s], i, Ch(i % 4 ? 'sand' : 'pale'), { detail: 1, rough: 0.15 }); } };
void angle; void box2; void len; void lerp; void ceil; void hypot;
// On a walkable bank the frames spring from the keel shoe. Keep both
// strakes on its sides and start the flare above a visitor's head. The
// long floor timbers and the fastenings share the original 2.48 m centres.
function strandedFrames(k, p, a, n, s, broken) {
  const P=place(k,p,a), half=(n-1)*1.24*s;
  const axis=sub(P(1,0),P(0,0));
  const salt=shade(W('bone'),.79),tar=shade(W('timber'),.67);
  bank(k,p,a,half+1.55*s,1.9*s,.19);
  k.box(p,2*half+1.18*s,1.87*s,-.29,.81*s+.29,tar,a);
  k.box(p,2*half+1.11*s,1.5*s,.80*s,.25*s,W('oak'),a);
  // The two surviving oak courses tie the foot of each frame to the
  // next one. End a broken course on a frame rather than between them.
  for (const e of [-1,1]) for(const [h,v,end] of [[.78,1.01,n-1],[1.24,1.06,e<0?n-2:n-1]]) {
    const to=end*2.48*s-half;
    k.beam([P(-half-.42*s,h*s,e*v*s),P(to+.42*s,h*s,e*v*s)],.19*s,.43*s,shade(W('oak'),h*.32+.47));
    for(let j=0;j<=end;j++){
      const u=j*2.48*s-half;
      k.spindle(P(u,h*s,e*(v+.055)*s),P(u,h*s,e*(v+.14)*s),[[.073*s,0],[.072*s,.58],[.05*s,1],[0,1]],F('iron'),{n:8});
    }
  }
  const rise=2.5+.24*s;
  for(let j=0;j<n;j++) for(const e of [1,-1]){
    const u=j*2.48*s-half, r=pick(j,p[0],e), snap=broken&(1<<j);
    const lift=(1+1.1*(j/(n-1)-.5)**2)*(.89+.21*r)*(e<0?.85:1);
    const profile=curve([[.54*s,.06],[.67*s,1.23*s],[.78*s,rise],[1.92*s,rise+1.53*s*lift],
      [3.13*s,rise+3.14*s*lift],[2.17*s,rise+4.55*s*lift]],4);
    const full=profile.length, m=snap?9+floor(5*r):e<0?floor(full*(.73+.27*r)):full;
    const path=profile.slice(0,m).map(([v,h],i)=>P(u+s*.27*(r-.5)*max(0,i-9)/10,h,e*v));
    bent(k,path,t=>[(.76-.44*t)*s,(.64-.28*t)*s],shade(salt,.79+.45*r),axis,
      {seed:r,split:(m<full?.66:.24)*s,tone:t=>.69+min(.36,t*.95)});
  }
}
WORKS['torn-ribs'] = (k, p, a, n, s = 1, broken = 0) => {
  if(k.part.enter) return strandedFrames(k,p,a,n,s,broken);
  // Outside the route show the much broader waterline of the wreck.
  const l = (n - 1) * 1.24 * s; bank(k, p, a, l + 2.2 * s, 3.1 * s, 0.26); const P = place(k, p, a); k.beam([P(-l - s, 0.1, 0), P(0, 0.22 * s, 0), P(l + s, 0.12, 0)], 0.9 * s, 0.7 * s, shade(W('timber'), 0.8));
  for (let i = 0; i < n; i++) for (const e of [1, -1]) { const u = i * 2.48 * s - l, r = pick(i, p[0], e), lift = (1 + (i / (n - 1) - 0.5) ** 2 * 1.1) * (0.86 + 0.24 * r) * (e < 0 ? 0.72 : 1), end = broken & (1 << i) ? 0.45 + 0.2 * r : e < 0 ? 0.6 + 0.4 * r : 1, C = curve([[0.1, -0.3], [2.2, 0.55], [3.35, 2.5], [3.1, 4.7], [1.9, 6.35]], 5), m = max(6, round(end * C.length)), path = C.slice(0, m).map(([v, y], j) => P(u + 0.3 * s * (r - 0.5) * (j / 8), y * s * lift, e * v * s * 0.92)); if (pick(i, e, 4) < 0.1) continue; bent(k, path, (t) => [(0.86 - 0.5 * t) * s, (0.62 - 0.26 * t) * s], shade(W('bone'), 0.6 + 0.35 * r), sub(P(1, 0, 0), P(0, 0, 0)), { seed: r, split: end < 1 ? 0.8 * s : 0.3 * s, tone: (t) => 0.6 + 0.5 * min(1, t * 2) }); }
  for (const [f, h] of [[0.5, 0.95], [0.86, 1.5]]) k.beam([-1, -0.3, 0.4, pick(f, n) < 0.5 ? 0.6 : 0.95].map((t) => P(t * l, h * 1.5 * s, (2.55 + 0.6 * f) * s)), 0.13 * s, 0.42 * s, shade(W('oak'), 0.7)); };
