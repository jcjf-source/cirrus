// What the painted stages of the Thousand Lamps are built with. Each has its own file in js/halls and dresses its floor edge by edge: a wall
// in bays, a balustrade, or a flight of steps to a landing with a wall behind it. Models: tools/props_halls1.mjs to 4 (and one file for each
// stage that needs its own). Keep a model's proportions: one scale for all three directions.
import { T, TAU, rng, box, cyl } from './gfx.js';
import { NIGHT_RECORDS } from './realmprops.js';
import { Kit, propMat } from './props.js';
import { chain } from './halcyon.js';
import { blocksSight } from './realm_stone.js';
import { paint, stone } from './terrace_parts.js';
import { tallow } from './night_inlays.js';
import { candlelit } from './candle_field.js';
import { boundary, outlines } from './hall_edges.js';
import { lights } from './hall_light.js';
import { BAY, ways } from './hall_plan.js';
import { lit, paving, rings, slabs } from './hall_floor.js';

const { sin, cos, PI, abs, max, min, hypot, atan2, round, sqrt } = Math;
export const H = PI / 2, SIDES = [-1, 1];
export const ASH = [0x2c2723, 0x6b6054], PALE = [0x4a4239, 0x93846f], BRASS = [0x4a3018, 0xa87a40];
export const STEP = 1.6; // how high a landing lies

/* ---------- the builder ---------- */
// Everything takes its heights from c.base, the floor it is working on: c.ground sets it for each edge, and a scene may set it for a room.
export function mason(w) {
  const at = w.lay.view?.shot; let base = 0;
  const { P, B, seed } = w.lay, R = rng(seed * 97), kit = new Kit(), iron = new Kit(), glow = lights(w.time), mats = [...glow.own], painted = {}, spills = [[], []];
  const put = (kind, x, z, yaw = 0, k = 1, y = 0, wide = k) => w.night.place(kind, x, z, yaw, k, y + base, wide);
  const add = (m) => ((m.position.y += base), w.g.add(m), m);
  const block = (x, y, z, W, h, d, col = ASH, yaw = 0, tex = 'ashlar') => kit.add(box(W, h, d), col, { p: [x, y + base, z], r: [0, yaw, 0], tex: [tex, max(1, W * 0.3)] });
  const decks = [], deck = (y, ...Q) => decks.push(Q.map(([x, z]) => [x, y + base, z])); // paving above or beside the floor: four corners
  const solid = (x, z, r, h = 0) => { w.solids.push({ x, z, r }); if (h) blocksSight(w, x, z, r, h); };
  const medal = (x, z, r, look = '', turn = 0) => { const great = r > 7, key = great + look; painted[key] ??= (mats.push((painted[key] = rings(rng(seed * 31 + key.length), great, look))), painted[key]); const m = new T.Mesh(new T.CircleGeometry(r, 80).rotateX(-H), painted[key]); m.position.set(x, 0.022, z); m.rotation.y = turn; m.receiveShadow = true; m.renderOrder = -1; return add(m); };
  const spill = (x, z, k = 1, y = 0) => spills[R() < 0.5 ? 0 : 1].push([x, z, R(TAU), k * R(0.8, 1.25), base + y]);
  const heap = (x, z, k = 1, y = 0) => { put(R() < 0.4 ? 'hallHeapBig' : 'hallHeap', x, z, R(TAU), k * R(0.9, 1.15), y); if (R() < 0.7) spill(x + R(-0.5, 0.5), z + R(-0.2, 0.8), k, y); };
  const corona = (x, z, y, k = 1.5, up = 11) => { put('lampChandelier', x, z, R(TAU), k, y); chain(iron, [x, y + base + 0.05, z], [x, y + base + up, z], 0, 0.1); };
  // a slack chain from one place to another
  const slack = (a, b, sag, r = 0.13) => chain(iron, a, b, sag, r);
  const fire = (x, z, k = 1) => { put('hallFire', x, z, R(TAU), k); solid(x, z, 0.8 * k); smoke(x, 1.8 * k, z, 1.5 * k, 0x6f665e); };
  const lamp = (x, y, z, power, colour = 0xffb765, reach) => w.lamps.push([x, y + base, z, power, base, colour, ...(reach ? [reach] : [])]), halo = (x, y, z, size, colour = 0xffb050) => w.halos.push([x, y + base, z, size, colour]);
  const smoke = (x, y, z, k = 2, c = 0x8d8074) => w.smokes.push([x, y + base, z, k, c]);
  const cauldron = (x, z, k = 1) => { put('hallCauldron', x, z, R(TAU), k); solid(x, z, 2.05 * k); add(glow.disc(x, 2.82 * k, z, 1.42 * k)); halo(x, 3.1 * k, z, 6 * k, 0xffa040); lamp(x, 1.0, z + 2.3 * k, 1.5, 0xffa24c); for (const s of SIDES) smoke(x + s * 0.5, 3.2 * k, z, 3, 0xa89a88); };
  // the tower of candles, across the drop
  const tower = (x, z, k = 1.7, sink = 6) => { const y = -sink * k; put('lampTower', x, z, 0, k, y); for (const s of SIDES) { put('lampFlank', x + s * 4.85 * k, z, s > 0 ? 0 : PI, k, y); put('lampChandelier', x + s * 8.64 * k, z, 0, 0.5 * k, y + 7.8 * k); } kit.add(cyl(8.6 * k, 9.6 * k, 50, 40), [0x0e1013, 0x2b2824], { p: [x, y - 24.6, z], tex: ['ashlar', 12] }); far.push([x, z, 16 * k]); };
  const ruin = (x, z, yaw = 0, k = 1, y = -13) => { x *= 1.3; put('lampRuin', x, z, yaw, k * 0.85, y); far.push([x, z, 13 * k]); };
  const far = [];

  /* the edge of the floor, one straight piece at a time. at(u, v): u along it from its middle, v out over the drop */
  const seen = new Set(), once = (x, z, d = 0.9) => { for (const k of seen) if (hypot(k[0] - x, k[1] - z) < d) return false; seen.add([x, z]); return true; };
  function edge({ a, b, owner }) {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = hypot(dx, dz), t = [dx / L, dz / L], n = [t[1], -t[0]], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
    return { a, b, L, t, n, y: base, x: mx, z: mz, owner, yaw: -atan2(dz, dx), way: atan2(n[0], n[1]), at: (u, v = 0) => [mx + t[0] * u + n[0] * v, mz + t[1] * u + n[1] * v] };
  }
  const modules = (e, size, L = e.L) => { const k = max(1, round(L / size)); return Array.from({ length: k }, (_, i) => [((i + 0.5) / k - 0.5) * L, L / k / size]); };
  function skirt(e, v = 0.45, y = 0.05, L = e.L) { const [X, Z] = e.at(0, v - 0.55); block(X, y - 15.6, Z, L + 0.5, 17, 0.5, [0x0b0d11, 0x1a1c20], e.yaw); for (const [u, k] of modules(e, 2, L)) { const [x, z] = e.at(u, v); put('hallEdge', x, z, e.yaw + PI, 1, y, k); } }
  // wax: how many of its bays have candles on them
  // k: how large its models are, for a floor that is painted at a larger scale
  function rail(e, { wax = 0.4, y = 0.05, v = 0.12, L = e.L, ends = true, runs = 0.3, heaps = 0.75, under = true, k: K = 1 } = {}) {
    if (under) skirt(e, 0.45, y, L);
    const south = e.n[1] > 0.3;
    if (L > 0.9) for (const [u, k] of modules(e, 2 * K, L - 0.5)) { const [x, z] = e.at(u, v), on = R() < wax; put(on ? 'hallRailWax' : 'hallRail', x, z, e.yaw + (on && south ? PI : 0), K, y, k * K); if (under && R() < runs) { const [X, Z] = e.at(u + R(-0.4, 0.4), 0.72); put('hallRun', X, Z, e.yaw + PI, K * R(0.8, 1.1), y); } }
    const posts = max(1, round(L / 6)); for (let i = ends ? 0 : 1; i <= posts - (ends ? 0 : 1); i++) { const [x, z] = e.at((i / posts - 0.5) * L, v); if (once(x, z)) { put(R() < wax * 1.2 ? 'hallPostWax' : 'hallPost', x, z, e.yaw, K, y); if (under) kit.add(cyl(0.62, 0.62, 7.4, 10), [0x1c1a19, 0x5c5247], { p: [x + e.n[0] * 0.2, y + base - 3.75, z + e.n[1] * 0.2], tex: ['ashlar', 1] }); } }
    if (y < 0.5) for (let u = -L / 2 + 1.2; u < L / 2 - 0.8; u += R(2.3, 4.2)) if (R() < heaps) heap(...e.at(u, -0.45 * K), K);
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
  // Models of any size side by side along an edge, all three directions scaled alike so that a whole number of them fits. want: how large
  // they should be, about. v: how far the middle of the first model's base stands behind the edge. face: turned towards the room or away
  function bays(e, seq, { want = 1, v = 1, y = 0, from = -e.L / 2, to = e.L / 2, sight = 12, skip, ends, heaps = 0, turn = 0 } = {}) {
    const wide = size(seq.find(Boolean))[0], n = max(1, round((to - from) / (wide * want))), k = (to - from) / n / wide, out = [];
    for (let i = 0; i < n; i++) {
      const kind = seq[i % seq.length], u = from + (i + 0.5) * wide * k; if (!kind || skip?.(i, n)) continue;
      const [x, z] = e.at(u, v); put(kind, x, z, e.yaw + turn, k, y); out.push({ x, z, u, k, i, kind }); if (sight) blocksSight(w, x, z, wide * k * 0.4, sight * k);
      if (heaps) for (const s of SIDES) if (R() < heaps) heap(...e.at(u + s * wide * k * 0.4, -0.5), 1, y);
    }
    if (ends) for (let i = 0; i <= n; i++) { const [x, z] = e.at(from + i * wide * k, v); if (once(x, z, 1)) put(ends, x, z, e.yaw + turn, k, y); }
    out.k = k; out.n = n; return out;
  }
  const size = (kind) => (NIGHT_RECORDS.halls[kind] ?? w.night.records[kind]).size;
  // Puts a model where it is painted: its foot at pixel (u, v), as large as it takes for its top to reach row `top`. y: the floor it stands on
  function stand(kind, u, v, { top, k = 1, yaw = 0, y = 0, solid: r = 0 } = {}) {
    const [x, z] = at.floor(u, v, y + base); if (top !== undefined) k = (at.height(x, z, top) - y - base) / size(kind)[1];
    put(kind, x, z, yaw, k, y); if (r) solid(x, z, r * k); return { x, z, k };
  }
  // The same from any distance: its foot at row v and the middle of it at column u, `off` metres in front of the eye. For what stands past the floor
  function afar(kind, u, v, off, { top, k = 1, yaw = 0, deep = 0 } = {}) {
    const [x, z] = at.away(u, off), y = at.height(x, z, v); if (top !== undefined) k = (at.height(x, z, top) - y) / size(kind)[1];
    put(kind, x, z, yaw, k, y - base - deep); return { x, y, z, k };
  }
  // Bays from one place to another, facing right as one goes from a to b. post: how thick their feet are, for whoever walks between them
  const line = (a, b) => edge({ a: b, b: a });
  function row(seq, a, b, { post = 0, ...more } = {}) {
    const e = line(a, b), out = bays(e, seq, { v: 0, ...more }), wide = size(seq.find(Boolean))[0] * out.k;
    if (post) for (let i = 0; i <= out.n; i++) { const u = (more.from ?? -e.L / 2) + i * wide; solid(...e.at(u), post); }
    return out;
  }
  // The tower of candles, from its foot at (u, v) to its highest flame at row top. arms: with its two long wings
  function spire(u, v, top, off, { arms = false, sink = 0 } = {}) {
    const [x, z] = at.away(u, off), y0 = at.height(x, z, v), k = (at.height(x, z, top) - y0) / (28.5 - sink), y = y0 - sink * k, yaw = -at.yaw;
    put('lampTower', x, z, yaw, k, y - base); far.push([x, z, 16 * k]); kit.add(cyl(8.6 * k, 9.6 * k, 50, 40), [0x0e1013, 0x2b2824], { p: [x, y - 24.6, z], tex: ['ashlar', 12] });
    if (arms) for (const s of SIDES) { put('lampFlank', x + s * 4.85 * k * cos(yaw), z - s * 4.85 * k * sin(yaw), yaw + (s > 0 ? 0 : PI), k, y - base); }
    return { x, y, z, k };
  }
  // A great candle or a crowd of them on the floor, with what has run from them
  const crowd = (x, z, n = 3, k = 1, y = 0) => { heap(x, z, 1.25 * k, y); for (let i = 1; i < n; i++) { const a = R(TAU), r = R(0.7, 1.5) * k; put(R() < 0.35 ? 'hallHeapBig' : 'hallHeap', x + sin(a) * r, z + cos(a) * r * 0.7, R(TAU), k * R(0.7, 1.15), y); } spill(x, z, 1.5 * k, y); };
  const flags = paving();
  function ground(dress) {
    ways(w.lay);
    const loops = outlines(w.lay), { edges } = boundary(loops), polys = P.map((p, i) => loops[i].map(([x, z]) => [x, p.y, z]));
    for (const b of B) for (const [t0, t1, y0, y1] of b.parts) {
      const [x, z] = b.d, side = (t, f) => [b.A[0] + x * t + z * f, b.A[1] + z * t - x * f], mid = side((t0 + t1) / 2, 0);
      if (abs(y1 - y0) < 0.01) { const a = max(b.s0 - 1.2, t0 - (t0 <= b.s0 + 0.01 ? 1.2 : 0)), q = t1 + (t1 >= b.s1 - 0.01 ? 1.2 : 0); polys.push([side(a, b.w), side(q, b.w), side(q, -b.w), side(a, -b.w)].map(([X, Z]) => [X, y0, Z])); continue; }
      // the stairs: whole flights one after the other, always of the same shape
      const up = y1 > y0, rise = abs(y1 - y0), k = b.w / 3, n = max(1, round(rise / (1.6 * k))), low = min(y0, y1), yaw = atan2(x, z) + (up ? PI : 0), was = base; base = 0;
      for (let i = 0; i < n; i++) { const t = up ? t0 + ((t1 - t0) * i) / n : t1 - ((t1 - t0) * i) / n, q = side(t, 0); put('hallSteps', q[0], q[1], yaw, k, low + (rise * i) / n); const m = side(up ? t + (t1 - t0) / n / 2 : t - (t1 - t0) / n / 2, 0); block(m[0], low + (rise * i) / n - 8.02, m[1], 2 * b.w + 0.9 * k, 16, (t1 - t0) / n + 0.02, [0x12100f, 0x4a423a], atan2(x, z)); }
      base = was; b.mid = mid;
    }
    const floor = add(new T.Mesh(slabs(polys), flags)); floor.receiveShadow = true; floor.name = 'flags';
    for (const q of edges) {
      const b = q.owner >= P.length ? B[q.owner - P.length] : null, way = (e) => (abs(e.way) < 0.6 ? 'south' : abs(e.way) > 2.5 ? 'north' : e.way > 0 ? 'east' : 'west');
      if (!b) { base = P[q.owner].y; const e = edge(q); dress(e, P[q.owner], way(e)); continue; }
      const along = ([x, z]) => (x - b.A[0]) * b.d[0] + (z - b.A[1]) * b.d[1], ta = along(q.a), tb = along(q.b), on = (t) => { const f = (t - ta) / (tb - ta); return [q.a[0] + (q.b[0] - q.a[0]) * f, q.a[1] + (q.b[1] - q.a[1]) * f]; };
      for (const [t0, t1, y0, y1] of b.parts) { // the stairs bring their own balustrades
        const lo = max(t0, min(ta, tb)), hi = min(t1, max(ta, tb)); if (abs(y1 - y0) > 0.01 || hi - lo < 0.5) continue;
        base = y0; const e = edge({ a: on(ta < tb ? lo : hi), b: on(ta < tb ? hi : lo), owner: q.owner }); e.bridge = b; dress(e, undefined, way(e));
      }
    }
    base = 0;
  }
  function finish() {
    if (decks.length) { const m = add(new T.Mesh(slabs(decks), flags)); m.receiveShadow = true; }
    const splash = [0, 1].map((i) => { if (!spills[i].length) return null; const c = paint(512); c.translate(256, 256); c.scale(120, 120); tallow(c, rng(41 + i * 7), 0, 0, 1.0); tallow(c, rng(51 + i * 9), 0.75 - i * 1.3, 0.62, 0.5); tallow(c, rng(61 + i), -0.8 + i * 0.4, -0.7, 0.36); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(214,203,180,.5)'; c.fillRect(-3, -3, 6, 6); const m = lit(stone(c, 0.9, true), 'hall rings'); m.polygonOffsetFactor = -2; mats.push(m); return m; });
    spills.forEach((L, i) => { if (!L.length) return; const m = new T.InstancedMesh(new T.PlaneGeometry(4.27, 4.27).rotateX(-H), splash[i], L.length), M = new T.Matrix4(), Q = new T.Quaternion(), up = new T.Vector3(0, 1, 0); L.forEach(([x, z, a, k, y], j) => m.setMatrixAt(j, M.compose(new T.Vector3(x, y + 0.03 + j * 0.0004, z), Q.setFromAxisAngle(up, a), new T.Vector3(k, 1, k)))); m.receiveShadow = true; add(m); });
    for (const k of [kit, iron]) if (k.n) { const m = add(new T.Mesh(k.build(), propMat())); m.castShadow = m.receiveShadow = true; }
    // Its hundreds of flames light the tower as it is painted. Added to the rest they would bleach it.
    w.near = (flames) => flames.filter(([x, , z]) => !far.some(([X, Z, r]) => hypot(x - X, z - Z) < r)).map(([x, y, z, s]) => [x, y, z, s * 0.5]);
  }
  const deckTop = (y, x0, z0, x1, z1) => deck(y, [x0, z0], [x1, z0], [x1, z1], [x0, z1]);
  return { w, P, B, R, at, size, stand, afar, line, row, spire, crowd, bays, lamp, halo, smoke, get base() { return base; }, set base(y) { base = y; }, deck, edge, deckTop, put, add, block, solid, medal, spill, heap, corona, slack, fire, cauldron, tower, ruin, rail, wall, raised, skirt, pier, ground, finish, glow, iron, kit, dispose() { for (const m of mats) { m.map?.dispose(); m.normalMap?.dispose(); m.dispose(); } } };
}


// The porch in front of every hall is a small floor with a balustrade round it.
export const porch = (c, e, p) => p === c.P[0] && (c.rail(e, { wax: 0.45 }), true);
let rope; export const cordage = () => { rope ??= new T.MeshStandardMaterial({ color: 0x3a322b, roughness: 0.95 }); rope.userData.keep = true; return rope; };
// a channel in the floor between kerbs of stone, full of wax on its way to the moulds
export function channel(c, x, a, b) {
  const z = (a + b) / 2, L = abs(a - b); c.add(c.glow.sheet(x, 0.035, z, 1.05, L)); for (const s of SIDES) c.block(x + s * 0.68, 0.07, z, 0.34, 0.2, L + 0.6, PALE); for (const e of [a, b]) c.block(x, 0.07, e, 1.5, 0.2, 0.34, PALE);
  for (let q = b + 1.5; q < a; q += 4) c.w.glints.push([x, 0.5, q, 0.8, 0, 0xffa040]);
}

