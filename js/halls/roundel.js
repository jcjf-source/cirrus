// The great carved floors of the Choir Stair and the Thousand Lamps: stone laid in rings, each in an outline of its own, and brass let into it, worn where
// people walked. What is drawn in the brass is what the level is about: keys and bells there, candles, wicks and names here.
import { T, TAU, rng } from '../gfx.js';
import { paint, stone } from '../terrace_parts.js';
import { lit } from './floor.js';

const { sin, cos, PI, abs, max, min, round, hypot, sqrt, atan2 } = Math;
const SLATE = 0, DARK = 1, PALE = 2, WINE = 3, IVORY = 4, EBONY = 5;
// the stones of each place, its brass, and the dust and damp on them. Nothing on a floor that is fought on may be as bright as a warning
const PLACES = {
  choir: { tone: [[100, 105, 121], [64, 67, 80], [122, 120, 128], [84, 58, 70], [146, 141, 128], [36, 35, 43]], gold: '#bf8836', lip: '#f0c676', cut: 'rgba(14,13,18,.85)', light: '226,224,232', dark: '18,18,28', petals: true },
  lamps: { tone: [[132, 121, 108], [88, 79, 70], [152, 139, 121], [108, 84, 64], [158, 143, 116], [40, 33, 28]], gold: '#9c7036', lip: '#d2a660', cut: 'rgba(17,12,9,.85)', light: '226,208,178', dark: '20,15,12' },
};

/* ---------- the designs: rings from the rim inwards, [what, outer, inner, more] as parts of the radius ---------- */
const DESIGNS = {
  // pipes of an organ in a ring of little arches, and a star of eight breaths
  pipes: [['stones', 1, 0.93, 48, DARK], ['arches', 0.92, 0.74, 32], ['stones', 0.73, 0.68, 40, PALE], ['stones', 0.67, 0.3, 16, SLATE], ['star', 0.66, 0.3, 8], ['stones', 0.3, 0.25, 24, PALE], ['petals', 0.24, 0.03, 8]],
  // five lines and the notes on them
  staves: [['stones', 1, 0.92, 44, PALE], ['staves', 0.91, 0.71, 36], ['stones', 0.7, 0.66, 40, DARK], ['stones', 0.66, 0.34, 18, SLATE], ['loops', 0.65, 0.35, 6], ['stones', 0.33, 0.28, 24, PALE], ['petals', 0.27, 0.03, 6]],
  book: [['stones', 1, 0.94, 48, DARK], ['letters', 0.93, 0.83, 48], ['stones', 0.82, 0.76, 36, PALE], ['stones', 0.75, 0.42, 16, SLATE], ['star', 0.75, 0.42, 16], ['stones', 0.41, 0.33, 24, DARK], ['stones', 0.32, 0.03, 12, DARK], ['petals', 0.31, 0.06, 8]],
  // the rays of the sun behind the conductor
  rays: [['stones', 1, 0.93, 48, DARK], ['staves', 0.92, 0.76, 24], ['stones', 0.75, 0.7, 40, PALE], ['stones', 0.69, 0.3, 24, SLATE], ['rays', 0.69, 0.3, 24], ['stones', 0.29, 0.24, 24, PALE], ['star', 0.23, 0.05, 8]],
  bells: [['stones', 1, 0.93, 44, PALE], ['stones', 0.92, 0.68, 20, SLATE], ['bells', 0.92, 0.68, 10], ['stones', 0.67, 0.62, 36, DARK], ['stones', 0.61, 0.28, 16, SLATE], ['loops', 0.61, 0.28, 8], ['stones', 0.27, 0.22, 20, PALE], ['petals', 0.21, 0.03, 8]],
  // hours and minutes, and a star of thirty-two points such as sailors use
  hours: [['stones', 1, 0.95, 60, DARK], ['ticks', 0.94, 0.86, 120], ['stones', 0.85, 0.8, 48, PALE], ['stones', 0.79, 0.42, 24, SLATE], ['star', 0.78, 0.42, 12], ['ticks', 0.41, 0.35, 48], ['stones', 0.34, 0.04, 12, DARK], ['petals', 0.33, 0.06, 12]],
  ringing: [['stones', 1, 0.93, 40, DARK], ['loops', 0.92, 0.66, 16], ['stones', 0.65, 0.6, 36, PALE], ['stones', 0.59, 0.34, 16, SLATE], ['bells', 0.59, 0.34, 8], ['stones', 0.33, 0.28, 24, DARK], ['star', 0.27, 0.04, 6]],
  refrain: [['stones', 1, 0.94, 48, PALE], ['staves', 0.93, 0.77, 40], ['stones', 0.76, 0.71, 40, DARK], ['keys', 0.7, 0.54, 70], ['stones', 0.53, 0.28, 16, SLATE], ['loops', 0.53, 0.28, 8], ['petals', 0.27, 0.03, 8]],
  // the rose window again, in stone
  rose: [['stones', 1, 0.94, 48, DARK], ['arches', 0.93, 0.77, 48], ['stones', 0.76, 0.72, 48, PALE], ['petals', 0.71, 0.4, 24], ['stones', 0.39, 0.35, 32, PALE], ['petals', 0.34, 0.15, 12], ['petals', 0.14, 0.02, 6]],
  compass: [['stones', 1, 0.94, 48, DARK], ['feathers', 0.93, 0.72, 48], ['stones', 0.71, 0.66, 40, PALE], ['stones', 0.65, 0.3, 24, SLATE], ['star', 0.93, 0.3, 4], ['star', 0.65, 0.3, 8], ['stones', 0.29, 0.24, 24, PALE], ['petals', 0.23, 0.03, 8]],
  keys: [['stones', 1, 0.94, 48, DARK], ['keys', 0.93, 0.7, 84], ['stones', 0.69, 0.64, 40, PALE], ['staves', 0.63, 0.44, 24], ['stones', 0.43, 0.38, 32, DARK], ['petals', 0.37, 0.05, 12]],
  // here the lamps begin: candles in a ring round a sun of brass
  flames: [['stones', 1, 0.94, 52, DARK], ['candles', 0.93, 0.76, 40], ['stones', 0.75, 0.71, 44, PALE], ['stones', 0.7, 0.32, 16, SLATE], ['star', 0.7, 0.32, 16], ['stones', 0.31, 0.27, 24, PALE], ['petals', 0.26, 0.04, 12]],
  snuffed: [['stones', 1, 0.94, 52, DARK], ['stones', 0.93, 0.72, 24, SLATE], ['bells', 0.93, 0.72, 12], ['stones', 0.71, 0.67, 44, PALE], ['stones', 0.66, 0.3, 20, SLATE], ['rays', 0.66, 0.3, 24], ['stones', 0.29, 0.25, 24, DARK], ['petals', 0.24, 0.04, 8]],
  store: [['stones', 1, 0.93, 48, SLATE], ['rope', 0.92, 0.86, 30], ['stones', 0.85, 0.66, 30, SLATE], ['candles', 0.65, 0.48, 24], ['stones', 0.47, 0.43, 32, PALE], ['stones', 0.42, 0, 12, SLATE], ['star', 0.41, 0.08, 8]],
  tallow: [['stones', 1, 0.93, 40, DARK], ['drops', 0.92, 0.73, 30], ['stones', 0.72, 0.67, 40, PALE], ['stones', 0.66, 0.34, 16, SLATE], ['loops', 0.66, 0.34, 6], ['stones', 0.33, 0.28, 24, DARK], ['drops', 0.27, 0.05, 8]],
  cords: [['stones', 1, 0.93, 44, SLATE], ['rope', 0.92, 0.84, 32], ['stones', 0.83, 0.78, 40, PALE], ['stones', 0.77, 0.38, 20, SLATE], ['star', 0.77, 0.38, 12], ['rope', 0.37, 0.3, 14], ['petals', 0.29, 0.04, 8]],
  spools: [['stones', 1, 0.93, 44, DARK], ['candles', 0.92, 0.78, 36], ['rope', 0.77, 0.7, 26], ['stones', 0.69, 0.34, 18, SLATE], ['loops', 0.69, 0.34, 8], ['stones', 0.33, 0.28, 24, PALE], ['petals', 0.27, 0.04, 6]],
  vaults: [['stones', 1, 0.93, 44, SLATE], ['arches', 0.92, 0.74, 28], ['stones', 0.73, 0.69, 40, PALE], ['stones', 0.68, 0.3, 18, SLATE], ['loops', 0.68, 0.3, 6], ['stones', 0.29, 0.24, 24, DARK], ['petals', 0.23, 0.04, 6]],
  names: [['stones', 1, 0.94, 48, DARK], ['script', 0.93, 0.83, 3], ['stones', 0.82, 0.77, 40, PALE], ['stones', 0.76, 0.42, 18, SLATE], ['star', 0.76, 0.42, 8], ['script', 0.41, 0.33, 2], ['stones', 0.32, 0.05, 12, DARK], ['petals', 0.31, 0.06, 8]],
  stage: [['stones', 1, 0.94, 48, DARK], ['ticks', 0.93, 0.87, 72], ['stones', 0.86, 0.82, 44, PALE], ['stones', 0.81, 0.34, 24, SLATE], ['rays', 0.81, 0.34, 32], ['stones', 0.33, 0.28, 24, PALE], ['petals', 0.27, 0.04, 12]],
  shade: [['stones', 1, 0.94, 52, PALE], ['stones', 0.93, 0.38, 22, SLATE], ['trees', 0.92, 0.4, 8], ['stones', 0.37, 0.31, 28, DARK], ['rays', 0.3, 0.05, 16]],
  // a whorl with the threads that are drawn from it
  saints: [['stones', 1, 0.94, 44, DARK], ['arches', 0.93, 0.68, 24], ['stones', 0.67, 0.62, 36, PALE], ['stones', 0.61, 0.28, 16, SLATE], ['star', 0.61, 0.28, 12], ['stones', 0.27, 0.22, 24, PALE], ['petals', 0.21, 0.03, 8]],
  reel: [['stones', 1, 0.94, 48, SLATE], ['teeth', 0.95, 0.85, 44], ['stones', 0.84, 0.3, 20, SLATE], ['loops', 0.84, 0.56, 12], ['rope', 0.55, 0.48, 22], ['rays', 0.47, 0.3, 32], ['stones', 0.29, 0.24, 24, PALE], ['star', 0.23, 0.03, 8]],
  whorl: [['stones', 1, 0.94, 52, DARK], ['rope', 0.93, 0.87, 34], ['stones', 0.86, 0.5, 24, SLATE], ['rays', 0.86, 0.5, 48], ['stones', 0.49, 0.44, 32, PALE], ['teeth', 0.45, 0.34, 28], ['stones', 0.33, 0.05, 12, DARK], ['petals', 0.32, 0.06, 8]],
  // the lanterns of the Candle Citadel, and the floor where its ash was sifted
  lantern: [['stones', 1, 0.93, 48, PALE], ['arches', 0.92, 0.7, 24], ['stones', 0.69, 0.64, 40, DARK], ['stones', 0.63, 0.3, 16, SLATE], ['star', 0.63, 0.3, 8], ['rope', 0.29, 0.23, 14], ['petals', 0.22, 0.03, 6]],
  ash: [['stones', 1, 0.94, 52, DARK], ['drops', 0.93, 0.76, 44], ['stones', 0.75, 0.71, 44, PALE], ['stones', 0.7, 0.26, 24, SLATE], ['star', 0.7, 0.26, 4], ['star', 0.52, 0.26, 8], ['stones', 0.25, 0.2, 20, DARK], ['petals', 0.19, 0.03, 8]],
  // the archive behind the veil: lines of names round a wheel of open books' clasps. And the court of the procession, with its bells
  index: [['stones', 1, 0.94, 52, PALE], ['script', 0.93, 0.79, 4], ['stones', 0.78, 0.73, 44, DARK], ['arches', 0.72, 0.52, 20], ['stones', 0.51, 0.47, 32, PALE], ['script', 0.46, 0.36, 3], ['stones', 0.35, 0.05, 12, DARK], ['star', 0.34, 0.05, 6]],
  march: [['stones', 1, 0.94, 52, DARK], ['stones', 0.93, 0.74, 24, SLATE], ['bells', 0.93, 0.74, 16], ['stones', 0.73, 0.69, 44, PALE], ['feathers', 0.68, 0.46, 32], ['rope', 0.45, 0.39, 18], ['stones', 0.38, 0.33, 28, PALE], ['stones', 0.32, 0.05, 12, SLATE], ['star', 0.32, 0.05, 8]],
  // under the crown of lights in the drum: gilded, and polished by everybody who knelt there
  crown: [['stones', 1, 0.95, 52, DARK], ['petals', 0.94, 0.66, 32], ['stones', 0.65, 0.6, 40, PALE], ['stones', 0.59, 0.24, 20, SLATE], ['star', 0.59, 0.24, 16], ['rope', 0.23, 0.18, 12], ['petals', 0.17, 0.02, 8]],
  // the people who waited at the Tithe Door, and the coins they had brought
  alms: [['stones', 1, 0.93, 40, SLATE], ['loops', 0.92, 0.72, 20], ['stones', 0.71, 0.66, 36, PALE], ['stones', 0.65, 0.2, 14, SLATE], ['star', 0.65, 0.2, 6], ['petals', 0.19, 0.03, 6]],
  // the processions of the Unlit Nave: candles that walk round, and the door that they came in by
  nave: [['stones', 1, 0.92, 40, SLATE], ['candles', 0.91, 0.68, 28], ['stones', 0.67, 0.61, 36, PALE], ['stones', 0.6, 0.06, 14, SLATE], ['petals', 0.59, 0.08, 12]],
  threshold: [['stones', 1, 0.94, 52, PALE], ['stones', 0.93, 0.36, 28, SLATE], ['rays', 0.93, 0.62, 48], ['arches', 0.61, 0.42, 20], ['stones', 0.41, 0.35, 28, DARK], ['star', 0.34, 0.04, 12]],
  // round the steps of the last taper: what it has lost, and everybody who came to see it
  taper: [['stones', 1, 0.95, 48, PALE], ['candles', 0.94, 0.77, 48], ['stones', 0.76, 0.72, 44, DARK], ['stones', 0.71, 0, 20, SLATE], ['star', 0.71, 0.3, 24]],
  // the second halls of the Choir Stair: fewer rings, drawn larger
  pipes2: [['stones', 1, 0.93, 32, DARK], ['arches', 0.92, 0.56, 18], ['stones', 0.55, 0.48, 24, PALE], ['stones', 0.47, 0, 10, SLATE], ['star', 0.47, 0.08, 6]],
  staves2: [['stones', 1, 0.92, 32, PALE], ['staves', 0.91, 0.55, 24], ['stones', 0.54, 0.46, 24, DARK], ['petals', 0.45, 0.05, 5]],
  book2: [['stones', 1, 0.93, 32, DARK], ['letters', 0.92, 0.77, 36], ['stones', 0.76, 0.62, 20, SLATE], ['stones', 0.61, 0.53, 24, PALE], ['stones', 0.52, 0, 10, SLATE], ['star', 0.52, 0.06, 4]],
  rays2: [['stones', 1, 0.9, 32, DARK], ['stones', 0.89, 0.28, 16, SLATE], ['rays', 0.89, 0.28, 16], ['petals', 0.27, 0.04, 8]],
  bells2: [['stones', 1, 0.92, 28, PALE], ['stones', 0.91, 0.48, 12, SLATE], ['bells', 0.91, 0.48, 6], ['stones', 0.47, 0.4, 20, DARK], ['petals', 0.39, 0.05, 6]],
  hours2: [['ticks', 1, 0.86, 60], ['stones', 0.85, 0.78, 28, PALE], ['stones', 0.77, 0.2, 14, SLATE], ['star', 0.77, 0.12, 4], ['petals', 0.19, 0.03, 6]],
  ringing2: [['stones', 1, 0.92, 28, DARK], ['stones', 0.91, 0.36, 14, SLATE], ['loops', 0.91, 0.36, 7], ['stones', 0.35, 0.28, 18, PALE], ['petals', 0.27, 0.04, 7]],
  refrain2: [['stones', 1, 0.93, 32, PALE], ['keys', 0.92, 0.66, 49], ['stones', 0.65, 0.57, 24, DARK], ['stones', 0.56, 0, 10, SLATE], ['star', 0.56, 0.1, 8]],
  rose2: [['stones', 1, 0.92, 32, DARK], ['petals', 0.91, 0.46, 12], ['stones', 0.45, 0.38, 20, PALE], ['petals', 0.37, 0.05, 6]],
  compass2: [['stones', 1, 0.92, 32, DARK], ['feathers', 0.91, 0.5, 24], ['stones', 0.49, 0.42, 24, PALE], ['stones', 0.41, 0, 8, SLATE], ['star', 0.41, 0.06, 4]],
  keys2: [['stones', 1, 0.92, 32, DARK], ['stones', 0.91, 0.58, 16, SLATE], ['staves', 0.91, 0.66, 18], ['keys', 0.57, 0.3, 28], ['petals', 0.29, 0.04, 5]],
  drum2: [['stones', 1, 0.93, 28, SLATE], ['stones', 0.92, 0.48, 16, SLATE], ['pins', 0.92, 0.48, 5], ['ticks', 0.47, 0.38, 36], ['teeth', 0.37, 0.16, 12], ['petals', 0.15, 0.03, 6]],
  drum: [['stones', 1, 0.93, 36, SLATE], ['teeth', 0.95, 0.84, 56], ['stones', 0.83, 0.78, 40, PALE], ['stones', 0.77, 0.4, 28, SLATE], ['pins', 0.77, 0.4, 8], ['ticks', 0.39, 0.33, 60], ['stones', 0.32, 0.04, 12, DARK], ['star', 0.31, 0.05, 8]],
};

/* ---------- the outlines: how far the edge is from the middle in each direction, so that no two halls have the same floor ---------- */
// cut: n sides, half across, their corners taken off at `far`. foil: n lobes. cross: squares laid over each other. burst: n low points. cog: n teeth
const near = (a, n, o = 0) => { const q = TAU / n, t = (((a - o) % q) + q) % q; return min(t, q - t); };
const cut = (n, half, far, o = 0) => (a) => min(far, half / cos(near(a, n, o))), foil = (n, deep) => (a) => 1 - deep + deep * sin(PI / 2 - near(a, n) * n / 2) ** 0.62, cross = (half, far) => (a) => min(far, max(half / cos(near(a, 4)), half / cos(near(a, 4, PI / 4)))), burst = (n, deep) => (a) => 1 - (deep * near(a, n) * n) / PI, cog = (n, deep) => (a) => 1 - deep * max(0, min(1, (near(a, n) * n) / PI * 5 - 2)), disc = () => 1;
const OUTLINES = {
  pipes: foil(8, 0.12), staves: cut(8, 0.95, 1.03), book: cut(4, 0.86, 1.13), rays: burst(24, 0.07), bells: foil(10, 0.1), hours: disc, ringing: cut(6, 0.9, 1.04), refrain: foil(4, 0.2), rose: foil(12, 0.08), compass: cross(0.82, 1.12), keys: cut(4, 0.84, 1.16, PI / 4), drum: cog(28, 0.05),
  pipes2: cut(6, 0.9, 1.04), staves2: disc, book2: cut(4, 0.84, 1.16, PI / 4), rays2: burst(16, 0.12), bells2: foil(6, 0.14), hours2: cut(12, 0.97, 1), ringing2: foil(7, 0.13), refrain2: cut(8, 0.94, 1.02), rose2: foil(6, 0.1), compass2: cross(0.82, 1.12), keys2: cut(4, 0.86, 1.12), drum2: cog(20, 0.07),
  flames: foil(16, 0.07), index: cut(10, 0.95, 1.02), march: foil(12, 0.08), snuffed: cross(0.84, 1.1), store: cut(4, 0.86, 1.14), tallow: foil(6, 0.15), cords: disc, spools: foil(4, 0.18), vaults: cut(6, 0.9, 1.04), names: cut(4, 0.86, 1.14), stage: disc, shade: disc, whorl: burst(12, 0.1), reel: disc, saints: cut(12, 0.97, 1), lantern: foil(8, 0.1), crown: foil(24, 0.05), alms: disc, ash: cut(12, 0.97, 1), nave: cut(8, 0.95, 1.03), threshold: burst(20, 0.08), taper: disc,
};
const SMALL = new Set(Object.keys(OUTLINES).filter((k) => k.endsWith('2')));
const extent = (name) => { let lo = 9, hi = 0; for (let i = 0; i < 720; i++) { const q = OUTLINES[name]((i / 720) * TAU); lo = min(lo, q); hi = max(hi, q); } return [lo, hi]; };

export function picture(name, seed, place = 'choir', S = SMALL.has(name) ? 1280 : 2048) {
  const C = S / 2;
  const [LOW, FAR] = extent(name), K = (C - 6) / FAR, edge = OUTLINES[name], plain = edge === disc; let Z = 1; // K: pixels to the radius. Z: the rings of the design are drawn to fit in the outline
  const { tone: TONE, gold: GOLD, lip: LIP, cut: CUT, light: LIGHT, dark: SHADE, petals } = PLACES[place], R = rng(seed), c = paint(S), L = paint(S), at = (r, a) => [C + cos(a) * r * Z * K, C + sin(a) * r * Z * K], rgb = (v, k) => `rgb(${TONE[v].map((q) => max(0, min(255, q * k)) | 0)})`;
  const path = (q, P, shut = true) => { q.beginPath(); P.forEach((p, i) => (i ? q.lineTo(...p) : q.moveTo(...p))); if (shut) q.closePath(); };
  const haze = (x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
  // one stone: a face that is not quite even, a lip that catches the light, a chip or a crack
  const slab = (P, tone, k = 1) => {
    const mx = P.reduce((t, p) => t + p[0], 0) / P.length, my = P.reduce((t, p) => t + p[1], 0) / P.length, far = max(...P.map((p) => hypot(p[0] - mx, p[1] - my)));
    L.save(); L.globalCompositeOperation = 'destination-out'; path(L, P); L.fill(); L.restore(); // what was laid here before is covered
    path(c, P); c.fillStyle = rgb(tone, k * R(0.84, 1.14)); c.fill(); c.save(); c.clip(); const a = R(TAU); haze(mx + cos(a) * far * 0.7, my + sin(a) * far * 0.7, far, LIGHT, R(0.03, 0.16)); haze(mx - cos(a) * far * 0.7, my - sin(a) * far * 0.7, far, SHADE, R(0.08, 0.3));
    c.lineWidth = 9; c.strokeStyle = 'rgba(16,16,24,.3)'; c.stroke(); c.lineWidth = 5; c.strokeStyle = 'rgba(232,230,240,.1)'; c.stroke();
    if (R() < 0.26) { let [x, y] = P[(R(P.length)) | 0], b = Math.atan2(my - y, mx - x) + R(-0.5, 0.5); c.lineWidth = R(1.4, 2.8); c.strokeStyle = 'rgba(12,12,18,.75)'; c.beginPath(); c.moveTo(x, y); for (let i = 0; i < 9; i++) { b += R(-0.5, 0.5); x += cos(b) * far * 0.2; y += sin(b) * far * 0.2; c.lineTo(x, y); } c.stroke(); }
    if (R() < 0.3) { const [x, y] = P[(R(P.length)) | 0], r = R(7, 24); c.fillStyle = 'rgba(20,20,28,.8)'; c.beginPath(); for (let i = 0; i < 8; i++) c.lineTo(x + cos((i / 8) * TAU) * r * R(0.6, 1.2), y + sin((i / 8) * TAU) * r * R(0.6, 1.2)); c.fill(); } c.restore();
    path(c, P); c.lineWidth = 3.4; c.strokeStyle = CUT; c.stroke();
  };
  const sector = (r1, r0, a, b) => { const n = max(2, round((b - a) * r1 * 26)), P = []; for (let i = 0; i <= n; i++) P.push(at(r1, a + ((b - a) * i) / n)); for (let i = n; i >= 0; i--) P.push(at(r0, a + ((b - a) * i) / n)); return P; };
  const course = (r1, r0, n, tone, k) => { const rows = max(1, round((r1 - r0) / 0.105)); for (let j = 0; j < rows; j++) { const o = r1 - ((r1 - r0) * j) / rows, i = r1 - ((r1 - r0) * (j + 1)) / rows, m = max(6, round((n * (o + i)) / (r1 + r0))), off = R(TAU); let a = off; for (let q = 0; q < m; q++) { const b = off + ((q + 1 + (q < m - 1 ? R(-0.16, 0.16) : 0)) / m) * TAU; slab(sector(o, i, a, b), tone, k); a = b; } } };
  // brass is drawn on a sheet of its own, so that it can be worn away before it is laid. Each line lies in a groove and has a bright side
  const brass = (P, w, shut = false) => { L.lineJoin = L.lineCap = 'round'; path(c, P, shut); c.lineJoin = 'round'; c.lineWidth = w + 6; c.strokeStyle = CUT; c.stroke(); path(L, P, shut); L.lineWidth = w; L.strokeStyle = GOLD; L.stroke(); L.save(); L.translate(-w * 0.16, -w * 0.16); path(L, P, shut); L.lineWidth = max(1.2, w * 0.3); L.strokeStyle = LIP; L.stroke(); L.restore(); };
  const filled = (P) => { path(c, P); c.lineWidth = 7; c.strokeStyle = CUT; c.stroke(); path(L, P); L.fillStyle = GOLD; L.fill(); L.lineWidth = 2; L.strokeStyle = LIP; L.stroke(); };
  const ring = (r, w) => brass(Array.from({ length: 181 }, (_, i) => at(r, (i / 180) * TAU)), w), each = (n, f, off = 0) => { for (let i = 0; i < n; i++) f(((i + off) / n) * TAU - H, i); }, H = PI / 2, arc = (r, a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => at(r, a + ((b - a) * i) / n));
  const dot = (r, a, q) => filled(Array.from({ length: 14 }, (_, i) => { const [x, y] = at(r, a); return [x + cos((i / 14) * TAU) * q, y + sin((i / 14) * TAU) * q]; }));
  // a leaf between two radii, half an angle wide
  const leaf = (r1, r0, a, h, lean = 0.55) => { const P = []; for (const s of [-1, 1]) for (let i = 0; i <= 14; i++) { const t = s < 0 ? i / 14 : 1 - i / 14, r = r0 + (r1 - r0) * t; P.push(at(r, a + s * h * sin(PI * t ** lean) ** 0.8 * (1 - 0.25 * t))); } return P; };
  const KIND = {
    stones: (r1, r0, n, tone) => { course(r1, r0, n, tone); ring(r1, 7); ring(r0, 5); },
    arches: (r1, r0, n) => { course(r1, r0, n, DARK, 0.9); const h = PI / n, d = r1 - r0, side = (s) => Array.from({ length: 14 }, (_, i) => { const t = i / 13, u = max(0, t * 1.9 - 0.9); return at(r0 + d * (0.03 + (t < 0.47 ? t * 1.06 : 0.5 + 0.44 * sin((u * PI) / 2))), s * h * 0.82 * (t < 0.47 ? 1 : 1 - u ** 1.7)); }); each(n, (a) => { const T_ = (P) => P.map(([x, y]) => [C + (x - C) * cos(a) - (y - C) * sin(a), C + (x - C) * sin(a) + (y - C) * cos(a)]), P = [...T_(side(-1)), ...T_(side(1)).reverse()]; slab(P, SLATE, 0.96); brass(P, 5, true); brass([at(r0 + d * 0.06, a), at(r0 + d * 0.56, a)], 3.4); dot(r0 + d * 0.69, a, 8); }); },
    staves: (r1, r0, n) => { course(r1, r0, n * 0.6, SLATE, 0.92); for (let i = 1; i <= 5; i++) ring(r0 + ((r1 - r0) * i) / 6, 3.6); each(n, (a, i) => { if (i % 6 === 5) { brass([at(r0 + (r1 - r0) / 6, a), at(r0 + ((r1 - r0) * 5) / 6, a)], 7); return; } const e = 1 + ((R() * 4) | 0), r = r0 + ((r1 - r0) * (e + 0.5)) / 6, up = e < 3 ? 1 : -1; dot(r, a, 15); brass([at(r, a + 0.006 * up), at(r + up * (r1 - r0) * 0.44, a + 0.006 * up)], 5); if (i % 3 === 0) brass([at(r + up * (r1 - r0) * 0.44, a + 0.006 * up), at(r + up * (r1 - r0) * 0.28, a + 0.03)], 5); }); },
    star: (r1, r0, n) => { if (r1 < 0.35) course(r1, 0, 12, DARK); const h = min(PI / n, 0.36); each(n, (a, i) => { const k = n > 8 && i % 2 ? 0.86 : 1, m = r0 + (r1 - r0) * 0.3, tip = at(r0 + (r1 - r0) * 0.97 * k, a); for (const s of [-1, 1]) { const P = [at(r0, a), at(m, a + s * h * 0.62), tip]; slab(P, s < 0 ? PALE : i % 2 ? DARK : WINE, s < 0 ? 0.95 : 0.9); } brass([at(r0, a), at(m, a - h * 0.62), tip, at(m, a + h * 0.62)], 5.5, true); brass([at(r0, a), tip], 3.4); }); },
    // dead trees, as the lamps of the theatre throw them
    trees: (r1, r0, n) => { const grow = (r, a, lean, l, w, deep) => { const P = [at(r, a)]; for (let i = 1; i <= 4; i++) { lean += R(-0.16, 0.16); r += (l / 4) * cos(lean); a += ((l / 4) * sin(lean)) / max(r, 0.1); P.push(at(min(r, r1 - 0.01), a)); } brass(P, w); if (deep) for (const s of R() < 0.5 ? [-1, 1] : [1, -1]) grow(r, a, lean + s * R(0.35, 0.75), l * R(0.55, 0.78), w * 0.62, deep - 1); }; each(n, (a) => grow(r0, a, 0, (r1 - r0) * 0.42, 15, 3)); },
    rays: (r1, r0, n) => each(n, (a, i) => { const h = (PI / n) * (i % 2 ? 0.2 : 0.42), P = [at(r0, a - h * 0.6), at(r1 - 0.06, a - h), at(r1 - 0.005, a), at(r1 - 0.06, a + h), at(r0, a + h * 0.6)]; if (i % 2) brass([at(r0, a), at(r1 - 0.06, a)], 6); else { slab(P, PALE, 0.9); brass(P, 5.5, true); } }),
    petals: (r1, r0, n) => { course(r1, r0, n * 1.5, DARK, 0.95); each(n, (a, i) => { const P = leaf(r1 * 0.985, r0, a, (PI / n) * 0.92); slab(P, i % 2 ? PALE : WINE, i % 2 ? 0.92 : 1.02); brass(P, 5, true); brass([at(r0 + (r1 - r0) * 0.12, a), at(r0 + (r1 - r0) * 0.74, a)], 3); }); ring(r1, 5.5); dot(0, 0, r0 < 0.1 ? r0 * K * Z * 0.9 : 1); },
    loops: (r1, r0, n) => { if (r1 - r0 < 0.28) course(r1, r0, n * 1.5, SLATE); const m = (r1 + r0) / 2, q = (r1 - r0) / 2 * 0.97; each(n, (a) => { const [x, y] = at(m, a); for (const [k, w] of [[1, 6], [0.84, 3]]) brass(Array.from({ length: 61 }, (_, i) => [x + cos((i / 60) * TAU) * q * k * K * Z, y + sin((i / 60) * TAU) * q * k * K * Z]), w); dot(m, a, 10); brass(arc(m, a, a + TAU / n), 3); }); },
    bells: (r1, r0, n) => each(n, (a, i) => { const h = r1 - r0, W = (PI / n) * 0.52, P = []; for (const s of [-1, 1]) for (let j = 0; j <= 10; j++) { const t = s < 0 ? j / 10 : 1 - j / 10, w = t < 0.12 ? 1 : t < 0.8 ? 0.82 - 0.36 * ((t - 0.12) / 0.68) ** 0.7 : 0.46 * sqrt(max(0, 1 - ((t - 0.8) / 0.2) ** 2)); P.push(at(r0 + h * (0.16 + 0.68 * t), a + s * W * w)); } slab(P, i % 2 ? WINE : PALE, 0.95); brass(P, 5.5, true); brass(arc(r0 + h * 0.28, a - W * 0.76, a + W * 0.76), 3.6); dot(r0 + h * 0.11, a, 9); dot(r0 + h * 0.9, a, 7); }),
    ticks: (r1, r0, n) => { course(r1, r0, 40, DARK); each(n, (a, i) => { const long = i % (n / 12) === 0; brass([at(r1 - 0.006, a), at(long ? r0 + 0.006 : r1 - (r1 - r0) * 0.42, a)], long ? 11 : 4); }); },
    keys: (r1, r0, n) => { each(n, (a, i) => slab(sector(r1, r0, a - PI / n, a + PI / n), IVORY, 0.9)); each(n, (a, i) => { if (i % 7 === 2 || i % 7 === 6) return; const P = sector(r1, r0 + (r1 - r0) * 0.4, a + (PI / n) * 0.44, a + (PI / n) * 1.56); slab(P, EBONY); }); ring(r1, 7); ring(r0, 7); },
    feathers: (r1, r0, n) => { course(r1, r0, n * 0.7, DARK, 0.95); for (const k of [0, 1]) each(n / 2, (a, i) => { const P = leaf(r1 * (k ? 0.985 : 0.94), r0, a + (k ? 0 : TAU / n), (TAU / n) * 0.98, 0.9); slab(P, (i + k) % 3 ? SLATE : WINE, 1.02); brass(P, 4, true); brass([at(r0, a + (k ? 0 : TAU / n)), at(r1 * (k ? 0.96 : 0.9), a + (k ? 0 : TAU / n))], 3); }); },
    script: (r1, r0, rows) => { course(r1, r0, 36, PALE, 0.88); for (let j = 0; j < rows; j++) { const r = r0 + ((r1 - r0) * (j + 0.5)) / rows, h = ((r1 - r0) / rows) * 0.3; let a = 0; while (a < TAU - 0.02) { const w = R(0.008, 0.02) / r, q = R(); brass(q < 0.5 ? [at(r - h, a), at(r + h, a + w * 0.3), at(r - h * 0.2, a + w)] : q < 0.8 ? [at(r + h, a), at(r - h, a), at(r - h, a + w)] : [at(r, a), at(r + h, a + w * 0.5), at(r, a + w), at(r - h, a + w * 0.5)], 3.2); a += w * 1.25 + (R() < 0.18 ? 0.02 / r : 0); } } ring(r1, 5); ring(r0, 5); },
    // one line of large letters round the floor, in words with a dot between them. Each is a stem and a bow or two, in a box 1 wide and 1 high
    letters: (r1, r0, n) => { course(r1, r0, 30, DARK, 0.95); const bow = (x, y, w, h, s = 1) => Array.from({ length: 9 }, (_, i) => [x + s * w * sin((i / 8) * PI), y + h * cos((i / 8) * PI)]), A = [[[[0, 0], [0, 1]], bow(0, 0.74, 0.8, 0.26)], [[[0, 0], [0, 1]], bow(0, 0.27, 0.85, 0.27)], [[[0, 0], [0.45, 1], [0.9, 0]], [[0.2, 0.4], [0.7, 0.4]]], [bow(0.8, 0.5, 0.8, 0.5, -1), [[0.1, 0.5], [0.66, 0.5]]], [[[0, 0], [0, 1]], [[0.8, 0], [0.8, 1]], [[0, 0.5], [0.8, 0.5]]], [[[0.45, 0], [0.45, 1]], [[0, 1], [0.9, 1]]], [[[0, 1], [0, 0], [0.75, 0]]], [[[0, 0], [0, 1], [0.85, 0], [0.85, 1]]], [bow(0.45, 0.5, 0.45, 0.5), bow(0.45, 0.5, 0.45, 0.5, -1)]];
      const d = r1 - r0, h = d * 0.56, w = min(h * 0.72, (TAU * r0) / n * 0.6), lo = r0 + d * 0.22; let left = 4; each(n, (a, i) => { if (!left--) { dot(lo + h / 2, a, 7); left = 3 + ((R() * 4) | 0); return; } for (const P of A[(R() * A.length) | 0]) brass(P.map(([x, y]) => { const r = lo + y * h; return at(r, a + ((x - 0.43) * w) / r); }), 6.5); }); ring(r1, 5); ring(r0, 5); },
    // a taper with its flame, standing outwards
    candles: (r1, r0, n) => { course(r1, r0, n * 0.7, DARK, 0.95); const d = r1 - r0; each(n, (a, i) => { const h = (PI / n) * (i % 2 ? 0.3 : 0.4), t = i % 2 ? 0.44 : 0.58; const P = [at(r0 + d * 0.04, a - h * 1.5), at(r0 + d * 0.1, a - h), at(r0 + d * t, a - h * 0.94), at(r0 + d * t, a + h * 0.94), at(r0 + d * 0.1, a + h), at(r0 + d * 0.04, a + h * 1.5)]; slab(P, IVORY, 0.86); brass(P, 3.4, true); const F = leaf(r0 + d * (t + 0.36), r0 + d * (t + 0.05), a, h * 1.15, 1.5); filled(F); }); },
    drops: (r1, r0, n) => { course(r1, r0 < 0.1 ? 0 : r0, n * 0.8, DARK, 0.95); each(n, (a, i) => { const P = leaf(r1 * 0.98, r0 + (r1 - r0) * (i % 2 ? 0.3 : 0.04), a, (PI / n) * 0.86, 1.9); slab(P, i % 2 ? WINE : IVORY, 0.9); brass(P, 4.6, true); }); },
    // two strands laid round each other
    rope: (r1, r0, n) => { course(r1, r0, 40, DARK, 0.9); const m = (r1 + r0) / 2, h = ((r1 - r0) / 2) * 0.72; for (const s of [-1, 1]) brass(Array.from({ length: n * 16 + 1 }, (_, i) => at(m + s * h * sin((i / 16) * TAU), (i / (n * 16)) * TAU)), 7); ring(r1, 4); ring(r0, 4); },
    teeth: (r1, r0, n) => { const P = []; each(n, (a) => { const h = PI / n; P.push(at(r0 + 0.035, a - h), at(r0 + 0.035, a - h * 0.5), at(r1, a - h * 0.34), at(r1, a + h * 0.34), at(r0 + 0.035, a + h * 0.5)); }); path(c, P); c.save(); c.clip(); course(r1, r0, 28, DARK, 1.05); c.restore(); brass(P, 7, true); ring(r0, 6); },
    pins: (r1, r0, n) => { for (let i = 1; i < 6; i++) ring(r0 + ((r1 - r0) * i) / 6, 2.6); each(n * 9, (a, i) => { const e = 1 + ((i * 7 + ((i / 5) | 0)) % 5); if (R() < 0.8) dot(r0 + ((r1 - r0) * e) / 6, a, 10); }); each(n, (a) => brass([at(r0, a), at(r1, a)], 8)); },
  };
  c.fillStyle = '#24242c'; c.fillRect(0, 0, S, S); const rim = (k) => Array.from({ length: 721 }, (_, i) => at(edge((i / 720) * TAU) - k, (i / 720) * TAU));
  // the stones between the rings and an outline that is not round, and the kerb that follows it
  if (!plain) { for (const q of [c, L]) { q.save(); path(q, rim(-0.004)); q.clip(); } course(FAR + 0.02, LOW - 0.08, 34, SLATE, 0.96); Z = LOW - 0.045; } for (const [what, ...o] of DESIGNS[name]) KIND[what](...o); if (!plain) { Z = 1; for (const q of [c, L]) q.restore(); brass(rim(0.035), 5); brass(rim(0.008), 7); }
  const bare = place === 'lamps' && ['snuffed', 'store', 'saints'].includes(name); // the floors of the Warrant: nobody has rubbed them, and along a few ways the brass is gone
  // feet have worn the brass: thin and brown in places, gone in a few
  L.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 420; i++) { const x = R(S), y = R(S), r = R(14, 90), g = L.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(74,48,24,${R(0.2, 0.66)})`); g.addColorStop(1, 'rgba(74,48,24,0)'); L.fillStyle = g; L.fillRect(x - r, y - r, 2 * r, 2 * r); }
  L.globalCompositeOperation = 'destination-out'; if (bare) for (let i = 0; i < 16; i++) { let a = R(TAU), d = R(0.1, 1) * C; for (let j = 0; j < 14; j++) { a += R(-0.02, 0.09); d = min(C, abs(d + R(-60, 60))); const x = C + cos(a) * d, y = C + sin(a) * d, r = R(30, 90), g = L.createRadialGradient(x, y, 0, x, y, r), k = R(0.35, 0.95); g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(0.55, `rgba(0,0,0,${k * 0.7})`); g.addColorStop(1, 'rgba(0,0,0,0)'); L.fillStyle = g; L.fillRect(x - r, y - r, 2 * r, 2 * r); } }
  for (let i = 0; i < 46; i++) { const a = R(TAU), d = sqrt(R()) * C, x = C + cos(a) * d, y = C + sin(a) * d, r = R(8, 30); L.fillStyle = `rgba(0,0,0,${R(0.5, 1)})`; L.beginPath(); for (let j = 0; j < 9; j++) L.lineTo(x + cos((j / 9) * TAU) * r * R(0.5, 1.2), y + sin((j / 9) * TAU) * r * R(0.5, 1.2)); L.fill(); } c.drawImage(L.canvas, 0, 0);
  // in the Warrant the pale stone is as dirty as the rest
  if (bare) for (let i = 0; i < 150; i++) { const a = R(TAU), d = sqrt(R()) * C; haze(C + cos(a) * d, C + sin(a) * d, R(30, 130), R() < 0.7 ? '38,34,32' : '62,48,34', R(0.08, 0.3)); }
  // dust, damp and the tread of feet over all of it, and petals that the wind has left along the rim
  for (let i = 0; i < 90; i++) { const a = R(TAU), d = sqrt(R()) * C; haze(C + cos(a) * d, C + sin(a) * d, R(60, 260), R() < 0.64 ? SHADE : LIGHT, R(0.05, 0.17)); } for (let i = 0; i < 60000; i++) { c.fillStyle = R() < 0.6 ? `rgba(16,17,24,${R(0.05, 0.24)})` : `rgba(232,230,238,${R(0.03, 0.14)})`; c.fillRect(R(S), R(S), R(1, 3.4), R(1, 3)); }
  if (petals) for (let k = 0; k < 15; k++) { const a0 = R(TAU), r0 = R(0.66, 0.98), n = R(14, 46); for (let i = 0; i < n; i++) { const a = a0 + R(-0.2, 0.2) * R(), [x, y] = at(min(0.985, r0 + R(-0.1, 0.1) * R()), a); c.fillStyle = `rgba(${R(176, 216) | 0},${R(138, 168) | 0},${R(182, 214) | 0},${R(0.55, 0.9)})`; c.beginPath(); c.ellipse(x, y, R(3.4, 6.4), R(2, 3.6), R(TAU), 0, TAU); c.fill(); } }
  return c;
}

// The largest circle that lies on the floor of a room, as far as `most`
export function reach(p, most) { const O = p.outline; let d = most; O.forEach((a, i) => { const b = O[(i + 1) % O.length], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; d = min(d, abs((p.x - a[0]) * (b[1] - a[1]) - (p.z - a[1]) * (b[0] - a[0])) / l); }); return d; }
// r: its radius. coat: what makes the paint of it a material
export function roundel(w, p, r, name, { place = 'choir', coat = old, y = 0.012 } = {}) {
  const L = (w.roundels ??= new Map()), had = L.get(name), m = had ?? coat(stone(picture(name, round(abs(p.x) * 7 + abs(p.z)) + 11, place), 1.5)), [, far] = extent(name), g = new T.CircleGeometry(r, 360), P = g.attributes.position, U = g.attributes.uv; for (let i = 1; i < P.count; i++) { const e = atan2(P.getY(i), P.getX(i)), k = OUTLINES[name](-e); P.setXY(i, cos(e) * r * k, sin(e) * r * k); } for (let i = 0; i < P.count; i++) U.setXY(i, 0.5 + (P.getX(i) / (r * far)) * (0.5 - 6 / m.map.image.width), 0.5 + (P.getY(i) / (r * far)) * (0.5 - 6 / m.map.image.width)); g.rotateX(-PI / 2); L.set(name, m); m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -1;
  g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); for (const t of [m.map, m.normalMap]) { t.wrapS = t.wrapT = T.ClampToEdgeWrapping; }
  const o = new T.Mesh(g, m); o.position.set(p.x, p.y + y, p.z); o.receiveShadow = true; o.name = 'roundel'; w.g.add(o); w.g.addEventListener('removed', () => { m.map.dispose(); m.normalMap.dispose(); m.dispose(); g.dispose(); }); return o;
}
const old = (m) => { const o = lit(m, 'hall flags'); o.roughness = 0.62; o.color.setRGB(1, 0.95, 0.89); return o; };
// In the lamps: on (x, y, z), over the flags
// bright: how much more light its stone gives back, for halls that have only candles
export const lampFloor = (c, x, y, z, r, name, bright = 1, polish = 0) => { (c.medals ??= []).push([x, z, r * (extent(name)[1] ?? 1), y]); if (!c.w.fit) roundel(c.w, { x, y, z }, r, name, { place: 'lamps', coat: (m) => { const o = old(m); o.color.multiplyScalar(bright); if (polish) { o.roughness = 0.62 - polish; o.color.b *= 0.72; } return o; }, y: 0.034 }); };
// how far the outline of a design goes beyond its radius
export const farthest = (name) => extent(name)[1];
export const designs = Object.keys(DESIGNS);
