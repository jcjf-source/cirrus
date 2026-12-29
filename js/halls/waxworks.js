// The waxworks, after 02_waxworks.jpg: a vaulted hall where candles are cast. Pots stand on their fires at the left, troughs on chains pour into them, and wax
// runs down the hall in channels. A double stair at its far end leads to the gallery and to the store behind the door; arches on either side open on the mould room and the night.
import { SIDES } from '../hall_mason.js';
import { T, TAU, box, rng } from '../gfx.js';
import { paint, stone } from '../terrace_parts.js';
import { lit, paving, slabs } from '../hall_floor.js';
import { NOISE } from '../fxkit.js';
import { propMat } from '../realmprops.js';

const { sin, cos, abs, atan2, hypot, PI, max, min, round, sqrt } = Math, H = PI / 2;
const UP = 2.9, SIDE = 5, GAL = 10, LEDGE = 12.2;
const IRON = [0x1d1815, 0x5a4a3c];

export function plan(o) {
  o.rect('The tallow door', 2, 37.4, 14, 12, 2);
  const hall = o.poly('The waxworks', 0, 0, [[0, 24], [90, 20.4], [180, 20.1], [270, 18.3]], { boss: true, enter: [0.6, 6.4] });
  const land = o.rect('The split stair', -0.8, -31.9, 7, 10.8), turn = o.rect('The upper turn', 11.2, -31.2, 6.8, 9);
  const store = o.rect('The candle store', -4.4, -57, 14, 14, 1), gallery = o.rect('The gallery of first lights', 11.8, -56, 14, 15, 1.5);
  const mould = o.rect('The mould room', -30.6, 4.7, 15, 16, 1), balcony = o.rect('The cooling terrace', 30.4, 16.4, 15.4, 14.6, 2);
  o.P[land].y = UP; o.P[turn].y = SIDE; o.P[store].y = UP; o.P[gallery].y = GAL;
  o.path(0, hall, 3, { from: { x: 2, z: 37 }, to: { x: 2, z: 10 } });
  o.path(hall, land, 3.1, { from: { x: -0.8, z: -8 }, to: { x: -0.8, z: -30 }, lead: 0.25 });
  o.path(land, turn, 1.7, { from: { x: -0.8, z: -28.75 }, to: { x: 11.2, z: -28.75 }, lead: 0.5 });
  o.path(turn, gallery, 1.9, { from: { x: 10.8, z: -31 }, to: { x: 10.8, z: -56 }, lead: 0.4 });
  o.path(land, store, 1.6, { from: { x: -1.62, z: -32 }, to: { x: -1.62, z: -57 } });
  o.path(hall, mould, 2, { from: { x: -10, z: 2.2 }, to: { x: -30, z: 2.2 } });
  o.path(hall, balcony, 1.9, { from: { x: 10, z: 14.25 }, to: { x: 30, z: 14.25 } });
  o.start = hall;
  o.view = { room: hall, pitch: 0.36, radius: 22, shot: { yh: 557, f: 1490, h: 7.6, at: [1260, 932], yaw: 22 } };
}

// the channels in the floor: from which z to which, at the left and at the right
const RUNS = [[-6.72, -5.6, [[-16.7, -10.75], [-9.35, -3.8], [3, 10.62], [12.25, 19.4]]], [5.5, 6.68, [[-16.4, -10], [-7.9, -4.2], [4.1, 9.9], [11.6, 16.5]]]];
const RINGS = [[-0.2, 12.4, 3.3], [0, 0, 4.14], [-0.5, -10.1, 3.02]];

// Candles that glow from within, each with a flame of its own: [x, y, z, height, thickness, lit]
function tapers(w, L) {
  const G = [], C = [], ix = [], n = 12, P = [[2.0, 0], [1.6, 0.03], [1.12, 0.085], [1.02, 0.3], [0.98, 0.6], [1.03, 0.86], [1.1, 0.95], [1.02, 1], [0.7, 0.965], [0, 0.95]], R = rng(66), tone = (y, i) => { const t = y ** 0.8, k = i > 7 ? 1.05 : 0.94 + 0.1 * R(); return [(0.2 + 0.42 * t) * k, (0.1 + 0.235 * t) * k, (0.035 + 0.075 * t) * k]; };
  P.forEach(([r, y], i) => { for (let j = 0; j < n; j++) { const a = (j / n) * TAU, q = r * (1 + (i > 0 && i < 8 ? 0.09 * sin(j * 2.6 + (i > 4 ? 1 : 0)) : 0)); G.push(sin(a) * q, y + (i > 5 && i < 8 ? 0.03 * sin(a * 2 + 1) : 0), cos(a) * q); C.push(...tone(y, i)); if (i) { const p = (i - 1) * n, o = i * n, e = (j + 1) % n; ix.push(p + j, p + e, o + j, p + e, o + e, o + j); } } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(G, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(ix); g.computeVertexNormals();
  const o = new T.InstancedMesh(g, new T.MeshBasicMaterial({ vertexColors: true }), L.length), M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), dim = new T.Color(0.5, 0.52, 0.56), full = new T.Color(1, 1, 1); void up;
  L.forEach(([x, y, z, h, r, on = true], i) => { o.setMatrixAt(i, M.compose(new T.Vector3(x, y, z), q.setFromEuler(new T.Euler(R(-0.04, 0.04), i * 1.7, R(-0.04, 0.04))), new T.Vector3(r, h, r))); o.setColorAt(i, on ? full : dim); if (!on) return; const k = min(1.5, 0.45 + r * 3.4); (w.wicks ??= []).push([x, y + h + 0.07, z, 0.2 * k]); w.halos.push([x, y + h + 0.16, z, 0.95 * k, 0xffa850]); });
  o.frustumCulled = false; o.name = 'glow'; return o;
}

// What is cut into the paving: a kerb, a round of flags, another kerb, and a round stone in a kerb of its own
function wheel(seed) {
  const S = 1024, c = paint(S), R = rng(seed); c.translate(S / 2, S / 2); c.scale(S / 2, S / 2); c.fillStyle = '#1d1713'; c.beginPath(); c.arc(0, 0, 0.995, 0, TAU); c.fill();
  const course = (r0, r1, n, lo, hi, g = 0.006) => { let a = R(TAU); const end = a + TAU; while (a < end - 1e-3) { let w = (TAU / n) * R(0.65, 1.35); if (end - a - w < (TAU / n) * 0.55) w = end - a; const b = a + w, k = R(lo, hi), v = R(-5, 5); c.beginPath(); c.arc(0, 0, r1 - g, a + g / r1, b - g / r1); c.arc(0, 0, r0 + g, b - g / max(r0, 0.06), a + g / max(r0, 0.06), true); c.closePath(); c.fillStyle = `rgb(${(122 * k + v) | 0},${(110 * k + v) | 0},${(97 * k + v * 0.8) | 0})`; c.fill(); c.lineWidth = 0.006; c.strokeStyle = `rgba(206,184,150,${R(0.06, 0.2)})`; c.stroke(); if (R() < 0.3) { const p = a + R(0.2, 0.8) * w, q = p + R(-0.2, 0.2) * w; c.strokeStyle = 'rgba(16,11,9,.8)'; c.lineWidth = 0.007; c.beginPath(); c.moveTo(cos(p) * r0, sin(p) * r0); c.lineTo(cos(q) * r1, sin(q) * r1); c.stroke(); } a = b; } };
  course(0, 0.3, 2, 0.74, 0.86); course(0.3, 0.385, 14, 0.95, 1.1); course(0.385, 0.655, 8, 0.76, 0.95); course(0.655, 0.75, 22, 0.95, 1.1); course(0.75, 0.885, 20, 0.74, 0.9); course(0.885, 0.985, 34, 0.95, 1.12);
  for (const r of [0.3, 0.385, 0.655, 0.75, 0.885, 0.985]) { c.lineWidth = 0.016; c.strokeStyle = 'rgba(12,9,7,.85)'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.lineWidth = 0.006; c.strokeStyle = 'rgba(205,184,152,.3)'; c.beginPath(); c.arc(0, 0, r - 0.013, 0, TAU); c.stroke(); }
  c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 40; i++) { const a = R(TAU), d = sqrt(R()), x = cos(a) * d, y = sin(a) * d, r = R(0.06, 0.25), g = c.createRadialGradient(x, y, 0, x, y, r), q = R() < 0.65 ? '20,14,11' : '200,172,134'; g.addColorStop(0, `rgba(${q},${R(0.08, 0.24)})`); g.addColorStop(1, `rgba(${q},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); } for (let i = 0; i < 16000; i++) { c.fillStyle = R() < 0.6 ? `rgba(20,14,10,${R(0.06, 0.28)})` : `rgba(212,190,156,${R(0.03, 0.13)})`; c.fillRect(R(-1, 1), R(-1, 1), R(0.002, 0.008), R(0.002, 0.007)); }
  const m = lit(stone(c, 1.6, true), 'hall rings'); m.roughness = 0.6; m.color.setRGB(1.5, 1.5, 1.52); return m;
}

// The vault between its ribs: great stones, blue with distance. It is seen from below only
function vault() {
  const S = 1024, c = paint(S), R = rng(919); c.fillStyle = '#14161b'; c.fillRect(0, 0, S, S); let y = 0; while (y < S - 2) { let h = R(58, 84); if (S - y - h < 50) h = S - y; let x = -R(90); while (x < S) { const w = R(100, 190), t = R(0.75, 1.1); c.fillStyle = `rgb(${(110 * t) | 0},${(122 * t) | 0},${(146 * t) | 0})`; c.fillRect(x + 2, y + 2, w - 4, h - 4); x += w; } y += h; }
  for (let i = 0; i < 70; i++) { const x = R(S), q = R(S), r = R(40, 200), g = c.createRadialGradient(x, q, 0, x, q, r); g.addColorStop(0, `rgba(10,11,16,${R(0.1, 0.35)})`); g.addColorStop(1, 'rgba(10,11,16,0)'); c.fillStyle = g; c.fillRect(x - r, q - r, 2 * r, 2 * r); }
  const pos = [], uv = [], ix = [], n = 30, Z = Array.from({ length: 13 }, (_, i) => 0.7 - (47.7 * i) / 12); Z.forEach((z, j) => { for (let i = 0; i <= n; i++) { const a = (i / n) * PI; pos.push(-2 + 17.3 * cos(a), 22.4 + 10.4 * sin(a), z); uv.push((i / n) * 4.6, z / 9); if (i && j) { const k = j * (n + 1) + i, p = k - n - 1; ix.push(p - 1, k, k - 1, p - 1, p, k); } } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(pos.map(() => 0.9), 3)); g.setIndex(ix); g.computeVertexNormals();
  const m = lit(stone(c, 1.2), 'hall flags'); m.side = T.FrontSide; m.roughness = 0.95; const o = new T.Mesh(g, m); o.name = 'vault'; return o;
}

// Haze that lies at the far end, in sheets one behind the other
function haze(c, L) {
  const S = 256, k = paint(S), R = rng(31), pos = [], uv = [], col = [], ix = []; k.clearRect(0, 0, S, S); for (let i = 0; i < 40; i++) { const x = R(50, S - 50), y = R(50, S - 50), r = R(30, 80), q = min(r, x, S - x, y, S - y), g = k.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, `rgba(255,255,255,${R(0.06, 0.16)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = g; k.fillRect(0, 0, S, S); }
  const map = new T.CanvasTexture(k.canvas), q = new T.Color(); map.colorSpace = T.SRGBColorSpace;
  L.forEach(([x, y, z, w, h, hue, a]) => { const n = pos.length / 3, t = 22 * PI / 180; q.set(hue); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x + i * w * 0.5 * cos(t), y + j * h * 0.5, z + i * w * 0.5 * sin(t)); uv.push((i + 1) / 2, (j + 1) / 2); col.push(q.r, q.g, q.b, a); } ix.push(n, n + 1, n + 2, n, n + 2, n + 3); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(col, 4)); g.setIndex(ix);
  const o = new T.Mesh(g, new T.MeshBasicMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false })); o.renderOrder = 5; o.name = 'glow'; o.frustumCulled = false; return o;
}

export function build(c) {
  const { at, P, R, w, put, solid } = c, [porch, hall, land, turn, store, gallery, mould, terrace] = P, own = [];
  const F = (u, v, y = 0) => at.floor(u, v, y), wax = [], candle = (x, z, y, h, r, on) => wax.push([x, y, z, h, r, on]);
  // Light on the stone from candles that are only felt: they are counted when the light is laid out, and gone before the flames are drawn
  const felt = [], glow = (x, y, z, s) => felt.push([x, y, z, s]); let near = (f) => f; Object.defineProperty(w, 'near', { configurable: true, get: () => (f) => [...near(f), ...felt], set: (f) => { near = f; } });
  toned(c); const melt = currents(c), molten = (o) => { o.material = melt; return o; };
  // The great pieces of the building stand in the shade as it is; they throw none of their own
  w.g.addEventListener('childadded', ({ child }) => { if (/^hall(Works(?!Tools)|Pier|Edge|Stub)/.test(child.name)) child.traverse((o) => { o.castShadow = false; }); });

  /* ---------- the floors ---------- */
  const night = w.night, place = night.place; night.place = (kind, ...a) => (kind === 'hallSteps' ? undefined : place.call(night, kind, ...a));
  c.ground((e, q, way) => {
    if (!q) return;
    if (q === porch) return c.rail(e, { wax: 0.5, runs: 0.5 });
    if (q === hall) { if (way === 'south') c.rail(e, { wax: 0.45, k: 1.1 }); else if (way === 'east') c.skirt(e, 1.2); return; }
    if (q === terrace) return c.rail(e, { wax: 0.5, runs: 0.6, heaps: 0.6 });
  });
  night.place = place;
  // where the channels run there is no floor: the hall is laid again round them
  { const m = w.g.children.find((o) => o.name === 'flags'), g = m.geometry, p = g.attributes.position, ix = [...g.index.array], out = []; for (let i = 0; i < ix.length; i += 3) { const Q = [0, 1, 2].map((k) => ix[i + k]); if (!Q.every((k) => abs(p.getY(k)) < 0.01 && p.getX(k) > -18.4 && p.getX(k) < 20.5 && p.getZ(k) > -20.2 && p.getZ(k) < 24.1)) out.push(...Q); } g.setIndex(out); }
  const floor = [], tile = (x0, z0, x1, z1, y = 0) => floor.push([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]]); let x = -23; for (const [a, b, L] of RUNS) { tile(x, -26.7, a, 24.2); let z = -26.7; for (const [p, q] of L) { tile(a, z, b, p); z = q; } tile(a, z, b, 24.2); x = b; } tile(x, -36, 23, 24.2);
  { const m = new T.Mesh(slabs(floor), paving()); m.receiveShadow = true; m.name = 'flags'; c.add(m); }
  for (const [i, [X, Z, r]] of RINGS.entries()) { const m = wheel(400 + i); own.push(m); const o = new T.Mesh(new T.CircleGeometry(r, 80).rotateX(-H), m); o.position.set(X, 0.022, Z); o.receiveShadow = true; o.renderOrder = -1; c.add(o); }
  for (const [a, b, L] of RUNS) for (const [p, q] of L) {
    const m = (a + b) / 2; c.add(molten(c.glow.sheet(m, -0.2, (p + q) / 2, b - a, q - p)));
    for (let Z = p + 1.2; Z < q; Z += 2.6) { w.glints.push([m, 0.3, Z, 0.8, 0, 0xffa040]); glow(m, 0.1, Z, 0.35); }
  }
  // floors that belong to no room: beside the landings, behind the gallery's rail, over the way outside
  const flat = (y, x0, z0, x1, z1) => c.deck(y - 0.012, [x0, z0], [x1, z0], [x1, z1], [x0, z1]);
  flat(UP, -9.3, -38.2, 8.6, -31); flat(UP, -4.4, -31, 2.9, -26.5); flat(SIDE, -18.6, -36.2, -9.3, -26.5); flat(SIDE, 7.6, -36.2, 14.9, -26.5); flat(GAL, -7.6, -47.2, 4.2, -38); flat(GAL, -19, -62, -8, -46.1); flat(GAL, 4.4, -49, 15, -46.1);

  /* ---------- the building ---------- */
  for (const k of ['West', 'East', 'Stair', 'Iron', 'Tools']) put('hallWorks' + k, 0, 0); { const v = vault(); own.push(v.material); c.add(v); }
  // u along a wall, v out of it, from the frame it was made in
  const LEFT = (u, v = 0) => [-19 + v, -u, H], RIGHT = (u, v = 0) => [15 - v, u, -H], bent = atan2(12.4, 1.7), BENT = (u, v = 0) => [-19 + u * cos(bent) + v * sin(bent), -34.6 - u * sin(bent) + v * cos(bent), bent], RUIN = (u, v = 0) => [u, -20.2 + v, 0];
  const jambs = (kind, f, L, y = 0, k = 1) => { for (const [m, h] of L) for (const s of SIDES) { const [X, Z, a] = f(m + s * (h + 0.12)); put(kind, X, Z, a, k, y); if (!y) solid(X, Z, 0.75); } };
  jambs('hallWorksLow', LEFT, [[-9.6, 2.9], [-2.2, 3], [12.6, 3.1], [27.6, 3.4]]); jambs('hallWorksLow', RIGHT, [[5.35, 2.75], [14.1, 3.05], [-28.2, 3]]); jambs('hallWorksLow', RUIN, [[16.75, 1.95]], 0, 0.93);
  jambs('hallWorksPair', LEFT, [[-10.2, 2.5], [-1.3, 3.3], [10.4, 3.2], [25.8, 3.5]], LEDGE); jambs('hallWorksPair', BENT, [[4, 2.4], [10.5, 1.4]], LEDGE); jambs('hallWorksPair', RIGHT, [[5.5, 2.85], [14.15, 3], [-28.2, 3], [-37, 2.2], [-43.8, 2]], LEDGE); { const [X, Z, a] = RIGHT(-20.6); put('hallWorksPair', X, Z, a, 1, LEDGE); }
  for (const [f, L] of [[LEFT, [-5.9, 4.4, 17.1, 34.3]], [BENT, [7.9, 12.1]], [RIGHT, [18.5, 9.6, 0.7, -22.8, -33.4, -40.6, -46.6]]]) for (const u of L) { const [X, Z, a] = f(u); put('hallWorksGiant', X, Z, a); solid(X + 0.4 * sin(a), Z, 1.15, 14); }
  for (const z of [-5.4, 2.4, 10.3, 18.2]) { for (const s of SIDES) for (const [X, a] of [[19.9, -H], [21, H]]) put('hallWorksLow', X, z + s * 0.52, a, 0.985); solid(20.4, z, 1.3); } solid(14.7, -10.6, 1.9, 14);
  // the rails: outside between the piers, on the landings, on the gallery
  const fence = (x0, z0, x1, z1, y = 0, k = 1.1, kind = 'hallRail') => { const L = hypot(x1 - x0, z1 - z0), n = max(1, round(L / 2 / k)), a = -atan2(z1 - z0, x1 - x0); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; put(kind, x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, a, k, y, L / n / 2); } };
  for (const [a, b] of [[-4.4, 1.4], [3.4, 9.3]]) fence(20.8, a, 20.8, b); fence(20.8, -6.4, 20.8, -12.2); put('hallPost', 20.8, -12.8, 0, 1.25); fence(20.8, -13.4, 22, -19.6);
  fence(-18.4, -26.6, -10, -26.6, SIDE); fence(8.6, -26.6, 14.6, -26.6, SIDE); fence(-6.4, -37.4, 2.8, -37.4, GAL, 1.1); fence(-9.3, -46.2, -7.8, -46.2, GAL);

  // what is behind the arches of the far end: walls in the dark, not the sky
  const wall = (x0, z0, x1, z1, y0, y1, col = [0x2b2d33, 0x6d7078]) => { const L = hypot(x1 - x0, z1 - z0); c.kit.add(box(L, y1 - y0, 0.6), col, { p: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: [0, -atan2(z1 - z0, x1 - x0), 0], tex: ['ashlar', 1.4] }); };
  wall(4.4, -38.2, 4.4, -47, 0, GAL); wall(-7.9, -38.2, -7.9, -47, 0, GAL); wall(-19, -46.8, -7.9, -46.8, 0, GAL); wall(4.4, -46.8, 15, -46.8, 0, GAL); wall(-19, -62, -7.6, -62, GAL, 23); wall(-19, -62, -19, -47, GAL, 23); wall(-7.6, -62, -7.6, -47.5, GAL, 23); wall(4.4, -64.2, 19.4, -64.2, GAL, 23); wall(4.4, -64.2, 4.4, -47.5, GAL, 23); wall(19.4, -64.2, 19.4, -47, GAL, 23); wall(-11.6, -64.6, 2.8, -64.6, 0, 9.4); wall(-11.6, -64.6, -11.6, -49.6, 0, 9.4); wall(2.8, -64.6, 2.8, -49.6, 0, 9.4);

  /* ---------- pots, tubs and the wax that falls into them ---------- */
  const pour = c.glow.fall([0, 1, 0], [0, 0, 0], 0.1).material;
  for (const [X, Z, k, h] of [[-14.14, 7.4, 1, 3.75], [-13.5, -19.3, 1.04, 3.28], [8, -18.5, 0.93, 2.74]]) { solid(X, Z, 2.25 * k); c.add(molten(c.glow.disc(X, h, Z, 1.4 * k))); c.halo(X, h + 0.4, Z, 4 * k, 0xffa040); c.lamp(X + 0.6, 0.9, Z + 2.4 * k, 1.5, 0xffa24c); glow(X, 0.6, Z, 2.2); glow(X, h + 0.5, Z, 0.8); }
  { const X = -9.3, Z = -7.3; solid(X, Z, 1.8); c.add(molten(c.glow.disc(X, 2.14, Z, 1.42))); c.halo(X, 3, Z, 4, 0xffb050); glow(X, 2.4, Z, 1); }
  // what comes down each trough: a skin along its bottom, then a rope that is thin where it leaves the lip and spreads as it falls
  const stream = (lip, up, r, end, w0, w1) => {
    const d = hypot(up[0] - lip[0], up[2] - lip[2]), nx = (up[2] - lip[2]) / d, nz = -(up[0] - lip[0]) / d, pos = [], ix = []; [[...lip], [...up]].forEach(([x, y, z]) => pos.push(x + nx * r * 0.8, y - r * 0.32, z + nz * r * 0.8, x - nx * r * 0.8, y - r * 0.32, z - nz * r * 0.8)); ix.push(0, 1, 2, 1, 3, 2); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2)); g.setIndex(ix); const o = new T.Mesh(g, melt); o.name = 'glow'; c.add(o);
    const P = [], uv = [], id = [], n = 16, m = 10, dx = -(up[0] - lip[0]) / d, dz = -(up[2] - lip[2]) / d, H0 = lip[1] - r * 0.4 - end[1]; for (let i = 0; i <= n; i++) { const t = i / n, q = t * t, run = sqrt(q), Y = lip[1] - r * 0.4 - H0 * q, X = lip[0] + (end[0] - lip[0]) * run, Z = lip[2] + (end[2] - lip[2]) * run, w = (w0 + (w1 - w0) * t) * (1 + 0.12 * sin(i * 1.7)); for (let k = 0; k <= m; k++) { const a = (k / m) * TAU; P.push(X + (nx * cos(a) + dx * sin(a) * 0.6) * w, Y, Z + (nz * cos(a) + dz * sin(a) * 0.6) * w); uv.push(k / m, t); if (i && k) { const b = i * (m + 1) + k, e = b - m - 1; id.push(e - 1, b - 1, b, e - 1, b, e); } } }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(id); const f = new T.Mesh(G, pour); f.name = 'glow'; c.add(f);
  };
  stream([-9.75, 4.35, -7.9], [-17.6, 6.35, -15.0], 0.86, [-9.2, 2.14, -7.35], 0.3, 0.17); stream([8.19, 4.72, -18.6], [13.9, 5.98, -19.5], 0.62, [7.75, 2.74, -18.5], 0.24, 0.17); c.halo(8, 3.6, -18.4, 3, 0xffb050);
  // steam, and sparks in it
  c.add(steam(c, [[-14.1, 7.0, 6.2, 5.6, 7.4, 0.62, 0.1], [-13.6, 6.6, -19.0, 5.0, 7.2, 0.5, 0.4], [7.6, 6.2, -18.2, 4.2, 7.4, 0.62, 0.7], [-9.3, 3.9, -7.2, 3.0, 3.6, 0.4, 0.2], [-13.6, 6, -9.5, 6, 8, 0.42, 0.55]]));

  /* ---------- chains ---------- */
  const see = (u, v, d) => { const [X, Z] = at.away(u, d); return [X, at.height(X, Z, v), Z]; }, line = (u0, v0, d0, u1, v1, d1, sag = 0.02, r = 0.09) => c.slack(see(u0, v0, d0), see(u1, v1, d1), sag, r);
  line(583, -60, 35, 598, 574, 35, 0.02, 0.14); line(613, -60, 36, 628, 578, 36, 0.02, 0.14); // the trough hangs from these
  line(467, 120, 35, 482, 500, 38, 0.02, 0.045); line(530, 110, 34.5, 895, -20, 40, 3.2, 0.13); line(535, 95, 34.5, 1040, -20, 38, 4.6, 0.13); line(1062, -20, 40, 1482, 60, 52, 5.6, 0.14); line(1098, -20, 44, 1312, 128, 54, 1.6, 0.14);
  line(1311, 140, 54, 1316, 548, 52, 0.02, 0.1); line(1350, 140, 54, 1350, 552, 51.5, 0.02, 0.12); line(1720, -60, 33, 1717, 250, 33, 0.02, 0.12); line(1754, -60, 32, 1746, 370, 32, 0.02, 0.12);
  for (const [u, v, d] of [[1717, 250, 33], [1746, 370, 32]]) { const [X, Y, Z] = see(u, v, d); c.iron.add(new T.TorusGeometry(0.17, 0.045, 6, 14, 4.4), IRON, { p: [X, Y - 0.2, Z], r: [0, -0.38, 2.6] }); }
  const crown = (u, v, d, W, top) => { const [X, Z] = at.away(u, d), k = (W * d) / at.f / 3.31, y = at.height(X, Z, v) + 2.42 * k; put('lampChandelier', X, Z, 0.3, k, y); c.slack([X, y, Z], [X, at.height(X, Z, top), Z], 0.01, 0.045 * max(0.8, k)); };
  crown(1031, 290, 40, 180, -40); crown(915, 392, 55, 104, -40); crown(1978, 700, 46, 50, 540); crown(1748, 691, 59.5, 32, 625);

  /* ---------- candles ---------- */
  // each at its painted column: the row of its top, the row of its foot, how wide it is; y: what it stands on, or the plane it stands in
  const row = (L, where) => { for (const [u, top, foot, W] of L) { const [X, Z, y] = where(u, foot), m = at.metre(X, Z); candle(X, Z, y, max(0.12, (foot - top) * m), max(0.045, W * m * 0.46)); } }, on = (y) => (u, v) => [...F(u, v, y), y], onX = (q, y) => (u) => [...at.onX(u, q), y], onZ = (q, y) => (u) => [...at.onZ(u, q), y], off = (d) => (u, v) => { const [X, Z] = at.away(u, d); return [X, Z, at.height(X, Z, v)]; };
  row([[40, 176, 226, 28], [73, 218, 240, 25], [106, 212, 248, 28], [128, 246, 256, 12], [260, 319, 334, 12], [290, 335, 347, 10], [303, 326, 351, 15], [319, 346, 358, 11], [396, 386, 401, 9], [411, 392, 407, 11], [423, 396, 409, 8], [430, 402, 411, 7]], onX(-18.95, LEDGE)); row([[480, 430, 443, 7], [487, 434, 445, 7], [527, 452, 465, 7], [534, 455, 467, 6]], (u) => { const s = u < 500 ? 5 : 10.4; return [...BENT(s + (u % 7) * 0.12).slice(0, 2), LEDGE]; });
  row([[1933, 344, 357, 14], [1953, 322, 349, 16], [1962, 335, 351, 12], [1985, 306, 346, 18], [2004, 330, 347, 14], [2097, 305, 331, 16], [2121, 290, 327, 18], [2356, 260, 283, 22], [2393, 220, 271, 28], [2421, 238, 263, 22], [2500, 228, 251, 20], [2532, 205, 251, 26], [1332, 455, 469, 8], [1338, 452, 469, 7], [1344, 457, 468, 6], [1371, 456, 464, 6], [1378, 446, 463, 8], [1387, 450, 463, 7], [1256, 470, 484, 6], [1264, 466, 484, 7], [1269, 472, 483, 6], [1287, 465, 480, 7], [1293, 460, 479, 7], [1206, 484, 494, 6], [1211, 482, 494, 6], [1222, 477, 493, 6]], onX(14.9, LEDGE));
  row([[1497, 445, 456, 8], [1509, 446, 457, 9], [1525, 438, 456, 9], [1535, 446, 456, 8]], onZ(-20.1, LEDGE - 0.9 + 0.35)); row([[2107, 893, 917, 13], [2195, 915, 932, 17]], onX(13.7, 1.05)); row([[1993, 785, 798, 8], [2009, 789, 799, 7], [2026, 780, 797, 9], [2329, 838, 852, 11], [2339, 843, 852, 8], [2359, 840, 854, 11]], onX(20.8, 1.2));
  // on the floor
  row([[1071, 1000, 1030, 12], [1092, 990, 1042, 15], [1111, 1015, 1042, 12], [1330, 1300, 1362, 20], [1371, 1305, 1387, 27], [1413, 1325, 1370, 28], [1427, 1360, 1402, 28], [1405, 1385, 1424, 28], [1013, 1285, 1347, 19], [1045, 1315, 1397, 21], [2155, 1185, 1246, 20], [2190, 1168, 1252, 28], [2206, 1237, 1277, 19], [2234, 1205, 1270, 29], [2268, 1260, 1303, 28], [1565, 938, 966, 12], [1582, 925, 975, 16], [1598, 942, 971, 13], [957, 857, 884, 9], [966, 865, 888, 9], [975, 872, 888, 7], [984, 877, 892, 8], [1330, 840, 858, 8], [1341, 825, 862, 11], [1351, 838, 861, 9], [1360, 844, 861, 8], [854, 880, 902, 9], [863, 877, 896, 9], [845, 884, 899, 7], [1557, 818, 834, 9], [1569, 811, 833, 10], [1931, 896, 910, 11], [1955, 870, 899, 13], [2282, 970, 1002, 16], [2306, 975, 1002, 16], [210, 1026, 1070, 20], [904, 782, 801, 7], [926, 772, 793, 7], [935, 785, 794, 6], [947, 774, 796, 7], [955, 788, 795, 5], [1104, 764, 780, 6], [1110, 757, 780, 7], [1152, 768, 791, 7], [1158, 764, 791, 7], [1164, 772, 792, 7], [1171, 779, 792, 6]], on(0));
  row([[996, 661, 669, 6], [1011, 658, 669, 6], [1017, 662, 669, 6], [1025, 656, 669, 7], [1031, 657, 669, 7], [1061, 667, 680, 6], [1066, 663, 680, 6], [897, 666, 680, 6], [806, 628, 650, 5], [820, 634, 655, 5], [836, 645, 660, 5]], on(UP));
  for (const [X, Z, y] of [[-9.53, -26.6, UP + 3.85], [-4.55, -26.65, UP + 1.85], [2.95, -26.65, UP + 1.85], [7.93, -26.6, UP + 3.85], [3.1, -30.9, UP + 1.85], [7.93, -30.9, SIDE + 1.7], [-4.35, -20.3, 2.15], [2.75, -20.3, 2.15]]) for (const [a, b, h] of [[0, 0, 0.42], [-0.22, 0.12, 0.24], [0.2, 0.16, 0.28], [0.05, 0.25, 0.16]]) candle(X + a, Z + b, y, h * R(0.9, 1.2), 0.085);
  row([[818, 454, 470, 8], [827, 452, 470, 8], [836, 454, 470, 8], [847, 468, 476, 6], [974, 460, 474, 7], [981, 456, 474, 8], [988, 454, 474, 8], [997, 458, 475, 8]], onZ(-37.4, GAL + 1.18)); row([[830, 480, 497, 8], [848, 470, 498, 9], [855, 482, 498, 8], [929, 490, 499, 7], [937, 488, 499, 7], [946, 491, 499, 6], [954, 487, 499, 7], [975, 486, 499, 7]], onZ(-36.85, GAL));

  /* ---------- candelabra, sconces ---------- */
  const tree = (u, v, top, y = 0, turn = 0.3) => { const [X, Z] = F(u, v, y), k = (at.height(X, Z, top) - y) / 2.95; put('lampCandelabra', X, Z, turn, k, y); solid(X, Z, 0.4); }; tree(2460, 1322, 965); tree(1750, 880, 728); tree(1525, 826, 693); tree(1183, 790, 686); tree(820, 792, 695); tree(836, 668, 612, UP); tree(998, 666, 612, UP);
  const arm = (x, y, z, yaw, k = 0.8) => put('hallSconce', x, z, yaw, k, y); arm(-7.15, GAL + 2.9, -37.5, 0, 1.15); arm(3.65, GAL + 2.7, -37.5, 0, 1.15); { const [X, Z] = at.onX(2151, 13.95); arm(X, at.height(X, Z, 795), Z, -H - 0.5, 0.9); } { const [X, Z] = at.onX(1383, 13.95); arm(X, at.height(X, Z, 690), Z, -H - 0.3, 0.9); } arm(-18.0, at.height(-18, -17.1, 740), -16.6, H - 0.5, 1); arm(-14.9, GAL + 3.4, -46.5, 0.2, 1); arm(-1.6, GAL + 1.35, -44.8, 0, 1);

  /* ---------- the work ---------- */
  const box3 = (x, z, L, W) => { for (let t = -L / 2 + 0.4; t <= L / 2 - 0.3; t += 0.9) solid(x, z + t, W / 2 + 0.1); }; box3(8.75, 6.25, 4, 1.5); box3(8.95, 12.7, 4.2, 1.55); box3(-8.6, 8.55, 2.9, 1.65); box3(8.6, -11, 3.6, 1.5); for (const [X, Z, q] of [[-16.2, 13.4, 1.3], [-14.4, 13.4, 1.3], [-13.2, 13.4, 1], [9, 15.85, 1], [-11, -5.55, 0.95], [-12.15, -7, 0.95], [-11.65, 14.75, 1.1], [-4.5, 17.65, 0.7], [9.2, -14.6, 0.8], [-10.4, 14.3, 0.7], [-9.4, 14, 0.7], [-8.4, 13.8, 0.7], [-16.8, 9.85, 1], [-18, 3.2, 0.6], [-16.7, 3.9, 0.7], [8.13, 9.72, 0.45], [8.75, 17.6, 0.7], [-6.2, -23.4, 1.2], [12, -14.2, 1], [-10, 8.9, 0.7], [5.7, 17.7, 1.2], [8.06, -7.33, 0.4]]) solid(X, Z, q);
  row([[1762, 868, 893, 12], [1775, 860, 890, 12], [1781, 856, 888, 14], [1794, 873, 899, 13], [1812, 893, 909, 13], [1832, 879, 891, 11], [1848, 893, 917, 16], [1868, 885, 913, 13], [1885, 879, 916, 15]], on(1.15));
  row([[2053, 938, 978, 16], [2075, 929, 974, 16], [2091, 958, 984, 12], [2106, 968, 994, 11], [2117, 954, 986, 13], [2123, 960, 988, 11], [2148, 967, 1000, 15], [2172, 969, 1000, 13], [2154, 989, 1013, 13], [2208, 988, 1021, 15], [2231, 981, 1015, 14]], on(1.15));
  row([[820, 998, 1030, 10], [838, 976, 1031, 15], [862, 1002, 1026, 9], [878, 975, 1024, 16], [893, 1000, 1018, 12], [897, 1012, 1042, 15], [845, 1040, 1072, 15], [907, 1042, 1074, 15], [921, 1052, 1081, 15], [875, 1072, 1104, 15], [900, 1074, 1094, 15]], on(1.2)); row([[1365, 756, 768, 6], [1378, 752, 772, 7], [1386, 754, 775, 7], [1396, 762, 778, 6], [1405, 733, 778, 8], [1418, 764, 780, 6], [1426, 763, 781, 6]], on(1.0)); row([[176, 1235, 1275, 22, 0], [322, 1240, 1290, 17, 0]], on(1.35));
  /* ---------- wax that has run ---------- */
  const hang = (axis, q, out, y, L, seed) => L.map(([u0, u1, tips], i) => drape(c, at, (u) => at[axis](u, q), y, u0, u1, tips, out, seed + i));
  drapes(c, [
    ...hang('onX', -18.5, [1, 0], LEDGE + 0.02, [[66, 175, [[82, 293, 3.5], [103, 328, 4], [122, 385, 6], [150, 450, 8], [135, 345, 13], [155, 352, 11], [170, 385, 4]]], [254, 347, [[278, 393, 3], [285, 394, 2.6], [318, 410, 2.6], [328, 447, 5], [337, 505, 4], [344, 430, 3], [335, 410, 9]]], [404, 447, [[420, 455, 2.4], [428, 470, 4], [438, 485, 5], [443, 470, 3]]], [477, 500, [[488, 475, 3], [495, 480, 3]]]], 11),
    ...hang('onX', 14.5, [-1, 0], LEDGE + 0.02, [[1896, 2040, [[1902, 447, 4], [1910, 425, 2.6], [1923, 485, 4], [1937, 583, 4], [1943, 500, 12], [1951, 526, 6], [1946, 552, 2.6], [1980, 456, 5], [1999, 463, 4.5], [2001, 420, 8], [2017, 405, 2.6], [2026, 385, 2.6]]], [2066, 2124, [[2076, 384, 2.6], [2086, 444, 4], [2099, 366, 3], [2111, 373, 3.5]]], [2304, 2528, [[2319, 362, 4], [2329, 409, 5], [2350, 381, 5], [2374, 395, 5], [2388, 525, 8], [2392, 420, 14], [2415, 385, 5], [2441, 356, 5], [2476, 360, 4], [2468, 306, 4], [2513, 300, 4]]], [1312, 1346, [[1327, 540, 4], [1340, 525, 2.6], [1325, 500, 9]]], [1350, 1373, [[1361, 520, 3.5], [1358, 500, 7]]], [1242, 1276, [[1251, 570, 4], [1253, 540, 8], [1262, 512, 3]]], [1194, 1212, [[1200, 540, 3], [1206, 520, 4]]]], 31),
    ...hang('onX', 14.45, [-1, 0], 22.35, [[1451, 1495, [[1457, 190, 3], [1470, 235, 5], [1472, 180, 9], [1487, 185, 4], [1480, 150, 6]]]], 41), ...hang('onZ', -19.75, [0, 1], LEDGE - 0.53, [[1494, 1558, [[1500, 480, 2.4], [1509, 500, 3], [1516, 502, 2.6], [1526, 559, 4], [1535, 527, 3], [1545, 500, 3], [1528, 500, 8]]]], 51),
    ...hang('onZ', -36.98, [0, 1], GAL + 0.02, [[803, 871, [[818, 558, 3.5], [832, 590, 3.5], [837, 567, 3], [842, 553, 3], [855, 550, 3], [832, 530, 10], [867, 517, 2.4]]], [956, 1021, [[966, 530, 3], [975, 535, 3], [983, 535, 2.6], [989, 572, 4], [989, 535, 9], [996, 550, 2.6], [1003, 527, 3], [1010, 528, 2.6]]]], 61),
    ...hang('onX', 8.13, [-1, 0], 1.17, [[2050, 2096, [[2062, 1010, 3], [2073, 1035, 4], [2080, 1048, 4], [2090, 1015, 3]]]], 71), ...hang('onX', 7.96, [-1, 0], 1.17, [[1802, 1838, [[1812, 930, 3], [1820, 950, 3.5], [1828, 935, 3]]]], 75)]);
  pools(c, [[1130, 1030, 1.25, 0.3], [1180, 1042, 0.8, 1], [1400, 1395, 1.1, 0.2], [1570, 1410, 1.05, 2], [1990, 1175, 0.95, 0.5], [2060, 1190, 1.25, 0.4], [2150, 1255, 1.35, 0.7], [2215, 1300, 1.1, 0.2], [1540, 962, 1.1, 0.2], [1620, 985, 0.8, 1], [990, 888, 1.0, 0.1], [1345, 862, 1.0, 0.1], [1530, 842, 1.7, 0.2], [1600, 852, 1.6, 0.1], [1660, 838, 1.6, 0.4], [1720, 882, 1.5, 3], [1800, 900, 1.2, 3], [1960, 905, 1.7, 0.1], [2020, 900, 1.2, 0.2], [2300, 1008, 1.1, 0], [800, 945, 1.2, 0], [670, 925, 0.9, 0], [880, 898, 0.8, 0], [925, 797, 1.0, 0], [1160, 795, 1.1, 0], [2090, 990, 0.7, 0], [2140, 900, 0.8, 0], [845, 1290, 0.5, 0], [1045, 1396, 0.45, 0], [1013, 1347, 0.4, 0], [210, 1072, 0.5, 0]].map(([u, v, k, a]) => [...F(u, v), k, a]));
  drown(c, 14.5, 0.7, 0.66, 71, [[-3.4, 3], [-2.4, 7.0], [-1.95, 7.4], [-1.6, 6.2], [-1.1, 4.4], [-0.6, 5.2], [-0.1, 5.0], [0.3, 3.4], [0.8, 3.6], [1.4, 2.4], [2.2, 2]], [1.9, 1.42, 0.5]);
  drown(c, 14.7, -10.6, 1.08, 72, [[-3.2, 3], [-1.95, 3.9], [-1.3, 2.5], [-0.9, 1.75], [-0.4, 1.8], [0.2, 2.8], [0.8, 4.6], [1.2, 5.6], [1.7, 5.4], [2.4, 3.4]], [1.55, 2.05, 1.5]); drown(c, 13.35, 9.3, 0.02, 73, [[-3.2, 1.9], [3.1, 1.9]], [0.5, 0.2, 0.4]); drown(c, 13.1, 11.0, 0.05, 74, [[-3.2, 1.3], [3.1, 1.3]], [0.5, 0.25, 0.5]);

  /* ---------- far haze, and the store's door ---------- */
  c.add(haze(c, [[-3, 16, -40, 44, 30, 0x1c2636, 0.55], [-3, 14, -30, 44, 26, 0x1c2636, 0.4], [10, 5, -44, 20, 14, 0x2a3648, 0.4], [18, 4, -24, 14, 12, 0x4a5a72, 0.5], [-11, 9, -40, 14, 12, 0x38404c, 0.5]]));
  heaven(c, at); c.add(tapers(w, wax));
  const end = c.dispose; c.dispose = () => { end(); for (const m of own) { m.map?.dispose(); m.normalMap?.dispose(); m.dispose(); } };
}

// Steam over what is molten: sheets that face the painter. [x, y, z, width, height, how much, seed]
function steam(c, L) {
  const pos = [], uv = [], a = [], ix = [], t = 22 * PI / 180; L.forEach(([x, y, z, W, h, k, s]) => { const n = pos.length / 3; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x + i * W * 0.5 * cos(t), y + j * h * 0.5, z + i * W * 0.5 * sin(t)); uv.push((i + 1) / 2, (j + 1) / 2); a.push(k, s); } ix.push(n, n + 1, n + 2, n, n + 2, n + 3); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('much', new T.Float32BufferAttribute(a, 2)); g.setIndex(ix);
  const m = new T.ShaderMaterial({ uniforms: { t: c.w.time, N: NOISE }, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'attribute vec2 much; varying vec2 u; varying vec2 k; void main(){ u=uv; k=much; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; varying vec2 k; uniform float t; uniform sampler2D N; void main(){ vec2 q=u*vec2(.55,.6)+k.y;
      float a=texture2D(N,q-vec2(0.,t*.02)).r, b=texture2D(N,q*2.3+a*.5-vec2(t*.006,t*.045)).r, d=texture2D(N,q*5.+b*.4-vec2(0.,t*.07)).r, n=a*.4+b*.38+d*.22;
      float x=abs(u.x-.5+(a-.5)*.4*u.y)*2., e=(1.-smoothstep(.25,.95,x))*smoothstep(0.,.1,u.y)*(1.-smoothstep(.45,1.,u.y));
      vec3 col=mix(vec3(.62,.36,.16),vec3(.2,.2,.21),smoothstep(0.,.55,u.y)); gl_FragColor=vec4(col,e*smoothstep(.34,.74,n+.1*e)*k.x);
      #include <colorspace_fragment>
    }` }); const o = new T.Mesh(g, m); o.renderOrder = 6; o.name = 'glow'; o.frustumCulled = false; c.w.g.addEventListener('removed', () => m.dispose()); return o;
}

// Wax that has run out over the floor and set: a smooth skin with a rounded edge, and tongues that crept on between the stones. [x, z, size, turned]
function pools(c, L) {
  const S = 512, k = paint(S), im = k.createImageData(S, S), R = rng(771), B = []; for (let i = 0; i < 12; i++) { const a = R(TAU), d = R(0.5); B.push([cos(a) * d * 1.3, sin(a) * d * 0.7, R(0.22, 0.42)]); }
  for (let i = 0; i < 10; i++) { let a = (i / 10) * TAU + R(-0.3, 0.3), x = cos(a) * 0.7, y = sin(a) * 0.42, r = R(0.15, 0.24); const n = R(3, 9) | 0; for (let j = 0; j < n; j++) { B.push([x, y, r]); a += R(-0.5, 0.5); x += cos(a) * 0.12; y += sin(a) * 0.1; r *= 0.9; } B.push([x, y, r * 1.35]); } for (let i = 0; i < 9; i++) { const a = R(TAU), d = R(1.1, 1.7); B.push([cos(a) * d, sin(a) * d * 0.65, R(0.03, 0.08)]); }
  const wob = (x, y) => 0.09 * sin(x * 7 + 2 * sin(y * 5)) + 0.05 * sin(y * 11 + 2 * sin(x * 6)); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const x = (i / S - 0.5) * 4.2, y = (j / S - 0.5) * 4.2; let f = 0; for (const [u, v, r] of B) { const d = ((x - u) ** 2 + (y - v) ** 2) / (r * r); if (d < 4) f += (1 - d / 4) ** 3; } f += wob(x, y) * (f > 0.05 ? 1 : 0); const q = (f - 0.34) / 0.5, e = max(0, min(1, q * 5)), rim = 1 - min(1, abs(q - 0.13) * 6), thick = max(0, min(1, q * 0.7)), o = (j * S + i) * 4, tone = 126 + 44 * thick + 40 * max(0, rim); im.data[o] = tone * 1.06; im.data[o + 1] = tone * 0.96; im.data[o + 2] = tone * 0.8; im.data[o + 3] = e * (190 + 60 * thick + 30 * max(0, rim)); }
  k.putImageData(im, 0, 0); const m = lit(stone(k, 0.7, true), 'hall rings'); m.roughness = 0.32; m.polygonOffset = true; m.polygonOffsetFactor = -2; const o = new T.InstancedMesh(new T.PlaneGeometry(4.2, 4.2).rotateX(-H), m, L.length), M = new T.Matrix4(), Q = new T.Quaternion(), up = new T.Vector3(0, 1, 0); L.forEach(([x, z, s, a], i) => o.setMatrixAt(i, M.compose(new T.Vector3(x, 0.034 + i * 0.0004, z), Q.setFromAxisAngle(up, a + (i % 3) * 0.4), new T.Vector3(s, 1, s)))); o.receiveShadow = true; o.frustumCulled = false; c.add(o); c.w.g.addEventListener('removed', () => { m.map.dispose(); m.normalMap?.dispose(); m.dispose(); });
}

// Wax that has run down something round, gone over the edge of its foot and on to the floor in strings, with stone between them.
// tops: [direction, how high it began there]; shelf: [height of that edge, how far out it is, how far the wax spreads on the floor]
function drown(c, X, Z, r0, seed, tops, [ys, rs, foot]) {
  const R = rng(seed), big = r0 > 0.3, na = big ? 240 : 60, ny = big ? 130 : 50, wrap = (a) => a - TAU * round(a / TAU), soft = (a, b, v) => { const t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const top = (a) => { const b = a < tops[0][0] ? a + TAU : a > tops[0][0] + TAU ? a - TAU : a; let i = tops.findIndex((q) => q[0] > b); if (i < 1) i = tops.length; const p = tops[i - 1], q = tops[i] ?? [tops[0][0] + TAU, tops[0][1]], t = (b - p[0]) / (q[0] - p[0]); return p[1] + (q[1] - p[1]) * t * t * (3 - 2 * t); }, jag = (a) => 0.25 * sin(a * 9 + seed) + 0.16 * sin(a * 23 + 2);
  const N = big ? 60 : 12, runs = (lo) => Array.from({ length: N }, (_, i) => { const a = (i / N) * TAU + R(-0.05, 0.05); return { a, w: (TAU / N) * R(0.45, 0.95), d: R(0.08, 0.22) * (big ? 1 : 0.35), from: lo ? ys : top(a) * R(0.8, 1.05), to: R() < 0.45 ? (lo ? ys * R(0.25, 0.75) : ys + (top(a) - ys) * R(0.15, 0.6)) : -1, f: R(TAU), s: R(0.5, 1.4) }; }), up = runs(false), down = runs(true);
  const over = (Q, a, y) => { let e = 0, k = 0; for (const q of Q) { if (y > q.from) continue; const o = abs(wrap(a - q.a - 0.03 * sin(y * q.s + q.f))), z = q.to < 0 ? 1 : max(0, y - q.to), w = q.w * (q.to < 0 ? 0.8 + 0.35 * soft(0.5, 0, y) : min(1, 0.35 + z * 0.8)); if (z > 0 && o < w) { const v = sqrt(1 - (o / w) ** 2) * min(1, sqrt(z * 6)); if (v > k) k = v; e = max(e, q.d * v * min(1, (q.from - y) * 5)); } } return [e, k]; };
  const pos = [], col = [], ix = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= na; i++) {
    const a = (i / na) * TAU - PI, T0 = max(ys + 0.05, top(a) + jag(a) * (top(a) > ys + 0.4 ? 1 : 0.1)), t = j / ny, y = t < 0.5 ? ys + (T0 - ys) * (1 - t * 2) : ys * (1 - (t - 0.5) * 2) ** 1.3; let q, k;
    if (y > ys) { const [e] = over(up, a, y), g = soft(1.1, 0, y - ys), z = min(1, (T0 - y) * 2.2); q = r0 - 0.05 + (0.07 + e) * z + (rs - r0) * g ** 2.2; k = min(1, e / 0.12); } else { const [e, v] = over(down, a, y), s = soft(ys - 0.42, ys - 0.1, y), h = max(s, soft(0, 0.45, v), soft(0.24, 0.05, y)); q = rs - 0.6 * (1 - h) * min(1, rs) + e * (1 - 0.5 * s) + foot * (0.25 * soft(0.9, 0, y) ** 2 * (0.4 + v) + 0.85 * soft(0.16, 0, y) * (0.7 + 0.3 * sin(a * 5 + seed) + 0.15 * sin(a * 13))); k = min(1, e / 0.12) * 0.8 + 0.2 * s; }
    pos.push(X + sin(a) * q, max(0.02, y), Z + cos(a) * q); const n = 0.6 + 0.4 * k; col.push(0.8 * n, 0.7 * n, 0.55 * n * n); if (i && j) { const p = j * (na + 1) + i, u = p - na - 1; ix.push(u - 1, p - 1, p, u - 1, p, u); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals();
  const m = lit(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0 }), 'hall wax run'), o = new T.Mesh(g, m); o.receiveShadow = true; o.name = 'run'; c.add(o); c.w.g.addEventListener('removed', () => m.dispose());
}

// How light and how warm the stone is painted, place by place, as seen from where the painter stood: 24 by 14 soft patches,
// each a factor from 0 to 2 for red, green and blue, laid over whatever stone, wood and iron the stage puts there
const TONE = 'amBOgX5pjJqSdJCbUGNqP0xRSFZcPkNJPUBGPkVJP0dJPUVIP0dLQEZKUFpbaHd1VGFiS1dce5Gbe5GYU19iWmFkgYqWiYqP07WNzbyVhYl+ZHF3XW9zPkZJOz4+TVZZcHl6kZKKbHFuQUtOSlddWWdsXmtwZXeAVWJlVV9lZ3WBYm10W2FhgX11sK2xvsDf+vjm8OzPpqSSeHx6cH2CW2luZHN1d4iHqreopKykmpySWWdrW2pyTl1mTlpjTVljSU9QbnBylZeiYF5iWFhWnJKClJSPdoKK5v391ebkxc3Bo6Whe4OGZHR7cH5+i5WT5erRwMOzi5mYb3yCX2t3T1tpTVRhQUZRREdLcHFsbXBtT1ZYRklIXGJbZ3JsW2lpydTM2uLZr7myfHpxcnFpdHhybG9qXmdvcHqFg4+ZnKyvp7GzkpihcXuKYW6EQkhTTU5PVllZV11dS1FTRUlHQ0dHRE5TVWNkU0pAoJV/n5aFaltKZFRDeGlZZ2ReY2ZoZmhsc3h7hIiHlpOPqKOegIKDX19iSktRYl9cVFVRSUxNTlNVS01LPEBAMzxAOEBFUks+jXpjgXRpXlBITT42Xk9GhnVsfXBngHl0jo2Gfnhzd2xrgnyAe3t+jY2McW96Zl1WVlBLSExQXmNnVFNRQ0VDND1BNT9DamVUrJFzem1obGJhTURGVlJZa2dudHBwt7iz1t/ZwsO+mZmfiI6gi525eIamgI+ycmlmVU1KV19uaHB+WldVU1NNOkJGMjxBW1pPm4Nojn9wUlJilKLFqbK0cHR1cHiEr7vE3O/21PH90fT9w+n9w/L9nr7tmrbid3N1ZF5fiZixZGd1VlFPV1hYQUdONz5BY19Tn4Zqoopsf3plp87itL+8pKCUh4yXg42hi52xh6C7t9/50v39vuHvq8PQjaCscnNtdnJufoWRamVobWJhcHV+Vlhgb2poxaiKyqeHr5B0eWJUVVdkbnF3oZKDtK6reICTaGxyZ2txf5ehsMfBtce43vvryOfogY2JWV9eUlRVXVtSbGRacXFze32C9ezg/f39+Ny2sZqHo5CRXGN4NztDSEI+ZF1XUFRXVVlcY2Jgc4mNxu3m/f39/f39/f39ocDCaXZ3RUdJUUlDWkxCXVNHgXlo/f3d/f32/f39/f39/f39s9LbT11jUVRQUlBNUlFRXV1gcGxogYF+i6GstdLg/f39/f39fpmgaHl7XmBcYVZPcV9UZFlOXmRccoaJo6aG7OS0/f3Z/f31/f39/f39wsCop6aSjpOIZGdpaGxsj41ye3p2h5ix/f391P39cYqLZnx8gI6Fz8KgyKqNgX5zbXl4VWp9';
function toned(c) {
  const W = 24, h = 14, raw = TONE ? Uint8Array.from(atob(TONE), (q) => q.charCodeAt(0)) : new Uint8Array(W * h * 3).fill(128), px = new Uint8Array(W * h * 4); for (let i = 0; i < W * h; i++) px.set([raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2], 255], i * 4);
  const tex = new T.DataTexture(px, W, h); tex.magFilter = tex.minFilter = T.LinearFilter; tex.needsUpdate = true; const made = new Map(), stones = new Set([propMat('lamps'), paving()]), S = sin(22 * PI / 180).toFixed(5), C = cos(22 * PI / 180).toFixed(5);
  const own = (base) => { if (!made.has(base)) { const m = base.clone(); m.onBeforeCompile = (s, r) => { base.onBeforeCompile.call(base, s, r); s.uniforms.toneMap2 = { value: tex }; const soft = base === propMat('lamps') ? s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{ vec3 q = texture2D(map, vMapUv).rgb, a = texture2D(map, vMapUv, 3.5).rgb; diffuseColor.rgb *= mix(vec3(1.), (a + .02) / (q + .02), .62); }') : s.fragmentShader; s.fragmentShader = 'uniform sampler2D toneMap2;\n' + soft.replace(/#include <opaque_fragment>(?![\s\S]*#include <opaque_fragment>)/, `{ vec3 e = vCandle - vec3(-10.79, 7.6, 28.21); float d = max(4., e.x * ${S} - e.z * ${C}), x = e.x * ${C} + e.z * ${S}; outgoingLight *= 2. * texture2D(toneMap2, vec2(1288. + 1490. * x / d, 557. - 1490. * e.y / d) / vec2(2576., 1449.)).rgb; }\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => base.customProgramCacheKey() + ' toned works'; made.set(base, m); } return made.get(base); };
  c.w.g.addEventListener('childadded', ({ child }) => child.traverse((o) => { if (o.isMesh && (stones.has(o.material) || o.name === 'rings' || o.name === 'vault' || o.name === 'run')) o.material = own(o.material); }));
  c.w.g.addEventListener('removed', () => { tex.dispose(); for (const m of made.values()) m.dispose(); });
}

// The banks of cloud and the clear sky between them, as they are painted: 48 by 27 soft patches, with a grain of moving cloud in them
const SKY = 'FhggGhwlHSApICMsIiUuIyYuIiUtICIqGhwiIiYtKCw1Ky85LTE7LjI8MDY+ODxGNDpEPEBKMjhANTtENz1GNzxGNTlDMjZAMDQ+MjZBOT9LVWJwQUtZGBoiMD9SO1JsQV98S2qLVXWYXX2hYIGmXoCmWHqiYoaqaYusaYajZX2UYnB+VniaUnSWOlh4OlR0EhQcGhwlHiEqISQtIyYvJCcwJCcwIyYuIiUtJikxKi84LTI7LjI8MDZALjZALjhCMjhCNDpEOD5IOD5IOT9JOT5INTpEMTU/LC86LC85JiYwhZyuVmZ4PkxfPlFpP1h1PmB+S2uOWHicYYGlZYarYoasWnyggqzScpW3a4moZoGdYHuWWn6ibJC2VnSYTGqKGx4mHiEqISQtIycvJSgxJioyJyozJyozJyszKCw0MDY/MDZAMDZCJDA8OD5IOkBKOkBKO0BKPkJMPUNNPkROPUJNNzxGMTQ/JCYwLTE7JCYuV2d4VGZ7TWB4S2B9RmCERGKETGqSYIClaYisc5K0iLTefqjSd57DcpS2bIurZ4OhYXybVHSYYIKkTmyORmCAISQtIiYvJCgxJiozJys0KS02Ki43Ky84Ky85LDA8MDQ+NDxGOD5IMDhGPkJMPkROQEdRQUdRQUdSQkhSQ0lUSExYOkBKODxGOT9KQkpYTFdnYXSJVmuFV2yJWnGRVHSYfJ7FgKbUc5S7co6wdoaeYoaseqDGbJC0cZGzbYuraYSjZ4CecoakSmKASGKCXHKMJikyJiozKCs1KS02Ki44LDA5LTE7LjM9MDQ/MjdCNDxGOD5IOkBKNjxIPUNOQkpUSFBaRk1YRk1XRk1YRkxYRkxYQkhSPEBKSFBdVWFxaXqOjKbATGaIX3aWdIamaoq2fqTOjLrkeZ7Fdpi8eqDEgqTKjrbakrLWe5i5b4uraIKgYnqXW3CMRFhySF56TmqKKS03Ki43Ky84LDA6LTI7LzM9MDU/MjdBNDlDODxHPkJMPEJMPEJMOD5IQUdRSlBaSlFcSlFcSlJdSlJdSVFcSFBaRk5YS1NgVWBvYnKEdoqekKnBXHygZICjaoCiXnymYH6kaoy2cJK5c5O4dZS3eJCwco+wiaDAeJKyboemZn6cXnWSVWuGSl54R1x2R155LTE7LTE7LjI8LzM9MDU/MjZAMzhCNTpEOD1HO0BKPkNOQEZRQkpUQEZSRUtXSlBcTFRfTlZhT1djT1hkTVZhTFReTFJeVmBuX2x8anyQfpOonLbPcpbAbo+1bI60cpS+YHyiXHyia4uxcJC0cY+ybomqYHqacImpb4inaYKhY3uYW3KOUmeBSFtzQ1ZtQlRrMDQ+MDU/MTU/MjZAMzhCNDlDNjtFOD1IO0BKPUNNQUZRRUpVTFFcSE5ZSVBcTFRfT1djUlpnVF5rVmBtUlxoUlpmbHiKZHCAZXKDaHaGfpCkmq7EfJzAeJrAgKTOcpjCbpK8cJK8b5C2cZG2cZCzb4utaYSla4WkaoOiZn+dYXmXWnGMT2N7QlNoPEtfOkhcMzdBMzhCMzhCNDlDNjpFNzxGOT5IO0BLPUJNQEVQQ0hURkxXSU9bSlFdTFNgT1djUltnVl9sW2VzZHCAYm17ZnGAa3eHanaHa3iJb32Oeoudhpmuf5iweZSwepq7aIiuYICmZoaqcZG2dJS5dZS4cpCybIipaYKhZ3+eZX6cYnuZXHSQTWF5NkNTMTxLMDpJNTpENTpFNjtFNzxGOD1IOT9JO0BLPUJNP0VQQkdTREpWR05ZSlFcTFNfTlZjUVpmVV5rWWJwXmh3ZG9/a3aGfIiYcX2ObXqLbXuMb32OdYSVhZamhJajcoWYZHCCdJKybIyydpjAeprAe5zBe5zBeJe7boqqZH2aY3uYZH2cZ4KhZ4OkU2qEGBwiIygxJio0NzxHOD1HOD1IOT5JOj9KO0FMPUNOP0VQQUdSQ0lVRkxYSE9bS1JeTlViUFhlU1xpV2BuW2RzX2p4ZG9/anaFcHyNb3yMbnuMbXuMbHmKZnKDUFdlUl5uaXqLboCOkLHUjK7UiKrQhabKg6TIhqrQhKjQb4usWGyEXHKMY3yabYqtiK7agqrSN0NSHiAmLjQ7OT9JOj9KOj9KO0BLPEFMPUNOP0VQQUdSQ0lURUtXR05aSlFdTFRgT1dkUlpnVV5rWGFvXGZ0YGp5ZG9/aHSEbHmJbXqLbnuNbnyObXuNaHaHWGJuhqK+coWZZnSClKq8lLLSnr7fkK/Rh6THfJa8hKbMdI+yMjhAU2R7XnWSY36gaIatZISqJCYuHiIqaHaGO0FLO0FMPEFMPUJNPkNPP0VQQEdSQkhUREtWRk1ZSVBcS1JfTlViUFhlU1xpVl9tWWNxXWd2YGt6ZG9/aHSEa3eIbXqLbnyOcH6RcYGVdoedhp67hJ24c4WYYm56kqS2rMjoqsbomLTVjKbHepKwdo6ucY6yXXCJX3ONX3aTWnOUVHGWVnCUN0BPKiw0XHaYPUJNPUNOPUNOPkRPP0VQQEdSQkhUREpWRUxYSE9bSlFdTFRgT1djUVpnVF1qV2BuWmRyXWh3YWx7ZHCAZ3OEaneIbXqMb32PcYCTdISYeImffZGpfZGndYaYanSAqMDcrMTio7zbm7XUlrHQmLbWiqbGfpi3coilbIKfZnyaUmiIYnmckbHUOkBIQkpSeJS2PkRPPkRPP0VQQEZRQUdSQkhUQ0pVRUtXR05aSVBcS1JfTVViUFhlUltoVV5sWGFwW2V0Xmh4YWx8ZHCAZ3SEaneIbXqMb36QcoGUdYWZeImee42jfI+kfI6igJCklKnBnLLNnLPPmrLPmrTRpMDgmLLPi6PAgZi0fJKvepGvgJi4oL7gosHgY3ODRExSmLjcQEVRQEZRQEZSQUdTQkhUQ0lVREtXRk1ZSE9bSlFeTFNgTlZjUFlmU1xqVl9tWWJxW2Z0Xml5YW18ZHCBZ3SFaneJbXuNcH6RcoKVdYWZeImee42ifY+kgJKnhZetjqK6lKnClqzGlq3HlqzFlKe7qsDYlavGi6G8h525iJ68lKrKorjWhp68b4CUWGJukK7SQUdSQUdSQUhTQkhUQ0lVREtWRkxYR05aSVBcS1JfTVViT1dkUVpnVF1rV2BuWWNyXGZ1X2p5Ym19ZXGBaHSFaniJbXuNcH6Rc4KVdYWZeImde4yhfpClgZOphpiui5+2j6S8kqfAk6nBlKnBlarBmq/HlKnDj6S/jKK9jaK+kKbCkafDhpy3eo2mcISbdI6wQkhTQkhUQklUQ0pVREtWRUxYRk1ZSE9bSlFdTFNgTlZjUFhlUltoVV5sV2FvWmRzXGd2X2p6Ym5+ZXGCaHSFa3iJbXuNcH+Rc4KVdoaZeYmdfI2hf5ClgpSphZiuiZ2zjaC4j6O7kaW+kqe/k6jAlKnBkqfAkKW/jqO+jqO+j6S/jqO9iZ23gpewfZKreJCsQ0lVQ0lVQ0pVREpWRUxXRk1ZR05aSVBcS1JfTFRhTlZkUFlmU1xpVV5sWGFwWmRzXWh3YGt6Y25+ZXGCaHWGa3iKbnyOcH+Sc4KWdoaZeYmdfI2hf5ClgpOphZetiJuyi561jaG4j6O7kKS8kaW9kqa+kaa+kKW+j6S9j6O9j6O9jqK8jKC5ip63iZ22iZ64Q0pWREpWREtWRUtXRkxYR05aSE9bSlFdS1NfTVViT1dkUVpnU1xqVl9tWGJwW2V0XWh3YGt7Y25/ZnKDaHWGa3mKbnyOcX+Sc4KWdoaaeYmdfI2hf5ClgZOphJash5qwip2zjJ+2jaG4j6O6kKS8kKS8kKS9kKS9kKS9kKS9kKS9kKO8kKO8kaS8lKe/m67FREtWREtXRUtXRUxYRk1ZR05bSVBcSlFeTFNgTlViUFhlUlpoVF1rVmBuWWNxW2V0Xml4YGx7Y29/ZnKDaXaHa3mKbnyOcX+SdIOWdoaZeYmdfIyhf5ClgZOohJashpmviZuyi561jKC3jqG5j6K6j6O7kKO8kKS8kKS8kKS8kKS8kaS8kqW9lai+na/Fs8TZRUtXRUtXRUxYRk1ZR05aSE9bSVBdS1JfTFRhTlZjUFhmUltoVF1rV2BuWWNyXGZ1Xml4YWx8Y29/ZnODaXaHbHmLbnyOcYCSdIOWdoaaeYmdfIyhfo+kgZKog5WrhpiuiJqxip2zi561jaC3jqG5j6K6j6O7kKO7kKO7kKS8kaS8kqW8k6W8lae9l6i8lqS2RUxYRUxYRk1YRk1ZR05aSE9cSlFdS1NfTVRhTlZkUFlmUltpVV5sV2BvWWNyXGZ1Xml5YWx8ZHCAZnODaXaHbHmLbnyPcYCSdIOWdoaZeYmdfIygfo+kgZKng5WqhZeth5qwiZyyi560jJ+2jaC4jqG5j6K6j6O6kKO7kaS7kaS8kqW8k6W8lKa8laa7laW5RkxYRkxYRk1ZR05aSE9bSVBcSlFeS1NgTVViT1dkUVlnU1xpVV5sV2FvWmRyXGd2X2l5YW19ZHCAZnOEaXaHbHmLbnyPcYCSdIOWdoaZeYmdfIygfo+kgJKng5SqhZeth5mviZuyip20jJ+2jaC3jqG4j6K5j6K6kKO6kaS7kaS7kqW7k6W7lKW7lKW7lKW6RkxYRk1ZR01ZR05aSE9bSVBdSlJeTFNgTVViT1dkUVlnU1xqVV5sV2FvWmRzXGd2X2p5YW19ZHCAZ3OEaXaHbHmLb32PcYCSdIOWdoaZeYmdfIygfo+kgJGng5SqhZash5mviJuxip2zi561jJ+2jqG4jqG5j6K6kKO6kaO7kaS7kqS7k6W7k6W7lKW7lKW7Rk1ZRk1ZR01ZR05aSE9bSVBdSlJeTFNgTVViT1dlUVpnU1xqVV5tWGFwWmRzXGd2X2p5YW19ZHCAZ3OEaXaIbHmLb32PcYCSdIOWd4aZeYmdfIygfo+jgJGmgpSphJashpiviJqxipyzi561jJ+2jaC3jqG4j6K5kKO6kaO6kaS7kqS7k6W7k6W7k6W7lKW7Rk1ZRk1ZR05aR05aSE9cSVBdS1JeTFRgTVViT1dlUVpnU1xqVV9tWGFwWmRzXGd2X2p5YW19ZHCAZ3OEaXaIbHmLb32PcYCSdIOWdoaZeYmde4ygfo+jgJGmgpSphJashpiuiJqxipyzi560jJ+2jaC3jqG4j6K5kKO6kaO6kaS7kqS7k6W7k6W7k6W7lKW7';
function heaven(c, at) {
  const W = 48, h = 27, raw = SKY ? Uint8Array.from(atob(SKY), (q) => q.charCodeAt(0)) : new Uint8Array(W * h * 3).fill(60), px = new Uint8Array(W * h * 4); for (let i = 0; i < W * h; i++) px.set([raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2], 255], i * 4);
  const tex = new T.DataTexture(px, W, h), off = 172, k = off / at.f, m = new T.ShaderMaterial({ uniforms: { t: c.w.time, N: NOISE, S: { value: tex } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 u; void main(){ u=vec2(uv.x,1.-uv.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform float t; uniform sampler2D N; uniform sampler2D S; void main(){ vec2 q=(u*1.5-.25)*vec2(1.8,1.); vec2 w=vec2(t*.0009,0.);
      float a=texture2D(N,q*.8+w).r, b=texture2D(N,q*2.1+a*.3+w*2.).r, d=texture2D(N,q*5.3+b*.25).r, n=a*.45+b*.35+d*.2;
      vec3 s=texture2D(S,u*1.5-.25+(vec2(b,a)-.5)*.035).rgb*.5; float l=dot(s,vec3(.3,.5,.2)), lo=smoothstep(.07,.2,l);
      s=2.6*vec3(1.13,.92,.69)*pow(s,vec3(2.2))*(1.+(n-.5)*mix(.7,1.5,lo)); vec2 e=abs(u*2.-1.); float edge=(1.-smoothstep(.72,1.,e.x))*(1.-smoothstep(.72,1.,e.y));
      gl_FragColor=vec4(s,edge*.94);
      #include <colorspace_fragment>
    }` });
  tex.magFilter = tex.minFilter = T.LinearFilter; tex.needsUpdate = true; const p = new T.Mesh(new T.PlaneGeometry(2576 * 1.5 * k, 1449 * 1.5 * k), m), [x, z] = at.away(1288, off); p.position.set(x, at.height(x, z, 724), z); p.rotation.y = -22 * PI / 180; p.renderOrder = 0.4; p.name = 'glow'; c.w.g.add(p);
  const Q = rng(4242), pos = [], col = []; for (let i = 0; i < 520; i++) { const u = 1300 + Q(1276), v = 620 * Q() ** 1.2, j = (min(h - 1, (v / 1449 * h) | 0) * W + min(W - 1, (u / 2576 * W) | 0)) * 3, l = (raw[j] + raw[j + 1] + raw[j + 2]) / 6, b = (Q() ** 5 * 1.0 + 0.12) * max(0, min(1, 1.35 - l / 62)); if (b < 0.06) continue; const [X, Z] = at.away(u, off - 2); pos.push(X, at.height(X, Z, v), Z); col.push(b, b, b * 1.06); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); const sm = new T.PointsMaterial({ size: 0.34, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }), P = new T.Points(g, sm); P.renderOrder = 0.45; c.w.g.add(P); c.w.g.addEventListener('removed', () => { g.dispose(); sm.dispose(); m.dispose(); tex.dispose(); });
}

// Molten wax: slow dark amber with bright threads that wind through it
function currents(c) {
  const m = new T.ShaderMaterial({ uniforms: { t: c.w.time, N: NOISE }, side: T.DoubleSide, vertexShader: 'varying vec3 p; void main(){ p=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 p; uniform float t; uniform sampler2D N; void main(){ vec2 q=p.xz*vec2(.2,.11)+p.y*.31+vec2(0.,-t*.006); vec2 w=vec2(texture2D(N,q+vec2(t*.004,0.)).r,texture2D(N,q+vec2(.43,.17-t*.003)).r)-.5; q+=w*.55; vec2 v=vec2(texture2D(N,q*1.7).r,texture2D(N,q*1.7+.37).r)-.5; q+=v*.22;
      float a=texture2D(N,q*2.).r, b=texture2D(N,q*3.4+.21).r, h=smoothstep(.3,.72,a*.6+b*.4), k=pow(1.-min(1.,abs(a-.5)*7.),2.), l=pow(1.-min(1.,abs(b-.47)*8.),3.);
      vec3 o=mix(vec3(.2,.066,.012),vec3(.56,.235,.05),h); o+=vec3(.62,.4,.15)*k+vec3(.34,.2,.07)*l; gl_FragColor=vec4(o,1.);
      #include <colorspace_fragment>
    }` }); c.w.g.addEventListener('removed', () => m.dispose()); return m;
}

// Wax that has run over an edge and hangs from it. line: where on that edge a painted column meets it; y: the edge; tips: [column, row of the end, half its width in the painting]
function drape(c, at, line, y, u0, u1, tips, out, seed) {
  const R = rng(seed), n = Math.ceil((u1 - u0) / 1.1), nv = 34, nb = 5, L = [], K = tips.map(([u, v, h]) => { const [X, Z] = line(u); return [u, y - at.height(X, Z, v), h]; });
  for (let i = 0; i <= n; i++) { const u = u0 + ((u1 - u0) * i) / n, e = min(1, min(i, n - i) / 5); let l = 0.1 + 0.16 * e; for (const [q, d, h] of K) { const o = abs(u - q), a = o / h, b = o / (h * 2.6); if (a < 1) l = max(l, d * (1 - a ** 2.4)); if (b < 1) l = max(l, 0.55 * d * (1 - b ** 0.55)); } const [X, Z] = line(u); L.push({ u, l, X, Z, e, s: i ? L[i - 1].s + hypot(X - L[i - 1].X, Z - L[i - 1].Z) : 0 }); }
  const pos = [], col = [], ix = [], w = nv + nb + 1, f = R(9); L.forEach((p, i) => {
    for (let k = 0; k < nb; k++) { const d = (1 - k / nb) * 0.75, h = 0.05 + 0.05 * sin(p.s * 5 + f + d * 6) * p.e; pos.push(p.X - out[0] * d, y + (k ? h * p.e : -0.02), p.Z - out[1] * d); col.push(0.8, 0.7, 0.56); }
    for (let k = 0; k <= nv; k++) { const t = k / nv, d = p.l * t; let a = i, b = i; while (a > 0 && L[a].l > d) a--; while (b < n && L[b].l > d) b++; const g = max(0.015, (L[b].s - L[a].s) / 2), o = (p.s - (L[a].s + L[b].s) / 2) / g; let z = min(g, 0.2) * sqrt(max(0, 1 - o * o)) * (t > 0.96 ? 0.4 : 1); for (const [q, D, h] of K) if (d < D) z += 0.045 * Math.exp(-(((p.u - q) / h) ** 2)) * min(1, d * 4); z += 0.02 * sin(p.s * 14 + f + 1.5 * sin(d * 2 + p.s)) * (g > 0.2 ? 1 : 0); const top = d < 0.12 ? 0.05 - d * 0.4 : 0; pos.push(p.X + out[0] * z, y - d + top, p.Z + out[1] * z); const q = 0.72 + 0.28 * min(1, z / 0.2); col.push(0.8 * q, 0.7 * q, 0.55 * q); }
    if (i) for (let k = 1; k < w; k++) { const a = i * w + k, b = a - w; ix.push(b - 1, a - 1, a, b - 1, a, b); }
  });
  return { pos, col, ix };
}
function drapes(c, L) {
  const pos = [], col = [], ix = []; for (const q of L) { const n = pos.length / 3; for (const v of q.pos) pos.push(v); for (const v of q.col) col.push(v); for (const i of q.ix) ix.push(n + i); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals();
  const m = lit(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0, side: T.DoubleSide }), 'hall wax hung'), o = new T.Mesh(g, m); o.receiveShadow = true; o.name = 'run'; c.add(o); c.w.g.addEventListener('removed', () => m.dispose());
}
