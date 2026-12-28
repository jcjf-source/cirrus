// Local riddle courts use the same record and unlock as the later signs.
// No inventory or world object crosses a voyage boundary.
import { sfx } from './audio.js';
import { double, releaseDoubles } from './guest_echo.js';
import { hitsKnot } from './court_rules.js';
import { gap } from './orchard.js';
import { pear, HONEY } from './orchard_props.js';
import { plate, WATER } from './site_pieces.js';
import { scaleDmg } from './realms.js';

const stations = (B) => [[0, -6.4], [-6.3, 3.1], [6.3, 3.1]].map(([x, z]) => ({ x: B.x + x, z: B.z + z }));
const model = (g, o, m, q, update = () => {}) => {
  m.position.set(q.x, 0, q.z);
  const it = g.fx.add(m, Infinity, () => update(m));
  o.pieces.push(it);
  return it;
};

function setMirrors(g, o) {
  o.still = o.awake = 0;
  o.pools = stations(o.B);
  o.pretender = o.pools[g.s.seed % 3];
  o.last = { x: g.p.x, z: g.p.z };
  for (const [i, q] of o.pools.entries()) {
    q.r = 1.55;
    model(g, o, plate(true), q);
    const h = q.echo = double(g, i);
    h.yaw.x = h.face = h.lastFace = Math.PI - g.hero.face;
    h.yaw.v = 0;
    h.px = q.x;
    h.pz = q.z;
    h.root.position.set(q.x, -0.75, q.z);
  }
  o.reflect = (x, z, r, face) => {
    if (o.solved || !o.awake) return;
    const q = o.pretender;
    if (hitsKnot(q, x, z, r, face)) {
      o.solved = true;
      g.fx.shards(q.x, 1, q.z, 32, [WATER, 0xfff7cd], 9);
      sfx('shatter', 1, g.pan(q.x));
      return;
    }
    const wrong = o.pools.find(f => hitsKnot(f, x, z, r, face));
    if (!wrong) return;
    o.awake = o.still = 0;
    o.pretender = o.pools[(o.pools.indexOf(q) + 1) % 3];
    const warning = g.fx.decal('circle', wrong.x, wrong.z, { r: 3.9, dur: 1.03 });
    o.pieces.push(warning);
    g.after(1.03, () => {
      if (g.objective !== o || g.p.dead || o.solved) return;
      g.fx.ring(wrong.x, wrong.z, 3.9, WATER, 0.4);
      g.blow(wrong, (x, z) => gap(wrong, { x, z }) <= 3.9, 26 * scaleDmg(g.threat), 'enemy', 'reflection');
    });
    sfx('deny');
  };
  g.ui.banner('Still Water', 'Stand still. Strike the reflection that moves without you.');
}

function mirrors(g, o, dt) {
  if (!o.pools) setMirrors(g, o);
  if (o.solved) return true;
  const p = g.p;
  const moved = gap(p, o.last) > 0.025;
  o.last.x = p.x;
  o.last.z = p.z;
  if (o.awake > 0) o.awake = Math.max(0, o.awake - dt);
  o.still = moved || p.act || o.awake ? 0 : o.still + dt;
  if (o.still > 0.78) {
    o.awake = 4.2;
    const q = o.pretender;
    q.echo.play('swing2', 1.1);
    g.fx.ring(q.x, q.z, 2.3, HONEY, 0.95);
    sfx('ready', 0.64, g.pan(q.x));
  }
  o.caption = o.awake ? 'Strike the rising reflection' : 'Stand still beside the pools';
  o.goal = o.awake ? o.pretender : o.B;
  for (const q of o.pools) {
    const rising = q === o.pretender && o.awake;
    const h = q.echo;
    h.face = rising ? Math.atan2(p.x - q.x, p.z - q.z) : Math.PI - g.hero.face;
    h.root.position.y = rising ? 0.3 : -0.82;
    if (rising && Math.random() < dt * 12) g.fx.mote(q.x, 0.38, q.z, { c: HONEY, vy: 2.5, s: 0.42, l: 0.86 });
    if (!rising && p.act && q.action !== p.act && p.act.id === 'attack') h.play('swing' + p.act.n, 0.58);
    q.action = p.act;
    h.update(dt, g.time, 0);
  }
  return false;
}

function table(g, o) {
  if (!o.plates) {
    o.plates = stations(o.B);
    o.source = { x: o.B.x, z: o.B.z };
    for (const q of o.plates) {
      model(g, o, plate(), q);
      q.fruit = model(g, o, pear(), q, (m) => {
        m.visible = !!q.filled;
        m.position.y = 0.2;
      });
    }
    model(g, o, plate(), o.source);
    model(g, o, pear(), o.source, (m) => {
      const at = o.carrying ? g.p : o.source;
      m.position.set(at.x, (o.carrying ? 2.85 : 0.5) + 0.08 * Math.sin(4 * g.time), at.z);
      m.rotation.y = g.time * 1.4;
      m.scale.setScalar(o.carrying ? 0.62 : 1);
    });
    g.ui.banner('A Place for Three', 'Take a pear from the centre. Walk it to an empty plate.');
  }
  if (!o.carrying && gap(g.p, o.source) < 1.65) {
    o.carrying = true;
    sfx('ready', 0.66);
  }
  if (o.carrying) {
    const q = o.plates.find(f => !f.filled && gap(g.p, f) < 1.65);
    if (q) {
      o.carrying = false;
      q.filled = true;
      g.fx.ring(q.x, q.z, 2.8, HONEY, 0.55);
      sfx('ready', 0.95, g.pan(q.x));
    }
  }
  const left = o.plates.filter(q => !q.filled);
  o.caption = (o.carrying ? 'Fill an empty plate' : 'Collect a pear at the centre') + ' · ' + (3 - left.length) + '/3';
  o.goal = o.carrying ? left[0] : o.source;
  return !left.length;
}

export function solveLocal(g, o, dt) {
  if (o.night) return o.night.solve(g, o, dt);
  if (g.node.id === 'shelf.clue') return mirrors(g, o, dt);
  if (g.node.id === 'orchards.clue') return table(g, o);
  return g.readSigns(o, dt);
}

export function closeSite(g, o) {
  if (o?.pools) releaseDoubles(g);
  for (const it of o?.pieces ?? []) g.fx.kill(it);
  for (const q of o?.props ?? []) g.fx.kill(q.fx);
  for (const q of o?.traps ?? []) {
    q.hush?.();
    g.fx.kill(q.warning);
    g.fx.kill(q.model);
  }
}
