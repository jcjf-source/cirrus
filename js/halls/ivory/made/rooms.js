// A finished level of The Ivory Throne. The grey parts are gone through once without being drawn, so that whatever is solid stays where the plan has
// it; then the ground is laid, and the same parts are gone through again, each as the finished thing (made.js).
import { flames } from '../../../firelight.js';
import { layGlow } from '../../choir/light.js';
import { marks, seal as greySeal } from '../../realms/workshop.js';
import { crossing as greyCrossing } from '../../realms/ground.js';
import { scoped } from '../../realms/fitting.js';
import { Ivory } from './bench.js';
import './parts.js';
import './knights.js';
import './heroes.js';
import { medal } from './special.js';
import { coffer, court, crossing, deck, nearRim, rampAt, seal, stepAt } from './ground.js';
import './castle.js';
import { enclose, litter } from './dress.js';
import { beyond, ranges } from './vista.js';

export function workshop(w, palette) {
  const courts = new Map(), all = []; if (w.lay.view) w.lay.view.tone = { expo: w.lay.visit?.folder === 'keep-it-dark' ? 0.74 : 0.96, sat: 0.92, glow: 0.18 };
  return { w, lay: w.lay, palette, look: {}, watching: [], motions: [], fires: [], flames: [], panel: null, courts, all, finished: true,
    sink: (x, z) => { for (const q of all) if (Math.abs(x - q.o[0]) < q.R * 1.45 && Math.abs(z - q.o[1]) < q.R * 1.45) return stepAt(q, x, z); return 0; }, step: (x, z) => all.some((q) => nearRim(q, x, z, 0)), uneven: (p, r) => all.some((q) => nearRim(q, p[0], p[1], r)),
    update(time) { for (const m of this.motions) { const { mesh, centre, axis, kind, amplitude, speed, phase } = m; if (!mesh) continue; if (m.animate) { m.animate(m, time); continue; } const a = speed * time + phase; if (kind === 'slide') { mesh.position.y = amplitude * Math.sin(a); continue; } mesh.quaternion.setFromAxisAngle(axis, kind === 'swing' ? amplitude * Math.sin(a) : a); mesh.position.copy(centre).applyQuaternion(mesh.quaternion).negate().add(centre); } },
    material: () => null, ground() {}, finish() {}, dispose() {} };
}
// without drawing: what may be walked into. What it hangs in motion is hung again by the second round
function measure(k, f) { const n = k.c.motions.length; k.muted = true; k.carpets = []; k.flats = []; k.note = (name, a) => { if (name === 'grate') k.flats.push([a[0], Math.hypot(a[2] ?? 4, a[3] ?? 3) / 2]); if (name === 'seal' || name === 'field' || name === 'board' || name === 'scales') k.flats.push([a[0], 3]); if (name === 'runner') k.carpets.push([a[0], a[1], a[2] ?? 6]); }; f(); k.muted = false; k.still = true; k.c.motions.length = n; }
export function room(c, p, style) {
  const k = new Ivory(c, p), build = () => { k.layer = 'structure'; scoped(style.rooms, k.folder, p.id)?.(k, p); }; measure(k, () => { build(); marks(k); });
  const q = court(k); if (q) { c.courts.set(p.id, q); c.all.push(q); }
  deck(k); if (q?.plain) medal(k, q.o, Math.min(q.R - q.n * q.tread - 1.3, q.medal ?? 7), q.points, q.a * 57.3); build(); k.layer = 'structure'; for (const t of c.lay.plan.items) if (t.parent === p.id && t.type === 'treasure') k.low([t.x, t.y], () => coffer(k, [t.x, t.y])); enclose(k); litter(k); k.flush();
}
export function road(c, b, style) {
  const k = new Ivory(c, b, 0), build = () => { k.layer = 'structure'; scoped(style.roads, k.folder, b.id)?.(k, b); }; measure(k, () => { build(); if (b.way === 'secret') greySeal(k, b); }); crossing(k, b); build(); if (b.way === 'secret') seal(k, b); k.flush();
}
export function horizon(c) {
  const k = new Ivory(c, { id: 'Horizon', outline: null }, 0); k.still = true; beyond(k); k.flush();
  { const far = new Ivory(c, { id: 'Ranges', outline: null }, 0), first = c.w.g.children.length; far.still = true; ranges(far); far.flush(); for (const m of c.w.g.children.slice(first)) { m.frustumCulled = false; m.onBeforeRender = (r, s, cam) => { m.matrixWorld.makeTranslation(cam.matrixWorld.elements[12], 0, cam.matrixWorld.elements[14]); }; } }
  const { lay, w } = c, flat = lay.ground; lay.ground = (x, z) => { const y = flat(x, z); for (const q of c.all) if (Math.abs(x - q.o[0]) < q.R * 1.45 && Math.abs(z - q.o[1]) < q.R * 1.45) return y + rampAt(q, x, z); return y; };
  if (c.flames.length) w.g.add(flames(c.flames, w.time, true)); layGlow(w, { ruby: [], fire: c.fires });
}
void greyCrossing;
