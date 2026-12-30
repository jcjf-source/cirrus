// Level 5, The Vigil. Plan: plans/03-thousand-lamps/the-vigil. Art: 01 climax, 02 weeping saint and lantern walk, 03 thousand flames, 04 props
import { C } from './kit.js';

export default {
  slug: 'vigil', title: 'The Vigil', plan: 'plans/03-thousand-lamps/the-vigil/the-vigil.cirrus.json',
  shrink: {
    'unspoken-names': { w: 68 }, 'weeping-saint': { h: 24 }, 'lantern-walk': { h: 29 }, 'thousand-flames': { w: 70, h: 52 },
    'west-vigil-arcade': { w: 38, h: 30 }, 'vigil-causeway': { w: 36 },
  },
  // 32 m stay clear between the lanterns of the causeway
  change: { 'chest-terrace': { y: 80.9 }, 'causeway-lamp-sw': { x: 103 }, 'causeway-lamp-nw': { x: 103 }, 'causeway-lamp-se': { x: 137 }, 'causeway-lamp-ne': { x: 137 } },
  pits: { 'thousand-flames': { inner: 17, outer: 19, deep: 0.85 } },
  notes: {
    differ: [
      ['The left-hand stair is missing', 'The painting has steps coming down to the causeway from both sides. In the plan the West arcade is level with the causeway, so only the east side has a stair.'],
      ['The causeway is far wider than painted', 'It is 36 m wide here. The painting looks less than half that, but the plan wants 32 m clear for the procession.'],
      ['Four lanterns, not a row', 'The painting shows about five a side. The plan has four in all, which the fight uses, so I kept those and put small standards on the rails.'],
      ['The saints and the Lantern walk are apart', 'They are one place in the painting, side by side. The plan leaves about 50 m of open air between them, with the walk 5 m higher.'],
      ['Thousand flames is flat in the plan', 'It is sunken in the painting. I stepped the floor down 0.85 m all the way round. The steps cross the 44 m fight circle.'],
    ],
    changed: ['Saint niches run the length of the north wall. The plan reserves one 34 m block.', 'The lanterns follow the 4.2 m on the prop sheet, which is squatter than the ones in the paintings.'],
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
    arcade('first-lamp', 'wn', { h: 8 });
    arcade('unspoken-names', 'n', { h: 9, broken: 3 }); arcade('unspoken-names', 'w', { h: 7, broken: 2 });
    k.vault('names-to-saint');

    // a wall of saints on the north, an open arcade over the drop on the south
    k.backwall('weeping-saint', 'n', { h: 11 });
    for (const run of k.rim('weeping-saint', k.side('n'))) for (const p of k.places(run, 9, -0.1, 4)) if (p.n.y < -0.95 && Math.abs(p.x - 10) > 19) k.piece('blind niche').arch({ x: p.x - 1.4, y: p.y - 0.9 }, { x: p.x + 1.4, y: p.y - 0.9 }, 4, 0.6, C.pale, 0.75);
    arcade('weeping-saint', 's', { h: 11, every: 9 });
    for (const run of k.rim('weeping-saint', k.side('s'))) for (const p of k.places(run, 9, 0.7, 5)) standard(p, 0);

    arcade('lantern-walk', 'nw', { h: 9, hang: true }); arcade('lantern-walk', 's', { h: 9, every: 9, hang: true, broken: 4 });
    k.beside('walk-to-terrace', 12, (p, y) => k.piece('chain post').box(p, 0.7, 0.7, y - 1, 3.4, C.stone));
    k.beside('names-to-walk', 11, (p, y) => k.piece('post').box(p, 0.8, 0.8, y - 1, 2, C.pale));
    for (const s of [-1, 1]) if (k.free(add(at('vigil-terrace'), { x: s * 14.6, y: -15.4 }))) lantern(add(at('vigil-terrace'), { x: s * 14.6, y: -15.4 }), 5, { h: 3.6 });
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
    for (const s of [-1, 1]) for (const z of [-126, -136, -162, -190]) standard({ x: 120 + s * 18.7, y: z }, 6);
    for (const z of [-140, -162, -184]) k.rose({ x: 120, y: z }, 5.5, 6);
    k.beside('causeway-to-exit', 9, (p, y) => standard(p, y));
    k.gate('causeway-to-exit', k.room('causeway-to-exit').leave - 4, { h: 15 });
    // Ignace's Candle Tower closes the view to the north
    k.tower({ x: 120, y: -345 }, -20, [[34, 24, 1], [27, 9, 1], [21, 9, 1], [16, 9, 1], [11.5, 9, 1], [8, 9, 1], [5, 9, 1], [2.4, 10, 1]], C.pale);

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
