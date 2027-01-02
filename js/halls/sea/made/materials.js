// What the Silent Sea is made of: a crust of salt, weathered planks, rusted iron, wet stone, nacre and torn sailcloth. Each picture is
// painted once, nearly white, and shared by all twelve levels; the colour itself comes from the vertices. Lengths are in metres.
import { T, TAU, rng, pbr } from '../../../gfx.js';
import { paint, stone } from '../../../terrace_parts.js';
import { seeThrough } from '../../../props.js';
import { EVEN } from '../../../fxkit.js';
import { own } from '../../stone.js';
import { glowing } from '../../choir/light.js';
import { S } from '../kit.js';

const { sin, cos, min, max, hypot, abs, floor, round, PI } = Math;

const wrap = (c, W, x, y, r, f) => { for (const u of [-W, 0, W]) for (const v of [-W, 0, W]) if (x + u + r > 0 && x + u - r < W && y + v + r > 0 && y + v - r < W) { c.save(); c.translate(u, v); f(); c.restore(); } };
const haze = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
const speck = (c, R, W, n, dark, light, k = 1) => { for (let i = 0; i < n; i++) { c.fillStyle = R() < 0.6 ? `rgba(${dark},${R(0.05, 0.22) * k})` : `rgba(${light},${R(0.05, 0.2) * k})`; c.fillRect(R(W), R(W), R(1, 3), R(1, 3)); } };
const cut = (P, u, v, t) => { const Q = []; let a = P.at(-1), A = a[0] * u + a[1] * v - t; for (const b of P) { const B = b[0] * u + b[1] * v - t; if ((A > 0) !== (B > 0)) { const k = A / (A - B); Q.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); } if (B <= 0) Q.push(b); a = b; A = B; } return Q; };

/* ---------- the salt pan ---------- */
export const PAN = 24; // metres of crust in one picture
// A pan dries in plates, and the brine that comes up between them leaves a white rim. The plates are not of one size, and most are cracked again inside
function crust() {
  const W = 2048, n = 9, c = paint(W), R = rng(9127), D = W / n, site = (i, j) => { const r = rng((((i % n) + n) % n) * 131 + (((j % n) + n) % n) * 17 + 5); return [(i + 0.1 + 0.8 * r()) * D, (j + 0.1 + 0.8 * r()) * D, r()]; };
  c.fillStyle = '#e0dcd2'; c.fillRect(0, 0, W, W);
  for (let i = 0; i < 260; i++) { const x = R(W), y = R(W), r = R(40, 260), t = R(), col = t < 0.42 ? '146,124,98' : t < 0.6 ? '120,122,116' : '244,243,236', a = R(0.05, 0.2); wrap(c, W, x, y, r, () => haze(c, x, y, r, col, a)); }
  const wobble = (a, b, r, amp) => { const L = hypot(b[0] - a[0], b[1] - a[1]), k = max(2, round(L / 11)), P = []; for (let i = 0; i <= k; i++) { const t = i / k, w = i && i < k ? r(-amp, amp) : 0; P.push([a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / L) * w, a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / L) * w]); } return P; };
  const line = (P, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.stroke(); };
  c.lineCap = c.lineJoin = 'round';
  const edges = new Map();
  for (let i = -1; i <= n; i++) for (let j = -1; j <= n; j++) {
    const [x, y, s] = site(i, j); let P = [[x - 2 * D, y - 2 * D], [x + 2 * D, y - 2 * D], [x + 2 * D, y + 2 * D], [x - 2 * D, y + 2 * D]];
    for (let a = i - 2; a <= i + 2; a++) for (let b = j - 2; b <= j + 2; b++) if (a !== i || b !== j) { const [u, v] = site(a, b); P = cut(P, u - x, v - y, (u * u + v * v - x * x - y * y) / 2); }
    // the plate itself: a little dished, and no two of one white
    c.beginPath(); P.forEach((p) => c.lineTo(...p)); c.closePath(); c.fillStyle = s < 0.3 ? `rgba(128,122,110,${0.12 + 0.5 * s})` : `rgba(255,255,250,${0.45 * (s - 0.3)})`; c.fill();
    c.save(); c.clip(); const q = rng(((((i % n) + n) % n) * 57 + (((j % n) + n) % n)) * 7 + 1); for (let k = 0; k < 3 + s * 4; k++) { const a = q(TAU), e = [x + cos(a) * D, y + sin(a) * D], m = [x + q(-0.3, 0.3) * D, y + q(-0.3, 0.3) * D]; const L = wobble(m, e, q, 5); line(L, q(0.8, 1.9), `rgba(120,102,80,${q(0.2, 0.55)})`); line(L.map(([u, v]) => [u + 2, v + 2]), 1.5, 'rgba(255,255,250,.4)'); } c.restore();
    P.forEach((p, k) => { const r = P[(k + 1) % P.length], mx = ((((p[0] + r[0]) / 2) % W) + W) % W, my = ((((p[1] + r[1]) / 2) % W) + W) % W, key = round(mx / 3) + '/' + round(my / 3); if (hypot(p[0] - r[0], p[1] - r[1]) > 6) { if (!edges.has(key)) edges.set(key, []); edges.get(key).push([p, r]); } });
  }
  // every rim is raised salt, broken along the middle by the crack it came out of
  let k = 0; for (const list of edges.values()) { k++; for (const [a, b] of list) { const up = a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]), A = up ? a : b, B = up ? b : a, r = rng(k * 13 + 3), P = wobble(A, B, rng(k * 13 + 4), 9), w = r(6, 17) * (r() < 0.45 ? 0.35 : 1); line(P, w + 26, 'rgba(132,112,86,.07)'); line(P.map(([u, v]) => [u + 2.5, v + 3.5]), w, 'rgba(120,106,88,.2)'); line(P, w, 'rgba(244,242,234,.3)'); line(P, w * 0.55, 'rgba(255,255,253,.36)'); for (let q = 0; q < 4; q++) { const [x, y] = P[(r() * P.length) | 0]; c.fillStyle = 'rgba(255,255,253,.3)'; c.beginPath(); c.ellipse(x + r(-9, 9), y + r(-9, 9), r(5, 17), r(4, 11), r(TAU), 0, TAU); c.fill(); } if (r() < 0.94) line(P, r(1.6, 5), `rgba(74,60,46,${r(0.5, 0.9)})`); } }
  // crystals, grit and a few pebbles
  speck(c, R, W, 110000, '120,104,84', '255,255,252', 0.8); for (let i = 0; i < 700; i++) { const x = R(W), y = R(W), r = R(0.8, 3.2) * (R() < 0.12 ? 1.8 : 1), v = R(120, 205); c.fillStyle = 'rgba(90,78,64,.3)'; c.beginPath(); c.arc(x + 1.2, y + 1.4, r, 0, TAU); c.fill(); c.fillStyle = `rgb(${v},${v * 0.96 | 0},${v * 0.89 | 0})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  return c;
}
/* ---------- wood, its grain along u ---------- */
function grain() {
  const W = 1024, c = paint(W), R = rng(7207); c.fillStyle = '#c4c0ba'; c.fillRect(0, 0, W, W);
  for (let i = 0; i < 60; i++) { const y = R(W), h = R(20, 90), col = R() < 0.55 ? '92,84,78' : '244,240,232', a = R(0.05, 0.18); for (const v of [-W, 0, W]) { const g = c.createLinearGradient(0, y + v - h, 0, y + v + h); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.5, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(0, y + v - h, W, 2 * h); } }
  const run = (y, amp, w, col, x0 = 0, l = W) => { const p = R(TAU), k = round(R(1, 3)), q = R(TAU); for (const v of [-W, 0, W]) for (const u of x0 + l > W ? [0, -W] : [0]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = x0; x <= x0 + l; x += 16) c.lineTo(x + u, y + v + sin((x / W) * TAU * k + p) * amp + sin((x / W) * TAU * 5 + q) * amp * 0.25); c.stroke(); } };
  for (let i = 0; i < 520; i++) run(R(W), R(1, 7), R(0.6, 2.4), R() < 0.68 ? `rgba(58,48,42,${R(0.06, 0.32)})` : `rgba(255,250,240,${R(0.06, 0.26)})`);
  for (let i = 0; i < 90; i++) run(R(W), R(1, 4), R(1.4, 3.8), `rgba(28,22,20,${R(0.3, 0.8)})`, R(W), R(80, 420)); // drying cracks
  for (let i = 0; i < 20; i++) { const x = R(W), y = R(W), r = R(7, 17); wrap(c, W, x, y, 70, () => { for (let j = 5; j > 0; j--) { c.strokeStyle = `rgba(38,28,24,${0.34 - j * 0.045})`; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, r * (0.6 + j * 0.62), r * (0.36 + j * 0.27), 0, 0, TAU); c.stroke(); } haze(c, x, y, r, '24,16,14', 0.8); }); }
  for (let i = 0; i < 70; i++) { const x = R(W), y = R(W), r = R(16, 80), a = R(0.08, 0.34); wrap(c, W, x, y, r, () => haze(c, x, y, r, '246,246,240', a)); } // salt that has dried on it
  speck(c, R, W, 30000, '34,28,26', '255,252,246'); return c;
}
/* ---------- iron: scale, pits, and rust that comes through in sheets ---------- */
function rusted() {
  const W = 1024, c = paint(W), R = rng(3361); c.fillStyle = '#a6a8aa'; c.fillRect(0, 0, W, W);
  for (let i = 0; i < 800; i++) { const x = R(W), y = R(W), r = R(12, 120), t = R(), col = t < 0.4 ? '176,98,48' : t < 0.62 ? '126,62,34' : t < 0.82 ? '62,64,70' : '214,216,216', a = R(0.1, 0.42); wrap(c, W, x, y, r, () => haze(c, x, y, r, col, a)); }
  for (let i = 0; i < 1500; i++) { const x = R(W), y = R(W), r = R(2, 11), col = R() < 0.6 ? '196,112,54' : '84,46,30', a = R(0.2, 0.6); wrap(c, W, x, y, r, () => haze(c, x, y, r, col, a)); }
  for (let i = 0; i < 2600; i++) { const x = R(W), y = R(W), r = R(0.8, 3.4); c.fillStyle = `rgba(34,24,20,${R(0.3, 0.75)})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(240,226,206,.25)'; c.beginPath(); c.arc(x + 1, y + 1.4, r * 0.7, 0, TAU); c.fill(); }
  for (let i = 0; i < 110; i++) { const x = R(W), y = R(W), l = R(40, 260), w = R(3, 14), g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, `rgba(170,84,34,${R(0.15, 0.45)})`); g.addColorStop(1, 'rgba(170,84,34,0)'); c.fillStyle = g; for (const v of [0, -W]) c.fillRect(x, y + v, w, l); }
  speck(c, R, W, 26000, '30,24,22', '255,240,220'); return c;
}
/* ---------- stone: dressed, but long in the sea ---------- */
function seaStone() {
  const W = 1024, c = paint(W), R = rng(5519); c.fillStyle = '#b9bcbb'; c.fillRect(0, 0, W, W);
  for (let i = 0; i < 260; i++) { const x = R(W), y = R(W), r = R(16, 150), t = R(), col = t < 0.45 ? '62,70,72' : t < 0.58 ? '96,92,72' : '244,244,238', a = R(0.03, 0.12); wrap(c, W, x, y, r, () => haze(c, x, y, r, col, a)); }
  for (let i = 0; i < 60; i++) { let x = R(W), y = R(W), a = R(TAU); c.strokeStyle = `rgba(34,38,40,${R(0.2, 0.6)})`; c.lineWidth = R(0.8, 2.4); c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 14; j++) { a += R(-0.7, 0.7); c.lineTo((x += cos(a) * 16), (y += sin(a) * 16)); } c.stroke(); }
  for (let i = 0; i < 1800; i++) { const x = R(W), y = R(W), r = R(1, 5); haze(c, x, y, r * 1.6, '28,32,34', R(0.1, 0.34)); }
  for (let i = 0; i < 130; i++) { const x = R(W), y = R(W), r = R(6, 34), a = R(0.05, 0.18); wrap(c, W, x, y, r, () => haze(c, x, y, r, '250,250,244', a)); }
  speck(c, R, W, 60000, '34,38,40', '252,252,246'); return c;
}
function hide() { const W = 512, c = paint(W), R = rng(421); c.fillStyle = '#d6d4d0'; c.fillRect(0, 0, W, W); for (let i = 0; i < 180; i++) { const x = R(W), y = R(W), r = R(8, 80), a = R(0.06, 0.3), t = R(), col = t < 0.35 ? '58,92,82' : t < 0.7 ? '66,50,34' : '255,250,236'; wrap(c, W, x, y, r, () => haze(c, x, y, r, col, a)); } for (let i = 0; i < 1300; i++) { c.fillStyle = `rgba(30,24,18,${R(0.15, 0.5)})`; c.beginPath(); c.arc(R(W), R(W), R(0.5, 2.6), 0, TAU); c.fill(); } speck(c, R, W, 9000, '40,30,20', '255,250,236'); return c; }
// growth lines of a shell across v, faint ribs along it
function shellSkin() { const W = 512, c = paint(W), R = rng(77); c.fillStyle = '#e8e4e0'; c.fillRect(0, 0, W, W); for (let i = 0; i < 90; i++) { const x = R(W), y = R(W), r = R(30, 130), a = R(0.05, 0.2); wrap(c, W, x, y, r, () => haze(c, x, y, r, R() < 0.5 ? '176,152,146' : '255,255,252', a)); } for (let i = 0; i < 26; i++) { const y = R(W), p = R(TAU); for (const v of [-W, 0, W]) { c.strokeStyle = 'rgba(140,122,116,.13)'; c.lineWidth = R(1, 3); c.beginPath(); for (let x = 0; x <= W; x += 16) c.lineTo(x, y + v + sin((x / W) * TAU + p) * 16); c.stroke(); } } speck(c, R, W, 9000, '120,100,96', '255,255,255'); return c; }
function twist() { const W = 128, c = paint(W); c.fillStyle = '#6d675f'; c.fillRect(0, 0, W, W); for (let i = -4; i < 8; i++) { const x = (i * W) / 4; c.lineWidth = 23; c.strokeStyle = '#d8d2c6'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + W, W); c.stroke(); for (const d of [-7, -2, 4, 8]) { c.lineWidth = 1.6; c.strokeStyle = 'rgba(60,52,44,.5)'; c.beginPath(); c.moveTo(x + d, 0); c.lineTo(x + W + d, W); c.stroke(); } } return c; }
// three and a half metres of sail: seams between the cloths, mildew, and holes that let the sky through
function canvas() {
  const W = 1024, q = document.createElement('canvas'); q.width = q.height = W; const c = q.getContext('2d', { willReadFrequently: true }), R = rng(2207); c.fillStyle = '#c9c4b8'; c.fillRect(0, 0, W, W);
  for (let i = 0; i < 200; i++) { const x = R(W), y = R(W), r = R(20, 150), a = R(0.05, 0.22), col = R() < 0.7 ? '84,80,74' : '244,240,226'; wrap(c, W, x, y, r, () => haze(c, x, y, r, col, a)); }
  for (let i = 0; i < 6; i++) { const x = (i * W) / 6; c.fillStyle = 'rgba(60,54,48,.55)'; c.fillRect(x, 0, 3, W); c.fillStyle = 'rgba(255,250,238,.3)'; c.fillRect(x + 4, 0, 10, W); } for (let y = 0; y < W; y += 4) { c.fillStyle = `rgba(60,54,48,${R(0.02, 0.08)})`; c.fillRect(0, y, W, 1); }
  for (let i = 0; i < 70; i++) { const x = R(W), y = R(W), l = R(60, 400), g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, 'rgba(60,56,50,.3)'); g.addColorStop(1, 'rgba(60,56,50,0)'); c.fillStyle = g; c.fillRect(x, y, R(2, 14), l); }
  c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9; i++) { const x = R(W), y = R(W), s = R(12, 46), P = Array.from({ length: 9 }, (_, j) => { const a = (j / 9) * TAU, r = s * R(0.35, 1); return [x + cos(a) * r * 0.5, y + sin(a) * r * 1.5]; }); c.beginPath(); P.forEach((p) => c.lineTo(...p)); c.fill(); } return q;
}

/* ---------- the materials ---------- */
// How the sea has marked whatever stands in it: black and slick below the tide, blue just over it, a white line of salt where it dries
const TIDE = `{ float ty=vSea.y+.3*(texture2D(tideN,vSea.xz*.13+vSea.y*.05).r-.5), wet=smoothstep(.62,.05,ty), up=clamp(vSeaN.y,0.,1.), hold=TIDAL*(1.-.8*up);
  diffuseColor.rgb*=mix(vec3(1.),vec3(.32,.35,.42),wet*hold); diffuseColor.rgb+=vec3(.006,.014,.036)*wet*smoothstep(-.3,.35,ty)*hold;
  float dry=smoothstep(.35,.85,ty)*smoothstep(1.7,.95,ty); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.49,.45),dry*hold*.26*smoothstep(.3,.75,texture2D(tideN,vSea.xz*.9+vSea.y*vec2(1.3,.9)).g));
  float lum=dot(diffuseColor.rgb,vec3(.33))/max(.02,dot(vColor,vec3(.33))), blown=(DUST>.0?smoothstep(.34,.6,texture2D(tideN,vSea.xz*.029+.17).r*.72+texture2D(tideN,vSea.xz*.09+.3).g*.2+texture2D(tideN,vSea.xz*.71).r*.09+(lum-.7)*.5+DUST*.45):smoothstep(.47,.72,texture2D(tideN,vSea.xz*.037+.17).r*.55+texture2D(tideN,vSea.xz*.17+.3).g*.3+(lum-.7)*.32+.07))*smoothstep(.55,.9,vSeaN.y); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.615,.585)*(.62+.45*lum),min(1.,blown*SALTY));
  slick=wet*hold; }`;
// Rain collects on the upward faces of the ship's planks far above
// the high tide. The broad patches cross joints, then break up in
// the direction of the wood grain. No second surface over the deck.
const RAIN = `
  #ifdef USE_MAP
  {
    float squall=texture2D(tideN, vSea.xz*vec2(.026,.041)).g*.63
        +texture2D(tideN, vSea.xz*.107+.61).b*.24
        +texture2D(tideN, vMapUv*vec2(.14,1.4)).r*.13;
    float damp=smoothstep(.435,.64,squall)*smoothstep(.64,.97,vSeaN.y);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.72,.78,.84),damp);
    slick=max(slick,.78*damp);
  }
  #endif
`;
const open = (m, key, { share = 1, tide = 0, salt = 0, dust = 0, more } = {}) => {
  const before = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    before.call(m, s, r); seeThrough(s); s.vertexShader = s.vertexShader.replace('vTall=(modelMatrix*stands).y-hole.z;', key === 'crust' || key === 'stain' ? 'vTall=-1.;' : 'vTall=(modelMatrix*stands).y-hole.z-1.3;'); /* the ground itself is never cut open, however it rises, nor what is lower than his chest */ s.fragmentShader = s.fragmentShader.replace('if(hideAt(vHp,-vViewPosition,vTall)>', 'if(smoothstep(.3,.6,hideAt(vHp,-vViewPosition,vTall))>'); glowing(s, share);
    s.uniforms.tideN = EVEN;
    s.vertexShader = 'varying vec3 vSea, vSeaN;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vSea=(modelMatrix*vec4(transformed,1.)).xyz; vSeaN=normalize(mat3(modelMatrix)*objectNormal);');
    s.fragmentShader = `varying vec3 vSea, vSeaN; uniform sampler2D tideN;\n#define TIDAL ${tide.toFixed(2)}\n#define SALTY ${salt.toFixed(2)}\n#define DUST ${dust.toFixed(3)}\nfloat slick=0., still=0.;\n` + s.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (tide ? TIDE : '') + (key === 'wood' ? RAIN : ''))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.26,slick*.75);');
    more?.(s);
  };
  m.customProgramCacheKey = () => 'silent sea ' + key; m.name = 'Sea ' + key; return own(m);
};
const painted = (c, size, bump, kind) => { const m = stone(c, bump); for (const t of [m.map, m.normalMap]) t.repeat.setScalar(1 / size); own(m.map); own(m.normalMap); const n = pbr({ map: m.map, normalMap: m.normalMap }, kind); m.dispose(); return n; };
// The crust is seen forty metres at a time. A second copy of it, larger and turned, comes and goes so that no plate is met twice
const PLATES = (s) => {
  s.fragmentShader = s.fragmentShader
    .replace('#include <map_fragment>', `{ vec4 a=texture2D(map,vMapUv), b=texture2D(map,mat2(.8,.6,-.6,.8)*vMapUv*.71+.37); float n=texture2D(tideN,vSea.xz*.021).r*.65+texture2D(tideN,vSea.xz*.067+.4).g*.35; float k=smoothstep(.44,.56,n);
      // over most of the pan fresh salt has drifted into the cracks; they show where the wind has cleaned it
      vec4 soft=mix(textureLod(map,vMapUv,6.),textureLod(map,mat2(.8,.6,-.6,.8)*vMapUv*.71+.37,6.),k); float bare=texture2D(tideN,vSea.xz*.028+.61).g*.6+texture2D(tideN,vSea.xz*.09+.15).b*.4; still=smoothstep(.58,.46,bare)*.74; vec4 plate=mix(a,b,k); plate.rgb=mix(plate.rgb,soft.rgb*(1.+.35*(max(plate.r,soft.r*.8)-soft.r)),still); diffuseColor*=plate;
      float sandy=smoothstep(.47,.68,texture2D(tideN,vSea.xz*.017+.83).r*.6+texture2D(tideN,vSea.xz*.061+.3).g*.4); diffuseColor.rgb*=mix(vec3(1.),vec3(.86,.78,.64),sandy*.62);
      float damp=smoothstep(.5,.7,texture2D(tideN,vSea.xz*.037+.21).b*.6+texture2D(tideN,vSea.xz*.12).r*.4)*(1.-smoothstep(.5,.95,dot(diffuseColor.rgb,vec3(.33)))*.55); diffuseColor.rgb*=mix(vec3(1.),vec3(.6,.59,.52),damp*.72); slick=damp*.5; }`)
    .replace('#include <normal_fragment_maps>', 'vec3 flatN=normal;\n#include <normal_fragment_maps>\n normal=normalize(mix(normal,flatN,still*.72));')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.32,slick);');
};
const SHEEN = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 E=normalize(vViewPosition); float f=dot(normal,E); vec3 hue=.5+.5*cos(6.2832*(vec3(0.,.33,.67)+f*1.35+vSea.y*.09+vSea.x*.045+.35*texture2D(tideN,vSea.xz*.08+vSea.y*.06).r)); vec3 shell=mix(vec3(1.),vec3(1.22,.86,.98)*(1.-hue.g*.35)+vec3(0.,.34,.26)*hue.g,.62); outgoingLight*=shell; outgoingLight+=hue*vec3(.09,.1,.09)*pow(1.-clamp(f,0.,1.),1.6)*vColor.r; }\n#include <opaque_fragment>`); };
// Flagstones the sea still comes over: nearly black, with water lying on them and a lace of gold left behind
const LACE = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  { float a=texture2D(tideN,vSea.xz*.031+.13).r*.62+texture2D(tideN,vSea.xz*.093+.5).g*.38, b=texture2D(tideN,mat2(.8,.6,-.6,.8)*vSea.xz*.23+a*.7).r, e=texture2D(tideN,vSea.zx*.71+b*.5).g, web=smoothstep(.42,.62,b*.55+e*.45), here=smoothstep(.55,.74,a), w=a+.02*(texture2D(tideN,vSea.xz*.6).r-.5)+.05*(texture2D(tideN,vSea.xz*.27).b-.5), wetm=smoothstep(.45,.37,w)*smoothstep(.6,.95,vSeaN.y), pool=smoothstep(.362,.348,w)*smoothstep(.6,.95,vSeaN.y); still=pool; float foam=here*web;
    diffuseColor.rgb=mix(diffuseColor.rgb*mix(1.,.62,wetm)*mix(vec3(1.),vec3(.5,.57,.56),pool),vec3(.42,.29,.11),min(.12,foam*.24)); roughnessFactor=mix(mix(mix(.42,.24,wetm),.1,pool),.8,min(1.,foam*1.3)); }`).replace('#include <normal_fragment_maps>', 'vec3 flatN=normal;\n#include <normal_fragment_maps>\n normal=normalize(mix(normal,flatN,still*.97));').replace('#include <opaque_fragment>', 'outgoingLight+=still*vec3(.06,.075,.077)*(.3+pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.)*1.4);\n#include <opaque_fragment>'); };
const MAKE = {
  slate: () => { const m = painted(seaStone(), 3.4, 1.1, 'inlay'); m.roughness = 0.4; m.envMapIntensity = 1.5; return open(m, 'slate', { share: 1.7, more: LACE }); },
  dusted: () => { const m = painted(seaStone(), 3.4, 1.0, 'inlay'); m.roughness = 0.75; return open(m, 'dusted', { share: 1.4, tide: 0.5, salt: 1.25, dust: 0.15 }); },
  // the back of a shell: ridged, dull and pale
  husk: () => { const m = painted(shellSkin(), 2.4, 1.3, 'inlay'); m.roughness = 0.88; return open(m, 'husk', { share: 1.2 }); },
  // what the sea leaves on stone and along its edge: a net of thin gold threads round bubbles of every size. A vertex's red says how much of it is there
  froth: () => {
    const W = 512, q = document.createElement('canvas'); q.width = q.height = W; const c = q.getContext('2d'), D = c.createImageData(W, W), nets = [7, 17].map((n, s) => ({ n, P: Array.from({ length: n * n }, (_, i) => { const r = rng(i * 91 + s * 7 + 3); return [r(), r()]; }) }));
    const net = ({ n, P }, x, y) => { const X = (x / W) * n, Y = (y / W) * n, i = floor(X), j = floor(Y); let a = 9, b = 9; for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { const p = P[((i + u + n) % n) * n + ((j + v + n) % n)], d = hypot(i + u + p[0] - X, j + v + p[1] - Y); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; };
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const X = (x / W) * TAU, Y = (y / W) * TAU, w = 15 * sin(Y * 3 + 2 * sin(X * 2)) + 7 * sin(X * 7 + 3 * sin(Y * 5)), v = 14 * sin(X * 3 + 2 * sin(Y * 2 + 1)) + 6 * sin(Y * 8 + 2 * sin(X * 6)), g = 0.5 + 0.5 * sin(X * 2 + 3 * sin(Y + 1)) * sin(Y * 3 + 2 * sin(X * 2)), k = max(0, 1 - net(nets[0], (x + w + W) % W, (y + v + W) % W) * (4 + 9 * g)), l = max(0, 1 - net(nets[1], (x + v + W) % W, (y + w + W) % W) * (2.6 + 3 * g)), o = (y * W + x) * 4; D.data[o] = 226; D.data[o + 1] = 235; D.data[o + 2] = 233; D.data[o + 3] = min(255, 255 * (0.62 * k ** 1.2 + 0.62 * l * (0.25 + 0.9 * (1 - g)))); }
    c.putImageData(D, 0, 0); const t = new T.CanvasTexture(q); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8;
    const m = new T.MeshBasicMaterial({ map: own(t), color: 0x94702f, vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide }); m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.a=smoothstep(.95-vColor.r,1.5-vColor.r,diffuseColor.a)*min(1.,vColor.r*1.6);'); }; m.customProgramCacheKey = () => 'sea froth'; m.name = 'Sea froth'; return own(m);
  },
  // four stains side by side: a bleeding one, a soft one, crumbs, and the two tracks of a cart. A vertex says what colour
  stain: () => {
    const q = document.createElement('canvas'); q.width = 1024; q.height = 256; const c = q.getContext('2d'), D = c.createImageData(1024, 256), g = [5, 11, 27, 60].map((n, s) => ({ n, v: Array.from({ length: n * n }, (_, i) => rng(i * 37 + s * 11 + 5)()) })), at = ({ n, v }, x, y) => { const X = x * n, Y = y * n, i = floor(X), j = floor(Y), u = (X - i) ** 2 * (3 - 2 * (X - i)), w = (Y - j) ** 2 * (3 - 2 * (Y - j)), V = (a, b) => v[(((b % n) + n) % n) * n + (((a % n) + n) % n)]; return (V(i, j) * (1 - u) + V(i + 1, j) * u) * (1 - w) + (V(i, j + 1) * (1 - u) + V(i + 1, j + 1) * u) * w; };
    for (let y = 0; y < 256; y++) for (let x = 0; x < 1024; x++) { const n = x >> 8, u = (x & 255) / 255, v = y / 255, r = hypot(u - 0.5, v - 0.5) * 2, N = at(g[0], u + n * 0.3, v) * 0.5 + at(g[1], u, v + n * 0.2) * 0.3 + at(g[2], u, v) * 0.2, fine = at(g[3], u, v); let a; if (n === 3) { const t = min(abs(u - 0.2 - 0.03 * sin(v * 9)), abs(u - 0.8 - 0.03 * sin(v * 9 + 0.4))); a = max(0, 1 - t / 0.09) ** 0.8 * min(1, 6 * v, 6 * (1 - v)) * max(0, min(1, (N - 0.3) * 4)) * 0.75; } else { a = max(0, min(1, (N * 2.1 - 0.28 - r * 0.85) * (n === 1 ? 2.2 : 5))) * max(0, min(1, (1 - r) * 5)) * (n === 1 ? 0.62 : 0.45 + 0.5 * fine); } const o = (y * 1024 + x) * 4; D.data[o] = D.data[o + 1] = D.data[o + 2] = 200 + 55 * fine; D.data[o + 3] = 255 * a; }
    c.putImageData(D, 0, 0); const t = new T.CanvasTexture(q); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = new T.MeshStandardMaterial({ map: own(t), vertexColors: true, transparent: true, depthWrite: false, roughness: 0.62, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); m.name = 'Sea stain'; return own(m);
  },
  // Water crossing stone is thin enough to show the mortar towards
  // the end of the run. Both noise fields travel down the same chute.
  // The crest breaks where the falling water meets the paving.
  sluice: () => {
    const m=new T.MeshStandardMaterial({
      side:T.DoubleSide, transparent:true, depthWrite:false, roughness:.28
    });
    m.forceSinglePass=true;
    m.name='Sluice';
    m.customProgramCacheKey=()=>'tidal sluice';
    m.onBeforeCompile=s=>{
      s.uniforms.tideN=EVEN;
      s.vertexShader='varying vec2 race;\n'+s.vertexShader
        .replace('#include <begin_vertex>','#include <begin_vertex>\n race=uv;');
      s.fragmentShader='varying vec2 race;uniform sampler2D tideN;\n'+s.fragmentShader
        .replace('#include <color_fragment>',`
          float seaTime=0.;
          #ifdef USE_FOG
            seaTime=fogNear;
          #endif
          float edge=abs(race.x*2.-1.), d=race.y;
          vec2 slide=vec2((race.x-.5)*(1.+.48*d),d);
          float chop=texture2D(tideN,slide*vec2(2.1,1.08)-vec2(.0,.283)*seaTime).r;
          vec2 small=slide*vec2(5.4,3.6)+.34*chop-vec2(.0,.811)*seaTime;
          vec2 noise=texture2D(tideN,small).gb;
          float crest=1.-smoothstep(.06,.27,abs(d-.42+.14*(chop-.5)));
          float ripple=chop*.57+noise.r*.43;
          float foam=smoothstep(.54,.75,ripple+.27*crest);
          float line=1.-smoothstep(.009,.044,abs(noise.g-.54));
          vec3 brine=mix(vec3(.018,.043,.089),vec3(.082,.19,.218),smoothstep(.15,.8,ripple));
          vec3 bubbles=mix(vec3(.47,.65,.65),vec3(.84,.88,.79),noise.g);
          vec3 salt=mix(brine,bubbles,foam);
          diffuseColor.rgb=mix(salt,vec3(.72,.46,.14),line*.41*(1.-foam));
          float flow=d+.21*(.5-ripple)+edge*edge*.13;
          diffuseColor.a=(1.-smoothstep(.58,1.,flow))*(1.-smoothstep(.64,.98,edge))
            *(.80+.2*max(crest,foam));
        `)
        .replace('#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\n roughnessFactor=mix(.20,.67,foam);');
    };
    return own(m);
  },
  // the back of a wave: the same dark blue, with gold thrown up along its crest
  wave: () => { const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, side: T.DoubleSide }); m.onBeforeCompile = (s) => { s.uniforms.tideN = EVEN; s.vertexShader = 'varying vec3 vSea;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vSea=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = 'varying vec3 vSea; uniform sampler2D tideN;\n' + s.fragmentShader.replace('#include <color_fragment>', '{ float n=texture2D(tideN,vSea.xz*.21+vSea.y*.16).r*.5+texture2D(tideN,vSea.zx*.63+vSea.y*.4).g*.5, w=smoothstep(.62,.74,vColor.r+(n-.5)*.9), lace=smoothstep(.56,.66,texture2D(tideN,vSea.xz*.37+vSea.y*.3).r)*.5*smoothstep(.1,.5,vColor.r); diffuseColor.rgb=mix(mix(vec3(.004,.011,.036),vec3(.016,.05,.14),vColor.r),vec3(.62,.4,.13),max(w*.8,lace)); }').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=mix(.55,.9,smoothstep(.3,.6,diffuseColor.r));'); }; m.customProgramCacheKey = () => 'sea wave'; m.name = 'Sea wave'; return own(m); },
  // water falling down a face of stone, in threads that part and join
  fall: () => {
    const W = 256, q = document.createElement('canvas'); q.width = q.height = W; const c = q.getContext('2d'), R = rng(77); for (let i = 0; i < 120; i++) { const x = R(W), w = R(0.6, 3.4), a = R(0.12, 0.7), p = R(TAU), n = floor(R(1, 3)); c.strokeStyle = `rgba(232,241,240,${a})`; c.lineWidth = w; for (const o of [-W, 0, W]) { c.beginPath(); for (let y = 0; y <= W; y += 8) c.lineTo(x + o + 5 * sin((y / W) * TAU * n + p), y); c.stroke(); } }
    const t = new T.CanvasTexture(q); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; const m = new T.MeshBasicMaterial({ map: own(t), color: 0x22335c, vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide }); m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.a*=vColor.r;'); }; m.customProgramCacheKey = () => 'sea fall'; m.name = 'Sea fall'; return own(m);
  },
  // four plumes of spray side by side, each a burst of jets that hang, curl over and come apart in drops
  spray: () => {
    const W = 1024, H = 512, q = document.createElement('canvas'); q.width = W; q.height = H; const c = q.getContext('2d'), R = rng(611);
    for (let n = 0; n < 4; n++) { const X = n * 256 + 128; c.save(); c.beginPath(); c.rect(n * 256 + 3, 0, 250, H); c.clip();
      for (let i = 0; i < 150; i++) { const f = R() ** 1.6; haze(c, X + (R() - 0.5) * 190 * (1 - 0.35 * f), H - 6 - f * 330, R(10, 34) * (1 - 0.5 * f), '236,243,243', R(0.1, 0.4) * (1 - 0.85 * f)); }
      for (let i = 0; i < 46; i++) { const x0 = X + (R() - 0.5) * 130, vx = (x0 - X) * 0.012 + (R() - 0.5) * 1.5, top = H * (0.35 + 0.6 * R()) * (1 - 0.35 * abs(x0 - X) / 65), N = 90, w = R(3, 8), wob = R(9), g = R(0.55, 1); for (let j = 0; j < N; j++) { const t = (j / N) * 1.25, y = H - 4 - top * (2 * t - t * t) * 0.96, x = x0 + vx * 62 * t + 5 * sin(j * 0.13 + wob), a = (1 - t / 1.3) ** 0.8; haze(c, x + (R() - 0.5) * 7 * t, y, w * (0.7 + 0.8 * t) * (0.5 + 0.6 * R()), '246,251,251', 0.5 * a * a * g); for (let d2 = 0; d2 < 2; d2++) { c.fillStyle = `rgba(250,253,253,${0.85 * a + 0.1})`; const d = R(0.7, 2.6); c.beginPath(); c.ellipse(x + (R() - 0.5) * 34 * t, y + (R() - 0.5) * 26 * t, d * 0.8, d * R(0.8, 1.9), 0, 0, TAU); c.fill(); } } }
      for (let i = 0; i < 420; i++) { const f = R(), d = R(0.6, 1.9); c.fillStyle = `rgba(248,252,252,${R(0.25, 0.85)})`; c.beginPath(); c.arc(X + (R() - 0.5) * 236, H - f * H * 0.97, d, 0, TAU); c.fill(); }
      c.restore(); }
    const t = new T.CanvasTexture(q); t.colorSpace = T.SRGBColorSpace; const m = new T.MeshBasicMaterial({ map: own(t), transparent: true, depthWrite: false, side: T.DoubleSide }); m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n { vec2 u=vMapUv*vec2(26.,5.); float g=.5+.25*sin(u.x+2.*sin(u.y))+.25*sin(u.y*1.3+2.*sin(u.x*.4)); diffuseColor.rgb=mix(mix(vec3(.035,.055,.11),vec3(.16,.205,.29),smoothstep(.0,.8,vMapUv.y)),vec3(.52,.37,.17),smoothstep(.5,.95,g)*.55); diffuseColor.a*=.85; }'); }; m.customProgramCacheKey = () => 'sea spray'; m.name = 'Sea spray'; return own(m);
  },
  crust: () => { const m = painted(crust(), PAN, 1.25, 'inlay'); m.roughness = 0.9; return open(m, 'crust', { share: 1.5, more: PLATES }); },
  // salt in lumps and broken plates
  chalk: () => { const m = painted(seaStone(), 2.6, 0.9, 'inlay'); m.roughness = 0.86; return open(m, 'chalk', { share: 1.2, tide: 0.45 }); },
  stone: () => { const m = painted(seaStone(), 3.4, 1.15, 'inlay'); m.roughness = 0.62; return open(m, 'stone', { share: 1.4, tide: 0.85, salt: 0.62 }); },
  wood: () => { const m = painted(grain(), 2.7, 1.25, 'inlay'); m.roughness = 0.8; return open(m, 'wood', { share: 1.1, tide: 1, salt: 0.3 }); },
  iron: () => { const m = painted(rusted(), 2.1, 1.05, 'soft'); m.metalness = 0.34; m.roughness = 0.62; return open(m, 'iron', { share: 1, tide: 0.7, salt: 0.22 }); },
  brass: () => { const m = painted(hide(), 1.6, 0.6, 'soft'); m.metalness = 0.72; m.roughness = 0.4; m.envMapIntensity = 1.3; return open(m, 'brass', { share: 1, tide: 0.5 }); },
  nacre: () => { const m = painted(shellSkin(), 1.7, 0.5, 'soft'); m.roughness = 0.34; m.metalness = 0.08; m.envMapIntensity = 1.3; return open(m, 'nacre', { share: 1.2, tide: 0.35, more: SHEEN }); },
  rope: () => { const m = painted(twist(), 0.34, 0.9, 'soft'); m.roughness = 0.95; return open(m, 'rope', { share: 1, tide: 0.7 }); },
  cloth: () => { const t = new T.CanvasTexture(canvas()); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.setScalar(1 / 3.5); t.anisotropy = 8; const m = pbr({ map: own(t), alphaTest: 0.5, side: T.DoubleSide, roughness: 0.95 }, 'soft'); return open(m, 'cloth', { share: 0.8, more: (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*vec3(.1,.115,.12);\n#include <opaque_fragment>'); } }); },
  // glass with a flame behind it, a gem, or anything else that gives light of its own. The colour is the light
  ember: () => open(new T.MeshStandardMaterial({ color: 0x0c0a08, emissive: 0xffffff, vertexColors: true, roughness: 0.35 }), 'ember', { share: 0, more: (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor*(.72+.5*pow(clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.));'); } }),
};
const kept = {};
export const material = (key) => (kept[key] ??= MAKE[key]());
export const TILE = { crust: PAN };

/* ---------- which colour of the grey model is made of what ---------- */
// ink: linear, as it multiplies a picture that is nearly white. bevel: how far the edges are worn
export const INK = {
  salt: [0.8, 0.8, 0.775], chalk: [0.97, 0.97, 0.94], pale: [0.72, 0.7, 0.65], sand: [0.42, 0.375, 0.3], shoal: [0.4, 0.375, 0.32],
  stone: [0.45, 0.435, 0.385], wall: [0.31, 0.3, 0.265], oak: [0.42, 0.335, 0.255], timber: [0.27, 0.212, 0.163], tar: [0.092, 0.08, 0.07],
  bone: [0.47, 0.42, 0.35], iron: [0.36, 0.33, 0.31], black: [0.085, 0.082, 0.082], rust: [0.62, 0.35, 0.21], brass: [0.72, 0.47, 0.17], aged: [0.36, 0.28, 0.14],
  pearl: [0.8, 0.76, 0.74], pink: [0.72, 0.42, 0.46], teal: [0.34, 0.6, 0.55], foam: [0.8, 0.84, 0.82], amber: [3.4, 1.5, 0.36], flame: [6.5, 3.6, 1.2], green: [0.3, 2.2, 1.3], rope: [0.36, 0.29, 0.2], sail: [0.42, 0.4, 0.36],
};
const WHAT = { salt: 'chalk', chalk: 'chalk', pale: 'chalk', sand: 'chalk', shoal: 'chalk', stone: 'stone', wall: 'stone', oak: 'wood', timber: 'wood', tar: 'wood', iron: 'iron', rust: 'iron', brass: 'brass', amber: 'ember', glass: 'nacre', pearl: 'nacre', pink: 'nacre', foam: 'chalk' };
const byHex = new Map(Object.entries(S).map(([name, hex]) => [hex, [WHAT[name], name === 'glass' ? [0.42, 0.62, 0.55] : INK[name]]]));
const rgb = new T.Color();
// a colour that is not of the sea's own list keeps its hue
export function coat(hex) {
  if (Array.isArray(hex)) return hex;
  let v = byHex.get(hex); if (v) return v;
  rgb.setHex(hex); const hi = max(rgb.r, rgb.g, rgb.b), lo = min(rgb.r, rgb.g, rgb.b), warm = rgb.r - rgb.b, sat = (hi - lo) / hi;
  v = hi > 0.55 ? ['nacre', [rgb.r, rgb.g, rgb.b]] : warm > 0.1 && sat > 0.3 ? ['wood', [rgb.r, rgb.g, rgb.b]] : ['stone', [rgb.r * 0.75, rgb.g * 0.75, rgb.b * 0.75]]; byHex.set(hex, v); return v;
}
void floor; void PI;
