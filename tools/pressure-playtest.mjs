// In a disposable Practice tab, ask how well a hero who chases the nearest
// target and ignores warnings survives. Uses the same inputs as a player.
// Real chance rolls vary. Do not treat this as a human completion rate.
import { COURTS } from '../js/roster.js';
import { practiceCrew } from '../js/practice.js';

const courts = [...COURTS.shelf, ...COURTS.orchards];
const skills = [['roar', 5], ['night', 4], ['chain', 6], ['leap', 7], ['fissure', 4]];

function drive(g, rotation, steer) {
  const { p, in: input } = g;
  input.mx = input.my = 0;
  input.attack = false;
  if (!g.boss || g.cine || p.dead) return;

  // The driver normally follows the game's target list. Compare this with
  // chasing the body or leaving the stick alone. Attacks retain normal aim.
  const t = steer === 'target' ? g.target(30) : g.boss;
  const dx = t ? t.x - p.x : 0, dz = t ? t.z - p.z : 0, distance = Math.hypot(dx, dz);
  const gap = distance - (t?.r || 0);
  if (steer !== 'neutral' && t && gap > 1.1) {
    input.mx = dx / distance;
    input.my = dz / distance;
  }
  if (rotation) {
    if (p.hp <= g.st.life * 0.42 && p.flasks && !(p.drink > 0)) g.flask();
    if (t && (!p.buf || p.buf === 'attack') && (!p.act || (p.act.id === 'attack' && p.act.fired))) {
      const next = skills.find(([id, reach]) => gap < reach && !g.can(id));
      if (next) g.press(next[0]);
    }
  }
  input.attack = !!t && (steer === 'neutral' || gap < 2.6) && (!p.buf || p.buf === 'attack');
}

function play(g, policy, limit, level, steer) {
  const r = g.report, p = g.p;
  r.scripted = policy;
  r.steering = steer;
  let cuts = 0;
  let remaining = p.flasks, firstWound = null;
  // 30 Hz of simulated input. Leave time for entrances and for a real
  // victory callback, which may arrive several seconds after the final hit.
  for (let i = 0; i < (limit + 30) * 30 && r.result === 'live'; i++) {
    if (r.seconds >= limit && !g.bossDead) break;
    drive(g, policy === 'skills', steer);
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
  const c = r.court;
  if (!c || r.safe || r.dodges || r.profile.level !== level || r.profile.stars.length ||
      r.profile.socket || Object.keys(r.profile.mods).length || r.sun !== 'carry' || r.tier !== 1 ||
      r.length !== 0 || g.s.lvl !== level || g.s.xp !== 0) throw Error(r.boss + ' · invalid test conditions');
  if (r.result === 'live' && (g.bossDead || r.seconds < limit)) throw Error(r.boss + ' · fight stalled');
  return { boss: r.boss, policy, steer, cuts, level, life: g.st.life, bossLife: c.max,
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
    const id = [r.boss, r.policy, r.level, r.steer].join('/');
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(r);
  }
  return [...groups.values()].map(list => {
    const { boss, policy, level, steer } = list[0];
    const clears = list.filter(r => r.result === 'clear'), deaths = list.filter(r => r.result === 'death');
    return { boss, policy, level, steer, cuts: boss === 'widow' ? median(list.map(r => r.cuts)) : null,
      runs: list.length, clears: clears.length, deaths: deaths.length,
      timeouts: list.length - clears.length - deaths.length,
      clearSeconds: median(clears.map(r => r.seconds)), deathSeconds: median(deaths.map(r => r.seconds)),
      bossPercentAtDefeat: median(deaths.map(r => r.lowest * 100)),
      firstLossSeconds: median(list.flatMap(r => r.firstWound == null ? [] : [r.firstWound])),
      drinks: median(list.map(r => r.drinks)) };
  });
}

export async function pressurePlaytest({ boss, runs = 1, level = 11, limit = 180, steer = 'target' } = {}) {
  const { game: g, ui } = window.cirrus || {};
  if (!g?.dev || g.mode !== 'play' || g.leaving || g.testing || g.crownLive || document.querySelector('dialog[open]'))
    throw Error('Use a fresh /?dev tab and select Practice.');
  if (!['target', 'body', 'neutral'].includes(steer)) throw Error('Choose target, body or neutral steering.');
  if (boss != null && !courts.includes(boss)) throw Error('Choose one of ' + courts.join(', '));
  for (const [name, value, high] of [['level', level, 40], ['runs', runs, 50], ['limit', limit, 300]]) {
    if (!Number.isInteger(value) || value < 1 || value > high) throw Error(name + ' must be a whole number from 1 to ' + high);
  }
  const original = { ...g.practice }, input = g.in, rows = [];
  g.in = { ...input, mx: 0, my: 0, attack: false, whirl: false, touch: true, ground: null, keys: {} };
  g.testing = true;
  g.paused = true;
  try {
    for (const name of boss ? [boss] : courts) {
      for (let sample = 0; sample < runs; sample++) {
        for (const policy of ['sword', 'skills']) {
          // Use a fresh bag and gear on the same layout for each pair.
          // Leave critical hits and other combat rolls random.
          const { preview, account: { heroes: [hero] } } = practiceCrew(name);
          hero.seed = 1088 + sample;
          await new Promise(resolve => setTimeout(resolve));
          Object.assign(g.practice, { preview, safe: false, kit: 'plain', level, eclipse: false });
          await g.invite(hero);
          if (g.sail({ ...hero, drill: null }) === false) throw Error('Could not reach ' + name);
          g.summon();
          g.paused = false;
          rows.push({ sample, ...play(g, policy, limit, level, steer) });
        }
      }
    }
    return { build: document.documentElement.dataset.build, limit, rows, summary: pressureSummary(rows) };
  } finally {
    g.paused = true;
    g.testing = false;
    g.in = input;
    Object.assign(g.practice, original);
    ui.voyage();
  }
}
