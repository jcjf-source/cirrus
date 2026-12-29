// Small fittings for the heroes' equipment. Work in the local frame of a
// joint, then take it back to the skeleton's rest frame before merging.
import { T, Geo, box, cyl, sph, tor } from './gfx.js';
import { BONES, FRAMES } from './herorig.js';

export const ink = 0x100f19, leather = 0x492c25, gilt = 0xddab55, rim = 0xffdb91, bone = 0xffedc5;
const V = a => new T.Vector3(...a);
const yAxis = new T.Vector3(0,1,0);

// A succession of elliptical cross sections, specified bottom to top.
// Each row has height, horizontal radius, depth, centre z and centre x.
export function contour(rows, n = 16, bend) {
  const points = [], faces = [];
  for (const [j, [y, x, z, dz = 0, dx = 0]] of rows.entries()) {
    for (let i = 0; i < n; i++) {
      const t = i / n * 2 * Math.PI;
      const p = [dx + Math.sin(t)*x, y, dz + Math.cos(t)*z];
      if (bend) bend(p, t, j);
      points.push(...p);
      if (j) {
        const k = j*n + i, l = j*n + (i+1)%n;
        faces.push(k-n,l-n,k, k,l-n,l);
      }
    }
  }
  const o = n * (rows.length-1);
  for (let i = 1; i < n-1; i++) faces.push(0,i+1,i, o,o+i,o+i+1);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  g.setIndex(faces);
  g.computeVertexNormals();
  return g;
}

export class Chasing extends Geo {
  finish = [];
  shape(geometry, c, options, metal = 0) {
    this.add(geometry, c, options);
    for (let i = this.finish.length; i < this.pos.length / 3; i++) this.finish.push(metal);
    return this;
  }
  ball(p, s, c, r, metal = 0, d = 10) { return this.shape(sph(1, d), c, { p, s, r }, metal); }
  plate(p, s, c, r, metal = 1) { return this.shape(box(...s), c, { p, r }, metal); }
  tube(p, radius, tube, c, r = [0,0,0], metal = 1, n = 16) {
    return this.shape(tor(radius, tube, n), c, { p, r }, metal);
  }
  stick(a, b, radius, c, end = radius, metal = 1, n = 7) {
    const A = V(a), B = V(b), d = B.clone().sub(A);
    if (d.lengthSq() < 1e-9) return this;
    const g = cyl(end, radius, d.length(), n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(yAxis, d.normalize()));
    return this.shape(g, c, {p:A.lerp(B,.5).toArray()}, metal);
  }
  seam(points, width, c, metal = 1, n = 0) {
    const path = new T.CatmullRomCurve3(points.map(V), false, 'centripetal');
    return this.shape(new T.TubeGeometry(path, n || points.length * 2, width, 5), c, {}, metal);
  }
  wrap(y, height, rx, rz, c, metal = 1, dz = 0, taper = 0) {
    return this.shape(cyl(1+taper,1,height,16), c, {p:[0,y,dz],s:[rx,1,rz]}, metal);
  }
  // A pointed vane with a lifted central rib and tapering edges. The
  // shoulder feathers, tails and chased wings on a bow use the same cut.
  plume(a, b, width, depth, c, metal = 0, roll = 0) {
    const A = V(a), B = V(b), dir = B.clone().sub(A), l = dir.length();
    const q = new T.Quaternion().setFromUnitVectors(yAxis, dir.normalize());
    q.multiply(new T.Quaternion().setFromAxisAngle(yAxis, roll));
    const g = contour([[0,.24*width,depth*.35],[l*.27,width,depth],[l*.68,width*.8,depth*.72],[l,.001,.001]], 4);
    g.applyQuaternion(q);
    return this.shape(g, c, {p:a,flat:true}, metal);
  }
}

// Use the same patina, engraved trim, wetness and contact lighting shaders as
// a piece of fitted armour. No painting coordinates for plain dyed surfaces.
export function finishGeometry(g, metal) {
  const count = g.attributes.position.count;
  const mark = new Uint8Array(count * 3);
  for (let i = 0; i < count; i++) mark[3*i+2] = Math.round((metal[i] || 0) * 255);
  g.setAttribute('mark', new T.BufferAttribute(mark,3,true));
  g.setAttribute('wear', new T.BufferAttribute(new Uint8Array(count),1,true));
  return g;
}

// Merge rigid fittings in bind space. Even a row of individual links or
// pleats on a sleeve still costs one skinned draw for the whole outfit.
export function jointGeometry(look, sculpt, fitting = false) {
  const geo = new Geo(), finish = [], bones = [], tiers = [], parts = [];
  sculpt((name, slot) => {
    const part = new Chasing();
    const id = BONES[name];
    slot ??= name === 'head' ? 'helm' : id < 3 ? 'chest' : id < 11 ? 'gloves' : 'boots';
    parts.push({ id, part, tier: look[slot] ?? 0 });
    return part;
  });
  for (const { id, part, tier } of parts) {
    const f = FRAMES[id];
    geo.merge(part, new T.Matrix4().makeBasis(V(f.x), V(f.y), V(f.z)).setPosition(...f.o));
    for (const metal of part.finish) {
      bones.push(id, 0, 0, 0);
      finish.push(metal);
      if (fitting) tiers.push(tier);
    }
  }
  const g = finishGeometry(geo.build(), finish);
  const weights = new Uint8Array(bones.length);
  for (let i = 0; i < bones.length; i += 4) weights[i] = 255;
  g.setAttribute('skinIndex', new T.Uint8BufferAttribute(bones, 4));
  g.setAttribute('skinWeight', new T.BufferAttribute(weights, 4, true));
  if (fitting) g.setAttribute('finishTier', new T.Uint8BufferAttribute(tiers, 1));
  return g;
}

export function harness(h, look, sculpt) {
  const g = jointGeometry(look, sculpt, h.fitting);
  const { body, far, glow } = h.skins;
  if (far.geometry !== body.geometry) far.geometry.dispose();
  body.geometry.dispose();
  body.geometry = far.geometry = g;
  glow.visible = false;
  h.trails = [];
}
