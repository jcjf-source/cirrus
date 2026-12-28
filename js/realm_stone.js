// Continuous slabs, supporting walls and transitions. Doorways are full
// bays in the cut stone. The painter for a realm controls every exposed bay.
import { T, TAU, box, cyl, cone, tor, pbr } from './gfx.js';
import { Kit, place, lathe } from './props.js';
import { Land, cliff } from './land.js';
import { onCrossing } from './footprint.js';
import { outline, floor, put, crossing } from './terrace_parts.js';

const { cos, sin, hypot, PI, abs } = Math;
export const flat = [PI / 2, 0, 0];

export function slab(w, p, index, mat, skin, decorate) {
  const { V, E, rad } = outline(w, p, index);
  const { wall, trim, cap, tile = 7.5, depth = 3.5, light = 1, foot = .73 } = skin;
  const K = new Kit(), L = new Land(), [r0, r1] = w.pal.rock.map(c => new T.Color(c));
  const band = (inset, f) => V.map(({ x, z }) => {
    const k = 1 - inset / hypot(x, z), l = light * f;
    return [k * x, k * z, 0, [l, l, l]];
  });
  floor(w, p, mat, [band(1.83, 1), band(.57, .89), band(.27, .76), band(0, .89)], tile);
  cliff(L, { edge: a => rad(a) - foot, ns: 7.75 * index, depth: .84 + p.r / 34,
    seg: w.rich ? 72 : 52, at: [0, .39 - depth, 0], grass: r0.clone().lerp(r1, .61), r0, r1 });
  const rock = new T.Mesh(L.build(), w.ground);
  rock.position.set(p.x, 0, p.z); rock.receiveShadow = true;
  w.g.add(rock);
  let run = 0;
  for (const e of E) {
    const { A, B, n, way, i } = e, l = hypot(B.x - A.x, B.z - A.z);
    if (l < .001) continue;
    const x = (A.x + B.x) / 2, z = (A.z + B.z) / 2;
    const bay = new Kit();
    bay.add(box(l + .087, depth, 1.32), wall, { p: [0, -.065 - depth / 2, -.38], tex: ['ashlar', .38] });
    bay.add(box(l + .104, .34, 1.24), cap, { p: [0, -.186, -.24], tex: ['vein', .65] });
    bay.add(box(l + .12, .128, 1.42), trim, { p: [0, -.45, -.28] });
    bay.add(box(l + .094, .26, 1.38), trim, { p: [0, .17 - depth, -.29] });
    if (way) run = 0;
    else if (l > .12) {
      const at = (u, v) => [p.x + x + u * cos(n) + v * sin(n), p.z + z - u * sin(n) + v * cos(n)];
      decorate(bay, l, { ...e, run, x, z, at, before: E.at(i - 1), after: E[(i + 1) % E.length] });
      run += l;
    }
    K.put(bay, place(x, 0, z, n));
  }
  put(w, K, p.x, 0, p.z);
}

export function span(w, b, mat, skin, furnish) {
  const link = crossing(w, b);
  const { x, z, length, a } = link;
  const { wall, cap, tile = 7.5, trim, light = 1 } = skin;
  const d = length / 2 + .08, r = b.w + .19, K = new Kit();
  K.add(box(2 * r, 1.052, 2 * d), wall, { p: [0, -.545, 0], tex: ['ashlar'] });
  K.add(box(2 * r + .099, .26, 2 * d), cap, { p: [0, -.147, 0], tex: ['vein'] });
  K.add(box(2 * r + .19, .136, 2 * d), trim, { p: [0, -.372, 0] });
  const pts = [[-r, d], [r, d], [r, -d], [-r, -d]].map(([u, v]) =>
    [cos(a) * u + sin(a) * v, -sin(a) * u + cos(a) * v, .01, [light, light, light]]);
  floor(w, { x, z }, mat, [pts], tile, .01);
  furnish(K, { ...link, d, r });
  put(w, K, x, 0, z, a);
}

// Occupied edges are measured against the actual route, including its
// full width. The east berth stays open to the ship on the two end rooms.
export function canStand(w, p, x, z, radius) {
  if (p.boss && hypot(x, z) < p.r + radius) return false;
  if ((p.kind === 'dock' || p.boss) && x > 0 && abs(z) < 3.57 + radius) return false;
  if (onCrossing(w.lay, p.x + x, p.z + z, -radius)) return false;
  return !w.solids.some(o => hypot(o.x - x - p.x, o.z - z - p.z) < o.r + radius + .62);
}

// Large pieces can interrupt the view when the low camera turns behind
// them. Include the ones outside the playing area without adding a solid.
export function blocksSight(w, x, z, r, h) {
  (w.screens ??= []).push({ x, z, r, h });
}

export function base(w, p, x, z, r, height) {
  w.ao(x + p.x, z + p.z, r * 1.57, .69);
  if (height) blocksSight(w, x + p.x, z + p.z, r, height);
  if (!p.boss) w.solids.push({ x: p.x + x, z: p.z + z, r });
}

export function brazier(reflected = false) {
  const F = new Kit(), iron = [0x252126, 0x615246], gold = [0x895130, 0xeeb96a];
  if (reflected) {
    F.add(lathe([[.66, 0], [.21, .42], [.22, .71], [.78, 1.32]], 8), iron);
    F.add(cyl(.79, .79, .083, 8), gold, { p: [0, 1.34, 0] });
    return F;
  }
  F.add(lathe([[.65, 0], [.67, .12], [.56, .26], [.25, .38], [.2, .71], [.46, .93], [.75, 1.19],
    [.79, 1.38], [.66, 1.39], [.57, 1.24], [0, 1.12]], 14), iron, { tex: ['vein'] });
  for (const [r, y] of [[.61, .19], [.31, .38], [.29, .71], [.66, 1.11], [.786, 1.36]])
    F.add(tor(r, .056, 14), gold, { p: [0, y, 0], r: flat });
  for (let i = 0; i < 7; i++) {
    const a = TAU * i / 7;
    F.add(cone(.09, .42, 5), gold, { p: [.76 * sin(a), 1.56, .76 * cos(a)] });
  }
  return F;
}

export function burn(w, x, y, z, k = 1) {
  w.fire(x, y + k * 1.29, z, k);
  w.halos.push([x, y + k * 1.76, z, 2.81 * k, 0xff973d]);
}

// A picture is delivered as a flat sheet. Its geometry supplies the
// folds, clips the arch, or lays the cloth over the centre of an aisle.
export function fabric(image, colour, options = {}) {
  let map;
  if (image) {
    map = new T.Texture(image);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 8;
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.needsUpdate = true;
  }
  return pbr({ color: image ? 0xffffff : colour, ...(map && { map }), vertexColors: false, side: T.DoubleSide, ...options }, 'soft');
}

export function panel(w, mat, geometry, x, y, z, yaw, cast = false) {
  const m = new T.Mesh(geometry, mat);
  m.position.set(x, y, z);
  m.rotation.y = yaw;
  m.receiveShadow = true;
  m.castShadow = cast;
  w.g.add(m);
  return m;
}
