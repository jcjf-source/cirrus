// The Gleaner commits to a route, even when somebody else gets there first.
// A stolen fruit cancels just its attack. Steal the lot to get a long opening.
import { T, clamp, lerp } from './gfx.js';
import { sfx } from './audio.js';
import { direction, distance, point, offset } from './court_moves.js';
import { cue, ease, effect, GOLD, WATER } from './court_stage.js';
import { PETAL } from './fx.js';
import { dropFruit, pickFruit } from './harvest.js';
import { pear, BLOOM, LEAF } from './orchard_props.js';
import { windfalls } from './harvest_rules.js';

const { PI, sin } = Math;
const colours = { thorn: BLOOM, honey: GOLD, frost: WATER };
const names = { thorn: 'Thorns', honey: 'Honey', frost: 'Frost' };

function release(m, f) {
  const { e, g, p } = m;
  const aim = e.face = direction(e, p);
  const hit = 0.88;
  e.notice = names[f.skin];
  m.wind(f.skin, hit, 1.24, 'slam');
  if (f.skin === 'thorn') {
    // A radial pinwheel, with a second wave through the gaps in phase two.
    const n = 14;
    m.at(hit, () => {
      m.volley(f, n, aim, 2 * PI, 7, 0.12);
      g.fx.crest(f.x, f.z, 0.4, 2.6, 1.3, 0x7a1f3c, 0xffc2cf, { dur: 0.5, of: 5 });
      g.fx.scatter(PETAL, f.x, 0.8, f.z, 18, [BLOOM, 0xffc2cf, 0x6f8f4a], 7, { g: 2.4 });
    });
    if (m.two) m.at(hit + 0.42, () => m.volley(f, n, aim + PI / n, 2 * PI, 8, -0.12));
  } else if (f.skin === 'honey') {
    // Successive drops pin the path the player takes between fruit.
    m.pulse(p, 3.3, hit);
    m.at(0.46, () => m.pulse(p, 2.6, hit));
    if (m.two) m.at(0.84, () => m.pulse(p, 2.6, hit));
  } else {
    const centre = point(p);
    for (const a of [aim, aim + PI / 2]) {
      m.line(offset(centre, a, -17), offset(centre, a, 17), 2.65, hit);
    }
    m.at(hit, () => {
      g.fx.shards(centre.x, 0.8, centre.z, 22, [WATER, 0xffffff], 8);
      g.fx.blast(centre.x, centre.z, 3.4, 0x4a9cc4, 0xf2fcff);
    });
  }
}

function gather(m, index) {
  const { g, e, q } = m, f = e.windfalls[index];
  if (!f) {
    e.harvest = null;
    e.windfalls = [];
    if (!e.taken.length) {
      e.notice = 'Empty basket';
      m.cue('empty', 2.35);
      m.exposed(2.35 * q);
      m.end(2.35, 0.4);
    } else m.end(0.22, 0.65);
    return;
  }
  e.harvest = f;
  const start = point(e), len = distance(e, f), travel = 0.5 + len / 9.6;
  const yaw = e.face = direction(e, f);
  e.notice = f.gone ? 'Stolen' : 'Steal · ' + names[f.skin];
  m.cue('gather', travel, 'charge');
  // The gold chase path is information, not an additional hit box.
  m.mark('line', e.x, e.z, { len, yaw, w: 0.6, dur: travel, c: GOLD, a: 0.75 });
  m.during(travel, (u) => {
    const t = ease(u);
    e.x = lerp(start.x, f.x, t);
    e.z = lerp(start.z, f.z, t);
    e.mv = sin(u * PI);
  });
  m.at(travel, () => {
    e.harvest = null;
    const got = pickFruit(g, f, e);
    if (got) {
      e.taken.push(f.skin);
      release(m, f);
    } else {
      m.cue('miss', 0.65);
      g.num(e, 'Denied', 'crit');
      e.sag = 0.4;
    }
    m.at(got ? 1.85 : 0.65, () => gather(m, index + 1));
  });
}

function scatter(m) {
  const { e, g, B } = m;
  e.next = Infinity;
  e.notice = 'Take the fruit';
  e.taken = [];
  const route = windfalls(B, e, g.p, e.phase, e.round++);
  m.wind('scatter', 0.78, 1.32);
  m.at(0.78, () => {
    m.strike();
    sfx('swing', 0.66, g.pan(e.x));
    const from = e.m.at?.heap?.getWorldPosition(new T.Vector3()) ?? { x: e.x, y: 3.1, z: e.z };
    for (const f of route) {
      const model = pear(f.skin);
      effect(m, model, 0.62, (u) => {
        model.position.set(lerp(from.x, f.x, u), from.y * (1 - u) + 3.8 * sin(PI * u), lerp(from.z, f.z, u));
        model.rotation.z = PI * 2 * u;
      });
      m.mark('circle', f.x, f.z, { r: 1.16, dur: 0.62, c: GOLD });
    }
  });
  m.at(1.4, () => {
    e.windfalls = route.map(pos => dropFruit(g, pos, 24 * m.q, {
      boss: e, skin: pos.skin, colour: GOLD, ripe: 0,
      picked(taker, f) {
        if (taker !== g.p) return;
        if (e.harvest === f) e.notice = 'Stolen';
        g.p.um = Math.min(100, g.p.um + 10);
        g.num(g.p, names[f.skin] + ' stolen', 'heal');
        sfx('ready', 0.72, g.pan(f.x));
      },
    }));
    m.at(0.32, () => gather(m, 0));
  });
}

function reap(m) {
  const { e } = m;
  // The first arc is lethal. Let the player see the committed direction
  // before leaving the gap behind the Gleaner. The return is a normal hit.
  const impact = 1.36;
  m.wind('reap', impact, 1.92);
  m.fan(e, m.yaw, 7.6, 1.79, impact);
  if (m.two) m.at(impact + 0.2, () => {
    const yaw = e.face = direction(e, m.p);
    m.wind('return', 0.8, 1.24);
    m.fan(e, yaw, 7, 1.62, 0.8, null, -1);
  });
  m.end(m.two ? 2.82 : 1.92, 0.7);
}

function furrow(m) {
  const { e } = m;
  m.wind('furrow', 1.09, 1.85, 'slam');
  m.line(e, offset(e, m.yaw, 25), 3.2, 1.09, 1.18);
  for (const sign of [-1, 1]) m.at(0.55, () => {
    const start = offset(e, m.yaw + PI / 2, 3.9 * sign);
    m.line(start, offset(start, m.yaw, 25), 3.2, 1.09);
  });
  m.end(1.99, 0.72);
}

export const gleaner = {
  intro: 1.25, death: 1.6,
  start(g, e) {
    e.round = 0;
    e.windfalls = [];
    e.taken = [];
    e.d.zoom = 1.21;
  },
  status: (e) => e.phase === 1 ? 'First picking' : 'Last harvest',
  focus: (e) => e.harvest,
  turn(m, n) {
    const moves = m.two ? [scatter, furrow, reap] : [scatter, reap, furrow, reap];
    moves[n % moves.length](m);
  },
  change(g, e) {
    cue(e, 'spill', 1.15);
    e.notice = 'Three windfalls';
    g.fx.shards(e.x, 3.8, e.z, 22, [LEAF, BLOOM, GOLD], 9);
  },
  outro(g, e) {
    e.harvest = null;
    e.windfalls = [];
    g.fx.shards(e.x, 4, e.z, 32, [LEAF, BLOOM, GOLD], 8);
    sfx('shatter', 0.85, g.pan(e.x));
  },
  animate(e, { move, progress: u }) {
    if (e.rigged) {
      // A last-moment steal leaves his hand empty even during the pickup pose.
      const f = e.harvest;
      e.m.fruit = move === 'gather' && f && !f.gone && !f.fx.dead ? f.skin : null;
      return;
    }
    const root = e.m.root;
    if (move === 'enter') root.position.y += 4 * (1 - ease(u));
    if (move === 'empty' || move === 'miss') root.rotation.x += 0.54 * sin(PI * u);
    if (move === 'reap' || move === 'return') root.rotation.y += (move === 'reap' ? 1 : -1) * sin(PI * 2 * u) * 1.15;
    if (move === 'death') {
      root.rotation.x += 1.45 * ease(u);
      root.position.y -= 4 * clamp((u - 0.45) / 0.55, 0, 1);
    }
  },
};
