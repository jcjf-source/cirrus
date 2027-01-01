// The pale light that still comes through the screens and windows of the inner cathedral: a haze behind them, shafts, and the shape of the
// tracery on the floor.
import { T, rng } from '../../gfx.js';
import { seeThrough } from '../../props.js'; // a beam goes when the lamp that throws it is cut away

const canvas = (w, h, draw) => { const q = document.createElement('canvas'); q.width = w; q.height = h; draw(q.getContext('2d'), w, h); const t = new T.CanvasTexture(q); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
const rays = (mid, end) => canvas(256, 256, (x, w, h) => { const R = rng(41); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const u = R(20, w - 20), d = R(5, 22), g = x.createLinearGradient(u - d, 0, u + d, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${R(0.08, 0.3)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(u - d, 0, d * 2, h); } x.globalCompositeOperation = 'multiply'; const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff'); g.addColorStop(0.7, mid); g.addColorStop(1, end); x.fillStyle = g; x.fillRect(0, 0, w, h); });
let sheets; const paint = () => (sheets ??= {
  // two lancets and a foil over them, drawn out along the floor; it is lost further from the screen
  pane: canvas(256, 512, (x, w, h) => {
    x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.filter = 'blur(5px)'; x.fillStyle = '#fff'; const lancet = (a, b, y0, y1) => { const m = (a + b) / 2; x.beginPath(); x.moveTo(a, y0); x.lineTo(a, y1); x.quadraticCurveTo(a, y1 + (b - a) * 0.8, m, y1 + (b - a) * 1.25); x.quadraticCurveTo(b, y1 + (b - a) * 0.8, b, y1); x.lineTo(b, y0); x.fill(); };
    for (let i = 0; i < 4; i++) lancet(18 + i * 57, 64 + i * 57, 8, 226); for (const u of [76, 182]) for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; x.beginPath(); x.arc(u + Math.cos(a) * 17, 330 + Math.sin(a) * 20, 14, 0, 7); x.fill(); } for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; x.beginPath(); x.arc(128 + Math.cos(a) * 24, 416 + Math.sin(a) * 28, 20, 0, 7); x.fill(); }
    x.filter = 'none'; x.globalCompositeOperation = 'multiply'; const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff'); g.addColorStop(0.55, '#999'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  }),
  shaft: rays('#666', '#000'), // the light of a lantern is one soft body, brightest in its middle. It ends on a cloth, so it is not lost on the way
  cone: canvas(128, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); for (let i = 0; i <= 16; i++) { const u = (i / 16) * 2 - 1, v = Math.round(255 * (1 - u * u) ** 2); g.addColorStop(i / 16, `rgb(${v},${v},${v})`); } x.fillStyle = g; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'multiply'; const f = x.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#fff'); f.addColorStop(0.25, '#9a9a9a'); f.addColorStop(1, '#4a4a4a'); x.fillStyle = f; x.fillRect(0, 0, w, h); }),
  haze: canvas(256, 128, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.setTransform(1, 0, 0, 0.5, 0, 0); const g = x.createRadialGradient(128, 150, 0, 128, 150, 128); g.addColorStop(0, '#fff'); g.addColorStop(0.35, '#a8a8a8'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, w, h * 2); }),
});
const made = {}, material = (kind, colour, k) => { const key = [kind, colour, k].join(); return (made[key] ??= Object.assign(new T.MeshBasicMaterial({ map: paint()[kind], color: new T.Color(colour).multiplyScalar(k), transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false }), { userData: { keep: true }, ...(kind === 'cone' && { onBeforeCompile: seeThrough, customProgramCacheKey: () => 'cone of light' }) })); };
function sheet(c, kind, P, colour, k, order, [v0, v1] = [1, 0]) { // P: far left, far right, near left, near right; the top of the picture lies at the first two
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P.flat(), 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, v0, 1, v0, 0, v1, 1, v1], 2)); g.setIndex([0, 2, 1, 1, 2, 3]); const m = new T.Mesh(g, material(kind, colour, k)); m.renderOrder = order; m.name = 'pale light'; c.w.g.add(m);
}
// a cone of light from a lens at `a` to a spot at `b`, both [x, y, z], and the spot itself where it falls on a cloth that faces `n`
export function beam(c, a, b, { r0 = 0.34, r1 = 3.4, colour = 0xffe0a0, k = 1 } = {}) {
  if (c.w.fit) return; const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d), side = [d[2] / l, 0, -d[0] / l], up = [0, 1, 0]; for (let i = 0; i < 3; i++) { const t = ((i + 0.5) / 3) * Math.PI, w = side.map((v, j) => v * Math.cos(t) + up[j] * Math.sin(t)), P = (p, r, s) => p.map((v, j) => v + w[j] * r * s); for (let j = 0, m = 10; j < m; j++) { const on = (e) => a.map((v, q) => v + d[q] * e), e0 = j / m, e1 = (j + 1) / m, R0 = r0 + (r1 - r0) * e0, R1 = r0 + (r1 - r0) * e1; sheet(c, 'cone', [P(on(e0), R0, -1), P(on(e0), R0, 1), P(on(e1), R1, -1), P(on(e1), R1, 1)], colour, 0.3 * k, 8, [1 - e0, 1 - e1]); } }
}
export function spot(c, p, n, w, h, { colour = 0xffd890, k = 1 } = {}) { if (c.w.fit) return; const t = [n[1], -n[0]], P = (u, v) => [p[0] + t[0] * u + n[0] * 0.02, p[1] + v, p[2] + t[1] * u + n[1] * 0.02]; sheet(c, 'haze', [P(-w / 2, h * 0.42), P(w / 2, h * 0.42), P(-w / 2, -h * 0.58), P(w / 2, -h * 0.58)], colour, k, 9); }
// (x, z): the middle of the foot of the screen; n: where the light goes; count bays over `span` metres, h high
export function through(c, x, z, y, n, count, span, { h = 9.5, reach = 11, colour = 0xdcd8c8, k = 1, haze = [0.26, 0.2] } = {}) { // haze: how thick it is just behind the screen, and further back
  const t = [n[1], -n[0]], at = (u, v, Y) => [x + t[0] * u + n[0] * v, y + Y, z + t[1] * u + n[1] * v], w = span / count;
  for (let i = 0; i < count; i++) { const u = (i + 0.5) * w - span / 2; c.w.lamps.push([...at(u, reach * 0.42, 2.4), 1.5 * k, y, 0xc8ccd0, reach]); }
  if (c.w.fit) return;
  for (let i = 0; i < count; i++) { const u = (i + 0.5) * w - span / 2, a = w * 0.42; sheet(c, 'pane', [at(u - a, 0.9, 0.075), at(u + a, 0.9, 0.075), at(u - a * 1.12, reach, 0.075), at(u + a * 1.12, reach, 0.075)].map((p) => p), colour, 0.42 * k, 3); for (const d of [0, 1]) sheet(c, 'shaft', [at(u - a * (1 - d * 0.35), 0.5, h - d * 1.8), at(u + a * (1 - d * 0.35), 0.5, h - d * 1.8), at(u - a * 1.1, reach * (0.95 - d * 0.35), 0.1), at(u + a * 1.1, reach * (0.95 - d * 0.35), 0.1)], colour, 0.13 * k, 8); }
  if (haze) for (const [d, H, s, f] of [[2.5, 15, 1.25, haze[0]], [9, 24, 1.7, haze[1]]]) sheet(c, 'haze', [at((-span / 2) * s, -d, H), at((span / 2) * s, -d, H), at((-span / 2) * s, -d, -5), at((span / 2) * s, -d, -5)], colour, f * k, 6);
}
