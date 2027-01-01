// The Choir Stair, level 5, The Bell Walk. Plan: plans/04-choir-stair/the-bell-walk. Art: 01 climax (the bridge and the Processional span), 02 climb
// mood (the great stair to the Belfry overlook), 03 arena (Toll house), 04 prop sheet of the bell viaduct
import { C } from './kit.js';
import { instruments } from './instruments.js';
import { DEEP, organ, S } from './organ.js';

const V = 24, E = 32;

export default {
  slug: 'bell-walk', realm: 'The Choir Stair', title: 'The Bell Walk', plan: 'plans/04-choir-stair/the-bell-walk/the-bell-walk.cirrus.json',
  shrink: { 'toll-house': { w: 50, h: 38 }, 'arch-backs': { w: 44, h: 38 }, 'chain-walk': { w: 46, h: 38 }, 'belfry-overlook': { w: 42, h: 34 }, 'processional-span': { w: 92, h: 50 } },
  mouths: 5,
  change: {
    'belfry-overlook': { level: V }, 'processional-span': { level: V }, 'empty-frame': { level: E }, 'p-arch-overlook': { end: V }, 'p-chain-overlook': { end: V }, 'p-overlook-span': { level: V, end: V }, 'p-span-empty': { level: V, end: E },
    'z-work-bell-1': { height: 7 }, 'z-work-bell-2': { height: 7 }, 'z-empty-arch': { height: 16 },
  },
  sets: {
    'bell-yard': ['crates', 'chains', 'lilac', 'beams', 'oldbell', 'cart', 'bush', 'coil', 'barrels'],
    'toll-house': ['coil', 'lilac', 'bush', 'chains', 'lilac', 'windlass', 'coil', 'lilac', 'handbells', 'chains', 'lilac', 'coil'],
    'arch-backs': ['lilac', 'votive', 'lilac', 'shrine', 'bush', 'bush', 'votive', 'lilac', 'bush', 'books', 'pew'],
    'chain-walk': ['chains', 'coil', 'windlass', 'chains', 'bush', 'coil', 'crates', 'chains', 'barrels', 'coil', 'bush'],
    'rope-cradle': ['coil', 'coil', 'chains', 'crates', 'sacks'],
    'belfry-overlook': ['lilac', 'bush', 'votive', 'bush', 'votive', 'lilac', 'coil', 'bush'],
    'processional-span': ['lilac', 'bush', 'votive', 'bush', 'handbells', 'votive', 'lilac', 'chains', 'effigy', 'bush', 'coil', 'lilac', 'votive', 'bush', 'votive', 'pew', 'lilac'],
    'empty-frame': ['lilac', 'effigy', 'bush', 'votive', 'votive', 'coil', 'bush', 'oldbell', 'lilac'],
  },
  heart: { 'bell-yard': ['oldbell', 'oldbell', 'coil', 'chains'], 'arch-backs': ['pews', 'effigy', 'pew'], 'belfry-overlook': ['oldbell', 'pew', 'handbells'], 'empty-frame': ['oldbell', 'pew'] },
  fill: { 'bell-yard': ['oldbell', 'beams', 'chains', 'crates', 'coil', 'handbells', 'chest'], 'toll-house': ['coil', 'handbells', 'chest'], 'arch-backs': ['bier', 'books', 'bush', 'stones', 'chest'], 'chain-walk': ['chains', 'coil', 'crates', 'handbells'], 'rope-cradle': ['coil', 'chest'], 'belfry-overlook': ['oldbell', 'stones', 'bush', 'chains'], 'processional-span': ['effigy', 'bier', 'handbells', 'stones', 'bush', 'chains', 'lilac', 'books'], 'empty-frame': ['oldbell', 'stones', 'bier', 'chains'] },
  ways: ['bush', 'chains', 'coil', 'handbells', 'chest', 'stones'],
  aisles: { 'bell-yard': ['ws', 4.6, ['oldbell', 'crates', 'chains']], 'toll-house': ['s', 4.6, ['coil', 'bush']], 'arch-backs': ['w', 4.6, ['pews', 'shrine', 'effigy']], 'chain-walk': ['s', 4.4, ['coil', 'chains']], 'empty-frame': ['e', 4.4, ['pews', 'bush']] },
  notes: {
    differ: [
      ['The span is a wide lane, not a narrow bridge', 'The painted viaduct is about 10 m across. The procession needs 34 m clear, so the Processional span is 92 × 50 m. The narrow painted viaduct with its two bell arches is the bridge that leads to it.'],
      ['The climb is higher than planned', 'The plan climbs 18 m. The climb painting shows one very long, straight stair, so both stairs to the Belfry overlook now rise 16 m instead of 6. The overlook and the span lie at 24 m and the Empty frame at 32 m.'],
      ['The red chapels cannot be reached', 'The painting has a chapel on each end of the viaduct. The plan has no rooms there. One stands north of the bridge and one, with the throne, closes the axis behind the Empty frame.'],
      ['The empty arch is 16 m high', 'The plan has it at 8.5 m. It is the end of the level and has to be seen from the span, so I raised it on the same floor.'],
    ],
    changed: ['The long side of the church follows the way: behind the Arch backs, beside the great stair and north of the whole span, with red windows and ranks of pipes.', 'The span stands on tall arches with long flying buttresses that go down into the clouds.', 'The two bells that you strike are 7 m high oak frames with brass bells. The bells in stone arches are scenery, so the two kinds do not look alike.', 'Rows of tubular bells hang under the bridge, as on the prop sheet.', 'Rope coils, chain drums, cast bells and lilac trees fill the edges. None of it is inside a fight’s clear ring.', 'Aisles outside the low walls carry some rooms on past their edges. You can see into them but not walk there.'],
  },
  views: [
    { name: 'The viaduct', art: 'bell-walk-1', at: [6, 72, -4], look: [80, 20, -92], stand: [46, -46] },
    { name: 'The great stair', art: 'bell-walk-2', at: [25, 14, 86], look: [34, 32, 24], stand: [31, 54] },
    { name: 'Toll house', art: 'bell-walk-3', at: [-108, 37, 131], look: [-113, 6, 79], stand: [-112, 88] },
    { name: 'The bell bridge', art: 'bell-walk-4', at: [92, 44, -16], look: [52, 21, -55], stand: [58, -62] },
  ],
  build(k) {
    const { at, arcade, piece, add, mul, mix, dir, free, onPath } = k, o = organ(k), g = instruments(k, o), along = (id, t) => { const c = k.room(id); return c.entry + (c.leave - c.entry) * t; };
    // The yard, where bells wait to be hoisted
    for (const [x, y, a, z] of [[-202, 118, 20, 6], [-168, 111, 60, 5], [-202, 150, -10, 5]]) g.crane({ x, y }, 0, 13, { angle: a, reach: 4, load: 'bell', size: z, drop: 6 }); g.flank({ x: -186, y: 108 }, 34, 34, 0, 'wpw', { reach: 5 }); arcade('bell-yard', 'w', { h: 10, every: 8, broken: 2 });
    g.bellArch('p-yard-toll', along('p-yard-toll', 0.2), { h: 13 }); k.beside('p-yard-toll', 8, (p, h) => k.standard(p, h)); o.runner('p-yard-toll');

    // Toll house: the painted ring with its organ and its door in the north-west, bells in oak frames, coils of rope
    { const c = at('toll-house'); for (const r of [11.6, 7, 4.4]) k.band(c, r, 0.16, 4.05, S.brass); for (let i = 0; i < 8; i++) { const u = dir(i * 45 + 22.5), v = dir(i * 45 + 67.5); k.line(add(c, mul(u, 4.4)), add(c, mul(u, 11.6)), 0.14, 4, S.brass); k.line(add(c, mul(u, 11.4)), add(c, mul(v, 7)), 0.12, 4, S.brass); k.line(add(c, mul(v, 11.4)), add(c, mul(u, 7)), 0.12, 4, S.brass); } }
    o.front({ x: -128, y: 63 }, 34, 48, 4, { angle: -27, d: 8, flyers: false }); g.flank({ x: -156.6, y: 78.6 }, 26, 40, 4, 'wa', { angle: -62, reach: 6 }); { const q = piece('great buttress'); for (const [x, y, h] of [[-79, 66, 22], [-70, 60, 14]]) o.pinnacle(q, { x, y }, 3, DEEP, h); o.flyer(q, [-70, 8, 60], [-79, 16, 66], 1.2); }
    for (const [u, v, a, w] of [[-27.4, 3, -90, 4.8], [17.9, -17.3, 36, 6.4], [21, 17.8, 45, 4.8]]) { const p = add(at('toll-house'), { x: u, y: v }); if (!k.free(p, 1.4)) continue; if (!k.craft?.bellBay?.(k.edge('toll-house', p), p, 4, w)) k.corbel(k.edge('toll-house', p), p, 3.98, 3.4); if (!k.craft?.bellBay && free(p, 2.3)) piece('bell pier').box(p, 3.3, 3.3, DEEP, 2.6 - DEEP, C.stone, a).box(p, 4.3, 4.3, 2.5, 0.8, C.pale, a).box(p, 3.8, 3.8, 3.25, 0.73, C.stone, a); o.bellFrame(p, 4, 5.6, { w: 2.6, angle: a }); }
    for (const t of [0.24, 0.5, 0.76]) g.bellArch('p-toll-chain', along('p-toll-chain', t), { h: 12, bells: t !== 0.5 }); k.band(at('toll-house'), 12.85, 0.2, 4.05, S.brass); k.band(at('chain-walk'), 11.85, 0.2, 8.05, S.brass); k.beside('p-toll-chain', 13, (p, h) => k.standard(p, h), { from: 8 }); k.beside('p-toll-arch', 9, (p, h) => k.standard(p, h), { from: 7 }); o.arch('p-toll-arch', along('p-toll-arch', 0.85), { h: 8 }); o.runner('p-toll-chain');

    // Arch backs, close under the church
    g.flank({ x: -84, y: -25.5 }, 58, 50, 8, 'wpwpw', { reach: 6 }); g.flank({ x: -115.6, y: 6 }, 28, 40, 8, 'pw', { angle: -90, reach: 5 }); o.petals(at('arch-backs'), 10, 8, 6); arcade('arch-backs', 's', { h: 6, broken: 2 });
    for (const t of [0.22, 0.5, 0.78]) g.bellArch('p-arch-chain', along('p-arch-chain', t), { h: 11, bells: t === 0.5 }); k.beside('p-arch-chain', 12, (p, h) => piece('post').box(p, 0.9, 0.9, h - 1.6, 2.8, C.pale));
    o.runner('p-arch-overlook'); k.beside('p-arch-overlook', 7, (p, h) => piece('post').box(p, 1, 1, h - 1.6, 2.9, C.pale)); for (const t of [0.12, 0.88]) o.arch('p-arch-overlook', along('p-arch-overlook', t), { h: 9, w: 1.6 }); g.flank({ x: -30, y: -34 }, 40, 56, 14, 'wpw', { angle: -4, reach: 6 });

    // Chain walk: windlasses and drums, bells on chains round the outer spur
    for (const [u, v, a, z] of [[-26, 10, 180, 4], [26.4, -9, 0, 5], [-8, 22.4, 90, 4], [27, 8, 20, 4]]) g.crane(add(at('chain-walk'), { x: u, y: v }), 8, 14, { angle: a, reach: 4.4, load: 'bell', size: z, drop: 7, stone: true }); o.petals(at('chain-walk'), 10.6, 8, 8); k.vault('p-chain-rope', { h: 6 });
    for (let a = 0; a < 360; a += 40) { const p = add(at('rope-cradle'), mul(dir(a), 14.8)); if (!k.free(p, 1)) continue; k.ledge('rope-cradle', p); piece('rope post').box(p, 1, 1, 3, 12, S.oak, a); }
    // the great stair. The church stands on its right, on its left a row of piers with bells as big as carts
    // Two of its chapels are turned towards whoever climbs: red glass between ranks of pipes, and saints in the piers at their corners
    g.flank({ x: 45, y: 7.5 }, 23, 66, 12, 'wP', { angle: 90, reach: 4, tall: [1.5, 1] }); piece('church wall').box({ x: 47, y: 34.5 }, 31, 3, DEEP, 74 - DEEP, C.stone, 90);
    for (const [a, b, h] of [[{ x: 39.9, y: 39 }, { x: 46, y: 50 }, 42], [{ x: 37.9, y: 23 }, { x: 45, y: 38.6 }, 54]]) {
      const w = k.dist(a, b), p = mix(a, b, 0.5), t = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI, f = o.frame(p, t), q = piece('church wall'), y = 12, gw = w * 0.44; q.box(f(0, -2.5), w, 5, DEEP, y + h - DEEP, C.stone, t); o.gable(q, f, 0, -2.5, w, 5, y + h, h * 0.2); o.glass(q, f, t, 0, 0.05, gw, y + h * 0.16, h * 0.7); o.glass(q, f, t, 0, 0.05, gw * 0.9, y - 7, h * 0.16 + 4.6, { rose: false, blind: true });
      for (const e of [-1, 1]) { const u = e * w * 0.345, l = w * 0.17, r = l / 8.3; q.box(f(u, 0.7), l + 0.3, 1.7, y - 8, h * 0.2 + 8, S.oak, t); o.rank(q, f, t, u - l / 2, u + l / 2, 0.8, r, y + h * 0.22, (i) => h * (0.36 + 0.14 * (e > 0 ? 1 - i : i)), { foot: h * 0.02 }); }
      for (const v of [0.13, 0.9]) q.box(f(0, 0.2), w, 1, y + h * v, 0.6, C.pale, t); for (const [u, z] of [[-w / 2 + 0.3, 2.3], [w / 2 - 0.3, 1.9]]) { const A = f(u, 0.1), top = y + h * (u < 0 ? 0.94 : 0.8); if (!k.craft?.saintPier?.(A, z, y - 4, top, { angle: t, at: [y + h * 0.03, y + h * 0.3, y + h * 0.56] })) o.pinnacle(q, A, z, DEEP, top, t); }
    }
    g.bellRow([[-8, -5, -2, 1, 4, 8, 13].map((x) => ({ x, y: 50 })).find((p) => free(p, 2.6)) ?? { x: 13, y: 49 }, { x: 6, y: 31 }, { x: 11, y: 13 }], 46, 6.4); g.bellRow([{ x: -14, y: 26 }, { x: -20, y: 6 }], 38, 5); o.runner('p-chain-overlook', { d: [-3.4, 3.4] }); k.craft?.stairway?.('p-chain-overlook'); k.craft?.stairway?.('p-arch-overlook'); k.beside('p-chain-overlook', 9, (p, h) => piece('post').box(p, 1.1, 1.1, h - 1.6, 3, C.pale));

    // The overlook and the bridge with its two bell arches, tubular bells under it
    o.petals(at('belfry-overlook'), 11, V, 8); g.bellArch('p-overlook-span', along('p-overlook-span', 0.16), { h: 19, w: 2.6, lit: true }); g.bellArch('p-overlook-span', along('p-overlook-span', 0.76), { h: 19, w: 2.6, lit: true }); o.runner('p-overlook-span');
    { const c = k.room('p-overlook-span'), q = piece('bridge bells'); for (const e of [-1, 1]) { q.bar([onPath(c, c.entry + 3, e * 6.6).x, V - 1.9, onPath(c, c.entry + 3, e * 6.6).y], [onPath(c, c.leave - 3, e * 6.6).x, V - 1.9, onPath(c, c.leave - 3, e * 6.6).y], 0.5, S.brass); for (let i = 0; i < 16; i++) { const p = onPath(c, c.entry + 5 + ((c.leave - c.entry - 10) * i) / 15, e * 6.6), l = 2 + 3.6 * Math.abs(((i % 8) - 3.5) / 3.5); q.drum(p, 0.5, V - 2 - l, l, i % 2 ? S.brass : S.silver, 8); } } }
    g.chapel({ x: 14, y: -72 }, 30, V + 2, { angle: 12, h: 44, sides: [1, 0] }); o.censer('belfry-overlook', add(at('belfry-overlook'), { x: -10, y: -20 }), { h: 9, drop: 4 });

    // The span: the whole length of the church on its north, tall arches below it, long buttresses into the clouds
    const c = at('processional-span'); g.flank({ x: 108, y: -122 }, 88, 60, V, 'PwPWPwP', { reach: 6.4 }); { for (const y of [-17.5, 17.5]) k.line(add(c, { x: -42, y }), add(c, { x: 42, y }), 0.3, V, S.brass); for (const x of [-42, 42]) k.line(add(c, { x, y: -17.5 }), add(c, { x, y: 17.5 }), 0.3, V, S.brass); k.band(c, 17.85, 0.2, V + 0.05, S.brass); for (const i of [0, 4]) { const m = add(c, { x: (i - 2) * 17, y: 0 }), q = i ? 1 : -1; k.line(add(c, { x: q * 17.9, y: 0 }), add(c, { x: q * 26.4, y: 0 }), 0.14, V, S.brass); k.band(m, 7.6, 0.16, V + 0.05, S.brass); for (const e of [-1, 1]) for (const d of [-1, 1]) k.line(add(m, { x: e * 5.4, y: d * 5.4 }), add(m, { x: e * 8.5, y: d * 17.4 }), 0.14, V, S.brass); } }
    { const q = piece('under arch'), P = Array.from({ length: 6 }, (_, i) => ({ x: 70 + i * 16, y: -62.5 })); P.forEach((p, i) => { q.box(p, 3, 3, DEEP, V - 1.6 - DEEP, C.stone); if (i) q.arch(P[i - 1], p, V - 14, 1.6, C.stone, 0.66); const b = piece('great buttress'), A = { x: p.x + 1, y: -39 - 4 * (i % 2) }; if (!k.free(A, 2.6)) return; const Y = 4 - 3 * (i % 2), w = [2.7, 2.1, 3, 2.2, 2.8, 2.3][i], big = [4.6, 3.6, 5, 3.8, 4.4, 3.8][i]; if (k.craft?.strut?.([A.x, Y, A.y], [p.x, V - 7 + (i % 3) * 0.7, -60.4], w, { pier: big, top: 5 + 1.5 * (i % 3) })) return; o.pinnacle(b, A, big, DEEP, Y + 8 - 2 * (i % 3)); o.flyer(b, [A.x, Y + 2, A.y], [p.x, V - 5, -63.6], w); }); }
    // two great bells stand against the church, where everybody on the span sees them
    for (const x of [108 - 12.57, 108 + 12.57]) { const p = { x, y: -114.5 }, e = { x, y: -111 }; if (!k.free(p, 2.1)) continue; k.corbel(e, p, V - 0.02, 9); if (!k.craft?.greatBell?.(p, V, 3.7, 4.7)) o.bellFrame(p, V, 9, { w: 4.4 }); }
    for (const [u, v] of [[-30, 27], [0, 27], [30, 27]]) o.censer('processional-span', add(c, { x: u, y: v }), { h: 7, drop: 3.6 });
    arcade('processional-span', 'w', { h: 9, every: 9 }); o.runner('p-span-empty'); k.beside('p-span-empty', 9, (p, h) => k.standard(p, h)); g.bellArch('p-span-empty', along('p-span-empty', 0.1), { h: 13, bells: false });

    // The summit: an arch without a bell, and the throne beyond it
    g.chapel({ x: 196, y: -188 }, 34, E + 2, { h: 50, seat: 'throne' }); arcade('empty-frame', 'e', { h: 11, every: 8, w: 1.7, broken: 2 }); o.petals(at('empty-frame'), 9, E, 6); o.censer('empty-frame', add(at('empty-frame'), { x: 22, y: 6 })); { const p = add(at('empty-frame'), { x: -22, y: -8 }); if (k.free(p, 1.4)) { k.corbel(k.edge('empty-frame', p), p, E - 0.02, 3); o.tree(p, E, 6); } }

    g.far([['keep', -56, 62, 14, 22, { angle: 10 }], ['keep', 100, 30, 22, 34, { angle: -12 }], ['nave', -20, -120, 30, 80, 60, { angle: 20 }], ['keep', -150, -20, 24, 50, { angle: 14 }], ['nave', 200, -60, 28, 70, 40, { angle: 60 }], ['keep', 70, -170, 24, 88, { angle: 8 }], ['keep', 250, -170, 24, 74, { angle: -14 }], ['facade', -60, 134, 34, 26, 0, 180, { base: 60 }], ['keep', 10, 140, 20, 2, { spire: 9 }]]);
    k.aqueduct({ x: 116, y: 36 }, { x: 250, y: 10 }, 24, { broken: 5 }); k.aqueduct({ x: -166, y: -20 }, { x: -290, y: 20 }, 34, { broken: 4 }); k.aqueduct({ x: -50, y: 140 }, { x: 110, y: 164 }, -2, { base: -60, broken: 4 });
    for (const r of k.floor.roads) k.legs(r.item.id, 14, DEEP); k.feet(k.floor.rooms.map((r) => r.item.id));
    for (const [x, z, y, r] of [[150, -20, 8, 12], [220, -110, 22, 10], [-30, 100, -8, 9], [-140, 30, -2, 9], [90, 130, -10, 14], [150, -190, 36, 9]]) k.islet({ x, y: z }, y, r);

    return {
      'z-work-bell-1': (i, h) => o.bellFrame(i, h, 7, { w: 2.8 }), 'z-work-bell-2': (i, h) => o.bellFrame(i, h, 7, { w: 2.8 }),
      'z-empty-arch': (i, h) => { const q = piece('empty bell arch'), f = o.frame(i, 0); for (const s of [-1, 1]) { q.box(f(s * 5.6), 2.4, 2.6, h, 9, C.pale).box(f(s * 5.6), 2.8, 3, h, 1.1, C.stone).box(f(s * 5.6), 2.8, 3, h + 5.4, 0.5, S.brass); o.pinnacle(q, f(s * 5.6), 1.5, h + 9, h + 12.4); q.box(f(s * 2.9), 1.3, 1.6, h + 9.8, 3, C.pale); } q.arch(f(-5.6), f(5.6), h + 5.6, 1.6, C.pale, 0.32).box(f(0), 12.4, 2.2, h + 9, 1, C.stone).arch(f(-2.9), f(2.9), h + 12.6, 1.2, C.pale, 0.56).box(f(0), 0.3, 0.3, h + 8, 1.4, C.dark); },
    };
  },
};
