// The Choir Stair, level 3, The Open Book. Plan: plans/04-choir-stair/the-open-book. Art: 01 climax (Reading floor), 02 climb mood (the brass
// spine), 03 arena (Left leaf), 04 prop sheet of the book
import { C } from './kit.js';
import { DEEP, organ, S } from './organ.js';

const { abs, PI } = Math, BAND = 0xb8904a;
// How high the rooms lie. The plan climbs 16 m in all. James asked for the long, steep stair of the painting, so it climbs 60 m
const SPINE = 3.2, G = 8, O = 26, R = 48, P = 60;

export default {
  slug: 'open-book', realm: 'The Choir Stair', title: 'The Open Book', plan: 'plans/04-choir-stair/the-open-book/the-open-book.cirrus.json',
  shrink: { gutter: { w: 60, h: 36 }, 'left-leaf': { w: 56, h: 48 }, 'right-leaf': { w: 56, h: 48 }, 'reading-floor': { w: 96, h: 60 }, 'last-page': { w: 46, h: 30 } },
  mouths: 5, hold: { 'reading-floor': 22 },
  change: {
    gutter: { level: G }, 'left-leaf': { level: O }, 'right-leaf': { level: O }, 'spine-overlook': { level: O }, 'bookmark-alcove': { level: O }, 'reading-floor': { level: R }, 'last-page': { level: P },
    'p-bindery-gutter': { end: G }, 'p-gutter-left': { level: G, end: O }, 'p-gutter-right': { level: G, end: O }, 'p-gutter-spine': { level: G, end: O, width: 13 }, 'p-left-spine': { level: O, end: O }, 'p-right-spine': { level: O, end: O }, 'p-left-alcove': { level: O, end: O },
    'p-left-reading': { level: O, end: R }, 'p-right-reading': { level: O, end: R }, 'p-spine-reading': { level: O, end: R, width: 13 }, 'p-reading-last': { level: R, end: P },
    'z-book-altar': { height: 7.4 }, 'z-bell-w': { x: -33, y: -80, w: 4, h: 4, height: 7 }, 'z-bell-e': { x: 33, y: -80, w: 4, h: 4, height: 7 },
  },
  sets: {
    bindery: [['table', -7, -3, 90], ['table', 7, -3, -90], ['books', -7, 3.5, 90], ['books', 7, 3.5, -90], 'shelves', 'table', 'books', 'lilac', 'books', 'cart', 'crates', 'shelves', 'table', 'books', 'bush', 'chest'],
    gutter: ['lectern', 'books', 'lilac', 'pews', 'music', 'bush', 'pew', 'shelves', 'music', 'bush', 'books', 'pews', 'lectern', 'votive'],
    'left-leaf': [['lilac', 7, -19, 0], 'lectern', 'votive', 'books', 'bush', 'music', 'bush', 'bush', 'effigy', 'votive', 'bush'],
    'right-leaf': [['lilac', -7, -19, 0], 'music', 'effigy', 'console', 'bush', 'books', 'votive', 'bush', 'shrine', 'votive', 'bush'],
    'spine-overlook': [['lectern', 7, 6, 160], ['books', -8, 6, 20], 'lilac', 'lilac', 'bush', 'votive', 'music', 'pew', 'bush'],
    'bookmark-alcove': ['shelves', 'books', 'table', 'books', 'votive'],
    'reading-floor': [['lilac', -14, 27, 0], ['lilac', 14, 27, 0], ['lilac', -26, 25, 0], ['lilac', 26, 25, 0], 'votive', 'lectern', 'lilac', 'votive', 'handbells', 'votive', 'music', 'lilac', 'bush', 'bush', 'books', 'bush', 'pew', 'bush', 'music', 'effigy', 'lilac', 'votive'],
    'last-page': ['shelves', 'lectern', 'books', 'lilac', 'table', 'books', 'bush', 'bush', 'console', 'lilac', 'shelves'],
  },
  fill: { bindery: ['shelves', 'stones', 'books', 'table', 'chest', 'books', 'music'], gutter: ['books', 'music', 'chest'], 'left-leaf': ['stalls', 'music', 'books', 'oldbell', 'table'], 'right-leaf': ['effigy', 'music', 'books', 'handbells', 'bier'], 'spine-overlook': ['bier', 'books', 'music', 'chest'], 'bookmark-alcove': ['chest', 'lectern'], 'reading-floor': ['stalls', 'effigy', 'shelves', 'table', 'music', 'books', 'bier', 'chest', 'handbells'], 'last-page': ['table', 'effigy', 'books', 'music', 'chest'] },
  ways: ['bush', 'books', 'music', 'chest', 'votive', 'stones'],
  aisles: { bindery: ['wes', 4.4, ['shelves', 'books', 'crates', 'table']], 'reading-floor': ['we', 5, ['pews', 'bush', 'effigy']], 'last-page': ['we', 4.8, ['books', 'shelves', 'pew']], gutter: ['s', 4.4, ['pew', 'books']] },
  notes: {
    differ: [
      ['The two terraces cannot be reached', 'The painting has two red-lit terraces with steps down to the lectern. The plan has no rooms there, so both stand behind the low wall as scenery, with their steps full of rubble. Tell me if you want them as real side rooms.'],
      ['The altar has far more room than painted', 'The painted floor is about 20 m across. The plan asks for 22 m of clear floor all round the lectern. I took the room from 108 × 66 m down to 96 × 60 m, which still leaves that much on the west and east, but about 26 m to the walls on the north and south.'],
      ['The spine is broken by three rooms', 'The climb painting shows one long stair with a brass band. In the plan it passes through the Gutter, the Spine overlook and the Reading floor. The band runs through all of them.'],
      ['The climb is far higher than planned', 'The plan climbs 16 m from the Bindery to the Last page. You asked for the steep stair of the painting, so it now climbs 60 m. Gutter lies at 8 m, both leaves and the Spine overlook at 26 m, the Reading floor at 48 m and the Last page at 60 m. The two flights of the spine are also wider, 13 m instead of 9 and 10.'],
      ['The lectern is taller than planned', 'The plan has it 2.4 m high. The painting has a tall gilt screen with small bells behind the book, so it is now 7.4 m high on the same floor.'],
    ],
    changed: [
      'Both leaves are now pages of a giant book: thick page edges and a dark cover stick out under the floor, with brass corners, and the outer edge curls up. They follow the prop sheet.', 'Four ruby windows close the west side of Left leaf, as painted. Right leaf has a broken apse with a seat instead, so the two do not look the same.',
      'Two window towers with ranks of pipes stand on both sides of the spine, with bell towers and terraces below them, out of reach.', 'The bridges to the Spine overlook hang on brass arches.',
      'The two bells on the Reading floor moved less than 4 m, to stay clear of the stairs. They are 7 m high, up from 3.6 m.',
      'Hymn books, shelves, music stands, pews and lilac trees fill the edges. None of it is inside a fight’s clear ring.', 'Aisles outside the low walls carry some rooms on past their edges. You can see into them but not walk there.'],
  },
  views: [
    { name: 'The lectern', art: 'open-book-1', at: [0, 67, -52], look: [0, 52, -97], stand: [4, -78] },
    { name: 'The brass spine', art: 'open-book-2', at: [-13, 25, 97], look: [2, 27.5, 30], stand: [-1, 74] },
    { name: 'Left leaf', art: 'open-book-3', at: [-106, 58, 61], look: [-118, 28, 10], stand: [-116, 22] },
    { name: 'Props', art: 'open-book-4', at: [150, 58, 70], look: [112, 26, 12], stand: [124, 30] },
  ],
  build(k) {
    const { at, arcade, piece, add, mul, sub, unit, mix, dist, dir, onPath, chance } = k, o = organ(k);
    // The brass spine, from the first step to the last page
    const spine = (a, b, y) => { k.line(a, b, SPINE, y, BAND); for (const d of [-1, 1]) k.line(add(a, { x: d * 1.3, y: 0 }), add(b, { x: d * 1.3, y: 0 }), 0.2, y + 0.01, S.gold); }; const V = (y) => ({ x: 0, y });
    spine(V(192), V(161), 0); spine(V(90), V(126), G); spine(V(42), V(2), O); spine(V(-56), V(-79), R); spine(V(-93), V(-116), R); spine(V(-167), V(-190), P);
    for (const id of ['p-bindery-gutter', 'p-gutter-spine', 'p-spine-reading', 'p-reading-last']) if (!k.craft?.spine?.(id, SPINE)) o.runner(id, { w: SPINE, d: [0], tint: BAND });

    // A room that is a page. Under its floor lie the edges of the pages below it and the cover, wider and wider; brass holds the corners, and
    // `curl` is the side on which the paper lifts
    const page = (id, curl) => {
      const c = k.room(id), y = k.level(id), m = c.center, out = (p, d) => { const v = sub(p, m); return add(p, mul(unit(v), d)); }, q = piece('footing');
      for (let i = 0; i < 6; i++) q.prism(c.poly.map((p) => out(p, 1 + i * 0.45 + 0.25 * (i % 2))), y - 0.75 - i * 0.5, 0.5, i % 2 ? S.page : 0xc2b69c); q.prism(c.poly.map((p) => out(p, 4.8)), y - 4.6, 0.95, S.cover);
      const edge_ = piece('brass corner'); for (const p of c.poly) { const e = out(p, 3.4), a = Math.atan2(p.y - m.y, p.x - m.x) * (180 / PI); if (k.free(e, 1.6) && abs(p.x - m.x) > 20) edge_.box(e, 3.8, 4.4, y - 4.9, 4.4, S.brass, a); }
      for (const run of k.rim(id, k.side(curl))) for (const s of run) { const L = dist(s.a, s.b), n = Math.max(1, Math.round(L / 2.2)); for (let i = 0; i < n; i++) { const p = mix(s.a, s.b, (i + 0.5) / n), t = Math.atan2(s.b.y - s.a.y, s.b.x - s.a.x) * (180 / PI); if (!k.free(add(p, mul(s.n, 3.4)), 3)) continue; const g = piece('aisle'); for (let j = 0; j < 5; j++) g.box(add(p, mul(s.n, 0.95 + j * 1.15)), L / n + 0.05, 1.17, y - 1.6 - j * 0.1, 1.55 + 0.12 * j + 0.13 * j * j, j % 2 ? S.page : 0xe4dac2, t); g.box(add(p, mul(s.n, 6.3)), L / n + 0.05, 0.8, y - 4.6, 7.2, S.cover, t); } }
    };
    for (const id of ['left-leaf', 'right-leaf']) (k.craft?.tome ?? page)(id, 's', (n) => (n.x > 0.9 && id === 'right-leaf' ? 0.6 : 1)); // the apse stands close to the east side

    // The bindery: shelves, and the clasp of the book for a door
    arcade('bindery', 'nw', { h: 9, broken: 3 }); arcade('bindery', 'e', { h: 9, broken: 2 }); o.arch('p-bindery-gutter', k.room('p-bindery-gutter').entry + 4, { h: 8, broken: false }); k.beside('p-bindery-gutter', 9, (p, h) => k.standard(p, h), { from: 9 });
    // the gutter lies between two leaves that stand up on edge
    { const c = at('gutter'), y = G; for (const s of [-1, 1]) for (const [y0, len] of [[13, 10], [2.2, 10]]) { const q = piece('standing page'); for (let j = 0; j < 7; j++) q.box({ x: s * (31.4 + j * 0.95), y: c.y + y0 }, 1, len - j * 0.35, DEEP, y + 2.4 + j * 1.25 + 0.9 * chance(j, y0 + s) - DEEP, j % 2 ? S.page : 0xc9bda3); q.box({ x: s * 38.4, y: c.y + y0 }, 1.1, len + 1, DEEP, y + 11.4 - DEEP, S.cover).box({ x: s * 38.4, y: c.y + y0 + len / 2 }, 1.7, 2.2, y + 9.4, 2.6, S.brass); } }
    for (const id of ['p-gutter-left', 'p-gutter-right', 'p-left-reading', 'p-right-reading']) { o.runner(id); k.beside(id, 8, (p, h) => k.standard(p, h), { from: 12 }); } for (const id of ['p-gutter-left', 'p-gutter-right']) o.arch(id, k.room(id).leave - 6, { h: 8 }); for (const id of ['p-gutter-spine', 'p-spine-reading']) k.beside(id, 6.5, (p, h) => piece('post').box(p, 1, 1, h - 1.6, 2.8, C.pale));

    // Left leaf, a dark hall without a roof: four windows on the west, the organ in the north, small brass bells up the stair
    for (const y of [-2.5, 9.3, 34.7, 46.5]) o.window({ x: -152, y }, 11.6, 30, O, { angle: -90, worn: 0.18, sill: 2.4, gw: 6.4 }); o.front({ x: -121, y: -16 }, 34, 38, O, { d: 8, door: false, rose: false, flyers: false }); { const q = piece('great buttress'); for (const x of [-146, -158]) o.pinnacle(q, { x, y: -20 }, 3.4, DEEP, x < -150 ? 42 : 56); o.flyer(q, [-158, 36, -20], [-146, 46, -20], 1.4); }
    for (const id of ['p-left-reading', 'p-right-reading']) { const c = k.room(id); for (const s of [c.s0 - 1.5, c.s0 + c.flight + 1.5]) for (const d of [-1, 1]) { const p = onPath(c, s, d * (c.item.width / 2 + 1.1)), h = c.heightAt(onPath(c, s)); if (!k.free(p, 0.9)) continue; k.corbel(onPath(c, s, (d * c.item.width) / 2), p, h - 0.02, 2.2); o.bellFrame(p, h, 3.6, { w: 1.7, angle: 45 * d }); } }
    { const L = at('left-leaf'), R = at('right-leaf'); for (const c of [L, R]) { k.band(c, 14.6, 0.14, O + 0.05, S.brass); k.band(c, 8, 0.14, O + 0.05, S.brass); for (const a of [0, 90, 180, 270]) { const p = add(c, mul(dir(a), 11.4)); k.line(add(p, mul(dir(a), 1.8)), add(p, mul(dir(a + 90), 1.8)), 0.14, O, S.brass); k.line(add(p, mul(dir(a), 1.8)), add(p, mul(dir(a - 90), 1.8)), 0.14, O, S.brass); k.line(add(p, mul(dir(a), -1.8)), add(p, mul(dir(a + 90), 1.8)), 0.14, O, S.brass); k.line(add(p, mul(dir(a), -1.8)), add(p, mul(dir(a - 90), 1.8)), 0.14, O, S.brass); } } }
    // Right leaf: a broken apse on the east, pipes and one great window in the north
    o.apse({ x: 163, y: 22 }, 14, O, 27, { angle: 90 }); o.window({ x: 131, y: -13 }, 17, 34, O, { worn: 0.6 }); o.case_({ x: 115, y: -14 }, 12, 26, O, { base: DEEP, d: 4 }); o.censer('right-leaf', add(at('right-leaf'), { x: 32, y: 21 }));
    // one gate, and then the books on their brackets with air between them
    o.arch('p-left-alcove', k.room('p-left-alcove').leave - 2, { h: 8, broken: false }); for (let a = 120; a <= 250; a += 32) { const c = at('bookmark-alcove'), p = add(c, mul(dir(a), 15.6)); if (!k.free(p, 0.9)) continue; k.ledge('bookmark-alcove', p); const q = piece('folio'); q.box(p, 5.8, 1.4, O - 4, 4 + 5 + 3 * chance(a, 1), S.cover, a + 90).box(p, 1, 1.7, O - 4, 9.6, S.brass, a + 90); }

    // The spine: a brass clasp round the overlook, bridges on brass arches
    { const c = at('spine-overlook'), q = piece('brass clasp'); for (const s of [-1, 1]) for (const y of [-14.5, 14.5]) { const p = add(c, { x: s * 15.8, y }), e = k.edge('spine-overlook', p); if (!k.free(p, 0.9)) continue; k.corbel(e, p, O - 0.02, 2.6); q.box(p, 2, 2, O, 4.6, S.brass, 45).drum(p, 1.2, O + 4.6, 1.4, S.gold, 6, 0.4); } k.rose(c, 9, O, { points: 8 }); }
    for (const id of ['p-left-spine', 'p-right-spine']) { const c = k.room(id), L = c.leave - c.entry, q = piece('brass bridge'); for (const d of [-3.9, 3.9]) for (let j = 0; j < 2; j++) { const a = onPath(c, c.entry + (L * j) / 2, d), b = onPath(c, c.entry + (L * (j + 1)) / 2, d), P = (t) => { const m = mix(a, b, t); return [m.x, O - 1.8 - 7 * (2 * t - 1) ** 2, m.y]; }; for (let i = 0; i < 8; i++) { q.bar(P(i / 8), P((i + 1) / 8), 0.6, S.brass); if (i) { const t = P(i / 8); q.bar(t, [t[0], O - 0.6, t[2]], 0.28, S.brass); } } } const m = onPath(c, c.entry + L / 2); piece('leg').box(m, 3, 8.4, DEEP, O - 2 - DEEP, C.stone); k.beside(id, 9, (p, h) => k.standard(p, h)); }
    // terraces that climb beside the stair, a tower with a bell on each, and the two window towers over them
    for (const s of [-1, 1]) {
      const T = [[30, 60, 26, 20, 5], [35, 51, 24, 16, 12], [40, 42, 22, 12, 19]], made = k.craft?.terraces?.(T.map(([x, y, w, d, h]) => ({ x, y, w, d, h })), s); if (made) for (const [x, y, w, d, h] of T) { o.tree({ x: s * (x + w / 2 - 2.6), y: y + d / 2 - 2.4 }, h, 4.6); k.standard({ x: s * (x - w / 2 + 1.6), y: y + d / 2 - 1.7 }, h); } else T.forEach(([x, y, w, d, h], j) => { const q = piece('terrace'); q.box({ x: s * x, y }, w, d, DEEP, h - DEEP, 0xa39f9c).box({ x: s * x, y }, w + 0.6, d + 0.6, h - 0.5, 0.5, C.pale); for (let i = 0; i < 5; i++) q.box({ x: s * x + (i / 4 - 0.5) * (w - 1), y: y + d / 2 - 0.3 }, 0.8, 0.8, h, 1, C.pale).bar([s * x + (i / 4 - 0.5) * (w - 1), h - 6, y + d / 2 + 0.2], [s * x + (i / 4 - 0.5) * (w - 1), h - 0.4, y + d / 2 + 0.2], 0.9, C.stone); q.box({ x: s * x, y: y + d / 2 - 0.3 }, w - 1, 0.4, h + 0.8, 0.2, C.pale); for (let i = 0; i < 7; i++) if (j < 2) q.box({ x: s * (x - w / 2 + 3), y: y + d / 2 - 3 - i * 0.7 }, 3.4, 0.72, h, (i + 1) * 0.6, 0x9fa0aa); o.tree({ x: s * (x + w / 2 - 2.6), y: y + d / 2 - 2.4 }, h, 4.6); });
      const q = piece('bell tower'), p = { x: s * 58, y: 60 }; o.pinnacle(q, p, 7, DEEP, 34, 0, 14); q.box({ x: s * 52, y: 60 }, 6, 4.6, 21.6, 0.6, S.oak); for (const e of [-1.6, 1.6]) q.bar([s * 54.6, 17, 60 + e], [s * 50, 21.7, 60 + e], 0.5, S.oak); o.bellFrame({ x: s * 51.6, y: 60 }, 22.2, 5.6, { w: 3.6 });
      o.window({ x: s * 32, y: -8 }, 20, 56, O, { worn: s < 0 ? 0.1 : 0.3, d: 7, gw: 10, sill: 9, name: 'window tower' }); k.craft?.towerFront?.({ x: s * 32, y: -8 }, 20, 56, O, { tall: s < 0 ? 9 : 6 }); o.case_({ x: s * 50, y: -8 }, 15, 42, O, { base: DEEP, d: 5, peak: s < 0 ? 0.8 : 0.2 }); const b = piece('great buttress'); o.pinnacle(b, { x: s * 19, y: -20 }, 2.6, DEEP, 56); o.flyer(b, [s * 19, 50, -20], [s * 26, 58, -11], 1.3); o.pinnacle(b, { x: s * 66, y: -6 }, 2.8, DEEP, 46); o.flyer(b, [s * 66, 36, -6], [s * 56, 39, -8], 1.3);
    }

    // Reading floor. The book in the middle, a red-lit terrace behind the wall on each side of the great stair
    const c = at('reading-floor'); k.rose(c, 9, R, { points: 8 }); k.band(c, 6, 0.8, R + 0.05, C.pale); k.band(c, 21, 0.18, R + 0.05, S.brass); for (let i = 0; i < 8; i++) k.line(add(c, mul(dir(i * 45 + 22.5), 9.4)), add(c, mul(dir(i * 45 + 22.5), 20.8)), 0.3, R, S.brass);
    for (const s of [-1, 1]) {
      const p = { x: s * 45, y: -128 }, a = s * 33; o.apse(p, 16, R + 2.4, s < 0 ? 32 : 28, { angle: a, seat: s < 0 ? 'altar' : 'throne', open: s < 0 ? 0 : 1 });
      // its steps come down to the low wall, and are choked with fallen stone
      const f = o.frame(p, a), q = piece('terrace steps'); for (let i = 0; i < 6; i++) { const z = f(0, 16.4 + i * 0.6); if (k.free(z, 0.3)) q.box(z, 9, 0.62, R - 6, 8.4 - i * 0.4, C.stone, a); } for (const [u, v, z] of [[-2.6, 15, 1.7], [1.4, 14.6, 2.1], [3.6, 15.4, 1.3], [-0.6, 13.6, 1.5]]) k.debris(f(u, v), R + 2.4, z, a + u * 30, u > 3);
      if (s < 0) { const g = piece('great arch'), l = f(-13.4, 8), r = f(13.4, 8); for (const e of [l, r]) g.box(e, 2.8, 2.8, DEEP, R + 20.4 - DEEP, C.dark, a).box(e, 3.4, 3.4, R + 18, 1, S.brass, a); g.arch(l, r, R + 20.4, 2, C.stone, 0.5); }
    }
    for (const [u, v] of [[-51, 6], [51, 6], [-34, -29], [34, -29]]) { const p = add(c, { x: u, y: v }); o.censer('reading-floor', p, { h: 9, drop: 4 }); } arcade('reading-floor', 'we', { h: 8, every: 9, broken: 2 });
    o.arch('p-left-reading', k.room('p-left-reading').leave - 5, { h: 8 }); o.arch('p-right-reading', k.room('p-right-reading').leave - 5, { h: 8 });
    k.beside('p-reading-last', 7, (p, h) => k.piece('post').box(p, 1.1, 1.1, h - 1.6, 3, C.pale)); o.arch('p-reading-last', k.room('p-reading-last').leave - 4, { h: 9, broken: false });
    // the last page, under the pipe wall of the Choir Loft
    o.front({ x: 0, y: -200.4 }, 74, 60, P, { d: 14 }); arcade('last-page', 'we', { h: 11, every: 8, w: 1.7, broken: 3 });

    k.keep({ x: -96, y: -112 }, 22, 78, { angle: 14 }); k.keep({ x: 98, y: -104 }, 22, 84, { angle: -12 }); k.nave({ x: -190, y: -60 }, 26, 60, 54, { angle: 70 }); k.nave({ x: 196, y: -70 }, 26, 64, 50, { angle: 104 }); k.keep({ x: -100, y: 108 }, 20, 20, { angle: 8 }); k.keep({ x: 102, y: 108 }, 20, 24, { angle: -8 });
    k.aqueduct({ x: -110, y: 110 }, { x: -260, y: 80 }, 20, { broken: 4 }); k.aqueduct({ x: 112, y: 110 }, { x: 260, y: 84 }, 16, { broken: 5 }); k.facade({ x: -40, y: 182 }, 32, 24, 0, 90); k.facade({ x: 42, y: 180 }, 30, 26, 0, 90);
    for (const r of k.floor.roads) if (!/-spine$/.test(r.item.id) || r.item.type !== 'bridge') k.legs(r.item.id, 16, DEEP); k.feet(k.floor.rooms.map((r) => r.item.id));
    for (const [x, z, y, r] of [[-72, -40, 24, 8], [76, -44, 20, 9], [-210, 90, 10, 14], [210, 30, 22, 16], [-66, 150, -6, 10], [70, 152, -5, 12], [-120, -170, 50, 16]]) k.islet({ x, y: z }, y, r);

    return {
      // the open book on its stand, a gothic screen behind it, small bells in the screen
      'z-book-altar': (i, h) => {
        const K = 1.32, f = o.frame(i, 0), P = (u, y, v) => o.at3(f, u * K, h + y * K, v * K), at_ = (p) => ({ x: i.x + (p.x - i.x) * K, y: i.y + (p.y - i.y) * K }), Y = (y) => h + (y - h) * K, real = piece('book lectern');
        const q = { drum: (p, r, y, l, tint, n, top) => (real.drum(at_(p), Math.min(r * K, 1.72), Y(y), l * K, tint, n, top === undefined ? undefined : top * K), q), box: (p, w, d, y, l, tint) => (real.box(at_(p), w * K, d * K, Y(y), l * K, tint), q), bar: (a, b, w, tint) => (real.bar(a, b, w * K, tint), q), hull: (a, b, tint) => (real.hull(a, b, tint), q) }; q.drum(i, 1.7, h, 0.3, C.stone, 8).drum(i, 1.35, h + 0.3, 0.3, S.brass, 8).drum(i, 0.5, h + 0.6, 1.3, S.gold, 6, 0.42).box(i, 1.7, 1.1, h + 1.8, 0.3, S.brass);
        for (const s of [-1, 1]) { q.hull([P(0, 2.1, 0.75), P(s * 1.5, 2.35, 0.75), P(s * 1.5, 2.6, 0.75), P(0, 2.3, 0.75)], [P(0, 2.9, -0.55), P(s * 1.5, 3.15, -0.55), P(s * 1.5, 3.4, -0.55), P(0, 3.1, -0.55)], 0xe9dfc6); q.box(f(s * 1.45, -0.95), 0.22, 0.22, h + 0.3, 4.3, S.gold).drum(f(s * 1.45, -0.95), 0.2, h + 4.6, 0.7, S.gold, 4, 0.03); }
        q.box(f(0, -0.95), 0.26, 0.26, h + 0.3, 4.7, S.gold).drum(f(0, -0.95), 0.24, h + 5, 0.6, S.gold, 4, 0.03); for (const s of [-0.75, 0.75]) { q.bar(P(s * 2 - Math.sign(s) * 0.05, 3.9, -0.95), P(s, 4.7, -0.95), 0.14, S.gold).bar(P(0, 3.9, -0.95), P(s, 4.7, -0.95), 0.14, S.gold); q.bar(P(s, 4.7, -0.95), P(s, 4.1, -0.95), 0.07, C.dark).drum(f(s, -0.95), 0.26, h + 3.65, 0.5, S.gold, 8, 0.1); } q.box(f(0, -0.95), 2.9, 0.16, h + 3.4, 0.16, S.gold);
      },
      'z-bell-w': (i, h) => o.bellFrame(i, h, 7, { w: 3.8 }), 'z-bell-e': (i, h) => o.bellFrame(i, h, 7, { w: 3.8 }), 'z-brass-spine': () => {},
    };
  },
};
