// node tools/path-benchmark.mjs --levels 8,40 --seeds 3
// --sets standard,signature,alternate compares all nine paths at equal
// item level and affix priorities. Append signature+3,alternate+3 to wear
// a complete suit plus the three compatible pieces of its partner.
// With --sets, mixed timing alternates held and perfect thirds for the
// Castellan and distant Marksman. Foxfire spends sparks on quick thirds.
// Other rotations cycle quick/hold/perfect. --timing overrides all three.
// Compare legal skill and star loadouts under the same repeatable inputs.
// The timing, damage, AI, movement and report all run inside the real Game.
// Start with the headless renderer before evaluating any game modules.
import { headlessGame } from './headless.mjs';
import { roll, warningReader } from './pressure-playtest.mjs';
import { parseArgs } from 'node:util';
import assert from 'node:assert/strict';
import { BOSSES } from '../js/bosses.js';
import { COURTS } from '../js/roster.js';
import { LEVEL_CAP, itemLevel, ORDER, referenceRare } from '../js/data.js';
import { PATHS, pathId, pathRank } from '../js/paths.js';
import { trialGear } from '../js/trials.js';
import { gap } from '../js/arrow_paths.js';
import { practiceCrew } from '../js/practice.js';
import { practiceHint } from '../js/path_coach.js';
import { sourceName } from '../js/combat_report.js';
import { PATH_SETS } from '../js/set_catalogue.js';
import { setRank } from '../js/set_effects.js';

const paths = Object.values(PATHS).flatMap(group => Object.keys(group));
const courts = [...COURTS.shelf, ...COURTS.orchards];
const { values } = parseArgs({ options: {
  buffer: { type: 'boolean' },
  equipped: { type: 'boolean' }, dodge: { type: 'boolean' }, miss: { type: 'string', default: '0' },
  timing: { type: 'string', default: 'mixed' },
  sets: { type: 'string' },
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
const variants = values.sets === undefined ? [null] : [...new Set(values.sets.split(','))];
for (const v of variants) assert.ok([null, 'standard', 'signature', 'alternate', 'signature+3', 'alternate+3'].includes(v),
  'Choose --sets standard,signature,alternate,signature+3,alternate+3');

function outfit(path, variant) {
  if (!variant) return null;
  const pair = PATH_SETS.filter(set => set.path === path);
  const primary = pair.find(set => set.variant === variant.split('+')[0]);
  const secondary = variant.endsWith('+3') && pair.find(set => set !== primary);
  return { variant, primary, secondary, pair };
}

function dress(g, plan) {
  const { primary, secondary, pair } = plan, il = g.s.gear.sword.il;
  // The usual path trial may include a boss signature or a realm suit.
  // Build the control from the path suit's own roll priorities, using
  // ordinary base-zero rares in its four occupied slots.
  const gear = trialGear((primary || pair[0]).id, il);
  if (!primary) for (const [slot, item] of Object.entries(gear)) {
    if (item.set) gear[slot] = referenceRare(il, slot, null, Object.keys(item.st));
  }
  if (secondary) {
    const other = trialGear(secondary.id, il);
    for (const { slot } of secondary.pieces) if (!gear[slot].set) gear[slot] = other[slot];
  }
  g.s.gear = gear;
}

function ledger(g, plan) {
  const suits = {};
  for (const set of plan.pair) {
    const pieces = set === plan.primary ? 4 : set === plan.secondary ? 3 : 0;
    assert.equal(setRank(g, set.id), pieces, set.name + ' piece count');
    if (pieces) suits[set.id] = {
      pieces, metric: set.metric, activations: 0, first: null, last: null, damage: 0,
      ...(pieces === 4 ? { fourMetric: set.four, fourPiece: 0, firstFour: null } : {}),
    };
  }
  return { set: plan.variant, suits, setDamage: 0, releases: {} };
}

function tally(book, report, time) {
  for (const [id, row] of Object.entries(book.suits)) {
    const four = report.fourPiece?.[id] || 0;
    if (four && row.fourPiece !== four) {
      assert.ok(row.pieces === 4 && Number.isInteger(four) && four > row.fourPiece, id + ' four-piece trigger');
      row.fourPiece = four;
      row.firstFour ??= +time.toFixed(3);
    }
    const n = report.pathSets?.[id] || 0;
    if (n === row.activations) continue;
    assert.ok(Number.isInteger(n) && n > row.activations, id + ' activations');
    row.activations = n;
    row.first ??= +time.toFixed(3);
    row.last = +time.toFixed(3);
  }
}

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

// Use the path rotation for ordinary rares. Change priorities only when
// the worn pieces actually unlock a new way to earn or spend a charge.
function setFighter(g, path, e, distance, control) {
  const { p, time } = g, a = p.arena;
  const near = distance <= 3.5;
  if (path === 'castellan' && a.outfit.breach) {
    // Spend an armed lance first. In a real --dodge boss fight let the
    // warning reader choose rolls, leaving the regular rotation intact.
    if (a.lanceUntil > time && ready(g, 'fissure')) return 'fissure';
    if (!(values.dodge && g.boss && g.boss.who !== 'dummy')) {
      if (ready(g, 'roar')) return 'roar';
      if (near && p.um >= 70 && ready(g, 'night')) return 'night';
      if (near && p.combo && p.comboT > 0) return 'attack';
      const seal = a.seals && a.until > time;
      if (a.outfit.breach === 4) {
        // A perfect third can bank the first seal before the lance adds
        // the second. Low levels and forced quick/hold runs cannot do so.
        const canBank = a.rank >= 3 && (values.timing === 'mixed' || values.timing === 'perfect');
        if ((!near || seal || !canBank) && p.dodges && ready(g, 'fissure')) return 'dodge';
        if (near) return 'attack';
      } else if (!seal && p.dodges === 2 && ready(g, 'fissure')) {
        // Sunkeep spends seals with swings. Keep a charge for Battering
        // Ram instead of replacing every attack opening with a roll.
        return 'dodge';
      }
    }
  }
  if (path === 'bloodletter' && near) {
    // Loom can alternate spin and swing forever. Reserve an opening for
    // Roar and a funded Nightfall before returning to the harvest loop.
    if (a.outfit.loom === 4) {
      if (ready(g, 'roar')) return 'roar';
      if (p.um >= 70 && ready(g, 'night')) return 'night';
    }
    if (a.roses?.size) return 'attack';
    if (a.outfit.loom === 4) {
      if (a.cuts.get(e)?.n >= 2) return 'attack';
      if (ready(g, 'whirl')) return 'whirl';
      if (ready(g, 'chain')) return 'chain';
    }
  }
  if (path === 'revenant' && a.outfit.wake && a.shades.length && near) {
    // Three pieces light the lantern without commanding its shade.
    if (a.shades.some(s => s.lit)) return ready(g, 'fissure') ? 'fissure' : 'attack';
    if (ready(g, 'whirl')) {
      if (a.rank >= 4 && a.shades.length === 1 && ready(g, 'leap')) return 'leap';
      return 'whirl';
    }
  }
  return fighter(g, path, e, distance, time, control);
}

function setKeeper(g, path, e) {
  const { p, bell: q } = g, suit = q.garb;
  if (path === 'martyr') {
    if (q.vow.relic && suit?.pyre >= 2 && suit.ignited !== q.vow.relic && p.dodges &&
        gap(p, q.vow.relic) <= q.vow.relic.r + 4) return 'dodge';
    if (q.vow.relic || suit?.glass) return 'attack';
  }
  if (path === 'cantor' && q.vow.voices) {
    if (suit?.walking && suit.rose) {
      // A roll can clear the circle in one movement. Walk the remainder
      // of a short crossing without locking the hero in a heavy swing.
      if (p.dodges && p.act?.id !== 'dodge' && gap(p, suit.rose) < .9) return 'dodge';
      return;
    }
    return 'attack';
  }
  if (path === 'inquisitor' && q.witness) {
    const writing = suit?.writes(q.curse), proofs = q.curse.proofs || 0;
    if (writing ? proofs < 2 && gap(p, e) <= e.r + 3.5 : proofs >= 2) return 'attack';
    if (ready(g, 'whirl')) return 'whirl';
    if (ready(g, 'fissure')) return 'fissure';
    if (ready(g, 'night')) return 'night';
  }
  return keeper(g, path);
}

// Opposite ranges cannot spend both banks on one shot. With both sets
// open at range, close for one early release, then favour the full suit.
function closeShot(g, plan) {
  const { primary, secondary } = plan;
  if (secondary && values.timing === 'mixed') {
    if (!g.report.pathSets?.noonglass) return false;
    if (!g.report.pathSets.foxfire) return true;
  }
  return primary?.id === 'foxfire';
}

// Seed the starting phase of each cycle. A close-range tap spends sparks
// without advancing the distant draw cycle of a hybrid. Record the choice
// once per third attack, even if the target moves during the wind-up.
function thirdRelease(g, path, control) {
  if (values.timing !== 'mixed') return values.timing;
  if (control.plan && (path === 'marksman' || path === 'castellan')) {
    if (path === 'marksman' && closeShot(g, control.plan)) return 'quick';
    return control.cycle++ % 2 ? 'hold' : 'perfect';
  }
  return releases[control.cycle++ % releases.length];
}

function setArcher(g, path, d, control) {
  const { p, quiver: q } = g, gear = q.mastery.gear;
  const pins = gear.ordinary();
  if (path === 'marksman' && closeShot(g, control.plan) && d > 4.7) return;
  if (path === 'gaoler' && pins.length >= 2 && ready(g, 'fissure')) {
    // Let a loose tether tighten before recalling it. A gate instead
    // targets the current pointer, set to the quarry on each frame.
    if (gear.worn.portcullis === 4 && !gear.worn.turnkey || pins.some(pin => pin.linked) || pins.length >= 4)
      return 'fissure';
    return 'attack';
  }
  if (path === 'falconer' && pins.length >= 3 && q.flights.some(f => f.familiar && !f.familiar.dived)) return;
  if (path !== 'gaoler' && p.combo && p.comboT > 0) return 'attack';
  if (path === 'falconer' && gear.worn.mews && !gear.inside && pins.length >= 2 && ready(g, 'fissure')) return 'fissure';
  return archer(g, path, pins.length);
}

function setMovement(g, path, plan, e, d) {
  const { p, bell, in: input, quiver } = g;
  const x = (e.x - p.x) / d, z = (e.z - p.z) / d;
  if (quiver) {
    const gear = quiver.mastery.gear;
    if (path === 'marksman' && closeShot(g, plan)) {
      const move = d > 3.5 ? 1 : d < 2.6 ? -1 : 0;
      input.mx = x * move;
      input.my = z * move;
    } else if (path === 'gaoler' && gear.ordinary().some(pin => !pin.linked) && d < 10) {
      input.mx = -x;
      input.my = -z;
    }
  }
  if (bell?.garb?.rose && d < 8) {
    // Keep the orbit wider than the rose. A tight circle around the
    // quarry can leave the player inside a rose planted under its feet.
    const approach = Math.max(-.8, Math.min(.8, (d - 3.3) / 2));
    const side = Math.sqrt(1 - approach ** 2);
    input.mx = -z * side + approach * x;
    input.my = x * side + approach * z;
  }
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
  if (control.plan) setMovement(g, path, control.plan, e, d);
  if (p.hp < g.st.life * .35 && p.flasks && !(p.drink > 0)) g.flask();
  if (values.dodge && g.boss && roll(g, control.marks, control.reader)) return;
  if (a) {
    if (a.id === 'attack' && a.n === 2 && !a.up) {
      if (a !== control.third) {
        control.third = a;
        control.release = thirdRelease(g, path, control);
        if (control.plan) {
          const { releases } = control.book;
          releases[control.release] = (releases[control.release] || 0) + 1;
        }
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
  let id;
  if (control.plan) id = q ? setArcher(g, path, d, control) :
    bell ? setKeeper(g, path, e) : setFighter(g, path, e, d - e.r, control);
  else id = q ? archer(g, path, q.pins.filter(k => k.type === 'normal').length) :
    bell ? keeper(g, path) : fighter(g, path, e, d - e.r, g.time, control);
  if (!id || (!q && id === 'attack' && d > e.r + 3.5)) return;
  if (bell && d > e.r + 3.5 && (id === 'night' || id === 'whirl' && g.st.bellGrave)) return;
  if (id === 'dodge' && !bell?.garb?.walking) {
    const relic = bell?.vow.relic;
    const aim = relic && gap(p, relic) > relic.r ? relic : e;
    const distance = gap(p, aim) || .01;
    input.mx = (aim.x - p.x) / distance;
    input.my = (aim.z - p.z) / distance;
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

async function run(path, level, target, seed, plan) {
  const fixed = ['single', 'pack'].includes(target);
  const site = fixed ? 'usher' : target;
  const saved = Math.random, search = location.search;
  let rng = seed;
  Math.random = () => (rng = (Math.imul(1664525, rng) + 1013904223) >>> 0) / 4294967296;
  try {
    const kit = plan?.primary?.id || path;
    location.search = '?dev=' + kit + '&level=' + level + '&target=yard';
    const g = headlessGame(), job = g.s.job;
    const visit = practiceCrew(site, new URLSearchParams({ class: job, level, kit }));
    const hero = visit.account.heroes[0];
    hero.seed = 1088 + seed;
    Object.assign(g.practice, visit, { safe: !values.mortal, kit });
    await g.invite(hero);
    assert.notEqual(g.sail({ ...hero, tier: 0, drill: visit.drill }), false);
    assert.equal(pathId(g.s), path);
    assert.equal(g.s.lvl, level);
    assert.equal(g.practice.fixedLevel, level);
    assert.equal(g.s.pts, 0);
    const school = g.p.arena || g.quiver?.mastery || g.bell?.vow;
    assert.equal(school?.rank, pathRank(g.s));
    if (plan) dress(g, plan);
    else if (!values.equipped) {
      g.s.gear = trialGear('plain', itemLevel(0, level));
      g.s.socket = null;
    }
    g.p.hp = g.stats().life;
    const gear = [g.st.min, g.st.max, g.st.life], r = g.report;
    const book = plan && ledger(g, plan);
    const control = { plan, book, roll: 0, cycle: seed - 1, marks: new Map(), reader: warningReader(site, seed, +values.miss) };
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
      if (book) tally(book, r, r.seconds - start);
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
    if (book) {
      for (const id of Object.keys(r.fourPiece || {})) assert.equal(book.suits[id]?.pieces, 4, 'Partial suit fired: ' + id);
      for (const id of Object.keys(r.pathSets || {})) assert.ok(book.suits[id], 'Unequipped suit fired: ' + id);
      for (const [id, suit] of Object.entries(book.suits)) {
        suit.damage = r.outgoing[id]?.damage || 0;
        book.setDamage += suit.damage;
      }
    }
    return { path, level, rank: pathRank(g.s), target, seed, gear, ...book, time, dps: r.damage / time, damage: r.damage,
      result: g.p.dead ? 'death' : !fixed && cleared ? 'clear' : 'time',
      mechanics: r.paths?.[path], cues: [...cues], kills, life: g.p.hp, healing: r.healing, taken: r.taken,
      timing: values.timing, buffered: !!values.buffer, dodges: r.dodges, perfectDodges: r.perfects, heavy: r.slams, perfect: r.gleams, casts, output };
  } finally {
    Math.random = saved;
    location.search = search;
  }
}

function summary(rows, plan) {
  if (!plan) return [];
  const counts = Object.keys(rows[0].suits).map(id => {
    const total = rows.reduce((n, row) => n + row.suits[id].activations, 0);
    const first = rows.map(row => row.suits[id].first).filter(t => t != null);
    const when = first.length ? (first.reduce((a, b) => a + b) / first.length).toFixed(1) + 's' : 'none';
    const full = rows[0].suits[id].fourMetric;
    const count = full && rows.reduce((sum, row) => sum + row.suits[id].fourPiece, 0);
    const detail = full ? ', ' + full + ' ×' + (count / rows.length).toFixed(1) : '';
    return id + ' ×' + (total / rows.length).toFixed(1) + ' (first ' + when + ')' + detail;
  });
  const total = field => rows.reduce((n, row) => n + row[field], 0);
  const share = (100 * total('setDamage') / total('damage')).toFixed(1);
  return [plan.variant.padEnd(11), ...counts, Math.round(total('setDamage') / rows.length), 'set damage (' + share + '%)'];
}

const results = [];
BOSSES.dummy = { think() {}, die() { throw Error('Dummy life exhausted'); } };
try {
  for (const level of values.levels.split(',').map(Number)) {
    assert.ok(Number.isInteger(level) && level > 0 && level <= LEVEL_CAP);
    for (const target of values.targets.split(',')) {
      assert.ok(['single', 'pack', 'yard', 'rounds', ...courts].includes(target));
      for (const path of values.paths.split(',')) for (const variant of variants) {
        assert.ok(paths.includes(path));
        const rows = [], plan = outfit(path, variant);
        for (let seed = 1; seed <= seeds; seed++) rows.push(await run(path, level, target, seed, plan));
        results.push(...rows);
        const mean = field => rows.reduce((n, row) => n + row[field], 0) / rows.length;
        if (!values.json) console.log(level, target.padEnd(7), path.padEnd(12),
          Math.round(mean('dps')), 'DPS', mean('time').toFixed(1) + 's', rows.map(r => r.result).join('/'), ...summary(rows, plan));
      }
    }
  }
  if (values.json) console.log(JSON.stringify(results, null, 2));
} finally {
  delete BOSSES.dummy;
}
