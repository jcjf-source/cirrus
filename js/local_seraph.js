// How the Stained Seraph moves, now that he is built to his turnaround: as he always has (js/host.js), but for what his new shape asks. His glass is the painting
// itself, leading and all, laid on what gives light (tools/seraph.mjs).
import { T } from './gfx.js';
import { REST, hostKind } from './host.js';
import { sheet } from './painted.js';

const { sin, max } = Math, old = hostKind('seraph'), DOWN = new T.Quaternion(), X = new T.Vector3(1, 0, 0);
export default {
  ...old, size: 1.4, h: 3.5, legs: [1.0, -0.08, 0.13],
  start({ glow, main, body }) {
    // where a pane lies on the sheet is where any other thing does; the sheet is torn round the feathers
    for (const m of body.children) if (m.material === glow && !m.geometry.attributes.uv) {
      const p = m.geometry.attributes.paint, uv = new Float32Array(p.count * 2);
      for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i); uv[i * 2 + 1] = p.getY(i); }
      m.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
    }
    Object.assign(glow, { map: sheet.now('art/foe/seraph.webp'), alphaTest: 0.5, side: T.DoubleSide, vertexColors: false });
  },
  last(h, t, dt) {
    old.last(h, t, dt);
    const { j: J, f, p, go } = h;
    // the lower wings stand back from his elbows
    for (const [n, q] of [['R', -1], ['L', 1]]) { J['wi' + n].rotation.y += q * 0.16; J['wk' + n].rotation.y += q * 0.24; }
    // his feet were made with their toes down already
    for (const n of ['R', 'L']) J['ft' + n].quaternion.multiply(DOWN.setFromAxisAngle(X, -0.95 + 0.06 * sin(t * 1.3 + (n === 'L'))));
    // his tabard hangs straight while he does, and the stoles beside it, a little behind
    J.front.rotation.x *= 0.3 + 0.7 * go;
    // the long panel down his back goes with his skirts
    J.back.rotation.x += 0.7 * ((J.skR.rotation.x + J.skL.rotation.x) / 2 - h.hips.rotation.x - J.back.rotation.x);
    for (const [n, q] of [['R', -1], ['L', 1]]) J['st' + n].rotation.set(max(-0.9, J.front.rotation.x * 0.8 - p.ln * 0.1) + 0.03 * sin(t * 1.7 + q), 0, q * (0.03 + 0.03 * sin(t * 1.1 + q)) - f.sway.x * 0.4);
  },
};
