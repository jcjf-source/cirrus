// The Choir Stair. Raise one landing per construction pass, retaining the
// same instrument and the same running machinery for all twelve viewpoints.
import { nightStage } from './realmprops.js';
import { workshop } from './choir/stone.js';
import { floor } from './choir/floor.js';
import { architecture } from './choir/architecture.js';
import { fittings } from './choir/fittings.js';
import { distant, relief } from './choir/distance.js';
import { light } from './choir/light.js';
import { engraver } from './choir/inlay.js';
import { firstBreath } from './choir/first-breath.js';
import { rehearsal } from './choir/rehearsal.js';
import { openBook } from './choir/open-book.js';
import { precentor } from './choir/precentor.js';
import { bellWalk } from './choir/bell-walk.js';
import { pendulum } from './choir/pendulum.js';
import { belfry } from './choir/belfry.js';
import { finalRefrain } from './choir/final-refrain.js';
import { evensong } from './choir/evensong.js';
import { glassSoloist } from './choir/glass-soloist.js';
import { silentKeys } from './choir/silent-keys.js';
import { rest, closeSky } from './choir/rest.js';

export const landmarks = {
  'first-breath': firstBreath,
  rehearsal: rehearsal,
  'open-book': openBook,
  precentor: precentor,
  'bell-walk': bellWalk,
  pendulum: pendulum,
  belfry: belfry,
  'final-refrain': finalRefrain,
  evensong: evensong,
  'glass-soloist': glassSoloist,
  'silent-keys': silentKeys,
  rest: rest,
};

export function build(w) {
  w.night = nightStage(w, 'stair');
  if (!w.night) throw Error('The Choir Stair scenery could not load');
  const levels = relief(w),
    c = workshop(w, levels);
  c.light = light(c);
  const deck = floor(c),
    flowers = fittings(c),
    brass = engraver(w);
  Object.assign(c, architecture(c), { tree: flowers.tree, medallion: brass.medallion });
  w.anim.push(() => {
    if (w.ship) w.ship.visible = false;
  });
  return {
    distant: name => distant(name, w.rich),
    shadowBudget: { least: 1950, cell: w.rich ? 0.15 : 0.19 },
    island(p, i) {
      deck.room(p, i);
      landmarks[p.stage](c, p);
      c.finish(p.y);
    },
    bridge(b) {
      deck.bridge(b);
      c.finish(Math.min(w.lay.P[b.a].y, w.lay.P[b.b].y));
    },
    horizon() {
      deck.finish();
      c.light.finish();
      flowers.finish();
      c.finish();
      const sky = closeSky(w);
      w.detail = camera => {
        levels.update(camera);
        sky();
      };
    },
    dispose() {
      deck.dispose();
      brass.dispose();
      c.light.dispose();
    },
  };
}
