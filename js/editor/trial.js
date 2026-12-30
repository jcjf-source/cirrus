// Read the compiled floor by reference. No game session, save slots or
// changes to the plan are involved in a trial, including during combat.
import { foes as roster } from './foes.js';
import { isFoe, wavesOf } from './plan.js';
import { dodgeTravel } from '../combat_timing.js';
import { DODGE_TIME } from '../skill_rules.js';
import { add, contains, dir, dist, dot, length, mul, polygon, sub, unit } from './geometry.js';
import { clearLine, height, move, spawn, surface, walkable } from './floor.js';

const keeper = { name: 'Keeper', hp: 540, spd: 2.1, dmg: 38, r: 1.15 };
export const runSpeed = 6.1;
export const health = 200;
const north = { x: 0, y: -1 };

function formation(floor, marker) {
  const boss = marker.type === 'boss',
    count = boss ? 1 : marker.count;
  const stats = boss ? keeper : roster[marker.enemy];
  const cell = surface(floor, marker);
  if (!cell) return [];
  const result = [];
  // A crowded pack still needs room to stand. Search a short spiral,
  // constrained to the same space as its marker.
  for (let i = 0; i < count; i++) {
    const angle = (i * 360) / count + 90;
    const desired = count === 1 ? marker : add(marker, mul(dir(angle), marker.radius));
    for (let k = 0; k < 45; k++) {
      const point = k === 0 ? desired : add(marker, mul(dir(angle + k * 137.5), Math.sqrt(k - 1) * stats.r * 1.55));
      if (surface(floor, point) !== cell || !walkable(floor, point, stats.r) || result.some(q => dist(q.home, point) < stats.r * 2))
        continue;
      result.push({ marker, stats, home: { x: point.x, y: point.y }, boss });
      break;
    }
  }
  return result;
}

export function trial(doc, report, at) {
  const { floor } = report;
  const position = spawn(floor, at || report.start);
  if (!position) throw Error('No clear floor for the player. Make some space or widen the path.');
  const foes = doc.items.filter(isFoe).flatMap(m => formation(floor, m));
  const items = doc.items.filter(m => m.type === 'treasure' || m.type === 'exit' || m.type === 'note');
  const triggers = doc.items
    .filter(m => m.type === 'trigger')
    .map(item => ({
      item,
      poly: polygon(item),
      waves: wavesOf(doc.items, item).map(({ packs }) => foes.filter(e => packs.includes(e.marker))),
    }));
  const state = { floor, foes, items, triggers, combat: false, time: 0, origin: position, checkpoint: position, visits: new Set() };
  restart(state);
  return state;
}

export function restart(state, point = state.checkpoint) {
  const player = spawn(state.floor, point);
  if (!player) return;
  Object.assign(state, {
    p: player,
    checkpoint: player,
    speed: 0,
    face: north,
    metres: 0,
    seconds: 0,
    y: height(state.floor, player),
    action: null,
    rollDelay: 0,
    invulnerable: 0.7,
    hp: health,
    hit: 0,
    dead: 0,
    notice: '',
    until: 0,
  });
  state.visits.clear();
  for (const w of state.triggers) Object.assign(w, { step: -1, pause: 0 });
  for (const e of state.foes)
    Object.assign(e, {
      p: e.home,
      hp: e.stats.hp,
      face: 0,
      wind: 0,
      wait: 0.5,
      stride: 0,
      hit: 0,
      attack: 0,
      awake: false,
      here: !e.marker.trigger,
      called: false,
      arrive: 0,
    });
}

// With combat off every pack stands where it was drawn. With it on, those of a wave keep out of sight until it is called.
export const present = (t, e) => e.hp > 0 && (e.here || !t.combat);
export const arriving = 0.7;

function call(t, w) {
  for (const e of w.waves[w.step]) Object.assign(e, { here: true, called: true, awake: true, arrive: arriving, wait: 0.9 });
  notice(t, `Wave ${w.step + 1} of ${w.waves.length} · ${w.item.name}`);
}
// The first wave comes when the player steps into the area, and the next once every opponent of the last is beaten.
function runWaves(t, dt) {
  for (const w of t.triggers) {
    if (!w.waves.length || w.step >= w.waves.length) continue;
    if (w.step < 0) {
      if (!contains(w.poly, t.p)) continue;
      if (t.combat) {
        w.step = 0;
        call(t, w);
      } else if (!t.visits.has(w.item.id)) {
        t.visits.add(w.item.id);
        notice(t, `${w.item.name} · Turn on Combat to meet ${w.waves.length === 1 ? 'its wave' : `its ${w.waves.length} waves`}`);
      }
    } else if (t.combat && w.waves[w.step].every(e => !e.hp)) {
      w.pause += dt;
      if (w.pause < 1.1) continue;
      w.pause = 0;
      if (++w.step < w.waves.length) call(t, w);
      else notice(t, w.waves.length === 1 ? 'Wave beaten' : `All ${w.waves.length} waves beaten`);
    }
  }
}
export function waveStatus(t) {
  const w = t.combat && t.triggers.find(w => w.step >= 0 && w.step < w.waves.length);
  if (!w) return '';
  const left = w.waves[w.step].filter(e => e.hp).length;
  return `Wave ${w.step + 1} of ${w.waves.length} · ${left ? left + ' left' : 'beaten'}`;
}

export function notice(t, message) {
  t.notice = message;
  t.until = t.time + 2.25;
}

function strike(t) {
  for (const e of t.foes) {
    if (!present(t, e) || dist(e.p, t.p) > 2.65 + e.stats.r || dot(t.face, unit(sub(e.p, t.p))) < -0.12 || !clearLine(t.floor, t.p, e.p, 0.2))
      continue;
    e.hp = Math.max(0, e.hp - 54);
    e.hit = 0.22;
    e.p = move(t.floor, e.p, mul(t.face, e.boss ? 0.1 : 0.46), e.stats.r);
    if (!e.boss) {
      e.wind = 0;
      e.wait = 0.46;
    }
  }
}

function practise(t, dt) {
  const near = t.foes.filter(e => present(t, e) && dist(e.p, t.p) < (e.called ? 120 : 32));
  for (const e of near) {
    const { stats: s, p } = e,
      delta = sub(t.p, p),
      d = length(delta),
      f = unit(delta);
    const reach = s.r + (e.boss ? 2.5 : 1.55);
    e.hit = Math.max(0, e.hit - dt);
    e.attack = Math.max(0, e.attack - dt);
    e.wait -= dt;
    e.arrive = Math.max(0, e.arrive - dt);
    if (e.arrive) continue;
    if (e.wind > 0) {
      e.wind = Math.max(0, e.wind - dt);
      if (e.wind > 0) continue;
      e.attack = 0.24;
      e.wait = 1.05;
      if (d <= reach && t.invulnerable <= 0 && clearLine(t.floor, p, t.p, 0.18)) {
        t.hp = Math.max(0, t.hp - s.dmg);
        t.hit = 0.25;
        t.invulnerable = 0.46;
        if (!t.hp) {
          t.dead = 1.25;
          return;
        }
      }
    }
    if (d > (e.called ? 115 : e.awake ? 28 : 17) || e.hit > 0.1 || e.attack > 0) continue;
    e.face = Math.atan2(f.x, f.y);
    if (!e.awake && !clearLine(t.floor, p, t.p, 0.2)) continue;
    e.awake = true;
    if (d < reach * 0.81 && e.wait <= 0 && clearLine(t.floor, p, t.p, 0.2)) {
      e.wind = e.boss ? 0.85 : 0.58;
      e.reach = reach;
      continue;
    }
    // Separation keeps a group readable at the mouth of a narrow passage.
    let v = d > reach * 0.68 ? f : mul(f, d < s.r + 0.55 ? -1 : 0);
    for (const other of near) {
      if (other === e || !other.hp) continue;
      const gap = s.r + other.stats.r + 0.3 - dist(p, other.p);
      if (gap > 0) v = add(v, mul(unit(sub(p, other.p)), gap * 2));
    }
    if (length(v) > 0.001) {
      e.p = move(t.floor, p, mul(v, (dt * s.spd) / Math.max(1, length(v))), s.r);
      e.stride += dist(e.p, p) * 3.2;
    }
  }
}

function swing(t) {
  let best = 4.6;
  for (const e of t.foes) {
    const d = dist(t.p, e.p);
    if (present(t, e) && d < best && d > 0.01 && clearLine(t.floor, t.p, e.p, 0.18)) {
      t.face = unit(sub(e.p, t.p));
      best = d;
    }
  }
  t.action = { name: 'swing0', t: 0, dur: 0.5 };
}

// Use small steps for movement, inclines and combat timing, irrespective
// of the frame rate of either renderer.
export function advance(t, input, dt) {
  t.time += dt;
  if (t.dead > 0) {
    t.dead -= dt;
    if (t.dead <= 0) {
      restart(t);
      notice(t, 'Back at the playtest start');
    }
    return;
  }
  t.hit = Math.max(0, t.hit - dt);
  t.invulnerable -= dt;
  t.rollDelay -= dt;
  const motion = input.motion || { x: 0, y: 0 },
    amount = Math.min(1, length(motion));
  const direction = unit(motion);
  if (input.dodge && t.rollDelay <= 0) {
    if (amount) t.face = direction;
    t.rollDelay = DODGE_TIME;
    t.invulnerable = 0.38;
    t.action = { name: 'roll', t: 0, dur: 0.44 };
  } else if (!t.action) {
    if (amount) t.face = direction;
    if (input.attack && t.combat) swing(t);
  }
  const act = t.action;
  if (act) act.t += dt;
  const roll = act?.name === 'roll';
  const delta = roll
    ? mul(t.face, dodgeTravel(act, dt))
    : mul(direction, runSpeed * amount * dt * (act ? 0.24 : input.sprint ? 1.85 : 1));
  const before = t.p;
  if (length(delta)) {
    t.p = move(t.floor, before, delta);
    t.y = height(t.floor, t.p);
  }
  const travel = dist(t.p, before);
  t.metres += travel;
  if (t.metres > 0) t.seconds += dt;
  t.speed += ((roll ? 0 : Math.min(1, travel / (dt * runSpeed))) - t.speed) * (1 - Math.exp(-12 * dt));
  if (act) {
    if (!roll && act.t >= 0.23 && !act.struck && t.combat) {
      act.struck = true;
      strike(t);
    }
    if (act.t >= act.dur) t.action = null;
  }
  runWaves(t, dt);
  if (t.combat) practise(t, dt);
  for (const m of t.items)
    if (!t.visits.has(m.id) && dist(t.p, m) < 1.85 && clearLine(t.floor, t.p, m, 0.12)) {
      t.visits.add(m.id);
      notice(
        t,
        m.type === 'exit'
          ? `Exit reached · ${Math.round(t.metres)} m in ${Math.round(t.seconds)} s`
          : m.type === 'treasure'
            ? 'Treasure reached'
            : m.notes || m.name,
      );
    }
}
