// The Choir Stair, level 6, The Pendulum. Plan: plans/04-choir-stair/the-pendulum. Art: 01 climax (Pendulum floor), 02 climb mood (the stair up to it),
// 03 arena (Counterweights), 04 prop sheet of the pendulum and its yoke
import { C } from './kit.js';
import { instruments } from './instruments.js';
import { DEEP, organ, S } from './organ.js';

const F = 16, B = 22, U = 26;

export default {
  slug: 'pendulum', realm: 'The Choir Stair', title: 'The Pendulum', plan: 'plans/04-choir-stair/the-pendulum/the-pendulum.cirrus.json',
  shrink: { counterweights: { w: 56, h: 38 }, 'ratchet-walk': { w: 50, h: 38 }, 'smooth-return': { w: 48, h: 36 }, 'pendulum-floor': { w: 90, h: 62 } },
  mouths: 5,
  change: {
    'pendulum-floor': { level: F }, 'chapel-balcony': { level: B }, 'upper-bearing': { level: U }, 'p-smooth-pendulum': { end: F }, 'p-ratchet-pendulum': { end: F }, 'p-pendulum-chapel': { type: 'stairs', level: F, end: B }, 'p-pendulum-bearing': { level: F, end: U }, 'p-chapel-bearing': { level: B, end: U },
    'z-pendulum-pier-w': { height: 26 }, 'z-pendulum-pier-e': { height: 26 },
  },
  sets: {
    'clock-landing': ['chains', 'gears', 'lilac', 'crates', 'handbells', 'bush', 'weights', 'pew', 'barrels'],
    counterweights: ['lilac', 'chains', 'weights', 'lilac', 'gears', 'pews', 'lilac', 'weights', 'chains', 'bush', 'pew', 'gears', 'lilac'],
    'escapement-pocket': ['gears', 'gears', 'barrels', 'table', 'chains'],
    'ratchet-walk': ['gears', 'chains', 'pews', 'bush', 'weights', 'handbells', 'lilac', 'gears', 'pew', 'bush', 'votive'],
    'smooth-return': ['lilac', 'pews', 'votive', 'bush', 'handbells', 'lilac', 'pew', 'effigy', 'gears', 'bush'],
    'pendulum-floor': ['lilac', 'bush', 'pew', 'votive', 'bush', 'effigy', 'lilac', 'pews', 'bush', 'chains', 'lilac', 'votive', 'pew', 'bush', 'lilac', 'effigy', 'pews', 'bush'],
    'chapel-balcony': ['shrine', 'effigy', 'votive', 'lilac', 'pew', 'lilac', 'bush', 'shrine', 'books'],
    'upper-bearing': ['gears', 'chains', 'lilac', 'votive', 'gears', 'pew', 'bush', 'weights'],
  },
  heart: { 'clock-landing': ['gears', 'gears', 'chains'], 'smooth-return': ['pews', 'gears', 'pew'], 'chapel-balcony': ['pews', 'pew', 'votive'], 'upper-bearing': ['gears', 'chains'] },
  fill: { 'clock-landing': ['gears', 'weights', 'chains', 'crates', 'chest', 'gears', 'stones'], counterweights: ['weights', 'gears', 'pew', 'chains', 'chest'], 'escapement-pocket': ['chest'], 'ratchet-walk': ['gears', 'weights', 'pew', 'chains'], 'smooth-return': ['bier', 'pews', 'books', 'gears', 'chest', 'stones', 'bush'], 'pendulum-floor': ['pews', 'effigy', 'stones', 'pew', 'bier', 'pews', 'bush', 'pew', 'votive', 'books', 'lilac'], 'chapel-balcony': ['bier', 'pew', 'books', 'votive', 'pew'], 'upper-bearing': ['gears', 'chains', 'pew', 'stones', 'weights'] },
  ways: ['bush', 'chains', 'pew', 'gears', 'handbells', 'chest', 'stones'],
  aisles: { 'clock-landing': ['es', 4.6, ['gears', 'chains', 'crates']], counterweights: ['e', 4.6, ['weights', 'chains', 'gears']], 'ratchet-walk': ['n', 4.6, ['gears', 'pews', 'shrine']], 'smooth-return': ['s', 4.6, ['pews', 'bush', 'gears']], 'pendulum-floor': ['s', 4.6, ['bush', 'pew', 'stones']], 'chapel-balcony': ['we', 4.4, ['shrine', 'pews']] },
  notes: {
    differ: [
      ['The arch of the pendulum is much wider than painted', 'The painted arch is about 15 m across. The plan asks for 44 m of clear floor and has the piers 84 m apart. With the smaller room they stand 77 m apart, so the arch is 62 m high to keep the painted shape.'],
      ['The floor has no pattern', 'The painting shows brass lines. The plan says that the sweep of the pendulum must be the only mark on the floor, so I left it plain.'],
      ['Two chapels cannot be reached', 'The painting has three red chapels at three heights. The Chapel balcony is one of them. The other two stand across a gap as scenery, because the plan has no rooms there.'],
      ['The climb is higher than planned', 'The plan climbs 16 m. The paintings show the chapels above and below the floor, so the Pendulum floor now lies at 16 m, the Chapel balcony at 22 m and the Upper bearing at 26 m. The short corridor to the chapel is now a stair.'],
    ],
    changed: ['Gears as tall as houses turn in the well between the Ratchet walk and the Smooth return, and iron weights hang on chains all round.', 'The Counterweights room has the painted gear niche under a red chapel, with fires between the wheels.', 'The brass pendulum hangs still, 2.7 m over the floor. How it swings is a job for the fight, not for the greybox.', 'Pews, spare gears, chain drums and lilac trees fill the edges. None of it is inside a fight’s clear ring.', 'Aisles outside the low walls carry some rooms on past their edges. You can see into them but not walk there.'],
  },
  views: [
    { name: 'The Pendulum floor', art: 'pendulum-1', at: [-88, 76, 70], look: [-86, 30, -26], stand: [-92, 2] },
    { name: 'The stair', art: 'pendulum-2', at: [-27, 16, 82], look: [-60, 27, 18], stand: [-44, 48] },
    { name: 'Counterweights', art: 'pendulum-3', at: [102, 38, 130], look: [107, 8, 76], stand: [102, 86] },
    { name: 'The pendulum', art: 'pendulum-4', at: [-92, 30, 66], look: [-92, 44, -6], stand: [-92, 10] },
  ],
  build(k) {
    const { at, arcade, piece, add, mul, dir } = k, o = organ(k), g = instruments(k, o), along = (id, t) => { const c = k.room(id); return c.entry + (c.leave - c.entry) * t; }, weight = (id, u, v, angle, { size = 4, h = 24, drop = 17 } = {}) => g.crane(add(at(id), { x: u, y: v }), k.level(id), h, { angle, reach: 5, load: 'weight', size, drop, stone: true });
    // The landing beside the escapement
    g.wheelwork({ x: 208, y: 2 }, 0, 12, { angle: -50, base: DEEP }); g.wheelwork({ x: 178, y: -10 }, 2, 8, { angle: -10, base: DEEP }); o.window({ x: 196, y: -6 }, 20, 36, 0, { angle: 22, worn: 0.4 }); arcade('clock-landing', 'e', { h: 12, every: 8, broken: 3 }); weight('clock-landing', 22, 12, 30); weight('clock-landing', -12, 22, 120); o.petals(at('clock-landing'), 10, 0, 8);
    k.beside('p-clock-weights', 9, (p, h) => k.standard(p, h)); o.runner('p-clock-weights'); o.arch('p-clock-weights', along('p-clock-weights', 0.14), { h: 8.5 });
    // the long stair along the outer wall of the well, red windows over it
    { const c = k.room('p-clock-ratchet'), a = Math.atan2(c.forward.y, c.forward.x) * (180 / Math.PI) + 180; for (const t of [0.16, 0.38, 0.6, 0.82]) { const p = k.onPath(c, along('p-clock-ratchet', t), 15); if (k.free(p, 11)) o.window(p, 17, 38, 4, { angle: a, worn: 0.28 }); else { const q = k.onPath(c, along('p-clock-ratchet', t), 16); if (k.free(q, 6)) o.case_(q, 9, 30, 4, { angle: a, base: DEEP, d: 4 }); } } } k.beside('p-clock-ratchet', 13, (p, h) => k.standard(p, h), { from: 8 }); o.runner('p-clock-ratchet'); for (const t of [0.1, 0.9]) o.arch('p-clock-ratchet', along('p-clock-ratchet', t), { h: 9 });

    // Counterweights: a round floor, a niche of gears under a red chapel, weights on chains
    { const c = at('counterweights'); for (const r of [12.6, 9.4, 6.2, 3]) k.band(c, r, 0.16, 4.05, S.brass); for (let i = 0; i < 8; i++) { const u = dir(i * 45); k.line(add(c, mul(u, 3)), add(c, mul(u, 12.6)), 0.14, 4, S.brass); k.band(add(c, mul(u, 9.4)), 0.9, 0.12, 4.055, S.gold); } }
    g.chapel({ x: 121, y: 41 }, 26, 13, { h: 34, tree: [0, 0] }); { const p = { x: 119, y: 57.6 }, f = o.frame(p, 0), q = piece('gear niche'); q.box(f(0, -1), 24, 2, DEEP, 12.4 - DEEP, C.dark).box(f(0, 1.6), 25, 5, DEEP, 3.8 - DEEP, C.stone).box(f(0, -0.6), 25, 3.4, 12.2, 0.9, C.pale); for (const s of [-1, 1]) { q.box(f(s * 11.6, 0.6), 2, 3.4, 3.6, 9, C.stone); for (let i = 0; i < 4; i++) q.box(f(s * (13 + i * 0.85), 1), 0.9, 4.6, DEEP, 12.4 - i * 1.6 - DEEP, i % 2 ? C.stone : C.pale); q.drum(f(s * 6.4, 2.6), 0.8, 3.8, 0.9, C.fire, 6, 0.2, true); } g.gear(q, f, 0, 7.9, 4.2, 0.9, { tint: C.metal }); g.gear(q, f, -6.8, 7, 2.8, 0.8, { tint: S.gold }); g.gear(q, f, 6.6, 6.8, 2.7, 0.8, { tint: S.gold }); }
    for (const [x, h] of [[100, 30], [141, 26]]) if (k.free({ x, y: 56 }, 5)) o.case_({ x, y: 56 }, 8, h, 4, { base: DEEP, d: 4 }); for (const [u, v, a, s] of [[-31, -14, 180, 4], [-31, 12, 160, 5], [31, 13, 10, 5], [31, -4, 0, 4]]) weight('counterweights', u, v, a, { size: s, h: 26, drop: 20 }); { const p = add(at('counterweights'), { x: -20, y: -21.6 }); if (k.free(p, 1.4)) { k.corbel(k.edge('counterweights', p), p, 3.98, 3.4); o.bellFrame(p, 4, 5.6, { w: 2.6 }); } }
    k.vault('p-weights-pocket', { h: 6 }); for (let a = 20; a < 380; a += 40) { const p = add(at('escapement-pocket'), mul(dir(a), 14.8)); if (!k.free(p, 1)) continue; k.ledge('escapement-pocket', p); piece('oil post').box(p, 1, 1, -1, a > 200 && a < 340 ? 14 : 6, C.stone, a); } g.wheelwork({ x: 124, y: 150 }, 2, 6, { angle: 80, base: DEEP });
    k.beside('p-weights-ratchet', 14, (p, h) => k.standard(p, h), { from: 8 }); for (const t of [0.2, 0.5, 0.8]) o.arch('p-weights-ratchet', along('p-weights-ratchet', t), { h: 9 }); k.beside('p-weights-smooth', 12, (p, h) => k.standard(p, h), { from: 7 }); for (const t of [0.2, 0.8]) o.arch('p-weights-smooth', along('p-weights-smooth', t), { h: 8.5 }); o.runner('p-weights-smooth');

    // The well: wheels that stand in it as tall as towers
    g.wheelwork({ x: 118, y: 4 }, 0, 13, { angle: -24, base: DEEP }); g.wheelwork({ x: 58, y: 28 }, -2, 12, { angle: 30, base: DEEP, tint: S.gold }); g.wheelwork({ x: 48, y: 42 }, -4, 7, { angle: 8, base: DEEP }); g.wheelwork({ x: 0, y: 6 }, 2, 10, { angle: -30, base: DEEP }); for (const [x, y, s] of [[76, 40, 5], [34, 30, 6], [6, 32, 5]]) if (k.free({ x, y }, 3)) g.crane({ x, y }, 0, 34, { angle: 200, reach: 6, load: 'weight', size: s, drop: 24, stone: true });
    k.beside('p-ratchet-smooth', 10, (p, h) => piece('post').box(p, 0.9, 0.9, h - 1.6, 2.8, S.brass)); for (const t of [0.12, 0.5, 0.88]) g.gantry('p-ratchet-smooth', along('p-ratchet-smooth', t), { h: 10, load: 'bell' });
    // Ratchet walk
    for (const x of [48, 66, 84]) o.window({ x, y: -82 }, 16, 36, 8, { worn: 0.3 }); o.case_({ x: 57, y: -80 }, 7, 28, 8, { base: DEEP, d: 3 }); o.case_({ x: 75, y: -80 }, 7, 30, 8, { base: DEEP, d: 3 }); o.petals(at('ratchet-walk'), 11, 8, 8); weight('ratchet-walk', 28.6, -4, 0); arcade('ratchet-walk', 'w', { h: 9, broken: 2 }); o.runner('p-ratchet-pendulum'); k.beside('p-ratchet-pendulum', 13, (p, h) => k.standard(p, h), { from: 8 }); for (const t of [0.14, 0.45, 0.9]) o.arch('p-ratchet-pendulum', along('p-ratchet-pendulum', t), { h: 9.5, w: 1.6 });
    // Smooth return and the broad stair under the pendulum
    g.flank({ x: -45, y: 88 }, 26, 34, 8, 'wp', { angle: -78, reach: 3 }); arcade('smooth-return', 'e', { h: 9, broken: 2 }); o.petals(at('smooth-return'), 10.6, 8, 6); weight('smooth-return', 14, 21.6, 80); o.runner('p-smooth-pendulum', { d: [-4.4, 4.4] }); k.beside('p-smooth-pendulum', 6, (p, h) => piece('post').box(p, 1.2, 1.2, h - 1.6, 3.1, C.pale)); g.wheelwork({ x: -30, y: 34 }, 4, 6.4, { angle: 38, base: DEEP });

    // The pendulum itself, on the middle line of a floor without a mark
    const W = { x: -130.6, y: -6 }, E = { x: -53.4, y: -6 }; g.pendulum(W, E, F, 64, { w: 4, bob: 4.2, low: 2.7, lean: 6 }); { const q = piece('great buttress'); for (const s of [-1, 1]) { const e = s < 0 ? W : E, A = { x: e.x + s * 17, y: -6 }, D = { x: e.x + s * 27, y: -6 }; if (k.free(A, 2.4)) { o.pinnacle(q, A, 3.2, DEEP, F + 22); o.flyer(q, [A.x, F + 14, -6], [e.x + s * 2, F + 25, -6], 1.5); } if (k.free(D, 2.4) && k.free(A, 2.4)) { o.pinnacle(q, D, 3, DEEP, F + 12); o.flyer(q, [D.x, F + 5, -6], [A.x, F + 13, -6], 1.4); } } }
    g.chapel({ x: -38, y: -62 }, 32, F + 4, { angle: 26, h: 46 }); g.chapel({ x: -20, y: 6 }, 26, F - 5, { angle: 40, h: 34, tree: [1, 0] });
    for (const [u, v] of [[-30, 33], [0, 33], [32, 32], [-33, -31.6]]) o.censer('pendulum-floor', add(at('pendulum-floor'), { x: u, y: v }), { h: 8, drop: 4 }); weight('pendulum-floor', -47, 14, 170); weight('pendulum-floor', 47, 12, 10); for (const [u, v] of [[-33, 29.6], [33, 29.6]]) { const p = add(at('pendulum-floor'), { x: u, y: v }); if (k.free(p, 1.4)) { k.corbel(k.edge('pendulum-floor', p), p, F - 0.02, 3.4); o.tree(p, F, 6); } }

    // The chapel balcony, red-lit, over its own stair
    o.runner('p-pendulum-chapel', { w: 3, d: [0], tint: 0x8d4a5a }); k.beside('p-pendulum-chapel', 9, (p, h) => k.standard(p, h), { from: 7 }); g.spired({ x: -92, y: -119 }, 58, 62, B, { d: 8, altar: true, spire: 26, wings: false }); arcade('chapel-balcony', 'e', { h: 11, every: 8, broken: 2 }); o.petals(at('chapel-balcony'), 8, B, 6); g.chapel({ x: -150, y: -116 }, 26, B + 5, { angle: -24, h: 36, seat: 'throne', tree: [1, 0] });
    k.beside('p-pendulum-bearing', 9, (p, h) => k.standard(p, h)); o.runner('p-pendulum-bearing'); o.arch('p-pendulum-bearing', along('p-pendulum-bearing', 0.9), { h: 9 }); k.beside('p-chapel-bearing', 12, (p, h) => piece('post').box(p, 0.9, 0.9, h - 1.6, 2.8, C.pale)); o.arch('p-chapel-bearing', along('p-chapel-bearing', 0.2), { h: 8 });
    // the bearing: two wheels on a stand, and the door to The Belfry
    g.wheelwork({ x: -186, y: -99 }, U - 2, 9, { angle: 4, base: DEEP, tint: S.gold }); g.belfry({ x: -210, y: -118 }, U, 8, 34, { cracked: false, tint: S.gold }); arcade('upper-bearing', 'w', { h: 11, every: 8, broken: 3 }); { const c = at('upper-bearing'); k.band(c, 9, 0.2, U + 0.05, S.brass); k.band(c, 6, 0.2, U + 0.05, S.brass); for (let i = 0; i < 24; i++) k.line(add(c, mul(dir(i * 15), 9)), add(c, mul(dir(i * 15), 10)), 0.5, U, S.brass); }

    g.far([['keep', 150, -50, 24, 52, { angle: -10 }], ['nave', 10, -110, 30, 76, 54, { angle: 8 }], ['keep', 160, 110, 22, 30, { angle: 14 }], ['nave', -190, 20, 30, 70, 44, { angle: 70 }], ['keep', -196, -30, 20, 60, { angle: 8 }], ['keep', 40, 140, 22, 10, { spire: 10 }], ['facade', -80, 110, 36, 34, 0, 170, { base: 60 }], ['keep', -30, -120, 20, 78, { angle: -8 }]]);
    k.aqueduct({ x: 230, y: -10 }, { x: 330, y: -60 }, 20, { broken: 4 }); k.aqueduct({ x: -214, y: 30 }, { x: -320, y: 70 }, 28, { broken: 4 }); k.aqueduct({ x: -20, y: 130 }, { x: 80, y: 176 }, -4, { base: -60, broken: 3 });
    for (const r of k.floor.roads) k.legs(r.item.id, 15, DEEP); k.feet(k.floor.rooms.map((r) => r.item.id)); for (const [x, z, y, r] of [[-150, 70, 6, 12], [30, -30, -4, 8], [60, 176, -4, 8], [70, 130, -10, 10], [-240, -50, 20, 14], [-60, -150, 34, 9]]) k.islet({ x, y: z }, y, r);
    return { 'z-pendulum-pier-w': () => {}, 'z-pendulum-pier-e': () => {} };
  },
};
