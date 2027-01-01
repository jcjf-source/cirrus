// A finished level of The Winter Basilica. As in the Ivory Throne, the grey parts are gone through once without being drawn, so that whatever is solid
// stays where the plan has it; then the floor is laid, and the same parts are gone through again, each as the finished thing (made.js).
import { flames } from '../../../firelight.js';
import { layGlow } from '../../choir/light.js';
import { marks, seal as greySeal } from '../../realms/workshop.js';
import { scoped } from '../../realms/fitting.js';
import { workshop as ivory } from '../../ivory/made/rooms.js';
import { coffer, rampAt, seal } from '../../ivory/made/ground.js';
import { sparks, steam } from '../../foundry/made/vapour.js';
import { Winter } from './bench.js';
import { flow, lake, tints } from './materials.js';
import './parts.js';
import './ice.js';
import './relics.js';
import { MORE } from './heroes.js';
import { court, crossing, deck } from './ground.js';
import { enclose, litter } from './dress.js';
import { beyond, ranges } from './vista.js';
import { aurora, snowfall } from './air.js';
import { LAND } from './plan.js';

export function workshop(w, palette) {
  const c = ivory(w, palette), land = LAND[w.lay.visit?.folder] ?? {}, turn = c.update; if (w.lay.view) w.lay.view.tone = { expo: land.gloom ?? 1, sat: 0.96, glow: 0.2 };
  for (const p of w.lay.P) if (land[p.id]?.main) p.main = true; const low = Math.min(0, ...w.lay.P.map((p) => p.y)); if (w.fog) w.fog.far = 215.88 + Math.round(-low); return Object.assign(c, { land, low, sparks: [], steams: [], update(time) { flow.value = time; lake.value = w.lay.ice?.level ?? -999; tints.ice.value.setRGB(...(land.ice ?? [1, 1, 1])); tints.flag.value.setRGB(...(land.stone ?? [1, 1, 1])); turn.call(this, time); } });
}
// without drawing: what may be walked into, and what must have level floor under it
const LEVEL = { church: 9, shrine: 3.4, cold: 3.4, doors: 7, reflection: 4, compass: 0, fire: 4.4, crystal: 0, sign: 3.6, fallenBell: 8 };
function measure(k, f) {
  const n = k.c.motions.length, { hypot } = Math; k.muted = true; k.flats = []; k.carpets = []; k.note = (name, a) => { const p = a[0]; if (!Array.isArray(p) || p.length !== 2) return; if (name === 'pier' && !a[4]) k.heavy.push([p[0], p[1], (a[3] ?? 2.4) * 0.62]); if (name === 'bowl' && !a[3]) k.heavy.push([p[0], p[1], (a[2] ?? 1.28) * 0.95]); if (LEVEL[name]) k.flats.push([p, LEVEL[name]]); if (name === 'plinth' && !a[5] && hypot(a[1], a[2]) > 3) k.flats.push([p, hypot(a[1], a[2]) / 2]); };
  f(); k.muted = false; k.still = true; k.c.motions.length = n;
}
export function room(c, p, style) {
  const k = new Winter(c, p), build = () => { k.layer = 'structure'; scoped(style.rooms, k.folder, p.id)?.(k, p); }; measure(k, () => { build(); marks(k); });
  const q = court(k); if (q) { c.courts.set(p.id, q); c.all.push(q); }
  deck(k); build(); k.layer = 'structure'; for (const t of c.lay.plan.items) if (t.parent === p.id && t.type === 'treasure') k.low([t.x, t.y], () => coffer(k, [t.x, t.y])); enclose(k); MORE[p.id]?.(k); litter(k); k.flush();
}
export function road(c, b, style) {
  const k = new Winter(c, b, 0), build = () => { k.layer = 'structure'; scoped(style.roads, k.folder, b.id)?.(k, b); }; measure(k, () => { build(); if (b.way === 'secret') greySeal(k, b); }); crossing(k, b); build(); if (b.way === 'secret') seal(k, b); k.flush();
}
export function horizon(c) {
  const k = new Winter(c, { id: 'Horizon', outline: null }, 0); k.still = true; k.heavy = []; beyond(k); k.flush();
  { const far = new Winter(c, { id: 'Ranges', outline: null }, 0), first = c.w.g.children.length; far.still = true; ranges(far); far.flush(); for (const m of c.w.g.children.slice(first)) { m.frustumCulled = false; m.onBeforeRender = (r, s, cam) => { m.matrixWorld.makeTranslation(cam.matrixWorld.elements[12], c.low, cam.matrixWorld.elements[14]); }; } }
  const { lay, w, land } = c, flat = lay.ground; lay.ground = (x, z) => { const y = flat(x, z); for (const q of c.all) if (Math.abs(x - q.o[0]) < q.R * 1.45 && Math.abs(z - q.o[1]) < q.R * 1.45) return y + rampAt(q, x, z); return y; };
  if (c.flames.length) w.g.add(flames(c.flames, w.time, true)); if (c.sparks.length) w.g.add(sparks(c.sparks, w.time)); if (c.steams.length) w.g.add(steam(c.steams, w.time, w.pal.fog)); w.g.add(snowfall(w.time, land.cave ? 900 : 2600)); if (!land.cave) aurora(w.dome, land.aurora ?? 1); layGlow(w, { ruby: [], fire: c.fires.map(([x, y, z, s, r]) => [x, y, z, s * 0.34 * (land.fire ?? 1), r]) });
}
