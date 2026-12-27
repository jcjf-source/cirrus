// The Solarius Champion, now that he is sculpted to his turnaround (tools/solarius.mjs): he moves, strikes and carries his shield as he always did (js/host.js).
import { hostKind } from './host.js';

// at rest his axe looks out and ahead of him, clear of his rings
const old = hostKind('solarius'), a = -0.8, rest = { ...old.rest, a }, walk = { ...old.walk, a };
export default {
  ...old, size: 1.2, rest, walk,
  // the cloth before him is long and heavy: it hangs straight while he stands
  last({ j: J, go, p, f }) {
    J.front.rotation.x *= 0.3 + 0.7 * go;
    // his wings reach to his shins now: they open out to either side and stay behind his arms, where the old ones came forward round him
    for (const [n, q] of [['R', -1], ['L', 1]]) {
      J['wi' + n].rotation.y = q * (0.04 - 0.1 * p.w + 0.3 * f.cape.x);
      J['wj' + n].rotation.y = q * -0.1 * p.w;
    }
  },
};
