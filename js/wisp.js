// The Lumen Wisp: how it hangs in the air, beats its wings and lets go. Its shape is laid out in tools/wisp.mjs.
import { T, Geo, clamp, damp, ico } from './gfx.js';
import { unpack } from './mesh.js';
import wisp from './mesh/wisp.js';

const { sin, cos } = Math,
  ease = (t) => t * t * (3 - 2 * t),
  part01 = (v, a, b) => ease(clamp((v - a) / (b - a), 0, 1));
let made; // the flame, shared by them all
// Reads the fight from M.atk: when a wind-up lets go, M.strike jumps to 1 and fades, and M.since counts the seconds.
// M.calm rises to 1 when nothing has happened for a while.
function mood(M, dt, mv, fade) {
  const a = M.atk;
  if (a >= 1 || (a > 0 && a < M.was && M.was > 0.82)) {
    if (!M.hot) ((M.strike = 1), (M.since = 0));
    M.hot = true;
  } else {
    M.strike = Math.max(0, M.strike - dt / fade);
    M.since += dt;
  }
  if (a < 0.3 || a > M.was) M.hot = a >= 1;
  M.was = a;
  M.quiet = a > 0.02 || mv > 0.6 ? 0 : M.quiet + dt;
  M.calm = damp(M.calm, M.quiet > 1.6 ? 1 : 0, M.quiet > 1.6 ? 1.5 : 7, dt);
}
const start = (M) => Object.assign(M, { strike: 0, since: 9, was: 0, hot: false, calm: 1, quiet: 9 });

// a tongue of fire: turned on a lathe, then drawn aside as it rises
const tongue = (r, h, lean, n = 9) => {
  const g = new T.LatheGeometry(
      [
        [0, 0],
        [0.45, 0.025],
        [0.8, 0.09],
        [1, 0.2],
        [0.88, 0.34],
        [0.56, 0.52],
        [0.27, 0.74],
        [0, 1],
      ].map((q) => new T.Vector2(q[0] * r, q[1] * h)),
      n,
    ),
    P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const t = P.getY(i) / h;
    P.setX(i, P.getX(i) + sin(t * 5) * lean * t);
    P.setZ(i, P.getZ(i) + (1 - cos(t * 4)) * lean * 0.4 * t);
  }
  return g;
};
// Made of rigid pieces with no bones, because js/swarm.js draws a crowd of them from each piece's place alone
export function wispModel(M, mat, glow) {
  // white where it burns hottest, orange where it leaves
  const flames = (made ??= new Geo()
      .add(tongue(0.17, 0.62, 0.1, 10), [0xffeec0, 0xe8842c], { p: [0, -0.3, 0] })
      .add(tongue(0.1, 0.86, 0.13, 8), [0xffe4a4, 0xd8641c], { p: [0.02, -0.26, -0.02] })
      .add(tongue(0.09, 0.6, -0.14, 7), [0xffe4a4, 0xd8641c], { p: [0.1, -0.26, 0.05] })
      .add(tongue(0.085, 0.52, 0.14, 7), [0xffe4a4, 0xd8641c], { p: [-0.1, -0.26, 0.05] })
      .add(tongue(0.08, 0.46, 0.1, 7), [0xffe0a0, 0xd8641c], { p: [0.05, -0.25, -0.11] })
      .add(tongue(0.07, 0.36, -0.1, 6), [0xffe0a0, 0xd8641c], { p: [-0.08, -0.25, -0.09] })
      .add(ico(0.016, 0), 0xffb040, { p: [0.09, 0.6, 0.02] })
      .add(ico(0.012, 0), 0xffb040, { p: [-0.05, 0.72, 0.05] })
      .add(ico(0.014, 0), 0xffb040, { p: [-0.12, 0.46, 0.06] })
      .build()),
    body = M.body,
    piece = (k, cast = true) => {
      const m = new T.Mesh(unpack(wisp[k]), mat);
      m.castShadow = cast;
      body.add(m);
      return m;
    },
    cage = piece('cage'),
    spin = piece('spin', false),
    right = piece('right'),
    left = piece('left'),
    fire = new T.Mesh(flames, glow);
  flames.userData.keep = 1;
  body.add(fire);
  start(M);
  M.h = 1.5;
  M.update = (t, dt, mv) => {
    mood(M, dt, mv, 0.4);
    const a = M.atk,
      squeeze = part01(a, 0, 0.22) * (1 - part01(a, 0.22, 0.45)),
      bloom = part01(a, 0.25, 0.85),
      shiver = sin(t * 61) * bloom * 0.05,
      beat = sin(t * (5 + mv * 3)) * (0.24 + mv * 0.1) * (1 - bloom * 0.7);
    body.position.y = 0.95 + sin(t * 2.7) * 0.08 - beat * 0.12 + bloom * 0.2 - squeeze * 0.14;
    body.rotation.set(mv * 0.28 * (1 - bloom), sin(t * 0.9) * 0.22 * (1 - a) + shiver, sin(t * 2.1) * 0.07 + shiver);
    body.scale.setScalar(0.92 * (1 + bloom * 0.18 - squeeze * 0.1));
    // wings beat, then lock open before it bursts
    // (they lean back, so that somebody looking down sees feathers and not edges)
    right.rotation.set(-0.5 - bloom * 0.25, bloom * 0.35 - squeeze * 0.5, beat + bloom * 0.3 - squeeze * 0.4);
    left.rotation.set(right.rotation.x, -right.rotation.y, -right.rotation.z);
    // the cage rocks, the ring inside goes round, and faster the nearer it is to letting go
    cage.rotation.set(sin(t * 0.8) * 0.12, sin(t * 0.5) * 0.3 + a * a * 1.2, sin(t * 0.66) * 0.1);
    spin.rotation.set(sin(t * 1.1) * 0.5 + bloom * 0.6, t * 1.5 + a * a * 6, 0.3);
    const lick = 1 + sin(t * 17) * 0.07 + sin(t * 11.3) * 0.06;
    fire.rotation.y = t * 2.4;
    fire.scale.set(0.92 + bloom * 0.55 - squeeze * 0.3, lick * (1 + bloom * 0.45 - squeeze * 0.35), 0.92 + bloom * 0.55 - squeeze * 0.3);
  };
}
