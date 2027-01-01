// What falls on the floors of the Choir Stair from things that stand too high to be seen from there: light that comes past a great bell, a train of
// wheels or a row of pipes, with their shapes dark in it. Each is one picture, laid over the paving. Nothing of it stands up, and nothing of it is bright
import { T, TAU, rng } from '../../gfx.js';
import { own } from '../stone.js';

const { sin, cos, max, min, abs, PI } = Math, pictures = new Map();
const sheet = (W, H, ground) => { const q = document.createElement('canvas'); q.width = W; q.height = H; const c = q.getContext('2d', { willReadFrequently: true }); c.fillStyle = ground; c.fillRect(0, 0, W, H); return c; };
const soft = (c, r) => { const o = sheet(c.canvas.width, c.canvas.height, '#000'); o.filter = `blur(${r}px)`; o.drawImage(c.canvas, 0, 0); return o; };
// the light and the dark of a picture in one: what it adds to the floor, and how much of the floor it takes away. Its first row is where it enters the floor
function picture(key, paint, W = 512, H = 768) {
  if (pictures.has(key)) return pictures.get(key); const light = sheet(W, H, '#000'), dark = sheet(W, H, '#000'), R = rng(key.length * 97 + 11); paint(light, dark, W, H);
  for (let i = 0; i < 70; i++) { const x = R(W), y = R(H), r = R(24, 90), g = light.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${R(0.08, 0.34)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); light.fillStyle = g; light.fillRect(x - r, y - r, 2 * r, 2 * r); }
  const a = soft(light, 3).getImageData(0, 0, W, H).data, b = soft(dark, 4).getImageData(0, 0, W, H).data, out = new Uint8Array(W * H * 4); for (let i = 0; i < out.length; i += 4) { out[i] = a[i]; out[i + 1] = a[i + 1]; out[i + 2] = a[i + 2]; out[i + 3] = b[i]; }
  const t = new T.DataTexture(out, W, H, T.RGBAFormat); t.colorSpace = T.SRGBColorSpace; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; own(t);
  const m = new T.MeshBasicMaterial({ map: t, vertexColors: true, transparent: true, depthWrite: false, fog: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); m.name = 'Choir cast ' + key; own(m); pictures.set(key, m); return m;
}
// at: the middle of the side where it comes in, to: the way it runs, w and l: how wide and how long it is, wider: how much it spreads on its way,
// light and dark: how strong either is. It lies only where there is floor of the same height
export function cast(c, key, paint, { at, to, w, l, wider = 0.2, light = 0.3, dark = 0.6, size }) {
  if (c.w.fit) return; const { lay } = c, d = Math.hypot(...to), u = to.map((v) => v / d), nx = 18, nz = 30, P = [], K = [], U = [], I = [], on = [], base = lay.ground(at[0] + u[0] * 3, at[1] + u[1] * 3);
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const t = j / nz, s = i / nx - 0.5, W = s * w * (1 + wider * t), x = at[0] + u[0] * l * t + u[1] * W, z = at[1] + u[1] * l * t - u[0] * W, y = lay.shapeOf(x, z) ? lay.ground(x, z) : null; on.push(y !== null && abs(y - base) < 0.3); P.push(x, (on.at(-1) ? y : base) + 0.042, z); U.push(s + 0.5, t); const e = min(1, (0.5 - abs(s)) * 9) * min(1, t * 9 + 0.2) * min(1, (1 - t) * 5); K.push(light * e, light * e, light * e, dark * e); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; if (on[a] && on[a + 1] && on[b] && on[b + 1]) I.push(a, a + 1, b, a + 1, b + 1, b); }
  if (!I.length) return; const A = new T.Vector3().fromArray(P, I[0] * 3), B = new T.Vector3().fromArray(P, I[1] * 3).sub(A), D = new T.Vector3().fromArray(P, I[2] * 3).sub(A); if (B.cross(D).y < 0) for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]];
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 4)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); const m = new T.Mesh(g, picture(key, paint, ...(size ?? []))); m.name = 'cast light'; m.renderOrder = 1.1; c.w.g.add(m);
}

/* ---------- shapes to paint with ---------- */
// fill the same outline in both: nothing of the light is left there, and the floor is darker
export const shade = (light, dark, trace, k = 1) => { for (const [c, f] of [[light, '#000'], [dark, `rgba(255,255,255,${k})`]]) { c.fillStyle = f; c.beginPath(); trace(c); c.fill('evenodd'); } };
export const bar = (light, dark, a, b, w) => { for (const [c, f] of [[light, '#000'], [dark, '#fff']]) { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } };
// the opening of a pointed window or arch: x its middle, w how wide, from y0 to the point at y1
export const lancetPath = (c, x, w, y0, y1) => { const s = y0 + (y1 - y0) * 0.55; c.moveTo(x - w / 2, y0); c.lineTo(x - w / 2, s); c.quadraticCurveTo(x - w / 2, s + (y1 - s) * 0.66, x, y1); c.quadraticCurveTo(x + w / 2, s + (y1 - s) * 0.66, x + w / 2, s); c.lineTo(x + w / 2, y0); c.closePath(); };
// a bell with its mouth at y and its crown at y + h; h may be less than nothing
const SIDE = [[0.96, 0], [1, 0.03], [0.93, 0.12], [0.8, 0.25], [0.74, 0.36], [0.67, 0.55], [0.62, 0.68], [0.5, 0.79], [0.3, 0.85], [0.14, 0.88], [0.12, 1]];
export const bellPath = (c, x, y, h, w = h * 0.96) => { const L = [...SIDE.map(([r, v]) => [x - (r * w) / 2, y + v * h]), ...SIDE.slice().reverse().map(([r, v]) => [x + (r * w) / 2, y + v * h])]; L.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); };
// a wheel with n teeth, and holes between its spokes
export const wheelPath = (c, x, y, r, n, spokes = 6, turn = 0) => { for (let i = 0; i < n * 4; i++) { const a = turn + ((i + 0.5) / (n * 4)) * TAU, q = i % 4 < 2 ? r : r * 0.88; c.lineTo(x + cos(a) * q, y + sin(a) * q); } c.closePath(); for (let i = 0; i < spokes; i++) { const a = turn + (i / spokes) * TAU, e = PI / spokes, k = 0.18; c.moveTo(x + cos(a + k) * r * 0.72, y + sin(a + k) * r * 0.72); c.arc(x, y, r * 0.72, a + k, a + 2 * e - k); c.arc(x, y, r * 0.24, a + 2 * e - k * 2, a + k * 2, true); c.closePath(); } };
void max; void sin;
