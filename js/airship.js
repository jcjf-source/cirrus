// The Unlit: the player's ship and only home. Bow toward -z, deck at 0.85, the figurehead looks where you are going.
import { T, TAU, lerp, sph, cyl, box, tor } from './gfx.js';
import { Kit, C, propMat, roof, silkLantern, ribbon, statue, place, post } from './props.js';

const sheet = (nu, nv, f) => {
  const g = new T.PlaneGeometry(1, 1, nu, nv),
    P = g.attributes.position;
  for (let i = 0; i < P.count; i++) P.setXYZ(i, ...f(P.getX(i) + 0.5, P.getY(i) + 0.5));
  g.computeVertexNormals();
  return g;
};
const SILK = [0x46349a, 0x8f78ea];

/* ---------- hull ---------- */
const Z0 = -5.6,
  Z1 = 5.0,
  bowK = (z) => Math.max(0, -z - 1.2) / 4.4,
  sternK = (z) => Math.max(0, z - 2) / 3,
  // half breadth, sheer height and keel depth along the ship
  wide = (z) => 1.72 * Math.sqrt(Math.max(0.0, 1 - bowK(z) ** 2.4)) * (1 - 0.32 * sternK(z) ** 2) + 0.05,
  sheer = (z) => 1.02 + bowK(z) ** 2 * 1.05 + sternK(z) ** 2 * 0.75,
  keel = (z) => -1.15 + bowK(z) ** 3 * 2.0 + sternK(z) ** 2 * 1.1;
const skin = (z, t) => {
  // t 0 keel .. 1 rail
  const a = Math.pow(t, 0.85) * Math.PI * 0.5;
  return [wide(z) * Math.pow(Math.sin(a), 0.62) * (0.94 + 0.09 * t), lerp(keel(z), sheer(z), 1 - Math.pow(Math.cos(a), 1.25))];
};
function hull(S) {
  for (const s of [-1, 1]) {
    // below the wale, bare tarred planks; above it, lacquer with a tide of gold
    for (const [t0, t1, col, tex, nv] of [
      [0, 0.62, [0x18113a, 0x35286f], ['plank', 3], 4],
      [0.62, 1, [0xb9aae0, 0xffffff], ['lac', 2], 2],
    ])
      S.add(
        sheet(18, nv, (u, v) => {
          const z = lerp(Z0, Z1, s > 0 ? 1 - u : u),
            q = skin(z, lerp(t0, t1, v));
          return [s * q[0], q[1], z];
        }),
        col,
        { tex },
      );
    // bulwark seen from the deck
    S.add(
      sheet(14, 1, (u, v) => {
        const z = lerp(Z0 + 0.4, Z1, s > 0 ? u : 1 - u),
          q = skin(z, 1);
        return [s * (q[0] - 0.09), v ? q[1] : 0.7, z];
      }),
      [0x3a2a6c, 0x6b52b4],
      { tex: ['plank', 3] },
    );
    for (const [t, r, col] of [
      [1, 0.075, C.gold],
      [0.62, 0.05, C.gold],
      [0.36, 0.03, [0x51409a, 0x6b55b8]],
    ]) {
      const c = new T.CatmullRomCurve3(
        Array.from({ length: 9 }, (_, i) => {
          const z = lerp(Z0 + 0.02, Z1, i / 8),
            q = skin(z, t);
          return new T.Vector3(s * (q[0] + 0.01), q[1], z);
        }),
      );
      S.add(new T.TubeGeometry(c, 16, r, 4), col);
    }
  }
  // stem, sternpost and transom
  S.add(
    new T.TubeGeometry(
      new T.CatmullRomCurve3([
        new T.Vector3(0, -1.18, -1.4),
        new T.Vector3(0, -0.75, -3.4),
        new T.Vector3(0, 0.45, -5.1),
        new T.Vector3(0, 1.75, -5.72),
      ]),
      10,
      0.11,
      5,
    ),
    C.gold,
  );
  S.add(
    sheet(6, 4, (u, v) => {
      const q = skin(Z1, v);
      return [(u * 2 - 1) * q[0], q[1], Z1 + 0.02];
    }),
    [0x9a8cd0, 0xffffff],
    { tex: ['lac', 0.5] },
  );
  S.add(
    sheet(2, 14, (u, v) => {
      const z = lerp(Z1, Z0 + 0.5, v);
      return [(u * 2 - 1) * (skin(z, 0.98)[0] - 0.05), 0.8 + Math.max(0, bowK(z) - 0.4) * 0.5, z];
    }),
    [0xc7a6c4, 0xc7a6c4],
    { tex: ['plank', 1] },
  );
}
/* ---------- deck and castle ---------- */
function deck(S, G) {
  // the captain's cabin under its own little palace roof
  const y = 0.8;
  S.add(box(2.3, 1.3, 1.9), C.red, { p: [0, y + 0.65, 3.35] });
  for (const [x, z, ry, w] of [
    [0, 2.38, Math.PI, 1.9],
    [0, 4.32, 0, 1.9],
    [1.17, 3.35, Math.PI / 2, 1.6],
    [-1.17, 3.35, -Math.PI / 2, 1.6],
  ])
    G.add(new T.PlaneGeometry(w, 0.7), [0xffb765, 0xffe6a8], { p: [x, y + 0.72, z], r: [0, ry, 0] });
  for (const [x, z, ry, w] of [
    [0, 2.35, 0, 2],
    [0, 4.35, 0, 2],
    [1.2, 3.35, Math.PI / 2, 1.6],
    [-1.2, 3.35, Math.PI / 2, 1.6],
  ]) {
    const n = w > 1.8 ? 7 : 5;
    for (let i = 0; i <= n; i++) {
      const d = (i / n - 0.5) * w;
      S.add(box(0.05, 0.8, 0.05), 0x5c1f3c, { p: [x + Math.cos(ry) * d, y + 0.72, z - Math.sin(ry) * d] });
    }
    for (const h of [0.34, 0.6, 1.1]) S.add(box(w, 0.05, 0.06), 0x5c1f3c, { p: [x, y + h, z], r: [0, ry, 0] });
  }
  const top = new Kit();
  for (const x of [-1.12, 1.12]) for (const z of [-0.9, 0.9]) post(top, x, z, 1.42, 0.09);
  for (const z of [-0.93, 0.93]) top.add(box(2.5, 0.16, 0.1), 0xffffff, { p: [0, 1.28, z], tex: ['dan', 0.75] });
  roof(top, 3.5, 3.1, 1.4, { rise: 0.95, lift: 0.34, ridge: 1.7, nu: 6, nv: 3 });
  S.put(top, place(0, y, 3.35));
  // hatch, chests, coiled rope, and someone's helmet
  S.add(box(1.2, 0.16, 1.2), C.wood, { p: [0, y + 0.08, -0.6], tex: ['plank', 0.4] }).add(box(1.0, 0.05, 1.0), [0x2a1d50, 0x2a1d50], {
    p: [0, y + 0.17, -0.6],
  });
  for (let i = 0; i < 4; i++) S.add(box(1.0, 0.05, 0.05), C.gold, { p: [0, y + 0.21, -1.0 + i * 0.27] });
  for (const [x, z] of [
    [-0.95, 0.9],
    [0.9, -2.3],
  ])
    for (let i = 0; i < 3; i++)
      S.add(tor(0.26 - i * 0.03, 0.05, 10), [0xb48a58, 0xe6c795], { p: [x, y + 0.06 + i * 0.08, z], r: [Math.PI / 2, 0, 0] });
  for (const [x, z, s] of [
    [1.0, 1.2, 1],
    [1.05, 0.55, 0.8],
    [-1.05, -2.0, 0.9],
  ])
    S.add(cyl(0.24 * s, 0.2 * s, 0.3 * s, 9), C.wood, { p: [x, y + 0.45 * s, z], tex: ['plank', 1] })
      .add(cyl(0.2 * s, 0.24 * s, 0.3 * s, 9, true), C.wood, { p: [x, y + 0.15 * s, z], tex: ['plank', 1] })
      .add(cyl(0.255 * s, 0.255 * s, 0.05 * s, 9, true), C.gold, { p: [x, y + 0.3 * s, z] });
  // the wheel, before the cabin door
  S.add(cyl(0.08, 0.14, 0.7, 6), C.gold, { p: [0, y + 0.35, 1.7] }).add(tor(0.36, 0.04, 14), C.wood, { p: [0, y + 0.95, 1.62] });
  for (let i = 0; i < 4; i++) S.add(box(0.04, 1.0, 0.04), C.gold, { p: [0, y + 0.95, 1.62], r: [0, 0, (i / 4) * Math.PI] });
  // ports along the wale
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const z = -2.4 + i * 1.35,
        q = skin(z, 0.8);
      S.add(tor(0.15, 0.035, 10), C.gold, { p: [s * (q[0] + 0.02), q[1] - 0.02, z], r: [0, Math.PI / 2, 0] });
      G.add(new T.CircleGeometry(0.13, 8), [0xffa95a, 0xffe6a8], { p: [s * (q[0] + 0.035), q[1] - 0.02, z], r: [0, (s * Math.PI) / 2, 0] });
    }
}
/* ---------- the balloon ---------- */
const BY = 6.35,
  BL = 6.2;
// profile: blunt at the bow, drawn out toward the tail. t 0 bow .. 1 tail
const girth = (t) => 2.3 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.82)), 0.6);
const along = (t) => lerp(-BL, BL, t);
function balloon(S, G) {
  const n = 14,
    sub = 3,
    rows = 14,
    pt = (t, a, k = 0) => {
      // silk pulled in at every seam
      const g = girth(t),
        bulge = 1 + 0.05 * Math.abs(Math.sin((a * n) / 2)) + k;
      return [Math.sin(a) * g * bulge, BY + Math.cos(a) * g * bulge * 0.92, along(t)];
    };
  for (let i = 0; i < n; i++) {
    const col = i % 2 ? SILK : [0x32246f, 0x6a55c6];
    S.add(
      sheet(sub, rows, (u, v) => pt(1 - v, ((i + u) / n) * TAU)),
      // darker below, as cloth is
      col,
      {},
    );
  }
  // colour by height rather than by panel
  const lo = new T.Color(0x2a1c66),
    base = S.n - n * (sub + 1) * (rows + 1),
    c = new T.Color();
  for (let i = base; i < S.n; i++) {
    const h = (S.pos[i * 3 + 1] - BY) / 2.2,
      k = Math.min(1, Math.max(0, 0.5 + h * 0.62)),
      odd = (((i - base) / ((sub + 1) * (rows + 1))) | 0) % 2;
    c.copy(lo).lerp(c2.set(odd ? 0xb09cff : 0x6a50d0), 0.18 + k * 0.82);
    S.col[i * 3] = c.r;
    S.col[i * 3 + 1] = c.g;
    S.col[i * 3 + 2] = c.b;
  }
  // stitches, long and white, down the seams nobody trusts
  for (let i = 0; i < n; i += 2)
    for (let j = 0; j < 11; j++) {
      const t = 0.14 + j * 0.07,
        a = (i / n) * TAU,
        q = pt(t, a, 0.012);
      if (Math.cos(a) < -0.6) continue;
      S.add(box(0.26, 0.03, 0.05), 0xe9dcff, { p: q, r: [0, j % 2 ? 0.35 : -0.35, -a] });
    }
  for (const [t, r] of [
    [0.16, 0.055],
    [0.4, 0.045],
    [0.62, 0.045],
    [0.84, 0.055],
  ]) {
    const g = girth(t) * 1.045;
    S.add(tor(1, 0.022 * (r / 0.045), 28), C.gold, { p: [0, BY, along(t)], s: [g, g * 0.92, 2] });
  }
  // nose cap with its spike
  S.add(
    new T.LatheGeometry(
      [
        new T.Vector2(0.92, 0),
        new T.Vector2(0.72, 0.26),
        new T.Vector2(0.34, 0.5),
        new T.Vector2(0.12, 0.66),
        new T.Vector2(0.1, 1.1),
        new T.Vector2(0, 1.7),
      ],
      14,
    ),
    C.gold,
    {
      p: [0, BY, -BL + 0.42],
      r: [-Math.PI / 2, 0, 0],
    },
  );
  // battened tail fins, like the wings of something that hunts at night
  for (const a of [0, Math.PI / 2, -Math.PI / 2]) {
    const F = new Kit(),
      tip = (u) => [0.15 + u * 2.15, 0],
      edge = [
        [0, -1.5, 1.0],
        [0.33, -0.9, 1.35],
        [0.66, -0.1, 1.45],
        [1, 0.75, 1.25],
      ];
    for (let i = 0; i < 3; i++) {
      const [u0, a0, b0] = edge[i],
        [u1, a1, b1] = edge[i + 1];
      F.add(
        sheet(3, 2, (u, v) => {
          const k = lerp(u0, u1, v),
            front = lerp(a0, a1, v),
            back = lerp(b0, b1, v) + Math.sin(v * Math.PI) * -0.18;
          return [0.05 * Math.sin(u * Math.PI), tip(k)[0], lerp(front, back, u)];
        }),
        i % 2 ? [0x8d72ea, 0xb9a4ff] : [0x5a45b8, 0x8d72ea],
        { two: true },
      );
    }
    for (const [u, f, b] of edge) F.add(cyl(0.035, 0.035, b - f + 0.2, 5), C.gold, { p: [0, tip(u)[0], (f + b) / 2], r: [Math.PI / 2, 0, 0] });
    const m = new T.Matrix4().makeRotationZ(-a).setPosition(Math.sin(a) * 1.25, BY + Math.cos(a) * 1.15, 4.6);
    S.put(F, m);
  }
  // the moon crest, thin as a smile
  for (const q of [-1, 1]) {
    // everything here is laid onto the silk: x runs along the ship, y up its side
    const lay = (x, y) => {
        const t = (x - 0.5 + BL) / (2 * BL),
          r = girth(t) * 1.085,
          a = Math.PI / 2 - 0.12 - y / 2.3;
        return [q * Math.sin(a) * r, BY + Math.cos(a) * r * 0.92, along(t)];
      },
      crescent = () =>
        sheet(3, 18, (u, v) => {
          const a = lerp(0.72, TAU - 0.72, v),
            w = Math.sin(v * Math.PI) ** 0.8 * 0.56 + 0.02,
            r = 1.2 - u * w;
          return lay(Math.cos(a) * r, Math.sin(a) * r);
        });
    G.add(crescent(), [0xffd890, 0xfff6ea], { two: true });
    for (let i = 0; i < 3; i++) {
      const [X, Y, r] = [
        [0.75, 0.5, 0.2],
        [1.25, -0.05, 0.14],
        [0.6, -0.4, 0.1],
      ][i];
      G.add(
        sheet(1, 1, (u, v) => lay(X + (u - v) * r, Y + (u + v - 1) * r)),
        0xfff0d0,
        { two: true },
      );
    }
  }
}
const c2 = new T.Color();
/* ---------- rigging, sails, lamps ---------- */
function rigging(S, G) {
  const line = (a, b, r = 0.022, col = 0xd9c4ee) => {
    const A = new T.Vector3(...a),
      B = new T.Vector3(...b),
      d = B.clone().sub(A),
      g = cyl(r, r, d.length(), 3, true);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()));
    S.add(g, col, { p: A.add(B).multiplyScalar(0.5).toArray() });
  };
  for (const s of [-1, 1]) {
    for (const [z, t] of [
      [-3.9, 0.16],
      [-2.2, 0.4],
      [-0.2, 0.4],
      [0.6, 0.62],
      [2.3, 0.62],
      [4.4, 0.84],
    ]) {
      const q = skin(z, 1),
        g = girth(t) * 1.04;
      line([s * q[0], q[1], z], [s * g * 0.86, BY - g * 0.5, along(t)], 0.026);
    }
    // ratlines on the middle pair
    for (let i = 1; i < 6; i++) {
      const k = i / 7,
        a = skin(-0.2, 1),
        g = girth(0.4) * 1.04,
        h = girth(0.62) * 1.04;
      line(
        [lerp(s * a[0], s * g * 0.86, k), lerp(a[1], BY - g * 0.5, k), lerp(-0.2, along(0.4), k)],
        [lerp(s * a[0], s * h * 0.86, k), lerp(a[1], BY - h * 0.5, k), lerp(0.6, along(0.62), k)],
        0.014,
      );
    }
    // side sails: three battened leaves that open like a fan
    const F = new Kit();
    for (let i = 0; i < 4; i++) {
      const a0 = -0.62 + i * 0.36,
        a1 = a0 + 0.36,
        L = [2.7, 3.35, 3.5, 3.1, 2.3];
      F.add(
        sheet(4, 2, (u, v) => {
          const a = lerp(a0, a1, v),
            l = lerp(L[i], L[i + 1], v) * (1 - 0.1 * Math.sin(v * Math.PI)) * u;
          return [Math.cos(a) * l, Math.sin(v * Math.PI) * 0.12 * u - u * u * 0.3, Math.sin(a) * l];
        }),
        i % 2 ? [0xb9a4ff, 0x8469e0] : [0xd9ccff, 0xa48cf2],
        { two: true, sway: 0.05 },
      );
    }
    for (let i = 0; i <= 4; i++) {
      const a = -0.62 + i * 0.36,
        L = [2.7, 3.35, 3.5, 3.1, 2.3][i] + 0.12;
      F.add(cyl(0.022, 0.04, L, 4), C.gold, {
        p: [(Math.cos(a) * L) / 2, -0.12, (Math.sin(a) * L) / 2],
        r: [0, -a, Math.PI / 2 - 0.0],
        s: [1, -1, 1],
      });
    }
    S.put(F, new T.Matrix4().makeScale(s, 1, 1).multiply(place(1.55, 1.05, 1.5, 0, 1, 0, 0.42)));
    S.add(sph(0.16, 8), C.gold, { p: [s * 1.6, 1.05, 1.5] });
    // lamps on hooks
    for (const z of [-3.3, -1.3, 1.5]) {
      const q = skin(z, 1);
      S.add(cyl(0.025, 0.035, 0.75, 4), C.gold, { p: [s * (q[0] + 0.05), q[1] + 0.35, z] }).add(box(0.34, 0.035, 0.035), C.gold, {
        p: [s * (q[0] + 0.2), q[1] + 0.7, z],
      });
      silkLantern(S, G, s * (q[0] + 0.35), q[1] + 0.36, z, 0.55, 0xffc070);
    }
  }
  // stern lamps and streamers
  for (const x of [-0.8, 0.8]) silkLantern(S, G, x, 1.75, 5.05, 0.6, 0xff9fb4);
  for (let i = 0; i < 5; i++) ribbon(S, (i - 2) * 0.5, BY - 1.55, 4.9, 0.3 * i, 1.5 - Math.abs(i - 2) * 0.2, i % 2 ? 0xf2b23e : 0x8f78ea, 0.2);
  // bowsprit and the pearl it chases
  for (const s of [-1, 1]) line([s * 0.35, 2.0, -5.3], [s * 0.5, BY - 0.7, -BL + 0.5], 0.022);
}
function rudderAndShaft(S) {
  S.add(cyl(0.14, 0.2, 0.8, 8), C.gold, { p: [0, 0.45, 5.2], r: [Math.PI / 2, 0, 0] });
  for (const a of [0.8, -0.8]) S.add(box(0.09, 1.5, 0.12), C.gold, { p: [Math.sin(a) * 0.7, 0.45 + Math.cos(a) * 0.7, 5.15], r: [0, 0, -a] });
  S.add(tor(1.42, 0.07, 26), C.gold, { p: [0, 0.45, 5.5] });
}

export function airship(_mat, glow) {
  const S = new Kit(),
    G = new Kit(),
    g = new T.Group();
  hull(S);
  deck(S, G);
  balloon(S, G);
  rigging(S, G);
  rudderAndShaft(S);
  statue(S, 'dragon', place(0, 2.0, -5.75, Math.PI, 1.5));
  G.add(sph(0.2, 10), 0xfff2d8, { p: [0, 3.0, -6.6] });
  const m = new T.Mesh(S.build(), propMat());
  m.castShadow = true;
  g.add(m, new T.Mesh(G.build(), glow));
  // four long leaves, each with its own twist
  const pr = new Kit();
  pr.add(sph(0.2, 8), C.gold, { s: [1, 1, 1.5] });
  for (let i = 0; i < 4; i++)
    pr.add(
      sheet(2, 4, (u, v) => {
        const w = 0.32 * Math.sin(Math.PI * (0.16 + v * 0.78)),
          tw = 0.95 - v * 0.55;
        return [(u - 0.5) * 2 * w * Math.cos(tw), 0.12 + v * 1.18, (u - 0.5) * 2 * w * Math.sin(tw)];
      }),
      [0x5a45b8, 0xffd98a],
      { r: [0, 0, (i * Math.PI) / 2], two: true },
    );
  const prop = new T.Mesh(pr.build(), propMat());
  prop.position.set(0, 0.45, 5.62);
  g.add(prop);
  g.userData.prop = prop;
  return g;
}
