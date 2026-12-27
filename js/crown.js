// Optional rematches in the first two realms. Save only the stops between
// courts. A complete run can improve the active hero's six record slots.
import { NODES, inCampaign, voyage } from './atlas.js';

const trio = realm => ['a', 'b', 'ruler'].map(key => realm + '.' + key);
export const CROWNS = {
  shelf: { name: 'Halcyon Shelf', stops: trio('shelf') },
  orchards: { name: 'Painted Orchards', stops: trio('orchards') },
  ten: { name: 'Ten Crowns', stops: ['a', 'b', 'hunt', 'secret', 'ruler'].flatMap(k => ['shelf.' + k, 'orchards.' + k]) },
};

export const runLive = run => run?.state === 'active' || run?.state === 'between';
export const missingCourts = (chart, key) => CROWNS[key].stops.filter(id => !inCampaign(chart, NODES[id]) || !chart.records[id]);
export const canSeeRuns = chart => !!(chart.records['shelf.ruler'] || chart.records['orchards.ruler']);
export const recordKey = (key, relight) => key + (relight ? '.relight' : '.carry');
export const timeText = ms => {
  const t = Math.floor(ms / 10);
  return Math.floor(t / 6000) + ':' + String(Math.floor(t / 100) % 60).padStart(2, '0') + '.' + String(t % 100).padStart(2, '0');
};

const keys = Object.keys(CROWNS).flatMap(key => [recordKey(key, true), recordKey(key, false)]);
export function validCrowns(records) {
  const object = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const number = n => Number.isSafeInteger(n) && n > 0;
  return object(records) && Object.entries(records).every(([k, r]) => keys.includes(k) && object(r) &&
    number(r.tier) && r.tier <= 1001 && number(r.ms) && number(r.wins) &&
    [r.dry, r.untouched].every(n => n === 0 || (number(n) && n <= r.tier)));
}

export function newRun(key, tier, relight) {
  return { key, tier, relight, state: 'ready', flasks: 3, health: 1, ms: 0, hits: 0, splits: [] };
}

// Store the completed splits, not mutable fight state. Reconstruct totals
// from them and ignore obsolete stops left behind by a previous client.
export function resumeCrown(chart, hero) {
  const q = hero.crownStop;
  if (!q || !hero.finished || hero.length !== 0 || typeof q.key !== 'string' ||
      !Object.hasOwn(CROWNS, q.key) || !Array.isArray(q.splits) || !q.splits.length ||
      q.tier !== hero.tier || q.tier > hero.best || typeof q.relight !== 'boolean' ||
      hero.sun !== (q.relight ? 'relight' : 'carry') || missingCourts(chart, q.key).length) return null;
  const route = CROWNS[q.key];
  if (q.splits.length >= route.stops.length || hero.node !== route.stops[q.splits.length - 1] ||
      NODES[hero.node].boss !== hero.boss) return null;
  const run = newRun(q.key, q.tier, q.relight);
  for (const [i, split] of q.splits.entries()) {
    if (!split || split.node !== route.stops[i] || !Number.isSafeInteger(split.ms) || split.ms <= 0 ||
        !Number.isSafeInteger(split.hits) || split.hits < 0 || !Number.isFinite(split.health) ||
        split.health <= 0 || split.health > 1 || !Number.isInteger(split.flasks) ||
        split.flasks < 0 || split.flasks > run.flasks) return null;
    run.health = split.health;
    run.flasks = split.flasks;
    run.ms += split.ms;
    run.hits += split.hits;
    if (!Number.isSafeInteger(run.ms) || !Number.isSafeInteger(run.hits)) return null;
    run.splits.push({ ...split });
  }
  run.state = 'between';
  if (typeof q.ticket === 'string') run.ticket = q.ticket; // from js/leaderboard.js
  return run;
}

// Use the same boss, omens, loot, tier gate and entrance as an ordinary
// rematch. Preparing or failing to load a stop never advances the run.
export function nextCourt(chart, hero, run, seed) {
  if (!run || !Object.hasOwn(CROWNS, run.key) || !['ready', 'between'].includes(run.state) ||
      !Number.isSafeInteger(run.tier) || run.tier < 0 || run.tier > hero.best ||
      typeof run.relight !== 'boolean' || missingCourts(chart, run.key).length) return null;
  const node = NODES[CROWNS[run.key].stops[run.splits.length]];
  if (!node) return null;
  const v = voyage(chart, hero, node, run.tier, run.relight, seed);
  return v && v.length === 0 ? { ...v, crown: run } : null;
}

export function startCourt(chart, hero, run, v) {
  const expected = nextCourt(chart, hero, run, v.seed);
  if (!expected || !['boss', 'node', 'realm', 'pal', 'tier', 'sun', 'length'].every(k => v[k] === expected[k]) ||
      expected.omens.join('/') !== v.omens?.join('/')) return false;
  run.state = 'active';
  return true;
}

export function loseRun(run) {
  if (run?.state === 'active') run.state = 'failed';
}

// Take a split before the victory heal and XP. Fractional life follows
// equipment changes. A later checkpoint clear cannot revive a broken run.
export function finishCourt(run, hero, report, hp, max, practice = false) {
  if (run?.state !== 'active') return;
  const route = CROWNS[run.key];
  const id = route.stops[run.splits.length];
  if (hero.node !== id || report?.node !== id || report.checkpoint || report.result !== 'clear' ||
      hp <= 0 || !Number.isFinite(hp / max) || !Number.isFinite(report.seconds)) {
    loseRun(run);
    return;
  }
  run.health = Math.min(1, hp / max);
  const ms = Math.max(1, Math.round(report.seconds * 1000));
  const hits = Object.values(report.incoming).reduce((sum, row) => sum + row.hits, 0);
  run.ms += ms;
  run.hits += hits;
  run.splits.push({ node: id, ms, hits, health: run.health, flasks: run.flasks });
  run.state = run.splits.length === route.stops.length ? 'complete' : 'between';
  if (practice) return;
  if (run.state === 'between') {
    hero.crownStop = { key: run.key, tier: run.tier, relight: run.relight, splits: run.splits.map(s => ({ ...s })),
      ...(run.ticket && { ticket: run.ticket }) };
    return;
  }
  delete hero.crownStop;

  const records = hero.crowns ??= {};
  const key = recordKey(run.key, run.relight), prior = records[key], tier = run.tier + 1;
  const higher = !prior || tier > prior.tier;
  const faster = prior && prior.tier === tier && run.ms < prior.ms;
  const best = higher || faster;
  const dry = Math.max(prior?.dry || 0, run.flasks === 3 ? tier : 0);
  const untouched = Math.max(prior?.untouched || 0, run.hits === 0 ? tier : 0);
  run.improved = higher ? (prior ? 'Highest tier' : 'First victory') : faster ? 'Faster time' : '';
  records[key] = {
    tier: best ? tier : prior.tier, ms: best ? run.ms : prior.ms,
    dry, untouched, wins: (prior?.wins || 0) + 1,
  };
}
