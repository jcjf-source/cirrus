// The Choir Stair, level 2, The Rehearsal. Plan: plans/04-choir-stair/the-rehearsal. Art: 01 climax and 03 arena (Rehearsal hall), 02 climb mood
// (the crossing stairs inside the organ), 04 prop sheet of a stall bank
import { C } from './kit.js';
import { DEEP, organ, S } from './organ.js';

const { abs } = Math;
const stalls = (parent, id, x, y, w, h, high, angle, rows = 3) => ({ id, parent, x, y, w, h, height: high, angle, draw: (k, i, f) => organ(k).bank(i, w, h, f, high, { angle, rows }) });

export default {
  slug: 'rehearsal', realm: 'The Choir Stair', title: 'The Rehearsal', plan: 'plans/04-choir-stair/the-rehearsal/the-rehearsal.cirrus.json',
  shrink: { 'lower-stalls': { w: 52, h: 40 }, 'cross-passage': { w: 52, h: 34 }, 'double-aisle': { w: 52, h: 38 }, 'upper-stall-gallery': { w: 44, h: 36 }, 'rehearsal-hall': { w: 80, h: 60 } },
  mouths: 5,
  // The west bank stood in the mouth of the way in from the Upper stall gallery. It is now two, and the way in runs between them. The bell hangs
  // on the north rim, as painted: in the plan it stands between the fight and the camera
  change: {
    'z-pew-bank-w': { x: -11.1, y: -85.2, w: 9.6, h: 8.4, angle: -90, height: 5.5 }, 'z-pew-bank-e': { x: 59.2, y: -73, w: 27, h: 8.4, angle: 90, height: 5.5 },
    'z-hall-bell': { x: 24, y: -99.4, w: 4.4, h: 4.2, height: 7.5 }, 'z-low-bell': { x: -40, y: 100.9, w: 3.2, h: 3.2, height: 5.5 },
  },
  add: [
    stalls('rehearsal-hall', 'bank-ws', -11.1, -62.8, 9.6, 8.4, 5.5, -90),
    stalls('lower-stalls', 'bank-e', -20.1, 115.4, 12, 7, 4.8, 90), stalls('lower-stalls', 'bank-wn', -64.2, 106.6, 13, 6.8, 4.8, -90), stalls('lower-stalls', 'bank-ws', -64.2, 133, 8.4, 6.8, 4.8, -90),
    stalls('double-aisle', 'bank-n', -60, 16, 28, 5, 4, 0), stalls('double-aisle', 'bank-w', -88.7, 38.5, 22, 5.8, 4, -90),
  ],
  sets: {
    'tuning-porch': ['piperack', 'bellows', 'lilac', 'console', 'crates', 'piperack', 'beams', 'stones', 'cart', 'bush'],
    'lower-stalls': ['music', 'lectern', 'bush', 'pew', 'handbells', 'bush', 'music', 'books', 'pew'],
    'under-pew-vault': ['books', 'handbells', 'bellows', 'crates', 'camp'],
    'cross-passage': [['pews', 9, 3, 90], ['music', -5, -3, 0], 'lilac', 'effigy', 'piperack', 'votive', 'bush', 'pews', 'stones', 'console', 'bush', 'lilac', 'bier'],
    'double-aisle': ['music', 'lectern', 'handbells', 'pew', 'bush', 'pews', 'bush', 'oldbell', 'pew', 'books'],
    'upper-stall-gallery': [['pews', 3, -4, 180], ['lectern', 3, 4, 180], 'lilac', 'stalls', 'console', 'handbells', 'pews', 'bush', 'music', 'pews', 'oldbell'],
    'rehearsal-hall': [['lilac', -26, 27, 0], ['lilac', -10, 28, 0], ['lilac', 6, 28, 0], ['lilac', 35, 21, 0], ['lilac', -8.5, -27, 0], ['lilac', 8.5, -27, 0], ['stalls', -23.6, 17.5, -110], ['music', -13, -26, 0], 'bush', 'pew', 'bush', 'handbells', 'lectern', 'bush', 'votive', 'pew', 'bush', 'music', 'bush', 'pew'],
    'directors-box': [['lectern', 0, 0, 180], ['music', -5, 3, 200], ['music', 5, 3, 160], 'lilac', 'stalls', 'books', 'shrine', 'votive', 'console', 'bush', 'table'],
  },
  fill: { 'tuning-porch': ['piperack', 'table', 'music', 'piperack', 'oldbell', 'bellows', 'barrels', 'chest'], 'lower-stalls': ['pew', 'music', 'books', 'bush', 'chest'], 'under-pew-vault': ['music', 'chest'], 'cross-passage': ['pews', 'handbells', 'table', 'stones', 'pews', 'music', 'chest', 'pew', 'books', 'oldbell', 'lectern', 'bush'], 'double-aisle': ['music', 'pew', 'books', 'bush'], 'upper-stall-gallery': ['pews', 'effigy', 'bier', 'table', 'music', 'pew', 'books', 'chest', 'votive', 'piperack'], 'rehearsal-hall': ['pews', 'stalls', 'effigy', 'pews', 'pew', 'music', 'books', 'bush', 'lilac', 'pew', 'music', 'lilac'], 'directors-box': ['music', 'effigy', 'books', 'pew', 'chest'] },
  ways: ['bush', 'music', 'pew', 'handbells', 'books', 'chest', 'stones'],
  aisles: {
    'tuning-porch': ['nws', 4.6, ['piperack', 'bellows', 'crates']], 'lower-stalls': ['s', 4.8, ['pew', 'effigy', 'books']], 'cross-passage': ['e', 4.8, ['pews', 'effigy', 'stalls']], 'double-aisle': ['s', 4.4, ['pew', 'oldbell', 'books']],
    'upper-stall-gallery': ['ws', 4.6, ['pews', 'console', 'bush']], 'rehearsal-hall': ['s', 5, ['pew', 'bush', 'stones', 'effigy']], 'directors-box': ['es', 4.4, ['stalls', 'books']],
  },
  notes: {
    differ: [
      ['The west bank stood in a doorway', 'In the plan the west bank of stalls crosses the mouth of the main way in from the Upper stall gallery. I split it in two, so you now walk in between the two halves.'],
      ['The bell has moved to the north', 'The plan has it at the south rim. Its notes also say the west edge, and the arena painting has it at the north. I followed the painting, because at the south rim it would stand between you and the camera.'],
      ['The organ is on the middle line of the hall', 'The painting has it to the right of the bell. You asked for it to be more central, so the organ, the bell and the round floor now share one line.'],
      ['The bridge does not cross over the stairs', 'The climb painting shows stairs and a bridge that cross at different heights. The plan allows only one floor at each spot, so they run side by side.'],
      ['The hall is wider than painted', 'It is 80 × 60 m, down from 88 × 66 m. The round floor in the painting is about 25 m across, but this fight needs 40 m clear.'],
    ],
    changed: [
      'Both main banks are now stepped, three rows deep, 5.5 m high and hollow underneath, like the prop sheet. They also stand in Lower stalls and Double aisle.', 'The hidden panel in Lower stalls is just below the east bank.',
      'Tall ruby windows stand behind the banks, and the organ closes the north side of the hall, as painted.', 'Timber works with gears, organ cases and a wall of tall windows fill the space between the two sides of the climb.',
      'The stairs from the Upper stall gallery to the Director’s box still clip the north-west corner of the hall, as they do in the plan.',
      'Lilac trees, music stands, hymn books, handbells and loose pipes fill the edges. None of it is inside a fight’s clear ring.', 'Aisles outside the low walls carry the rooms on past their edges. You can see into them but not walk there.'],
  },
  views: [
    { name: 'Rehearsal hall', art: 'rehearsal-1', at: [25, 36, -30], look: [23, 15, -82], stand: [24, -66] },
    { name: 'The climb', art: 'rehearsal-2', at: [-62, 25, 97], look: [-33, 11, 24], stand: [-57, 72] },
    { name: 'The round floor', art: 'rehearsal-3', at: [24, 43, -36], look: [24, 13, -80], stand: [24, -74] },
    { name: 'Props', art: 'rehearsal-4', at: [24, 25, -72], look: [58, 16, -74], stand: [44, -72] },
  ],
  build(k) {
    const { at, arcade, piece, add, mul, onPath } = k, o = organ(k);
    // Behind the organ: a porch among its timber works, where pipes wait to be tuned
    o.works({ x: -162, y: 108 }, 14, 12, 26, 0, { angle: 12 }); o.works({ x: -140, y: 98 }, 20, 10, 32, 0); o.case_({ x: -118.6, y: 102 }, 11, 22, 0, { base: DEEP, d: 3 }); arcade('tuning-porch', 'w', { h: 11, every: 8, broken: 3 }); arcade('tuning-porch', 'n', { h: 7, every: 9 });
    o.runner('p-porch-lower'); o.arch('p-porch-lower', k.room('p-porch-lower').entry + 5); k.vault('p-porch-lower', { every: 13, h: 9 });

    // Lower stalls: windows behind the banks, pipes to the north
    for (const [y, w] of [[106, 13], [134, 9]]) o.window({ x: -71.8, y }, w, 19, 4, { angle: -90, worn: 0.6 }); o.window({ x: -11.8, y: 113 }, 14, 18, 4, { angle: 90, worn: 0.8 }); o.case_({ x: -40, y: 94 }, 13, 20, 4, { base: DEEP, d: 3 }); o.petals(at('lower-stalls'), 13, 4, 6);
    for (let a = 0; a < 360; a += 40) { const p = add(at('under-pew-vault'), mul(k.dir(a), 15)); if (k.free(p, 1)) { k.ledge('under-pew-vault', p); piece('riser post').box(p, 0.8, 0.8, 2, 7.5, S.oak, a); } } k.backwall('under-pew-vault', 'ne', { h: 4 });
    k.vault('p-lower-vault', { h: 6 });

    // The two ways up, under organ cases as tall as houses
    for (const id of ['p-lower-cross', 'p-lower-double', 'p-double-upper', 'p-cross-hall', 'p-hall-box', 'p-upper-box']) o.runner(id);
    for (const id of ['p-lower-cross', 'p-double-upper', 'p-cross-hall']) { o.arch(id, k.room(id).entry + 5, { h: 7.5 }); k.beside(id, 7.5, (p, h) => k.standard(p, h), { from: 8 }); }
    k.vault('p-lower-double', { every: 12, h: 9 }); k.vault('p-hall-box', { every: 8, h: 9 }); k.beside('p-upper-box', 17, (p, h) => k.standard(p, h), { from: 8 });
    // the bridge over the hollow, on timber braces
    { const c = k.room('p-cross-double'), q = piece('timber brace'), y = 8; for (const d of [-4, 4]) for (const s of [0.12, 0.38, 0.62, 0.88]) { const e = c.entry + (c.leave - c.entry) * s, p = onPath(c, e, d), g = onPath(c, e + (s < 0.5 ? 8 : -8), d); q.box(p, 1, 1, DEEP, y - 1.6 - DEEP, S.oak).bar([p.x, y - 9, p.y], [g.x, y - 1.7, g.y], 0.6, S.oak); } k.beside('p-cross-double', 10, (p, h) => piece('post').box(p, 0.8, 0.8, h - 1.6, 2.7, C.pale)); }

    arcade('cross-passage', 'e', { h: 13, every: 8, w: 1.8, broken: 3 }); o.window({ x: 47, y: 25.6 }, 16, 30, 8, { worn: 0.35 }); o.case_({ x: 84.6, y: 25.4 }, 9, 22, 8, { base: DEEP });
    o.window({ x: -62, y: 9.6 }, 20, 25, 8, { worn: 0.5 }); o.window({ x: -96.2, y: 40 }, 18, 22, 8, { angle: -90, worn: 0.7 }); o.petals(at('double-aisle'), 12.4, 8, 6); arcade('double-aisle', 'e', { h: 9 });
    // between them, the wall of the great church: three tall windows, organ cases, balconies of stalls with bells
    for (const [x, w, h, gw, worn, sill] of [[-28, 24, 38, 8, 0.55, 15], [2, 26, 60, 14.5, 0.16, 11], [32, 24, 45, 9.5, 0.4, 19]]) o.window({ x, y: -9 }, w, h, 8, { worn, sill, gw, d: 3 });
    for (const x of [-13, 17]) { o.case_({ x, y: -4.6 }, 9, 30, 8, { base: DEEP, d: 4 }); } { const q = piece('stall balcony'), f = o.frame({ x: 2, y: -7.4 }, 0); for (const u of [-26, 26]) o.balcony(q, f, 0, u, 15, 8, 2); o.balcony(q, f, 0, 0, 15, 7, 2); }
    o.works({ x: -73, y: 71 }, 13, 11, 40, 4, { angle: 4 }); o.works({ x: -128, y: 56 }, 20, 14, 46, 4, { angle: -8 }); o.works({ x: -122, y: 8 }, 15, 12, 44, 8, { angle: 6 });

    // Upper stall gallery: the largest display pipes of the organ
    o.front({ x: -112, y: -88.4 }, 36, 40, 12, { d: 8, rose: false, flyers: false }); arcade('upper-stall-gallery', 'w', { h: 12, every: 8, broken: 3 }); o.censer('upper-stall-gallery', add(at('upper-stall-gallery'), { x: -10, y: 21 }));
    k.vault('p-upper-hall', { every: 9, h: 9 });

    // The hall. Windows behind the stalls on both sides, the organ and its red rose in the north, a ruined low wall on the side of the camera
    const c = at('rehearsal-hall'); for (const y of [-86.5, -61.5]) o.window({ x: -19.2, y }, 12.5, 24, 12, { angle: -90, worn: 0.45, sill: 6 }); for (const y of [-86, -73.4, -60.8]) o.window({ x: 67.2, y }, 12.4, 25, 12, { angle: 90, worn: 0.4, sill: 6 });
    o.front({ x: 24, y: -106.4 }, 32, 46, 12, { d: 4.6, flyers: false, door: false, name: 'hall organ', big: 0.85 });
    // its lower case comes down to the edge of the floor: two lit windows and ranks of small pipes, low enough to be seen from there
    { const p = { x: 24, y: -106.4 }, f = o.frame(p, 0), q = piece('lower organ'); for (const s of [-1, 1]) { const a = s > 0 ? 7.2 : -12.6, b = s > 0 ? 12.6 : -7.2, m = s * 9.9; q.box(f(m, -0.3), 5.6, 1.9, DEEP, 13.4 - DEEP, S.oak).box(f(m, -0.9), 5.4, 0.7, 13.2, 8.4, S.dark).box(f(m, -0.2), 5.9, 2.2, 13.3, 0.3, S.brass); o.rank(q, f, 0, a, b, 0.05, 0.3, 14, (t) => 5 + 2.6 * (s > 0 ? 1 - t : t), { foot: 0.4 }); o.rank(q, f, 0, s > 0 ? 0.5 : -2.3, s > 0 ? 2.3 : -0.5, 0.7, 0.28, 15, (t) => 4.4 + 2.2 * (s > 0 ? 1 - t : t), { foot: 1.4 }); q.box(f(s * 1.4, 0.7), 2, 0.9, DEEP, 13.7 - DEEP, S.oak); o.glass(q, f, 0, s * 3.7, 0.1, 2.3, 12.6, 7.6); } }
    for (const y of [-93, -79, -53.5]) { const q = piece('great buttress'); o.pinnacle(q, { x: 78, y }, 3.2, DEEP, 28); o.pinnacle(q, { x: 90, y }, 2.8, DEEP, 16); o.flyer(q, [78, 22, y], [68, 30, y + 1], 1.4); o.flyer(q, [90, 10, y], [78, 20, y], 1.4); }
    for (const y of [-54, -94.6]) { const q = piece('great buttress'); o.pinnacle(q, { x: -31, y }, 3, DEEP, 26); o.flyer(q, [-31, 20, y], [-19.4, 28, y + (y > -70 ? -2.4 : 3)], 1.4); }
    k.rose(c, 17, 12, { points: 12 }); k.band(c, 19.6, 0.5, 12.05, C.pale); k.band(c, 7.4, 0.16, 12.06, S.brass); for (let i = 0; i < 6; i++) for (const d of [-1.1, 1.1]) { const a = i * 60 + 30, u = k.dir(a), n = { x: -u.y * d, y: u.x * d }; k.line(add(add(c, mul(u, 7.6)), n), add(add(c, mul(u, 16.8)), n), 0.14, 12, S.brass); }
    for (const [u, v] of [[-26, 33], [-8, 33.4], [10, 33.4], [43, 21]]) { const p = add(c, { x: u, y: v }); if (!k.free(p, 1.3)) continue; k.corbel(k.edge('rehearsal-hall', p), p, 11.98, 3.4); o.tree(p, 12, 4.4); }
    o.censer('rehearsal-hall', add(c, { x: -34, y: 33 }), { h: 6 }); o.censer('rehearsal-hall', add(c, { x: -24, y: -34 }), { h: 9 });

    // The Director's box crowns the climb: a broken apse with a seat, and the door on to The Open Book
    o.apse({ x: 112, y: -172 }, 17, 16, 26, { angle: 0 }); arcade('directors-box', 'ew', { h: 11, every: 8, w: 1.7, broken: 3 }); o.censer('directors-box', add(at('directors-box'), { x: 22, y: 6 })); o.petals(at('directors-box'), 9, 16, 6);

    k.nave({ x: -40, y: -152 }, 28, 70, 30, { angle: -14 }); k.keep({ x: -152, y: -108 }, 22, 48, { angle: 15 }); k.keep({ x: 148, y: -96 }, 24, 42, { angle: 10 }); k.keep({ x: 122, y: -10 }, 24, 40, { angle: 20 }); k.keep({ x: -170, y: 30 }, 24, 46, { angle: -12 }); k.keep({ x: -12, y: 66 }, 14, 1, { spire: 9 });
    k.facade({ x: 98, y: 46 }, 34, 32, 8, 90); k.aqueduct({ x: 134, y: -12 }, { x: 260, y: -50 }, 22, { broken: 4 }); k.aqueduct({ x: -182, y: 28 }, { x: -290, y: 60 }, 24, { broken: 4 }); k.aqueduct({ x: 0, y: 160 }, { x: 150, y: 190 }, -8, { broken: 5, base: -60 }); k.nave({ x: 90, y: 104 }, 22, 50, 2, { angle: 12 });
    for (const r of k.floor.roads) k.legs(r.item.id, 16); k.feet(k.floor.rooms.map((r) => r.item.id));
    for (const [x, z, y, r] of [[-60, -30, 4, 9], [92, -40, 2, 9], [160, 70, -6, 16], [-200, -40, 6, 18], [60, -160, 14, 9], [-90, 90, -4, 7]]) k.islet({ x, y: z }, y, r);

    return {
      'z-pew-bank-w': (i, h) => o.bank(i, i.w, i.h, h, 5.5, { angle: -90 }), 'z-pew-bank-e': (i, h) => o.bank(i, i.w, i.h, h, 5.5, { angle: 90 }),
      'z-hall-bell': (i, h) => o.bellFrame(i, h, 7.5, { w: 3.7 }), 'z-low-bell': (i, h) => o.bellFrame(i, h, 5.5, { w: 3 }), 'z-hall-ring': () => {},
    };
  },
};
