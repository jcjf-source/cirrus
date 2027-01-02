// The Shadow Play: a theatre in the ruins of the choir. Benches that nobody sits on, the workshops behind the stage, and an open apse where three lamps
// of brass still throw a wood on a cloth of linen. Its plan and its fights are those of the approved grey level (cathedral/theatre.js).
import { T } from '../gfx.js';
import { box2, polar, rad } from './cathedral/blocks.js';
import { theatreRooms } from './cathedral/theatre.js';
import { adrift, clouds, distant, finished } from './cathedral/finished.js';
import { bracketLamp, glass, sheetOf } from './cathedral/ironwork.js';
import { spot } from './cathedral/light.js';
import { surroundings, walk } from './cathedral/precinct.js';
import { rope, scaffold, sheave } from './cathedral/tackle.js';
import { runner } from './ground.js';
import { lampFloor } from './roundel.js';
import { spill } from './spill.js';
import { matte } from './waxworks/forge.js';
import { boot, cluster, drip, glow, mantle, shelfOf, taper } from './vigil/candles.js';
import { model } from './vigil/distance.js';
import { SIDES, line, parapet } from './vigil/masonry.js';
import { brass, bronze, crate, iron, oak, pine, standard, steel, sun, tar } from './vigil/props.js';
import { INLAY } from './processional/building.js';
import { gear } from './processional/engines.js';
import { papers } from './processional/furnishings.js';
import { boulder } from './stone.js';
import { closeArea } from './pack.js';
import { cascade } from './waxworks/melt.js';
import { glaze } from './waxworks/glaze.js';
import { OPENING, hero, hole, thin } from '../props.js';
import { banister, cheek, fallen, vomitory } from './shadow-play/seating.js';
import { loft } from './shadow-play/loft.js';
import { raking, screen, thrownTree } from './shadow-play/screen.js';

const { PI, sin, cos, atan2, hypot, abs, max, min, round } = Math, H = PI / 2, TAU = PI * 2;
const look = { 'latecomers-landing': 'cool', 'empty-benches': 'cool', 'cutting-room': 'warm', 'lens-closet': 'warm', 'lamp-hoist': 'pale', 'stage-foot': 'cool', 'shadow-play': 'warm', 'behind-the-cloth': 'pale' };
const shade = [0.2, 0.135, 0.07], canvas = [0.5, 0.43, 0.32]; for (const c of [shade, canvas]) matte.add(c);
const stands = (k, list) => { for (const [x, z] of list) { k.stop(box2([x, z], 0.9, 0.9)); standard(k.q, x, z, k.y, true, x); } };

/* ---------- what a theatre has ---------- */
// a dead tree, sawn out of a board or thrown on a cloth. (x, z): its foot
const LIMBS = [[[[0, 0], [0.1, 0.8], [0.47, 1.63], [0.27, 2.59], [0.8, 3.37], [0.66, 4.4], [1.48, 5.37]], 0.34], [[[0.4, 1.56], [1.62, 2.4], [1.86, 3.1], [2.91, 3.88]], 0.17], [[[0.33, 2.52], [-0.54, 3.41], [-0.38, 4.02], [-0.79, 4.9]], 0.16], [[[0.72, 3.47], [1.55, 4.3], [2.22, 4.3], [2.8, 4.96]], 0.13], [[[1.67, 2.53], [2.62, 2.59], [3.41, 3.11]], 0.1], [[[0.67, 4.41], [0.08, 5.11], [0.24, 5.85]], 0.11], [[[-0.42, 3.5], [-1.3, 3.9], [-1.5, 4.6]], 0.08], [[[1.86, 3.1], [1.7, 3.9], [2.0, 4.3]], 0.07], [[[1.48, 5.37], [1.4, 5.9], [1.9, 6.3]], 0.07], [[[0, 0.1], [-0.6, 0]], 0.2], [[[0.1, 0.1], [0.75, 0]], 0.18]];
function tree(q, x, z, y, yaw, scale, mirror, colour, d = 0.06) { const F = q.M.child([x, y, z], yaw); for (const [P, w] of LIMBS) for (let j = 1; j < P.length; j++) { const f = 1 - (j - 1) / P.length, a = P[j - 1], b = P[j], l = hypot(b[0] - a[0], b[1] - a[1]), o = (0.1 * w) / l; F.beam([(a[0] - (b[0] - a[0]) * o) * scale * mirror, (a[1] - (b[1] - a[1]) * o) * scale + 0.02, 0], [(b[0] + (b[0] - a[0]) * o) * scale * mirror, (b[1] + (b[1] - a[1]) * o) * scale + 0.02, 0], w * scale * 2 * f, d, colour, min(0.02, d / 3)); } }
const LAMP = 1.82; // how high its lens lies over the floor
// A stage lamp of cast brass in a yoke, on a carved plinth. to: [x, y, z] it throws its light at
function projector(q, x, z, y, to, { plinth = true, wide = 1.5 } = {}) {
  const { S, M, c } = q, yaw = atan2(to[0] - x, to[2] - z), block = (Y, w, h, d, t) => S.block(x, y + Y + h / 2, z, w, h, d, yaw, t, { b: 0.05 }); if (plinth) { block(0, 1.6, 0.2, 1.6, 0.5); block(0.2, 1.24, 0.54, 1.24, 0.62); block(0.74, 1.5, 0.17, 1.5, 0.74); for (let i = 0; i < 4; i++) { const a = yaw + i * H; S.block(x + sin(a) * 0.63, y + 0.47, z + cos(a) * 0.63, 0.86, 0.36, 0.05, a, 0.42, { b: 0.02 }); S.block(x + sin(a) * 0.66, y + 0.47, z + cos(a) * 0.66, 0.2, 0.2, 0.05, a, 0.72, { roll: PI / 4, b: 0.02 }); } }
  const F = M.child([x, y + (plinth ? 0.9 : 0), z], yaw), r = 0.42, Y = 0.92, up = -atan2(to[1] - y - 1.8, hypot(to[0] - x, to[2] - z)); F.lathe([0, 0, 0], [[0, 0], [0.56, 0], [0.58, 0.07], [0.46, 0.13], [0.36, 0.2], [0.2, 0.26], [0.2, 0.36], [0, 0.36]], brass, 26); for (let i = 0; i < 10; i++) F.lathe([sin(i * 0.628) * 0.5, 0.1, cos(i * 0.628) * 0.5], [[0, 0], [0.035, 0], [0.025, 0.03], [0, 0.035]], bronze, 6);
  for (const s of SIDES) { F.beam([s * 0.14, 0.28, 0], [s * 0.56, 0.52, 0], 0.13, 0.17, bronze, 0.02); F.beam([s * 0.56, 0.48, 0], [s * 0.54, Y + 0.08, 0], 0.09, 0.17, bronze, 0.02); F.rod([s * 0.4, Y, 0], [s * 0.68, Y, 0], 0.07, steel, 10); F.lathe([s * 0.62, Y, 0], [[0, 0], [0.15, 0], [0.15, 0.04], [0.06, 0.08], [0, 0.08]], brass, 16, [0, 0, -s * H]); } const W = F.child([0.78, Y - 0.32, 0.1], [0, H, 0]); gear(W, 0.17, { d: 0.05, spokes: 5, tone: bronze });
  const B = F.child([0, Y, 0], [up, 0, 0]), body = (z0, z1, R, col, n = 28) => B.rod([0, 0, z0], [0, 0, z1], R, col, n); body(-0.5, 0.5, r, brass); B.lathe([0, 0, -0.5], [[r, 0], [r * 0.92, 0.09], [r * 0.6, 0.2], [0, 0.25]], brass, 28, [-H, 0, 0]); for (const [z0, R, w] of [[-0.5, r + 0.03, 0.07], [-0.1, r + 0.02, 0.05], [0.36, r + 0.03, 0.06], [0.5, r + 0.07, 0.1]]) body(z0, z0 + w, R, bronze); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; B.lathe([cos(a) * (r + 0.03), sin(a) * (r + 0.03), 0.6], [[0, 0], [0.03, 0], [0.02, 0.025], [0, 0.03]], steel, 6, [H, 0, 0]); } B.box([0, r + 0.06, -0.06], [0.42, 0.2, 0.66], bronze, 0, 0.04); B.box([0, r + 0.18, -0.06], [0.3, 0.07, 0.54], brass, 0, 0.02); B.box([0, -r - 0.06, 0], [0.34, 0.16, 0.5], bronze, 0, 0.03);
  const lens = B.world([0, 0, 0.42]), out = B.world([0, 0, 1.2]); B.ring([0, 0, 0.62], 0.33, 0.05, brass, 0, 30, 8); S.add(new T.SphereGeometry(0.31, 20, 10, 0, TAU, 0, 0.9).rotateX(H), lens, { r: [up, yaw, 0, 'YXZ'], tone: [1.9, 1.5, 0.85], glow: true, jit: 0 }); c.w.halos.push([out[0], out[1], out[2], 2.4, 0xffd080]); glow(q, x, y + 1.2, z, 1.1, 5); throwLight(c, B.world([0, 0, 0.66]), to, 0.3, hypot(to[0] - x, to[2] - z) > 12 ? 3.5 : wide, hypot(to[0] - x, to[2] - z) > 12 ? 0.34 : 0.22, plinth && [x, y + LAMP, z]);
}
// a flat of canvas on a frame of laths, with a tree on it. It faces the way yaw does
function flat(q, x, z, y, yaw, w, h, mirror) { const F = q.M.child([x, y, z], yaw); for (const s of SIDES) { F.beam([(s * w) / 2, 0, 0], [(s * w) / 2, h, 0], 0.16, 0.12, oak, 0.02); F.beam([(s * w) / 2, 0.1, -0.05], [(s * w) / 2, h * 0.55, -0.05], 0.07, 0.05, tar, 0.01); } for (const Y of [0.1, h * 0.5, h]) F.beam([-w / 2, Y, 0], [w / 2, Y, 0], 0.14, 0.1, oak, 0.02); sheetOf(q, x + sin(yaw) * 0.07, z + cos(yaw) * 0.07, y + 0.1, yaw, w - 0.1, h - 0.15, { colour: canvas, sag: 0.02, folds: 2, torn: 0.05, k: 0.35 }); const [a, , b] = F.world([-0.35 * mirror, 0, 0.17]); tree(q, a, b, y + 0.15, yaw, h / 7, mirror, shade, 0.03); }
// a bench of oak with what is needed to cut scenery: rolls, a saw, shears, pots, a lamp
function workbench(q, x, z, y, yaw, w, d, h) {
  const F = q.M.child([x, y, z], yaw), n = round(d / 0.32); for (let i = 0; i < n; i++) F.box([0, h - 0.05, ((i + 0.5) / n - 0.5) * d], [w + 0.05 * sin(i * 4), 0.1, d / n - 0.012], i % 2 ? oak : pine, 0, 0.012); for (const s of SIDES) { for (const v of SIDES) F.box([s * (w / 2 - 0.3), h / 2 - 0.05, v * (d / 2 - 0.2)], [0.2, h - 0.1, 0.2], oak, 0, 0.02); F.beam([(s * w) / 2 - s * 0.3, 0.3, -d / 2 + 0.2], [(s * w) / 2 - s * 0.3, 0.3, d / 2 - 0.2], 0.12, 0.1, tar, 0.02); } for (const v of SIDES) F.box([0, h - 0.2, v * (d / 2 - 0.14)], [w - 0.4, 0.2, 0.07], tar, 0, 0.01); F.box([0, 0.34, 0], [w - 0.6, 0.06, d - 0.5], pine, 0, 0.01); if (w > 5) for (const v of SIDES) F.box([0, h / 2 - 0.05, v * (d / 2 - 0.2)], [0.2, h - 0.1, 0.2], oak, 0, 0.02);
  for (let i = 0; i < 5; i++) F.rod([-w * 0.42 + i * 0.24, h + 0.11 + (i % 2) * 0.02, -d * 0.36], [-w * 0.42 + i * 0.24 + 0.05, h + 0.11 + (i % 2) * 0.02, d * 0.34], 0.11, i % 2 ? canvas : pine, 12); sheetOf(q, ...((v) => [v[0], v[2]])(F.world([w * 0.16, 0, d / 2 + 0.05])), y + 0.25, yaw, 1.5, h - 0.2, { colour: canvas, sag: 0, folds: 3, torn: 0.25, k: 0.6 }); tree(q, ...((v) => [v[0], v[2]])(F.world([0.1, 0, 0])), y + h + 0.02, yaw, 0.24, 1, shade, 0.05);
  for (const [u, v] of [[w * 0.36, -0.3], [w * 0.4, 0.05], [w * 0.31, -0.55]]) F.lathe([u, h, v], [[0, 0], [0.09, 0], [0.12, 0.16], [0.1, 0.17], [0.08, 0.05], [0, 0.05]], v < -0.4 ? brass : iron, 12); F.box([w * 0.22, h + 0.02, 0.2], [0.9, 0.025, 0.16], steel, 0.3, 0); F.box([w * 0.28, h + 0.05, 0.36], [0.24, 0.09, 0.14], oak, 0.3, 0.02); papers(q, F, [[-0.6, 0.3, h], [-0.2, -0.4, h], [0.9, 0.35, h]]); glass(q, F.world([w * 0.46, h + 0.59, d * 0.3]), 0.8); cluster(q, ...F.world([-w * 0.02, h, d * 0.28]), { r: 0.2, n: 5, k: 0.5, light: 1.4 }); for (const u of [-w * 0.3, w * 0.05]) crate(F.child([u, 0.65, 0], 0.1), 1.1, 0.5, 0.7);
}
// the table of the lens closet: an oval mirror, a prism, two lenses and a tall glass
function optics(q, x, z, y) {
  const { S, M } = q, F = M.child([x, y, z], H), h = 1.05, G = (u, Y, r, k = 1, w = 0) => { const E = F.child([u, h, -0.1], w); E.lathe([0, 0, 0], [[0, 0], [0.24 * k, 0], [0.25 * k, 0.05], [0.1 * k, 0.1], [0.05, 0.2], [0.09, Y * 0.3], [0.05, Y * 0.36], [0.05, Y - r], [0, Y - r]], brass, 16); E.ring([0, Y, 0], r, r * 0.09, brass, 0, 36, 7); E.ring([0, Y, 0], r * 0.88, r * 0.04, bronze, 0, 32, 5); const p = E.world([0, Y, 0]); S.add(new T.CylinderGeometry(r * 0.88, r * 0.88, 0.04, 30).rotateX(H), p, { r: [0, H + w, 0], tone: [0.62, 0.72, 0.78], glow: true, jit: 0.02 }); q.c.w.halos.push([...p, r * 2.4, 0x8a8068]); };
  q.S.part('table', () => {}); F.box([0, h - 0.06, 0], [4.2, 0.12, 1.5], oak, 0, 0.02); F.box([0, h - 0.24, 0], [3.9, 0.26, 1.3], tar, 0, 0.02); for (const s of [-1, 0, 1]) for (const v of SIDES) F.lathe([s * 1.85, 0, v * 0.58], [[0, 0], [0.09, 0], [0.1, 0.1], [0.06, 0.2], [0.1, 0.4], [0.07, 0.62], [0.11, 0.74], [0.11, 0.84], [0, 0.84]], oak, 12); for (const v of SIDES) F.box([0, 0.18, v * 0.58], [3.7, 0.09, 0.09], tar, 0, 0.01); for (const s of SIDES) { F.box([s * 0.95, h - 0.24, 0.66], [1.5, 0.18, 0.03], oak, 0, 0.01); F.ring([s * 0.95, h - 0.27, 0.7], 0.06, 0.012, brass, 0, 14, 5); }
  G(-1.45, 0.86, 0.5, 1.2, 0.35); G(-0.45, 0.62, 0.24, 0.8, -0.2); G(1.5, 0.95, 0.42, 1.1, -0.35); for (const [u, w] of [[0.25, 0.4], [0.8, 1.1]]) { F.lathe([u, h, 0], [[0, 0], [0.15, 0], [0.05, 0.1], [0.04, 0.4], [0.16, 0.44], [0, 0.45]], brass, 12); const p = F.world([u, h + 0.6, 0]); S.add(new T.CylinderGeometry(0.17, 0.17, 0.34, 3).rotateZ(H), p, { r: [0, w, 0], tone: [0.9, 1, 1.05], glow: true, jit: 0.1 }); } taper(q, ...F.world([1.05, h, 0.45]), 0.07, 0.4, { halo: true }); taper(q, ...F.world([-0.95, h, 0.5]), 0.06, 0.28, { halo: true }); papers(q, F, [[0.1, 0.5, h], [-0.2, 0.45, h]]); glow(q, x + 1, y + 1.6, z, 2.4, 8);
}

// A shaft of light in the dust, from a lens to what it falls on. It is a round body: full where one looks through its middle, and soft at its sides
let shaft;
function throwLight(c, a, b, r0, r1, k, home) { // home: the lamp it goes with, if that is not the place where the light begins
  if (c.w.fit) return; const A = new T.Vector3(...a), D = new T.Vector3(...b).sub(A), L = D.length(), g = new T.CylinderGeometry(r1, r0, L, 40, 12, true).translate(0, L / 2, 0);
  shaft ??= new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.FrontSide, uniforms: { hp: hero, hole, thin },
    vertexShader: 'attribute float power; attribute vec3 home; varying float t, k; varying vec3 n, p, s, lens; void main(){ lens=home; t=uv.y; k=power; n=normalize(mat3(modelMatrix)*normal); s=position; vec4 w=modelMatrix*vec4(position,1.); p=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `varying float t, k; varying vec3 n, p, s, lens; ${OPENING} void main(){ if(opening(lens)<.5) discard; // it goes with its lamp when that is cut away
       float f=abs(dot(normalize(n),normalize(cameraPosition-p))), a=atan(s.x,s.z), ray=.78+.22*sin(a*9.+1.3)*sin(a*5.+2.1), d=.86+.14*sin(p.x*1.7+p.y*2.3)*sin(p.z*1.3-p.y*1.9);
      float v=k*pow(f,1.7)*ray*d*(1.5*exp(-t*7.)+.8+.9*t*t)*smoothstep(0.,.015,t)*(1.-smoothstep(.94,1.,t)*.5)*smoothstep(1.5,6.,distance(cameraPosition,p)); gl_FragColor=vec4(vec3(1.,.8,.46)*v,1.);
      #include <colorspace_fragment>
    }` });
  shaft.userData.keep = true; g.setAttribute('home', new T.Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => home || a).flat(), 3)); g.setAttribute('power', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(k), 1)); const m = new T.Mesh(g, shaft); m.position.copy(A); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), D.normalize()); m.renderOrder = 8; m.name = 'pale light'; c.w.g.add(m);
}
// One bay of the half dome over the stage. Its rib comes up from the pier in three mouldings with a gilt roll, the cornice stands on corbels and is full
// of candles, and wax has wrapped the head and the foot of the pier. P: the pier, d: where it stands, n: inwards
function apse(q, P, d, n, y) {
  const { S, M, c } = q, A = [34, -96], yaw = atan2(n[0], n[1]), up = (j, w) => { const a = (j * PI) / 18, r = 1 + (14 + w) * cos(a); return [A[0] + ((P[0] - A[0]) * r) / 15, y + 18 + (10.7 + w) * sin(a), A[1] + ((P[1] - A[1]) * r) / 15]; }, F = M.child([0, 0, 0], 0), N = 13;
  S.part('rib', () => { for (const [w, wide, deep, t] of [[-0.35, 1.5, 0.55, 0.5], [-0.78, 1.0, 0.5, 0.66], [-1.15, 0.5, 0.42, 0.8]]) for (let i = 0; i < N; i++) { const a = up((i * 8.6) / N, w), b = up(((i + 1) * 8.6) / N, w), f = hypot(b[0] - a[0], b[2] - a[2]), l = hypot(f, b[1] - a[1]); S.block((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, wide, deep, l + 0.04, yaw, t * S.R(0.94, 1.06), { pitch: -atan2(b[1] - a[1], f), b: 0.06 }); } });
  for (let i = 0; i < N; i++) F.rod(up((i * 8.6) / N, -1.4), up(((i + 1) * 8.6) / N, -1.4), 0.1, brass, 8);
  // where the rib begins: a shaft against the wall on a carved corbel, with a capital at the cornice
  S.part('pier', () => { const at = (v) => [P[0] + n[0] * v, P[1] + n[1] * v]; for (const [v, r] of [[1.28, 0.34]]) { const [x, z] = at(v); S.add(new T.CylinderGeometry(r, r, 4.9, 12), [x, y + 14.6, z], { tone: 0.6 }); S.add(new T.CylinderGeometry(r * 1.9, r, 0.6, 12), [x, y + 17.2, z], { tone: 0.72 }); S.add(new T.CylinderGeometry(r * 1.35, r * 0.5, 0.7, 12), [x, y + 11.9, z], { tone: 0.66 }); } S.block(...[at(1.3)].flatMap(([a, b]) => [a, y + 17.9, b]), 1.9, 0.86, 1.5, yaw, 0.7, { b: 0.08 }); });
  if (abs(d) < 89) mantle(q, P[0], y + 11.6, P[1], 0.95, -rad(d), { drop: 2.6 + 1.2 * abs(sin(d)), face: yaw + 0.3 * sin(d), half: 1.5, warm: 0.33 });
  // it came down the shafts there in one sheet, thick where it began and at its foot, and clings to them; round the back the stone is bare
  if (abs(d) > 40) cascade(q.X, P[0], P[1], 1.06, y + 0.02, y + (abs(d) < 89 ? 2.9 : 2.1), yaw + 0.25 * sin(d), { half: 1.2, foot: 0.85, short: 0.3, thick: 0.09, lip: 0 }), cluster(q, P[0] + n[0] * 1.75, y + 0.06, P[1] + n[1] * 1.75, { r: 0.42, n: 7, k: 0.8, deep: 0.7, yaw, light: 1.2, heap: 0.12 });
  // the cornice to the next pier
  if (d > 89) return; const E = [A[0] + 15 * sin(rad(d + 30)), A[1] - 15 * cos(rad(d + 30))], m = [(P[0] + E[0]) / 2, (P[1] + E[1]) / 2], l = hypot(m[0] - A[0], m[1] - A[1]), e = line(c, { x: P[0], y: P[1] }, { x: E[0], y: E[1] }, { x: (A[0] - m[0]) / l, y: (A[1] - m[1]) / l }, y);
  S.part('corbel', () => { const k = 5; for (let i = 0; i < k; i++) { const u = ((i + 0.5) / k - 0.5) * (e.L - 2.4), [x, z] = e.at(u, 1.42), [a, b] = e.at(u, 1.24); S.block(x, y + 17.38, z, 0.46, 0.34, 0.7, e.yaw, 0.68, { b: 0.06 }); S.block(a, y + 17.08, b, 0.36, 0.34, 0.42, e.yaw, 0.6, { b: 0.08 }); } }); S.along(e, 1.32, y + 18.2, 0.16, 0.5, { L: e.L - 1.2, tone: 0.76, piece: 1.4 }); S.along(e, 1.36, y + 17.52, 0.14, 0.3, { L: e.L - 1.0, tone: 0.72, piece: 1.4 });
  shelfOf(q, e.at, y + 18.36, e.n, e.L - 2.6, { v: 1.22, each: 1.15, k: 1.5, drop: 1.15, light: 1.3, wax: 0.55 }); const [x, z] = e.at(0, 2.6); c.w.lamps.push([x, y + 20, z, 2.4, y + 18, 0xffb468, 13]);
}

/* ---------- the rooms ---------- */
const O = [-86, 63], oval = (r, d) => [O[0] + (r + 6) * sin(rad(d)), O[1] - r * cos(rad(d))];
// BROKEN: where seats have come down, [degrees, how far to either side, which tiers]
// The blocks of seats, from one aisle to the next (degrees of the oval). Each has a stair up its middle
const SEATS = [[-109, -78], [-74, -48], [-17, 16], [21, 53], [57, 77], [112, 139]], BROKEN = [[-93.5 - 7.6, 3.6, [1, 2, 3]], [132.5, 3.8, [1, 2, 3]]], FRONT = 20.42, BACK = 26.78, TOP = 3.91;
// and the block whose vault gave way: from which angle to which on the tier i. NARROW: the ways between two blocks that have a gatehouse
const LOST = { block: 21, lo: (i) => 42.4 - 0.75 * i, hi: (i) => 49.7 + 0.2 * i }, NARROW = [[16, 21], [53, 57], [-78, -74]], sunk = (d, i) => d > LOST.lo(i) && d < LOST.hi(i);
function benches(k, q, c, p) {
  const { S } = q, per = (r, d) => { const a = oval(r, d - 0.5), b = oval(r, d + 0.5); return hypot(a[0] - b[0], a[1] - b[1]); }, out = (P, Q) => { const t = [Q[0] - P[0], Q[1] - P[1]], l = hypot(...t), n = [-t[1] / l, t[0] / l], s = n[0] * (P[0] - O[0]) + n[1] * (P[1] - O[1]) > 0 ? 1 : -1; return [n[0] * s, n[1] * s, l]; };
  // stones in a ring, each as long as its chord: between two angles, `d` deep outwards from the radius r, from the height y0 up to y1
  const row = (a, b, r, d, y0, y1, tone, { long = 1.9, o = {}, skip } = {}) => { const L = per(r + d / 2, (a + b) / 2) * abs(b - a), n = max(1, round(L / long)); for (let i = 0; i < n; i++) { if (skip?.((i + 0.5) / n)) continue; const P = oval(r, a + ((b - a) * i) / n), Q = oval(r, a + ((b - a) * (i + 1)) / n), [u, v, l] = out(P, Q); S.block((P[0] + Q[0]) / 2 + (u * d) / 2, p.y + (y0 + y1) / 2, (P[1] + Q[1]) / 2 + (v * d) / 2, l * (1 + (d * 0.5) / r) - 0.012, y1 - y0, d, atan2(u, v), Array.isArray(tone) ? tone : tone * S.R(0.93, 1.07), { b: 0.035, ...o }); } };
  k.own = {
    // one tier of half a block: its riser, and over that a seat with a moulding under its lip. It stops at the stair, and at a cheek wall on the other side
    bench(_, a, b, r, i, h, gone) {
      const [s] = SEATS.find(([s, e]) => a >= s - 0.01 && b <= e + 0.01), low = abs(a - s) < 0.01, cut = (R0) => 0.98 / per(R0, low ? b : a), [u, v] = low ? [a, b - cut(r + 0.6)] : [a + cut(r + 0.6), b]; S.part('step', () => {
        // where the seat has gone its bed lies open, and pieces of it lie on the tier below
        for (const [m, w, n] of BROKEN) if (!gone && n.includes(i) && m > u && m < v) for (let j = 0; j < 5; j += 2) { const P = oval(r + 0.25 + 0.5 * abs(sin(j * 2.3)), m + (j / 4 - 0.5) * 1.7 * w), d = i === n[0] ? 0.02 : 0; S.block(P[0], p.y + h + 0.08 + d, P[1], S.R(0.6, 1.25), 0.24, S.R(0.4, 0.7), S.R(TAU), 0.7 * S.R(0.85, 1.15), { roll: S.R(-0.3, 0.3), pitch: S.R(-0.2, 0.2), b: 0.05 }); }
        const down = s === LOST.block ? (t) => sunk(u + (v - u) * t, i) : undefined, either = (f) => (down ? (t) => down(t) || f?.(t) : f); for (let Y = 0; Y < h - 0.02; Y += 0.72) row(u, v, r + 0.03, 1.25, Y, min(h, Y + 0.72), 0.44, { long: 1.5, o: { b: 0.02 }, skip: down });
        // the face of the first tier: a foot, and flat pilasters under the lip
        if (!i) { row(u, v, r - 0.07, 0.14, 0, 0.2, 0.56, { long: 1.5, skip: down, o: { b: 0.03 } }); const n = max(1, round(((v - u) * per(r, (u + v) / 2)) / 1.25)); for (let j = 0; j <= n; j++) { const d = u + ((v - u) * j) / n; if (down && sunk(d, 0)) continue; const P = oval(r - 0.02, d), Q = oval(r + 1, d); S.block(P[0], p.y + 0.52, P[1], 0.26, 0.66, 0.13, atan2(Q[0] - P[0], Q[1] - P[1]), 0.62, { b: 0.03 }); } }
        const bad = BROKEN.find(([m, w, n]) => n.includes(i) && abs(m - (a + b) / 2) < (b - a) / 2 + w), skip = gone ? (t) => (low ? t < 0.66 : t > 0.34) : bad && ((t) => abs(u + (v - u) * t - bad[0]) < bad[1] - 0.5 * abs(i - bad[2][0])); row(u, v, r - 0.02, 0.5, h - 0.13, h, 0.5, { skip: either(skip) }); row(u, v, r - 0.08, 1.38, h, h + 0.19, 0.64, { skip: either(skip), o: { b: 0.06 } });
        row(u, v, r - 0.105, 0.05, h + 0.1, h + 0.196, [0.3, 0.37, 0.5], { long: 3, skip: either(skip), o: { b: 0, glow: true, jit: 0.05 } }); // the night lies along the edge of every seat
      });
      // who stayed longest sat together: each block has one place where the candles run down over the tiers, and hardly one elsewhere
      const [s0, e0] = SEATS.find(([s, e]) => a >= s - 0.01 && b <= e + 0.01), hot = s0 + (e0 - s0) * (0.2 + 0.6 * abs(sin(s0 * 1.7))) + (i - 2) * 1.4 * (s0 % 2 ? 1 : -1);
      for (let d = u + 1 + R_(q); d < v - 1.2; d += 1.9) { const near = abs(d - hot) < 3.4 - 0.3 * i; if (gone) break; if (s0 === LOST.block && d > LOST.lo(i) - 1.5) continue; if (BROKEN.some(([m, w, l]) => l.includes(i) && abs(m - d) < w + 1.7)) continue; if (!near || i % 2) continue; const s_ = oval(r + 0.36, d), e_ = oval(r - 0.08, d), m = [e_[0] - s_[0], e_[1] - s_[1]], l = hypot(...m), N = [m[0] / l, m[1] / l], yaw = atan2(...N); cluster(q, s_[0], p.y + h + 0.19, s_[1], { r: 0.55, n: 11, k: 1.15, deep: 0.62, yaw, light: 1.15 }); drip(q, e_[0], p.y + h + 0.19, e_[1], N, 0.95, { drop: i ? 0.5 : 0.8, near: true, deep: 0.4 }); }
    },
  }; theatreRooms['empty-benches'](k); lampFloor(c, O[0], p.y, O[1], 13, 'stage', 1.4);
  for (const [n, [s, e]] of SEATS.entries()) {
    const m = (s + e) / 2, radial = (d, r, w, y0, y1, l, tone, o) => { const P = oval(r, d), Q = oval(r + 0.1, d), yaw = atan2(Q[0] - P[0], Q[1] - P[1]), f = [sin(yaw), cos(yaw)]; S.block(P[0] + f[0] * l * 0.5 + f[1] * (w[1] ?? 0), p.y + (y0 + y1) / 2, P[1] + f[1] * l * 0.5 - f[0] * (w[1] ?? 0), w[0], y1 - y0, l, yaw, tone, { b: 0.035, ...o }); };
    // the stair: fourteen steps, worn in the middle, between two strings that go up with the tiers
    S.part('step', () => { const N = 14, dr = (BACK - 0.5 - FRONT) / N; for (let i = 0; i < N; i++) { const y1 = (TOP * (i + 1)) / N; radial(m, FRONT + i * dr, [1.5], max(0, y1 - 0.62), y1 - 0.07, dr + 0.3, 0.5 * S.R(0.92, 1.08)); radial(m, FRONT + i * dr - 0.05, [1.52], y1 - 0.08, y1, dr + 0.12, 0.72 * S.R(0.92, 1.06), { b: 0.03 }); } });
    // down some of the stairs the wax has come from the highest seats: it lies on every tread, hangs over its edge to the next and ends in a pool
    if (n !== 0 && n !== 4) for (let i = 0, N = 14, dr = (BACK - 0.5 - FRONT) / N; i < (n === 2 ? 14 : 11); i++) {
      const P = oval(FRONT + i * dr - 0.05, m), O1 = oval(FRONT + i * dr + 0.05, m), l = hypot(P[0] - O1[0], P[1] - O1[1]), N2 = [(P[0] - O1[0]) / l, (P[1] - O1[1]) / l], off = 0.16 * sin(i * 0.8 + n), w = 1.15 - 0.045 * i + 0.1 * sin(i * 2.1);
      drip(q, P[0] - N2[1] * off, p.y + (TOP * (i + 1)) / N + 0.006, P[1] + N2[0] * off, N2, w, { drop: 0.27, near: true, deep: 0.43, out: 0.05, warm: 0.2 });
      if (!i) c.stain(P[0] + N2[0] * 0.75, P[1] + N2[1] * 0.75, 1.5, p.y);
    }
    for (const t of SIDES) banister(q, c, oval, m, t * 0.92, p.y); cheek(q, c, oval, s, m, p.y, { lit: n % 2 === 0 }); cheek(q, c, oval, e, m, p.y, { lit: n % 2 === 1 || n === 2 });
    // the wall behind the highest seats: small blind arches between shafts, a coping, and here and there a stretch that has come down
    const broke = [0, 0.3, 0, 0, 0.72, 0][n]; S.part('wall', () => {
      const w = abs(e - s) * per(26.5, m), N = round(w / 1.25), at = (i) => s + ((e - s) * i) / N, lost = (i) => (n === 1 && i / N < broke) || (n === 4 && i / N > broke), pit = (i) => s === LOST.block && sunk(at(i + 0.5), 4), hi = (i) => (pit(i) ? 1 + 1.1 * abs(sin(i * 2.7)) : lost(i) || (s === LOST.block && (pit(i - 1) || pit(i + 1))) ? 4.3 + 0.9 * abs(sin(i * 2.7)) : 6.1);
      for (let i = 0; i < N; i++) { const a = at(i), b = at(i + 1), h = hi(i), d = (b - a) / 2; for (let Y = 0; Y < min(3.9, h); Y += 0.98) row(a, b, 26.34, 0.44, Y, min(3.95, Y + 0.98), 0.42, { long: 9, o: { b: 0.02 } }); if (h < 4) continue; row(a, b, 26.46, 0.32, 3.95, h, 0.36, { long: 9, o: { b: 0.02 } }); row(a, b, 26.24, 0.5, 3.9, 4.14, 0.6, { long: 9 });
        if (h < 6) continue; row(a, b, 26.22, 0.6, 6.1, 6.3, 0.72, { long: 9, o: { b: 0.05 } }); row(a, b, 26.3, 0.46, 5.94, 6.1, 0.54, { long: 9 });
        const P = oval(26.38, a + d), Q = oval(26.38, b), [u, v] = [P[0] - O[0], P[1] - O[1]], l = hypot(u, v), yaw = atan2(-u / l, -v / l), W = hypot(P[0] - Q[0], P[1] - Q[1]) - 0.1; for (const g of SIDES) S.block(P[0] + cos(yaw) * g * W * 0.5, p.y + 5.52, P[1] - sin(yaw) * g * W * 0.5, W * 1.12, 0.17, 0.2, yaw, 0.66, { roll: -g * 0.86, b: 0.03 }); }
      for (let i = 0; i <= N; i++) { const [x, z] = oval(26.36, at(i)), h = min(hi(max(0, i - 1)), hi(min(N - 1, i))); if (h < 4.3) continue; S.add(new T.CylinderGeometry(0.1, 0.1, min(h, 5.2) - 4.1, 8), [x, p.y + (min(h, 5.2) + 4.1) / 2, z], { tone: 0.64 }); if (h > 6) S.add(new T.CylinderGeometry(0.19, 0.1, 0.16, 8), [x, p.y + 5.24, z], { tone: 0.7 }); }
    });
    // along the lip of the first tier stand candles
    for (const t of SIDES) { if (t > 0 && s === LOST.block) continue; const a = oval(FRONT, t < 0 ? s : m), b = oval(FRONT, t < 0 ? m : e), g = [(a[0] + b[0]) / 2 - O[0], (a[1] + b[1]) / 2 - O[1]], l = hypot(...g), E = line(c, { x: a[0], y: a[1] }, { x: b[0], y: b[1] }, { x: g[0] / l, y: g[1] / l }, p.y), mid = oval(FRONT, m), off = Math.sign((mid[0] - E.x) * E.t[0] + (mid[1] - E.z) * E.t[1]); shelfOf({ ...q, group: 2.2 }, (u, v) => { const [x, z] = E.at(u - off * 0.35, 0.42 - v); return [x, z]; }, p.y + 1.03, [-g[0] / l, -g[1] / l], E.L - 2.9, { v: 0, each: 4.6, k: 1.3, drop: 0.9, light: 1.3, wax: 0 }); }
    for (const d of [s, e]) { const w = oval(19.2, d); if (c.lay.shapeOf(...w)?.id === p.id && hypot(w[0] - O[0], w[1] - O[1]) > 20.7) stands(k, [w]); }
  }
  fallen(q, c, oval, LOST.lo, LOST.hi, p.y); for (const [a, b] of NARROW) vomitory(q, c, oval, a, b, p.y);
  // the night comes in between the arches and lies pale across the round, with the shadow of a tree that stood outside
  raking(c, O[0], p.y, O[1], 27, 44, -0.84, LIMBS, 1.5);
  glaze(c, p, { runs: [], fields: [[0.82, 0.88, 1], [1, 0.98, 0.95], [1.02, 0.95, 0.86], [0.86, 0.86, 0.9]], ways: [[O[0], O[1] + 13.5, O[0] + 2, O[1] + 29], [O[0] + 13.5, O[1], O[0] + 38, O[1] + 2]], eye: [O[0], O[1], 14.6], tread: [2.2, 0.8] });
  for (const [d, r, w] of [[-62, 18, 2], [66, 18, 1.8], [122, 18, 2]]) c.stain(...oval(r, d), w, p.y);
  // the whole round is drawn on the floor too: a band of pale flags that runs on past the aisles and the ways in
  S.part('paving', () => { for (const [r, d, t] of [[18.9, 0.5, 0.44], [19.42, 0.95, 0.7]]) for (let a = -180; a < 180; a += 4) { const P = oval(r + d / 2, a + 2); if (c.lay.shapeOf(...P)?.id === p.id && c.lay.shapeOf(...oval(r + d + 0.3, a + 2))?.id === p.id) row(a, a + 4, r, d, -0.1, 0.016, t, { long: 3, o: { b: 0.015 } }); } });
}
const R_ = (q) => q.S.R();
function cutting(k, q, c, p) {
  k.skin = new Map([[0x687179, oak]]); let n = 0; const plain = k.linen; k.linen = (P, a, w, low, high) => plain.call(k, [P[0] - 1.9, P[1]], a, 7, low, high - 0.5); // narrower, so that one sees what is behind it
  k.own = {
    // each cloth hangs from a rail of its own, between two piers, on brackets; over the middle bay there is nothing
    'cloth rails'(row) { const F = q.M.child([0, p.y, 0], 0); for (const i of [0, 2]) { const a = row[i][0] + 1.0, b = row[i + 1][0] - 1.0, z = row[i][1]; F.beam([a - 0.3, 7.98, z], [b + 0.3, 7.98, z], 0.2, 0.2, oak, 0.03); for (const [x, s] of [[a, 1], [b, -1]]) { F.beam([x - s * 0.1, 6.3, z], [x + s * 1.5, 7.9, z], 0.2, 0.18, oak, 0.03); F.beam([x - s * 0.02, 6.1, z], [x - s * 0.02, 8.3, z], 0.26, 0.3, tar, 0.03); F.box([x + s * 1.5, 7.98, z], [0.16, 0.3, 0.28], iron, 0, 0.02); } } return true; },
    tree(P, a, y, scale, mirror) { if (scale === 1.15 && P[0] < -112) tree(q, P[0], P[1], p.y + y, -a, scale, mirror, shade, 0.05); },
    flat([x, z]) { flat(q, x + 0.15, z, p.y, H, 5.5, 5.1, n++ % 2 ? 1 : -1); }, 'bench table': ([x, z]) => workbench(q, x, z, p.y, -0.04, 8.4, 2.15, 1.12),
  }; theatreRooms['cutting-room'](k); k.skin = undefined; delete k.linen; loft(k, q, c, c.edges(p.id).reduce((a, b) => (b.z < a.z ? b : a)), tree, shade); const F = q.M.child([0, p.y, 0], 0);
  // ropes and lanterns from the working gallery, and what stands under it
  for (const [x, s] of [[-136, 1], [-94, -1]]) for (const [i, z] of [-50, -41, -33, -23].entries()) { const X = x + s * 1.6, Z = z + (x > -100 ? 2 : 0); if (i % 2) glass(q, [X, p.y + 5.9, Z], 1.2), F.rod([X, 6.7, Z], [X, 7.55, Z], 0.025, iron, 6), glow(q, X, p.y + 5.4, Z, 1.9, 8); else { sheave(F, [X, 7.1, Z], 0.24); rope(F, [X + 0.2, 7.1, Z], [X + 0.22, 3.4, Z]); rope(F, [X - 0.2, 7.1, Z], [X - 0.24, 4.6, Z]); F.lathe([X + 0.22, 2.9, Z], [[0, 0], [0.12, 0.03], [0.13, 0.42], [0.05, 0.52], [0, 0.56]], iron, 10); } }
  k.stop(box2([-92.6, -22], 2.2, 5.6)); scaffold(q, -92.9, -44, p.y, H, 6.4, 1.8); k.stop(box2([-92.9, -44], 1.9, 6.6));
  for (const [x, z, a] of [[-93, -24, 0.1], [-92.6, -22.2, 0.5], [-93.2, -20.4, -0.1]]) crate(F.child([x, 0.42, z], a), 1.1, 0.84, 0.9); for (let i = 0; i < 5; i++) F.rod([-91.9 + i * 0.2, 0, -25.2], [-92 + i * 0.16, 2.6 + (i % 3) * 0.3, -26.8], 0.1, i % 2 ? canvas : pine, 10);
  // a rack of rolled cloths, planks that lean on the wall, a saw horse and the tools over it: nobody has tidied up since the last play
  const rack = (x, z, yaw, w) => { k.stop(box2([x, z], w + 0.2, 1.2, -yaw)); const G = q.M.child([x, p.y, z], yaw); for (const s of SIDES) { for (const v of SIDES) G.box([(s * w) / 2, 1.9, v * 0.45], [0.16, 3.8, 0.16], oak, 0, 0.02); G.beam([(s * w) / 2, 0.3, -0.45], [(s * w) / 2, 3.4, 0.45], 0.08, 0.08, tar, 0.01); } for (const [j, Y] of [0.35, 1.45, 2.55, 3.65].entries()) { for (const v of SIDES) G.box([0, Y, v * 0.45], [w, 0.14, 0.12], oak, 0, 0.02); if (j === 3) continue; const n = round(w / 0.36); for (let i = 0; i < n; i++) { const r = 0.12 + 0.05 * abs(sin(i * 2.3 + j)), u = ((i + 0.5) / n - 0.5) * (w - 0.3); if ((i * 5 + j * 3) % 7 === 0) continue; G.rod([u, Y + 0.07 + r, -0.7], [u + 0.02, Y + 0.07 + r, 0.74 + 0.16 * sin(i * 5 + j)], r, i % 3 ? canvas : pine, 10); } } };
  rack(-107.4, -55.6, 0, 5.2); rack(-124.6, -56.1, 0, 3.4); rack(-131.4, -55.4, 0, 3.6); k.stop(box2([-103.4, -55.6], 1.9, 1.5));
  for (let i = 0; i < 7; i++) F.beam([-104.2 + i * 0.27, 0, -54.9 + (i % 2) * 0.12], [-104.1 + i * 0.25, 3.6 + (i % 3) * 0.7, -56.4], 0.22, 0.05, i % 3 ? pine : oak, 0.01);
  for (const [x, z] of [[-115.6, -55.4], [-117.1, -55.9]]) { k.stop(box2([x, z], 1.5, 1.1)); crate(F.child([x, 0.45, z], 0.1 + x), 1.3, 0.9, 1.0); } crate(F.child([-116.3, 1.25, -55.7], 0.3), 1.0, 0.7, 0.8); glass(q, [-116.3, p.y + 2.3, -55.6], 0.9); glow(q, -116, p.y + 2, -53.4, 2, 9); for (const [x, z] of [[-110.2, -52.6], [-122.4, -53.2]]) for (let i = 0; i < 4; i++) F.ring([x, 0.06 + i * 0.09, z], 0.52 - i * 0.03, 0.055, i ? tar : pine, [H, 0, 0], 22, 6);
  for (const [x, z, w] of [[-114, -52.4, 1.9], [-112.4, -50.8, 1], [-129, -48.4, 1.8], [-121, -38, 2.4]]) c.stain(x, z, w, p.y);
  k.stop(box2([-112, -54.6], 2, 2)); projectorOnStool(q, -112, -54.6, p.y, [-106.4, p.y + 5.0, -57.5]); thrownTree(c, -106.2, p.y + 4.35, -57.2, 8.4, 8.4, LIMBS); c.w.lamps.push([-106.2, p.y + 5, -55.2, 2.2, p.y, 0xffc27a, 8]); stands(k, [[-118.6, -53.6], [-101, -14.4], [-132.6, -19]]); runner(q.S, [-112, -13], [-114, -46], 4, p.y + 0.012, { tone: 0.62 }); papers(q, F, [[-121, -47.5], [-118.5, -48.6], [-124, -46.8], [-109, -52]]); c.mark('dust', -118, -46, 9); c.mark('dust', -100, -36, 8);
}
// A lamp of the stage and the plinth under it are cut away together where they hide the hero, or not at all: every part of them asks for the place where
// the lamp itself stands, and so does its light. id: a room, lamps: where they stand, [x, z], y: how high the lamp is
const pieces = new Map();
function together(meshes, lamps, y) {
  const near = `vec4 stood=modelMatrix*vec4(transformed,1.); ${lamps.map(([x, z]) => `if(distance(stood.xz,vec2(${x.toFixed(2)},${z.toFixed(2)}))<1.3&&stood.y<${(y + 1.6).toFixed(2)}) stood.xyz=vec3(${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)});`).join(' ')} vStood=(viewMatrix*stood).xyz; vStoodTall=stood.y-hole.z;`, head = 'varying vec3 vStood; varying float vStoodTall;\n';
  for (const m of meshes) {
    const was = m.material; if (!/opens/.test(was.customProgramCacheKey?.() ?? '')) continue;
    if (!pieces.has(was)) { const n = was.clone(); n.userData = { ...was.userData, keep: true }; n.onBeforeCompile = (s, r) => { was.onBeforeCompile.call(n, s, r); s.vertexShader = head + s.vertexShader.replace('#include <fog_vertex>', near + '\n#include <fog_vertex>'); s.fragmentShader = head + s.fragmentShader.replace('hideAt(vHp,-vViewPosition,vTall)', 'hideAt(vHp,vStood,vStoodTall)'); }; n.customProgramCacheKey = () => was.customProgramCacheKey() + ' stage lamps'; pieces.set(was, n); }
    m.material = pieces.get(was);
  }
}
function projectorOnStool(q, x, z, y, to) { const F = q.M.child([x, y, z], 0.2); for (const [s, v] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { F.beam([s * 0.62, 0, v * 0.62], [s * 0.42, 1.2, v * 0.42], 0.13, 0.13, oak, 0.02); F.beam([s * 0.58, 0.25, v * 0.58], [-s * 0.47, 1.0, v * 0.47], 0.07, 0.05, tar, 0.01); } F.box([0, 1.24, 0], [1.2, 0.1, 1.2], oak, 0, 0.02); projector(q, x, z, y + 1.29, to, { plinth: false, wide: 2.9 }); }
function stage(k, q, c, p) {
  const cloth = [34, -105]; k.own = {
tree() {}, // the wood is in what is thrown on the cloth
    projector(P, a, y, to) { projector(q, P[0], P[1], p.y + y, [to[0] + (P[0] - 34) * 0.62, p.y + 6.1, to[1] + 0.5]); },
    cloth(P, h) { const F = q.M.child([0, p.y, 0], 0); screen(q, P[0], P[1] + 0.1, p.y + 0.95, h - 1.0, LIMBS); for (const s of SIDES) { rope(F, [34 + s * 7.5, h + 0.9, P[1]], [34 + s * 12.2, 10.6, -102.6], { sag: 0.5, r: 0.045 }); rope(F, [34 + s * 7.5, h * 0.55, P[1]], [34 + s * 11.9, 7.2, -103.2], { sag: 0.35, r: 0.035 }); } },
    pedestal(f) { const { S } = q; for (const [Y, w, h, t] of [[0, 1.6, 0.2, 0.5], [0.2, 1.16, 0.7, 0.6], [0.9, 1.45, 0.18, 0.74]]) S.block(f[0], p.y + Y + h / 2, f[1], w, h, w, 0, t, { b: 0.05 }); cluster(q, f[0], p.y + 1.08, f[1], { r: 0.55, n: 11, k: 1.3, light: 2 }); for (const s of SIDES) drip(q, f[0] + s * 0.72, p.y + 1.08, f[1], [s, 0], 1.2, { drop: 0.95, near: true }); },
    rail(P) { k.stop(box2(P, 24, 1.1)); parapet(q, line(c, { x: P[0] - 12, y: P[1] }, { x: P[0] + 12, y: P[1] }, { x: 0, y: 1 }, p.y), { v: 0.1, wax: 0.95, gone: 0.05, tone: 0.62 }); },
  }; theatreRooms['shadow-play'](k); const y = p.y; k.layer = 'structure';
  // the light on the cloth, and what it gives back to the floor
  for (const u of SIDES) { c.w.lamps.push([34 + u * 9.6, y + 4, -100.4, 2.6, y, 0xffc27a, 11]); spot(c, [34 + u * 7.7, y + 5, cloth[1] - 1.2], [0, 1], 7, 11, { k: 0.1, colour: 0xffb860 }); } spill(c.w, 34, y + 0.7, cloth[1] + 1.3, 3.4, { size: [6.2, 0.6], colour: 0xffd898, power: 0.5 }); // the steps and the piers at its sides have some of it
  spill(c.w, 34, y, cloth[1] + 7, 17, { size: [6, 0], colour: 0xffc880, power: 0.5 }); spill(c.w, 34, y, cloth[1] + 3.4, 8, { size: [5, 0], colour: 0xffd898, power: 0.22 }); for (const x of [28, 34, 40]) c.w.lamps.push([x, y + 3.6, -99.5, 1.5, y, 0xffd9a0, 15]); c.w.halos.push([34, y + 5.6, -104, 9, 0x4a3818]);
  // the floor outside the medallion: a wide border of setts between two courses along the edge, and large fields, trodden or dark with soot, within it
  { const at = (k) => p.outline.map(([a, b]) => [34 + (a - 34) * k, -84 + (b + 84) * k]), A = at(0.84), B = at(0.54), n = A.length; c.overlay(A.map((v, i) => [v, A[(i + 1) % n], B[(i + 1) % n], B[i]].map(([a, b]) => [a, y + 0.005, b])), 'setts', 'warm', 0.92);
    const course = (L, w, tone) => q.S.part('paving', () => L.forEach((v, i) => { const o = L[(i + 1) % n], l = hypot(o[0] - v[0], o[1] - v[1]), m = round(l / 1.8); for (let j = 0; j < m; j++) { const u = (j + 0.5) / m, X = v[0] + (o[0] - v[0]) * u, Z = v[1] + (o[1] - v[1]) * u; if (Z > -101.5 || abs(X - 34) > 17) q.S.block(X, y - 0.047 + q.S.R(-0.004, 0.003), Z, w, 0.13, l / m - 0.02, atan2(o[0] - v[0], o[1] - v[1]), tone * q.S.R(0.9, 1.1), { b: 0.015 }); } })); course(A, 0.5, 0.62); course(B, 0.8, 0.82); course(at(0.522), 0.22, 0.22);
    glaze(c, p, { runs: [], fields: [[1.06, 1, 0.92], [0.84, 0.84, 0.9], [0.8, 0.84, 0.94], [1.1, 1, 0.9]], ways: [[34, -71, 34, -57], [22, -78, -2, -70], [46, -80, 70, -84]], eye: [34, -84, 14.2], tread: [2.6, 1] }); }
  lampFloor(c, 34, y, -84, 11.5, 'shade', 1.6); for (const s of SIDES) { for (const [u, v, n] of [[8.3, 2.5, 9], [9.8, 0.4, 8]]) cluster(q, 34 + s * u, y, cloth[1] + 1.4 + v, { r: 0.5, n, k: 1.1, light: 0.5 }); /* few, and at the ends: on the steps before the cloth they would burn out the light of the lamps */ for (let i = 0; i < 4; i++) drip(q, 34 + s * (1.4 + i * 1.65), y + 0.7, cloth[1] + 1.25, [0, 1], 1.1, { drop: 0.6, near: true, deep: 0.5, crest: true }); }
  // what fed the lamps: cables that lie along the flags to a board on either side, wax that ran from the plinths, and the gear of the last night
  const F = q.M.child([0, y, 0], 0), cable = (P) => F.put(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(([a, b]) => new T.Vector3(a, 0.05, b))), P.length * 9, 0.05, 5), [0, 0, 0], tar);
  for (const s of SIDES) { const X = (u) => 34 + s * u; cable([[X(6.7), -79.4], [X(9), -77.6], [X(12.4), -80.2], [X(15.2), -85.6], [X(18.4), -88], [X(20.3), -93.4], [X(20.7), -98.3]]); cable([[X(0.9), -89.6], [X(3.4), -91.8], [X(8.2), -91], [X(13), -93.4], [X(17.6), -93.2], [X(20), -95.6], [X(21), -98.3]]);
    for (const [u, z, r] of [[7.6, -78.2, 1.5], [9.3, -77.3, 0.8], [4.6, -80.9, 0.9], [15.6, -94.6, 2.2]]) c.stain(X(u), z, r, y);
    const g = [X(21.2), -99.4]; k.stop(box2(g, 3.6, 2)); const G = q.M.child([g[0], y, g[1]], -s * 0.12); crate(G.child([-0.9, 0.55, 0], 0.08), 1.5, 1.1, 1.2); crate(G.child([0.8, 0.45, 0.1], -0.14), 1.2, 0.9, 1.1); crate(G.child([-0.75, 1.5, -0.05], 0.3), 1.0, 0.75, 0.9); for (let i = 0; i < 5; i++) G.rod([0.5 + i * 0.2, 0.9 + (i % 2) * 0.1, -0.5], [0.3 + i * 0.26, 3.2 + (i % 3) * 0.3, -1.0], 0.1, i % 2 ? canvas : pine, 10); for (let i = 0; i < 4; i++) G.ring([1.9 * s, 0.06 + i * 0.09, 0.9], 0.5 - i * 0.03, 0.055, tar, [H, 0, 0], 22, 6); glass(q, G.world([-0.75, 2.5, 0]), 0.9); glow(q, g[0], y + 2, g[1] + 1.6, 2.2, 9); }
  // the ribs of the apse: lamps, wax and altars of candles between them
  for (let i = 0; i < 7; i++) { const d = i * 30 - 90, P = polar([34, -96], 15, d), n = [-sin(rad(d)), cos(rad(d))]; apse(q, P, d, n, y); bracketLamp(q, P[0] + n[0] * 0.95, y + 7.2, P[1] + n[1] * 0.95, n, 1.35, { light: 1.8 }); }
  stands(k, [[24.6, -98.6], [43.4, -98.6], [18, -100], [50, -100]]); // along the sides they stand where people stood: one great heap of them, a smaller one by it, and then nothing for a long way
  for (const s of SIDES) for (const [u, z, r, n] of [[13.9, -59.4, 0.95, 17], [12.7, -61.4, 0.5, 6], [14.1, -68.6, 0.6, 8], [30.4, -74.2, 1.05, 19], [29.3, -76.6, 0.55, 7], [30.9, -87.6, 0.85, 13], [29.9, -89.4, 0.4, 4]]) { cluster(q, 34 + s * u, y, z + s * 0.5, { r, n, k: 0.75 + r * 0.5, deep: 0.85, yaw: u + s, light: 0.5 + r * 0.6, heap: 0.14 }); if (n > 12) c.stain(34 + s * (u - 1.1), z + 0.6, r * 1.9, y); }
}

const rooms = {
  'latecomers-landing'(k, q, c, p) { k.own = { projector(P, a, y, to) { projector(q, P[0], P[1], p.y + y, [to[0], p.y + 1.4, to[1]]); } }; theatreRooms['latecomers-landing'](k); c.mark('rose', -148, 128, 8); stands(k, [[-160, 131], [-139, 137.4]]); },
  'empty-benches': benches, 'cutting-room': cutting, 'shadow-play': stage,
  'lens-closet'(k, q, c, p) { k.own = { optics: ([x, z]) => { k.stop(box2([x, z], 1.7, 4.4)); optics(q, x, z, p.y); } }; theatreRooms['lens-closet'](k); sun(q, -184, -36, p.y, 4, 12, { bed: true, inks: INLAY }); for (const d of [30, 150, 210, 330]) { const [x, z] = polar([-184, -36], 8.4, d); cluster(q, x, p.y, z, { r: 0.6, n: 9, k: 1, light: 1.2 }); } },
  'lamp-hoist'(k, q, c, p) { k.skin = new Map([[0x687179, oak], [0x9ca1a6, oak]]); theatreRooms['lamp-hoist'](k); k.skin = undefined; sun(q, 12, 62, p.y, 5.3, 12, { bed: true, inks: INLAY }); k.stop(box2([-4.7, 57.6], 1.9, 6)); scaffold(q, -4.7, 57.6, p.y, H, 5.4, 1.7, { ladder: -1 }); stands(k, [[23.2, 51], [3.4, 77.6]]); },
  'stage-foot'(k, q, c, p) { theatreRooms['stage-foot'](k); sun(q, -26, -30, p.y, 4.6, 12, { bed: true, inks: INLAY }); stands(k, [[-30, -41], [-33.6, -21]]); },
  'behind-the-cloth'(k, q, c, p) { theatreRooms['behind-the-cloth'](k); k.stop(box2([93.4, -143.4], 1.6, 1.6)); const F = q.M.child([93.4, p.y, -143.4], 0.4); crate(F.child([0, 0.5, 0], 0), 1.2, 1, 1.1); crate(F.child([0.1, 1.35, 0], 0.4), 0.8, 0.7, 0.8); sun(q, 84, -152, p.y, 5, 12, { bed: true, inks: INLAY }); for (const x of [75.4, 92.6]) for (const z of [-148.6, -153.8]) cluster(q, x, p.y, z, { r: 0.55, n: 9, k: 1, light: 1.4 }); },
};
const ADRIFT = [[-190, 90, -8, 12, 12], [-150, 60, -8, 11, 11], [-30, 110, -8, 12, 12], [-150, -80, -6, 12, 13], [-60, -80, -8, 11, 12], [-40, -110, -5, 12, 13], [100, -60, -6, 12, 12], [70, 20, -8, 12, 12], [-60, 10, -12, 9, 10], [120, -110, 0, 13, 13], [40, -160, -3, 12, 13]];
function beyond(c) {
  // the Candle Tower, from behind
  const [x, z] = [-76, 150], y = -12, k = 2.4, id = 'candle tower rock', { S } = c.area(id); S.part('adrift', () => { boulder(S, [x, y - 8.2, z], [31, 13, 28], 47, [0.27, 0.28, 0.32], { detail: 9 }); }); model(c, 'lampTower', x, y - 0.6, z, PI, k, 9); c.w.halos.push([x, y + 27 * k, z, 26, 0x7a431c]); c.far.push([x, z, 34]); closeArea(c, id);
  for (const [name, pts, pattern, opt] of surroundings(c)) distant(c, name, (far) => walk(far, pts, pattern, opt)); adrift(c, ADRIFT, [-20, 0]);
  clouds(c, [[-148, 100, 130], [-100, 100, 130], [-86, 20, 130], [-120, -80, 140], [-190, -10, 120], [10, 40, 130], [-20, -50, 120], [34, -40, 120], [34, -130, 140], [84, -180, 130], [90, -110, 130], [-60, -30, 110], [60, 20, 130]], { x: -40, z0: 200, z1: -260, tint: [0x6c7c9c, 0x7a89a8], near: 0x8092b0, haze: 0x5a6a88, high: [[-160, -240, 20, 170], [20, -290, 30, 170], [190, -240, 16, 150], [-260, -60, 20, 150]] });
}
const level = finished({ rooms, look, beyond, tone: { expo: 1.12, sat: 0.98 } }), { fitPlan, view, workshop, road, beyond: around } = level;
function room(c, p) {
  const n = c.w.g.children.length; level.room(c, p); if (c.w.fit) return;
  const L = { 'shadow-play': ['projector-left', 'projector-right', 'projector-far'] }[p.id]; if (L) together(c.w.g.children.slice(n), L.map((id) => { const { x, y } = c.lay.items.get(id); return [x, y]; }), p.y + LAMP);
}
export { fitPlan, view, workshop, room, road };
export { around as beyond, look };
