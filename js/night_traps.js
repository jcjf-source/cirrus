// The Waxworks, Spindle and Pendulum can turn a crowd against itself.
// Snapshot each aim once. Draw and resolve the same shape on the same clock.
import { sfx } from './audio.js';
import { FLAME } from './fx.js';
import { scaleDmg } from './realms.js';
import { acrossCourt, inLane } from './shelf.js';
import { arm, disarm } from './site_events.js';
import { soften, ignite } from './lamplit_ai.js';
import { bellLine } from './night_rules.js';
import { GOLD, SKY, EMBER, spindle, weight } from './ritual_props.js';

const { sin, cos, PI, hypot } = Math;
export function setSpindles(g, o) {
  const { B } = o;
  for (const side of [-1, 1]) {
    const angle = side * PI / 3;
    const q = { x: B.x + sin(angle) * (B.r - 1.15), z: B.z - cos(angle) * (B.r - 1.15), yaw: -angle, run: 0 };
    spindle(g, o, q);
    o.plots.push(q);
  }
}

function warn(g, o) {
  const { x, z } = g.p;
  if (o.key === 'west') {
    const r = o.wave === 2 ? 3.85 : 3.2, left = 1.47;
    const warning = g.fx.decal('circle', x, z, { r, dur: left });
    arm(g, o, { from: { x, z }, move: 'vat', r, left, warning });
    return;
  }
  const turn = o.index++;
  const from = o.lamps ? o.plots[turn % 2] : { x, z };
  const lane = o.lamps ? acrossCourt(o.B, from, g.p, 3.6) : bellLine(g.p, turn);
  const left = o.lamps ? 1.67 : 1.44;
  const warning = g.fx.decal('line', lane.x, lane.z, { ...lane, dur: left });
  const model = o.lamps ? null : weight(g, lane, left);
  arm(g, o, { from, move: o.lamps ? 'spindle' : 'pendulum', lane, left, warning, model });
}

function impact(g, t) {
  const { from, lane, move, r } = t;
  const hot = move !== 'pendulum', c = hot ? EMBER : SKY;
  const inside = lane ? (x, z) => inLane(lane, x, z) : (x, z) => hypot(x - from.x, z - from.z) <= r;
  const dmg = scaleDmg(g.threat) * (hot ? 29 : 33);
  g.blow(from, inside, dmg, 'enemy', move);
  for (const e of [...g.foes]) {
    if (e.dead || e.enter || e.kind === 'boss' || !inside(e.x, e.z)) continue;
    if (hot) soften(g, e);
    g.harm(e, dmg * 2);
  }
  if (hot) for (const pool of g.world.wax?.pools ?? []) {
    if (!pool.gone && pool.blobs.some(b => inside(b.x, b.z))) ignite(g, pool);
  }
  if (lane) {
    g.fx.decal('line', lane.x, lane.z, { ...lane, c, solid: 1, dur: 0.32, fade: 1 });
    for (let i = 0; i < lane.len; i += 0.68) {
      const x = lane.x + i * sin(lane.yaw), z = lane.z + i * cos(lane.yaw);
      g.fx.sparks(x, 0.36, z, 3, [c, hot ? GOLD : 0xffffff], 7);
      if (hot) g.fx.mote(x, 0.2, z, { c: EMBER, k: FLAME, vy: 2.4, s: 1.45, l: 0.53 });
    }
  } else {
    g.fx.ring(from.x, from.z, r, EMBER, 0.36);
    g.fx.burst(from.x, 0.35, from.z, 30, [GOLD, EMBER], 8);
  }
  sfx(hot ? 'kindle' : 'pendulum', 1, g.pan(from.x));
}

export function hazards(g, o, dt) {
  for (const t of o.traps) {
    if (t.cancelled) continue;
    t.left -= dt;
    if (t.move === 'spindle') t.from.run += dt * (3 + 9 * (1 - t.left / t.warning.dur));
    if (t.left > 0 && !t.warning.dead) continue;
    disarm(g, t);
    // A missing warning or a cleared floor must never deal a hidden hit.
    if (t.left <= 0) impact(g, t);
  }
  o.traps = o.traps.filter(t => !t.cancelled);
  if (g.p.dead || (o.next -= dt) > 0) return;
  if (o.key === 'west' && !g.foes.some(e => !e.dead && e.pack === 'court')) return;
  warn(g, o);
  o.next = o.key === 'west' ? (o.wave === 2 ? 3.6 : 4.6) : o.lamps ? 4.1 : 3.7;
}
