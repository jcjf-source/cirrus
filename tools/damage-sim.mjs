// One simulated fight for the damage bot: build the hero, play, read the
// game's own combat report. Settings are described in damage-bot.settings.mjs.
import { headlessGame } from './headless.mjs';
import { rollDirection } from './pressure-playtest.mjs';
import * as D from '../js/data.js';
import { BOSSES } from '../js/bosses.js';
import { NODES } from '../js/atlas.js';
import { sourceName } from '../js/combat_report.js';
import { FRAGMENTS, compatible } from '../js/fragments.js';
import { PACKS, practiceCrew } from '../js/practice.js';
import { SIGNATURES } from '../js/spoils.js';
import { starNear } from '../js/stars.js';
import { TRIAL_BUILDS, trialGear } from '../js/trials.js';

export const DEFAULTS = {
  targets: ['dummy'], runs: 5, seconds: 60, fightLimit: 240, seed: 1, fps: 60,
  level: 11, tier: 1, kit: 'plain', itemLevel: 'auto', gear: {}, bonus: {},
  stars: null, mods: null, fragment: undefined,
  skills: [], thirdBlow: 'quick', reaction: 0.1, drinkBelow: 40, dodge: 0, invulnerable: true,
  dummyLife: 20000, crowd: { kind: 'votary', count: 5, life: 2000 },
  tune: {}, damage: {}, compare: {},
};
const REACH = { roar: 5, night: 4, chain: 6, leap: 7, fissure: 4, whirl: 2.6 };
const THIRD = ['quick', 'held', 'perfect'];

// Which row of the combat report a hit belongs to. Same rules as sourceOf in
// js/combat_report.js, which a test compares.
const sourceOf = o => o.credit || (o.sw ? o.proc ? 'echo' : o.sw > 1.5 ? 'heavy' : 'blade' : o.src || 'effects');
export const SOURCES = ['blade', 'heavy', ...D.ORDER.filter(id => id !== 'roar'), 'execute', 'bleed', 'riposte', 'echo', 'thorns',
  'slam', 'shard', 'blink', 'borrowed', 'link', 'verse', 'splinter', 'ash', 'miracle', 'effects',
  ...D.MYTHICS.map(m => m.id).filter(id => sourceName(id) !== sourceName('effects'))];

export const TARGETS = {
  dummies: ['dummy', 'crowd'],
  packs: Object.keys(PACKS),
  bosses: Object.keys(BOSSES).filter(id => Object.values(NODES).some(n => n.boss === id)),
};

/* ---------- checking the settings ---------- */
function need(ok, message) {
  if (!ok) throw Error(message);
}
function oneOf(what, value, list) {
  need(list.includes(value), `${what}: "${value}" is not one of ${list.join(', ')}`);
}
const words = v => typeof v === 'string' ? v.split(/\s+/).filter(Boolean) : v || [];

const TABLES = { skills: D.SKILLS, foes: D.FOES, bosses: BOSSES, stars: D.TALENTS, affixes: D.AFF, bases: D.BASES, sets: D.SETS };
function find(path) {
  const keys = path.split('.'), table = keys.shift(), last = keys.pop();
  oneOf('tune', table, Object.keys(TABLES));
  let at = TABLES[table];
  for (const k of keys) {
    need(at && Object.hasOwn(at, k), `tune: there is no "${k}" in ${path}`);
    at = at[k];
  }
  // A boss without its own life or damage uses the shared foes.boss values.
  const inherited = table === 'bosses' && keys.length === 1 && typeof D.FOES.boss[last] === 'number';
  need(at && last && (typeof at[last] === 'number' || inherited), `tune: ${path} is not a number in the game`);
  return [at, last];
}

export function checkSettings(given) {
  for (const k of Object.keys(given)) oneOf('Unknown setting', k, Object.keys(DEFAULTS));
  const s = { ...DEFAULTS, ...given, crowd: { ...DEFAULTS.crowd, ...given.crowd } };
  need(Array.isArray(s.targets) && s.targets.length, 'targets: list at least one');
  for (const t of s.targets) need(Object.values(TARGETS).some(list => list.includes(t)),
    `targets: "${t}" is not a target. Run node tools/damage-bot.mjs --list to see them all.`);
  for (const [k, low, high] of [['runs', 1, 500], ['level', 1, 40], ['tier', 1, 100], ['fps', 20, 240], ['seed', 0, 1e9]])
    need(Number.isInteger(s[k]) && s[k] >= low && s[k] <= high, `${k}: use a whole number from ${low} to ${high}`);
  for (const [k, low, high] of [['seconds', 1, 1800], ['fightLimit', 1, 1800], ['reaction', 0, 5], ['drinkBelow', 0, 100], ['dodge', 0, 1], ['dummyLife', 1, 1e12]])
    need(s[k] >= low && s[k] <= high, `${k}: use a number from ${low} to ${high}`);
  need(s.itemLevel === 'auto' || (Number.isInteger(s.itemLevel) && s.itemLevel > 0), 'itemLevel: use "auto" or a whole number');
  oneOf('kit', s.kit, ['plain', ...Object.keys(TRIAL_BUILDS)]);
  oneOf('thirdBlow', s.thirdBlow, THIRD);
  oneOf('crowd.kind', s.crowd.kind, Object.keys(D.FOES).filter(k => k !== 'boss'));
  need(Number.isInteger(s.crowd.count) && s.crowd.count > 0 && s.crowd.count <= 40, 'crowd.count: use a whole number from 1 to 40');
  need(s.crowd.life > 0, 'crowd.life: use a number above 0');
  s.skills = s.skills.map(q => typeof q === 'string' ? { use: q } : q);
  for (const q of s.skills) {
    oneOf('skills', q.use, D.ORDER);
    for (const k of Object.keys(q)) oneOf('skills.' + q.use, k, ['use', 'range', 'when', 'hold']);
    need(!q.when || typeof q.when === 'function', `skills.${q.use}.when: write a function such as b => b.umbra > 60`);
  }
  for (const [slot, o] of Object.entries(s.gear)) {
    oneOf('gear', slot, Object.keys(D.SLOTS));
    for (const k of Object.keys(o)) oneOf('gear.' + slot, k, ['base', 'lines', 'power', 'boss', 'set', 'temper', 'level']);
    if (o.base) oneOf(`gear.${slot}.base`, o.base, D.BASES[slot].map(b => b.name));
    for (const k of words(o.lines)) oneOf(`gear.${slot}.lines`, k, D.affixPool(slot));
    need(words(o.lines).length <= 3, `gear.${slot}.lines: a rare has three lines`);
    if (o.power) oneOf(`gear.${slot}.power`, o.power, D.MYTHICS.filter(m => m.slot === slot).map(m => m.id));
    if (o.boss) oneOf(`gear.${slot}.boss`, o.boss, Object.keys(SIGNATURES).filter(id => SIGNATURES[id].slot === slot));
    if (o.set) oneOf(`gear.${slot}.set`, o.set, D.SETS.filter(q => q.pieces.some(p => p.slot === slot)).map(q => q.id));
    need([o.power, o.boss, o.set].filter(Boolean).length < 2, `gear.${slot}: choose one of power, boss or set`);
    need(o.temper === undefined || (Number.isInteger(o.temper) && o.temper >= 0 && o.temper <= D.TEMPER_MAX), `gear.${slot}.temper: 0 to ${D.TEMPER_MAX}`);
  }
  for (const k of Object.keys(s.bonus)) oneOf('bonus', k, Object.keys(D.STAT));
  if (s.stars !== null) {
    const stars = words(s.stars), have = new Set(['root']);
    for (const k of stars) {
      oneOf('stars', k, Object.keys(D.TALENTS).filter(q => q !== 'root'));
      need(starNear(k).some(q => have.has(q)), `stars: ${k} does not touch root or a star before it. ${k} is next to ${starNear(k).join(', ')}`);
      have.add(k);
    }
    need(stars.length <= s.level, `stars: ${stars.length} stars need hero level ${stars.length}`);
  }
  for (const [id, mod] of Object.entries(s.mods || {})) {
    oneOf('mods', id, D.ORDER);
    oneOf('mods.' + id, mod, D.SKILLS[id].mods.map(m => m.id));
  }
  if (s.fragment) {
    oneOf('fragment.id', s.fragment.id, Object.keys(FRAGMENTS));
    need(compatible(s.fragment.id, s.fragment.skill), `fragment: ${s.fragment.id} does not fit ${s.fragment.skill}`);
  }
  for (const [path, value] of Object.entries(s.tune)) {
    find(path);
    need(Number.isFinite(value), `tune: ${path} needs a number`);
  }
  for (const [id, value] of Object.entries(s.damage)) {
    oneOf('damage', id, SOURCES);
    need(value >= 0, `damage.${id}: use a multiplier such as 1.2`);
  }
  return s;
}

// The base settings first, then one full copy per entry in compare.
export function variants(settings) {
  const { compare = {}, ...base } = settings;
  return [['Base', checkSettings(base)], ...Object.entries(compare).map(([name, change]) => {
    need(!change.compare, `compare: ${name} cannot contain another compare`);
    const merged = { ...base, ...change };
    for (const k of ['tune', 'damage', 'bonus', 'gear', 'crowd']) if (change[k]) merged[k] = { ...base[k], ...change[k] };
    if (change.mods) merged.mods = { ...base.mods, ...change.mods };
    try {
      return [name, checkSettings(merged)];
    } catch (e) {
      throw Error(`compare "${name}" · ${e.message}`);
    }
  })];
}

/* ---------- the hero ---------- */
function outfit(s, il) {
  const gear = trialGear(s.kit, il);
  for (const [slot, o] of Object.entries(s.gear)) {
    const level = o.level ?? il;
    const special = o.power ? D.MYTHICS.find(m => m.id === o.power) : o.boss ? SIGNATURES[o.boss] :
      o.set ? D.SETS.find(q => q.id === o.set).pieces.find(p => p.slot === slot) : null;
    const base = o.base ? D.BASES[slot].findIndex(b => b.name === o.base) : special?.base;
    const old = gear[slot];
    // Changing only the temper keeps the rest of the kit's piece.
    if (base !== undefined || o.lines || o.level) {
      gear[slot] = D.referenceRare(level, slot, { base: base ?? old.base, name: special?.name ?? o.base ?? old.name },
        o.lines ? words(o.lines) : Object.keys(old.st));
      if (!special) for (const k of ['set', 'signature']) if (old[k] && base === undefined) gear[slot][k] = old[k];
    }
    if (o.power) gear[slot].myth = o.power;
    if (o.boss) gear[slot].signature = o.boss;
    if (o.set) gear[slot].set = o.set;
    if (o.temper) gear[slot].temper = o.temper;
  }
  return gear;
}

function dress(g, s) {
  const hero = g.s;
  hero.gear = outfit(s, s.itemLevel === 'auto' ? D.itemLevel(g.threat, s.level) : s.itemLevel);
  if (s.stars !== null) hero.talents = Object.fromEntries(['root', ...words(s.stars)].map(k => [k, 1]));
  hero.talents = { ...hero.talents, bonus: 1 };
  const unlocked = id => D.SKILLS[id].lvl <= s.level;
  hero.mods = Object.fromEntries(Object.entries({ ...hero.mods, ...s.mods }).filter(([id]) => unlocked(id)));
  if (s.fragment !== undefined) hero.socket = s.fragment && unlocked(s.fragment.skill) ? { eclipse: false, ...s.fragment } : null;
  g.p.hp = g.stats().life;
}

/* ---------- targets that stand still ---------- */
const passive = { die(g, e) { e.hp = e.max; e.dead = false; }, think() {} };
function dummy(g, s, B) {
  const e = g.spawn('votary', B.x, B.z, g.bossAt, 'court');
  // It follows the rules for bosses: no knockback, no stun, boss bonuses apply.
  Object.assign(e, { kind: 'boss', who: 'dummy', name: 'Training dummy', st: 'boss', B, r: 1.5, guard: 0, hp: s.dummyLife, max: s.dummyLife });
  g.boss = e;
}
function crowd(g, s, B, dt) {
  const { kind, count, life } = s.crowd;
  const taken = new Set(g.foes.filter(e => !e.dead).map(e => e.spot));
  for (let i = 0; i < count; i++) {
    if (taken.has(i)) continue;
    const a = i / count * Math.PI * 2, r = count > 1 ? 1.6 : 0;
    const e = g.spawn(kind, B.x + Math.sin(a) * r, B.z + Math.cos(a) * r, g.bossAt, 'court');
    e.hp = e.max = life;
    e.spot = i;
  }
  for (const e of g.foes) {
    Object.assign(e, { stun: 1, cd: 9 });
    // Blows still throw them. Once back on their feet they return to their place.
    if (e.y > 0 || e.kb > 0) continue;
    const dx = e.hx - e.x, dz = e.hz - e.z, k = Math.min(1, 3 * dt / (Math.hypot(dx, dz) || 1));
    e.x += dx * k;
    e.z += dz * k;
  }
}

/* ---------- the bot ---------- */
class Bot {
  constructor(g, s) {
    this.g = g;
    this.s = s;
    this.ready = new Map();
    this.spin = 0;
    this.marks = new Map();
    const { fx } = g, decal = fx.decal;
    if (s.dodge) fx.decal = (kind, x, z, shape = {}) => {
      const mark = decal.call(fx, kind, x, z, shape);
      // One decision per warning, so a miss stays missed.
      if (!shape.solid && (shape.c == null || shape.c === 0xf0302e) && Math.random() < s.dodge) this.marks.set(mark, { kind, shape });
      return mark;
    };
  }
  // What a when() function in the settings can look at.
  view(t, gap) {
    const { g } = this, { p, st } = g;
    return {
      time: this.time, umbra: p.um, life: 100 * p.hp / st.life, roar: p.roar, combo: p.comboT > 0 ? p.combo : 0,
      gap, near: g.foes.filter(e => !e.dead && Math.hypot(e.x - p.x, e.z - p.z) < 6 + e.r).length,
      targetLife: 100 * t.hp / t.max, bleeding: t.bleed > 0, open: t.vuln > 0 || t.broke > 0,
      cooldown: id => id === 'leap' && g.s.mods.leap === 'twice' && p.leaps > 0 ? 0 : p.cds[id] || 0,
    };
  }
  roll() {
    const { g } = this, { p } = g;
    if (p.dodges < 1 || p.inv > 0.16 || p.act?.id === 'leap' || p.rollBuffer > 0) return false;
    for (const [mark, { kind, shape }] of this.marks) {
      if (mark.dead) { this.marks.delete(mark); continue; }
      const yaw = rollDirection(p, g.boss || p, mark, kind, shape);
      if (yaw === undefined) continue;
      g.in.mx = Math.sin(yaw);
      g.in.my = Math.cos(yaw);
      g.press('dodge');
      return true;
    }
    return false;
  }
  drive(dt) {
    const { g, s } = this, { p, in: input } = g;
    this.time = (this.time || 0) + dt;
    input.mx = input.my = 0;
    input.attack = input.whirl = false;
    if (g.cine || p.dead) return;
    const t = g.target(30);
    if (!t) return;
    const dx = t.x - p.x, dz = t.z - p.z, d = Math.hypot(dx, dz) || 1, gap = d - t.r;
    if (gap > 1.1) {
      input.mx = dx / d;
      input.my = dz / d;
    }
    if (p.hp < g.st.life * s.drinkBelow / 100 && p.flasks && !(p.drink > 0)) g.flask();
    if (s.dodge && this.roll()) return;
    const a = p.act;
    if (this.spin > 0) {
      this.spin -= dt;
      if (a?.id === 'whirl' || !a?.fired) {
        input.whirl = true;
        // Out of Umbra: the game has ended the spin.
        if (a?.id !== 'whirl' && g.can('whirl')) this.spin = 0;
        else return;
      }
    }
    // The first skill in the list that is ready, in reach and wanted.
    if ((!p.buf || p.buf === 'attack') && (!a || a.fired)) {
      const b = this.view(t, gap);
      let next;
      for (const q of s.skills) {
        const ok = !g.can(q.use) && gap < (q.range ?? REACH[q.use]) && (!q.when || q.when(b));
        if (!ok) this.ready.delete(q);
        else {
          if (!this.ready.has(q)) this.ready.set(q, this.time);
          if (this.time - this.ready.get(q) >= s.reaction) next ??= q;
        }
      }
      if (next) {
        this.ready.delete(next);
        if (next.use !== 'whirl') g.press(next.use);
        else {
          this.spin = next.hold ?? 1.5;
          input.whirl = true;
        }
        return;
      }
    }
    if (gap >= 2.6 || (p.buf && p.buf !== 'attack')) return;
    input.attack = true;
    if (a?.id === 'attack' && a.n === 2 && !a.up) {
      if (s.thirdBlow === 'quick') input.attack = false;
      if (s.thirdBlow === 'perfect') input.attack = !(a.hold >= 0.3);
    }
  }
}

/* ---------- a fight ---------- */
// The same seed gives the same layout, critical hits and boss choices.
function seeded(seed) {
  let n = seed >>> 0;
  return () => {
    n = (n + 0x6d2b79f5) >>> 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export async function simulate(s, target, seed) {
  const still = TARGETS.dummies.includes(target), dt = 1 / s.fps;
  const { preview, drill, account: { heroes: [hero] } } = practiceCrew(still ? 'usher' : target);
  hero.seed = 1088 + seed;
  const g = headlessGame(), random = Math.random, undo = [];
  Object.assign(g.practice, { preview, drill, safe: s.invulnerable, kit: s.kit, level: s.level, eclipse: false });
  await g.invite(hero);
  const set = (at, key, value) => {
    const had = Object.hasOwn(at, key), old = at[key];
    undo.push(() => had ? at[key] = old : delete at[key]);
    at[key] = value;
  };
  try {
    for (const [path, value] of Object.entries(s.tune)) set(...find(path), value);
    set(D.TALENTS, 'bonus', { st: s.bonus });
    set(BOSSES, 'dummy', passive);
    const { dealt, harm } = g;
    g.dealt = (e, o) => dealt.call(g, e, o) * (s.damage[sourceOf(o)] ?? 1);
    g.harm = (e, d, credit) => harm.call(g, e, d * (s.damage[credit] ?? 1), credit);
    Math.random = seeded(seed);
    need(g.sail({ ...hero, tier: s.tier - 1, drill }) !== false, 'Could not reach ' + target);
    dress(g, s);
    if (!still) g.summon();
    Math.random = seeded(seed + 1e6);
    const r = g.report, B = g.world.lay.P[g.bossAt], bot = new Bot(g, s);
    const step = () => {
      g.step(dt);
      need(Number.isFinite(g.p.hp + g.p.x + g.p.z + r.damage), 'The fight broke: a number stopped being a number');
    };
    const waiting = () => g.boss ? !!g.cine : g.objective?.comparing ? false :
      !g.foes.some(e => !e.dead && !e.enter && !e.immune && !(e.born > 0));
    for (let i = 0; i < 30 * s.fps && (!(g.boss || g.objective) || (!still && waiting())); i++) step();
    need(g.boss || g.objective, target + ' never arrived');
    if (still) {
      for (const e of g.foes) { g.cancel(e); e.dead = true; e.m.free(); }
      g.foes = [];
      (target === 'dummy' ? dummy : crowd)(g, s, B, dt);
    }
    const t0 = r.seconds;
    let result = 'time';
    while (r.seconds - t0 < (still ? s.seconds : s.fightLimit)) {
      bot.drive(dt);
      step();
      if (target === 'crowd') crowd(g, s, B, dt);
      if (g.p.dead) { result = 'died'; break; }
      if (!still && (g.bossDead || (!g.boss && !g.foes.some(e => !e.dead)))) { result = 'won'; break; }
    }
    const { st } = g, seconds = r.seconds - t0;
    return {
      target, seed, result, seconds, damage: r.damage, dps: seconds ? r.damage / seconds : 0,
      hits: r.hits, crits: r.crits, biggest: r.biggest, taken: r.taken, left: g.boss && !still ? g.boss.hp / g.boss.max : null,
      sources: Object.fromEntries(Object.entries(r.outgoing).map(([id, q]) => [id, { ...q }])),
      sheet: { min: st.min, max: st.max, inc: st.inc, crit: st.crit, critd: 0.5 + st.critd, aspd: st.aspd, life: st.life, armour: st.armour, dps: st.dps, il: g.s.gear.sword.il },
    };
  } finally {
    Math.random = random;
    for (const f of undo.reverse()) f();
  }
}
