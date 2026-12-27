import { T } from './gfx.js';
import { sfx } from './audio.js';
import { DANGER, FEATHER } from './fx.js';
import { between, direction, distance, offset, point } from './court_moves.js';
import { gather } from './flock.js';
import { guardCount } from './shelf.js';
import { shed } from './ruler_fx.js';
import { cue, ease, effect, GOLD, scenery, CourtTurn, stage } from './court_stage.js';

const living = (e) => e.flock.filter((f) => !f.dead);
const disabled = (f) => f.dead || f.stun > 0 || f.fear > 0;
const altitude = (f) => f.kind === 'boss' ? 5.55 : 2.1;

// The golden marker follows the *carrier*, even on a rig with a fixed halo.
function crown(g, e) {
  const group = scenery(g, e, new T.Group());
  const gilt = new T.MeshBasicMaterial({ color: 0xffc333, toneMapped: false });
  const band = new T.Mesh(new T.TorusGeometry(0.55, 0.055, 6, 32), gilt);
  band.rotation.x = Math.PI / 2;
  group.add(band);
  const gem = new T.OctahedronGeometry(0.13);
  for (let i = 0; i < 6; i++) {
    const prong = new T.Mesh(gem, gilt);
    const a = i * Math.PI / 3;
    prong.position.set(0.55 * Math.sin(a), 0.12, 0.55 * Math.cos(a));
    prong.scale.y = 1.8;
    group.add(prong);
  }
  // A small high-contrast floor marker keeps the carrier readable under
  // the queen's wings and on narrow displays. Gold never deals damage.
  const sign = scenery(g, e, new T.Group());
  sign.visible = false;
  const trim = new T.MeshBasicMaterial({ color: 0xffdc62, toneMapped: false });
  const rim = new T.MeshBasicMaterial({ color: 0x492337 });
  for (const [r0, r1, y, mat] of [[0.65, 0.96, 0.13, rim], [0.71, 0.89, 0.14, trim]]) {
    const ring = new T.Mesh(new T.RingGeometry(r0, r1, 40), mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = y;
    sign.add(ring);
  }
  e.cleanup = () => { group.visible = sign.visible = false; };
  e.crownSign = sign;
  group.visible = !e.rigged; // a painted carrier already has a detachable crown
  e.diadem = group;
  crownTo(e, e);
}
function crownTo(e, carrier) {
  e.m.court.crowned = false;
  for (const f of e.flock || []) f.m.court.crowned = false;
  e.carrier = carrier;
  carrier.m.court.crowned = true;
  e.diadem.position.set(carrier.x, altitude(carrier), carrier.z);
  e.passing = false;
}

function flock(m) {
  const { e, g } = m;
  e.called = e.phase;
  m.guards('wisp', 8, 4.2, e);
  gather(g, e, g.foes.filter((f) => f.pack === 'boss' && f.kind === 'wisp' && !f.dead));
  // Surviving birds can keep their bodies across the phase transition.
  // Keep the model's wearer lookup in step when only some slots respawn.
  if (e.m.flock) e.m.flock.splice(0, e.m.flock.length, ...e.flock);
  for (const f of e.flock) {
    if (!f.m.court) stage(f, (bird, { move, progress: u }) => {
      if (move === 'dive') bird.m.root.position.y += 1.4 * (1 - ease(u));
      if (move === 'scatter') bird.m.root.position.y += 1.4 * ease(u);
    });
    if (f.enter) {
      // They share Wisp movement, but an incidental sweep should not
      // erase the whole court. Preserve threat and Thick Gilding.
      f.hp = f.max = f.max * 300 / f.d.hp;
      cue(f, 'enter', f.enter.dur);
    }
    f.flight = null;
    f.fix = false;
  }
  e.defend = () => 1 - 0.1 * guardCount(e);
  crownTo(e, e);
}

function pass(m) {
  const { g, e } = m, birds = living(e);
  if (!birds.length) return scream(m);
  const from = e.carrier;
  const target = birds.filter((f) => f !== from).sort((a, b) => distance(b, m.p) - distance(a, m.p))[0] ?? e;
  e.notice = 'Follow the crown';
  e.passing = true;
  // The painted crown always travels for 0.6 real seconds, even in a
  // faster second phase. Wait for it before marking or firing from the bird.
  const flight = 0.6 / m.q, arrival = 0.25 + flight;
  m.cue('pass', arrival);
  m.at(0.25, () => {
    if (!from.dead && !target.dead) {
      from.m.court.crowned = false;
      target.m.court.crowned = true;
    }
  });
  m.during(arrival, (t) => {
    if (from.dead || target.dead) { crownTo(e, e); return false; }
    const u = t === 1 ? 1 : Math.max(0, (t * arrival - 0.25) / flight);
    const k = ease(u), h = altitude(from) * (1 - k) + altitude(target) * k + 2 * Math.sin(u * Math.PI);
    e.diadem.position.set(from.x * (1 - k) + target.x * k, h, from.z * (1 - k) + target.z * k);
    if (u === 1) {
      crownTo(e, target);
      g.fx.ring(target.x, target.z, 1.9, GOLD);
      g.fx.sparks(target.x, altitude(target), target.z, 14, [GOLD, 0xfff1d6], 8);
      sfx('ready');
    }
  });
  m.at(arrival + 0.25, () => {
    if (!target.dead && target === e.carrier) m.volley(target, m.two ? 7 : 5, direction(target, m.p), 1.8, 7);
  });
  m.end(arrival + 0.8, 0.38);
}

function regroup(f, q) {
  f.flight = null;
  f.fix = false;
  cue(f, 'regroup', 0.68 * q);
}

// Launch in pairs. Each warning is a fixed corridor, and a slain or stunned
// bird cannot finish it. Flight temporarily replaces the ordinary orbit.
function diveBird(m, f) {
  const { g, e, q } = m;
  if (disabled(f)) return regroup(f, q);
  const start = point(f), yaw = direction(start, m.p);
  const stop = g.world.clampPos(offset(start, yaw, distance(start, m.p) + 3.5), f.r);
  f.face = direction(start, stop);
  f.fix = true;
  f.flight = { dive: true };
  const lane = m.mark('line', start.x, start.z, { yaw: f.face, w: 1.8, len: distance(start, stop), dur: 0.93 });
  let touched = false, struck = false;
  m.during(1.46, (u, dt) => {
    if (disabled(f) || !f.flight) {
      g.fx.kill(lane);
      regroup(f, q);
      return false;
    }
    if (u * 1.46 < 0.93) return;
    if (!struck) {
      struck = true;
      cue(f, 'dive', 0.53 * q);
      sfx('swing', 0.35, g.pan(f.x));
      const reach = distance(start, stop);
      g.fx.lance(start.x, start.z, f.face, reach, 1.5, 0x8f8478, 0xfff8ea, { dur: 0.75, y: 1 });
      g.fx.strew(FEATHER, 9, (k) => [start.x + (stop.x - start.x) * k, start.z + (stop.z - start.z) * k], 1, [0xfff6e4, 0xe9dcc6], 2.5, { g: 1.2 });
    }
    const prev = point(f), t = Math.min(1, (u * 1.46 - 0.93) / 0.53);
    f.x = start.x + (stop.x - start.x) * t;
    f.z = start.z + (stop.z - start.z) * t;
    if (!touched) {
      const inside = (x, z) => between({ x, z }, prev, f, 0.9);
      touched = inside(m.p.x, m.p.z);
      g.blow(f, inside, e.dmg * 0.78, 'boss', 'flock');
    }
    if (u === 1) regroup(f, q);
  });
}

function scatter(m) {
  const { e, B, q } = m, birds = living(e);
  if (!birds.length) return talons(m);
  // Scattering removes the guard. Clear the queen's landing circle
  // first, then close in between the pairs of diving birds.
  e.notice = 'Clear the queen';
  m.wind('scatter', 1.1, 1.8);
  m.pulse(e, 4.6, 1.1, 1.1);
  sfx('rustle', 1, m.g.pan(m.e.x));
  birds.forEach((f, i) => {
    const aim = offset(B, direction(B, f), B.r * 0.7);
    const delay = 1.1 + (i >> 1) * 0.48;
    cue(f, 'scatter', delay * q);
    f.flight = { aim };
    m.at(delay, () => { if (!f.dead) diveBird(m, f); });
  });
  const back = 2.65 + ((birds.length - 1) >> 1) * 0.48;
  m.at(1.1, () => { e.notice = 'Diving'; m.cue('dive', back - 1.1); });
  m.at(back, () => { e.notice = 'Regrouping'; m.cue('regroup', 0.72); });
  m.end(back + 0.72, 0.36);
}

function strand(m, f) {
  const { g, e } = m, a = point(e), b = point(f), length = distance(a, b);
  if (disabled(f) || length < 0.5) return;
  f.flight = { hold: true };
  cue(f, 'wire', 1.65 * m.q);
  const line = m.mark('line', a.x, a.z, { yaw: direction(a, b), len: length, w: 1.15, dur: 1.65 });
  const wire = new T.Group(), material = new T.MeshBasicMaterial({ color: 0xae3653 });
  const stem = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, length, 5), material);
  stem.position.z = length / 2;
  stem.rotation.x = Math.PI / 2;
  wire.add(stem);
  const thorn = new T.OctahedronGeometry(0.11);
  for (let z = 0.5; z < length; z += 0.7) {
    const barb = new T.Mesh(thorn, material);
    barb.position.z = z;
    barb.scale.y = 2;
    barb.rotation.z = z;
    wire.add(barb);
  }
  wire.rotation.y = direction(a, b);
  const thread = effect(m, wire, 1.68, (u) => {
    wire.position.set(a.x, 0.22 + 0.7 * u, a.z);
    material.color.set(u > 0.8 ? DANGER : 0x742044);
  });
  m.during(1.65, (u) => {
    if (disabled(f) || distance(f, b) > 1.1) {
      g.fx.kill(thread);
      g.fx.kill(line);
      g.fx.sparks(b.x, 0.9, b.z, 9, [GOLD], 6);
      regroup(f, m.q);
      return false;
    }
    if (u === 1) {
      g.blow(e, (x, z) => between({ x, z }, a, b, 0.575), e.dmg, 'boss', 'wire');
      // it goes off along its whole length, barbs and all
      g.fx.lance(a.x, a.z, direction(a, b), length, 0.8, 0x120a10, 0xfff4e4, { dur: 0.5, y: 0.95 });
      g.fx.lance(b.x, b.z, direction(b, a), length, 1.1, 0x1c0c16, 0xcbb6b0, { dur: 0.42, y: 0.4 });
      g.fx.groove((a.x + b.x) / 2, (a.z + b.z) / 2, direction(a, b), 0.8, length, 0x120a10, 0xe9dcc6, 1, 1);
      g.fx.strew(FEATHER, 5, (k) => [a.x + (b.x - a.x) * k, a.z + (b.z - a.z) * k], 0.9, [0xfff6e4, 0x2a2024], 5, { up: 0.9, g: 1.4 });
      for (let k = 1; k < 5; k++) g.fx.sparks(a.x + (b.x - a.x) * k / 5, 0.9, a.z + (b.z - a.z) * k / 5, 5, [GOLD, 0xffb0a0, 0xffffff], 9);
      regroup(f, m.q);
    }
  });
}
function wire(m) {
  const birds = living(m.e);
  if (!birds.length) return gust(m);
  m.wind('wire', 1.65, 2.08);
  m.e.notice = 'Break the wires';
  for (const f of birds) strand(m, f);
  m.at(1.65, () => { m.strike(); sfx('heavy'); });
  m.end(2.08, 0.4);
}

function gust(m) {
  const { e, p, yaw } = m;
  m.wind('gust', 1.18, 1.65);
  m.fan(e, yaw, 12, 1.09, 1.18, (hit) => {
    if (!hit) return;
    p.vx += Math.sin(yaw) * 28;
    p.vz += Math.cos(yaw) * 28;
  });
  m.end(1.65, 0.38);
}
function talons(m) {
  const { e, target, origin } = m;
  m.wind('dive', 1.25, 1.75);
  m.during(1.25, (t) => {
    const u = ease(Math.min(1, t / 0.92));
    e.x = origin.x + (target.x - origin.x) * u;
    e.z = origin.z + (target.z - origin.z) * u;
  });
  m.pulse(target, 3.3, 1.25, 1.2);
  m.end(1.75, 0.42);
}
function scream(m) {
  m.wind('scream', 1.18, m.two ? 2.1 : 1.68);
  m.pulse(m.e, 5, 1.18);
  // the breath before it: the air goes in
  m.at(0.5, () => m.g.fx.crest(m.e.x, m.e.z, 5, 1, 0.9, 0x9c8f82, 0xffe9d2, { dur: 0.62 * m.q, lean: 0.5 }));
  m.at(1.18, () => m.volley(m.e, 14));
  if (m.two) m.at(1.64, () => m.volley(m.e, 14, m.yaw + Math.PI / 14));
  m.end(m.two ? 2.1 : 1.68, 0.38);
}

// Crash once per flock. Invalidate the old turn, including any wires or dives
// it queued, so an already dead bird cannot spoil the opening.
function crash(g, e) {
  g.bossDrop(e);
  const m = new CourtTurn(g, e);
  e.grounded = e.phase;
  e.notice = 'Grounded';
  m.cue('crash', 0.48);
  m.at(0.48, () => {
    m.cue('grounded', 2.1);
    m.exposed(2.1 * m.q);
    g.fx.blast(e.x, e.z, 5, 0x71665a, 0xfff0d0);
    g.fx.crack(e.x, e.z, 3.2);
    g.fx.dust(e.x, e.z, 18, 3.4);
    shed(g, e, 1.4, 34, 9);
    g.shake(0.7);
    sfx('land');
  });
  m.at(2.58, () => m.cue('rise', 0.65));
  m.end(3.23, 0.25);
}

export const doves = {
  intro: 1.1,
  start(g, e) {
    crown(g, e);
    e.phaseFloor = e.max / 2;
    flock(new CourtTurn(g, e));
  },
  change(g, e) {
    // Recall now, before the first attack of phase two. A survivor keeps
    // its wounds and only vacant places in the formation get new birds.
    e.vuln = 0;
    const m = new CourtTurn(g, e);
    flock(m);
    e.notice = 'Regrouping';
    m.cue('regroup', e.next / m.q);
    e.immune = true;
    g.after(e.next - 0.06, () => { if (g.boss === e) e.immune = false; });
  },
  update(g, e, dt) {
    e.diadem.rotation.y += dt * 2;
    if (e.carrier.dead) {
      crownTo(e, e);
      e.vuln = 1.7;
      g.num(e, 'Crown dropped', 'crit');
    }
    e.crownSign.visible = !e.passing && e.carrier !== e;
    if (!e.passing) {
      const f = e.carrier;
      e.crownSign.position.set(f.x, 0, f.z);
      e.crownSign.scale.setScalar(1 + 0.09 * Math.sin(g.time * 8));
      e.diadem.position.set(f.x, altitude(f) + 0.14 * Math.sin(g.time * 5), f.z);
    }
    if (e.called === e.phase && e.grounded !== e.phase && e.flock.every((f) => f.dead)) {
      crash(g, e);
      return true;
    }
  },
  turn(m, n) {
    const moves = m.two ? [scatter, pass, wire, scream, talons, gust] : [talons, pass, wire, gust, scatter, scream];
    moves[n % moves.length](m);
  },
  animate(e, { move, progress: u }) {
    const root = e.m.root;
    if (move === 'dive') root.position.y += 2.7 * Math.sin(Math.PI * Math.min(1, u / 0.6));
    if (e.rigged) return;
    if (move === 'crash' || move === 'grounded' || move === 'rise') {
      const k = move === 'crash' ? ease(u) : move === 'rise' ? 1 - ease(u) : 1;
      root.position.y -= 0.65 * k;
      root.rotation.z += k * 0.8;
      root.rotation.x = k * 0.56;
    }
    if (move === 'death') root.rotation.z += u * 1.25;
  },
};
