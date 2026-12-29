// Start /?dev=penitent and click Practice, then run
// await (await import('./tools/penitent-playtest.mjs')).penitentPlaytest()
// Drive the same input queue as a player. Never edit health, move an actor
// directly or grant a mask. A clear or death is still a real combat report.
import { gap } from '../js/arrow_paths.js';
import { PENITENT, SOUL_LIMIT } from '../js/penitent_skills.js';
import { practiceCrew } from '../js/practice.js';
import { decode, SAVE, LEGACY } from '../js/saves.js';
import { trialOf, MYTHIC_BUILDS, SOLO_LEVEL } from '../js/trials.js';

const check = (ok, why) => { if (!ok) throw Error(why); };
const next = () => new Promise(resolve => setTimeout(resolve, 0));

function exercise(g, seconds, touch) {
  const { bell, p, report: r, in: input } = g;
  const casts = {};
  let previous, peak = 0, effects = 0, enemies = 0;
  const opening = bell.count === SOUL_LIMIT
    ? ['pallbearer', 'tithe', 'rites', 'witness', 'attack', 'vespers', 'absolution']
    : ['witness', 'attack', 'attack', 'attack', 'pallbearer', 'tithe', 'rites'];
  Object.assign(input, { touch, mx:0, my:0, attack:false, whirl:false, ground:null });
  for (let i = 0; i < seconds * 30 && r.result === 'live' && !g.leaving; i++) {
    const e = g.target(80);
    const d = e ? gap(e, p) : 0;
    const close = e && d <= 1.8 + e.r;
    input.ground = e && !touch ? { x:e.x, z:e.z } : null;
    input.mx = e && !close ? (e.x - p.x) / d : 0;
    input.my = e && !close ? (e.z - p.z) / d : 0;
    input.attack = p.act?.id === 'attack' && p.act.n === 2 && !p.act.lit && !p.act.up;
    // The Widow hangs out of reach. A gold knot takes an ordinary swing
    // but is scenery, so it cannot be cursed or paid for with a soul.
    if (e && !g.cine && !p.act && close && g.boss?.aimPoints) {
      g.press('attack');
    } else if (e && !g.cine && !p.act && bell.inReach) {
      let action = opening[0];
      if (action) {
        if (close || action !== 'attack' && action !== 'vespers') opening.shift();
        else action = null;
      } else if (p.hp < g.st.life * .7 && !g.can('absolution')) action = 'absolution';
      else if (bell.count === SOUL_LIMIT && !g.can('rites')) action = 'rites';
      else if (bell.count === 2 && !g.can('tithe')) action = 'tithe';
      else if (close && !bell.count && !g.can('vespers')) action = 'vespers';
      else if (!g.can('witness')) action = 'witness';
      else if (!close && !g.can('pallbearer')) action = 'pallbearer';
      if (action && action !== 'attack' && !g.can(action)) g.press(action);
      else if (close) g.press('attack');
    }
    g.step(1/30);
    if (p.act && previous !== p.act) {
      const id = PENITENT[p.act.id]?.action || p.act.id;
      casts[id] = (casts[id] || 0) + 1;
    }
    previous = p.act;
    peak = Math.max(peak, bell.count);
    effects = Math.max(effects, bell.pending.length);
    enemies = Math.max(enemies, g.foes.length);
    check(Number.isFinite(r.damage + p.hp + p.x + p.z + p.um + g.hero.t.x + g.hero.b.y), 'invalid actor');
    check(bell.count <= SOUL_LIMIT && bell.red >= 0 && bell.earned >= 0 && bell.beats < 3, 'invalid masks');
    if (g.bossDead) break;
  }
  const total = Object.values(r.outgoing).reduce((sum, part) => sum + part.damage, 0);
  check(Math.abs(total - r.damage) < .001, 'missing combat report credit');
  const voices = r.keystones.dK?.voices || 0;
  const souls = r.keystones.observed.souls || 0;
  check(voices === (g.st.fourth ? souls : 0), 'wrong number of Fourth Voice echoes');
  return { touch, casts, peak, effects, enemies, souls, voices, hits:r.hits, damage:r.damage,
    sources:Object.keys(r.outgoing), seconds:+r.seconds.toFixed(1), result:g.bossDead ? 'clear' : r.result,
    health:Math.round(p.hp), remaining:Math.round(g.boss?.hp || 0) };
}

export async function penitentPlaytest({ targets = ['pascal', 'yard'], kits = ['choir', 'plain'], seconds = 60,
  safe = true, eclipse = false } = {}) {
  const { game:g, ui } = window.cirrus || {};
  check(g?.dev && g.practice && !g.exploring && g.bell && g.mode === 'play' && !g.testing && !g.leaving,
    'Start /?dev=penitent first');
  const before = [SAVE, LEGACY].map(k => localStorage.getItem(k));
  const original = { ...g.practice }, input = g.in, results = [];
  g.testing = true;
  g.in = { ...input, keys:{}, mx:0, my:0, attack:false, whirl:false, ground:null };
  try {
    for (const target of targets) for (const kit of kits) {
      const { preview, drill, account:{ heroes:[hero] } } =
        practiceCrew(target, new URLSearchParams('class=penitent'));
      const trial = trialOf(kit);
      check(preview && trial && hero.job === 'penitent', 'unknown target or outfit');
      const level = trial.solo ? SOLO_LEVEL : MYTHIC_BUILDS[kit] ? 40 : 8;
      g.paused = true;
      await next();
      Object.assign(g.practice, { preview, drill, safe, kit, level, temper:0, eclipse });
      await g.invite(hero);
      g.sail({ ...hero, drill });
      g.summon();
      g.paused = false;
      const { bell } = g;
      check(!bell.pending.length && !bell.beats && !bell.last && !bell.curse && !bell.red &&
        bell.count === (kit === 'choir' ? SOUL_LIMIT : 1), 'masks carried over from the previous attempt');
      check(g.s.job === 'penitent' && g.s.lvl === level, 'wrong practice character');
      const result = exercise(g, seconds, results.length % 2 === 0);
      check(result.hits || result.result === 'death', target + ' · ' + kit + ' failed to connect');
      decode(JSON.stringify(g.account));
      results.push({ target, kit, ...result });
    }
    check([SAVE, LEGACY].every((k, i) => localStorage.getItem(k) === before[i]), 'practice changed a real save');
    return results;
  } finally {
    g.paused = true;
    g.testing = false;
    g.in = input;
    Object.assign(g.practice, original);
    ui.voyage();
  }
}
