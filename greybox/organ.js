// What The Choir Stair is made of, as grey masses: ranks of organ pipes, ruby windows, oak bell frames, banks of choir stalls with a hollow
// under them, brass wind ducts and lilac trees. Drawn after the paintings and prop sheets of plans/04-choir-stair. organ(k) takes the kit of a level
// (kit.js) and gives these back. In every one of them u runs along the front and v comes forward out of it.
import { C } from './kit.js';

const { PI, cos, sin, max, min, round, abs, hypot } = Math;
export const S = { silver: 0xaab3c2, dull: 0x7f8796, brass: 0xb08f5e, gold: 0xc9a35e, oak: 0x6b5646, dark: 0x4a4048, ruby: 0xb02a40, rose: 0xe0566a, lilac: 0x9a83b4, bloom: 0xb7a0cc, page: 0xd8cdb4, cover: 0x3b4256 };
export const DEEP = -48; // under the clouds

export function organ(k) {
  const { piece, world, chance, add, mul, dir, mix, dist, xyz, onPath, room, free, corbel } = k;
  const frame = (p, angle) => (u, v = 0) => world({ ...p, angle }, { x: u, y: v });
  const at3 = (f, u, y, v = 0) => { const p = f(u, v); return [p.x, y, p.y]; };
  const steepest = (h, e) => h * (1 - 0.42 * abs(e) ** 1.5); // the outline of a pointed window: e from -1 to 1

  // a finished hall makes a thing in its own way: k.craft holds what it has for a name (js/halls/choir/dress.js). Here everything is grey
  const own = (name, grey) => (...a) => k.craft?.[name]?.(...a) ?? grey(...a);

  /* ---------- parts, drawn into a piece that is already there ---------- */
  const pipe = own('pipe', (q, f, angle, u, v, r, y, h, tint = S.silver) => { const p = f(u, v); q.drum(p, r * 0.4, y, h * 0.1, tint, 6, r).drum(p, r, y + h * 0.1, h * 0.9, tint, 6); if (r > 0.24) q.box(f(u, v + r * 0.84), r * 0.9, r * 0.16, y + h * 0.13, r * 1.3, C.dark, angle); });
  // a rank of pipes from u0 to u1. tall(t) is their height, t from 0 to 1. Oak below and a rail across them hold it together
  const rank = own('rank', (q, f, angle, u0, u1, v, r, y, tall, { foot = 1.2, tint } = {}) => {
    const n = max(1, round((u1 - u0) / (r * 2.06))), w = (u1 - u0) / n; q.box(f((u0 + u1) / 2, v), u1 - u0, r * 2.4, y - foot, foot + 0.05, S.oak, angle);
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, h = tall(t); pipe(q, f, angle, u0 + (i + 0.5) * w, v, w * 0.485, y, h, tint ?? (chance(u0 + i, h) < 0.12 ? S.dull : S.silver)); }
    const low = min(tall(0), tall(1), tall(0.5)); q.box(f((u0 + u1) / 2, v), u1 - u0, r * 2.5, y + low * 0.55, r * 0.5, S.brass, angle);
  });
  // ruby glass in a pointed frame, in front of whatever wall is at v
  const glass = own('glass', (q, f, angle, u, v, w, y, h, { rose = true, blind } = {}) => {
    const n = max(4, round(w / 0.7)), s = w / n; for (let i = 0; i < n; i++) { const e = ((i + 0.5) / n) * 2 - 1; q.box(f(u + (e * w) / 2, v + 0.12), s + 0.02, 0.3, y, steepest(h, e), blind ? C.dark : i % 2 ? S.ruby : 0xc23a50, angle, !blind); }
    const m = 5, side_ = (s) => Array.from({ length: m + 1 }, (_, i) => { const e = 1 - i / m; return at3(f, u + (s * e * w) / 2, y + steepest(h, e), v + 0.3); });
    for (const s of [-1, 1]) { const L = side_(s); q.bar(at3(f, u + (s * w) / 2, y - 0.2, v + 0.3), L[0], w * 0.07 + 0.12, C.pale); L.forEach((p, i) => i && q.bar(L[i - 1], p, w * 0.07 + 0.12, C.pale)); }
    q.box(f(u, v + 0.3), w + 0.7, 0.8, y - 0.5, 0.5, C.pale, angle);
    if (w > 2.4) for (const e of w > 5 ? [-0.5, 0, 0.5] : [0]) q.box(f(u + (e * w) / 2, v + 0.34), 0.16, 0.2, y, steepest(h, e) * (rose ? 0.5 : 0.95), C.stone, angle);
    if (rose) wheelOf(q, f, u, v + 0.34, y + h * 0.66, w * 0.33, false);
  });
  // the tracery of a rose, over its own red glass if there is none behind it
  const wheelOf = own('wheelOf', (q, f, u, v, y, r, lit = true, tint = C.stone) => {
    const o = (a, R) => at3(f, u + cos(a) * R, y + sin(a) * R, v), n = r > 3 ? 16 : 12, w = max(0.14, r * 0.07);
    if (lit) { const m = max(6, round(r * 1.4)); for (let i = 0; i < m; i++) { const x = ((i + 0.5) / m) * 2 - 1, d = Math.sqrt(1 - x * x) * r; q.bar(at3(f, u + x * r, y - d, v - 0.3), at3(f, u + x * r, y + d, v - 0.3), (2 * r) / m + 0.02, i % 2 ? S.ruby : 0xc23a50, 0.3, true); } }
    for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, b = ((i + 1) / n) * 2 * PI; q.bar(o(a, r), o(b, r), w * 1.4, C.pale); q.bar(o(a, r * 0.34), o(b, r * 0.34), w, S.gold); if (i % 2 === 0) q.bar(o(a, r * 0.34), o(a, r), w * 0.8, tint); }
    q.drum(f(u, v), r * 0.14, y - r * 0.12, r * 0.24, S.rose, 6, r * 0.14, true);
  });
  const gable = own('gable', (q, f, u, v, w, d, y, rise, tint = C.stone) => q.hull([at3(f, u - w / 2, y, v + d / 2), at3(f, u + w / 2, y, v + d / 2), at3(f, u, y + rise, v + d / 2)], [at3(f, u - w / 2, y, v - d / 2), at3(f, u + w / 2, y, v - d / 2), at3(f, u, y + rise, v - d / 2)], tint));
  const pinnacle = own('pinnacle', (q, p, w, y0, y1, angle = 0, tip = w * 2.6) => { q.box(p, w, w, y0, y1 - y0, C.stone, angle).box(p, w * 1.25, w * 1.25, y1 - w * 0.4, w * 0.4, C.pale, angle).drum(p, w * 0.62, y1, tip, C.dark, 4, 0.04); });
  const flyer = own('flyer', (q, a, b, w = 1) => { const [x0, y0, z0] = a, [x1, y1, z1] = b, L = [[0, 0], [0.3, 0.5], [0.65, 0.85], [1, 1]].map(([t, s]) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * s, z0 + (z1 - z0) * t]); L.forEach((p, i) => i && q.bar(L[i - 1], p, w, C.stone, w * 1.4)); });
  // a fat brass duct through a line of places [x, y, z], with a collar at every joint
  const duct = own('duct', (points, r, tint = S.brass, q = piece('wind duct')) => { points.forEach((p, i) => { if (!i) return; const o = points[i - 1], d = p.map((x, j) => x - o[j]), l = hypot(...d), e = d.map((x) => (x / l) * r * 0.35); q.bar(o.map((x, j) => x - e[j]), p.map((x, j) => x + e[j]), r * 1.5, tint, r * 1.5); q.bar(o.map((x, j) => x - e[j]), p.map((x, j) => x + e[j]), r * 1.95, tint, r * 0.95); q.bar(o.map((x, j) => x - e[j]), p.map((x, j) => x + e[j]), r * 0.95, tint, r * 1.95); const m = o.map((x, j) => (x + p[j]) / 2); q.bar(m.map((x, j) => x - e[j] * 0.6), m.map((x, j) => x + e[j] * 0.6), r * 2.3, S.gold, r * 2.3); }); return q; });
  const blob = (q, p, r, y, tint) => q.drum(p, r * 0.45, y, r * 0.6, tint, 6, r).drum(p, r, y + r * 0.6, r * 0.8, tint, 6, r * 0.3);

  /* ---------- whole things ---------- */
  // A great organ front, p in the middle of its foot: two towers of pipes, flats that fall away from them, a gabled door of red glass, a rose
  // over it, and buttresses on both sides. d: how deep the church behind it is
  const front = (p, w, h, y, { angle = 0, base = DEEP, door = true, rose = true, wings = true, d = 12, big = w * 0.022, flyers = true, name = 'organ front' } = {}) => {
    const f = frame(p, angle), q = piece(name), H = y + h;
    q.box(f(0, -d / 2), w * 0.44, d, base, H - base, C.stone, angle); gable(q, f, 0, -d / 2, w * 0.46, d, H, h * 0.2);
    for (const s of [-1, 1]) {
      if (wings) { q.box(f(s * w * 0.33, -d / 2 - 0.6), w * 0.24, d - 1.2, base, y + h * 0.56 - base, C.stone, angle); glass(q, f, angle, s * w * 0.4, -1.2, w * 0.055, y + h * 0.05, h * 0.2, { rose: false }); }
      // the tower: a waist of oak, brass above and below, five great pipes
      const t = s * w * 0.185, r = big, ty = y + h * 0.3, th = h * 0.6; q.box(f(t, 0.7), r * 1.9, r * 1.9, base, y + h * 0.18 - base + 0.1, C.stone, angle).box(f(t, 0.7), r * 2.5, r * 2.5, y + h * 0.172, h * 0.014, C.pale, angle); q.drum(f(t, 0.7), r * 1.2, y + h * 0.18, h * 0.1, S.oak, 8, r * 3.6).drum(f(t, 0.7), r * 3.9, y + h * 0.28, h * 0.025, S.brass, 8);
      for (const [u, v, l] of [[0, r * 2, 1], [-1.9, 1, 0.97], [1.9, 1, 0.97], [-2.4, -r, 0.94], [2.4, -r, 0.94]]) pipe(q, f, angle, t + u * r, 0.7 + v, r, ty, th * l);
      q.drum(f(t, 0.7), r * 3.7, ty + th * 0.86, h * 0.022, S.brass, 8);
      pinnacle(q, f(s * w * 0.225, -1), w * 0.035, y + h * 0.7, y + h * 1.06, angle);
      // flats, out from the tower and in towards the middle
      rank(q, f, angle, ...(s > 0 ? [t + r * 3.6, w * 0.44] : [-w * 0.44, t - r * 3.6]), 0.5, big * 0.6, y + h * 0.24, (u) => h * (0.42 - 0.24 * (s > 0 ? u : 1 - u)), { foot: h * 0.1 });
      rank(q, f, angle, ...(s > 0 ? [w * 0.055, t - r * 3.4] : [t + r * 3.4, -w * 0.055]), 0.5, big * 0.55, y + h * 0.42, (u) => h * (0.16 + 0.16 * (s > 0 ? u : 1 - u)), { foot: h * 0.07 });
      if (flyers) { const A = f(s * w * 0.56, -d * 0.4), B = f(s * w * 0.72, -d * 0.4), a = w * 0.035; pinnacle(q, A, a * 1.3, base, y + h * 0.66, angle); pinnacle(q, B, a * 1.15, base, y + h * 0.42, angle); flyer(q, [A.x, y + h * 0.44, A.y], at3(f, s * w * 0.4, y + h * 0.53, -d * 0.4), a * 0.7); flyer(q, [A.x, y + h * 0.6, A.y], at3(f, s * w * 0.215, y + h * 0.8, -d * 0.4), a * 0.7); flyer(q, [B.x, y + h * 0.26, B.y], [A.x, y + h * 0.4, A.y], a * 0.7); }
    }
    // the shortest rank over the door
    rank(q, f, angle, -w * 0.05, w * 0.05, 0.9, big * 0.7, y + h * 0.44, (u) => h * (0.3 - 0.16 * abs(u - 0.5)), { foot: h * 0.07 });
    if (door) { const g = w * 0.16, gh = h * 0.3; q.box(f(0, 0.4), g, 2, y - 2, gh + 2, C.stone, angle); gable(q, f, 0, 0.5, g * 1.15, 2, y + gh, h * 0.14, C.pale); glass(q, f, angle, 0, 1.4, g * 0.62, y + 0.3, gh * 1.02); for (const s of [-1, 1]) pinnacle(q, f(s * g * 0.62, 1), w * 0.018, y - 2, y + h * 0.36, angle); for (const s of [-1, 1]) q.drum(f(s * g * 0.62, 2.1), w * 0.007, y + h * 0.1, h * 0.08, C.pale, 6, 0.1).box(f(s * g * 0.62, 1.9), w * 0.02, 1.2, y - 2, h * 0.1 + 2, C.stone, angle); }
    if (rose) wheelOf(q, f, 0, 0.35, y + h * 0.87, w * 0.085, true);
    return q;
  };
  // A small organ in a case of its own, to stand beside a stair or against a wall
  const case_ = (p, w, h, y, { angle = 0, base = y - 6, d = 2.6, peak = 0.5, console = false } = {}) => {
    const f = frame(p, angle), q = piece('organ case'); q.box(p, w, d, base, y + h * 0.34 - base, S.oak, angle).box(f(0, 0.1), w + 0.5, d + 0.5, y + h * 0.34, 0.35, S.brass, angle).box(f(0, -d * 0.35), w * 0.94, d * 0.3, y + h * 0.34, h * 0.42, S.dark, angle);
    for (const u of [-0.32, 0, 0.32]) q.box(f(u * w, d / 2 + 0.06), w * 0.2, 0.12, y + h * 0.06, h * 0.2, S.dark, angle);
    const r = max(0.2, w * 0.045); for (const [a, b, fn] of [[-0.48, -0.2, (t) => 0.4 + 0.2 * t], [-0.18, 0.18, (t) => 0.66 - 0.28 * abs(t - peak)], [0.2, 0.48, (t) => 0.6 - 0.2 * t]]) rank(q, f, angle, a * w, b * w, d * 0.12, r, y + h * 0.34 + 0.3, (t) => h * fn(t), { foot: 0.3 });
    if (console) { q.box(f(0, d / 2 + 0.7), 2.4, 1.2, y, 1.1, S.oak, angle).box(f(0, d / 2 + 1), 2, 0.7, y + 1.1, 0.12, C.pale, angle).box(f(0, d / 2 + 2.1), 1.8, 0.6, y, 0.6, S.oak, angle); }
    return q;
  };
  // A wall with a ruby window, or what is left of it. worn: how much of its top is gone, 0 to 1
  const window_ = own('window', (p, w, h, y, { angle = 0, base = DEEP, worn = 0.4, d = 2.2, gw = min(w * 0.55, h * 0.34), sill = h * 0.16, name = 'ruby wall', pins = true } = {}) => {
    const f = frame(p, angle), q = piece(name), n = max(5, round(w / 1.6)), gh = h * 0.72;
    for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n - 0.5) * w, e = abs(u) / (gw / 2 + 1), keep = e < 1.15 ? sill + gh * 1.12 + (1 - min(1, e)) * h * 0.1 : h * (0.98 - worn * (0.25 + 0.75 * chance(p.x + i, p.y, 3)) * min(1, (abs(u) - gw / 2) / (w / 2 - gw / 2 + 0.01) + 0.25)); q.box(f(u), w / n + 0.02, d, base, y + max(3, keep) - base, C.stone, angle); }
    glass(q, f, angle, 0, d / 2, gw, y + sill, gh); if (pins) for (const s of [-1, 1]) pinnacle(q, f(s * (gw / 2 + 1), 0.5), 1.2, base, y + h * (chance(p.x, p.y + s) < 0.3 ? 0.7 : 0.98), angle);
    return q;
  });
  // An oak frame with its bell. The player strikes it, so its brass is the brightest thing near the floor
  const bellFrame = own('bellFrame', (p, y, h = 8.5, { angle = 0, w = h * 0.5, far = false } = {}) => {
    const f = frame(p, angle), q = piece('bell frame'), t = h * 0.055, d = w * 0.8; q.box(p, w, w * 0.96, y, h * 0.06, S.oak, angle);
    for (const s of [-1, 1]) for (const v of [-1, 1]) q.bar(at3(f, s * w * 0.44, y + h * 0.05, v * d * 0.5), at3(f, s * w * 0.34, y + h * 0.86, v * d * 0.36), t * 1.3, S.oak);
    for (const [e, z] of [[0.3, 0.42], [0.84, 0.35]]) { for (const v of [-1, 1]) q.bar(at3(f, -w * z, y + h * e, v * d * z * 1.05), at3(f, w * z, y + h * e, v * d * z * 1.05), t, S.oak); for (const s of [-1, 1]) q.bar(at3(f, s * w * z, y + h * e, -d * z * 1.05), at3(f, s * w * z, y + h * e, d * z * 1.05), t, S.oak); }
    for (const v of [-1, 1]) for (const s of [-1, 1]) q.bar(at3(f, s * w * 0.42, y + h * 0.06, v * d * 0.46), at3(f, 0, y + h * 0.3, v * d * 0.45), t * 0.8, S.dark);
    q.box(f(0), w * 0.86, d * 0.9, y + h * 0.86, h * 0.035, S.oak, angle); for (const s of [-1, 1]) q.bar(at3(f, s * w * 0.36, y + h * 0.88), at3(f, 0, y + h, 0), t, S.gold); q.bar(at3(f, -w * 0.36, y + h * 0.82), at3(f, w * 0.36, y + h * 0.82), t * 1.2, S.dark);
    const r = h * 0.13, b = y + h * 0.48; q.drum(p, r, b, h * 0.05, S.gold, 12, r * 0.8).drum(p, r * 0.8, b + h * 0.05, h * 0.15, S.gold, 12, r * 0.55).drum(p, r * 0.55, b + h * 0.2, h * 0.05, S.gold, 12, r * 0.2).bar([p.x, b + h * 0.24, p.y], [p.x, y + h * 0.83, p.y], t * 0.6, C.dark).drum(p, r * 0.18, b - h * 0.035, h * 0.06, C.dark, 6);
    return q;
  });
  // A bank of choir stalls: level rows, each higher than the one before it, on an arcade with a dark hollow behind. w along the front, d deep
  const bank = own('bank', (p, w, d, y, h, { angle = 0, rows = 3, aisle = w > 9, first = min(1.7, h * 0.4), backs = true } = {}) => {
    const f = frame(p, angle), q = piece('stall bank'), step = (h - first) / max(1, rows - 1), dd = d / rows, half = aisle ? [[-w / 2 + 0.3, -0.9], [0.9, w / 2 - 0.3]] : [[-w / 2 + 0.3, w / 2 - 0.3]];
    for (let i = 0; i < rows; i++) {
      const Y = y + first + i * step, v = d / 2 - (i + 0.5) * dd; q.box(f(0, v), w, dd + 0.02, Y - 0.25, 0.25, S.oak, angle); q.box(f(0, v - dd * (i ? 0 : 0.3)), w - 0.5, dd * (i ? 1 : 0.4), y, Y - 0.25 - y, S.dark, angle);
      for (const [a, b] of half) { const m = (a + b) / 2, l = b - a; q.box(f(m, v - dd * 0.1), l, 0.6, Y + 0.42, 0.13, C.wood, angle).box(f(m, v - dd * 0.1 - 0.36), l, 0.14, Y, backs ? 1.25 : 0.9, S.oak, angle).box(f(m, v - dd * 0.1), l - 0.4, 0.4, Y, 0.42, S.dark, angle); for (const u of [a + 0.1, b - 0.1]) q.box(f(u, v - dd * 0.1), 0.18, 0.9, Y, 1.2, S.dark, angle); }
      if (aisle && i) q.box(f(0, v + dd / 2 + 0.25), 1.7, 0.5, Y - step, step / 2, C.stone, angle);
    }
    const n = max(2, round(w / 2.8)); for (let i = 0; i <= n; i++) { const u = (i / n - 0.5) * (w - 0.4); q.box(f(u, d / 2 - 0.2), 0.32, 0.32, y, first + 0.95, S.oak, angle); if (i < n) { const e = ((i + 1) / n - 0.5) * (w - 0.4), m = (u + e) / 2; q.bar(at3(f, u, y + first * 0.55, d / 2 - 0.2), at3(f, m, y + first - 0.3, d / 2 - 0.2), 0.2, S.oak); q.bar(at3(f, m, y + first - 0.3, d / 2 - 0.2), at3(f, e, y + first * 0.55, d / 2 - 0.2), 0.2, S.oak); } }
    q.box(f(0, d / 2 - 0.2), w - 0.2, 0.26, y + first + 0.8, 0.16, S.brass, angle); for (const s of [-1, 1]) q.box(f(s * (w / 2 - 0.1), -d * 0.1), 0.2, d * 0.7, y, first + step * 0.6, S.oak, angle);
    return q;
  });
  // Lilac: a crooked trunk and clouds of blossom, in a stone planter or straight out of the rock
  const tree = own('tree', (p, y, h = 5, { planter = true, r = h * 0.3 } = {}) => {
    const q = piece('lilac'), a = chance(p.x, p.y) * 360, u = dir(a), o = (k_, e) => add(p, mul(dir(a + e), k_ * r)), g = planter ? 0.75 : -0.3; if (planter) q.box(p, 1.9, 1.9, y, 0.72, C.pale, a % 40).box(p, 2.1, 2.1, y + 0.62, 0.14, C.stone, a % 40);
    const m = add(p, mul(u, r * 0.3)); q.bar([p.x, y + g - 0.3, p.y], [m.x, y + h * 0.42, m.y], h * 0.055, S.dark).bar([m.x, y + h * 0.4, m.y], [p.x, y + h * 0.7, p.y], h * 0.045, S.dark);
    for (const [e, z, l, s, t] of [[0, 0, 0.62, 0.8, S.bloom], [30, 0.75, 0.5, 0.62, S.lilac], [155, 0.8, 0.46, 0.66, S.lilac], [265, 0.72, 0.52, 0.58, S.bloom]]) { const c = o(z, e); q.bar([m.x, y + h * 0.4, m.y], [c.x, y + h * (l + 0.06), c.y], h * 0.025, S.dark); blob(q, c, r * s, y + h * l, t); }
    return q;
  });
  // A censer on a chain from an arm that leans out over the clouds
  const censer = own('censer', (id, p, { h = 7, drop = 3.4, reach = 2.6 } = {}) => {
    const e = k.edge(id, p), t = k.unit(k.sub(p, e)), o = add(e, mul(t, 1)); if (!free(o, 0.5)) return; const y = k.level(id); corbel(e, o, y - 0.02, 1.2); const q = piece('censer'), a = add(o, mul(t, reach));
    q.box(o, 0.6, 0.6, y - 1, h + 1, C.stone).bar(xyz(o, y + h - 0.3), xyz(a, y + h - 0.1), 0.3, C.dark).bar(xyz(o, y + h * 0.7), xyz(mix(o, a, 0.6), y + h - 0.2), 0.2, C.dark).bar(xyz(a, y + h - 0.1), xyz(a, y + h - drop + 0.9), 0.1, C.metal).drum(a, 0.2, y + h - drop, 0.4, S.gold, 8, 0.6).drum(a, 0.6, y + h - drop + 0.4, 0.55, S.gold, 8, 0.12);
  });
  // A white arch that stands free across a way, cracked, with one shoulder gone
  const arch = own('arch', (id, s, { h = 6.4, w = 1.3, broken = true } = {}) => {
    const c = room(id), y = c.heightAt(onPath(c, s)), a = Math.atan2(c.forward.y, c.forward.x) * (180 / PI), k_ = c.item.width / 2 + w / 2 + 0.3, L = onPath(c, s, -k_), R = onPath(c, s, k_); if (!free(L, w * 0.55) || !free(R, w * 0.55)) return;
    const q = piece('white arch'); for (const [p, e] of [[L, -1], [R, 1]]) { corbel(onPath(c, s, (e * c.item.width) / 2), p, y - 0.1, w * 1.2); q.box(p, w, w, y - 3, 3 + h * 0.52, C.pale, a).box(p, w * 1.25, w * 1.25, y, 0.6, C.stone, a).box(p, w * 1.25, w * 1.25, y + h * 0.5, 0.35, S.brass, a); }
    const P = (t) => { const e = t < 0.5 ? t * 2 : 2 - t * 2, m = mix(L, R, t); return [m.x, y + h * 0.54 + h * 0.46 * e ** 0.6, m.y]; }, n = 10, cut = broken ? 6 + round(chance(L.x, L.y) * 2) : n; for (let i = 0; i < n; i++) if (i < cut || i > 8) q.bar(P(i / n), P((i + 1) / n), w * 0.85, C.pale, w * 0.7);
  });
  // Petals of thin brass laid into a floor, as in the painting of the upper court
  const petals = own('petals', (p, r, y, n = 8) => { for (let i = 0; i < n; i++) k.band(add(p, mul(dir((i * 360) / n), r / 2)), r / 2, 0.12, y + 0.05, S.brass); k.band(p, r, 0.2, y + 0.05, S.brass); k.band(p, r * 0.22, 0.14, y + 0.055, S.brass); });
  // two lines of brass that run up a way beside each other
  const runner = (id, { w = 0.18, d = [-1.6, 1.6], tint = S.brass } = {}) => { const c = room(id), cut = [c.entry, c.s0, c.s0 + c.flight, c.leave]; for (let i = 1; i < 4; i++) { const [a, b] = [cut[i - 1], cut[i]]; if (b - a < 0.1) continue; if (i === 2 && c.rise) { const n = round(abs(c.rise) / 0.17); for (let j = 0; j < n; j++) for (const e of d) { const s = a + ((b - a) * (j + 0.5)) / n, half_ = abs(c.rise) / n / 2, y = c.heightAt(onPath(c, s)) + half_, [p, q] = [a + ((b - a) * j) / n, a + ((b - a) * (j + 1)) / n], [f, g] = c.rise > 0 ? [p - 0.03, q] : [q + 0.03, p]; if (w > 1) k.riser(onPath(c, f, e), onPath(c, g, e), w, y - half_ * 2, y + 0.065, tint); k.line(onPath(c, a + ((b - a) * j) / n + 0.02, e), onPath(c, a + ((b - a) * (j + 1)) / n - 0.02, e), w, y, tint); } } else for (const e of d) k.line(onPath(c, a, e), onPath(c, b, e), w, c.heightAt(onPath(c, (a + b) / 2)), tint); } };
  // A balcony of oak high on a wall, with bells: brackets below, posts and a beam above. The wall is behind it, at v = 0
  const balcony = (q, f, angle, u, y, w = 5, n = 2) => { q.box(f(u, 1), w, 2.2, y, 0.3, S.oak, angle).box(f(u, 2), w, 0.16, y + 1, 0.18, S.oak, angle); for (let i = 0; i <= 5; i++) q.box(f(u + (i / 5 - 0.5) * (w - 0.2), 2), 0.16, 0.16, y, 1.1, S.oak, angle); for (const s of [-1, 0, 1]) q.bar(at3(f, u + s * w * 0.4, y - 1.8, 0), at3(f, u + s * w * 0.4, y, 1.8), 0.26, S.oak); for (const s of [-1, 1]) q.box(f(u + s * (w / 2 - 0.2), 1.6), 0.26, 0.26, y, 4, S.oak, angle).bar(at3(f, u + s * (w / 2 - 0.2), y + 3.9, 0), at3(f, u + s * (w / 2 - 0.2), y + 3.9, 1.8), 0.24, S.oak); q.bar(at3(f, u - w / 2, y + 3.9, 1.6), at3(f, u + w / 2, y + 3.9, 1.6), 0.3, S.oak); for (let i = 0; i < n; i++) { const x = u + ((i + 0.5) / n - 0.5) * (w - 0.6), p = f(x, 1.6); q.drum(p, 0.62, y + 2.1, 0.9, S.gold, 10, 0.3).bar(at3(f, x, y + 2.9, 1.6), at3(f, x, y + 3.9, 1.6), 0.1, C.dark); } };
  // the timber works of an organ: posts, braces, rods and gears
  const works = (p, w, d, h, y, { angle = 0, base = DEEP, seed = 1 } = {}) => { const f = frame(p, angle), q = piece('timber works'); for (const s of [-1, 1]) for (const v of [-1, 1]) q.box(f(s * w * 0.46, v * d * 0.42), 0.9, 0.9, base, y + h - base, S.oak, angle); for (let e = 0; e < 4; e++) { const Y = y + h * (e / 3.2) - 0.5; for (const v of [-1, 1]) { q.box(f(0, v * d * 0.42), w, 0.6, Y, 0.7, S.oak, angle); if (e < 3) q.bar(at3(f, (e % 2 ? -1 : 1) * w * 0.44, Y, v * d * 0.42), at3(f, (e % 2 ? 1 : -1) * w * 0.1, Y + h * 0.3, v * d * 0.42), 0.4, S.dark); } for (const s of [-1, 1]) q.box(f(s * w * 0.46, 0), 0.6, d, Y, 0.7, S.oak, angle); }
    for (let i = 0; i < 7; i++) q.bar(at3(f, (i / 6 - 0.5) * w * 0.7, y - 0.3, 0), at3(f, (i / 6 - 0.5) * w * 0.7 + 0.4, y + h * 0.94, 0), 0.14, C.metal); q.box(f(0, 0), w * 0.9, 0.5, y + h * 0.9, 0.5, S.oak, angle).box(f(0, 0), w * 0.9, 0.5, y - 0.6, 0.5, S.oak, angle);
    const gear = (u, Y, r, v) => { const n = 12, o = (i, R) => at3(f, u + cos((i / n) * 2 * PI) * R, Y + sin((i / n) * 2 * PI) * R, v); for (let i = 0; i < n; i++) { q.bar(o(i, r), o(i + 1, r), r * 0.18, C.metal); q.bar(o(i, r), o(i, r * 1.16), r * 0.14, C.metal); if (i % 3 === 0) q.bar(o(i, 0), o(i, r), r * 0.12, C.metal); } q.bar(at3(f, u, Y, v - 0.6), at3(f, u, Y, v + 0.6), r * 0.3, C.dark); }; gear(-w * 0.2, y + h * 0.28 - 0.4, h * 0.13, d * 0.42); gear(w * 0.1, y + h * 0.5, h * 0.09, d * 0.42); return q; };
  // a mass of rock that goes down into the clouds, wide at the top
  const rock = own('rock', (p, r, y, base = DEEP) => piece('rock').drum(p, r * 0.3, base, (y - base) * 0.6, C.dark, 8, r * 0.7).drum(p, r * 0.7, base + (y - base) * 0.6, (y - base) * 0.4, C.dark, 8, r));
  // A broken apse out of reach: a floor on rock, five sides of ruined wall with ruby windows, a dais and a seat, and ranks of pipes at the back of it.
  // It opens along `angle` + 90, towards v
  const apse = (p, r, y, h, { angle = 0, seat = 'throne', pipes = true, open = 0 } = {}) => {
    const f = frame(p, angle); rock(p, r * 1.12, y - 2.6); piece('aisle').drum(p, r * 1.1, y - 1.2, 1.2, C.stone, 10).drum(p, r * 1.02, y - 2.8, 1.6, C.pale, 10); k.craft?.petals?.(p, min(14, r * 0.78), y + 0.02);
    // on its open side a rail, and brackets under the slab
    if (k.craft?.rail) { const e = (a) => f(cos((a * PI) / 180) * r * 1.05, sin((a * PI) / 180) * r * 1.05); for (const [a, b] of [[-4, 20], [20, 44], [44, 68], [112, 136], [136, 160], [160, 184]]) k.craft.rail(e(a), e(b), y, p); const b_ = piece('aisle'); for (let a = 10; a < 180; a += 20) { const o = e(a); b_.box(o, 1, 1.6, y - 5.4, 4.3, C.stone, angle + a + 90).box(o, 1.3, 2, y - 1.5, 0.5, C.pale, angle + a + 90); } }
    for (let i = 0; i < 5; i++) { if (i === open - 1) continue; const a = -170 + i * 40, o = f(cos((a * PI) / 180) * r, sin((a * PI) / 180) * r), H = h * [0.62, 0.8, 1, 0.86, 0.55][i]; window_(o, r * 0.71, H, y, { angle: angle + a + 90, base: y - 6, worn: i === 0 || i === 4 ? 0.85 : 0.45, pins: i === 2, d: 1.6 }); }
    if (pipes) for (const s of [-1, 1]) { const o = f(s * r * 1.12, -r * 0.62), q = piece('organ case'), g = frame(o, angle); q.box(o, r * 0.5, 2, y - 8, 10, S.oak, angle); rank(q, g, angle, -r * 0.25, r * 0.25, 0, 0.42, y + 2, (t) => h * (0.55 + 0.4 * (s < 0 ? t : 1 - t))); }
    const q = piece('dais'); q.drum(f(0, -r * 0.35), r * 0.5, y, 0.4, C.pale, 8).drum(f(0, -r * 0.4), r * 0.36, y + 0.4, 0.4, C.stone, 8); if (seat === 'throne') q.box(f(0, -r * 0.45), 1.8, 1.4, y + 0.8, 0.8, S.oak, angle).box(f(0, -r * 0.45 - 0.6), 1.9, 0.3, y + 0.8, 3.4, S.oak, angle).drum(f(0, -r * 0.45 - 0.6), 1.1, y + 4.2, 1.5, S.gold, 4, 0.05); else q.box(f(0, -r * 0.45), 3.6, 1.6, y + 0.8, 1.1, C.pale, angle).box(f(0, -r * 0.45), 0.5, 0.4, y + 1.9, 0.8, S.gold, angle);
    for (const s of [-1, 1]) k.standard(f(s * r * 0.45, -r * 0.1), y);
  };

  return { frame, at3, pipe, rank, glass, wheelOf, gable, pinnacle, flyer, duct, front, case_, window: window_, bellFrame, bank, tree, censer, arch, petals, runner, balcony, works, rock, apse };
}
