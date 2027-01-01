// Cloud, mist and the smoke of candles: soft sheets that face whoever looks, and fade as he comes round to their edge.
import { T, TAU, rng } from '../gfx.js';
import { own } from './stone.js';

const { abs, sin, cos, PI, hypot, max, min, round } = Math;
const H = PI / 2;

// A bank of cloud, or the glow of many candles in the smoke: soft patches on a sheet that faces south
let soft; const puff = () => { if (soft) return soft; const q = document.createElement('canvas'); q.width = q.height = 256; const x = q.getContext('2d'), R = rng(71); for (let i = 0; i < 60; i++) { const a = R(TAU), d = R(0, 78) , r = R(26, 50), X = 128 + cos(a) * d, Y = 128 + sin(a) * d * 0.7, g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); } soft = new T.CanvasTexture(q); soft.userData.keep = true; return soft; };
const veils = {};
// near: it thins out as whoever looks comes closer than so many metres in front of `near`
export function mist(c, x, y, z, w, h, colour, opacity, order = 7, near) {
  const key = [colour, opacity, near, x, y, z].join('/'); veils[key] ??= new T.MeshBasicMaterial({ map: puff(), color: colour, opacity, transparent: true, depthWrite: false, fog: false }); veils[key].userData.keep = true;
  const o = new T.Mesh(new T.PlaneGeometry(w, h), veils[key]); o.position.set(x, y - c.base, z); o.renderOrder = order; o.name = 'mist'; c.add(o); turning(o, opacity, near);
  return o;
}

// a sheet is only good from in front: it fades as whoever looks comes round to its edge, or closer than `near`
function turning(o, opacity, near) { o.onBeforeRender = (_, __, eye) => { const p = o.position, E = eye.matrixWorld.elements, dx = E[12] - p.x, dy = E[13] - p.y, dz = E[14] - p.z, k = max(0, min(1, (abs(dz) / hypot(dx, dy, dz) - 0.42) / 0.22)); o.material.opacity = opacity * k * (near === undefined ? 1 : max(0, min(1, (E[14] - near) / 12))); }; }

// it fades over the last quarter of the way to `sight`, so that the end of what the camera sees never cuts it
const sighted = (m, sight) => { if (sight) { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>\n gl_FragColor.a*=1.-smoothstep(${(sight * 0.72).toFixed(1)},${sight.toFixed(1)},1./gl_FragCoord.w);`); }; m.customProgramCacheKey = () => 'cloud ' + sight; } return m; };
// A bank of cloud: many puffs along a ridge, lighter where the night falls on them
let cumulus;
export function cloud(c, x, y, z, w, h, colour, opacity, sight) {
  if (!cumulus) { const q = document.createElement('canvas'); q.width = 512; q.height = 256; const x = q.getContext('2d'), R = rng(93), ball = (X, Y, r, l, a) => { const g = x.createRadialGradient(X - r * 0.15, Y - r * 0.35, r * 0.05, X, Y, r); g.addColorStop(0, `rgba(${l},${l},${l},${a})`); g.addColorStop(0.6, `rgba(${l * 0.78 | 0},${l * 0.78 | 0},${l * 0.8 | 0},${a * 0.6})`); g.addColorStop(1, `rgba(${l * 0.6 | 0},${l * 0.6 | 0},${l * 0.62 | 0},0)`); x.fillStyle = g; x.fillRect(X - r, Y - r, 2 * r, 2 * r); };
    for (let i = 0; i < 420; i++) { const X = R(40, 472), e = sin((PI * (X - 20)) / 472), top = 205 - e * (95 + 34 * sin(X * 0.021 + 1) + 22 * sin(X * 0.053)), t = R(), Y = top + t * (215 - top), r = R(10, 34) * (0.5 + 0.6 * e) * (0.7 + 0.5 * t); ball(X, Y, r, (245 - 130 * t) | 0, 0.3); } x.globalCompositeOperation = 'destination-in'; for (const [a, b, stops] of [[0, 256, [[0, 1], [0.62, 1], [0.97, 0]]], [512, 0, [[0, 0], [0.12, 1], [0.88, 1], [1, 0]]]]) { const g = x.createLinearGradient(0, 0, a, b); for (const [k, o] of stops) g.addColorStop(k, `rgba(0,0,0,${o})`); x.fillStyle = g; x.fillRect(0, 0, 512, 256); } cumulus = new T.CanvasTexture(q); cumulus.userData = { keep: true }; }
  const key = ['cloud', colour, opacity, x, y, z, sight].join('/'); veils[key] ??= sighted(own(new T.MeshBasicMaterial({ map: cumulus, color: colour, opacity, transparent: true, depthWrite: false, fog: false })), sight); const o = new T.Mesh(new T.PlaneGeometry(w, h), veils[key]); o.position.set(x, y - c.base, z); o.renderOrder = 6; o.name = 'mist'; c.add(o); turning(o, opacity);
}

// Smoke that curls up from a snuffed wick
let curl;
export function wisp(c, x, y, z, w, h, opacity, turn) {
  if (!curl) { const S = 512, q = document.createElement('canvas'); q.width = q.height = S; const x = q.getContext('2d'), R = rng(433); for (let s = 0; s < 9; s++) { let X = S * 0.42 + R(-10, 10), Y = S * 0.97, a = -H + R(-0.2, 0.2); const w0 = R(2, 4), turnings = [R(0.018, 0.03), R(0.05, 0.08), R(TAU), R(TAU)]; for (let j = 0; j < 460; j++) { const t = j / 460; a += (0.05 + 0.05 * t) * sin(j * turnings[0] + turnings[2]) + 0.045 * t * sin(j * turnings[1] + turnings[3]); a += (-H + 0.45 * t - a) * 0.06; X += cos(a) * 1.45; Y += sin(a) * 1.3; const r = w0 + 12 + t * 92 + 8 * t * abs(sin(j * 0.05 + s)), g = x.createRadialGradient(X, Y, 0, X, Y, r), f = 0.026 * sin(PI * min(1, t * 1.02)) ** 0.7 * (0.5 + 0.5 * sin(j * 0.03 + s * 2)) / (1 + t * 1.2); g.addColorStop(0, `rgba(255,255,255,${f.toFixed(3)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(X - r, Y - r, 2 * r, 2 * r); } } curl = new T.CanvasTexture(q); curl.userData = { keep: true }; }
  const key = 'curl' + opacity; veils[key] ??= own(new T.MeshBasicMaterial({ map: curl, color: 0xa8968a, opacity, transparent: true, depthWrite: false, fog: false })); const o = new T.Mesh(new T.PlaneGeometry(w, h), veils[key]); o.position.set(x, y - c.base, z); o.rotation.z = -turn; o.renderOrder = 6; o.name = 'mist'; c.add(o);
}
