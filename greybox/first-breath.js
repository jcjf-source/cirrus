// The Choir Stair, level 1, First Breath. Plan: plans/04-choir-stair/first-breath. Art: 01 climax (The speaking front), 02 climb mood (The wind
// chest), 03 arena (The high choir), 04 prop sheet of the organ front
import { C } from './kit.js';
import { DEEP, organ, S } from './organ.js';

const { abs, max } = Math;
// The hull of the wind chest, half its width at v metres from its middle (v runs south, to the stem). Straight sides aft, a sharp bow forward
const half = (v) => (v < -1 ? 6.6 : 6.6 * Math.sqrt(max(0, 1 - ((v + 1) / 9) ** 2)) * (1 - 0.18 * ((v + 1) / 9)));
const BOW = { x: 0, y: 43 }, hull = Array.from({ length: 17 }, (_, i) => ({ id: 'hull-' + i, parent: 'wind-chest', x: 0, y: BOW.y - 7.5 + i, w: max(1, 1.74 * half(-7.5 + i)), h: 1.02, height: 9, draw: () => {} }));
const stalls = (id, x, y, w, h, high, angle, rows = 3) => ({ id, x, y, w, h, height: high, angle, draw: (k, i, f) => organ(k).bank(i, w, h, f, high, { angle, rows }) });

export default {
  slug: 'first-breath', realm: 'The Choir Stair', title: 'First Breath', plan: 'plans/04-choir-stair/first-breath/first-breath.cirrus.json',
  shrink: { 'hall-of-cantors': { w: 46, h: 39 }, 'wind-chest': { w: 80, h: 34 }, 'choir-gallery': { w: 42, h: 36 }, 'high-choir': { w: 80, h: 42 }, 'speaking-front': { w: 64, h: 52 } },
  mouths: 5,
  // the plan keeps 4.2 m for the bell frames, and the painting has them more than twice as high as that. The wind chest becomes a whole ship's bow
  change: { 'z-windchest-prow': { x: 0, y: BOW.y - 7.4, w: 12.6, h: 1, height: 9 }, 'z-bell-west': { height: 9 }, 'z-bell-east': { height: 9 } },
  add: [
    ...hull,
    { parent: 'choir-gallery', ...stalls('west-bank-n', -88.2, -30.9, 11, 5.4, 4.2, 0) }, { parent: 'choir-gallery', ...stalls('west-bank-w', -94, -4.6, 11, 5.4, 4.2, -90) },
  ],
  sets: {
    narthex: ['lilac', 'oldbell', 'pews', 'lilac', 'votive', 'camp', 'music'],
    'hall-of-cantors': [['lilac', -20.6, 17, 0], ['lilac', 20.6, 17, 0], 'lilac', 'stalls', 'lectern', 'handbells', 'lilac', 'pews', 'music', 'bush', 'piperack', 'effigy', 'bush', 'pews', 'console', 'votive'],
    'wind-chest': [['bellows', -20, 6, 60], ['bellows', 20, 6, -60], ['piperack', -25, -5, 80], ['piperack', 25, -5, 100], 'lilac', 'crates', 'bellows', 'barrels', 'lilac', 'scaffold', 'piperack', 'bush', 'cart', 'bush', 'stones', 'oldbell'],
    'choir-gallery': ['music', 'console', 'lilac', 'pew', 'handbells', 'bush', 'books'],
    reliquary: ['handbells', 'shrine', 'piperack', 'votive', 'books'],
    'flying-walk': ['lilac', 'oldbell', 'stones', 'bush', 'pew', 'camp', 'scaffold', 'lilac', 'effigy', 'bush'],
    'high-choir': [['pews', -26.5, -13, -50], ['pews', -20, -17.6, -14], ['pews', -31.5, -7, -80], ['pews', 26.5, -13, 50], ['pews', 20, -17.6, 14], ['pews', -35, 3.5, -90], ['pews', -29, 6.5, -100], ['pews', 35, 5, 90], ['pews', 29, 7, 100], ['pews', -25.5, -4, -80], ['pews', 25, -1, 85], ['lilac', -24, 16.5, 0], ['lilac', 24, 16.5, 0], ['lilac', -8, 18.2, 0], ['lilac', 9, 18.2, 0], 'lilac', 'music', 'lilac', 'bush', 'handbells', 'bush', 'oldbell', 'bush', 'console', 'votive'],
    'east-pipe-terrace': ['piperack', 'lilac', 'bellows', 'crates', 'camp', 'bush'],
    'speaking-front': [['lilac', -14, 23, 0], ['lilac', 14, 23, 0], ['chest', -21, -14, 10], 'effigy', 'pew', 'lilac', 'votive', 'bush', 'music', 'pew', 'bush', 'handbells', 'stones', 'lilac', 'votive', 'effigy'],
  },
  fill: { narthex: ['pew', 'chest', 'votive', 'books', 'stones'], 'hall-of-cantors': ['music', 'pew', 'books', 'bush', 'chest'], 'wind-chest': ['pews', 'music', 'table', 'stones', 'effigy', 'console', 'bellows', 'chest', 'pew', 'music', 'piperack', 'barrels', 'bush', 'crates'], 'choir-gallery': ['music', 'pew', 'votive'], reliquary: ['chest', 'books'], 'flying-walk': ['music', 'chest', 'votive'], 'high-choir': ['stalls', 'effigy', 'books', 'pew', 'bier', 'music', 'lectern', 'pew', 'votive', 'chest', 'music', 'bush'], 'east-pipe-terrace': ['music', 'bellows', 'oldbell', 'pew', 'chest'], 'speaking-front': ['pew', 'bier', 'votive', 'music', 'pews', 'books', 'bush', 'pew'] },
  ways: ['bush', 'pew', 'handbells', 'chest', 'stones', 'votive'],
  aisles: {
    'hall-of-cantors': ['we', 4.8, ['effigy', 'pews', 'stalls', 'console']], 'wind-chest': ['we', 4.6, ['bellows', 'piperack', 'crates']], 'choir-gallery': ['s', 4.4, ['pew', 'bush']], 'flying-walk': ['ne', 4.6, ['stones', 'pew', 'effigy']],
    'high-choir': ['we', 5, ['pews', 'bush', 'votive']], 'speaking-front': ['we', 5.2, ['effigy', 'pew', 'stones', 'votive']], 'east-pipe-terrace': ['ns', 4.4, ['crates', 'oldbell']], narthex: ['we', 4.4, ['pew', 'stones']],
  },
  notes: {
    differ: [
      ['The bells are twice as tall as planned', 'The plan keeps 4.2 m for each frame. In the painting they stand about 9 m high beside the door, so I used 9 m on the same 5 m of floor.'],
      ['The organ front is far from the high choir', 'The arena painting has the organ straight behind the stair. In the plan the high choir and the organ front are 90 m apart. I kept the plan, and put a pair of smaller organs beside the stair.'],
      ['Four painted bells are only scenery', 'The arena painting has four bells round the high choir. The job is to strike two, both at The speaking front. The other four stand outside the low wall, where nobody can strike them.'],
      ['The wind chest had very little floor', 'The plan reserves 14 × 10 m, 4.5 m high. The painting has a ship’s bow that fills the head of the stair. It is now 15 m long and 13 m wide, with its stem at 11 m.'],
    ],
    changed: [
      'The great rose can be seen from the start, very small, through the gap between the two halves of the wind-chest organ. It is the same rose that you stand under at the end.',
      'Two walls with bell balconies now run up both sides of the grand flight, as painted.', 'Brass ducts run from the bow to both banks of pipes, over the heads of the players.', 'The choir gallery has two banks of stalls, hollow underneath. The hidden door is between them.',
      'Lilac trees, pews, music stands, bellows, loose pipes and handbells fill the edges. None of it is inside a fight’s clear ring.', 'Aisles outside the low walls carry the rooms on past their edges. You can see into them but not walk there.'],
  },
  views: [
    { name: 'The speaking front', art: 'first-breath-1', at: [-7, 33, -136], look: [1, 21.5, -192], stand: [2, -174] },
    { name: 'The wind chest', art: 'first-breath-2', at: [0, 6, 95], look: [0, 13, 44], stand: [0, 86] },
    { name: 'The high choir', art: 'first-breath-3', at: [0, 34, -50], look: [0, 16, -98], stand: [0, -85] },
    { name: 'Props', art: 'first-breath-4', at: [54, 48, -132], look: [2, 27, -192], stand: [8, -172] },
  ],
  build(k) {
    const { at, arcade, piece, add, mul, mix, onPath, chance } = k, o = organ(k), { frame, at3 } = o;
    // the foot: a ring of broken arches, and a white one over the first steps
    arcade('narthex', 'nw', { h: 9, broken: 3 }); arcade('narthex', 'e', { h: 8, broken: 2 }); o.arch('p-narthex-cantors', k.room('p-narthex-cantors').entry + 4); o.runner('p-narthex-cantors');
    arcade('hall-of-cantors', 'we', { h: 12, every: 8, w: 1.8, broken: 4 }); arcade('hall-of-cantors', 'n', { h: 8, every: 9 }); o.petals(at('hall-of-cantors'), 12, 2, 6);

    // The grand flight between two walls, with an oak balcony and two bells on each
    const w1 = k.room('p-cantors-windchest'); o.runner('p-cantors-windchest', { d: [-4.2, -3.6, 3.6, 4.2] });
    for (const s of [-1, 1]) {
      const x = s * 12.6, z0 = 90.5, z1 = 65.5, q = piece('bell wall'), f = frame({ x, y: (z0 + z1) / 2 }, s < 0 ? -90 : 90), len = z0 - z1, Y = 4, top = 21;
      for (const u of [-0.5, 0, 0.5]) q.box(f(u * len), 2.6, 3, DEEP, Y + top + 1.5 - DEEP - chance(x, u) * 3, C.stone, 90).box(f(u * len), 3, 3.4, Y + 7, 0.6, C.pale, 90);
      for (const m of [-0.25, 0.25]) { q.arch(f((m - 0.2) * len), f((m + 0.2) * len), Y + 2, 1.3, C.stone, 0.62); q.box(f(m * len), len * 0.4, 1.6, Y + 9, 1.2, C.pale, 90); const n = 7; for (let i = 0; i < n; i++) { const e = (i + 0.5) / n - 0.5, u = (m + e * 0.4) * len; q.box(f(u), (len * 0.4) / n + 0.02, 1.4, Y + 10, top - 10 - 5 * chance(x + i, m, 3) * (m < 0 ? 1 : 0.5), C.stone, 90); } o.balcony(q, f, s < 0 ? -90 : 90, m * len, Y + 10.4, 6, 2); }
      for (const z of [88, 68]) o.tree(add(onPath(w1, z > 80 ? w1.entry + 5 : w1.leave - 4, s * 9.2), { x: 0, y: 0 }), k.level(z > 80 ? 'hall-of-cantors' : 'wind-chest') - 0.2, 4.6, { planter: true }), k.corbel(onPath(w1, z > 80 ? w1.entry + 5 : w1.leave - 4, s * 7), onPath(w1, z > 80 ? w1.entry + 5 : w1.leave - 4, s * 9.2), k.level(z > 80 ? 'hall-of-cantors' : 'wind-chest') - 0.19, 2);
    }

    // The wind chest: a ship's bow of oak with a brass stem, and ducts out to the pipes on both sides
    { const q = piece('wind chest'), y = 6, line = (g, h, sh = 0) => { const L = []; for (const v of [-8, -1, 1.5, 3.6, 5.4, 6.8, 7.7]) L.push([half(v) * g, v + (v > 0 ? sh * (v / 8) : 0)]); return [...L.map(([u, v]) => [u, h, BOW.y + v]), ...L.toReversed().map(([u, v]) => [-u, h, BOW.y + v])]; };
      const lv = [[0.8, 0, -0.4], [0.86, 2.1, 0], [1.05, 4.2, 0.9], [1.16, 6.3, 1.7], [1.2, 8.2, 2.4]]; lv.forEach(([g, h, s], i) => i && q.hull(line(lv[i - 1][0], y + lv[i - 1][1], lv[i - 1][2]), line(g, y + h, s), i % 2 ? S.oak : 0x7a6150));
      for (const [g, h, s] of lv.slice(2)) { const R = line(g * 1.015, y + h, s), n = R.length / 2; for (let i = 1; i < n; i++) for (const L of [R.slice(0, n), R.slice(n)]) q.bar(L[i - 1], L[i], 0.32, S.brass, 0.3); }
      q.bar([0, y, BOW.y + 7.2], [0, y + 4.2, BOW.y + 8.8], 0.6, S.gold).bar([0, y + 4, BOW.y + 8.7], [0, y + 8.4, BOW.y + 10.2], 0.65, S.gold).bar([0, y + 8.2, BOW.y + 10.2], [0, y + 11.4, BOW.y + 10.6], 0.7, S.gold).box({ x: 0, y: BOW.y + 10.5 }, 1, 0.9, y + 11.2, 0.6, S.gold);
      for (const s of [-1, 1]) for (const v of [1.5, 4]) { const p = { x: s * half(v) * 1.1, y: BOW.y + v + 0.6 }; q.box(p, 0.9, 0.9, y + 4.8, 0.9, S.gold, s * (v > 3 ? 55 : 28)); }
      for (let i = 0; i < 9; i++) { const v = -7 + i * 1.6, u = half(v) * 1.16; for (const s of [-1, 1]) q.box({ x: s * u, y: BOW.y + v + 0.6 }, 0.2, 0.2, y + 8.2, 0.9, S.brass); } }
    for (const s of [-1, 1]) {
      const Z = 21.2, f = frame({ x: s * 19, y: Z }, 0), q = piece('wind organ'), Y = 6, big = 0.85;
      q.box(f(s * -0.5, -4), 17, 5, DEEP, Y + 23 - DEEP, C.stone); q.box(f(s * -0.5, -0.9), 17, 2.2, DEEP, Y + 6 - DEEP, S.oak); q.box(f(s * -0.5, 0.3), 16.6, 0.3, Y + 5.6, 0.6, S.brass);
      // the tall tower next to the gap, and a rank that falls away from it
      const t = -s * 6.4; q.drum(f(t, 0.4), 1.2, DEEP, Y + 4 - DEEP, S.oak, 8, 1.4).drum(f(t, 0.4), 1.4, Y + 4, 2.4, S.brass, 8, 3.6).drum(f(t, 0.4), 3.7, Y + 6.4, 0.7, S.gold, 10); for (const [u, v] of [[0, 1.9], [-1.7, 1], [1.7, 1], [-2.1, -0.8], [2.1, -0.8]]) o.pipe(q, f, 0, t + u, 0.4 + v, big, Y + 7, 28); q.drum(f(t, 0.4), 3.6, Y + 31.6, 1.6, S.gold, 10, 3.9);
      o.rank(q, f, 0, ...(s > 0 ? [-2.4, 7.6] : [-7.6, 2.4]), 0.2, 0.5, Y + 6.4, (u) => 22 - 9 * (s > 0 ? u : 1 - u), { foot: 0.6 });
      o.pinnacle(q, f(t, -4), 3, DEEP, Y + 34); const A = f(s * 12.4, -11), B = f(s * 21.5, -17); o.pinnacle(q, A, 2.2, DEEP, Y + 28); o.pinnacle(q, B, 2, DEEP, Y + 18); o.flyer(q, [B.x, Y + 11, B.y], [A.x, Y + 19, A.y], 1.1); o.flyer(q, [A.x, Y + 17, A.y], [f(s * 7, -5).x, Y + 22, f(0, -5).y], 1.1);
      // ducts leave the bow over head height, bend, and climb into the pipes
      o.duct([[s * 5.6, Y + 4.4, BOW.y - 2], [s * 11, Y + 4.4, BOW.y - 3], [s * 14.5, Y + 4.6, BOW.y - 9], [s * 13, Y + 5, Z + 1]], 0.95); o.duct([[s * 6, Y + 4.4, BOW.y - 6], [s * 9.6, Y + 5.4, BOW.y - 10], [s * 11, Y + 6.2, Z + 0.4]], 0.7); o.duct([[s * 25, Y + 3, Z - 0.6], [s * 25, Y + 9.4, Z + 1.4], [s * 22, Y + 9.6, Z + 0.2]], 0.75);
    }
    arcade('wind-chest', 'we', { h: 11, every: 8, w: 1.7, broken: 3 }); for (const id of ['p-windchest-west', 'p-windchest-east']) { o.runner(id); k.vault(id, { every: 9, h: 9 }); }

    // The choir gallery on the west flank: ruby windows over its banks, and pipes on the wall that hides the reliquary
    o.window({ x: -88, y: -39 }, 15, 21, 8, { worn: 0.5 }); o.window({ x: -101.6, y: -3 }, 14, 19, 8, { angle: -90, worn: 0.8 }); o.case_({ x: -101, y: -28 }, 9, 15, 8, { angle: -90, base: DEEP }); arcade('choir-gallery', 'e', { h: 9 }); k.vault('p-gallery-reliquary', { h: 7 });
    for (const a of [-150, -122, -94, -66, -38, 150, 178]) { const c = at('reliquary'), p = add(c, mul(k.dir(a), 16.6)), f = frame(p, a + 90), q = piece('reliquary pipes'); if (!k.free(p, 1.2)) continue; q.box(p, 7.6, 2, DEEP, 10 - DEEP, S.oak, a - 90); o.rank(q, frame(p, a - 270), a - 270, -3.4, 3.4, 0.2, 0.34, 10, (t) => 5 + 5 * abs(Math.sin(a) * 0.4 + t - 0.5) + 1.5, { foot: 0.3 }); }
    k.ledge('reliquary', { x: -132, y: -16 });

    // The flying walk, open to the sky: two rows of great buttresses lean over from the east
    arcade('flying-walk', 'ne', { h: 12, every: 8, w: 1.8, broken: 3 }); o.arch('p-windchest-east', k.room('p-windchest-east').leave - 4, { h: 7.5 }); for (const y of [-34, -4]) { const q = piece('great buttress'); o.pinnacle(q, { x: 118, y }, 4.4, DEEP, 32); o.pinnacle(q, { x: 136, y }, 4, DEEP, 20); o.flyer(q, [136, 8, y], [118, 22, y], 1.8); o.flyer(q, [118, 22, y], [104, 30, y - 1], 1.8); o.pinnacle(q, { x: 104, y: y - 1 }, 2.2, DEEP, 31); }
    o.censer('flying-walk', add(at('flying-walk'), { x: 26, y: -4 })); o.censer('flying-walk', add(at('flying-walk'), { x: 23, y: 15 }));
    // the bridge between them, on brass ducts
    { const c = k.room('p-gallery-flying'), y = 8; for (const d of [-4.5, 4.5]) { const a = onPath(c, c.entry + 1, d), b = onPath(c, c.leave - 1, d); o.duct([[a.x, y - 1.3, a.y], [(a.x + b.x) / 2 - 20, y - 1.3, a.y], [(a.x + b.x) / 2 + 20, y - 1.3, b.y], [b.x, y - 1.3, b.y]], 0.8); } }
    for (const id of ['p-gallery-high', 'p-flying-high']) { o.runner(id); o.arch(id, k.room(id).entry + 5, { h: 7.5 }); k.beside(id, 11, (p, h) => k.standard(p, h), { from: 10 }); }

    // The high choir, a court of brass petals. The bells and trees stand outside its low wall, an organ on each side of the great stair
    const c = at('high-choir'); o.petals(c, 16.6, 12, 8); for (const s of [-1, 1]) {
      for (const [u, v, a] of [[33, -19.4, 40], [42.5, -9, 75]]) { const p = add(c, { x: s * u, y: v }), e = k.edge('high-choir', p); if (!k.free(p, 1.7)) continue; k.corbel(e, p, 11.98, 4.4); o.bellFrame(p, 12, 6.6, { angle: s * a }); }
      o.front({ x: s * 25, y: -113 }, 30, 30, 12, { d: 8, rose: false, flyers: false, name: 'stair organ' }); const q = piece('great buttress'); o.pinnacle(q, { x: s * 46, y: -118 }, 3, DEEP, 30); o.pinnacle(q, { x: s * 56, y: -118 }, 2.6, DEEP, 20); o.flyer(q, [s * 46, 24, -118], [s * 37, 29, -118], 1.4); o.flyer(q, [s * 56, 12, -118], [s * 46, 22, -118], 1.4);
    }
    arcade('high-choir', 's', { h: 6, every: 10, broken: 2 }); o.runner('p-high-speaking', { d: [-5.4, -4.8, 4.8, 5.4] }); k.beside('p-high-speaking', 12, (p, h) => k.piece('post').box(p, 1.1, 1.1, h - 1.5, 2.9, C.pale)); k.beside('p-high-eastterrace', 8, (p, h) => k.standard(p, h));
    o.case_({ x: 97.4, y: -96 }, 24, 26, 12, { angle: 90, base: DEEP, d: 3.4 }); arcade('east-pipe-terrace', 'n', { h: 10, broken: 2 }); k.vault('p-eastterrace-speaking', { every: 11, h: 8 }); o.runner('p-eastterrace-speaking');

    // The speaking front. The organ, its door of red glass and the rose are one great wall behind the bells
    const F = at('speaking-front'), wall = k.items.get('z-organ-facade'); o.front({ x: 0, y: wall.y + 0.4 }, 76, 58, 16, { d: 16 });
    for (const [w, d, h] of [[13, 5.2, 0.12], [10, 3.8, 0.24], [7, 2.6, 0.36]]) piece('door step').box({ x: 0, y: wall.y + 2 + d / 2 }, w, d, 16, h, C.pale);
    k.rose({ x: F.x, y: F.y + 2 }, 11, 16, { points: 8 }); for (let i = 0; i < 10; i++) { const a = i * 36 + 18; k.line(add(F, mul(k.dir(a), 12.5)), add(F, mul(k.dir(a), 21)), 0.24, 16, S.brass); }
    arcade('speaking-front', 'we', { h: 9, every: 9, broken: 2 }); for (const s of [-1, 1]) { o.censer('speaking-front', add(F, { x: s * 34, y: 6 }), { h: 8 }); for (const [u, v] of [[26, 18], [33.5, -12]]) { const p = add(F, { x: s * u, y: v }); if (k.free(p, 0.8)) k.ledge('speaking-front', p), k.bowl(p, 16, { r: 0.7, h: 1.2 }); } }
    o.arch('p-eastterrace-speaking', k.room('p-eastterrace-speaking').leave - 5, { h: 7 });

    // Beyond: rock with trees, ruined churches and a line of arches. The tallest stand north of a floor
    for (const s of [-1, 1]) { o.rock({ x: s * 52, y: -196 }, 9, 17); o.tree({ x: s * 50, y: -193 }, 17, 7, { planter: false }); o.tree({ x: s * 56, y: -198 }, 17, 6, { planter: false }); }
    k.nave({ x: -92, y: -118 }, 26, 60, 26, { angle: 80 }); k.keep({ x: -58, y: -150 }, 20, 44); k.keep({ x: 112, y: -150 }, 22, 52, { angle: 12 }); k.keep({ x: -50, y: 92 }, 20, 34, { angle: 8 }); k.keep({ x: 52, y: 96 }, 18, 30, { angle: -10 }); k.keep({ x: 130, y: 40 }, 22, 36, { angle: 20 }); k.nave({ x: -120, y: 56 }, 24, 56, 16, { angle: 76 });
    k.aqueduct({ x: -62, y: 92 }, { x: -210, y: 60 }, 18, { broken: 4 }); k.aqueduct({ x: 64, y: 96 }, { x: 220, y: 70 }, 16, { broken: 5 }); k.aqueduct({ x: 124, y: -150 }, { x: 250, y: -170 }, 24, { broken: 4 }); k.aqueduct({ x: -70, y: -152 }, { x: -230, y: -140 }, 22, { broken: 5 });
    k.facade({ x: -42, y: 176 }, 30, 24, 0, 90); k.facade({ x: 44, y: 178 }, 28, 22, 0, 90);
    for (const r of k.floor.roads) k.legs(r.item.id, 16); k.feet(k.floor.rooms.map((r) => r.item.id));
    for (const [x, z, y, r] of [[-86, -214, 26, 14], [92, -206, 30, 11], [-60, 140, -6, 10], [70, 150, -4, 12], [170, -80, 0, 16], [-180, -70, 2, 15], [40, -52, 0, 7]]) k.islet({ x, y: z }, y, r);

    return {
      'z-windchest-prow': () => {}, 'z-organ-facade': () => {}, 'z-bell-west': (i, h) => o.bellFrame(i, h, 9, { w: 4.8 }), 'z-bell-east': (i, h) => o.bellFrame(i, h, 9, { w: 4.8 }), 'z-inlay-ring': () => {},
    };
  },
};
