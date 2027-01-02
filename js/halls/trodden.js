// What years and light do to a wide floor: rings and bands of a second paving round the medallion, with stones gone from them, great worn patches,
// and light that has come through a gate, a window or the sides of a lantern and lies on the flags in its shape. All of it is flat and quiet.
import { T, TAU, rng } from '../gfx.js';

const { sin, cos, PI, max, min, round, hypot, atan2 } = Math, H = PI / 2, SIDES = [-1, 1];

/* ---------- light and shade, each a picture that the floor under it is multiplied with ---------- */
const sheet = (w, h, draw) => { const q = document.createElement('canvas'); q.width = w; q.height = h; const x = q.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); draw(x, w, h); const t = new T.CanvasTexture(q); t.anisotropy = 8; return t; };
const fade = (x, w, h, stops, across) => { x.save(); x.filter = 'none'; x.globalCompositeOperation = 'multiply'; const g = across ? x.createLinearGradient(0, 0, w, 0) : x.createLinearGradient(0, 0, 0, h); for (const [k, v] of stops) g.addColorStop(k, `rgb(${(v * 255) | 0},${(v * 255) | 0},${(v * 255) | 0})`); x.fillStyle = g; x.fillRect(0, 0, w, h); x.restore(); };
const lancet = (x, a, b, y0, y1) => { const m = (a + b) / 2, w = b - a; x.moveTo(a, y0); x.lineTo(a, y1); x.quadraticCurveTo(a, y1 + w * 0.75, m, y1 + w * 1.2); x.quadraticCurveTo(b, y1 + w * 0.75, b, y1); x.lineTo(b, y0); x.closePath(); };
const PICTURES = {
  // a great gate with a fire behind it: bars, two leaves, and the wheel in its head. The top of the picture lies at the gate
  gate: () => sheet(512, 1024, (x, w, h) => {
    x.filter = 'blur(4px)'; x.fillStyle = '#fff'; x.beginPath(); lancet(x, 70, 442, 0, 640); x.fill(); for (const [a, b] of [[8, 52], [460, 504]]) { x.beginPath(); lancet(x, a, b, 0, 560); x.fill(); }
    x.strokeStyle = '#000'; x.lineWidth = 19; x.beginPath(); for (let i = 1; i < 6; i++) { const u = 70 + (372 * i) / 6; x.moveTo(u, 0); x.lineTo(u, 610); } x.stroke(); x.lineWidth = 24; x.beginPath(); for (const y of [150, 420, 610]) { x.moveTo(60, y); x.lineTo(452, y); } x.moveTo(256, 0); x.lineTo(256, 640); x.stroke();
    x.lineWidth = 15; x.beginPath(); x.arc(256, 738, 92, 0, TAU); x.stroke(); x.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; x.moveTo(256 + cos(a) * 24, 738 + sin(a) * 24); x.lineTo(256 + cos(a) * 92, 738 + sin(a) * 92); } x.stroke(); fade(x, w, h, [[0, 1], [0.34, 0.8], [0.6, 0.3], [0.78, 0.07], [0.9, 0], [1, 0]]); fade(x, w, h, [[0, 0], [0.22, 0.75], [0.5, 1], [0.78, 0.75], [1, 0]], true);
  }),
  // what a lantern with eight open sides throws round it: a wedge for every side, with the head of its arch far out, and the posts between them
  lattice: () => sheet(1024, 1024, (x, w) => {
    const C = w / 2; x.filter = 'blur(5px)'; x.fillStyle = '#fff'; for (let i = 0; i < 8; i++) { x.save(); x.translate(C, C); x.rotate(((i + 0.5) / 8) * TAU); x.beginPath(); x.moveTo(20, -5); x.lineTo(330, -108); x.quadraticCurveTo(440, -92, 486, 0); x.quadraticCurveTo(440, 92, 330, 108); x.lineTo(20, 5); x.closePath(); x.fill(); x.strokeStyle = '#000'; x.lineWidth = 9; x.beginPath(); x.moveTo(60, 0); x.lineTo(345, 0); x.stroke(); x.lineWidth = 8; x.beginPath(); x.arc(385, 0, 40, 0, TAU); x.stroke(); x.lineWidth = 7; x.beginPath(); x.moveTo(250, -90); x.lineTo(250, 90); x.stroke(); x.restore(); }
    x.filter = 'none'; x.globalCompositeOperation = 'multiply'; const g = x.createRadialGradient(C, C, 0, C, C, C); for (const [k, v] of [[0, 255], [0.3, 235], [0.62, 120], [0.95, 22], [1, 0]]) g.addColorStop(k, `rgb(${v},${v},${v})`); x.fillStyle = g; x.fillRect(0, 0, w, w);
  }),
  // the wheel of a fallen window, drawn out along the floor. The top of the picture lies at its foot
  wheel: () => sheet(512, 1024, (x, w, h) => {
    x.filter = 'blur(6px)'; x.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { x.save(); x.translate(256, 420); x.scale(1, 1.75); x.rotate(((i + 0.5) / 12) * TAU); x.beginPath(); x.moveTo(74, 0); x.lineTo(160, -33); x.quadraticCurveTo(226, -24, 226, 0); x.quadraticCurveTo(226, 24, 160, 33); x.closePath(); x.fill(); x.restore(); } x.beginPath(); x.ellipse(256, 420, 46, 80, 0, 0, TAU); x.fill(); fade(x, w, h, [[0, 1], [0.35, 0.8], [0.75, 0.3], [0.9, 0]]);
  }),
  // the moon through a broken bay: one broad shaft with the shadows of two thin shafts of stone in it
  moon: () => sheet(512, 1024, (x, w, h) => { x.filter = 'blur(8px)'; x.fillStyle = '#fff'; x.beginPath(); x.moveTo(104, -40); x.lineTo(408, -40); x.lineTo(462, h + 40); x.lineTo(50, h + 40); x.fill(); x.filter = 'blur(7px)'; x.strokeStyle = '#3a3a3a'; for (const s of SIDES) { x.lineWidth = 15; x.beginPath(); x.moveTo(256 + s * 50, -40); x.lineTo(256 + s * 72, h + 40); x.stroke(); } fade(x, w, h, [[0, 0], [0.12, 0.7], [0.4, 1], [0.7, 0.75], [1, 0]]); }),
  // one bay of a traceried window: two lights and a foil over them, lost in the distance
  window: () => sheet(512, 1024, (x, w, h) => {
    x.filter = 'blur(8px)'; for (const [a, b, v] of [[70, 236, 255], [276, 442, 205]]) { x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); lancet(x, a, b, 40, 470); x.fill(); } x.fillStyle = '#ddd'; for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse(256 + cos(i * H) * 48, 770 + sin(i * H) * 66, 40, 54, 0, 0, TAU); x.fill(); }
    x.strokeStyle = '#000'; x.lineWidth = 15; x.filter = 'blur(4px)'; x.beginPath(); for (const u of [153, 359]) { x.moveTo(u, 0); x.lineTo(u, 560); } for (const v of [170, 320]) { x.moveTo(50, v); x.lineTo(462, v); } x.stroke(); fade(x, w, h, [[0, 0.5], [0.1, 1], [0.45, 0.62], [0.85, 0.22], [1, 0]]);
  }),
  // a way of light, soft on both sides
  way: () => sheet(256, 512, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); fade(x, w, h, [[0, 0], [0.22, 0.35], [0.5, 1], [0.78, 0.35], [1, 0]], true); fade(x, w, h, [[0, 1], [0.4, 0.6], [1, 0]]); }),
  // one large patch with an edge that wanders: worn, damp or warm
  patch: () => patch(41), patch2: () => patch(77), patch3: () => patch(113),
};
const patch = (seed) => sheet(512, 512, (x, w) => { const R = rng(seed), C = w / 2; x.filter = 'blur(15px)'; for (const [n, far, v] of [[11, 120, 70], [9, 92, 120], [7, 62, 165]]) { x.fillStyle = `rgb(${v},${v},${v})`; x.globalCompositeOperation = 'lighten'; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + R(-0.3, 0.3), d = far * R(0.55, 1); x.beginPath(); x.ellipse(C + cos(a) * d, C + sin(a) * d * 0.9, R(50, 100), R(30, 66), R(TAU), 0, TAU); x.fill(); } } });
const pictures = {}, made = new Map();
function material(what, colour, power) {
  const key = [what, colour, power].join(); if (made.has(key)) return made.get(key); const dark = power < 0, hue = new T.Color(colour);
  if (!dark) hue.multiplyScalar(power); // shade: what is left of the floor at its darkest is this colour
  const m = new T.ShaderMaterial({
    uniforms: { hue: { value: hue }, deep: { value: -power }, sheet: { value: (pictures[what] ??= PICTURES[what]()) } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.DstColorFactor, blendDst: dark ? T.ZeroFactor : T.OneFactor,
    vertexShader: 'varying vec2 at; void main(){ at=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform vec3 hue; uniform float deep; uniform sampler2D sheet; varying vec2 at; void main(){ float k=texture2D(sheet,at).r; gl_FragColor=vec4(${dark ? 'mix(vec3(1.),hue,min(.62,k*deep))' : 'hue*k'},1.); }`,
  }); m.userData.keep = true; made.set(key, m); return m;
}
// One of them on the floor: (x, z) is its middle, wide across and long away from where it comes from; yaw turns it, 0 has its source in the north.
// power above 0 is light, below 0 shade
export function cast(w, what, x, y, z, wide, long, { yaw = 0, colour = 0xffb968, power = 1 } = {}) {
  if (w.fit) return; const m = new T.Mesh(new T.PlaneGeometry(wide, long).rotateX(-H), material(what, colour, power)); m.position.set(x, y + (power < 0 ? 0.042 : 0.05), z); m.rotation.y = yaw; m.renderOrder = power < 0 ? 1 : 2; m.name = power < 0 ? 'worn floor' : 'cast light'; w.g.add(m);
}
// The light of candles at the foot of a wall, on what stands up over them: wide across, high, and it faces yaw
export function uplight(w, x, y, z, wide, high, yaw, { colour = 0xffb45c, power = 1 } = {}) {
  if (w.fit) return; const m = new T.Mesh(new T.PlaneGeometry(wide, high).rotateZ(PI), material('way', colour, power)); m.position.set(x, y + high / 2, z); m.rotation.y = yaw; m.renderOrder = 2; m.name = 'cast light'; w.g.add(m);
}
// patches as wide as a room is, so that no two parts of a floor have one tone. L: [x, z, wide, long, how much, yaw]
export const shades = (w, y, L, colour = 0x4a4a52) => { for (const [i, [x, z, wide, long = wide, much = 0.8, yaw = i * 1.9]] of L.entries()) cast(w, ['patch', 'patch2', 'patch3'][i % 3], x, y, z, wide, long, { yaw, colour, power: -much }); };
export const warmths = (w, y, L, colour = 0xffb45c) => { for (const [i, [x, z, wide, long = wide, much = 1, yaw = i * 2.3]] of L.entries()) cast(w, ['patch2', 'patch3', 'patch'][i % 3], x, y, z, wide, long, { yaw, colour, power: much }); };

/* ---------- laid in stone ---------- */
// Rings of long slabs round (x, z), from the outside in. rows: [radius of its outer side, width, tone, length of a stone]. Here and there one has gone, or broken in two.
// keep(x, z): whether a stone may lie there
export function rings(S, x, z, y, rows, { keep = () => true, gone = 0.05, from = 0, to = TAU } = {}) {
  const R = S.R; S.part('paving', () => { for (const [r1, d, t, piece] of rows) { const r = r1 - d / 2, n = max(8, round((r * (to - from)) / piece)), a1 = (to - from) / n; for (let i = 0; i < n; i++) {
    const a = from + (i + 0.5) * a1, one = (b, w, k, up = 0, turn = 0) => { const px = x + sin(b) * r, pz = z + cos(b) * r; if (keep(px, pz)) S.block(px, y - 0.05 + up, pz, w - 0.03, 0.12, d - 0.03, b + turn, t * k, { b: 0.02, jit: 0.1, roll: turn * 0.2 }); }, q = R();
    if (q < gone) one(a, r * a1, 0.5, -0.006); else if (q < gone * 3 && piece > 0.9) for (const s of SIDES) one(a + s * a1 * 0.25, (r * a1) / 2 - 0.02, R(0.74, 1.04), R(-0.008, 0.008), R(-0.05, 0.05)); else one(a, r * a1, R(0.86, 1.12), R(-0.006, 0.006)); } } });
}
// The same in straight lines round a square whose sides lie `half` from (x, z)
export function frame(S, x, z, y, rows, { keep = () => true, gone = 0.05, yaw = 0 } = {}) {
  const R = S.R; S.part('paving', () => { for (const [half, d, t, piece] of rows) for (let s = 0; s < 4; s++) { const a = yaw + s * H, L = 2 * half - d, n = max(2, round(L / piece)); for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n - 0.5) * L - d / 2, v = half - d / 2, px = x + cos(a) * u + sin(a) * v, pz = z - sin(a) * u + cos(a) * v, q = R(); if (keep(px, pz)) S.block(px, y - 0.05 + R(-0.006, 0.006), pz, L / n - 0.03, 0.12, d - 0.03, a, t * (q < gone ? 0.55 : R(0.86, 1.12)), { b: 0.02, jit: 0.1 }); } } });
}

/* ---------- at the rim ---------- */
// The wheel of a great window, fallen on its edge and sunk in the floor that it broke. (x, z): its foot; it faces yaw. r: its outer radius, up: how high its middle
// lies, [a0, a1]: how far the rim still goes round, in parts of a turn from the top
export function wheel(S, x, y, z, yaw, { r = 3.4, up = 1.3, spokes = 12, tone = 0.66, left = [-0.36, 0.3], deep = 0.62 } = {}) {
  const R = S.R, at = (u, v, w = 0) => [x + cos(yaw) * u + sin(yaw) * w, y + v, z - sin(yaw) * u + cos(yaw) * w], stone = (a, q, wide, tall, d, k, turn = 0, w = 0) => { const v = up + cos(a) * q; if (v < -0.35) return; S.block(...at(sin(a) * q, v, w), wide, tall, d, yaw, tone * k * R(0.88, 1.1), { roll: -a + turn, b: 0.04, jit: 0.1 }); };
  const on = (a) => { let t = a / TAU; t -= round(t); return (t > left[0] && t < left[1]) || up + cos(a) * r < 0.5; };
  S.part('wheel', () => {
    for (const [q, t, d, k, piece, all] of [[r - 0.22, 0.44, deep, 1, 0.8], [r - 0.56, 0.24, deep * 0.7, 1.2, 0.7], [r * 0.34, 0.26, deep * 0.7, 1.15, 0.45, 1]]) { const n = round((TAU * q) / piece); for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * TAU; if (all || on(a)) stone(a, q, (TAU * q) / n + 0.03, t, d, k); } }
    for (let i = 0; i < spokes; i++) { const a = ((i + 0.5) / spokes) * TAU, q0 = r * 0.34 + 0.1, q1 = on(a) ? r - 0.6 : r * (0.5 + 0.18 * (i % 3)); const n = max(1, round((q1 - q0) / 0.9)); for (let j = 0; j < n; j++) stone(a, q0 + ((j + 0.5) / n) * (q1 - q0), 0.2, (q1 - q0) / n + 0.02, deep * 0.5, 1.1); if (on(a) && on(a + TAU / spokes)) { const b = a + PI / spokes, q = r - 0.98, w = (TAU * q) / spokes; for (const s of SIDES) stone(b + (s * 0.25 * TAU) / spokes, q, w * 0.56, 0.17, deep * 0.45, 1.2, s * 0.62); } }
  });
}
