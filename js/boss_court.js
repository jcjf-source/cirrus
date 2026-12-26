// Stand-in bodies for the new encounters. Every body uses an existing host rig.
// A model loader in bosses.js can replace just the body while keeping these moves.
import { T, TAU } from './gfx.js';
import { sfx, setMood } from './audio.js';
import { Turn, offset, point } from './court_moves.js';
import { patterns } from './court_patterns.js';
import { shelfFights, startFight, thinkFight, dieFight } from './court_fights.js';

const ring = new T.TorusGeometry(0.63, 0.034, 5, 32);
const tip = new T.OctahedronGeometry(0.09);
ring.userData.keep = tip.userData.keep = true;

function model({ M, lit }) {
  const halo = new T.Group();
  M.root.add(halo);
  halo.position.y = M.h;
  lit(ring, halo).rotation.x = Math.PI / 2;
  for (let i = 0; i < 5; i++) {
    const a = TAU * i / 5, q = lit(tip, halo);
    q.position.set(0.63 * Math.sin(a), 0.08, 0.63 * Math.cos(a));
    q.scale.y = 2.5;
  }
  const update = M.update;
  M.update = (t, dt, mv) => {
    update(t, dt, mv);
    halo.rotation.y = t * 0.65;
    halo.rotation.x = -0.21 + 0.12 * Math.sin(t * 1.6);
    halo.position.y = M.h + 0.08 * Math.cos(t * 2);
    halo.scale.setScalar(1 + 0.32 * M.atk);
  };
}

function start(g, B) {
  const e = g.bossEnter(B, 1.85);
  e.size = 5.25 / e.m.h;
  e.m.root.scale.setScalar(e.size);
  e.fix = true;
  e.path = [point(g.p)];
  e.cycle = e.strikes = e.sample = 0;
  e.ward = (mult, o) => {
    if (!o.dot) e.strikes++;
    if (e.evade && !o.dot) {
      e.evade = false;
      g.num(e, 'Borrowed', 'crit');
      g.fx.ring(e.x, e.z, 2.8, 0xffd369);
      return 0;
    }
    return mult * (e.vuln > 0 ? 1 : e.defend?.() ?? 1);
  };
  const fight = e.d.fight ?? shelfFights[e.who];
  if (fight) return startFight(g, e, fight);
  g.fx.beam(e.x, e.z, 2.5, 0xffd68b, 1.5);
  g.fx.ring(e.x, e.z, 8, 0xffcc76, 1);
  g.ui.say(e.d.lines[1]);
  sfx('choir');
  g.after(0.92, () => {
    if (g.boss === e) e.immune = e.fix = false;
  });
}

function weapon(m, distance) {
  if (m.e.d.weapon === 'volley') {
    m.at(0.76, () => m.volley(m.e, m.two ? 7 : 5, m.yaw, 1.45, 8));
    if (m.two) m.at(1.34, () => m.volley(m.e, 4, m.yaw, 1.3, 7));
    m.end(1.55);
  } else if (distance > 7 || m.e.d.weapon === 'thrust') {
    m.line(m.e, offset(m.e, m.yaw, 19), m.two ? 4 : 3, 0.95);
    m.end(1.3);
  } else {
    m.e.m.move = 'slam';
    m.pulse(offset(m.e, m.yaw, 2.4), 4.1, 1.1);
    if (m.two) m.at(1.23, () => m.pulse(m.p, 2.8, 0.84));
    m.end(m.two ? 2.3 : 1.45);
  }
}

function think(g, e, dt, d, ang, go) {
  if (g.p.dead) return;
  if (e.fight) return thinkFight(g, e, dt, d, ang, go);
  const a = g.p.act;
  if (a && e.action !== a) {
    e.action = a;
    if (a.id === 'dodge' && e.steal) {
      e.steal = false;
      e.evade = true;
    }
  }
  if ((e.sample -= dt) <= 0) {
    e.sample = 0.38;
    e.path.push(point(g.p));
    if (e.path.length > 8) e.path.shift();
  }
  if (!e.fix && d > 3.2 && e.vuln <= 0) go(ang, e.d.spd * e.sp);
  if (e.fix && e.m.atk > 0 && e.m.atk < 1) e.m.atk = Math.min(0.86, e.m.atk + dt * e.sp);
  if ((e.next -= dt) > 0 || e.immune) return;
  if (e.phase === 1 && e.hp <= e.max * 0.5) {
    e.phase = 2;
    e.sp *= 1.12;
    e.i = 0;
    e.next = 1.15;
    g.fx.ring(e.x, e.z, 7, 0xffdc8a);
    g.fx.beam(e.x, e.z, 1.2, 0xffac61, 0.7);
    g.shake(0.35);
    setMood(2, { phase: 2 });
    return;
  }
  const turn = new Turn(g, e);
  if (e.i++ % 2) weapon(turn, d);
  else {
    e.cycle++;
    patterns[e.who](turn);
  }
}

function die(g, e) {
  if (e.fight) return dieFight(g, e);
  g.bossFell(e);
  g.fx.shatter('boss:' + e.who, e.m.root, 0, 0, 1.5);
  e.m.root.visible = false;
  g.fx.beam(e.x, e.z, 2.5, 0x69349a, 1.4, 22);
  g.fx.ring(e.x, e.z, 12, 0xffdc88, 0.9);
  g.shake(0.8);
  g.freeze = 0.14;
  g.after(0.65, () => g.bossSpoils(e));
}

export const court = { model, start, think, die };
