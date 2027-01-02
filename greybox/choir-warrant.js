// The Choir Stair, level 10, The Warrant. Plan: plans/04-choir-stair/the-warrant. Art: 01 climax (Glass wing), 02 climb mood (the stair along the
// broken windows), 03 arena (Annealing bench), 04 prop sheet of the glass wing
import { C } from './kit.js';
import { instruments } from './instruments.js';
import { DEEP, organ, S } from './organ.js';

const M = 20, W = 32;

export default {
  slug: 'choir-warrant', realm: 'The Choir Stair', title: 'The Warrant', plan: 'plans/04-choir-stair/the-warrant/the-warrant.cirrus.json',
  shrink: { 'annealing-bench': { w: 54, h: 38 }, 'outer-cut': { w: 57, h: 41 }, 'inner-cut': { w: 50, h: 38 }, 'lead-seam': { w: 60, h: 34 }, 'glass-wing': { w: 76, h: 62 } },
  mouths: 5,
  change: {
    'lead-seam': { level: M }, 'glass-wing': { level: W }, 'wing-tip': { level: W }, 'p-outer-seam': { end: M }, 'p-inner-seam': { end: M }, 'p-seam-wing': { level: M, end: W }, 'p-wing-tip': { a: { room: 'glass-wing', x: 0.42, y: -0.26 }, level: W, end: W },
    'z-chapel-mid': { height: 11 }, 'z-chapel-w': { height: 9 }, 'z-chapel-e': { height: 9, x: 154, y: -55, angle: -20 },
  },
  sets: {
    'glazing-shop': ['panes', 'table', 'kiln', 'panes', 'lilac', 'crates', 'frame', 'panes', 'bush', 'cart', 'shelves'],
    'annealing-bench': ['kiln', 'panes', 'lilac', 'kiln', 'frame', 'lilac', 'votive', 'panes', 'lilac', 'table', 'bush', 'panes', 'bush'],
    'outer-cut': ['panes', 'lilac', 'frame', 'pew', 'bush', 'panes', 'votive', 'lilac', 'pews', 'frame', 'bush', 'crates'],
    'silvering-closet': ['frame', 'table', 'panes', 'barrels', 'frame'],
    'inner-cut': ['frame', 'lilac', 'frame', 'votive', 'panes', 'bush', 'frame', 'votive', 'bush', 'lilac'],
    'lead-seam': ['panes', 'lilac', 'votive', 'frame', 'votive', 'bush', 'bush', 'coil', 'lilac', 'effigy', 'panes', 'bush'],
    'glass-wing': ['lilac', 'votive', 'bush', 'bush', 'lilac', 'panes', 'bush', 'votive', 'effigy', 'lilac', 'votive', 'bush', 'pew', 'panes'],
    'wing-tip': ['frame', 'lilac', 'votive', 'bush', 'bush', 'panes', 'lilac', 'frame'],
  },
  heart: { 'glazing-shop': ['panes', 'table', 'crates'], 'inner-cut': ['pews', 'panes', 'pew'], 'lead-seam': ['pews', 'panes', 'stones'], 'wing-tip': ['frame', 'pew', 'panes'] },
  fill: { 'glazing-shop': ['frame', 'panes', 'barrels', 'chest', 'stones'], 'annealing-bench': ['panes', 'frame', 'chest'], 'outer-cut': ['panes', 'pew', 'stones', 'frame'], 'silvering-closet': ['chest'], 'inner-cut': ['frame', 'stones', 'books', 'bush'], 'lead-seam': ['bier', 'frame', 'bush', 'crates', 'chest'], 'glass-wing': ['effigy', 'stones', 'bier', 'bush'], 'wing-tip': ['stones', 'bush', 'chest'] },
  ways: ['bush', 'panes', 'votive', 'chest', 'books', 'stones'],
  aisles: { 'glazing-shop': ['wn', 4.6, ['panes', 'shelves', 'crates']], 'annealing-bench': ['s', 4.6, ['pew', 'bush']], 'outer-cut': ['w', 4.6, ['panes', 'frame']], 'lead-seam': ['s', 4.6, ['pew', 'bush', 'pews']], 'glass-wing': ['s', 4.4, ['bush', 'pew']] },
  notes: {
    differ: [
      ['The three chapels stand behind the floor', 'The plan has three small chapels of 4 to 5 m deep on the floor itself. The painting has three high chapels round it. I built the painted ones on rocks across a gap, up to 58 m high, and put the tall mirrors where the plan has the chapels.'],
      ['The floor has no pattern', 'The painting shows brass circles. The plan says that the violet shadow of a pane must be the only mark on the floor, so I left it plain.'],
      ['The climb is higher than planned', 'The plan climbs 18 m. The climb painting shows a long stair along a high wall of windows, so the Lead seam now lies at 20 m and the Glass wing and the Wing tip at 32 m.'],
      ['The stair is not curved', 'The painted stair bends round the crescent. The plan has straight ways, so the wall of windows bends beside it instead.'],
      ['The fourth chapel is lower than the floor', 'The climax painting shows a small red chapel in the lower right corner. The plan has no room there, so it stands on a rock of its own as scenery.'],
    ],
    changed: ['Two wings of broken red glass spread from the west and the east rim of the Glass wing, after the prop sheet.', 'Broken windows, some of them empty frames, line the way from the Outer cut to the Lead seam. Organs and bells hang below it on the other side.', 'The Annealing bench has the painted terrace with kilns under red windows.', 'Racks of glass sheets, mirrors, kilns, pews and lilac trees fill the edges. None of it is inside a fight’s clear ring.', 'Aisles outside the low walls carry some rooms on past their edges. You can see into them but not walk there.'],
  },
  views: [
    { name: 'The Glass wing', art: 'choir-warrant-1', at: [140, 88, 54], look: [142, 38, -44], stand: [132, -26] },
    { name: 'The broken windows', art: 'choir-warrant-2', at: [-52, 17, 95], look: [16, 23, 66], stand: [-30, 82] },
    { name: 'Annealing bench', art: 'choir-warrant-3', at: [-144, 38, 24], look: [-140, 7, -32], stand: [-144, -22] },
    { name: 'The glass feathers', art: 'choir-warrant-4', at: [120, 52, 6], look: [84, 40, -40], stand: [106, -22] },
  ],
  build(k) {
    const { at, arcade, piece, add, mul, dir } = k, o = organ(k), g = instruments(k, o), along = (id, t) => { const c = k.room(id); return c.entry + (c.leave - c.entry) * t; };
    // A tall window of which half the glass has fallen out, so that the sky shows between its bars
    const broken = (p, w, h, y, angle, seed) => {
      const q = piece('broken window'), f = o.frame(p, angle), n = 6, top = (e) => h * (1 - 0.34 * Math.abs(e) ** 1.5), L = (e) => o.at3(f, (e * w) / 2, y + top(e)); q.box(f(0), w + 2.4, 2, DEEP, y + 1.6 - DEEP, C.stone, angle).box(f(0), w + 2.8, 2.6, y + 1.4, 0.5, C.pale, angle); if (k.craft?.brokenWindow?.(p, f, w, h, y, seed)) { for (const s of [-1, 1]) o.pinnacle(q, f(s * (w / 2 + 0.75)), 1.2, y + h * 0.6, y + h * 0.84, angle); return; }
      for (const s of [-1, 1]) { q.box(f(s * (w / 2 + 0.7)), 1.5, 2.6, y, h * 0.72, C.stone, angle); o.pinnacle(q, f(s * (w / 2 + 0.7)), 1.2, y + h * 0.68, y + h * 0.9, angle); for (let i = 0; i < 5; i++) q.bar(L(s * (1 - i / 5)), L(s * (1 - (i + 1) / 5)), 1, C.pale, 1.4); }
      for (let i = 1; i < n; i++) { const e = (i / n) * 2 - 1; q.box(f((e * w) / 2), 0.24, 0.3, y + 1.6, top(e) - 1.6, C.dark, angle); } for (const e of [0.3, 0.52]) q.box(f(0), w, 0.26, y + h * e, 0.24, C.dark, angle); o.wheelOf(q, f, 0, 0.1, y + h * 0.74, w * 0.24, k.chance(seed, 4) < 0.5);
      for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const luck = k.chance(seed + i, j, 6); if (luck < 0.42) continue; const e = ((i + 0.5) / n) * 2 - 1, a = y + [1.7, h * 0.3 + 0.2, h * 0.52 + 0.2][j], b = [h * 0.3 - 1.7, h * 0.2, Math.min(h * 0.16, top(e) - h * 0.54)][j]; q.box(f((e * w) / 2), w / n, 0.16, a, b * (luck < 0.6 ? 0.5 : 0.98), [S.ruby, 0xc23a50, S.rose][(i + j) % 3], angle, true); }
    };
    // The glaziers' shop
    g.flank({ x: -184, y: -146 }, 40, 40, 0, 'wpw', { reach: 5 }); arcade('glazing-shop', 'e', { h: 11, every: 8, broken: 3 }); broken({ x: -153, y: -124 }, 9, 20, 0, 90, 3); o.petals(at('glazing-shop'), 10, 0, 6); o.runner('p-shop-bench'); k.beside('p-shop-bench', 9, (p, h) => k.standard(p, h), { from: 7 }); o.arch('p-shop-bench', along('p-shop-bench', 0.14), { h: 9 }); o.arch('p-shop-bench', along('p-shop-bench', 0.86), { h: 9 });

    // The annealing bench: kilns on a terrace under red windows, with steps that have crumbled
    { const c = at('annealing-bench'); for (const r of [12.4, 9.2, 5.4]) k.band(c, r, 0.18, 4.05, S.brass); for (let i = 0; i < 8; i++) { const u = dir(i * 45 + 22.5); k.line(add(c, mul(u, i % 2 ? 9.2 : 5.4)), add(c, mul(u, 12.4)), 0.14, 4, S.brass); } }
    g.flank({ x: -127, y: -56 }, 44, 44, 4, 'wwpw', { reach: 3 }); { const q = piece('kiln terrace'), y = 9; q.box({ x: -127, y: -49 }, 42, 10, DEEP, y - DEEP, C.stone).box({ x: -127, y: -49 }, 42.8, 10.6, y - 0.4, 0.4, C.pale); for (const u of [-13, 4]) { if (k.craft?.furnace?.({ x: -127 + u, y: -50.6 }, y)) continue; q.box({ x: -127 + u, y: -50.6 }, 9, 4, y, 3, C.dark); q.box({ x: -127 + u, y: -50.6 }, 9.6, 4.5, y + 3, 0.6, C.pale).box({ x: -127 + u, y: -50.6 }, 7.6, 3.4, y + 3.6, 1.3, C.stone).box({ x: -127 + u, y: -50.6 }, 5.4, 2.6, y + 4.9, 1.2, C.stone).box({ x: -127 + u, y: -50.6 }, 5.8, 3, y + 6.1, 0.4, C.pale).box({ x: -127 + u, y: -50.6 }, 2.2, 2, y + 6.5, 5, C.stone).box({ x: -127 + u, y: -50.6 }, 2.7, 2.4, y + 11.5, 0.5, C.pale); k.craft?.wash?.({ x: -127 + u, y: -46.4 }, y + 1.4, 0.7, 8); for (const e of [-2.2, 2.2]) { q.box({ x: -127 + u + e, y: -48.5 }, 2.6, 0.2, y + 0.4, 2, C.fire, 0, true).box({ x: -127 + u + e, y: -48.4 }, 3.2, 0.5, y + 2.4, 0.4, C.pale); for (const t of [-1.45, 1.45]) q.box({ x: -127 + u + e + t, y: -48.4 }, 0.35, 0.5, y, 2.5, C.pale); } } for (const u of [-5, 13]) for (let i = 0; i < 4; i++) q.box({ x: -127 + u, y: -43.7 + i * 0.5 }, 7, 0.52, DEEP, y - 1 - i * 1 - DEEP, i % 2 ? C.pale : C.stone); for (let i = 0; i < 5; i++) q.box({ x: -127 + 12 + i * 0.7, y: -50.4 }, 0.12, 2.4, y, 2 + k.chance(i, 2), [0x8d4a5a, 0x7f8fa6, 0x7a5a80][i % 3], 0); } o.case_({ x: -110, y: -44 }, 8, 34, 4, { angle: 0, base: DEEP, d: 3.4 });
    { const q = piece('great buttress'); for (const [x, y, h] of [[-184, -30, 22], [-196, -22, 12]]) if (k.free({ x, y }, 2)) o.pinnacle(q, { x, y }, 3, DEEP, h); o.flyer(q, [-196, 8, -22], [-184, 16, -30], 1.2); }
    for (const id of ['p-bench-outer', 'p-bench-inner', 'p-inner-seam']) { o.runner(id); k.beside(id, 11, (p, h) => k.standard(p, h), { from: 7 }); } for (const [id, t] of [['p-bench-outer', 0.2], ['p-bench-inner', 0.14], ['p-bench-inner', 0.86], ['p-inner-seam', 0.16]]) o.arch(id, along(id, t), { h: 9, w: 1.6 });

    // The outer cut and its closet of mirrors
    o.petals(at('outer-cut'), 12, 8, 8); broken({ x: -118, y: 90 }, 12, 26, 8, -90, 7); arcade('outer-cut', 's', { h: 6, broken: 2 }); { const c = at('outer-cut'), e = k.edge('outer-cut', { x: -61, y: 60.6 }), p = add(e, mul(k.unit(k.sub(e, c)), 1.6)); if (k.free(p, 1.3)) { k.ledge('outer-cut', p); g.mirror(p, 7.98, 9); } } k.vault('p-outer-closet', { h: 6 }); for (let a = 0; a < 360; a += 45) { const p = add(at('silvering-closet'), mul(dir(a + 22), 16.4)); if (!k.free(p, 1.3)) continue; k.ledge('silvering-closet', p); if (a > 160 && a < 330) g.mirror(p, 7.98, 9, { angle: a + 22 + 90 }); else piece('lead post').box(p, 1, 1, 3, 6.6, C.metal, a); }
    for (const t of [0.14, 0.38, 0.62, 0.86]) o.arch('p-outer-inner', along('p-outer-inner', t), { h: 8.4, broken: t > 0.5 }); k.beside('p-outer-inner', 10, (p, h) => piece('post').box(p, 0.8, 0.8, h - 1.6, 2.8, S.brass));
    // the inner cut: a half ring of mirrors, with the chapels in the distance
    for (let a = 200; a <= 340; a += 28) { const p = add(at('inner-cut'), { x: Math.cos((a * Math.PI) / 180) * 27.5, y: Math.sin((a * Math.PI) / 180) * 21.4 }); if (!k.free(p, 1.5)) continue; k.ledge('inner-cut', p); g.mirror(p, 7.98, 11, { angle: a + 90, empty: k.chance(a, 5) < 0.3 }); } g.flank({ x: -20, y: -58 }, 46, 50, 8, 'wpwpw', { reach: 5 }); k.rose(at('inner-cut'), 11, 8, { points: 12 });

    // The stair along the broken windows. They stand on a curve on its left, organs and bells on its right
    o.runner('p-outer-seam', { d: [-4.4, 4.4] }); k.beside('p-outer-seam', 7, (p, h) => piece('post').box(p, 1.2, 1.2, h - 1.6, 3.1, C.pale)); for (const [x, y, w, a, h] of [[-34, 65, 11, 16, 30], [-20, 60.4, 11, 10, 34], [-5, 58, 11, 4, 38], [10, 57.4, 11, -2, 41]]) broken({ x, y }, w, h, 10 + (x + 34) * 0.13, a, x + 60); o.case_({ x: -20, y: 95 }, 13, 26, -8, { base: DEEP, d: 4 }); { const c = k.room('p-outer-seam'); for (const t of [0.3, 0.52, 0.76]) { const p = k.onPath(c, along('p-outer-seam', t), 10.4); if (k.free(p, 1)) g.crane(p, c.heightAt(k.onPath(c, along('p-outer-seam', t))) - 7, 9, { angle: 100, reach: 3.6, load: 'bell', size: 3, drop: 4, stone: true }); } }
    // Lead seam
    for (const [x, a] of [[56, 0], [66.4, 0]]) broken({ x, y: 51.4 }, 8.4, 26, M, a, x); for (const y of [64, 78]) broken({ x: 92, y }, 10, 28, M, 90, y); o.petals(at('lead-seam'), 11, M, 8); o.runner('p-seam-wing', { d: [-5, 5], w: 0.3 }); k.beside('p-seam-wing', 7, (p, h) => piece('post').box(p, 1.3, 1.3, h - 1.6, 3.2, C.pale)); o.arch('p-seam-wing', along('p-seam-wing', 0.88), { h: 12, w: 2 });

    // The Glass wing: a plain floor, a half ring of red chapels, tall mirrors by the middle one, wings of glass on both sides
    g.spired({ x: 132, y: -84 }, 42, 56, W, { d: 12, spire: 24 }); { o.rock({ x: 132, y: -80 }, 17, W - 1.2); piece('aisle').box({ x: 132, y: -79 }, 30, 13, W - 1.3, 1.3, C.stone); } g.chapel({ x: 80, y: -70 }, 29, W + 2, { angle: -34, h: 42 }); g.chapel({ x: 195, y: -52 }, 29, W + 2, { angle: 36, h: 42 }); g.chapel({ x: 188, y: 6 }, 22, W - 6, { angle: 30, h: 30, tree: [0, 1] });
    { const c = at('glass-wing'); for (const [u, s] of [[-44, -1], [44, 1]]) { const p = add(c, { x: u, y: 3 }); if (k.free(p, 1.4)) g.glassWing(p, W - 1, 25, { side: s, angle: s * 14 }); } for (const [u, v] of [[-30, 32], [30, 32], [0, 35], [-39, -21]]) o.censer('glass-wing', add(c, { x: u, y: v }), { h: 9, drop: 4 }); for (const [u, v] of [[30, 27], [-8, 33.4]]) { const p = add(c, { x: u, y: v }); if (k.free(p, 1.4)) { k.corbel(k.edge('glass-wing', p), p, W - 0.02, 3.4); o.tree(p, W, 6); } } }
    for (const t of [0.12, 0.88]) o.arch('p-wing-tip', along('p-wing-tip', t), { h: 9.5, broken: t > 0.5 }); k.beside('p-wing-tip', 10, (p, h) => k.standard(p, h), { from: 7 });
    // The tip: three frames, two of them empty, against the open sky
    for (const [u, v, e] of [[-10, -18, true], [2, -18, false], [14, -18, true]]) { const p = add(at('wing-tip'), { x: u, y: v }); if (!k.free(p, 1.6)) continue; k.corbel(k.edge('wing-tip', p), p, W - 0.02, 4); g.mirror(p, W - 0.02, 16, { empty: e }); } { const p = add(at('wing-tip'), { x: 23, y: -4 }); if (k.free(p, 1.4)) g.glassWing(p, W - 1, 20, { side: 1, angle: 10 }); }

    g.far([['nave', -100, -130, 24, 56, 44, { angle: -6 }], ['keep', 40, 0, 20, 50, { angle: -10 }], ['nave', 30, -110, 30, 80, 62, { angle: 10 }], ['keep', 60, 126, 22, 18, { angle: 14 }], ['keep', -190, 50, 22, 32, { angle: -12 }], ['keep', 140, -140, 24, 90, { angle: 8 }], ['keep', 250, -60, 24, 70, { angle: 12 }], ['nave', 150, 90, 28, 70, 24, { angle: 24 }], ['facade', -20, 140, 34, 30, 0, 176, { base: 60 }]]);
    k.aqueduct({ x: -210, y: 50 }, { x: -320, y: 80 }, 20, { broken: 4 }); k.aqueduct({ x: 170, y: 110 }, { x: 290, y: 90 }, 18, { broken: 4 }); k.aqueduct({ x: -60, y: -150 }, { x: 70, y: -170 }, 6, { broken: 5 });
    for (const r of k.floor.roads) k.legs(r.item.id, 14, DEEP); k.feet(k.floor.rooms.map((r) => r.item.id)); for (const [x, z, y, r] of [[-150, 60, -2, 10], [-60, -70, 4, 9], [110, 30, 8, 9], [230, -150, 40, 11], [20, 110, 0, 10], [-140, 140, -8, 12]]) k.islet({ x, y: z }, y, r);

    // where the plan has its small chapels: steps with mirrors on them
    const glass_ = (n, H) => (i, h) => { const wide = i.w > i.h, w = wide ? i.w : i.h, d = wide ? i.h : i.w, a = i.angle + (wide ? 0 : 90), turn = Math.sin(((a + 90) * Math.PI) / 180) < 0 ? a + 180 : a, f = o.frame(i, turn), q = piece('mirror steps'); q.box(i, w, d, h, 0.4, C.pale, turn).box(f(0, -0.3), w - 0.8, d - 1, h + 0.4, 0.4, C.stone, turn); for (let j = 0; j < n; j++) { const u = n > 1 ? (j / (n - 1) - 0.5) * (w - H * 0.42) : 0; g.mirror(f(u, -d * 0.1), h + 0.78, H, { angle: turn, w: H * 0.32, empty: n > 1 && j === 1 }); } };
    return { 'z-chapel-mid': glass_(3, 10), 'z-chapel-w': glass_(1, 11), 'z-chapel-e': glass_(1, 11) };
  },
};
