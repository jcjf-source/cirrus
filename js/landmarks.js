// Painted landmarks for the quiet walks. The realm builders own their
// footprints, so missing textures can fall back to the existing scenery.
import { prop, propHere } from './realmprops.js';

const phase = a => Math.atan2(Math.sin(a), Math.cos(a));
// Part coordinates and limits are recorded in tools/propsockets_<realm>.json.
const motion = {
  seaBuoy: ({ bell }, t) => { bell.rotation.z = .21 * Math.sin(1.93 * t); },
  seaPearl: ({ lid }, t) => { lid.rotation.x = .31 - .31 * Math.cos(.64 * t); },
  hoursClock: ({ pendulum, minute, hour }, t) => {
    pendulum.rotation.z = .19 * Math.sin(Math.PI * t);
    minute.rotation.z = phase(-t * .26);
    hour.rotation.z = phase(-t * .26 / 12);
  },
  hoursGnomon: ({ wheel }, t) => { wheel.rotation.y = phase(.12 * t); },
  archivePress: ({ wheel, pinion, platen }, t) => {
    const a = t * 1.47;
    wheel.rotation.x = phase(a);
    pinion.rotation.x = phase(-a * 18 / 7);
    platen.position.y = platen.userData.pressY - .11 + .4 * Math.cos(a);
  },
  foundryCrucible: ({ crucible, melt }, t) => {
    crucible.rotation.x = melt.rotation.x = .43 - .41 * Math.cos(t * .91);
  },
  winterReliquary: ({ ember }, t) => { ember.rotation.y = phase(t * .77); },
  gardenTwinSun: ({ sun, moon }, t) => {
    sun.rotation.y = .41 * Math.sin(.94 * t);
    moon.rotation.y = -sun.rotation.y;
  },
  unsettingRing: ({ inner }, t) => { inner.rotation.x = phase(t * .31); },
};

export function landmark(w, name, x, z, yaw = 0, scale = 1, y = 0) {
  if (!w.lay.walking || !propHere(name)) return false;
  const body = prop(name);
  body.position.set(x, y, z);
  body.rotation.y = yaw;
  body.scale.setScalar(scale);
  body.userData.landmark = name;
  const move = motion[name];
  if (move) {
    const parts = Object.fromEntries(body.children.map(m => [m.name, m]));
    if (parts.platen) parts.platen.userData.pressY = parts.platen.position.y;
    w.anim.push((t, steady) => move(parts, steady ? 0 : t));
  }
  w.g.add(body);
  return true;
}
