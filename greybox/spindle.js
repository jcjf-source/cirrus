// Level 6, The Spindle. Plan: plans/03-thousand-lamps/the-spindle. Art: 01 climax, 02 outer spool sky walk, 03 spinners' yard, 04 props
import { C } from './kit.js';

export default {
  slug: 'spindle', title: 'The Spindle', plan: 'plans/03-thousand-lamps/the-spindle/the-spindle.cirrus.json',
  shrink: { 'spinners-yard': { w: 68, h: 52 }, 'the-crossing': { w: 66, h: 66 } },
  change: {
    'wick-line-ns': { h: 56 }, 'wick-line-ew': { h: 56 },
    // as tall as the prop sheet draws them, which takes a deeper piece of floor than the plan's 3.6 m,
    // and beside the bridges and stairs, not in the mouths of them, where the plan has them
    ...Object.fromEntries(['nw', 'ne', 'sw', 'se'].map((d) => ['drum-' + d, { x: d[1] === 'w' ? -29.8 : 29.8, y: d[0] === 'n' ? -9.6 : 9.6, height: 6.2, w: 5.6, angle: 0 }])),
  },
  add: [
    // the plan's notes speak of these two drums, but it reserves no floor for them
    { id: 'south-drum', parent: 'south-spool', x: 55, y: 97, w: 4.6, h: 5.4, angle: -45, height: 5.2 },
    { id: 'north-drum', parent: 'north-reel', x: -8.6, y: -135, w: 5.6, h: 6.2, angle: 40, height: 6.2 },
    { id: 'anchor-w', parent: 'the-crossing', x: -29.6, y: 0, w: 2.6, h: 2.2, height: 2.2 },
    { id: 'anchor-e', parent: 'the-crossing', x: 29.6, y: 0, w: 2.6, h: 2.2, height: 2.2 },
    { id: 'anchor-s', parent: 'the-crossing', x: 0, y: 29.6, w: 2.2, h: 2.6, height: 2.2 },
    { id: 'altar', parent: 'wax-shrine', x: 92, y: -72, w: 4, h: 1.8, height: 1.5 },
  ],
  pits: { 'spinners-yard': { inner: 20, outer: 20.8, deep: 0.34 } },
  // the workshop that the winding of the great wicks needs
  sets: {
    'shuttle-gate': ['warp', 'crates', 'bobbins', 'cart', 'coil'],
    'spinners-yard': ['loom', 'bobbins', 'loom', 'warp', 'crates', 'loom', 'coil', 'dipping', 'windlass', 'beams', 'bobbins', 'camp', 'coil', 'cart', 'warp', 'beams'],
    'south-spool': ['warp', 'windlass', 'coil', 'crates', 'bobbins'], 'shuttle-vault': ['loom', 'bobbins', 'warp', 'coil', 'chest'],
    'the-crossing': ['windlass', 'warp', 'bobbins', 'beams', 'coil', 'crates', 'coil', 'bobbins', 'windlass', 'warp'],
    'gate-tower': [['loom', -5, 3, 180], ['bobbins', -5.5, -4, 20], 'stalls', 'warp', 'scaffold', 'crates', 'camp', 'beams', 'coil'],
    'wax-shrine': [['pews', 4.5, 4.5, 180], 'votive', 'stalls', 'effigy', 'shrine', 'crates', 'bier', 'votive', 'pew'],
    'north-reel': ['windlass', 'warp', 'beams', 'coil', 'crates', 'bobbins'], 'last-thread': ['weights', 'strongboxes', 'books', 'warp', 'coil', 'table', 'sacks'],
  },
  fill: {
    'shuttle-gate': ['chest', 'windlass', 'bobbins'], 'spinners-yard': ['coil', 'crates', 'bobbins', 'warp', 'chest', 'windlass', 'coil', 'barrels'], 'south-spool': ['chest', 'coil'], 'the-crossing': ['bobbins', 'chest', 'coil', 'crates', 'windlass'],
    'gate-tower': ['chest', 'windlass', 'table', 'barrels'], 'wax-shrine': ['votive', 'pew', 'bier', 'lectern'], 'north-reel': ['coil', 'chest'], 'last-thread': ['strongboxes', 'chest', 'coil'],
  },
  ways: ['bobbins', 'reels', 'pew', 'coil', 'chest', 'beams', 'barrels', 'stones'],
  aisles: {
    'the-crossing': ['nswe', 6.4, ['windlass', 'crates', 'bobbins', 'warp', 'beams', 'coil']], 'spinners-yard': ['nswe', 5.2, ['loom', 'crates', 'bobbins', 'warp', 'cart', 'barrels']], 'south-spool': ['nswe', 4.6, ['warp', 'bobbins', 'coil']],
    'gate-tower': ['nws', 4.8, ['effigy', 'bobbins', 'crates']], 'wax-shrine': ['nes', 4.8, ['effigy', 'votive', 'pew']], 'north-reel': ['new', 4.8, ['windlass', 'coil']], 'shuttle-gate': ['nws', 4.4, ['bobbins', 'crates']], 'last-thread': ['nse', 4.4, ['weights', 'sacks']],
  },
  notes: {
    differ: [
      ['The crossing is a wide floor, not four walks', 'The painting shows narrow walks meeting over the drop. The plan has one eight-sided floor, now 66 m across. This is the biggest mismatch in the three levels.'],
      ['The red wicks are in another place', 'Painted, they cross on two of the arms. In the plan they cross in the middle of the floor. I kept the plan.'],
      ['The drums do not agree on size', 'The plan has them 3.2 m high, the prop sheet 6.2 m. I used 6.2 m, which needs 5.6 m of floor instead of 3.6 m. The plan also puts them in the mouths of the bridges and stairs. I moved them to the west and east sides, two by two, about 16 m from their old places, and turned them so the wick runs to the middle.'],
      ['Two drums had no floor', 'The notes for South spool and North reel describe a drum that the plan never places. I added both. South spool only has room for one 5.2 m high.'],
      ['Spinners’ yard has more in the painting', 'I added the twin tracks, the ring and the fire bowls, and stepped the floor down 0.34 m. The plan has only the racks.'],
    ],
    changed: [
      'Your direction, a derelict cathedral, now runs through the whole level: clustered piers, arches that have lost a half, ragged walls, west fronts with rose windows, flying buttresses, and fallen stone along the walls.',
      'Your last note, spaces that feel used: looms, warp reels, windlasses, bobbins, rope coils, timber and crates now stand in every room and along the bridges, with chips and scraps round them. None of it is inside a fight’s clear ring, and its red is duller than the burning wicks.',
      'Aisles outside the low walls carry the rooms on past their edges. You can see into them but not walk there.',
      'After your review: twelve great towers, four ruined churches, five giant winding wheels and five aqueducts now rise round the level, with chains between them. Every room and bridge stands on masonry that goes down into the clouds. All of it is out of reach.',
      'Anchors stand at the west, east and south ends of the wicks. The north wick runs on up the stair.', 'The shrine has the altar from the painting.', 'The wick down the South spool bridge comes from the painting of the sky walk.'],
  },
  views: [
    { name: 'The crossing', art: 'spindle-1', at: [8, 27, 46], look: [-2, 4, -8], stand: [0, 10] },
    { name: 'The sky walk', art: 'spindle-2', at: [58, 13, 113], look: [43, 5.5, 76], stand: [44, 95] },
    { name: 'Spinners’ yard', art: 'spindle-3', at: [-88, 30, 108], look: [-88, 3, 64], stand: [-88, 69] },
    { name: 'Props', art: 'spindle-4', at: [15, 9.5, -2], look: [29, 6.5, -9.6], stand: [21, -8] },
  ],
  build(k) {
    const { at, arcade, spool, anchor, bowl, gate, add, mul, onPath } = k, red = C.wick;
    arcade('shuttle-gate', 'wn', { h: 10 });
    k.beside('gate-to-yard', 9, (p, y) => k.piece('post').box(p, 0.9, 0.9, y - 1, 2, C.pale));

    // two bronze tracks run across the yard from the way in to the crossing, under a bronze ring; bowls stand at the ways out
    const y = at('spinners-yard'), d = k.dir(-35), n = { x: -d.y, y: d.x };
    for (const s of [-1.6, 1.6]) { const o = add(y, mul(n, s)); k.line(add(o, mul(d, -19.5)), add(o, mul(d, 19.5)), 0.9, 4 - 0.34, C.inlay); k.line(add(o, mul(d, -19.5)), add(o, mul(d, 19.5)), 0.35, 4 - 0.33, red); }
    k.band(y, 12, 0.7, 4 - 0.31);
    for (const id of ['gate-to-yard', 'yard-to-crossing', 'yard-to-spool', 'yard-to-tower']) { const c = k.room(id), s = id === 'gate-to-yard' ? c.leave - 2.6 : c.entry + 2.6; for (const q of [-1, 1]) { const p = onPath(c, s, q * (c.item.width / 2 + 1.5)); if (k.free(p, 0.8)) k.corbel(onPath(c, s, (q * c.item.width) / 2), p, 3.9, 2), bowl(p, 4, { r: 0.9, h: 1.7 }); } }
    arcade('spinners-yard', 'ne', { h: 10, broken: 3 });

    // The long walk with a wick down its middle: drum, fire bowls on piers, and a gate of two towers at its far end
    const walk = k.room('spool-to-crossing'), a = onPath(walk, walk.entry), b = onPath(walk, walk.leave);
    k.line(a, b, 0.8, 4, red); k.line({ x: 52.4, y: 96 }, a, 0.5, 4, red);
    k.beside('spool-to-crossing', 12, (p, h) => { k.piece('pier').box(p, 1.3, 1.3, h - 6, 7.4, C.stone); bowl(p, h + 1.4, { r: 0.7, h: 0.9 }); }, { out: 1, from: 9 });
    gate('spool-to-crossing', walk.leave - 9, { h: 17 });
    const e = at('south-spool'); k.keep({ x: e.x + 21, y: e.y - 21 }, 13, 32, { angle: 45 });
    arcade('south-spool', 'nwe', { h: 10, broken: 3 });
    k.beside('yard-to-spool', 14, (p, h) => k.piece('chain post').box(p, 0.8, 0.8, h - 1.5, 3.4, C.stone));
    k.backwall('shuttle-vault', 'nwe', { h: 6 });

    // The crossing. The red lines go on up the north stair and out to each drum
    k.rose({ x: 0, y: 0 }, 7, 4, { points: 8 });
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.line({ x: x * 26.8, y: z * 9.6 }, { x: x * 5, y: z * 2 }, 0.4, 4, red);
    k.beside('yard-to-crossing', 9, (p, h) => k.piece('post').box(p, 0.9, 0.9, h - 1.5, 2.6, C.pale));
    const north = k.room('crossing-to-north');
    for (const [s, t] of [[north.entry, north.s0], [north.s0 + north.flight, north.leave]]) k.line(onPath(north, s), onPath(north, t), 0.7, north.heightAt(onPath(north, t)), red);
    k.beside('crossing-to-north', 9, (p, h) => k.piece('post').box(p, 0.9, 0.9, h - 1.5, 2.6, C.pale));

    // the great gate at the head of the left stair, and the shrine with its altar at the head of the right one
    const l = k.room('crossing-to-tower'), r = k.room('crossing-to-shrine');
    gate('crossing-to-tower', l.leave - 3.5, { h: 24, w: 5 }); arcade('gate-tower', 'nw', { h: 13, every: 8, w: 2 }); k.chandelier(onPath(l, l.leave - 3.5), 16, 4.5, 24.6);
    gate('crossing-to-shrine', r.leave - 3.5, { h: 18, w: 3.6 }); arcade('wax-shrine', 'ne', { h: 15, every: 8, w: 2 });
    for (const id of ['crossing-to-tower', 'crossing-to-shrine']) k.beside(id, 10, (p, h) => k.piece('post').box(p, 1, 1, h - 1.5, 2.7, C.pale), { from: 9 });
    k.beside('yard-to-tower', 8.5, (p, h) => k.piece('arcade pier').box(p, 1, 1, h - 6, 11, C.stone));
    k.beside('tower-to-reel', 15, (p, h) => k.piece('chain post').box(p, 0.8, 0.8, h - 1.5, 3.4, C.stone)); k.beside('reel-to-shrine', 15, (p, h) => k.piece('chain post').box(p, 0.8, 0.8, h - 1.5, 3.4, C.stone));
    arcade('north-reel', 'n', { h: 9 }); k.vault('shrine-to-exit'); arcade('last-thread', 'ne', { h: 10 });
    k.tower({ x: 30, y: -215 }, -30, [[11, 34], [9, 14, 1], [7, 12, 1], [5, 10, 1], [2.5, 14]]);

    // The far city. Two great towers flank the north stair, wheels as tall as churches wind the wicks, and aqueducts tie it together.
    // The tallest stand north of a floor, never between it and the camera
    k.keep({ x: -37, y: -73 }, 19, 40); k.keep({ x: 38, y: -67 }, 20, 50); k.keep({ x: -130, y: -92 }, 26, 56, { angle: 20 }); k.keep({ x: -64, y: -4 }, 17, 30, { angle: 12 }); k.keep({ x: 72, y: -8 }, 18, 34, { angle: -15 });
    k.keep({ x: -168, y: 78 }, 22, 44, { angle: 30 }); k.keep({ x: 176, y: -168 }, 26, 50, { angle: 45 }); k.keep({ x: 104, y: 72 }, 18, 26); k.keep({ x: -78, y: -170 }, 24, 46, { angle: 10 });
    k.nave({ x: 90, y: -115 }, 22, 46, 26, { angle: 90 }); k.nave({ x: -146, y: 6 }, 24, 62, 20, { angle: 78 }); k.nave({ x: -14, y: -196 }, 28, 74, 24, { angle: 4 });
    k.mill({ x: -2, y: -166 }, 14, 21, 90); k.mill({ x: 74, y: 34 }, 2, 17, 62); k.mill({ x: -58, y: -122 }, 12, 16, 118); k.mill({ x: 54, y: -128 }, 10, 15, 55); k.mill({ x: -126, y: 30 }, 6, 12, 80);
    k.aqueduct({ x: 84, y: -14 }, { x: 236, y: -58 }, 16, { broken: 5 }); k.aqueduct({ x: -148, y: -100 }, { x: -262, y: -60 }, 20, { broken: 4 }); k.aqueduct({ x: 26, y: -176 }, { x: 160, y: -186 }, 26, { broken: 5 }); k.aqueduct({ x: -92, y: -182 }, { x: -210, y: -170 }, 24, { broken: 4 });
    k.facade({ x: -131, y: 67 }, 42, 26, 4, 90); k.facade({ x: -95, y: -80 }, 32, 32, 7); k.facade({ x: 156, y: -146 }, 32, 28, 7);
    // lower roofs under the crossing's south side, where nothing may stand up into the view
    k.nave({ x: -8, y: 66 }, 20, 44, -15, { angle: 8, base: -60 }); k.keep({ x: 74, y: 66 }, 14, -6, { spire: 9, base: -60 }); k.keep({ x: -30, y: 124 }, 16, -10, { spire: 10, base: -60 }); k.aqueduct({ x: -40, y: 128 }, { x: 22, y: 146 }, -8, { base: -60 });
    for (const [a, b, s] of [[[-37, 34, -73], [40, 38, -67], 9], [[-37, 30, -73], [-94, 26, -60], 6], [[40, 38, -67], [84, 20, -56], 6], [[-64, 24, -4], [-37, 34, -73], 8], [[72, 28, -8], [40, 38, -67], 8], [[-130, 44, -92], [-37, 38, -73], 12], [[60, 24, 90], [72, 26, -8], 10]]) k.chain(a, b, s);
    for (const r of k.floor.roads) k.legs(r.item.id, 18); k.feet(k.floor.rooms.map((r) => r.item.id));
    for (const [x, z, y, r] of [[150, 30, 0, 20], [190, 90, -10, 26], [-190, 140, -8, 22], [-210, 20, 4, 24], [130, 160, -14, 20], [-90, 160, -16, 16]]) k.islet({ x, y: z }, y, r, 16);

    const great = (i, h) => spool(i, h, { h: i.height, len: i.h, angle: i.angle + 90, gear: true }), hook = (angle) => (i, h) => anchor(i, h, angle);
    return {
      'gate-tensioner': (i, h) => { anchor(i, h, -45); k.line(i, onPath(k.room('gate-to-yard'), k.room('gate-to-yard').entry), 0.35, h, red); },
      'yard-spool-w': (i, h) => { for (const v of [-6.4, -3.2, 0, 3.2, 6.4]) { const p = { x: i.x, y: i.y + v }, q = k.piece('bobbin rack'); for (const s of [-1.4, 1.4]) q.box({ x: p.x, y: p.y + s }, 1.6, 0.25, h, 3, C.wood); for (const t of [0.5, 1.3, 2.1, 2.8]) q.box(p, 1.2, 2.7, h + t, 0.35, t > 2.5 ? C.wood : C.wax); } },
      'vault-bobbin': (i, h) => { k.piece('reel plinth').box(i, 2, 1.8, h, 0.8, C.pale); spool(i, h + 0.8, { h: 1.6, len: 2.2 }); },
      'drum-nw': great, 'drum-ne': great, 'drum-sw': great, 'drum-se': great, 'south-drum': great, 'north-drum': great,
      'anchor-w': hook(180), 'anchor-e': hook(0), 'anchor-s': hook(90),
      altar: (i, h) => { k.piece('altar').box(i, 4, 1.8, h, 1.1, C.pale); for (const u of [-1.4, -0.5, 0.4, 1.3]) k.piece('candle').drum({ x: i.x + u, y: i.y }, 0.14, h + 1.1, 0.7, C.fire, 6, 0.1, true); },
      'bailiff-scale-preview': (i, h) => { k.piece('scale post').box(i, 1.1, 1.1, h, 0.8, C.pale).drum(i, 0.12, h + 0.8, 2, C.inlay); k.pans(i, h + 2.7, 30, 0.6); },
    };
  },
};
