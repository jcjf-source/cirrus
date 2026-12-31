// What lies round the Vigil: Ignace's Candle Tower to the north, ruins adrift on rocks of their own, and the clouds under all of it.
import { closeArea } from '../pack.js';
import { cloud, mist } from '../air.js';
import { boulder } from '../stone.js';
import { own } from '../stone.js';
import { prop, propMat } from '../../realmprops.js';
import { islet } from '../ruins.js';

const { sin, PI } = Math;
const ADRIFT = [[30, -230, 4, 13, 14], [215, -240, 10, 13, 13], [5, 25, -8, 8, 7], [40, 32, -6, 9, 8], [185, 15, -4, 11, 10], [-120, 50, -6, 10, 10], [160, -62, -3, 8, 8], [62, -200, -2, 11, 12], [176, -232, -4, 10, 11], [-60, 38, -9, 8, 9], [70, -286, 2, 11, 13], [172, -290, 6, 12, 12], [-190, -40, -7, 11, 12], [20, -140, -6, 12, 13]];

// The Candle Tower is the model that was made after its own turnaround (tools/props_lamps11.mjs), with a buttress on either side. Stone at this
// distance is lost in the haze, so here the tower is seen by the light of its own candles, and only its foot goes under in the cloud
let glowing;
function candlelitStone() {
  if (glowing) return glowing; const from = propMat('lamps'); glowing = own(from.clone()); glowing.fog = false;
  glowing.onBeforeCompile = (s, r) => {
    from.onBeforeCompile(s, r);
    // it stands past the camera's reach from the far rooms: the last of the depth range is stretched to hold it
    s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
{ float far=-mvPosition.z; if (far>300.) gl_Position.z=gl_Position.w*(.99904+.0006*min(1.,(far-300.)/300.)); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 at=vCandle, own=min(diffuseColor.rgb,vec3(1.)); vec3 nw=normalize(cross(dFdx(at),dFdy(at))); float up=.5+.5*nw.y, turn=.5+.5*nw.x; outgoingLight=min(outgoingLight,vec3(1.))*.16+own*mix(vec3(.17,.1,.052),vec3(.5,.35,.205),up*.75+turn*.25)*(.55+.45*smoothstep(.1,.7,own.g)); outgoingLight=mix(outgoingLight,vec3(.045,.06,.095),.1+.55*smoothstep(3.,-8.,at.y)); }
#include <opaque_fragment>`);
  };
  glowing.customProgramCacheKey = () => from.customProgramCacheKey() + ' far tower'; return glowing;
}
export function model(c, kind, x, y, z, yaw, k, every) {
  if (c.w.fit) { c.put(kind, x, z, yaw, k, y); return; }
  const g = prop(kind), turn = (p) => [x + (Math.cos(yaw) * p[0] + sin(yaw) * p[2]) * k, y + p[1] * k, z + (Math.cos(yaw) * p[2] - sin(yaw) * p[0]) * k]; g.position.set(x, y, z); g.rotation.y = yaw; g.scale.setScalar(k); g.traverse((m) => { if (m.isMesh) { m.material = candlelitStone(); m.castShadow = m.receiveShadow = m.frustumCulled = false; } }); c.w.g.add(g);
  (c.w.night.records[kind].sockets ?? []).forEach(({ at, size = 1, unlit, kind: what }, i) => { if (unlit || !/wick|lamp|flame/.test(what)) return; const p = turn(at); (c.w.wicks ??= []).push([...p, 0.15 * k * size]); if (i % every === 0) c.w.halos.push([p[0], p[1] + 0.3, p[2], k * size * 1.5, 0xb8702f]); });
}

export function abyss(c) {
  const x = 120, y = -11, z = -346, k = 2.8, id = 'candle tower rock', { S } = c.area(id);
  S.part('adrift', () => { boulder(S, [x, y - 7, z], [44, 25, 34], 47, [0.27, 0.28, 0.32], { detail: 9 }); for (const s of [-1, 1]) boulder(S, [x + s * 27, y - 6, z + 1], [25, 19, 21], 51 + s, [0.25, 0.26, 0.3], { detail: 7 }); });
  model(c, 'lampTower', x, y, z, 0, k, 11); for (const s of [-1, 1]) model(c, 'lampFlank', x + s * 4.85 * k, y, z, s < 0 ? PI : 0, k, 9); c.far.push([x, z, 50]); closeArea(c, id);
  for (const [a, h, d, r] of [[0, 27, -2, 34], [0, 14, -4, 60]]) c.w.halos.push([x + a * k, y + h * k, z + d * k, r, 0x6e3a18]);
  for (const [i, [u, v, h, w, H]] of ADRIFT.entries()) { const a = 'adrift ' + i, Q = c.plan.thrift(c.area(a).S, a); islet(c, Q, u, h, v, Math.atan2(100 - u, -60 - v) * 0.5, { w, h: H, seed: i + 3, tone: 0.4 }); closeArea(c, a); }
  if (c.w.fit) return; const R = c.R;
  for (const [u, h, v, w] of [[88, -13, -306, 90], [150, -14, -300, 100], [118, -17, -296, 120], [60, -9, -330, 80], [184, -9, -330, 80]]) cloud(c, u, h, v, w, 24, 0x8ea2bf, 0.72);
  mist(c, x, y + 46, z - 26, 120, 110, 0xa86a30, 0.3);
  for (let i = 0; i < 18; i++) { const v = 90 - i * 27; for (const s of [-1, 1]) cloud(c, 60 + s * R(60, 190), R(-22, -12), v + R(-8, 8), R(110, 180), R(30, 46), i % 2 ? 0x7f93b4 : 0x8ba4c0, 0.62); }
  for (const [u, v, w] of [[20, -40, 120], [-40, 30, 130], [60, 20, 90], [10, -70, 120], [90, -70, 60], [150, -70, 70], [40, -150, 110], [205, -150, 120], [70, -225, 90], [170, -225, 90], [120, -290, 170], [30, -300, 150], [215, -300, 150], [-130, 40, 110], [-150, -50, 120], [170, 30, 110]]) { cloud(c, u, -13, v, w, 26, 0x93a9c8, 0.7); mist(c, u, -7, v + 4, w * 0.9, 24, 0x6f88ae, 0.28); }
}
