// The Choir Stair, level 4, Choir Loft. Plan: plans/04-choir-stair/choir-loft. Art: 01 climax (Baton loft), 02 climb mood (the pipe wall between
// Voicing room and Pipe backs), 03 arena (Metronome stairhead), 04 prop sheet of the conductor's balcony
import { C } from './kit.js';
import { instruments } from './instruments.js';
import { DEEP, organ, S } from './organ.js';

const L = 18, R = 24;

export default {
  slug: 'choir-loft', realm: 'The Choir Stair', title: 'Choir Loft', plan: 'plans/04-choir-stair/choir-loft/choir-loft.cirrus.json',
  shrink: { 'voicing-room': { w: 50, h: 36 }, 'pipe-backs': { w: 50, h: 38 }, 'sounding-board': { w: 60, h: 33 }, 'metronome-stairhead': { w: 48, h: 40 }, 'baton-loft': { w: 66, h: 56 } },
  mouths: 5,
  change: {
    'metronome-stairhead': { level: L }, 'baton-loft': { level: L }, 'beat-rail': { level: R }, 'p-sounding-stairhead': { end: L }, 'p-pipebacks-loft': { end: L }, 'p-stairhead-loft': { level: L, end: L }, 'p-loft-rail': { level: L, end: R },
    'z-metronome': { x: 66.4, y: -105, w: 10.2, h: 6.3, angle: -38, height: 26 }, 'z-rostrum': { x: 88, y: -111.2, w: 12, h: 4, angle: 0, height: 3.2 },
  },
  sets: {
    'organ-door': ['piperack', 'lilac', 'crates', 'console', 'bush', 'bellows', 'cart', 'pews', 'barrels'],
    'voicing-room': ['piperack', 'bellows', 'pews', 'lilac', 'piperack', 'table', 'pew', 'bush', 'music', 'pew', 'handbells', 'console', 'lilac'],
    'pipe-backs': ['piperack', 'crates', 'bellows', 'lilac', 'pews', 'handbells', 'bush', 'pew', 'beams', 'music', 'piperack'],
    'tuning-chest': ['bellows', 'gears', 'books', 'table', 'votive'],
    'sounding-board': ['piperack', 'lilac', 'pews', 'handbells', 'bush', 'pew', 'oldbell', 'lilac', 'music', 'bush', 'books', 'console'],
    'metronome-stairhead': ['console', 'lilac', 'pews', 'votive', 'lilac', 'pew', 'bush', 'lilac', 'pew', 'votive', 'lilac', 'pews', 'handbells'],
    'baton-loft': ['votive', 'lilac', 'bush', 'pew', 'music', 'lilac', 'bush', 'votive', 'music', 'pew', 'bush', 'lilac', 'lectern', 'pews'],
    'beat-rail': [['lectern', 7, 6, 180], 'lilac', 'pews', 'shrine', 'bush', 'votive', 'gears', 'pew', 'music', 'lilac'],
  },
  heart: { 'organ-door': ['pews', 'crates', 'pew'], 'sounding-board': ['pews', 'stones'] },
  fill: { 'organ-door': ['piperack', 'table', 'stones'], 'voicing-room': ['piperack', 'music', 'pew', 'books', 'chest'], 'pipe-backs': ['piperack', 'pew', 'table', 'books', 'barrels'], 'sounding-board': ['pews', 'piperack', 'stalls', 'bier', 'music', 'pew', 'table', 'books', 'bush', 'chest'], 'metronome-stairhead': ['pews', 'music', 'effigy', 'pew'], 'baton-loft': ['stalls', 'pews', 'music', 'pew', 'effigy', 'lilac', 'books'], 'beat-rail': ['music', 'chest', 'pew'], 'tuning-chest': ['chest'] },
  ways: ['bush', 'music', 'pew', 'handbells', 'chest', 'books', 'stones'],
  aisles: { 'organ-door': ['ws', 4.6, ['piperack', 'crates', 'bellows']], 'voicing-room': ['s', 4.8, ['pew', 'bush', 'books']], 'pipe-backs': ['es', 4.6, ['piperack', 'pew', 'oldbell']], 'sounding-board': ['es', 4.8, ['pews', 'effigy', 'stalls']], 'metronome-stairhead': ['e', 4.6, ['pews', 'bush']], 'baton-loft': ['s', 4.4, ['bush', 'pew']], 'beat-rail': ['es', 4.4, ['stalls', 'books']] },
  notes: {
    differ: [
      ['The court is 38 m clear, not a small round floor', 'The painted floor is about 20 m across. The duel needs 38 m clear, so the floor is wider and the metronome, the organ and the red chapel are larger to match.'],
      ['The metronome is 26 m high', 'The plan has it at 12 m. In the painting it is by far the tallest thing on the floor, so I raised it. It keeps the plan’s place, more than 22 m from the middle.'],
      ['The organ with the gilt rays stands across a gap', 'The prop sheet has it directly behind the conductor. The plan asks for dark, open sky behind the baton. I kept the gap and put the organ on its own rock beyond it, on the middle line of the court.'],
      ['The red chapel cannot be reached', 'The painting has steps up to it. The plan has no room there, so its steps are choked with stone. It stands in the east, because the last stair leaves in the north-east.'],
      ['The climb is higher than planned', 'The plan climbs 16 m. The climb painting shows long stairs up a wall of pipes, so it now climbs 24 m: the Stairhead and the Baton loft lie at 18 m and the Beat rail at 24 m.'],
    ],
    changed: ['A wall of pipes with timber galleries, copper wind ducts and ruby windows runs along the whole climb, as painted.', 'Bells hang in timber frames over the way to the Sounding board.', 'The Stairhead has the painted organ on its west side, small bells in frames, and a tower at the far end of the bridge.', 'The rostrum is a low balcony of oak with the score on it. It is 3.2 m high, as planned.', 'Pews, music stands, loose pipes and lilac trees fill the edges. None of it is inside a fight’s clear ring.', 'Aisles outside the low walls carry some rooms on past their edges. You can see into them but not walk there.'],
  },
  views: [
    { name: 'The Baton loft', art: 'choir-loft-1', at: [92, 58, -18], look: [97, 24, -100], stand: [88, -76] },
    { name: 'The wall of pipes', art: 'choir-loft-2', at: [-106, 12, 133], look: [-80, 21, 90], stand: [-83, 107] },
    { name: 'Metronome stairhead', art: 'choir-loft-3', at: [114, 46, 56], look: [110, 19, 8], stand: [112, 16] },
    { name: 'The conductor’s organ', art: 'choir-loft-4', at: [124, 46, -84], look: [88, 30, -132], stand: [90, -100] },
  ],
  build(k) {
    const { at, arcade, piece, add, mul, dir } = k, o = organ(k), g = instruments(k, o);
    // The organ door: oak and iron, in the foot of the western front
    o.front({ x: -188, y: 92 }, 34, 42, 0, { d: 8, flyers: false }); arcade('organ-door', 'w', { h: 11, every: 8, broken: 3 }); o.arch('p-door-voicing', k.room('p-door-voicing').entry + 4, { h: 8, broken: false }); k.beside('p-door-voicing', 9, (p, h) => k.standard(p, h));

    // The wall of pipes, all along the north of the climb: ruby windows between ranks as tall as houses, galleries of oak, copper ducts under them
    g.flank({ x: -113, y: 92.6 }, 50, 44, 4, 'pwpwp', { reach: 7 }); { const p = { x: -74.6, y: 88 }, f = o.frame(p, 14), q = piece('pipe wall'); q.box(f(0, -1.6), 22, 3, DEEP, 60 - DEEP, C.stone, 14).box(f(0, 1.2), 17, 2.6, DEEP, 13 - DEEP, S.oak, 14); o.rank(q, f, 14, -8.6, 8.6, 1.4, 0.62, 13, (t) => 25 - 9 * Math.abs(t - 0.35)); o.balcony(q, f, 14, -5, 40, 9, 2); o.glass(q, f, 14, 5.5, 0.05, 5, 42, 13); }
    piece('plinth').box({ x: -113, y: 94.9 }, 50, 1.4, DEEP, 3.6 - DEEP, C.stone); for (const [x, y, h] of [[-128, 6, 0], [-108, 5, 3], [-92.6, 7, 1]]) { o.duct([[x, 3, 94.7], [x, y + 4, 94.7], [x + 5, y + 4, 94.7], [x + 5, y + 11 + h, 94.7]], 0.62); piece('copper still').drum({ x: x > -100 ? x - 4 : x + 8.4, y: 94.6 }, 0.9, 3.5, 3.5 + h, S.brass, 10).drum({ x: x > -100 ? x - 4 : x + 8.4, y: 94.6 }, 0.9, 7 + h, 1.4, S.gold, 10, 0.3); }
    { const q = piece('timber gallery'), Y = 21; for (let i = 0; i < 6; i++) { const x = -136 + i * 9.4; q.bar([x, Y - 5, 92.8], [x, Y - 0.2, 98.4], 0.5, S.oak).box({ x, y: 98.3 }, 0.36, 0.36, Y, 1.5, S.oak); } q.box({ x: -113, y: 95.6 }, 49, 6, Y - 0.3, 0.5, S.oak).box({ x: -113, y: 98.4 }, 49, 0.2, Y + 1.4, 0.2, S.oak).box({ x: -113, y: 98.4 }, 49, 0.14, Y + 0.7, 0.14, S.dark); }
    o.runner('p-voicing-pipebacks'); k.beside('p-voicing-pipebacks', 7, (p, h) => k.standard(p, h), { from: 5 }); o.petals(at('voicing-room'), 11.5, 4, 6); arcade('voicing-room', 'w', { h: 9, broken: 2 });
    // the great arch that crosses the sky beyond the stair
    { const q = piece('great arch'), a = { x: -50, y: 66 }, b = { x: -8, y: 62 }; for (const p of [a, b]) q.box(p, 4.4, 4.4, DEEP, 34 - DEEP, C.stone).box(p, 5.4, 5.4, 32, 1.4, C.pale); q.arch(a, b, 34, 2.6, C.stone, 0.32); q.box({ x: -29, y: 64 }, 46, 3.4, 47.4, 1.2, C.pale, -5.4); for (const p of [a, b]) { q.box(p, 2.8, 2.8, 33.4, 14.1, C.stone); o.pinnacle(q, p, 1.9, 48.4, 53, -5.4); } }

    // Pipe backs: behind the pipes, with the hatch to the small bellows cupboard
    o.case_({ x: -41, y: 70.6 }, 9, 34, 8, { base: DEEP, d: 4 }); g.flank({ x: 15, y: 82 }, 34, 40, 8, 'wpw', { reach: 5 }); o.works({ x: -64, y: 134 }, 9, 9, 26, 4, { angle: 6 }); arcade('pipe-backs', 's', { h: 6, broken: 2 });
    k.vault('p-pipebacks-chest', { h: 6 }); for (let a = 130; a < 400; a += 30) { const p = add(at('tuning-chest'), mul(dir(a), 14.6)); if (!k.free(p, 1)) continue; k.ledge('tuning-chest', p); piece('bellows post').box(p, 0.9, 0.9, 3, 5 + 8, S.oak, a); } o.works({ x: -110, y: 14 }, 16, 11, 30, 8, { angle: -30 }); g.windChest({ x: -82, y: 10 }, 9, 13, 8, { angle: 10 });

    // The sounding board, under timber frames with bells
    for (const s of [0.3, 0.75]) { const c = k.room('p-pipebacks-sounding'); g.gantry('p-pipebacks-sounding', c.entry + (c.leave - c.entry) * s, { h: 10, load: 'bell' }); } { const c = k.room('p-voicing-sounding'); for (const s of [0.25, 0.5, 0.75]) (s === 0.5 ? g.bellArch : g.gantry)('p-voicing-sounding', c.entry + (c.leave - c.entry) * s, { h: s === 0.5 ? 12 : 9, load: 'bell' }); } k.beside('p-voicing-sounding', 7, (p, h) => k.standard(p, h), { from: 9 });
    o.window({ x: 44, y: 88 }, 18, 34, 8, { worn: 0.3 }); o.case_({ x: 62, y: 87.6 }, 12, 30, 8, { base: DEEP, d: 4 }); o.window({ x: 91.6, y: 116 }, 20, 26, 8, { angle: 90, worn: 0.6 }); o.runner('p-sounding-stairhead'); o.arch('p-sounding-stairhead', k.room('p-sounding-stairhead').entry + 6, { h: 9, w: 1.7 }); k.beside('p-sounding-stairhead', 9, (p, h) => k.standard(p, h), { from: 9 });
    o.runner('p-pipebacks-loft'); { const c = k.room('p-pipebacks-loft'); for (const s of [0.16, 0.4, 0.64, 0.86]) o.arch('p-pipebacks-loft', c.entry + (c.leave - c.entry) * s, { h: 8 }); } k.beside('p-pipebacks-loft', 12, (p, h) => k.standard(p, h), { from: 9 });

    // The stairhead: an eight-sided floor laid with brass, the painted organ in the west, churches with red windows round it
    { const c = at('metronome-stairhead'); for (const r of [6, 9.5]) k.band(c, r, 0.16, L + 0.05, S.brass); k.band(c, 3, 0.16, L + 0.05, S.gold); for (let i = 0; i < 8; i++) { const u = dir(i * 45 + 22.5), n = dir(i * 45 + 112.5); for (const d of i % 2 ? [0] : [-0.5, 0, 0.5]) k.line(add(add(c, mul(u, 3.1)), mul(n, d)), add(add(c, mul(u, 12.6)), mul(n, d)), 0.12, L, S.brass); k.band(add(c, mul(u, 9.5)), 1.1, 0.12, L + 0.055, S.gold); } }
    o.front({ x: 82.6, y: 9 }, 30, 42, L, { angle: -76, d: 7, flyers: false, name: 'stairhead organ' }); for (const [x, y, a] of [[142, 32, 82], [141, 8, 98]]) o.window({ x, y }, 19, 36, L, { angle: a, worn: 0.3 }); { const q = piece('great buttress'); for (const [x, y] of [[152, 20], [154, -4]]) { o.pinnacle(q, { x, y }, 3, DEEP, 44); o.flyer(q, [x, 36, y], [142, 46, y + 2], 1.3); } }
    for (const [u, v] of [[-14, -21.6], [18, -21.6]]) { const p = add(at('metronome-stairhead'), { x: u, y: v }); if (k.free(p, 1.5)) { k.corbel(k.edge('metronome-stairhead', p), p, L - 0.02, 3.4); o.bellFrame(p, L, 5, { w: 2.4 }); } } o.censer('metronome-stairhead', add(at('metronome-stairhead'), { x: 23, y: 19 }), { h: 8 });
    // the bridge to the loft, on wide arches
    k.beside('p-stairhead-loft', 9, (p, h) => piece('post').box(p, 1.1, 1.1, h - 1.6, 3, C.pale)); o.arch('p-stairhead-loft', k.room('p-stairhead-loft').entry + 5, { h: 9, w: 1.7 }); o.arch('p-stairhead-loft', k.room('p-stairhead-loft').leave - 14, { h: 9, w: 1.7, broken: false }); o.runner('p-stairhead-loft');

    // The Baton loft. Over the gap in the north the conductor's organ with its fan of brass, the niche of the metronome on the left, the red chapel on the right
    const c = at('baton-loft'), N = { x: 88, y: -138 }; for (const r of [17.6, 13.4, 9, 5.4]) k.band(c, r, r === 9 ? 0.34 : 0.18, L + 0.05, r === 9 ? S.gold : S.brass); for (let i = 0; i < 8; i++) { const u = dir(i * 45); k.line(add(c, mul(u, 2.4)), add(c, mul(u, 13.4)), 0.2, L, S.brass); const m = add(c, mul(u, 15.5)), n = dir(i * 45 + 90); for (const e of [-1, 1]) { k.line(add(m, mul(u, 2)), add(m, mul(n, e * 1.3)), 0.16, L, S.gold); k.line(add(m, mul(u, -2)), add(m, mul(n, e * 1.3)), 0.16, L, S.gold); } } k.band(c, 2.4, 0.2, L + 0.05, S.gold);
    o.rock(N, 30, L - 4); piece('organ loft').box({ x: N.x, y: N.y + 4 }, 44, 24, L - 5, 5, C.stone).box({ x: N.x, y: N.y + 4 }, 44.8, 24.8, L - 1.5, 0.7, C.pale); if (k.craft?.rail) { const [x, y] = [N.x, N.y + 4], i = { x, y }, e = (u, v) => ({ x: x + u, y: y + v }); for (const [a, b] of [[e(-21.6, -4), e(-21.6, 11.6)], [e(21.6, -4), e(21.6, 11.6)], [e(-21.6, 11.6), e(-5, 11.6)], [e(5, 11.6), e(21.6, 11.6)], [e(-5, 11.6), e(-4.7, 13.9)], [e(-4.7, 13.9), e(-1.95, 16.7)], [e(-1.95, 16.7), e(1.95, 16.7)], [e(1.95, 16.7), e(4.7, 13.9)], [e(4.7, 13.9), e(5, 11.6)]]) k.craft.rail(a, b, L, i); } // round the floor, and round the pulpit in the middle of its front
    { const f = o.frame(N, 0), q = piece('conductor organ'); q.box(f(0, -4), 40, 6, L - 6, 11, S.oak).box(f(0, -4), 41, 6.6, L + 5, 0.6, S.brass); for (const s of [-1, 1]) { o.rank(q, f, 0, ...(s > 0 ? [3.4, 19] : [-19, -3.4]), -2, 0.62, L + 5.8, (t) => 17 - 10 * (s > 0 ? t : 1 - t) - (Math.abs((s > 0 ? t : 1 - t) - 0.16) < 0.1 ? 0 : 1.6)); q.box(f(s * 17, 1), 6, 3, L, 2.6, S.oak); for (let i = 0; i < 4; i++) q.bar(o.at3(f, s * 14, L + 2.6 + i * 0.3, 1), o.at3(f, s * 21, L + 2.7 + i * 0.4, 1), 2.4, i % 2 ? S.dark : 0x7a5f56, 0.4); } q.box(f(0, -2), 5.6, 3, L, 14, C.dark); o.glass(q, f, 0, 0, -0.45, 3.8, L + 4, 10); o.gable(q, f, 0, -2, 6.4, 3, L + 14, 5, S.gold); const y = piece('fan of rays'); for (const s of [-1, 1]) y.box(f(s * 12.9, -5.6), 1, 1, L + 5, 7, S.brass); g.rays(y, f, 0, L + 9, -5.6, 13, 38, 19); }
    { const e = { x: 58.6, y: -119.4 }, f = o.frame(e, -38); o.rock(f(0, -3), 19, L - 3.6); piece('pipe loft').box(f(0, -4), 26, 16, L - 4.6, 4.6, C.stone, -38).box(f(0, -4), 26.8, 16.8, L - 1.5, 0.7, C.pale, -38); const q = piece('metronome niche'); for (const s of [-1, 1]) { q.box(f(s * 9.4, -7), 4.4, 5, L - 6, 47, C.stone, -38); for (const [u, v] of [[-1.5, 0.4], [0, 1], [1.5, 0.4]]) o.pipe(q, f, -38, s * 8.8 + u, -3.8 + v, 0.72, L + 3, 31 - Math.abs(u) * 2); q.box(f(s * 4.7, -7), 4, 2.6, L - 1, 3, S.oak, -38).box(f(s * 8.8, -3.4), 5, 2.6, L - 1, 4.1, S.oak, -38).box(f(s * 8.8, -3.2), 5.4, 3, L + 24, 0.7, S.brass, -38); o.rank(q, f, -38, ...(s > 0 ? [3, 6.4] : [-6.4, -3]), -6.6, 0.34, L + 3, (t) => 13 + 7 * (s > 0 ? t : 1 - t)); o.pinnacle(q, f(s * 11.6, -4), 1.7, L - 4, L + 46, -38); const A = f(s * 19, -7); if (k.free(A, 2)) { const b = piece('great buttress'); o.pinnacle(b, A, 2.8, DEEP, L + 26, -38); o.flyer(b, [A.x, L + 19, A.y], o.at3(f, s * 11.4, L + 30, -7), 1.4); } } q.box(f(0, -9), 16, 1.6, L - 4, 42, C.stone, -38); o.glass(q, f, -38, 0, -8.1, 8, L + 8, 24); const a = f(-8, -6), b = f(8, -6); q.arch(a, b, L + 38, 2.2, C.pale, 0.62); }
    g.chapel({ x: 146, y: -85 }, 30, L + 2.4, { angle: 52, h: 42, seat: 'throne' });
    for (const [u, v] of [[-34, 6], [34, -12], [-27, 25], [27, 25]]) o.censer('baton-loft', add(c, { x: u, y: v }), { h: 9, drop: 4 }); for (const [u, v] of [[-30, -23], [30.4, 23], [-30, 23]]) { const p = add(c, { x: u, y: v }); if (!k.free(p, 1.3)) continue; k.corbel(k.edge('baton-loft', p), p, L - 0.02, 3.4); o.tree(p, L, 5.4); }
    o.arch('p-loft-rail', k.room('p-loft-rail').entry + 5, { h: 8 }); k.beside('p-loft-rail', 8, (p, h) => k.standard(p, h), { from: 8 }); arcade('beat-rail', 'ne', { h: 11, every: 8, w: 1.7, broken: 3 }); o.window({ x: 156, y: -170 }, 24, 36, R, { worn: 0.4 }); o.censer('beat-rail', add(at('beat-rail'), { x: 20, y: 4 }));

    k.keep({ x: -4, y: -46 }, 20, 50, { angle: 14 }); k.keep({ x: 40, y: 34 }, 20, 40, { angle: -8 }); k.keep({ x: 170, y: -30 }, 22, 58, { angle: 10 }); k.nave({ x: -60, y: -40 }, 28, 70, 44, { angle: 40 }); k.keep({ x: -150, y: 40 }, 22, 46, { angle: 12 }); k.nave({ x: 170, y: 90 }, 26, 60, 34, { angle: 96 }); k.keep({ x: -60, y: 176 }, 20, -8, { spire: 9 });
    k.aqueduct({ x: -50, y: 30 }, { x: 24, y: 10 }, 34, { broken: 5 }); k.aqueduct({ x: 180, y: -30 }, { x: 290, y: -60 }, 36, { broken: 4 }); k.aqueduct({ x: 60, y: 150 }, { x: 190, y: 172 }, -4, { base: -60, broken: 4 }); k.facade({ x: 30, y: -160 }, 38, 40, 20, 16, { base: 70 }); k.facade({ x: 130, y: 60 }, 24, 24, 6, 90);
    for (const r of k.floor.roads) k.legs(r.item.id, 16); k.feet(k.floor.rooms.map((r) => r.item.id));
    for (const [x, z, y, r] of [[20, -84, 6, 9], [118, -170, 26, 8], [-20, 20, -4, 10], [200, -110, 20, 14], [-150, 170, -10, 10], [60, -190, 30, 12]]) k.islet({ x, y: z }, y, r);

    return {
      'z-metronome': (i, h) => (k.craft?.metronome ?? g.metronome)(i, h, 26, { angle: -38 }), 'z-loft-inlay': () => {},
      'z-rostrum': (i, h) => { const q = piece('rostrum'); q.box(i, 12, 4, h, 0.9, S.oak).box(i, 11.4, 3.4, h + 0.9, 0.12, C.wood); for (const [u, v, w, d] of [[-5.8, 0, 0.3, 3.8], [5.8, 0, 0.3, 3.8], [-3.8, 1.8, 4, 0.3], [3.8, 1.8, 4, 0.3], [0, -1.8, 11.6, 0.3]]) q.box(add(i, { x: u, y: v }), w, d, h + 1.9, 0.2, S.gold); for (let j = 0; j < 7; j++) for (const v of [-1.8, 1.8]) if (v < 0 || Math.abs(j - 3) > 1) q.box(add(i, { x: (j - 3) * 1.93, y: v }), 0.24, 0.24, h + 0.9, 1.1, S.gold); q.box(add(i, { x: 0, y: -0.6 }), 0.3, 0.3, h + 0.9, 1.5, S.gold).box(add(i, { x: 0, y: -0.6 }), 1.7, 1, h + 2.4, 0.16, S.oak).box(add(i, { x: 0, y: -0.6 }), 1.4, 0.8, h + 2.56, 0.14, S.page); },
    };
  },
};
