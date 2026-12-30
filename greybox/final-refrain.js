// The Choir Stair, level 8, Final Refrain. Plan: plans/04-choir-stair/final-refrain. Art: 01 climax (Champion floor), 02 climb mood (the great
// stair from the Fan apron), 03 arena (Lower choir), 04 prop sheet of the fan stair and its front
import { C } from './kit.js';
import { instruments } from './instruments.js';
import { DEEP, organ, S } from './organ.js';

const A = 16, F = 26, R = 32;

export default {
  slug: 'final-refrain', realm: 'The Choir Stair', title: 'Final Refrain', plan: 'plans/04-choir-stair/final-refrain/final-refrain.cirrus.json',
  shrink: { 'lower-choir': { w: 60, h: 42 }, 'pipe-stair': { w: 48, h: 38 }, 'bell-stair': { w: 48, h: 38 }, 'champion-floor': { w: 80, h: 60 } },
  mouths: 5,
  change: {
    'fan-apron': { level: A }, 'champion-floor': { level: F }, 'rose-slit': { y: -84, level: R }, 'ex-8': { y: -90 }, 'p-pipe-apron': { end: A }, 'p-bell-apron': { end: A }, 'p-pipe-champ': { end: F }, 'p-apron-champ': { type: 'stairs', width: 17, level: A, end: F }, 'p-champ-rose': { a: { room: 'champion-floor', x: 0.4, y: -0.36 }, level: F, end: R },
    'z-fan-bell-n': { height: 7 }, 'z-fan-bell-s': { height: 7 },
  },
  sets: {
    'forked-porch': ['piperack', 'lilac', 'votive', 'bush', 'handbells', 'pew', 'oldbell', 'lilac', 'crates', 'console'],
    'lower-choir': ['pews', 'lilac', 'console', 'votive', 'pews', 'lilac', 'pew', 'bush', 'music', 'lilac', 'pews', 'pew', 'bush'],
    'pipe-stair': ['piperack', 'console', 'lilac', 'bellows', 'pews', 'bush', 'piperack', 'music', 'pew', 'lilac', 'votive'],
    'bell-stair': ['oldbell', 'handbells', 'lilac', 'coil', 'pews', 'bush', 'oldbell', 'chains', 'pew', 'lilac', 'votive'],
    'refrain-vault': ['books', 'shelves', 'table', 'votive', 'books'],
    'fan-apron': ['votive', 'lilac', 'bush', 'pew', 'lilac', 'effigy', 'handbells', 'bush', 'pew', 'votive'],
    'champion-floor': ['lilac', 'votive', 'bush', 'pews', 'lilac', 'effigy', 'bush', 'votive', 'pew', 'lilac', 'bush', 'stalls', 'pews', 'bush', 'pew', 'lilac'],
    'rose-slit': ['lilac', 'pews', 'shrine', 'votive', 'bush', 'effigy', 'pew', 'lilac', 'bush'],
  },
  heart: { 'forked-porch': ['pew', 'handbells', 'piperack'], 'fan-apron': ['pews', 'effigy', 'handbells', 'pew'], 'rose-slit': ['pews', 'votive', 'bier'] },
  fill: { 'forked-porch': ['stones', 'music', 'oldbell', 'chest'], 'lower-choir': ['pews', 'music', 'pew', 'books', 'handbells'], 'pipe-stair': ['piperack', 'pew', 'music', 'books'], 'bell-stair': ['oldbell', 'pew', 'chains', 'handbells'], 'refrain-vault': ['chest'], 'fan-apron': ['stones', 'pew', 'bush', 'music', 'lilac', 'bier'], 'champion-floor': ['pews', 'effigy', 'stones', 'pew', 'bier', 'pews', 'bush', 'music', 'handbells', 'pew'], 'rose-slit': ['pew', 'stones', 'books', 'chest'] },
  ways: ['bush', 'pew', 'handbells', 'music', 'votive', 'chest', 'stones'],
  aisles: { 'forked-porch': ['s', 4.6, ['oldbell', 'handbells']], 'lower-choir': ['s', 4.8, ['pews', 'bush', 'stones']], 'pipe-stair': ['w', 4.6, ['piperack', 'console', 'bellows']], 'bell-stair': ['w', 4.6, ['oldbell', 'coil', 'chains']], 'champion-floor': ['s', 4.4, ['pew', 'bush', 'effigy']], 'rose-slit': ['e', 4.4, ['pews', 'shrine']] },
  notes: {
    differ: [
      ['The great stair runs from the Fan apron to the Champion floor', 'The climb painting shows one very wide stair with a red front at its top. In the plan that way is a level bridge, 16 m wide. It is now a stair 17 m wide that rises 10 m. Stair, floor and front share one middle line, and what stands on the left of it has a partner on the right.'],
      ['The Rose slit lies 28 m further north', 'In the plan the way to it starts where the front at the end of the stair must stand. I moved the room, so that the front can be on the middle line and can keep the buttresses on both of its sides.'],
      ['There are two fronts with a red window', 'The climax painting has the window on the north side of the round floor. The climb painting has it at the end of the stair, which is in the east. I built both, so that each view has one on its middle line.'],
      ['The climb is higher than planned', 'The plan climbs 18 m. With the new stair the Fan apron lies at 16 m, the Champion floor at 26 m and the Rose slit at 32 m.'],
      ['The floor is much wider than painted', 'The painted floor is about 25 m across. The honour guard needs 40 m clear, so the room is 80 × 60 m, down from 88 × 66 m. The front is 58 m high to match.'],
    ],
    changed: ['The two bells that you ring stand where the plan has them, as oak frames of 7 m. Two more frames stand at the foot of the great stair as scenery, with a pair of trees above them and another pair at its head.', 'Organs on the left of the great stair and an arcade of bells on the right are equally long and high, and each ends in a tower.', 'Pipes line the north road and ruined arches with bells line the south road, as in the plan’s idea.', 'The Lower choir has the painted wall of organs, with a balcony and steps between them.', 'Ruined arches stand on a rock of their own north-west of the round floor.', 'Pews, music stands, cast bells and lilac trees fill the edges. None of it is inside a fight’s clear ring.', 'Aisles outside the low walls carry some rooms on past their edges. You can see into them but not walk there.'],
  },
  views: [
    { name: 'The Champion floor', art: 'final-refrain-1', at: [148, 66, 60], look: [148, 33, -20], stand: [150, 6] },
    { name: 'The great stair', art: 'final-refrain-2', at: [36, 26, 0], look: [120, 40, 0], stand: [72, 0] },
    { name: 'Lower choir', art: 'final-refrain-3', at: [-112, 38, 46], look: [-111, 8, -14], stand: [-112, 0] },
    { name: 'The fan stair', art: 'final-refrain-4', at: [42, 50, 44], look: [104, 28, -8], stand: [70, 6] },
  ],
  build(k) {
    const { at, arcade, piece, add, mul, dir } = k, o = organ(k), g = instruments(k, o), along = (id, t) => { const c = k.room(id); return c.entry + (c.leave - c.entry) * t; };
    // The porch, pipes on its north rail and bell arches on its south
    o.front({ x: -198, y: -29 }, 34, 42, 0, { d: 8, flyers: false }); g.bellRow([{ x: -212, y: 27 }, { x: -198, y: 28 }, { x: -184, y: 27 }], 13, 4); arcade('forked-porch', 'w', { h: 11, broken: 3 }); o.petals(at('forked-porch'), 10, 0, 8); o.runner('p-porch-lower'); k.beside('p-porch-lower', 8, (p, h) => k.standard(p, h)); o.arch('p-porch-lower', along('p-porch-lower', 0.12), { h: 9, w: 1.7, broken: false });

    // Lower choir: organs on both sides of a balcony with steps, red windows, a bell on each end
    { const c = at('lower-choir'); for (const r of [13.6, 8.2, 3]) k.band(c, r, 0.2, 4.05, S.brass); for (let i = 0; i < 6; i++) { const u = dir(i * 60); k.band(add(c, mul(u, 6.8)), 6.8, 0.12, 4.05, S.brass); if (i % 2) k.band(add(c, mul(u, 10.9)), 1.6, 0.12, 4.055, S.gold); } }
    g.flank({ x: -121, y: -36 }, 54, 48, 4, 'wawaw', { reach: 3 }); for (const [x, w, h] of [[-134, 13, 36], [-108, 13, 38]]) o.case_({ x, y: -28.4 }, w, h, 4, { base: DEEP, d: 5 }); { const q = piece('organ balcony'), y = 10; q.box({ x: -121, y: -29 }, 13, 9, DEEP, y - DEEP, C.stone).box({ x: -121, y: -29 }, 13.4, 9.6, y - 0.4, 0.4, C.pale).box({ x: -121, y: -24.6 }, 12.6, 0.4, y, 1, C.pale); for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) q.box({ x: -121 + s * (1.4 + i * 0.8), y: -23.4 }, 0.82, 2, DEEP, y - 0.7 - i * 0.66 - DEEP, i % 2 ? C.pale : C.stone); k.bowl({ x: -121 + s * 3, y: -26.4 }, y, { r: 0.8 }); } }
    for (const [u, v] of [[-26, -23.4], [31.6, 5]]) { const p = add(at('lower-choir'), { x: u, y: v }); if (k.free(p, 1.5)) { k.corbel(k.edge('lower-choir', p), p, 3.98, 3.6); o.bellFrame(p, 4, 6, { w: 2.8 }); } } g.ruin({ x: -164, y: -31 }, 9, 6, { from: 120, to: 330, h: 13 }); o.window({ x: -76, y: 2 }, 14, 28, 4, { angle: 90, worn: 0.6 });
    for (const id of ['p-lower-pipe', 'p-lower-bell']) { o.runner(id); k.beside(id, 9, (p, h) => k.standard(p, h), { from: 7 }); } o.arch('p-lower-pipe', along('p-lower-pipe', 0.2), { h: 9, w: 1.6 }); g.bellArch('p-lower-bell', along('p-lower-bell', 0.2), { h: 12 });

    // The pipe road in the north and the bell road in the south, with a bridge over the gulf between them
    o.front({ x: -16, y: -104 }, 50, 56, 8, { d: 10, rose: true }); o.case_({ x: -55, y: -84 }, 12, 34, 8, { angle: -90, base: DEEP, d: 4 }); o.petals(at('pipe-stair'), 10.6, 8, 8); o.petals(at('bell-stair'), 10.6, 8, 6); arcade('bell-stair', 'e', { h: 11, broken: 2 }); g.bellRow([{ x: -55, y: 68 }, { x: -55, y: 80 }, { x: -54, y: 92 }], 30, 6); g.bellRow([{ x: 6, y: 86 }, { x: 8, y: 101 }], 24, 5); { const p = add(at('bell-stair'), { x: 14, y: 22 }); if (k.free(p, 1.5)) { k.corbel(k.edge('bell-stair', p), p, 7.98, 3.4); o.bellFrame(p, 8, 5.6, { w: 2.6 }); } }
    for (const t of [0.12, 0.31, 0.5, 0.69, 0.88]) g.bellArch('p-pipe-bell', along('p-pipe-bell', t), { h: 11, bells: Math.abs(t - 0.5) < 0.1 }); k.beside('p-pipe-bell', 11, (p, h) => k.standard(p, h), { from: 8 }); k.vault('p-bell-vault', { h: 6 }); for (let a = 0; a < 360; a += 45) { const p = add(at('refrain-vault'), mul(dir(a + 22), 16.6)); if (!k.free(p, 1)) continue; k.ledge('refrain-vault', p); piece('plate post').box(p, 1.1, 1.1, 3, a > 170 && a < 330 ? 12 : 6, C.stone, a); }
    for (const id of ['p-pipe-apron', 'p-bell-apron']) { o.runner(id, { d: [-3.8, 3.8] }); k.beside(id, 7, (p, h) => piece('post').box(p, 1.1, 1.1, h - 1.6, 3, C.pale)); } g.flank({ x: 34, y: -57 }, 26, 44, 12, 'pp', { angle: 34, reach: 3.4 }); g.bellRow([{ x: 20, y: 62 }, { x: 34, y: 52 }], 36, 6);
    o.runner('p-pipe-champ'); k.beside('p-pipe-champ', 13, (p, h) => k.standard(p, h), { from: 8 }); for (const t of [0.12, 0.5]) o.arch('p-pipe-champ', along('p-pipe-champ', t), { h: 9 }); { const c = k.room('p-pipe-champ'), a = Math.atan2(c.forward.y, c.forward.x) * (180 / Math.PI); for (const t of [0.3, 0.66]) { const p = k.onPath(c, along('p-pipe-champ', t), -14); if (k.free(p, 8)) g.flank(p, 28, 46, 14, 'pp', { angle: a, reach: 4 }); } }

    // The apron and the great stair. Pipes on the left, bell arches on the right
    { const c = at('fan-apron'); for (const r of [6, 10, 14, 18]) k.band(c, r, 0.22, A + 0.05, S.brass); for (const [d, w] of [[-7, 0.3], [0, 0.5], [7, 0.3]]) k.line(add(c, { x: 0, y: 0 }), add(c, { x: 21, y: d }), w, A, S.brass); } o.runner('p-apron-champ', { d: [-6, 0, 6], w: 0.36 }); k.beside('p-apron-champ', 6, (p, h) => piece('post').box(p, 1.4, 1.4, h - 1.6, 3.4, C.pale).drum(p, 0.7, h + 1.8, 0.9, C.stone, 8, 0.3));
    // What stands here stands on both sides, at the same distance from the middle line
    for (const s of [-1, 1]) { const p = { x: 82.4, y: s * 16 }; k.corbel(k.edge('fan-apron', p), p, A - 0.02, 6); piece('aisle').box(p, 7.5, 7.5, A - 1.4, 1.39, C.stone); o.bellFrame(p, A, 11, { w: 6, angle: 90 }); for (const [x, y, h] of [[93, 15.4, A + 4], [104, 16.4, F]]) { const t = { x, y: s * y }; if (!k.free(t, 1.8) || !k.free({ x, y: -s * y }, 1.8)) continue; o.rock(t, 2.8, h); o.tree(t, h, 7, { planter: false }); } }
    const H = F + 36, Z = 29;
    { const q = piece('pipe wall'), f = o.frame({ x: 89, y: -Z }, 0); q.box(f(0, -1.6), 31, 3, DEEP, H - DEEP, C.stone).box(f(0, 1), 30, 3, DEEP, A + 9 - DEEP, S.oak); for (const [a, b, h] of [[-14.6, -8.2, 26], [-7, -0.6, 33], [0.6, 7, 33], [8.2, 14.6, 26]]) o.rank(q, f, 0, a, b, 1.4, 0.72, A + 9.6, (t) => h * (0.72 + 0.28 * (1 - 2 * Math.abs(t - 0.5))), { foot: 0.7 }); for (const u of [-15, -7.6, 0, 7.6, 15]) o.pinnacle(q, f(u, 0.6), 1.3, A, H + 2); }
    { const P = [74, 89, 104].map((x) => ({ x, y: Z })), q = piece('bell arcade'); g.bellRow(P, H - 6, 7.6, { w: 3 }); for (const i of [0, 1]) { const m = k.mix(P[i], P[i + 1]); q.arch(P[i], P[i + 1], A + 3, 1.8, C.stone, 0.42); q.box(m, 15, 2.6, A + 10, 1.2, C.pale); q.box({ x: m.x, y: Z - 1.1 }, 15, 0.4, A + 11.1, 1, C.pale); } }
    // a tower at the end of each: closed, with pipes, on the side of the organs, and open, with a bell, on the side of the bells
    for (const s of [-1, 1]) { const p = { x: 107.4, y: s * 25.4 }, q = piece('stair tower'), w = 6.4, top = H + 8; if (s < 0) { q.box(p, w, w, DEEP, top - DEEP, C.stone); o.glass(q, o.frame({ x: p.x, y: p.y + w / 2 }, 0), 0, 0, 0.05, 2.6, F + 12, 22); } else { q.box(p, w, w, DEEP, A + 10 - DEEP, C.stone); for (const a of [-1, 1]) for (const b of [-1, 1]) q.box({ x: p.x + a * 2.5, y: p.y + b * 2.5 }, 1.4, 1.4, A + 10, top - A - 10, C.stone); for (const y of [F + 14, top - 2]) q.box(p, w, w, y, 2, C.stone); q.box(p, 0.4, 0.4, top - 4, 2.1, C.dark); g.bell(q, p, top - 9, 5); } for (const y of [F + 14, top]) q.box(p, w + 0.8, w + 0.8, y, 0.8, C.pale); for (const a of [-1, 1]) for (const b of [-1, 1]) o.pinnacle(q, { x: p.x + a * 2.8, y: p.y + b * 2.8 }, 0.9, top - 3, top + 5); q.drum(p, 3.6, top + 0.7, 13, C.dark, 4, 0.06); }

    // The champion floor: the red front on its north, on the middle line, another at the end of the axis
    const c = at('champion-floor'); for (const [r, w, t] of [[19.4, 0.3, S.brass], [17.8, 0.8, C.pale], [11.6, 0.5, S.brass], [9.8, 1.2, C.pale], [6, 0.9, C.pale], [3, 0.2, S.gold]]) k.band(c, r, w, F + 0.05, t); for (let i = 0; i < 8; i++) { const u = dir(i * 45); k.line(add(c, mul(u, 11.8)), add(c, mul(u, 17.2)), 0.7, F, S.brass); }
    g.spired({ x: 152, y: -42 }, 46, 58, F, { d: 10, spire: 30 }); g.spired({ x: 206, y: 0 }, 46, 74, F, { angle: 90, d: 12, altar: false, spire: 32 }); g.ruin({ x: 108, y: -68 }, 14, F + 1, { from: 140, to: 350, h: 17, n: 6 });
    for (const [u, v] of [[-28, 27], [28, 27], [-28, -27]]) o.censer('champion-floor', add(c, { x: u, y: v }), { h: 9, drop: 4 }); for (const [u, v] of [[-31, 26], [31, 26], [-31, -26]]) { const p = add(c, { x: u, y: v }); if (k.free(p, 1.4)) { k.corbel(k.edge('champion-floor', p), p, F - 0.02, 3.4); o.tree(p, F, 6); } } for (const s of [-1, 1]) { const p = add(c, { x: 2 + s * 9, y: -31.4 }); if (k.free(p, 1)) { k.corbel(k.edge('champion-floor', p), p, F - 0.02, 2.6); k.bowl(p, F, { r: 0.9, h: 1.6 }); } }
    o.runner('p-champ-rose', { d: [-4.4, 4.4] }); k.beside('p-champ-rose', 8, (p, h) => k.standard(p, h)); o.arch('p-champ-rose', along('p-champ-rose', 0.86), { h: 10, w: 1.7, broken: false });
    // the slit, red from the window above it
    g.flank({ x: 238, y: -108 }, 44, 64, R, 'www', { reach: 3.6 }); arcade('rose-slit', 'e', { h: 12, broken: 3 }); o.petals(at('rose-slit'), 10, R, 8);

    g.far([['keep', 34, 100, 22, 34, { angle: 10 }], ['nave', 120, 90, 30, 80, 30, { angle: -8 }], ['keep', 60, -110, 22, 70, { angle: 12 }], ['nave', 160, -120, 32, 80, 74, { angle: 8 }], ['keep', -80, -80, 20, 54, { angle: -10 }], ['keep', -90, 74, 20, 38, { angle: 8 }], ['nave', -160, 90, 28, 70, 24, { angle: -24 }], ['keep', 236, 46, 16, 72], ['keep', 236, -46, 16, 72], ['keep', -60, 0, 14, 26, { angle: 14 }], ['keep', 4, 0, 14, 30, { angle: -10 }]]);
    k.aqueduct({ x: -100, y: -100 }, { x: -230, y: -130 }, 26, { broken: 4 }); k.aqueduct({ x: 170, y: 100 }, { x: 290, y: 70 }, 22, { broken: 4 }); k.aqueduct({ x: -60, y: 150 }, { x: 60, y: 176 }, -4, { base: -60, broken: 5 });
    for (const r of k.floor.roads) k.legs(r.item.id, 15, DEEP); k.feet(k.floor.rooms.map((r) => r.item.id)); for (const [x, z, y, r] of [[-50, 20, -4, 8], [30, 30, 2, 8], [70, 90, 0, 10], [250, 90, 14, 14], [-150, -90, 8, 12], [110, -120, 40, 10]]) k.islet({ x, y: z }, y, r);

    return { 'z-fan-bell-n': (i, h) => o.bellFrame(i, h, 7, { w: 2.8, angle: 0 }), 'z-fan-bell-s': (i, h) => o.bellFrame(i, h, 7, { w: 2.8 }), 'z-fan-inlay': () => {} };
  },
};
