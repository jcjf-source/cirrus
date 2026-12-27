// The Lumen Wisp: how it hangs in the air, beats its wings and lets go. Its shape is laid out in tools/foe_wisp.mjs, and painted
// with its turnaround (tools/pages.py). That is fetched; the plain one of tools/wisp.mjs is here from the start and stands in for it.
import { T, Geo, clamp, damp, ico } from './gfx.js';
import { unpack } from './mesh.js';
import plain from './mesh/wisp.js';
import { laid } from './gear.js';
import { dress } from './locals.js';
import { sheet } from './painted.js';

const { sin, cos } = Math,
  ease = (t) => t * t * (3 - 2 * t),
  part01 = (v, a, b) => ease(clamp((v - a) / (b - a), 0, 1));
let made; // the flame, shared by them all
let shape, asked; // the painted one, once it is here
const SKIN = 'art/foe/wisp.webp';
export const wispHere = () => !!shape;
// resolves once foeModel('wisp') is the painted one. Whoever has drawn the other already must look again: Swarm.renew()
export const fetchWisp = () =>
  (asked ??= Promise.all([import('./mesh/foe_wisp.js'), sheet(SKIN)]).then(
    ([m]) => void (shape = m.default),
    (e) => {
      asked = null; // so that it can be asked for again
      throw e;
    },
  ));
// The painting, for one of them or for a crowd. In a crowd each has a colour of its own (js/swarm.js), which is how it is seen to be hit
function paint(mat) {
  dress(mat, 'wisp', SKIN);
  const base = mat.onBeforeCompile;
  mat.onBeforeCompile = (s) => {
    base(s);
    const put = (k, a, b) => {
      if (!s[k].includes(a)) throw new Error('wisp: ' + a);
      s[k] = s[k].replace(a, b);
    };
    put('vertexShader', 'varying vec3 vFace;', 'varying vec3 vFace, vHit;');
    put('vertexShader', 'vFace=normal;', `vFace=normal; vHit=vec3(1.);
      #ifdef USE_INSTANCING_COLOR
        vHit=instanceColor;
      #endif`);
    put('fragmentShader', 'varying vec3 vFace;', 'varying vec3 vFace, vHit;');
    // what is cut out here is glazed and gilt, not cloth
    put('fragmentShader', 'dull=torn?1.:', 'dull=torn?.2:');
    put('fragmentShader', 'if(torn) gilt=0.;', '');
    put('fragmentShader', 'diffuseColor.rgb=skin*', 'diffuseColor.rgb=vHit*skin*');
  };
  mat.customProgramCacheKey = () => 'wisp';
}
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
// The painter's fire: a wide bed of it, white inside, with licks that curl out at the sides and one that climbs through the cage.
// [how thick, how high, which way out, how far out it starts, how far it leans out at half its height, and how far back at its tip]
const LICKS = [[0.155, 0.4, 0, 0, 0, 0.01, 10, 7], [0.1, 0.82, 1.2, 0.02, 0.05, -0.06, 8, 10], [0.075, 0.46, 0.2, 0.1, 0.06, 0.0, 7, 8], [0.08, 0.56, 2.4, 0.08, 0.07, -0.03, 7, 8], [0.07, 0.36, 3.6, 0.11, 0.07, 0.035, 7, 7], [0.075, 0.5, 4.6, 0.09, 0.075, 0.0, 7, 8], [0.06, 0.3, 5.6, 0.12, 0.06, 0.04, 6, 6]];
let licks;
const fires = () => {
  const G = new Geo(), hot = new T.Color(0xfff2c0), mid = new T.Color(0xffc450), tip = new T.Color(0xe06a10), c = new T.Color();
  for (const [r, h, a, out, belly, back, n, m] of LICKS) {
    const at = [], g = new T.LatheGeometry(Array.from({ length: m + 1 }, (_, i) => new T.Vector2(r, (i / m) * h)), n), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const t = P.getY(i) / h, k = t < 0.22 ? Math.sqrt(Math.max(0, 1 - (1 - t / 0.22) ** 2)) : Math.max(0, 1 - (t - 0.22) / 0.78) ** 1.15 * (1 + 0.25 * sin(t * 9 + a)), q = Math.floor(i / (m + 1)) / n * Math.PI * 2,
        o = out + belly * sin(t * Math.PI) + back * t * t, w = 0.04 * sin(t * 8 + a) * t;
      P.setXYZ(i, sin(q) * r * k + sin(a) * o + cos(a) * w, P.getY(i), cos(q) * r * k + cos(a) * o - sin(a) * w);
      const y = P.getY(i) / 0.55;
      c.copy(hot).lerp(mid, clamp(y * 1.5 - 0.3, 0, 1)).lerp(tip, clamp(y * 1.3 - 0.5, 0, 1));
      at.push(c.r, c.g, c.b);
    }
    g.computeVertexNormals();
    const I = g.index;
    G.add(g, 0xffffff, { p: [0, -0.3, 0] });
    G.col.splice(-I.count * 3);
    for (let i = 0; i < I.count; i++) G.col.push(...at.slice(I.getX(i) * 3, I.getX(i) * 3 + 3));
  }
  for (const [s, x, y, z] of [[0.012, 0.09, 0.5, 0.02], [0.009, -0.05, 0.62, 0.05], [0.01, -0.12, 0.36, 0.06], [0.008, 0.16, 0.24, -0.08], [0.008, 0.02, 0.74, -0.03]]) G.add(ico(s, 0), 0xffb040, { p: [x, y, z] });
  return G.build();
};
// and it is brightest where you look deepest into it
function burn(mat) {
  mat.onBeforeCompile = (s) => {
    s.vertexShader = 'varying vec3 vDeep;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vDeep=normal;
      #ifdef USE_INSTANCING
        vDeep=mat3(instanceMatrix)*vDeep;
      #endif
      vDeep=mat3(modelViewMatrix)*vDeep;`);
    s.fragmentShader = 'varying vec3 vDeep;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{ float d=abs(normalize(vDeep).z); diffuseColor.rgb*=mix(vec3(.6,.27,.08),vec3(1.),smoothstep(.12,.85,d)); }');
  };
  mat.customProgramCacheKey = () => 'wispfire';
}
// Made of rigid pieces with no bones, because js/swarm.js draws a crowd of them from each piece's place alone
export function wispModel(M, mat, glow) {
  if (shape) (paint(mat), burn(glow));
  // white where it burns hottest, orange where it leaves
  const flames = shape ? (licks ??= fires()) : (made ??= new Geo()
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
      const m = new T.Mesh(shape ? laid(shape[k]) : unpack(plain[k]), mat);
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
  // its chains and scrolls are only cut out of the sheet: they are left out of what it breaks into (shatterGeo)
  if (shape) M.bake = () => {
    const g = cage.geometry.clone();
    g.setIndex(new T.BufferAttribute(g.index.array.slice(0, shape.cage.solid), 1));
    return new Map([[cage, g]]);
  };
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
