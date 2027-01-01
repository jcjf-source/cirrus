// The workbench of the Choir Stair: mouldings drawn along a line, square and round things turned to a profile, and panes, all put into one mesh
// for each material. Lengths are metres and textures follow the world, so that the courses of two walls that meet run on.
import { T, TAU, rng } from '../../gfx.js';
import { stone as note } from '../fit.js';
import { finishMesh } from '../pack.js';
import { INK, material } from './materials.js';

const { sin, cos, PI, abs, max, min, round, hypot } = Math, UP = new T.Vector3(0, 1, 0);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const vec = { sub, add3, cross, dot, unit };
const COATS = { carved: 1, wall: 1, chalk: 1, vellum: 1, wood: 1, metal: 1, pipe: 1 };
// what each ink is made of, when nobody says
const COAT = new Map(Object.entries({ stone: 'wall', dark: 'wall', pale: 'carved', rock: 'carved', silver: 'pipe', dull: 'pipe', brass: 'metal', gold: 'metal', bronze: 'metal', bell: 'metal', iron: 'metal', steel: 'metal', verdigris: 'metal', aged: 'metal', oak: 'wood', pine: 'wood', black: 'wood', bark: 'wood', ivory: 'chalk', ebony: 'chalk', page: 'chalk', leather: 'chalk', cloth: 'chalk', wax: 'chalk', soot: 'chalk', leaf: 'chalk', bloom: 'blossom', lilac: 'blossom', ruby: 'lancet', glass: 'metal' }).map(([k, v]) => [INK[k], v]));
export const coatOf = (ink) => COAT.get(ink) ?? 'carved';
export const shade = (ink, k) => { const o = ink.map((v) => v * k); COAT.set(o, coatOf(ink)); return o; };

export function bench(c, S, name) {
  const batches = new Map(), R = rng(311 + name.length * 7 + [...name].reduce((a, q) => a + q.charCodeAt(0), 0)), v = new T.Vector3(), n = new T.Vector3(), Nm = new T.Matrix3(); let what = name;
  const batch = (coat) => { if (!batches.has(coat)) batches.set(coat, { P: [], N: [], K: [], U: [], I: [], W: [] }); return batches.get(coat); };
  const far = /^far/.test(name) ? 0.5 : 1; const uvOf = (coat, p, m) => { const h = hypot(m[0], m[2]); return abs(m[1]) > 0.75 ? [p[0], p[2]] : [(p[0] * m[2] - p[2] * m[0]) / (h || 1), p[1]]; };
  // P, N, U: flat lists in world coordinates. U may be missing. sway: how far the wind takes it
  function push(coat, ink, P, N, I, U, { jit = 0.07, tone, sway } = {}) {
    const b = batch(coat), at = b.P.length / 3, k = 1 + R(-jit, jit), o = [R(3), R(3)], wild = !(coat in COATS);
    for (let i = 0; i < P.length; i += 3) { const p = [P[i], P[i + 1], P[i + 2]], m = [N[i], N[i + 1], N[i + 2]], v = tone ? tone[i / 3] : 1, t = v.length ? v.map((q) => q * k) : [k * v, k * v, k * v]; b.P.push(...p); b.N.push(...m); b.K.push(ink[0] * t[0], ink[1] * t[1], ink[2] * t[2]); if (U) b.U.push(U[(i / 3) * 2] + (wild ? 0 : o[0]), U[(i / 3) * 2 + 1] + (wild ? 0 : o[1])); else { const q = uvOf(coat, p, m); if (coat === 'wall') b.U.push(q[0] * far, q[1] * far); else b.U.push(q[0] + o[0], q[1] + o[1]); } b.W.push(sway ?? 0); }
    for (const i of I) b.I.push(at + i);
  }
  const tell = (P) => { if (!S.fit || what === null) return; const lo = [0, 1, 2].map((k) => { let a = Infinity; for (let i = k; i < P.length; i += 3) a = min(a, P[i]); return a; }), hi = [0, 1, 2].map((k) => { let a = -Infinity; for (let i = k; i < P.length; i += 3) a = max(a, P[i]); return a; }); S.part(what, (of) => note(S.fit, lo, hi, new T.Matrix4().elements, [0, 0, 0], { what, of })); };
  // a geometry of three.js, put into place by a matrix. Boards run their grain along their longest side
  function solid(g, M, ink, { coat = coatOf(ink), grain = coat === 'wood', wrapped = false, ...more } = {}) {
    if (S.fit) { if (more.mute) return; g.computeBoundingBox(); const { min: a, max: b } = g.boundingBox; if (what !== null) S.part(what, (of) => note(S.fit, a.toArray(), b.toArray(), new T.Matrix4().extractRotation(M).elements, M.elements.slice(12, 15), { what, of })); return; }
    const A = g.attributes.position, B = g.attributes.normal, u = g.attributes.uv, P = [], N = [], U = []; Nm.getNormalMatrix(M); let long = 1; if (grain) { g.computeBoundingBox(); const s = g.boundingBox.getSize(v).toArray(); long = s.indexOf(max(...s)); }
    for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i); n.fromBufferAttribute(B, i); if (grain) { const m = [abs(n.x), abs(n.y), abs(n.z)], side = m.indexOf(max(...m)), a = side === long ? (side + 1) % 3 : long, q = 3 - side - a, L = v.toArray(); U.push(L[q], L[a]); } else if ((wrapped || !(coat in COATS)) && u) U.push(u.getX(i), u.getY(i)); v.applyMatrix4(M); n.applyMatrix3(Nm).normalize(); P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); }
    push(coat, ink, P, N, g.index ? g.index.array : Array.from({ length: A.count }, (_, i) => i), U.length ? U : undefined, more);
  }

  // A line drawn with a profile. path: places in the world; face: the way the front of the moulding looks. A point [a, b] of the profile lies a to
  // the side of the line and b out of it. joint: how long the stones are that it is cut from
  function sweep(path, profile, face, ink, { coat = coatOf(ink), closed = false, joint = 0, ends = true, caps = true, wide, ...more } = {}) {
    const L = path.length; if (L < 2) return; const F = typeof face === 'function' ? face : () => face, T0 = path.map((p, i) => { const a = path[closed ? (i + L - 1) % L : max(0, i - 1)], b = path[closed ? (i + 1) % L : min(L - 1, i + 1)]; return unit(sub(b, a)); });
    const frame = (i) => { const t = T0[i], f = F(i / (L - 1)), s = unit(cross(t, f)), b = unit(cross(s, t)); let k = 1; if (closed || (i && i < L - 1)) { const d = unit(sub(path[(i + 1) % L], path[i])); k = 1 / max(0.5, dot(d, t)); } return { p: path[i], s, b, k }; };
    let rings = path.map((_, i) => ({ ...frame(i), w: wide ? wide(i / (L - 1)) : 1 })), seg = []; for (let i = 0; i < (closed ? L : L - 1); i++) seg.push([rings[i], rings[(i + 1) % L]]);
    if (joint) { const out = []; for (const [a, b] of seg) { const l = hypot(...sub(b.p, a.p)), m = max(1, round(l / joint)), at = (t) => ({ p: add3(a.p, sub(b.p, a.p), t), s: unit(add3(a.s, sub(b.s, a.s), t)), b: unit(add3(a.b, sub(b.b, a.b), t)), k: a.k + (b.k - a.k) * t, w: a.w + (b.w - a.w) * t }), g = min(0.02 / l, 0.2 / m); for (let j = 0; j < m; j++) { const A = at(j / m), B = at(j / m + g), D = at((j + 1) / m - g), E = at((j + 1) / m); out.push([{ ...A, w: A.w * 0.97 }, B], [B, D], [D, { ...E, w: E.w * 0.97 }]); } } seg = out; }
    const m = profile.length, P = [], N = [], I = [], U = [], place = (r, q) => add3(add3(r.p, r.s, q[0] * r.w * r.k), r.b, q[1] * r.w), wood = coat === 'wood'; let run = 0;
    for (const [A, B] of seg) { const l = hypot(...sub(B.p, A.p)); let across = 0; for (let j = 0; j < (profile.open ? m - 1 : m); j++) { const q = profile[j], z = profile[(j + 1) % m]; const a = place(A, q), b = place(A, z), d = place(B, z), e = place(B, q), nn = unit(cross(sub(d, a), sub(b, e))), i = P.length / 3, w = hypot(z[0] - q[0], z[1] - q[1]); P.push(...a, ...b, ...d, ...e); for (let k = 0; k < 4; k++) N.push(-nn[0], -nn[1], -nn[2]); if (wood || !(coat in COATS)) U.push(across, run, across + w, run, across + w, run + l, across, run + l); I.push(i, i + 2, i + 1, i, i + 3, i + 2); across += w; } run += l; }
    if (caps && !closed) for (const [r, s] of [[seg[0][0], -1], [seg.at(-1)[1], 1]]) { const i = P.length / 3, t = unit(cross(r.b, r.s)).map((q) => q * s); for (const q of profile) { P.push(...place(r, q)); N.push(...t); if (wood || !(coat in COATS)) U.push(q[0], q[1]); } for (let j = 1; j < m - 1; j++) I.push(...(s > 0 ? [i, i + j, i + j + 1] : [i, i + j + 1, i + j])); }
    // the profile may run either way round: every face looks away from the middle of its bar
    { const area = profile.reduce((a, q, j) => { const z = profile[(j + 1) % m]; return a + q[0] * z[1] - z[0] * q[1]; }, 0); if (area > 0) { for (let i = 0; i < N.length; i++) N[i] *= 1; } else { for (let i = 0; i < (caps && !closed ? (seg.length * (profile.open ? m - 1 : m) * 4) * 3 : N.length); i++) N[i] = -N[i]; for (let i = 0, k = profile.open ? m - 1 : m; i < seg.length * k * 6; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; } } }
    if (S.fit) { if (ends && what !== null) for (const [A, B] of seg) { const l = hypot(...sub(B.p, A.p)); if (l < 1e-6) continue; const t = sub(B.p, A.p).map((e) => e / l), s = unit(cross(t, A.b)), o = cross(s, t), X = profile.map((q) => q[0] * A.w), Y = profile.map((q) => q[1] * A.w); S.part(what, (of) => note(S.fit, [min(...X), min(...Y), 0], [max(...X), max(...Y), l], [...s, 0, ...o, 0, ...t, 0, 0, 0, 0, 1], A.p, { what, of })); } return; }
    push(coat, ink, P, N, I, U.length ? U : undefined, more);
  }

  // Local +z looks at whoever stands before a thing
  function frame(M) {
    const at = ([x, y, z], a = 0) => M.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(...(typeof a === 'number' ? [0, a, 0] : a), 'YXZ')).setPosition(x, y, z)), world = (p) => { v.set(...p).applyMatrix4(M); return [v.x, v.y, v.z]; }, way = (d) => { v.set(...d).transformDirection(M); return [v.x, v.y, v.z]; };
    const put = (g, p, ink, a = 0, more) => solid(g, at(p, a), ink, more);
    // a block w wide, h high and d deep that stands on p, its long edges taken off
    const box = (p, [w, h, d], ink, { b = min(0.03, 0.16 * min(w, h, d)), a = 0, ...more } = {}) => solid(cube(w, h, d, b), at([p[0], p[1] + (a && typeof a !== 'number' ? 0 : h / 2), p[2]], a), ink, more);
    // square things turned to a profile: P is a list of [how far beyond w and d, y]. d0, d1: a floor and a roof
    const loft = (p, w, d, P, ink, { a = 0, top = true, foot = false, ...more } = {}) => {
      const V = [], N = [], I = [], X = at(p, a), q = new T.Vector3(), quad = (L, m) => { const i = V.length / 3; for (const e of L) { q.set(...e).applyMatrix4(X); V.push(q.x, q.y, q.z); } q.set(...m).transformDirection(X); for (let k = 0; k < 4; k++) N.push(q.x, q.y, q.z); I.push(i, i + 1, i + 2, i, i + 2, i + 3); };
      const c4 = (o) => { const x = w / 2 + o, z = d / 2 + o; return [[-x, z], [x, z], [x, -z], [-x, -z]]; };
      for (let i = 1; i < P.length; i++) { const [o, y] = P[i - 1], [r, u] = P[i], A = c4(o), B = c4(r); if (abs(o - r) < 1e-5 && abs(u - y) < 1e-5) continue; for (let k = 0; k < 4; k++) { const j = (k + 1) % 4, D = [[0, 1], [1, 0], [0, -1], [-1, 0]][k], m = unit([D[0] * (u - y), o - r, D[1] * (u - y)]); quad([[A[k][0], y, A[k][1]], [A[j][0], y, A[j][1]], [B[j][0], u, B[j][1]], [B[k][0], u, B[k][1]]], m); } }
      if (top) { const [o, y] = P.at(-1), A = c4(o); quad(A.map(([x, z]) => [x, y, z]), [0, 1, 0]); } if (foot) { const [o, y] = P[0], A = c4(o); quad(A.toReversed().map(([x, z]) => [x, y, z]), [0, -1, 0]); }
      if (S.fit) { if (what === null) return; const o = max(...P.map((e) => e[0])), y0 = min(...P.map((e) => e[1])), y1 = max(...P.map((e) => e[1])); const m = P.reduce((t, e) => t + e[0], 0) / P.length; void o; S.part(what, (of) => note(S.fit, [-w / 2 - m, y0, -d / 2 - m], [w / 2 + m, y1, d / 2 + m], new T.Matrix4().extractRotation(X).elements, X.elements.slice(12, 15), { what, of })); return; }
      push(more.coat ?? coatOf(ink), ink, V, N, I, undefined, more);
    };
    // round things. flat: that many sides, each of them plain
    const turn = (p, P, ink, { n: k = 16, a = 0, flat = false, soft = false, ...more } = {}) => { let g = new T.LatheGeometry(P.map(([r, y]) => new T.Vector2(max(0, r), y)), k); if (flat) { g = g.toNonIndexed(); g.computeVertexNormals(); g.rotateY(PI / k); } else if (soft) around(g, max(...P.map((q) => q[0])) * PI, P.reduce((t, q, i) => t + (i ? hypot(q[0] - P[i - 1][0], q[1] - P[i - 1][1]) : 0), 0)); else crease(g, P, k); solid(g, at(p, a), ink, { grain: false, wrapped: !flat, ...more }); };
    const span = (a, b, make, ink, more) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), l = d.length(); if (l < 1e-4) return; const m = new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(UP, d.normalize())).setPosition(A.lerp(B, 0.5)); solid(make(l), M.clone().multiply(m), ink, more); };
    const rod = (a, b, r, ink, { n: k = r > 0.12 ? 12 : 7, end = r, ...more } = {}) => span(a, b, (l) => around(new T.CylinderGeometry(end, r, l, k, 1), max(r, end) * PI, l, 2 * r), ink, { wrapped: true, ...more });
    const beam = (a, b, w, d, ink, { bevel = min(0.035, 0.16 * min(w, d)), ...more } = {}) => span(a, b, (l) => cube(w, l, d, bevel), ink, more);
    const ring = (p, r, t, ink, { a = [PI / 2, 0, 0], n: k = max(12, round(r * 22)), m = 6, ...more } = {}) => solid(around(new T.TorusGeometry(r, t, m, min(56, k)), r * PI, t * TAU), at(p, a), ink, { grain: false, wrapped: true, ...more });
    // a line in this frame
    const draw = (path, profile, ink, { face = [0, 0, 1], ...more } = {}) => { const f = typeof face === 'function' ? (t) => way(face(t)) : way(face); sweep(path.map(world), profile, f, ink, more); };
    const tube = (path, r, ink, { n: k = 8, fat, ...more } = {}) => { if (S.fit) { for (let i = 1; i < path.length; i++) beam(path[i - 1], path[i], 1.5 * r, 1.5 * r, ink); return; } const P = path.map(world), g = new Tube(P, r, k, fat); solid(g, new T.Matrix4(), ink, { grain: false, ...more }); };
    // a flat thing of any outline, d deep, its front at z
    const plate = (P, z, d, ink, { holes = [], bevel = 0, ...more } = {}) => { const s = new T.Shape(P.map((q) => new T.Vector2(...q))); for (const h of holes) s.holes.push(new T.Path(h.map((q) => new T.Vector2(...q)))); const g = new T.ExtrudeGeometry(s, { depth: d - 2 * bevel, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 1, curveSegments: 1 }).translate(0, 0, z - d + bevel); g.deleteAttribute('uv'); solid(g, M, ink, { grain: false, ...more }); };
    // a pane of glass of any outline. uv(x, y): where on the picture
    const pane = (P, z, coat, uv, ink = INK.ruby) => { if (S.fit) return; const V = P.map((q) => new T.Vector2(...q)), I = T.ShapeUtils.triangulateShape(V, []).flat(), W = [], N = [], U = [], f = way([0, 0, 1]); for (const q of P) { W.push(...world([q[0], q[1], z])); N.push(...f); U.push(...uv(q[0], q[1])); } push(coat, ink, W, N, I, U, { jit: 0.02 }); };
    // a sheet of glass made of many corners. tone(x, y): how bright it is there
    const mesh = (P, I, z, coat, uv, tone, ink = INK.ruby) => { if (S.fit) return; const W = [], N = [], U = [], f = way([0, 0, 1]); for (const q of P) { W.push(...world([q[0], q[1], z])); N.push(...f); U.push(...uv(q[0], q[1])); } push(coat, ink, W, N, I, U, { jit: 0.02, tone: P.map((q) => tone(q[0], q[1])) }); };
    // corners and sides of one's own making, in this frame
    const raw = (coat, ink, P, N, I, more) => { if (S.fit) return; const V = [], W = []; for (let i = 0; i < P.length; i += 3) { V.push(...world([P[i], P[i + 1], P[i + 2]])); W.push(...way([N[i], N[i + 1], N[i + 2]])); } push(coat, ink, V, W, I, more?.uv, more); };
    const child = (p, a = 0) => frame(at(p, a));
    return { fit: S.fit, raw, M, world, way, put, box, loft, turn, rod, beam, ring, draw, tube, plate, pane, mesh, child, R };
  }

  function flush() {
    for (const [coat, { P, N, K, U, I, W }] of batches) {
      const g = new T.BufferGeometry(); for (const [id, L, k] of [['position', P, 3], ['normal', N, 3], ['color', K, 3], ['uv', U, 2]]) g.setAttribute(id, new T.Float32BufferAttribute(L, k)); g.setIndex(I); if (W.some(Boolean)) g.setAttribute('sway', new T.Float32BufferAttribute(W, 1));
      const m = new T.Mesh(g, material(coat)); if (coat !== 'blossom') finishMesh(c, m); m.name = name + ' · ' + coat; m.castShadow = !/lancet|rose|ember/.test(coat) && !/^(far|adrift)/.test(name); m.receiveShadow = !/lancet|rose|ember/.test(coat); c.w.g.add(m); (c.made[name] ??= []).push(m);
    }
    batches.clear();
  }
  const world = frame(new T.Matrix4());
  return { ...world, S, R, sweep, push, flush, name, at: (x, y, z, yaw = 0) => frame(new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z)), as(name_, build) { const was = what; what = name_; try { return build(); } finally { what = was; } }, get what() { return what; }, set what(o) { what = o; } };
}

const cubes = new Map();
function cube(w, h, d, b) {
  b = min(b, 0.3 * min(w, h, d)); const key = [w, h, d, b].map((v) => v.toFixed(3)).join(); if (cubes.has(key)) return cubes.get(key);
  const L = [w / 2, h / 2, d / 2], P = [], N = [], I = [], quad = (Q, m) => { const i = P.length / 3; for (const q of Q) { P.push(...q); N.push(...m); } const a = sub(Q[1], Q[0]), e = sub(Q[2], Q[0]); if (dot(cross(a, e), m) > 0) I.push(i, i + 1, i + 2, i, i + 2, i + 3); else I.push(i, i + 2, i + 1, i, i + 3, i + 2); };
  for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { const i = (k + 1) % 3, j = (k + 2) % 3, at = (p, q, on) => { const o = [0, 0, 0]; o[k] = s * (L[k] - (on === k ? 0 : b)); o[i] = p * (L[i] - (on === i ? 0 : b)); o[j] = q * (L[j] - (on === j ? 0 : b)); return o; }, m = [0, 0, 0]; m[k] = s; quad([at(-1, -1, k), at(1, -1, k), at(1, 1, k), at(-1, 1, k)], m); if (b) for (const t of [-1, 1]) { const e = [0, 0, 0]; e[k] = s * 0.7071; e[i] = t * 0.7071; quad([at(t, -1, k), at(t, 1, k), at(t, 1, i), at(t, -1, i)], e); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); if (cubes.size < 4000) cubes.set(key, g); return g;
}
// The picture on a round thing goes round it, there and back, so that it has no seam, and is never drawn out into grain. half: half its girth, long: how
// far it runs, cap: how wide its ends are
const there = (u) => 1 - abs(2 * u - 1);
function around(g, half, long, cap) { const u = g.attributes.uv, n = g.attributes.normal; for (let i = 0; i < u.count; i++) { if (cap && abs(n.getY(i)) > 0.95) u.setXY(i, u.getX(i) * cap, u.getY(i) * cap); else u.setXY(i, there(u.getX(i)) * half, u.getY(i) * long); } return g; }
// A turned profile keeps its sharp edges: where it bends by much, the two sides have a normal each
function crease(g, P, k) {
  const V = [], N = [], I = [], U = [], m = P.length, girth = max(...P.map((q) => q[0])) * PI; let run = 0; for (let j = 0; j < m - 1; j++) { const [r0, y0] = P[j], [r1, y1] = P[j + 1], l = hypot(r1 - r0, y1 - y0) || 1, own = [(y1 - y0) / l, -(r1 - r0) / l], soft = (q) => { const o = P[j + (q ? 2 : -1)], e = P[j + (q ? 1 : 0)]; if (!o) return own; const f = q ? [o[0] - e[0], o[1] - e[1]] : [e[0] - o[0], e[1] - o[1]], w = hypot(...f) || 1, s = [f[1] / w, -f[0] / w]; if (s[0] * own[0] + s[1] * own[1] < 0.72) return own; const t = [s[0] + own[0], s[1] + own[1]], z = hypot(...t); return [t[0] / z, t[1] / z]; }, a = soft(0), b = soft(1), at = V.length / 3; for (let i = 0; i <= k; i++) { const t = (i / k) * TAU, S_ = sin(t), C = cos(t); V.push(r0 * S_, y0, r0 * C, r1 * S_, y1, r1 * C); N.push(a[0] * S_, a[1], a[0] * C, b[0] * S_, b[1], b[0] * C); if (abs(own[1]) > 0.8) U.push(r0 * S_, r0 * C, r1 * S_, r1 * C); else U.push(there(i / k) * girth, run, there(i / k) * girth, run + l); if (i < k) { const q = at + i * 2; I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } } run += l; }
  g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
// a pipe along a line. fat(t): how thick it is on its way
class Tube extends T.BufferGeometry { constructor(P, r, k, fat = () => 1) { super(); const V = [], N = [], I = [], L = P.length; let s = null; P.forEach((p, i) => { const t = unit(sub(P[min(L - 1, i + 1)], P[max(0, i - 1)])); s = unit(s ? sub(s, t.map((q) => q * dot(s, t))) : cross(t, abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])); const b = cross(t, s), R = r * fat(i / (L - 1)); for (let j = 0; j <= k; j++) { const a = (j / k) * TAU, m = [0, 1, 2].map((q) => s[q] * cos(a) + b[q] * sin(a)); V.push(...add3(p, m, R)); N.push(...m); if (i && j < k) { const q = i * (k + 1) + j; I.push(q - k - 1, q, q - k, q - k, q, q + 1); } } }); this.setAttribute('position', new T.Float32BufferAttribute(V, 3)); this.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); this.setIndex(I); } }

/* ---------- profiles: [to the side, out] ---------- */
export const PRO = {
  bar: (w, d) => { const b = min(w, d) * 0.18; return [[w / 2, -d / 2 + b], [w / 2, d / 2 - b], [w / 2 - b, d / 2], [-w / 2 + b, d / 2], [-w / 2, d / 2 - b], [-w / 2, -d / 2 + b], [-w / 2 + b, -d / 2], [w / 2 - b, -d / 2]].reverse(); },
  // hollows and a roll, for whatever frames a window or an arch
  mould: (w, d) => Object.assign([[w / 2, -d / 2], [w / 2, d * 0.12], [w * 0.34, d * 0.24], [w * 0.17, d * 0.5], [-w * 0.17, d * 0.5], [-w * 0.34, d * 0.24], [-w / 2, d * 0.12], [-w / 2, -d / 2]].reverse(), { open: true }), // nobody sees its back
  bead: (r) => Array.from({ length: 5 }, (_, i) => [cos((-i / 5) * TAU) * r, sin((-i / 5) * TAU) * r]),
};
