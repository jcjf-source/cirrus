// Printing machinery, suspended proofs and the movable type in the Archive.
import { T, TAU, box, cyl, tor, cone, rng } from './gfx.js';
import { Kit, place, sheet, seeThrough } from './props.js';
import { gear, wheel } from './clockwork.js';
import { spar, chain } from './rigging.js';
import { put, pivot } from './terrace_parts.js';
import { flat, fabric, panel } from './realm_stone.js';

const { sin, cos, PI, min } = Math;
export const dark = [0x14131a, 0x393533], iron = [0x282528, 0x776c5e], bronze = [0x674026, 0xc79a5a];
const wood = [0x311b19, 0x724232], bindings = [0x522623, 0x693928, 0x24362e, 0x30242c, 0x443021, 0x8a562c, 0x35281e];
const sides = [-1, 1];

export function stock(image) {
  const paper = fabric(image, 0xb9a277);
  paper.onBeforeCompile = seeThrough;
  paper.customProgramCacheKey = () => 'proof';
  return paper;
}
function proof(w, paper, grid, x, y, z, a, motion) {
  const v = grid.attributes.uv;
  const sway = new Float32Array(v.count);
  for (let i = 0; i < v.count; i++) sway[i] = motion * (1 - v.getY(i)) ** 1.5;
  grid.setAttribute('sway', new T.BufferAttribute(sway, 1));
  return panel(w, paper, grid, x, y, z, a, true);
}

export function broadside(w, paper, x, y, z, a, s, seed) {
  const K = new Kit(), R = rng(seed);
  const torn = Array.from({ length: 33 }, () => .12 + (R() < .24 ? R(.23, 1.14) : R(.11)));
  const width = s * 3.61, height = s * 7.1;
  const grid = sheet(32, 17, (u, v) => {
    const curl = (.096 + (1 - v) * .088) * sin(19 * u + 3.2 * v + seed);
    return [(u - .5) * width, height * (v - 1) + (1 - v) ** 6 * torn[Math.round(32 * u)] * s,
      s * (curl + .334 * sin(PI * v) + .11 * sin(31 * u))];
  });
  proof(w, paper, grid, x, y, z, a, .78 * s);
  spar(K, [-width * .64, 0, 0], [width * .64, 0, 0], .096 * s, bronze);
  for (const sign of sides) {
    const u = sign * width * .555;
    chain(K, [u, 0, 0], [u * .69, 1.93 * s, -.36 * s], .14, .052 * s);
    K.add(tor(.224 * s, .061 * s, 9), bronze, { p: [u, .043, 0], r: [0, PI / 2, 0] });
  }
  K.add(box(width + .28, .21, 1.48 * s), iron, { p: [0, 1.92 * s, -.691 * s], tex: ['aged'] });
  put(w, K, x, y, z, a);
}

function frame() {
  const K = new Kit();
  // The plinth and two cast C frames carry the fulcrum.
  for (const s of sides) {
    const x = 2.37 * s;
    K.add(box(1.76, .544, 5.66), iron, { p: [x, .272, -.32], tex: ['vein'] });
    K.add(box(.722, 7.263, 2.13), dark, { p: [x, 4.07, -.56], tex: ['vein'] });
    for (const z of [-1.52, .39]) {
      K.add(cyl(.331, .383, 8.1, 9), iron, { p: [x, 4.59, z], tex: ['vein'] });
      for (const y of [.73, 1.79, 4.91, 7.61, 8.67])
        K.add(cyl(.475, .49, .197, 10), bronze, { p: [x, y, z] });
      K.add(cone(.34, 1.04, 8), bronze, { p: [x, 9.25, z] });
    }
    for (const a of sides) spar(K, [x, .48, -.36 + 2.295 * a], [x, 3.82, -.42 + a * .967], .315, iron, .193);
    K.add(box(.693, .67, 3.01), bronze, { p: [x, 5.33, -.1] });
    // Rollers over the bed turn the paper down into the tray.
    for (const z of [1.51, 2.88, 4.26])
      K.add(cyl(.226, .224, .138, 10), bronze, { p: [1.987 * s, 1.51, z], r: [0, 0, PI / 2] });
    K.add(box(.314, .313, 6.47), iron, { p: [s * 1.81, 1.46, 1.34] });
    spar(K, [s * 1.81, 1.47, 4.458], [s * 2.41, .48, 1.22], .177, iron);
  }
  for (const [y, d] of [[.761, 2.84], [1.33, 3.11], [5.445, 2.48], [7.843, 2.68]]) {
    K.add(box(5.52, .78, d), dark, { p: [0, y, -.23], tex: ['block'] });
    K.add(box(5.69, .11, d + .064), bronze, { p: [0, y + .335, -.23] });
  }
  for (const z of [1.51, 2.88, 4.26])
    K.add(cyl(.237, .237, 3.51, 16), iron, { p: [0, 1.51, z], r: [0, 0, PI / 2] });
  K.add(cyl(.549, .734, 1.17, 12), iron, { p: [0, 9.12, -.12] });
  K.add(tor(.658, .135, 12), bronze, { p: [0, 9.67, -.12], r: flat });
  for (let j = 0; j < 7; j++)
    K.add(cyl(.69, .669, .083, 12), bronze, { p: [0, 8.65 + j * .135, -.12] });
  for (const [y, z] of [[3.28, -.06], [5.782, -1.698]]) {
    K.add(cyl(.197, .197, 7.43, 9), iron, { p: [0, y, z], r: [0, 0, PI / 2] });
    for (const s of sides) K.add(cyl(.346, .38, .23, 8), bronze, { p: [s * 3.71, y, z], r: [0, 0, PI / 2] });
  }
  return K;
}

export function printer(w, paper) {
  const body = frame(), head = new Kit(), fly = gear(34, iron), pinion = gear(17, bronze);
  head.add(box(3.873, .424, 2.891), iron, { p: [0, .257, -.04], tex: ['worn'] });
  head.add(box(3.736, .108, 2.72), bronze, { p: [0, .054, 0] });
  head.add(cyl(.521, .679, 4.43, 12), iron, { p: [0, 2.568, 0], tex: ['vein'] });
  for (const sign of sides) {
    spar(head, [sign * 1.686, .413, .707], [0, 2.21, .041], .163, iron);
    head.add(cyl(.109, .14, 3.64, 9), bronze, { p: [sign * 1.59, 2.13, -.813] });
  }
  return (x, z, yaw, k = 1) => {
    const at = (u, v) => [x + k * (cos(yaw) * u + sin(yaw) * v), z + k * (-sin(yaw) * u + cos(yaw) * v)];
    put(w, body, x, 0, z, yaw).scale.setScalar(k);
    const speed = 1.73;
    for (const s of sides) {
      const a = yaw + s * PI / 2, [u, v] = at(s * 3.32, -.06), [l, r] = at(s * 3.32, -1.698);
      wheel(w, fly, u, k * 3.28, v, k * 2.035, speed * s, a);
      wheel(w, pinion, l, k * 5.782, r, k * 1.018, -speed * 2 * s, a, false, PI / 17);
    }
    pivot(w, head, x, 0, z, yaw, (m, t) => {
      m.scale.setScalar(k);
      m.position.y = (1.832 + .955 * (1 - cos(t * speed))) * k;
    });
    const page = sheet(12, 32, (u, v) => {
      const d = (1 - v) * 7.22 - 1.015;
      const angle = min(PI / 2, Math.max(0, (d - 4.25) / .284));
      const drop = Math.max(0, d - 4.7);
      const y = 1.798 - .284 * (1 - cos(angle)) - drop;
      return [k * 3.16 * (u - .5), k * (y + drop * .029 * cos(17 * u)), k * (min(d, 4.25) + .284 * sin(angle) + drop * .187)];
    });
    proof(w, paper, page, x, 0, z, yaw, .12 * k);
    const [l, r] = at(.33, 4.21);
    w.lamps.push([l, 3.06 * k, r, 1.2 * k, 0, 0xffbe68]);
  };
}

// In the rippling ink a row of books only occupies a few pixels.
export function reflectedCase() {
  const K = new Kit();
  K.add(box(4.26, 7.92, 1.06), wood, { p: [0, 3.96, 0], tex: ['aged'] });
  for (let y = .405; y < 7.91; y += 1.016)
    K.add(box(3.949, .082, .103), bronze, { p: [0, y, .544] });
  return K;
}

export function bookcase(seed, files) {
  const K = new Kit(), R = rng(seed), rows = files ? 8 : 7;
  for (const sign of sides) {
    const x = sign * 2.01;
    K.add(box(.236, 7.914, 1.07), wood, { p: [x, 3.96, 0], tex: ['plank'] });
    K.add(cyl(.109, .132, 7.43, 7), bronze, { p: [x, 3.87, .549] });
    for (const y of [.548, 7.257]) K.add(cyl(.19, .193, .238, 7), iron, { p: [x, y, .551] });
  }
  K.add(box(3.903, 7.553, .242), dark, { p: [0, 3.84, -.371] });
  for (const y of [.224, 7.76]) {
    K.add(box(4.462, .447, 1.296), wood, { p: [0, y, 0], tex: ['aged'] });
    K.add(box(4.48, .049, 1.31), bronze, { p: [0, y + .136, 0] });
  }
  for (let row = 0; row < rows; row++) {
    const pitch = 7.13 / rows, y = .437 + pitch * row;
    K.add(box(3.91, .134, 1.04), wood, { p: [0, y, 0], tex: ['plank'] });
    if (files) for (let j = 0; j < 5; j++) {
      const x = .76 * (j - 2);
      K.add(box(.717, .737, .727), R.pick(bindings), { p: [x, y + .445, .148], tex: ['plank'] });
      K.add(new T.PlaneGeometry(.38, .194), bronze, { p: [x, y + .524, .543] });
      K.add(new T.PlaneGeometry(.231, .079), 0xe2c194, { p: [x, y + .524, .558] });
      K.add(box(.089, .095, .136), iron, { p: [x, y + .309, .558] });
    } else for (let x = -1.88; x < 1.661;) {
      const l = R(.156, .31), h = R(.562, .9), z = R(.078, .172);
      K.add(box(l - .014, h, .704), R.pick(bindings), { p: [x + l / 2, y + .063 + h / 2, z], tex: ['aged'] });
      for (const a of [.247, h - .043])
        K.add(new T.PlaneGeometry(l * .93, .034), R() < .61 ? bronze : iron, { p: [x + l / 2, y + a, z + .359] });
      x += l;
    }
  }
  return K;
}

export function looseBooks(seed) {
  const K = new Kit(), R = rng(seed);
  for (let j = 0; j < 3; j++) {
    const x = j * 1.23 - 1.23, z = R(-.39, .39);
    for (let i = 0; i < 2 + j * 2; i++) {
      const a = R(-.35, .35), y = .12 + i * .242, c = R.pick(bindings);
      K.add(box(.886, .163, 1.17), 0xd1b998, { p: [x, y, z], r: [0, a, 0], tex: ['text'] });
      for (const s of sides) K.add(box(.956, .04, 1.214), c, { p: [x, y + s * .101, z], r: [0, a, 0], tex: ['aged'] });
      K.add(box(.079, .222, 1.192), c, { p: [x - cos(a) * .428, y, z + sin(a) * .428], r: [0, a, 0] });
    }
  }
  return K;
}

const vellum = [0x90795d, 0xead9b4];
function manuscript(K, R, width, height, y, struck) {
  K.add(box(width, .031, height), vellum, { p: [0, y, 0], tex: ['worn'] });
  const step = height / 16;
  for (let j = 0; j < 12; j++) {
    const l = width * R(.51, .838), mark = struck && j % 5 === 2;
    K.add(box(l, .009, step * (mark ? 1.83 : .255)), mark ? dark : iron, {
      p: [-width * .411 + l / 2, y + .021 + (mark ? .004 : 0), step * (j - 5.5)],
    });
  }
  K.add(box(.58 * width, .01, step * .5), 0x6e2517, { p: [0, y + .021, -step * 6.624] });
}

// Hanging brass type, read from the aisle rather than from the floor.
function hangingType(K, glyph, a) {
  const frame = new Kit(), brass = [0xd49d4b, 0xffe49c];
  frame.add(box(5.14, 5.94, .42), wood, { p: [0, 7.13, 0], tex: ['aged'] });
  frame.add(box(4.8, 5.64, .31), dark, { p: [0, 7.13, .14] });
  for (const s of sides) {
    const x = s * 2.51;
    frame.add(box(.21, 5.92, .42), bronze, { p: [x, 7.13, .19] });
    frame.add(box(5.29, .22, .42), bronze, { p: [0, 7.13 + s * 2.94, .19] });
    chain(frame, [x, 10.1, 0], [x * .71, 14.96, -2.16], .31, .113);
    frame.add(tor(.31, .092, 11), brass, { p: [x, 10.12, .22] });
  }
  for (const [x1, y1, x2, y2] of glyph)
    spar(frame, [x1, 7.13 + y1, .379], [x2, 7.13 + y2, .379], .237, brass, .237, 8);
  K.put(frame, place(-20.79 * sin(a), 0, -20.79 * cos(a), a));
}

export function archiveDisplay(w, p, K, G, court) {
  const R = rng(6162), red = [0x711b27, 0xda412d];
  if (court === 'index') {
    hangingType(K, [[-1.72, -2, 0, 2.1], [0, 2.1, 1.72, -2], [-1.14, -.35, 1.14, -.35]], .77);
    hangingType(K, [[-1.91, -2, -.07, 2], [-.07, 2, -.07, -2], [-1.16, -.36, -.07, -.36],
      [-.08, 2, 1.81, 2], [-.08, .11, 1.46, .11], [-.08, -2, 1.81, -2]], 0);
    hangingType(K, [[-1.62, 2, 1.62, 2], [1.62, 2, -1.62, -2], [-1.62, -2, 1.62, -2]], -.77);
  } else if (court === 'binder') {
    // A sprung spine rests on a pair of iron supports. The two leaves
    // tip inward, with the outside corners still clear of the arena.
    for (const s of sides) {
      const leaf = new Kit(), page = new Kit();
      leaf.add(box(5.76, 8.47, .48), red, { p: [s * 2.88, 0, 0], tex: ['aged'] });
      leaf.add(box(5.51, 8.15, .43), vellum, { p: [s * 2.84, 0, .32] });
      manuscript(page, R, 5.33, 7.97, 0, false);
      leaf.put(page, place(s * 2.81, 0, .56, 0, 1, PI / 2));
      for (const h of [-4.13, 4.13]) leaf.add(box(5.56, .11, .55), bronze, { p: [s * 2.91, h, .057] });
      K.put(leaf, place(0, 7.13, -21.15, -.287 * s));
      K.add(box(.56, 9.35, .6), iron, { p: [s * 3.24, 1.37, -20.71], tex: ['plank'] });
      K.add(box(1.29, .34, 2.06), bronze, { p: [s * 3.24, 2.84, -20.21] });
    }
    K.add(cyl(.38, .38, 8.53, 10), bronze, { p: [0, 7.13, -21.12] });
    K.add(box(.39, 10.8, .09), red, { p: [.27, 5.63, -20.39] });
  } else if (court === 'errata') {
    // A pair of vermilion quills crosses over the ink well.
    K.add(cyl(1.59, 2.39, 5.23, 12), dark, { p: [0, .42, -20.85], tex: ['aged'] });
    for (const h of [.39, 2.41, 3.05])
      K.add(tor(2.118 - .161 * h, .175, 18), bronze, { p: [0, h, -20.85], r: flat });
    for (const s of sides) {
      const quill = new Kit(), lit = new Kit();
      lit.add(cyl(.04, .116, 10.53, 7), [0x7f3424, 0xffc470], { p: [0, 5.19, .207] });
      for (let i = 0; i < 29; i++) {
        const t = i / 29, x = .82 * sin(PI * t) ** .6;
        for (const k of sides) {
          const h = 2.24 + t * 7.17, d = k * (x + R(.39)) * (k === s ? 1.56 : 1);
          const tip = [d, h + R(.69, 1.49), 0];
          spar(quill, [0, h, 0], tip, .212, red, .07, 5);
          spar(lit, [0, h, .126], tip, .091, [0x761e16, 0xc94522], .091, 4);
        }
      }
      const pose = place(-.68 * s, 2.83, -20.85 + s * .32, 0, 1, 0, -.447 * s);
      K.put(quill, pose);
      G.put(lit, pose);
    }
  } else if (court === 'unwritten') {
    // Two twisting streams of blank sheets caught in the draught.
    for (const s of sides) {
      const pages = new Kit();
      for (let j = 0; j < 13; j++) {
        const angle = .58 * j, r = R(1.46, 3.11);
        const leaf = sheet(4, 7, (u, v) => [(u - .5) * 1.26, 1.85 * (v - .5), .176 * sin(v * 6 + u)]);
        pages.add(leaf, vellum, { p: [r * sin(angle), 1.79 + j * .99, r * cos(angle)],
          r: [R(-1.47, .671), angle, R(-1, 1)], two: true, tex: ['worn'] });
      }
      pivot(w, pages, p.x, 0, p.z - 21.34, s * PI / 2, (m, t) => {
        m.rotation.y = t * .16;
        m.position.y = .43 * sin(t * .86 * s);
      });
    }
  }
}

export function desk() {
  const K = new Kit(), R = rng(730);
  for (const s of sides) for (const t of sides) {
    const x = s * 2.293, z = t * 1.117;
    K.add(cyl(.134, .261, 1.169, 8), wood, { p: [x, .567, z] });
    K.add(cyl(.283, .283, .148, 8), bronze, { p: [x, .198, z] });
  }
  K.add(box(5.57, .312, 2.914), wood, { p: [0, 1.202, 0], tex: ['plank', 3] });
  K.add(box(5.61, .05, 2.975), bronze, { p: [0, 1.273, 0] });
  for (const s of sides) {
    const leaf = new Kit();
    leaf.add(box(1.419, .103, 2.03), 0x722e20, { p: [0, .054, 0], tex: ['aged'] });
    leaf.add(box(1.337, .354, 1.956), vellum, { p: [0, .272, 0], tex: ['text'] });
    manuscript(leaf, R, 1.349, 1.961, .461, s === -1);
    K.put(leaf, place(.705 * s, 1.342, 0, 0, 1, 0, s * .104));
  }
  K.add(box(.134, .032, .8), 0x9f2c1e, { p: [.207, 1.862, .722] });
  for (let j = 0; j < 4; j++) {
    const r = 1.481 + j * .251, x = -2.14 + R(-.088, .088);
    K.add(box(1.082, .232, 1.34), bindings[j], { p: [x, r, .44], r: [0, R(-.27, .291), 0], tex: ['aged'] });
    K.add(box(.907, .119, 1.374), vellum, { p: [x, r, .443], tex: ['text'] });
  }
  const quill = new Kit();
  quill.add(cyl(.017, .038, 2.29, 5), bronze, { p: [0, .943, 0] });
  for (let j = 0; j < 16; j++) {
    const f = j / 15;
    quill.add(box(.514 * sin(f * PI) + .03, .073, .033), vellum, { p: [0, 1.023 + f, 0], r: [0, .141, .31] });
  }
  K.put(quill, place(2.044, 1.79, -.723, 0, 1, -.114, -.491));
  K.add(cyl(.218, .319, .476, 8), dark, { p: [2.04, 1.589, -.715] });
  K.add(tor(.231, .057, 9), bronze, { p: [2.04, 1.796, -.715], r: flat });
  return K;
}

// Loose proofs near the sorting desks and the pages already stained
// with ink at the foot of the last press.
export function proofs(K, R, x, z, n, struck) {
  for (let j = 0; j < n; j++) {
    const s = new Kit(), a = R(TAU), d = R(2.48);
    manuscript(s, R, .988, 1.496, 0, struck);
    K.put(s, place(x + d * cos(a), .035 + j * .005, z + d * sin(a), R(-.726, .999), R(.76, 1.25)));
  }
}

export function inkStain(K, R, x, z) {
  for (let j = 0; j < 34; j++) {
    const a = R(TAU), d = j ? R(.47, 3.412) : 0;
    const size = j ? R(.07, .86) * (1.194 - d * .298) : 1.45;
    K.add(cyl(size, size, .013, 13), 0x0c0a13, { p: [x + d * sin(a), .011 + .0006 * j, z + d * cos(a)],
      r: [0, -.27, 0], s: [1.221, 1, .87] });
  }
}
