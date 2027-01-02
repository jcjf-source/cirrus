// Wax for the halls of the lamps: candles, what runs over an edge, banks of it, and crowns of candles on chains.
import { T, TAU, rng } from '../gfx.js';
import { NOISE } from '../fxkit.js';
import { paint, stone } from '../terrace_parts.js';
import { lit } from './floor.js';
import { BRONZE, own, turned } from './stone.js';
import { OPENING, hero, hole, thin } from '../props.js';

const { abs, sin, cos, PI, hypot, max, min, round, sqrt, exp } = Math;
const H = PI / 2;

// Wax that ran out over the flags and set: smooth lobes, each fuller at its end, thin enough to see the joints through
const clamp = (v) => Math.max(0, Math.min(1, v));
const pools = [];
export function pool(n) {
  if (pools[n]) return pools[n]; const S = 512, x = paint(S), R = rng(907 + n * 31), t = document.createElement('canvas'); t.width = t.height = S; const c = t.getContext('2d', { willReadFrequently: true }); c.fillStyle = '#000'; c.fillRect(0, 0, S, S); c.filter = 'blur(15px)'; c.fillStyle = '#fff'; const dot = (a, b, r) => { c.beginPath(); c.arc(a, b, r, 0, TAU); c.fill(); };
  for (let i = 0; i < 7; i++) dot(S / 2 + R(-58, 58), S / 2 + R(-44, 44), R(20, 38)); const main = R(TAU);
  for (let i = 0; i < 8; i++) { let a = main + (i / 8) * TAU + R(-0.5, 0.5), X = S / 2 + cos(a) * 40, Y = S / 2 + sin(a) * 34; const far = 0.5 + 0.5 * cos(a - main), L = 2 + 9 * far * R(0.5, 1) + R(3), w = R(13, 34), b = R(-0.16, 0.16); for (let j = 0; j < L; j++) { const q = j / L; a += b * (0.4 + q); X += cos(a) * 9; Y += sin(a) * 9; if (X < 50 || X > S - 50 || Y < 50 || Y > S - 50) break; dot(X, Y, w * (1 - 0.3 * q) + (q > 0.7 ? 5 * (q - 0.7) / 0.3 : 0)); } } // it ran out in broad round tongues, each fuller at its end
  for (let i = 0; i < 10; i++) { const a = main + R(-1.2, 1.2), d = R(150, 205); dot(S / 2 + cos(a) * d, S / 2 + sin(a) * d, R(4, 10)); }
  // Its edge thins out to nothing over a hand's breadth, so there is no outline. It is a little higher where it ran thick, and there one sees less of the stone
  const d = c.getImageData(0, 0, S, S).data, o = x.createImageData(S, S), ss = (a, b, v) => { const q = clamp((v - a) / (b - a)); return q * q * (3 - 2 * q); };
  for (let i = 0; i < S * S; i++) { const y = (i / S) | 0, u = i % S, flow = sin(u * 0.045 + 2.2 * sin(y * 0.03 + n)) * sin(y * 0.05 + 1.7 * sin(u * 0.028)), fine = sin(u * 0.11 + 3 * sin(y * 0.07 + n)) * sin(y * 0.13 + 2 * sin(u * 0.09)), v = d[i * 4] / 255 - 0.09 * flow - 0.07 * fine, thin = ss(0.14, 0.86, v), thick = ss(0.62, 1, v), k = 0.66 + 0.22 * thin + 0.07 * flow * thick + 0.05 * thick; o.data[i * 4] = 186 * k; o.data[i * 4 + 1] = 164 * k; o.data[i * 4 + 2] = 130 * k; o.data[i * 4 + 3] = 255 * thin * (0.24 + 0.34 * thick + 0.05 * flow); }
  x.clearRect(0, 0, S, S); x.putImageData(o, 0, 0); const m = own(lit(stone(x, 0.9, true), 'hall rings')); m.roughness = 0.2; m.polygonOffsetFactor = -2; return (pools[n] = m);
}
/* ---------- wax ---------- */
// It glows by as much as it is told to: 0 is wax gone cold in the night, 1 the rim of a burning candle
let tallow;
function waxen() {
  return (tallow ??= own(new T.ShaderMaterial({ uniforms: { N: NOISE, hp: hero, hole, thin }, side: T.DoubleSide,
    vertexShader: 'attribute float heat; varying float h; varying vec3 n, p; void main(){ h=heat; n=normal; p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying float h; varying vec3 n, p; uniform sampler2D N; ${OPENING} void main(){ if(opening(p)<fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))) discard; vec3 V=normalize(cameraPosition-p), q=normalize(n); if(dot(q,V)<0.) q=-q; float f=dot(q,V), s=texture2D(N,vec2(p.x+p.z,p.y*.35)*.6).r, w=texture2D(N,p.xz*.9+p.y*.2).r, t=texture2D(N,vec2((p.x+p.z)*1.7,p.y*.11)).r, side=1.-smoothstep(.3,.75,abs(q.y)), k=clamp(h+(s-.5)*.16,0.,1.);
      vec3 o=mix(vec3(.43,.312,.222),vec3(.52,.285,.135),smoothstep(0.1,.5,k)); o*=mix(.36,1.,smoothstep(0.,.26,k)); o=mix(o,vec3(1.,.515,.2),smoothstep(.45,1.,k));
      o*=(.42+.58*f)*(.86+.2*q.y)*(.72+.56*mix(s,w,abs(q.y)))*(1.+.5*smoothstep(.55,.72,w)*smoothstep(.8,.97,q.y)); side*=1.-smoothstep(.12,.3,h); o*=mix(1.,.7+.56*smoothstep(.25,.75,t),side); o=mix(o,o.ggg*vec3(1.05,1.,.84),.55*(1.-smoothstep(.02,.16,h))); o+=vec3(.03,.04,.052)*pow(max(0.,dot(q,normalize(V+vec3(.2,1.,.1)))),30.)*(1.-k);
      // 2 and more: thick old wax. Dark amber where it is hollow, cream where it swells, and light comes through it at its edge
      if(h>1.5){ float d=clamp(h-2.+(s-.5)*.3,0.,1.), g=1.-max(f,0.); o=mix(vec3(.13,.056,.02),vec3(.39,.27,.155),smoothstep(0.,.85,d))*(.5+.5*f)*(.8+.28*q.y)*(.84+.34*w); o+=vec3(.17,.08,.024)*g*g*(.35+.65*d)+vec3(.13,.115,.09)*pow(max(0.,dot(q,normalize(V+vec3(.2,1.,.1)))),38.); }
      // 3 and more: the same, but pale all through
      if(h>2.9){ float d=clamp(h-3.+(s-.5)*.09,0.,1.), g=1.-max(f,0.); o=mix(vec3(.15,.082,.038),vec3(.45,.3,.168),smoothstep(.05,.8,d))*(.28+.72*f)*(.8+.5*q.y)*(.84+.3*w); o+=vec3(.09,.05,.02)*g*g*d+vec3(.16,.145,.12)*pow(max(0.,dot(q,normalize(V+vec3(.2,1.,.1)))),38.); }
      gl_FragColor=vec4(o,1.);
      #include <colorspace_fragment>
    }` })));
}
export function chandler(c) {
  const P = [], K = [], I = [], R = rng(881), { w } = c;
  const grid = (n, m, f) => { const o = P.length / 3; if (w.fit) { for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) f(i / n, j / m, i, j); return; } for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const [x, y, z, h] = f(i / n, j / m, i, j); P.push(x, y, z); K.push(h); } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = o + i * (m + 1) + j; I.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1); } };
  // a strand that hangs or clings: points from the top down, how thick at each
  const strand = (Q, r, h, m = 6) => { const n = Q.length - 1; grid(n, m, (t, a, i) => { const [x, y, z] = Q[i], k = r(t); return [x + cos(a * TAU) * k, y, z + sin(a * TAU) * k, typeof h === 'function' ? h(t) : h]; }); };
  const flame = (x, y, z, k) => { (w.wicks ??= []).push([x, y, z, 0.21 * k]); w.halos.push([x, y + 0.12 * k, z, 0.95 * k, 0xffb05a]); };
  const candle = (x, y, z, r, h, { burn = true, flow = true, cool = 0.32, fire = 1, on } = {}) => {
    if (w.fit && on !== 'wax') w.fit.rests.push({ what: 'candle', p: [x, y, z] });
    const a0 = R(TAU), a1 = R(TAU), prof = [[1.55, 0], [1.2, 0.05], [1.04, 0.16], [1, 0.5], [0.98, 0.86], [1.02, 0.97], [0.93, 1.0], [0.72, 0.965], [0, 0.95]], n = prof.length - 1, lean = R(-0.02, 0.02) * h;
    grid(n, 10, (_, u, i) => { const a = u * TAU, [q, t] = prof[i], rim = i >= 4 && i <= 6 ? 0.05 * r * (sin(a * 2 + a0) + sin(a * 3 + a1)) * 3 : 0, k = r * q * (1 + 0.035 * sin(a * 3 + a0) + (i < 2 ? 0.16 * sin(a * 4 + a1) : 0)); return [x + cos(a) * k + lean * t, y + h * t + rim, z + sin(a) * k, burn ? cool + (1 - cool) * t * t * (i > 6 ? 1 : 0.94) : 0.12]; });
    if (flow) for (let i = 0; i < 3; i++) { const a = a0 + i * 2.1 + R(0.9), l = h * R(0.25, 0.85), X = x + cos(a) * r * 0.97 + lean, Z = z + sin(a) * r * 0.97; strand([0, 0.3, 0.75, 1].map((t) => [X, y + h * 0.985 - l * t, Z]), (t) => r * (0.13 + 0.13 * t) * (t > 0.95 ? 0.2 : 1), (t) => (burn ? 0.95 - 0.5 * t * l / h : 0.15), 5); }
    if (burn) flame(x + lean, y + h + 0.05 + r * 0.25, z, fire * min(2.6, 0.5 + r * 5));
  };
  // what has run out over the floor: long tongues from one middle. to: which way most of it went
  const spill = (x, y, z, k = 1) => c.spill(x, z, k * 0.75, y - c.base);
  // Over an edge: a skin on top, a curtain, and the spikes it ends in. (x, z) lies on the edge, n points outwards. spikes: [where, how long, how thick]
  const run = (x, y, z, n, W, spikes, { deep = 0.35, out = 0.1, h = 0.1, skin = 0.05, wide = 0.16, join = 0.34, cap = 0.6 } = {}) => {
    if (join > 0.5) { const l = max(...spikes.map((q) => q[1])); for (let i = 0, m = round(W * 4); i < m; i++) { const a = R(-0.46, 0.46) * W; spikes = [...spikes, [a, l * R(0.1, 0.34), R(0.024, 0.045)]]; } }
    const t = [n[1], -n[0]], seed = R(TAU), wave = (u) => 0.03 * sin(u * 7 + seed) + 0.02 * sin(u * 17 + seed * 2), long = (u) => { let q = 0.05 + 0.03 * sin(u * 9 + seed); for (const [a, l] of spikes) q = max(q, min(l * join, cap) * exp(-(((u - a) / wide) ** 2)) + 0.05); return q; }, side = (u) => sqrt(max(0, 1 - ((2 * u) / W) ** 4));
    const m = max(10, round(W / (join > 0.5 ? 0.03 : 0.075))); grid(7, m, (_, s, i) => { const u = (s - 0.5) * W, l = long(u) * side(u), B = 0.05 * sin(u * 13 + seed) + 0.03 * sin(u * 29 + seed) + (join > 0.5 && i > 3 ? 0.045 * sin(u * 47 + seed * 3) + 0.03 * sin(u * 83) : 0), q = [[-deep * side(u) * (0.8 + B * 3), 0.0], [-deep * 0.5, skin], [out * 0.3, skin], [out * 0.8, skin * 0.2], [out + B * 0.7, -l * 0.3], [out * 0.92 + B * 0.7, -l * 0.7], [out * 0.7 + B * 0.4, -l], [out * 0.3, -l * 0.92]][i]; return [x + t[0] * u + n[0] * (q[0] + (i < 2 ? wave(u) * 3 : 0)), y + q[1] + (i > 0 && i < 4 ? wave(u) : 0), z + t[1] * u + n[1] * (q[0] + (i < 2 ? wave(u) * 3 : 0)), h * (i < 3 ? 1.5 : 1)]; });
    for (const [a, l, r = 0.06] of spikes) { const b = R(-0.05, 0.05), Q = Array.from({ length: 8 }, (_, i) => { const k = i / 7, d = out * 0.72 + 0.02 * sin(k * 7 + a * 9); return [x + t[0] * (a + b * k) + n[0] * d, y - 0.03 - l * k, z + t[1] * (a + b * k) + n[1] * d]; }); strand(Q, (k) => r * (join > 0.5 ? 0.74 : 1) * (1.35 * (1 - k) ** 0.8 + (join > 0.5 && k < 0.99 ? 0.3 : 0.14) + 0.1 * sin(k * 11 + a * 5) * (1 - k)), h, 7); }
  };
  return { R, grid, strand, candle, spill, run, flame, mesh() { if (!P.length) return; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('heat', new T.Float32BufferAttribute(K, 1)); g.setIndex(I); g.computeVertexNormals(); const m = new T.Mesh(g, waxen()); m.name = 'wax'; m.castShadow = true; c.w.g.add(m); } };
}

// a crown of candles on four chains. angles: where its candles stand, from the front to the right
export const links = (S, a, b, sag, k, tone = [0.5, 0.36, 0.22]) => S.part('chain', (of) => { S.fit?.hung.push({ what: 'chain', of, p: b }); const L = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) + sag, n = max(2, round(L / (k * 1.5))), g = new T.TorusGeometry(k * 0.5, k * 0.14, 5, 9).scale(0.7, 1.25, 1), up = new T.Vector3(0, 1, 0), at = (t) => new T.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t); for (let i = 0; i < n; i++) { const p = at((i + 0.5) / n), d = at((i + 1) / n).sub(at(i / n)).normalize(), q = g.clone(); q.rotateY(i % 2 ? H : 0.3); q.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, d)); S.add(q, [p.x, p.y, p.z], { tone, size: 1 }); } });
export function crown(c, S, X, [x, y, z], R, cap, up, { at = [-1.5, -0.72, 0.18, 0.98, 1.42, 2.45, 3.19, 3.9], k = 1, cone = false, main = 0.32, thin = 0.17, turn = 0.4, arms = 4 } = {}) {
  const I = cone ? [0.46, 0.32, 0.21] : [0.27, 0.2, 0.145], t = (cone ? 0.4 : 0.46) * k, W = (cone ? 0.6 : 0.09) * k; S.add(turned([[R - W * 0.35, 0.02 * k], [R, 0], [R + 0.05 * k, 0.05 * k], [R, 0.1 * k], [R, t - 0.08 * k], [R + 0.05 * k, t - 0.04 * k], [R, t], [R - 0.1 * k, t], [R - 0.12 * k, 0.05 * k]], 44), [x, y, z], { tone: I, jit: 0, size: 1.5 }); if (!cone) S.add(new T.CylinderGeometry(R - 0.14 * k, R - 0.14 * k, t, 44, 1, true).scale(-1, 1, 1), [x, y + t / 2, z], { tone: [0.27, 0.185, 0.09], glow: true, jit: 0 }); S.add(new T.RingGeometry(R - W, R, 44).rotateX(H), [x, y, z], { tone: cone ? [0.6, 0.4, 0.22] : [0.42, 0.29, 0.17], jit: 0 });
  if (cone) S.add(turned([[0, -0.62 * k], [0.09 * k, -0.52 * k], [0.03 * k, -0.42 * k], [0.13 * k, -0.34 * k], [R * 0.4, -0.2 * k], [R - 0.03, 0]], 24), [x, y, z], { tone: [0.36, 0.26, 0.17], jit: 0 });
  else for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3; S.add(new T.SphereGeometry(0.05 * k, 6, 5), [x + sin(a) * R, y + t * 0.5, z + cos(a) * R], { tone: BRONZE }); }
  for (const a of at) { const q = R + (cone ? -0.08 : 0.08) * k, X0 = x + sin(a) * q, Z0 = z + cos(a) * q; S.add(turned([[0, -0.58], [0.04, -0.5], [0.025, -0.4], [0.06, -0.34], [0.085, 0.3], [0.13, 0.36], [0.3, 0.42], [0.31, 0.46], [0, 0.47]].map(([r, h]) => [r * k * (cone ? 0.7 : 1), cone ? h * 0.4 + 0.1 : h * k]), 10), [X0, y, Z0], { tone: I }); X.candle(X0, y + (cone ? 0.2 : 0.46) * k, Z0, (cone ? 0.1 : 0.138) * k, (cone ? 0.24 : X.R(0.4, 0.68)) * k, { flow: !cone, cool: 0.6 }); }
  S.add(turned((cone ? [[0, 0], [0.32, 0], [0.38, 0.05], [0.38, 0.25], [0.33, 0.3], [0.1, 0.34], [0, 0.38]] : [[0.3, 0.02], [0.38, 0], [0.4, 0.03], [0.4, 0.3], [0.38, 0.34], [0.06, 0.36], [0, 0.36]]).map(([r, h]) => [r * k * (cone ? 0.55 : 1), h * k]), 18), [x, cap, z], { tone: cone ? [0.3, 0.22, 0.15] : [0.36, 0.26, 0.17] });
  for (let i = 0; i < arms; i++) { const a = turn + (i / arms) * TAU; links(S, [x + sin(a) * R * 0.97, y + t, z + cos(a) * R * 0.97], [x + sin(a) * 0.28 * k, cap, z + cos(a) * 0.28 * k], 0, thin, cone ? [0.42, 0.29, 0.18] : [0.6, 0.4, 0.24]); } links(S, [x, cap + 0.36 * k, z], [x, up, z], 0, main, [0.24, 0.19, 0.15]);
}

// a bank of wax with candles standing in it
export function bank(X, x, y, z, w, d, h, n, { yaw = 0, size = 0.16 } = {}) {
  const R = X.R, sd = R(TAU), p = (a, b) => [x + cos(yaw) * a + sin(yaw) * b, z - sin(yaw) * a + cos(yaw) * b], up = (q) => (1 - q * q) ** 0.7; X.grid(9, 54, (t, u) => { const a = u * TAU, k = t * (1 + 0.13 * sin(a * 3 + sd) * t + 0.07 * sin(a * 8 + sd) + 0.05 * sin(a * 19 + sd)), [X0, Z0] = p((sin(a) * k * w) / 2, (cos(a) * k * d) / 2); return [X0, y + h * (0.86 * up(min(1, t)) + 0.14 * (1 - t) ** 2) * (0.84 + 0.12 * sin(a * 4 + sd) + 0.1 * sin(a * 11 + t * 9)) + 0.02, Z0, 0.32 - 0.12 * t + 0.08 * sin(a * 11)]; });
  for (let i = 0; i < n; i++) { const a = R(TAU), t = sqrt(R()) * 0.86, [X0, Z0] = p((sin(a) * t * w) / 2, (cos(a) * t * d) / 2); X.candle(X0, y + h * up(t) * 0.92 - 0.05, Z0, size * R(0.7, 1.25), size * R(2, 6.5), { flow: R() < 0.4, on: 'wax' }); }
}
