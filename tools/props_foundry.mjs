// The Foundry of Wings: a ladle, and the two halves of a mould that it fills by turns. After concept-art/realms/08_foundry_of_wings, options a and c
import { PI, TAU, abs, add, cos, curve, dot, hypot, max, min, mix, sin, sub, unit } from './propkit.mjs';
import { Lump, RIB, SQUARE, both, chain, clamp, ease, hoop, plate, ring, rivet, skin, socket, sweep, times } from './propkit2.mjs';
import { gear } from './props_archive.mjs';

const FE = { tile: 'iron', T: 1.2 }, RU = { tile: 'scorched', T: 1 }, BR = { tile: 'brass', T: 0.6 };
// how far a place is outside an outline
const outside = (P) => (x, y) => { let d = 1e9, s = 1; P.forEach(([ax, ay], i) => { const [bx, by] = P[(i + 1) % P.length], ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay, t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey)); d = min(d, hypot(wx - ex * t, wy - ey * t)); const a = y >= ay, b = y < by, c = ex * wy > ey * wx; if ((a && b && c) || (!a && !b && !c)) s = -s; }); return s * d; };

/* ---------- a wing, on the flat: x out from the shoulder, y up ---------- */
const ARM = curve([[0.05, 0.35], [0.45, 0.95], [1.0, 1.38], [1.6, 1.55]], 6), along = (t) => { const q = t * (ARM.length - 1), i = min(ARM.length - 2, Math.floor(q)); return ARM[i].map((v, k) => mix(v, ARM[i + 1][k], q - i)); };
const FEATHERS = [
  ...times(11, (i) => { const t = i / 10; return { p: along(0.06 + 0.94 * t), a: mix(-1.12, 0.84, t ** 1.15), l: mix(0.62, 1.42, sin(t * PI * 0.62)), w: mix(0.115, 0.165, t), z: 0 }; }),
  ...times(9, (i) => { const t = i / 8; return { p: along(0.05 + 0.92 * t), a: mix(-1.05, 0.8, t ** 1.1), l: mix(0.36, 0.7, sin(t * PI * 0.62)), w: 0.1, z: 1 }; }),
  ...times(8, (i) => { const t = i / 7; return { p: along(0.02 + 0.9 * t), a: mix(-0.95, 0.75, t), l: mix(0.2, 0.34, t), w: 0.085, z: 2 }; }),
];
// one feather, cast: a rib down it and a roof either side, its foot at the origin, along +x
const VANE = [[0, 0.4], [0.12, 0.8], [0.45, 1], [0.78, 0.86], [0.93, 0.5], [1, 0.06]];
function feather(g, l, w, { thick = 0.05, curl = 0.1, tile = 'cast', c = 1, back = true } = {}) {
  const at = (u, s, z) => { const t = VANE[u]; return [t[0] * l, s * w * t[1] + 0.05 * l * t[0] ** 2, z + curl * l * t[0] ** 2 - (abs(s) ? thick * 0.8 : 0)]; };
  for (const s of [-1, 1]) for (let u = 1; u < VANE.length; u++) { g.quad([at(u - 1, 0, 0), at(u, 0, 0), at(u, s, 0), at(u - 1, s, 0)], g.patch(tile, l / 5, w, 0.7), { n: unit([-0.1, s * 0.62, 1]), c: c * (s > 0 ? 1.08 : 0.92) }); if (back) g.quad([at(u - 1, 0, -thick), at(u, 0, -thick), at(u, s, -0.012), at(u - 1, s, -0.012)], g.patch(tile, l / 5, w, 0.7), { n: [0, s * 0.3, -1], c: c * 0.7 }); }
  g.tube(VANE.map((_, u) => add(at(u, 0, 0), [0, 0, 0.006])), (t) => 0.017 * (1 - 0.7 * t), { n: 4, tile, T: 0.5, c: 1.15 });
}
const FLASK = [[-0.12, 0.02], [0.35, -0.34], [1.0, -0.3], [1.75, 0.2], [2.62, 0.95], [2.78, 1.62], [2.55, 2.32], [1.95, 2.72], [1.42, 2.32], [0.72, 1.72], [0.12, 1.2], [-0.14, 0.6]];
// where each half of the mould stands: leaning back, its tip a little behind its root
const HALF = (g, s, work) => g.at({ s: [s, 1, 1] }, () => g.at({ p: [0.72, 0.92, 0.62], r: [0, 0.2, 0] }, () => g.at({ r: [-0.62, 0, 0], s: 0.94 }, () => work(g))));
function mould(g, s, full) {
  HALF(g, s, () => {
    plate(g, FLASK.map(([x, y]) => [mix(1.3, x, 1.045), mix(1.1, y, 1.045)]), -0.32, -0.2, { ...FE, bevel: 0.03, back: 'scorched' });
    sweep(g, FLASK.map(([x, y]) => [mix(1.3, x, 1.03), mix(1.1, y, 1.03), -0.08]), SQUARE(0.09, 0.3), { ...FE, up: [0, 0, 1], closed: true }); FLASK.forEach(([x, y], i) => { const p = [mix(1.3, x, 1.03), mix(1.1, y, 1.03)]; if (i % 2) { g.at({ p: [...p, -0.08] }, () => g.box([0, 0, 0], [0.2, 0.2, 0.38], { ...RU, bevel: 0.03 })); rivet(g, [...p, 0.11], [0, 0, 1], 0.06, 'brass'); } });
    // the sand. In one half it is still the shape of what it is waiting for
    const L = new Lump(1501 + s), out = outside(FLASK.map(([x, y]) => [mix(1.3, x, 0.995), mix(1.1, y, 0.995)])); L.put((x, y, z) => max(out(x, y), abs(z + 0.11) - 0.13), [-0.2, -0.4, -0.24], [2.85, 2.8, 0.02], 0);
    for (const f of FEATHERS) if (f.z < 2) { const d = [cos(f.a), sin(f.a)], n = [-d[1], d[0]], deep = full ? 0.05 : 0.1 + f.z * 0.035, room = full ? 1.3 : 0.93; L.put((x, y, z) => { const u = ((x - f.p[0]) * d[0] + (y - f.p[1]) * d[1]) / f.l, v = (x - f.p[0]) * n[0] + (y - f.p[1]) * n[1] - 0.05 * f.l * u * u, q = clamp(u); let i = 1; while (i < 5 && VANE[i][0] < q) i++; const w = f.w * room * mix(VANE[i - 1][1], VANE[i][1], clamp((q - VANE[i - 1][0]) / (VANE[i][0] - VANE[i - 1][0]))); return max((abs(v) - w) * 0.85, abs(u - 0.5) * f.l - f.l / 2, -z - deep * (1 - 0.55 * abs(v) / w)); }, [min(f.p[0], f.p[0] + d[0] * f.l) - 0.16, min(f.p[1], f.p[1] + d[1] * f.l) - 0.16, -0.2], [max(f.p[0], f.p[0] + d[0] * f.l) + 0.16, max(f.p[1], f.p[1] + d[1] * f.l) + 0.16, 0.2], 0.012, true); }
    L.cast(g, { cell: 0.036, tris: full ? 3000 : 5200, tile: 'sand', T: 0.9, look: (p, n) => { const k = clamp(1 + (p[2] - 0.02) * 6.2, 0.3, 1.1); return [k * 1.08, k, k * 0.92]; } });
    // the way in for the metal, and the vents
    both((d) => g.tube([[-0.1, 0.3 + d * 0.09, 0.0], [0.16, 0.42 + d * 0.09, 0.02]], 0.035, { n: 6, tile: 'burnt' }));
    // braces across the back, and the legs it leans on
    for (const [a, b] of [[[0.3, 0.2], [2.0, 2.3]], [[0.4, 1.3], [2.3, 0.7]]]) g.bar([...a, -0.36], [...b, -0.36], 0.12, { ...FE });
  });
  g.at({ s: [s, 1, 1] }, () => { g.bar([1.35, 0.3, -0.62], [1.55, 1.75, -0.32], 0.15, FE); g.bar([2.55, 0.02, -1.5], [2.42, 1.85, -0.92], 0.15, FE); g.bar([1.2, 0.3, 0.55], [2.6, 0.1, -1.4], 0.12, FE); g.bar([1.45, 0.02, 0.62], [1.5, 0.66, 0.6], 0.16, FE); g.box([2.55, 0.05, -1.5], [0.4, 0.1, 0.4], { ...FE, bevel: 0.025 }).box([1.46, 0.05, 0.64], [0.4, 0.1, 0.4], { ...FE, bevel: 0.025 }); });
}
const casting = (g, lift) => { for (const f of [...FEATHERS].sort((a, b) => a.z - b.z)) g.at({ p: [...f.p, lift + 0.05 + f.z * 0.052], r: [0, 0, f.a] }, () => feather(g, f.l, f.w, { curl: 0.09, thick: 0.05, c: 0.94 + f.z * 0.07 + g.R(-0.05, 0.05) })); g.tube(ARM.map((p) => [...p, lift + 0.18]), (t) => 0.115 - 0.05 * t, { n: 8, tile: 'cast', T: 0.7, cap: true, c: 1.08 }); for (let i = 1; i < 6; i++) { const p = along(i / 6); g.at({ p: [...p, lift + 0.19], r: [PI / 2, 0, 0] }, () => g.lathe([[0.075, 0.0], [0.07, 0.1], [0.03, 0.13], [0, 0.135]], { n: 8, tile: 'cast', T: 0.4 })); } };

const PIVOT = [0, 2.72, -0.5];
function stand(g) {
  g.box([0, 0.12, -0.25], [2.9, 0.24, 2.7], { tile: 'stone', cuts: 3, bevel: 0.045 }).box([0, 0.3, -0.35], [2.6, 0.14, 2.2], { ...FE, bevel: 0.04 }); for (const x of [-1.15, -0.4, 0.4, 1.15]) for (const z of [0.6, -1.3]) rivet(g, [x, 0.37, z], [0, 1, 0], 0.05, 'brass');
  both((s) => {
    // cheeks: two legs that meet under the trunnion, and a tie across
    const x = s * 1.2, [, y, z] = PIVOT; for (const d of [-1, 1]) sweep(g, curve([[x, 0.36, z + d * 0.86], [x, 1.0, z + d * 0.62], [x, 1.9, z + d * 0.3], [x, y - 0.1, z + d * 0.12]], 3), [[-0.13, 0.1], [-0.08, 0.15], [0.08, 0.15], [0.13, 0.1], [0.13, -0.1], [0.08, -0.15], [-0.08, -0.15], [-0.13, -0.1]], { ...FE, up: [0, 0, d] });
    for (const [h, l] of [[0.52, 1.7], [1.3, 1.02]]) g.box([x, h, z], [0.16, 0.18, l], { ...RU, bevel: 0.03 });
    g.at({ p: [x, y, z], r: [0, 0, PI / 2] }, () => { g.lathe([[0.16, -0.17], [0.34, -0.16], [0.37, -0.1], [0.37, 0.1], [0.34, 0.16], [0.16, 0.17]], { n: 16, ...FE }).lathe([[0.375, -0.05], [0.4, -0.04], [0.4, 0.04], [0.375, 0.05]], { n: 16, ...BR }); });
    // a small pair of wings over each bearing: the mark of the house
    g.at({ p: [x + s * 0.02, y + 0.36, z] }, () => { for (const d of [-1, 1]) for (let i = 0; i < 4; i++) g.at({ p: [s * 0.1, 0.02 + i * 0.03, d * 0.06], r: [0, s * PI / 2, 0] }, () => g.at({ s: [-s * d, 1, 1] }, () => g.at({ r: [0, 0, 0.25 + i * 0.32] }, () => feather(g, 0.42 - i * 0.045, 0.06, { thick: 0.03, curl: 0, c: 1.05 })))); });
  });
  // the hand wheel that tips it, on a worm
  g.at({ p: [-1.2, 1.55, -1.62], r: [0, PI, 0] }, () => { ring(g, hoop(0.42, 0, 26, 'z'), 0.04, { n: 6, tile: 'brass' }); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; g.tube([[0, 0, 0], [cos(a) * 0.42, sin(a) * 0.42, 0]], 0.024, { n: 5, tile: 'iron' }); } g.at({ r: [PI / 2, 0, 0] }, () => g.lathe([[0, -0.9], [0.05, -0.88], [0.05, 0.05], [0.09, 0.06], [0.07, 0.13], [0, 0.14]], { n: 9, ...FE })); g.at({ p: [0.36, 0.2, 0.02], r: [PI / 2, 0, 0] }, () => g.lathe([[0.025, 0], [0.045, 0.08], [0.045, 0.2], [0, 0.23]], { n: 7, ...BR })); });
  // under the lip: a stone cup, and a trough from it to either wing
  g.at({ p: [0, 0, 0.98] }, () => { g.lathe([[0.4, 0], [0.4, 0.12], [0.28, 0.2], [0.24, 0.6], [0.3, 0.74], [0.46, 0.86], [0.5, 1.02], [0.5, 1.1], [0.5, 1.1], [0.4, 1.12], [0.36, 1.06], [0.3, 0.98], [0, 0.95]], { n: 16, tile: 'stone', T: 1.1 }); g.lathe([[0.5, 0.94], [0.53, 0.96], [0.53, 1.04], [0.5, 1.06]], { n: 16, ...FE }); });
  both((s) => { const a = [s * 0.36, 1.1, 0.92], b = [s * 0.98, 1.0, 0.62]; sweep(g, [a, [s * 0.64, 1.05, 0.8], b], [[-0.15, 0.1], [-0.09, 0.1], [-0.07, 0.0], [0.07, 0.0], [0.09, 0.1], [0.15, 0.1], [0.12, -0.09], [-0.12, -0.09]], { ...FE, up: [0, 1, 0] }); g.bar([s * 0.7, 0.36, 0.76], [s * 0.7, 0.98, 0.76], 0.08, FE); });
}
const bucket = (y) => mix(0.62, 0.8, (y + 0.95) / 1.65);
export const FOUNDRY = [(make) => {
  make('foundry', 'foundryCrucible', (g) => {
    stand(g); mould(g, -1, false); mould(g, 1, true); HALF(g, 1, () => casting(g, 0.06));
    // the last one came out badly: what was swept up of it
    const R = g.R; for (let i = 0; i < 15; i++) { const a = R(TAU), q = i < 9 ? R(0.05, 0.3) : R(0.4, 0.62); g.at({ p: [-1.0 + cos(a) * q, 0.05 + (i < 9 ? 0.13 * (1 - q / 0.35) + i * 0.01 : 0), 1.4 + sin(a) * q * 0.55], r: [0, a + R(-0.7, 0.7), 0] }, () => g.at({ r: [-PI / 2 + R(-0.25, 0.12), 0, 0] }, () => feather(g, R(0.36, 0.52), R(0.05, 0.075), { thick: 0.025, curl: R(-0.05, 0.12), c: R(0.85, 1.1) }))); }
    for (const [x, z, a] of [[0.98, 1.42, 0.3], [1.22, 1.3, -0.1]]) g.at({ p: [x, 0.09, z], r: [0, a, 0] }, () => g.box([0, 0, 0], [0.17, 0.17, 0.44], { ...RU, bevel: 0.045 }));
    socket(g, 'steam', [0, 1.2, 0.98]); socket(g, 'pour', [0, 1.12, 0.98]);
  }, { origin: 'base', reach: 0.6, deep: 0.5, rays: 32 });
  const tip = { at: PIVOT, axis: [1, 0, 0], range: [0, 0.95], ground: false };
  make('foundry', 'foundryCrucible', (g) => {
    // The ladle: hooped like a barrel, thick at the lip, and beaten out into a spout on the side towards the moulds
    const n = 28, rows = [[0, -1.0], [0.42, -1.0], [0.58, -0.96], [0.62, -0.88], [bucket(-0.3), -0.3], [bucket(0.3), 0.3], [0.8, 0.62], [0.86, 0.66], [0.86, 0.78], [0.8, 0.8], [0.7, 0.78], [0.68, 0.6], [0.66, 0.3]], spout = (a, y) => { const k = Math.exp(-((a / 0.3) ** 2)) * ease(0.1, 0.75, y); return [0.36 * k, -0.07 * k]; };
    skin(g, rows.length, n + 1, (i, j) => { const a = ((j / n) * 2 - 1) * PI, [r, y] = rows[i], [o, d] = spout(a, y); return [sin(a) * (r + o * 0.75), y + (i > 5 ? d : 0), cos(a) * (r + o)]; }, { tile: 'scorched', T: 1, out: (p, i) => (i < 9 ? [p[0], i < 3 ? -1 : 0.05, p[2]] : [-p[0], 0.8, -p[2]]), c: (i) => (i > 9 ? 0.6 : i > 6 ? 1.2 : 1) });
    for (const y of [-0.72, -0.12, 0.42]) { const r = bucket(y); g.lathe([[r, y - 0.075], [r + 0.045, y - 0.065], [r + 0.045, y + 0.065], [r, y + 0.075]], { n: 28, ...FE }); for (let i = 0; i < 14; i++) { const a = ((i + 0.5) / 14) * TAU; rivet(g, [sin(a) * (r + 0.045), y, cos(a) * (r + 0.045)], [sin(a), 0, cos(a)], 0.03, 'brass'); } }
    both((s) => { g.at({ r: [0, 0, PI / 2] }, () => g.lathe(s > 0 ? [[0.3, 0.7], [0.3, 0.84], [0.16, 0.9], [0.16, 1.42], [0, 1.44]] : [[0, -1.44], [0.16, -1.42], [0.16, -0.9], [0.3, -0.84], [0.3, -0.7]], { n: 14, ...FE })); });
    g.at({ p: [-1.46, 0, 0], r: [0, PI / 2, 0] }, () => gear(g, 0.6, 22, 0.1, { spokes: 5, rim: 0.16, hub: 0.15, edge: 'scorched' }));
    // slag down the side, from every time before
    const L = new Lump(1511); L.run([[-0.24, 0.72, 1.05], [0, 0.66, 1.17], [0.24, 0.72, 1.05]], 0.05, 0.06); for (const [x, z, l] of [[0, 0.96, 0.66], [-0.15, 0.9, 0.36], [0.17, 0.9, 0.48]]) L.run([[x, 0.62, z + 0.14], [x, 0.34, z - 0.02], [x * 1.1, 0.62 - l, z - 0.14]], (t) => 0.055 - 0.02 * t, 0.06); L.cast(g, { cell: 0.036, tris: 420, tile: 'burnt', T: 0.8, look: (p, n) => 1 + 0.3 * n[1] });
  }, { ...tip, part: 'crucible', reach: 0.5, deep: 0.45 });
  // What is in it, by itself, so that it can be lit. It turns with the ladle
  make('foundry', 'foundryCrucible', (g) => { const n = 28; skin(g, 4, n + 1, (i, j) => { const a = ((j / n) * 2 - 1) * PI, t = i / 3, k = Math.exp(-((a / 0.3) ** 2)); return [sin(a) * 0.685 * t * (1 + 0.2 * k), 0.63 + 0.012 * sin(a * 3 + t * 5), cos(a) * (0.685 + 0.34 * k) * t]; }, { uv: (i, j) => { const a = ((j / n) * 2 - 1) * PI; return g.uv('melt', 0.5 + sin(a) * 0.48 * (i / 3), 0.5 - cos(a) * 0.48 * (i / 3)); }, thin: 1, out: () => [0, 1, 0], c: 1.15 }); socket(g, 'heat', [0, 0.7, 0.1], { radius: 0.7 }); }, { ...tip, part: 'melt', deep: 0 });
  // what has already gone down the troughs and into the open half
  make('foundry', 'foundryCrucible', (g) => {
    const pour = (P, w, up) => skin(g, P.length, 2, (i, j) => add(P[i], up(i), (j * 2 - 1) * (typeof w === 'function' ? w(i / (P.length - 1)) : w)), { tile: 'melt', T: 0.9, thin: 1, out: () => [0, 1, 0.6], c: 1.1 });
    skin(g, 3, 17, (i, j) => { const a = (j / 16) * TAU; return [sin(a) * 0.17 * i, 1.03, 0.98 + cos(a) * 0.17 * i]; }, { tile: 'melt', T: 0.9, thin: 1, out: () => [0, 1, 0], c: 1.1 }); pour([[-0.3, 1.125, 0.95], [-0.64, 1.075, 0.8], [-0.96, 1.025, 0.63]], 0.07, () => [0.45, 0, 0.9]);
    HALF(g, -1, () => { for (const f of FEATHERS) if (f.z === 1) { const d = [cos(f.a), sin(f.a), 0], n = [-d[1], d[0], 0], q = f.p[0] < 1.2 ? 0.9 : 0.55; pour(times(5, (i) => { const u = 0.04 + (i / 4) * q; return add(add([...f.p, -0.075], d, u * f.l), n, 0.05 * f.l * u * u); }), (t) => f.w * 0.62 * sin(PI * mix(0.25, 0.97, t)), () => n); } pour(times(14, (i) => [...along(i / 13), -0.05]), 0.04, () => unit([-0.6, 0.8, 0])); });
    socket(g, 'heat', [-1.55, 1.75, 0.25], { radius: 0.8 }); socket(g, 'heat', [0, 1.05, 0.98], { radius: 0.35 });
  }, { part: 'runners', deep: 0 });
}];
