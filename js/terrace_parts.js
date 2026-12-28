// Shared construction tools for the later realms. Work in
// metres, with x across a bridge and z running along it from a towards b.
import { T, CASTER, DIRECT, REFLECTED, pbr, relief, TAU } from './gfx.js';
import { propMat } from './props.js';
import { perimeter, rim } from './footprint.js';
import { lots } from './parcel.js';
import { shadowCopies } from './thrift.js';

const { sin, cos, hypot, atan2, sqrt } = Math;

export function outline(w, p, index) {
  const ways = w.roadsOf(index).map(([x, z, h]) => ({ a: atan2(x, z), h: h + 0.04 }));
  if (!index || p.boss) ways.push({ a: Math.PI / 2, h: p.boss ? 2.2 : 3.45 });
  p.paved = true;
  if (p.hull) return p.out = perimeter(p, ways);
  const r = rim(p), n = 96;
  const V = Array.from({ length: n }, (_, i) => {
    const a = TAU * i / n;
    return { x: sin(a) * r, z: cos(a) * r };
  });
  const E = V.map((A, i) => {
    const B = V[(i + 1) % n], mid = TAU * (i + 0.5) / n;
    const way = ways.find(({ a, h }) => cos(a - mid) > 0 && Math.abs(sin(a - mid)) * r < h + 0.55);
    return { i, A, B, way, mid, n: mid };
  });
  return p.out = { V, E, rad: () => r };
}

export function crossing({ lay: { P } }, b) {
  const a = P[b.a], c = P[b.b], d = hypot(c.x - a.x, c.z - a.z);
  const dx = (c.x - a.x) / d, dz = (c.z - a.z) / d;
  const start = rim(a), end = d - (c.boss ? sqrt(rim(c) ** 2 - b.w ** 2) : rim(c));
  const at = (x, z) => [a.x + dz * x + dx * z, a.z - dx * x + dz * z];
  const [x, z] = at(0, (start + end) / 2);
  return { x, z, a: atan2(dx, dz), length: end - start, dx, dz, start, end, at };
}

export function put(w, kit, x = 0, y = 0, z = 0, a = 0, shadow = true, mat = propMat()) {
  const m = new T.Mesh(kit.build(), mat);
  m.position.set(x, y, z);
  m.rotation.y = a;
  m.castShadow = m.receiveShadow = shadow;
  w.g.add(m);
  return m;
}

export function copies(w, kit, places, reflection = kit) {
  if (!places.length) return;
  // Share one geometry, but let the camera cull whole banks of shelves,
  // statues or spires when the far end of a long route is out of sight.
  const xs = places.map(m => m.elements[12]), zs = places.map(m => m.elements[14]);
  function batch(model, layer) {
    const g = model.build(), n = Math.max(1, Math.floor(42000 / g.index.count));
    for (const ids of lots(places.length, xs, zs, n, 1, 12)) {
      const m = new T.InstancedMesh(g, propMat(), ids.length);
      ids.forEach((i, j) => m.setMatrixAt(j, places[i]));
      m.layers.set(layer);
      // On high settings the reflection camera can request the sun's
      // shadow map first. Both cameras need to see the same shadows.
      if (layer === DIRECT) m.layers.enable(CASTER);
      m.receiveShadow = true;
      m.castShadow = layer !== REFLECTED;
      w.g.add(m);
      shadowCopies(m);
    }
  }
  batch(kit, reflection === kit ? 0 : DIRECT);
  if (reflection !== kit && reflection) batch(reflection, REFLECTED);
}

// All moving geometry stays under its pivot. This also keeps the static
// shadow simplifier from freezing one copy of a swinging pendulum.
export function pivot(w, kit, x, y, z, a, animate, mat) {
  const root = new T.Group();
  root.position.set(x, y, z);
  root.rotation.y = a;
  const m = put(w, kit, 0, 0, 0, 0, true, mat);
  root.add(m);
  w.g.add(root);
  animate(m, 0);
  w.anim.push((t, steady) => animate(m, steady ? 0 : t));
  return root;
}

// Abeam and diagonal timber, stone voussoirs, struts and lengths of rope.
export function between(kit, geometry, colour, from, to, options) {
  const a = new T.Vector3(...from), b = new T.Vector3(...to);
  const direction = b.clone().sub(a).normalize();
  geometry.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), direction));
  kit.add(geometry, colour, { p: a.lerp(b, 0.5).toArray(), ...options });
}

export function paint(size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return c.getContext('2d', { willReadFrequently: true });
}

export function stone(source, bump = 0.8, decal = false) {
  const image = source.canvas ?? source;
  const map = new T.Texture(image);
  map.needsUpdate = true;
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 8;
  return pbr({ map, normalMap: relief(image, bump), vertexColors: !decal,
    ...(decal && { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }) }, 'inlay');
}

// Each world owns its material. The browser can keep the source painting
// in the sheet cache after the corresponding GPU textures are released.
export function paving(image, colour, bump = .72) {
  if (!image) return pbr({ color: colour }, 'stone');
  return stone(image, bump);
}

export function release(...mats) {
  for (const m of mats) {
    m.map?.dispose();
    m.normalMap?.dispose();
    m.dispose();
  }
}

export function medallion(w, p, mat, r, y = 0.021) {
  const m = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.set(p.x, y, p.z);
  m.receiveShadow = true;
  w.g.add(m);
  return m;
}

// Construct rings of vertices with independent edge colours. Keeping UVs
// in world space makes the texture continue across shared thresholds.
export function floor(w, p, mat, rings, tile, centre = 0) {
  const pos = [], rgb = [], uv = [], index = [];
  const vertex = (x, z, y, col) => {
    pos.push(x, y, z);
    rgb.push(...col);
    uv.push((x + p.x) / tile, -(z + p.z) / tile);
  };
  vertex(0, 0, centre, [1, 1, 1]);
  const n = rings[0].length;
  for (const [k, pts] of rings.entries()) {
    pts.forEach(([x, z, y, col], i) => {
      const a = 1 + k * n + i, b = 1 + k * n + (i + 1) % n;
      vertex(x, z, y, col);
      if (k) index.push(a - n, a, b, a - n, b, b - n);
      else index.push(0, a, b);
    });
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  const m = new T.Mesh(g, mat);
  m.receiveShadow = true;
  m.position.set(p.x, 0, p.z);
  w.g.add(m);
  return m;
}
