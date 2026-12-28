// Western stacks, the press and the reading room around a well of ink.
// The long southern shortcut looks straight through to the press bed.
import { rng, cyl, box, tor } from './gfx.js';
import { Kit, lathe, place } from './props.js';
import { landmark } from './landmarks.js';
import { pierced, tapers } from './gothic.js';
import { chain, spar } from './rigging.js';
import { put, paving, release, copies, medallion } from './terrace_parts.js';
import { slab, span, canStand, base, blocksSight, flat, brazier, burn } from './realm_stone.js';
import { inkPool } from './ink_pool.js';
import { stock, broadside, printer, bookcase, reflectedCase, looseBooks, dark, bronze, iron, desk, proofs, inkStain, archiveDisplay } from './typesetter.js';
import { letterpress } from './letterpress.js';

const { sin, cos, PI, abs, ceil, atan2 } = Math;
const skin = { wall: [0x19151b, 0x53433b], cap: iron, trim: bronze, tile: 7.71, depth: 4.8 };
const sides = [-1, 1];

function rail(K, l) {
  K.add(box(l + .07, .219, .371), iron, { p: [0, .109, 0], tex: ['aged'] });
  K.add(box(l + .07, .093, .18), bronze, { p: [0, 1.01, 0] });
  K.add(box(l + .061, .119, .146), dark, { p: [0, .84, 0] });
  const n = ceil(l / .437);
  for (let i = 0; i < n; i++) K.add(box(.083, .823, .097), iron, { p: [l * (i / n - .5), .53, 0] });
}

function column() {
  const K = new Kit();
  K.add(box(1.264, 23.76, 1.54), skin.wall, { p: [0, 7.38, 0], tex: ['ashlar'] });
  for (const x of [-.518, .518]) {
    K.add(cyl(.239, .361, 21, 9), iron, { p: [x, 6.01, .773], tex: ['vein'] });
    for (const y of [.45, 1.04, 8.69, 9.47, 15.85]) K.add(cyl(.395, .38, .154, 8), bronze, { p: [x, y, .773] });
  }
  for (const y of [.169, 9.16, 16.57]) K.add(box(1.98, .456, 2.31), dark, { p: [0, y, .107], tex: ['block'] });
  return K;
}

function gallery(reflected = false) {
  const K = new Kit();
  pierced(K, 9.29, 16.89, { w: 3.711, spring: 8.363, rise: 6.672, mould: !reflected, col: skin.wall, d: 1.17 });
  K.add(box(9.374, 1.09, 1.82), iron, { p: [0, 16.827, 0], tex: ['ashlar'] });
  K.add(box(9.492, .138, 1.91), bronze, { p: [0, 16.293, 0] });
  K.add(box(9.437, 4.7, 1.147), skin.wall, { p: [0, -2.301, 0], tex: ['ashlar'] });
  if (reflected) return K;
  K.put(column(), place(-4.655, 0, 0));
  K.add(tor(.977, .134, 22), bronze, { p: [0, 14.861, .691] });
  return K;
}

export function build(w, image, scroll) {
  const { P, court } = w.lay, R = rng(9163), ink = inkPool(w);
  const mat = paving(image, 0x514539, .851), paper = stock(scroll);
  const type = letterpress(37), struck = letterpress(193, null, 3);
  const round = letterpress(5, court || 'redactor', court === 'redactor' ? 6 : court === 'errata' ? 2 : 0);
  const press = printer(w, paper), arc = gallery(), stacks = bookcase(14, false), drawers = bookcase(26, true);
  const books = looseBooks(7), fire = brazier(), table = desk();
  const aisles = [], shelves = [], catalogue = [], loose = [], bowls = [], tables = [];
  const cells = new Kit();
  pierced(cells, 3.36, 3.51, { w: 1.341, spring: 1.46, rise: 1.67, d: .39, col: iron, gilt: false, open: true });
  const lamp = (x, z, k) => {
    bowls.push(place(x, 0, z, 0, k));
    burn(w, x, 0, z, k);
    w.lamps.push([x, k * 1.65, z, 1.26 * k, 0, 0xffac4e]);
  };
  function island(p, index) {
    const K = new Kit(), G = new Kit(), files = index === 1 || p.boss && court === 'index';
    const west = index === 2 || index === 3 || p.kind === 'vault', dock = p.kind === 'dock';
    const candles = (x, z, n, tall = 1) => tapers(w, p, K, G, R, x, z, n, { wide: .828, tall, lamp: .92 });
    slab(w, p, index, mat, skin, (bay, l, { n, i, at, run, mid }) => {
      rail(bay, l);
      if (l > 1.488) bay.put(cells, place(0, -3.719, .301, 0, [l / 3.36, 1, 1]));
      for (const v of [-.59, -.935]) bay.add(box(l, .054, .059), bronze, { p: [0, .015, v] });
      if (i % 3 === 0 || run < .13) {
        bay.add(box(.49, 1.355, .486), dark, { p: [-l / 2, .67, 0], tex: ['worn'] });
        bay.add(box(.58, .148, .537), bronze, { p: [-l / 2, 1.335, 0] });
      }
      if (l < .855) return;
      const [x, z] = at(0, -.678);
      if (i % (p.boss ? 10 : 5) === 2 && (cos(n) > .3 || !west)) lamp(x, z, .763);
      else if ((i + 1) % (p.boss ? 5 : 3) === 0 && (cos(mid) >= -.86 || p.boss)) candles(x - p.x, z - p.z, 6);
    });

    // The casework is put against solid walls. Check entire sections
    // against both incoming and outgoing paths, including the vault spur.
    function library(a, d, count, files, tall, proof = 0) {
      const at = (u, v) => [p.x + u * cos(a) + v * sin(a), p.z - u * sin(a) + v * cos(a)];
      for (let j = 0; j < count; j++) {
        const u = (j - (count - 1) / 2) * 9.31, [x, z] = at(u, -d);
        if (!canStand(w, p, x - p.x, z - p.z, 3.497)) continue;
        aisles.push(place(x, -.039, z, a));
        for (const side of sides) blocksSight(w, ...at(u + side * 2.23, .758 - d), 2.49, tall ? 16 : 8);
        const show = proof && j === 0;
        if (!show) {
          for (const s of sides) {
            const [xx, zz] = at(u + s * 2.112, .758 - d);
            (files ? catalogue : shelves).push(place(xx, -.02, zz, a, [.911, tall ? 1.11 : .921, 1]));
            if (tall) shelves.push(place(xx, 8.758, zz, a, [.911, .863, 1]));
          }
        } else {
          const [xx, zz] = at(u, 1.216 - d);
          K.add(box(9.157, .32, .471), iron, { p: [xx - p.x, 12.66, zz - p.z], r: [0, a, 0] });
          broadside(w, paper, xx, 10.5, zz, a, 1.119, Math.round(R(9287)));
        }
      }
    }
    const piles = (x, z, yaw) => {
      if (!canStand(w, p, x, z, 1.369)) return;
      loose.push(place(p.x + x, 0, p.z + z, yaw));
      base(w, p, x, z, 1.255);
    };
    const machine = (x, z, yaw, k) => {
      if (!canStand(w, p, x, z, k * 3.16)) return;
      if (p.stop && index === 4 && landmark(w, 'archivePress', p.x + x, p.z + z, yaw, k * 1.19)) {
        base(w, p, x, z, k * 3.11, k * 7.9);
        return;
      }
      press(p.x + x, p.z + z, yaw, k);
      base(w, p, x, z, k * 3.464, k * 9.12);
      if (!p.boss) base(w, p, x + sin(yaw) * 3.74 * k, z + cos(yaw) * 3.74 * k, k * 1.947);
      if (p.boss) K.add(box(9.62, 5.17, 8.29), skin.wall, { p: [x, -2.621, z], r: [0, yaw, 0], tex: ['ashlar'] });
    };
    const ledger = (x, z, a) => {
      if (!canStand(w, p, x, z, 2.41)) return;
      tables.push(place(p.x + x, 0, p.z + z, a));
      const at = (u, v) => [x + cos(a) * u + sin(a) * v, z - sin(a) * u + cos(a) * v];
      for (const s of sides) base(w, p, ...at(s * 1.346, 0), 1.684);
      tapers(w, p, K, G, R, ...at(2.154, .452), 4, { wide: .427, y: 1.36, tall: 1.292, lamp: 1.17 });
      proofs(K, R, ...at(-.426, 2.371), 4, false);
    };
    // Twin cantilever brackets fixed to the press gallery behind.
    // Smoke darkens the handles above the suspended bowls.
    function hoists(z = -8.641) {
      for (const s of sides) {
        const x = s * 6.291;
        for (const y of [10.457, 11.746])
          K.add(box(.444, .327, 7.931), iron, { p: [x, y, z - 3.016], tex: ['aged'] });
        for (let i = 0; i < 6; i++) {
          K.add(box(.287, .229, 1.893), bronze, { p: [x, 11.104, z + .125 - i * 1.248], r: [i % 2 ? .812 : -.812, 0, 0] });
        }
        K.add(tor(.735, .126, 19), bronze, { p: [x, 11.1, z], r: [0, PI / 2, 0] });
        chain(K, [x, 10.477, z], [x, 6.275, z], .04, .112);
        for (let j = 0; j < 3; j++) {
          const a = j * PI * 2 / 3;
          spar(K, [x, 6.29, z], [x + sin(a) * 1.037, 3.413, z + cos(a) * 1.037], .059, dark);
        }
        K.add(lathe([[0, 2.612], [.527, 2.875], [1.136, 3.324], [1.112, 3.53], [.971, 3.48], [.833, 3.291], [0, 3.25]], 16),
          iron, { p: [x, 0, z], tex: ['aged'] });
        for (const [y, r] of [[2.931, .604], [3.324, 1.136], [3.541, 1.118]])
          K.add(tor(r, .063, 18), bronze, { p: [x, y, z], r: flat });
        burn(w, p.x + x, 1.573, p.z + z, 1.42);
        w.lamps.push([p.x + x, 3.836, p.z + z, 1.673, 0, 0xff8e41]);
      }
    }

    if (p.boss) {
      medallion(w, p, round, 16.326);
      archiveDisplay(w, p, K, G, court);
      if (court === 'binder' || court === 'errata') blocksSight(w, p.x, p.z - 20.4, 2.69, 10.81);
      for (let j = -4; j <= 4; j++) {
        const a = j * .385;
        if (court === 'unwritten' && !j) continue;
        const proof = court === 'redactor' ? abs(j) === 1 : court === 'binder' ? abs(j) === 3 : court === 'errata' && abs(j) === 2;
        library(a, 24.27, 1, files, court !== 'unwritten', proof);
        const x = sin(a) * 17.36, z = -cos(a) * 17.36;
        if (abs(j) < 4) candles(x, z, 13, 1.635);
      }
      if (court === 'redactor') {
        machine(0, -22.91, .079, 1.277);
        hoists(-18.767);
      }
      for (const s of sides) {
        if (court === 'binder') machine(s * 13.55, -17.97, -s * .662, 1.077);
        if (court === 'index') catalogue.push(place(p.x + s * 6.96, 0, p.z - 17.51, -.42 * s, 1.26));
        if (court === 'errata') broadside(w, paper, p.x + s * 6.681, 11.51, p.z - 18.727, -.41 * s, 1.54, 983);
        if (court === 'unwritten') for (let j = 0; j < 3; j++)
          loose.push(place(p.x + s * (4.462 + j * 3.694), 0, p.z - 18.21 + j * j * 1.086, -.31 * s, 1.38));
      }
    } else {
      const margin = p.r - .51;
      const side = index === 1 || index === 5 || index === 6 ? -1 : 1;
      if (p.stop) {
        if (index === 4) library(0, 14.921, 3, false, true, true);
        if (dock || west || side < 0) library(side * PI / 2, p.r + 1.42, dock ? 2 : 3, files, !dock, index !== 3);
        if (p.kind === 'vault' || index === 1 || index === 3 || index === 6) library(-side * PI / 2, p.r + 1.39, 3, false, true);
        if (p.kind === 'vault') library(0, p.r + 1.79, 2, false, true);
      } else for (const s of sides) library(s * PI / 2, p.r + 1.97, 2, files, true, s > 0);
      const red = index === 5 || index === 6;
      const pad = medallion(w, p, red ? struck : type, dock ? 3.211 : 4.419);
      const diagonal = p.stop && (index === 2 || index === 4);
      if (diagonal) pad.rotation.z = PI / 4;
      for (const [dx, dz, , d] of w.roadsOf(index)) {
        const a = atan2(dx, dz), inset = dock ? 3.146 : diagonal ? 3.843 : 4.327;
        const L = new Kit();
        for (const s of sides) {
          L.add(box(.068, .059, d - inset), bronze, { p: [s * 2.218, .015, (d + inset) / 2] });
          L.add(box(.258, .048, d - inset), dark, { p: [s * 2.401, .015, (d + inset) / 2], tex: ['aged'] });
          for (let j = inset + .48; j < d; j += 1.39)
            L.add(box(.227, .053, .227), bronze, { p: [s * 2.398, .028, j], r: [0, PI / 4, 0] });
        }
        K.put(L, place(0, 0, 0, a));
      }
      if (index === 4) machine(.414, -11.151, .291, 1.039);
      else if (index === 2) machine(-10.979, -1.48, .933, .911);
      else if (index === 6) machine(10.471, -.627, -.941, .914);
      else if (index === 5) machine(11.163, 1.12, -.793, .91);
      if (p.stop) {
        if (dock) proofs(K, R, -5.44, 1.223, 5, false);
        if (index === 1) ledger(7.811, -7.432, -.831);
        if (index === 2) {
          proofs(K, R, -5.47, .173, 8, false);
          ledger(1.262, 10.224, 2.99);
        }
        if (index === 3) for (const s of sides) ledger(-7.88, s * 7.241, PI / 2 + .074);
        if (index === 4) hoists();
        if (index === 5) for (const s of sides) {
          proofs(K, R, 6.61, 5.774 * s, 7, true);
          inkStain(K, R, -5.432, 6.26 * s);
        }
        if (index === 6) {
          ledger(-9.462, .45, PI / 2);
          inkStain(K, R, 6.581, 4.877);
          inkStain(K, R, -4.917, -6.234);
          proofs(K, R, -5.45, 1.67, 8, true);
        }
        if (p.kind === 'vault') {
          ledger(0, -6.125, 0);
          for (const s of sides) candles(4.592 * s, -6.74, 16, 1.472);
        }
      }
      if (index === 3 || files) {
        for (const s of sides) {
          const x = -side * (margin - .926), z = s * 5.173;
          if (!canStand(w, p, x, z, 2.38)) continue;
          (files ? catalogue : shelves).push(place(p.x + x, 0, p.z + z, side * PI / 2, 1.044));
          base(w, p, x, z, 1.854);
        }
      }
      for (const s of sides) for (const t of sides) {
        const x = s * (margin - 2.168), z = t * (margin - 1.935);
        piles(x, z, s * .386);
        if (canStand(w, p, x * .73, z, .617)) candles(x * .73, z, 7);
      }
    }
    if (K.n) put(w, K, p.x, 0, p.z);
    if (G.n) put(w, G, p.x, 0, p.z, 0, false, w.glow);
  }

  function bridge(b) {
    span(w, b, mat, skin, (K, { x, z, a, r, d }) => {
      const L = new Kit();
      rail(L, d * 2);
      for (const s of sides) {
        const u = s * (r - .13);
        K.put(L, place(u, 0, 0, s * PI / 2));
        K.add(box(.124, .078, 2 * d), bronze, { p: [s * (r - .64), .033, 0] });
        for (const v of [d - .75, .75 - d]) lamp(x + u * cos(a) + v * sin(a), z - u * sin(a) + v * cos(a), .779);
        if (d > 4) {
          const X = s * (r + .49);
          K.add(box(.866, 15.612, 1.17), iron, { p: [X, 4.572, 0], tex: ['ashlar'] });
          for (const y of [.431, 1.496, 11.921]) K.add(box(1.081, .301, 1.294), bronze, { p: [X, y, 0] });
          chain(K, [X, 8.458, 0], [X, 1.06, s * d], 1.53, .079);
        }
      }
      if (d > 4) {
        K.add(box(2 * r + 9.48, .348, .73), dark, { p: [0, 11.643, 0] });
        spar(K, [-r - 1.51, 11.308, 0], [r + 1.51, 11.308, 0], .081, bronze);
        for (const s of sides) {
          const u = s * (r + 2.497), X = x + u * cos(a), Z = z - u * sin(a);
          broadside(w, paper, X, 9.5, Z, s * .081, 1.059, 53 + b.b + s);
          w.lamps.push([X, 3.29, Z + 1.87, 1.251, 0, 0xffca81]);
        }
      }
      medallion(w, { x, z }, b.a > 4 ? struck : type, Math.min(d * .949, r * .731)).rotation.z = a;
    });
  }
  function horizon() {
    copies(w, arc, aisles, gallery(true));
    copies(w, drawers, catalogue, reflectedCase());
    copies(w, stacks, shelves, reflectedCase());
    copies(w, books, loose);
    copies(w, table, tables);
    copies(w, fire, bowls, brazier(true));
    ink.light();
  }
  return {
    ocean: ink, island, bridge, horizon,
    dispose() { release(mat, paper, type, struck, round); ink.dispose(); },
  };
}
