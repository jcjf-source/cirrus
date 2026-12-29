// Empty ceremonial harness. The right greave is laid along the floor,
// the left knee supports the shield arm and the visor looks down at it.
import { TAU, cyl, box, cone, tor, sph } from './gfx.js';
import { Kit, place, lathe, sheet } from './props.js';
import { pivot, put } from './terrace_parts.js';
import { spar } from './rigging.js';
import { flat } from './realm_stone.js';

const { sin, cos, abs, PI, sqrt } = Math;
export const bone = [0xa0907a, 0xfff2d4], dark = [0x2b2224, 0x4e4441], velvet = [0x4a0b19, 0xa33235],
  edge = [0x88582c, 0xe8b76a], gilt = [0xc48c45, 0xffdf9d], steel = [0x483c3a, 0x8a7a67];

export function swornKnight(fittings) {
  const K = new Kit();
  const oval = (p, s, colour = bone, rx = 0) => K.add(sph(1, 10), colour, { p, s, r: [rx, 0, 0], tex: ['worn'] });
  const joint = (a, b, rad, c = bone) => spar(K, a, b, rad, c, rad * .78, 9);
  if (!fittings) {
    K.add(box(1.53, .135, 1.92), dark, { p: [0, .066, -.095], tex: ['ashlar'] });
    K.add(box(1.39, .036, 1.81), edge, { p: [0, .152, -.095] });
  }
  for (const s of [-1, 1]) {
    const x = s * .294, left = s > 0;
    const knee = [x, left ? .861 : .37, left ? .56 : .062];
    const heel = [x, .28, left ? .419 : -.773];
    joint([x, 1.01, -.16], knee, .228, steel);
    joint(knee, heel, .179);
    oval(knee, [.205, .212, .224]);
    oval([x, .273, heel[2] + .086], [.171, .134, .29], steel);
    for (let i = 0; i < 3; i++)
      oval([s * .322, .91 + i * .114, -.052], [.224, .121, .314], i === 2 ? edge : bone, .046);
  }
  K.add(cyl(.503, .341, .761, 12), bone, { p: [0, 1.447, .012], r: [.246, 0, 0], s: [1, 1, .75], tex: ['vein'] });
  for (const y of [1.176, 1.72])
    K.add(tor(y > 1.4 ? .51 : .412, .061, 12), edge, { p: [0, y, .053], r: flat, s: [1, .74, 1] });
  // Short, pleated mantle falling behind the planted foot.
  const fold = (u, v) => [(u - .5) * (1.29 - .33 * v), .218 + 1.56 * v,
    -.352 - .574 * (1 - v) ** 1.38 + .084 * cos(26 * u)];
  K.add(sheet(13, 4, fold), velvet, { two: true, tex: ['worn'] });
  for (const s of [-1, 1]) {
    const elbow = [s * .506, 1.281, .372];
    joint([s * .49, 1.645, .119], elbow, .158, dark);
    for (let i = 0; i < 3; i++) {
      const y = 1.591 + .116 * i, z = .17 - .058 * i;
      oval([s * .506, y, z], [.26, .198, .296], i === 1 ? edge : bone);
    }
    joint(elbow, [s * .181, 1.543, .735], .141);
    oval([s * .138, 1.523, .734], [.153, .106, .164], steel);
  }
  // A deep eye slit under the rounded bevor, brass comb and cheek discs.
  const helm = new Kit();
  helm.add(sph(.338, 14), bone, { s: [1, 1.13, 1.08], tex: ['vein'] });
  helm.add(sph(.347, 12), 0x17141a, { p: [0, .018, .041], s: [1, .26, 1.023] });
  helm.add(cyl(.341, .218, .26, 10), bone, { p: [0, -.146, .074], s: [1, 1, 1.214] });
  helm.add(tor(.348, .03, 15), gilt, { p: [0, .091, .029], r: flat });
  helm.add(tor(.4, .039, 14, PI), edge, { r: [0, PI / 2, 0], s: [1, 1.07, 1] });
  for (const s of [-1, 1]) helm.add(cyl(.1, .1, .066, 10), edge, { p: [.339 * s, .036, .018], r: [0, 0, PI / 2] });
  helm.add(box(.053, .19, .064), gilt, { p: [0, .019, .381] });
  K.put(helm, place(0, 2.127, .305, 0, 1, .54));
  // The close inspection model in the palace fits a physical shield
  // at the same hands. Keep the light court model for encounters.
  if (fittings) {
    fittings(K, fold);
    return K;
  }
  const shield = (q, v, depth) => [q * (.083 + .381 * Math.min(1, v * 2.44)), .212 + v * (1.23 + .162 * (1 - abs(q))), .797 + depth - q * q * .137];
  const face = (v, d) => sheet(10, 6, (u, t) => shield((u * 2 - 1) * v, t * v + (1 - v) * .48, d));
  K.add(face(1, 0), edge, { two: true });
  K.add(face(.85, .026), dark, { tex: ['vein'] });
  K.add(box(.075, 1.13, .067), gilt, { p: [0, .916, .846] });
  K.add(box(.573, .066, .087), gilt, { p: [0, 1.094, .839] });
  K.add(tor(.189, .036, 12), edge, { p: [0, 1.094, .846] });
  K.add(sph(.091, 8), bone, { p: [0, 1.094, .902] });
  return K;
}

// The palace supplies the interlaced ivory back. Other rooms use the
// original gilt fan, with the same six steps, seat and arm sockets.
export function seat(carveBack) {
  const K = new Kit();
  for (let i = 0; i < 6; i++) {
    const d = 6.6 - i * .64;
    K.add(box(10.86 - i * .89, .258, d), [0x5f5350, 0xb3a092],
      { p: [0, i * .249 + .114, 0], tex: ['ashlar'] });
    K.add(box(3.28, .256, d + .022), velvet, { p: [0, i * .249 + .12, .02], tex: ['worn'] });
    for (const s of [-1, 1]) K.add(box(.078, .039, d + .056), gilt, { p: [1.49 * s, i * .249 + .261, .036] });
  }
  K.add(box(4.02, 1.84, 2.64), steel, { p: [0, 2.365, -.133], tex: ['ashlar'] });
  K.add(box(3.92, .42, 2.76), velvet, { p: [0, 3.396, -.036], tex: ['worn'] });
  if (!carveBack) {
    K.add(box(3.8, 5.18, .618), bone, { p: [0, 5.75, -1.32], tex: ['vein'] });
    K.add(box(3.16, 4.74, .32), velvet, { p: [0, 5.726, -.95], tex: ['worn'] });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++)
      K.add(sph(.062, 7), edge, { p: [(i - 1.5) * .73 + (j % 2 - .5) * .233, 4.11 + j * .79, -.77] });
  }
  for (const s of [-1, 1]) {
    for (const z of [-1.1, 1.02]) {
      const x = s * 1.93;
      K.add(cyl(.321, .42, 2.91, 9), bone, { p: [x, 2.91, z], tex: ['vein'] });
      K.add(sph(.401, 9), gilt, { p: [x, 4.41, z] });
      for (const y of [1.56, 3.73, 4.13]) K.add(tor(.394, .064, 10), edge, { p: [x, y, z], r: flat });
    }
    K.add(box(.686, .488, 2.58), bone, { p: [s * 1.89, 4.096, 0], tex: ['vein'] });
    if (carveBack) continue;
    K.add(cyl(.263, .433, 5, 9), bone, { p: [s * 1.93, 6.59, -1.21], tex: ['vein'] });
    K.add(cone(.36, 2.28, 7), gilt, { p: [s * 1.93, 10.2, -1.21] });
    // The gilt wing feathers grow longer towards the crown.
    for (let j = 0; j < 9; j++) {
      const f = j / 8;
      const a = [s * (1.811 - f), 3.33 + 4.2 * f, -1.73];
      const b = [s * (5.01 - 3.81 * f ** 2), 4.49 + f * 7.72, -.58 - f * .94];
      spar(K, a, b, .38, j % 3 ? bone : edge, .012, 8);
      spar(K, [a[0], a[1], a[2] + .316], b, .075, gilt, .024);
    }
  }
  if (carveBack) {
    carveBack(K);
    return K;
  }
  K.add(tor(2.639, .159, 37), edge, { p: [0, 8.525, -1.836] });
  K.add(tor(2.417, .075, 37), gilt, { p: [0, 8.525, -1.836] });
  K.add(cone(.625, 4.33, 7), bone, { p: [0, 10.32, -1.085] });
  K.add(sph(.654, 11), gilt, { p: [0, 8.51, -.826] });
  return K;
}

export function scales(w, x, y, z, size, phase, yaw = 0, fittings) {
  const beam = new Kit(), frame = new Kit(), pan = new Kit();
  const r = 3.13, h = 6.2;
  frame.add(cyl(.178, .27, h, 9), edge, { p: [0, h / 2, 0] });
  frame.add(lathe([[.91, 0], [.96, .16], [.773, .27], [.31, .56], [.224, 1.34]], 12), dark);
  for (const y of [.293, 1.34, 5.77, 6.52]) frame.add(tor(.306, .081, 12), gilt, { p: [0, y, 0], r: flat });
  frame.add(cone(.308, 1.29, 7), gilt, { p: [0, h + .881, 0] });
  frame.add(tor(.621, .079, 18), gilt, { p: [0, h, 0] });
  beam.add(box(6.74, .159, .247), edge, { p: [0, 0, .254] });
  beam.add(sph(.253, 12), gilt, { p: [0, 0, .386] });
  for (const s of [-1, 1]) {
    spar(beam, [0, .417, .246], [s * r, 0, .246], .068, gilt);
    beam.add(tor(.206, .051, 10), gilt, { p: [s * r, 0, .244] });
  }
  pan.add(lathe([[0, -.296], [.81, -.153], [1.12, .086], [1.08, .163], [.84, -.062], [0, -.197]], 18), edge);
  pan.add(tor(1.13, .062, 18), gilt, { p: [0, .108, 0], r: flat });
  for (let i = 0; i < 3; i++) spar(pan, [1.11 * sin(TAU * i / 3), .132, 1.11 * cos(TAU * i / 3)], [0, 3.22, 0], .037, gilt);
  // Decorate in model space so both pans still share the original motion.
  fittings?.(frame, beam, pan);
  put(w, frame, x, y, z, yaw).scale.setScalar(size);
  const angle = t => sin(t * sqrt(9.81 / (size * 3.22)) + phase) * .157;
  const group = pivot(w, beam, x, y + size * h, z, yaw, (m, t) => { m.rotation.z = angle(t); });
  group.scale.setScalar(size);
  for (const s of [-1, 1]) {
    const panGroup = pivot(w, pan, x, y + size * h, z, yaw, (m, t) =>
      m.position.set(s * cos(angle(t)) * r, s * sin(angle(t)) * r - 3.22, .25));
    panGroup.scale.setScalar(size);
  }
}
