// Builds one of the painted stages of the Court of Hours: what its own file in js/court/stages puts there, in the light of its painting.
import { hallOf } from './painted_stages.js';
import { yard } from './court/yard.js';
import { bounce, sunward } from './court/stone.js';

export function build(w) {
  w.hall = true;
  bounce.value.fromArray(w.pal.bounce); sunward.value.fromArray(w.pal.light.dir).normalize();
  const c = yard(w);
  w.anim.push(() => { if (w.ship) w.ship.visible = false; }); // nobody sails up to these
  return { shadowBudget: { least: 900, cell: w.rich ? 0.12 : 0.18 }, island(p, i) { if (!i) hallOf(w.lay).build(c), c.finish(); }, bridge() {}, horizon() {}, dispose: () => c.dispose() };
}
