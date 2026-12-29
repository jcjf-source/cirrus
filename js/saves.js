// One write commits the active hero and the chart together. The old single-character
// key is read once and never overwritten, even when a new character is created.
import * as D from './data.js';
import { BOSSES } from './bosses.js';
import { chart, NODES, finalRealm, openRealm, playableVoyage, voyage } from './atlas.js';
import { FRAGMENTS, compatible } from './fragments.js';
import { COURTS } from './roster.js';
import { CHAMPION_KINDS } from './champions.js';
import { validTrophy } from './trophies.js';
import { connectedStars, validBuilds } from './loadouts.js';
import { savedPath, validPath, pathsOf } from './paths.js';
import { savedBar, validBar } from './action_bar.js';
import { validHunt } from './set_hunts.js';
import { readWanted } from './wanted.js';
import { validCrowns } from './crown.js';
import { SIGNATURES, SIGNATURE_LIMIT, validSignature } from './spoils.js';

export const SAVE = 'cirrus.save.v2', LEGACY = 'cirrus.save.v1';
export const fresh = (job = 'gladiator') => ({
  job, ...savedPath({ job }), ...savedBar(), lvl: 1, xp: 0, pts: 1, shards: 0,
  gear: { sword: D.starter(job) }, bag: [], talents: { root: 1 }, mods: {},
  tier: 0, seed: 11, pal: 'halcyon', omens: [], isle: '', kills: 0, first: true,
  clears: 0, tips: {}, boss: 'aurelienne', faced: [], dry: { r: 0, m: 0 }, codex: {}, sift: 0,
  realm: 'shelf', node: 'shelf.arrival', best: 0, depth: 0, sun: null, socket: null, patron: null,
  length: null, finished: false, parcel: [], difficulty: 0, times: {},
});
export const newAccount = (options) => ({ v: 2, active: 0, heroes: [fresh(options?.job)], chart: chart(options) });

// Display an out-of-range voyage at the ship. Keep its exact navigation
// fields for autosave and export until the player chooses to sail or replay.
export function dockForCampaign(c, hero) {
  if (playableVoyage(c, hero)) return null;
  const realm = openRealm(c, finalRealm) ? finalRealm : 'shelf';
  const node = NODES[realm + (c.records[realm + '.ruler'] ? '.ruler' : '.arrival')];
  const leg = { ...voyage(c, hero, node, hero.difficulty, false, hero.seed),
    first: false, finished: true, isle: node.name, trophyLost: undefined };
  const parked = Object.fromEntries(Object.keys(leg).map(k => [k, hero[k]]));
  Object.assign(hero, leg);
  return parked;
}

export function withParkedVoyage(account, hero, parked) {
  if (!parked) return account;
  return { ...account, heroes: account.heroes.map(s => s === hero ? { ...s, ...parked } : s) };
}
const obj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const natural = (v) => Number.isSafeInteger(v) && v >= 0;
const invalid = () => { throw new Error('This file is not a readable Cirrus save.'); };

function migrate(old) {
  if (!obj(old.gear)) invalid();
  const account = newAccount(), c = account.chart;
  const route = old.route === undefined || old.route === 5
    ? ['shelf', 'orchards', 'lamps', 'stair', 'unsetting']
    : ['shelf', 'lamps', 'stair', 'unsetting'];
  const realm = old.first ? 'shelf' : route[old.realm ?? Math.min(route.length - 1, Math.floor((old.tier || 0) / 3))] || 'shelf';
  const s = account.heroes[0];
  for (const k of Object.keys(s)) if (old[k] != null) s[k] = old[k];
  s.realm = realm;
  s.node = realm + '.arrival';
  s.best = Math.max(s.best, s.tier);
  s.difficulty = s.tier;
  if (s.first || !Object.hasOwn(BOSSES, s.boss)) s.boss = 'aurelienne';
  if (!D.realmById[realm].pals.includes(s.pal)) s.pal = D.realmById[realm].pals[0];
  if (Array.isArray(s.omens)) s.omens = s.omens.filter((v) => D.OMENS.some((o) => o.id === v));
  // A pre-chart voyage still has its original boss. Its clear opens the local fork.
  if (s.clears || !s.first) {
    c.records['shelf.arrival'] = 1;
    c.fragments.push('verse');
  }
  for (const id of route) {
    if (route.indexOf(id) <= route.indexOf(realm)) c.opened.push(id);
    if (old.done?.includes(id)) {
      c.records[id + '.arrival'] = c.records[id + '.ruler'] = 1;
      if (route[route.indexOf(id) + 1]) c.opened.push(route[route.indexOf(id) + 1]);
    }
  }
  if (old.goal > 0 && !c.records[s.node]) c.records[s.node] = 1;
  c.opened = [...new Set(c.opened)];
  return account;
}

function validItem(it, hero) {
  if (!obj(it) || typeof it.slot !== 'string' || !Object.hasOwn(D.SLOTS, it.slot) ||
      !natural(it.base) || !natural(it.rarity) || it.rarity > 3 || !natural(it.id) || !natural(it.il) ||
      !obj(it.st) || (it.imp != null && !obj(it.imp)) || typeof it.name !== 'string') return false;
  if (it.slot === 'sword' && !it.dmg) return false;
  if (it.dmg && (!Array.isArray(it.dmg) || it.dmg.length !== 2 || !it.dmg.every(Number.isFinite))) return false;
  if (it.set) {
    const set = D.setOf(it);
    if (!set) return false;
    if (set.path && (set.job !== hero.job || it.rarity !== 2 || it.myth || it.signature || it.trophy ||
        !set.pieces.some(p => p.slot === it.slot && p.base === it.base))) return false;
  }
  if (it.trophy !== undefined && !validTrophy(it)) return false;
  if (it.signature !== undefined && !validSignature(it)) return false;
  if (it.champion !== undefined && (!CHAMPION_KINDS.includes(it.champion) || it.rarity < 2 || it.signature || it.trophy)) return false;
  if (it.graft !== undefined && (it.graft !== true || it.rarity !== 2 || it.trophy || it.set || it.signature)) return false;
  if (it.raised !== undefined && typeof it.raised !== 'boolean') return false;
  if (it.locked !== undefined && typeof it.locked !== 'boolean') return false;
  if (it.myth && !D.MYTHICS.some((m) => m.id === it.myth)) return false;
  if (!Object.entries({ ...it.imp, ...it.st }).every(([k, v]) => Object.hasOwn(D.STAT, k) && Number.isFinite(v))) return false;
  if (!['arm', 'temper', 'recut'].every((k) => it[k] == null || Number.isFinite(it[k]))) return false;
  try {
    return !!D.baseName(it) && !!D.itemLines(it, 0, hero);
  } catch {
    return false;
  }
}

export function decode(raw) {
  // Imported item names and identifiers can appear in menu markup.
  const source = JSON.parse(raw, (k, v) => {
    if (['__proto__', 'constructor', 'prototype'].includes(k) || /[<>"&]/.test(k) ||
        (typeof v === 'string' && /[<>"&]/.test(v)) || (typeof v === 'number' && !Number.isFinite(v))) invalid();
    return v;
  });
  const a = source?.v === 1 ? migrate(source) : source;
  if (a?.v !== 2 || !natural(a.active) || !Array.isArray(a.heroes) || !a.heroes[a.active] || !obj(a.chart)) invalid();
  const c = a.chart;
  if (!obj(c.records) || !Object.entries(c.records).every(([k, v]) => Object.hasOwn(NODES, k) && natural(v) && v > 0)) invalid();
  for (const [k, dict] of Object.entries({ opened: D.realmById, carried: D.realmById, fragments: FRAGMENTS, eclipses: FRAGMENTS, hunts: NODES })) {
    if (!Array.isArray(c[k]) || !c[k].every((id) => typeof id === 'string' && Object.hasOwn(dict, id))) invalid();
    c[k] = [...new Set(c[k])];
  }
  if (typeof c.bound !== 'boolean' || !c.hunts.every((id) => NODES[id].key === 'hunt')) invalid();
  for (const s of a.heroes) {
    if (!obj(s) || !obj(s.gear) || !s.gear.sword || !Array.isArray(s.bag) || !Array.isArray(s.parcel)) invalid();
    if (typeof s.job !== 'string' || !Object.hasOwn(D.CLASSES, s.job) ||
        !['talents', 'tips', 'mods', 'codex', 'dry'].every((k) => obj(s[k]))) invalid();
    const valid = it => validItem(it, s);
    if (!Object.entries(s.gear).every(([key, it]) => it?.slot === key && valid(it)) ||
        !s.bag.every(valid) || !s.parcel.every(valid)) invalid();
    const skills = D.skillsFor(s);
    if (!validPath(s, s) || !validBar(s)) invalid();
    if (s.job === 'huntsman') s.huntPath ??= 'gaoler';
    // Keep new fields absent on a legacy round trip. pathId and barFor
    // provide defaults until the player actually edits those choices.
    if (!['lvl', 'tier', 'best', 'depth', 'seed', 'sift', 'pts', 'kills', 'clears'].every((k) => natural(s[k])) ||
        !s.lvl || !Number.isFinite(s.xp) || !Number.isFinite(s.shards) || !natural(s.dry.r) || !natural(s.dry.m)) invalid();
    if (s.starPlans !== undefined) {
      if (!obj(s.starPlans)) invalid();
      for (const [id, plan] of Object.entries(s.starPlans)) {
        if (!Object.hasOwn(pathsOf(s), id) || !obj(plan) ||
            ![D.LEVEL_CAP, D.LEVEL_HORIZON].includes(plan.level) ||
            !Array.isArray(plan.stars) || !plan.stars.length || plan.stars.length > plan.level ||
            !connectedStars(plan.stars)) invalid();
        const lit = new Set(['root']);
        for (const k of plan.stars) {
          if (!D.starNear(k).some(n => lit.has(n))) invalid();
          lit.add(k);
        }
      }
    }
    if (s.builds !== undefined && !validBuilds(s.builds, s)) invalid();
    if (s.stowCopies !== undefined && typeof s.stowCopies !== 'boolean') delete s.stowCopies;
    if (s.wanted !== undefined) {
      const rule = readWanted(s.wanted, s);
      if (rule) s.wanted = rule;
      else delete s.wanted;
    }
    if (s.lootPin !== undefined && !validHunt(s.lootPin, s)) delete s.lootPin;
    if (s.crowns !== undefined && !validCrowns(s.crowns)) invalid();
    if (s.misses !== undefined && (!obj(s.misses) || !Object.entries(s.misses).every(([id, n]) =>
      Object.hasOwn(SIGNATURES, id) && natural(n) && n < SIGNATURE_LIMIT))) invalid();
    if (s.trophyLost !== undefined && typeof s.trophyLost !== 'boolean') invalid();
    if (s.tier > 1000 || s.best > 1000 || s.depth > 1000 || s.lvl > D.LEVEL_CAP || s.sift > 3) invalid();
    // Six approach islands plus the final bridge fit the seven flights in lift.js.
    // Keep shorter routes from earlier crews intact, including unfinished voyages.
    if (![null, 0, 1, 2, 3, 4, 5, 6].includes(s.length) || typeof s.first !== 'boolean' || typeof s.finished !== 'boolean' ||
        typeof s.isle !== 'string' || typeof s.node !== 'string' || !Object.hasOwn(NODES, s.node) || NODES[s.node].realm !== s.realm ||
        typeof s.pal !== 'string' || !Object.hasOwn(D.PALETTES, s.pal) || !Array.isArray(s.omens) ||
        !s.omens.every((id) => D.OMENS.some((o) => o.id === id))) invalid();
    const known = (id) => typeof id === 'string' && Object.hasOwn(BOSSES, id);
    if (!Array.isArray(s.faced) || !s.faced.every(known) || ![null, 'carry', 'relight'].includes(s.sun)) invalid();
    // The prologue and migrated voyages predate mission lengths and retain their original fight.
    const node = NODES[s.node];
    s.difficulty ??= node.key === 'descent' ? 0 : s.tier;
    s.times ??= {};
    if (!natural(s.difficulty) || s.difficulty > s.best || !obj(s.times) ||
        !Object.entries(s.times).every(([d, seconds]) => natural(+d) && +d > 0 && natural(seconds))) invalid();
    if (s.length === null ? node.key !== 'arrival' || !known(s.boss) : s.boss !== (node.boss || null)) invalid();
    if (s.first && (s.boss !== 'aurelienne' || s.node !== 'shelf.arrival' || s.length !== null)) invalid();
    if (node.key === 'descent' && s.length !== 3) invalid();
    if (s.patron !== null && !Object.values(COURTS).some((row) => row[4] === s.patron)) invalid();
    // The Orchards had the Shelf's skies before they had daylight of their own.
    if (s.realm === 'orchards') s.pal = D.realmById.orchards.pals[0];
    if (s.socket !== null && (!obj(s.socket) || typeof s.socket.eclipse !== 'boolean' || !c.fragments.includes(s.socket.id) ||
        !D.ORDER.includes(s.socket.skill) || !compatible(s.socket.id, s.socket.skill, s) ||
        (s.socket.eclipse && !c.eclipses.includes(s.socket.id)))) invalid();
    // Keep the free origin out of the budget. Zero-valued, disconnected
    // or excess stars must not unlock path ranks through an import.
    const keys = Object.keys(s.talents).filter(k => k !== 'root');
    if (!s.talents.root || !Object.values(s.talents).every(v => v === 1 || v === true) ||
        !connectedStars(keys) || keys.length + s.pts > s.lvl) invalid();
    if (!Object.entries(s.mods).every(([k, v]) => D.ORDER.includes(k) && (!v || skills[k].mods.some((m) => m.id === v)))) invalid();
  }
  return a;
}

// Import is additive. No existing character is replaced or reset.
export function mergeAccount(current, other) {
  const c = structuredClone(current.chart);
  for (const [id, tier] of Object.entries(other.chart.records)) c.records[id] = Math.max(tier, c.records[id] || 0);
  for (const k of ['opened', 'carried', 'fragments', 'eclipses', 'hunts']) c[k] = [...new Set([...c[k], ...other.chart[k]])];
  c.bound ||= other.chart.bound;
  return { v: 2, active: current.heroes.length + other.active, heroes: [...current.heroes, ...other.heroes], chart: c };
}

export function loadAccount(storage) {
  const raw = storage.getItem(SAVE) ?? storage.getItem(LEGACY);
  return raw === null ? newAccount() : decode(raw);
}
