// Compare aggressive and reactive play in a disposable Practice tab.
// Movement, attacks, flasks and dodges all use ordinary player actions.
// Chance rolls vary unless comparing individual keystones on the same
// seed. Neither mode estimates human completion rates.
import { BEYOND, COURTS } from '../js/roster.js';
import { TEMPER_MAX } from '../js/items.js';
import { practiceCrew } from '../js/practice.js';
import { capacity, crosses } from '../js/arrow_paths.js';
import { trialOf, trialName, trialChoices, SOLO_BUILDS, SOLO_CONTROL, SOLO_LEVEL } from '../js/trials.js';

const courts = [...COURTS.shelf, ...COURTS.orchards];
const roster = [...Object.values(COURTS).flat(), ...BEYOND];
const skills = [['roar', 5], ['night', 4], ['chain', 6], ['leap', 7], ['fissure', 4]];

// Observe only visible, filling danger marks. This intentionally misses
// flying bolts, moving walls, shelter puzzles and unmarked contact.
export function rollDirection(player, boss, mark, kind, shape) {
  if (mark.dead || !mark.mesh || mark.t < 0.12 || mark.dur - mark.t > 0.145 || mark.t >= mark.dur) return;
  const { position, rotation } = mark.mesh;
  const dx = player.x - position.x, dz = player.z - position.z, yaw = rotation.y;
  const along = dx * Math.sin(yaw) + dz * Math.cos(yaw);
  const side = dx * Math.cos(yaw) - dz * Math.sin(yaw);
  if (kind === 'line') {
    if (along < -0.6 || along >= shape.len + 0.65 || Math.abs(side) >= shape.w / 2 + 0.45) return;
    return yaw + (side >= 0 ? 1 : -1) * Math.PI / 2;
  }
  const r = Math.hypot(dx, dz);
  if (r > shape.r + 0.52 || r < (shape.inner || 0) - 0.3) return;
  if (shape.half && Math.abs(Math.atan2(side, along)) >= shape.half + 0.16) return;
  return Math.atan2(boss.x - player.x, boss.z - player.z);
}

// Choose whether to ignore a threatening mark once, when it first calls
// for a dodge. Keep this sequence independent of drops and combat rolls.
export function warningReader(boss, sample, missChance) {
  let state = (sample + 1) * 65537 + Array.from(boss).reduce((n, c) => n * 7 + c.charCodeAt(0), 1);
  return {
    missed: 0,
    skip() {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      if (state / 4294967296 >= missChance) return false;
      this.missed++;
      return true;
    },
  };
}

export function roll(g, marks, reader) {
  const p = g.p;
  if (p.dodges < 1 || p.inv > 0.16 || p.act?.id === 'leap' || p.rollBuffer > 0) return false;
  for (const [mark, { kind, shape }] of marks) {
    if (mark.dead) { marks.delete(mark); continue; }
    const yaw = rollDirection(p, g.boss, mark, kind, shape);
    if (yaw === undefined) continue;
    if (reader.skip()) {
      marks.delete(mark);
      continue;
    }
    g.in.mx = Math.sin(yaw);
    g.in.my = Math.cos(yaw);
    g.press('dodge');
    return true;
  }
  return false;
}

// Circling the inside of the court leaves room to roll either way. Use
// the same visible warnings as melee and check whether returns line up.
function shoot(g, policy, steer, marks, reader, t, dx, dz, distance) {
  const { p, quiver: q, in: input } = g;
  if (steer !== 'neutral' && t && distance > .01) {
    const follow = Math.min(1, Math.max(-.85, (distance-8)/3));
    const across = Math.sqrt(1-follow*follow);
    input.mx = (dx*follow + dz*across) / distance;
    input.my = (dz*follow - dx*across) / distance;
  }
  if (policy !== 'sword') {
    if (p.hp <= g.st.life * .42 && p.flasks && !(p.drink > 0)) g.flask();
    if (policy === 'dodge' && roll(g, marks, reader)) return;
    if (t && distance<13.5 && (!p.buf || p.buf==='attack') && (!p.act || (p.act.id==='attack' && p.act.fired))) {
      const lined = q.pins.filter(pin=>crosses(pin,q.home,t,t.r+.45)).length;
      if (lined && (q.count>=capacity(g.st) || lined>=2) && !g.can('recall')) g.press('recall');
      else if (!g.can('deadeye') && distance>4) g.press('deadeye');
      else if (!g.can('royal')) g.press('royal');
      else if (!g.can('volley')) g.press('volley');
      else if (!g.can('snare') && distance<9) g.press('snare');
      else if (!g.can('phantom') && distance<4) g.press('phantom');
    }
  }
  input.attack=!!t && distance<14 && (!p.buf || p.buf==='attack');
}

function drive(g, policy, steer, marks, reader) {
  const { p, in: input } = g;
  input.mx = input.my = 0;
  input.attack = false;
  if (!g.boss || g.cine || p.dead) return;

  // The driver normally follows the game's target list. Compare this with
  // chasing the body or leaving the stick alone. Attacks retain normal aim.
  const t = steer === 'target' ? g.target(30) : g.boss;
  const dx = t ? t.x - p.x : 0, dz = t ? t.z - p.z : 0, distance = Math.hypot(dx, dz);
  const gap = distance - (t?.r || 0);
  if (g.quiver) return shoot(g,policy,steer,marks,reader,t,dx,dz,distance);
  if (steer !== 'neutral' && t && gap > 1.1) {
    input.mx = dx / distance;
    input.my = dz / distance;
  }
  if (policy !== 'sword') {
    if (p.hp <= g.st.life * 0.42 && p.flasks && !(p.drink > 0)) g.flask();
    if (policy === 'dodge' && roll(g, marks, reader)) return;
    if (t && (!p.buf || p.buf === 'attack') && (!p.act || (p.act.id === 'attack' && p.act.fired))) {
      const next = skills.find(([id, reach]) => gap < reach && !g.can(id));
      if (next) g.press(next[0]);
    }
  }
  input.attack = !!t && (steer === 'neutral' || gap < 2.6) && (!p.buf || p.buf === 'attack');
}

function play(g, policy, marks, { limit, level, steer, kit, tier, sample, missChance }, nextFrame) {
  const r = g.report, p = g.p;
  const reader = warningReader(r.boss, sample, missChance);
  r.scripted = policy;
  r.steering = steer;
  let cuts = 0;
  let remaining = p.flasks, firstWound = null;
  // 30 Hz of simulated input. Leave time for entrances and for a real
  // victory callback, which may arrive several seconds after the final hit.
  for (let i = 0; i < (limit + 30) * 30 && r.result === 'live'; i++) {
    if (r.seconds >= limit && !g.bossDead) break;
    nextFrame?.();
    drive(g, policy, steer, marks, reader);
    const before = g.boss?.spans?.map(s => s.cut);
    g.step(1 / 30);
    if (before && g.boss?.spans) {
      for (const [i, span] of g.boss.spans.entries()) if (span.cut && !before[i]) cuts++;
    }
    if (!Number.isFinite(p.hp + p.x + p.z + r.damage + r.seconds)) throw Error(r.boss + ' · invalid combat state');
    if (firstWound == null && r.court?.taken) firstWound = r.court.seconds;
    remaining = Math.min(remaining, p.flasks);
  }
  g.paused = true;
  const c = r.court, trial = trialOf(kit), expected = trialChoices(g.s, level, trial, false);
  if (!c || r.safe || (policy !== 'dodge' && r.dodges) || r.profile.level !== level || r.profile.name !== trialName(kit) ||
      r.profile.stars.length !== level - expected.pts || r.profile.stars.some(k => !expected.talents[k]) ||
      JSON.stringify(r.profile.socket) !== JSON.stringify(expected.socket) ||
      JSON.stringify(r.profile.mods) !== JSON.stringify(expected.mods) || r.sun !== 'carry' || r.tier !== tier ||
      r.length !== 0 || g.s.lvl !== level || g.s.xp !== 0) throw Error(r.boss + ' · invalid test conditions');
  if (r.result === 'live' && (g.bossDead || r.seconds < limit)) throw Error(r.boss + ' · fight stalled');
  const last = r.result === 'death' && r.recent.at(-1);
  return { boss: r.boss, policy, steer, cuts, level, kit, tier, life: g.st.life, bossLife: c.max,
    ...(trial.solo ? { effects: r.keystones?.[trial.key] || null } : {}),
    ...(policy === 'dodge' && missChance ? { missChance, missed: reader.missed } : {}),
    wounds: Object.values(r.incoming).reduce((n, q) => n + q.hits, 0),
    fatal: last && last.after <= 0 ? last.move || last.id : null,
    dodges: r.dodges, perfects: r.perfects, ripostes: r.outgoing.riposte?.hits || 0,
    result: r.result === 'live' ? 'timeout' : r.result, seconds: c.seconds, lowest: c.lowest, firstWound,
    taken: c.taken, drinks: 3 - remaining, damage: r.bossDamage, hits: r.hits, sources: Object.keys(r.outgoing) };
}

function median(numbers) {
  if (!numbers.length) return null;
  numbers.sort((a, b) => a - b);
  const i = Math.floor(numbers.length / 2);
  return +((numbers[i] + numbers[numbers.length - 1 - i]) / 2).toFixed(1);
}

export function pressureSummary(rows) {
  const groups = new Map();
  for (const r of rows) {
    const id = [r.boss, r.policy, r.level, r.steer, r.weapon || 0, r.armour || 0, r.kit || 'plain', r.tier || 1, r.missChance || 0].join('/');
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(r);
  }
  return [...groups.values()].map(list => {
    const { boss, policy, level, steer } = list[0];
    const clears = list.filter(r => r.result === 'clear'), deaths = list.filter(r => r.result === 'death');
    return { boss, policy, level, steer, cuts: boss === 'widow' ? median(list.map(r => r.cuts)) : null,
      ...(list[0].kit && list[0].kit !== 'plain' ? { kit: list[0].kit } : {}),
      ...(list[0].tier > 1 ? { tier: list[0].tier } : {}),
      ...(list[0].missChance ? { missChance: list[0].missChance, missed: median(list.map(r => r.missed)) } : {}),
      ...(list.every(r => Number.isFinite(r.wounds)) ? { wounds: median(list.map(r => r.wounds)) } : {}),
      ...(list[0].weapon || list[0].armour ? { weapon: list[0].weapon, armour: list[0].armour } : {}),
      ...(policy === 'dodge' ? { ripostes: median(list.map(r => r.ripostes)) } : {}),
      runs: list.length, clears: clears.length, deaths: deaths.length,
      timeouts: list.length - clears.length - deaths.length,
      clearSeconds: median(clears.map(r => r.seconds)), deathSeconds: median(deaths.map(r => r.seconds)),
      bossPercentAtDefeat: median(deaths.map(r => r.lowest * 100)),
      firstLossSeconds: median(list.flatMap(r => r.firstWound == null ? [] : [r.firstWound])),
      drinks: median(list.map(r => r.drinks)) };
  });
}

export function pressureKits(kit, compareKeystones, compareDodges) {
  if (!compareKeystones) {
    if (typeof kit !== 'string' || !trialOf(kit)) throw Error('Choose a fixed Practice build.');
    return (compareDodges ? ['skills', 'dodge'] : ['sword', 'skills']).map(policy => ({ kit, policy }));
  }
  const choices = compareKeystones === true ? Object.values(SOLO_BUILDS).filter(t => t.key).map(t => t.key) : compareKeystones;
  if (!Array.isArray(choices) || !choices.length || choices.some(k => typeof k !== 'string' ||
      !Object.hasOwn(SOLO_BUILDS, 'solo-' + k) || k === 'none')) throw Error('Choose one or more keystone IDs.');
  return [SOLO_CONTROL, ...Array.from(new Set(choices), k => 'solo-' + k)].map(id => ({ kit: id, policy: 'dodge' }));
}

// Combat and visual effects share random numbers. Give each frame a
// reproducible stream so one extra spark doesn't shift every later roll.
// The sequence within that frame can still vary with the chosen actions.
export function matchedRolls(name, sample, fight) {
  const original = Math.random;
  let seed = Array.from(name).reduce((n, c) => Math.imul(n, 31) + c.charCodeAt(0), 271 * sample + 93);
  let value = seed;
  const nextFrame = () => {
    seed = (Math.imul(22695477, seed) + 1) >>> 0;
    value = seed ^ (seed >>> 16);
  };
  try {
    Math.random = () => ((value = (Math.imul(1664525, value) + 1013904223) >>> 0) / 4294967296);
    return fight(nextFrame);
  } finally {
    Math.random = original;
  }
}

export async function pressurePlaytest({
  boss, runs = 1, level = 11, limit = 180, steer = 'target', compareDodges = false, weapon = 0, armour = 0,
  kit = 'plain', tier = 1, missChance = 0, compareKeystones = false,
} = {}) {
  const { game: g, ui } = window.cirrus || {};
  if (!g?.dev || g.mode !== 'play' || g.leaving || g.testing || g.crownLive || document.querySelector('dialog[open]'))
    throw Error('Use a fresh /?dev tab and select Practice.');
  if (!['target', 'body', 'neutral'].includes(steer)) throw Error('Choose target, body or neutral steering.');
  if (boss != null && !roster.includes(boss)) throw Error('Choose one of ' + roster.join(', '));
  if (!Number.isFinite(missChance) || missChance < 0 || missChance > 1) throw Error('Choose a miss chance from 0 to 1.');
  if (missChance || compareKeystones) compareDodges = true;
  const cases = pressureKits(kit, compareKeystones, compareDodges);
  for (const n of [weapon, armour]) if (!Number.isInteger(n) || n < 0 || n > TEMPER_MAX)
    throw Error('Choose a temper level from 0 to ' + TEMPER_MAX);
  const character = new URLSearchParams({class:g.s.job});
  const top = practiceCrew(null, character).account.heroes[0].best + 1;
  for (const [name, value, high] of [['level', level, 40], ['runs', runs, 50], ['limit', limit, 300], ['tier', tier, top]]) {
    if (!Number.isInteger(value) || value < 1 || value > high) throw Error(name + ' must be a whole number from 1 to ' + high);
  }
  if (trialOf(cases[0].kit).solo) level = Math.max(level, SOLO_LEVEL);
  const original = { ...g.practice }, input = g.in, rows = [];
  const marks = new Map(), fx = g.fx, decal = fx.decal, own = Object.hasOwn(fx, 'decal');
  if (compareDodges) fx.decal = function(kind, x, z, shape = {}) {
    const mark = decal.call(this, kind, x, z, shape);
    if (!shape.solid && (shape.c == null || shape.c === 0xf0302e)) marks.set(mark, { kind, shape });
    return mark;
  };
  g.in = { ...input, mx: 0, my: 0, attack: false, whirl: false, touch: true, ground: null, keys: {} };
  g.testing = true;
  g.paused = true;
  try {
    for (const name of boss ? [boss] : courts) {
      for (let sample = 0; sample < runs; sample++) {
        for (const { kit, policy } of cases) {
          marks.clear();
          // Use a fresh bag and gear on the same layout for each pair.
          const { preview, account: { heroes: [hero] } } = practiceCrew(name, character);
          hero.seed = 1088 + sample;
          hero.tier = hero.difficulty = tier - 1;
          await new Promise(resolve => setTimeout(resolve));
          Object.assign(g.practice, { preview, safe: false, kit, level, temper: 0, eclipse: false });
          await Promise.all([g.loadScenery(hero), g.invite(hero)]);
          function fight(nextFrame) {
            if (nextFrame) {
              g.lampT = g.time = 1;
              g.rt = g.stT = g.loud = 0;
            }
            if (g.sail({ ...hero, drill: null }) === false) throw Error('Could not reach ' + name);
            // Change only the forge levels of this disposable outfit.
            if (weapon || armour) {
              for (const piece of Object.values(g.s.gear)) {
                if (piece.dmg) piece.temper = weapon;
                else if (piece.arm) piece.temper = armour;
              }
              g.stats();
            }
            g.summon();
            g.paused = false;
            return play(g, policy, marks, { limit, level, steer, kit, tier, sample, missChance }, nextFrame);
          }
          const result = compareKeystones ? matchedRolls(name, sample, fight) : fight();
          rows.push({ sample, weapon, armour, ...result });
        }
      }
    }
    return { build: document.documentElement.dataset.build, limit, rows, summary: pressureSummary(rows) };
  } finally {
    if (compareDodges) {
      if (own) fx.decal = decal;
      else delete fx.decal;
    }
    g.paused = true;
    g.testing = false;
    g.in = input;
    Object.assign(g.practice, original);
    ui.voyage();
  }
}
