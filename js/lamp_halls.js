// Builds one of the painted stages of the Thousand Lamps: the night of the realm, and what its own file in js/halls puts there.
import { NIGHT_RECORDS, nightStage } from './realmprops.js';
import { hallOf } from './lamp_stages.js';
import { mason } from './hall_mason.js';

export function build(w) {
  w.hall = true;
  w.night = nightStage(w, 'lamps', NIGHT_RECORDS.halls);
  const c = mason(w);
  w.anim.push(() => { if (w.ship) w.ship.visible = false; }); // nobody sails up to these
  return { island(p, i) { if (!i) hallOf(w.lay.hall).build(c), c.finish(); }, bridge() {}, horizon() {}, dispose: () => c.dispose() };
}
