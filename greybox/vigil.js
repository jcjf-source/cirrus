// Level 5, The Vigil. Plan: plans/03-thousand-lamps/the-vigil. Art: 01 climax, 02 weeping saint and lantern walk, 03 thousand flames, 04 props
import { C } from './kit.js';

// What stands on the floor: each is a solid zone, and draws itself. All of it keeps out of the clear circle of a fight
let n = 0;
const solid = (parent, x, y, w, h, height, draw, angle = 0) => ({ id: 'grey-' + n++, parent, x, y, w, h, height, angle, draw });
const pier = (parent, x, y, h = 9, w = 1.3, angle = 0) => solid(parent, x, y, w, w, h, (k, i, f) => k.pier(i, f, w, h, angle), angle);
// a tomb under a crust of candles
const tomb = (parent, x, y, w, h, high = 1.2, angle = 0) => solid(parent, x, y, w, h, high, (k, i, f) => { k.piece('tomb').box(i, w, h, f, high * 0.25, C.dark, angle).box(i, w - 0.3, h - 0.3, f + high * 0.25, high * 0.75, C.pale, angle); const long = Math.max(w, h), q = k.piece('candles'); for (let u = -long / 2 + 0.6; u < long / 2 - 0.3; u += 0.8) q.drum(k.world({ ...i, angle }, w > h ? { x: u, y: 0 } : { x: 0, y: u }), 0.13, f + high, 0.45, C.fire, 5, 0.08, true); }, angle);
const rubble = (parent, x, y, s, angle) => solid(parent, x, y, s * 1.6, s, s * 0.8, (k, i, f) => k.piece('fallen stone').box(i, s * 1.6, s, f, s * 0.8, C.stone, angle), angle);
const low = (parent, x, y, w, angle = 0) => solid(parent, x, y, w, 0.7, 0.9, (k, i, f) => k.piece('low wall').box(i, w, 0.6, f, 0.8, C.stone, angle).box(i, w, 0.8, f + 0.8, 0.12, C.pale, angle), angle);
const saintAt = (parent, x, y, angle) => solid(parent, x, y, 3, 1.8, 6.5, (k, i, f) => k.saint(i, f, angle), angle);
const round = (x, y, r, angles) => angles.map((a) => [x + Math.cos((a * Math.PI) / 180) * r, y + Math.sin((a * Math.PI) / 180) * r]);

const NAMES = { west: [[-117.5, -15.5], [-117.5, -7], [-117.5, 7], [-117.5, 15.5]], east: [[-72.5, -17.5], [-72.5, -1.5], [-72.5, 6.5]] };
const CLOISTER = [-19, -9, 1, 11, 21, 31, 41].map((x) => [x, -9]);
const WALK = { n: [-32, -22, -12, -2].map((x) => [x, 60]), s: [-42, -32, -22, -12, -2].map((x) => [x, 70.5]) };
const RING = round(114, -22, 24.4, [160, 196, 240, 258, 282, 300, 344, 20]), KERB = round(114, -22, 24.4, [45, 66, 116, 135]);
const WEST = [[50, -102], [50, -89], [63, -102], [69, -90]], LOOK = round(178, -110, 8.8, [255, 300, 345, 30, 75, 166]);
const HEAD = [[112.5, -246], [112.5, -258], [127.5, -258], [127.5, -246]], CHAPEL = round(124, 66, 9.4, [225, 270, 315, 45, 90, 135]), FIRST = [[-171, -8], [-157, -8], [-157, 8], [-171, 8]];
const add = [
  ...FIRST.map(([x, y]) => pier('first-lamp', x, y, 8)),
  // two screens of arches and rows of tombs round the fight
  ...[...NAMES.west, ...NAMES.east].map(([x, y]) => pier('unspoken-names', x, y, 9, 1.4)),
  tomb('unspoken-names', -124, -10.5, 2, 5), tomb('unspoken-names', -124, 10.5, 2, 5), tomb('unspoken-names', -66, 4, 2, 5), tomb('unspoken-names', -84, -21, 7, 1.6), tomb('unspoken-names', -106, -21, 7, 1.6), tomb('unspoken-names', -109, 21, 6, 1.6), tomb('unspoken-names', -81, 21, 6, 1.6),
  // a row of piers parts the vaulted cloister from the broken walk over the drop, as in the painting
  ...CLOISTER.map(([x, y]) => pier('weeping-saint', x, y, 7, 1.6)), low('weeping-saint', -4, -9, 7.6), low('weeping-saint', 16, -9, 7.6), low('weeping-saint', 36, -9, 7.6),
  rubble('weeping-saint', -13, -5, 1.6, 25), rubble('weeping-saint', 8, -4.4, 1.2, -30), rubble('weeping-saint', 27, -5.2, 1.8, 12),
  ...[...WALK.n, ...WALK.s].map(([x, y]) => pier('lantern-walk', x, y, 6.5)), low('lantern-walk', -27, 70.5, 8), low('lantern-walk', -7, 70.5, 8), low('lantern-walk', -17, 60, 8), rubble('lantern-walk', -37, 74.5, 1.4, 20), rubble('lantern-walk', -14, 75, 1.7, -15), rubble('lantern-walk', -8, 55.5, 1.5, 35),
  ...round(72, 66, 16, [220, 250, 280]).map(([x, y]) => pier('vigil-terrace', x, y, 7, 1.2)), ...round(72, 66, 16.2, [32, 60, 120, 148]).map(([x, y], i) => tomb('vigil-terrace', x, y, 3.4, 1.1, 1, [-58, -30, 30, 58][i])),
  ...CHAPEL.map(([x, y]) => pier('wax-chapel', x, y, 5, 0.9)),
  // a ring of piers, tall on three sides and only a kerb of candles on the side of the camera
  ...RING.map(([x, y]) => pier('thousand-flames', x, y, 8, 1.4)), ...KERB.map(([x, y], i) => tomb('thousand-flames', x, y, 4, 1.3, 1, [-45, -24, 26, 45][i])),
  tomb('thousand-flames', 144.5, -22, 1.8, 7), tomb('thousand-flames', 83.5, -32.5, 1.8, 6),
  ...WEST.map(([x, y]) => pier('west-vigil-arcade', x, y, 9, 2)), saintAt('west-vigil-arcade', 50, -95.5, -90), tomb('west-vigil-arcade', 56.5, -107, 7, 1.7),
  ...LOOK.map(([x, y]) => pier('east-vigil-terrace', x, y, 7, 1.2)),
  // saints and banks of candles in the two metres that the procession leaves on each side
  ...[-1, 1].flatMap((s) => [...[-156, -169, -188].map((z) => saintAt('vigil-causeway', 120 + s * 14.05, z, s * 90)), ...[-162.5, -195.5].map((z) => tomb('vigil-causeway', 120 + s * 14.2, z, 1.4, 5.5, 1))]),
  ...HEAD.map(([x, y]) => pier('spindle-door', x, y, 8, 1.4)),
];

export default {
  slug: 'vigil', title: 'The Vigil', plan: 'plans/03-thousand-lamps/the-vigil/the-vigil.cirrus.json',
  shrink: {
    'unspoken-names': { w: 68 }, 'weeping-saint': { h: 24 }, 'lantern-walk': { h: 29 }, 'thousand-flames': { w: 70, h: 52 },
    'west-vigil-arcade': { w: 38, h: 30 }, 'vigil-causeway': { w: 30, clear: 26 },
  },
  // James asked for a narrower causeway (30 December). 26 m stay clear between its lanterns, so the procession has to march along its 86 m, as the
  // notes in the plan have it, and not across it: a crossing needs 30 m (plans/LEVELS.md)
  asked: ['vigil-causeway'],
  add,
  change: { 'flames-lamp-nw': { x: 96.6, y: -44.8 }, 'flames-lamp-ne': { x: 131.4, y: -44.8 }, 'chest-terrace': { y: 80.9 }, 'causeway-lamp-sw': { x: 106 }, 'causeway-lamp-nw': { x: 106 }, 'causeway-lamp-se': { x: 134 }, 'causeway-lamp-ne': { x: 134 }, 'vigil-procession': { w: 26 } },
  pits: { 'thousand-flames': { inner: 17, outer: 19, deep: 0.85 } },
  // what pilgrims, mourners and masons left here, from the north-west corner clockwise. [name, x, y, angle] stands free, in metres from the middle
  sets: {
    'first-lamp': ['stalls', 'crates', 'camp', 'bier', 'cart'],
    'unspoken-names': ['shrine', 'effigy', 'bier', 'effigy', 'votive', 'lectern', 'effigy', 'pew', 'crates', 'camp', 'effigy', 'votive', 'bier', 'scaffold', 'effigy'],
    'weeping-saint': [['pews', -34, -5, 180], ['font', -26, -5.3], ['pews', -17, -4.6, 180], ['bier', -8, -5.5], ['pews', 1, -4.6, 180], ['effigy', 11, -5.5, 8], ['pews', 21, -4.6, 180], ['lectern', 29, -5.5, 180], 'votive', 'bier', 'pew', 'camp', 'votive', 'crates', 'pew', 'stones'],
    'lantern-walk': [['crates', -4, 9.8, 12], ['camp', 14, 9.7, 190], ['pews', 5, -9.6], 'scaffold', 'stalls', 'votive', 'barrels', 'cart', 'effigy', 'pew', 'stones', 'pew'],
    'vigil-terrace': ['shrine', 'stalls', 'crates', 'camp', 'barrels', 'cart', 'votive'], 'wax-chapel': ['shrine', 'bier', 'books', 'effigy'],
    'thousand-flames': ['stalls', 'effigy', 'stalls', 'shrine', 'pews', 'lectern', 'bier', 'votive', 'camp', 'crates', 'stones', 'pews', 'stalls', 'confessional'],
    'west-vigil-arcade': [['font', -2, 6], 'confessional', 'shrine', 'confessional', 'stalls', 'votive', 'books', 'pew', 'crates'],
    'east-vigil-terrace': ['scaffold', 'stalls', 'camp', 'pew', 'cart', 'votive'], 'spindle-door': ['beams', 'crates', 'warp', 'coil', 'bobbins', 'cart'],
  },
  fill: {
    'first-lamp': ['pew', 'votive', 'chest'], 'unspoken-names': ['pew', 'bier', 'votive', 'effigy', 'lectern', 'pew', 'effigy', 'chest'], 'weeping-saint': ['bier', 'votive', 'effigy', 'pew', 'lectern', 'votive', 'chest', 'pew', 'camp', 'effigy'],
    'lantern-walk': ['pews', 'votive', 'chest', 'effigy', 'camp', 'pew', 'barrels', 'lectern', 'bier', 'font', 'crates', 'pew'], 'vigil-terrace': ['pew', 'chest', 'bier'], 'wax-chapel': ['pew', 'lectern'], 'thousand-flames': ['pew', 'effigy', 'bier', 'font', 'pew', 'votive', 'chest', 'effigy', 'lectern'],
    'west-vigil-arcade': ['pews', 'votive', 'bier', 'pew', 'lectern', 'effigy', 'chest', 'pew'], 'east-vigil-terrace': ['pew', 'chest', 'lectern'], 'spindle-door': ['chest', 'coil', 'bobbins'],
  },
  ways: ['pew', 'barrels', 'bier', 'stones', 'chest', 'votive'],
  aisles: {
    'unspoken-names': ['s', 4.6, ['effigy', 'pew', 'bier']], 'thousand-flames': ['nwe', 5.6, ['effigy', 'stalls', 'votive', 'confessional', 'pews']], 'lantern-walk': ['n', 4.6, ['pew', 'effigy', 'crates']], 'vigil-terrace': ['sn', 4.6, ['pew', 'stones', 'effigy']],
    'vigil-causeway': ['we', 6.6, ['pews', 'effigy', 'shrine', 'votive', 'stalls', 'bier', 'confessional', 'font']], 'west-vigil-arcade': ['nws', 4.8, ['stalls', 'effigy', 'votive']], 'first-lamp': ['ns', 4.4, ['pew', 'effigy']], 'spindle-door': ['we', 5, ['warp', 'effigy', 'bobbins']], 'east-vigil-terrace': ['ne', 4.6, ['effigy', 'pew']],
  },
  notes: {
    differ: [
      ['The left-hand stair is missing', 'The painting has steps coming down to the causeway from both sides. In the plan the West arcade is level with the causeway, so only the east side has a stair.'],
      ['The causeway is wider than painted', 'It is 30 m wide here, with 26 m clear between the lanterns. The plan has 42 m and 32 m clear, and the painting looks less than half that.'],
      ['Four lanterns, not a row', 'The painting shows about five a side. The plan has four in all, which the fight uses, so I kept those and put small standards on the rails.'],
      ['The saints and the Lantern walk are apart', 'They are one place in the painting, side by side. The plan leaves about 50 m of open air between them, with the walk 5 m higher.'],
      ['Thousand flames is flat in the plan', 'It is sunken in the painting. I stepped the floor down 0.85 m all the way round. The steps cross the 44 m fight circle.'],
    ],
    changed: [
      'Your direction, a derelict cathedral, now runs through the whole level: clustered piers, arches that have lost a half, ragged walls, west fronts with rose windows, flying buttresses, and fallen stone along the walls.',
      'Your last note, spaces that feel used: pews, choir stalls, biers, tombs with figures, votive candles, pilgrims’ camps, carts and a mason’s scaffold now stand in every room and along the bridges, with chips and scraps round them. None of it is inside a fight’s clear ring.',
      'Aisles outside the low walls carry the rooms on past their edges. You can see into them but not walk there. The causeway is filled mostly that way.',
      'The two north lanterns of Thousand flames stood in the mouths of the ways out, so I moved them about 10 m towards the middle of the north wall.',
      'After your review: piers, arches, tombs, saints and fallen stone now stand in every room, and the long ways have arches under and over them. The cloister is split into a vaulted aisle and a broken walk, as painted.',
      'The causeway keeps its middle empty, because the plan wants the procession to have it. Saints and candle banks line its edges, and broken ribs reach in overhead.',
      'Saint niches run the length of the north wall. The plan reserves one 34 m block.', 'The lanterns follow the 4.2 m on the prop sheet, which is squatter than the ones in the paintings.'],
  },
  views: [
    { name: 'The causeway', art: 'vigil-1', at: [112, 14.5, -116], look: [122, 6, -152], stand: [116, -140] },
    { name: 'The weeping saint', art: 'vigil-2', at: [-24, 3.2, -14], look: [30, 4.5, -16], stand: [-15, -14] },
    { name: 'Thousand flames', art: 'vigil-3', at: [114, 27, 22], look: [114, 5, -24], stand: [114, -20] },
    { name: 'Props', art: 'vigil-4', at: [113, 9.5, -132], look: [105, 8, -146], stand: [107, -143] },
  ],
  build(k) {
    const { at, level, lantern, standard, bowl, saint, arcade, chandelier, spool, add } = k;
    k.gate('lamp-to-names', k.room('lamp-to-names').entry + 5, { h: 11, w: 2.4 });
    k.backwall('first-lamp', 'w', { h: 10 }); arcade('first-lamp', 'n', { h: 8 });
    arcade('unspoken-names', 'n', { h: 9, broken: 3 }); arcade('unspoken-names', 'w', { h: 7, broken: 2 });
    k.vault('names-to-saint');

    // a wall of saints on the north, an open arcade over the drop on the south
    k.backwall('weeping-saint', 'n', { h: 15 });
    for (const run of k.rim('weeping-saint', k.side('n'))) for (const p of k.places(run, 9, -0.1, 4)) if (p.n.y < -0.95 && Math.abs(p.x - 10) > 19) k.piece('blind niche').arch({ x: p.x - 1.4, y: p.y - 0.9 }, { x: p.x + 1.4, y: p.y - 0.9 }, 4, 0.6, C.pale, 0.75);
    arcade('weeping-saint', 's', { h: 11, every: 9 });
    for (const run of k.rim('weeping-saint', k.side('s'))) for (const p of k.places(run, 9, 0.7, 5)) { k.corbel(p.foot, p, -0.02); standard(p, 0); }

    arcade('lantern-walk', 'nw', { h: 9, hang: true }); arcade('lantern-walk', 's', { h: 9, every: 9, hang: true, broken: 4 });
    k.beside('walk-to-terrace', 12, (p, y) => k.piece('chain post').box(p, 0.7, 0.7, y - 1, 3.4, C.stone));
    k.beside('names-to-walk', 11, (p, y) => k.piece('post').box(p, 0.8, 0.8, y - 1, 2, C.pale));
    for (const s of [-1, 1]) if (k.free(add(at('vigil-terrace'), { x: s * 14.6, y: -15.4 }))) { k.ledge('vigil-terrace', add(at('vigil-terrace'), { x: s * 14.6, y: -15.4 })); lantern(add(at('vigil-terrace'), { x: s * 14.6, y: -15.4 }), 5, { h: 3.6 }); }
    k.backwall('wax-chapel', 'nwe', { h: 6 });

    // arches round three sides, tallest over the gate in the north; the floor is stepped down to the sun compass
    k.rose(at('thousand-flames'), 13, 6 - 0.85, { points: 16 });
    arcade('thousand-flames', 'nwe', { h: 11, every: 7 });
    const north = at('thousand-flames', 0, -0.5); k.piece('north gable').arch({ x: north.x - 5, y: north.y - 2.6 }, { x: north.x + 5, y: north.y - 2.6 }, 13, 1.4, C.pale, 0.8).box({ x: north.x - 5, y: north.y - 2.6 }, 1.8, 1.8, 0, 13, C.stone).box({ x: north.x + 5, y: north.y - 2.6 }, 1.8, 1.8, 0, 13, C.stone);
    k.vault('flames-to-west');
    k.beside('flames-to-east', 10, (p, y) => k.piece('post').box(p, 0.8, 0.8, y - 1, 2, C.pale)); k.beside('terrace-to-flames', 10, (p, y) => k.piece('post').box(p, 0.8, 0.8, y - 1, 2, C.pale));

    arcade('west-vigil-arcade', 'nw', { h: 14, every: 9, w: 2 }); arcade('east-vigil-terrace', 'ne', { h: 12, every: 8, w: 1.8 });
    // tall sky-arches down both sides of the causeway, a chandelier in each, and small standards on the rails between the four great lanterns
    arcade('vigil-causeway', 'we', { h: 18, every: 13.5, w: 3, hang: true });
    for (const s of [-1, 1]) for (const z of [-126, -136, -162, -190]) { k.ledge('vigil-causeway', { x: 120 + s * 15.7, y: z }); standard({ x: 120 + s * 15.7, y: z }, 6); }
    for (const z of [-140, -162, -184]) k.rose({ x: 120, y: z }, 5.5, 6);
    k.beside('causeway-to-exit', 9, (p, y) => standard(p, y));
    k.gate('causeway-to-exit', k.room('causeway-to-exit').leave - 4, { h: 15 });
    // Ignace's Candle Tower closes the view to the north
    k.tower({ x: 120, y: -345 }, -20, [[34, 24, 1], [27, 9, 1], [21, 9, 1], [16, 9, 1], [11.5, 9, 1], [8, 9, 1], [5, 9, 1], [2.4, 10, 1]], C.pale);

    // west fronts of churches that are gone, and more of the ruin beyond
    k.facade({ x: -184, y: 0 }, 36, 32, 0, 90); k.facade({ x: -95, y: -33 }, 46, 30, 0); k.facade({ x: -21, y: 41 }, 42, 20, 5); k.facade({ x: 59, y: -121 }, 36, 32, 6); k.facade({ x: 200, y: -112 }, 34, 30, 9, 90);
    k.nave({ x: -10, y: -76 }, 24, 66, 22, { angle: 4 }); k.keep({ x: -56, y: -84 }, 20, 40); k.keep({ x: 66, y: -170 }, 20, 44, { angle: 12 }); k.keep({ x: 186, y: -190 }, 24, 52, { angle: -10 }); k.keep({ x: 180, y: -40 }, 18, 32); k.nave({ x: -150, y: -62 }, 22, 48, 18, { angle: -8 });
    k.aqueduct({ x: 210, y: -60 }, { x: 330, y: -110 }, 20, { broken: 4 }); k.aqueduct({ x: 44, y: -176 }, { x: -110, y: -150 }, 22, { broken: 5 });

    // arches from pier to pier. [x, y] pairs, the floor, where they spring and how high they rise
    const P = ([x, y]) => ({ x, y }), row = (L, y, spring, top, w, loop) => L.forEach((a, i) => { const b = L[i + 1] ?? (loop && L[0]); if (b) k.span(P(a), P(b), y + spring, y + top, w); });
    row(FIRST, 0, 7.8, 10.5, 0.8, true);
    row(NAMES.west, 0, 8.8, 12.5, 1); row(NAMES.east.slice(1), 0, 8.8, 12, 1); k.span(P(NAMES.east[0]), P(NAMES.east[1]), 8.8, 13, 1);
    row(CLOISTER, 0, 6.8, 10.5, 1); for (const [x, y] of CLOISTER) { k.span({ x, y }, { x, y: -26.6 }, 6.8, 13, 0.8); k.piece('wall shaft').box({ x, y: -26.6 }, 1.2, 1.2, -5, 12, C.stone); }
    row(WALK.n, 5, 6.3, 9.4, 0.9); row(WALK.s, 5, 6.3, 9.4, 0.9); for (const x of [-32, -12]) { k.span({ x, y: 60 }, { x, y: 70.5 }, 11.3, 16, 0.8, true); chandelier({ x, y: 65.25 }, 10.5, 3.6, 15.8); }
    row(round(72, 66, 16, [220, 250, 280]), 5, 6.8, 9.5, 0.8); row(CHAPEL.slice(0, 3), 5, 4.9, 7, 0.6); row(CHAPEL.slice(3), 5, 4.9, 7, 0.6);
    row(RING.slice(2, 6), 6, 7.8, 11.5, 1); k.span(P(RING[0]), P(RING[1]), 13.8, 19, 1); k.span(P(RING[6]), P(RING[7]), 13.8, 19, 1); k.span(P(RING[1]), P(RING[2]), 13.8, 19, 1);
    k.span(P(WEST[0]), P(WEST[1]), 14.8, 20, 1.2); k.span(P(WEST[0]), P(WEST[2]), 14.8, 20, 1.2); k.span(P(WEST[1]), P(WEST[3]), 14.8, 21, 1.2); k.span(P(WEST[2]), P(WEST[3]), 14.8, 20, 1.2); k.span(P(WEST[0]), P(WEST[3]), 14.8, 23, 1, true); chandelier({ x: 59.5, y: -96 }, 13.5, 4.5, 22.7);
    row(LOOK.slice(0, 5), 9, 6.8, 9.6, 0.8); row(HEAD, 6, 7.8, 12, 1, true);
    // broken ribs lean in over the causeway from its piers
    k.whole['vigil-causeway'].forEach((p, n) => { if (n % 2) return; const s = Math.sign(p.x - 120), q = k.piece('broken rib'), at_ = (u, v) => [p.x - s * u, 6 + v, p.y]; [[0, 11], [2.2, 14.2], [4.8, 16.2], [7.6, 17.4]].forEach(([u, v], i, L) => i && q.bar(at_(...L[i - 1]), at_(u, v), 1.3, C.stone)); });
    k.vault('names-to-walk', { every: 10, h: 8 }); k.vault('saint-to-flames', { every: 6, h: 8 }); k.vault('flames-to-east', { every: 9, h: 8 }); k.vault('east-to-causeway', { every: 8, h: 8 }); k.vault('west-to-causeway', { every: 9, h: 9 }); k.vault('walk-to-terrace', { every: 13, h: 8 }); k.vault('terrace-to-flames', { every: 13, h: 8 });
    for (const id of ['lamp-to-names', 'names-to-saint', 'names-to-walk', 'walk-to-terrace', 'terrace-to-flames', 'saint-to-flames', 'flames-to-west', 'west-to-causeway', 'flames-to-east', 'east-to-causeway', 'causeway-to-exit']) k.legs(id); k.feet(k.floor.rooms.map((r) => r.item.id));
    for (const [x, z, y, r] of [[30, -230, 4, 18], [215, -240, 12, 14], [5, 25, -8, 8], [40, 32, -6, 9], [185, 15, -4, 12], [-120, 50, -6, 10], [165, -65, -3, 7]]) k.islet({ x, y: z }, y, r);

    const lit = (i, y) => lantern(i, y), out = (i, y) => lantern(i, y, { lit: false });
    return {
      'arrival-lantern': lit, 'names-lantern-n': out, 'flames-lamp-nw': lit, 'flames-lamp-ne': lit, 'flames-lamp-sw': out, 'flames-lamp-se': out,
      'causeway-lamp-sw': out, 'causeway-lamp-se': out, 'causeway-lamp-nw': out, 'causeway-lamp-ne': out,
      'chapel-lantern': (i, y) => lantern(i, y, { h: 3.4, gilt: true }),
      'causeway-flame-source': (i, y) => bowl(i, y),
      'saint-niches-n': (i, y) => { for (const u of [-13.6, -6.8, 0, 6.8, 13.6]) saint({ x: i.x + u, y: i.y }, y, 0); k.piece('saints’ plinth').box(i, i.h, i.w - 0.6, y, 0.9, C.pale); },
      'spindle-preview-spool': (i, y) => spool(i, y, { h: 2.6, len: 2.8 }),
    };
  },
};
