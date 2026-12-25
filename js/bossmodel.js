// Aurelienne, the Kindly Light.
import { T, Geo, TAU, sph, ico, cyl, cone, box, tor } from './gfx.js';
import { PORC, GOLD, HOT, feather } from './foeparts.js';

export function bossModel({ M, body, add, lit }) {
  // Aurelienne: six wings, a bell of robes, a mask that will not survive the fight
  const b = new Geo(),
    l = new Geo(),
    mk = new Geo(),
    mk2 = new Geo(),
    eye = new Geo(),
    H1 = new Geo(),
    H2 = new Geo(),
    arm = (s) => {
      const g = new Geo();
      g.add(cyl(0.1, 0.15, 0.9, 9), PORC, { p: [s * 0.25, -0.35, 0.15], r: [-0.5, 0, s * 0.5] })
        .add(cyl(0.09, 0.1, 0.8, 9), PORC, { p: [s * 0.42, -0.6, 0.65], r: [-1.35, 0, -s * 0.1] })
        .add(tor(0.13, 0.035, 14), GOLD, { p: [s * 0.42, -0.6, 0.5] });
      for (let i = 0; i < 4; i++) g.add(cone(0.035, 0.3, 5), PORC, { p: [s * (0.34 + i * 0.05), -0.58, 1.16], r: [1.57, 0, 0] });
      return g;
    };
  const prof = [
    [0.02, 0],
    [1.55, 0.0],
    [1.4, 0.35],
    [1.05, 1],
    [0.7, 1.8],
    [0.42, 2.55],
    [0.5, 3],
    [0.44, 3.3],
    [0.14, 3.5],
    [0.12, 3.75],
  ].map((p) => new T.Vector2(...p));
  b.add(new T.LatheGeometry(prof, 28), [0xf2a594, 0xffffff]);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU;
    b.add(cone(0.3, 0.9, 5), i % 2 ? [0xffd9a0, 0xfff4da] : [0xf08e86, 0xffd9c8], {
      p: [Math.sin(a) * 1.32, 0.1, Math.cos(a) * 1.32],
      r: [Math.PI, a, 0],
      s: [1, 1, 0.35],
    });
  }
  b.add(tor(0.5, 0.06, 24), GOLD, { p: [0, 2.6, 0], r: [1.57, 0, 0] })
    .add(tor(0.95, 0.04, 30), GOLD, { p: [0, 1.25, 0], r: [1.57, 0, 0] })
    .add(box(0.34, 2.1, 0.06), GOLD, { p: [0, 1.55, 0.82], r: [-0.36, 0, 0] });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.3;
    b.add(cyl(0.04, 0.1, 1.5, 6), [0xffc95c, 0xfff0b8], {
      p: [Math.sin(a) * 0.25, 3.6, Math.cos(a) * 0.15 - 0.2],
      r: [Math.cos(a) * -0.3 + 0.12, 0, -Math.sin(a) * 0.35],
    });
  }
  b.add(sph(0.36, 14), [0xffc95c, 0xfff0b8], { p: [0, 4.12, -0.1] });
  l.add(ico(0.2, 1), HOT, { p: [0, 2.95, 0.4] });
  const half = (g, s) => {
    const h = new T.SphereGeometry(0.34, 14, 14, s > 0 ? -Math.PI / 2 + Math.PI / 2 : Math.PI / 2 + Math.PI / 2, Math.PI / 2);
    g.add(new T.SphereGeometry(0.34, 12, 14, s > 0 ? Math.PI / 2 : 0, Math.PI / 2), PORC, { s: [0.86, 1.16, 0.9] });
    h.dispose();
    g.add(box(0.13, 0.022, 0.04), 0x5a2a20, { p: [s * 0.13, 0.03, 0.28], r: [0, s * 0.4, -s * 0.15] })
      .add(box(0.02, 0.22, 0.03), 0xe9a93a, { p: [s * 0.15, -0.12, 0.26], r: [0, s * 0.4, 0] })
      .add(box(0.045, 0.022, 0.04), 0xd8576a, { p: [s * 0.022, -0.2, 0.285] });
  };
  half(mk, 1);
  half(mk2, -1);
  eye.add(sph(0.3, 16), [0xff7a1f, 0xffe38a]).add(sph(0.13, 12), 0x3a0712, { p: [0, 0, 0.24], s: [0.45, 1.5, 0.5] });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    eye.add(cone(0.06, i % 2 ? 0.35 : 0.55, 4), 0xffd35c, { p: [Math.sin(a) * 0.42, Math.cos(a) * 0.42, -0.02], r: [0, 0, -a] });
  }
  H1.add(tor(1.05, 0.05, 40), 0xffc53d);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    H1.add(cone(0.05, i % 2 ? 0.35 : 0.6, 4), 0xffdd7a, { p: [Math.sin(a) * 1.28, Math.cos(a) * 1.28, 0], r: [0, 0, -a] });
  }
  H2.add(tor(0.72, 0.035, 36), 0xfff0b0);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    H2.add(ico(0.08, 0), 0xffffff, { p: [Math.sin(a) * 0.72, Math.cos(a) * 0.72, 0] });
  }
  add(b.build());
  lit(l.build());
  const mR = add(mk.build()),
    mL = add(mk2.build()),
    E = lit(eye.build()),
    h1 = lit(H1.build()),
    h2 = lit(H2.build());
  for (const q of [mR, mL, E]) q.position.set(0, 4.08, 0.1);
  E.visible = false;
  E.scale.setScalar(0.9);
  h1.position.set(0, 4.3, -0.55);
  h2.position.set(0, 4.3, -0.5);
  const aL = add(arm(1).build()),
    aR = add(arm(-1).build());
  aL.position.set(0.42, 3.2, 0.1);
  aR.position.set(-0.42, 3.2, 0.1);
  const W = [];
  for (let i = 0; i < 3; i++)
    for (const s of [-1, 1]) {
      const g = feather(new Geo(), s, 9, [2.7, 3.5, 2.5][i]),
        q = add(g.build());
      q.position.set(s * 0.2, [2.2, 2.75, 3.1][i], -0.4 - i * 0.06);
      q.userData = { s, i };
      W.push(q);
    }
  M.h = 6;
  M.eye = E;
  M.broken = 0;
  M.arms = 0;
  M.update = (t, dt, mv) => {
    body.position.y = 0.35 + Math.sin(t * 1.3) * 0.15;
    h1.rotation.z = t * 0.35;
    h2.rotation.z = -t * 0.6;
    body.rotation.x = mv * 0.06;
    const k = M.atk;
    for (const q of W) {
      const { s, i } = q.userData;
      q.rotation.z = s * ([-0.75, -0.1, 0.62][i] + Math.sin(t * 1.6 + i) * 0.07 + k * 0.22);
      q.rotation.y = -s * (0.25 + Math.sin(t * 1.6 - i * 0.5) * 0.14 - k * 0.35);
    }
    aL.rotation.x = aR.rotation.x = -k * 1.5;
    aL.rotation.z = k * 0.5;
    aR.rotation.z = -k * 0.5;
    if (M.broken) {
      M.broken = Math.min(1, M.broken + dt * 1.6);
      const u = M.broken;
      mR.position.x = u * 1.6;
      mL.position.x = -u * 1.6;
      mR.position.y = mL.position.y = 4.08 + u * 0.7 - u * u * 5;
      mR.rotation.z = -u * 3;
      mL.rotation.z = u * 3;
      if (u >= 1) mR.visible = mL.visible = false;
      E.visible = true;
      E.scale.setScalar(0.95 + Math.sin(t * 6) * 0.07);
    }
  };
}
