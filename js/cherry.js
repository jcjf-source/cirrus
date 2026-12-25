// Cherry trees in flower: hundreds of small painted sprigs on sculpted boughs, ragged at the edge, with sky showing through.
import { T, toon, TAU, rng, clamp } from './gfx.js';
import { place, seeThrough } from './props.js';
import { unpack } from './mesh.js';
import M from './mesh/cherry.js';
import { CHERRIES, TREES } from './mesh/placetrees.js';

/* ---------- the paint ---------- */
// Four sprigs on one sheet. Kept as plain bytes, not as a canvas, so that the colour under the clear parts is pink too:
// otherwise the small copies the graphics chip makes would draw a dark line round every petal.
function sprigs() {
  const S = 512,
    H = S / 2,
    c = document.createElement('canvas'),
    x = c.getContext('2d', { willReadFrequently: true }),
    R = rng(77),
    tone = ['#b88f98', '#d6b4ba', '#efd9db', '#fbf1f0', '#ffffff'];
  c.width = c.height = S;
  for (let v = 0; v < 4; v++) {
    x.save();
    x.translate((v % 2) * H + H / 2, (v >> 1) * H + H / 2);
    x.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const a = R(TAU);
      x.strokeStyle = '#5d4038';
      x.lineWidth = R(2.5, 5);
      x.beginPath();
      x.moveTo(0, 0);
      x.quadraticCurveTo(Math.cos(a + 0.5) * 50, Math.sin(a + 0.5) * 50, Math.cos(a) * 92, Math.sin(a) * 92);
      x.stroke();
    }
    const n = 62,
      lobes = [0, 1, 2, 3, 4].map((i) => [(i / 5) * TAU + R(0.7), R(34, 62)]);
    for (let i = 0; i < n; i++) {
      const [a, d] = R.pick(lobes),
        b = R(TAU),
        e = Math.sqrt(R()) * 44,
        X = Math.cos(a) * d + Math.cos(b) * e,
        Y = Math.sin(a) * d + Math.sin(b) * e,
        k = clamp(Math.floor((i / n) * 3.6 + R(1.4)), 0, 4),
        q = R(8.5, 14.5),
        w = R(TAU),
        flat = R(0.6, 1);
      if (Math.hypot(X, Y) + q > H / 2 - 5) continue;
      x.save();
      x.translate(X, Y);
      x.rotate(w);
      x.scale(1, flat);
      x.fillStyle = tone[k];
      for (let j = 0; j < 5; j++) {
        x.beginPath();
        x.ellipse(Math.cos((j / 5) * TAU) * q * 0.55, Math.sin((j / 5) * TAU) * q * 0.55, q * 0.52, q * 0.4, (j / 5) * TAU, 0, TAU);
        x.fill();
      }
      x.fillStyle = '#b8687c';
      x.beginPath();
      x.arc(0, 0, q * 0.17, 0, TAU);
      x.fill();
      x.restore();
    }
    x.restore();
  }
  const D = new Uint8Array(x.getImageData(0, 0, S, S).data);
  for (let i = 0; i < D.length; i += 4) if (D[i + 3] < 24) D.set([214, 178, 184], i);
  const t = new T.DataTexture(D, S, S);
  t.colorSpace = T.SRGBColorSpace;
  t.generateMipmaps = true;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.magFilter = T.LinearFilter;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}
let mat = null;
export function bloomMat() {
  if (mat) return mat;
  mat = toon({ map: sprigs(), alphaTest: 0.42, shadowSide: T.DoubleSide });
  mat.onBeforeCompile = (s) => {
    seeThrough(s);
    // from further off petals melt into the clear between them; this gives them back what they lost
    s.fragmentShader = s.fragmentShader.replace(
      '#include <alphatest_fragment>',
      'diffuseColor.a*=1.+max(0.,log2(max(length(dFdx(vMapUv)),length(dFdy(vMapUv)))*512.))*.2;\n#include <alphatest_fragment>',
    );
  };
  mat.customProgramCacheKey = () => 'bloom';
  return mat;
}

/* ---------- the crown ---------- */
const EYE = new T.Vector3(0, 0.66, 0.75); // the camera always hangs in the south, so that is where the sprigs are turned
const DEEP = new T.Color(0xa0566c),
  MID = new T.Color(0xeea2b4),
  PALE = new T.Color(0xffd3d9),
  LIT = new T.Color(0xfff4ef);
// K takes the sprigs. m must be the place of the tree on its island, since the light and the camera are measured in that
export function bloom(K, R, crown, m, { size = 0.46, thick = 17 } = {}) {
  const v = new T.Vector3(),
    o = new T.Vector3(),
    n = new T.Vector3(),
    a = new T.Vector3(),
    b = new T.Vector3(),
    mid = new T.Vector3(),
    g = new T.Vector3(),
    c = new T.Color(),
    k = m.getMaxScaleOnAxis(),
    P = crown.map((q) => new T.Vector3(q[0], q[1], q[2]).applyMatrix4(m));
  for (const p of P) mid.addScaledVector(p, 1 / P.length);
  const span = Math.max(...P.map((p) => p.distanceTo(mid)), 0.01) + 0.4 * k;
  crown.forEach((q, i) => {
    const r = q[3] * k,
      N = Math.round(thick * (q[3] / 0.5) ** 1.5);
    for (let j = 0; j < N; j++) {
      const inner = j < N * 0.24,
        h = R(-0.75, 1),
        w = R(TAU),
        f = Math.sqrt(1 - Math.min(1, h * h)),
        d = r * (inner ? R(0.15, 0.5) : R(0.62, 1.12));
      o.set(Math.sin(w) * f, h, Math.cos(w) * f);
      v.copy(P[i]).addScaledVector(o, d);
      v.y -= d * o.y * 0.3; // a tuft is wider than it is high
      n.copy(o).multiplyScalar(0.55).addScaledVector(EYE, 0.95).add(g.set(R(-0.4, 0.4), R(-0.4, 0.4), R(-0.4, 0.4))).normalize();
      a.set(0, 1, 0).cross(n).normalize();
      b.crossVectors(n, a);
      const turn = R(TAU),
        cs = Math.cos(turn),
        sn = Math.sin(turn),
        z = (size * k * R(0.75, 1.2)) / 2,
        // how the light falls on it depends on where it sits in the tree, not on which way it is turned
        seat = g.copy(v).sub(mid).divideScalar(span),
        lit = clamp(0.6 + seat.y * 0.5 - seat.x * 0.2 + o.y * 0.26 - o.x * 0.1 + R(-0.12, 0.12) - (inner ? 0.42 : 0), 0, 1);
      if (lit < 0.35) c.copy(DEEP).lerp(MID, lit / 0.35);
      else if (lit < 0.7) c.copy(MID).lerp(PALE, (lit - 0.35) / 0.35);
      else c.copy(PALE).lerp(LIT, (lit - 0.7) / 0.3);
      n.copy(seat).multiplyScalar(0.8).add(o.multiplyScalar(0.6));
      n.y += 0.35;
      n.normalize();
      const at = K.n,
        t = (R(4) | 0) / 4,
        tu = (t * 4) % 2 ? 0.5 : 0,
        tv = t >= 0.5 ? 0.5 : 0;
      for (const [e, l] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        const X = (e * cs - l * sn) * z,
          Y = (e * sn + l * cs) * z;
        K.pos.push(v.x + a.x * X + b.x * Y, v.y + a.y * X + b.y * Y, v.z + a.z * X + b.z * Y);
        K.nor.push(n.x, n.y, n.z);
        K.col.push(c.r, c.g, c.b);
        K.uv.push(tu + (e + 1) / 4, tv + (l + 1) / 4);
        K.sw.push(0.16 + 0.1 * (l + 1));
      }
      K.idx.push(at, at + 1, at + 2, at, at + 2, at + 3);
    }
  });
}
// S takes the boughs, B the blossom
export function cherryTree(S, B, R, x, y, z, s) {
  const i = R(CHERRIES.length) | 0,
    m = place(x, y, z, R(TAU), [s, s * R(0.94, 1.08), s]);
  S.put(unpack(M['c' + i]), m);
  bloom(B, R, CHERRIES[i].crown, m);
}
export const elderBloom = (B, R, m) => bloom(B, R, TREES.elder.crown, m, { size: 0.62, thick: 22 });
