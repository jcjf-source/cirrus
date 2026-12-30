// Level 7, The Processional: The Wax Bailiff. Plan: plans/03-thousand-lamps/the-processional. Art: 01 court climax, 02 counting house and
// bell gantry, 03 hall of measures, 04 props
import { C } from './kit.js';

const desks = [-139.8, -126.8, -101.2, -88.5].map((y, n) => ({ id: 'desk-' + n, parent: 'counting-house', x: -153.6, y, w: 2, h: 5.4, height: 1.1 }));
// two rows of clustered piers make a nave and two aisles of the Counting house. One is left out where the stair from The weighbridge comes in
const ROWS = [[-154, [-146, -133, -120.5, -107.5, -95, -82]], [-136, [-133, -120.5, -107.5, -95, -82]]], HIGH = 30;
const piers = ROWS.flatMap(([x, L]) => L.map((y) => ({ id: `nave-pier-${x}${y}`, parent: 'counting-house', x, y, w: 1.8, h: 1.8, height: 17, draw: (k, i, h) => { k.pier(i, h, 1.4, 17); k.piece('column').box(i, 1.8, 0.7, h, 17, C.stone).box(i, 0.7, 1.8, h, 17, C.stone); } })));
const trough = (id, x, y, len, angle) => ({ id, parent: 'hall-of-measures', x: -123 + x, y: -3 + y, w: len, h: 1.5, angle, height: 0.8, draw: (k, i, h) => k.tank(i, len, 1.5, h, 0.8, { angle, fill: C.dark }) });
export default {
  slug: 'processional', title: 'The Wax Bailiff', plan: 'plans/03-thousand-lamps/the-processional/the-processional.cirrus.json',
  shrink: { 'the-weighbridge': { w: 70, h: 52 }, 'counting-house': { w: 44, h: 76 }, 'hall-of-measures': { w: 76, h: 56 }, 'foot-of-press': { w: 56, h: 38 } },
  // The press, its braziers and its vats stand where the painting has them, straight ahead. In the plan one brazier is in the mouth of the stair from
  // the Bell gantry, and the molten channel lies across the foot of the stair
  // from the Counting house. Both move aside, the channel to the foot of its vat
  change: { 'measures-vat-n': { x: -108, y: -22.8 }, 'measures-vat-s': { x: -108.5, y: 18.2, w: 1.5, h: 7, height: 0.8 }, 'chest-measures': { x: -157.5, y: 8 }, 'judgement-press': { x: 104, y: -5.3, angle: 90 }, 'bailiff-brazier-nw': { x: 96.2, y: -4.2 }, 'bailiff-brazier-e': { x: 111.8, y: -4.2 } },
  add: [
    ...desks, ...piers, { id: 'aisle-fire', parent: 'counting-house', x: -130, y: -101, w: 2.2, h: 2.2, height: 1.6, draw: (k, i, h) => k.bowl(i, h, { r: 1.1, h: 1.6 }) },
    // the great vat is let into the gallery, as painted, and spills onto the floor below it
    { id: 'great-vat', parent: 'hall-of-measures', x: -108, y: -26.7, w: 15, h: 3, height: 1.3, draw: (k, i, h) => k.tank({ ...i, y: i.y + 0.1 }, 15, 3.4, h - 1.9, 3.2, { fill: C.molten }) },
    trough('trough-w', -29, 0, 7, 90), trough('trough-n', -14, -21, 7, 0), trough('trough-ne', 23.3, -15.3, 7, 45),
    { id: 'court-vat-w', parent: 'bailiff-court', x: 91.2, y: -4.6, w: 5.2, h: 1.6, angle: -29.5, height: 1.4 },
    { id: 'court-vat-e', parent: 'bailiff-court', x: 116.8, y: -4.6, w: 5.2, h: 1.6, angle: 29.5, height: 1.4 },
  ],
  pits: { 'the-weighbridge': { inner: 19, outer: 20.2, deep: 0.51 }, 'hall-of-measures': { half: [30, 22.05], cut: 12, deep: 1.87, stairs: [{ side: 7, w: 8 }, { side: 2, w: 8, at: 2 }, { side: 5, w: 8 }] } },
  notes: {
    differ: [
      ['The press has moved', 'It was north-east in the plan. It now stands straight ahead, as painted, with the braziers and vats on either side.'],
      ['Bailiff’s court is still wider than painted', 'It is 58 m across, as planned. The great piers, arches and gallery stand outside that floor, so his charge still runs to the rim.'],
      ['Hall of measures is still wider than painted', 'It now has the sunken floor, gallery, stairs, troughs and raised vat of the painting. The painted floor is roughly half as wide, but this fight needs 44 m clear, so I kept that.'],
      ['The molten vat is a raised tank in the painting', 'The plan makes it a strip of floor to pull the knight through. Now the tank stands in the gallery and spills onto that strip.'],
      ['The Counting house is much wider than painted', 'It is 44 m wide, down from 50 m. Two rows of piers now make a nave 18 m wide with an aisle on each side.'],
    ],
    changed: [
      'Your direction, a derelict cathedral, now runs through the whole level: clustered piers, arches that have lost a half, ragged walls, west fronts with rose windows, flying buttresses, and fallen stone along the walls.',
      'After your review: the Counting house has walls, tall windows to the east and a ribbed ceiling 30 m up. The game camera stays inside with you. A wall steps back when it would block the view.',
      'After your review: Hall of measures has a floor 1.9 m below its gallery, with three stairs down. The gallery walls now stop you, so the fight is held to the lower floor and those stairs.',
      'The bell now hangs only in the Bailiff’s court, as you asked.', 'The molten channel lay partly across the foot of the stair from the Counting house. I moved it east, to the foot of the vat.', 'I added the two wax vats beside the press, and desks and cabinets in the Counting house.', 'The notes call the court +5 m. The plan has it at +4 m, which I used.'],
  },
  tint: { 'counting-house': 0xb8b0ae },
  views: [
    { name: 'The Bailiff’s court', art: 'processional-1', at: [100, 15.5, 56], look: [104, 9.5, 2], stand: [104, 20] },
    { name: 'The counting house', art: 'processional-2', at: [-139.5, 6.5, -84], look: [-144.5, 9.5, -124], stand: [-142, -97] },
    { name: 'Hall of measures', art: 'processional-3', at: [-123, 29, 40], look: [-123, 0, -5], stand: [-123, -1] },
    { name: 'Props', art: 'processional-4', at: [97, 10, 14], look: [103, 8.5, -4], stand: [101, 6] },
  ],
  build(k) {
    const { at, arcade, tank, bell, pans, bowl, add, mul, xyz, world } = k;
    arcade('debtors-landing', 'ne', { h: 10 }); k.vault('landing-to-weigh');
    k.rose(at('the-weighbridge'), 14, 6 - 0.51, { points: 12 }); arcade('the-weighbridge', 'nw', { h: 9, broken: 4 }); k.vault('weigh-to-counting');

    // the ledger aisle: cabinets on the west, tracery open to the bell on the east
    k.indoors('counting-house', HIGH, { windows: 'e', holes: [[-131, -137, 7.5], [-160, -96, 5.5]] });
    for (const run of k.rim('counting-house', k.side('w'))) for (const p of k.places(run, 7, 1.1, 3.4)) if (Math.abs(p.y + 114) > 4) k.piece('cabinet').box(p, 1.3, 5.4, 4, 5.6, C.wood, Math.atan2(p.n.y, p.n.x) * (180 / Math.PI)).box(p, 1, 4.6, 9.6, 5.2, C.wood, Math.atan2(p.n.y, p.n.x) * (180 / Math.PI)).box(p, 1.6, 5.7, 4, 1.7, C.wood, Math.atan2(p.n.y, p.n.x) * (180 / Math.PI));
    const rib = (a, b, spring, top, w = 0.9) => k.span(a, b, 4 + spring, 4 + top, w), [wx, wz] = ROWS[0], [ex, ez] = ROWS[1];
    for (const z of wz) { rib({ x: wx, y: z }, { x: -168, y: z }, 17, 24); if (ez.includes(z)) { rib({ x: wx, y: z }, { x: ex, y: z }, 17, HIGH - 1, 1.1); rib({ x: ex, y: z }, { x: z > -90 ? -129 : -122.5, y: z }, 17, 24); } }
    for (const [x, L] of ROWS) L.forEach((z, i) => L[i + 1] && rib({ x, y: z }, { x, y: L[i + 1] }, 17, 23));
    for (let i = 1; i < 5; i++) for (const [a, b] of [[[wx, wz[i]], [ex, wz[i + 1]]], [[ex, wz[i]], [wx, wz[i + 1]]]]) rib({ x: a[0], y: a[1] }, { x: b[0], y: b[1] }, 17, HIGH - 0.6, 0.6);
    for (const z of [-139.5, -126.5, -101, -88.5]) { pans({ x: -149.5, y: z }, 11, 90); k.piece('long chain').bar([-149.5, 15, z], [-149.5, 4 + HIGH, z], 0.14, C.dark); }
    for (const z of [-126.5, -101]) k.chandelier({ x: -143, y: z }, 17, 5, 4 + HIGH);
    k.backwall('mould-cellar', 'nwe', { h: 6 }); k.vault('counting-to-measures');

    arcade('bell-gantry', 'nw', { h: 9 }); k.vault('gantry-to-foot', { every: 11 });

    // a sunken floor under a gallery, the great vat behind its north side, scale pans on brackets
    const m = at('hall-of-measures'), Y = 1; k.rose(m, 19, Y - 1.87, { points: 12 }); k.band(m, 9.5, 0.16, Y - 1.84);
    for (let i = 0; i < 12; i++) k.band(add(m, mul(k.dir(i * 30), 19)), 1.1, 0.16, Y - 1.84);
    k.candles('hall-of-measures'); arcade('hall-of-measures', 'we', { h: 11, w: 1.7, every: 6.5 }); for (const x of [-145, -138, -117.5, -99]) { const p = { x, y: m.y - 29.4 }; if (k.free(p, 0.9)) k.piece('broken pier').box(p, 1.7, 1.7, -8, [15, 19, 13, 16][Math.floor(Math.abs(x)) % 4], C.stone); }
    // the wall behind the vat has come down to a jagged edge
    [5, 6.5, 4, 2.6, 2, 3.4, 5.6, 4.6].forEach((h, i) => k.piece('broken wall').box({ x: -115.6 + i * 2.1, y: m.y - 29.2 }, 2.1, 1.1, -8, 9 + h, C.stone));
    for (const [u, v] of [[-25, -17], [25, -17], [-9, -24.5]]) { const p = add(m, { x: u, y: v }); pans(p, Y + 7.5, 40, 1.4); k.piece('bracket').bar(xyz(p, Y + 7.6), xyz(add(p, u < -20 || u > 20 ? { x: Math.sign(u) * 9, y: -5 } : { x: -1, y: -5 }), Y + 7.6), 0.35, C.dark); }
    k.vault('measures-to-foot', { every: 9 });
    arcade('foot-of-press', 'nwe', { h: 14, w: 2 }); for (const [u, r] of [[4, 5.5], [13, 3.6]]) k.piece('gear').wheel({ x: at('foot-of-press').x + u, y: at('foot-of-press', 0, -0.5).y - 2.8 }, Y + 7, r, 0.8, 90, C.metal, 18);

    // The court. Bronze rings on an empty floor, tall arches on every side but the camera's, the bell over the head of the great stair
    const c = at('bailiff-court'); for (const [r, w] of [[19.5, 0.9], [14, 0.6], [8.5, 0.6], [3.5, 0.4]]) k.band(c, r, w, 4.03);
    const C0 = (a, r) => add(c, mul(k.dir(a), r)), GREAT = [150, 200, -113, -67, -32, 5, 45];
    for (const a of GREAT) { const q = C0(a, 32.2); k.piece('great pier').box(q, 3.6, 3.6, -14, 36, C.stone, a).box(q, 4.6, 1.8, -14, 36, C.stone, a).box(q, 1.8, 4.6, -14, 36, C.stone, a).box(q, 4.8, 4.8, 4, 1.4, C.dark, a).box(q, 4.8, 4.8, 21, 1, C.pale, a); }
    // great arches from pier to pier. Behind the press there is only the sky, and nothing tall on the camera's side
    GREAT.forEach((a, i) => { const b = GREAT[i + 1]; if (b !== undefined && a !== -113) k.span(C0(a, 32.2), C0(b, 32.2), 22, 33, 1.8); });
    for (const a of [-113, -67]) { const q = k.piece('broken arch'), L = [[0, 22], [3, 26], [6.5, 28.4]], s = a < -90 ? 1 : -1, o = C0(a, 32.2); L.forEach(([u, v], i) => i && q.bar([o.x + s * L[i - 1][0], L[i - 1][1], o.y], [o.x + s * u, v, o.y], 1.6, C.stone)); }
    // between them a gallery on small arches, with a balustrade of its own
    for (const [a, b] of [[-62, -37], [-27, 0], [205, 213]]) { const n = Math.max(1, Math.round((b - a) / 8.5)), A = (i) => C0(a + ((b - a) * i) / n, 32); for (let i = 0; i <= n; i++) { k.piece('gallery pier').box(A(i), 1, 1, -8, 17, C.stone, a + ((b - a) * i) / n); if (i < n) { k.span(A(i), A(i + 1), 9, 11.6, 0.8); const g = k.piece('gallery'); g.bar(xyz(A(i), 12.2), xyz(A(i + 1), 12.2), 3, C.pale, 0.7); g.bar(xyz(A(i), 13.5), xyz(A(i + 1), 13.5), 0.4, C.stone, 0.25); g.box(A(i), 0.5, 0.5, 12.5, 1.2, C.stone, a); } } }
    k.candles('bailiff-court', 2.2);
    k.beside('foot-to-court', 9, (p, h) => k.piece('post').box(p, 1, 1, h - 1.5, 2.7, C.pale));
    // the bell hangs over the rim, left of the press and in front of it, from a rib across that corner of the vault
    k.span(C0(200, 31), C0(-67, 31), 22, 34, 1.6); bell(k.mix(C0(200, 31), C0(-67, 31), 0.56), 4 + 13, { h: 5.5, top: 33 });
    for (const [a, r] of [[205, 24.5], [-25, 25]]) k.chandelier(C0(a, r), 15, 4.5, 26);
    k.vault('court-to-exit'); arcade('bailiff-exit', 'ne', { h: 9 });

    // what is left of the rest of the cathedral
    k.facade({ x: -61, y: -227 }, 56, 34, 6); k.facade({ x: 42, y: -232 }, 32, 28, 6); k.facade({ x: -170, y: -3 }, 46, 32, 1, 90); k.facade({ x: -68, y: -92 }, 32, 28, 6, 90); k.facade({ x: 206, y: 50 }, 34, 30, 4, 90);
    for (const a of [200, -113, -67, -32, 5]) k.buttress(add(c, mul(k.dir(a), 33)), k.dir(a), 4, 27, 14);
    k.nave({ x: 104, y: -92 }, 30, 74, 14, { angle: -6 }); k.keep({ x: 172, y: -44 }, 22, 44, { angle: 14 }); k.keep({ x: 46, y: -108 }, 22, 48, { angle: -8 }); k.keep({ x: -104, y: -70 }, 16, 30, { angle: 10 }); k.nave({ x: -10, y: -150 }, 22, 40, 20, { angle: 80 });
    k.aqueduct({ x: 188, y: -40 }, { x: 320, y: -90 }, 22, { broken: 4 }); k.aqueduct({ x: 64, y: -214 }, { x: 200, y: -180 }, 20, { broken: 5 }); k.aqueduct({ x: -190, y: -200 }, { x: -110, y: -236 }, 24, { broken: 3 });
    for (const r of k.floor.roads) k.legs(r.item.id, 18); k.feet(k.floor.rooms.map((r) => r.item.id));
    for (const [x, z, y, r] of [[40, 90, -12, 18], [150, 110, -10, 22], [-60, 80, -14, 16], [-220, 40, -4, 20], [240, 0, 0, 20]]) k.islet({ x, y: z }, y, r, 14);

    const desk = (i, h) => k.piece('desk').box(i, 2, 5.4, h, 1.05, C.wood).box(add(i, { x: 0, y: 1.6 }), 0.8, 0.9, h + 1.05, 0.5, C.wax), vat = (i, h) => tank(i, i.w, i.h, h, i.height, { angle: i.angle });
    return {
      ...Object.fromEntries(desks.map((d) => [d.id, desk])),
      'weigh-beam-n': (i, h) => { k.piece('beam posts').box(i, 1.4, 1.4, h, 2.6, C.pale); const q = k.piece('weigh-beam'); q.bar([i.x - 9.4, h + 3.4, i.y], [i.x + 9.4, h + 3.4, i.y], 0.5, C.inlay); for (const u of [-8.4, 8.4]) { q.bar([i.x + u, h + 3.3, i.y], [i.x + u, h + 1, i.y], 0.12, C.dark); q.drum({ x: i.x + u, y: i.y }, 0.8, h + 0.6, 0.35, C.inlay, 12, 1.15); } },
      'cellar-trough': (i, h) => tank(i, i.w, i.h, h, i.height),
      'measures-vat-n': (i, h) => k.line({ x: i.x - i.h / 2, y: i.y }, { x: i.x + i.h / 2, y: i.y }, i.w, h, C.molten),
      'measures-vat-s': (i, h) => tank(i, i.h, i.w, h, i.height, { fill: C.dark }),
      'court-vat-w': vat, 'court-vat-e': vat,
      // twin posts and a beam on steps, a screw with a spoked wheel, a gear on each side. The plan's w is its depth
      'judgement-press': (i, h) => {
        const p = (u, v) => world(i, { x: v, y: u }), q = k.piece('screw press'), W = i.h, D = i.w; for (let n = 0; n < 4; n++) q.box(i, D - n * 0.3, W - n * 0.5, h + n * 0.2, 0.2, C.pale, i.angle);
        for (const s of [-1, 1]) { q.box(p(s * 3.2, 0), 1.3, 1.1, h + 0.8, 6.6, C.wood, i.angle); q.wheel(p(s * 4.45, 0), h + 3.4, 2.7, 0.5, i.angle + 90, C.metal, 16); }
        q.box(i, 1.6, 8, h + 6.6, 1.3, C.wood, i.angle).box(i, 2.6, 5, h + 0.8, 1.2, C.pale, i.angle).box(i, 2.2, 4.6, h + 3, 0.5, C.dark, i.angle).drum(i, 0.45, h + 3.5, 6, C.metal, 10).drum(i, 2.6, h + 9.4, 0.4, C.metal, 8).box(i, 2.4, 4.8, h + 2, 0.12, C.wax, i.angle, true);
      },
      'bailiff-brazier-nw': (i, h) => bowl(i, h, { r: 1.1, h: 1.6 }), 'bailiff-brazier-e': (i, h) => bowl(i, h, { r: 1.1, h: 1.6 }),
    };
  },
};
