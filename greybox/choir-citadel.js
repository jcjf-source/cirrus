// The Choir Stair, level 9, The Citadel. Plan: plans/04-choir-stair/the-citadel. Art: 01 climax (High choir), 02 climb mood (the twin stairs), 03 arena
// (Nave of voices), 04 prop sheet of the cracked rose and its cradle
import { C } from './kit.js';
import { instruments } from './instruments.js';
import { DEEP, organ, S } from './organ.js';

const T = 24, H = 44;

export default {
  slug: 'choir-citadel', realm: 'The Choir Stair', title: 'The Citadel', plan: 'plans/04-choir-stair/the-citadel/the-citadel.cirrus.json',
  shrink: { 'screen-gallery': { w: 68, h: 39 }, 'choir-screen': { w: 56, h: 40 }, 'nave-of-voices': { w: 70, h: 41 }, 'high-choir': { w: 90, h: 68 } },
  mouths: 5,
  change: {
    'triforium-terrace': { level: T }, 'east-clerestory': { level: T }, 'high-choir': { level: H }, 'rose-cradle': { level: H }, 'p-nave-trif': { end: T }, 'p-choir-east': { end: T }, 'p-trif-east': { level: T, end: T }, 'p-trif-high': { level: T, end: H }, 'p-east-high': { level: T, end: H }, 'p-high-cradle': { level: H, end: H },
    'z-rose-throne': { y: -184.7, w: 4.4 }, 'z-organ-tower-w': { height: 44 }, 'z-organ-tower-e': { height: 44 },
  },
  sets: {
    'low-vestibule': ['votive', 'lilac', 'votive', 'effigy', 'bush', 'crates', 'bush', 'shrine', 'lilac'],
    'screen-gallery': ['votive', 'console', 'lilac', 'votive', 'votive', 'bush', 'music', 'lilac', 'bush', 'votive', 'handbells', 'bush', 'pew'],
    'choir-screen': ['stalls', 'lilac', 'votive', 'votive', 'music', 'bush', 'lectern', 'bush', 'lilac', 'votive', 'books'],
    'cradle-crypt': ['piperack', 'table', 'votive', 'books', 'crates'],
    'nave-of-voices': ['lilac', 'handbells', 'votive', 'lilac', 'console', 'votive', 'votive', 'lilac', 'bush', 'bush', 'votive', 'lilac', 'music', 'pew'],
    'triforium-terrace': ['stalls', 'lilac', 'votive', 'votive', 'bush', 'effigy', 'bush', 'lilac', 'music', 'bush'],
    'east-clerestory': ['votive', 'lilac', 'stalls', 'bush', 'votive', 'music', 'lilac', 'effigy', 'bush', 'bush'],
    'high-choir': ['lilac', 'votive', 'bush', 'effigy', 'bush', 'lilac', 'bush', 'votive', 'effigy', 'votive', 'bush', 'lilac', 'pew', 'votive', 'bush', 'lilac'],
    'rose-cradle': [['lectern', 16, 4, 180], 'lilac', 'votive', 'votive', 'books', 'effigy', 'bush', 'shrine', 'lilac', 'bush', 'piperack'],
  },
  heart: { 'low-vestibule': ['pews', 'effigy', 'pew'], 'triforium-terrace': ['pews', 'pew', 'effigy'], 'east-clerestory': ['pews', 'bier', 'pew'], 'rose-cradle': ['pews', 'piperack', 'pew'] },
  fill: { 'low-vestibule': ['stones', 'books', 'chest'], 'screen-gallery': ['music', 'books', 'chest'], 'choir-screen': ['music', 'books'], 'cradle-crypt': ['chest'], 'nave-of-voices': ['music', 'books'], 'triforium-terrace': ['stones', 'books', 'bier', 'handbells'], 'east-clerestory': ['stones', 'handbells', 'music', 'chest'], 'high-choir': ['effigy', 'stones', 'bier', 'bush', 'music'], 'rose-cradle': ['stones', 'music', 'bier', 'effigy', 'chest', 'bush'] },
  ways: ['bush', 'votive', 'music', 'handbells', 'chest', 'stones'],
  aisles: { 'low-vestibule': ['ws', 4.6, ['pews', 'effigy']], 'screen-gallery': ['s', 4.8, ['pews', 'bush', 'pew']], 'choir-screen': ['s', 4.6, ['stalls', 'books']], 'triforium-terrace': ['w', 4.6, ['pews', 'shrine', 'stalls']], 'east-clerestory': ['e', 4.6, ['pews', 'shrine', 'stalls']], 'high-choir': ['s', 4.4, ['bush', 'pew']], 'rose-cradle': ['n', 4.6, ['piperack', 'shrine', 'books']] },
  notes: {
    differ: [
      ['The rose is a whole wheel, 44 m across', 'The climax painting has a pointed window. The prop sheet has a round wheel of stone with a piece of its rim gone. The plan calls it the whole Rose Window at last, so I built the wheel.'],
      ['The climb is much higher than planned', 'The plan climbs 20 m. The climb painting shows two very long flights side by side, so the last two stairs now rise 20 m each and the High choir lies at 44 m. The two terraces lie at 24 m.'],
      ['The three mouths are in the wall under the rose', 'The plan has them with the throne, 7.2 m high. They now hang over the dark opening behind the throne, one short, one long and one in between, because her three voices do not end together.'],
      ['The throne stands in front of the way out', 'That is so in the plan. There are 5 m between the throne and the wall, so you walk round it to the Rose cradle.'],
      ['The court is far wider than painted', 'The painted floor is about 25 m across. The fight needs 44 m clear, so the room is 90 × 68 m, down from 98 × 76 m, and the rose and the organ towers are taller to match.'],
    ],
    changed: ['The organ towers stand where the plan has them. They are 44 m high with their spires, up from 24 m.', 'The Nave of voices has the painted red window with steps and organs on both sides of it, and gilt arcades on the west and east.', 'An organ stands between the twin stairs, under the south rim of the High choir.', 'Ruined arches stand on rocks of their own beside the High choir.', 'Pews, stalls, music stands and lilac trees fill the edges. None of it is inside a fight’s clear ring.', 'Aisles outside the low walls carry some rooms on past their edges. You can see into them but not walk there.'],
  },
  views: [
    { name: 'The High choir', art: 'choir-citadel-1', at: [-6, 90, -84], look: [-2, 57, -176], stand: [0, -146] },
    { name: 'The twin stairs', art: 'choir-citadel-2', at: [4, 40, -44], look: [4, 54, -140], stand: [56, -76] },
    { name: 'Nave of voices', art: 'choir-citadel-3', at: [-58, 46, 104], look: [-57, 15, 44], stand: [-58, 56] },
    { name: 'The cracked rose', art: 'choir-citadel-4', at: [38, 78, -118], look: [2, 66, -200], stand: [12, -170] },
  ],
  build(k) {
    const { at, arcade, piece, add, mul, dir } = k, o = organ(k), g = instruments(k, o), along = (id, t) => { const c = k.room(id); return c.entry + (c.leave - c.entry) * t; };
    // The vestibule, red light from above, and the rood screen
    g.flank({ x: -140, y: 172 }, 40, 44, 0, 'waw', { reach: 5 }); arcade('low-vestibule', 'w', { h: 12, every: 8, broken: 3 }); o.petals(at('low-vestibule'), 10, 0, 8); o.runner('p-vest-screen'); k.beside('p-vest-screen', 10, (p, h) => k.standard(p, h), { from: 7 }); for (const t of [0.14, 0.86]) o.arch('p-vest-screen', along('p-vest-screen', t), { h: 9.5, w: 1.7, broken: t > 0.5 });
    { const c = at('screen-gallery'); for (const r of [13.4, 9, 4.4]) k.band(c, r, 0.18, 4.05, S.brass); for (let i = 0; i < 12; i++) k.line(add(c, mul(dir(i * 30), 4.4)), add(c, mul(dir(i * 30), i % 2 ? 9 : 13.4)), 0.14, 4, S.brass); } g.flank({ x: -10, y: 151 }, 38, 46, 4, 'pwp', { reach: 4 }); o.case_({ x: -53, y: 153 }, 10, 30, 4, { base: DEEP, d: 4 }); arcade('screen-gallery', 'e', { h: 11, broken: 3 });
    for (const [id, t] of [['p-screen-choir', 0.2], ['p-screen-choir', 0.8], ['p-choir-nave', 0.12], ['p-choir-nave', 0.88], ['p-screen-nave', 0.16], ['p-screen-nave', 0.84]]) o.arch(id, along(id, t), { h: 9.5, w: 1.6 }); for (const id of ['p-screen-choir', 'p-choir-nave', 'p-screen-nave']) { o.runner(id); k.beside(id, 8.6, (p, h) => k.standard(p, h), { from: 8 }); }
    // Choir screen: carved arches with gilt gables along its east side, the crypt behind them
    g.flank({ x: 114, y: 82.6 }, 28, 42, 8, 'wp', { reach: 3.6 }); o.case_({ x: 75, y: 82.4 }, 9, 28, 8, { base: DEEP, d: 4 }); { const q = piece('carved screen'); for (const run of k.rim('choir-screen', k.side('e'))) for (const p of k.places(run, 4.6, 1.3)) { if (!k.free(p, 1)) continue; const a = Math.atan2(p.n.y, p.n.x) * (180 / Math.PI) + 90, f = o.frame(p, a); k.corbel(p.foot, p, 7.98, 3.4); q.box(p, 0.8, 0.9, 2, 14.4, C.pale, a).box(f(0), 4, 0.5, 8, 2.4, S.oak, a); o.gable(q, f, 0, 0, 3.8, 0.5, 14, 3, S.gold); q.bar(o.at3(f, -2, 14, 0), o.at3(f, 2, 14, 0), 0.5, S.gold); } } o.petals(at('choir-screen'), 12.4, 8, 8);
    k.vault('p-choir-crypt', { h: 6 }); for (let a = 0; a < 360; a += 45) { const p = add(at('cradle-crypt'), mul(dir(a + 20), 16.6)); if (!k.free(p, 1)) continue; k.ledge('cradle-crypt', p); piece('crypt pipe').drum(p, 0.8, 2, a > 170 && a < 330 ? 18 : 7, S.brass, 8); }

    // The Nave of voices: the red window on the middle line of its north side, steps and organs beside it
    { const c = at('nave-of-voices'); for (const r of [4, 5, 6]) k.band(c, r, 0.12, 12.05, S.gold); for (let i = 0; i < 12; i++) k.line(add(c, mul(dir(i * 30), 6)), add(c, mul(dir(i * 30), 14.4)), 0.14, 12, S.brass); for (const q of [14.4, 11.6]) for (let i = 0; i < 8; i++) k.line(add(c, mul(dir(i * 45 + 22.5), q)), add(c, mul(dir(i * 45 + 67.5), q)), 0.18, 12, S.brass); }
    g.spired({ x: -43, y: 25 }, 42, 46, 12, { d: 6, spire: 18, wings: false, altar: false, gw: 14 }); { const q = piece('window terrace'), y = 16.4; q.box({ x: -43, y: 28 }, 30, 5, DEEP, y - DEEP, C.stone).box({ x: -43, y: 30.4 }, 18, 0.4, y, 1, C.pale); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) q.box({ x: -43 + s * 12.4, y: 30.8 + i * 0.5 }, 5, 0.52, DEEP, y - 0.7 - i * 0.62 - DEEP, i % 2 ? C.pale : C.stone); }
    o.case_({ x: -97, y: 30 }, 13, 36, 12, { angle: -24, base: DEEP, d: 5 }); arcade('nave-of-voices', 'w', { h: 13, every: 6, w: 1.6 }); arcade('nave-of-voices', 'e', { h: 13, every: 6, w: 1.6, broken: 3 }); for (const s of [-1, 1]) { const p = add(at('nave-of-voices'), { x: s * 42, y: 2 }), a = s * 90, q = piece('gilt pipes'), f = o.frame(p, a); if (!k.free(p, 3.4)) continue; o.rank(q, f, a, -6, 6, 0, 0.5, 14, (t) => 9 + 5 * Math.abs(t - 0.5) * 2, { foot: 62 }); o.gable(q, f, 0, -0.8, 12, 0.6, 22, 5, S.gold); q.box(f(0, -0.8), 12, 0.6, 13, 10, S.oak, a); }
    o.runner('p-nave-trif', { d: [-3.6, 3.6] }); k.beside('p-nave-trif', 8, (p, h) => piece('post').box(p, 1.1, 1.1, h - 1.6, 3, C.pale)); o.runner('p-choir-east', { d: [-3.2, 3.2] }); k.beside('p-choir-east', 7.6, (p, h) => k.standard(p, h), { from: 7 }); for (const t of [0.1, 0.9]) o.arch('p-choir-east', along('p-choir-east', t), { h: 10, w: 1.7 }); g.flank({ x: 110, y: 30 }, 62, 60, 12, 'wpwpw', { angle: 97, reach: 5 }); g.flank({ x: -103, y: 3 }, 34, 50, 14, 'wp', { angle: -84, reach: 5 });

    // The two terraces, the bridge between them, and the twin stairs
    for (const s of [-1, 1]) { const x = s < 0 ? -84 : 76, id = s < 0 ? 'triforium-terrace' : 'east-clerestory'; o.petals(at(id), 11, T, 8); g.flank({ x: x + s * 31, y: -48 }, 46, 60, T, 'wpw', { angle: s * 90, reach: 4.4 }); o.case_({ x: x + s * 13, y: -73 }, 15, 44, T, { base: DEEP, d: 5 }); o.censer(id, add(at(id), { x: s * 14, y: 20 }), { h: 8 }); }
    for (const t of [0.1, 0.3, 0.7, 0.9]) o.arch('p-trif-east', along('p-trif-east', t), { h: 10, w: 1.6, broken: t === 0.7 }); k.beside('p-trif-east', 11, (p, h) => k.standard(p, h), { from: 6 }); o.runner('p-trif-east');
    for (const id of ['p-trif-high', 'p-east-high']) { o.runner(id, { d: [-3.6, 3.6], w: 0.3 }); k.beside(id, 7.4, (p, h) => piece('post').box(p, 1.3, 1.3, h - 1.6, 3.2, C.pale)); }
    { const p = { x: 0, y: -113 }; o.front(p, 40, 30, T - 8, { d: 9, flyers: false, rose: false, name: 'choir organ' }); const q = piece('choir terrace'); q.box({ x: 0, y: -106 }, 42, 14, DEEP, T - 8 - DEEP, C.stone); for (const s of [-1, 1]) { o.bellFrame({ x: s * 9, y: -103 }, T - 8, 6, { w: 3 }); o.tree({ x: s * 17, y: -102 }, T - 8, 6); } }
    { const q = piece('great buttress'); for (const s of [-1, 1]) for (const y of [-96, -128, -160]) { const a = { x: s * 78, y }, b = { x: s * 100, y }; if (k.free(a, 3)) o.pinnacle(q, a, 5, DEEP, H + 26 - Math.abs(y + 128) * 0.2); if (k.free(b, 3)) o.pinnacle(q, b, 4, DEEP, H + 6); o.flyer(q, [b.x, H - 4, y], [a.x, H + 14, y], 2); if (y !== -96) o.flyer(q, [a.x, H + 12, y], [s * 66, H + 21, y], 1.6); } for (const s of [-1, 1]) for (const [y0, y1] of [[-96, -128], [-128, -160]]) q.arch({ x: s * 78, y: y0 }, { x: s * 78, y: y1 }, H, 2.4, C.stone, 0.5); }

    // The High choir. Behind the throne the dark way out, over it the rose
    const c = at('high-choir'); for (const [r, w, t] of [[21.4, 0.3, S.brass], [19.6, 0.9, C.pale], [13, 0.4, S.brass], [11, 1.3, C.pale], [6.8, 0.9, C.pale], [3, 0.2, S.gold]]) k.band(c, r, w, H + 0.05, t); for (let i = 0; i < 16; i++) { const u = dir(i * 22.5); k.line(add(c, mul(u, 13)), add(c, mul(u, 19)), i % 2 ? 0.2 : 0.8, H, S.brass); if (i % 2) k.band(add(c, mul(u, 16.2)), 1.7, 0.14, H + 0.055, S.gold); }
    g.greatRose({ x: 0, y: -205 }, H, 22, { way: 15 }); g.ruin({ x: -74, y: -184 }, 13, H + 1, { from: 120, to: 340, h: 17, n: 6 }); g.ruin({ x: 74, y: -186 }, 12, H + 2, { from: 200, to: 420, h: 16, n: 6 });
    for (const [u, v] of [[-47, 6], [47, 6], [-31, 31], [31, 31]]) o.censer('high-choir', add(c, { x: u, y: v }), { h: 10, drop: 5 }); for (const [u, v] of [[-34, 29], [34, 29], [-46.6, -4], [46.6, -4]]) { const p = add(c, { x: u, y: v }); if (k.free(p, 1.4)) { k.corbel(k.edge('high-choir', p), p, H - 0.02, 3.4); o.tree(p, H, 6.4); } }
    // behind the rose: timber galleries and ladders, and the last quiet room
    k.beside('p-high-cradle', 9, (p, h) => k.standard(p, h)); for (const s of [-1, 1]) o.works({ x: s * 24, y: -216 }, 18, 8, 26, H, { angle: 0 }); g.flank({ x: 0, y: -263 }, 64, 40, H, 'pwawp', { reach: 3 }); arcade('rose-cradle', 'we', { h: 11, broken: 3 }); o.petals(at('rose-cradle'), 9, H, 6);

    g.far([['nave', -150, 90, 30, 80, 50, { angle: 70 }], ['keep', 60, 196, 20, 20, { angle: 10 }], ['keep', 34, 120, 14, 34, { angle: 8 }], ['keep', 0, 20, 20, 44, { angle: 12 }], ['keep', -130, -110, 26, 80, { angle: 10 }], ['keep', 130, -110, 26, 86, { angle: -10 }], ['nave', -120, -240, 32, 80, 84, { angle: 20 }], ['nave', 120, -240, 32, 80, 80, { angle: -20 }], ['keep', -96, 130, 18, 22, { angle: 14 }], ['facade', 130, 176, 36, 34, 0, 165, { base: 60 }]]);
    k.aqueduct({ x: -150, y: -110 }, { x: -270, y: -80 }, 50, { broken: 4 }); k.aqueduct({ x: 150, y: -110 }, { x: 270, y: -80 }, 54, { broken: 4 }); k.aqueduct({ x: -60, y: 214 }, { x: 60, y: 226 }, -8, { base: -60 });
    for (const r of k.floor.roads) k.legs(r.item.id, 15, DEEP); k.feet(k.floor.rooms.map((r) => r.item.id)); for (const [x, z, y, r] of [[-110, -210, 50, 10], [116, -200, 56, 11], [-20, 100, -2, 9], [180, 0, 20, 14], [-190, 150, -4, 13], [40, 60, 0, 10]]) k.islet({ x, y: z }, y, r);

    // An organ tower with its pipes towards the fight
    const tower = (s) => (i, h) => { const q = piece('organ tower'), f = o.frame(i, -s * 90 + 180), a = -s * 90 + 180; q.box(i, 14, 6, h, 5, S.oak, a).box(i, 12, 4.4, h + 5, 22, C.stone, a).box(i, 13, 5.4, h + 26, 1.2, C.pale, a); o.rank(q, f, a, -5.6, 5.6, 2, 0.58, h + 5.6, (t) => 13 + 6 * (1 - 2 * Math.abs(t - 0.5)), { foot: 0.6 }); for (const u of [-6, 6]) for (const v of [-2, 2]) o.pinnacle(q, f(u, v), 1.2, h + 5, h + 30, a); o.gable(q, f, 0, 2.2, 9, 0.8, h + 22, 6, S.gold); q.drum(i, 4.6, h + 27, 16, C.dark, 4, 0.06); };
    return {
      'z-organ-tower-w': tower(-1), 'z-organ-tower-e': tower(1), 'z-citadel-inlay': () => {},
      'z-rose-throne': (i, h) => { const q = piece('stone throne'), f = o.frame(i, 0); for (let j = 0; j < 4; j++) q.box(f(0, 0.4 - j * 0.1), 17 - j * 2.6, 4.2 - j * 0.5, h + j * 0.42 - 0.02, 0.44, j % 2 ? C.stone : C.pale); const y = h + 1.66; q.box(f(0, 0.1), 3.4, 2.2, y, 1.1, S.oak).box(f(0, 0.2), 2.4, 1.7, y + 1.1, 0.24, 0x99524a).box(f(0, -1.1), 4.2, 0.6, y, 7.4, S.oak); o.glass(q, f, 0, 0, -0.78, 2.2, y + 2, 4.8, { rose: false }); o.gable(q, f, 0, -1.1, 4.6, 0.5, y + 7.4, 2.8, S.oak); for (const s of [-1, 1]) { q.box(f(s * 1.7, 0.1), 0.5, 2.2, y + 1.1, 0.9, C.dark); o.pinnacle(q, f(s * 2.4, -1.1), 0.7, y, y + 8); q.drum(f(s * 6.6, 0.2), 0.6, h + 0.42, 1.4, S.gold, 8, 0.9).drum(f(s * 6.6, 0.2), 0.6, h + 1.8, 0.9, C.fire, 6, 0.1, true); } },
    };
  },
};
