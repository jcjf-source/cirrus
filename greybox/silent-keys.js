// The Choir Stair, level 11, The Silent Keys. Plan: plans/04-choir-stair/the-silent-keys. Art: 01 climax (Silent keys and the steps to Case opening),
// 02 climb mood (the tracker bridge), 03 arena (Warden passage), 04 prop sheet of the great organ and its key bed
import { C } from './kit.js';
import { G, instruments } from './instruments.js';
import { DEEP, organ, S } from './organ.js';

const K = 12, O = 18;

export default {
  slug: 'silent-keys', realm: 'The Choir Stair', title: 'The Silent Keys', plan: 'plans/04-choir-stair/the-silent-keys/the-silent-keys.cirrus.json',
  shrink: { 'valve-room': { w: 56, h: 36 }, 'tracker-hall': { w: 66, h: 38 }, 'service-turn': { w: 52, h: 40 }, 'warden-passage': { w: 66, h: 38 }, 'silent-keys': { w: 64, h: 52 } },
  mouths: 5, hold: { 'silent-keys': 15 },
  change: {
    'case-opening': { x: 112, y: 20, w: 46, h: 34, level: O }, 'ex-11': { x: 98, y: 14 }, 'p-keys-case': { a: { room: 'silent-keys', x: 0, y: -0.5 }, b: { room: 'case-opening', x: 0, y: 0.5 }, width: 22, end: O },
    'z-key-left': { height: 2.4 }, 'z-key-mid': { height: 2.4 }, 'z-key-right': { height: 2.4 },
  },
  add: [{ id: 'great-console', parent: 'case-opening', x: 112, y: 10.4, w: 7, h: 3.4, height: 3.4, draw: (k, i, h) => { const o = organ(k), f = o.frame(i, 0), q = k.piece('great console'); q.box(f(0, -0.4), 7, 2.6, h, 0.5, S.oak).box(f(0, -0.9), 5.4, 1.4, h + 0.5, 1.7, S.oak).box(f(0, 0.3), 4.6, 1, h + 0.5, 0.9, S.dark); for (let j = 0; j < 3; j++) q.box(f(0, 0.5 - j * 0.42), 4, 0.4, h + 1.4 + j * 0.26, 0.14, G.ivory).box(f(0, 0.4 - j * 0.42), 3.8, 0.18, h + 1.52 + j * 0.26, 0.07, G.ebony); q.bar(o.at3(f, -1.2, h + 2.25, -0.9), o.at3(f, 1.2, h + 2.25, -0.9), 1.1, S.page, 0.3).box(f(0, 1.35), 2.6, 0.6, h, 0.7, S.oak); for (const s of [-1, 1]) q.box(f(s * 2.6, -0.4), 0.4, 1.6, h + 1.4, 1.4, S.gold); } }],
  sets: {
    'stop-cupboard': ['shelves', 'piperack', 'console', 'crates', 'keys', 'barrels', 'shelves', 'table', 'books', 'chest'],
    'valve-room': ['bellows', 'rods', 'piperack', 'bellows', 'table', 'crates', 'bush', 'keys', 'bellows', 'beams', 'rods', 'barrels'],
    'tracker-hall': ['rods', 'piperack', 'rods', 'bellows', 'rods', 'crates', 'beams', 'keys', 'console', 'piperack', 'scaffold', 'coil'],
    'service-turn': ['rods', 'keys', 'crates', 'piperack', 'beams', 'rods', 'bush', 'bellows', 'lilac', 'table'],
    'ivory-bin': ['keys', 'shelves', 'keys', 'table', 'crates'],
    'warden-passage': ['stalls', 'lilac', 'keys', 'votive', 'rods', 'votive', 'lilac', 'music', 'bellows', 'bush', 'lilac', 'votive'],
    'silent-keys': ['lilac', 'lilac', 'keys', 'votive', 'bush', 'bush', 'keys', 'lilac', 'effigy', 'pew', 'bush', 'music', 'votive', 'keys'],
    'case-opening': ['keys', 'lilac', 'votive', 'music', 'votive', 'keys', 'bush', 'books', 'bush'],
  },
  heart: { 'stop-cupboard': ['piperack', 'crates', 'keys'], 'tracker-hall': ['piperack', 'rods', 'beams'], 'case-opening': ['music', 'pew', 'keys'] },
  fill: { 'stop-cupboard': ['table', 'console', 'keys', 'barrels', 'chest'], 'valve-room': ['piperack', 'keys', 'music', 'crates'], 'tracker-hall': ['keys', 'crates', 'piperack', 'barrels', 'coil', 'chest'], 'service-turn': ['keys', 'beams', 'music'], 'ivory-bin': ['chest'], 'warden-passage': ['keys', 'books'], 'silent-keys': ['keys', 'stones', 'bush'], 'case-opening': ['music', 'keys', 'stones'] },
  ways: ['bush', 'keys', 'coil', 'chest', 'books', 'stones'],
  aisles: { 'stop-cupboard': ['ne', 4.6, ['shelves', 'piperack', 'crates']], 'valve-room': ['n', 4.6, ['bellows', 'rods']], 'tracker-hall': ['w', 4.6, ['rods', 'piperack']], 'warden-passage': ['s', 4.6, ['pews', 'keys', 'bush']], 'silent-keys': ['s', 4.4, ['bush', 'keys', 'pew']] },
  notes: {
    differ: [
      ['The Case opening has moved to the north', 'The plan has it in the east, 95 m along. In the painting the steps of ivory and ebony climb straight ahead to the great organ. I moved the room to the north side of the Silent keys, so that the organ and the steps are on the middle line of the floor.'],
      ['The keyboard steps have plain stone in the middle', 'So they are painted. You walk on the plain steps, and the keys lie on both sides. The flight is 22 m wide, up from 13, and rises 6 m.'],
      ['The three consoles stand on the floor', 'The climax painting shows only one console, up by the pipes. The plan needs three low ones for the riddle. They keep their places and the free floor round them, and the fourth, great console stands above as scenery.'],
      ['The two red chapels cannot be reached', 'The painting has two chapels beside the floor. The plan has no rooms there, so they stand across a gap.'],
      ['There is no roof over the tracker bridge', 'The climb painting is indoors. From the game camera a roof would hide you, so I built the walls, the rods and a few beams over the way, and left the top open.'],
    ],
    changed: ['Walls of pine rods, pipes and louvres line the bridge from the Tracker hall, under a red rose window.', 'Two bellows as tall as houses with bells on them stand north of the Warden passage, with a row of organ pipes and choir stalls between them, as painted.', 'A carved gate with pipes stands over the way from the Warden passage to the Silent keys.', 'Loose keys, racks of rods, spare pipes and pews fill the edges. None of it is inside a fight’s clear ring.', 'Aisles outside the low walls carry some rooms on past their edges. You can see into them but not walk there.'],
  },
  views: [
    { name: 'The Silent keys', art: 'silent-keys-1', at: [106, 58, 130], look: [111, 27, 40], stand: [112, 88] },
    { name: 'The tracker bridge', art: 'silent-keys-2', at: [-85, 13, 12], look: [-94, 21, -60], stand: [-92, -24] },
    { name: 'Warden passage', art: 'silent-keys-3', at: [-8, 46, 182], look: [-4, 15, 122], stand: [-6, 134] },
    { name: 'The great organ', art: 'silent-keys-4', at: [142, 44, 62], look: [111, 32, 8], stand: [118, 46] },
  ],
  build(k) {
    const { at, arcade, piece, add, mul, dir } = k, o = organ(k), g = instruments(k, o), along = (id, t) => { const c = k.room(id); return c.entry + (c.leave - c.entry) * t; };
    // A wall of pine rods in a frame of oak: thousands of them in the painting, so close that they are a wall
    const trackers = (p, w, h, y, angle, { base = DEEP } = {}) => { const q = piece('tracker wall'), f = o.frame(p, angle), n = Math.round(w / 0.75); for (const s of [-1, 1]) q.box(f((s * w) / 2, 0), 1.1, 1.8, base, y + h - base, S.oak, angle); for (const e of [0, 0.34, 0.68, 0.98]) q.box(f(0, 0), w, 0.9, y + h * e - 0.4, 0.8, S.oak, angle); for (let i = 1; i < n; i++) if (k.chance(i + w, p.x + p.y) > 0.07) q.box(f((i / n - 0.5) * w, 0.2 * (i % 2)), 0.17, 0.17, y, h, C.pale, angle); q.bar(o.at3(f, -w / 2, y + h * 0.36, 0.7), o.at3(f, w * 0.1, y + h * 0.66, 0.7), 0.5, S.dark); q.box(f(-w * 0.24, 0.7), w * 0.4, 0.5, y + h * 0.42, h * 0.12, S.dark, angle); return q; };
    const louvre = (p, w, h, y, angle) => { const q = piece('louvres'), f = o.frame(p, angle); q.box(f(0), w + 2, 2, DEEP, y + 1 - DEEP, C.stone, angle); for (const s of [-1, 0, 1]) q.box(f((s * w) / 2), s ? 1.4 : 0.6, 1.8, y, h * (s ? 0.76 : 0.94), C.stone, angle); for (const s of [-1, 1]) q.bar(o.at3(f, (s * w) / 2, y + h * 0.74), o.at3(f, 0, y + h), 1.2, C.stone); for (let i = 0; i < 9; i++) if (k.chance(p.x + i, p.y) > 0.18) q.bar(o.at3(f, -w / 2, y + 2 + (i * h * 0.7) / 9, 0), o.at3(f, w / 2, y + 2 + (i * h * 0.7) / 9 + (k.chance(p.y, i) - 0.5) * 0.8, 0), 1.2, S.oak, 0.16); };
    // The stop cupboard: drawers and ivory knobs as large as plates
    { const q = piece('stop jambs'), f = o.frame({ x: 176, y: -186.4 }, 0); q.box(f(0), 38, 2.6, DEEP, 22 - DEEP, S.oak); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { q.box(f((i - 4) * 4, 1.35), 3, 0.2, 4 + j * 4.2, 3, S.dark); const p = f((i - 4) * 4, 1.4); q.bar([p.x, 5.6 + j * 4.2, p.y - 0.2], [p.x, 5.6 + j * 4.2, p.y + 0.5], 1.1, G.ivory); } q.box(f(0), 39, 3.4, 21.4, 1, S.brass); } o.case_({ x: 200.4, y: -164 }, 16, 34, 0, { angle: 90, base: DEEP, d: 4 }); arcade('stop-cupboard', 's', { h: 6 }); o.petals(at('stop-cupboard'), 9, 0, 6);
    for (const t of [0.2, 0.5, 0.8]) g.gantry('p-stop-valve', along('p-stop-valve', t), { h: 10, load: t === 0.5 ? 'bell' : undefined }); k.beside('p-stop-valve', 12, (p, h) => k.standard(p, h), { from: 7 }); o.runner('p-stop-valve');

    // The valve room, leather and pine
    for (const x of [44, 80]) g.windChest({ x, y: -173.4 }, 13, 17, 4, { top: false }); trackers({ x: 62, y: -171 }, 18, 28, 4, 0); o.window({ x: 62, y: -182 }, 26, 46, 4, { worn: 0.3 }); o.petals(at('valve-room'), 11.4, 4, 8); arcade('valve-room', 's', { h: 6, broken: 2 }); o.duct([[92.8, -6, -154], [92.8, 14, -154], [92.8, 14, -168], [70, 14, -168]], 0.9); piece('plinth').box({ x: 92.8, y: -154 }, 2.6, 2.6, DEEP, -5 - DEEP, C.stone);
    for (const t of [0.14, 0.38, 0.62, 0.86]) g.gantry('p-valve-tracker', along('p-valve-tracker', t), { h: 10.5, load: t === 0.62 ? 'bell' : undefined }); k.beside('p-valve-tracker', 13, (p, h) => k.standard(p, h), { from: 8 }); o.runner('p-valve-tracker'); { const c = k.room('p-valve-tracker'), a = Math.atan2(c.forward.y, c.forward.x) * (180 / Math.PI) + 180; for (const t of [0.28, 0.72]) { const p = k.onPath(c, along('p-valve-tracker', t), 11); if (k.free(p, 9)) trackers(p, 18, 30, 4, a); } }

    // The tracker hall with the red rose at its end, and the bridge between the rods and the louvres
    g.spired({ x: -92, y: -130 }, 46, 58, 8, { d: 8, spire: 20, wings: false, altar: false }); trackers({ x: -64, y: -126.4 }, 14, 30, 8, 0); trackers({ x: -120.4, y: -100 }, 18, 30, 8, -90); arcade('tracker-hall', 'e', { h: 11, broken: 2 }); o.petals(at('tracker-hall'), 10, 8, 6);
    for (const [y, w] of [[-70, 18], [-32, 20]]) trackers({ x: -101.4, y }, w, 34, 6, 90); for (const y of [-54, -14]) { const p = { x: -103, y }, q = piece('great pipes'), f = o.frame(p, 90); q.box(f(0), 9, 5, DEEP, 4 - DEEP, S.oak, 90); for (const u of [-3, 0, 3]) o.pipe(q, f, 90, u, 0.4, 1.35, 4, 42 - Math.abs(u) * 2); q.box(f(0, 0.4), 10, 3.4, 30, 0.8, S.brass, 90); } for (const y of [-72, -56, -40]) louvre({ x: -79, y }, 11, 28, 4, -90); { const q = piece('roof beams'); for (const y of [-78, -62, -46, -30]) { q.box({ x: -78.6, y }, 1, 1, DEEP, 36 - DEEP, S.oak).box({ x: -104.6, y }, 1, 1, DEEP, 36 - DEEP, S.oak).box({ x: -91.6, y }, 28, 1, 34.6, 1.1, S.oak); for (const s of [-1, 1]) q.bar([-91.6 + s * 13, 27, y], [-91.6 + s * 7, 34.8, y], 0.7, S.oak); } }
    k.beside('p-tracker-turn', 7, (p, h) => piece('rail').box(p, 0.5, 0.5, h - 1.6, 3.2, S.oak)); o.runner('p-tracker-turn');
    { const c = k.room('p-valve-turn'); for (const t of [0.1, 0.3, 0.5, 0.7, 0.9]) g.gantry('p-valve-turn', along('p-valve-turn', t), { h: 9.5, load: t === 0.3 || t === 0.7 ? 'bell' : undefined }); for (const [t, d] of [[0.4, 13], [0.62, 13], [0.22, -14]]) { const p = k.onPath(c, along('p-valve-turn', t), d); if (k.free(p, 8)) o.works(p, 15, 11, 32, 4, { angle: Math.atan2(c.forward.y, c.forward.x) * (180 / Math.PI) }); } } k.beside('p-valve-turn', 16, (p, h) => k.standard(p, h), { from: 9 });

    // The service turn and its bin of ivory
    o.petals(at('service-turn'), 11.4, 8, 8); o.case_({ x: -121, y: 4 }, 11, 30, 8, { angle: -45, base: DEEP, d: 4 }); arcade('service-turn', 'w', { h: 10, broken: 2 }); louvre({ x: -63, y: 9 }, 7, 24, 8, 50); k.vault('p-turn-ivory', { h: 6 }); for (let a = 0; a < 360; a += 45) { const p = add(at('ivory-bin'), mul(dir(a + 20), 16.6)); if (!k.free(p, 1.2)) continue; k.ledge('ivory-bin', p); piece('spare keys').box(p, 1.6, 2.4, 2, a > 160 && a < 330 ? 15 : 7, a % 2 ? G.ebony : G.ivory, a + 20); }
    for (const id of ['p-turn-warden', 'p-turn-keys']) { o.runner(id); k.beside(id, 12, (p, h) => k.standard(p, h), { from: 8 }); } for (const t of [0.16, 0.84]) o.arch('p-turn-warden', along('p-turn-warden', t), { h: 9.5, w: 1.6 }); for (const t of [0.12, 0.34, 0.56, 0.78]) o.arch('p-turn-keys', along('p-turn-keys', t), { h: 9 }); { const c = k.room('p-turn-keys'); for (const t of [0.24, 0.5]) { const p = k.onPath(c, along('p-turn-keys', t), -15); if (k.free(p, 9)) o.works(p, 16, 11, 34, 8, { angle: 21 }); } }

    // The Warden passage: bellows with bells, organs between them, a gate of pipes to the keys
    { const c = at('warden-passage'); for (const r of [13.6, 10, 7, 3]) k.band(c, r, 0.18, K + 0.05, S.brass); for (let i = 0; i < 8; i++) { const u = dir(i * 45 + 22.5); k.line(add(c, mul(u, 3)), add(c, mul(u, 13.6)), 0.14, K, S.brass); k.band(add(c, mul(u, 10)), 1.3, 0.12, K + 0.055, S.gold); } }
    g.windChest({ x: -21, y: 106 }, 10.6, 12, K); g.windChest({ x: 23, y: 106 }, 10.6, 12, K); o.front({ x: 1, y: 103 }, 34, 46, K, { d: 7, flyers: false, door: false }); o.bank({ x: 1, y: 109.4 }, 18, 6, K, 4.6, { rows: 3 }); { const q = piece('stall floor'); q.box({ x: 1, y: 109 }, 19, 8, DEEP, K - 0.02 - DEEP, S.oak); } for (const [x, a] of [[-44, -90], [32, 90]]) if (k.free({ x, y: 140 }, 7)) o.window({ x, y: 140 }, 18, 28, K, { angle: a, worn: 0.6 });
    g.astride('p-warden-keys', along('p-warden-keys', 0.16), 3.4, ({ y, L, R, a, f }) => { const q = piece('gate of pipes'); for (const p of [L, R]) { q.box(p, 4.6, 4.6, DEEP, y - 0.6 - DEEP, C.stone, a).box(p, 3.4, 3.4, y - 0.6, 9.6, S.oak, a).box(p, 3.9, 3.9, y + 8.6, 0.6, S.brass, a); const b = o.frame(p, a + 90); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]]) o.pipe(q, b, a, u, v, 0.55, y + 9, u ? 6 : 8); } q.arch(L, R, y + 7, 2, S.oak, 0.3); q.bar([L.x, y + 12, L.y], [R.x, y + 12, R.y], 1.6, S.oak, 1); o.gable(q, f, 0, 0, 9, 1.4, y + 12.4, 4, S.gold); }); o.runner('p-warden-keys'); k.beside('p-warden-keys', 11, (p, h) => k.standard(p, h), { from: 14 });

    // The Silent keys: a small round of brass, the steps of ivory and ebony, and the great organ on the middle line
    const c = at('silent-keys'); for (const [r, w, t] of [[14, 0.3, S.brass], [9.4, 0.2, S.brass]]) k.band(c, r, w, K + 0.05, t); for (let i = 0; i < 12; i++) k.line(add(c, mul(dir(i * 30), 9.6)), add(c, mul(dir(i * 30), 13.8)), 0.16, K, S.brass); g.keystair('p-keys-case', { plain: 0.34 }); k.beside('p-keys-case', 7, (p, h) => piece('post').box(p, 1.4, 1.4, h - 1.6, 3.4, C.pale).drum(p, 0.6, h + 1.8, 0.8, C.stone, 8, 0.2));
    { const P = { x: 112, y: -4 }, f = o.frame(P, 0), q = piece('great organ'), y = O; q.box(f(0, -3), 62, 6, DEEP, y + 12 - DEEP, S.oak).box(f(0, 0.4), 60, 2, DEEP, y - DEEP, C.stone).box(f(0, -2.8), 63, 7, y + 11.6, 1, S.brass); q.box(f(0, -7), 40, 4, DEEP, y + 56 - DEEP, C.stone); o.gable(q, f, 0, -7, 42, 4, y + 56, 17); for (let i = -4; i <= 4; i++) o.glass(q, f, 0, i * 6.4, 0.02, 3.4, y + 1.4, 8.4, { rose: false, blind: true }); const T = [[-28, 5, 26], [-15, 5, 34], [0, 6.4, 46], [15, 5, 34], [28, 5, 26]]; T.forEach(([u, w, h]) => { q.box(f(u, 0), w + 1.6, 3.4, y + 12, 4, S.oak).box(f(u, 0), w + 2.2, 4, y + 15.8, 0.6, S.brass); o.rank(q, f, 0, u - w / 2, u + w / 2, 0.8, 0.8, y + 16.4, (t) => h * (0.8 + 0.2 * (1 - 2 * Math.abs(t - 0.5))) - 4, { foot: 0.2 }); q.box(f(u, 0.6), w + 1.8, 2.8, y + 12 + h, 1.6, S.oak); for (const s of [-1, 1]) o.pinnacle(q, f(u + (s * (w + 1)) / 2, 0.4), 0.8, y + 15, y + 14 + h, 0); }); for (const [a, b, h] of [[-24.4, -18.6, 20], [-11.4, -4.4, 26], [4.4, 11.4, 26], [18.6, 24.4, 20]]) o.rank(q, f, 0, a, b, 0, 0.5, y + 13.4, (t) => h * (0.72 + 0.28 * Math.abs(t - 0.5) * 2), { foot: 0.9 });
      // the fires by the console light the case of the organ
      for (const s of [-1, 1]) { const e = f(s * 9, 6.6); k.craft?.wash?.(e, y + 3, 5, 24); k.craft?.wash?.(f(s * 24, 7), y + 6, 3.6, 22); k.craft?.wash?.(f(s * 14, 9), y + 20, 2.4, 26); }
      for (const s of [-1, 1]) { const b = piece('great buttress'), A = f(s * 41, -5), B = f(s * 53, -5); o.pinnacle(b, A, 4, DEEP, y + 38); o.pinnacle(b, B, 3.4, DEEP, y + 22); o.flyer(b, [A.x, y + 28, A.y], [P.x + s * 21, y + 46, P.y - 7], 1.8); o.flyer(b, [B.x, y + 14, B.y], [A.x, y + 25, A.y], 1.7); } }
    g.chapel({ x: 58, y: 48 }, 27, K + 4, { angle: -28, h: 36 }); g.chapel({ x: 168, y: 84 }, 24, K, { angle: 34, h: 32 }); for (const [u, v] of [[-26, 28], [26, 28], [0, 29]]) o.censer('silent-keys', add(c, { x: u, y: v }), { h: 8, drop: 4 }); o.censer('case-opening', add(at('case-opening'), { x: -26, y: 8 }), { h: 9, drop: 4 }); o.censer('case-opening', add(at('case-opening'), { x: 26, y: 8 }), { h: 9, drop: 4 }); g.ruin({ x: 156, y: 30 }, 9, O - 2, { from: 230, to: 430, h: 13 });

    g.far([['keep', 40, -70, 24, 56, { angle: -10 }], ['nave', 130, -90, 30, 80, 54, { angle: 6 }], ['keep', -170, -60, 24, 54, { angle: 10 }], ['nave', -150, 90, 28, 70, 40, { angle: 60 }], ['keep', 190, 30, 22, 60, { angle: 14 }], ['keep', 50, 176, 20, 6, { spire: 9 }], ['nave', 190, 140, 28, 64, 26, { angle: 80 }], ['keep', 20, -20, 20, 50, { angle: 8 }], ['facade', -80, 160, 34, 30, 0, 170, { base: 60 }]]);
    k.aqueduct({ x: -190, y: -50 }, { x: -310, y: -20 }, 28, { broken: 4 }); k.aqueduct({ x: 206, y: 30 }, { x: 320, y: 0 }, 30, { broken: 4 }); k.aqueduct({ x: 130, y: -200 }, { x: 0, y: -216 }, 20, { broken: 5 });
    for (const r of k.floor.roads) k.legs(r.item.id, 14, DEEP); k.feet(k.floor.rooms.map((r) => r.item.id)); for (const [x, z, y, r] of [[-30, -60, -4, 9], [80, -100, -2, 9], [60, 100, 0, 7], [210, 90, 8, 12], [-160, -140, 6, 12], [40, 0, 0, 8]]) k.islet({ x, y: z }, y, r);

    // one of the three consoles: its keys face the player who comes in from the west
    const console_ = (i, h) => { const f = o.frame(i, i.angle + 90), q = piece('console'), a = i.angle + 90; q.box(i, 5.2, 3.2, h, 0.3, C.dark, a).box(f(0, -0.6), 4.8, 1.8, h + 0.3, 1.5, S.oak, a).box(f(0, 0.55), 4.4, 1.1, h + 0.3, 0.9, S.oak, a); for (let j = 0; j < 12; j++) q.box(f((j - 5.5) * 0.34, 0.66), 0.31, 0.8, h + 1.2, 0.12, G.ivory, a); for (let j = 0; j < 11; j++) if (j % 7 !== 2 && j % 7 !== 6) q.box(f((j - 5) * 0.34, 0.5), 0.17, 0.46, h + 1.3, 0.1, G.ebony, a); q.bar(o.at3(f, -1.5, h + 2.1, -0.3), o.at3(f, 1.5, h + 2.1, -0.3), 0.14, S.page, 0.8); for (const s of [-1, 1]) q.box(f(s * 2.3, -0.2), 0.3, 1.8, h + 1.2, 0.9, S.gold, a); };
    return { 'z-key-left': console_, 'z-key-mid': console_, 'z-key-right': console_ };
  },
};
