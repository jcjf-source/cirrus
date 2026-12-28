// Realm events run on the encounter clock. Teleports, pauses and retries
// therefore cannot leave an unmarked hazard waiting on the next island.
import { sfx } from './audio.js';
import { scaleDmg } from './realms.js';
import { freeSpace, siteObjective } from './sites.js';
import { gap } from './orchard.js';
import { acrossCourt, inLane } from './shelf.js';
import { warningTime } from './attack_shapes.js';
import { HONEY, BLOOM, pear } from './orchard_props.js';
import { dropFruit } from './harvest.js';
import { breakable, WATER } from './site_pieces.js';

const { sin, cos, PI } = Math;

let night;
export async function prepareSites(v) {
  if (!v.boss && (v.realm === 'lamps' || v.realm === 'stair')) {
    night ??= await import('./night_sites.js');
    night.loadSounds();
    if (v.node === 'lamps.clue') await night.loadPlay();
  }
}

function feed(g, o, plot, taker) {
  if (taker !== g.p || g.objective !== o) return;
  plot.done = true;
  if (o.key === 'watch' && g.shrine.on) {
    const a = g.shrine;
    a.hp = Math.min(a.max, a.hp + a.max * 0.22);
    g.fx.beam(a.x, a.z, 1, HONEY, 0.5);
    g.num(a, 'Mended', 'heal');
  } else {
    g.p.um = Math.min(100, g.p.um + 10);
    g.num(g.p, 'Harvested', 'heal');
  }
  sfx('ready', 0.7);
}

function grow(g, o, plot) {
  plot.fruit = null;
  plot.item = breakable(g, o.props, plot, 'bough', (q) => {
    plot.fruit = dropFruit(g, q, o.key === 'arrival' ? Infinity : 12, {
      picked: (taker) => feed(g, o, plot, taker),
    });
  });
  g.fx.sparks(plot.x, 1.5, plot.z, 12, [BLOOM, HONEY], 6);
}

function placeProps(g, o, shelf) {
  const { B, key } = o;
  const watch = key === 'watch';
  const n = watch ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const a = (shelf ? 0 : 0.4) + (i + 0.5) * 2 * PI / n;
    const r = watch ? 8.6 : 6.8;
    const at = freeSpace(B, B.x + sin(a) * r, B.z + cos(a) * r, g.world.solids, o.plots);
    if (!at) continue;
    const plot = { ...at, done: false };
    o.plots.push(plot);
    if (shelf) {
      plot.item = breakable(g, o.props, plot, 'urn', (q) => {
        plot.done = true;
        g.fx.ring(q.x, q.z, 3.6, WATER, 0.4);
        for (const e of g.foes) {
          if (e.dead || e.horde || e.enter || gap(q, e) > 3.6) continue;
          g.cancel(e);
          e.stun = Math.max(1.4, e.stun || 0);
        }
        for (const t of o.traps) if (t.from === plot) disarm(g, t);
      });
    } else grow(g, o, plot);
  }
}

export function startSite(g, o) {
  if (!siteObjective(g.node)) return;
  Object.assign(o, { local: true, shelf: g.node.realm === 'shelf', plots: [], props: [], pieces: [], traps: [], next: 2.3, index: 0 });
  if (g.node.realm === 'lamps' || g.node.realm === 'stair') {
    o.night = night;
    return night.start(g, o);
  }
  if (o.key === 'arrival' || o.key === 'gate' || (o.shelf && o.key === 'west')) placeProps(g, o, o.shelf);
  if (o.key === 'tide') o.caption = o.shelf ? 'Lure foes into jets · Step clear' : 'Lure foes under pears · Step clear';
}

// Newly placed traps start counting on the next encounter update.
export function arm(g, o, t) {
  t.warning.elapsed = () => warningTime(t.warning.dur, t.left);
  if (t.model) t.model.elapsed = t.warning.elapsed;
  t.hush = sfx('warn', t.left, g.pan(t.from.x));
  o.traps.push(t);
}

export function disarm(g, t) {
  t.cancelled = true;
  t.hush?.();
  g.fx.kill(t.warning);
  g.fx.kill(t.model);
}

function jet(g, o, from, target) {
  const lane = acrossCourt(o.B, from, target, 3.1);
  const left = 1.8;
  const warning = g.fx.decal('line', from.x, from.z, { ...lane, dur: left });
  arm(g, o, { from, lane, left, warning });
}

function fallingPear(g, o, p) {
  const { x, z } = p, r = 3.1, left = 1.58;
  const model = g.fx.add(pear('thorn'), left, (u, m) => {
    m.position.set(x, 5.9 * (1 - u ** 3), z);
    m.rotation.y = u * 6;
    m.scale.setScalar(1.24);
  });
  const warning = g.fx.decal('circle', x, z, { r, dur: left });
  arm(g, o, { from: { x, z }, r, left, warning, model });
}

function strike(g, o, t) {
  const { from, lane, r } = t;
  const inside = lane ? (x, z) => inLane(lane, x, z) : (x, z) => Math.hypot(x - from.x, z - from.z) <= r;
  const dmg = scaleDmg(g.threat) * 28;
  g.blow(from, inside, dmg, 'enemy', lane ? 'jet' : 'pear');
  // Only an active altar can be scarred. A vessel broken before the end
  // of its warning cannot finish the shot.
  if (o.key === 'watch' && g.shrine.on && inside(g.shrine.x, g.shrine.z)) g.scar(g.shrine, dmg);
  for (const e of [...g.foes]) {
    if (!e.dead && !e.enter && e.kind !== 'boss' && inside(e.x, e.z)) g.harm(e, dmg * 2);
  }
  if (lane) {
    g.fx.decal('line', lane.x, lane.z, { ...lane, c: WATER, solid: 1, dur: 0.32, fade: 1 });
    for (let i = 0; i < lane.len; i += 0.95) g.fx.sparks(lane.x + i * sin(lane.yaw), 0.28, lane.z + i * cos(lane.yaw), 4, [WATER, 0xe4fdff], 7);
  } else {
    g.fx.ring(from.x, from.z, r, BLOOM);
    g.fx.shards(from.x, 1.1, from.z, 20, [BLOOM, HONEY], 8);
    dropFruit(g, from);
  }
  sfx(lane ? 'spill' : 'boom', 0.72, g.pan(from.x));
}

function traps(g, o, dt) {
  const { B, key } = o;
  for (const t of o.traps) {
    if (t.cancelled) continue;
    if (!t.warning.dead && (t.left -= dt) > 0) continue;
    disarm(g, t);
    strike(g, o, t);
  }
  o.traps = o.traps.filter(t => !t.cancelled);
  if ((o.next -= dt) > 0) return;
  o.next = key === 'watch' ? 5.2 : 4.15;
  if (key === 'tide') {
    if (!o.shelf) return fallingPear(g, o, g.p);
    const a = PI / 4 + (o.index++ % 4) * PI / 2;
    jet(g, o, { x: B.x + sin(a) * (B.r - 0.6), z: B.z + cos(a) * (B.r - 0.6) }, g.p);
  } else if (o.shelf) {
    const live = o.plots.filter(f => !f.done);
    if (live.length) jet(g, o, live[o.index++ % live.length], key === 'watch' ? g.shrine : g.p);
  }
}

export function resetSite(g, o) {
  if (!o?.local) return;
  for (const t of o.traps) disarm(g, t);
  o.traps = [];
  o.next = 2.3;
  if (o.key === 'watch') {
    for (const q of o.props) g.fx.kill(q.fx);
    for (const plot of o.plots) g.fx.kill(plot.fruit?.fx);
    o.props = [];
    o.plots = [];
  }
}

// Called even off the central island, so walking across its edge never
// freezes a time bomb on an otherwise clear floor.
export function tendSite(g, o, dt) {
  if (!o.local) return;
  if (o.night) return o.night.update(g, o, dt);
  const { key } = o;
  if (g.p.dead || (key === 'watch' && !g.shrine.on) || (key === 'tide' && !g.tide)) {
    if (o.traps.length || key === 'watch' && o.props.length) resetSite(g, o);
    return;
  }
  if (key === 'watch' && !o.plots.length) placeProps(g, o, o.shelf);
  if (key === 'arrival') {
    // Unpicked fruit disappears on death. Regrow only the missing boughs.
    for (const q of o.plots) if (!q.done && q.fruit?.fx.dead) grow(g, o, q);
    const live = o.plots.filter(f => !f.done);
    o.goal = live.find(q => q.fruit) ?? live[0];
    o.caption = live.length ? (o.shelf ? 'Break blue urns' : o.goal.fruit ? 'Collect the pear' : 'Cut golden boughs') +
      ' · ' + (o.plots.length - live.length) + '/' + o.plots.length : 'Clear the guard';
    o.locked = !!live.length;
  }
  if (key === 'tide' || o.shelf && ['watch', 'west', 'gate'].includes(key)) {
    if (gap(o.B, g.p) > o.B.r + 1) {
      for (const t of o.traps) disarm(g, t);
      o.traps = [];
      o.next = 2.3;
    } else traps(g, o, dt);
  }
}
