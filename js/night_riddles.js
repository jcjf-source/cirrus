// The riddles begin after the last warden can no longer return. No
// interaction can spend a key or award a passage during the fight.
import { sfx } from './audio.js';
import { hitsKnot } from './court_rules.js';
import { gap } from './orchard.js';
import { outside } from './mission_status.js';
import { focus, keyOrder, KEY_NAMES } from './night_rules.js';
import { GOLD, SKY, projector, screen, consoleKey } from './ritual_props.js';

function setLenses(g, o) {
  const { B } = o;
  o.lightPuzzle = true;
  o.screen = { x: B.x, z: B.z - 4.3, width: 3.84 };
  screen(g, o, o.screen);
  o.clock = o.solved = 0;
  o.strikeTargets = o.plots = [-1, 0, 1].map((side, i) => {
    const q = { x: B.x + 4.12 * side, z: B.z + (side ? 0.35 : 3.2), r: 0.83, radius: 1.32, i, rest: 0 };
    q.aim = focus(q, o.screen, 5.6);
    projector(g, o, q);
    return q;
  });
  o.reflect = (x, z, r, face) => {
    if (o.solved === 3 || outside(g, B)) return;
    // One turn per blow, even if a wide shockwave covers two lenses.
    const q = o.plots.filter(f => !f.done && !f.rest && hitsKnot(f, x, z, r, face))
      .sort((a, b) => gap(a, g.p) - gap(b, g.p))[0];
    if (!q) return;
    if (!q.aim.aligned) {
      q.rest = 1.05;
      g.num(q, 'Wait for gold', 'dot');
      sfx('snuff', 1, g.pan(q.x));
      return;
    }
    q.done = true;
    o.solved++;
    q.aim = focus(q, o.screen, (q.i - 1) * o.screen.width / 3);
    q.litAt = g.time;
    g.fx.ring(q.x, q.z, 2.2, SKY, 0.48);
    g.fx.sparks(q.aim.x, 1.38, q.aim.z, 18, [SKY, GOLD], 5);
    g.num(q, 'Fixed', 'crit');
    sfx('latch', 1, g.pan(q.x));
  };
  g.ui.banner('The Shadow Play', 'Strike a projector when its beam touches the screen. Watch for a gold ring.');
}

function shadows(g, o, dt) {
  if (!o.screen) setLenses(g, o);
  if (o.solved === 3) {
    o.caption = 'The Uncounted Soul · 3/3';
    o.goal = o.screen;
    o.reveal = (o.reveal || 0) + dt;
    return o.reveal >= 1.85;
  }
  o.clock += dt;
  let nearest;
  for (const q of o.plots) {
    if (q.done) continue;
    q.rest = Math.max(0, q.rest - dt);
    const before = q.aim.aligned;
    q.aim = focus(q, o.screen, 5.4 * Math.cos(0.77 * o.clock + 1.1 * q.i));
    if (!before && q.aim.aligned) g.fx.ring(q.x, q.z, 2.28, GOLD, 0.53);
    if (!nearest || gap(g.p, q) < gap(g.p, nearest)) nearest = q;
  }
  o.goal = nearest;
  o.caption = (nearest.aim.aligned && !nearest.rest && gap(g.p, nearest) < 4 ?
    'Strike the gold projector' : 'Wait for a gold beam') + ' · ' + o.solved + '/3';
  return false;
}

function setKeys(g, o) {
  o.lightPuzzle = true;
  o.plots = [-1, 0, 1].map((side, i) => {
    const q = { x: o.B.x + 4.35 * side, z: o.B.z + (side ? -1.6 : 2.3), radius: 1.5, i, ringing: 0 };
    consoleKey(g, o, q);
    return q;
  });
  o.goal = o.B;
  o.order = keyOrder(g.s.seed);
  o.mistakes = 0;
  replay(o);
  g.ui.banner('The Silent Keys', 'Watch the four lights. Then walk to the same keys in order.');
}

function replay(o) {
  o.solved = 0;
  o.show = 0;
  o.next = 1.24;
  o.idle = 0;
  o.last = null;
}

function press(g, q, wrong) {
  q.ringing = 0.59;
  q.error = wrong;
  const c = wrong ? 0xff876b : GOLD;
  g.fx.beam(q.x, q.z, 0.92, c, 0.65, 3.7);
  g.fx.ring(q.x, q.z, 2.17, c, 0.55);
  g.num(q, KEY_NAMES[q.i], wrong ? 'dot' : 'crit');
  sfx(wrong ? 'snuff' : 'latch', 1, g.pan(q.x));
}

function keys(g, o, dt) {
  if (!o.order) setKeys(g, o);
  let at;
  for (const q of o.plots) {
    q.ringing = Math.max(0, q.ringing - dt);
    if (!q.ringing) q.error = false;
    if (gap(g.p, q) < q.radius) at = q;
  }
  const count = o.order.length;
  if (o.show !== null) {
    // Standing on the first stop during the demonstration cannot count.
    o.last = at;
    o.caption = o.show ? 'Watch · ' + o.show + '/' + count + ' · ' + KEY_NAMES[o.order[o.show - 1]] :
      o.mistakes ? 'Try again · Watch the keys' : 'Watch the keys';
    if ((o.next -= dt) > 0) return false;
    if (o.show < count) {
      const q = o.goal = o.plots[o.order[o.show++]];
      press(g, q, false);
      o.next = 0.94;
      return false;
    }
    o.show = null;
    o.goal = o.B;
    g.ui.toast('Your turn · Walk the keys');
  }
  if (at && at !== o.last) {
    const wrong = o.order[o.solved] !== at.i;
    press(g, at, wrong);
    if (wrong) {
      o.mistakes++;
      replay(o);
      return false;
    }
    o.idle = 0;
    if (++o.solved === count) return true;
  }
  o.last = at;
  // Give slow readers the same information as players hearing a cue.
  // After two misses or a long pause leave the next name on screen.
  o.idle += dt;
  const help = o.mistakes >= 2 || o.idle > 7.5;
  const next = o.plots[o.order[o.solved]];
  o.goal = help ? next : o.B;
  o.caption = (at?.i === next.i ? 'Step off, then return' :
    help ? 'Walk to ' + KEY_NAMES[next.i] : 'Repeat the keys') + ' · ' + o.solved + '/' + count;
  return false;
}

export function solve(g, o, dt) {
  return o.lamps ? shadows(g, o, dt) : keys(g, o, dt);
}
