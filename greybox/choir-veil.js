// The Choir Stair, level 12, Behind the Veil. Plan: plans/04-choir-stair/behind-the-veil. Art: 01 climax (Music box), 02 climb mood (the timber stair
// inside the works), 03 arena (Winding key), 04 prop sheet of the pinned cylinder
import { C } from './kit.js';
import { G, instruments } from './instruments.js';
import { DEEP, organ, S } from './organ.js';

const D = 16, T = 22, FELT = 0x5c4552;

export default {
  slug: 'choir-veil', realm: 'The Choir Stair', title: 'Behind the Veil', plan: 'plans/04-choir-stair/behind-the-veil/behind-the-veil.cirrus.json',
  shrink: { 'winding-key': { w: 60, h: 42 }, 'ratchet-bed': { w: 57, h: 40 }, 'damper-shelf': { w: 56, h: 34 }, 'music-box': { w: 80, h: 60 } },
  mouths: 5, drop: ['z-cylinder', 'z-comb'],
  change: { 'damper-shelf': { level: D }, 'music-box': { level: D }, 'missing-teeth': { level: T }, 'p-key-damper': { end: D }, 'p-ratchet-damper': { end: D }, 'p-damper-box': { level: D, end: D }, 'p-box-teeth': { a: { room: 'music-box', x: -0.42, y: -0.28 }, level: D, end: T } },
  sets: {
    'crown-hatch': ['gears', 'crates', 'chains', 'lilac', 'barrels', 'gears', 'bush', 'bush', 'coil'],
    'winding-key': ['gears', 'lilac', 'votive', 'gears', 'bush', 'lilac', 'handbells', 'chains', 'votive', 'lilac', 'gears', 'pew', 'bush'],
    'ratchet-bed': ['gears', 'chains', 'gears', 'crates', 'bush', 'gears', 'weights', 'bush', 'coil', 'lilac', 'gears'],
    'broken-tooth-vault': ['gears', 'shelves', 'table', 'crates', 'chains'],
    'damper-shelf': ['rods', 'gears', 'beams', 'votive', 'lilac', 'keys', 'chains', 'bush', 'bush', 'handbells', 'crates'],
    'music-box': ['lilac', 'votive', 'bush', 'bush', 'keys', 'lilac', 'effigy', 'bush', 'gears', 'votive', 'lilac', 'votive', 'keys', 'pew', 'bush'],
    'missing-teeth': ['keys', 'lilac', 'votive', 'gears', 'bush', 'bush', 'lilac', 'chains'],
  },
  heart: { 'crown-hatch': ['gears', 'crates', 'chains'], 'damper-shelf': ['beams', 'gears', 'keys'], 'missing-teeth': ['keys', 'pew', 'gears'] },
  fill: { 'crown-hatch': ['gears', 'stones', 'chest', 'barrels'], 'winding-key': ['gears', 'chains'], 'ratchet-bed': ['gears', 'chains', 'crates'], 'broken-tooth-vault': ['chest'], 'damper-shelf': ['music', 'gears', 'crates', 'chest'], 'music-box': ['keys', 'effigy', 'stones', 'bier', 'gears', 'bush', 'keys'], 'missing-teeth': ['stones', 'keys', 'chest'] },
  ways: ['bush', 'gears', 'chains', 'keys', 'chest', 'stones'],
  aisles: { 'crown-hatch': ['s', 4.6, ['gears', 'crates']], 'winding-key': ['s', 4.6, ['pews', 'bush', 'gears']], 'ratchet-bed': ['s', 4.4, ['chains', 'gears']], 'damper-shelf': ['e', 4.6, ['rods', 'crates']], 'music-box': ['s', 4.4, ['bush', 'pew', 'keys']], 'missing-teeth': ['w', 4.4, ['keys', 'gears']] },
  notes: {
    differ: [
      ['The cylinder is far larger than planned', 'The plan has a barrel of 6.5 m on the edge of the floor. In the painting it is the whole back of the room. It is now 34 m long and stands about 17 m high on its steps, on the middle line, just behind the low wall.'],
      ['The comb stands behind the cylinder', 'The plan has it 4 m behind the barrel. The larger barrel needs that space, so the comb is further back and about 42 m high. The gap in its teeth shows black sky, as the plan asks.'],
      ['The red chapel cannot be reached', 'The painting has a chapel with steps on the left. The plan has no room there, so it stands across a gap as scenery.'],
      ['The climb is a little higher than planned', 'The plan climbs 16 m. The Damper shelf and the Music box now lie at 16 m and the Missing teeth at 22 m, for the long timber stair of the climb painting.'],
      ['There is no roof over the timber stair', 'The climb painting is indoors. From the game camera a roof would hide you, so the steel teeth hang over the way from a few frames, and the top is open.'],
    ],
    changed: ['The great winding key stands north of its room with wheels round it, as painted, 28 m high.', 'Coils as tall as towers, dark pipes and gears stand beside the long stair.', 'The Ratchet bed has brass teeth all round its edge.', 'The keys on the steps of the cylinder are broken in places, and loose ones lie about the room.', 'Spare gears, keys, pews and lilac trees fill the edges. None of it is inside a fight’s clear ring.', 'Aisles outside the low walls carry some rooms on past their edges. You can see into them but not walk there.'],
  },
  views: [
    { name: 'The Music box', art: 'choir-veil-1', at: [-92, 60, -4], look: [-96, 27, -100], stand: [-86, -78] },
    { name: 'The timber stair', art: 'choir-veil-2', at: [-27, 11, 106], look: [-4, 25, 30], stand: [-25, 92] },
    { name: 'Winding key', art: 'choir-veil-3', at: [-56, 42, 194], look: [-60, 10, 130], stand: [-58, 146] },
    { name: 'The cylinder', art: 'choir-veil-4', at: [-58, 40, -86], look: [-88, 26, -128], stand: [-74, -104] },
  ],
  build(k) {
    const { at, arcade, piece, add, mul, dir } = k, o = organ(k), g = instruments(k, o), along = (id, t) => { const c = k.room(id); return c.entry + (c.leave - c.entry) * t; };
    // The hatch in the casing of the organ
    o.front({ x: -178, y: 107 }, 34, 42, 0, { d: 8, flyers: false, rose: false }); g.wheelwork({ x: -204, y: 128 }, 0, 8, { angle: 80, base: DEEP }); arcade('crown-hatch', 'w', { h: 10, broken: 2 }); o.petals(at('crown-hatch'), 10, 0, 8); o.runner('p-hatch-key'); k.beside('p-hatch-key', 11, (p, h) => k.standard(p, h), { from: 7 }); for (const t of [0.14, 0.86]) o.arch('p-hatch-key', along('p-hatch-key', t), { h: 9.4, w: 1.6 }); g.gantry('p-hatch-key', along('p-hatch-key', 0.5), { h: 10, load: 'tines' });

    // The winding key among its wheels, under a red rose
    { const c = at('winding-key'); for (const [r, w] of [[13.7, 0.2], [10.6, 0.5], [6.4, 0.2], [3.4, 0.2]]) k.band(c, r, w, 4.05, S.brass); for (let i = 0; i < 8; i++) { const u = dir(i * 45); k.band(add(c, mul(u, 10.6)), 1.5, 0.14, 4.055, S.gold); k.line(add(c, mul(u, 3.4)), add(c, mul(u, 9)), 0.14, 4, S.brass); } }
    { const p = { x: -72, y: 113 }; o.rock(p, 14, 2.6); piece('aisle').box(p, 34, 21, 2.4, 1.5, C.stone); g.windingKey(p, 4, 28, { angle: 8 }); g.wheelwork({ x: -87, y: 117 }, 3.8, 5, { angle: -14, base: 3.4, small: false }); g.wheelwork({ x: -57.6, y: 114 }, 3.8, 4.4, { angle: 18, base: 3.4, small: false, tint: S.gold }); } g.flank({ x: -74, y: 96 }, 50, 50, 4, 'pwpwp', { reach: 4 }); { const p = add(at('winding-key'), { x: 24, y: -23.6 }); if (k.free(p, 1.5)) { k.corbel(k.edge('winding-key', p), p, 3.98, 3.6); o.bellFrame(p, 4, 6, { w: 2.8 }); } } for (const [u, v, a] of [[-32.4, 16, -90], [32.4, 14, 90]]) { const p = add(at('winding-key'), { x: u, y: v }); if (k.free(p, 1.5)) { k.corbel(k.edge('winding-key', p), p, 3.98, 3.6); o.bellFrame(p, 4, 6, { w: 2.8, angle: a }); } } o.window({ x: -99, y: 160 }, 14, 28, 4, { angle: -90, worn: 0.6 });
    for (const t of [0.1, 0.9]) o.arch('p-key-ratchet', along('p-key-ratchet', t), { h: 9.4, w: 1.6 }); for (const t of [0.36, 0.64]) g.gantry('p-key-ratchet', along('p-key-ratchet', t), { h: 10, load: 'bell' }); o.runner('p-key-ratchet'); k.beside('p-key-ratchet', 12, (p, h) => k.standard(p, h), { from: 7 }); g.wheelwork({ x: 6, y: 146 }, 0, 9, { angle: -28, base: DEEP });

    // The long stair through the works: coils, dark pipes, wheels on its left, steel teeth over it
    { const c = k.room('p-key-damper'), a = Math.atan2(c.forward.y, c.forward.x) * (180 / Math.PI), P = (t, d) => k.onPath(c, along('p-key-damper', t), d), h = (t) => c.heightAt(P(t, 0));
      for (const [t, load] of [[0.08, 'bell'], [0.24, 'tines'], [0.4, 'tines'], [0.56, 'bell'], [0.72, 'tines'], [0.88, 'tines']]) g.gantry('p-key-damper', along('p-key-damper', t), { h: 11, load }); k.beside('p-key-damper', 6.4, (p, y) => piece('rail').box(p, 0.6, 0.6, y - 1.8, 3.4, S.oak)); o.runner('p-key-damper', { d: [-3.4, 3.4] });
      for (const [t, r] of [[0.16, 1.7], [0.34, 2], [0.52, 1.8]]) { const p = P(t, -11); if (!k.free(p, 3.9)) continue; piece('leg').drum(p, 3.9, DEEP, h(t) - 6 - DEEP, C.dark, 10); g.spring(piece('great spring'), p, h(t) - 5.8, r, 22, 8, S.brass, a); }
      for (const [t, w] of [[0.22, 26], [0.46, 26], [0.7, 22]]) { const p = P(t, -20), q = piece('dark pipes'), f = o.frame(p, a); if (!k.free(p, 8)) continue; q.box(f(0, -1.6), w, 3, DEEP, h(t) + 40 - DEEP, C.dark, a).box(f(0, 1.2), w, 3, DEEP, h(t) - 2 - DEEP, S.oak, a); o.rank(q, f, a, -w / 2 + 0.6, w / 2 - 0.6, 1.4, 1, h(t) - 1.6, (u) => 25 + 7 * Math.abs(u - 0.5), { foot: 0.8, tint: S.dull }); o.glass(q, f, a, 0, 0, 6, h(t) + 28.4, 10);
        // a second train of wheels, on axles that come out between the pipes
        { const b = piece('wheel train'), Y = h(t) + 13; for (const [u, v, r, tint] of [[-7.4, 0, 3.6, C.metal], [-2.2, 3.2, 2.7, S.gold], [2.6, 0.4, 3, C.metal], [7.6, 3.4, 2.9, S.gold]]) { if (Math.abs(u) + r > w / 2) continue; b.bar(o.at3(f, u, Y + v, -0.4), o.at3(f, u, Y + v, 3.9), 0.6, G.steel); g.gear(b, f, u, Y + v, r, 3.3, { tint, t: 0.5 }); } } }
      // the frames over the stair are braced against each other, crosswise, on the side of the works
      { const q = piece('cross brace'), H = (t) => c.heightAt(P(t, 0)); for (const [a_, b_] of [[0.08, 0.24], [0.24, 0.4], [0.4, 0.56], [0.56, 0.72], [0.72, 0.88]]) { const A = P(a_, -6.1), B = P(b_, -6.1), ha = H(a_), hb = H(b_), at_ = (p, y) => [p.x, y, p.y]; q.bar(at_(A, ha + 4), at_(B, hb + 9.6), 0.5, S.oak, 0.5).bar(at_(A, ha + 9.6), at_(B, hb + 4), 0.5, S.oak, 0.5).bar(at_(A, ha + 4), at_(B, hb + 4), 0.44, S.oak, 0.5); } }
      for (const [t, r] of [[0.27, 4.4], [0.43, 5.4], [0.6, 4.6]]) { const p = P(t, -12); if (k.free(p, r + 0.4)) g.wheelwork(p, h(t) - 2, r, { angle: a, base: DEEP, small: false, tint: t === 0.43 ? S.gold : C.metal }); }
      for (const [t, r] of [[0.3, 7], [0.56, 6]]) { const p = P(t, 13); if (k.free(p, r + 1)) g.wheelwork(p, h(t) - 12, r, { angle: a, base: DEEP }); } }

    // The ratchet bed: brass teeth all round, the pawl that held them
    { const q = piece('ratchet teeth'), y = 8; for (const run of k.rim('ratchet-bed', () => true)) for (const p of k.places(run, 3.4, 1.2)) { if (!k.free(p, 0.9)) continue; const a = Math.atan2(p.n.y, p.n.x) * (180 / Math.PI), f = o.frame(p, a); q.hull([o.at3(f, -1.2, y - 2.6, -1.3), o.at3(f, -1.2, y - 2.6, 1.3), o.at3(f, -1.2, y - 0.3, 1.3), o.at3(f, -1.2, y - 0.3, -1.3)], [o.at3(f, 1.6, y - 2.2, -1.2), o.at3(f, 1.6, y - 2.2, -0.2), o.at3(f, 1.6, y - 0.6, -0.2), o.at3(f, 1.6, y - 0.6, -1.2)], S.brass); } } o.petals(at('ratchet-bed'), 12.4, 8, 8); g.wheelwork({ x: 92, y: 56 }, 6, 9, { angle: 8, base: DEEP, tint: S.gold }); g.wheelwork({ x: 118, y: 72 }, 4, 6.4, { angle: 60, base: DEEP }); arcade('ratchet-bed', 'w', { h: 9, broken: 2 }); o.window({ x: 104, y: 44 }, 22, 36, 8, { worn: 0.4 });
    k.vault('p-ratchet-vault', { h: 6 }); for (let a = 0; a < 360; a += 45) { const p = add(at('broken-tooth-vault'), mul(dir(a + 20), 16.6)); if (!k.free(p, 1.2)) continue; k.ledge('broken-tooth-vault', p); piece('steel tooth').box(p, 1.2, 2.6, 0, a > 160 && a < 330 ? 22 : 9.4, G.steel, a + 20); }
    o.runner('p-ratchet-damper'); k.beside('p-ratchet-damper', 10, (p, h) => k.standard(p, h), { from: 7 }); for (const t of [0.12, 0.5, 0.88]) g.gantry('p-ratchet-damper', along('p-ratchet-damper', t), { h: 10.5, load: t === 0.5 ? 'bell' : 'tines' });

    // The damper shelf, padded with felt
    { const q = piece('felt dampers'), y = D; for (let i = 0; i < 8; i++) { const p = { x: 8 + i * 7, y: -66.4 }; if (!k.free(p, 2)) continue; q.box(p, 5.4, 3.4, DEEP, y + 4 - DEEP, S.oak).wheel(p, y + 5, 2.1, 5.4, 0, FELT, 12); q.box({ x: p.x, y: p.y - 1.4 }, 1, 1, y + 3.8, 9, S.oak); } } g.comb({ x: 34, y: -76 }, D, 58, 34); o.petals(at('damper-shelf'), 10, D, 6); arcade('damper-shelf', 'e', { h: 10, broken: 2 });
    k.beside('p-damper-box', 9, (p, h) => piece('post').box(p, 1.2, 1.2, h - 1.6, 3.1, C.pale)); o.runner('p-damper-box', { w: 5, d: [0], tint: FELT }); for (const t of [0.14, 0.86]) o.arch('p-damper-box', along('p-damper-box', t), { h: 10.5, w: 1.8, broken: t > 0.5 });

    // The music box. The cylinder on its broken keys, pipes behind it, and the comb with its gap against the black
    const c = at('music-box'); for (const [r, w, t] of [[19.4, 0.3, S.brass], [17.6, 0.8, C.pale], [11, 0.4, S.brass], [9.4, 1.2, C.pale], [5.6, 0.8, C.pale], [2.6, 0.2, S.gold]]) k.band(c, r, w, D + 0.05, t); for (let i = 0; i < 8; i++) { const u = dir(i * 45); k.line(add(c, mul(u, 11.2)), add(c, mul(u, 17)), i % 2 ? 0.2 : 0.7, D, S.brass); }
    g.cylinder({ x: -86, y: -117.4 }, D - 0.6, 34, 5.6, { steps: 6, dy: 0.86, dd: 1.6 }); { const p = { x: -86, y: -148 }, f = o.frame(p, 0), q = piece('music organ'); q.box(f(0, -2), 40, 5, DEEP, D + 20 - DEEP, S.oak).box(f(0, -2), 41, 5.6, D + 19.6, 0.8, S.brass); for (const [a, b, h] of [[-19, -12.6, 22], [-11.8, -4.2, 28], [-3.4, 3.4, 33], [4.2, 11.8, 28], [12.6, 19, 22]]) { o.rank(q, f, 0, a, b, -0.4, 0.66, D + 20.6, (t) => h * (0.76 + 0.24 * (1 - 2 * Math.abs(t - 0.5))) - 3, { foot: 0.4 }); for (const u of [a - 0.4, b + 0.4]) o.pinnacle(q, f(u, -0.4), 0.8, D + 19, D + 18 + h); } for (const s of [-1, 1]) { const A = f(s * 25, 1); q.box(A, 5, 6, DEEP, D + 34 - 6 * (s > 0 ? 1 : 0) - DEEP, C.stone); const B = f(s * 37, 1), b = piece('great buttress'); if (k.free(B, 2.4)) { o.pinnacle(b, B, 3.2, DEEP, D + 22); o.flyer(b, [B.x, D + 14, B.y], [A.x + s * 2, D + 25, A.y], 1.5); } } }
    for (const s of [-1, 1]) g.wheelwork({ x: -86 + s * 23, y: -120.4 }, D - 1.4, 4.6, { angle: s * -14, base: DEEP, small: false, tint: s > 0 ? S.gold : C.metal }); // its wheels come down to the edge of the floor
    g.comb({ x: -86, y: -164 }, D, 62, 42, { gap: 0.13, off: -0.3 }); g.chapel({ x: -153, y: -72 }, 30, D + 2.6, { angle: -36, h: 48, flyers: true });
    for (const [u, v] of [[-30, 32], [30, 32], [0, 34], [-42, 12], [40, -12]]) o.censer('music-box', add(c, { x: u, y: v }), { h: 8, drop: 4 }); for (const [u, v] of [[-31, 26], [31, 26], [30, -26]]) { const p = add(c, { x: u, y: v }); if (k.free(p, 1.4)) { k.corbel(k.edge('music-box', p), p, D - 0.02, 3.4); o.tree(p, D, 6); } }
    // through the gap
    g.keystair('p-box-teeth', { plain: 0.4 }); k.beside('p-box-teeth', 8, (p, h) => piece('post').box(p, 1.1, 1.1, h - 1.6, 3, C.pale)); g.gantry('p-box-teeth', along('p-box-teeth', 0.86), { h: 11, load: 'tines' }); g.comb({ x: -184, y: -166 }, T, 38, 30, { gap: 0.3, off: 0 }); o.petals(at('missing-teeth'), 9, T, 6); arcade('missing-teeth', 's', { h: 6, broken: 2 });

    k.craft?.socle?.({ x: -170, y: 10 }, 30, 70, 17.6, 20); // the long wall seen from the Winding key has ledges and blind arches down to the clouds
    g.far([['keep', -100, 40, 24, 46, { angle: 12 }], ['keep', -50, 20, 20, 54, { angle: -8 }], ['nave', 110, -10, 30, 76, 50, { angle: 80 }], ['nave', -170, 10, 30, 70, 40, { angle: 20 }], ['keep', 90, -80, 22, 70, { angle: 10 }], ['keep', 90, 150, 22, 16, { angle: 14 }], ['keep', 176, 60, 22, 36, { angle: -10 }], ['nave', -230, -90, 28, 70, 56, { angle: 80 }], ['keep', -20, 196, 18, -8, { spire: 8 }], ['facade', 40, 176, 34, 26, 0, 172, { base: 60 }]]);
    k.aqueduct({ x: 140, y: -10 }, { x: 270, y: -40 }, 34, { broken: 4 }); k.aqueduct({ x: -190, y: 60 }, { x: -310, y: 30 }, 22, { broken: 4 }); k.aqueduct({ x: 30, y: -130 }, { x: 160, y: -150 }, 38, { broken: 5 });
    for (const r of k.floor.roads) k.legs(r.item.id, 14, DEEP); k.feet(k.floor.rooms.map((r) => r.item.id)); for (const [x, z, y, r] of [[-130, 90, -4, 10], [10, 20, -6, 6], [120, 130, -6, 10], [-150, -20, 6, 9], [70, -120, 24, 11], [-210, -30, 10, 12]]) k.islet({ x, y: z }, y, r);

    return { 'z-box-inlay': () => {} };
  },
};
