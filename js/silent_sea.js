// The Silent Sea. A low, walkable salt bed with timbers across the cuts.
// Everything too large to step over sits by the shore or out in the water.
import { T, TAU, cyl, box, cone, tor, ico, sph, rng, lerp } from './gfx.js';
import { Kit, lathe, place, seeThrough, thin } from './props.js';
import { hallOf } from './plan_stages.js';
import { landmark } from './landmarks.js';
import { clearOfExits, floorAt, onCrossing } from './footprint.js';
import { outline, crossing, put, pivot, medallion, paving, release } from './terrace_parts.js';
import { wreck, splitKeel, brokenRig, helm } from './shipwreck.js';
import { hawser, chain, spar, timber } from './rigging.js';
import { salt, strand, compass } from './salt_flats.js';
import { ocean } from './sea_water.js';

const { abs, sin, cos, PI, hypot, max, min } = Math;
const tar = [0x292125, 0x645342], oak = [0x453931, 0xa08663], pale = [0x6c5644, 0xb49d7b];
const iron = [0x271f22, 0x5e5751], brass = [0x764b26, 0xe1ad5d], green = [0x314141, 0x6e9286];
const sands = [[0x685a4f, 0xa5927b], [0x9e958a, 0xe5ded1], [0x49403c, 0x908374]];
const cross = [PI / 2, 0, 0];
const radial = (a, d) => [sin(a) * d, cos(a) * d];

function bollard() {
  const K = new Kit();
  K.add(lathe([[0.71, -.48], [.71, .1], [.58, .2], [.47, .23], [.34, .53], [.32, 1.02],
    [.55, 1.11], [.57, 1.24], [.46, 1.31], [0, 1.33]], 12), iron, { tex: ['aged'] });
  for (const [r, y] of [[.65, .1], [.38, .51], [.54, 1.18]])
    K.add(tor(r, .045, 12), brass, { p: [0, y, 0], r: cross });
  for (let i = 0; i < 6; i++) K.add(cyl(.055, .06, .14, 6), iron, { p: [sin(i * TAU / 6) * .51, .22, cos(i * TAU / 6) * .51] });
  return K;
}

function anchor() {
  const K = new Kit();
  K.add(tor(.39, .103, 14), iron, { p: [0, 3.74, 0] });
  K.add(cyl(.145, .22, 3.26, 8), iron, { p: [0, 1.84, 0] });
  K.add(box(2.16, .23, .28), oak, { p: [0, 2.81, 0], tex: ['plank'] });
  for (const s of [-1, 1]) {
    K.add(box(.14, .28, .34), iron, { p: [s * .88, 2.81, 0] });
    let a = [0, .23, 0];
    for (let i = 1; i <= 6; i++) {
      const b = [s * sin(i * .205) * 1.54, .23 + (1 - cos(i * .205)) * 1.5, 0];
      timber(K, a, b, .252, .205, iron);
      a = b;
    }
    K.add(cone(.43, .83, 4), iron, { p: [s * 1.47, 1.34, 0], r: [0, 0, -s * .25], s: [1, 1, .38] });
  }
  return K;
}

function barrel() {
  const K = new Kit();
  K.add(lathe([[0, 0], [.425, 0], [.493, .64], [.43, 1.2], [0, 1.2]], 12), oak, { tex: ['plank', 3], flat: true });
  for (const y of [.08, .32, .92, 1.14]) {
    const r = .514 - abs(y - .61) * .122;
    K.add(cyl(r, r, .082, 12, true), iron, { p: [0, y, 0] });
  }
  K.add(tor(.419, .027, 12), tar, { p: [0, 1.2, 0], r: cross });
  return K;
}

function lantern() {
  const K = new Kit(), G = new Kit();
  K.add(lathe([[.68, -.37], [.81, .02], [.76, .2], [.51, .32], [.43, .46], [.29, .54], [0, .55]], 12), green, { tex: ['aged'] });
  for (const [y, r] of [[.18, .76], [.47, .46], [.64, .32], [1.16, .33], [1.88, .28], [2.64, .41]])
    K.add(tor(r, .048, 12), brass, { p: [0, y, 0], r: cross });
  for (let i = 0; i < 6; i++) spar(K,
    [sin(i * TAU / 6) * .53, .23, cos(i * TAU / 6) * .53],
    [sin(i * TAU / 6) * .29, 2.65, cos(i * TAU / 6) * .29], .041, brass, .035, 5);
  K.add(cone(.46, .4, 8), brass, { p: [0, 2.82, 0] });
  K.add(cyl(.31, .44, .21, 8), iron, { p: [0, 1.69, 0] });
  K.add(tor(.18, .04, 10), brass, { p: [0, 3.12, 0] });
  G.add(cyl(.205, .25, .79, 8), [0xffa52b, 0xffeab7], { p: [0, 2.22, 0] });
  return { K, G };
}

function jetty(w, b, water) {
  const span = crossing(w, b), { x, z, a, length, at, start, end } = span;
  const K = new Kit(), R = w.R;
  const width = b.w + .24, d = length / 2 + .83, n = Math.ceil(d * 2 / .46), unit = d * 2 / n;
  b.planks = { dx: span.dx, dz: span.dz, start: start - .83, end: end + .83, width };
  const through = b.a === 2 && b.b === 3 && !w.lay.P[3].boss && w.lay.P[3].kind !== 'vault';
  if (through) {
    // Two jetties meet through a breach in each gunwale. The hatch and
    // deck are level with the last planks, with rigging clear overhead.
    K.put(wreck(R, 'crossing'), place(0, -1.43, 0, 0, 1.23));
    water.shadow(x, z, 17.3, 6.67, a);
  }
  for (const u of [-.85, 0, .85])
    K.add(box(.35, .34, d * 2), tar, { p: [u * width, -.24, 0], tex: ['plank'] });
  // Split boards at the middle runner, staggering the short ends.
  for (let i = 0; i < n; i++) {
    const v = -d + (i + .5) * unit;
    if (through && abs(v) < 3.23) continue;
    const joint = R(-.61, .61);
    for (const s of [-1, 1]) {
      const r = width + R(-.15, .33), h = R(-.01, .027);
      K.add(box(r - s * joint - .025, .173, unit - .024), R.pick([oak, pale, [0x584c40, 0x988164], [0x4d3f36, 0xb19a7c]]), {
        p: [(joint + r * s) / 2, h - .047, v], r: [R(-.03, .03), R(-.008, .008), R(-.009, .009)], tex: ['plank', 1],
      });
      K.add(cyl(.042, .042, .028, 5), iron, { p: [width * .85 * s, h + .049, v] });
    }
  }
  for (const s of [-1, 1]) {
    let last;
    const count = Math.max(1, Math.round(length / 3.25));
    for (let i = 0; i <= count; i++) {
      const t = i / count, v = lerp(start, end, t), u = (width + .04) * s, y = R(.75, 1.54);
      if (through && abs((t - .5) * length) < 3.88) { last = null; continue; }
      const anchor = [u, y - .19, (t - .5) * length];
      K.add(cyl(.16, .23, y + 1.17, 8), oak, { p: [u, y * .5 - .585, anchor[2]], tex: ['plank'] });
      for (let j = 0; j < 3; j++) K.add(tor(.177, .043, 8), j ? pale : tar, { p: [u, anchor[1] - j * .072, anchor[2]], r: cross });
      if (last && R() > .33) hawser(K, last, anchor, .47, .06, pale);
      last = anchor;
      water.shadow(...at(u, v), 1.23, 1.23);
    }
  }
  water.shadow(x, z + .61, width + 2.1, d + 2, a);
  put(w, K, x, 0, z, a);
}

function beacon(w, x, z, scale = 1) {
  const K = new Kit(), G = new Kit();
  K.add(lathe([[3.1, -1], [3, .8], [2.17, 1.4], [1.51, 8.8], [2.33, 9.6], [2.33, 10.1], [0, 10.1]], 18),
    [0x3d4647, 0xb0a28b], { tex: ['ashlar', 1] });
  for (const [r, y] of [[3, .75], [2.22, 1.32], [2, 3.7], [1.79, 5.9], [1.59, 8.8], [2.42, 10], [1.64, 12.6]])
    K.add(cyl(r, r, .22, 18), green, { p: [0, y, 0] });
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12;
    K.add(cyl(.072, .072, 2.6, 7), brass, { p: [sin(a) * 1.45, 11.31, cos(a) * 1.45] });
    K.add(cyl(.055, .09, .86, 6), iron, { p: [sin(a) * 2.26, 10.46, cos(a) * 2.26] });
    if (!(i % 2)) K.add(box(.42, 1.39, .17), 0x282227, { p: [sin(a) * 1.754, 6.93, cos(a) * 1.754], r: [0, a, 0] });
  }
  K.add(tor(2.26, .065, 20), brass, { p: [0, 10.87, 0], r: cross });
  K.add(cone(1.93, 2.89, 16), green, { p: [0, 14, 0] });
  K.add(sph(.31), brass, { p: [0, 15.56, 0] });
  G.add(sph(1.04), 0xffcb66, { p: [0, 11.3, 0] });
  put(w, K, x, -.4, z).scale.setScalar(scale);
  put(w, G, x, -.4, z, 0, false, w.glow).scale.setScalar(scale);
  w.setting.ocean.beacon(x, 11.3 * scale - .4, z, scale);
  w.halos.push([x, 11.3 * scale - .4, z, 6.8 * scale, 0xffb347]);
}

export function build(w, image) {
  const { P, court } = w.lay, R = w.R, water = ocean(w);
  if (w.lay.planned) return hallOf(w.lay).setting(w, water, seeThrough, thin);
  const mat = image ? paving(image, 0xcdc7b7, .47) : salt(), dial = compass(court);
  const light = lantern(), ironPost = bollard(), hook = anchor(), cask = barrel();
  const occupied = [], models = new Map();
  function buoy(x, z, size = 1) {
    const phase = R(TAU);
    const root = pivot(w, light.K, x, -.3, z, 0, (m, t) => {
      m.position.y = sin(t * 1.36 + phase) * .132;
      m.rotation.z = sin(t * 1.41 + phase) * .096;
      m.rotation.x = cos(t * 1.17 + phase) * .044;
    });
    root.scale.setScalar(size);
    const g = put(w, light.G, 0, 0, 0, 0, false, w.glow);
    root.children[0].add(g);
    w.halos.push([x, 2.17 * size - .3, z, 2.35 * size, 0xffba46]);
    water.buoy(x, z);
    occupied.push({ x, z, size: .47 });
  }
  function vessel(x, z, a, state, size, tilt, far = false) {
    const key = state + far;
    if (!models.has(key)) models.set(key, wreck(rng(318 + state.length), state, far));
    const m = put(w, models.get(key), x, state === 'ribs' ? -.34 : -.47, z, 0, !far);
    m.rotation.order = 'YXZ';
    m.rotation.set(tilt, a, state === 'hulk' ? -.139 : -.032);
    m.scale.setScalar(size);
    water.shadow(x, z + .5, size * 14, size * 5.89, a);
    for (let i = -8; i <= 8; i += 2) {
      const u = x + cos(a) * size * i, v = z - sin(a) * size * i;
      water.shadow(u, v + size, size * 5, size * 4.88, a);
    }
    occupied.push({ x, z, size });
  }
  function waterFree(x, z, pad) {
    if (floorAt(P, x, z, -pad) >= 0 || onCrossing(w.lay, x, z, -pad)) return false;
    if (abs(x - 13.7) < 5 + pad && abs(z) < 11 + pad) return false;
    return occupied.every(o => hypot(x - o.x, z - o.z) > o.size * 7 + pad);
  }
  // Place the long axis tangent to the beach. Check the bow, stern and
  // waist so a different seed cannot strand a ship on a walkway.
  function beach(p, preferred, state, size = 1) {
    for (let i = 0; i < 26; i++) {
      const t = preferred + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * .23;
      const d = p.out.rad(t) + size * 4.42 + .83;
      const x = p.x + sin(t) * d, z = p.z + cos(t) * d;
      if (![0, -8, 8].every(q => waterFree(x + cos(t) * q * size, z - sin(t) * q * size, size * 3.25))) continue;
      vessel(x, z, t + (cos(t) < 0 ? PI : 0), state, size, R(-.29, .26));
      return;
    }
  }
  function island(p, index) {
    outline(w, p, index);
    p.surface = 'stone';
    strand(w, p, mat, water);
    const K = new Kit();
    const at = (a, inset) => radial(a, p.out.rad(a) - inset);
    const free = (u, v, r) => !onCrossing(w.lay, p.x + u, p.z + v, -r) &&
      !((!index || p.boss) && u > 0 && abs(v) < 3.7 + r);
    const keep = (u, v, r) => {
      w.ao(u + p.x, v + p.z, r * 1.59, .64);
      if (!p.boss) w.solids.push({ x: u + p.x, z: v + p.z, r });
    };
    function stranded(name, x, z, yaw, size, radius) {
      // The bridge footprint continues under the sand to the middle of
      // the island. Keep the same approach lanes as the wrecks below.
      if (!clearOfExits(p, x, z, radius + 1.09)) return false;
      if (!landmark(w, name, p.x + x, p.z + z, yaw, size)) return false;
      keep(x, z, radius);
      return true;
    }
    // Practice can approach the beach from either direction. Turn the
    // whole wreck, including every solid, away from a new landing.
    function washedUp(model, pose, points, radius) {
      for (const turn of [0, PI, PI / 2, -PI / 2]) {
        const transform = place(0, 0, 0, turn).multiply(pose);
        const at = points.map(([u, v]) => new T.Vector3(u, 0, v).applyMatrix4(transform));
        if (!at.every(q => clearOfExits(p, q.x, q.z, radius + 1.09))) continue;
        K.put(model, transform);
        for (const q of at) keep(q.x, q.z, radius);
        return transform;
      }
    }
    // Sharp lips, chips of salt, the remains of a much older pier.
    for (let i = 0; i < (p.boss ? 63 : 44); i++) {
      const a = R(TAU), [u, v] = at(a, R(-.2, 1.73));
      if (!free(u, v, .62)) continue;
      const sand = R.pick(sands);
      for (let j = 0; j < (w.rich ? 8 : 4); j++) {
        const s = R(.082, .47) * (j ? .62 : 1.6);
        K.add(ico(1, 0), sand, { p: [u + R(-.64, .64), -.036, v + R(-.72, .72)],
          r: [R(-.21, .21), R(TAU), .15], s: [s * 1.55, s * R(.2, .48), s] });
      }
      if (R() < .29) {
        const [x, z] = at(a, -R(1.05, 3.56));
        K.add(box(.28, R(1.67, 4.6), .29), tar, { p: [x, -.58, z], r: [R(-.38, .17), a, R(-.33, .29)], tex: ['plank'] });
        water.shadow(x + p.x, z + p.z, .98, 1.54);
      } else if (R() < .33) {
        K.add(box(R(.94, 2.47), .094, R(.18, .32)), R.pick([tar, oak]), { p: [u, .066, v], r: [0, a + R(-.43, .43), .038], tex: ['plank'] });
      }
    }
    if (p.boss) {
      medallion(w, p, dial, 16.66);
      const n = court === 'anchorite' ? 22 : 14;
      let previous;
      for (let i = 0; i < n; i++) {
        const a = i * TAU / n, [x, z] = at(a, .75);
        if (!free(x, z, 1.65)) { previous = null; continue; }
        const size = court === 'anchorite' ? 1.4 : 1;
        K.put(ironPost, place(x, 0, z, a, size));
        keep(x, z, .77);
        const end = [x, .92 * size, z];
        if (previous && (i % 3 || court === 'anchorite')) chain(K, previous, end, .73, .092);
        previous = end;
        if (court === 'pearls') {
          const [u, v] = at(a, -1.3);
          K.add(sph(1.2, 15), [0x7cabac, 0xffe6dc], { p: [u, .1, v] });
          w.halos.push([u + p.x, .93, v + p.z, 2.8, 0x86d4cb]);
        }
      }
      if (court === 'lighthouse') {
        beacon(w, p.x, p.z - 21.4, 1.08);
        water.shadow(p.x, p.z - 21.4, 5.7, 5.7);
      } else if (court === 'vesper') {
        vessel(p.x, p.z - 24.16, .094, 'flagship', 1.56, -.16);
        for (const s of [-1, 1]) chain(K, [8.4 * s, 1.65, -19.8], [12.36 * s, .22, -13.51], 1.16);
      } else if (court === 'anchorite') {
        K.put(hook, place(0, -.5, -19.43, .22, 2.45, -.28, -.12));
        chain(K, [.5, 8.58, -21.8], [11, -.6, -17], 3.81, .24);
      } else {
        beach(p, PI + .74, 'ribs', 1.27);
        beach(p, PI - .74, court === 'undertow' ? 'hulk' : 'ribs', 1.12);
      }
      for (const s of [-1, 1]) buoy(p.x + s * 17.71, p.z - 11.44, 1.23);
    } else {
      const spots = [];
      for (let i = 0; i < 24; i++) {
        const a = i * TAU / 24 + R(-.08, .08), [x, z] = at(a, 1.39);
        if (free(x, z, 2.42)) spots.push({ a, x, z });
      }
      const count = index === 0 ? 3 : 4;
      for (let i = 0; i < count && spots.length; i++) {
        const { a, x, z } = spots[Math.floor((i + .49) * spots.length / count)];
        if (!w.solids.every(o => hypot(o.x - x - p.x, o.z - z - p.z) > o.r + 2.6)) continue;
        if (i === 0 && index % 2 === 0) {
          K.put(hook, place(x, -.13, z, a, 1.13, .38, -.38));
          keep(x, z, 1.14);
        } else if (i === 1 || p.kind === 'vault') {
          K.put(cask, place(x, .01, z, a, 1.09));
          K.put(cask, place(x + cos(a) * 1.17, .01, z - sin(a) * 1.17, a + .58, .88));
          keep(x + cos(a) * .47, z - sin(a) * .47, 1.09);
        } else {
          K.put(ironPost, place(x, 0, z, a, 1.06));
          const [u, v] = at(a + .16, -3.82);
          chain(K, [x, .92, z], [u, -.6, v], .37);
          keep(x, z, .65);
        }
      }
      if (p.kind === 'vault') {
        water.pool(p.x - 2.4, p.z + 2.2, 4.7, 2.4, -.71);
        const barrels = new Kit();
        for (let i = -1; i <= 1; i++) barrels.put(cask, place(i * .66, 0, i * 1.17, i, 1.2));
        if (!stranded('seaPearl', 3.93, -.95, -.84, .78, 1.93))
          washedUp(barrels, place(3.93, 0, -.95), [[0, 0]], 1.77);
      } else if (index === 2) {
        water.pool(p.x + 6.8, p.z - 2.75, 8.56, 3.547, 1.331);
        water.pool(p.x - 3.3, p.z - 4.8, 4.71, 1.57, -.43);
        if (!stranded('seaProw', 7.51, -3.07, -.89, .9, 3.07))
          washedUp(splitKeel(rng(48)), place(6.913, -.013, -2.726, 1.335),
            [-4.3, -2.15, 0, 2.15, 4.3].map(u => [u, 1.351]), 1.148);
      } else if (index === 3) {
        // The hero can wade across the basin. Keep the bell buoy at
        // the landward end of the pool, above the old ship's timbers.
        water.pool(p.x + .91, p.z - 1.54, 12.122, 7.513, .47);
        water.pool(p.x + 6.3, p.z + 4.55, 3.81, 1.304, -.039);
        water.pool(p.x - 3.71, p.z + 7.43, 2.447, 1.973, 1.129);
        if (!stranded('seaBuoy', 6.94, -3.16, -.43, .83, 1.6))
          washedUp(helm(), place(6.94, .172, -3.16, .006, 1.372, -1.137, .427), [[0, 0]], 1.094);
        timber(K, [7.82, .162, -4.781], [8.049, .087, -.18], .232, .42, oak);
        timber(K, [8.46, .052, -5.073], [8.854, .036, 1.861], .146, .32, tar);
      } else if (index === 4) {
        water.pool(p.x - 5.637, p.z - .24, 6.73, 3.29, -.367);
        water.pool(p.x + 5.746, p.z - 6.699, 4.47, 1.77, -.306);
        const mast = place(-6.848, .003, -1.757, 1.096, .918, -.087, .087);
        washedUp(brokenRig(rng(119)), mast, [[0, -2.29], [0, 0], [0, 2.29]], 1.329);
        spar(K, [6.3, .17, -4.3], [3.83, .16, 2.25], .25, oak, .13);
        timber(K, [3.84, .1, -4.53], [7.86, .14, -1.9], .29, .23, tar);
        K.add(tor(.68, .114, 14), brass, { p: [6, .17, -4.01], r: cross });
        w.ao(p.x + 5.61, p.z - 3.5, 2.21);
      } else if (index) {
        water.pool(p.x + 4.2, p.z - 2.5, 6.7, 3.2, -.57);
        water.pool(p.x - 2.9, p.z + 4.2, 3.87, 2.13, .76);
        const stock = place(-4.28, -.06, -3.7, .34, 1.56, -.69, .36), tackle = new Kit();
        tackle.put(hook, stock);
        const eye = new T.Vector3(0, 3.74, 0).applyMatrix4(stock).toArray();
        chain(tackle, eye, [-4.2, .06, -7.2], .61, .149);
        chain(tackle, [-4.2, .06, -7.2], [1.81, .07, -3.4], .02, .137);
        washedUp(tackle, place(0, 0, 0), [[-4.28, -3.7]], 1.61);
      } else water.pool(p.x - 3.7, p.z - 2.42, 3.42, 1.62, .24);
      const preferred = [-1.94, -1.92, 1.29, 1.85, -2.32, .37][index % 6];
      beach(p, preferred, ['hulk', 'flagship', 'ribs', 'hulk', 'ribs'][index % 5], index ? 1.03 : .88);
      for (const sign of [-1, 1]) for (let i = 0; i < 9; i++) {
        const a = sign * (2.16 + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * .35);
        const [u, v] = at(a, -3.07);
        if (!waterFree(p.x + u, p.z + v, 1.55)) continue;
        buoy(p.x + u, p.z + v);
        break;
      }
    }
    put(w, K, p.x, 0, p.z);
  }
  function horizon() {
    const far = rng(w.lay.seed + 37);
    for (const p of P) for (const dir of [-1, 1]) {
      const x = p.x + dir * far(33, 54), z = p.z - far(7, 32);
      if (waterFree(x, z, 14)) vessel(x, z, far(-1.4, 1.4), far.pick(['hulk', 'ribs', 'flagship']), far(.81, 1.46), far(-.38, .41), true);
    }
    // A final silhouette beyond the shore gives the open sea a horizon.
    const p = P.find(q => q.boss);
    if (court !== 'lighthouse') beacon(w, p.x - 30, p.z - 38, 1.61);
    if (court !== 'vesper') vessel(p.x + 21, p.z - 46, -.6, 'flagship', 1.61, -.39, true);
  }
  return {
    ocean: water, island, horizon, bridge: b => jetty(w, b, water),
    dispose() { water.dispose(); release(mat, dial); },
  };
}
