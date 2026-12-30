// The scenery of the stages of the Thousand Lamps that are built from a plan (js/plan_stages.js): the night of the realm, and what the
// stage's own file in js/halls puts there.
import { NIGHT_RECORDS, nightStage } from './realmprops.js';
import { hallOf } from './plan_stages.js';
import { mason } from './halls/mason.js';
import { thin, seeThrough } from './props.js';

export function build(w) {
  w.hall = true;
  w.night = nightStage(w, w.lay.realm, NIGHT_RECORDS.halls);
  const hall = hallOf(w.lay), c = hall.workshop?.(w, seeThrough) ?? mason(w);
  c.watching = []; // called every frame with the game, while he walks
  Object.assign(c.look, hall.look);
  c.ground();
  return {
    // one room at a time, so that the loading bar moves
    island(p) { hall.room(c, p); },
    bridge(b) { hall.road?.(c, b); },
    horizon() { hall.beyond?.(c); c.finish(); },
    watch(g, dt) {
      // not while the camera sinks towards the gate, which stands between piers
      thin.value = g.cine ? 0 : 1 - (w.lay.film?.(g.p) || 0);
      for (const f of c.watching) f(g, dt);
    },
    dispose() { thin.value = 0; c.dispose(); },
  };
}
