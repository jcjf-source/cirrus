// Realm VII · The Ivory Throne. This continuous set belongs to Explore.
import { paving, release } from '../terrace_parts.js';
import { polished, reflection } from './glaze.js';
import { pierStone } from './mist.js';
import { workshop } from './works.js';
import { deck, bridge } from './terraces.js';
import { courses } from './courses.js';
import { paths, weaver } from './carpet.js';
import { seal, vigil, jury, board } from './verdict.js';
import { guardOfHonour } from './guard.js';
import { nave } from './bays.js';
import { pavingMarks } from './inlay.js';
import { horizon } from './horizon.js';
import { witnesses } from './witness.js';
import { harness, loft } from './press.js';
import { muster, review } from './muster.js';
import { standards } from './regiment.js';
import { chapel, chantry, lightGlass, projection } from './chapel.js';
import { lances } from './lances.js';
import { lanes, judgement, tilt } from './lists.js';
import { gauge } from './balance.js';
import { bladeHall, armourer, steel, burnished } from './blades.js';
import { greatDoors } from './doors.js';
import { passage } from './passage.js';
import { signal } from './fanfare.js';
import { watch } from './register.js';
import { throne } from './canopy.js';
import { visitorGuide } from './guide.js';

export function build(w, image, runner, { editable = false } = {}) {
  // Keep the half metre that selects slate mist below the cloud line.
  w.fog.far = 365.5;
  const s = workshop(w, editable);
  s.piers = pierStone(w);
  s.polished = polished();
  s.glass = lightGlass();
  s.projection = projection();
  s.steel = steel();
  s.sheen = burnished();
  s.paving = paving(image, 0x676058, 0.82);
  s.paving.color.setRGB(1.64, 1.53, 1.415);
  const rugs = weaver(w, runner);
  s.weave = rugs.weave;
  w.anim.push(() => {
    if (w.ship) w.ship.visible = false;
  });
  return {
    // The palace has several versions of each landmark. Load the ones the
    // player can see, without drawing all distances in the same frame.
    warmOnDemand: true,
    visitorGuide,
    glaze: true,
    reflectionAt: reflection(w.lay),
    shadowBudget: { least: 3400, cell: 0.16 },
    island(p) {
      deck(s, p);
      pavingMarks(s, p);
      paths(s, p);
      switch (p.role) {
        case 'entry':
        case 'sentries':
        case 'nave':
          nave(s, p);
          guardOfHonour(s, p);
          break;
        case 'seat':
          throne(s, p);
          break;
        case 'gallery':
          passage(s, p);
          break;
        case 'trumpet':
          signal(s, p);
          break;
        case 'west':
        case 'east':
          watch(s, p);
          break;
        case 'parade':
          muster(s, p);
          break;
        case 'review':
          review(s, p);
          break;
        case 'chapel':
          chapel(s, p);
          break;
        case 'chantry':
          chantry(s, p);
          break;
        case 'fan':
          standards(s, p);
          break;
        case 'blades':
          bladeHall(s, p);
          break;
        case 'gatehouse':
          armourer(s, p);
          break;
        case 'lists':
          lanes(s, p);
          break;
        case 'judge':
          judgement(s, p);
          break;
        case 'pointer':
          lances(s, p);
          break;
        case 'gauge':
          gauge(s, p);
          break;
        case 'witnesses':
          witnesses(s, p);
          break;
        case 'harness':
          harness(s, p);
          break;
        case 'loft':
          loft(s, p);
          break;
        case 'jury':
          jury(s, p);
          break;
        case 'board':
          board(s, p);
          break;
        case 'doors':
          greatDoors(s, p);
          break;
        case 'seal':
          seal(s, p);
          break;
        case 'vigil':
          vigil(s, p);
          break;
      }
    },
    track(hero) {
      for (const update of s.motion) update(hero);
    },
    bridge(b) {
      const joust = w.lay.P[b.a].role === 'blades' && w.lay.P[b.b].role === 'lists';
      bridge(s, b, joust ? tilt : null);
    },
    horizon() {
      horizon(s);
      // The modeller needs the named pieces before batching and culling.
      if (editable) return;
      courses(s, rugs.mat);
      s.finish();
    },
    dispose() {
      // The hardware borrows both maps from the common prop atlas.
      s.sheen.dispose();
      s.piers.dispose();
      s.rock?.dispose();
      s.polished.dispose();
      release(s.paving, rugs.mat, s.glass, s.steel, s.projection);
    },
  };
}
