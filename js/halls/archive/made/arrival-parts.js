// Things that Admissions and The Stacks are furnished with, on top of the shared kit: cast type plates, wheels, cranes, sconces, candle
// beds, book heaps. Nothing in here blocks the way. Whatever stands on a floor people cross is low, or has a grey twin in ../arrival.js.
import { T, TAU, rng } from '../../../gfx.js';
import { paint } from '../../../terrace_parts.js';
import { at, angle, len, lerp, box2, sides, E } from '../craft.js';
import { INK, laid, make, register } from './materials.js';
import { DARK, wood } from './kit.js';
import { pick } from './bench.js';
import { wind } from '../../../props.js';
import { NOISE } from '../../../fxkit.js';
import { SEEN } from './ink.js';
import { WELLS } from './arrival-wells.js';

const { min, max, abs, round, floor, ceil, sin, cos, sqrt, PI, hypot } = Math;
export const m = (key, ink) => [key, INK[ink] ?? ink];
export const far = (k) => k.layer === 'surrounds';

/* ---------- materials of our own ---------- */
const haze = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
export const TYPE = 4; // plates to a side of the picture
// Sixteen cast plates: forms of type as a printer locks them up, letters raised and the wrong way round. Bright stands proud.
function types() {
  const W = 2048, S = W / TYPE, c = paint(W), R = rng(6107), G = 'ABCDEFGHIKLMNOPQRSTVXZÆØÞ&§'.split('');
  c.fillStyle = '#6f6a62'; c.fillRect(0, 0, W, W); c.textAlign = 'center'; c.textBaseline = 'middle';
  const slab = (x, y, w, h, v, r = 5) => { c.fillStyle = 'rgba(8,8,10,.85)'; c.beginPath(); c.roundRect(x - 3, y - 3, w + 6, h + 6, r + 2); c.fill(); c.fillStyle = `rgb(${v},${v * 0.97 | 0},${v * 0.92 | 0})`; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.strokeStyle = 'rgba(255,246,226,.28)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x + r, y + h - 1); c.lineTo(x + 1, y + h - r); c.lineTo(x + 1, y + 1); c.lineTo(x + w - r, y + 1); c.stroke(); };
  const glyph = (t, x, y, s, wide = 1) => { c.save(); c.translate(x, y); c.scale(-wide, 1); c.font = `700 ${s}px Georgia, "Times New Roman", serif`; for (const [d, col] of [[5, 'rgba(6,6,8,.9)'], [3, 'rgba(16,14,14,.9)'], [0, '#a2998a'], [-1.2, 'rgba(214,204,184,.4)']]) { c.fillStyle = col; c.fillText(t, -d * 0.6, d); } c.restore(); };
  for (let n = 0; n < TYPE * TYPE; n++) {
    const X = (n % TYPE) * S, Y = floor(n / TYPE) * S; c.save(); c.beginPath(); c.rect(X, Y, S, S); c.clip();
    slab(X + 7, Y + 7, S - 14, S - 14, 118, 8); slab(X + 30, Y + 30, S - 60, S - 60, 96, 4);
    const I = S - 80, x0 = X + 40, y0 = Y + 40;
    if (n % 8 === 6 || n % 8 === 3) { slab(X + 62, Y + 62, S - 124, S - 124, 112); slab(X + 84, Y + 84, S - 168, S - 168, 92); glyph(G[floor(R(G.length))], X + S / 2, Y + S / 2 + 12, S * 0.56); for (const u of [50, S - 50]) for (const v of [50, S - 50]) haze(c, X + u, Y + v, 10, '220,206,176', 0.7); }
    else if (n % 8 === 5) { const h = I / 7; for (let j = 0; j < 7; j++) { let x = 0; while (x < I - 22) { const w = min(I - x, R(30, 76)); slab(x0 + x + 3, y0 + j * h + 4, w - 6, h - 8, 104, 2); glyph(G[floor(R(G.length))], x0 + x + w / 2, y0 + (j + 0.55) * h, h * 0.82, min(1.3, w / (h * 0.86))); x += w; } } }
    else { const q = n % 3 === 0 ? 3 : 4, h = I / q; for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) { if (n % 5 === 1 && j === q - 1) { if (i) continue; slab(x0 + 4, y0 + j * h + 6, I - 8, h - 12, 106); for (let e = 0; e < 7; e++) glyph(G[floor(R(G.length))], x0 + ((e + 0.5) * I) / 7, y0 + (j + 0.55) * h, h * 0.6); continue; } slab(x0 + i * h + 5, y0 + j * h + 5, h - 10, h - 10, R(98, 120) | 0, 4); glyph(G[floor(R(G.length))], x0 + (i + 0.5) * h, y0 + (j + 0.54) * h, h * 0.78); } }
    c.restore();
  }
  for (let i = 0; i < 420; i++) haze(c, R(W), R(W), R(16, 120), R() < 0.55 ? '20,20,24' : R() < 0.6 ? '150,104,62' : '226,220,204', R(0.05, 0.2));
  for (let i = 0; i < 380; i++) { const x = R(W), y = R(W), a = R(TAU), l = R(10, 70); c.strokeStyle = R() < 0.5 ? 'rgba(20,18,18,.3)' : 'rgba(255,248,232,.2)'; c.lineWidth = R(0.7, 1.8); c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * l, y + sin(a) * l); c.stroke(); }
  for (let i = 0; i < 30000; i++) { c.fillStyle = R() < 0.6 ? 'rgba(18,16,16,.22)' : 'rgba(255,246,228,.14)'; c.fillRect(R(W), R(W), R(1, 3), R(1, 3)); }
  return c;
}
// The one sheet that turns up everywhere: hand made, never written on, two holes in its left margin and its front right corner torn away.
// It has a picture to itself, 4.15 m to a side
function slip() {
  const W = 2048, c = paint(W), R = rng(404), P = [], go = (a, b, n, bite) => { for (let i = 0; i < n; i++) { const t = i / n, d = R(0, bite) + (R() < 0.05 ? R(6, 22) : 0), l = hypot(b[0] - a[0], b[1] - a[1]); P.push([a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / l) * d, a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / l) * d]); } };
  c.clearRect(0, 0, W, W); const e = 10; go([e, 0], [W - e, 0], 3, 0); go([W - e, 0], [W - e, W * 0.79], 70, 6); go([W - e, W * 0.79], [W * 0.955, W * 0.83], 5, 14); go([W * 0.955, W * 0.83], [W * 0.9, W * 0.848], 5, 10); go([W * 0.9, W * 0.848], [W * 0.868, W * 0.925], 7, 12); go([W * 0.868, W * 0.925], [W * 0.815, W - 14], 6, 14); go([W * 0.815, W - 14], [e, W - 14], 74, 9); go([e, W - 14], [e, 0], 90, 6);
  const path = () => { c.beginPath(); P.forEach((p) => c.lineTo(...p)); c.closePath(); }; path(); c.fillStyle = '#e3d8c0'; c.fill(); c.save(); path(); c.clip();
  for (let i = 0; i < 150; i++) haze(c, R(W), R(W), R(40, 330), R() < 0.5 ? '176,142,92' : '255,250,232', R(0.04, 0.15));
  for (let i = 0; i < 5200; i++) { const x = R(W), y = R(W), a = R(TAU), l = R(6, 30); c.strokeStyle = R() < 0.5 ? 'rgba(126,98,62,.15)' : 'rgba(255,252,240,.22)'; c.lineWidth = R(0.8, 1.7); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + cos(a) * l * 0.6, y + sin(a) * l * 0.6 + R(-5, 5), x + cos(a) * l, y + sin(a) * l); c.stroke(); }
  for (let y = 26; y < W; y += 38) { c.fillStyle = 'rgba(120,96,62,.05)'; c.fillRect(0, y, W, 3); } // the wires of the mould it was drawn from
  for (const [y, k] of [[W * 0.31, 0.24], [W * 0.63, 0.2]]) { c.fillStyle = `rgba(96,70,40,${k})`; c.fillRect(0, y, W, 4); c.fillStyle = 'rgba(255,252,236,.4)'; c.fillRect(0, y + 4, W, 4); }
  for (const l of [90, 44, 16]) { c.strokeStyle = 'rgba(116,80,42,.16)'; c.lineWidth = l; path(); c.stroke(); }
  for (const [x, y, x1, y1] of [[W * 0.9, W * 0.848, W * 0.83, W * 0.8], [W - 10, W * 0.52, W * 0.962, W * 0.535], [W * 0.955, W * 0.83, W * 0.93, W * 0.76]]) { c.strokeStyle = 'rgba(70,46,24,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + x1) / 2 + 12, (y + y1) / 2 - 10, x1, y1); c.stroke(); }
  for (const v of [0.47, 0.75]) for (const [r, a] of [[80, 0.22], [58, 0.3]]) haze(c, W * 0.075, W * v, r, '96,62,30', a); c.restore();
  c.globalCompositeOperation = 'destination-out'; for (const v of [0.47, 0.75]) { c.beginPath(); c.arc(W * 0.075, W * v, 43, 0, TAU); c.fill(); } c.globalCompositeOperation = 'source-over';
  return c.canvas;
}
// Rough walling: courses of stones that nobody sorted, all of one grey. 3.2 m to a side, and it repeats
function rubble() {
  const W = 1024, c = paint(W), R = rng(911); c.fillStyle = '#23211f'; c.fillRect(0, 0, W, W); const H = [104, 82, 118, 90, 76, 112, 98, 84, 108, 74, 78]; let y = 0; const f = W / H.reduce((a, b) => a + b);
  for (const h0 of H) { const h = h0 * f, cut = [R(0, 60)]; while (cut.at(-1) < cut[0] + W - 100) cut.push(cut.at(-1) + R(h * 1.05, h * 2.5)); cut[cut.length - 1] = cut[0] + W; for (let i = 1; i < cut.length; i++) { const split = R() < 0.16 && h > 85, parts = split ? [[y, h * 0.48], [y + h * 0.48, h * 0.52]] : [[y, h]]; for (const [Y, e] of parts) for (const o of [0, -W]) { const x0 = cut[i - 1] + o + 5, x1 = cut[i] + o - 5, v = 176 + 44 * pick(i, Y), w = pick(Y, i) * 10 - 3, P = []; const go = (ax, ay, bx, by, n, s) => { for (let q = 0; q < n; q++) P.push([ax + ((bx - ax) * q) / n + 5 * (pick(q, s, i + Y) - 0.5), ay + ((by - ay) * q) / n + 6 * (pick(s, q, i * 3 + Y) - 0.5)]); }; go(x0 + 6, Y + 5, x1 - 6, Y + 5, 5, 1); go(x1, Y + 10, x1, Y + e - 9, 3, 2); go(x1 - 6, Y + e - 4, x0 + 6, Y + e - 4, 5, 3); go(x0, Y + e - 9, x0, Y + 10, 3, 4); const path = () => { c.beginPath(); P.forEach((q) => c.lineTo(...q)); c.closePath(); }; path(); c.fillStyle = `rgb(${v + w | 0},${v | 0},${v - w - 4 | 0})`; c.fill(); c.save(); path(); c.clip(); const g = c.createLinearGradient(0, Y, 0, Y + e); g.addColorStop(0, 'rgba(255,252,240,.3)'); g.addColorStop(0.16, 'rgba(255,252,240,0)'); g.addColorStop(0.8, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.42)'); c.fillStyle = g; c.fillRect(x0 - 9, Y, x1 - x0 + 18, e); c.restore(); } } y += h; }
  for (let i = 0; i < 420; i++) { const x = R(W), Y = R(W), r = R(8, 90), l = R() < 0.55, a = R(0.05, 0.2); for (const [u, v] of [[0, 0], [W, 0], [0, W], [-W, 0], [0, -W]]) haze(c, x + u, Y + v, r, l ? '40,36,32' : '244,238,222', a); }
  for (let i = 0; i < 26000; i++) { c.fillStyle = R() < 0.6 ? 'rgba(24,20,18,.3)' : 'rgba(255,250,236,.2)'; c.fillRect(R(W), R(W), R(1, 3.5), R(1, 3)); } return c;
}
const THIN = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*vec3(.1,.092,.078);\n#include <opaque_fragment>'); };
// The sheet in the slot is let out by a hand's breadth or two, stops, and is pulled back. What hangs moves, and its lower edge rolls up
const CREEP = (s) => { THIN(s); s.uniforms.breath = wind; s.vertexShader = 'uniform float breath;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
  { float t=fract(breath/17.), feed=.36*smoothstep(0.,.3,t)+.24*smoothstep(.38,.55,t)+.4*smoothstep(.62,.78,t)-smoothstep(.88,1.,t), v=uv.y, h=smoothstep(.3,.62,v), e=smoothstep(.62,1.,v); vec3 go=vec3(0.,-.6*feed*h+.44*feed*e*e,.95*feed*e*e); mvPosition.xyz+=(viewMatrix*vec4(go,0.)).xyz; gl_Position=projectionMatrix*mvPosition; }`); };
register('arrival-rubble', () => laid('arrival-rubble', rubble(), 3.6, 1.5, { roughness: 1 }, { lift: 1.5, stain: 0.5, share: 1.1 }), { bevel: 0.045, worn: 1.24, coursed: true });
register('arrival-type', () => laid('arrival-type', types(), 0, 1.6, { roughness: 0.62, metalness: 0.45, envMapIntensity: 1.4 }, { stain: 0.42, share: 1.35 }), { shadow: false });
register('admissions-slip', () => laid('admissions-slip', slip(), 0, 0.35, { roughness: 1, alphaTest: 0.5, side: T.DoubleSide }, { stain: 0.08, share: 0.55, more: CREEP }));
// cast metal that feet have worn smooth: no picture on it, only broad soft stains and a fine scuff
register('arrival-cast', () => make('arrival-cast', new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.46, metalness: 0.6, envMapIntensity: 1.5 }), { stain: 0, share: 1.3, more: (s) => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n { float q=texture2D(evenN,vPlace.xz*.21).r, e=texture2D(evenN,vPlace.xz*vec2(.9,1.7)).r; diffuseColor.rgb*=.62+.5*q+.22*e; }'); } }), { shadow: false });
// Ink that has stood in a well for years is a black mirror. The kit's still ink breaks the light of many candles close by into streaks, which
// look like straw from above; here every flame is one soft shine, drawn out a little where the surface breathes
const POOL = (s) => {
  Object.assign(s.uniforms, { grain: NOISE, clock: wind }); s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform sampler2D grain; uniform float clock;\n' + SEEN + 'void main() {').replace('#include <opaque_fragment>', `{
    vec3 e=normalize(vPlace-cameraPosition); vec2 p=vPlace.xz, a=texture2D(grain,p*.09+vec2(.006,.004)*clock).rg-.5, b=texture2D(grain,p*.31-vec2(.008,.011)*clock+a*.1).gr-.5;
    vec3 n=normalize(vec3(a.x*.2+b.x*.07,1.,a.y*.2+b.y*.07)), r=reflect(e,n); r.y=max(r.y,.12); float f=.05+.95*pow(1.-max(0.,dot(-e,n)),4.);
    vec3 fire=seen(vPlace,r,1.4)+seen(vPlace,r,2.6)*.7+seen(vPlace,r,8.)*.8; float spark=smoothstep(.2,.3,texture2D(grain,p*vec2(.5,1.05)+a*.4).r-.5+b.x*.45); fire*=fire.r*(.002+.3*f*f+spark*(.11+.3*f)); outgoingLight=vec3(.0046,.0062,.0078)+vec3(.013,.018,.0215)*smoothstep(.02,.3,b.y+a.y*.8)*(.5+3.*f)+fire/(1.+2.4*fire.r); }\n#include <opaque_fragment>`);
};
register('arrival-pool', () => make('arrival-pool', new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: 0 }), { stain: 0, share: 0.2, more: POOL }), { shadow: false });
export const STILL = ['arrival-pool', INK.ink];
// Drawn here is a floor inside an opening of the room (arrival-wells.js): what else the kit would cut out there again
export function within(k, draw) { const was = k.openings; k.openings = null; try { return draw(); } finally { k.openings = was; } }

/* ---------- small tools ---------- */
// A place in the frame of a thing: x across its front, y over the floor, z out of it. On plan: q(x, z)
export const frameOf = (k, p, a) => { const q = (x, z = 0) => at(p, a, x, z), V = (x, y, z = 0) => { const [u, w] = q(x, z); return [u, k.y + y, w]; }; return { q, V, n: [-sin(a), 0, cos(a)], u: [cos(a), 0, sin(a)] }; };
// A block without worn edges: a quarter of the weight, for what is thin or far
export function raw(k, p, w, d, y, h, c, a = 0, tone = 1) { if (k.muted) return; const P = box2(p, w, d, a), lift = (e) => P.map(([x, z]) => [x, k.y + e, z]); k.prism(lift(y), lift(y + h), c, { b: 0, tone }); }
// The same against something else: only the faces that can be seen. x: its middle, z1: its front, d: how deep. show: front, left, right, top, bottom
export function cut(k, f, x, w, z1, d, y, h, [mat, ink], show = 'f', tone = 1) {
  if (k.muted) return; const L = k.lot(mat), { V, u, n } = f, [a, b, z0] = [x - w / 2, x + w / 2, z1 - d], o = pick(x, y, z1) * 7, tall = h > w;
  const put = (P, N, g) => { const i = P.map((p) => L.v(V(...p), N, ink, tone, ...g(p))); L.t(i[0], i[1], i[2]); L.t(i[0], i[2], i[3]); }, up = ([X, Y, Z]) => (tall ? [Y + o, X + Z + o] : [X + Z + o, Y + o]), flat = ([X, , Z]) => [X + o, Z + o];
  for (const s of show) {
    if (s === 'f') put([[a, y, z1], [b, y, z1], [b, y + h, z1], [a, y + h, z1]], n, up); else if (s === 'l') put([[a, y, z0], [a, y, z1], [a, y + h, z1], [a, y + h, z0]], u.map((e) => -e), up);
    else if (s === 'r') put([[b, y, z1], [b, y, z0], [b, y + h, z0], [b, y + h, z1]], u, up); else if (s === 't') put([[a, y + h, z1], [b, y + h, z1], [b, y + h, z0], [a, y + h, z0]], [0, 1, 0], flat); else put([[a, y, z0], [b, y, z0], [b, y, z1], [a, y, z1]], [0, -1, 0], flat);
  }
}
// A flat face, turned to the side n looks to
export function face(k, P, n, c, tone = 1) { if (k.muted) return; const s = [0, 0, 0]; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s[0] += (p[1] - q[1]) * (p[2] + q[2]); s[1] += (p[2] - q[2]) * (p[0] + q[0]); s[2] += (p[0] - q[0]) * (p[1] + q[1]); } k.polygon(s[0] * n[0] + s[1] * n[1] + s[2] * n[2] < 0 ? P.slice().reverse() : P, c, tone); }
// a row of rivets between two points in space
export function rivets(k, A, B, n, r, c, step = 0.42) { if (far(k)) return; const l = hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), e = max(1, round(l / step)); for (let i = 0; i <= e; i++) k.rivet([0, 1, 2].map((j) => A[j] + ((B[j] - A[j]) * i) / e), n, r, c); }

/* ---------- books and paper ---------- */
const HIDE = [[0.17, 0.062, 0.042], [0.11, 0.045, 0.03], [0.15, 0.085, 0.05], [0.06, 0.066, 0.075], [0.075, 0.085, 0.06], [0.2, 0.13, 0.075]];
// A closed book for a heap: two boards, a block of leaves and a round back
export function tome(k, p, a, y, w = 0.8, h = 0.16, seed = 0) {
  if (k.muted) return; const s = pick(...p, seed + y), ink = HIDE[floor(s * HIDE.length)], d = w * (0.68 + 0.12 * s), t = min(0.03, h * 0.2), C = ['leather', ink], { V } = frameOf(k, p, a), n = 4, N = (i) => -PI / 2 + (PI * i) / n;
  raw(k, p, w, d, y, t, C, a); raw(k, p, w, d, y + h - t, t, C, a, 1.15); raw(k, at(p, a, 0, -0.012 * w), w * 0.94, d * 0.94, y + t, h - 2 * t, ['paper', INK.cream], a, 0.85 + 0.3 * s);
  k.sheet(Array.from({ length: n + 1 }, (_, i) => [-w / 2, w / 2].map((x) => V(x, y + h / 2 + sin(N(i)) * h / 2, d / 2 - 0.01 + cos(N(i)) * h * 0.32))), C, { flip: true });
  for (const x of [-0.3, 0.3]) k.sheet(Array.from({ length: n + 1 }, (_, i) => [x * w - 0.02, x * w + 0.02].map((e) => V(e, y + h / 2 + sin(N(i)) * (h / 2 + 0.006), d / 2 - 0.01 + cos(N(i)) * h * 0.36))), ['leather', ink.map((v) => v * 0.55)], { flip: true });
}
// A pile that somebody meant to put back. Returns how high it is
export function pile(k, p, a, n = 5, w = 0.9, y = 0, seed = 0) { let Y = y; for (let i = 0; i < n; i++) { const r = pick(seed + i, p[0], p[1]), h = 0.1 + 0.15 * r; tome(k, at(p, a, 0.12 * w * (r - 0.5), 0.1 * w * (pick(i, seed, p[1]) - 0.5)), a + 0.7 * (pick(seed, i, 7) - 0.5) + (r > 0.7 ? PI / 2 : 0), Y, w * (0.72 + 0.3 * pick(i, p[1])), h, i); Y += h; } return Y - y; }
// Books that slid off a shelf: piles in the middle, single ones thrown about them, loose leaves over all
export function heap(k, p, a, r = 1.6, n = 3, seed = 1) {
  for (let i = 0; i < n; i++) pile(k, at(p, a, (i - (n - 1) / 2) * r * 0.72, 0.25 * r * (pick(i, seed) - 0.5)), a + pick(seed, i) * 0.8, 2 + floor(4.5 * pick(seed, i, 3)), 0.82, 0, seed + i * 5);
  for (let i = 0; i < n * 2; i++) tome(k, at(p, a, (pick(i, seed, 2) - 0.5) * r * 2.3, (0.35 + 0.6 * pick(seed, i, 4)) * r * 0.8), pick(i, seed) * 6, 0.004, 0.62 + 0.25 * pick(i, 1, seed), 0.09 + 0.08 * pick(i, 6), i);
  scatter(k, at(p, a, 0, r * 0.8), r * 1.1, n + 2, seed);
}
// Is there a well at this place? Nothing lies on the air over it
const sunk = (k, p) => (WELLS[k.part.id] ?? []).some(([x, z, t, w, d]) => { const u = p[0] - x, v = p[1] - z; return abs(u * cos(t) + v * sin(t)) < w / 2 + 0.4 && abs(v * cos(t) - u * sin(t)) < d / 2 + 0.4; });
export function scatter(k, p, r, n, seed = 1, kinds = ['struck', 'print', 'struck', 'blank']) { for (let i = 0; i < n; i++) { const t = pick(seed, i) * TAU, d = r * sqrt(pick(i, seed, 2)); const o = at(p, t, d); if (sunk(k, o)) continue; k.lying(o, pick(i, seed, 8) * 7, 0.014 + i * 0.003, 0.4 + 0.3 * pick(i, seed, 4), kinds[floor(pick(i, seed, 5) * kinds.length)], i * 3 + seed); } }
// Scrolls lying together, tied with red tape. L: how long
export function scroll(k, A, B, r, seed = 0) { k.spindle(A, B, r > 0.07 ? [[0, 0.02], [r * 0.45, 0.02], [r * 0.5, 0], [r, 0.004], [r, 0.996], [r * 0.5, 1], [r * 0.45, 0.98], [0, 0.98]] : [[r * 0.3, 0.02], [r, 0.004], [r, 0.996], [r * 0.3, 0.98]], ['paper', INK.paper.map((v) => v * (0.8 + 0.35 * pick(seed, r)))], { n: r > 0.07 ? 9 : 7 }); if (r > 0.07 || pick(seed, 5) > 0.5) k.spindle(lerp3(A, B, 0.47), lerp3(A, B, 0.53), [[r * 1.05, 0], [r * 1.06, 1]], ['leather', INK.cord ?? INK.red], { n: r > 0.07 ? 9 : 7 }); }
export const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export function scrolls(k, p, a, y, n = 5, l = 1, r = 0.085) { const { V } = frameOf(k, p, a); let i = 0, row = 0; while (i < n) { const m_ = max(1, ceil((n - i) * (row ? 0.7 : 0.62))); for (let j = 0; j < m_ && i < n; j++, i++) { const z = (j - (m_ - 1) / 2) * r * 2.04, e = 0.12 * (pick(i, p[0]) - 0.5), Y = y + r + row * r * 1.74; scroll(k, V(-l / 2 + e, Y, z), V(l / 2 + e, Y, z + 0.03 * e), r * (0.9 + 0.1 * pick(i, 3)), i + p[0]); } row++; } }
// An open book: two leaves that arch out of the fold
export function open(k, p, a, y, w = 1, tilt = 0) {
  const { V } = frameOf(k, p, a), d = w * 0.7, n = 6, Y = (x) => 0.05 * w * (1 - (1 - min(1, abs(x) / (w * 0.13))) ** 2) * (1 - 0.65 * abs(x) / (w / 2)) + 0.02, lift = (z) => tilt * (d / 2 - z); raw(k, p, w * 1.04, d * 1.06, y, 0.02, ['leather', INK.leather], a);
  k.sheet([-d / 2, d / 2].map((z) => Array.from({ length: 2 * n + 1 }, (_, i) => { const x = ((i / n) - 1) * w / 2; return V(x, y + Y(x) + lift(z), z); })), ['paper', INK.paper], { flip: false });
  for (const s of sides) { const g = pick(p[0], s) > 0.5 ? [0.2, 0.16, 0.95, 0.82] : [0.2, 0.1, 0.95, 0.7]; k.leaf((u, t) => { const x = s > 0 ? 0.03 * w + u * 0.44 * w : -0.47 * w + u * 0.44 * w, z = (t - 0.5) * d * 0.94; return V(x, y + Y(x) + 0.004 + lift(z), z); }, g[0] ? 'print' : 'struck', { n: 5, m: 2, seed: p[0] + s }); }
}

/* ---------- light ---------- */
// One plain candle, half the weight of the kit's: for beds of many
export function taper(k, p, y, h, r, weight = 0) {
  const s = pick(...p, h), wax = m('wax', 'tallow'); k.lathe(p, y, [[r * 1.7, 0], [r * 1.15, r * 0.5], [r * (0.95 + 0.1 * s), h * 0.6], [r * 1.05, h * 0.95], [0, h * 0.975]], wax, { n: 7, tone: (t) => 0.66 + 0.8 * t * t });
  const q = at(p, s * 9, r), Y = k.y + y; if (weight || s > 0.5) k.tube([[q[0], Y + h * 0.96, q[1]], [q[0], Y + h * (0.8 - 0.4 * s), q[1]]], (v) => r * (0.16 + 0.14 * v), wax, { n: 3, cap: false }); k.flame(p, y + h + 0.02, 0.17 + r * 1.3, weight);
}
// A thin pool of cold wax with a crisp rim
export function puddle(k, p, y, r, seed = 1) { const n = 13, R = (i) => r * (0.62 + 0.5 * pick(seed, i % n, r)), P = (q, h) => Array.from({ length: n }, (_, i) => { const [x, z] = at(p, (i / n) * TAU, R(i) * q); return [x, k.y + y + h, z]; }); k.sheet([P(1, 0), P(0.95, 0.014), P(0.01, 0.018)], ['wax', INK.tallow.map((v) => v * 0.6)], { around: true, flip: true, tone: () => 0.62 }); }
// Candles that people have left along a railing, run together over the years. path: points on plan, w: how deep the bed is
export function vigil(k, path, w = 1.3, per = 3.2, seed = 1, y = 0) {
  let left = 0; for (let j = 1; j < path.length; j++) {
    const [A, B] = [path[j - 1], path[j]], a = angle(A, B), l = len(A, B), n = round(l * per);
    for (let i = 0; i < n; i++) { const r1 = pick(i, seed, j), r2 = pick(seed, i, j + 3), edge = 1 - r2 * r2, q = at(A, a, ((i + r1 * 0.8) / n) * l, w * (0.1 + 0.9 * (1 - edge))), h = (0.16 + 0.62 * r1 * r1) * (1.1 - 0.55 * (1 - edge)); taper(k, q, y, h, 0.055 + 0.05 * pick(i, j, seed), left++ % 5 === 0 ? 1 : 0); }
    for (let i = 0; i < l / 0.8; i++) puddle(k, at(A, a, (i + pick(i, seed)) * 0.8, w * 0.35 * (1 + pick(seed, i, 9))), y + 0.012 + 0.002 * (i % 4), 0.5 + 0.35 * pick(i, seed, 6), i + seed);
  }
}
// A bracket on a wall or a post: an iron arm, a dish of brass and the candles that have grown on it. p: on the face of the wall
export function sconce(k, p, a, y, n = 2, s = 1) {
  const { V, q } = frameOf(k, p, a), I = DARK.strap, B = DARK.brass; raw(k, q(0, 0.02), 0.2 * s, 0.05, y - 0.5 * s, 0.72 * s, I, a);
  k.tube([V(0, y - 0.4 * s, 0.03), V(0, y - 0.46 * s, 0.22 * s), V(0, y - 0.3 * s, 0.42 * s), V(0, y - 0.04 * s, 0.44 * s)], 0.028 * s, I, { n: 5 });
  const c = q(0, 0.44 * s); k.lathe(c, y, [[0.03, -0.05 * s], [0.12 * s, -0.03 * s], [0.27 * s, 0.03 * s], [0.29 * s, 0.07 * s], [0.25 * s, 0.05 * s], [0, 0.04 * s]], B, { n: 11 });
  for (let i = 0; i < n; i++) taper(k, at(c, a + i * 2.4, n > 1 ? 0.12 * s : 0), y + 0.05 * s, (0.5 - 0.13 * i) * s, 0.062 * s, i ? 0 : 1);
  k.tube([V(0.1 * s, y + 0.03, 0.66 * s), V(0.11 * s, y - 0.22 * s, 0.68 * s)], (t) => 0.018 + 0.012 * t, m('wax', 'tallow'), { n: 4 });
}
// The green lamp of a clerk: weighted foot, bent stem, a trough of glass over the flame
export function clerk(k, p, y, a = 0, s = 1) {
  const { V } = frameOf(k, p, a), B = DARK.brass; k.lathe(p, y, [[0, 0], [0.17 * s, 0], [0.18 * s, 0.03 * s], [0.1 * s, 0.06 * s], [0.04 * s, 0.09 * s], [0.03 * s, 0.14 * s]], B, { n: 12 });
  k.tube([V(0, y + 0.1 * s), V(0, y + 0.5 * s), V(0, y + 0.66 * s, 0.05 * s), V(0, y + 0.68 * s, 0.17 * s)], 0.02 * s, B, { n: 5 }); const n = 6, w = 0.3 * s;
  const arc = (R, x) => Array.from({ length: n + 1 }, (_, i) => { const t = (-0.08 + (1.16 * i) / n) * PI; return V(x, y + 0.52 * s + sin(t) * R * 0.95, 0.2 * s + cos(t) * R); }), G = ['wax', [0.05, 0.62, 0.2]]; k.sheet([arc(0.13 * s, -w), arc(0.15 * s, -w * 0.9), arc(0.15 * s, w * 0.9), arc(0.13 * s, w)], G, { both: true, tone: (t, u) => 0.7 + 0.5 * u });
  k.flame(at(p, a, 0, 0.2 * s), y + 0.44 * s, 0.12 * s, 0.9);
}
// A bowl of coals on three chains. hook: how high the chain goes up
export function brazier(k, p, y, hook, r = 0.8) {
  const I = DARK.strap; k.lathe(p, y, [[0, 0], [0.16 * r, 0.02], [0.62 * r, 0.16 * r], [0.94 * r, 0.42 * r], [r, 0.56 * r], [1.07 * r, 0.57 * r], [1.07 * r, 0.65 * r], [0.95 * r, 0.65 * r], [0.86 * r, 0.44 * r], [0, 0.36 * r]], I, { n: 16 }); k.lathe(p, y - 0.24 * r, [[0, 0], [0.06 * r, 0.05 * r], [0.11 * r, 0.14 * r], [0.04 * r, 0.24 * r]], DARK.brass, { n: 8 });
  for (let i = 0; i < 9; i++) { const q = at(p, i * 2.4, 0.2 * r * sqrt(i)), [x, z] = q; k.lump([x, k.y + y + 0.5 * r, z], [0.2 * r, 0.14 * r, 0.18 * r], i + p[0], i % 3 ? ['stone', [0.035, 0.03, 0.03]] : ['wax', [0.95, 0.3, 0.08]], { detail: 0, base: -1 }); }
  for (const [u, s, w] of [[0, 0.66, 1.3], [2.1, 0.46, 0], [4.2, 0.5, 0], [1, 0.36, 0]]) k.flame(at(p, u, u ? 0.32 * r : 0), y + 0.56 * r, s * r * 1.15, w);
  const top = y + 2.1 * r; for (let i = 0; i < 3; i++) { const [x, z] = at(p, i * TAU / 3 + 0.3, 1.0 * r); links(k, [x, k.y + y + 0.62 * r, z], [p[0], k.y + top, p[1]], 0.2, 0.018); } k.link([p[0], k.y + top + 0.06, p[1]], [0, 1, 0], [0, 0, 1], 0.13, 0.12, 0.024, DARK.steel, 5); if (hook > top + 0.2) k.chain(p, hook, top + 0.14, DARK.strap, 0.3, 0.024);
}
// a chain between any two points
export function links(k, A, B, s = 0.24, r = 0.022, sag = 0, c = DARK.strap) { const l = hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), n = max(1, round((l + sag) / (s * 0.76))), P = (t) => { const q = lerp3(A, B, t); q[1] -= sag * 4 * t * (1 - t); return q; }; for (let i = 0; i < n; i++) { const a = P(i / n), b = P((i + 1) / n), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e = hypot(...d) || 1, u = d.map((v) => v / e), side = abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], w = [u[1] * side[2] - u[2] * side[1], u[2] * side[0] - u[0] * side[2], u[0] * side[1] - u[1] * side[0]], wl = hypot(...w) || 1, f = i % 2 ? side : w.map((v) => v / wl), g = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]], o = P((i + 0.5) / n); k.tube(Array.from({ length: 6 }, (_, j) => { const t = (j / 6) * TAU, x = cos(t) * s * 0.6, y = sin(t) * s * 0.26; return [0, 1, 2].map((q) => o[q] + u[q] * x + g[q] * y); }), r, c, { n: 3, closed: true }); } }

/* ---------- iron ---------- */
// A toothed wheel that stands upright and looks along a. y: the height of its middle. teeth: 0 for a plain rim
export function gear(k, p, y, r, a, { teeth = round(r * 16), w = 0.16 * r + 0.06, spokes = 6, c = DARK.strap, hub = 0.17, turn = 0, rim = 0.16 } = {}) {
  if (k.muted) return; const { V } = frameOf(k, p, a), h = teeth ? min(0.16 * r, 2.4 * r / teeth) : 0, R = [], n = teeth || 32, P = (t, q, z) => V(q * sin(t), y + q * cos(t), z), step = TAU / n;
  for (let i = 0; i < n; i++) { const t = turn + i * step; if (teeth) R.push([t - 0.27 * step, r - h], [t - 0.15 * step, r], [t + 0.15 * step, r], [t + 0.27 * step, r - h]); else R.push([t, r]); }
  R.push([R[0][0] + TAU, R[0][1]]); const z = w / 2, inn = r - h - rim * r, L = (f) => R.map(([t, q]) => f(t, q)), flat = (s) => k.sheet([L((t, q) => P(t, q, s * z)), L((t) => P(t, inn, s * z))], c, { flip: s > 0 });
  flat(1); flat(-1); k.sheet([L((t, q) => P(t, q, -z)), L((t, q) => P(t, q, z))], c, { flip: true, tone: () => 1.2 }); k.sheet([L((t) => P(t, inn, z)), L((t) => P(t, inn, -z))], c, { flip: true, tone: () => 0.8 });
  for (const s of sides) { const N = r > 0.8 ? 28 : 18; k.tube(Array.from({ length: N }, (_, i) => P((i / N) * TAU, inn + rim * r * 0.42, s * z)), 0.028 * r + 0.006, c, { n: r > 0.8 ? 5 : 3, closed: true }); }
  for (let i = 0; i < spokes; i++) { const t = turn + (i / spokes) * TAU, o = V(sin(t) * 0, y, 0); k.beam([P(t, hub * r * 0.8, 0), P(t, inn + 0.03 * r, 0)], w * 0.62, 0.13 * r, c, { up: [cos(t) * cos(a), -sin(t), cos(t) * sin(a)], taper: (q) => 1.15 - 0.35 * q }); void o; }
  k.spindle(V(0, y, -z * 1.5), V(0, y, z * 1.5), [[0, 0], [hub * r * 0.8, 0], [hub * r, 0.12], [hub * r, 0.88], [hub * r * 0.8, 1], [hub * r * 0.4, 1], [hub * r * 0.34, 1.12], [0, 1.14]], c, { n: 14 });
}
// A length of pipe with collars at its bends
export function pipe(k, P, r, c = DARK.fine) { k.tube(P, r, c, { n: 9 }); for (let i = 0; i < P.length; i++) { if (i && i < P.length - 1 && i % 2) continue; const q = P[min(P.length - 1, i + 1)], o = P[max(0, i - 1)], d = [0, 1, 2].map((e) => q[e] - o[e]), l = hypot(...d), u = d.map((v) => v / l); k.spindle([0, 1, 2].map((e) => P[i][e] - u[e] * 0.09), [0, 1, 2].map((e) => P[i][e] + u[e] * 0.09), [[r, 0], [r * 1.32, 0], [r * 1.32, 1], [r, 1]], c, { n: 10 }); } }
// A sheet that hangs from an iron roller: two chains run together over it into one. y: its lower edge
export function banner(k, p, a, y, w, h, hook, kind = 'struck', seed = 0) {
  const { V } = frameOf(k, p, a), Y = y + h + 0.14, s0 = pick(...p, seed); k.spindle(V(-w / 2 - 0.34, Y), V(w / 2 + 0.34, Y), [[0, 0], [0.1, 0.004], [0.13, 0.02], [0.05, 0.036], [0.062, 0.05], [0.062, 0.95], [0.05, 0.964], [0.13, 0.98], [0.1, 0.996], [0, 1]], DARK.strap, { n: 8 });
  for (const x of [-0.36, -0.12, 0.12, 0.36]) k.link(V(x * w, Y - 0.07), [0, 1, 0], [cos(a), 0, sin(a)], 0.15, 0.1, 0.02, DARK.brass, 4);
  k.leaf((s, t) => { const q = max(0, t - 0.7 + 0.3 * (s0 > 0.5 ? s : 1 - s)), sag = 0.028 * h * sin(PI * ((s * 3) % 1)) * (1 - t) ** 3, z = 0.05 * w * sin(PI * t * 0.9) * (0.4 + s0) + 0.035 * w * sin(s * 7 + s0 * 9 + t * 1.5) * (0.25 + 0.75 * t) + 0.22 * w * q * q * 2.6; return V((s - 0.5) * w * (1 - 0.05 * t), y + (1 - t) * h - sag + q * q * h * 0.22, z); }, kind, { n: 14, m: 14, seed: s0 * 97 + seed, tone: (t, s) => 0.9 + 0.16 * sin(s * 7 + s0 * 9 + t * 1.5) });
  const top = Y + w * 0.42; if (hook < top + 0.1) { for (const s of sides) k.chain(at(p, a, s * w * 0.4), hook, Y, DARK.strap, 0.26, 0.022); return; } for (const s of sides) links(k, V(s * w * 0.4, Y + 0.05), V(0, top), 0.22, 0.02); k.link(V(0, top + 0.08), [0, 1, 0], [cos(a), 0, sin(a)], 0.15, 0.14, 0.03, DARK.steel, 5); k.chain(p, hook, top + 0.16, DARK.strap, 0.28, 0.024);
}
// A trussed jib that reaches out along a from a post at p. y: the height of its lower boom, l: how far
export function jib(k, p, a, y, l, h = 1.5, { tip = 1, brace = 3.4 } = {}) {
  const { V, q } = frameOf(k, p, a), I = DARK.strap, J = DARK.steel, n = max(3, round(l / 1.5)), top = (t) => y + h * (1 - 0.62 * t), P = (t, e, z = 0) => V(t * l, e, z); // it reaches along +x of its frame
  for (const s of sides) { k.beam([P(0, y, s * 0.24), P(1, y, s * 0.2)], 0.12, 0.2, I); k.beam([P(0, top(0), s * 0.24), P(1, top(1), s * 0.2)], 0.12, 0.2, I); for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1) / n; k.bar3(P(u, i % 2 ? top(u) : y, s * 0.23), P(v, i % 2 ? y : top(v), s * 0.23), 0.09, 0.09, J); if (i) k.bar3(P(u, y, s * 0.23), P(u, top(u), s * 0.23), 0.08, 0.08, J); } }
  if (brace) k.beam(Array.from({ length: 9 }, (_, i) => { const t = (i / 8) * (PI / 2); return V(brace * (1 - cos(t)), y - brace * (1 - sin(t))); }), 0.26, 0.3, I, { up: [-sin(a), 0, cos(a)] });
  if (tip) { const c = V(l + 0.1, y + 0.42); for (const s of sides) k.box(q(l - 0.05, s * 0.24), 0.9, 0.07, y - 0.14, 1.1, I, a); k.spindle([c[0] - sin(a) * -0.2, c[1], c[2] - cos(a) * 0.2], [c[0] + sin(a) * -0.2, c[1], c[2] + cos(a) * 0.2], [[0, 0], [0.52, 0], [0.52, 0.12], [0.44, 0.3], [0.44, 0.7], [0.52, 0.88], [0.52, 1], [0, 1]], J, { n: 18 }); }
  return q(l + (tip ? 0.55 : 0), 0);
}

/* ---------- furniture that stands about ---------- */
export function chair(k, p, a, fallen = false) {
  const S = DARK, b = fallen ? k.warp({ o: [p[0], k.y + 0.24, p[1]], turn: 0, roll: 0, pitch: 0 }) : k, { V, q } = frameOf(b, p, a), h = 0.52, w = 0.5; void fallen;
  for (const x of sides) { b.bar3(V(x * w / 2, 0, w / 2), V(x * w * 0.46, h, w * 0.46), 0.06, 0.06, S.cap); b.beam([V(x * w / 2, 0, -w * 0.56), V(x * w * 0.46, h, -w / 2), V(x * w * 0.46, 1.25, -w * 0.66)], 0.06, 0.07, S.cap, { up: [1, 0, 0] }); raw(b, q(x * w * 0.48, 0), 0.03, w * 0.9, 0.2, 0.04, S.cap, a); }
  b.box(p, w + 0.06, w + 0.06, h, 0.06, S.post, a); raw(b, p, w * 0.86, w * 0.86, h + 0.06, 0.03, ['leather', INK.leather], a); for (const y of [0.78, 0.96, 1.14]) raw(b, q(0, -w * 0.5 - (y - h) * 0.12 * 1.6), w * 0.9, 0.035, y, 0.1, S.cap, a);
}
// A tub that sheets were rolled into
export function barrel(k, p, y = 0, r = 0.42, full = true) { const h = r * 2.1; k.lathe(p, y, [[r * 0.84, 0], [r * 0.98, h * 0.3], [r, h * 0.5], [r * 0.98, h * 0.7], [r * 0.86, h], [r * 0.78, h], [r * 0.78, h * 0.86], [0, h * 0.86]], DARK.cap, { n: 14, tone: (t, u) => 0.86 + 0.28 * ((u * 14) % 1 > 0.5 ? 1 : 0) }); for (const [t, q] of [[0.1, 0.9], [0.3, 0.99], [0.7, 0.99], [0.9, 0.9]]) k.lathe(p, y + h * t - 0.03, [[r * q, 0], [r * q + 0.02, 0.005], [r * q + 0.02, 0.055], [r * q, 0.06]], DARK.strap, { n: 14 }); if (full) for (let i = 0; i < 5; i++) { const q = at(p, i * 1.26 + p[0], r * 0.45), [x, z] = q, d = at(q, i * 1.26 + p[0], 0.1 + 0.1 * pick(i, p[0])), l = h * (0.55 + 0.5 * pick(i, p[1])); scroll(k, [x, k.y + y + h * 0.4, z], [d[0], k.y + y + h * 0.86 + l, d[1]], r * 0.17, i); } }
export function crate(k, p, a, w = 1, d = 0.7, h = 0.6, y = 0) { const S = DARK; k.box(p, w - 0.06, d - 0.06, y + 0.02, h - 0.04, S.deep, a); for (const s of sides) for (const t of sides) raw(k, at(p, a, s * (w / 2 - 0.05), t * (d / 2 - 0.05)), 0.12, 0.12, y, h, S.cap, a); for (const e of [0, h - 0.1]) { for (const t of sides) raw(k, at(p, a, 0, t * (d / 2 - 0.01)), w, 0.05, y + e, 0.1, S.cap, a); for (const s of sides) raw(k, at(p, a, s * (w / 2 - 0.01), 0), 0.05, d, y + e, 0.1, S.cap, a); } for (const t of sides) raw(k, at(p, a, 0, t * (d / 2)), 0.1, 0.04, y + h * 0.3, h * 0.3, S.brass, a); raw(k, p, w + 0.02, d + 0.02, y + h - 0.02, 0.05, S.post, a); }
// A thing that is written at: a small table with an open book, papers, a lamp and a chair pushed back. For places nobody walks
export function table(k, p, a, w = 2.6, d = 1.3, { lamp = true, seat = true, books = true } = {}) {
  const S = DARK, h = 1.02, { V, q } = frameOf(k, p, a); for (const x of sides) for (const z of sides) k.spindle(V(x * (w / 2 - 0.14), 0, z * (d / 2 - 0.14)), V(x * (w / 2 - 0.14), h - 0.1, z * (d / 2 - 0.14)), [[0.05, 0], [0.07, 0.06], [0.045, 0.12], [0.08, 0.5], [0.05, 0.8], [0.08, 0.86], [0.08, 1]], S.cap, { n: 8 });
  k.box(p, w - 0.16, d - 0.16, h - 0.2, 0.12, S.deep, a); k.box(p, w, d, h - 0.08, 0.08, S.post, a); open(k, q(0.05 * w, 0.08 * d), a + 0.06, h, 0.78); if (lamp) clerk(k, q(-0.36 * w, -0.18 * d), h, a, 1.05); if (books) pile(k, q(0.36 * w, -0.16 * d), a + 0.3, 3, 0.56, h, p[0]);
  k.lying(q(-0.2 * w, 0.2 * d), a + 0.3, h + 0.004, 0.36, 'struck'); if (seat) chair(k, q(0.12 * w, d / 2 + 0.44), a + PI + 0.25);
}

/* ---------- floors ---------- */
// A field of cast type plates between timber sleepers, n across and m deep, each of them d wide
export function forme(k, p, a, n, l, d, { seed = 0, ink = [0.36, 0.3, 0.225], beam = 0.16, y = 0.018 } = {}) {
  if (k.muted) return; const w = (n * d) / 2, h = (l * d) / 2, { V, q } = frameOf(k, p, a);
  for (let j = 0; j < l; j++) for (let i = 0; i < n; i++) { const c = floor(pick(i + seed, j, p[0]) * TYPE * TYPE), u = (c % TYPE) / TYPE, v = floor(c / TYPE) / TYPE, x = i * d - w + beam / 2, z = j * d - h + beam / 2, s = d - beam, e = 0.002; k.card([V(x, y, z + s), V(x + s, y, z + s), V(x + s, y, z), V(x, y, z)], [u + e, v + e, u + 1 / TYPE - e, v + 1 / TYPE - e], ['arrival-type', ink], 0.8 + 0.3 * pick(i, j, seed + p[1])); }
  for (let i = 0; i <= n; i++) raw(k, q(i * d - w, 0), beam, 2 * h + beam, -0.02, 0.045, i % n ? DARK.cap : DARK.fine, a); for (let j = 0; j <= l; j++) raw(k, q(0, j * d - h), 2 * w + beam, beam, -0.02, 0.043, j % l ? DARK.cap : DARK.fine, a);
}
// Another floor laid over part of a room
export const lay = (k, P, c, o = {}) => k.floor(P, o.y ?? 0.012, c, o);
// strips along a closed line on plan, mitred by overlapping at the corners
export function inlay(k, path, rows, closed = true) { for (let i = 0; i < path.length - (closed ? 0 : 1); i++) { const A = path[i], B = path[(i + 1) % path.length], a = angle(A, B), l = len(A, B); for (const [o, w, y, c] of rows) raw(k, at(lerp(A, B, 0.5), a, 0, o), l + w + 2 * abs(o) * 0, w, -0.02, 0.041 + y, c, a); } }
// The square mouth of a pool in the floor: a kerb of stone, black ink in it, bars across if somebody might step in
export function pool(k, p, a, w, d, { kerb = 0.42, h = 0.3, bars = 0, timber = false } = {}) {
  const S = wood(k), { q } = frameOf(k, p, a), K = timber ? S.cap : S.foot; k.floor(box2(p, w - kerb, d - kerb, a), 0.03, m('ink', 'ink')); for (const s of sides) { k.box(q(0, s * (d - kerb) / 2), w, kerb, 0, h, K, a); k.box(q(s * (w - kerb) / 2, 0), kerb, d - 2 * kerb, 0, h, K, a); }
  for (let i = 1; i < bars; i++) raw(k, q((i / bars - 0.5) * (w - kerb)), 0.06, d - kerb, h - 0.12, 0.06, S.strap, a);
}
export { at, angle, len, lerp, box2, sides, E, pick, TAU, INK, DARK, T };
