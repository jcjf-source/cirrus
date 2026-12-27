// The Unlit: the player's ship and only home. A black-sailed galleon that has no business flying. Bow toward -z, waist deck at 0.85.
// Built after concept-art/props/turnaround_the_unlit_airship.jpg and wearing it: the sheet and the carvings come from tools/skin_unlit.py.
// Places are given as the painting has them: px, py on its side view (2720 x 1530, bow to the right), 70 pixels to the metre.
import { T, TAU, lerp, clamp, pbr, sph, cyl, cone, box } from './gfx.js';
import { Kit, seeThrough, lathe, sheet as surface } from './props.js';
import { sheet as picture } from './painted.js';
import { sceneryBundle } from './scenery_load.js';
import { AT, CARVE } from './mesh/unlit.js';

const M = 70,
  Zp = (px) => (712 - px) / M,
  Yp = (py) => 0.85 + (600 - py) / M,
  at = (px, py, x = 0) => [x, Yp(py), Zp(px)],
  soft = (a, b, x) => ((x = clamp((x - a) / (b - a), 0, 1)), x * x * (3 - 2 * x)),
  // a line through points [x, y], read at any x
  along = (L) => (x) => {
    if (x <= L[0][0]) return L[0][1];
    for (let i = 1; i < L.length; i++) if (x <= L[i][0]) return lerp(L[i - 1][1], L[i][1], (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0]));
    return L[L.length - 1][1];
  };

/* ---------- the paint ---------- */
const ART = 'art/prop/unlit.webp',
  SLOPE = 'art/prop/unlit_n.webp';
const flat = (...c) => {
  const t = new T.DataTexture(new Uint8Array(c), 1, 1);
  t.needsUpdate = true;
  return t;
};
const U = { uArt: { value: flat(80, 60, 45, 128) }, uSlope: { value: flat(128, 128, 255, 255) }, uHere: { value: 0 } };
let asked = null;
// true once the painting is here. Until then the ship is plain dark wood and brass; no need to wait, but nobody minds if you do
export const fetchUnlit = () =>
  (asked ??= sceneryBundle([picture(ART), picture(SLOPE)],
    ([a, n]) => {
      n.colorSpace = T.NoColorSpace;
      n.needsUpdate = true;
      U.uArt.value = a;
      U.uSlope.value = n;
      U.uHere.value = 1;
      return true;
    },
    (e) => {
      asked = null; // so that it can be asked for again
      console.warn(e);
      return false;
    },
  ));
let mat = null;
function skin() {
  if (mat) return mat;
  mat = pbr({ roughness: 0.6 }, 'stone');
  mat.userData.keep = true;
  mat.onBeforeCompile = (s) => {
    seeThrough(s);
    Object.assign(s.uniforms, U);
    s.vertexShader =
      'attribute vec4 cut; attribute vec3 lay; varying vec4 vCut; varying vec3 vLay;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vCut=cut; vLay=lay;');
    s.fragmentShader =
      'varying vec4 vCut; varying vec3 vLay; uniform sampler2D uArt; uniform sampler2D uSlope; uniform float uHere; float ore=0., gilt=0.; vec2 onArt=vec2(0.); vec3 lamp=vec3(0.);\n' +
      s.fragmentShader
        // a swatch runs to and fro over its cutting for as long as the beam is
        .replace(
          '#include <color_fragment>',
          `{ onArt=vCut.xy+(1.-abs(1.-mod(vLay.xy,2.)))*vCut.zw; vec4 a=texture2D(uArt,onArt); if(uHere>.5&&a.a<.3) discard;
            ore=uHere*smoothstep(.6,.92,a.a); vec3 c=a.rgb; float l=dot(c,vec3(.3,.59,.11)), s=(c.r-c.b)/max(c.r,.001); gilt=ore*smoothstep(.3,.55,s);
            float lit=smoothstep(.42,.75,c.r)*smoothstep(.62,.8,s)*step(1.5,vLay.z); lamp=c*lit*uHere; ore*=1.-lit; gilt*=1.-lit;
            c*=vLay.z>1.5?1.05:vLay.z; c=mix(c*1.05,mix(c*1.5,vec3(2.,1.42,.66)*l,.35),gilt); c=mix(c,c*1.25,ore-gilt);
            diffuseColor.rgb=mix(vColor*.8,c,uHere); }`,
        )
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(.62,.9,roughnessFactor),mix(.5,.36,gilt)+.12*gP,ore);')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(.55*ore,.78,gilt);')
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
          { vec3 q=texture2D(uSlope,onArt).xyz*2.-1., p1=dFdx(-vViewPosition), p2=dFdy(-vViewPosition); vec2 t1=dFdx(onArt), t2=dFdy(onArt);
            vec3 a=cross(p2,normal), b=cross(normal,p1), t=a*t1.x+b*t2.x, w=a*t1.y+b*t2.y; float k=max(dot(t,t),dot(w,w));
            if(k>0.) normal=normalize(normal*q.z+(t*q.x+w*q.y)*inversesqrt(k)*(gl_FrontFacing?1.:-1.)); }`,
        )
        .replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*(.1+.08*gilt)+diffuseColor.rgb*(1.-ore)*step(1.5,vLay.z)*.24+lamp*vec3(1.25,1.,.7);\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'unlit';
  return mat;
}

/* ---------- the shipwright ---------- */
// what each cutting looks like from far away, for as long as it is not here
const PLAIN = { gold: 0x7d5f2c, bow: 0x7d5f2c, face: 0x7d5f2c, iron: 0x3a3b3d, anchor: 0x3a3b3d, rope: 0x6b5a44, deck: 0x5f4836, course: 0x2c2822, top: 0x2c2822, spanker: 0x2c2822, jib0: 0x2c2822, jib1: 0x2c2822, spar: 0x54392e };
// new wood, away from the painted shade it was cut from, wants dulling
const AGE = { spar: 0.48, deck: 0.8, gold: 0.75, face: 0.8, rope: 0.85, wood: 1.1 };
// the views of the page a surface may be painted from: a place on the ship to a place on the page
const FROM = {
  side: ([, y, z]) => [712 - z * M, 600 - (y - 0.85) * M],
  bow: ([, y, z]) => [712 - z * M, 600 - (y - 0.85) * M],
  spanker: ([, y, z]) => [712 - z * M, 600 - (y - 0.85) * M],
  jib0: ([, y, z]) => [712 - z * M, 600 - (y - 0.85) * M],
  jib1: ([, y, z]) => [712 - z * M, 600 - (y - 0.85) * M],
  face: ([x, y]) => [2016.5 - x * M, 600 - (y - 0.85) * M],
  // from above, either side alike
  roof: ([x, , z]) => [1571.6 + 712 - z * M - 366, 1158 - Math.abs(x) * 62],
  // the stern is drawn from a little below: its rows are not quite those of the side
  stern: ([x, y]) => [696.5 + x * M, STERN(600 - (y - 0.85) * M)],
};
const STERN = along([[430, 1190], [452, 1209], [512, 1251], [542, 1269], [607, 1338], [613, 1343], [764, 1483]]);
const v0 = new T.Vector3(),
  v1 = new T.Vector3(),
  v2 = new T.Vector3(),
  hue = new T.Color(),
  m4 = new T.Matrix4(),
  n3 = new T.Matrix3();
class Yard {
  constructor() {
    Object.assign(this, { pos: [], nor: [], col: [], cut: [], lay: [], sw: [], idx: [] });
  }
  // name: a swatch, laid along the shape by its own u and v, `rep` times; or a view of the page; or a function of a triangle's normal that
  // names one. out: a direction, or a function of a place, that says which side is the outside. dim: darker than the painting
  add(g, name, { p, r, s, m, rep = [1, 1], out, dim = 1, sway = 0, two = false } = {}) {
    const by = typeof name === 'function';
    if (by && g.index) g = g.toNonIndexed();
    const P = g.attributes.position,
      N = g.attributes.normal,
      V = g.attributes.uv,
      n = P.count,
      I = g.index ? Array.from(g.index.array) : Array.from({ length: n }, (_, i) => i);
    if (p || r || s) m = m4.compose(new T.Vector3(...(p || [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(r || [0, 0, 0]))), new T.Vector3(...(Array.isArray(s) ? s : [s ?? 1, s ?? 1, s ?? 1])));
    const Q = [],
      W = [];
    if (m) n3.getNormalMatrix(m);
    for (let i = 0; i < n; i++) {
      v0.fromBufferAttribute(P, i);
      v1.fromBufferAttribute(N, i);
      if (m) v0.applyMatrix4(m), v1.applyMatrix3(n3).normalize();
      Q.push(v0.toArray());
      W.push(v1.toArray());
    }
    let flip = !!m && m.determinant() < 0;
    if (out) {
      let vote = 0;
      for (const i in Q) {
        const o = typeof out === 'function' ? out(Q[i]) : out;
        vote += W[i][0] * o[0] + W[i][1] * o[1] + W[i][2] * o[2];
      }
      if (vote < 0) {
        for (const w of W) for (let a = 0; a < 3; a++) w[a] *= -1;
        flip = !flip;
      }
    }
    const names = by ? [] : null;
    if (by)
      for (let i = 0; i < n; i += 3) {
        v0.set(0, 0, 0);
        for (let k = 0; k < 3; k++) v0.add(v1.fromArray(W[i + k]));
        const w = name(v0.normalize(), Q[i]);
        names.push(w, w, w);
      }
    for (const back of two ? [0, 1] : [0]) {
      const base = this.pos.length / 3;
      for (let i = 0; i < n; i++) {
        let k = by ? names[i] : name;
        if (back && typeof two === 'string') k = two;
        const c = AT[k],
          view = k === name || by ? FROM[k] : null;
        let u = (V ? V.getX(i) : 0) * rep[0],
          v = (V ? V.getY(i) : 0) * rep[1];
        if (view) {
          const [X, Y] = view(Q[i]);
          u = clamp((X - c[4]) / (c[6] - c[4]), 0, 1);
          v = clamp((Y - c[5]) / (c[7] - c[5]), 0, 1);
        }
        const age = AGE[k] ?? 1;
        hue.set(PLAIN[k] ?? 0x3d2c22);
        const e = back ? -1 : 1;
        this.pos.push(...Q[i]);
        this.nor.push(W[i][0] * e, W[i][1] * e, W[i][2] * e);
        this.col.push(hue.r * dim, hue.g * dim, hue.b * dim);
        this.cut.push(c[0], c[1], c[2], c[3]);
        this.lay.push(u, v, k === 'side' || k === 'stern' ? 2 : age * (back ? dim * 0.55 : dim));
        this.sw.push(typeof sway === 'function' ? sway(Q[i], V ? V.getY(i) : 0) : sway);
      }
      for (let i = 0; i < I.length; i += 3) {
        const f = flip !== !!back;
        this.idx.push(base + I[i], base + I[i + (f ? 2 : 1)], base + I[i + (f ? 1 : 2)]);
      }
    }
    g.dispose();
    return this;
  }
  // a squared beam through places; wide across, high upwards
  beam(pts, w, h, name = 'gold', o = {}) {
    const P = [],
      uv = [],
      I = [],
      up = v2.set(...(o.up || [0, 1, 0])).clone(),
      d = new T.Vector3(),
      a = new T.Vector3(),
      b = new T.Vector3(),
      s = new T.Vector3(),
      t = new T.Vector3(),
      side = new T.Vector3(0, 0, 1);
    let run = 0;
    const N = pts.length,
      corner = [[-1, -1], [1, -1], [1, -1], [1, 1], [1, 1], [-1, 1], [-1, 1], [-1, -1]];
    pts.forEach((p, i) => {
      a.set(...pts[Math.max(0, i - 1)]);
      b.set(...pts[Math.min(N - 1, i + 1)]);
      d.subVectors(b, a).normalize();
      s.crossVectors(d, Math.abs(d.dot(up)) > 0.97 ? side : up).normalize();
      t.crossVectors(s, d);
      if (i) run += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]);
      corner.forEach(([x, y], k) => {
        P.push(p[0] + (s.x * x * w + t.x * y * h) / 2, p[1] + (s.y * x * w + t.y * y * h) / 2, p[2] + (s.z * x * w + t.z * y * h) / 2);
        uv.push(k % 2 ? 0.92 : 0.08, run * (o.per ?? 1));
      });
    });
    for (let i = 0; i < N - 1; i++)
      for (let k = 0; k < 8; k += 2) {
        const q = i * 8 + k;
        I.push(q, q + 1, q + 9, q, q + 9, q + 8);
      }
    const e = (N - 1) * 8;
    I.push(0, 5, 3, 0, 3, 1, e, e + 1, e + 3, e, e + 3, e + 5);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(I);
    const f = g.toNonIndexed();
    f.computeVertexNormals();
    return this.add(f, name, o);
  }
  // a round spar or a rope through places, r0 thick at the first and r1 at the last
  spar(pts, r0, r1 = r0, name = 'spar', n = 7, o = {}) {
    const c = pts.length > 2 ? new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))) : new T.LineCurve3(new T.Vector3(...pts[0]), new T.Vector3(...pts[1])),
      k = pts.length > 2 ? (pts.length - 1) * 2 : 1,
      L = c.getLength(),
      g = new T.TubeGeometry(c, k, 1, n),
      P = g.attributes.position,
      N = g.attributes.normal,
      V = g.attributes.uv;
    for (let i = 0; i < P.count; i++) {
      const t = V.getX(i),
        r = lerp(r0, r1, t) - 1;
      P.setXYZ(i, P.getX(i) + N.getX(i) * r, P.getY(i) + N.getY(i) * r, P.getZ(i) + N.getZ(i) * r);
      V.setXY(i, V.getY(i) * (name === 'rope' ? 1 : 2), t * L * (name === 'rope' ? 5 : 0.9));
    }
    return this.add(g, name, o);
  }
  rope(a, b, r = 0.017, sag = 0) {
    const mid = (t) => [0, 1, 2].map((i) => lerp(a[i], b[i], t) - (i === 1 ? sag * 4 * t * (1 - t) : 0));
    return this.spar(sag ? [a, mid(0.25), mid(0.5), mid(0.75), b] : [a, b], r, r, 'rope', 3);
  }
  build() {
    const g = new T.BufferGeometry(),
      set = (k, a, n) => g.setAttribute(k, new T.BufferAttribute(new Float32Array(a), n)),
      n = this.pos.length / 3;
    set('position', this.pos, 3);
    set('normal', this.nor, 3);
    set('color', this.col, 3);
    set('cut', this.cut, 4);
    set('lay', this.lay, 3);
    g.setAttribute('sway', new T.BufferAttribute(new Uint8Array(this.sw.map((v) => clamp(v, 0, 1) * 255)), 1, true));
    g.setIndex(new T.BufferAttribute(n > 65535 ? new Uint32Array(this.idx) : new Uint16Array(this.idx), 1));
    return g;
  }
}
// a carving: its corners on the page, and how far each stands out
const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer;
function carving(Y, k, name, place, o = {}) {
  const c = CARVE[k],
    p = new Int16Array(bytes(c.p)),
    g = new T.BufferGeometry(),
    P = [],
    V = [],
    box = AT[typeof name === 'string' ? name : 'bow'];
  for (let i = 0; i < c.n; i++) {
    const X = p[i * 3] / 16,
      Q = p[i * 3 + 1] / 16;
    P.push(...place(X, Q, p[i * 3 + 2] / 16 / M));
    V.push((X - box[4]) / (box[6] - box[4]), (Q - box[5]) / (box[7] - box[5]));
  }
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(V, 2));
  g.setIndex(Array.from(new Uint16Array(bytes(c.i))));
  g.computeVertexNormals();
  Y.add(g, name, o);
}

/* ---------- the lines of the hull ---------- */
const STEM = along([[430, 1122], [517, 1114], [560, 1116], [628, 1103], [694, 1072], [744, 1011], [763, 972], [764, 966]]),
  POST = along([[430, 226], [452, 229], [490, 231], [560, 243], [606, 262], [613, 277], [685, 315], [746, 331], [764, 331]]),
  // the edge of the planking, the wales, the rails above
  RAIL = along([[229, 490], [315, 498], [427, 506], [435, 512], [450, 521], [469, 525], [560, 533], [569, 542], [585, 563], [600, 571], [677, 574], [752, 573], [780, 574], [857, 569], [930, 557], [945, 548], [949, 542], [1018, 543], [1103, 536], [1116, 534]]),
  WALE = along([[285, 630], [312, 633], [431, 648], [585, 661], [673, 663], [818, 659], [934, 653], [1011, 644], [1099, 634]]),
  WALE2 = along([[417, 598], [461, 602], [585, 610], [661, 611], [799, 613], [895, 606], [999, 598], [1065, 594], [1108, 589]]),
  WALE3 = along([[417, 554], [585, 569], [600, 571]]),
  WALE4 = along([[930, 571], [965, 569], [1026, 565], [1112, 557]]),
  POOPRAIL = along([[229, 452], [258, 465], [296, 477], [346, 483], [445, 487]]),
  FORERAIL = along([[930, 523], [1018, 520], [1103, 514], [1118, 510]]);
// half the breadth, by the plan; how it swells from the keel and draws in above the wale; how it closes at the stem and narrows to the transom
const BEAM = along([[226, 1.24], [330, 1.6], [425, 1.86], [560, 2.02], [712, 2.06], [850, 2.05], [1130, 2.0]]),
  TRANSOM = along([[606, 1.26], [640, 1.23], [665, 1.07], [687, 0.83], [705, 0.5], [718, 0.29], [740, 0.14], [764, 0.09]]);
function half(px, py) {
  const t = clamp((py - 628) / 136, 0, 1),
    k = clamp((628 - py) / 120, 0, 1.4),
    fore = soft(850, 1050, px),
    girth = py > 628 ? (1 - t ** 2.2) ** 0.72 : 1 - 0.15 * k * k * (1 - 0.7 * fore) - 0.03 * k,
    b = clamp((STEM(py) - px) / 235, 0, 1);
  let w = BEAM(px) * girth * (1 - (1 - b) ** 2.2) ** 0.72;
  if (py > 606) w = lerp(Math.min(w, TRANSOM(py)), w, soft(0, 230, px - POST(py)) ** 0.8);
  return Math.max(0.07, w);
}
// a column of the drawing leans with the stem and the stern post
const lean = (c, py) => c + (POST(py) - 231) * Math.max(0, 1 - (c - 231) / 300) ** 2 + (STEM(py) - 1116) * Math.max(0, (c - 850) / 266) ** 1.5;
const onHull = (px, py, s = 1, off = 0) => at(px, py, s * (half(px, py) + off));
const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));
const WAIST = 0.85,
  QUARTER = 1.5,
  POOP = 2.02,
  FORE = 1.45;

function hull(Y) {
  for (const s of [-1, 1]) {
    const out = [s, -0.05, 0];
    // below the deck line in one piece, above it up to the rail, with the gate left open
    Y.add(
      surface(46, 13, (u, v) => {
        const py = lerp(764, 598, v ** 0.9),
          px = lean(lerp(231, 1116, u), py);
        return at(px, py, s * half(px, py));
      }),
      'side',
      { out },
    );
    for (const [a, b, n] of [[231, 684, 34], [751, 1116, 28]]) {
      const wall = (off) =>
        surface(n, 3, (u, v) => {
          const c = lerp(a, b, u),
            py = lerp(598, RAIL(c), v),
            px = lean(c, py);
          return at(px, py, s * Math.max(0.02, half(px, py) - off));
        });
      Y.add(wall(0), 'side', { out });
      Y.add(wall(0.1), 'hull', { out: [-s, 0, 0], rep: [6, 1] });
    }
    // wales: gilt bands that stand off the planks and carry their own piece of the painting
    const band = (line, a, b, n, w = 0.07, h = 0.13, o = {}) => Y.beam(span(a, b, n).map((x) => onHull(lean(x, line(x)), line(x), s, 0.015)), w, h, 'side', o);
    band(WALE, 290, 1098, 30);
    band(WALE2, 452, 669, 9);
    band(WALE2, 757, 1108, 16);
    band(WALE3, 419, 590, 7, 0.06, 0.1);
    band(WALE4, 936, 1112, 10, 0.06, 0.1);
    // the cap of the bulwark, and gilt risers over the planks
    const cap = (line, a, b, n, w, h, lift = 0) => Y.beam(span(a, b, n).map((x) => at(x, line(x) - lift, s * (half(x, line(x)) - 0.045))), w, h, 'gold', {});
    cap(RAIL, 231, 433, 8, 0.2, 0.085);
    cap(RAIL, 433, 684, 26, 0.21, 0.1);
    cap(RAIL, 751, 1113, 30, 0.21, 0.1);
    cap(POOPRAIL, 229, 445, 12, 0.18, 0.1);
    cap(FORERAIL, 934, 1116, 14, 0.17, 0.1);
    for (const x of [229, 240, 252]) Y.beam([at(x, 497, s * (half(x, 480) - 0.05)), at(x - 1, POOPRAIL(x) - 3, s * (half(x, 470) - 0.05))], 0.16, 0.17, 'gold');
    // turned balusters between the two rails, fore and aft
    const post = (x, lo, hi, dy = 0) => Y.beam([at(x, lo(x), s * (half(x, lo(x)) - 0.045)), at(x, hi(x) + dy, s * (half(x, lo(x)) - 0.045))], 0.055, 0.055, 'spar');
    for (let x = 266; x < 440; x += 13) post(x, RAIL, POOPRAIL);
    for (let x = 958; x < 1100; x += 12.5) post(x, RAIL, FORERAIL);
    Y.beam([at(940, 556, s * (half(940, 550) - 0.045)), at(934, 519, s * (half(940, 550) - 0.045))], 0.17, 0.13, 'gold').beam([at(958, 545, s * (half(958, 545) - 0.045)), at(957, 510, s * (half(958, 545) - 0.045))], 0.13, 0.13, 'spar');
    for (const [x, y0, y1] of [[595, 571, 691], [668, 574, 686], [757, 573, 686], [816, 573, 692], [882, 604, 690]])
      Y.beam(span(y0, y1, 4).map((y) => onHull(x, y, s, 0.02)), 0.13, 0.09, 'side', { up: [0, 0, 1] });
    // the posts of the gate
    for (const x of [680, 754]) Y.beam([at(x, 606, s * (half(x, 590) - 0.03)), at(x, 568, s * (half(x, 575) - 0.03))], 0.17, 0.12, 'gold', { up: [0, 0, 1] });
    // gun ports with their frames, and brass rings above them
    for (const x of [560, 633, 785, 853]) {
      const y = x < 800 ? 633 : 632;
      for (const [dx, dy, w, h] of [[-12, 0, 5, 27], [12, 0, 5, 27], [0, -13, 28, 6], [0, 13, 28, 5]]) {
        const q = onHull(x + dx, y + dy, s, 0.02);
        Y.add(box(0.12, h / M, w / M), 'side', { p: q });
      }
      const q = onHull(x, y, s);
      Y.spar([[q[0] - s * 0.1, q[1], q[2]], [q[0] + s * 0.13, q[1], q[2]]], 0.075, 0.07, 'iron', 8).add(cyl(0.055, 0.055, 0.01, 8), 'iron', { p: [q[0] + s * 0.13, q[1], q[2]], r: [0, 0, Math.PI / 2], dim: 0.12 });
    }
    for (const x of [635, 787]) Y.add(new T.TorusGeometry(0.115, 0.032, 5, 14), 'gold', { p: onHull(x, 592, s, 0.02), r: [0, Math.PI / 2, 0] });
    // hawse holes: a brass boss with a dark mouth, where the anchor chains come out
    for (const [x, y, r] of [[448, 622, 0.31], [1018, 621, 0.21]]) {
      const q = onHull(x, y, s),
        e = onHull(x + 6, y, s),
        f = onHull(x - 6, y, s);
      v0.set(-(e[2] - f[2]) * s, 0.1, (e[0] - f[0]) * s).normalize();
      if (v0.x * s < 0) v0.multiplyScalar(-1);
      const m = new T.Matrix4().compose(new T.Vector3(...q), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v0), new T.Vector3(r, r, r));
      Y.add(lathe([[0.42, 0.02], [0.42, 0.42], [0.55, 0.5], [0.66, 0.38], [0.74, 0.32], [0.88, 0.36], [1, 0.22], [1.02, -0.2]].reverse(), 18), 'gold', { m, rep: [5, 0.6], out: (p) => [p[0] - q[0] + v0.x * 0.2, p[1] - q[1], p[2] - q[2] + v0.z * 0.2] });
      Y.add(new T.CircleGeometry(0.45, 10).rotateX(-Math.PI / 2), 'iron', { m: m.clone().multiply(new T.Matrix4().makeTranslation(0, 0.34, 0)), dim: 0.08 });
    }
  }
  // keel, stem and stern post, gilt down the sides
  Y.beam([at(331, 759), at(500, 759), at(700, 759), at(900, 759), at(975, 757)], 0.2, 0.2, (n) => (Math.abs(n.x) > 0.5 ? 'side' : 'gold'), { up: [1, 0, 0], dim: 0.6 });
  Y.beam([at(955, 757), at(985, 748), at(1016, 731), at(1046, 706), at(1070, 674), at(1087, 638), at(1099, 598), at(1106, 555), at(1108, 520)], 0.34, 0.19, 'gold', { up: [1, 0, 0], dim: 0.72 });
  Y.beam([at(268, 602), at(282, 622), at(300, 650), at(314, 690), at(330, 764)], 0.18, 0.18, 'side', { up: [1, 0, 0] });
  // the rudder
  {
    const o = [[277, 613], [273, 646], [254, 686], [262, 735], [258, 757], [309, 763], [314, 740], [296, 650], [292, 619]],
      sh = new T.Shape(o.map(([x, y]) => new T.Vector2(x, -y))),
      g = new T.ExtrudeGeometry(sh, { depth: 0.13, bevelEnabled: false });
    const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) P.setXYZ(i, P.getZ(i) - 0.065, Yp(-P.getY(i)), Zp(P.getX(i)));
    g.computeVertexNormals();
    Y.add(g, (n) => (Math.abs(n.x) > 0.5 ? 'side' : 'stern'), {});
  }
}

/* ---------- the castle at the stern ---------- */
function castle(Y, G) {
  // the transom under the counter, and the high back above the gallery
  Y.add(
    surface(12, 12, (u, v) => {
      const py = lerp(764, 604, v),
        px = POST(py);
      return at(px - 1, py, (u * 2 - 1) * half(px, py));
    }),
    'stern',
    { out: [0, 0, 1] },
  );
  const crown = (x) => 451 - 19 * soft(0.85, 0.12, Math.abs(x)) + 4 * soft(0.12, 0, Math.abs(x)),
    back = (d) =>
      surface(16, 6, (u, v) => {
        const x = (u * 2 - 1) * lerp(1.2, 1.06, v),
          py = lerp(520, crown(x), v);
        return [x, Yp(py), Zp(lerp(236, 228, v)) - d];
      });
  Y.add(back(0), 'stern', { out: [0, 0, 1] }).add(back(0.12), 'hull', { out: [0, 0, -1], rep: [2, 1.2] });
  const crest = (px, py, h, d, sg) => [((px - 697) / M) * 1.12, Yp(484 + (py - 1228) * 1.22), Zp(232 - (py - 1228) * -0.09) + sg * (h * 1.3 + d)];
  carving(Y, 'crest', 'stern', (x, y, h) => crest(x, y, h, 0.015, 1), { out: [0, 0, 1] });
  carving(Y, 'crest', 'gold', (x, y, h) => crest(x, y, h, 0.14, -1), { out: [0, 0, -1], rep: [1, 0.2] });
  Y.beam(span(-1.08, 1.08, 20).map((x) => [x, Yp(crown(x)), Zp(228) - 0.05]), 0.24, 0.12, 'gold');
  for (const s of [-1, 1]) {
    Y.beam([[s * 1.24, Yp(540), Zp(225)], [s * 1.15, Yp(518), Zp(231)], [s * 1.08, Yp(490), Zp(230)], [s * 1.05, Yp(447), Zp(226)]], 0.17, 0.17, 'gold', { up: [1, 0, 0] });
    for (const k of [0, 1]) Y.add(new T.TorusGeometry(0.1 - k * 0.04, 0.03, 5, 12), 'gold', { p: [s * 0.14, Yp(434), Zp(226) + 0.02] });
  }
  // the gallery: one belt of mouldings, windows and leads, all the way round. [px, half breadth], then [py, how far it stands out, how far the roof has drawn in]
  const belt = [[420, 1.82], [413, 2.06], [394, 2.3], [338, 2.3], [318, 2.06], [312, 1.84], [270, 1.76], [238, 1.62], [222, 1.5], [213, 1.27]],
    rows = [[612, -0.16, 0], [607, 0.0, 0], [605, 0.07, 0], [602, 0.07, 0], [600, 0.02, 0], [588, 0.02, 0], [586, 0.075, 0], [582, 0.075, 0], [580, 0.0, 0], [549, 0.0, 0], [547, 0.05, 0], [543, 0.11, 0], [539, 0.11, 0], [538, 0.04, 0], [526, 0.0, 0.45], [512, -0.02, 1]];
  const ring = [];
  belt.forEach(([px, x]) => ring.push([px, x]));
  for (const x of [0.85, 0.42, 0, -0.42, -0.85]) ring.push([213, x]);
  [...belt].reverse().forEach(([px, x]) => ring.push([px, -x]));
  // which way is out at each corner of the belt
  const away = ring.map((q, i) => {
    const a = ring[Math.max(0, i - 1)],
      b = ring[Math.min(ring.length - 1, i + 1)],
      dx = b[1] - a[1],
      dz = Zp(b[0]) - Zp(a[0]),
      l = Math.hypot(dx, dz);
    return [dz / l, -dx / l];
  });
  const N = ring.length - 1,
    sharp = (f) => {
      const g = f.toNonIndexed();
      g.computeVertexNormals();
      return g;
    };
  Y.add(
    sharp(
      surface(N, rows.length - 1, (u, v) => {
        const i = Math.round(u * N),
          [py, o, inn] = rows[Math.round(v * (rows.length - 1))],
          [px, x] = ring[i],
          [ax, az] = away[i],
          // the leads run up to the side of the ship
          home = [Math.sign(x) * Math.min(Math.abs(x), half(Math.max(px, 236), py) - 0.03), Zp(Math.max(px, 235))];
        return [lerp(x + ax * o, home[0], inn), Yp(py), lerp(Zp(px) + az * o, home[1], inn)];
      }),
    ),
    (n, p) => (n.y > 0.4 && Math.abs(p[0]) > 1.3 ? 'roof' : n.z > 0.8 ? 'stern' : 'side'),
    { out: (p) => [Math.sign(p[0]) * (Math.abs(p[0]) > 1.3 ? 1 : 0), 0, Math.abs(p[0]) > 1.3 ? 0.2 : 1] },
  );
  // its floor
  Y.add(surface(2, 1, (u, v) => [(u * 2 - 1) * 1.4, Yp(608), Zp(lerp(214, 270, v))]), 'hull', { out: [0, -1, 0], dim: 0.7 });
  for (const s of [-1, 1]) {
    // pillars between the lights
    for (const [px, x] of [[394, 2.31], [366, 2.31], [338, 2.31], [312, 1.86], [270, 1.77], [240, 1.64]]) Y.beam([at(px, 580, s * x), at(px, 547, s * x)], 0.07, 0.06, 'gold', { up: [0, 0, 1] });
    for (const x of [1.24, 0.75, 0.25]) Y.beam([[s * x, Yp(585), Zp(210)], [s * x, Yp(546), Zp(210)]], 0.09, 0.08, 'gold', { up: [0, 0, 1] });
    // the turret: a leaded dome above, a carved drop below
    const c = [s * 1.78, 0, Zp(366)],
      dome = (pts, o) => Y.add(lathe(pts, 16), (n) => (n.y > 0.62 ? 'roof' : 'side'), { p: [c[0], 0, c[2]], s: [0.72, 1, 1], out: (p) => [p[0] - c[0], (o || 0) * 0.5, p[2] - c[2]] });
    dome([[0.83, Yp(541)], [0.8, Yp(535)], [0.6, Yp(522)], [0.36, Yp(514)], [0.1, Yp(511)], [0.05, Yp(506)], [0.055, Yp(503)], [0.0, Yp(498)]], 1);
    dome([[0.72, Yp(608)], [0.6, Yp(616)], [0.36, Yp(628)], [0.17, Yp(634)], [0.2, Yp(638)], [0.12, Yp(645)], [0.09, Yp(652)], [0.0, Yp(656)]], -1);
  }
  // the balcony the great cabin opens on
  Y.beam([[-1.3, Yp(587), Zp(203)], [1.3, Yp(587), Zp(203)]], 0.09, 0.07, 'gold').beam([[-1.3, Yp(605), Zp(205)], [1.3, Yp(605), Zp(205)]], 0.2, 0.08, 'gold');
  for (let i = 0; i <= 18; i++) Y.beam([[lerp(-1.27, 1.27, i / 18), Yp(604), Zp(203)], [lerp(-1.27, 1.27, i / 18), Yp(588), Zp(203)]], i % 6 ? 0.045 : 0.09, i % 6 ? 0.045 : 0.09, 'gold', { up: [0, 0, 1] });
  // three great lanterns
  for (const [x, py] of [[-1.05, 446], [1.05, 446], [0, 429]]) lantern(Y, G, [x, Yp(py), Zp(226)]);
}
function lantern(Y, G, [x, y, z], k = 1) {
  const o = (h) => [x, y + h * k, z];
  Y.add(lathe([[0.03, 0], [0.05, 0.03], [0.03, 0.06], [0.1, 0.1], [0.115, 0.13]].map((q) => [q[0] * k, q[1] * k]).reverse(), 8), 'gold', { p: o(0), out: (p) => [p[0] - x, 0, p[2] - z] });
  Y.add(lathe([[0.19, 0.35], [0.17, 0.38], [0.08, 0.46], [0.035, 0.48], [0.04, 0.51], [0, 0.57]].map((q) => [q[0] * k, q[1] * k]), 6), 'gold', { p: o(0), dim: 0.7, out: (p) => [p[0] - x, 0.2, p[2] - z] });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU,
      c = Math.cos(a),
      s = Math.sin(a);
    Y.beam([[x + s * 0.11 * k, y + 0.12 * k, z + c * 0.11 * k], [x + s * 0.155 * k, y + 0.36 * k, z + c * 0.155 * k]], 0.022 * k, 0.022 * k, 'gold');
  }
  G.add(cyl(0.135 * k, 0.095 * k, 0.23 * k, 6), [0xe08a34, 0xffc872], { p: o(0.24) });
}

/* ---------- decks ---------- */
function decks(Y) {
  const floor = (a, b, y) =>
    Y.add(
      (() => {
        const w = (px) => Math.max(0.03, half(px, Math.min(598, 600 - (y - 0.85) * M)) - 0.04),
          g = surface(2, Math.ceil((b - a) / 18), (u, v) => [(u * 2 - 1) * w(lerp(a, b, v)), y, Zp(lerp(a, b, v))]),
          P = g.attributes.position;
        for (let i = 0; i < P.count; i++) g.attributes.uv.setXY(i, P.getZ(i) / 2.4 + 9, P.getX(i) / 1.42 + 9.2);
        return g;
      })(),
      'deck',
      { out: [0, 1, 0] },
    );
  floor(233, 436, POOP);
  floor(434, 587, QUARTER);
  floor(583, 934, WAIST);
  floor(930, 1112, FORE);
  // the sill of the gate, out to the planks
  for (const s of [-1, 1]) Y.beam([at(683, 599, s * 1.98), at(751, 599, s * 1.98)], 0.26, 0.07, 'spar');
  // breaks between the decks: planked, gilt along the top, a balustrade with a way down on either side
  const brk = (px, y0, y1, dir, gap) => {
    const w = half(px, 575) - 0.08,
      z = Zp(px);
    Y.add(new T.PlaneGeometry(w * 2, y1 - y0), 'hull', { p: [0, (y0 + y1) / 2, z], rep: [3, 1], out: [0, 0, dir] });
    Y.beam([[-w, y1, z], [w, y1, z]], 0.12, 0.09, 'gold');
    const g = w - gap;
    Y.beam([[-g, y1 + 0.42, z], [g, y1 + 0.42, z]], 0.1, 0.07, 'gold');
    const n = Math.round(g * 9);
    for (let i = 0; i <= n; i++) Y.beam([[lerp(-g, g, i / n), y1, z], [lerp(-g, g, i / n), y1 + 0.4, z]], i % n ? 0.05 : 0.1, i % n ? 0.05 : 0.1, 'spar', { up: [0, 0, 1] });
    if (!gap) return;
    for (const s of [-1, 1]) {
      const k = Math.round((y1 - y0) / 0.16),
        x = s * (w - gap / 2 + 0.03);
      for (let i = 0; i < k; i++) Y.add(box(gap - 0.1, 0.045, 0.2), 'spar', { p: [x, y1 - ((i + 0.5) * (y1 - y0)) / k, z + dir * (0.1 + i * 0.17)] });
      for (const e of [-1, 1]) Y.beam([[x + (e * gap) / 2, y1 + 0.02, z], [x + (e * gap) / 2, y0 + 0.05, z + dir * k * 0.18]], 0.05, 0.16, 'spar');
    }
  };
  brk(586, WAIST, QUARTER, -1, 0.62);
  brk(435, QUARTER, POOP, -1, 0.55);
  brk(931, WAIST, FORE, 1, 0.62);
  // the door of the great cabin, and its light
  Y.add(box(0.62, 0.6, 0.06), 'gold', { p: [0, WAIST + 0.3, Zp(587)] }).add(box(0.5, 0.54, 0.08), 'wood', { p: [0, WAIST + 0.27, Zp(587)] });
  // the main hatch under its grating
  Y.add(new T.PlaneGeometry(1.46, 1.66).rotateX(-Math.PI / 2), 'grate', { p: [0, WAIST + 0.125, Zp(716)], r: [0, 0, 0] });
  for (const s of [-1, 1]) {
    Y.beam([[s * 0.7, WAIST + 0.07, Zp(716) - 0.86], [s * 0.7, WAIST + 0.07, Zp(716) + 0.86]], 0.13, 0.15, 'gold', { dim: 0.85 });
    Y.beam([[-0.76, WAIST + 0.07, Zp(716) + s * 0.8], [0.76, WAIST + 0.07, Zp(716) + s * 0.8]], 0.13, 0.15, 'gold', { dim: 0.85 });
  }
  // capstan, casks, a coil in its tub, chests, the skylight
  const turned = (pts, x, y, z, name = 'spar', n = 10, dim = 1) => Y.add(lathe(pts, n), name, { p: [x, y, z], rep: [4, 1], dim, out: (p) => [p[0] - x, 0.3, p[2] - z] });
  Y.add(box(0.5, 0.09, 0.5), 'spar', { p: [0, WAIST + 0.045, Zp(832)] });
  turned([[0.2, 0.08], [0.13, 0.2], [0.13, 0.42], [0.22, 0.5], [0.23, 0.58], [0.1, 0.62], [0, 0.63]], 0, WAIST, Zp(832));
  const cask = (x, z, k) => {
    turned([[0.17, 0], [0.22, 0.14], [0.225, 0.26], [0.2, 0.42], [0.17, 0.42], [0.16, 0.38], [0, 0.38]].map((q) => [q[0] * k, q[1] * k]), x, WAIST, z);
    for (const h of [0.1, 0.32]) Y.add(cyl(0.222 * k, 0.216 * k, 0.03 * k, 10, true), 'iron', { p: [x, WAIST + h * k, z] });
  };
  cask(1.5, Zp(795), 1);
  cask(1.52, Zp(826), 0.8);
  cask(-1.5, Zp(828), 0.85);
  for (let i = 0; i < 3; i++) Y.add(new T.TorusGeometry(0.2 - i * 0.03, 0.035, 5, 12), 'rope', { p: [-1.45, WAIST + 0.04 + i * 0.06, Zp(630)], r: [Math.PI / 2, 0, 0], rep: [14, 1] });
  Y.add(box(0.34, 0.26, 0.42), 'wood', { p: [0, POOP + 0.13, Zp(292)] }).add(box(0.42, 0.05, 0.5), 'gold', { p: [0, POOP + 0.28, Zp(292)], dim: 0.8 });
  for (const s of [-1, 1]) Y.add(box(0.28, 0.24, 0.3), 'wood', { p: [s * 0.95, FORE + 0.12, Zp(1022)], r: [0, s * 0.4, 0] }).add(box(0.32, 0.04, 0.34), 'gold', { p: [s * 0.95, FORE + 0.25, Zp(1022)], r: [0, s * 0.4, 0], dim: 0.8 });
  // bitts for the bowsprit
  for (const s of [-1, 1]) Y.beam([[s * 0.17, FORE, Zp(1040)], [s * 0.17, FORE + 0.6, Zp(1040)]], 0.12, 0.12, 'spar', { up: [0, 0, 1] });
  Y.beam([[-0.36, FORE + 0.42, Zp(1040)], [0.36, FORE + 0.42, Zp(1040)]], 0.1, 0.1, 'spar');
  // the helm: two wheels on one shaft
  const hz = Zp(486),
    hy = QUARTER + 0.52;
  for (const e of [-1, 1]) {
    const z = hz + e * 0.15;
    Y.beam([[-0.16 * e, QUARTER, z - e * 0.06], [0, hy, z - e * 0.06]], 0.07, 0.07, 'spar', { up: [0, 0, 1] }).beam([[0.16 * e, QUARTER, z - e * 0.06], [0, hy, z - e * 0.06]], 0.07, 0.07, 'spar', { up: [0, 0, 1] });
    Y.add(new T.TorusGeometry(0.31, 0.03, 5, 16), 'spar', { p: [0, hy, z], rep: [6, 1] }).add(new T.TorusGeometry(0.2, 0.014, 4, 12), 'gold', { p: [0, hy, z], rep: [6, 1] });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI + 0.2;
      Y.spar([[Math.cos(a) * 0.43, hy + Math.sin(a) * 0.43, z], [-Math.cos(a) * 0.43, hy - Math.sin(a) * 0.43, z]], 0.018, 0.018, 'spar', 4);
    }
  }
  Y.spar([[0, hy, hz - 0.22], [0, hy, hz + 0.22]], 0.06, 0.06, 'gold', 7);
  // boarding steps on either side
  for (const s of [-1, 1]) {
    const x0 = 2.02,
      x1 = 3.12,
      y = (x) => lerp(WAIST - 0.02, -0.14, (x - x0) / (x1 - x0));
    for (let i = 0; i < 9; i++) {
      const x = lerp(x0 + 0.05, x1 - 0.04, i / 8);
      Y.add(box(0.2, 0.04, 1.0), 'spar', { p: [s * x, y(x) + 0.05, Zp(717)] });
    }
    for (const px of [677, 757]) {
      const z = Zp(px);
      Y.beam([[s * x0, y(x0), z], [s * x1, y(x1), z]], 0.07, 0.2, 'spar').beam([[s * (x0 - 0.05), y(x0) + 0.5, z], [s * x1, y(x1) + 0.42, z]], 0.07, 0.06, 'spar');
      Y.beam([[s * x1, y(x1) - 0.12, z], [s * x1, y(x1) + 0.48, z]], 0.1, 0.1, 'spar', { up: [0, 0, 1] });
      for (let i = 1; i < 6; i++) {
        const x = lerp(x0, x1, i / 6);
        Y.beam([[s * x, y(x), z], [s * x, y(x) + 0.46, z]], 0.035, 0.035, 'spar', { up: [0, 0, 1] });
      }
    }
  }
}

/* ---------- the bow ---------- */
function figurehead(Y) {
  // from the front the painting has another picture of him
  const him = (n, p) => (n.z < (p[1] > Yp(568) ? -0.9 : -0.66) && Math.abs(n.y) < 0.75 ? 'face' : 'bow');
  for (const s of [-1, 1]) {
    // brows, eyes and horns, which a flat cutting cannot give him
    Y.add(sph(0.032, 6), 'gold', { p: at(1229, 540, s * 0.09), dim: 2.2 }).beam([at(1220, 535, s * 0.1), at(1230, 536, s * 0.115), at(1240, 543, s * 0.06)], 0.03, 0.025, 'gold');
    Y.spar([at(1222, 534, s * 0.08), at(1209, 524, s * 0.17), at(1202, 511, s * 0.2)], 0.036, 0.006, 'gold', 5).spar([at(1218, 545, s * 0.1), at(1206, 541, s * 0.2), at(1196, 534, s * 0.25)], 0.028, 0.005, 'gold', 5);
    carving(Y, 'dragon', him, (x, y, h) => at(x, y, s * h * (y < 562 ? lerp(1, 0.45, soft(1212, 1244, x)) : 1)), { out: [s, 0, 0] });
    carving(Y, 'beard', 'bow', (x, y, h) => at(x, y, s * (h + 0.02)), { out: [s, 0, 0] });
    for (const e of [-1, 1]) {
      // wings spread back and out
      carving(Y, 'wing', 'bow', (x, y, h) => at(x - 2, y, s * (0.1 + ((1184 - x) / 68) * 0.85 + e * (h + 0.012))), { out: [s * e, 0, 0], dim: e < 0 ? 0.8 : 1 });
      // the scrollwork leaves the planks at the cheek of the bow and closes under his breast
      carving(
        Y,
        'scroll',
        'bow',
        (x, y, h) => {
          const k = soft(1040, 1130, x),
            w = lerp(half(Math.min(x, 1085), y) + 0.03, 0.16 + (1168 - x) * 0.006, k);
          return at(x, y, s * (w + e * h));
        },
        { out: [s * e, 0, 0], dim: e < 0 ? 0.6 : 1 },
      );
      carving(Y, 'horn', 'bow', (x, y, h) => at(x, y, s * (0.34 + (1135 - x) * 0.006 + e * (h + 0.02))), { out: [s * e, 0, 0] });
    }
  }
}
function anchors(Y) {
  const link = (a, b, i) => {
    v0.set(...a);
    v1.set(...b);
    const d = v1.clone().sub(v0),
      q = new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 0, 0), d.clone().normalize()).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), i % 2 ? 1.2 : -0.35));
    Y.add(new T.TorusGeometry(0.052, 0.017, 4, 8), 'iron', { m: new T.Matrix4().compose(v0.add(v1).multiplyScalar(0.5), q, new T.Vector3(1.5, 1, 1)), rep: [3, 1] });
  };
  for (const s of [-1, 1])
    for (const [hx, hy, ax, ay, X, turn, sag] of [[448, 623, 334, 672, 2.72, 0.5, 0.62], [1018, 622, 1026, 672, 2.5, -0.5, 0.5]]) {
      const a = onHull(hx, hy, s, 0.06),
        b = at(ax, ay, s * X),
        q = (t) => a.map((v, i) => lerp(v, b[i], t) - (i === 1 ? sag * 4 * t * (1 - t) * (0.6 + 0.4 * t) : 0));
      let len = 0;
      for (let i = 0; i < 40; i++) len += Math.hypot(...q(i / 40).map((v, k) => v - q((i + 1) / 40)[k]));
      const n = Math.round(len / 0.115);
      for (let i = 0; i < n; i++) link(q(i / n), q((i + 1) / n), i);
      const m = new T.Matrix4().makeRotationY(s * turn).setPosition(...b);
      for (const e of [-1, 1])
        carving(
          Y,
          'anchor',
          'anchor',
          (x, y, h) => {
            v0.set(e * h, -(y - 672) / M, -(x - 1025) / M).applyMatrix4(m);
            return v0.toArray();
          },
          { out: [e * Math.cos(turn), 0, -e * s * Math.sin(turn)] },
        );
      // its stock lies across the arms
      const c = v0.set(0, -(702 - 672) / M, 0).applyMatrix4(m).toArray(),
        d = [Math.cos(turn) * 0.42, 0, -s * Math.sin(turn) * 0.42];
      Y.spar([c.map((v, i) => v - d[i]), c.map((v, i) => v + d[i])], 0.045, 0.045, 'iron', 6);
      for (const e of [-1, 1]) Y.add(sph(0.065, 6), 'iron', { p: c.map((v, i) => v + e * d[i]) });
    }
}

/* ---------- masts, sails, ropes ---------- */
// px of the mast, then rows of the page: head, cross-trees, foot
const MASTS = {
  main: { x: 560, top: 38, tree: 238, foot: 556, r: 0.125 },
  fore: { x: 921, top: 77, tree: 264, foot: 602, r: 0.12 },
  mizzen: { x: 425, top: 145, tree: 246, foot: 520, r: 0.09 },
};
function rigging(Y) {
  for (const { x, top, tree, foot, r } of Object.values(MASTS)) {
    Y.spar([at(x, foot), at(x, tree - 34)], r, r * 0.8, 'spar', 10, { dim: 0.85 }).spar([at(x + 3, tree + 4), at(x + 3, top)], r * 0.6, r * 0.34, 'spar', 8);
    Y.add(sph(r * 0.5, 7), 'spar', { p: at(x + 3, top) });
    for (const y of [foot - 12, foot - 40, lerp(foot, tree, 0.42), lerp(foot, tree, 0.6), tree + 26]) Y.add(cyl(r * 1.08, r * 1.1, 0.07, 10, true), 'rope', { p: at(x, y), rep: [1, 3] });
    for (const y of [tree - 8, tree - 32]) Y.add(cyl(r * 1.3, r * 1.3, 0.05, 8), 'spar', { p: at(x + 1, y) });
    // the top a lookout stands in
    const R = x === 425 ? 0.3 : 0.44,
      p = at(x, tree);
    Y.add(lathe([[r, -0.14], [R * 0.8, -0.05], [R, -0.03], [R, 0.05]], 14), 'spar', { p, rep: [6, 1], out: (q) => [q[0] - p[0], -0.3, q[2] - p[2]] });
    Y.add(new T.CircleGeometry(R, 14).rotateX(-Math.PI / 2), 'nest', { p: [p[0], p[1] + 0.05, p[2]] });
    if (x !== 425) {
      Y.add(new T.TorusGeometry(R, 0.022, 4, 16), 'spar', { p: [p[0], p[1] + 0.27, p[2]], r: [Math.PI / 2, 0, 0], rep: [6, 1] });
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU;
        Y.beam([[p[0] + Math.sin(a) * R, p[1] + 0.04, p[2] + Math.cos(a) * R], [p[0] + Math.sin(a) * R, p[1] + 0.27, p[2] + Math.cos(a) * R]], 0.035, 0.035, 'spar', { up: [0, 0, 1] });
      }
    }
  }
  // square sails, filled from behind: mast, yard row, half yard, rows of the sail's head and corners, half its head and foot, hollow of the foot, belly
  for (const [mast, yard, hy, head, corner, wh, wf, arc, deep, cloth] of [
    ['main', 276, 2.72, 283, 447, 2.4, 2.24, 24, 77, 'course'],
    ['main', 128, 1.68, 134, 236, 1.43, 1.88, 17, 54, 'top'],
    ['fore', 281, 2.5, 288, 452, 2.2, 2.06, 24, 76, 'course'],
    ['fore', 160, 1.55, 166, 265, 1.32, 1.74, 16, 48, 'top'],
  ]) {
    const x0 = MASTS[mast].x + 14,
      f = (u, v) => {
        const py = head + (corner - arc * (1 - u * u) - head) * v,
          x = u * lerp(wh, wf, v ** (cloth === 'top' ? 1 : 1.6)),
          full = (Math.sin(Math.PI * v ** 0.85) + 0.42 * v * (1 - u * u)) * (1 - 0.84 * u * u);
        return at(x0 + deep * full, py, x);
      };
    // seen from the bow its left is the starboard side
    Y.add(
      surface(14, 10, (u, v) => f(1 - u * 2, v)),
      cloth,
      { out: [0, 0, -1], two: 'top', dim: 0.92, sway: (_, v) => v * (1 - v) * 0.16 },
    );
    const spar = at(x0 - 3, yard);
    for (const s of [-1, 1]) Y.spar([[0, spar[1], spar[2]], [s * hy, spar[1], spar[2]]], 0.062, 0.038, 'spar', 7).add(sph(0.045, 5), 'spar', { p: [s * hy, spar[1], spar[2]] });
    for (let i = -4; i <= 4; i++) if (i) Y.add(cyl(0.07, 0.07, 0.05, 6, true), 'rope', { p: [(i / 4.3) * wh, spar[1], spar[2]], r: [0, 0, Math.PI / 2], rep: [1, 2] });
    for (const s of [-1, 1]) {
      // lifts to the mast, sheets from the corners down
      const up = at(MASTS[mast].x, cloth === 'top' ? yard - 38 : yard - 40, s * 0.05);
      Y.rope([s * hy * 0.94, spar[1], spar[2]], up).rope([s * hy * 0.5, spar[1], spar[2]], up);
      const c = f(s, 1);
      if (cloth === 'top') Y.rope(c, at(MASTS[mast].x + 11, mast === 'main' ? 276 : 281, s * (mast === 'main' ? 2.55 : 2.35)));
      else for (const d of [22, -34]) Y.rope(c, onHull(MASTS[mast].x + d - (mast === 'main' ? 20 : 0), RAIL(MASTS[mast].x + d - 20), s, -0.05));
      Y.add(sph(0.035, 4), 'rope', { p: c });
    }
  }
  // the lateen aft on its gaff and boom, and two jibs on their stays
  const cloth = (name, [a, b, c, d], belly) =>
    Y.add(
      surface(9, 9, (u, v) => {
        const x = lerp(lerp(d[0], c[0], u), lerp(a[0], b[0], u), v),
          y = lerp(lerp(d[1], c[1], u), lerp(a[1], b[1], u), v);
        return at(x, y, belly * Math.sin(Math.PI * u) * Math.sin(Math.PI * clamp(v, 0, 1)));
      }),
      name,
      { two: true, out: [1, 0, 0], sway: (_, v) => v * (1 - v) * 0.2 },
    );
  cloth('spanker', [[300, 199], [513, 326], [496, 429], [236, 405]], 0.22);
  cloth('jib0', [[985, 297], [993, 297], [1203, 479], [1044, 479]], 0.26);
  cloth('jib1', [[1049, 269], [1057, 269], [1293, 451], [1126, 451]], 0.3);
  Y.spar([at(291, 191, -0.06), at(518, 330, -0.06)], 0.045, 0.05).spar([at(216, 406, -0.05), at(512, 439, -0.05)], 0.045, 0.05);
  Y.rope(at(304, 201), at(239, 404)).rope(at(304, 201), at(421, 201)).rope(at(356, 226), at(421, 206));
  for (const [x, y] of [[302, 414], [363, 421]]) Y.add(new T.TorusGeometry(0.075, 0.016, 4, 8), 'rope', { p: at(x, y + 2), r: [0, 0, 0] });
  // the bowsprit
  Y.spar([at(1030, 556), at(1158, 522)], 0.115, 0.1, 'spar', 9).spar([at(1158, 522), at(1370, 460)], 0.1, 0.055, 'spar', 9).add(sph(0.06, 7), 'spar', { p: at(1370, 460) });
  for (const [x, y, w] of [[1161, 521, 0.13], [1230, 501, 0.24], [1327, 473, 0.24]])
    for (let i = 0; i < Math.round(w / 0.06); i++) Y.add(new T.TorusGeometry(lerp(0.112, 0.075, (x - 1161) / 180), 0.022, 4, 9), 'rope', { p: at(x + i * 4.6, y - i * 1.35), r: [0.28, 0, 0], rep: [8, 1] });
  // stays, as the painting strings them
  for (const [a, b, r = 0.018, sag = 0] of [
    [[921, 126], [1329, 463]], [[925, 159], [1226, 492]], [[562, 88], [897, 243]], [[562, 88], [433, 199]], [[431, 205], [543, 262]], [[587, 252], [880, 430]],
    [[596, 250], [917, 160], 0.017, 0.22], [[596, 252], [917, 170], 0.017, 0.3], [[1050, 474], [1015, 519]], [[1100, 472], [1060, 517]], [[1137, 434], [1103, 512]], [[1135, 503], [1218, 496]],
  ])
    Y.rope(at(...a), at(...b), r, sag);
  Y.spar([at(1322, 478), at(1300, 520), at(1258, 565), at(1206, 593)], 0.014, 0.014, 'rope', 3);
  for (const s of [-1, 1]) {
    Y.rope(at(1320, 475, s * 0.05), at(1108, 530, s * 0.42)).rope(at(686, 577, s * 1.75), at(895, 452, s * 1.98)).rope(at(320, 490, s * 1.4), at(548, 444, s * 2.1));
    // shrouds: dead-eyes on a channel, four ropes to the top, ratlines across
    for (const [feet, row, top, tx, tw, low, deck] of [
      [[474, 496, 517, 538], 547, 246, 552, 12, 508, [454, 556, 552]],
      [[863, 883, 903, 924], 576, 272, 913, 11, 537, [848, 940, 580]],
      [[375, 395, 415], 487, 252, 420, 6, 477, null],
    ]) {
      const off = deck ? 0.26 : 0.02,
        foot = feet.map((x) => onHull(x, row, s, off)),
        eye = feet.map((x, i) => at(x + (tx - x) * 0.1, low, s * (Math.abs(foot[i][0]) - 0.07))),
        head = feet.map((_, i) => at(tx + (i / (feet.length - 1) - 0.5) * tw, top, s * 0.16));
      if (deck) {
        Y.beam([onHull(deck[0], deck[2], s, 0.12), onHull((deck[0] + deck[1]) / 2, deck[2], s, 0.12), onHull(deck[1], deck[2], s, 0.12)], 0.36, 0.07, 'spar');
        for (const f of feet) Y.rope(onHull(f, deck[2], s, 0.22), onHull(f + 1, deck[2] + 32, s, 0.02), 0.02);
      }
      feet.forEach((_, i) => {
        Y.rope(eye[i], head[i], 0.02);
        const k = deck ? 1 : 0.55;
        // two hearts of wood and the lanyards between them
        for (const t of [0.12, 0.88]) Y.add(sph(0.075 * k, 6), 'spar', { p: foot[i].map((v, j) => lerp(v, eye[i][j], t)), s: [0.6, 1.1, 1] });
        for (const e of [-1, 0, 1]) Y.rope([foot[i][0], foot[i][1] + 0.05, foot[i][2] + e * 0.045 * k], [eye[i][0], eye[i][1] - 0.03, eye[i][2] + e * 0.045 * k], 0.016 * k);
      });
      const n = deck ? 15 : 12;
      for (let j = 1; j < n; j++) {
        const t = j / n - 0.02,
          q = (i) => eye[i].map((v, a) => lerp(v, head[i][a], t));
        for (let i = 0; i < feet.length - 1; i++) Y.rope(q(i), q(i + 1), 0.0125);
      }
    }
  }
}

export function galleon(glow) {
  const Y = new Yard(),
    G = new Kit(),
    g = new T.Group();
  hull(Y);
  castle(Y, G);
  decks(Y);
  figurehead(Y);
  anchors(Y);
  rigging(Y);
  const m = new T.Mesh(Y.build(), skin());
  m.castShadow = m.receiveShadow = true;
  g.add(m, new T.Mesh(G.build(), glow));
  if (typeof Image !== 'undefined') fetchUnlit();
  return g;
}
