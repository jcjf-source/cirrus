// The Choir Stair, level 7, The Belfry. Plan: plans/04-choir-stair/the-belfry. Art: 01 climax (Ringing floor), 02 climb mood (the stair past the
// foundry), 03 arena (Casting pit), 04 prop sheet of the cracked bell in its belfry
import { C } from './kit.js';
import { instruments } from './instruments.js';
import { DEEP, organ, S } from './organ.js';

const F = 16, B = 22;

export default {
  slug: 'belfry', realm: 'The Choir Stair', title: 'The Belfry', plan: 'plans/04-choir-stair/the-belfry/the-belfry.cirrus.json',
  shrink: { 'casting-pit': { w: 56, h: 38 }, 'moulding-floor': { w: 60, h: 43 }, 'foundry-gallery': { w: 50, h: 31 }, 'ringing-floor': { w: 72, h: 60 } },
  mouths: 5, drop: ['z-empty-belfry'],
  change: {
    'ringing-threshold': { level: F }, 'ringing-floor': { level: F }, 'clapper-bed': { level: B }, 'p-mould-threshold': { end: F }, 'p-gallery-ringing': { end: F }, 'p-threshold-ringing': { level: F, end: F }, 'p-ringing-bed': { level: F, end: B },
    'z-clapper-trestles': { w: 3.4, h: 9.6, height: 2.2 }, 'z-belfry-southrim': { x: 61.5, h: 17 },
  },
  sets: {
    'foundry-gate': ['kiln', 'crates', 'mould', 'barrels', 'lilac', 'cart', 'oldbell', 'chains', 'bush', 'beams', 'cauldron'],
    'casting-pit': ['kiln', 'mould', 'cauldron', 'oldbell', 'mould', 'barrels', 'lilac', 'votive', 'pew', 'lilac', 'bush', 'votive', 'lilac', 'pew'],
    'bronze-slag-niche': ['mould', 'cauldron', 'table', 'barrels', 'crates'],
    'moulding-floor': ['kiln', 'mould', 'cauldron', 'oldbell', 'mould', 'scaffold', 'beams', 'bush', 'votive', 'lilac', 'crates', 'barrels', 'cart'],
    'foundry-gallery': ['kiln', 'mould', 'lilac', 'crates', 'oldbell', 'barrels', 'chains', 'bush', 'cauldron', 'bush'],
    'ringing-threshold': ['oldbell', 'coil', 'lilac', 'windlass', 'chains', 'bush', 'bush', 'votive', 'beams'],
    'ringing-floor': ['lilac', 'trestles', 'votive', 'bush', 'bush', 'lilac', 'chains', 'bush', 'effigy', 'votive', 'votive', 'oldbell', 'lilac', 'bush', 'pew'],
    'clapper-bed': ['trestles', 'windlass', 'coil', 'lilac', 'chains', 'trestles', 'bush', 'crates', 'lilac', 'votive'],
  },
  heart: { 'foundry-gate': ['mould', 'chains', 'crates'], 'foundry-gallery': ['mould', 'trestles', 'barrels'], 'ringing-threshold': ['oldbell', 'coil', 'pew'], 'clapper-bed': ['trestles', 'trestles', 'chains'] },
  fill: { 'foundry-gate': ['mould', 'oldbell', 'barrels', 'chest', 'stones'], 'casting-pit': ['bush', 'handbells', 'chest'], 'bronze-slag-niche': ['chest'], 'moulding-floor': ['beams', 'bush', 'crates', 'chains', 'barrels'], 'foundry-gallery': ['oldbell', 'chains', 'crates', 'stones', 'handbells'], 'ringing-threshold': ['beams', 'handbells', 'stones', 'crates'], 'ringing-floor': ['effigy', 'stones', 'bier', 'chains', 'bush', 'oldbell'], 'clapper-bed': ['coil', 'chains', 'stones'] },
  ways: ['bush', 'chains', 'handbells', 'coil', 'chest', 'stones'],
  aisles: { 'foundry-gate': ['es', 4.6, ['crates', 'mould', 'oldbell']], 'casting-pit': ['s', 4.6, ['pew', 'bush', 'oldbell']], 'moulding-floor': ['ws', 4.6, ['mould', 'crates', 'chains']], 'foundry-gallery': ['e', 4.4, ['mould', 'barrels']], 'ringing-floor': ['s', 4.4, ['bush', 'pew']], 'clapper-bed': ['es', 4.4, ['trestles', 'chains']] },
  notes: {
    differ: [
      ['The belfry is about ten times as high as planned', 'The plan has a belfry of 4.8 m. In the painting it is a tower with spires and a bell as large as a house. I built the painted one, 60 m high with a bell of 20 m, on the middle line of the court.'],
      ['The belfry stands behind the low wall', 'The plan has it on the floor of the court. At its painted size it would fill half of the fight, so it now stands on its own rock across a gap of a few metres, with open sky behind the bell.'],
      ['The altar terrace cannot be reached', 'The painting has a red altar with steps on the left. The plan has no room there, so it stands across a gap as scenery.'],
      ['The climb is higher than planned', 'The plan climbs 16 m and has the last three rooms close together in height. To get the long stairs of the climb painting, the Ringing threshold and the Ringing floor now lie at 16 m and the Clapper bed at 22 m.'],
      ['The clapper lies on the east side of the court', 'The painting has it at the foot of the belfry. The plan has it on the east rim, more than 28 m from the middle, and I followed the plan.'],
    ],
    changed: ['Oak cranes with bells on chains, bell moulds, kilns and fires fill the foundry rooms, as painted.', 'The Casting pit has the painted balcony with two large bells in oak frames, red windows and ranks of pipes, and arcades on both sides.', 'The bell has a piece missing from its lip and nothing inside it.', 'The clapper is 9 m long, up from 8, so that it fits the bell.', 'Pews, chain drums, cast bells and lilac trees fill the edges. None of it is inside a fight’s clear ring.', 'Aisles outside the low walls carry some rooms on past their edges. You can see into them but not walk there.'],
  },
  views: [
    { name: 'The Ringing floor', art: 'belfry-1', at: [44, 60, -14], look: [46, 31, -106], stand: [52, -74] },
    { name: 'The foundry stair', art: 'belfry-2', at: [-109, 18, 52], look: [-60, 29, -40], stand: [-97, 4] },
    { name: 'Casting pit', art: 'belfry-3', at: [8, 34, 182], look: [8, 8, 124], stand: [8, 136] },
    { name: 'The bell', art: 'belfry-4', at: [80, 34, -78], look: [50, 42, -132], stand: [72, -96] },
  ],
  build(k) {
    const { at, arcade, piece, add, mul, dir } = k, o = organ(k), g = instruments(k, o), along = (id, t) => { const c = k.room(id); return c.entry + (c.leave - c.entry) * t; }, put = (id, u, v, h, w, a = 0) => { const p = add(at(id), { x: u, y: v }); if (!k.free(p, w * 0.55)) return; k.corbel(k.edge(id, p), p, k.level(id) - 0.02, w * 1.2); o.bellFrame(p, k.level(id), h, { w, angle: a }); }, crane = (id, u, v, angle, size = 3, drop = 7, h = 14) => g.crane(add(at(id), { x: u, y: v }), k.level(id), h, { angle, reach: 4.6, load: 'bell', size, drop });
    // The gate of the foundry
    g.flank({ x: 136, y: 111 }, 34, 38, 0, 'wpw', { reach: 5 }); arcade('foundry-gate', 'e', { h: 11, every: 8, broken: 3 }); crane('foundry-gate', -21.6, 14, 150, 4); crane('foundry-gate', 22, -12, 20, 3.4); g.gantry('p-gate-pit', along('p-gate-pit', 0.3), { h: 10, load: 'bell' }); g.bellArch('p-gate-pit', along('p-gate-pit', 0.64), { h: 13 }); k.beside('p-gate-pit', 13, (p, h) => k.standard(p, h), { from: 8 }); o.runner('p-gate-pit');

    // The casting pit: two bells on a balcony between red windows, arcades on both sides
    { const c = at('casting-pit'); for (const r of [12.4, 9.6, 6.6, 3.4]) k.band(c, r, 0.16, 4.05, S.brass); for (let i = 0; i < 8; i++) { const u = dir(i * 45 + 22.5); k.line(add(c, mul(u, i % 2 ? 6.6 : 3.4)), add(c, mul(u, 12.4)), 0.14, 4, S.brass); if (i % 2) k.band(add(c, mul(u, 9.6)), 1.4, 0.12, 4.055, S.gold); } }
    g.flank({ x: 17, y: 100 }, 46, 46, 4, 'pwpwp', { reach: 3.2 }); { const q = piece('bell balcony'), y = 7.4; q.box({ x: 17, y: 108 }, 42, 9, DEEP, y - DEEP, C.stone).box({ x: 17, y: 108 }, 42.8, 9.8, y - 0.4, 0.4, C.pale); for (const u of [-10, 10]) { for (let i = 0; i < 5; i++) q.box({ x: 17 + u, y: 113 + i * 0.6 }, 6, 0.62, DEEP, y - 0.6 - i * 0.62 - DEEP, i % 2 ? C.pale : C.stone); o.bellFrame({ x: 17 + u, y: 107.6 }, y, 10, { w: 5.4 }); } for (const u of [-17, 0, 17]) q.box({ x: 17 + u, y: 112.2 }, u ? 7 : 12, 0.5, y, 1, C.pale); for (const u of [-2.6, 2.6]) k.bowl({ x: 17 + u, y: 110.6 }, y, { r: 0.8 }); }
    arcade('casting-pit', 'e', { h: 12, every: 6.4, w: 1.7 }); arcade('casting-pit', 'w', { h: 12, every: 6.4, w: 1.7, broken: 3 }); crane('casting-pit', -30.6, -14, 180, 4); k.vault('p-pit-niche', { h: 6 });
    for (let a = 0; a < 360; a += 45) { const p = add(at('bronze-slag-niche'), mul(dir(a + 20), 16.6)); if (!k.free(p, 1)) continue; k.ledge('bronze-slag-niche', p); piece('slag post').box(p, 1.1, 1.1, -1, a > 170 && a < 330 ? 13 : 6.4, C.stone, a); } g.crane({ x: -80, y: 134 }, 4, 13, { angle: 20, reach: 5, load: 'bell', size: 3.6, drop: 6 });
    o.runner('p-pit-mould'); k.beside('p-pit-mould', 12, (p, h) => k.standard(p, h), { from: 8 }); for (const t of [0.24, 0.72]) o.arch('p-pit-mould', along('p-pit-mould', t), { h: 9, w: 1.5 }); { const c = k.room('p-pit-mould'); for (const [t, d] of [[0.4, 9], [0.56, -9]]) { const p = k.onPath(c, along('p-pit-mould', t), d); if (k.free(p, 1.2)) g.crane(p, 4, 15, { angle: d > 0 ? 40 : 220, reach: 4, load: 'bell', size: 3.4, drop: 6 }); } }
    // the long stair along the foundry wall
    { const c = k.room('p-gate-gallery'), a = Math.atan2(c.forward.y, c.forward.x) * (180 / Math.PI); for (const [t, w] of [[0.2, 'w'], [0.5, 'wp'], [0.82, 'w']]) { const p = k.onPath(c, along('p-gate-gallery', t), 13.5); if (k.free(p, 9)) g.flank(p, w.length * 12, 40, 4, w, { angle: a + 180, reach: 4 }); } } o.runner('p-gate-gallery'); k.beside('p-gate-gallery', 13, (p, h) => k.standard(p, h), { from: 8 }); for (const t of [0.35, 0.7]) g.gantry('p-gate-gallery', along('p-gate-gallery', t), { h: 10, load: 'bell' });

    // The moulding floor, with test bells on cranes
    o.petals(at('moulding-floor'), 13.4, 8, 8); g.flank({ x: -146, y: 34 }, 38, 44, 8, 'wpw', { angle: -90, reach: 4.6 }); o.case_({ x: -126, y: 9.6 }, 12, 38, -1, { base: DEEP, d: 4 }); { const q = piece('organ niche'); for (const u of [-7.5, 7.5]) { q.box({ x: -126 + u, y: 9.2 }, 2.4, 4.6, DEEP, 31 - DEEP, C.stone).box({ x: -126 + u, y: 9.2 }, 3, 5.2, 12, 0.7, C.pale); o.pinnacle(q, { x: -126 + u, y: 10.6 }, 1.5, 24, 33); } q.box({ x: -126, y: 6.4 }, 13, 1.4, DEEP, 33 - DEEP, C.stone); }
    { const p = { x: -82.6, y: 8.2 }; o.rock(p, 6, 6.4); piece('aisle').box(p, 13.6, 10.6, 6.5, 1.5, C.stone); k.craft?.foundry?.(p, 8, { w: 13.6 }); } // the yard of the founders, over the clouds
    crane('moulding-floor', 6, 23.4, 80, 4); crane('moulding-floor', 32, 10, 10, 4.4); crane('moulding-floor', -20, 23.4, 100, 3.4); { const p = { x: -152, y: 66 }; g.windChest(p, 12, 16, 6, { angle: 30 }); }
    for (const t of [0.14, 0.38, 0.62, 0.86]) g.bellArch('p-mould-gallery', along('p-mould-gallery', t), { h: 11, bells: t > 0.3 && t < 0.7 }); k.beside('p-mould-gallery', 12, (p, h) => k.standard(p, h), { from: 7 });
    // the stair to the threshold: the church on its left, cranes and bells over the drop on its right
    { const f = o.frame({ x: -112, y: -30 }, -70); g.flank(f(0, 0), 60, 58, 10, 'wpwpw', { angle: -70, reach: 5 }); } o.runner('p-mould-threshold', { d: [-3.4, 3.4] }); k.beside('p-mould-threshold', 9, (p, h) => piece('post').box(p, 1.1, 1.1, h - 1.6, 3, C.pale)); { const c = k.room('p-mould-threshold'); for (const [t, d, s] of [[0.14, 9, 3.6], [0.44, 10, 4.4], [0.74, 9, 3.4]]) { const p = k.onPath(c, along('p-mould-threshold', t), d), h = c.heightAt(k.onPath(c, along('p-mould-threshold', t))); if (k.free(p, 1)) g.crane(p, h - 2, 14, { angle: -10, reach: 5, load: 'bell', size: s, drop: 6 }); } }
    // Foundry gallery and its flanking stair
    g.flank({ x: 0, y: 11 }, 34, 38, 8, 'pwp', { reach: 4 }); arcade('foundry-gallery', 'e', { h: 11, broken: 2 }); crane('foundry-gallery', 16, 19.4, 80, 4); o.petals(at('foundry-gallery'), 10, 8, 6); o.runner('p-gallery-ringing'); k.beside('p-gallery-ringing', 11, (p, h) => k.standard(p, h), { from: 7 }); for (const t of [0.2, 0.86]) o.arch('p-gallery-ringing', along('p-gallery-ringing', t), { h: 9 }); g.flank({ x: 67, y: -14 }, 44, 46, 10, 'wpwp', { angle: 82, reach: 5 });

    // The threshold under its bell beams, and the long bridge on one arch
    { const c = at('ringing-threshold'); k.band(c, 11, 0.2, F + 0.05, S.brass); k.band(c, 5, 0.2, F + 0.05, S.brass); for (let i = 0; i < 6; i++) k.line(add(c, mul(dir(i * 60), 5)), add(c, mul(dir(i * 60), 11)), 0.16, F, S.brass); } g.bellRow([{ x: -90, y: -103 }, { x: -74, y: -103 }, { x: -58, y: -103 }, { x: -42, y: -103 }], F + 22, 5.6, { w: 2.8 }); arcade('ringing-threshold', 'w', { h: 11, broken: 3 });
    { const c = k.room('p-threshold-ringing'), q = piece('bridge arch'), a = c.entry - 1, L = c.leave - c.entry + 2; for (const d of [-5.6, 0, 5.6]) for (let i = 0; i < 14; i++) { const P = (t) => { const p = k.onPath(c, a + L * t, d); return [p.x, F - 3 - 15 * (2 * t - 1) ** 2, p.y]; }; q.bar(P(i / 14), P((i + 1) / 14), 1.3, S.oak, 1.1); if (i) { const p = P(i / 14); q.bar(p, [p[0], F - 1.7, p[2]], 0.5, S.oak); } } for (const t of [0, 1]) { const p = k.onPath(c, a + L * t); q.box(p, 3, 13, DEEP, F - 16 - DEEP, C.stone, Math.atan2(c.forward.y, c.forward.x) * (180 / Math.PI)); } } k.beside('p-threshold-ringing', 10, (p, h) => piece('post').box(p, 1.1, 1.1, h - 1.6, 3, C.pale)); o.runner('p-threshold-ringing', { d: [-4, 4] }); g.gantry('p-threshold-ringing', along('p-threshold-ringing', 0.12), { h: 12, load: 'bell' });

    // The Ringing floor
    const c = at('ringing-floor'); for (const r of [17.8, 10.4]) k.band(c, r, 0.5, F + 0.05, S.brass); k.band(c, 8.6, 1.3, F + 0.05, C.pale); k.band(c, 5.2, 0.9, F + 0.05, C.pale); k.band(c, 2.4, 0.2, F + 0.055, S.gold); for (let i = 0; i < 8; i++) { const u = dir(i * 45); k.line(add(c, mul(u, 10.6)), add(c, mul(u, 17.6)), i % 2 ? 0.3 : 0.9, F, S.brass); }
    g.belfry({ x: 54, y: -134.6 }, F - 0.6, 13.4, 60, { size: 20 }); k.craft?.petals?.({ x: 54, y: -134.6 }, 12.4, F - 0.56); k.craft?.shard?.({ x: 55.5, y: -126.6 }, F - 0.58, 20, 8); for (const u of [-9.4, 9.4]) k.bowl({ x: 54 + u, y: -124.4 }, F - 0.58, { r: 1 }); // what broke out of the bell lies below it if (!k.craft) { const f = o.frame({ x: 54, y: -134.6 }, 0), q = piece('belfry glass'); q.bar(o.at3(f, -3, F + 55, -12), o.at3(f, 3, F + 55, -12), 0.5, S.brass); o.wheelOf(q, f, 0, -12, F + 58, 3, true); }
    g.chapel({ x: 5, y: -131 }, 29, F + 2.4, { angle: -30, h: 38 }); g.ruin({ x: 112, y: -72 }, 11, F - 2, { from: -120, to: 120, h: 13, n: 6 });
    for (const [u, v] of [[-26, 26], [26, 26], [-34, 12], [35, 18], [28, -26]]) o.censer('ringing-floor', add(c, { x: u, y: v }), { h: 8, drop: 4 }); for (const [u, v] of [[-36.6, -9], [34, -20]]) { const p = add(c, { x: u, y: v }); if (k.free(p, 1.4)) { k.corbel(k.edge('ringing-floor', p), p, F - 0.02, 3.4); o.tree(p, F, 6); } }
    o.runner('p-ringing-bed'); k.beside('p-ringing-bed', 9, (p, h) => k.standard(p, h)); g.bellArch('p-ringing-bed', along('p-ringing-bed', 0.14), { h: 13, bells: false });
    // the hoist terrace
    for (const [u, v, a] of [[-14, -19, -90], [16, -19, -90], [22.6, 4, 0]]) g.crane(add(at('clapper-bed'), { x: u, y: v }), B, 17, { angle: a, reach: 5, load: 'weight', size: 2.6, drop: 8 }); o.window({ x: 149, y: -171 }, 22, 36, B, { worn: 0.35 }); arcade('clapper-bed', 'e', { h: 11, broken: 2 }); o.petals(at('clapper-bed'), 9, B, 6);

    k.craft?.socle?.({ x: -20, y: -180 }, 30, 80, 38, 6); // the long wall behind the bell has ledges and blind arches down to the clouds
    g.far([['keep', 130, 56, 22, 40, { angle: 12 }], ['nave', 130, -20, 28, 64, 44, { angle: 80 }], ['keep', -40, 70, 14, 28, { angle: 10 }], ['keep', -150, -70, 24, 64, { angle: -10 }], ['nave', -20, -180, 30, 80, 60, { angle: 6 }], ['keep', 70, 176, 20, -6, { spire: 9 }], ['facade', -110, 100, 34, 32, 0, 150, { base: 60 }], ['keep', 190, 120, 20, 30, { angle: -8 }]]);
    k.aqueduct({ x: 170, y: 90 }, { x: 290, y: 60 }, 16, { broken: 4 }); k.aqueduct({ x: -170, y: -60 }, { x: -290, y: -30 }, 36, { broken: 4 }); k.aqueduct({ x: -20, y: 176 }, { x: 60, y: 190 }, -6, { base: -60 });
    for (const r of k.floor.roads) if (r.item.id !== 'p-threshold-ringing') k.legs(r.item.id, 15, DEEP); k.feet(k.floor.rooms.map((r) => r.item.id)); for (const [x, z, y, r] of [[-20, -110, 6, 8], [100, -30, -2, 9], [70, 100, -8, 9], [-180, 0, 4, 13], [190, -110, 24, 12], [60, -190, 40, 9]]) k.islet({ x, y: z }, y, r);

    return { 'z-clapper-trestles': (i, h) => g.clapper(i, h, 9.4, { angle: 90 }), 'z-belfry-ring': () => {} };
  },
};
