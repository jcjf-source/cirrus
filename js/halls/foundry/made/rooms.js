// A finished level of the Foundry of Wings. As in the Ivory Throne, the grey parts are gone through once without being drawn, so that whatever is solid
// stays where the plan has it; the ground is laid with holes where the pits are; then the same parts are gone through again, each as the finished thing.
import { flames } from '../../../firelight.js';
import { layGlow } from '../../choir/light.js';
import { marks, seal as greySeal } from '../../realms/workshop.js';
import { scoped } from '../../realms/fitting.js';
import { workshop as ivory } from '../../ivory/made/rooms.js';
import { coffer, inside, seal } from '../../ivory/made/ground.js';
import { Foundry, at } from './bench.js';
import { flow } from './materials.js';
import './iron.js';
import { gutter } from './floor.js';
import './forge.js';
import './wings.js';
import './heroes.js';
import './yards.js';
import { bays, court, crossing, deck } from './ground.js';
import { enclose, litter } from './dress.js';
import { beyond, ranges } from './vista.js';
import { sparks, steam } from './vapour.js';
import { close, level } from './pits.js';
import { LAND } from './plan.js';

export function workshop(w, palette) {
  const c = ivory(w, palette), folder = w.lay.visit?.folder, land = LAND[folder] ?? {}, turn = c.update; if (w.lay.view) w.lay.view.tone = { expo: land.gloom ?? 1.04, sat: 0.94, glow: 0.2 };
  for (const p of w.lay.P) if (land[p.id]?.main) p.main = true; return Object.assign(c, { land, dark: land.dark, sink: (x, z) => { for (const q of c.all) if (inside(q, x, z) > 0) return level(q, x, z); return 0; }, step: (x, z) => c.all.some((q) => close(q, x, z, 0)), uneven: (p, r) => c.all.some((q) => close(q, p[0], p[1], r)), steams: [], sparks: [], update(time) { flow.value = time; turn.call(this, time); } });
}
const box4 = (p, a, w, d) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => at(p, a, (u * w) / 2, (v * d) / 2));
// without drawing: what may be walked into, what is cut out of the floor, and what must have level floor under it
function measure(k, f) {
  const n = k.c.motions.length, { hypot, max } = Math; k.muted = true; k.holes = []; k.flats = []; k.tracks = k.carpets = []; k.hub = null; k.posts = []; k.gutters = []; k.grates = []; k.bays = []; k.plates = []; k.pits = []; const o = [k.part.x ?? 0, k.part.z ?? 0];
  k.note = (name, a) => { const [p] = a; if (name === 'pier') k.posts.push([p, max(a[3] ?? 2.5, a[4] ?? 0) * 0.7]); if (name === 'vent') { k.holes.push(Array.from({ length: 8 }, (_, i) => [p[0] + 1.9 * Math.cos(((i + 0.5) * Math.PI) / 4), p[1] + 1.9 * Math.sin(((i + 0.5) * Math.PI) / 4)])); k.flats.push([p, 3.4]); } else if (name === 'pit' || name === 'pocket') { k.holes.push(box4(p, a[1], a[2], a[3])); k.flats.push([p, hypot(a[2], a[3]) / 2 + 0.5]); } else if (name === 'grille') { k.grates.push([p, hypot(a[2], a[3]) / 2]); k.flats.push([p, hypot(a[2], a[3]) / 2]); } else if (name === 'turntable') { k.plates.push(a[1]); if (hypot(p[0] - o[0], p[1] - o[1]) < 6 && (!k.hub || a[1] > k.hub[1])) k.hub = [p, a[1]]; else k.flats.push([p, a[1]]); } else if (name === 'channel' || name === 'rails') { if (name === 'channel') k.gutters.push(Object.assign([p, a[1], a[2] ?? 1.26], { key: gutter(p, a[1]) })); k.tracks.push([p, a[1], (a[2] ?? 1.3) + 1.6]); } else if (['mould', 'anvil', 'pan', 'basin'].includes(name)) k.flats.push([p, max(3, 4 * (a[2] > 0 && a[2] < 3 ? a[2] : 1))]); };
  f(); k.muted = false; k.still = true; k.c.motions.length = n;
}
export function room(c, p, style) {
  const k = new Foundry(c, p), build = () => { k.layer = 'structure'; scoped(style.rooms, k.folder, p.id)?.(k, p); }; measure(k, () => { build(); marks(k); });
  const q = court(k); if (q) { c.courts.set(p.id, q); c.all.push(q); } k.bays = bays(k);
  deck(k); build(); k.layer = 'structure'; for (const t of c.lay.plan.items) if (t.parent === p.id && t.type === 'treasure') k.low([t.x, t.y], () => coffer(k, [t.x, t.y])); enclose(k); litter(k); k.flush();
}
export function road(c, b, style) {
  const k = new Foundry(c, b, 0), build = () => { k.layer = 'structure'; scoped(style.roads, k.folder, b.id)?.(k, b); }; measure(k, () => { build(); if (b.way === 'secret') greySeal(k, b); }); crossing(k, b); build(); if (b.way === 'secret') seal(k, b); k.flush();
}
export function horizon(c, style) {
  const k = new Foundry(c, { id: 'Horizon', outline: null }, 0); k.still = true; k.heavy = []; beyond(k, style.back?.[k.folder]); k.flush();
  { const far = new Foundry(c, { id: 'Ranges', outline: null }, 0), first = c.w.g.children.length; far.still = true; ranges(far); far.flush(); for (const m of c.w.g.children.slice(first)) { m.frustumCulled = false; m.onBeforeRender = (r, s, cam) => { m.matrixWorld.makeTranslation(cam.matrixWorld.elements[12], 0, cam.matrixWorld.elements[14]); }; } }
  const { lay, w } = c, flat = lay.ground; lay.courts = c.all; lay.ground = (x, z) => { const y = flat(x, z); for (const q of c.all) if (inside(q, x, z) > -0.3) return y + level(q, x, z, true); return y; };
  if (c.flames.length) w.g.add(flames(c.flames, w.time, true)); if (c.steams.length) w.g.add(steam(c.steams, w.time, w.pal.fog)); if (c.sparks.length) w.g.add(sparks(c.sparks, w.time)); layGlow(w, { ruby: [], fire: c.fires.map(([x, y, z, s, r]) => [x, y, z, s * 0.6, r]) });
}
