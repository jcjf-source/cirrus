// The floors of the two reading levels. They lie over the common deck and its inlay (.012) and under the red rule (.029), and they stay quiet: a fight has to be
// read on them. The pictures at the top are painted for these two levels alone.
import { T, TAU, rng, pbr } from '../../../gfx.js';
import { paint } from '../../../terrace_parts.js';
import { own } from '../../stone.js';
import { at, sides } from '../craft.js';
import { INK, laid, make, register } from './materials.js';
import { SEEN } from './ink.js';
import { pick } from './bench.js';
import { m, BRASS, OLD, STEEL, IRON } from './reading-tools.js';

const { sin, cos, PI, floor } = Math;

/* ---------- pictures ---------- */
const speckle = (c, R, W, H, n, cols) => { for (let i = 0; i < n; i++) { c.fillStyle = cols[floor(R() * cols.length)]; c.fillRect(R(W), R(H), R(1, 3), R(1, 2)); } };
// A carpet of a reading room, worn grey along its middle by those who walked up to the desks
function carpet() {
  const W = 1024, c = paint(W), R = rng(6117), rows = [[0, '#241c1a'], [26, '#7a5a40'], [40, '#1d2228'], [92, '#8a6a4a'], [102, '#43261f'], [150, '#94744e'], [158, '#3c2c28']];
  for (const [d, col] of rows) { c.fillStyle = col; c.fillRect(d, d, W - 2 * d, W - 2 * d); }
  const leaf = (x, y, r, t, col) => { c.save(); c.translate(x, y); c.rotate(t); c.fillStyle = col; c.beginPath(); c.moveTo(0, -r); c.quadraticCurveTo(r * 0.7, -r * 0.1, 0, r); c.quadraticCurveTo(-r * 0.7, -r * 0.1, 0, -r); c.fill(); c.restore(); };
  for (let i = 0; i < 22; i++) for (const e of [0, 1]) for (const s of [0, 1]) { const u = 66 + ((i + 0.5) * (W - 132)) / 22, v = e ? W - 66 : 66, [x, y] = s ? [v, u] : [u, v]; leaf(x, y, 17, (s ? PI / 2 : 0) + (i % 2 ? 0.7 : -0.7), i % 3 ? '#8a5c40' : '#5c6452'); }
  for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const x = 206 + i * 76, y = 206 + j * 76; if ((i + j) % 2) { leaf(x, y, 24, 0, '#6e4030'); leaf(x, y, 24, PI / 2, '#5c5444'); c.fillStyle = '#2a2428'; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); } else { c.strokeStyle = 'rgba(158,126,88,.6)'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 20, 0, TAU); c.stroke(); for (let q = 0; q < 6; q++) leaf(x + cos((q * TAU) / 6) * 13, y + sin((q * TAU) / 6) * 13, 9, (q * TAU) / 6 + PI / 2, q % 2 ? '#46525a' : '#7a5238'); } }
  for (let i = 0; i < 90; i++) { const x = W / 2 + R(-330, 330) * R(), y = R(W), r = R(40, 150), g = c.createRadialGradient(x, y, 0, x, y, r), a = R(0.05, 0.16); g.addColorStop(0, `rgba(${R() < 0.6 ? '112,96,80' : '30,22,20'},${a})`); g.addColorStop(1, 'rgba(90,80,70,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let y = 0; y < W; y += 4) { c.fillStyle = `rgba(14,8,8,${R(0.12, 0.3)})`; c.fillRect(0, y, W, 1.4); } speckle(c, R, W, W, 22000, ['rgba(20,12,10,.25)', 'rgba(220,190,150,.12)']);
  return c;
}
// Plates of type: letters cast the wrong way round, worn by feet, ink in what lies deep
function type() {
  const W = 1024, c = paint(W), R = rng(903), S = W / 2, set = 'ABDEGHIKLMNOPQRSTVXZ&'; c.fillStyle = '#5d564c'; c.fillRect(0, 0, W, W);
  for (let n = 0; n < 4; n++) {
    const X = (n % 2) * S, Y = floor(n / 2) * S; c.fillStyle = '#8f8677'; c.fillRect(X + 4, Y + 4, S - 8, S - 8); c.fillStyle = '#4a443c'; c.fillRect(X + 34, Y + 34, S - 68, S - 68); c.strokeStyle = 'rgba(20,16,14,.6)'; c.lineWidth = 3; c.strokeRect(X + 20, Y + 20, S - 40, S - 40);
    let y = Y + 46; const lines = [[3, 128], [5, 84], [7, 58], [5, 84]]; for (const q of n % 2 ? lines.slice().reverse() : lines) { const [k, h] = q, w = (S - 92) / k; for (let i = 0; i < k; i++) { const x = X + 46 + i * w, ch = set[floor(R() * set.length)]; c.fillStyle = '#6a6256'; c.fillRect(x + 3, y + 3, w - 6, h - 6); c.save(); c.translate(x + w / 2, y + h * 0.52); c.scale(-1, 1); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${h * 0.86}px Georgia, "Times New Roman", serif`; c.fillStyle = 'rgba(16,13,12,.85)'; c.fillText(ch, 3, 4, w - 8); c.fillStyle = '#b3a892'; c.fillText(ch, 0, 0, w - 8); c.restore(); } y += h + 4; }
  }
  for (let i = 0; i < 70; i++) { const x = R(W), y = R(W), r = R(20, 130), g = c.createRadialGradient(x, y, 0, x, y, r), a = R(0.06, 0.28); g.addColorStop(0, `rgba(${R() < 0.65 ? '24,20,20' : '176,150,110'},${a})`); g.addColorStop(1, 'rgba(60,50,40,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  speckle(c, R, W, W, 24000, ['rgba(16,14,14,.3)', 'rgba(255,240,214,.16)']); return c;
}
// Leaded lights in front of a grey evening: small quarries, some of them mended, soot from the lamps along the foot
function leaded() {
  const W = 512, H = 1024, q = document.createElement('canvas'); q.width = W; q.height = H; const c = q.getContext('2d'), R = rng(77), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8d99a6'); g.addColorStop(0.45, '#77828d'); g.addColorStop(1, '#3f474e'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const dx = 64, dy = 85; for (let j = -1; j < 26; j++) for (let i = -1; i < 9; i++) { const x = i * dx + (j % 2 ? dx / 2 : 0), y = (j * dy) / 2; c.fillStyle = R() < 0.05 ? 'rgba(150,120,70,.4)' : R() < 0.5 ? `rgba(20,26,34,${R(0.02, 0.3)})` : `rgba(214,226,236,${R(0.02, 0.2)})`; c.beginPath(); c.moveTo(x + dx / 2, y); c.lineTo(x + dx, y + dy / 2); c.lineTo(x + dx / 2, y + dy); c.lineTo(x, y + dy / 2); c.fill(); }
  c.strokeStyle = '#0c0e11'; c.lineWidth = 4; for (let i = -14; i < 24; i++) for (const s of [1, -1]) { c.beginPath(); c.moveTo(i * dx + dx / 2, 0); c.lineTo(i * dx + dx / 2 + (s * H * dx) / dy, H); c.stroke(); }
  for (let i = 0; i < 40; i++) { const x = R(W), y = H * (0.3 + 0.8 * R()), r = R(40, 190), h = c.createRadialGradient(x, y, 0, x, y, r); h.addColorStop(0, `rgba(12,13,16,${R(0.08, 0.3)})`); h.addColorStop(1, 'rgba(12,13,16,0)'); c.fillStyle = h; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  return q;
}
const CARPET = register('reading-carpet', () => laid('reading-carpet', carpet(), 0, 0.9, { roughness: 1 }, { stain: 0.35, share: 0.95 }), { shadow: false });
const TYPE = register('reading-type', () => laid('reading-type', type(), 0, 1.5, { roughness: 0.6, metalness: 0.4, envMapIntensity: 1.2 }, { stain: 0.45, share: 1.15 }), { shadow: false });
export const LEADED = register('reading-lights', () => { const t = own(new T.CanvasTexture(leaded())); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.flipY = false; return make('reading-lights', new T.MeshStandardMaterial({ color: 0x050506, emissive: 0xffffff, emissiveMap: t, vertexColors: true, roughness: 0.35 }), { share: 0, stain: 0, more: (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance*=vColor;'); } }); }, { shadow: false });

// Water that has stood on boards and flags and not dried: it darkens them, it shines grey towards the far end of the hall, and the flames stand in it
const WET = register('reading-wet', () => make('reading-wet', pbr({ color: 0xffffff, roughness: 0.32, metalness: 0, transparent: true, depthWrite: false }, 'soft'), { stain: 0, share: 0.5, more: (s) => {
  s.fragmentShader = s.fragmentShader.replace('void main() {', SEEN + 'void main() {').replace('#include <opaque_fragment>', `{ vec2 q=vPlace.xz; float a=texture2D(evenN,q*.024+.17).r, b=texture2D(evenN,q.yx*.11+.4).g-.5, c=texture2D(evenN,q*vec2(.62,.2)).r-.5, h=a+.3*b+.12*c;
    float wet=smoothstep(.49,.6,h), pool=smoothstep(.6,.655,h+.05*c); vec3 e=normalize(vPlace-cameraPosition), n=normalize(vec3(.12*b*(1.-pool),1.,.12*c*(1.-pool))), r=reflect(e,n); r.y=max(r.y,.08);
    float f=.03+.97*pow(1.-max(0.,dot(-e,n)),4.); vec3 fire=seen(vPlace,r,1.4)+seen(vPlace,r,4.)+seen(vPlace,r,7.);
    outgoingLight=vec3(.0045,.005,.0056)+vec3(.058,.064,.068)*(.1+1.6*f)*(.25+pool)+fire*(.04+.8*f)*(.25+.5*pool)*smoothstep(-.16,.2,c+.5*b); diffuseColor.a=vColor.r*(.42*wet+.34*pool); }
    #include <opaque_fragment>`);
} }), { shadow: false, order: 1, plain: true });

// Between the candles a floor lies in the dark: broad soft shadows with nothing hard in them, so that a warning on the ground still reads
const DUSK = register('reading-dusk', () => make('reading-dusk', pbr({ color: 0x000000, roughness: 1, metalness: 0, envMapIntensity: 0, transparent: true, depthWrite: false }, 'soft'), { stain: 0, share: 0, more: (s) => {
  s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{ vec2 q=vPlace.xz; float a=texture2D(evenN,q*.0062+.61,3.).r, b=texture2D(evenN,q.yx*.019+.2,2.).g-.5; outgoingLight=vec3(.0012,.0014,.0018); diffuseColor.a=vColor.r*smoothstep(.36,.66,a+.5*b); }
    #include <opaque_fragment>`);
} }), { shadow: false, order: 1, plain: true });
export const dusk = (k, much = 0.6) => { const P = k.part.outline, c = [k.part.x, k.part.z]; k.floor(P.map((p) => { const d = Math.hypot(p[0] - c[0], p[1] - c[1]); return [0, 1].map((e) => p[e] + ((c[e] - p[e]) / d) * 1.1); }), 0.0272, [DUSK, [much, much, much]]); };

/* ---------- windows ---------- */
// The light of a tall window, in front of the plain pane of the grey model. n, span, h as for the facade
export function windows(k, p, a, n, span, h, glow = 0.62) {
  const w = span - 3.18, y0 = h * 0.43, y1 = h * 0.89; for (let i = 0; i < n; i++) { const t = at(p, a, (i + 0.5 - n / 2) * span, -1.42 + 0.075), V = (x, y) => { const q = at(t, a, x); return [q[0], k.y + y, q[1]]; }; k.card([V(-w / 2, y0), V(w / 2, y0), V(w / 2, y1), V(-w / 2, y1)], [0, 0, 1, 1], [LEADED, [glow, glow * 1.02, glow * 1.04]], 1); }
  for (let i = 0; i < n; i++) { const t = at(p, a, (i + 0.5 - n / 2) * span, -1.1); for (const x of [-0.25, 0, 0.25]) k.box(at(t, a, x * w), x ? 0.2 : 0.34, 0.3, y0, y1 - y0, m('stone', 'stone'), a); k.box(t, w + 0.3, 0.5, y0 - 0.2, 0.34, m('stone', 'pale'), a); k.box(t, w, 0.3, h * 0.64, 0.26, m('stone', 'stone'), a); }
}

/* ---------- laying ---------- */
const Y = 0.018, rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const line = (k, P, Q, w, c, y = Y - 0.02, h = 0.028) => k.bar(P, Q, w, y, h, c);
const plate = (k, p, s, a = 0) => { k.box(p, s, s, Y - 0.01, 0.026, STEEL, a); for (const x of sides) for (const z of sides) { const q = at(p, a, x * s * 0.34, z * s * 0.34); k.rivet([q[0], k.y + Y + 0.014, q[1]], [0, 1, 0], 0.028, IRON); } };
// fields of boards between sleepers, iron at the crossings. xs, zs: where the sleepers lie. skip: fields that are something else
function fields(k, xs, zs, skip = () => false, tone = 1) {
  for (let i = 1; i < xs.length; i++) for (let j = 1; j < zs.length; j++) { if (skip(i, j)) continue; k.floor(rect(xs[i - 1], xs[i], zs[j - 1], zs[j]), Y, ['plank', INK.plank], { turn: (i + j) % 2 === 0, tone: tone * (0.86 + 0.2 * pick(i, j, xs[0])) }); }
  for (let i = 1; i < xs.length - 1; i++) for (let j = 1; j < zs.length; j++) if (!(skip(i, j) && skip(i + 1, j))) line(k, [xs[i], zs[j - 1]], [xs[i], zs[j]], 0.2, m('walnut', 'oak', 0.9));
  for (let j = 1; j < zs.length - 1; j++) for (let i = 1; i < xs.length; i++) if (!(skip(i, j) && skip(i, j + 1))) line(k, [xs[i - 1], zs[j]], [xs[i], zs[j]], 0.2, m('walnut', 'oak', 0.9));
  for (let i = 1; i < xs.length - 1; i++) for (let j = 1; j < zs.length - 1; j++) if (!skip(i, j) && !skip(i + 1, j + 1) && !skip(i + 1, j) && !skip(i, j + 1)) plate(k, [xs[i], zs[j]], 0.44);
}
// every carpet of a room in one mesh. list: [x, z, across, deep, tone]
export const rugs = (k, list) => { for (const [x, z, w, d, tone = 1] of list) { const V = (u, v) => [x + u, k.y + 0.024, z + v]; k.card([V(-w / 2, d / 2), V(w / 2, d / 2), V(w / 2, -d / 2), V(-w / 2, -d / 2)], [0, 0, w >= d ? 1 : d / w, 1], [CARPET, [0.82, 0.72, 0.62]], tone); } };
const plates = (k, list, s) => { for (const [i, [x, z]] of list.entries()) { const u = (i % 2) / 2, v = (floor(i / 2) % 2) / 2, h = s / 2, V = (a, b) => [x + a * h, k.y + Y + 0.004, z + b * h]; k.card([V(-1, 1), V(1, 1), V(1, -1), V(-1, -1)], [u + 0.004, v + 0.004, u + 0.496, v + 0.496], [TYPE, [0.44, 0.36, 0.26]], 0.86 + 0.24 * pick(i, x)); } };

// The nave of painting 03: boards everywhere, one road of stone for the procession, and where it is stopped a square of stone in brass
export function nave(k) {
  const x = [73.1, 81.2, 89.4, 97.5, 106.5, 114.6, 122.8, 130.9], c = [102, 74], L = 2.3, flag = ['flag', INK.flag];
  fields(k, x, [47.1, 54.6, 62, 71.7], (i, j) => i === 4 && j === 3); fields(k, x, [76.3, 86, 93.4, 100.9], (i, j) => i === 4 && j === 1);
  for (const s of sides) k.floor(rect(x[3], x[4], ...(s < 0 ? [62, 69.5] : [78.5, 86])), Y, ['plank', INK.plank], { turn: true, tone: 0.95 });
  k.floor(rect(71.05, x[3], 74 - L, 74 + L), Y, flag, { tone: 0.92 }); k.floor(rect(x[4], 132.95, 74 - L, 74 + L), Y, flag, { tone: 0.92 }); k.floor(rect(x[3], x[4], 69.5, 78.5), Y, flag, { tone: 1.08, turn: true });
  for (const s of sides) { for (const [u, v] of [[71.2, 95.4], [108.6, 132.8]]) { line(k, [u, 74 + s * L], [v, 74 + s * L], 0.26, m('stone', 'stone')); line(k, [u, 74 + s * (L - 0.42)], [v, 74 + s * (L - 0.42)], 0.07, OLD, Y - 0.02, 0.031); } line(k, [x[3], 74 + s * 4.5], [x[4], 74 + s * 4.5], 0.3, m('stone', 'pale'), Y - 0.02, 0.033); for (const t of sides) line(k, [102 + t * 4.5, 74 + s * L], [102 + t * 4.5, 74 + s * 4.5], 0.3, m('stone', 'pale'), Y - 0.02, 0.0325); }
  for (const s of sides) { const z = 74 + s * 6.2, q = 74 + s * (L + 0.13); line(k, [102 - 6.28, z], [102 + 6.28, z], 0.16, BRASS, Y - 0.013, 0.036); for (const t of sides) { line(k, [102 + t * 6.2, q], [102 + t * 6.2, z], 0.16, BRASS, Y - 0.014, 0.036); plate(k, [102 + t * 6.2, z], 0.34); } }
}
// where it is wet. list: [x0, x1, z0, z1, how much]; the noise in the picture decides on the rest
export const wet = (k, list, y = Y + 0.0065) => { for (const [x0, x1, z0, z1, much = 1] of list) k.floor(rect(x0, x1, z0, z1), y, [WET, [much, much, much]]); };
// boards that were taken up and laid anew: paler or darker than their neighbours, nailed at both ends. ew: they run from west to east
function mended(k, list, ew = false) { for (const [i, [x, z, l]] of list.entries()) { const n = 1 + floor(3 * pick(x, z)); for (let j = 0; j < n; j++) { const o = (j - (n - 1) / 2) * 0.36, d = l * (0.7 + 0.3 * pick(i, j)), q = ew ? [x, z + o] : [x + o, z], h = 0.0075 + 0.004 * pick(j, i); k.box(q, ew ? d : 0.34, ew ? 0.34 : d, Y - 0.01, 0.01 + h, m('walnut', pick(i, j, 4) > 0.5 ? [0.23, 0.162, 0.112] : [0.115, 0.08, 0.058])); for (const e of sides) { const P = ew ? [q[0] + e * (d / 2 - 0.12), q[1]] : [q[0], q[1] + e * (d / 2 - 0.12)]; for (const u of sides) k.rivet([P[0] + (ew ? 0 : u * 0.09), k.y + Y + h, P[1] + (ew ? u * 0.09 : 0)], [0, 1, 0], 0.018, IRON); } } } }
// One floor of long boards, framed by the red rule between two bars of brass; round it wet flagstones
export function court(k) {
  const X = 20.7, Z = 20.0, c = [0, 118], P = (d) => rect(-X - d, X + d, c[1] - Z - d, c[1] + Z + d); k.floor(rect(-30.7, 30.7, 89.3, 146.7), Y - 0.001, ['flag', INK.flag], { holes: [P(0).reverse()], tone: 0.88 });
  const n = 6; for (let i = 0; i < n; i++) k.floor(rect(-X + (2 * X * i) / n, -X + (2 * X * (i + 1)) / n, c[1] - Z, c[1] + Z), Y, ['plank', INK.plank], { turn: true, tone: 0.84 + 0.1 * pick(i, 3) });
  // The floor drains itself: a way of wet flags across its middle, and a runnel of ink under bars on either side
  const stone = m('stone', 'stone', 0.8), run = 10.35, half = 1.9; k.floor(rect(-X, X, c[1] - half, c[1] + half), Y + 0.002, ['flag', INK.flag], { tone: 0.8 }); for (const s of sides) { line(k, [-X, c[1] + s * half], [X, c[1] + s * half], 0.24, stone, Y - 0.02, 0.03); for (const z of [[c[1] - Z, c[1] - half], [c[1] + half, c[1] + Z]]) for (const e of sides) k.floor(rect(...[s * run + e * 0.87, s * run + e * 1.55].sort((u, v) => u - v), ...z), Y + 0.002, ['flag', INK.flag], { turn: true, tone: 0.86 }); }
  for (const z of [c[1] - Z / 2 - 1, c[1] + Z / 2 + 1]) for (const [u, v] of [[-X, -run - 1.6], [-run + 1.6, run - 1.6], [run + 1.6, X]]) line(k, [u, z], [v, z], 0.16, m('walnut', 'oak', 0.72)); // the joists show where boards end
  const frame = (d, w, col, h) => { for (const s of sides) { line(k, [-X - d - w / 2, c[1] + s * (Z + d)], [X + d + w / 2, c[1] + s * (Z + d)], w, col, Y - 0.02, h); line(k, [s * (X + d), c[1] - Z - d + w / 2], [s * (X + d), c[1] + Z + d - w / 2], w, col, Y - 0.02, h); } }; frame(0.1, 0.2, OLD, 0.03); frame(0.42, 0.34, m('lacquer', [0.24, 0.02, 0.017]), 0.026); frame(0.74, 0.2, OLD, 0.03);
  for (const s of sides) for (const t of sides) { const q = [s * (X + 0.42), c[1] + t * (Z + 0.42)]; k.box(q, 1.24, 1.24, Y - 0.01, 0.032, OLD, 0); k.box(q, 0.62, 0.62, Y + 0.02, 0.012, m('brass', 'brass', 0.8), PI / 4); }
  mended(k, [[-14, 108, 3.4], [-6.2, 124, 2.6], [9.4, 111, 3], [15.6, 126, 3.8], [4.4, 133, 2.4], [-11.6, 134.6, 3], [2.8, 103.4, 2.6], [-17.6, 121, 2.8], [18.2, 103.6, 2.4], [11.8, 118.6, 2]]);
  wet(k, [[-X, X, c[1] - Z, c[1] + Z], [-30.6, 30.6, 89.4, 97], [-30.6, -21.7, 97, 146.6], [21.7, 30.6, 97, 146.6], [-21.7, 21.7, 139, 146.6]]);
  plates(k, [[-6.6, 142.6], [-22.4, 142.6], [6.6, 142.6], [22.4, 142.6]], 3.4);
}
// what lies in the middle of a room, in place of the common grate: (k, p, a, how many across, down, size)
const grates = (k, x0, z0, nx, nz, d = 2.4) => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const V = (u, v) => [x0 + (i + u) * d, k.y + Y + 0.004, z0 + (j + v) * d]; k.card([V(0.01, 0.99), V(0.99, 0.99), V(0.99, 0.01), V(0.01, 0.01)], [0, 0, 1, 1], m('grate', 'grate', 0.8), 0.85 + 0.25 * pick(i, j, x0)); } const w = nx * d, l = nz * d; for (const s of [0, 1]) { line(k, [x0 + s * w, z0 - 0.1], [x0 + s * w, z0 + l + 0.1], 0.2, OLD); line(k, [x0, z0 + s * l], [x0 + w, z0 + s * l], 0.2, OLD); } };
const inlay = (k, p, r, n, c, y, turn = 0, tone = 1) => k.floor(Array.from({ length: n }, (_, i) => at(p, turn + ((i + 0.5) / n) * TAU, r)), y, c, { tone });
export const middle = {
  // a wind rose of dark and light walnut
  // the line of sight: a walk of flags from the window in the west to the road in the east, a covered runnel of ink on either side of it
  'west-sight-bay'(k, p) {
    const xs = [-123.4, -114.7, -106, -97.3, -88.6, -79.5], c = p[1]; for (const zs of [[c - 25.5, c - 17.6, c - 9.8], [c - 8, c - 2.7], [c + 2.7, c + 8], [c + 9.8, c + 17.6, c + 25.5]]) fields(k, xs, zs, undefined, 0.96);
    k.floor(rect(-132.4, -79.5, c - 2.5, c + 2.5), Y, ['flag', INK.flag], { tone: 0.92 }); for (const s of sides) { line(k, [-132.4, c + s * 2.6], [-79.5, c + s * 2.6], 0.22, m('stone', 'stone')); line(k, [-132.4, c + s * 2.2], [-79.5, c + s * 2.2], 0.07, OLD, Y - 0.02, 0.031); const n = 24, d = 43.6 / n; for (let i = 0; i < n; i++) { const V = (u, v) => [-123.2 + (i + u) * d, k.y + Y + 0.002, c + s * 8.9 + v * 0.8]; k.card([V(0.01, 1), V(0.99, 1), V(0.99, -1), V(0.01, -1)], [0, 0, 1, 0.82], m('grate', 'grate', 0.75), 0.85 + 0.25 * pick(i, s)); } for (const e of sides) line(k, [-123.4, c + s * 8.9 + e * 0.9], [-79.5, c + s * 8.9 + e * 0.9], 0.2, OLD, Y - 0.018, 0.034); }
    mended(k, [[-102, c - 13.4, 3], [-92.4, c + 5.4, 2.6], [-117.6, c + 13, 3], [-85, c - 5.6, 2.4]], true); wet(k, [[-123.4, -79.5, c - 25.5, c - 9.9, 0.7], [-123.4, -79.5, c - 7.9, c + 7.9, 0.7], [-123.4, -79.5, c + 9.9, c + 25.5, 0.7]]);
    inlay(k, p, 6.5, 8, m('stone', 'stone', 0.92), Y + 0.003); inlay(k, p, 5.8, 8, m('walnut', [0.2, 0.135, 0.095]), Y + 0.006); for (let i = 0; i < 16; i++) { const t = (i / 16) * TAU, r = i % 4 === 0 ? 5.2 : i % 2 ? 2.9 : 4.1, y = Y + (i % 4 === 0 ? 0.018 : i % 2 ? 0.01 : 0.014); for (const s of sides) k.floor([p, at(p, t + s * (PI / 16) * 1.2, r * 0.27), at(p, t, r)], y, m('walnut', s > 0 ? [0.31, 0.215, 0.145] : [0.13, 0.086, 0.062])); } for (let i = 0; i < 8; i++) { const [A, B] = [i, i + 1].map((j) => at(p, ((j + 0.5) / 8) * TAU, 6.12)); line(k, A, B, 0.12, OLD, Y - 0.016); } k.ring(p, 0.5, 0.1, Y - 0.012, 0.03, OLD);
  },
  'clerestory-balcony'(k, p) { rugs(k, [[p[0], p[1] + 0.6, 15, 9.4, 0.9]]); },
  // stone round a small grate: here the ink stands right under the boards
  'lamp-crossing'(k, p) { k.floor(rect(p[0] - 6.8, p[0] + 6.8, p[1] - 6.8, p[1] + 6.8), Y, ['flag', INK.flag], { holes: [rect(p[0] - 3.6, p[0] + 3.6, p[1] - 3.6, p[1] + 3.6).reverse()], tone: 0.96 }); grates(k, p[0] - 3.6, p[1] - 3.6, 3, 3); for (const s of sides) { line(k, [p[0] - 6.8, p[1] + s * 6.8], [p[0] + 6.8, p[1] + s * 6.8], 0.24, m('stone', 'pale')); line(k, [p[0] + s * 6.8, p[1] - 6.8], [p[0] + s * 6.8, p[1] + 6.8], 0.24, m('stone', 'pale')); } },
  // the terrace at the level of the ink is stone from edge to edge, with boards laid over it for dry feet
  'glue-east'(k) { k.floor(rect(66.1, 117.9, -90.2, -85.8), Y, ['plank', INK.plank], { tone: 0.9 }); for (const z of [-90.2, -85.8]) line(k, [66.1, z], [117.9, z], 0.18, m('walnut', 'oak', 0.8)); },
  'signature-hub'(k, p) { const s = 3.5, L = []; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) L.push([p[0] + i * s, p[1] + j * s]); k.floor(rect(p[0] - 7.4, p[0] + 7.4, p[1] - 7.4, p[1] + 7.4), Y, ['flag', INK.flag], { holes: [rect(p[0] - 5.25, p[0] + 5.25, p[1] - 5.25, p[1] + 5.25).reverse()] }); plates(k, L, s); for (const i of [-1.5, -0.5, 0.5, 1.5]) { line(k, [p[0] + i * s, p[1] - 5.25], [p[0] + i * s, p[1] + 5.25], 0.13, OLD); line(k, [p[0] - 5.25, p[1] + i * s], [p[0] + 5.25, p[1] + i * s], 0.13, OLD); } for (const e of sides) { line(k, [p[0] - 7.4, p[1] + e * 7.4], [p[0] + 7.4, p[1] + e * 7.4], 0.2, m('stone', 'pale')); line(k, [p[0] + e * 7.4, p[1] - 7.4], [p[0] + e * 7.4, p[1] + 7.4], 0.2, m('stone', 'pale')); } },
  'sewing-frame-court': court,
};

// rooms with nothing marked in their middle get a floor by which one knows them again
export const ground = {
  'quiet-porch'(k) { rugs(k, [[-194.5, -119.5, 17, 6.4, 0.95]]); },
  'scroll-vault'(k) { rugs(k, [[-48, -201, 10, 8.4, 0.85]]); },
  'bindery-arch'(k) { const c = [194, 134]; k.floor(rect(c[0] - 9, c[0] + 9, c[1] - 9, c[1] + 9), Y, ['flag', INK.flag], { holes: [Array.from({ length: 8 }, (_, i) => at(c, -((i + 0.5) / 8) * TAU, 4.4))], tone: 0.95, turn: true }); inlay(k, c, 4.4, 8, m('walnut', [0.2, 0.135, 0.095]), Y); for (let i = 0; i < 8; i++) line(k, at(c, ((i + 0.5) / 8) * TAU, 4.4), at(c, ((i + 1.5) / 8) * TAU, 4.4), 0.18, OLD); for (const s of sides) { line(k, [c[0] - 9, c[1] + s * 9], [c[0] + 9, c[1] + s * 9], 0.24, m('stone', 'pale')); line(k, [c[0] + s * 9, c[1] - 9], [c[0] + s * 9, c[1] + 9], 0.24, m('stone', 'pale')); } },
  'bindery-court-exit'(k) { plates(k, [-9.6, -5.9, 5.9, 9.6].flatMap((x) => [198, 201.7, 205.4, 209.1].map((z) => [x, z])), 3.5); for (const s of sides) for (const x of [3.9, 11.6]) line(k, [s * x, 196], [s * x, 211.1], 0.18, OLD); for (const s of sides) for (const z of [196, 211.1]) line(k, [s * 3.8, z], [s * 11.7, z], 0.18, OLD); },
};
