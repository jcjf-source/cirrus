// The cloth of the Shadow Play and what the lamps throw on it, and the light that falls through dead branches on the floor of the theatre.
import { T, TAU, rng } from '../../gfx.js';
import { rope } from '../cathedral/tackle.js';
import { SIDES } from '../vigil/masonry.js';

const { sin, cos, PI, exp, hypot, atan2, min, max } = Math;
const sheet = (w, h, draw) => { const q = document.createElement('canvas'); q.width = w; q.height = h; draw(q.getContext('2d'), w, h); return q; };
// a line through all its points, without corners
const flow = (x, P) => { x.beginPath(); x.moveTo(...P[0]); for (let i = 1; i < P.length - 1; i++) x.quadraticCurveTo(...P[i], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); x.lineTo(...P.at(-1)); };
// a dead tree in black: its limbs (shadow-play.js) in pieces that get thinner, and twigs of its own at their ends
function branches(x, limbs, at, scale, R) {
  x.strokeStyle = '#000'; x.lineCap = x.lineJoin = 'round';
  const twig = (p, a, l, w, deep) => { const P = [p]; let b = a; for (let i = 0; i < 4; i++) { b += R(-0.35, 0.35); p = [p[0] + (cos(b) * l) / 4, p[1] + (sin(b) * l) / 4]; P.push(p); } x.lineWidth = max(0.5, w); flow(x, P); x.stroke(); if (deep) for (const s of SIDES) twig(p, b + s * R(0.3, 0.8), l * R(0.55, 0.8), w * 0.6, deep - 1); };
  for (const [L, w] of limbs) { const P = L.map(at); for (let i = 1; i < P.length; i++) { x.lineWidth = max(0.6, w * 2.1 * scale * (1 - (i - 0.6) / P.length)); const a = i > 1 ? [(P[i - 1][0] + P[i - 2][0]) / 2, (P[i - 1][1] + P[i - 2][1]) / 2] : P[0], b = i < P.length - 1 ? [(P[i][0] + P[i - 1][0]) / 2, (P[i][1] + P[i - 1][1]) / 2] : P[i]; x.beginPath(); x.moveTo(...a); x.quadraticCurveTo(...P[i - 1], ...b); x.stroke(); } const [a, b] = [P.at(-2), P.at(-1)]; if (w > 0.06 && w < 0.5 && L.length > 2 && hypot(b[0] - a[0], b[1] - a[1]) > scale * 0.3) twig(b, atan2(b[1] - a[1], b[0] - a[0]), scale * 1.1, w * scale * 0.6, 2); }
}

/* ---------- the cloth ---------- */
const W = 7.05; // half as wide as it is between the poles, at its corners
// u -1 to 1, v 0 at the top: where the cloth is. It hangs in a bow from its rope, its sides are drawn in, and folds run from the corners it is tied by
function cloth(u, v, h) {
  const x = u * W * (1 - 0.1 * 4 * v * (1 - v) * (0.8 + 0.2 * u)), y = h * (1 - v) - 0.95 * (1 - u * u) * (1 - v) ** 1.6 + 0.5 * (1 - u * u) * v ** 2 - 0.16 * u * (1 - v) + 0.05 * sin(u * 17) * v ** 8; let z = -0.5 * (1 - u * u) * sin(PI * v) + 0.045 * sin(u * 13 + v * 4) * (0.4 + v) + 0.03 * sin(u * 31 - v * 5);
  for (const [s, e, n, k] of [[-1, 0, 17, 0.3], [1, 0, 15, 0.34], [-1, 1, 14, 0.24], [1, 1, 16, 0.27]]) { const a = (u - s) * W, b = (v - e) * h, d = hypot(a, b); z += k * sin(atan2(b * (e ? -1 : 1), -a * s) * n + s) * exp(-d / 3.4) * min(1, d / 0.7); }
  return [x, y, z];
}
// what is thrown on it: three rounds of light that overlap, in each the same wood a little to one side, and somebody in a long coat with a lantern
function thrown(limbs, h) {
  const K = 72, w = 2 * W * K, H = h * K, to = (x, y) => [(x + W) * K, H - y * K];
  // one throw of the shadows, drawn small and then large, so that its edges are soft
  const shadow = (soft, dx, k, who) => { const q = sheet(Math.round(w / soft), Math.round(H / soft), (x) => { x.scale(1 / soft, 1 / soft); for (const s of SIDES) { const R = rng(s > 0 ? 77 : 78); branches(x, limbs, ([a, b]) => to(s * 5.5 + (dx - s * a * 1.36) * k, b * 1.3 * k), 1.36 * K, R); }
    if (!who) return; x.fillStyle = '#000'; const P = (L) => { x.beginPath(); L.forEach(([a, b], i) => (i ? x.lineTo(...to(a * k + dx, b * k)) : x.moveTo(...to(a * k + dx, b * k)))); x.fill(); }, [a, b] = to(dx, 4.35 * k); P([[-1.35, 0], [-1.0, 1.4], [-0.62, 2.9], [-0.56, 3.6], [-0.3, 3.95], [0.28, 3.95], [0.5, 3.6], [0.52, 2.8], [0.8, 1.2], [1.1, 0]]); x.beginPath(); x.ellipse(a, b, 0.33 * K, 0.42 * K, 0, 0, TAU); x.fill(); P([[-0.66, 4.5], [0.62, 4.62], [0.6, 4.72], [0.3, 4.74], [0.22, 5.3], [-0.26, 5.26], [-0.3, 4.68], [-0.66, 4.6]]);
    x.lineCap = 'round'; x.lineWidth = 0.3 * K; flow(x, [to(0.3 * k + dx, 3.5 * k), to(1.0 * k + dx, 3.7 * k), to(1.9 * k + dx, 4.9 * k)]); x.stroke(); x.lineWidth = 0.06 * K; flow(x, [to(1.95 * k + dx, 5 * k), to(1.95 * k + dx, 4.5 * k)]); x.stroke(); P([[1.6, 4.5], [2.3, 4.5], [2.2, 4.3], [2.2, 3.7], [2.28, 3.6], [1.62, 3.6], [1.7, 3.7], [1.7, 4.3]]); flow(x, [to(-0.5 * k + dx, 3.4 * k), to(-1.2 * k + dx, 2.3 * k), to(-1.3 * k + dx, 0)]); x.lineWidth = 0.09 * K; x.stroke(); }); return q; };
  return sheet(Math.round(w), Math.round(H), (x, a, b) => {
    x.fillStyle = '#a88a66'; x.fillRect(0, 0, a, b); x.globalCompositeOperation = 'lighter'; for (const [u, v, r, k] of [[-2.7, 3.9, 5.2, 0.34], [2.7, 3.9, 5.2, 0.34], [0, 3.7, 6.4, 0.42], [0, 3.5, 3.2, 0.5]]) { const [p, o] = to(u, v), g = x.createRadialGradient(p, o, 0, p, o, r * K); for (const [t, m] of [[0, 1], [0.45, 0.8], [0.8, 0.32], [1, 0]]) g.addColorStop(t, `rgba(255,226,192,${k * m * 0.66})`); x.fillStyle = g; x.fillRect(0, 0, a, b); }
    x.globalCompositeOperation = 'multiply'; x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; for (const [soft, dx, k, dark, who] of [[24, -1.1, 1.12, 0.26, true], [20, 1.0, 1.08, 0.26, true], [7, 0, 1, 0.72, true]]) { x.globalAlpha = dark; x.drawImage(shadow(soft, dx, k, who), 0, 0, a, b); }
    // the cloth itself: seams, old damp, and threads
    x.globalAlpha = 1; const R = rng(91); for (const u of [-3.5, 0.2, 3.7]) { x.strokeStyle = 'rgba(70,48,24,.34)'; x.lineWidth = 2.4; flow(x, [to(u, h), to(u + 0.06, h / 2), to(u, 0)]); x.stroke(); } for (let i = 0; i < 26; i++) { const p = R(a), o = R() < 0.6 ? b - R(b * 0.2) : R(b * 0.2), r = R(20, 90), g = x.createRadialGradient(p, o, 0, p, o, r); g.addColorStop(0, `rgba(96,66,34,${R(0.1, 0.34)})`); g.addColorStop(1, 'rgba(96,66,34,0)'); x.fillStyle = g; x.fillRect(p - r, o - r, 2 * r, 2 * r); } for (let i = 0; i < b; i += 3) { x.fillStyle = `rgba(90,64,36,${R(0.02, 0.1)})`; x.fillRect(0, i, a, 1.4); }
  });
}
let lit;
// (x, z): the middle between its poles, y: its hem, h: its height. ties: [pier x, y, z] that the heads of the poles are held back to
export function screen(q, x, z, y, h, limbs) {
  const { c } = q, F = q.M.child([x, y, z], 0), at = (u, v) => cloth(u, v, h);
  if (!c.w.fit) {
    const n = 110, m = 64, g = new T.PlaneGeometry(2, 1, n, m), P = g.attributes.position, shade = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) P.setXYZ(i, ...at(P.getX(i), 0.5 - P.getY(i))); g.computeVertexNormals(); const N = g.attributes.normal;
    for (let i = 0; i < P.count; i++) { const k = 0.42 + 0.66 * max(0, N.getX(i) * -0.5 + N.getY(i) * 0.4 + N.getZ(i) * 0.84); shade.set([k, k * (0.94 + 0.06 * k), k * (0.86 + 0.14 * k)], i * 3); } g.setAttribute('color', new T.Float32BufferAttribute(shade, 3));
    if (!lit) { const t = new T.CanvasTexture(thrown(limbs, h)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; lit = new T.MeshBasicMaterial({ map: t, vertexColors: true, color: new T.Color(1.06, 0.98, 0.9), fog: false }); lit.userData.keep = true; }
    const o = new T.Mesh(g, lit); o.position.set(x, y, z); o.name = 'the cloth'; c.w.g.add(o);
    const back = g.clone(), I = back.index.array; for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; back.deleteAttribute('color'); back.computeVertexNormals(); F.put(back, [0, 0, -0.02], [0.42, 0.34, 0.22]);
  }
  // it is laced to a slack rope, and tied out by its corners and its sides to the poles
  const top = (u) => { const p = at(u, 0); return [p[0], p[1] + 0.13, p[2]]; }; let was = [-7.5, h + 0.34, 0]; for (let i = 0; i <= 14; i++) { const p = top((i / 14) * 2 - 1), o = at((i / 14) * 2 - 1, 0); rope(F, was, p, { r: 0.045 }); F.rod(p, [o[0], o[1] - 0.12, o[2] + 0.02], 0.03, [0.4, 0.33, 0.22], 5); was = p; } rope(F, was, [7.5, h + 0.2, 0], { r: 0.045 });
  for (const s of SIDES) { for (const [v, Y] of [[0.02, h + 0.1], [0.3, h * 0.72], [0.56, h * 0.4], [0.97, 0.1]]) { const p = at(s, v); rope(F, p, [s * 7.5, Y, 0], { r: 0.04 }); F.ring([p[0] - s * 0.03, p[1], p[2] + 0.02], 0.08, 0.02, [0.3, 0.2, 0.09], 0, 12, 5); } }
}

/* ---------- the light on the floor of the theatre ---------- */
let pale;
// A broad bar of moonlight with the shadow of a dead tree in it. It multiplies what is drawn on the floor, as spill.js does. w, l: metres; it runs along z, turned by yaw
export function raking(c, x, y, z, w, l, yaw, limbs, power = 1) {
  if (c.w.fit) return;
  pale ??= burn(0xb9c4e4, power, (() => {
    const Y = 1024, X = 704, half = sheet(X / 2, Y / 2, (q) => { q.scale(0.5, 0.5); branches(q, limbs.map(([L, v]) => [L, v * 0.8]), ([a, b]) => [X * 0.44 + a * 82, Y * 1.0 - b * 122], 140, rng(5)); });
    return sheet(X, Y, (q) => { // one bar of light, as wide as two thirds of the medallion, and the crown of the tree lies in its middle
      q.fillStyle = '#000'; q.fillRect(0, 0, X, Y); const g = q.createLinearGradient(0, 0, X, 0); for (const [u, v] of [[0, 0], [0.1, 0.02], [0.17, 0.9], [0.5, 1], [0.83, 0.9], [0.9, 0.02], [1, 0]]) g.addColorStop(u, `rgba(255,255,255,${v})`); q.fillStyle = g; q.fillRect(0, 0, X, Y);
      q.globalAlpha = 0.97; q.imageSmoothingQuality = 'high'; q.drawImage(half, 0, 0, X, Y); q.globalAlpha = 1; q.globalCompositeOperation = 'multiply'; const f = q.createLinearGradient(0, 0, 0, Y); for (const [u, v] of [[0, 0], [0.1, 170], [0.28, 255], [0.72, 255], [0.92, 90], [1, 0]]) f.addColorStop(u, `rgb(${v},${v},${v})`); q.fillStyle = f; q.fillRect(0, 0, X, Y);
    });
  })(), 0.5);
  const m = new T.Mesh(new T.PlaneGeometry(w, l).rotateX(-PI / 2), pale); m.position.set(x, y + 0.05, z); m.rotation.y = yaw; m.renderOrder = 2; m.name = 'spilled light'; c.w.g.add(m);
}
// light on whatever lies behind it: it multiplies what is drawn there, so the stones and the threads stay in it
// dim: how much darker everything in its frame gets first, so that a shadow on a pale floor is one
function burn(colour, power, picture, dim = 0) {
  const t = new T.CanvasTexture(picture); t.anisotropy = 4;
  const m = new T.ShaderMaterial({ uniforms: { dim: { value: dim }, map: { value: t }, hue: { value: new T.Color(colour).multiplyScalar(power) } }, transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.DstColorFactor, blendDst: T.SrcAlphaFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: 'varying vec2 at; void main(){ at=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D map; uniform vec3 hue; uniform float dim; varying vec2 at; void main(){ vec2 e=smoothstep(vec2(.02),vec2(.2),.5-abs(at-.5)); gl_FragColor=vec4(hue*texture2D(map,at).r,1.-dim*e.x*e.y); }' }); m.userData.keep = true; return m;
}
// What the lamp in the cutting room throws on a cloth: a round of light, and in it a tree as tall as the cloth. (x, y, z): its middle, it faces +z
let cast;
export function thrownTree(c, x, y, z, w, h, limbs) {
  if (c.w.fit) return; cast ??= burn(0xffcf86, 3.4, sheet(640, 640, (q) => {
    const g = q.createRadialGradient(320, 320, 0, 320, 320, 316); for (const [u, v] of [[0, 255], [0.62, 225], [0.86, 130], [0.93, 26], [1, 0]]) g.addColorStop(u, `rgb(${v},${v},${v})`); q.fillStyle = g; q.fillRect(0, 0, 640, 640);
    const soft = sheet(320, 320, (s) => { s.scale(0.5, 0.5); branches(s, limbs, ([a, b]) => [252 + a * 82, 622 - b * 92], 96, rng(5)); }); q.imageSmoothingQuality = 'high'; q.globalAlpha = 0.95; q.drawImage(soft, 0, 0, 640, 640); q.globalAlpha = 0.3; q.drawImage(soft, 12, -8, 650, 650);
  })); const m = new T.Mesh(new T.PlaneGeometry(w, h), cast); m.position.set(x, y, z); m.renderOrder = 2; m.name = 'spilled light'; c.w.g.add(m);
}
