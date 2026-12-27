// The creatures of light: porcelain, gold leaf, something burning inside.
import { T, CASTER, clamp, glowMat, charMat, part } from './gfx.js';
import { wispHere, wispModel } from './wisp.js';
import { BOSSES } from './bosses.js';
import { hartModel } from './hart.js';
import { stillModel, KINDS } from './horde.js';
import { localHere, localLook, localModel } from './locals.js';
import { HOSTS, hostLook, hostModel } from './host.js';
import { crazed, filigree, mended } from './filigree.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  _p = V();

// engraved metal, for those with any on them
const LOOKS = { wisp: { trim: 0xd09a48, vein: 0, hone: 0.42 }, hart: { trim: 0xc0923e, vein: 0xc87c20, hone: 0.42, mended: 1 }, aurelienne: { trim: 0xc8923a, vein: 0xe08a20, hone: 0.42, mended: 1 } };
LOOKS.choir = LOOKS.lamp = LOOKS.duel = LOOKS.stag = LOOKS.aurelienne; // Evensong, Ignace, Sorrel and Florimond. The Choirling is one of those with hands, above
// a boss is 'boss:' and its name in bosses.js
export function foeModel(kind) {
  const who = kind.startsWith('boss') ? kind.slice(5) || 'aurelienne' : null;
  const borrowed = who && BOSSES[who].body,
    own = localHere(kind),
    tall = HOSTS.includes(kind),
    look = borrowed ? hostLook(borrowed) : own ? localLook(kind) : tall ? hostLook(kind) : LOOKS[who ?? kind],
    mat = look ? charMat(0xffe6c0, 0.22, { cut: look.mended ? mended() : look.crazed ? crazed() : filigree(), ...look }) : charMat(0xffd9a0, 0.3),
    glow = glowMat(),
    root = new T.Group(),
    body = new T.Group();
  root.add(body);
  const add = (g, parent = body) => {
      const m = part(g, mat);
      parent.add(m);
      return m;
    },
    lit = (g, parent = body) => {
      const m = new T.Mesh(g, glow);
      parent.add(m);
      return m;
    };
  root.rotation.order = 'YXZ';
  // three.js works out where every bone is even of what is hidden, and most of a realm's creatures are far away
  root.updateMatrixWorld = function (force) {
    if (this.visible) T.Group.prototype.updateMatrixWorld.call(this, force);
  };
  const M = { root, body, mat, kind, atk: 0, h: 1.6 };
  if (kind === 'wisp') wispModel(M, mat, glow);
  else if (own) localModel(M, mat, glow);
  else if (tall) hostModel(M, mat, glow);
  else if (kind === 'hart') hartModel({ M, body, mat, glow });
  else if (KINDS.includes(kind)) stillModel(M, mat, glow);
  else {
    if (borrowed) hostModel(M, mat, glow, borrowed);
    BOSSES[who].model({ M, body, add, lit });
  }
  M.free = () => {
    root.removeFromParent();
    mat.dispose();
    glow.dispose();
    M.drop?.(); // bones
    if (who && !borrowed) root.traverse((m) => m.geometry && !m.geometry.userData.keep && m.geometry.dispose());
  };
  return M;
}

/* ---------- shattering: the same model, cut into thick pieces that remember where they belonged ---------- */
const broken = {};
export const mend = (kind) => delete broken[kind]; // it looks different now: cut it again (js/horde.js)
export function shatterGeo(kind) {
  if (kind.startsWith('boss:')) kind = BOSSES[kind.slice(5)].body || kind;
  if (kind === 'boss:aurelienne') kind = 'boss'; // she was here first
  const as = kind === 'wisp' && wispHere() ? 'wisp:painted' : kind; // cut again once its painting has come
  if (broken[as]) return broken[as];
  const m = foeModel(kind);
  m.update(0, 0, 0);
  const posed = m.bake?.(); // a skinned model hands over its own frozen shape
  m.root.updateMatrixWorld(true);
  const P = [],
    N = [],
    C = [],
    v = V(),
    q = V(),
    n3 = new T.Matrix3(),
    white = new T.Color(1, 1, 1);
  m.root.traverse((o) => {
    if (!o.isMesh || !o.visible || o.layers.mask === 1 << CASTER || o.material.side === T.BackSide || o.material.blending === T.AdditiveBlending) return;
    const g = posed?.get(o) || o.geometry,
      { position, normal, color } = g.attributes,
      k = o.material.isMeshBasicMaterial ? 2 : 1,
      tint = color ? white : o.material.color || white,
      n = g.index ? g.index.count : position.count,
      // a mirrored part has its triangles inside out
      turn = o.matrixWorld.determinant() < 0 ? [0, 1, -1] : [0, 0, 0];
    n3.getNormalMatrix(o.matrixWorld);
    const cut = holes(g, ((g.attributes.paint2 && o.material.userData.u?.uArt?.value) || (o.material.alphaTest && o.material.map) || null)?.image),
      corner = (w) => {
        const i = g.index ? g.index.getX(w) : w;
        if (o.isSkinnedMesh && !posed?.has(o)) {
          // bend the normal with the bones: move the point and a point just above it
          o.getVertexPosition(i, v);
          q.fromBufferAttribute(normal, i).multiplyScalar(0.01).add(_p.fromBufferAttribute(position, i));
          o.applyBoneTransform(i, q).sub(v).applyMatrix3(n3).normalize();
        } else {
          v.fromBufferAttribute(position, i);
          q.fromBufferAttribute(normal, i).applyMatrix3(n3).normalize();
        }
        v.applyMatrix4(o.matrixWorld);
        return [v.x, v.y, v.z, q.x, q.y, q.z, (color ? color.getX(i) : tint.r) * k, (color ? color.getY(i) : tint.g) * k, (color ? color.getZ(i) : tint.b) * k, ...(cut?.at(i, w - (w % 3)) || [])];
      },
      lay = (...three) => {
        for (const c of three) {
          P.push(c[0], c[1], c[2]);
          N.push(c[3], c[4], c[5]);
          C.push(c[6], c[7], c[8]);
        }
      };
    for (let j = 0; j < n; j += 3) {
      const three = [corner(j + turn[0]), corner(j + 1 + turn[1]), corner(j + 2 + turn[2])];
      if (three[0].length > 9) cut.lay(three, lay);
      else lay(...three);
    }
  });
  m.free();
  return (broken[as] = fracture(kind, P, N, C));
}

// Feathers, lace and torn hems are cut out of flat cloth by the sheet (dress in locals.js), and what the sheet leaves empty is not there to
// break. at: where a corner of such a triangle lies on the sheet. lay: hands on what there is of it, in smaller triangles along the edge
const stencils = new WeakMap(),
  MIDDLES = [[1 / 3, 1 / 3, 1 / 3], [0.7, 0.15, 0.15], [0.15, 0.7, 0.15], [0.15, 0.15, 0.7]],
  between = (a, b) => a.map((x, i) => (x + b[i]) / 2);
function holes(g, art) {
  const { paint, paint2, normal, uv } = g.attributes;
  if (!art || !(paint2 || uv)) return null;
  if (!stencils.has(art)) {
    // a quarter of the size is enough to tell
    const el = document.createElement('canvas'),
      w = (el.width = art.width >> 2),
      h = (el.height = art.height >> 2),
      c = el.getContext('2d', { willReadFrequently: true });
    c.drawImage(art, 0, 0, w, h);
    stencils.set(art, { w, h, px: c.getImageData(0, 0, w, h).data });
  }
  const { w, h, px } = stencils.get(art),
    there = (x, y) => px[(clamp((y * h) | 0, 0, h - 1) * w + clamp((x * w) | 0, 0, w - 1)) * 4 + 3] > 127,
    lay = (t, out, deep = 0) => {
      const [a, b, c] = t,
        n = MIDDLES.reduce((s, [p, q, r]) => s + there(a[9] * p + b[9] * q + c[9] * r, a[10] * p + b[10] * q + c[10] * r), 0),
        size = Math.max(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]));
      // four looks at a large one are not enough to call it whole, or empty
      if (deep < 4 && size > (n % 4 ? 0.14 : 0.3)) {
        const ab = between(a, b), bc = between(b, c), ca = between(c, a);
        for (const u of [[a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]]) lay(u, out, deep + 1);
      } else if (n > 1) out(a, b, c);
    };
  return {
    lay,
    at(i, first) {
      if (!paint2) return [uv.getX(i), uv.getY(i)];
      const f = g.index ? g.index.getX(first) : first; // one side for all three
      if (paint2.getZ(f) >= 0.85) return null;
      const x = normal.getX(f), z = normal.getZ(f);
      return Math.abs(x) > Math.abs(z) ? [paint.getZ(i), paint.getW(i)] : z > 0 ? [paint.getX(i), paint.getY(i)] : [paint2.getX(i), paint2.getY(i)];
    },
  };
}

// A breakable has one stationary painted mesh. Reuse the same cuts and
// the original sheet for every instance, leaving the new cross sections bare.
const cuts = new WeakMap();
export function propFragments(geometry) {
  if (cuts.has(geometry)) return cuts.get(geometry);
  const { position, normal, color, uv } = geometry.toNonIndexed().attributes;
  const g = fracture('prop', Array.from(position.array), Array.from(normal.array),
    Array.from(color.array, v => v / 200)); // same colour scale as propMat
  const paint = new Float32Array(g.attributes.position.count * 2).fill(-1);
  for (let i = 0; i < uv.count; i++) {
    paint[2 * i] = uv.getX(i);
    paint[2 * i + 1] = uv.getY(i);
  }
  g.setAttribute('uv', new T.BufferAttribute(paint, 2));
  cuts.set(geometry, g);
  return g;
}

function fracture(kind, P, N, C) {
  const v = V(), q = V();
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
  const n = { wisp: 9, boss: 60, hart: 28, sentinel: 32, solarius: 34, seraph: 30, bellbearer: 40, weaver: 24, choir: 18, candle: 28, hound: 9, pilgrim: 8, fledge: 7 }[kind.split(':')[0]] || 20,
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
    // three whole numbers in one, which is a good deal quicker than a string
    const k =
      ((Math.round(P[i * 3] * 500) + 16384) * 32768 + Math.round(P[i * 3 + 1] * 500) + 16384) * 32768 + Math.round(P[i * 3 + 2] * 500) + 16384;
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
  const fine = kind.startsWith('boss') ? 0.012 : 0.0009,
    deep = kind.startsWith('boss') ? 0.2 : kind === 'wisp' ? 0.07 : 0.1,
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
  return g;
}
