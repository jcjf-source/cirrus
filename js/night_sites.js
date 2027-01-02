// A visit owns all interaction state. Reaching another court always
// starts a new set of lamps or bells, even on a direct Practice retry.
import { sfx, loadRituals } from './audio.js';
import { freeSpace } from './sites.js';
import { gap } from './orchard.js';
import { hitsKnot } from './court_rules.js';
import { outside } from './mission_status.js';
import { resetSite } from './site_events.js';
import { soften } from './lamplit_ai.js';
import { hazards, setSpindles } from './night_traps.js';
import { GOLD, SKY, lamp, bell, carried } from './ritual_props.js';
export { solve } from './night_riddles.js';
export { loadRituals as loadSounds };
export { loadPlay } from './ritual_props.js';

function spot(g, o, x, z) {
  const q = freeSpace(o.B, x, z, g.world.solids, o.plots, 1.52) ?? { x, z };
  Object.assign(q, { r: 0.98, radius: 1.52, rest: 0, ringing: 0, done: false });
  o.plots.push(q);
  return q;
}

function pulse(g, o, q) {
  const r = o.key === 'watch' ? 9 : 8.4;
  const c = o.lamps ? GOLD : SKY;
  g.fx.ring(q.x, q.z, r, c, 0.56);
  g.fx.sparks(q.x, 1.1, q.z, 18, [c, 0xffffff], 6);
  g.fx.beam(q.x, q.z, 0.9, c, 0.63, 4);
  sfx(o.lamps ? 'kindle' : 'bronze', 1, g.pan(q.x));
  for (const e of g.foes) {
    if (e.dead || e.enter || e.horde || e.kind === 'boss' || e.born > 0 || gap(q, e) > r) continue;
    g.alert(e);
    const falls = e.kind === 'stall';
    e.stun = Math.max(falls ? 2.4 : 1.4, e.stun || 0);
    g.cancel(e);
    if (o.lamps) soften(g, e);
    if (falls) {
      e.vuln = e.stun;
      g.num(e, 'Toppled', 'crit');
    }
  }
  if (o.key === 'watch' && g.shrine.on) {
    const a = g.shrine;
    if (a.hp < a.max) {
      a.hp = Math.min(a.max, a.hp + a.max * (o.lamps ? 0.22 : 0.12));
      g.fx.beam(a.x, a.z, 1.1, c, 0.75);
      g.num(a, 'Mended', 'heal');
    }
  }
}

function finish(g, o, q) {
  q.ringing = 1.4;
  if (o.key === 'arrival') q.done = true;
  else q.rest = 11;
  pulse(g, o, q);
}

function prepare(g, o) {
  const watch = o.key === 'watch', centre = watch ? g.shrine : o.B;
  const armed = () => !g.p.dead && (!watch || g.shrine.on) && !outside(g, o.B);
  if (o.lamps) {
    carried(g, o);
    if (!watch) {
      o.source = spot(g, o, centre.x, centre.z);
      lamp(g, o, o.source, true);
    }
  }
  for (const side of [-1, 1]) {
    // Both stations fit beside the player on a portrait approach. Leave
    // room between the champions' feet and the interactive fixtures.
    const q = spot(g, o, centre.x + (watch ? 4.25 : 4.12) * side, centre.z - (o.key === 'gate' ? 3.1 : 1.42));
    if (o.lamps) lamp(g, o, q, watch);
    else bell(g, o, q);
  }
  if (!o.lamps) {
    o.strikeTargets = o.plots;
    o.reflect = (x, z, r, face) => {
      if (!armed()) return;
      for (const q of o.plots) {
        if (!q.done && !q.rest && hitsKnot(q, x, z, r, face)) finish(g, o, q);
      }
    };
  }
}

export function start(g, o) {
  o.lamps = g.node.realm === 'lamps';
  o.locked = o.key === 'arrival';
  o.carry = 0;
  if (o.key === 'watch' || o.key === 'clue') return;
  if (o.key === 'tide') {
    o.caption = o.lamps ? 'Lure the Tide across the wick' : 'Step out of the swing';
    if (o.lamps) setSpindles(g, o);
    return;
  }
  if (o.lamps && o.key === 'west') return;
  prepare(g, o);
}

function fire(g, o, dt) {
  const watch = o.key === 'watch';
  const ready = q => q !== o.source && !q.rest && !q.done;
  const target = watch ? g.shrine : o.plots.find(q => ready(q) && gap(q, g.p) < q.radius);
  if (o.carry) {
    o.carry = Math.max(0, o.carry - dt);
    if (!o.carry) {
      sfx('snuff');
      g.num(g.p, 'Flame out', 'dot');
    } else if (target && (!watch || gap(g.p, target) < target.wide + 1.4)) {
      o.carry = 0;
      if (watch) pulse(g, o, target);
      else finish(g, o, target);
    }
    return;
  }
  const q = watch ? o.plots.find(f => ready(f) && gap(g.p, f) < f.radius) : o.source;
  if (!q || gap(g.p, q) >= q.radius || !watch && !o.plots.some(ready)) return;
  if (watch) q.rest = 10;
  o.carry = 7;
  g.fx.sparks(q.x, 1.25, q.z, 12, [GOLD, 0xffffff], 5);
  sfx('flint', 1, g.pan(q.x));
}

function guide(g, o) {
  const watch = o.key === 'watch';
  const arrival = o.key === 'arrival';
  const active = o.plots.filter(q => q !== o.source && !q.done && !q.rest);
  active.sort((a, b) => gap(g.p, a) - gap(g.p, b));
  const time = ' · ' + Math.ceil(o.carry) + 's';
  o.caption = '';
  o.goal = null;
  if (arrival) {
    o.locked = !!active.length;
    if (!o.locked) {
      o.caption = 'Clear the guard';
      return;
    }
    o.goal = o.lamps && !o.carry ? o.source : active[0];
    const task = !o.lamps ? 'Strike a bell' : o.carry ? 'Light a lamp' + time : 'Lift fire at the centre';
    o.caption = task + ' · ' + (2 - active.length) + '/2';
  } else if (o.key === 'east' && g.parade.lost) return;
  else if (o.carry) {
    o.goal = watch ? g.shrine : active[0];
    o.caption = (watch ? 'Mend the altar' : 'Light a lamp') + time;
  } else if (o.key === 'east') {
    o.caption = 'Stop the procession' + (active.length ? o.lamps ? ' · Carry fire' : ' · Strike a bell' : '');
  } else if (o.key === 'gate') {
    o.caption = 'Defeat both champions' + (active.length ? o.lamps ? ' · Light a lamp' : ' · Strike a bell' : '');
  }
}

export function update(g, o, dt) {
  const watch = o.key === 'watch';
  const away = outside(g, o.B);
  if (g.p.dead || away || (watch && !g.shrine.on) || (o.key === 'tide' && !g.tide)) {
    if (o.traps.length) resetSite(g, o);
    o.carry = 0;
    if (watch || away && o.key !== 'tide') {
      o.caption = '';
      o.goal = null;
    }
    if (watch && (g.p.dead || !g.shrine.on) && o.pieces.length) {
      for (const it of o.pieces) g.fx.kill(it);
      o.pieces = [];
      o.plots = [];
      o.strikeTargets = o.reflect = null;
    }
    return;
  }
  if (o.key === 'clue') return;
  if (o.key === 'tide' || o.lamps && o.key === 'west') {
    if (!g.cine) hazards(g, o, dt);
    return;
  }
  if (watch && !o.plots.length) prepare(g, o);
  for (const q of o.plots) {
    q.ringing = Math.max(0, q.ringing - dt);
    if (q.rest) {
      q.rest = Math.max(0, q.rest - dt);
      if (!q.rest) g.fx.ring(q.x, q.z, 2.17, GOLD, 0.52);
    }
  }
  if (o.lamps) fire(g, o, dt);
  guide(g, o);
}
