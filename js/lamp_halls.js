// The eleven stages of the Thousand Lamps, built as they are painted (concept-art/realms/03_thousand_lamps/stages). Plans: js/lamp_stages.js.
// Models: tools/props_halls1.mjs and 2. A floor is dressed edge by edge: a wall in bays, a balustrade, or a flight of steps to a landing with
// a wall behind it. Nothing tall stands on the south side, where the camera is. The landings are for show: the floor ends at their lowest step.
import { T, TAU, rng, box, cyl } from './gfx.js';
import { NIGHT_RECORDS, nightStage } from './realmprops.js';
import { Kit, propMat } from './props.js';
import { chain } from './halcyon.js';
import { blocksSight } from './realm_stone.js';
import { paint, stone } from './terrace_parts.js';
import { tallow } from './night_inlays.js';
import { candlelit } from './candle_field.js';
import { boundary, outlines } from './hall_edges.js';
import { lights, silk } from './hall_light.js';
import { BAY } from './lamp_stages.js';

const { sin, cos, PI, abs, max, min, hypot, atan2, round, sqrt } = Math;
const H = PI / 2, SIDES = [-1, 1];
const ASH = [0x2c2723, 0x6b6054], PALE = [0x4a4239, 0x93846f], BRASS = [0x4a3018, 0xa87a40];
const STEP = 1.6; // how high a landing lies

/* ---------- the floor ---------- */
const lit = (m, key) => { const before = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { before.call(m, s, r); candlelit(s, 1, [1.9, 1.14, 0.52], 0.34); }; m.customProgramCacheKey = () => key; return m; };
function flagged(paths) {
  const loops = paths.map((p) => p.map(([x, z]) => new T.Vector2(x, z))), V = loops.flat(), pos = [], uv = [], ix = [];
  for (const { x, y: z } of V) pos.push(x, 0, z), uv.push(x / 14, -z / 14);
  for (const [i, j, k] of T.ShapeUtils.triangulateShape(loops[0], loops.slice(1))) (V[j].x - V[i].x) * (V[k].y - V[i].y) - (V[j].y - V[i].y) * (V[k].x - V[i].x) > 0 ? ix.push(i, k, j) : ix.push(i, j, k);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(pos.map(() => 0.96), 3));
  g.setIndex(ix); g.computeVertexNormals();
  return g;
}
// Rings of worn flags between lines of old brass, with a carved band round them. great: the floor of a court
function rings(random, great, look) {
  const S = great ? 1536 : 768, c = paint(S), R = S / 2; c.translate(R, R); c.scale(R, R);
  const tone = (k, a = 1) => { const v = random(-9, 9); return `rgba(${134 * k + v},${122 * k + v},${108 * k + v},${a})`; };
  const course = (r0, r1, n, k) => { const off = random(TAU); for (let i = 0; i < n; i++) { const a = off + (i / n) * TAU, b = a + TAU / n, g = 0.0045; c.beginPath(); c.arc(0, 0, r1 - g, a + g / r1, b - g / r1); c.arc(0, 0, r0 + g, b - g / max(r0, 0.04), a + g / max(r0, 0.04), true); c.closePath(); c.fillStyle = tone(k * random(0.9, 1.07)); c.fill(); if (random() < 0.22) { c.strokeStyle = 'rgba(28,22,18,.6)'; c.lineWidth = 0.0035; c.beginPath(); const m = (a + b) / 2, q = (r0 + r1) / 2; c.moveTo(cos(m) * r0, sin(m) * r0); c.lineTo(cos(m + 0.03) * q, sin(m + 0.03) * q); c.lineTo(cos(m - 0.01) * r1, sin(m - 0.01) * r1); c.stroke(); } } };
  const line = (r, w, col = '#a37c48') => { c.lineWidth = w + 0.007; c.strokeStyle = '#1c1511'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); };
  c.fillStyle = '#3b322b'; c.beginPath(); c.arc(0, 0, 0.995, 0, TAU); c.fill();
  const B = great ? [[0, 0.09, 1], [0.09, 0.2, 9], [0.25, 0.36, 18], [0.36, 0.47, 24], [0.55, 0.67, 34], [0.67, 0.79, 40], [0.79, 0.885, 46]] : [[0, 0.16, 1], [0.16, 0.38, 8], [0.46, 0.68, 16], [0.68, 0.87, 22]];
  for (const [a, b, n] of B) course(a, b, n, 1);
  const band = (r0, r1, n) => { // what is carved into the bands: a ring and a leaf, by turns
    c.fillStyle = '#5f5347'; c.beginPath(); c.arc(0, 0, r1, 0, TAU); c.arc(0, 0, r0, 0, TAU, true); c.fill();
    const m = (r0 + r1) / 2, h = (r1 - r0) * 0.34; c.lineWidth = 0.0048; for (let i = 0; i < n; i++) { const a = (i / n) * TAU; c.save(); c.rotate(a); c.translate(m, 0); c.strokeStyle = i % 5 ? '#ab8c60' : '#c49a5c'; c.beginPath(); if (look === 'runes') { const k = (i * 7) % 6; c.moveTo(-h, 0); c.lineTo(h, 0); if (k & 1) { c.moveTo(-h * 0.2, 0); c.lineTo(h * 0.5, h * 0.7); } if (k & 2) { c.moveTo(h * 0.4, 0); c.lineTo(-h * 0.2, -h * 0.7); } if (k > 3) c.rect(-h * 0.4, -h * 0.4, h * 0.8, h * 0.8); } else if (i % 2) c.arc(0, 0, h, 0, TAU); else { c.moveTo(0, -h * 1.5); c.quadraticCurveTo(h * 1.1, 0, 0, h * 1.5); c.quadraticCurveTo(-h * 1.1, 0, 0, -h * 1.5); } c.stroke(); c.restore(); } };
  if (great) { band(0.2, 0.25, 34); band(0.47, 0.55, 64); band(0.885, 0.965, 116); for (const r of [0.09, 0.2, 0.25, 0.47, 0.55, 0.885, 0.965, 0.985]) line(r, r > 0.8 ? 0.0085 : 0.0065); }
  else { band(0.38, 0.46, 34); band(0.87, 0.96, 60); for (const r of [0.16, 0.38, 0.46, 0.87, 0.965]) line(r, 0.011); }
  if (look === 'seals') for (let i = 0; i < 8; i++) { c.save(); c.rotate((i / 8) * TAU + 0.2); c.translate(0.67, 0); c.fillStyle = '#5f5347'; c.beginPath(); c.arc(0, 0, 0.062, 0, TAU); c.fill(); c.strokeStyle = '#8d6a3c'; c.lineWidth = 0.006; for (const r of [0.06, 0.04, 0.018]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); } c.restore(); }
  // a century of feet and of soot
  for (let i = 0; i < 90; i++) { const a = random(TAU), r = sqrt(random()) * 0.94, q = random(0.03, 0.17), g = c.createRadialGradient(cos(a) * r, sin(a) * r, 0, cos(a) * r, sin(a) * r, q); g.addColorStop(0, random() < 0.62 ? 'rgba(20,15,12,.2)' : 'rgba(190,168,132,.09)'); g.addColorStop(1, 'rgba(20,15,12,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 0.99, 0, TAU); c.fill(); }
  return lit(stone(c, 0.7, true), 'hall rings');
}

/* ---------- the builder ---------- */
function mason(w) {
  const { P, B, seed } = w.lay, R = rng(seed * 97), kit = new Kit(), iron = new Kit(), glow = lights(w.time), mats = [...glow.own], painted = {}, spills = [[], []];
  const put = (kind, x, z, yaw = 0, k = 1, y = 0, wide = k) => w.night.place(kind, x, z, yaw, k, y, wide);
  const add = (m) => (w.g.add(m), m);
  const block = (x, y, z, W, h, d, col = ASH, yaw = 0, tex = 'ashlar') => kit.add(box(W, h, d), col, { p: [x, y, z], r: [0, yaw, 0], tex: [tex, max(1, W * 0.3)] });
  const decks = [], deck = (y, ...Q) => decks.push([y, Q]); // paving above or beside the floor: four corners
  const solid = (x, z, r, h = 0) => { w.solids.push({ x, z, r }); if (h) blocksSight(w, x, z, r, h); };
  const medal = (x, z, r, look = '') => { const great = r > 7, key = great + look; painted[key] ??= (mats.push((painted[key] = rings(R, great, look))), painted[key]); const m = new T.Mesh(new T.CircleGeometry(r, 80).rotateX(-H), painted[key]); m.position.set(x, 0.022, z); m.receiveShadow = true; add(m); };
  const spill = (x, z, k = 1) => spills[R() < 0.5 ? 0 : 1].push([x, z, R(TAU), k * R(0.8, 1.25)]);
  const heap = (x, z, k = 1) => { put(R() < 0.4 ? 'hallHeapBig' : 'hallHeap', x, z, R(TAU), k * R(0.9, 1.15)); if (R() < 0.7) spill(x + R(-0.5, 0.5), z + R(-0.2, 0.8), k); };
  const corona = (x, z, y, k = 1.5, up = 11) => { put('lampChandelier', x, z, R(TAU), k, y); chain(iron, [x, y + 0.05, z], [x, y + up, z], 0, 0.1); };
  // a slack chain from one place to another
  const slack = (a, b, sag, r = 0.13) => chain(iron, a, b, sag, r);
  const fire = (x, z, k = 1) => { put('hallFire', x, z, R(TAU), k); solid(x, z, 0.8 * k); w.smokes.push([x, 1.8 * k, z, 1.5 * k, 0x6f665e]); };
  const cauldron = (x, z, k = 1) => { put('hallCauldron', x, z, R(TAU), k); solid(x, z, 2.05 * k); add(glow.disc(x, 2.82 * k, z, 1.42 * k)); w.halos.push([x, 3.1 * k, z, 6 * k, 0xffa040]); w.lamps.push([x, 1.0, z + 2.3 * k, 1.5, 0, 0xffa24c]); for (const s of SIDES) w.smokes.push([x + s * 0.5, 3.2 * k, z, 3, 0xa89a88]); };
  // the tower of candles, across the drop
  const tower = (x, z, k = 1.7, sink = 6) => { const y = -sink * k; put('lampTower', x, z, 0, k, y); for (const s of SIDES) { put('lampFlank', x + s * 4.85 * k, z, s > 0 ? 0 : PI, k, y); put('lampChandelier', x + s * 8.64 * k, z, 0, 0.5 * k, y + 7.8 * k); } kit.add(cyl(8.6 * k, 9.6 * k, 50, 40), [0x0e1013, 0x2b2824], { p: [x, y - 24.6, z], tex: ['ashlar', 12] }); far.push([x, z, 16 * k]); };
  const ruin = (x, z, yaw = 0, k = 1, y = -13) => { x *= 1.3; put('lampRuin', x, z, yaw, k * 0.85, y); far.push([x, z, 13 * k]); };
  const far = [];

  /* the edge of the floor, one straight piece at a time. at(u, v): u along it from its middle, v out over the drop */
  const seen = new Set(), once = (x, z, d = 0.9) => { for (const k of seen) if (hypot(k[0] - x, k[1] - z) < d) return false; seen.add([x, z]); return true; };
  function edge({ a, b, owner }) {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = hypot(dx, dz), t = [dx / L, dz / L], n = [t[1], -t[0]], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
    return { a, b, L, t, n, x: mx, z: mz, owner, yaw: -atan2(dz, dx), way: atan2(n[0], n[1]), at: (u, v = 0) => [mx + t[0] * u + n[0] * v, mz + t[1] * u + n[1] * v] };
  }
  const modules = (e, size, L = e.L) => { const k = max(1, round(L / size)); return Array.from({ length: k }, (_, i) => [((i + 0.5) / k - 0.5) * L, L / k / size]); };
  function skirt(e, v = 0.45, y = 0.05, L = e.L) { const [X, Z] = e.at(0, v - 0.55); block(X, y - 15.6, Z, L + 0.5, 17, 0.5, [0x0b0d11, 0x1a1c20], e.yaw); for (const [u, k] of modules(e, 2, L)) { const [x, z] = e.at(u, v); put('hallEdge', x, z, e.yaw + PI, 1, y, k); } }
  // wax: how many of its bays have candles on them
  function rail(e, { wax = 0.4, y = 0.05, v = 0.12, L = e.L, ends = true, runs = 0.3, heaps = 0.75, under = true } = {}) {
    if (under) skirt(e, 0.45, y, L);
    const south = e.n[1] > 0.3;
    if (L > 0.9) for (const [u, k] of modules(e, 2, L - 0.5)) { const [x, z] = e.at(u, v), on = R() < wax; put(on ? 'hallRailWax' : 'hallRail', x, z, e.yaw + (on && south ? PI : 0), 1, y, k); if (under && R() < runs) { const [X, Z] = e.at(u + R(-0.4, 0.4), 0.72); put('hallRun', X, Z, e.yaw + PI, R(0.8, 1.1), y); } }
    const posts = max(1, round(L / 6)); for (let i = ends ? 0 : 1; i <= posts - (ends ? 0 : 1); i++) { const [x, z] = e.at((i / posts - 0.5) * L, v); if (once(x, z)) { put(R() < wax * 1.2 ? 'hallPostWax' : 'hallPost', x, z, e.yaw, 1, y); if (under) kit.add(cyl(0.62, 0.62, 7.4, 10), [0x1c1a19, 0x5c5247], { p: [x + e.n[0] * 0.2, y - 3.75, z + e.n[1] * 0.2], tex: ['ashlar', 1] }); } }
    if (y < 0.5) for (let u = -L / 2 + 1.2; u < L / 2 - 0.8; u += R(2.3, 4.2)) if (R() < heaps) heap(...e.at(u, -0.45));
  }
  const pier = (x, z, yaw, y = 0, kind = 'hallPier') => once(x, z, 1.1) && put(kind, x, z, yaw, 1, y);
  const down = (k) => !k || k === 'hallRuin' || k === 'hallLow';
  // seq: the bays by name, over and over. ribs: springing from which piers, as f(index)
  function wall(e, seq = ['hallBay'], { v = 1.2, y = 0, L = e.L, ribs, arms, size = BAY, piers = true, floor = true, wax = 0.7, rails = true } = {}) {
    const M = modules(e, size, L);
    if (floor) { const [x, z] = e.at(0, 1.2); block(x, y - 0.22, z, L + 0.8, 0.36, 3.1, PALE, e.yaw); deck(y - 0.02, e.at(-L / 2 - 0.4, -0.35), e.at(L / 2 + 0.4, -0.35), e.at(L / 2 + 0.4, 2.7), e.at(-L / 2 - 0.4, 2.7)); skirt(e, 2.35, y, L); }
    M.forEach(([u, k], i) => {
      const [x, z] = e.at(u, v), kind = seq[i % seq.length]; if (kind) put(kind, x, z, e.yaw, 1, y, k);
      if (kind && kind !== 'hallChapel' && rails) for (const s of SIDES) { const [X, Z] = e.at(u + s * 1.05 * k, v + 0.55); put(R() < 0.3 ? 'hallRailWax' : 'hallRail', X, Z, e.yaw, 1, y, 1.05 * k); }
      if (kind) blocksSight(w, x, z, 2.6, kind === 'hallLow' ? 8 : 12.5);
      if (y < 0.5 && wax) for (const s of SIDES) if (R() < wax) heap(...e.at(u + s * 2.8 * k, -0.45));
    });
    if (piers) for (let i = 0; i <= M.length; i++) {
      const u = (i / M.length - 0.5) * L, [x, z] = e.at(u, v); const by = [seq[(i - 1 + seq.length * 9) % seq.length], seq[i % seq.length]].filter((_, j) => (j ? i < M.length : i > 0)), stub = by.every(down); pier(x, z, e.yaw, y, stub ? 'hallStub' : 'hallPier'); if (stub) continue;
      if (ribs?.(i, M.length)) put('hallRib', ...e.at(u, v - 0.4), e.yaw, 1, y);
      if (arms?.(i, M.length)) { const [X, Z] = e.at(u, v - 0.9), [p, q] = e.at(u, v - 5.1), Y = y + 11.2; put('lampArm', X, Z, e.yaw - H, 1, Y); put('lampChandelier', p, q, 0, 1.35, Y); }
    }
  }
  // steps up to a landing, a balustrade on either side of them, and a wall along the back of it
  function raised(e, seq, { deep = 5.4, L = e.L, flights = [0], k = 0.86, ...more } = {}) {
    const W = 7.22 * k, back = 3.0; skirt(e, deep + 2.3, STEP, L); { const [x, z] = e.at(0, deep / 2 + 1.1); block(x, -2.2, z, L + 0.2, 4, deep + 1.4, ASH, e.yaw); block(x, -4.3, z, L + 0.5, 0.4, deep + 1.7, PALE, e.yaw, 'vein'); block(x, -9.4, z, L - 0.1, 10, deep + 1.1, [0x101215, 0x3a352f], e.yaw); }
    { const [x, z] = e.at(0, (deep + back) / 2 + 1); block(x, STEP / 2 - 0.02, z, L + 0.4, STEP, deep - back + 2.8, ASH, e.yaw); const o = [[-0.5, back + 0.05], [0.5, back + 0.05], [0.5, deep + 2.5], [-0.5, deep + 2.5]].map(([a, v]) => e.at(a * (L + 0.4), v)); deck(STEP + 0.012, ...o); }
    const cuts = flights.map((f) => [f - W / 2, f + W / 2]).sort((p, q) => p[0] - q[0]); let u = -L / 2; const open = []; for (const [p, q] of [...cuts, [L / 2, L / 2]]) { if (p - u > 0.5) open.push([u, p]); u = q; }
    for (const f of flights) { const [x, z] = e.at(f, 0.1); put('hallSteps', x, z, e.yaw, 1, 0, k); if (R() < 0.8) spill(...e.at(f + R(-1.5, 1.5), -1), 1.3); }
    for (const [p, q] of open) {
      const m = (p + q) / 2, l = q - p, f = { ...e, at: (a, v = 0) => e.at(m + a, v), L: l }, [x, z] = f.at(0, back / 2 + 0.3); block(x, STEP / 2 - 0.02, z, l, STEP, back - 0.4, ASH, e.yaw); deck(STEP + 0.012, f.at(-l / 2, 0.3), f.at(l / 2, 0.3), f.at(l / 2, back + 0.1), f.at(-l / 2, back + 0.1));
      { const [X, Z] = f.at(0, 0.18); block(X, STEP - 0.42, Z, l + 0.04, 0.16, 0.16, BRASS, e.yaw, 'vein'); block(X, STEP - 0.08, Z, l + 0.1, 0.16, 0.4, PALE, e.yaw, 'vein'); }
      rail(f, { v: 0.35, y: STEP, under: false, wax: 0.5, L: l }); for (let a = -l / 2 + 0.9; a < l / 2 - 0.4; a += R(1.6, 2.8)) heap(...f.at(a, -0.5));
      const [X, Z] = f.at(R(-0.3, 0.3) * l, 0.2); if (l > 2) put('hallRun', X, Z, e.yaw, 0.62, STEP);
    }
    for (const f of flights) for (const s of SIDES) { const [x, z] = e.at(f + s * (W / 2 + 0.05), 3.5); put('hallPostWax', x, z, e.yaw, 1, STEP); }
    if (seq) wall(e, seq, { v: deep + 1.2, y: STEP, L, floor: false, ...more });
  }
  function ground(dress) {
    const { edges, paths } = boundary(outlines(w.lay)), floor = add(new T.Mesh(flagged(paths), w.night.flags)); floor.receiveShadow = true; floor.name = 'flags';
    for (const q of edges) { const e = edge(q); dress(e, P[e.owner], abs(e.way) < 0.6 ? 'south' : abs(e.way) > 2.5 ? 'north' : e.way > 0 ? 'east' : 'west'); }
  }
  function finish() {
    if (decks.length) {
      const pos = [], uv = [], ix = []; for (const [y, Q] of decks) { const i = pos.length / 3; for (const [x, z] of Q) pos.push(x, y, z), uv.push(x / 14, -z / 14); const up = (Q[1][0] - Q[0][0]) * (Q[2][1] - Q[0][1]) - (Q[1][1] - Q[0][1]) * (Q[2][0] - Q[0][0]) < 0; ix.push(...(up ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map((k) => i + k)); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(pos.map(() => 0.96), 3)); g.setIndex(ix); g.computeVertexNormals(); add(new T.Mesh(g, w.night.flags)).receiveShadow = true;
    }
    const splash = [0, 1].map((i) => { if (!spills[i].length) return null; const c = paint(512); c.translate(256, 256); c.scale(120, 120); tallow(c, rng(41 + i * 7), 0, 0, 1.0); tallow(c, rng(51 + i * 9), 0.75 - i * 1.3, 0.62, 0.5); tallow(c, rng(61 + i), -0.8 + i * 0.4, -0.7, 0.36); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(214,203,180,.5)'; c.fillRect(-3, -3, 6, 6); const m = lit(stone(c, 0.9, true), 'hall rings'); m.polygonOffsetFactor = -2; mats.push(m); return m; });
    spills.forEach((L, i) => { if (!L.length) return; const m = new T.InstancedMesh(new T.PlaneGeometry(4.27, 4.27).rotateX(-H), splash[i], L.length), M = new T.Matrix4(), Q = new T.Quaternion(), up = new T.Vector3(0, 1, 0); L.forEach(([x, z, a, k], j) => m.setMatrixAt(j, M.compose(new T.Vector3(x, 0.03 + j * 0.0004, z), Q.setFromAxisAngle(up, a), new T.Vector3(k, 1, k)))); m.receiveShadow = true; add(m); });
    for (const k of [kit, iron]) if (k.n) { const m = add(new T.Mesh(k.build(), propMat())); m.castShadow = m.receiveShadow = true; }
    // Its hundreds of flames light the tower as it is painted. Added to the rest they would bleach it.
    w.near = (flames) => flames.filter(([x, , z]) => !far.some(([X, Z, r]) => hypot(x - X, z - Z) < r)).map(([x, y, z, s]) => [x, y, z, s * 0.5]);
  }
  const deckTop = (y, x0, z0, x1, z1) => deck(y, [x0, z0], [x1, z0], [x1, z1], [x0, z1]);
  return { w, P, B, R, deckTop, put, add, block, solid, medal, spill, heap, corona, slack, fire, cauldron, tower, ruin, rail, wall, raised, skirt, pier, ground, finish, glow, iron, kit, smoke: (x, y, z, k = 2, c = 0x8d8074) => w.smokes.push([x, y, z, k, c]), dispose() { for (const m of mats) { m.map?.dispose(); m.normalMap?.dispose(); m.dispose(); } } };
}

/* ---------- the eleven ---------- */
// The porch in front of every hall is a small floor with a balustrade round it.
const porch = (c, e, p) => p === c.P[0] && (c.rail(e, { wax: 0.45 }), true);
const SCENES = {
  // a forecourt before the bronze gate, with a bowl of fire in the middle and the tower behind
  'tithe-door'(c) {
    const p = c.P[1];
    c.ground((e, q, way) => {
      if (porch(c, e, q)) return;
      if (way === 'north' && e.L > 12) return c.raised(e, null, { deep: 6, k: 1.15 });
      if (way === 'south' || e.L < 6) return c.rail(e);
      if (abs(e.n[1]) > 0.3) return c.raised(e, [e.x < 0 ? 'hallRuin' : 'hallLow'], { k: 0.62 });
      c.raised(e, e.x < 0 ? ['hallBay', 'hallRuin'] : ['hallRuin', 'hallBay'], { flights: [0], arms: (i) => i === 1 });
    });
    const z = p.z - 13.5 - 5.4; c.put('hallGate', 0, z, 0, 1.12, STEP); c.w.lamps.push([0, 3.2, z + 2, 0.9, 0, 0xffb765]);
    for (const s of SIDES) { for (const i of [0, 1]) c.put('hallScreen', s * (6.05 + i * 4.05), z, 0, 1, STEP); c.pier(s * 14.9, z - 0.2, 0, STEP); c.put('hallRib', s * 14.9, z, s * -H, 0.9, STEP); c.put('lampCandle', s * 4.7, z + 1.9, 0, 0.8, STEP); c.put('lampCandelabra', s * 9.6, z + 1.5, 0, 1, STEP); }
    c.medal(p.x, p.z, 5.6); c.fire(p.x, p.z, 1.5);
    // a line of brass from the entry to the door
    for (const [a, b] of [[3.4, p.z + 5.6], [p.z - 5.6, p.z - 13.4]]) c.block(0, 0.012, (a + b) / 2, 0.12, 0.02, abs(a - b), BRASS, 0, 'vein');
    c.tower(0, p.z - 60, 1.75, 5); c.ruin(-44, p.z - 24, 0.5, 0.9); c.ruin(46, p.z - 30, -0.6, 0.9);
  },
  // molten wax in channels down a long vaulted hall, its right side open to the sky
  waxworks(c) {
    const p = c.P[1], { glow } = c;
    c.ground((e, q, way) => {
      if (porch(c, e, q)) return;
      if (way === 'south') return c.rail(e);
      if (way === 'north') return c.raised(e, ['hallBay', 'hallChapel', 'hallTall', 'hallChapel', 'hallBay'], { deep: 7, ribs: () => true, flights: [-6.7, 6.7] });
      if (way === 'west') return c.wall(e, ['hallBay', 'hallChapel'], { ribs: (i) => i > 0, arms: (i) => i === 3 || i === 5 });
      c.wall(e, ['hallTall', 'hallBay', 'hallRuin', 'hallTall', 'hallBay'], { ribs: (i) => i < 4 });
    });
    c.cauldron(-11.2, p.z + 9, 1.1); c.cauldron(-11.4, p.z - 8.5, 0.95); c.cauldron(9.6, p.z - 14.5, 0.9);
    // two chutes on chains: one into a tub, the other straight into a pot
    c.put('hallTrough', -9.6, p.z + 0.2, 0, 1); c.put('hallTub', -6.2, p.z + 0.2, 0, 1.08); c.solid(-6.2, p.z + 0.2, 1.3); c.add(glow.disc(-6.2, 1.66, p.z + 0.2, 1.12)); c.add(glow.fall([-6.85, 3.45, p.z + 0.2], [-6.3, 1.62, p.z + 0.2], 0.17)); c.w.halos.push([-6.4, 2.4, p.z + 0.2, 3.6, 0xffb050]);
    c.put('hallTrough', 13.4, p.z - 14.5, PI, 0.95); c.add(glow.fall([10.75, 3.35, p.z - 14.5], [9.9, 2.55, p.z - 14.5], 0.15));
    for (const [x, a, b] of [[-3.9, 20, 9.5], [-3.9, 7.6, -3], [-3.9, -5, -12], [6.6, 16, 6], [6.6, 4, -6], [6.6, -8, -14]]) channel(c, x, p.z + a, p.z + b);
    c.medal(1.2, p.z + 13, 3.7); c.medal(1.2, p.z + 2, 3.4); c.medal(1.2, p.z - 9.5, 3);
    for (const [k, x, z, a] of [['hallTable', -7.4, 15.5, H], ['hallDip', -6.4, 20.6, 0.15], ['hallMould', -13, 19.4, 0.3], ['hallTable', 11, 4.5, H - 0.12], ['hallTable', 12.2, 11.4, H + 0.1], ['hallMould', 13, 17.6, -0.35], ['hallTable', -13.9, 0.4, H], ['hallTable', 12.4, -6, H], ['lampMoulds', -13.2, -15, H]]) { c.put(k, x, p.z + z, a); c.solid(x, p.z + z, 1.05); }
    for (const [x, z] of [[-14.8, 14], [-15, 15.2], [14.9, 14.3], [-14.9, -3.6], [14.8, 1.6], [-9.2, 22.2], [-14.6, 21.6]]) c.put('hallBarrel', x, p.z + z, c.R(TAU));
    for (const [x, z] of [[14.2, 21], [8.6, -19], [-8.4, -20], [9.4, 0.4], [-8.8, 12.4]]) { c.put('lampCandelabra', x, p.z + z, 0, 1.1); c.solid(x, p.z + z, 0.35); }
    for (const [x, z] of [[-1.8, 18.4], [4.6, 17], [4.4, 7.6], [-1.6, 5], [4.6, -2.4], [-2, -7], [4.4, -11], [-1.4, -16], [8.4, 9]]) c.heap(x, p.z + z, 0.95);
    for (const [x, z, y] of [[0.5, 6, 10.8], [0.5, -9, 11.4]]) c.corona(x, p.z + z, y, 1.9);
    for (const [z, d] of [[14, 3], [-1, 3.6], [-14, 3]]) c.slack([-16, 15, p.z + z], [16, 15.4, p.z + z - 4], d, 0.09);
    c.ruin(50, p.z - 10, -0.9, 0.95);
  },
  // one candle left, in a bowl of bronze, under what remains of a dome
  'last-taper'(c) {
    const p = c.P[1];
    c.ground((e, q, way) => {
      if (porch(c, e, q)) return;
      const a = e.way; if (e.L < 3 || (a > 0.2 && a < 2.2) || abs(a) < 0.5) return c.rail(e, { wax: a > 0 ? 0.35 : 0.6 });
      const i = round(abs(a) / (TAU / 16)); c.wall(e, [a > 0 ? 'hallRuin' : ['hallBay', 'hallBay', 'hallBay', 'hallChapel', 'hallChapel', 'hallBay', 'hallTall', 'hallBay', 'hallChapel'][i]], { ribs: () => true, wax: 0.8 });
    });
    c.medal(p.x, p.z, 11.2); for (const s of SIDES) c.medal(p.x + s * 9.6, p.z + 6.6, 2.1);
    c.put('hallDais', p.x, p.z, 0, 1); c.put('hallLotus', p.x, p.z, 0, 1.4, 0.8); c.solid(p.x, p.z, 4.35); c.w.lamps.push([p.x, 6, p.z + 0.6, 2.4, 0, 0xffc987]); c.w.halos.push([p.x, 6.4, p.z, 9, 0xffbd6c]);
    // it has run down the steps and out over the floor
    for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU + 0.2; c.put(i % 3 ? 'hallHeap' : 'hallHeapBig', p.x + sin(a) * 2.7, p.z + cos(a) * 2.7, a, 0.85, 0.79); if (i % 2) c.spill(p.x + sin(a) * 5, p.z + cos(a) * 5, 1.1); } for (const d of [5.4, 7.4, 9]) c.spill(p.x + 0.5 * sin(d), p.z + d, 1.3 - d * 0.05);
    c.corona(p.x, p.z, 12, 2.1); for (const [x, z] of [[-11.4, 4], [-9, -9], [2.6, -13]]) c.fire(p.x + x, p.z + z, 0.95);
    for (const [x, z, a, k, y] of [[34, -8, -0.9, 0.85, -14], [48, -34, -0.5, 1, -16], [30, -46, 0.1, 0.8, -18]]) c.ruin(p.x + x, p.z + z, a, k, y);
  },
  // the winding house: a winch as high as the wall, and the tower through the gap beside it
  'sister-wick'(c) {
    const p = c.P[1];
    c.ground((e, q, way) => {
      if (porch(c, e, q)) return;
      const a = e.way; if (e.L < 3 || abs(a) < 1.0) return c.rail(e, { wax: 0.5, runs: 0.5 });
      if (a > 2.2 && a < 2.9) return c.rail(e, { wax: 0.5 }); // the tower stands here
      if (a > 1.0 && a < 1.3 || a < -1.0 && a > -1.3) return c.raised(e, ['hallBay'], { k: 0.8, ribs: () => true });
      c.wall(e, [abs(a) > 3 ? 'hallTall' : a < -2.2 ? 'hallTall' : 'hallBay'], { ribs: () => true, arms: (i) => i === 0 && abs(a) < 1.8 });
    });
    c.medal(p.x, p.z + 1.5, 10.6);
    const x = p.x - 5.2, z = p.z - 9.6, a = 0.4; c.put('hallWinch', x, z, a, 1.28); for (const u of [-4.8, -1.6, 1.6, 4.8]) c.solid(x + u * cos(a), z - u * sin(a), 2);
    // what has come off the drum
    const dark = (P) => { const m = c.glow.rope(P, 0.1); m.material = cordage(); c.add(m); };
    dark([[x + 2.7, 0.1, z + 2.3], [p.x - 1.4, 0.1, p.z - 5.8], [p.x + 0.6, 0.1, p.z - 4.6], [p.x - 1, 0.1, p.z - 2.6], [p.x - 6.4, 0.1, p.z - 2.4], [p.x - 7, 0.1, p.z + 0.4], [p.x - 2.6, 0.1, p.z + 1.4], [p.x - 0.4, 0.1, p.z + 0.2]]); dark([[p.x - 8, 0.1, p.z + 3.2], [p.x - 10, 0.1, p.z + 5], [p.x - 12.6, 0.1, p.z + 5.4]]); dark([[p.x + 9, 0.1, p.z - 3.4], [p.x + 10.6, 0.1, p.z - 1.4], [p.x + 9.4, 0.1, p.z + 1.2], [p.x + 11.8, 0.1, p.z + 3.4], [p.x + 14.4, 0.1, p.z + 3.8]]);
    for (const [X, Z] of [[-13.4, 3.4], [12.6, -5], [6.4, -13.4], [13.2, 4.6]]) { c.put('lampCandelabra', p.x + X, p.z + Z, 0, 1.15); c.solid(p.x + X, p.z + Z, 0.35); }
    for (const [X, Z] of [[-8.6, 11.6], [8.6, 11.6]]) c.fire(p.x + X, p.z + Z, 0.8);
    c.corona(p.x - 10, p.z - 1, 8.4, 1.5); c.corona(p.x + 11, p.z - 5, 8.6, 1.5); c.slack([p.x - 16, 13, p.z - 6], [p.x + 2, 14, p.z - 16], 3); c.slack([p.x + 4, 14, p.z - 16], [p.x + 16, 13, p.z - 4], 3.4);
    c.tower(p.x + 27, p.z - 46, 1.5, 4.5);
  },
  // a long walk between lanterns, straight to the tower
  vigil(c) {
    const [a, p, q] = c.P;
    c.ground((e, o, way) => {
      if (o === p && way === 'west') return c.wall(e, ['hallTall', 'hallChapel', 'hallTall', 'hallTall', 'hallRuin', 'hallTall', 'hallLow'], { arms: (i) => i % 2 === 1, ribs: (i) => i % 2 === 0 && i < 5 });
      if (o === p && way === 'east') return c.rail(e, { wax: 0.7, runs: 0.55 });
      if (o === a && way === 'west') return c.raised(e, ['hallTall', 'hallChapel'], { k: 0.8, ribs: () => true });
      if (o === q && way === 'west') return c.wall(e, ['hallRuin'], {});
      c.rail(e, { wax: 0.55 });
    });
    c.medal(a.x, a.z, 6.4); c.medal(p.x, p.z - 6, 3.6); c.medal(q.x, q.z, 5.4);
    for (let i = 0; i < 6; i++) for (const s of SIDES) { const x = p.x + s * 4.5, z = p.z + 20 - i * 8; c.put('hallLantern', x, z, 0, 1.15); c.solid(x, z, 0.4); } for (const s of SIDES) { c.put('hallLantern', a.x + s * 7.6, a.z - 6.6, 0, 1.25); c.solid(a.x + s * 7.6, a.z - 6.6, 0.45); }
    for (const s of SIDES) { c.put('lampCandelabra', a.x + s * 9.4, a.z + 3.4, 0, 1.1); c.solid(a.x + s * 9.4, a.z + 3.4, 0.35); }
    c.tower(q.x + 3, q.z - 52, 1.8, 4.5); c.ruin(-40, p.z - 6, 0.7, 0.8, -17); c.ruin(42, p.z - 26, -0.8, 0.9, -15); c.ruin(40, p.z + 26, -0.5, 0.7, -18);
    for (let i = 0; i < 3; i++) c.slack([-8, 13, p.z + 18 - i * 14], [-8, 13, p.z + 5 - i * 14], 3.4, 0.12);
  },
  // four walks that cross, and burning thread drawn over the stones from the spools
  spindle(c) {
    const [a, p, l, t, r] = c.P;
    c.ground((e, o, way) => {
      if (o === l && way === 'west') return c.raised(e, ['hallTall', 'hallTall'], { ribs: () => true, deep: 6.5 });
      if (o === l && way === 'north') return c.wall(e, ['hallBay', 'hallRuin'], {});
      if (o === t && way === 'north') return c.raised(e, ['hallTall', 'hallChapel', 'hallTall'], { ribs: () => true, deep: 7, L: 18 });
      if (o === r && way === 'east') return c.wall(e, ['hallRuin', 'hallLow'], {});
      c.rail(e, { wax: 0.34, runs: 0.35, heaps: 0.6 });
    });
    c.medal(p.x, p.z, 4.6); c.medal(a.x, a.z, 3.2); c.medal(r.x, r.z, 3.2); c.medal(l.x, l.z, 3);
    const spool = (x, z, yaw, ends) => { c.put('hallSpool', x, z, yaw, 1.45); for (const s of SIDES) c.solid(x + s * sin(yaw) * 1.1, z + s * cos(yaw) * 1.1, 1.15); ends.forEach(([X, Z], i) => { const f = 0.7 * (i - (ends.length - 1) / 2), sx = x + sin(yaw) * f, sz = z + cos(yaw) * f, k = 1 / hypot(X - x, Z - z); c.add(c.glow.rope([[sx, 2.0, sz], [(sx + X) / 2, 1.0, (sz + Z) / 2], [X - (X - x) * k * 0.1, 0.42, Z - (Z - z) * k * 0.1]], 0.075)); c.put('hallAnchor', X, Z, atan2(X - x, Z - z) + H, 1.3); c.solid(X, Z, 0.5); }); };
    spool(p.x + 9.9, p.z + 6.6, 0.78, [[p.x + 2.6, p.z + 5.2], [p.x + 7.4, p.z - 1.2]]); spool(p.x - 9.9, p.z + 6.6, -0.78, [[p.x - 3.4, p.z + 3.2]]); spool(p.x - 9.9, p.z - 6.6, 0.78, [[p.x - 3.6, p.z - 5.2]]);
    spool(r.x + 1, r.z + 6.2, H, [[r.x - 2.6, r.z - 3.8], [r.x + 3.4, r.z - 1.8]]); spool(a.x - 5.2, a.z + 1, 0, [[a.x + 3.6, a.z - 3.2]]);
    for (const s of SIDES) { c.put('lampCandelabra', t.x + s * 6, t.z - 4.4, 0, 1.15); c.solid(t.x + s * 6, t.z - 4.4, 0.35); } c.put('lampCandle', t.x, t.z - 12.3, 0, 1.1, STEP); c.corona(l.x - 6, l.z, 9.6, 1.7); c.corona(t.x, t.z - 6, 10, 1.7);
    c.put('lampCrane', 17, p.z + 15, 0.4, 1, -5.4); c.put('lampCrane', -17, p.z + 14, PI - 0.4, 1, -5.4); c.ruin(-30, p.z - 46, 0.4, 0.9, -13); c.ruin(34, p.z - 48, -0.4, 1, -13); c.tower(-22, p.z - 98, 1.15, 9);
  },
  // the press on its platform, and the bell that calls the debt
  'wax-bailiff'(c) {
    const p = c.P[1];
    c.ground((e, q, way) => {
      if (porch(c, e, q)) return;
      const a = e.way; if (e.L < 3 || abs(a) < 0.9 || abs(a) > 2.5) return c.rail(e, { wax: 0.55, runs: 0.5 });
      c.wall(e, [abs(a) < 1.3 ? 'hallTall' : abs(a) < 1.7 ? 'hallBay' : a < 0 ? 'hallTall' : 'hallRuin'], { ribs: (i) => i === 0 || a < 0, arms: (i) => i === 1 && abs(a) > 1.3 && abs(a) < 1.7 });
    });
    c.medal(p.x, p.z + 2.2, 10.4, 'seals');
    c.put('hallPress', p.x + 2, p.z - 10.4, 0, 1.2); c.solid(p.x + 2, p.z - 10.4, 5.1, 6);
    c.put('hallBell', p.x - 6.2, p.z - 8.4, 0, 1.4, 4.4);
    for (const [x, z, a] of [[-10.6, -9.6, 0.75], [11.4, -6.8, -1.05]]) { c.put('hallBasin', p.x + x, p.z + z, a, 1.05); for (const s of SIDES) c.solid(p.x + x + s * cos(a) * 1, p.z + z - s * sin(a) * 1, 0.95); }
    for (const [x, z] of [[-3.6, -13.2], [8, -11.4]]) c.fire(p.x + x, p.z + z, 1.05); for (const [x, z] of [[-6.4, -13], [10, -11.6], [-13.6, 2.6], [13.6, 2.6]]) { c.put('lampCandelabra', p.x + x, p.z + z, 0, 1.15); c.solid(p.x + x, p.z + z, 0.35); }
    c.slack([p.x - 16, 12.6, p.z - 2], [p.x - 9, 13, p.z - 14], 2.6); c.slack([p.x + 16, 12.6, p.z - 2], [p.x + 9, 13, p.z - 14], 2.6);
    c.ruin(-34, p.z - 34, 0.6, 0.8, -15); c.ruin(20, p.z - 48, -0.2, 0.75, -17); c.ruin(46, p.z - 22, -0.9, 0.8, -15);
  },
  // most of its candles are out. Two rows of small ones lead to the tower
  'unlit-nave'(c) {
    const p = c.P[1];
    c.ground((e, q, way) => {
      if (porch(c, e, q)) return;
      if (way === 'south') return c.rail(e, { wax: 0.25 });
      if (way === 'north') return c.raised(e, null, { k: 1.4, deep: 6 });
      c.wall(e, way === 'west' ? ['hallTall', 'hallBay', 'hallTall', 'hallBay', null, null, null, 'hallTall', 'hallRuin'] : ['hallRuin', 'hallTall', 'hallTall', 'hallLow', 'hallBay'], { ribs: (i) => i % 2 === 0, wax: 0.45, arms: (i) => i === 3 || (i === 6 && way === 'east') });
    });
    // the bronze screen in the left wall, its door lit from behind
    const west = p.x - 16.75 - 1.1, bay = (e) => p.z + 30.15 - (e + 0.5) * 6.7;
    for (const e of [4, 6]) for (const s of SIDES) c.put('hallScreen', west, bay(e) + s * 1.66, H, 0.81);
    c.add(c.glow.pane(west - 1.5, 0, bay(5), 23, 9.5)); c.w.halos.push([west - 0.6, 3, bay(5), 14, 0xffa850]); c.w.lamps.push([west + 1.8, 3.6, bay(5), 2.6, 0, 0xffb060]);
    for (const e of [5]) { const z = p.z + 30.15 - (e + 0.5) * 6.7; c.put('hallGate', west, z, H, 0.86); c.w.lamps.push([west + 1.4, 2.4, z, 1.2, 0, 0xffa94e]); c.w.halos.push([west - 0.5, 2.6, z, 5, 0xffa040]); }
    for (let i = 0; i < 7; i++) for (const s of SIDES) { const x = p.x + s * 9.6, z = p.z + 22 - i * 7.6; if (s > 0 && i % 3 === 1) { c.put('hallStub', x, z, 0.1, 0.85, -5.6); c.heap(x - 1.6, z + 0.5); c.solid(x, z, 1); continue; } c.put(s < 0 && i % 4 === 2 ? 'hallStub' : 'hallPier', x, z, 0, 0.85); c.solid(x, z, 1.0, 12); if (i % 2 === 0) c.heap(x - s * 1.5, z + 0.6); }
    for (let i = 0; i < 17; i++) for (const s of SIDES) if (c.R() < 0.9) c.put('hallHeap', p.x + s * 3.5, p.z + 25 - i * 3.1, c.R(TAU), 0.72); 
    // the timbers of the roof
    for (let i = 0; i < 5; i++) { const z = p.z + 18 - i * 11, n = i % 2; for (const s of SIDES) { if (n && s > 0) continue; const m = c.kit; m.add(box(0.5, 13, 0.5), [0x231a14, 0x4d3c2d], { p: [p.x + s * 5.2, 16.6, z], r: [0, 0, s * 1.02], tex: ['vein', 3] }); } c.block(p.x - (n ? 4 : 0), 13.4, z, n ? 11 : 19, 0.5, 0.5, [0x231a14, 0x4d3c2d], 0.02 * (n ? 3 : 1), 'vein'); }
    c.medal(p.x, p.z + 17, 3); c.medal(p.x, p.z, 3); c.medal(p.x, p.z - 17, 3); c.corona(p.x, p.z + 9, 9.6, 1.8, 4); c.corona(p.x, p.z - 13, 9.6, 1.8, 4);
    for (const s of SIDES) { c.put('hallRack', p.x + s * 13.4, p.z - 25, -s * 0.5); c.solid(p.x + s * 13.4, p.z - 25, 1.2); c.put('lampCandelabra', p.x + s * 7.2, p.z - 27, 0, 1.15); c.solid(p.x + s * 7.2, p.z - 27, 0.35); c.put('lampCandle', p.x + s * 5.9, p.z - 34, 0, 1, STEP); }
    c.tower(p.x, p.z - 78, 1.9, 4.6);
  },
  // the bell that puts out the light, over the last fire it has not yet reached
  snuffer(c) {
    const p = c.P[1];
    c.ground((e, q, way) => {
      if (porch(c, e, q)) return;
      const a = e.way; if (e.L < 3 || abs(a) < 0.9) return c.rail(e, { wax: 0.6, runs: 0.5 });
      if (abs(a) > 1.8 && abs(a) < 2.2) return c.raised(e, ['hallLow'], { k: 0.8, deep: 4.6 });
      c.wall(e, [abs(a) < 1.3 ? (a < 0 ? 'hallRuin' : 'hallTall') : abs(a) < 1.7 ? 'hallLow' : abs(a) > 3 ? 'hallBay' : 'hallRuin'], { piers: abs(a) > 1.3 || a > 0, wax: 0.9 });
    });
    c.medal(p.x, p.z + 2.6, 10.6); const z = p.z - 10.4; c.put('hallGantry', p.x, z, 0, 1); for (const s of SIDES) c.solid(p.x + s * 6.4, z, 1.4, 11);
    c.put('hallDais', p.x, z, 0, 0.92); c.solid(p.x, z, 4.1); c.put('hallSnuffer', p.x, z, 0, 1.12, 4.0); c.put('hallFire', p.x, z, 0, 1.35, 0.73); c.w.lamps.push([p.x, 2.6, z + 0.8, 2.2, 0, 0xffa552]);
    for (const [y, k] of [[4.4, 4], [7.6, 5], [9, 6]]) for (const s of SIDES) c.smoke(p.x + s * 1.3, y, z, k, 0x4c4845);
    for (const s of SIDES) { c.put('hallRack', p.x + s * 5.4, z + 2.9, -s * 0.5); c.solid(p.x + s * 5.4, z + 2.9, 1.1); for (const [x, y] of [[8.4, 9.6], [12.6, -4.6]]) c.fire(p.x + s * x, p.z + y, 0.85); c.put('lampCandelabra', p.x + s * 12.4, p.z + 5.2, 0, 1.2); c.solid(p.x + s * 12.4, p.z + 5.2, 0.35); for (const k of [0, 1, 2]) c.put('hallHeap', p.x + s * (1.8 + k * 0.5), z + 2.6 - k * 0.8, k, 0.8, 0.55 - 0.18 * (k > 1)); }
    c.ruin(-42, p.z - 24, 0.7, 0.8, -14); c.ruin(40, p.z - 30, -0.6, 0.85, -14);
  },
  // three lamps of brass, a cloth, and an apse to hang it in
  'shadow-play'(c) {
    const p = c.P[1], X = p.x + 2.4, N = p.z - 11;
    c.ground((e, q, way) => {
      if (porch(c, e, q)) return;
      if (way === 'north' && e.L > 12) return; // the apse opens here
      if (way === 'south') return c.rail(e, { wax: 0.6, runs: 0.5 });
      if (e.x < p.x && way !== 'south' && e.L > 6) return c.wall(e, abs(e.n[1]) < 0.3 ? ['hallRuin', 'hallLow'] : ['hallLow'], { arms: (i, n) => n > 1 && i === 1 });
      c.rail(e, { wax: 0.5 });
    });
    // four steps the whole width of it
    for (let i = 0; i < 4; i++) c.block(p.x, i * 0.2, N - 6.4 - i * 0.42 + 0.2, 23.4 - i * 0.5, 0.2, 13.4 - i * 0.02, PALE, 0, 'ashlar');
    c.deckTop(0.71, p.x - 10.7, N - 1.5, p.x + 10.7, N - 14); c.block(p.x, -4.2, N - 6.6, 23.6, 8, 13, ASH); c.put('hallApse', X - 2.4, N - 3.6, 0, 1.02, 0.7);
    c.put('hallSilk', X - 2.4, N - 3.2, 0, 1.12, 0.7); const S = silk(9.9, 5.9, c.R); S.position.set(X - 2.4, 5.15, N - 3.2); c.add(S); c.w.lamps.push([X - 2.4, 4.6, N - 1.4, 2.6, 0, 0xffd08a]); c.w.halos.push([X - 2.4, 5, N - 2.4, 13, 0xffc878]);
    for (const [x, z, tx] of [[-9, -3.4, -2.6], [-3.4, 0.2, -0.4], [5.6, -0.8, 2.4]]) { const px = p.x + x, pz = p.z + z, yaw = atan2(X - 2.4 + tx - px, N - 3 - pz) + PI; c.put('hallBeam', px, pz, yaw, 1.12); c.solid(px, pz, 0.95); c.add(c.glow.beam([px - sin(yaw) * 1.05, 2.24, pz - cos(yaw) * 1.05], [X - 2.4 + tx, 5, N - 2.9], 0.5, 2.3)); c.w.halos.push([px - sin(yaw) * 1.1, 2.24, pz - cos(yaw) * 1.1, 2.6, 0xffd890]); }
    c.medal(p.x + 1.4, p.z - 5.4, 3);
    for (const s of SIDES) { c.put('hallHeapBig', p.x + s * 8.8, N - 1.4, s, 1.2, 0.7); c.put('lampCandle', p.x + s * 10.4, N - 0.4, 0, 1, 0.3); c.put('lampCandelabra', p.x + s * 7.6, N + 1.6, 0, 1.2); c.solid(p.x + s * 7.6, N + 1.6, 0.35); c.corona(p.x + s * 7.4, N - 5, 7, 1.1, 5); } c.corona(p.x, N - 6, 12.4, 1.5, 4); for (const x of [-4, -1, 2, 5]) { c.put('hallHeap', p.x + x, N - 0.6, x, 0.9, 0.42); c.spill(p.x + x + 0.5, N + 1.6, 1.2); }
    c.put('lampCrane', p.x + 20, N - 1, 0.2, 0.9, -2); c.ruin(38, p.z - 26, -0.6, 0.9, -13); c.ruin(-42, p.z - 30, 0.7, 0.9, -15);
  },
  // three storeys of shelves for those nobody counted, and all of their lights in one lantern
  'uncounted-soul'(c) {
    const p = c.P[1];
    c.ground((e, q, way) => {
      if (porch(c, e, q)) return;
      const a = abs(e.way); if (e.L < 3 || a < 0.75) return c.rail(e, { wax: 0.7 });
      const [x, z] = e.at(0, 1.0); c.put('hallStack', x, z, e.yaw, 1, 0, e.L / 4.86); c.skirt(e, 1.6, 0); { const [X, Z] = e.at(0, 0.8); c.block(X, -0.17, Z, e.L + 0.5, 0.36, 2.6, PALE, e.yaw); } blocksSight(c.w, x, z, 2.4, 15);
      const i = round(a / (TAU / 22)); if (i % 2) { const [X, Z] = e.at(-e.L / 2, 0.4); c.put('hallRib', X, Z, e.yaw, 1.05, 3.6); }
      for (const s of SIDES) if (c.R() < 0.75) c.heap(...e.at(s * 1.9, -0.5)); if (i % 3 === 1) { const [X, Z] = e.at(0, -3.4); c.put('lampChandelier', X, Z, 0, 1.2, 10.6); const [u, v] = e.at(0, 0.3); c.put('lampArm', u, v, e.yaw - H, 0.9, 10.6); }
    });
    c.medal(p.x, p.z, 13, 'runes'); c.put('hallShrine', p.x, p.z, 0, 1.15); c.solid(p.x, p.z, 4.4); c.w.lamps.push([p.x, 4.6, p.z + 1, 2.8, 0, 0xffbd66]); c.w.halos.push([p.x, 4.6, p.z, 11, 0xffb050]);
    for (const s of SIDES) { c.put('lampCandelabra', p.x + s * 12, p.z + 8, 0, 1.15); c.solid(p.x + s * 12, p.z + 8, 0.35); c.spill(p.x + s * 6.4, p.z + 5.4, 1.2); } c.put('lampCrane', p.x + 9, p.z - 19, 2.4, 0.9, 15.8);
  },
};
let rope; const cordage = () => { rope ??= new T.MeshStandardMaterial({ color: 0x3a322b, roughness: 0.95 }); rope.userData.keep = true; return rope; };
// a channel in the floor between kerbs of stone, full of wax on its way to the moulds
function channel(c, x, a, b) {
  const z = (a + b) / 2, L = abs(a - b); c.add(c.glow.sheet(x, 0.035, z, 1.05, L)); for (const s of SIDES) c.block(x + s * 0.68, 0.07, z, 0.34, 0.2, L + 0.6, PALE); for (const e of [a, b]) c.block(x, 0.07, e, 1.5, 0.2, 0.34, PALE);
  for (let q = b + 1.5; q < a; q += 4) c.w.glints.push([x, 0.5, q, 0.8, 0, 0xffa040]);
}

export function build(w) {
  w.hall = true;
  w.night = nightStage(w, 'lamps', NIGHT_RECORDS.halls);
  const c = mason(w);
  w.anim.push(() => { if (w.ship) w.ship.visible = false; }); // nobody sails up to these
  return { island(p, i) { if (!i) SCENES[w.lay.hall](c), c.finish(); }, bridge() {}, horizon() {}, dispose: () => c.dispose() };
}
