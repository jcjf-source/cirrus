// node tools/path-benchmark.mjs --levels 8,40 --seeds 3
// Compare legal skill and star loadouts under the same repeatable inputs.
// The timing, damage, AI, movement and report all run inside the real Game.
// Start with the headless renderer before evaluating any game modules.
import { headlessGame } from './headless.mjs';
import { roll, warningReader } from './pressure-playtest.mjs';
import { parseArgs } from 'node:util';
import assert from 'node:assert/strict';
import { BOSSES } from '../js/bosses.js';
import { COURTS } from '../js/roster.js';
import { LEVEL_CAP, itemLevel, ORDER } from '../js/data.js';
import { PATHS, pathId, pathRank } from '../js/paths.js';
import { trialGear } from '../js/trials.js';
import { gap } from '../js/arrow_paths.js';
import { practiceCrew } from '../js/practice.js';
import { practiceHint } from '../js/path_coach.js';
import { sourceName } from '../js/combat_report.js';

const paths = Object.values(PATHS).flatMap(group => Object.keys(group));
const courts = [...COURTS.shelf, ...COURTS.orchards];
const { values } = parseArgs({ options: {
  buffer: { type: 'boolean' },
  equipped: { type: 'boolean' }, dodge: { type: 'boolean' }, miss: { type: 'string', default: '0' },
  timing: { type: 'string', default: 'mixed' },
  levels: { type: 'string', default: '8,40' }, seeds: { type: 'string', default: '3' },
  paths: { type: 'string', default: paths.join(',') }, targets: { type: 'string', default: 'single,pack' },
  seconds: { type: 'string', default: '24' }, json: { type: 'boolean' }, mortal: { type: 'boolean' },
} });
const seconds = +values.seconds, seeds = +values.seeds;
assert.ok(Number.isInteger(seeds) && seeds > 0 && seconds > 0 && seconds <= 300);
const dt = 1 / 30;
assert.ok(+values.miss >= 0 && +values.miss <= 1);
const releases = ['quick', 'hold', 'perfect'];
assert.ok([...releases, 'mixed'].includes(values.timing));
const ready = (g, id) => !g.can(id);

// Return an action name, just as the player would. Wait to finish a
// sequence before asking for the next cast. These are reference rotations,
// not an optimiser or a claim about the fastest possible clear.
function archer(g, path, count) {
  const { p, quiver: q } = g;
  if (ready(g, 'roar')) return 'roar';
  if (ready(g, 'night') && p.um >= 70) return 'night';
  if (q.pins.some(pin => pin.type === 'royal' && !pin.locked) && ready(g, 'fissure')) return 'fissure';
  if (path === 'marksman') {
    if (g.st.loneArrow && count && p.combo === 2 && ready(g, 'fissure')) return 'fissure';
    if ((q.mastery.mark || count >= 1 && p.combo === 0) && ready(g, 'fissure')) return 'fissure';
    return 'attack';
  }
  if (path === 'falconer' && q.mastery.plumes === 3 && ready(g, 'leap')) return 'leap';
  if (count >= 3 && ready(g, 'fissure')) return 'fissure';
  if (ready(g, 'whirl') && p.um >= g.costOf('whirl') + 10) return 'whirl';
  if (path === 'gaoler' && ready(g, 'chain')) return 'chain';
  return 'attack';
}

function keeper(g, path) {
  const { bell, p, st } = g;
  if (p.hp < .45 * st.life && ready(g, 'leap')) return 'leap';
  if (path === 'inquisitor' && !bell.witness && ready(g, 'chain')) return 'chain';
  if (bell.count < 2 && ready(g, 'roar')) return 'roar';
  if (bell.count === 0 && ready(g, 'night')) return 'night';
  if (path === 'cantor' && bell.rope?.until > g.time && ready(g, 'whirl')) return 'whirl';
  if (path === 'inquisitor' && bell.curse?.proofs >= 2) return 'attack';
  if (path === 'martyr' && bell.vow?.relic) return 'attack';
  if ((bell.count >= 3 || path === 'martyr' && bell.red) && ready(g, 'fissure')) return 'fissure';
  if (path !== 'cantor' && ready(g, 'whirl')) return 'whirl';
  if (ready(g, 'chain')) return 'chain';
  return 'attack';
}

function fighter(g, path, foe, distance, now, control) {
  const { p } = g;
  if (ready(g, 'roar')) return 'roar';
  if (ready(g, 'night') && distance < 4) return 'night';
  if (distance > 3.5) {
    if (ready(g, 'leap')) return 'leap';
    if (distance < 6 && ready(g, 'chain')) return 'chain';
    if (path !== 'castellan' && ready(g, 'fissure')) return 'fissure';
    return;
  }
  if (path === 'revenant') {
    const canStack = p.arena.rank >= 4 && p.arena.shades.length < 2;
    if ((!p.arena.shades.length || canStack) && ready(g, 'leap')) return 'leap';
    if ((!p.arena.shades.length || canStack) && p.dodges > (values.dodge && g.boss ? 1 : 0) && now >= control.roll) {
      control.roll = now + 3;
      return 'dodge';
    }
    if (p.arena.shades.length && ready(g, 'fissure')) return 'fissure';
    if (p.arena.shades.length || p.sure || p.comboT > 0 && p.combo) return 'attack';
  }
  if (path === 'bloodletter') {
    if (p.arena.cuts.get(foe)?.n >= 3) {
      if (ready(g, 'chain')) return 'chain';
      if (ready(g, 'whirl')) return 'whirl';
    }
    if (p.combo === 2 && p.comboT > 0) return 'attack';
    if (ready(g, 'fissure') && p.um >= 45 && p.arena.rank >= 4) return 'fissure';
    return 'attack';
  }
  if (p.arena.seals || p.combo === 2 && p.comboT > 0) return 'attack';
  if (p.dodges && ready(g, 'fissure')) return 'fissure';
  return 'attack';
}

function drive(g, path, control) {
  const { p, in: input, quiver: q, bell } = g;
  Object.assign(input, { touch: false, attack: false, whirl: false, mx: 0, my: 0, ground: null });
  const e = g.target(60), a = p.act;
  if (!e || g.cine || p.dead) return;
  const d = gap(p, e) || .01;
  const desired = q ? path === 'marksman' ? 9 : 5 : 1.45 + e.r;
  const move = d > desired + .1 ? 1 : q && d < desired - 1.2 ? -1 : 0;
  Object.assign(input, { ground: { x: e.x, z: e.z }, mx: move * (e.x - p.x) / d, my: move * (e.z - p.z) / d });
  if (p.hp < g.st.life * .35 && p.flasks && !(p.drink > 0)) g.flask();
  if (values.dodge && g.boss && roll(g, control.marks, control.reader)) return;
  if (a) {
    if (a.id === 'attack' && a.n === 2 && !a.up) {
      if (a !== control.third) {
        control.third = a;
        control.release = values.timing === 'mixed' ? releases[control.cycle++ % 3] : values.timing;
      }
      input.attack = control.release === 'hold' || (control.release === 'perfect' && !a.lit);
    }
    if (!q && !bell && a.id === 'whirl') {
      input.whirl = a.n < 4;
      return;
    }
    // Use the normal buffer after impact. Never skip a wind-up, a travel
    // animation or an ongoing channel to start an action early.
    if (!values.buffer || a.id === 'leap' || a.id === 'execute' || (a.id === 'night' && bell)) return;
    if (a.id === 'dodge' ? a.t < a.dur * .6 : !a.fired) return;
  }
  if (p.buf || p.rollBuffer || d > (q ? 13 : (bell ? 11 : 9) + e.r)) return;
  const id = q ? archer(g, path, q.pins.filter(k => k.type === 'normal').length) :
    bell ? keeper(g, path) : fighter(g, path, e, d - e.r, g.time, control);
  if (!id || (!q && id === 'attack' && d > e.r + 3.5)) return;
  if (bell && d > e.r + 3.5 && (id === 'night' || id === 'whirl' && g.st.bellGrave)) return;
  if (id === 'dodge') {
    input.mx = (e.x - p.x) / d;
    input.my = (e.z - p.z) / d;
  }
  if (!q && !bell && id === 'whirl') input.whirl = true;
  g.press(id);
}

// Single is a stationary boss. Pack is five regular targets in a circle.
// Use the middle of their life bars to avoid opening / execute bias.
function range(g, target) {
  const B = g.world.lay.P[g.bossAt];
  for (const e of g.foes) { g.cancel(e); e.dead = true; e.m.free(); }
  g.foes = [];
  const single = target === 'single';
  for (let i = 0; i < (single ? 1 : 5); i++) {
    const a = i * Math.PI * 2 / 5, r = single ? 0 : 1.55;
    const e = g.spawn('votary', B.x + r * Math.sin(a), B.z + r * Math.cos(a), g.bossAt, 'court');
    Object.assign(e, { hp: 6e7, max: 1e8, homeX: e.x, homeZ: e.z });
    if (single) g.boss = Object.assign(e, { kind: 'boss', st: 'boss', who: 'dummy', B, r: 1.5, guard: 0 });
  }
}

async function run(path, level, target, seed) {
  const fixed = ['single', 'pack'].includes(target);
  const site = fixed ? 'usher' : target;
  const saved = Math.random, search = location.search;
  let rng = seed;
  Math.random = () => (rng = (Math.imul(1664525, rng) + 1013904223) >>> 0) / 4294967296;
  try {
    location.search = '?dev=' + path + '&level=' + level + '&target=yard';
    const g = headlessGame(), job = g.s.job;
    const visit = practiceCrew(site, new URLSearchParams({ class: job, level, kit: path }));
    const hero = visit.account.heroes[0];
    hero.seed = 1088 + seed;
    Object.assign(g.practice, visit, { safe: !values.mortal, kit: path });
    await g.invite(hero);
    assert.notEqual(g.sail({ ...hero, tier: 0, drill: visit.drill }), false);
    assert.equal(pathId(g.s), path);
    assert.equal(g.s.lvl, level);
    assert.equal(g.practice.fixedLevel, level);
    assert.equal(g.s.pts, 0);
    const school = g.p.arena || g.quiver?.mastery || g.bell?.vow;
    assert.equal(school?.rank, pathRank(g.s));
    if (!values.equipped) {
      g.s.gear = trialGear('plain', itemLevel(0, level));
      g.s.socket = null;
    }
    g.p.hp = g.stats().life;
    const gear = [g.st.min, g.st.max, g.st.life], r = g.report;
    const control = { roll: 0, cycle: seed - 1, marks: new Map(), reader: warningReader(site, seed, +values.miss) };
    if (!fixed && values.dodge) {
      const decal = g.fx.decal;
      g.fx.decal = function(kind, x, z, shape = {}) {
        const mark = decal.call(this, kind, x, z, shape);
        if (!shape.solid && (shape.c == null || shape.c === 0xf0302e)) control.marks.set(mark, { kind, shape });
        return mark;
      };
    }
    if (!fixed) g.summon();
    for (let i = 0; i < 900; i++) {
      if ((g.boss || g.objective) && (fixed || !g.cine && g.target(100))) break;
      g.step(dt);
    }
    assert.ok(g.boss || g.objective, 'Target did not arrive');
    if (fixed) range(g, target);
    const casts = {}, cues = new Set();
    const start = r.seconds;
    let prior, frames = 0;
    rng = seed + 99173;
    while (r.seconds - start < seconds && r.result === 'live' && !g.leaving) {
      if (++frames > seconds * 90 + 900) throw Error('Stalled ' + path + ' ' + target);
      drive(g, path, control);
      g.step(dt);
      if (target === 'rounds') {
        const cue = practiceHint(g, dt, g.fighting());
        if (cue) {
          assert.ok(cue.say.every(Boolean) && !cue.say.join(' ').includes('undefined'));
          if (ORDER.includes(cue.slot)) assert.equal(g.can(cue.slot), '', cue.say[1]);
          cues.add(cue.say[1]);
        }
      }
      const a = g.p.act;
      if (a && a !== prior && (ORDER.includes(a.id) || a.id === 'attack' || a.id === 'dodge')) {
        casts[a.id] = (casts[a.id] || 0) + 1;
      }
      prior = a;
      if (target === 'pack') for (const e of g.foes) {
        // Moving targets can be pulled and launched. Return when grounded.
        e.stun = 1;
        if (e.y > 0 || e.kb > 0) continue;
        const distance = Math.hypot(e.x - e.homeX, e.z - e.homeZ) || 1;
        const t = Math.min(1, 3 * dt / distance);
        e.x += (e.homeX - e.x) * t;
        e.z += (e.homeZ - e.z) * t;
      }
      assert.ok(Number.isFinite(g.p.hp + g.p.x + g.p.z + r.damage));
      if (g.p.dead || !fixed && (g.bossDead || !g.boss && !g.objective && !g.foes.some(e => !e.dead))) break;
    }
    const time = r.seconds - start, kills = g.s.kills - r.startKills;
    const cleared = g.bossDead || r.result === 'clear';
    assert.equal(g.s.lvl, level);
    assert.equal(g.s.pts, 0);
    if (cleared && target === 'rounds') {
      assert.equal(kills, 11);
      assert.equal(r.kills, 11);
      assert.equal(r.result, 'clear');
    }
    const output = Object.fromEntries(Object.entries(r.outgoing).map(([k, o]) => [sourceName(k), o.damage]));
    const total = Object.values(r.outgoing).reduce((n, row) => n + row.damage, 0);
    assert.ok(Math.abs(total - r.damage) < .1 && r.damage > 0, path + ' · ' + target + ' · ' + JSON.stringify({ total, recorded: r.damage, casts }));
    return { path, level, rank: pathRank(g.s), target, seed, gear, time, dps: r.damage / time, damage: r.damage,
      result: g.p.dead ? 'death' : !fixed && cleared ? 'clear' : 'time',
      mechanics: r.paths?.[path], cues: [...cues], kills, life: g.p.hp, healing: r.healing, taken: r.taken,
      timing: values.timing, buffered: !!values.buffer, dodges: r.dodges, perfectDodges: r.perfects, heavy: r.slams, perfect: r.gleams, casts, output };
  } finally {
    Math.random = saved;
    location.search = search;
  }
}

const results = [];
BOSSES.dummy = { think() {}, die() { throw Error('Dummy life exhausted'); } };
try {
  for (const level of values.levels.split(',').map(Number)) {
    assert.ok(Number.isInteger(level) && level > 0 && level <= LEVEL_CAP);
    for (const target of values.targets.split(',')) {
      assert.ok(['single', 'pack', 'yard', 'rounds', ...courts].includes(target));
      for (const path of values.paths.split(',')) {
        assert.ok(paths.includes(path));
        const rows = [];
        for (let seed = 1; seed <= seeds; seed++) rows.push(await run(path, level, target, seed));
        results.push(...rows);
        const mean = field => rows.reduce((n, row) => n + row[field], 0) / rows.length;
        if (!values.json) console.log(level, target.padEnd(7), path.padEnd(12),
          Math.round(mean('dps')), 'DPS', mean('time').toFixed(1) + 's', rows.map(r => r.result).join('/'));
      }
    }
  }
  if (values.json) console.log(JSON.stringify(results, null, 2));
} finally {
  delete BOSSES.dummy;
}
