// Level 7, The Processional: The Wax Bailiff. Plan: plans/03-thousand-lamps/the-processional. Art: 01 court climax, 02 counting house and
// bell gantry, 03 hall of measures, 04 props
import { C } from './kit.js';

const desks = [-26, -16, 16, 26].map((v, n) => ({ id: 'desk-' + n, parent: 'counting-house', x: -156, y: -114 + v, w: 2, h: 5.4, height: 1.1 }));
export default {
  slug: 'processional', title: 'The Wax Bailiff', plan: 'plans/03-thousand-lamps/the-processional/the-processional.cirrus.json',
  shrink: { 'the-weighbridge': { w: 70, h: 52 }, 'counting-house': { w: 44, h: 76 }, 'hall-of-measures': { w: 76, h: 56 }, 'foot-of-press': { w: 56, h: 38 } },
  // In the plan this brazier stands in the mouth of the stair from the Bell gantry, and the molten channel lies across the foot of the stair
  // from the Counting house. Both move aside
  change: { 'measures-vat-n': { x: -112 }, 'bailiff-brazier-nw': { x: 98, y: -7.8 } },
  add: [
    ...desks,
    { id: 'court-vat-w', parent: 'bailiff-court', x: 107.6, y: -8.4, w: 5.2, h: 1.6, angle: 8, height: 1.4 },
    { id: 'court-vat-e', parent: 'bailiff-court', x: 128.2, y: 6, w: 5.2, h: 1.6, angle: 64, height: 1.4 },
  ],
  pits: { 'the-weighbridge': { inner: 19, outer: 20.2, deep: 0.51 }, 'hall-of-measures': { inner: 20, outer: 22.6, deep: 1.53 } },
  notes: {
    differ: [
      ['Two bells', 'One painting hangs the bell in the court, the other over the bridge to the Bell gantry. The plan’s notes speak of one. Both are here until you choose.'],
      ['The press stands to one side', 'It is straight ahead in the painting and north-east in the plan. I kept the plan.'],
      ['Hall of measures is flat in the plan', 'The painting has a sunken floor under a gallery. I stepped it down 1.5 m all the way round. The outer steps cross the 44 m fight circle.'],
      ['The molten vat is a raised tank in the painting', 'The plan makes it a strip of floor to pull the knight through. I drew the strip, with the tank behind it.'],
      ['The Counting house is much narrower in the painting', 'It is 44 m wide here, down from 50 m, and still reads as a hall and not as an aisle.'],
    ],
    changed: ['The north-west brazier stood in the mouth of the stair from the Bell gantry. I moved it beside the press.', 'The molten channel lay partly across the foot of the stair from the Counting house. I moved it 10 m east.', 'I added the two wax vats beside the press, and desks and cabinets in the Counting house.', 'The notes call the court +5 m. The plan has it at +4 m, which I used.'],
  },
  views: [
    { name: 'The Bailiff’s court', art: 'processional-1', at: [97, 17, 54], look: [108, 7, 6], stand: [104, 20] },
    { name: 'The counting house', art: 'processional-2', at: [-140, 7.6, -84], look: [-143, 7, -124], stand: [-142, -97] },
    { name: 'Hall of measures', art: 'processional-3', at: [-123, 29, 40], look: [-123, 0, -5], stand: [-123, -1] },
    { name: 'Props', art: 'processional-4', at: [110, 10, 14], look: [118, 8, 0], stand: [112, 7] },
  ],
  build(k) {
    const { at, arcade, room, tank, bell, pans, bowl, add, mul, xyz, onPath, world } = k;
    arcade('debtors-landing', 'ne', { h: 8 }); k.vault('landing-to-weigh');
    k.rose(at('the-weighbridge'), 14, 6 - 0.51, { points: 12 }); arcade('the-weighbridge', 'nw', { h: 9, broken: 4 }); k.vault('weigh-to-counting');

    // the ledger aisle: cabinets on the west, tracery open to the bell on the east
    k.backwall('counting-house', 'wn', { h: 11, out: 2.6 });
    for (const run of k.rim('counting-house', k.side('w'))) for (const p of k.places(run, 7, 1.1, 3.4)) if (Math.abs(p.y + 114) > 4) k.piece('cabinet').box(p, 1.3, 5.4, 4, 5.6, C.wood, Math.atan2(p.n.y, p.n.x) * (180 / Math.PI)).box(p, 1.6, 5.7, 4, 1.7, C.wood, Math.atan2(p.n.y, p.n.x) * (180 / Math.PI));
    arcade('counting-house', 'e', { h: 12, every: 7 });
    for (const z of [-134, -121, -107, -94]) pans({ x: -150, y: z }, 10.5, 90);
    k.backwall('mould-cellar', 'nwe', { h: 6 }); k.vault('counting-to-measures');

    // The bell of the painting hangs in a timber frame over the bridge to the gantry
    const g = room('weigh-to-gantry'), s = (g.entry + g.leave) / 2, y = 6, frame = k.piece('bell frame'), F = [-7.5, 7.5].map((d) => onPath(g, s, d));
    for (const p of F) { frame.box(p, 1.1, 1.1, -6, 26, C.wood); frame.bar(xyz(add(p, { x: 0, y: -4 }), 6), xyz(p, 18), 0.6, C.wood); frame.bar(xyz(add(p, { x: 0, y: 4 }), 6), xyz(p, 18), 0.6, C.wood); }
    frame.bar(xyz(F[0], 19.4), xyz(F[1], 19.4), 1.1, C.wood); bell(k.mix(...F), y + 6.5, { top: 19 });
    arcade('bell-gantry', 'nw', { h: 9 }); k.vault('gantry-to-foot', { every: 11 });

    // a sunken floor under a gallery, the great vat behind its north side, scale pans on brackets
    const m = at('hall-of-measures'), Y = 1; k.rose(m, 15, Y - 1.53, { points: 12 });
    arcade('hall-of-measures', 'nwe', { h: 10, broken: 4 });
    tank({ x: -112, y: m.y - 30 }, 15, 3, Y - 2, 3.4, { fill: C.molten });
    for (const [u, v] of [[-31, -14], [31, -14], [-31, 14]]) { const p = add(m, { x: u, y: v }); pans(p, Y + 7.5, 40, 1.1); k.piece('bracket').bar(xyz(p, Y + 7.6), xyz(add(p, { x: Math.sign(u) * 9, y: Math.sign(v) * 1.5 }), Y + 7.6), 0.35, C.dark); }
    k.vault('measures-to-foot', { every: 9 });
    arcade('foot-of-press', 'nw', { h: 10, w: 2 }); for (const [u, r] of [[4, 5.5], [13, 3.6]]) k.piece('gear').wheel({ x: at('foot-of-press').x + u, y: at('foot-of-press', 0, -0.5).y - 2.8 }, Y + 7, r, 0.8, 90, C.metal, 18);

    // The court. Bronze rings on an empty floor, tall arches on every side but the camera's, the bell over the head of the great stair
    const c = at('bailiff-court'); for (const [r, w] of [[19.5, 0.9], [14, 0.6], [8.5, 0.6], [3.5, 0.4]]) k.band(c, r, w, 4.03);
    arcade('bailiff-court', 'nwe', { h: 17, every: 10, w: 2.8 });
    k.beside('foot-to-court', 9, (p, h) => k.piece('post').box(p, 1, 1, h - 1.5, 2.7, C.pale));
    k.gate('foot-to-court', room('foot-to-court').leave - 3, { h: 21, w: 3 }); bell(add(onPath(room('foot-to-court'), room('foot-to-court').leave), { x: 6, y: 0 }), 4 + 9.5, { top: 21.5 });
    const S = onPath(room('foot-to-court'), room('foot-to-court').leave - 3), B = add(onPath(room('foot-to-court'), room('foot-to-court').leave), { x: 6, y: 0 }); k.piece('bell beam').bar(xyz(S, 20.6), xyz(add(B, mul(k.sub(B, S), 0.25)), 21.4), 0.9, C.wood);
    for (const [u, v] of [[-13, -9], [13, -10]]) k.chandelier(add(c, { x: u * 1.75, y: v * 1.75 }), 13, 4, 19);
    k.vault('court-to-exit'); arcade('bailiff-exit', 'ne', { h: 9 });

    const desk = (i, h) => k.piece('desk').box(i, 2, 5.4, h, 1.05, C.wood).box(add(i, { x: 0, y: 1.6 }), 0.8, 0.9, h + 1.05, 0.5, C.wax), vat = (i, h) => tank(i, i.w, i.h, h, i.height, { angle: i.angle });
    return {
      ...Object.fromEntries(desks.map((d) => [d.id, desk])),
      'weigh-beam-n': (i, h) => { k.piece('beam posts').box(i, 1.4, 1.4, h, 2.6, C.pale); const q = k.piece('weigh-beam'); q.bar([i.x - 9.4, h + 3.4, i.y], [i.x + 9.4, h + 3.4, i.y], 0.5, C.inlay); for (const u of [-8.4, 8.4]) { q.bar([i.x + u, h + 3.3, i.y], [i.x + u, h + 1, i.y], 0.12, C.dark); q.drum({ x: i.x + u, y: i.y }, 0.8, h + 0.6, 0.35, C.inlay, 12, 1.15); } },
      'cellar-trough': (i, h) => tank(i, i.w, i.h, h, i.height),
      'measures-vat-n': (i, h) => k.line({ x: i.x - i.h / 2, y: i.y }, { x: i.x + i.h / 2, y: i.y }, i.w, h, C.molten),
      'measures-vat-s': (i, h) => tank(i, i.h, i.w, h, i.height),
      'court-vat-w': vat, 'court-vat-e': vat,
      // twin posts and a beam on steps, a screw with a spoked wheel, a gear on each side. The plan's w is its depth
      'judgement-press': (i, h) => {
        const p = (u, v) => world(i, { x: v, y: u }), q = k.piece('screw press'), W = i.h, D = i.w; for (let n = 0; n < 4; n++) q.box(i, D - n * 0.3, W - n * 0.5, h + n * 0.2, 0.2, C.pale, i.angle);
        for (const s of [-1, 1]) { q.box(p(s * 3.2, 0), 1.3, 1.1, h + 0.8, 6.6, C.wood, i.angle); q.wheel(p(s * 4.35, 0), h + 3.2, 2.1, 0.5, i.angle + 90, C.metal, 16); }
        q.box(i, 1.6, 8, h + 6.6, 1.3, C.wood, i.angle).box(i, 2.6, 5, h + 0.8, 1.2, C.pale, i.angle).box(i, 2.2, 4.6, h + 3, 0.5, C.dark, i.angle).drum(i, 0.45, h + 3.5, 6, C.metal, 10).drum(i, 2.6, h + 9.4, 0.4, C.metal, 8).box(i, 2.4, 4.8, h + 2, 0.12, C.wax, i.angle, true);
      },
      'bailiff-brazier-nw': (i, h) => bowl(i, h, { r: 1.1, h: 1.6 }), 'bailiff-brazier-e': (i, h) => bowl(i, h, { r: 1.1, h: 1.6 }),
    };
  },
};
