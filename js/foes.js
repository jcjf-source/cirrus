// The creatures of light: porcelain, gold leaf, something burning inside.
import { T, glowMat, charMat, outlineMat, part, Geo, TAU, sph, ico, cyl, cone, box, tor } from './gfx.js';
import { PORC, GOLD, HOT, ROBE, feather, face, memo } from './foeparts.js';
import { bossModel } from './bossmodel.js';
import { hartModel, candleModel } from './beasts.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  _p = V();

export function foeModel(kind) {
  const mat = charMat(0xffe2a8, 0.45),
    ol = outlineMat(0x7a3d22, kind === 'boss' ? 0.022 : 0.026),
    glow = glowMat(),
    root = new T.Group(),
    body = new T.Group();
  root.add(body);
  const add = (g, parent = body, o = ol) => {
      const m = part(g, mat, o);
      parent.add(m);
      return m;
    },
    lit = (g, parent = body) => {
      const m = new T.Mesh(g, glow);
      parent.add(m);
      return m;
    };
  root.rotation.order = 'YXZ';
  const M = { root, body, mat, kind, atk: 0, h: 1.6 };
  if (kind === 'wisp') {
    const g = memo(kind, () => {
      const b = new Geo(),
        l = new Geo(),
        r = new Geo();
      l.add(sph(0.2, 12), [HOT, 0xfff3c4]);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        b.add(sph(0.3, 8), [0xffd3b0, 0xffffff], {
          p: [Math.sin(a) * 0.22, -0.08, Math.cos(a) * 0.22],
          s: [0.55, 1, 0.22],
          r: [Math.cos(a) * 0.7, a, -Math.sin(a) * 0.0],
        });
      }
      l.add(sph(0.07, 8), 0x7a1f1f, { p: [0, 0.03, 0.17], s: [0.6, 1.3, 0.6] });
      r.add(tor(0.42, 0.03, 24), GOLD, { r: [1.57, 0, 0] });
      return { b, l, r };
    });
    add(g.b);
    lit(g.l);
    const r = add(g.r, body, null);
    M.h = 1.3;
    M.update = (t, dt) => {
      body.position.y = 0.85 + Math.sin(t * 4) * 0.12;
      r.rotation.set(Math.sin(t * 2) * 0.5, t * 2, 0.3);
      body.scale.setScalar(1 + M.atk * 0.7);
    };
  } else if (kind === 'choir') {
    const g = memo(kind, () => {
      const b = new Geo(),
        w = new Geo(),
        w2 = new Geo(),
        l = new Geo();
      face(b, 0.62, 0.06, 1.25);
      b.add(sph(0.25, 12), [0xffcf6a, 0xfff0b8], { p: [0, 0.7, -0.05], s: [1, 0.95, 0.95] });
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU;
        b.add(sph(0.1, 7), 0xffe08a, { p: [Math.sin(a) * 0.21, 0.76 + Math.cos(a * 2) * 0.04, Math.cos(a) * 0.2 - 0.08] });
      }
      b.add(cone(0.3, 0.75, 10), ROBE, { p: [0, 0.08, 0] }).add(tor(0.2, 0.03, 16), GOLD, { p: [0, 0.32, 0], r: [1.57, 0, 0] });
      for (const s of [-1, 1])
        b.add(sph(0.08, 8), PORC, { p: [s * 0.17, 0.18, 0.24] }).add(cyl(0.05, 0.07, 0.3, 6), ROBE, {
          p: [s * 0.21, 0.24, 0.12],
          r: [-1, 0, s * 0.3],
        });
      b.add(box(0.36, 0.26, 0.05), [0xffffff, 0xfff3d0], { p: [0, 0.15, 0.34], r: [-0.6, 0, 0] });
      feather(w, 1, 5, 0.85);
      feather(w2, -1, 5, 0.85);
      l.add(tor(0.24, 0.03, 24), 0xffc53d, { p: [0, 1.06, -0.05], r: [1.4, 0, 0] });
      return { b, w, w2, l };
    });
    add(g.b);
    lit(g.l);
    const a = add(g.w),
      b = add(g.w2);
    a.position.set(0.1, 0.3, -0.18);
    b.position.set(-0.1, 0.3, -0.18);
    M.h = 2.1;
    M.update = (t) => {
      body.position.y = 0.75 + Math.sin(t * 2.6) * 0.1;
      const f = Math.sin(t * 13) * 0.5;
      a.rotation.y = f;
      b.rotation.y = -f;
      body.rotation.x = -M.atk * 0.35;
    };
  } else if (kind === 'votary') {
    const g = memo(kind, () => {
      const b = new Geo(),
        arm = new Geo(),
        l = new Geo();
      b.add(cone(0.62, 1.35, 12), ROBE, { p: [0, 0.72, 0] })
        .add(cyl(0.3, 0.24, 0.5, 12), GOLD, { p: [0, 1.38, 0], s: [1, 1, 0.8] })
        .add(sph(0.3, 12), PORC, { p: [0, 1.55, 0], s: [1.15, 0.7, 0.85] })
        .add(box(0.26, 1.15, 0.05), [0xe05a5a, 0xf7a08a], { p: [0, 0.75, 0.43], r: [-0.36, 0, 0] });
      for (let i = 0; i < 3; i++)
        for (const s of [-1, 1])
          b.add(sph(0.24 - i * 0.03, 10), i ? PORC : GOLD, {
            p: [s * (0.42 + i * 0.04), 1.62 - i * 0.1, 0],
            s: [1, 0.62, 1.05],
            r: [0, 0, -s * 0.4],
          });
      face(b, 1.95, 0.03, 1.1);
      b.add(sph(0.235, 12), GOLD, { p: [0, 2, -0.05], s: [1, 1.08, 1] });
      for (let i = -3; i < 4; i++)
        b.add(cone(0.035, 0.42, 5), GOLD, { p: [Math.sin(i * 0.38) * 0.32, 2.05 + Math.cos(i * 0.38) * 0.33, -0.1], r: [0, 0, -i * 0.38] });
      arm
        .add(cyl(0.085, 0.07, 0.62, 8), PORC, { p: [0.0, -0.05, 0.3], r: [1.4, 0, 0] })
        .add(cyl(0.035, 0.035, 2.5, 6), GOLD, { p: [0, -0.05, 0.85], r: [1.57, 0, 0] })
        .add(cone(0.17, 0.62, 4), [0xffd98a, 0xffffff], { p: [0, -0.05, 2.3], r: [1.57, 0, 0], s: [1, 1, 0.4] })
        .add(tor(0.2, 0.035, 16), GOLD, { p: [0, -0.05, 1.95] });
      l.add(ico(0.09, 0), HOT, { p: [0, 1.5, 0.27] });
      return { b, arm, l };
    });
    add(g.b);
    lit(g.l);
    const a = add(g.arm);
    a.position.set(-0.45, 1.5, 0);
    M.h = 2.6;
    M.update = (t, dt, mv) => {
      body.position.y = 0.08 + Math.sin(t * 2) * 0.04;
      body.rotation.x = mv * 0.13;
      const w = M.atk;
      a.rotation.y = w < 1 ? -w * 1.5 : 1.5;
      a.rotation.x = w < 1 ? -0.25 * w : 0.1;
      body.rotation.y = w < 1 ? -w * 0.5 : 0.5;
    };
  } else if (kind === 'hart') hartModel({ M, body, mat, ol, glow });
  else if (kind === 'candle') candleModel({ M, body, mat, ol, glow });
  else bossModel({ M, body, add, lit });
  M.free = () => {
    root.removeFromParent();
    mat.dispose();
    ol.dispose();
    glow.dispose();
    M.drop?.(); // bones
    if (kind === 'boss') root.traverse((m) => m.geometry && m.geometry.dispose());
  };
  return M;
}

/* ---------- shattering: the same model, cut into thick pieces that remember where they belonged ---------- */
const broken = {};
export function shatterGeo(kind) {
  if (broken[kind]) return broken[kind];
  const m = foeModel(kind);
  m.update(0, 0, 0);
  m.root.updateMatrixWorld(true);
  const P = [],
    N = [],
    C = [],
    v = V(),
    q = V(),
    n3 = new T.Matrix3(),
    white = new T.Color(1, 1, 1);
  m.root.traverse((o) => {
    if (!o.isMesh || !o.visible || o.material.side === T.BackSide || o.material.blending === T.AdditiveBlending) return;
    const g = o.geometry,
      { position, normal, color } = g.attributes,
      k = o.material.isMeshBasicMaterial ? 2 : 1,
      tint = color ? white : o.material.color || white,
      n = g.index ? g.index.count : position.count,
      // a mirrored part has its triangles inside out
      turn = o.matrixWorld.determinant() < 0 ? [0, 1, -1] : [0, 0, 0];
    n3.getNormalMatrix(o.matrixWorld);
    for (let j = 0; j < n; j++) {
      const w = j + turn[j % 3],
        i = g.index ? g.index.getX(w) : w;
      if (o.isSkinnedMesh) {
        // bend the normal with the bones: move the point and a point just above it
        o.getVertexPosition(i, v);
        q.fromBufferAttribute(normal, i).multiplyScalar(0.01).add(_p.fromBufferAttribute(position, i));
        o.applyBoneTransform(i, q).sub(v).applyMatrix3(n3).normalize();
      } else {
        v.fromBufferAttribute(position, i);
        q.fromBufferAttribute(normal, i).applyMatrix3(n3).normalize();
      }
      v.applyMatrix4(o.matrixWorld);
      P.push(v.x, v.y, v.z);
      N.push(q.x, q.y, q.z);
      C.push((color ? color.getX(i) : tint.r) * k, (color ? color.getY(i) : tint.g) * k, (color ? color.getZ(i) : tint.b) * k);
    }
  });
  const tri = P.length / 9,
    cen = new Float32Array(tri * 3),
    sum = new Float32Array(tri + 1);
  for (let i = 0; i < tri; i++) {
    const o = i * 9;
    for (let a = 0; a < 3; a++) cen[i * 3 + a] = (P[o + a] + P[o + 3 + a] + P[o + 6 + a]) / 3;
    v.set(P[o + 3] - P[o], P[o + 4] - P[o + 1], P[o + 5] - P[o + 2]);
    q.set(P[o + 6] - P[o], P[o + 7] - P[o + 1], P[o + 8] - P[o + 2]);
    sum[i + 1] = sum[i] + v.cross(q).length();
  }
  // seeds: spread over the surface by area, each the loneliest of a few tries, so pieces come out even and chunky
  const n = { wisp: 7, boss: 60, hart: 28 }[kind] || 20,
    S = [],
    far = (i, s) => (cen[s * 3] - cen[i * 3]) ** 2 + (cen[s * 3 + 1] - cen[i * 3 + 1]) ** 2 + (cen[s * 3 + 2] - cen[i * 3 + 2]) ** 2;
  while (S.length < n) {
    let best = 0,
      bd = -1;
    for (let k = 0; k < 5; k++) {
      const r = Math.random() * sum[tri];
      let lo = 0,
        hi = tri - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (sum[mid + 1] < r) lo = mid + 1;
        else hi = mid;
      }
      let d = 1e9;
      for (const s of S) d = Math.min(d, far(lo, s));
      if (d > bd) {
        bd = d;
        best = lo;
      }
    }
    S.push(best);
  }
  const own = new Uint8Array(tri),
    mid = S.map(() => [0, 0, 0, 0]);
  for (let i = 0; i < tri; i++) {
    let bd = 1e9;
    for (let j = 0; j < n; j++) {
      const d = far(i, S[j]);
      if (d < bd) {
        bd = d;
        own[i] = j;
      }
    }
    const c = mid[own[i]];
    for (let a = 0; a < 3; a++) c[a] += cen[i * 3 + a];
    c[3]++;
  }
  for (const c of mid) for (let a = 0; a < 3; a++) c[a] /= c[3] || 1;
  // the broken edge of a piece: every side it does not share with itself is given depth, still hot from inside
  const ids = new Map(),
    id = new Uint32Array(tri * 3),
    edges = new Map(),
    pair = (a, b, s) => (a < b ? a * 65536 + b : b * 65536 + a) * 64 + s;
  for (let i = 0; i < tri * 3; i++) {
    const k = `${Math.round(P[i * 3] * 500)},${Math.round(P[i * 3 + 1] * 500)},${Math.round(P[i * 3 + 2] * 500)}`;
    let u = ids.get(k);
    if (u === undefined) ids.set(k, (u = ids.size));
    id[i] = u;
  }
  for (let i = 0; i < tri * 3; i++) {
    const k = pair(id[i], id[i % 3 === 2 ? i - 2 : i + 1], own[(i / 3) | 0]);
    edges.set(k, (edges.get(k) || 0) + 1);
  }
  const O = [];
  for (let i = 0; i < tri; i++) O.push(own[i], own[i], own[i]);
  const fine = kind === 'boss' ? 0.012 : 0.0009,
    deep = kind === 'boss' ? 0.2 : kind === 'wisp' ? 0.07 : 0.1,
    HOT_IN = [1.15, 0.42, 0.16],
    HOT_OUT = [0.98, 0.72, 0.5],
    a = V(),
    b = V(),
    c = V(),
    d = V(),
    f = V(),
    inward = (out, i, s) => {
      const m = mid[s];
      return out
        .set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])
        .addScaledVector(_p.set(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]), -deep)
        .lerp(_p.set(m[0], m[1], m[2]), 0.12);
    };
  for (let i = 0; i < tri * 3; i++) {
    const s = own[(i / 3) | 0],
      j = i % 3 === 2 ? i - 2 : i + 1;
    if (edges.get(pair(id[i], id[j], s)) !== 1 || id[i] === id[j]) continue;
    a.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
    b.set(P[j * 3], P[j * 3 + 1], P[j * 3 + 2]);
    if (a.distanceToSquared(b) < fine) continue; // too short to see
    inward(c, i, s);
    inward(d, j, s);
    f.subVectors(c, a).cross(_p.subVectors(b, a)).normalize();
    for (const [w, hot] of [
      [a, 0],
      [c, 1],
      [b, 0],
      [b, 0],
      [c, 1],
      [d, 1],
    ]) {
      P.push(w.x, w.y, w.z);
      N.push(f.x, f.y, f.z);
      C.push(...(hot ? HOT_IN : HOT_OUT));
      O.push(s);
    }
  }
  const R = S.map(() => [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random()]),
    ctr = [],
    rnd = [];
  for (const s of O) {
    ctr.push(mid[s][0], mid[s][1], mid[s][2]);
    rnd.push(R[s][0], R[s][1], R[s][2], R[s][3]);
  }
  const g = new T.BufferGeometry();
  for (const [k, l, s] of [
    ['position', P, 3],
    ['normal', N, 3],
    ['color', C, 3],
    ['ctr', ctr, 3],
    ['rnd', rnd, 4],
  ])
    g.setAttribute(k, new T.Float32BufferAttribute(l, s));
  g.userData.keep = 1;
  m.free();
  return (broken[kind] = g);
}
