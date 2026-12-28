// The canopy survives in segments. Glass is separate from the ribs, and
// the inverted trees grow down through broken panes into the pools.
import { T, cyl, box, tor, rng } from './gfx.js';
import { Kit, sheet, place } from './props.js';
import { spar } from './rigging.js';
import { put } from './terrace_parts.js';
import { flat, panel } from './realm_stone.js';
import { limestone, shade, gold, bronze, patina, twist, wisteria } from './botanical.js';

const { PI, sin, cos } = Math;

export function post() {
  const K = new Kit();
  K.add(box(1.842, 5.72, 1.842), shade, { p: [0, -2.115, 0], tex: ['ashlar'] });
  K.add(cyl(.368, .627, 9.82, 10), limestone, { p: [0, 5.506, 0], tex: ['vein'] });
  for (const [r, y] of [[.87, .691], [.738, 1.076], [.624, 1.573], [.477, 9.72], [.617, 10.031], [.792, 10.382]]) {
    K.add(cyl(r, r, .223, 12), bronze, { p: [0, y, 0] });
    K.add(tor(r, .073, 12), gold, { p: [0, y + .113, 0], r: flat });
  }
  K.add(box(1.589, .433, 1.621), limestone, { p: [0, 10.604, 0], tex: ['vein'] });
  const shoot = [];
  for (let i = 0; i < 34; i++) {
    const a = i * .53, r = .718 - .008 * i;
    shoot.push([sin(a) * r, .221 + .314 * i, cos(a) * r]);
  }
  twist(K, shoot, .121, .047, patina, 34, 6);
  return K;
}

export function trellis() {
  const K = new Kit();
  for (let j = 0; j < 3; j++) K.add(tor(3.229 + j * .217, j === 1 ? .072 : .146, 26, PI), j === 1 ? gold : patina, { p: [0, 6.581, 0] });
  for (const s of [-1, 1]) {
    K.add(cyl(.192, .226, 6.683, 8), patina, { p: [s * 3.416, 3.229, 0] });
    K.add(cyl(.33, .327, .493, 9), bronze, { p: [s * 3.416, 6.414, 0] });
    K.add(tor(1.114, .057, 16), bronze, { p: [s * 2.315, 8.966, 0] });
    K.add(tor(.65, .043, 14), gold, { p: [s * 2.456, 9.131, 0] });
    K.add(box(.51, 10.52, .568), limestone, { p: [s * 3.731, 5.243, -.1], tex: ['vein'] });
  }
  K.add(box(7.611, .372, .577), bronze, { p: [0, 10.417, 0] });
  K.add(box(7.661, .247, .68), limestone, { p: [0, 10.584, 0] });
  return K;
}

export function conservatory(w) {
  const glass = new T.MeshStandardMaterial({ color: 0x95cabe, transparent: true, opacity: .173,
    roughness: .204, metalness: .298, depthWrite: false, side: T.DoubleSide });
  const col = post(), lilac = wisteria(917), R = rng(117);
  function canopy(p, r, height, overgrown) {
    const K = new Kit();
    const n = 14, angle = j => (j / n - .5) * 1.047 * PI;
    const point = (a, t) => {
      const d = r * cos(t);
      return [d * sin(a), 10.767 + height * sin(t), -d * cos(a)];
    };
    for (let i = 0; i <= n; i++) {
      const a = angle(i);
      const [x, y, z] = point(a, 0);
      const nave = Math.abs(x) < 5.84;
      if (i % 2 === 0 && !nave) K.put(col, place(x, 0, z, -a));
      const points = [0, .227, .455, .69, .945, 1.225].map(t => point(a, t));
      twist(K, points, .184, .107, i % 2 ? patina : bronze, 19, 6);
      if (i === n) continue;
      const b = angle(i + 1);
      for (let j = 0; j <= 5; j++) {
        const t = j * .245;
        spar(K, point(a, t), point(b, t), j === 0 || j === 5 ? .183 : .064, j === 0 ? gold : bronze);
      }
      if (!overgrown || R() > .26) {
        const pane = sheet(3, 10, (u, v) => point(a * (1 - u) + b * u, v * 1.226));
        panel(w, glass, pane, p.x, 0, p.z, 0);
      }
      if (!nave && i % 2 === 0) K.put(lilac, place(x, y, z, -a, R(.814, 1.243)));
      if (!overgrown || i % 3 === 2) continue;
      // The oldest roots run along the leadwork before hanging free.
      for (let j = 0; j < (nave ? 1 : 3); j++) {
        const t = R(.041, .468), root = [point(a, 1.205), point(a, .784), point(a, t)];
        const [u, h, v] = root[2], l = R(3.671, 7.964);
        root.push([u * .87 + j, h - l * .215, v + .976], [u * .923 + .771, h - l * .756, v + .371], [u * .831 + .381, h - l, v - .443]);
        twist(K, root, R(.293, .679), .031, j ? shade : limestone, 23, 8);
      }
    }
    put(w, K, p.x, 0, p.z);
  }
  return { canopy, dispose() { glass.dispose(); } };
}
