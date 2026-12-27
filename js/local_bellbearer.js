// The Bellbearer, after his turnaround: he stands and strikes as his stand-in does (KINDS.bellbearer in js/host.js), with a bell on his back that is
// larger, and wider shoulders for what he holds to keep clear of.
import { hostKind, REST } from './host.js';
import { V } from './limbs.js';
import { rigOf } from './localrig.js';

const old = hostKind('bellbearer'), { cape, shield } = rigOf('bellbearer').more, K = rigOf('bellbearer').K,
  // where the clapper hangs, from where the bell does
  PIVOT = V(shield[0] - cape[0], cape[1] - shield[1], shield[2] - cape[2]).multiplyScalar(K),
  // the mace stands before him and to his side, its head clear of his shoulder
  rest = { ...REST, ...old.rest, px: -0.62, pz: 0.42, a: -0.5, p: 1.42 };

// the same blows in the same time, turned aside where they would go through the larger bell, his halo or the ground
const { blow, slam, toll } = old.moves, as = (move, wind, hit) => ({ ...move, wind: { ...move.wind, ...wind }, hit: { ...move.hit, ...hit } });

export default {
  ...old, size: 1.45, rim: 0.5, rest, walk: { ...rest, ln: 0.17, p: 1.36, pz: 0.44 },
  moves: {
    blow: as(blow, { px: -0.5, pz: 0.04, a: -1.75, p: 0.55 }, {}),
    slam: as(slam, { px: -0.2, pz: 0.32, p: 2 }, { py: 0.06, p: -0.06 }),
    // his hand goes up the pole as he goes down, and the pole stays where it was planted
    toll: as(toll, { px: -0.5, py: -0.06, p: 1.3 }, { px: -0.52, py: 0.66, pz: 0.42, p: 2.02 }),
  },
  last(h, t, dt, a, busy) {
    old.last(h, t, dt, a, busy);
    const { cape: bell, shield: clapper, front } = h.j;
    clapper.position.copy(PIVOT).applyEuler(bell.rotation).add(bell.position);
    // a plate hangs on his tabard: it lies still while he stands
    front.rotation.x *= 0.3 + 0.7 * h.go;
  },
};
