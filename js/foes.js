// The creatures of light: porcelain, gold leaf, something burning inside.
import { T, glowMat, charMat, outlineMat, part, Geo, TAU, sph, ico, cyl, cone, box, tor } from './gfx.js';
import { PORC, GOLD, HOT, ROBE, feather, face, memo } from './foeparts.js';
import { bossModel } from './bossmodel.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  DOWN = V(0, -1, 0);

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
  } else if (kind === 'hart') {
    const g = memo(kind, () => {
      const b = new Geo(),
        leg = new Geo(),
        l = new Geo(),
        h = new Geo();
      b.add(sph(0.45, 14), PORC, { p: [0, 1.2, 0], s: [0.82, 0.88, 1.75] })
        .add(sph(0.42, 12), [0xffe9d2, 0xffffff], { p: [0, 1.32, 0.55], s: [0.85, 1.05, 0.9] })
        .add(sph(0.2, 8), 0xffffff, { p: [0, 1.4, -0.8], s: [0.7, 1.2, 0.9] });
      for (let i = 0; i < 4; i++) b.add(tor(0.4, 0.02, 20), GOLD, { p: [0, 1.22, -0.42 + i * 0.25], s: [0.86, 0.95, 1] });
      b.add(cyl(0.17, 0.3, 0.85, 10), PORC, { p: [0, 1.75, 0.85], r: [0.55, 0, 0] });
      h.add(sph(0.2, 12), PORC, { p: [0, 0, 0.06], s: [0.8, 0.9, 1.25] }).add(cyl(0.08, 0.13, 0.32, 8), PORC, {
        p: [0, -0.06, 0.32],
        r: [1.4, 0, 0],
      });
      for (const s of [-1, 1]) {
        h.add(cone(0.06, 0.26, 5), PORC, { p: [s * 0.22, 0.1, -0.05], r: [0, 0, -s * 1.2] }).add(sph(0.035, 6), 0xd8313e, {
          p: [s * 0.145, 0.04, 0.17],
        });
        const an = (x0, y0, x1, y1, z0, z1, r) => {
          const A = V(x0 * s, y0, z0),
            B = V(x1 * s, y1, z1),
            d = B.clone().sub(A),
            e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())),
            c = A.add(B).multiplyScalar(0.5);
          h.add(cyl(r * 0.6, r, d.length() * 1.06, 6), GOLD, { p: [c.x, c.y, c.z], r: [e.x, e.y, e.z] });
        };
        an(0.08, 0.12, 0.3, 0.5, 0, -0.12, 0.04);
        an(0.3, 0.5, 0.42, 0.95, -0.12, -0.05, 0.035);
        an(0.42, 0.95, 0.3, 1.25, -0.05, 0.1, 0.028);
        an(0.3, 0.5, 0.12, 0.82, -0.12, 0.05, 0.026);
        an(0.38, 0.75, 0.68, 1.02, -0.08, -0.02, 0.026);
        an(0.41, 0.92, 0.66, 1.3, -0.05, -0.1, 0.022);
        l.add(sph(0.05, 6), 0xffd35c, { p: [s * 0.3, 1.27, 0.1] })
          .add(sph(0.045, 6), 0xffd35c, { p: [s * 0.68, 1.04, -0.02] })
          .add(sph(0.045, 6), 0xffd35c, { p: [s * 0.66, 1.32, -0.1] });
      }
      l.add(tor(0.55, 0.025, 28), 0xffc53d, { p: [0, 0.75, -0.25], r: [0.25, 0, 0] });
      leg.add(cyl(0.09, 0.055, 0.85, 7), PORC, { p: [0, -0.42, 0] }).add(cyl(0.05, 0.07, 0.16, 7), GOLD, { p: [0, -0.88, 0] });
      return { b, leg, h, l };
    });
    add(g.b);
    const h = new T.Group();
    h.position.set(0, 2.12, 1.08);
    body.add(h);
    add(g.h, h);
    lit(g.l, h);
    const L = [
      [-0.22, 0.55],
      [0.22, 0.55],
      [-0.22, -0.55],
      [0.22, -0.55],
    ].map(([x, z]) => {
      const q = add(g.leg);
      q.position.set(x, 0.97, z);
      return q;
    });
    M.h = 3;
    let ph = 0;
    M.update = (t, dt, mv) => {
      ph += dt * (4 + mv * 8);
      L.forEach((q, i) => {
        q.rotation.x = Math.sin(ph + (i % 3 ? Math.PI : 0)) * 0.55 * mv;
      });
      body.position.y = Math.abs(Math.sin(ph)) * 0.12 * mv;
      h.rotation.x = 0.1 + M.atk * 0.95 + Math.sin(t * 1.4) * 0.06;
      body.rotation.x = M.atk * 0.1;
    };
  } else if (kind === 'candle') {
    const g = memo(kind, () => {
      const b = new Geo(),
        l = new Geo();
      b.add(cone(0.66, 1.9, 14), [0xf0a7b4, 0xfff0ea], { p: [0, 0.98, 0] }).add(sph(0.3, 12), [0xf7d3cf, 0xffffff], {
        p: [0, 1.85, 0],
        s: [1.1, 0.75, 0.85],
      });
      face(b, 2.22, 0.06, 1.15);
      b.add(cone(0.36, 0.95, 12, true), [0xffffff, 0xffe3dc], { p: [0, 2.28, -0.1] });
      for (let i = -2; i < 3; i++) {
        const x = i * 0.24,
          y = 2.86 - Math.abs(i) * 0.1;
        b.add(cyl(0.05, 0.06, 0.26, 8), [0xffe9d8, 0xffffff], { p: [x, y, -0.05] }).add(cyl(0.085, 0.05, 0.06, 8), GOLD, { p: [x, y - 0.15, -0.05] });
        l.add(cone(0.05, 0.19, 6), 0xff9b2e, { p: [x, y + 0.23, -0.05] }).add(sph(0.045, 6), 0xfff0b0, { p: [x, y + 0.16, -0.05] });
      }
      b.add(tor(0.5, 0.03, 20, Math.PI), GOLD, { p: [0, 2.72, -0.05], r: [0, 0, Math.PI], s: [1, 0.5, 1] });
      for (const s of [-1, 1]) b.add(cyl(0.07, 0.12, 0.7, 8), [0xf7c5c5, 0xffffff], { p: [s * 0.36, 1.62, 0.25], r: [-1.1, 0, -s * 0.35] });
      b.add(sph(0.13, 10), GOLD, { p: [0, 1.5, 0.56] });
      l.add(sph(0.14, 10), 0xffc24a, { p: [0, 1.64, 0.58] });
      return { b, l };
    });
    add(g.b);
    const f = lit(g.l);
    M.h = 3.2;
    M.update = (t, dt, mv) => {
      body.position.y = 0.1 + Math.sin(t * 1.7) * 0.05;
      body.rotation.x = mv * 0.1 - M.atk * 0.2;
      f.scale.y = 1 + Math.sin(t * 17) * 0.012;
    };
  } else bossModel({ M, body, add, lit });
  M.free = () => {
    root.removeFromParent();
    mat.dispose();
    ol.dispose();
    glow.dispose();
    if (kind === 'boss') root.traverse((m) => m.geometry && m.geometry.dispose());
  };
  return M;
}

/* ---------- shattering: the same model, cut into pieces that remember where they belonged ---------- */
const broken = {};
export function shatterGeo(kind) {
  if (broken[kind]) return broken[kind];
  const m = foeModel(kind);
  m.update(0, 0, 0);
  const posed = m.bake?.(); // a skinned model hands over its own frozen shape
  m.root.updateMatrixWorld(true);
  const P = [],
    N = [],
    C = [],
    v = V(),
    n3 = new T.Matrix3();
  m.root.traverse((o) => {
    if (!o.isMesh || o.material.side === T.BackSide || !o.visible) return;
    const g = (posed?.get(o) || (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry)).attributes,
      k = o.material.isMeshBasicMaterial ? 2 : 1;
    n3.getNormalMatrix(o.matrixWorld);
    for (let i = 0; i < g.position.count; i++) {
      v.fromBufferAttribute(g.position, i).applyMatrix4(o.matrixWorld);
      P.push(v.x, v.y, v.z);
      v.fromBufferAttribute(g.normal, i).applyMatrix3(n3).normalize();
      N.push(v.x, v.y, v.z);
      C.push(g.color.getX(i) * k, g.color.getY(i) * k, g.color.getZ(i) * k);
    }
  });
  const tri = P.length / 9,
    cen = (i) => [0, 1, 2].map((a) => (P[i * 9 + a] + P[i * 9 + 3 + a] + P[i * 9 + 6 + a]) / 3),
    n = { wisp: 7, boss: 60 }[kind] || 22,
    S = [];
  for (let i = 0; i < n; i++) S.push(cen((Math.random() * tri) | 0));
  const own = [],
    sum = S.map(() => [0, 0, 0, 0]);
  for (let i = 0; i < tri; i++) {
    const c = cen(i);
    let b = 0,
      bd = 1e9;
    S.forEach((s, j) => {
      const d = (s[0] - c[0]) ** 2 + (s[1] - c[1]) ** 2 + (s[2] - c[2]) ** 2;
      if (d < bd) {
        bd = d;
        b = j;
      }
    });
    own.push(b);
    const q = sum[b];
    q[0] += c[0];
    q[1] += c[1];
    q[2] += c[2];
    q[3]++;
  }
  const R = S.map(() => [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random()]),
    ctr = [],
    rnd = [];
  for (let i = 0; i < tri; i++) {
    const q = sum[own[i]];
    for (let k = 0; k < 3; k++) {
      ctr.push(q[0] / q[3], q[1] / q[3], q[2] / q[3]);
      rnd.push(...R[own[i]]);
    }
  }
  const g = new T.BufferGeometry();
  for (const [k, a, s] of [
    ['position', P, 3],
    ['normal', N, 3],
    ['color', C, 3],
    ['ctr', ctr, 3],
    ['rnd', rnd, 4],
  ])
    g.setAttribute(k, new T.Float32BufferAttribute(a, s));
  g.userData.keep = 1;
  m.free();
  return (broken[kind] = g);
}
