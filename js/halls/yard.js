// What lies round the great medallion of a court: bands of long stones that run from it to the walls, rings of kerb, fields of small setts with a
// worn, ragged edge, and stones that have sunk. And the soft shadow or light that something too high for the game's camera throws on the floor.
// All of it is flat, and quieter than the medallion and than any warning of an attack.
import { T, TAU, rng } from '../gfx.js';
import { own } from './stone.js';

const { sin, cos, PI, abs, max, min, hypot, round, ceil } = Math, H = PI / 2, SIDES = [-1, 1];
const quad = (P, y) => { const g = new T.BufferGeometry(), [a, b, c, d] = P; g.setAttribute('position', new T.Float32BufferAttribute([a, b, c, a, c, d].flatMap(([x, z]) => [x, y, z]), 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); return g; };

// (x, z): the middle, y: the floor, r0: where the medallion ends, r1: as far as any of it goes, lift: how much higher it lies, to cover the edge of a medallion. Angles are in degrees from the south, towards the east.
// bands: [angle, width]; rings: [radius, width]; fields: [from, to, near, far, size of its stones, how light they are], in degrees and metres; keep(x, z): places that stay as they are
export function yard(c, q, p, { x = p.x, z = p.z, y = c.lay.ground(x, z), r0, r1 = 34, bands = [], rings = [], fields = [], tone = 0.56, lift = 0, seed = 1, keep = () => false } = {}) {
  const { S } = q, R = rng(seed * 131 + round(abs(x) * 3 + abs(z))), at = (a, r, u = 0) => [x + sin(a) * r + cos(a) * u, z + cos(a) * r - sin(a) * u];
  const E = c.edges(p.id), rim = ([a, b]) => E.some((e) => { const u = a - e.x, v = b - e.z, d = u * e.n[0] + v * e.n[1]; return d > -1.45 && abs(u * e.t[0] + v * e.t[1]) < e.L / 2 + 0.6; }); // the border of long stones along the walls stays
  const on = (v) => { const s = c.lay.shapeOf(...v); return s?.id === p.id && abs(c.lay.ground(...v) - y) < 0.03 && !rim(v) && !keep(...v); };
  // one stone, and the dark bed that shows round it. Without the stone only the bed is left: it has gone, or sunk out of sight
  const lay = (P, k, { gap = 0.018, gone = false } = {}) => { if (!P.every(on)) return false; const m = [0, 1].map((i) => P.reduce((t, v) => t + v[i], 0) / 4); S.add(quad(P, y + lift + 0.012), [0, 0, 0], { tone: 0.14, jit: 0.1, dice: R }); if (!gone) S.add(quad(P.map((v) => { const l = hypot(v[0] - m[0], v[1] - m[1]), f = 1 - (gap * 1.5 + R(0, gap)) / l; return [m[0] + (v[0] - m[0]) * f, m[1] + (v[1] - m[1]) * f]; }), y + lift + 0.028 + R(-0.003, 0.003)), [0, 0, 0], { tone: k, size: 5, jit: 0.07, dice: R }); return true; };
  const ring = (r, a0, a1, h) => [[r, a0], [r + h, a0], [r + h, a1], [r, a1]].map(([d, a]) => at(a, d)), noise = (a, r) => 0.5 * sin(a * 9 + seed) + 0.3 * sin(r * 1.7 + a * 23 + seed * 2) + 0.2 * sin(r * 3.9 - a * 31);
  S.part('paving', () => {
    for (const [r, w] of rings) { const n = round((TAU * r) / 1.7); for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 1) / n) * TAU; lay(ring(r - w / 2, a, b, w), tone * R(0.74, 0.9), { gone: R() < 0.03 }); for (const s of SIDES) lay(ring(r + s * (w / 2 + 0.11) - 0.1, a, b, 0.2), tone * 0.42); } }
    for (const [deg, w] of bands) { const a = (deg * PI) / 180, kerb = min(0.34, w * 0.2), box = (r, u, l, d) => [at(a, r, u - d / 2), at(a, r + l, u - d / 2), at(a, r + l, u + d / 2), at(a, r, u + d / 2)]; for (let r = r0, i = 0; r < r1; i++) { const l = R(1.1, 1.9); if (![-1, 1].every((s) => on(at(a, r + l, (s * w) / 2)))) { if (!on(at(a, r + 0.5, 0))) break; } lay(box(r, 0, l, w - 2 * kerb), tone * R(0.7, 0.86), { gone: R() < 0.04 }); for (const s of SIDES) lay(box(r, s * (w / 2 - kerb / 2), l, kerb), tone * R(1.3, 1.5)); r += l; } }
    for (const [d0, d1, near, far, sett = 0.62, shade = 1] of fields) { const a0 = (d0 * PI) / 180, a1 = (d1 * PI) / 180, mid = (near + far) / 2, half = (far - near) / 2; for (let j = 0, m = ceil((far - near) / sett); j < m; j++) { const r = near + j * sett, n = max(1, round(((a1 - a0) * r) / (sett * 1.1))), off = (j % 2) * 0.5; for (let i = 0; i < n; i++) { const a = a0 + ((i + off) / n) * (a1 - a0), b = a + (a1 - a0) / n, e = max(abs((a + b) / 2 - (a0 + a1) / 2) / ((a1 - a0) / 2), abs(r - mid) / half); if (bands.some(([g, w]) => { const t = ((((a + b) / 2 - (g * PI) / 180) % TAU) + TAU + PI) % TAU - PI; return abs(t) * r < w / 2 + sett * 0.8; }) || rings.some(([o, w]) => abs(r + sett / 2 - o) < w / 2 + 0.2 + sett / 2) || e + 0.2 * noise(a, r) > 0.92) continue; lay(ring(r, a, b, sett), shade * tone * R(0.72, 1.02) * (0.94 + 0.12 * noise(a * 0.4, r * 0.3)), { gap: 0.024, gone: R() < 0.035 }); } } }
  });
}

/* ---------- what is thrown on the floor ---------- */
// Drawn in a square from -1 to 1, white where the shadow or the light falls. Down the picture is south
const poly = (x, P) => { x.beginPath(); P.forEach((p) => x.lineTo(...p)); x.closePath(); x.fill(); }, bar = (x, a, b, w) => { x.lineWidth = w; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); };
const SHAPES = {
  // the press: its two posts, the head, the screw and the great spoked wheel over all of it, which falls farthest
  press(x) { for (const s of SIDES) bar(x, [s * 0.36, -1], [s * 0.36, -0.28], 0.1); bar(x, [-0.5, -0.27], [0.5, -0.27], 0.15); bar(x, [0, -1], [0, 0.4], 0.075); x.lineWidth = 0.08; x.beginPath(); x.ellipse(0, 0.42, 0.5, 0.42, 0, 0, TAU); x.stroke(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; bar(x, [0, 0.42], [cos(a) * 0.66, 0.42 + sin(a) * 0.55], 0.05); } x.beginPath(); x.arc(0, 0.42, 0.13, 0, TAU); x.fill(); },
  // the bell, known by its outline: a lip that flares, a narrow waist, a round shoulder, daylight in its crown and in each link, and the clapper that hangs free
  bell(x) {
    const C = [[0.66, 0.5], [0.68, 0.43], [0.6, 0.34], [0.48, 0.14], [0.415, -0.1], [0.39, -0.3], [0.34, -0.42], [0.22, -0.49], [0, -0.51]], P = [...C, ...C.slice(0, -1).reverse().map(([u, v]) => [-u, v])]; x.beginPath(); P.forEach((p, i) => { const q = P[(i + 1) % P.length]; x.quadraticCurveTo(...p, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }); x.closePath(); x.fill();
    bar(x, [0, 0.4], [0, 0.68], 0.05); x.beginPath(); x.arc(0, 0.72, 0.1, 0, TAU); x.fill(); x.lineWidth = 0.055; x.beginPath(); x.ellipse(0, -0.58, 0.12, 0.085, 0, 0, TAU); x.stroke(); x.lineWidth = 0.035; for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse(0, -0.715 - i * 0.105, i % 2 ? 0.02 : 0.05, 0.066, 0, 0, TAU); x.stroke(); }
  },
  // light through a window of two lights
  window(x) { for (const s of SIDES) { x.beginPath(); x.moveTo(s * 0.06, 0.95); x.lineTo(s * 0.06, -0.3); x.quadraticCurveTo(s * 0.08, -0.62, s * 0.24, -0.74); x.quadraticCurveTo(s * 0.42, -0.6, s * 0.44, -0.3); x.lineTo(s * 0.44, 0.95); x.closePath(); x.fill(); } },
  pool(x) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 0.92); g.addColorStop(0, '#fff'); g.addColorStop(0.45, '#777'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); },
};
const made = {};
function sheet(shape, blur, dark, colour) {
  return (made[[shape, blur, dark, colour]] ??= (() => {
    const N = 512, draw = (soft, from) => { const q = document.createElement('canvas'); q.width = q.height = N; const x = q.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, N, N); if (soft) x.filter = `blur(${soft}px)`; if (from) x.drawImage(from, 0, 0); else { x.translate(N / 2, N / 2); x.scale(N / 2.3, N / 2.3); x.fillStyle = x.strokeStyle = '#fff'; SHAPES[shape](x); } return q; };
    const t = new T.CanvasTexture(draw(blur, draw(0))); t.userData = { keep: true };
    const m = new T.ShaderMaterial({ uniforms: { map: { value: t }, hue: { value: new T.Color(colour) }, k: { value: dark || 1 } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: dark ? T.ZeroFactor : T.DstColorFactor, blendDst: dark ? T.SrcColorFactor : T.OneFactor,
      vertexShader: 'varying vec2 at; void main(){ at=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      // what it is multiplied with: a shadow keeps some of the light, and a little more of the blue of the night
      fragmentShader: `uniform sampler2D map; uniform vec3 hue; uniform float k; varying vec2 at; void main(){ vec2 e=min(at,1.-at); float s=texture2D(map,at).r*smoothstep(0.,.06,min(e.x,e.y)); gl_FragColor=vec4(${dark ? 'mix(vec3(1.),hue,s*k)' : 'hue*s'},1.); }` });
    return own(m);
  })());
}
// w and l: how wide and how long. The picture's upper side lies to the north, turned by yaw. dark: how deep a shadow (0 to 1); without it, light of that colour
export function cast(c, shape, x, y, z, w, l, { yaw = 0, dark = 0, blur = 5, colour = dark ? 0x141018 : 0xffb45c } = {}) {
  if (c.w.fit) return; const m = new T.Mesh(new T.PlaneGeometry(w, l).rotateX(-H), sheet(shape, blur, dark, colour)); m.position.set(x, y + 0.088, z); m.rotation.y = yaw; m.renderOrder = 1; m.name = 'spilled light'; c.w.g.add(m);
}
