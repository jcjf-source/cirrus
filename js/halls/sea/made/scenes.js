// What stands in the sea round each arena: the great things of the paintings, too large for a floor to hold, and the lights moored between them.
import { TAU } from '../../../gfx.js';
import { angle, at, len, lerp, rad } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { mix3, pick } from './bench.js';
import { INK } from './materials.js';
import { B, Ch, F, St, W, curve, lantern, place, shade } from './parts.js';
import { bent } from './timber.js';
import { drift } from './shore.js';
import { runoff, weep } from './grand.js';
import { offshore } from './clearance.js';
import { gunDecks } from './gun-decks.js';
import { distantWreck } from './salvage.js';
import { lensYard } from './lens-yard.js';
import { diversFleet, transom } from './pearl-fleet.js';
import { ridingShip } from './capstan-iron.js';
import { berthEscort, boardingStair, headrails, weatherDeck } from './launch.js';

const { sin, cos, max, min, abs, floor, round, PI } = Math;
// a free place near a direction (degrees, 0 to the north, clockwise) and distance from p, with `room` metres clear of any floor
function berth(k, p, deg, d, room, fits) {
  const {far}=k.c, taken=k.c.taken??=[];
  for(let i=0;i<80;i++) {
    const t=rad(deg+(i%2?1:-1)*Math.ceil(i/2)*6), distance=d+floor(i/16)*9;
    const q=[p[0]+sin(t)*distance,p[1]-cos(t)*distance];
    if(far(...q)<=room || !offshore(k.c.lay,q,room) || taken.some(([x,z,r])=>Math.hypot(q[0]-x,q[1]-z)<r+room)) continue;
    if(fits&&!fits(q))continue;
    taken.push([...q,room]);
    return q;
  }
  return null;
}

/* ---------- great things ---------- */
// an anchor as tall as a mast, sunk to its flukes. h: from the crown to the ring; lean in radians
export function giant(k, p, a, h, lean = 0) {
  const s = h / 10, P0 = place(k, p, a), P = (u, y, v = 0) => { const c = cos(lean), e = sin(lean); return P0(u * c + y * e, y * c - u * e, v); }, side = [P(0, 0, 1), P(0, 0, 0)].reduce((x, y) => x.map((v, i) => v - y[i])), R = shade(F('rust'), 0.72), I = F('iron');
  bent(k, [P(0, -1 * s), P(0, 2 * s), P(0, 5 * s), P(0, 9.1 * s)], (t) => [(1.25 - 0.6 * t) * s, (1.05 - 0.45 * t) * s], R, side, { seed: h }); bent(k, [P(0, 0.4 * s), P(0, 3 * s)], (t) => [(1.45 - 0.35 * t) * s, 0.6 * s], I, side);
  for (const e of [-1, 1]) { const arm = curve([[0, -0.35], [1.4, -0.1], [2.8, 0.75], [3.75, 2.1], [4.15, 3.5]], 6).map(([u, y]) => P(u * e * s, y * s)); bent(k, arm, (t) => [(1.35 - 0.95 * t) * s, (1.1 - 0.55 * t) * s], R, side, { seed: e + h }); const palm = (o) => [[0, 0.55], [0.22, 1.25], [0.6, 0.95], [1, 0.06], [1, -0.06], [0.6, -0.95], [0.22, -1.25], [0, -0.55]].map(([f, v]) => P((3.1 + 1.25 * f + 0.93 * o) * e * s, (1.45 + 3.75 * f - 0.3 * o) * s, v * s)); k.prism(palm(-0.28), palm(0.3), shade(R, 0.9), { b: 0.06 * s }); }
  bent(k, [-3.1, -1.5, 0, 1.5, 3.1].map((v) => P(0, 8.2 * s, v * s)), (t) => [(0.95 - 0.7 * abs(t - 0.5)) * s, (0.95 - 0.7 * abs(t - 0.5)) * s], shade(W('timber'), 0.85), P(1, 0).map((v, i) => v - P(0, 0)[i])); for (const v of [-2.2, -1, 1, 2.2]) bent(k, [P(0, 8.2 * s, v * s - 0.12 * s), P(0, 8.2 * s, v * s + 0.12 * s)], () => [0.95 * s, 0.95 * s], I, P(1, 0).map((q, i) => q - P(0, 0)[i]));
  k.tube(Array.from({ length: 28 }, (_, i) => P(1.05 * s * cos((i / 28) * TAU), 10 * s + 1.05 * s * sin((i / 28) * TAU))), 0.24 * s, R, { n: 10, closed: true, face: side }); for (let i = 0; i < 9; i++) { const t = pick(i, h) * TAU, q = at(p, t, (1.4 + 3 * pick(h, i)) * s), r = (0.5 + 0.7 * pick(i, 2)) * s; k.lump([q[0], -0.4, q[1]], [r * 1.5, r * 0.7, r], i + h, i % 2 ? Ch('pale') : Ch('salt'), { detail: 4, a: t, rough: 0.09, base: -0.3 }); } return P(0, 11 * s);
}
// a wall of cut stone with buttresses, battlements and dark slits, standing on rock
export function rampart(k, p, q, h, { d = 7, ruin = 0 } = {}) {
  const L = len(p, q), a = angle(p, q), n = max(1, round(L / 5.4)), rows = round(h / 1.35); for (let j = 0; j < rows; j++) { const y = -0.6 + (j * (h + 0.6)) / rows; let l = 0, r = L; if (ruin) { const c = max(0, (j / rows - 0.35) / 0.65); r = L * (1 - ruin * c * (0.75 + 0.5 * pick(j, L))); } WORKS.ashlar(k, lerp(p, q, (l + r) / 2 / L), a, r - l, d + 0.9 * (1 - j / rows), y, (h + 0.6) / rows, j, 1.15); }
  for (let i = 0; i <= n; i += 2) { const t = i / n; if (ruin && t > 1 - ruin * 0.6) continue; const o = lerp(p, q, t), P = place(k, o, a), top = h * 0.86; for (const [w, e, y0, y1] of [[1.8, 3.4, -0.6, top * 0.42], [1.55, 2.4, top * 0.42, top * 0.76], [1.3, 1.5, top * 0.76, top]]) { const B0 = (y, m) => [[-w, d / 2 - 0.4], [w, d / 2 - 0.4], [w * m, d / 2 + e * m], [-w * m, d / 2 + e * m]].map(([u, v]) => P(u, y, v)); for (let c = 0, m = max(1, round((y1 - y0) / 1.7)); c < m; c++) k.prism(B0(y0 + ((y1 - y0) * c) / m + 0.02, 1), B0(y0 + ((y1 - y0) * (c + 1)) / m - 0.02, c === m - 1 ? 0.82 : 0.985), shade(St(pick(i, c) < 0.5 ? 'stone' : 'wall'), 0.45 + 0.3 * pick(c, i, 3)), { b: 0.07 }); } }
  if(!ruin) {
    k.box(lerp(p,q,.5),L+.6,d+1.2,h,.7,St('stone'),a);
    // Divide the full coping into bays. Keep both outer merlons
    // seated on the end blocks even when a middle one is missing.
    const bays=max(1,round(L/2.6));
    for(let i=0;i<bays;i++) {
      if(pick(i,L)<=.24)continue;
      const o=at(p,a,(i+.5)*L/bays,d/2);
      k.box(o,1.5,1.1,h+.678,pick(i,L,3)<.3?.722:1.522,
        shade(St('wall'),.9+.3*pick(i)),a);
    }
  }
  const bays=max(1,round(L/9));
  for(let i=0;i<bays;i++) {
    if(ruin&&(i+.5)/bays>=.5)break;
    const y=h*(.45+.15*pick(i,3));
    const o=at(p,a,(i+.5)*L/bays,d/2+.45*(1-y/h));
    k.box(o,.7,.25,y,2.3,['stone',[.02,.022,.024]],a);
  }
  for (let i = 0; i < L / 2.4; i++) { const u = pick(i, L, 5) * L, o = at(p, a, u, d / 2 + 2.2 + 3.4 * pick(i, 6)), r = 1 + 2.1 * pick(i, 7) ** 2; if (k.c.far(...o) > r + 1) k.lump([o[0], -0.5, o[1]], [r * 1.3, r, r], i, shade(St('wall'), 0.55), { detail: 5, a: i, rough: 0.09, base: -0.25 }); }
  for (let i = 0; i < L / 3.4; i++) weep(k, at(p, a, 1 + pick(i, L, 11) * (L - 2) * (ruin ? 0.5 : 1), d / 2 + 0.62), h * (ruin ? 0.5 : 0.98) - 0.2, 2 + 4.5 * pick(i, 12), a, 1.6, i);
  for (let i = 0; i < L / 11; i++) breaker(k, at(p, a, 5 + i * 11 + 4 * pick(i, L, 8), d / 2 + 3.4), a + PI / 2, 12, 9 + 8 * pick(i, L, 9), i + L);
  skirt(k, [at(p, a, -2, d / 2 + 1), at(p, a, L + 2, d / 2 + 1)], a + PI / 2, 9, L);
  for (let i = 0; i < L / 5; i++) { const u = pick(i, L, 13) * L; if (!ruin || u < L * 0.5) runoff(k, at(p, a, u, d / 2 + 0.5), a, h * (0.55 + 0.4 * pick(i, 14)), h * 0.62, 1.6 + 2.6 * pick(i, 15), i); }
}
// A wave that has broken against stone: plumes of spray leaning back off the wall, mist round their foot and a skirt of foam on the water. a: the way back out to sea
export function breaker(k, p, a, w, h, seed) {
  const W0 = k.c.water; for (let i = 0; i < 9; i++) { const u = (pick(i, seed) - 0.5) * w, H = h * (0.45 + 0.55 * pick(seed, i, 2)) * (1 - 0.55 * Math.abs((2 * u) / w) ** 2), b = H * (0.42 + 0.3 * pick(i, seed, 3)), o = at(p, a, 1.2 * pick(i, seed, 7), u), lean = 0.12 + 0.3 * pick(i, seed, 4), t = a + PI / 2 + (pick(i, seed, 5) - 0.5) * 1.1;
    k.sheet(Array.from({ length: 8 }, (_, j) => { const f = j / 7; return Array.from({ length: 8 }, (_, e) => { const v = (e / 7 - 0.5) * 2, r = b * (0.55 + 0.75 * f), [x, z] = at(at(o, t, v * r), a, H * lean * f * f, 0); return [x, W0 - 0.4 + H * f * (1 - 0.32 * v * v - 0.25 * pick(e, i, seed) * f), z]; }); }), ['spray', INK.foam], { uv: (j, e) => [(floor(4 * pick(i, seed)) + e / 7) / 4, j / 7] }); }
  { const n = max(6, round(w * 1.3)), D = [[7.5, -0.12], [5.2, 0.12], [3.6, 0.42], [2.5, 0.78], [1.8, 1], [1.15, 1.04], [0.75, 0.9], [0.7, 0.66]], H = min(3.4, h * 0.3); k.sheet(Array.from({ length: n + 1 }, (_, i) => { const u = i / n, e = min(1, 5 * u, 5 * (1 - u)), r = e * (0.55 + 0.75 * drift(i * 0.31, seed, 3)); return D.map(([x, y]) => { const [X, Z] = at(p, a, x - 0.4 + 0.8 * drift(i * 0.5, seed, 6), (u - 0.5) * w * 1.7); return [X, W0 - 0.1 + H * y * r, Z]; }); }), ['wave', [1, 1, 1]], { both: false, tone: (u, v) => (0.15 + 0.85 * v ** 1.1) * min(1, 6 * u, 6 * (1 - u)) }); }
  skirt(k, [at(p, a, 0, -w * 0.8), at(p, a, 0, w * 0.8)], a, w * 0.55, seed);
}
// foam on the water along the foot of something, thinning outward
export function skirt(k, [p, q], a, w, seed = 0) { const L = len(p, q), n = max(2, round(L / 2)), m = 6; k.sheet(Array.from({ length: n + 1 }, (_, i) => { const o = lerp(p, q, i / n), W = w * (0.55 + 0.9 * drift(i * 0.35, seed, 8)); return Array.from({ length: m + 1 }, (_, j) => { const [x, z] = at(o, a, (W * j) / m); return [x, k.c.water + 0.07, z]; }); }), ['froth', [1, 1, 1]], { uv: (i, j, q) => [q[0] / 7, q[2] / 7], tone: (u, v) => 0.95 * (1 - v) * min(1, 5 * u, 5 * (1 - u)) }); }
// water thrown up where a wave meets stone
export function surf(k, p, h, seed) { if (k.c.far(...p) < 2.2) return; for (let i = 0; i < 5; i++) { const t = pick(i, seed) * TAU, r = h * (0.25 + 0.3 * pick(seed, i)), H = h * (0.6 + 0.7 * pick(i, seed, 3)), o = at(p, t, r * 0.8); k.sheet(Array.from({ length: 6 }, (_, j) => { const f = j / 5; return Array.from({ length: 7 }, (_, e) => { const u = (e / 6 - 0.5) * 2, w = r * (0.7 + 0.8 * f), rag = 1 - 0.55 * pick(e, i, seed) * f - 0.5 * u * u * f; const [x, z] = at(o, t + 1.57, u * w, 0.35 * r * f * f); return [x, k.c.water - 0.15 + H * f * rag, z]; }); }), ['spray', INK.foam], { uv: (j, e) => [(floor(4 * pick(i, seed)) + e / 6) / 4, j / 5] }); } }
// a low heap of dark rock
const crag = (k, p, w, h, seed, ink = shade(St('wall'), 0.5)) => { for (let i = 0; i < 8; i++) { const t = pick(i, seed) * TAU, d = w * 0.75 * pick(seed, i, 2), o = at(p, t, d), r = w * (0.35 + 0.4 * pick(i, seed, 3)); if (k.c.far(...o) < r * 0.9) continue; k.lump([o[0], -0.8, o[1]], [r, h * (1.05 - d / w) * (0.6 + 0.5 * pick(i, 4)), r * 0.8], seed + i, ink, { detail: 6, a: t, rough: 0.11, base: -0.12 }); } };
// a gear out of the light's clockwork, bronze gone green
export function gear(k, p, a, r, lean = 0.2) { const P0 = place(k, p, a), P = (u, y, v = 0) => P0(u, y * cos(lean), v - y * sin(lean)), G = ['brass', [0.2, 0.27, 0.2]], n = round(r * 11), c = r * 0.86; const ring = (R, m, v) => Array.from({ length: m }, (_, i) => P(R * cos((i / m) * TAU), c + R * sin((i / m) * TAU), v)), z = P(0, 0, 1).map((v, i) => v - P(0, 0)[i]); k.tube(ring(r * 0.86, 48, 0), 0.1 * r, G, { n: 8, closed: true, face: z, wide: 1.5 }); k.tube(ring(r * 0.2, 20, 0), 0.08 * r, G, { n: 8, closed: true, face: z, wide: 2 }); for (let i = 0; i < 6; i++) { const t = (i / 6) * TAU; k.beam([P(0.2 * r * cos(t), c + 0.2 * r * sin(t)), P(0.8 * r * cos(t), c + 0.8 * r * sin(t))], 0.12 * r, 0.13 * r, G, { up: z }); } for (let i = 0; i < n; i++) { const t = (i / n) * TAU, q = (R, e, v) => P(R * cos(t + e), c + R * sin(t + e), v * r); k.prism([q(0.9 * r, -0.05, -0.11), q(0.9 * r, 0.05, -0.11), q(1.04 * r, 0.032, -0.09), q(1.04 * r, -0.032, -0.09)], [q(0.9 * r, -0.05, 0.11), q(0.9 * r, 0.05, 0.11), q(1.04 * r, 0.032, 0.09), q(1.04 * r, -0.032, 0.09)], G, { b: 0.02 }); } }
// The side of a ship: stations [distance, how far to the side its middle has gone, half its breadth, rail height], from a stern at p
export function flank(k, p, a, S, { keel = -1.8, ochre = true, ports = true, masts = [], openSide = 0, opening = gunDecks, boarding = null } = {}) {
  const P = place(k, p, a), M = curve(S, 6), prof = [[0.1, 0], [0.5, 0.08], [0.85, 0.22], [1, 0.42], [1, 0.62], [0.9, 0.85], [0.84, 1]], C = curve(prof, 3), rows = 15, on = (i, f, e, o = 0) => { const [x, m, w, h] = M[i], g = f * (C.length - 1), j = min(C.length - 2, floor(g)), c = C[j][0] + (C[j + 1][0] - C[j][0]) * (g - j), y = keel + (h - keel) * f; return P(m + e * (c * w + o), y, -x); };
  // Plot the actual contacts of the two sides with the water. A
  // listing wreck shades a different strip from an upright ship.
  if (k.c.sea?.shadow) {
    const world = q => k.moved?.(q) ?? q;
    for (let i = 0; i < M.length; i += 2) {
      const sides = [-1, 1].map(e => {
        let lo = 0, hi = 1;
        for (let j = 0; j < 8; j++) {
          const f = (lo + hi) / 2;
          if (world(on(i, f, e))[1] < k.c.water) lo = f;
          else hi = f;
        }
        const [x,,z] = world(on(i, hi, e));
        return [x,z];
      });
      const across = len(...sides);
      k.c.sea.shadow(...lerp(...sides, .5), across*.74+1.75, 5, -angle(...sides));
    }
  }
  for (const e of [-1, 1]) {
    const broken = openSide === e, lo = 6, hi = 21;
    const lining = (i0, i1, start, end) => k.sheet(
      M.slice(i0, i1 + 1).map((_, j) => Array.from({length: 9}, (_, h) =>
        on(i0 + j, start + (end - start) * h / 8, e, -.22))),
      shade(W('tar'), .4), {both: true, along: true});
    if (broken) {
      lining(0, lo, 0, 1); lining(hi, M.length-1, 0, 1);
      lining(lo, hi, 0, .4); lining(lo, hi, .8, 1);
      opening(k, on, e, lo, hi);
    } else lining(0, M.length-1, 0, 1);
    for (let j = 0; j < rows; j++) { const f = j / rows, g = (j + 1) / rows, r = pick(j, e, S.length), wale = j === 6 || j === 9 || j === 12, o = wale ? 0.24 : 0.05 * r, c = f < 0.36 ? shade(W('timber'), (ochre ? 0.45 : 1) + 0.4 * r) : ochre && f > 0.42 && f < 0.6 ? ['wood', [0.4, 0.27, 0.115].map((v) => v * (0.7 + 0.4 * r))] : shade(W(ochre ? 'tar' : 'timber'), ochre ? 1.1 + 0.9 * r : 1.25 + 0.6 * r);
      const cut = broken && f >= .4 && g <= .8;
      let i0 = 0;
      while (i0 < M.length - 1) {
        if(cut && i0 === lo) i0 = hi;
        const i1 = min(cut && i0 < lo ? lo : M.length-1, i0+4+floor(7*pick(i0,j,e)));
        const lost = pick(i0, j, e + 5) < 0.05 || (g > 0.3 && !wale && drift(i0 * 0.16 + e * 3 + S.length, j * 0.33, 41) > 0.66); if (!lost) k.sheet(M.slice(i0, i1 + 1).map((_, q) => [on(i0 + q, f + 0.002, e, o - 0.1), on(i0 + q, f + 0.004, e, o + 0.02), on(i0 + q, g - 0.003, e, o), on(i0 + q, g - 0.001, e, o - 0.1)]), shade(c, 0.88 + 0.24 * pick(i0, j)), { along: true, both: true });
        i0=i1;
      }
    }
    for (let i = 1; i < M.length - 1; i++) if (M[i][2] > 1 && !(broken && i>=lo && i<=hi)) k.beam(Array.from({ length: 6 }, (_, j) => on(i, 0.28 + 0.7 * (j / 5), e, -0.14)), 0.34, 0.22, shade(W('bone'), 0.5), { up: [0, 0, 1] });
    const rail = M.map((_, i) => { const [x,y,z]=on(i,1,e); return [x,y+1.05,z]; });
    const drawRail = points => k.beam(points,.32,.2,shade(W('oak'),.7));
    const gate = boarding?.side === e ? boarding.i : -1;
    if (gate<0) drawRail(rail);
    else { drawRail(rail.slice(0,gate)); drawRail(rail.slice(gate+1)); }
    for (const [i,[x,y,z]] of rail.entries()) if (i!==gate) {
      k.beam([[x,y-1.25,z],[x,y-.05,z]],.2,.2,shade(W('timber'),.8),{up:[1,0,0]});
    }
    if (ports) for (const f of [0.45, 0.66]) for (let i = 4; i < M.length - 3; i += 3) {
      if (broken && i <= hi + 1) continue;
      const q = on(i, f, e, 0.06), n = on(i + 1, f, e, 0.06), t = angle([q[0], q[2]], [n[0], n[2]]), o = [q[0], q[2]]; k.box(o, 1.25, 0.24, q[1] - k.y, 1.15, ['wood', [0.012, 0.012, 0.012]], t); const v = on(i, f + 0.07, e, 0.5); k.box([v[0], v[2]], 1.4, 1, v[1] - k.y + 0.2, 0.1, ['wood', [0.17, 0.075, 0.05]], t); for (const u of [-0.72, 0.72]) k.box(at(o, t, u), 0.16, 0.34, q[1] - k.y - 0.1, 1.35, shade(W('oak'), 0.7), t); if (pick(i, f) < 0.7) { const m = on(i, f, e, 1.3); WORKS.barrel(k, o, [m[0], m[2]], q[1] - k.y + 0.5, q[1] - k.y + 0.52, 0.27, false); } } }
  if (M[0][2] > 1) for (let j = 0; j < 16; j++) { const f = j / 16, g = (j + 0.96) / 16; k.sheet([[on(0, f, -1, 0.05), on(0, f, 1, 0.05)], [on(0, g, -1, 0.05), on(0, g, 1, 0.05)]], shade(W(ochre ? 'tar' : 'timber'), (ochre ? 1.2 : 0.85) + 0.4 * pick(j, 4)), { both: true }); }
  k.sheet(M.map((_, i) => [on(i, 0.93, -1), on(i, 0.93, 1)]), shade(W('oak'), 0.7), { both: true, along: true }); for (const [i, H] of masts) { const m = M[round(i * (M.length - 1))], q = P(m[1], 0, -m[0]); WORKS.mast(k, [q[0], q[2]], a - PI / 2, m[3] - 1, H, m[2] / 13, boarding ? -.56 : 0); }
  return on;
}
// the bones of a ship, two rows of them, on the salt
const bones = (k, p, a, n, h) => { WORKS.ribs(k, at(p, a, 0, 2.2), a, Array.from({ length: n }, (_, i) => h * (0.55 + 0.5 * sin(((i + 0.7) / n) * PI)) * (0.8 + 0.3 * pick(i, h))), 2.9); WORKS.ribs(k, at(p, a, (n - 1) * 2.9, -2.2), a + PI, Array.from({ length: n }, (_, i) => h * (0.5 + 0.5 * sin(((i + 0.5) / n) * PI)) * (0.7 + 0.35 * pick(i, h, 2))), 2.9); };

/* ---------- where they stand ---------- */
// The keel follows the slip and the escort lies broadside to its final
// quay. The flagship beyond the dry dock still anchors the long view.
function launchFleet(k, p) {
  const road = k.c.lay.B.find(b => b.id === 'p-bed-tongue');
  const slip = Math.atan2(road.d[1], road.d[0]), keel = at(p,slip,22,-36);
  const hull = [
    [-27,0,5.4,11], [-22,0,6.5,11], [-16,0,7.25,9.3], [-7,0,7.85,8.6],
    [6,0,7.9,8.6], [14,0,7,9.1], [22,0,4.75,10], [28,0,.14,11.6],
  ];
  const sticks = [[2,25],[4,32],[5,21]];
  const {centre:berth,ship,a,boarding}=berthEscort(k,hull);
  (k.c.taken??=[]).push(...[-32,-16,0,16,32,48].map(u=>[...at(berth,a,u),16]),
    [...at(p,slip,35,-36),17]);
  const on=flank(ship,berth,a+PI/2,hull,{keel:-2.8,boarding,masts:sticks.map(([i,h])=>[i/(hull.length-1),h])});
  boardingStair(k,ship,on);
  const Q = place(ship,berth,a), timber = shade(W('tar'),1.65);
  headrails(ship,Q,on);
  weatherDeck(ship,on);
  const stays = [Q(-27,11.65)];
  for (const [i,H] of sticks) {
    const [u,,w,y] = hull[i];
    stays.push(Q(u,y+H-2.5));
    // Chainwales under the lower ends of the shrouds.
    for (const e of [-1,1]) {
      ship.box(at(berth,a,u,e*w*.917),6.4,1.66,y-.71,.22,timber,a);
      for (const f of [-1.5,-.5,.5,1.5]) {
        const x=u+f*1.9*H/34;
        ship.beam([Q(x,y-.42,e*w*.97),Q(x,y-2.56,e*w*.92)],.13,.11,F('black'));
      }
    }
  }
  const tip = Q(39,15.7);
  ship.spindle(Q(22,9),tip,[[.45,0],[.42,.35],[.29,.72],[.18,1]],W('timber'),{n:10});
  stays.push(tip);
  for (let i=1; i<stays.length; i++) {
    const A=stays[i-1], C=stays[i], mid=mix3(A,C,.5);
    mid[1]-=.44;
    ship.tube(curve([A,mid,C],5),.087,shade(F('black'),1.3),{n:5});
  }
  for (const e of [-1,1]) {
    ship.tube([tip,Q(26.4,7.1,e*1.8)],.104,W('tar'),{n:5});
    ship.beam([Q(-26.8,10,e*4.4),Q(-27,13.7,e*4.4)],.29,.28,timber);
    lantern(ship,Q(-27,13.7,e*4.4),1.41,{a,strength:.78});
  }
  for (const y of [6.36,8.4,10.52,11.79]) {
    ship.box(at(berth,a,-27.12),.38,9.6,y,.26,y>10?B('aged'):W('oak'),a);
  }
  for (let i=-3;i<=3;i++) {
    const z=i*1.16;
    ship.box(at(berth,a,-27.15,z),.18,.94,8.71,1.53,W('tar'),a);
    for (const t of [-.46,0,.46]) ship.box(at(berth,a,-27.28,z+t),.16,.087,8.6,1.84,B('aged'),a);
  }
  bones(k,keel,slip,10,12.6);
  for(let i=0;i<10;i++) k.box(at(keel,slip,2.9*i),.55,4.58,-.32,.69,W('tar'),slip);
  k.box(at(keel,slip,13.05),27.4,.83,-.68,1.2,W('timber'),slip);
}

// A second pair of anchors frames the lantern from offshore. Centre
// both eyes on the axis of the working yoke, even on the oblique quay.
function outerAnchors(k,p,r) {
  const {lay}=k.c, stock=lay.items.get('z-twin-anchors');
  const a=rad(stock.angle-90);
  // Keep a fixed span across the yoke. Spreading the feet as they
  // recede sends the western one straight down the keeper's approach.
  const halfSpan=r-4;
  // Keep the opening under the lantern clear all the way to the water.
  // A second buoy here can read as a light fixed to the lower finial.
  const taken=k.c.taken??=[];
  for(const d of [8,22,38])taken.push([...at([stock.x,stock.y],a,0,-d),7]);
  for(const retreat of [28,32,36,40,44]) {
    const pair=[-1,1].map(e=>at(p,a,e*halfSpan,-r-retreat));
    if(!pair.every(q=>offshore(lay,q,13)&&
        !k.c.taken?.some(([x,z,s])=>Math.hypot(q[0]-x,q[1]-z)<s+13)))continue;
    for (const [j,q] of pair.entries()) {
      giant(k,q,a,12.8,j?-.175:.175);
      (k.c.taken??=[]).push([...q,13]);
    }
    break;
  }
  for(const [deg,h,lean] of [[-96,20,.1],[113,19,-.12]]) {
    const q=berth(k,p,deg,r+21,12,o=>offshore(lay,o,12));
    if(q)giant(k,q,rad(deg)*.48,h,lean);
  }
}

// The survey ship lies in the cut behind the northern sight. Set her
// parallel to the Sounding field walk and test every frame against the
// other two approaches, the old ribs and the lantern moorings.
// A wreck one hull's breadth off the fallen light. Each half-frame
// rises from the bilge to the remaining upper strake. The broken ones
// stop below the gap in the lost planking.
function tornFrames(k, on, side, start, end) {
  const A=on(start,.61,side), Z=on(end,.61,side);
  const normal=[Z[2]-A[2],0,A[0]-Z[0]];
  for(let i=start;i<=end;i++) {
    const h=i===start+5 || i===end-4 ? .44+.24*pick(i) : .91;
    const rib=Array.from({length:10},(_,v)=>on(i,.25+(h-.25)*v/9,side,-.15));
    k.beam(rib,.32,.41,shade(W('bone'),.55+.2*pick(i)),{up:normal});
  }
  k.beam(Array.from({length:end-start+1},(_,i)=>on(start+i,.81,side,.02)),.25,.24,W('tar'));
}

WORKS.lightship = (k,p) => {
  const a=angle(p,[132,-16]), hull=[[-18,0,5,10],[-11,0,6.2,8],[-3,0,6,6],
    [6,0,5.9,5],[12,0,4.2,6],[16,0,.3,8]];
  const ship=k.warp({o:[p[0],-.83,p[1]],a,pitch:-.18,roll:-.107});
  const on=flank(ship,p,a,hull,{keel:-3.6,ports:false,openSide:1,opening:tornFrames});
  transom(ship,on,a,true);
  const centre=(i,f)=>mix3(on(i,f,-1),on(i,f,1),.5);
  // Rigging still tied to the foot of the broken mast. The sole of
  // each spar is let into the forecastle, even after the ship lists.
  const mast=centre(8,.91), tip=[mast[0]-1.4,mast[1]+7.3,mast[2]+.25];
  ship.spindle(mast,tip,[[.62,0],[.76,.06],[.76,.13],[.55,.13],[.37,.97],[0,1]],W('oak'));
  for(const t of [.3,.76,.9])ship.spindle(mix3(mast,tip,t),mix3(mast,tip,t+.038),
    [[.52,0],[.61,0],[.61,1],[.43,1]],F('rust'));
  for(const s of [-1,1]){
    const tie=on(3,.99,s), amid=on(16,1,s), end=mix3(mast,tip,.91);
    ship.tube([tie,end,amid],.073,W('tar'));
    ship.beam([on(24,.93,s),centre(28,.94)],.33,.47,W('timber'));
  }
  const bow=centre(24,.92), top=centre(30,1);
  top[1]+=1.63;
  const point=mix3(bow,top,1.73);
  ship.beam([bow,point],.48,.48,W('oak'));
  for(const s of [-1,1]) ship.tube([on(19,1,s),point],.06,W('tar'));

  // A broken tow to the seaward post. Take the hawse position from
  // the tilted hull, then let gravity pull the chain straight down.
  const [x,y,z]=ship.moved(on(1,.76,1,.29)), post=[91,-22];
  k.drum(post,.66,-2,4.3,W('tar'),12,.54,a);
  for(const h of [.08,1.44,2.07]) k.drum(post,.72,h,.16,F('rust'));
  WORKS.chain(k,[x,z],post,y,1.6,1.7,.48);
  k.c.sea?.shadow(...post,2.5,2.5,0);
};

function surveyShip(k,p) {
  const {lay,taken}=k.c, b=lay.B.find(r=>r.id==='p-field-slit');
  if(!b) return;
  const line=angle(b.A,b.C), a=line-PI/2;
  const t=(p[0]-b.A[0])*b.d[0]+(p[1]-b.A[1])*b.d[1];
  const hull=[[-19,0,4.17,9.26],[-13,0,5.4,7.72],[-4,0,6.26,6.3],
    [7,0,5.97,6.04],[13,0,4.42,6.9],[18,0,1.9,7.54],[20,0,.21,8.63]];
  const stations=curve(hull,6);
  for(const shift of [10,14,6,18,2,-2]) for(const inset of [16.2,14.7,18]) {
    const q=at(b.A,line,t+shift,-inset);
    const envelope=stations.map(([z,x,w])=>[...at(q,a,x,-z),w+2.42]);
    if(envelope.some(([x,z,r])=>!offshore(lay,[x,z],r)||
        taken.some(([u,v,R])=>Math.hypot(x-u,z-v)<r+R)))continue;
    const ship=k.warp({o:[q[0],-.42,q[1]],a,pitch:-.18,roll:.052});
    const on=flank(ship,q,a,hull,{keel:-3.5,ports:false,masts:[[.32,18.6],[.68,14.5]]});
    transom(ship,on,a,false);
    // The sounding lines come down to the fife rail on the low side.
    const frame=(i,h)=>mix3(on(i,h,-1),on(i,h,1),.5);
    const bow=frame(30,.933), tip=frame(36,1);
    tip[1]+=2.3;
    const end=mix3(bow,tip,1.44);
    ship.beam([bow,end],.42,.52,W('oak'));
    for(const e of [-1,1]){
      const foot=on(22,.93,e,-.36);
      ship.tube([foot,end],.056,W('tar'),{n:6});
      const rail=on(26,1,e);
      ship.tube([rail,end],.042,W('tar'),{n:6});
    }
    taken.push(...envelope);
    return;
  }
}

const SCENES = {
  'salt-harbour': launchFleet,
  'three-signs':surveyShip,
  'anchor-watch': (k,p)=>ridingShip(k,p,flank),
  'keep-it-dark': outerAnchors,
  'high-water': (k, p, r) => {
    const n = p[1] - r - 20, w = 62;
    rampart(k, [p[0] - w, n - 6], [p[0] + 6, n], 21);
    // The arm to the east lies beyond the bridge to the outfall.
    // Leave space for its battered foot, buttresses and the breaking wave.
    rampart(k, [p[0] + 46, n - 14], [p[0] + 92, n - 4], 18, { ruin: 0.8 });
    crag(k, [p[0] + 26, n - 4], 13, 13, 4);
    crag(k, [p[0] - w - 8, n - 4], 15, 17, 9);
    // the storm goes on all round the wall one fights on, and along every other room of it
    for (const b of k.c.lay.P) for (const [i, e] of k.c.lay.edges.filter((e) => e.source.item?.id === b.id).entries()) { const m = [(e.a.x + e.b.x) / 2, (e.a.y + e.b.y) / 2], a = Math.atan2(-e.n.y, -e.n.x), L = Math.hypot(e.a.x - e.b.x, e.a.y - e.b.y); if (L < 1.5) continue; const o = at(m, a, 2.6); skirt(k, [at(m, a, 1.2, -L / 2 - 1), at(m, a, 1.2, L / 2 + 1)], a, 7, i); if (e.n.y < -0.35 || k.c.far(...o) < 1.8 || k.c.lay.B.some((q) => { const u = o[0] - q.A[0], v = o[1] - q.A[1], t = u * q.d[0] + v * q.d[1]; return Math.abs(u * q.d[1] - v * q.d[0]) < q.w + 9 && t > q.s0 - 4 && t < q.s1 + 4; }) || pick(b.x, i, 4) > 0.8 || (k.c.waves ??= []).some((v) => len(v, o) < 8)) continue; k.c.waves.push(o); breaker(k, o, a, 8 + 5 * pick(i, b.z), (b.y ?? 0) + 7.5 + 6 * pick(b.z, i, 6), i + b.x); } },
  'admiralty-pier': (k) => {
    for(const side of [-1,1]) {
      const p=[side*11.1,-133.4];
      const hull=[[0,0,5.2,13.2],[6,side*1.4,6.6,12.4],[14,side*4.5,7.8,11.4],
        [24,side*10,7.8,11],[34,side*16,5.9,12],[42,side*21,2.6,13.6],[47,side*24,.3,15]];
      flank(k,p,0,hull,{masts:[[.3,36],[.72,31]],openSide:-side});
      for (const [z,x,w] of hull) (k.c.taken??=[]).push([p[0]+x,p[1]-z,w+1.6]);
    }
  },
  warrant: (k, p, r) => distantWreck(k,p,r,berth,crag),
  'behind-the-veil': (k, p, r) => lensYard(k, p, r, berth, bankOf, gear),
  'pearl-divers': (k,p,r) => diversFleet(k,p,r,berth,flank),
};
const bankOf = (k, p, r, seed) => { const n = 26; k.sheet([[0.02, 0.12], [0.6, 0.1], [0.85, -0.05], [1, -0.5], [1.15, -2]].map(([f, y]) => Array.from({ length: n }, (_, j) => { const t = (j / n) * TAU, R = r * f * (1 + 0.12 * sin(3 * t + seed) + 0.07 * sin(5 * t + seed * 2)); let q = at(p, t, R); return [q[0], k.c.far(...q) < 0.4 ? min(y, -0.6) : y, q[1]]; })), ['crust', INK.salt], { around: true, flip: true, uv: (i, j, q) => [q[0], -q[2]] }); };
export function scenes(k) {
  const {lay}=k.c, {slug,main}=lay.port, b=lay.P.find(q=>q.id===main);
  const p=[b.x,b.z], r=b.bound;
  k.layer='surrounds';
  if(SCENES[slug]) {
    // The salt banks were built on this same bench. Leave their surfaces
    // available to dress, and keep clear of the ships built on top.
    const from=new Map(Array.from(k.lots.values(),lot=>[lot,lot.n]));
    SCENES[slug](k,p,r);
    k.reserveShoals(from);
  }
  const taken=k.c.taken??=[], lit=k.c.lit??=[];
  // Mark a buoy's mooring before adding flotsam on the same water.
  let n=0;
  for (const q of [b,b,b,...lay.P]) for (let i=0;i<7&&n<30;i++) {
    const t=pick(q.x,i,n)*TAU, d=q.bound+5+9*pick(n,i,4);
    const o=[q.x+cos(t)*d,q.z+sin(t)*d];
    if(k.c.dry(...o)>k.c.water-.45 || k.c.far(...o)<3 ||
        taken.some(([x,z,R])=>Math.hypot(x-o[0],z-o[1])<R+1.6) ||
        lit.some(v=>len(v,o)<15))continue;
    lit.push(o);
    if(++n<=12 || pick(n)<.6) {
      WORKS.floatLight(k,o,1+.35*pick(n,5));
      taken.push([...o,1.6]);
    }
  }
  // and what else the salt has kept
  for (let i=0,m=0;i<40&&m<5;i++) {
    const t=pick(i,r)*TAU, d=r+16+46*pick(i,p[0]), o=at(p,t,d);
    if(k.c.far(...o)<13 || taken.some(([x,z,R])=>Math.hypot(x-o[0],z-o[1])<R+12)) continue;
    const ribs=m%2===0;
    const area=ribs?[-10,0,10].map(u=>[at(o,t,u),6.3]):[[o,m===1?6:13]];
    if(area.some(([q,w])=>!offshore(lay,q,w) ||
        taken.some(([x,z,R])=>Math.hypot(x-q[0],z-q[1])<R+w)))continue;
    for(const [q,w] of area)taken.push([...q,w]);
    m++;
    if(m===2) giant(k,o,t,7,.35);
    else if(ribs) bones(k,at(o,t,-12),t,9,8.5);
    else WORKS.wreck(k,o,t,2.1);
  }

}
