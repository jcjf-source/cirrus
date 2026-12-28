// Fetched with the realm. A world owns its transforms, flames and floor.
// Only the decoded geometry, paintings and materials are shared across trips.
import { T } from './gfx.js';
import { prop, propMat, scatter } from './realmprops.js';
import { nightFloor } from './night_floor.js';
import { travel } from './night_motion.js';
import { nightPath } from './night_path.js';
import { nightVisibility } from './night_visibility.js';

const { sin, cos, PI, abs } = Math;

let glass;
function illuminate(group) {
  if (group.name !== 'stairRose') return;
  if (!glass) {
    const base = propMat('stair');
    glass = base.clone();
    glass.onBeforeCompile = base.onBeforeCompile;
    glass.customProgramCacheKey = base.customProgramCacheKey;
    glass.emissiveMap = base.map;
    glass.emissive.setScalar(0.87);
  }
  group.traverse(m => { if (m.name === 'panes') m.material = glass; });
}

function sockets(w, data, { x, y, z, scale, yaw, scaleX }) {
  let cluster, bright = 0;
  for (const { kind, at, size = 1, part, unlit } of data.sockets ?? []) {
    if (unlit || (part !== 'main' && part !== 'panes')) continue;
    const sx = x + cos(yaw) * at[0] * scaleX + sin(yaw) * at[2] * scale;
    const sz = z - sin(yaw) * at[0] * scaleX + cos(yaw) * at[2] * scale;
    const sy = y + at[1] * scale, k = scale * size;
    if (kind === 'wick' || kind === 'lamp' || kind === 'flame') {
      (w.wicks ??= []).push([sx, sy, sz, k * (kind === 'wick' ? 0.21 : 0.32)]);
      w.halos.push([sx, sy + k * 0.14, sz, k * (kind === 'wick' ? 0.77 : 1.18)]);
      bright += k;
      if (!cluster || sy < cluster[1]) cluster = [sx, sy + k * 0.15, sz];
    } else if (kind === 'smoke') {
      w.smokes.push([sx, sy, sz, k * 1.14]);
    } else if (kind === 'light') {
      w.halos.push([sx, sy, sz, k * 6.4, 0xa43956]);
      w.glints.push([sx, sy, sz, 0.74, y, 0xce6072]);
    }
  }
  // A shelf of tiny candles shares one pool and at most one nearest point light.
  if (cluster) {
    const intensity = Math.min(1.1, 0.29 + 0.079 * bright);
    (bright > 1.5 ? w.lamps : w.glints).push([...cluster, intensity, y > 2 ? 0 : y, 0xffaf59]);
  }
}

export function nightStage(w, realm, records, tile) {
  const lamps = realm === 'lamps';
  const groups = new Map(), machines = [];
  const visibility = nightVisibility();
  function place(kind, x, z, yaw = 0, scale = 1, y = 0, scaleX = scale) {
    const data = records[kind], pose = { x, y, z, yaw, scale, scaleX };
    sockets(w, data, pose);
    if (!data.moving) {
      if (!groups.has(kind)) groups.set(kind, []);
      groups.get(kind).push(pose);
      return;
    }
    const g = prop(kind);
    g.position.set(x, y, z);
    g.scale.set(scaleX, scale, scale);
    g.rotation.y = yaw;
    w.g.add(g);
    for (const [part, { at, axis, slide }] of Object.entries(data.moving)) {
      const m = g.getObjectByName(part);
      const along = new T.Vector3(...axis);
      const phase = abs(x * 2.3 + z * 0.71) % (2 * PI);
      machines.push({ x, z, animate(t) {
        const d = travel(part, t, phase);
        if (slide) m.position.fromArray(at).addScaledVector(along, d);
        else m.quaternion.setFromAxisAngle(along, d);
      } });
    }
  }
  function flush() {
    for (const [kind, list] of groups) {
      const g = scatter(kind, list, null, Infinity);
      illuminate(g);
      visibility.track(g);
      w.g.add(g);
    }
    groups.clear();
  }
  function update(t, camera, steady) {
    if (steady) return;
    for (const m of machines) {
      if (abs(m.x - camera.position.x) < 55 && abs(m.z - camera.position.z) < 72) m.animate(t);
    }
  }
  function court(p, plan) {
    for (const a of [...plan.anchors, ...plan.gallery]) {
      place(a.kind, p.x + a.x, p.z + a.z, a.yaw, a.scale, a.y);
    }
    // The cooled wax and the brass cornice hang from the first tread.
    const r = 18.54, count = 25;
    for (let i = 0; i < count; i++) {
      const a = (i - 13) * 2 / r;
      place(lamps ? 'lampApron' : 'stairApron', p.x + r * sin(a), p.z - r * cos(a), -a, 1, 0.38);
    }
  }
  return { realm, place, court, flush, update, prepare: visibility.prepare,
    floor: plan => nightFloor(w, plan, tile), ...nightPath(w, realm, place, tile) };
}
