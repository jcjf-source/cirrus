// The Thousand Lamps, level 10, The Warrant: The Snuffer. Plan: plans/03-thousand-lamps/the-warrant. Art: 01 court climax, 02 the upper walk with
// the bell beyond it, 03 dead candle store, 04 props: bell and girder, snuffer on a chain, wick in two brass hands, balustrade and stub crates
import { C } from './kit.js';
import { organ } from './organ.js';

const { cos, sin, PI, abs, max, min } = Math;
const IRON = 0x4b4d58, RIVET = 0x6a6d78, HIGH = 14, Y = 5, BASE = -46;
// The Further terrace is turned towards the court, so that whoever walks along it has the bell ahead and on the right, as painted
const WALK = { x: 26, y: -14, turn: -50, w: 54, h: 30 }, turned = (u, v) => { const a = (WALK.turn * PI) / 180; return { x: u * cos(a) - v * sin(a), y: u * sin(a) + v * cos(a) }; };
const OUT = [[-0.4, -0.5], [0.3667, -0.5], [0.5, -0.0882], [0.3667, 0.4412], [-0.3333, 0.5], [-0.5, 0.0294]].map(([u, v]) => turned(u * WALK.w, v * WALK.h)), BW = 2 * max(...OUT.map((p) => abs(p.x))), BH = 2 * max(...OUT.map((p) => abs(p.y)));
const walk = (u, v) => { const p = turned(u, v); return { x: WALK.x + p.x, y: WALK.y + p.y }; }, end = (u, v) => { const p = turned(u, v); return { room: 'further-terrace', x: p.x / BW, y: p.y / BH }; };
const PIERS = [-17, -6, 5, 16], column = (h) => (k, i, y) => { k.pier(i, y, 1.5, h, i.angle); k.piece('column').box(i, 1.9, 0.8, y, h, C.stone, i.angle).box(i, 0.8, 1.9, y, h, C.stone, i.angle); };
// the piers of the Silent passage: a covered walk along its west wall
const NAVE = [-40, -29, -18, -7, 4], NX = -146;
const court = { x: 112, y: -32 };

export default {
  slug: 'snuffer', title: 'The Snuffer', plan: 'plans/03-thousand-lamps/the-warrant/the-warrant.cirrus.json',
  shrink: { 'silent-passage': { w: 38, h: 70 }, 'dead-candle-store': { w: 73, h: 52 }, 'aisle-of-saints': { w: 71, h: 50 } },
  mouths: 4,
  change: {
    'dead-lanterns': { level: HIGH }, 'silent-passage': { level: HIGH }, 'lanterns-to-silent': { level: HIGH, end: HIGH }, 'silent-to-store': { level: HIGH },
    'further-terrace': { x: WALK.x, y: WALK.y, w: BW, h: BH, points: OUT.map((p) => ({ x: p.x / BW, y: p.y / BH })), level: HIGH },
    'silent-to-terrace': { b: end(-23, 1), level: HIGH, end: HIGH }, 'saints-to-terrace': { b: end(1, 11), end: HIGH }, 'terrace-to-court': { a: end(23, -1), level: HIGH, end: Y },
    'snuffer-bell-girder': { y: -56.2, w: 5.6, height: 1.2 }, 'chest-terrace': { x: 18, y: -18 },
  },
  add: [
    ...PIERS.map((u, n) => ({ id: 'walk-pier-' + n, parent: 'further-terrace', ...walk(u, 2.4), w: 2, h: 2, angle: WALK.turn, height: 13, draw: column(13) })),
    ...NAVE.map((y, n) => ({ id: 'passage-pier-' + n, parent: 'silent-passage', x: NX, y, w: 2, h: 2, height: 13, draw: column(13) })),
    ...[-1, 1].map((s) => ({ id: 'dais-brazier' + s, parent: 'snuffer-court', x: 112 + s * 12.6, y: -53.2, w: 2, h: 2, shape: 'round', height: 1.4, draw: (k, i, h) => k.bowl(i, h, { r: 1, h: 1.4 }) })),
  ],
  sets: {
    'dead-lanterns': ['coldlamp', 'cage', 'chains', 'coldlamp', 'stubs', 'crates', 'coldlamp'],
    'silent-passage': ['coldlamp', 'pews', 'stubs', 'coldlamp', 'effigy', 'cage', 'pew', 'coldlamp', 'chains', 'books', 'coldlamp', 'stubs', 'pews', 'cart'],
    'dead-candle-store': ['stubs', 'cage', 'stubs', 'crates', 'chains', 'stubs', 'waxbales', 'cage', 'stubs', 'crates', 'stubs', 'chains', 'shelves', 'stubs', 'cage', 'waxbales', 'stubs', 'barrels', 'stubs', 'cage', 'chains'],
    'brass-hands-niche': ['votive', 'stubs', 'chest', 'votive'],
    'aisle-of-saints': ['votive', 'pews', 'effigy', 'stubs', 'votive', 'pew', 'coldlamp', 'effigy', 'votive', 'pews', 'bier', 'stubs', 'shrine', 'votive'],
    'further-terrace': ['coldlamp', 'stubs', 'pew', 'cage', 'coldlamp', 'chains', 'pews', 'stubs', 'coldlamp', 'effigy'],
    'warrant-exit': ['coldlamp', 'votive', 'cage', 'strongboxes', 'stubs', 'chains'],
  },
  heart: { 'dead-lanterns': ['cage', 'coldlamp', 'chains'], 'warrant-exit': ['pew', 'cage'] },
  fill: {
    'dead-lanterns': ['chains', 'stones', 'chest'], 'silent-passage': ['stones', 'stubs', 'coldlamp', 'pew', 'chains', 'chest', 'books'], 'dead-candle-store': ['stubs', 'chains', 'crates', 'cage', 'stubs', 'chest', 'barrels', 'stubs'],
    'brass-hands-niche': ['books'], 'aisle-of-saints': ['stubs', 'pew', 'votive', 'stones', 'books', 'effigy', 'pews'], 'further-terrace': ['stones', 'pew', 'chains', 'stubs', 'books'], 'warrant-exit': ['stones', 'pew', 'chest', 'books'],
  },
  ways: ['stubs', 'coldlamp', 'chains', 'cage', 'stones', 'pew'],
  aisles: {
    'dead-lanterns': ['nw', 4.6, ['coldlamp', 'cage', 'stubs']], 'silent-passage': ['es', 4.8, ['stubs', 'cage', 'chains', 'crates']], 'dead-candle-store': ['s', 5, ['stubs', 'cage', 'crates', 'waxbales', 'chains']],
    'aisle-of-saints': ['swe', 5, ['votive', 'effigy', 'stubs', 'pews']], 'further-terrace': ['s', 4.4, ['stubs', 'pew']], 'warrant-exit': ['nse', 4.4, ['stubs', 'coldlamp']],
  },
  whole: ['aisle-of-saints'],
  notes: {
    differ: [
      ['The bell is much larger than planned', 'The plan has a girder 14 m wide and 13 m high. In the court painting the bell hangs over the whole back of the round floor. It is now 13 m high and 12 m across, on a girder 36 m wide, right on the middle line.'],
      ['The girder stands behind the low wall', 'In the plan the piers stand on the floor itself. At the painted size they need more space, so they stand just outside. Only the last fire and its steps are on the floor, outside the fighting circle.'],
      ['The upper walk is 9 m above the court', 'The plan has 1 m between them. The painting of the upper walk looks far down on the court, so the walk, the Silent passage and the Dead lanterns are now at 14 m.'],
      ['The Further terrace is turned', 'I turned it by 50° and moved it 20 m closer to the court, so that the bell is ahead of you and on your right as you walk along it, as painted.'],
      ['The painted walk is indoors', 'From the game camera a whole roof would hide you. The walk has its wall of windows, its piers and its ribs, but no cells between the ribs.'],
      ['The rooms are wider than painted', 'The fight in the Dead candle store needs 40 m clear. The painted floor is about 25 m across.'],
      ['There are four braziers', 'The plan’s notes ask for four round the rim, but the plan draws two. I added two beside the last fire, as painted.'],
    ],
    changed: ['A gallery of arches on two storeys goes round the court, ruined in places, with candles along its rail. It stays open on the side of the game camera.', 'Dead lanterns hang from the ribs over the Silent passage and the upper walk.', 'The Dead candle store has the painted broken arches in the north and west, and crates of candle ends all round.', 'Saints as tall as houses stand between the arches of the Aisle of saints.', 'Crates, cages, chains, pews and cold lanterns fill the edges. None of it is inside a fight’s clear ring.', 'Aisles outside the low walls carry some rooms on past their edges. You can see into them but not walk there.'],
  },
  views: [
    { name: 'The Snuffer’s court', art: 'snuffer-1', at: [112, 29, 12], look: [112, 13.5, -42], stand: [112, -28] },
    { name: 'The upper walk', art: 'snuffer-2', at: [27.5, 21.5, -5], look: [72, 20, -47], stand: [38.3, -19.3] },
    { name: 'Dead candle store', art: 'snuffer-3', at: [-85, 29, 124], look: [-85, 2, 78], stand: [-85, 83] },
    { name: 'Bell and last fire', art: 'snuffer-4', at: [100, 13, -26], look: [112, 18, -60], stand: [107, -44] },
  ],
  build(k) {
    // A finished level (js/halls/warrant.js) builds the pieces of this level in its own way: k.make has a function for each of them
    const make = k.make ?? {};
    const { at, arcade, piece, add, mul, dir, xyz, mix, bowl, saint } = k, o = organ(k), deg = (n) => Math.atan2(n.x, -n.y) * (180 / PI);
    /* ---- pieces of this level ---- */
    // A wall with tall windows that have lost their glass, and shafts inside that carry the ribs
    const windows = (id, sides, y, h, { every = 9, d = 1.6, out = 1.2, test = () => true } = {}) => { for (const run of k.rim(id, k.side(sides))) for (const s of run) { const L = k.dist(s.a, s.b), n = max(1, Math.round(L / every)), w = L / n; if (L < 4) continue; for (let i = 0; i < n; i++) { const m = mix(s.a, s.b, (i + 0.5) / n), p = add(m, mul(s.n, out + d / 2)), f = o.frame(p, deg(s.n)); if (!test(p) || ![-0.5, 0, 0.5].every((e) => k.free(f(e * w), d / 2 + 0.2))) continue; if (make.window) { make.window({ p, w, y, h, n: s.n }); if (k.free(add(f(w / 2), mul(s.n, 7)), 2.6) && i % 2 === 0) k.buttress(f(w / 2), s.n, y, h * 1.1); continue; } const q = piece('window wall'), a = deg(s.n), j = w * 0.2, H = h * (0.94 + 0.12 * k.chance(p.x, p.y)); q.box(p, w + 0.02, d, BASE, y + h * 0.16 - BASE, C.stone, a); for (const e of [-1, 1]) q.box(f(e * (w / 2 - j / 2)), j, d, y + h * 0.16, H - h * 0.16, C.stone, a); q.box(f(0), w - 2 * j + 0.1, d, y + h * 0.82, H - h * 0.82, C.stone, a); q.arch(f(-w / 2 + j), f(w / 2 - j), y + h * 0.56, 0.9, C.pale, (h * 0.24) / (w - 2 * j)); q.box(f(0), 0.3, 0.4, y + h * 0.16, h * 0.6, C.pale, a).box(f(0), w - 2 * j, 0.4, y + h * 0.5, 0.35, C.pale, a).box(f(0, d / 2 + 0.2), w - 2 * j, 0.7, y + h * 0.15, 0.4, C.pale, a); q.box(f(-w / 2, d / 2), 1, 1, y - 0.5, h * 0.6, C.stone, a); if (k.chance(p.x, p.y, 3) < 0.7) { q.drum(f(0.6, d / 2 + 0.3), 0.14, y + h * 0.15 + 0.4, 0.6, C.fire, 5, 0.1, true); q.box(f(0.9, d / 2 + 0.56), 1, 0.1, y + h * 0.15 - 0.9, 1.3, C.wax, a); } if (k.free(add(p, mul(s.n, 7)), 2.6) && i % 2 === 0) k.buttress(p, s.n, y, h * 1.1); } } };
    // an iron lantern without a light, on a chain
    const dead = (p, top, y, s = 1) => { if (make.dead) { make.dead(p, top, y, s); return; } const q = piece('dead lantern'); q.bar(xyz(p, top), xyz(p, y + 2.1 * s), 0.12, IRON); q.drum(p, 0.62 * s, y + 1.4 * s, 0.75 * s, IRON, 6, 0.06); q.drum(p, 0.34 * s, y + 0.25 * s, 1.2 * s, C.unlit, 6, 0.44 * s); for (const a of [0, 120, 240]) q.bar(xyz(add(p, mul(dir(a), 0.42 * s)), y + 0.2 * s), xyz(add(p, mul(dir(a), 0.54 * s)), y + 1.5 * s), 0.1, IRON); q.drum(p, 0.45 * s, y, 0.28 * s, IRON, 6, 0.55 * s); };
    // a rib that is whole, with a lantern under its crown
    const rib = (a, b, y, top, w, low) => { k.span(a, b, y, top, w, true); if (low) dead(mix(a, b), top - 0.1, low, 1.5); };
    // a pool of wax
    const pool = (p, r, y) => { if (make.pool) { make.pool(p, r, y); return; } for (let i = 0; i < 6; i++) k.disc(add(p, mul(dir(i * 95 + p.x * 7), r * (0.4 + 0.5 * k.chance(p.y, i)))), r * (0.2 + 0.36 * k.chance(p.x + i, p.y)), y + 0.045 + i * 0.002, 0xb4ac9a, undefined, 9); };
    // candles in a row with the wax that has run down from them. f: a frame, v forward
    const row = (q, f, a, u0, u1, v, y) => { if (make.row) { make.row(f, a, u0, u1, v, y); return; } const n = max(2, Math.round((u1 - u0) / 0.95)); for (let i = 0; i <= n; i++) { const u = u0 + ((u1 - u0) * i) / n, h = 0.5 + 1.1 * k.chance(f(u).x, f(u).y); q.drum(f(u, v), 0.24, y, h, C.wax, 5, 0.2).drum(f(u, v), 0.16, y + h, 0.55, C.fire, 4, 0.02, true); } q.box(f((u0 + u1) / 2, v + 0.45), (u1 - u0) * 0.8, 0.12, y - 1.5, 1.55, C.wax, a); };
    const post = (p, h) => piece('post').box(p, 1, 1, h - 1.5, 2.7, C.pale);

    /* ---- Dead lanterns: everything here swings ---- */
    arcade('dead-lanterns', 'nw', { h: 14, every: 8, w: 1.8 }); for (const [u, v, s] of [[-15.8, 2, 1.8], [15.8, -4, 1.6], [2, -15.8, 1.8], [-6, -15.8, 1.4], [15.8, 5, 1.8]]) { const p = add(at('dead-lanterns'), { x: u, y: v }); if (!k.free(p, 0.9)) continue; const e = k.edge('dead-lanterns', p), t = k.unit(k.sub(e, p)), c = add(p, mul(t, 3.6)); k.corbel(e, p, HIGH - 0.02, 2); if (make.crane) { make.crane(p, c, HIGH); dead(c, HIGH + 9.3, HIGH + 5, s); continue; } const q = piece('lantern crane'); q.box(p, 0.8, 0.8, HIGH, 10, C.wood).bar(xyz(p, HIGH + 9.4), xyz(c, HIGH + 9.4), 0.5, C.wood).bar(xyz(p, HIGH + 7), xyz(mix(p, c, 0.6), HIGH + 9.3), 0.35, C.wood); dead(c, HIGH + 9.3, HIGH + 5, s); }
    k.vault('lanterns-to-silent', { every: 8, h: 9 }); k.beside('lanterns-to-silent', 12, (p, h) => k.standard(p, h, false), { from: 6 });

    /* ---- The Silent passage: a covered walk along the windows, open to the gulf in the east ---- */
    windows('silent-passage', 'wn', HIGH, 21, { every: 9.5 }); arcade('silent-passage', 'e', { h: 15, every: 9, w: 1.8, broken: 4 });
    { const wall = (z) => { const e = k.room('silent-passage').poly; let x = NX; while (k.contains(e, { x: x - 0.2, y: z })) x -= 0.2; return { x: x - 0.6, y: z }; }; NAVE.forEach((z, i) => { const p = { x: NX, y: z }, w = wall(z); rib(p, w, HIGH + 11, HIGH + 17, 0.9, HIGH + 9 + (i % 2) * 1.5); const n = NAVE[i + 1]; if (n === undefined) return; rib(p, { x: NX, y: n }, HIGH + 11, HIGH + 16, 0.9, i % 2 ? HIGH + 8.5 : 0); k.span(p, wall(n), HIGH + 11, HIGH + 17.6, 0.6, true); k.span({ x: NX, y: n }, w, HIGH + 11, HIGH + 17.6, 0.6, true); }); }
    k.vault('silent-to-store', { every: 11, h: 9 }); k.beside('silent-to-store', 8, post);
    k.beside('silent-to-terrace', 10, (p, h, i) => (i % 2 ? post(p, h) : k.standard(p, h, false))); { const c = k.room('silent-to-terrace'); for (const t of [0.12, 0.37, 0.63, 0.88]) k.gate('silent-to-terrace', c.entry + (c.leave - c.entry) * t, { h: 11, w: 1.9 }); }

    /* ---- The Dead candle store ---- */
    { const c = at('dead-candle-store'); for (const [r, w] of [[19.4, 0.5], [13, 0.3], [6.5, 0.25]]) k.band(c, r, w, 2.05, C.pale); for (const [u, v, r] of [[-9, -5, 3.4], [6, -9, 2.8], [10, 4, 3.6], [-4, 9, 3.2], [-14, 5, 2.4], [3, 1, 1.8], [14, -7, 2.2]]) pool(add(c, { x: u, y: v }), r, 2); }
    arcade('dead-candle-store', 'n', { h: 17, every: 9.4, w: 2.2, broken: 4 }); arcade('dead-candle-store', 'w', { h: 14, every: 8.4, w: 2, broken: 3 }); arcade('dead-candle-store', 'e', { h: 8, every: 9, broken: 2 }); k.candles('dead-candle-store', 3);
    k.vault('store-to-niche', { h: 6 }); for (const id of ['store-to-saints']) { k.beside(id, 9, post); const c = k.room(id); for (const t of [0.08, 0.92]) k.gate(id, c.entry + (c.leave - c.entry) * t, { h: 12, w: 2.2 }); }
    for (let a = 0; a < 360; a += 45) { const p = add(at('brass-hands-niche'), mul(dir(a + 22), 14.2)); if (!k.free(p, 1.2)) continue; k.ledge('brass-hands-niche', p); piece('niche pier').box(p, 1.5, 1.5, 2, a > 170 && a < 330 ? 9 : 4, C.stone, a + 22); }

    /* ---- The Aisle of saints ---- */
    { const c = at('aisle-of-saints'); for (const [r, w] of [[18.4, 0.4], [12, 0.25]]) k.band(c, r, w, 2.05, C.pale); k.rose(c, 12, 2, { points: 12, tint: C.pale }); arcade('aisle-of-saints', 'nwe', { h: 17, every: 9.5, w: 2.2, broken: 5 }); k.candles('aisle-of-saints', 3);
      // a saint in each second bay, taller than the wall beside it
      const big = (p, a, s) => { if (make.colossus) { make.colossus(p, a, s); return; } const f = o.frame(p, a), q = piece('great saint'); q.box(p, 5 * s, 3.4 * s, BASE, 2 + 2.6 * s - BASE, C.pale, a).box(p, 5.6 * s, 4 * s, 2 + 2.6 * s, 0.6, C.stone, a); q.drum(p, 1.7 * s, 2 + 2.6 * s + 0.6, 5.4 * s, C.stone, 9, 1.05 * s).drum(p, 1.3 * s, 2 + 8.6 * s, 2.2 * s, C.stone, 9, 0.7 * s).drum(f(0, 0.25 * s), 0.62 * s, 2 + 10.7 * s, 1.3 * s, C.pale, 8, 0.5 * s); q.drum(f(0, -0.1), 0.95 * s, 2 + 10.4 * s, 2 * s, C.stone, 8, 0.2); for (const e of [-1, 1]) q.bar(o.at3(f, e * 1.25 * s, 2 + 9.4 * s, 0), o.at3(f, e * 0.25 * s, 2 + 7.6 * s, 1.5 * s), 0.75 * s, C.stone); row(q, f, a, -1.8 * s, 1.8 * s, 1.5 * s, 2 + 2.6 * s + 0.6); };
      for (const [x, y, a, s] of [[-15, -32.4, 0, 1.5], [0, -33, 0, 1.75], [41.6, -8, 90, 1.4], [41.6, 9, 90, 1.4], [-41.6, -10, -90, 1.4]]) { const p = add(c, { x, y }); if (k.free(p, 3.4 * s)) big(p, a, s); } }
    k.vault('saints-to-terrace', { every: 14, h: 9 }); k.beside('saints-to-terrace', 9, post); k.beside('saints-to-court', 8, post); { const c = k.room('saints-to-court'); for (const t of [0.08, 0.6]) k.gate('saints-to-court', c.entry + (c.leave - c.entry) * t, { h: 13, w: 2.4 }); }

    /* ---- The Further terrace: the upper walk with the bell beyond it ---- */
    windows('further-terrace', 'n', HIGH, 21, { every: 10, test: (p) => { const u = { x: p.x - WALK.x, y: p.y - WALK.y }, a = (WALK.turn * PI) / 180; return -u.x * sin(a) + u.y * cos(a) < -10; } });
    PIERS.forEach((u, i) => { const p = walk(u, 2.4), w = walk(u, -15.8), next = PIERS[i + 1]; rib(p, w, HIGH + 11, HIGH + 17, 0.9, HIGH + 9.6); if (next === undefined) return; rib(p, walk(next, 2.4), HIGH + 11, HIGH + 16.4, 1.1, HIGH + (i % 2 ? 9 : 10.6)); k.span(p, walk(next, -15.8), HIGH + 11, HIGH + 17.6, 0.6, true); k.span(walk(next, 2.4), w, HIGH + 11, HIGH + 17.6, 0.6, true); });
    { const q = piece('footing'); q.box(WALK, 40, 21, BASE, HIGH - 3 - BASE, C.dark, WALK.turn); } k.candles('further-terrace', 2.4); k.beside('terrace-to-court', 8, post);

    /* ---- The court ---- */
    const R = (a, r) => add(court, mul(dir(a), r)); for (const [r, w] of [[18.7, 0.8], [15.6, 0.3], [11, 0.6], [6.6, 0.4], [3.4, 0.3]]) k.band(court, r, w, Y + 0.05, r > 12 ? C.pale : C.dark); for (const [a, r, s] of [[150, 23.5, 2.6], [30, 23, 2.4], [205, 22.6, 2], [335, 24, 2.2], [100, 24, 1.8]]) pool(R(a, r), s, Y);
    // Two storeys of arches in a ring. Below, a loggia with a wall behind it. Above, what is left of the next storey. h: how much
    const LOW = 9.4, ring = (a0, a1, up, { r = 31, deep = 6 } = {}) => {
      const n = max(1, Math.round((((a1 - a0) * PI) / 180) * r / 7.4)), A = (i) => a0 + ((a1 - a0) * i) / n, okay = (i) => k.free(R(A(i), r), 1.1);
      for (let i = 0; i <= n; i++) { const p = R(A(i), r), a = A(i); if (!okay(i)) continue; const tall = up[i % up.length]; if (make.courtPier) make.courtPier({ p, a, r, tall }); else { const q = piece('court pier'); q.box(p, 2.1, 1.5, BASE, Y + LOW - BASE, C.stone, a).box(p, 1.5, 2.1, BASE, Y + LOW - BASE, C.stone, a).box(p, 2.5, 2.5, Y, 1, C.dark, a).box(p, 2.6, 2.4, Y + LOW * 0.6, 0.45, C.pale, a); if (tall) { const s = R(a, r + 1.4); q.box(s, 2, 2.4, Y + LOW, tall, C.stone, a).box(s, 2.4, 2.8, Y + LOW + tall * 0.55, 0.5, C.pale, a).box(R(a, r + 1.7), 1.4, 1.3, Y + LOW + tall, 1.4, C.stone, a + 9); } }
        if (i === n || !okay(i + 1) || !k.free(R((a + A(i + 1)) / 2, r), 1)) continue; const b = A(i + 1), m = (a + b) / 2, t = R(b, r), L = k.dist(p, t), T = m + 90; if (make.courtBay) { make.courtBay({ p, t, m, r, deep, L, i, tall, next: up[(i + 1) % up.length], u: R(a, r + 1.4), v: R(b, r + 1.4), at: (d) => R(m, d), back: k.free(R(m, r + deep), L * 0.6), saint: i % 3 === 1 && k.free(R(m, r + 1.6), 2.4) }); continue; } const g = piece('court gallery');
        g.arch(p, t, Y + LOW * 0.6 + 0.4, 1.3, C.stone, 2.6 / L); g.box(R(m, r * cos((((b - a) / 2) * PI) / 180)), L, 1.5, Y + LOW - 0.7, 0.9, C.stone, T).box(R(m, r * cos((((b - a) / 2) * PI) / 180) + 2.6), L * 1.14, 5.6, Y + LOW + 0.1, 0.5, C.pale, T);
        const back = R(m, r + deep); if (k.free(back, L * 0.6)) g.box(back, L * 1.24, 1, BASE, Y + LOW + 0.2 - BASE, C.dark, T); else g.box(R(m, r + 2.4), 1, 1, Y + LOW - 6, 6.1, C.stone, T);
        const F = R(m, r * cos((((b - a) / 2) * PI) / 180) - 0.4); g.box(F, L - 1.6, 0.4, Y + LOW + 1.5, 0.25, C.pale, T); for (let j = 0; j < 6; j++) g.box(add(F, mul(dir(T), ((j + 0.5) / 6 - 0.5) * (L - 1.4))), 0.3, 0.3, Y + LOW + 0.55, 1, C.stone, T);
        { const h = o.frame(F, m + 90); row(g, h, m + 90, -L * 0.32, L * 0.3, 0, Y + LOW + 1.75); }
        if (i % 3 === 1 && k.free(R(m, r + 1.6), 2.4)) { const e = R(m, r + 1.6); piece('aisle').box(R(m, r + 0.4), L, 6, Y - 1.5, 1.48, C.stone, T); saint(e, Y, m + 90); }
        const next = up[(i + 1) % up.length]; if (tall > 8 && next > 8) { const u = min(tall, next), s = R(a, r + 1.4), e = R(b, r + 1.4); g.arch(s, e, Y + LOW + u * 0.56, 1.2, C.stone, (u * 0.28) / L); g.box(R(m, (r + 1.4) * cos((((b - a) / 2) * PI) / 180)), L * 1.04, 1.3, Y + LOW + u * 0.88, u * 0.12, C.stone, T); } else if (tall > 8) { const s = xyz(R(a, r + 1.4), Y + LOW + tall * 0.56), e = xyz(mix(R(a, r + 1.4), R(b, r + 1.4), 0.32), Y + LOW + tall * 0.78); g.bar(s, e, 1.3, C.stone); }
      } };
    ring(136, 172, [13, 14, 5, 3, 0]); ring(188, 236, [4, 0, 3, 0, 4, 5, 12]); ring(304, 312, [12, 9]); ring(330, 402, [15, 16, 13, 5, 0, 12, 13, 4]);
    // behind the last fire the arcade stands further back, and a floor with racks of candles goes up to it
    if (make.lastArcade) make.lastArcade({ z: -69.6, X: [-15.6, -9.4, -3.2, 3.2, 9.4, 15.6] }); else { const z = -69.6, q = piece('last arcade'), X = [-15.6, -9.4, -3.2, 3.2, 9.4, 15.6]; piece('aisle').box({ x: 112, y: -65 }, 27, 8.6, Y - 1.5, 1.49, C.stone); X.forEach((u, i) => { const p = { x: 112 + u, y: z }; q.box(p, 1.6, 1.6, BASE, Y + 11 - BASE, C.stone).box(p, 2.1, 2.1, Y + 6.8, 0.5, C.pale); if (X[i + 1] !== undefined) { const t = { x: 112 + X[i + 1], y: z }; q.arch(p, t, Y + 7.2, 1.2, C.stone, 0.45); } }); q.box({ x: 112, y: z }, 33, 1.7, Y + 10.6, 1.2, C.stone).box({ x: 112, y: z - 3 }, 33, 1, BASE, Y + 11 - BASE, C.dark).box({ x: 112, y: z - 0.6 }, 33, 4.4, Y + 11.7, 0.5, C.pale).box({ x: 112, y: z + 1.2 }, 32, 0.4, Y + 13.2, 0.3, C.pale); for (let i = 0; i < 26; i++) q.box({ x: 96.6 + i * 1.23, y: z + 1.2 }, 0.3, 0.3, Y + 12.2, 1, C.stone); const f = o.frame({ x: 112, y: z + 1.2 }, 0); for (const [a, b] of [[-14, -9], [-5, -1], [6, 13]]) row(q, f, 0, a, b, 0, Y + 13.5);
      for (const s of [-1, 1]) { const r = piece('candle rack'), g = o.frame({ x: 112 + s * 9, y: -66 }, 0); for (let i = 0; i < 3; i++) { r.box(g(0, -i * 0.7), 5, 0.6, Y, 0.7 + i * 0.6, C.wood); for (let j = 0; j < 8; j++) if (k.chance(j, i + s) > 0.2) r.drum(g(-2.2 + j * 0.62, -i * 0.7), 0.13, Y + 0.7 + i * 0.6, 0.5, C.wax, 5, 0.1); } } }

    // The bell. Two piers, a riveted girder with braces, clamps, chains, winches, and an iron bell as big as a house
    if (make.bell) make.bell({ Z: -62.4, W: 17.4 }); else { const Z = -62.4, W = 17.4, top = Y + 34, low = Y + 27.6, X = (s) => ({ x: 112 + s * W, y: Z }), q = piece('girder of the bell'), at_ = (u, y, v = 0) => [112 + u, y, Z + v];
      for (const s of [-1, 1]) { const p = X(s); q.box(p, 5.4, 5, BASE, top + 1.4 - BASE, C.stone).box(p, 6.4, 6, BASE, Y + 2 - BASE, C.stone); for (const y of [Y + 12, Y + 25.4, top + 1.2]) q.box(p, 6.3, 5.9, y, 1, C.pale); q.box({ x: p.x + s * 0.8, y: Z }, 3.6, 4.4, top + 2.2, 2.2 + s, C.stone, 6); for (let i = 0; i < 4; i++) { const e = (t) => at_(s * (W - 2.6 - 9 * sin((t * PI) / 8)), Y + 15 + 12.6 * (1 - cos((t * PI) / 8)) ** 0.8, 0); q.bar(e(i), e(i + 1), 1.1, IRON, 1.4); }
        const w = { x: 112 + s * (W - 4.4), y: Z + 1.2 }; q.wheel(w, Y + 13.6, 0.9, 3.4, 0, C.wood, 10); for (const e of [-1.8, 1.8]) q.wheel({ x: w.x + e, y: w.y }, Y + 13.6, 1.7, 0.4, 0, IRON, 12); q.box({ x: w.x + s * 1.2, y: Z + 0.9 }, 3.4, 1, Y + 11.4, 1.6, C.wood); }
      for (const v of [-1.5, 1.5]) { q.bar(at_(-W + 1, low, v), at_(W - 1, low, v), 1, IRON).bar(at_(-W + 1, low + 5, v), at_(W - 1, low + 5, v), 1, IRON); const n = 12, u = (i) => -W + 2 + ((2 * W - 4) * i) / n; for (let i = 0; i < n; i++) { q.bar(at_(u(i), low, v), at_(u(i + 1), low + 5, v), 0.4, RIVET); q.bar(at_(u(i + 1), low, v), at_(u(i), low + 5, v), 0.4, RIVET); q.bar(at_(u(i), low, v), at_(u(i), low + 5, v), 0.5, IRON); } } for (const u of [-12, -6, 0, 6, 12]) q.box({ x: 112 + u, y: Z }, 1.1, 3.6, low - 0.2, 0.7, IRON).box({ x: 112 + u, y: Z }, 1.1, 3.6, low + 4.6, 0.8, IRON); for (const u of [-9.4, 0, 9.4]) q.box({ x: 112 + u, y: Z }, 2, 4.6, low - 1, 7.4, RIVET);
      const b = piece('snuffer bell'), B = { x: 112, y: Z }, y = Y + 10.4, P = [[6.2, 0.9, 6.2], [6.2, 0.8, 5.7], [5.7, 3.2, 4.5], [4.5, 0.5, 4.5], [4.4, 4, 3.5], [3.6, 0.5, 3.6], [3.5, 1.7, 1.5]]; let h = y; for (const [r0, t, r1] of P) { b.drum(B, r0, h, t, r0 === r1 ? RIVET : IRON, 20, r1); h += t; } b.box(B, 1.4, 1, h - 0.2, 1.8, IRON); for (const s of [-1, 1]) b.bar([112 + s * 0.6, h + 1.2, Z], [112 + s * 1.2, low, Z], 0.7, RIVET); b.bar([112, h + 1.4, Z], [112, low, Z], 0.9, IRON); b.bar([112, y + 1.2, Z], [112, y - 0.8, Z], 0.9, IRON).drum(B, 0.9, y - 1.8, 1.3, IRON, 8, 0.6); for (let i = 0; i < 20; i++) b.drum(add(B, mul(dir(i * 18), 6.1)), 0.22, y + 0.25, 0.4, C.pale, 5); for (let i = 0; i < 10; i++) { const u = dir(i * 36); b.bar(xyz(add(B, mul(u, 5.6)), y + 1.8), xyz(add(B, mul(u, 3.55)), y + 9.4), 0.3, RIVET); }
      // chains sag from the clamps to the bell and to the winches
      const sag = (a, c, d) => { const n = 9, f = (t) => a.map((v, i) => v + (c[i] - v) * t - (i === 1 ? d * 4 * t * (1 - t) : 0)); for (let i = 0; i < n; i++) q.bar(f(i / n), f((i + 1) / n), i % 2 ? 0.62 : 0.4, IRON, i % 2 ? 0.3 : 0.62); }; for (const s of [-1, 1]) { sag(at_(s * 9.4, low - 0.8), at_(s * 4.4, y + 5.6), 2.4); sag(at_(s * 9.4, low - 0.8), at_(s * 1, y + 13), 1.6); sag(at_(s * 9.4, low - 0.8), at_(s * (W - 4.4), Y + 14, 1.2), 0); } }
    // candles and low walls on the camera's side
    for (const run of k.rim('snuffer-court', k.side('swe'))) for (const p of k.places(run, 7.6, 0.4, 2)) { const a = deg(p.n) + 180, q = piece('wax on the wall'), f = o.frame(p, a); q.box(p, 1.3, 1.3, Y - 2, 3.3, C.stone, a).box(p, 1.6, 1.6, Y + 1.25, 0.25, C.pale, a); row(q, f, a, -0.5, 0.5, 0, Y + 1.5); q.box(f(0, 0.86), 1, 0.12, Y - 1.4, 2.7, C.wax, a); }
    for (const a of [128, 64, 48]) { const p = R(a, 30); if (!k.free(p, 0.7)) continue; k.ledge('snuffer-court', p); const q = piece('candle tree'); q.drum(p, 0.5, Y, 0.25, IRON).drum(p, 0.1, Y + 0.2, 3.4, IRON, 6); for (let i = 0; i < 7; i++) { const e = add(p, mul(dir(i * 51), i % 2 ? 0.55 : 0.95)), h = Y + (i % 2 ? 3.7 : 3); q.bar(xyz(p, Y + 2.6), xyz(e, h), 0.09, IRON).drum(e, 0.11, h, 0.5, C.fire, 5, 0.06, true); } }

    /* ---- The Bounty arch ---- */
    k.gate('court-to-exit', k.room('court-to-exit').leave - 4, { h: 18, w: 3 }); k.beside('court-to-exit', 9, post); arcade('warrant-exit', 'ne', { h: 13, every: 8, w: 1.8 }); k.rose(at('warrant-exit'), 9, Y, { points: 12 });

    /* ---- the back of the cathedral ---- */
    k.facade({ x: -164, y: -152 }, 38, 34, HIGH); k.facade({ x: 212, y: -84 }, 40, 36, Y, 90); k.facade({ x: -146, y: 88 }, 40, 30, 2, -90);
    const far = (list) => { for (const [what, x, y, w, ...rest] of list) { const p = { x, y }; if (k.free(p, what === 'nave' ? rest[0] * 0.62 : w * 0.9)) k[what](p, w, ...rest); else k.floor.skipped = [...(k.floor.skipped ?? []), `${what} ${x},${y}`]; } };
    far([['nave', 112, -128, 34, 84, 40], ['keep', 56, -128, 22, 56, { angle: 10 }], ['keep', 168, -132, 22, 56, { angle: -10 }], ['nave', -8, -118, 30, 80, 52, { angle: -20 }], ['keep', -64, -76, 22, 58, { angle: 12 }], ['keep', -96, -120, 22, 60, { angle: -8 }], ['keep', -206, -30, 24, 54, { angle: 8 }], ['nave', -236, -96, 28, 70, 46, { angle: 80 }], ['keep', -30, 30, 16, 34, { angle: 14 }], ['keep', 102, 40, 18, 22, { angle: -12 }], ['keep', 110, 96, 24, 20, { angle: 8 }], ['nave', 180, 20, 30, 80, 24, { angle: 70 }], ['keep', 196, -30, 20, 44, { angle: 12 }], ['nave', -20, 140, 28, 72, 4, { angle: 4 }]]);
    // Ignace's Candle Tower stands far in the north, dark by now
    k.tower({ x: 30, y: -330 }, -20, [[34, 30], [27, 14], [21, 14], [16, 13], [11.5, 12], [8, 11], [5, 11], [2.4, 14]], C.stone);
    k.aqueduct({ x: 214, y: -120 }, { x: 330, y: -170 }, 24, { broken: 4 }); k.aqueduct({ x: -190, y: 20 }, { x: -300, y: 60 }, 22, { broken: 4 }); k.aqueduct({ x: -60, y: -170 }, { x: 80, y: -190 }, 40, { broken: 5 });
    for (const r of k.floor.roads) k.legs(r.item.id, 16, BASE); k.feet(k.floor.rooms.map((r) => r.item.id).filter((id) => id !== 'further-terrace')); for (const [x, z, y, r] of [[60, 10, -6, 10], [-60, 20, 2, 9], [-150, 130, -10, 14], [170, 70, -8, 14], [60, -90, 14, 10], [200, -150, 16, 12]]) k.islet({ x, y: z }, y, r, 12);

    return {
      // the last fire, on three steps
      'snuffer-bell-girder': (i, h) => { const q = piece('steps of the last fire'); if (make.fire) { make.fire(i, h); return; } for (let n = 0; n < 3; n++) q.box({ x: i.x, y: i.y - n * 0.35 }, 14 - n * 1.7, i.w - n * 0.9, h + n * 0.4, 0.4, n % 2 ? C.stone : C.pale); const p = { x: i.x, y: i.y - 0.6 }, y = h + 1.2; for (const a of [45, 135, 225, 315]) q.bar(xyz(add(p, mul(dir(a), 1.3)), y), xyz(add(p, mul(dir(a), 1)), y + 0.9), 0.35, C.metal); q.drum(p, 1, y + 0.6, 1, C.metal, 14, 2.1).drum(p, 2.2, y + 1.6, 0.25, C.metal, 14).drum(p, 1.7, y + 1.8, 0.35, C.fire, 9, 1.4, true).drum(p, 1.2, y + 2.1, 2.2, C.fire, 7, 0.1, true); for (const u of [-5.6, 5.6]) row(q, o.frame({ x: i.x + u, y: i.y + 0.6 }, 0), 0, -0.9, 0.9, 0, h + 0.4); },
      'snuffer-brazier-w': (i, h) => bowl(i, h, { r: 1, h: 1.4 }), 'snuffer-brazier-e': (i, h) => bowl(i, h, { r: 1, h: 1.4 }),
      'snuffer-south-rail': (i, h) => { const q = piece('low balustrade'); q.box(i, i.h, 1, h, 0.14, C.pale).box(i, i.h, 0.9, h + 0.5, 0.15, C.pale); for (let n = 0; n < 24; n++) q.box({ x: i.x + ((n + 0.5) / 24 - 0.5) * i.h, y: i.y }, 0.34, 0.34, h + 0.14, 0.36, C.stone); for (const u of [-7, 1, 6]) q.box({ x: i.x + u, y: i.y - 0.5 }, 2, 0.1, h + 0.1, 0.5, C.wax); },
      // two hands of brass round one small flame
      'brass-hands-prop': (i, h) => { const q = piece('brass hands'); q.box(i, 2, 2, h, 0.25, C.inlay).box(i, 1.6, 1.6, h + 0.25, 1.2, C.pale).box(i, 1.95, 1.95, h + 1.45, 0.25, C.pale); const y = h + 1.7; for (const s of [-1, 1]) { const L = (v) => [[0.35, 0], [0.75, 0.6], [0.85, 1.2], [0.55, 2.1]].map(([u, t]) => [i.x + s * u, y + t, i.y + v * (1 - t * 0.12)]); for (const v of [-0.45, -0.15, 0.15, 0.45]) { const P = L(v); P.forEach((e, n) => n && q.bar(P[n - 1], e, 0.3, C.inlay, 0.32)); } q.bar([i.x + s * 0.7, y + 0.6, i.y + 0.5], [i.x + s * 0.3, y + 1.3, i.y + 0.6], 0.26, C.inlay); } q.drum(i, 0.25, y + 0.5, 0.3, C.inlay, 10, 0.55).box(i, 0.3, 0.3, y - 0.05, 0.6, C.inlay).drum(i, 0.16, y + 0.8, 0.6, C.fire, 6, 0.02, true); },
    };
  },
};
