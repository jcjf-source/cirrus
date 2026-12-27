// Cherry trees in flower: hundreds of small painted sprigs on sculpted boughs, ragged at the edge, with sky showing through.
// Hedges, cypresses and flower beds get their leaves from the same sheet.
import { T, pbr, TAU, rng, clamp } from './gfx.js';
import { place, seeThrough } from './props.js';
import { unpack } from './mesh.js';
import M from './mesh/cherry.js';
import { CHERRIES, TREES } from './mesh/placetrees.js';

/* ---------- the paint ---------- */
// Four sprigs of blossom on one sheet, and four of leaves, grey, to be tinted by whoever wears them. Kept as plain bytes, not as a canvas, so that the colour under the clear parts is pink too:
// otherwise the small copies the graphics chip makes would draw a dark line round every petal.
function sprigs() {
  const S = 512,
    H = S / 2,
    c = document.createElement('canvas'),
    x = c.getContext('2d', { willReadFrequently: true }),
    R = rng(77),
    tone = ['#b88f98', '#d6b4ba', '#efd9db', '#fbf1f0', '#ffffff'];
  c.width = S;
  c.height = S * 2;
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
  for (let v = 0; v < 4; v++) {
    x.save();
    x.translate((v % 2) * H + H / 2, S + (v >> 1) * H + H / 2);
    for (let i = 0; i < 150; i++) {
      const a = R(TAU),
        d = Math.sqrt(R()) * 102,
        l = R(11, 19),
        k = clamp(0.36 + (i / 150) * 0.5 + R(-0.14, 0.2), 0, 1) * 255;
      if (d + l > H / 2 - 4 || (d > 70 && R() < 0.35)) continue;
      x.save();
      x.translate(Math.cos(a) * d, Math.sin(a) * d);
      x.rotate(a + R(-1.1, 1.1));
      x.fillStyle = `rgb(${k},${k},${k * 0.94})`;
      x.beginPath();
      x.moveTo(-l, 0);
      x.quadraticCurveTo(0, -l * 0.62, l, 0);
      x.quadraticCurveTo(0, l * 0.62, -l, 0);
      x.fill();
      x.restore();
    }
    x.restore();
  }
  const D = new Uint8Array(x.getImageData(0, 0, S, S * 2).data);
  for (let i = 0; i < D.length; i += 4) if (D[i + 3] < 24) D.set(i < D.length / 2 ? [214, 178, 184] : [120, 120, 112], i);
  const t = new T.DataTexture(D, S, S * 2);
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
  // where the picture has several samples to a pixel, a petal's edge is as soft as anything else's
  mat = pbr({ map: sprigs(), alphaTest: 0.36, alphaToCoverage: true, shadowSide: T.DoubleSide }, 'soft');
  mat.onBeforeCompile = (s) => {
    seeThrough(s);
    // from further off petals melt into the clear between them; this gives them back what they lost
    s.fragmentShader = s.fragmentShader.replace(
      '#include <alphatest_fragment>',
      'diffuseColor.a*=1.+max(0.,log2(max(length(dFdx(vMapUv)*vec2(512.,1024.)),length(dFdy(vMapUv)*vec2(512.,1024.)))))*.2;\n#include <alphatest_fragment>',
    );
  };
  mat.customProgramCacheKey = () => 'bloom';
  return mat;
}

/* ---------- the crown ---------- */
const EYE = new T.Vector3(0, 0.66, 0.75); // the camera always hangs in the south, so that is where the sprigs are turned
const DEEP = new T.Color(0x4a2f37),
  MID = new T.Color(0x8c626a),
  PALE = new T.Color(0xb58288), // antique rose
  LIT = new T.Color(0xd2b0aa);
// the same four steps for a tree that flowers in another colour
const PINK = [DEEP, MID, PALE, LIT];
export const LILAC = [0x4a3452, 0x94709f, 0xc9a1cf, 0xefd4ee].map((h) => new T.Color(h));
// one sprig: a square at v that looks along n, but is lit as if it looked along `light`
const _a = new T.Vector3(),
  _b = new T.Vector3();
function sprig(K, R, v, n, light, half, c, leaf, sway) {
  _a.set(0, 1, 0).cross(n).normalize();
  _b.crossVectors(n, _a);
  const turn = R(TAU),
    cs = Math.cos(turn),
    sn = Math.sin(turn),
    at = K.n,
    tu = R() < 0.5 ? 0.5 : 0,
    tv = (R() < 0.5 ? 0.25 : 0) + (leaf ? 0.5 : 0);
  for (const [e, l] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    const X = (e * cs - l * sn) * half,
      Y = (e * sn + l * cs) * half;
    K.pos.push(v.x + _a.x * X + _b.x * Y, v.y + _a.y * X + _b.y * Y, v.z + _a.z * X + _b.z * Y);
    K.nor.push(light.x, light.y, light.z);
    K.col.push(c.r, c.g, c.b);
    K.uv.push(tu + (e + 1) / 4, tv + (l + 1) / 8);
    K.sw.push(sway * (1 + l * 0.6));
  }
  K.idx.push(at, at + 1, at + 2, at, at + 2, at + 3);
}
// K takes the sprigs. m must be the place of the tree on its island, since the light and the camera are measured in that
export function bloom(K, R, crown, m, { size = 0.46, thick = 17, tones = PINK } = {}) {
  const v = new T.Vector3(),
    o = new T.Vector3(),
    n = new T.Vector3(),
    a = new T.Vector3(),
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
      a.copy(n);
      const z = (size * k * R(0.75, 1.2)) / 2,
        // how the light falls on it depends on where it sits in the tree, not on which way it is turned
        seat = g.copy(v).sub(mid).divideScalar(span),
        lit = clamp(0.6 + seat.y * 0.5 - seat.x * 0.2 + o.y * 0.26 - o.x * 0.1 + R(-0.12, 0.12) - (inner ? 0.42 : 0), 0, 1);
      if (lit < 0.35) c.copy(tones[0]).lerp(tones[1], lit / 0.35);
      else if (lit < 0.7) c.copy(tones[1]).lerp(tones[2], (lit - 0.35) / 0.35);
      else c.copy(tones[2]).lerp(tones[3], (lit - 0.7) / 0.3);
      n.copy(seat).multiplyScalar(0.8).add(o.multiplyScalar(0.6));
      n.y += 0.35;
      n.normalize();
      sprig(K, R, v, a, n, z, c, false, 0.26);
    }
  });
}
// S takes the boughs, B the blossom
export function cherryTree(S, B, R, x, y, z, s, tones) {
  const i = R(CHERRIES.length) | 0,
    m = place(x, y, z, R(TAU), [s, s * R(0.94, 1.08), s]);
  S.put(unpack(M['c' + i]), m);
  bloom(B, R, CHERRIES[i].crown, m, { tones });
}
/* ---------- leaves ---------- */
const _v = new T.Vector3(),
  _n = new T.Vector3(),
  _l = new T.Vector3(),
  _c = new T.Color(),
  _d = new T.Color();
// one leafy sprig at a point that faces (ox, oy, oz); k runs from the dark of the foot to the light of the crown
function leaf(K, R, x, y, z, ox, oy, oz, half, tone, k, sway = 0.03) {
  _v.set(x, y, z);
  _n.set(ox * 0.6, oy * 0.6, oz * 0.6).addScaledVector(EYE, 0.8);
  _n.x += R(-0.35, 0.35);
  _n.y += R(-0.35, 0.35);
  _n.z += R(-0.35, 0.35);
  _n.normalize();
  _l.set(ox, oy + 0.4, oz).normalize();
  _c.set(tone[0]).lerp(_d.set(tone[1]), clamp(k + R(-0.18, 0.18), 0, 1)).multiplyScalar(1.7);
  sprig(K, R, _v, _n, _l, half, _c, true, sway);
}
// foliage over a clipped hedge that runs from one point to the other
export function hedgeLeaves(K, R, x0, z0, x1, z1, y, h, w, tone) {
  const L = Math.hypot(x1 - x0, z1 - z0),
    ux = (x1 - x0) / L,
    uz = (z1 - z0) / L;
  for (let i = 0, n = Math.round(L * 9); i < n; i++) {
    const t = R(L),
      s = R(-1, 1),
      top = R() < 0.55,
      side = s < 0 ? -1 : 1,
      o = top ? s * 0.45 : side * 0.5,
      Y = top ? h * R(0.9, 1.08) : h * R(0.15, 0.9);
    leaf(K, R, x0 + ux * t - uz * o * w, y + Y, z0 + uz * t + ux * o * w, top ? 0 : -uz * side, top ? 1 : 0.2, top ? 0 : ux * side, R(0.15, 0.22), tone, (Y / h) * 0.75);
  }
}
// and over a cypress of height h
export function cypressLeaves(K, R, x, y, z, h, tone) {
  for (let i = 0, n = Math.round(h * 26); i < n; i++) {
    const t = R(),
      a = R(TAU),
      r = h * 0.15 * Math.sin(Math.min(1, t * 3.2 + 0.25) * 1.57) * (1 - t) ** 0.62 + 0.03;
    leaf(K, R, x + Math.sin(a) * r, y + 0.12 + t * h, z + Math.cos(a) * r, Math.sin(a), 0.25, Math.cos(a), R(0.13, 0.2) * (1.1 - t * 0.5), tone, 0.3 + t * 0.35 - Math.sin(a) * 0.25, 0.05 + t * 0.1);
  }
}
// low leaves for flowers to stand in
export function bedLeaves(K, R, x, y, z, tone) {
  leaf(K, R, x, y + R(0.06, 0.16), z, R(-0.3, 0.3), 1, R(-0.3, 0.3), R(0.12, 0.19), tone, R(0.2, 0.8));
}
// leaves along a climbing stem. m: where the thing it climbs has been put
export function vineLeaves(K, R, stem, m, n, tone) {
  const v = new T.Vector3(),
    k = m.getMaxScaleOnAxis();
  for (let i = 0; i < n; i++) {
    v.fromArray(R.pick(stem)).applyMatrix4(m);
    const [a, b, c] = [R(-1, 1), R(-0.4, 1), R(-0.3, 1)];
    leaf(K, R, v.x + a * 0.2 * k, v.y + b * 0.16 * k, v.z + c * 0.2 * k, a, b, c, R(0.14, 0.23) * k, tone, R(0.3, 0.9));
  }
}
// the oldest tree has all but lost its colour
const ELDER = [0x6a474e, 0xad8389, 0xd9b0b2, 0xf3ddd4].map((h) => new T.Color(h));
export const elderBloom = (B, R, m, tones = ELDER) => bloom(B, R, TREES.elder.crown, m, { size: 0.6, thick: 20, tones });
