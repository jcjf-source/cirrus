// A short history per hero or sandbox session. No snapshots of the world, no
// enemy references, no writes to saves. The death recap keeps eight wounds.
import { attackNote } from './attack_notes.js';
import { CHAMPION_KINDS } from './champions.js';
import { FOES, HORDE, SKILLS, TRAITS, itemsFor, skillsFor } from './data.js';
import { wearingBuild } from './loadouts.js';
import { PATH_SETS } from './set_catalogue.js';
import { captureLabBuild, labSheet, labTitle } from './lab_model.js';
import { markLabTime, traceData } from './lab_trace.js';
import { logStrike, logWound } from './lab_events.js';
import { SIGNATURES } from './spoils.js';
import { VoyageSpoils } from './voyage_spoils.js';
import { StarRecord, starRows } from './star_record.js';
import { HUNT, TECHNIQUES } from './hunting_skills.js';
import { ARTS, PATHS, savedPath } from './paths.js';
import { HUNT_CROWNS } from './outer_powers.js';
import { ARENA_CROWNS } from './arena_paths.js';
import { BELL_CROWNS } from './bell_paths.js';
import { savedBar } from './action_bar.js';
import { PENITENT } from './penitent_skills.js';

// A sandbox uses a separate hero object per class, but one Practice
// session across all of them. Keep the shared list off the hero and save.
const history = new WeakMap(), sandboxVisits = new WeakMap();
export const reportsOf = hero => sandboxVisits.get(hero) || history.get(hero) || [];
export const REPORT_LIMIT = 6;
const titles = data => Object.fromEntries(Object.entries(data).map(([id, item]) => [id, item.name]));
const crownNames = list => Object.fromEntries(Object.values(list).map(c => [Object.keys(c.st)[0], c.name]));
const mythNames = job => Object.fromEntries(itemsFor({ job }).MYTHICS.map(m => [m.id, m.name]));
const labels = {
  ...Object.fromEntries(PATH_SETS.map(s => [s.id, s.name])),
  ...crownNames(ARENA_CROWNS), ...crownNames(BELL_CROWNS),
  ...titles(ARTS.gladiator), reprisal: 'Reprisal', harvest: 'Red Harvest', afterblade: 'Shade blade',
  blade: 'Sword swings', heavy: 'Heavy swings', execute: 'Executions', bleed: 'Bleeding', severance: 'Severance',
  effects: 'Other effects', slam: 'Wall impacts', shard: 'Shrapnel',
  borrowed: 'Borrowed Hands', link: 'Shared Suffering',
  verse: 'Second Verse', splinter: 'Shrapnel Saints', ash: 'Falling Candles', miracle: 'Patron miracle',
  thorns: 'Thorns', cascade: 'Tide bursts', echo: 'Sword echoes', riposte: 'Riposte',
  ...mythNames('gladiator'),
};
const bowLabels = { ...crownNames(HUNT_CROWNS), ...mythNames('huntsman'), blade: 'Bow shots', heavy: 'Third shots', echo: 'Bow echoes',
  links: 'Taut chains', sentence: 'Sentence', hawks: 'Spectral hawks', splitshot: 'Split the Reed',
  lockdown: 'Lockdown', whitehart: 'The White Hart', scissors: 'Scissor Shot', glove: 'On the Glove',
  migration: 'Migration', ...titles(TECHNIQUES) };
const bellLabels = { ...titles(ARTS.penitent), ...mythNames('penitent'),
  cantor: PATHS.penitent.cantor.name, bloodrelic: 'Blood Relic', inquisitor: PATHS.penitent.inquisitor.name,
  blade: 'Bell swings', heavy: 'Heavy tolls', echo: 'Bell echoes', fourth: 'The Fourth Voice' };
export function sourceName(id, profile) {
  const book = profile?.job ? skillsFor(profile) : SKILLS;
  return book[id]?.name || (book === HUNT && bowLabels[id]) ||
    (book === PENITENT && bellLabels[id]) || labels[id] || labels.effects;
}
export const outcomeName = { live: 'Under way', clear: 'Cleared', death: 'Defeated', left: 'Withdrew' };
export const damageRate = r => r.seconds > 0 ? r.damage / r.seconds : 0;

function sourceOf(o) {
  if (o?.credit) return o.credit;
  if (o?.sw) return o.proc ? 'echo' : o.sw > 1.5 ? 'heavy' : 'blade';
  if (o?.src && (Object.hasOwn(SKILLS, o.src) || Object.hasOwn(labels, o.src))) return o.src;
  return 'effects';
}

function attacker(src, tell) {
  if (src?.self === 'ash') return 'Eclipse bombardment';
  if (src?.omen === 'ash') return 'Falling Candles';
  if (tell === 'boss' || src?.kind === 'boss') return 'boss';
  const name = FOES[src?.kind]?.name || HORDE[src?.kind]?.name;
  if (name) return name;
  if (src?.projectile) return 'Projectile';
  return tell === 'tide' ? 'The Tide' : tell === 'enemy' ? 'Enemy attack' : 'Hazard';
}

function opening(hero, trial) {
  const pieces = Object.values(hero.gear);
  const b = hero.builds?.find(q => wearingBuild(hero, q));
  return {
    name: b?.name || trial || hero.gear.sword.name, job: hero.job, ...savedBar(hero), level: hero.lvl,
    equipment: pieces.map(it => ({ slot: it.slot, name: it.name, il: it.il, temper: it.temper || 0, ...(it.set ? { set:it.set } : {}) })),
    stars: Object.keys(hero.talents).filter(k => k !== 'root' && hero.talents[k]),
    mods: { ...hero.mods }, ...savedPath(hero), socket: hero.socket ? { ...hero.socket } : null, patron: hero.patron,
  };
}

// Frame times are a fixed histogram in Practice only. A slow hitch belongs
// in the budget even though simulation steps are capped at 34 ms.
function sample() {
  return { bins: new Uint32Array(252), count: 0, elapsed: 0, slow: 0, peak: 0 };
}

export function frameStats(r) {
  const f = r.frames;
  if (!f?.count) return null;
  let n = Math.ceil(f.count * 0.95), p95 = 0;
  for (let i = 0; i < f.bins.length; i++) {
    n -= f.bins[i];
    if (n <= 0) { p95 = i; break; }
  }
  return { count: f.count, average: f.count / f.elapsed, p95, slow: f.slow, peak: f.peak };
}

export function comparable(a, b) {
  return !a.sandbox?.added && !b.sandbox?.added &&
    a.node === b.node && a.boss === b.boss && a.drill === b.drill && a.threat === b.threat &&
    a.practice === b.practice && a.scripted === b.scripted && a.sun === b.sun && a.length === b.length && a.safe === b.safe && a.checkpoint === b.checkpoint &&
    a.crown?.route === b.crown?.route && a.crown?.court === b.crown?.court;
}

class Attempt {
  constructor(g, pack, checkpoint) {
    const h = g.s;
    // One random key per attempt lets overlapping exports agree. It never
    // identifies a player or touches the game's random sequence.
    this.attemptId = globalThis.crypto?.randomUUID?.() ||
      globalThis.crypto?.getRandomValues?.(new Uint32Array(4)).join('-');
    this.practice = !!g.dev;
    if (g.dev && g.testing) this.scripted = 'test';
    this.prologue = !!h.first;
    this.tier = h.tier + 1;
    this.node = h.node;
    this.site = pack || h.isle || g.node.name;
    this.boss = h.boss;
    this.drill = g.practice?.drill || null;
    this.safe = !!g.practice?.safe;
    this.sun = h.sun;
    this.threat = g.threat + 1;
    this.length = h.length;
    this.checkpoint = checkpoint;
    this.trial = g.practice?.lab?.build ? labTitle(g.practice.lab.build) : g.practice?.trialName;
    this.profile = opening(h, this.trial);
    this.keystones = new StarRecord();
    this.startKills = h.kills;
    this.result = 'live';
    this.seconds = this.damage = this.taken = this.prevented = this.hits = this.crits = 0;
    this.slams = this.gleams = 0;
    this.perfects = this.dodges = this.kills = this.biggest = this.bossDamage = this.healing = 0;
    this.outgoing = Object.create(null);
    this.incoming = Object.create(null);
    this.recent = [];
    this.rewards = [];
    this.spoils = new VoyageSpoils();
    if (g.dev && !g.testing) this.frames = sample();
  }
  // Observe the first playable frame in the ring, even if the player has
  // yet to land a hit. Never keep a reference to the boss or the world.
  observe(boss, hero) {
    if (!this.boss || boss?.kind !== 'boss' || !(boss.max > 0)) return;
    this.court ??= { seconds: 0, max: boss.max, lowest: 1, taken: 0, profile: opening(hero, this.trial) };
    this.court.lowest = Math.min(this.court.lowest, Math.max(0, boss.hp / boss.max));
  }
  // A timed test can cap simulation time or finish partway through a
  // frame. Sample the full display interval for the performance report.
  advance(seconds, crowd = 0, boss, hero, frameSeconds = seconds) {
    if (this.result !== 'live' || !(seconds > 0) || !Number.isFinite(seconds)) return;
    this.seconds += seconds;
    if (this.sandbox) markLabTime(this);
    if (boss && !boss.dead) {
      this.observe(boss, hero);
      if (this.court) this.court.seconds += seconds;
    }
    if (!this.frames || !(frameSeconds > 0) || !Number.isFinite(frameSeconds)) return;
    const f = this.frames;
    f.count++;
    f.elapsed += frameSeconds;
    f.bins[Math.min(251, Math.round(frameSeconds * 1000))]++;
    if (frameSeconds > 1 / 30) f.slow++;
    f.peak = Math.max(f.peak, crowd);
  }
  // Keep pre-fight gear changes in the opening snapshot. Switching mid-fight
  // must never rewrite the build credited for earlier damage.
  engage(hero) {
    if (this.engaged) return;
    if (this.sandbox) {
      // Native skill and gear edits before the first hit are part of
      // the opening build. Later edits must leave this attempt intact.
      const b = captureLabBuild(this.sandbox.build, hero);
      this.sandbox.build = b;
      this.sandbox.sheetDps = Math.round(labSheet(b, hero).stats.dps);
      this.trial = labTitle(b);
    }
    this.profile = opening(hero, this.trial);
    this.keystones.wear(hero.talents);
    this.engaged = true;
  }
  get starLog() {
    return this.result === 'live' ? this.keystones : null;
  }
  strike(hero, e, d, crit, o, stats, player, lowTarget) {
    // A final bleed or delayed strike can kill the boss while the hero falls.
    const mutual = this.result === 'death' && e.kind === 'boss' && e.hp <= 0;
    if (e.snap || (this.result !== 'live' && !mutual)) return;
    // damageFoe has already applied shields and phase floors. Negative HP
    // is kept for the knockback code, but overkill earns no damage here.
    const landed = d + Math.min(0, e.hp);
    if (!(landed > 0)) return;
    this.engage(hero);
    if (stats) this.keystones.strike(stats, player, o, lowTarget, landed, e);
    const id = typeof o === 'string' ? o : sourceOf(o);
    if (this.sandbox) logStrike(this,e,id,landed,crit);
    const row = this.outgoing[id] ??= { damage: 0, hits: 0, crits: 0, biggest: 0 };
    row.damage += landed;
    row.hits++;
    row.biggest = Math.max(row.biggest, landed);
    this.damage += landed;
    this.hits++;
    this.biggest = Math.max(this.biggest, landed);
    if (crit) { row.crits++; this.crits++; }
    if (e.kind === 'boss') {
      this.observe(e, hero);
      this.bossDamage += landed;
    }
  }
  wound(hero, src, tell, raw, damage, before, life, move) {
    if (this.result !== 'live') return;
    this.engage(hero);
    const id = attacker(src, tell);
    const row = this.incoming[id] ??= { damage: 0, hits: 0, biggest: 0 };
    const lost = Math.min(before, damage);
    row.damage += lost;
    row.hits++;
    row.biggest = Math.max(row.biggest, lost);
    this.taken += lost;
    if (this.court) this.court.taken += lost;
    this.prevented += Math.max(0, raw - damage);
    if (this.recent.length === 8) this.recent.shift();
    // A projectile can land after its owner has changed phase or died. Keep
    // only the keys carried by the hit, never the attacker or its current pose.
    const hit = { id, at: this.seconds, telegraphed: !!tell, raw, damage, before, life, after: before - lost };
    if (move) hit.move = move;
    if (id !== 'boss' && (FOES[src?.kind] || HORDE[src?.kind])) hit.kind = src.kind;
    const trait = src?.elite?.id ?? src?.champion;
    if (trait && CHAMPION_KINDS.includes(hit.kind) && TRAITS.some(t => t.id === trait)) hit.champion = trait;
    this.recent.push(hit);
    if (this.sandbox) logWound(this,hit,lost);
  }
  // Direct rewards precede the save. Floor rolls come after XP, so only
  // mark the payout complete when the boss table has actually run.
  beginPayout(first, hero) {
    if (!this.boss || this.node !== hero.node) return;
    // Only the committed clear can turn a death into a shared fall. Reopen
    // this same attempt for the reward transaction and keep its fatal hit.
    if (this.result === 'death' && hero.finished) {
      this.fellOnClear = true;
      this.result = 'live';
    }
    if (this.result !== 'live') return;
    const revived = this.checkpoint || !!hero.trophyLost || !!this.fellOnClear;
    this.payout = { repeat: !first && !this.prologue, revived, complete: false,
      items: 0, signature: 0, trophy: 0, featured: 0, otherSet: 0, mythic: 0, favoured: 0 };
  }
  tally(item, direct) {
    const t = this.payout;
    if (!t || t.complete) return;
    t.items++;
    if (item.signature) t.signature++;
    if (item.trophy) t.trophy++;
    if (item.set) t[direct ? 'featured' : 'otherSet']++;
    if (item.myth) {
      t.mythic++;
      if (item.myth === SIGNATURES[this.boss]?.myth) t.favoured++;
    }
  }
  finishPayout(hero, drops, luck) {
    if (!this.payout || this.payout.complete || this.result !== 'clear' || this.node !== hero.node) return;
    for (const item of drops) this.tally(item, false);
    Object.assign(this.payout, { complete: true, level: hero.lvl, luck });
  }
  stop(result, hero) {
    if (this.result !== 'live') return;
    this.result = result;
    if (this.court && result === 'clear') this.court.lowest = 0;
    // Boss spoils increment the campaign kill counter after paying rewards.
    this.kills = Math.max(0, hero.kills - this.startKills) + (result === 'clear' && this.boss ? 1 : 0);
  }
}

export function startReport(g, pack, checkpoint = false) {
  const h = g.s, session = g.practice?.lab && g.practice;
  const list = history.get(session || h) || [];
  if (session) sandboxVisits.set(h, list);
  else sandboxVisits.delete(h);
  const prior = list[0];
  if (prior?.result === 'live') {
    // Normally installLab closes the old log before swapping the hero.
    // A direct switch must not credit the new hero's kills to the old one.
    const owner = prior.profile.job === h.job ? h : g.account?.heroes?.find(s => s.job === prior.profile.job);
    prior.stop('left', owner || { kills: prior.startKills });
  }
  if (h.finished) { g.report = null; return; }
  if (list[0]?.result === 'left' && !list[0].engaged && !list[0].kills) list.shift();
  const r = new Attempt(g, pack, checkpoint);
  // Keep a running cost across Rise, even after old reports roll out of
  // the six-attempt book. Lost time from another tab cannot be inferred.
  const last = list[0];
  if (!checkpoint) r.retries = h.trophyLost ? null : { deaths: 0, seconds: 0 };
  else if (last?.result === 'death' && last.node === r.node && last.retries) {
    r.retries = { deaths: last.retries.deaths + 1, seconds: last.retries.seconds + last.seconds };
    if (last.safe) r.safe = true;
  } else r.retries = null;
  list.unshift(r);
  if (list.length > REPORT_LIMIT) list.pop();
  history.set(session || h, list);
  g.report = r;
}

// Deliberately omit internal counters, frame bins, item ids and crew data.
export function reportData(r) {
  const { frames, startKills, engaged, spoils, ...data } = r;
  const recent = r.recent.map(w => {
    const move = attackNote(r.boss, w, r.profile);
    return move ? { ...w, attack: move.name } : w;
  });
  if (r.sandbox) data.timeline=traceData(r);
  return { ...data, keystones: starRows(r), recent, dps: damageRate(r), performance: frameStats(r) };
}
