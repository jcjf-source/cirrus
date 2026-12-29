// A suit belongs to the school that armed it. Replacing gear retires its
// pending activations, including any waiting inside an unfinished cast.
import { ARENA_SETS } from './arena_sets.js';
import { setOutfit, recordSet, recordFourPiece } from './set_effects.js';
import { along, bearing, crosses, gap, point } from './arrow_paths.js';
import { anchored, haul, targetable } from './chain_rules.js';
import { pulses } from './combat_timing.js';
import { sfx } from './audio.js';
import { keepView, loadedLance, flyingLance, roseView, petals, threadView, moonView, lanternView } from './arena_set_view.js';

const GOLD = 0xffd673, EMBER = 0xffae69, IVORY = 0xfff6db, PINK = 0xffa1c1,
  WINE = 0x4d0c36, BLUE = 0x9edfff, NIGHT = 0x132351, JADE = 0x8bffdf, SEA = 0x104454;
const current = (g, school) => !g.p.dead && school === g.p.arena;
const scale = g => Math.sqrt(1 + g.st.area);

export const arenaOutfit = (g, last) => setOutfit(g, ARENA_SETS, last);

export function setBuffs(g, school, list) {
  const { time } = g;
  if (school.keep?.until > time) {
    const inside = insideKeep(g);
    list.push({ id: 'sunkeep', name: inside ? 'Inside the keep' : 'Return to the keep',
      n: inside ? '−20%' : null, t: school.keep.until - time });
  }
  if (school.lanceUntil > time)
    list.push({ id: 'breach', name: 'Lance ready', t: school.lanceUntil - time });
  if (school.roses?.size) {
    let n = 0, until = 0;
    for (const [foe, bud] of school.roses) {
      if (foe.dead || bud.until <= time) continue;
      n++;
      until = Math.max(until, bud.until);
    }
    if (n) list.push({ id: 'roseglass', name: 'Swing to shatter', n, t: until - time });
  }
  if (school.moonUntil > time)
    list.push({ id: 'parallax', name: 'Waxing moon', t: school.moonUntil - time });
  if (school.lanterns?.size) {
    let n = 0, until = 0;
    for (const lamp of school.lanterns) {
      n += lamp.n;
      until = Math.max(until, lamp.until);
    }
    list.push({ id: 'wake', name: 'Lanterns', n, t: Math.max(0, until - time) });
  }
}

// A line never carries an arena action, fragment or weapon-on-hit token.
// A ward may reject the front target and leave the next one to take the hit.
function line(g, id, from, f, length, width, power, guard = 1) {
  const to = along(from, f, length), struck = [];
  for (const e of [...g.foes]) {
    if (targetable(e) && crosses(from, to, e, width + e.r) &&
        g.hit(e, power, { credit: id, proc: 1, launch: from, knock: 0, guard })) struck.push(e);
  }
  return struck;
}

export function insideKeep(g) {
  const keep = g.p.arena?.keep;
  return keep?.until > g.time && gap(g.p, keep) <= keep.r;
}

export function raiseKeep(g, school, at, seals) {
  recordSet(g, 'sunkeep');
  // Test against the previous walls. One counter cannot arm its own bolt.
  if (school.outfit.sunkeep === 4 && insideKeep(g)) {
    recordFourPiece(g, 'sunkeep');
    const from = point(g.p), f = bearing(from, at);
    g.fx.lance(from.x, from.z, f, 10, 2.2, 0x7c471d, IVORY, { y: .9, dur: .38 });
    line(g, 'sunkeep', from, f, 10, 1.1 * scale(g), 2.2 * seals, 3);
  }
  const keep = school.keep = { ...at, r: 4, until: g.time + 5 };
  g.fx.seal(keep.x, keep.z, keep.r, .65, GOLD);
  keepView(g, school, keep);
}

export function armLance(g, school) {
  school.lanceUntil = g.time + 3;
  loadedLance(g, school);
}

export function pierce(g, school, f) {
  school.lanceUntil = 0;
  recordSet(g, 'breach');
  const from = point(g.p), width = .95 * scale(g);
  g.fx.lance(from.x, from.z, f, 11, width * 2, 0x5b2620, EMBER, { y: .9, dur: .4 });
  flyingLance(g, from, f);
  const hits = line(g, 'breach', from, f, 11, width, 1.5);
  if (hits.length) return point(hits.reduce((a, b) => gap(a, from) <= gap(b, from) ? a : b));
}

export function breachBlast(g, at, seals, r) {
  recordFourPiece(g, 'breach');
  g.fx.crest(at.x, at.z, .85, r, 2.15, 0x4a2021, EMBER, { of: 3, dur: .48 });
  const power = seals === 2 ? 6 : 1.7;
  g.near(at.x, at.z, r, e => g.hit(e, power, { credit: 'breach', proc: 1, knock: 1 }));
}

export function plantRose(g, school, e, n) {
  const roses = school.roses ??= new Map();
  const bud = { double: n === 3 && school.outfit.roseglass === 4, until: g.time + 4 };
  roses.set(e, bud);
  roseView(g, school, e, bud);
  g.after(4, () => { if (roses.get(e) === bud) roses.delete(e); });
}

// Check before cutting or harvesting, and resolve after the entire swing
// so a row of marked enemies still spends just one rose and one thread.
export function markSwing(g, a, e) {
  const { school } = a;
  if (school.outfit.loom && (!a.thread || a.tgt === e) && school.cuts.get(e)?.until > g.time)
    a.thread = point(e);
  if ((!a.rose || a.tgt === e) && school.roses?.get(e)?.until > g.time)
    a.rose = e;
}

function thread(g, school, at) {
  recordSet(g, 'loom');
  const from = point(g.p), f = bearing(from, at), draw = school.outfit.loom >= 3;
  g.fx.lance(from.x, from.z, f, 9, .6, WINE, IVORY, { y: .82, dur: .3 });
  threadView(g, from, f, draw);
  const hit = line(g, 'loom', from, f, 9, .85 * scale(g), 1, draw ? 2 : 1);
  if (!draw || !hit.length) return;
  let remaining = .3;
  g.tasks.push(dt => {
    if (!current(g, school)) return false;
    for (const e of hit) if (targetable(e) && !anchored(e)) {
      const distance = gap(from, e) - e.r - .8;
      if (distance > 0) haul(g.world, e, from, Math.min(distance, 9 * Math.min(dt, remaining)), e.r);
    }
    remaining -= dt;
    return remaining > 1e-9;
  });
}

export function followSwing(g, a, notch) {
  const { school, rose } = a;
  if (a.thread) thread(g, school, a.thread);
  if (!rose) return;
  const bud = school.roses.get(rose), at = point(rose), r = 3.45 * scale(g);
  school.roses.delete(rose);
  recordSet(g, 'roseglass');
  const burst = echo => {
    if (!current(g, school)) return;
    if (echo) recordFourPiece(g, 'roseglass');
    g.fx.blast(at.x, at.z, r, WINE, echo ? IVORY : PINK, .36);
    petals(g, at, r, echo);
    g.near(at.x, at.z, r, e => {
      if (g.hit(e, echo ? 2.6 : 1.5, { credit: 'roseglass', proc: 1, knock: 0 }) &&
          !echo && !e.dead && school.outfit.roseglass >= 3) {
        notch(g, school, e);
        g.bleed(e);
      }
    });
  };
  burst(false);
  if (bud.double) {
    school.bloomAt = g.time + .55;
    g.after(.55, () => burst(true));
  }
}

function gather(g, at, r, step) {
  g.near(at.x, at.z, r, e => {
    if (targetable(e) && !anchored(e)) haul(g.world, e, at, step, e.r);
  });
}

export function callMoon(g, school, at, yaw) {
  recordSet(g, 'parallax');
  const rank = school.outfit.parallax, paired = school.moonUntil > g.time;
  if (rank === 4) school.moonUntil = paired ? 0 : g.time + 4;
  if (paired) school.eclipseAt = g.time + .35;
  const f = yaw + Math.PI / 2, r = 4 * scale(g), from = along(at, f, -r);
  g.fx.seal(at.x, at.z, r, .38, BLUE);
  moonView(g, school, at, f, r, paired);
  let remaining = .35;
  g.tasks.push(dt => {
    if (!current(g, school)) return false;
    if (rank >= 3) gather(g, at, 4, 9 * Math.min(dt, remaining));
    remaining -= dt;
    if (remaining > 1e-9) return true;
    g.fx.lance(from.x, from.z, f, 2 * r, 2.2, NIGHT, BLUE, { y: 1.2, dur: .35 });
    line(g, 'parallax', from, f, r * 2, 1.1 * scale(g), 1.3);
    if (paired) {
      recordFourPiece(g, 'parallax');
      g.fx.blast(at.x, at.z, r, NIGHT, BLUE, .4);
      sfx('thunder', .48);
      g.near(at.x, at.z, r, e => g.hit(e, 2.9, { credit: 'parallax', proc: 1, knock: 1 }));
    }
    return false;
  });
}

export function lightLanterns(g, a, e) {
  const { school } = a, rank = school.outfit.wake;
  const lit = a.waiting.filter(s => !s.lit && s.until > g.time && school.shades.includes(s));
  a.waiting = null;
  if (!lit.length) return [];
  for (const s of lit) {
    s.lit = true;
    if (rank === 4) school.shades.splice(school.shades.indexOf(s), 1);
  }
  recordSet(g, 'wake', lit.length);
  const lamp = { ...point(rank >= 3 ? g.p : e), r: 3.6 * scale(g), n: lit.length, until: g.time + 2 };
  (school.lanterns ??= new Set()).add(lamp);
  lanternView(g, school, lamp);
  let count = 0;
  const pulse = pulses(4, .5, () => {
    const { x, z, r } = lamp;
    const last = ++count === 4 && rank === 4;
    g.fx.ring(x, z, r, JADE, .32);
    if (last) {
      recordFourPiece(g, 'wake', lamp.n);
      g.fx.blast(x, z, r, SEA, JADE, .48);
    }
    g.near(x, z, r, foe => {
      for (let i = 0; i < lamp.n; i++) {
        g.hit(foe, .55, { credit: 'wake', proc: 1, knock: 0 });
        if (last) g.hit(foe, 2, { credit: 'wake', proc: 1, knock: 0 });
      }
    });
  });
  g.tasks.push(dt => {
    if (!current(g, school)) return false;
    if (rank >= 3) {
      Object.assign(lamp, point(g.p));
      gather(g, lamp, lamp.r + 1, 2.3 * dt);
    }
    if (pulse(dt)) return true;
    school.lanterns.delete(lamp);
    return false;
  });
  return rank === 4 ? lit : [];
}
