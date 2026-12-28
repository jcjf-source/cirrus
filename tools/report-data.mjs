// Read only fields used by the local playtest viewer. In particular this
// tool has no save decoder, no account access and no dependency on the game loop.
import { BOSSES } from '../js/bosses.js';
import { keystones, starRows } from '../js/star_record.js';

export const FILE_LIMIT = 2 * 1024 * 1024;
export const BOOK_LIMIT = 5000;
export const counts = ['items', 'signature', 'trophy', 'featured', 'otherSet', 'mythic', 'favoured'];
export const outcome = { clear: 'Cleared', death: 'Defeated', left: 'Withdrew', live: 'In progress' };
const samples = { safe: 'Invulnerable Practice', practice: 'Practice', campaign: 'Campaign', unknown: 'Earlier reports',
  script: 'Scripted Practice' };
const runs = { shelf: 'Shelf', orchards: 'Orchards', ten: 'Ten Crowns' };
const valid = predicate => { if (!predicate) throw Error('Incomplete combat report'); };
const object = x => x && typeof x === 'object' && !Array.isArray(x);
const string = (x, limit = 120) => typeof x === 'string' && x.length > 0 && x.length <= limit && !/[\u0000-\u001f]/.test(x);
const code = x => string(x, 80) && /^[a-zA-Z0-9_.-]+$/.test(x);
const value = n => Number.isFinite(n) && n >= 0;
const integer = n => Number.isSafeInteger(n) && n >= 0;
const positive = n => integer(n) && n > 0;
const baseline = starRows({ profile: { stars: keystones } });
const whole = new Set(['hits', 'finishing', 'softened', 'braced', 'dodges', 'last', 'criticals', 'heavy',
  'boosted', 'casts', 'bleeds', 'drinks', 'charges']);

// Earlier files identify the charted stars but have no event counters.
// Unknown future stars and measurements cannot introduce arbitrary labels.
function readStars(a) {
  const events = a.keystones;
  if (events != null) valid(object(events));
  const results = {};
  for (const k of keystones) {
    if (!events || !Object.hasOwn(events, k)) {
      if (a.profile.stars.includes(k) || a.court?.profile.stars.includes(k)) results[k] = null;
      continue;
    }
    const fields = {};
    valid(object(events[k]));
    for (const field of Object.keys(baseline[k])) {
      const x = events[k][field];
      valid(whole.has(field) ? integer(x) : value(x) && x <= Number.MAX_SAFE_INTEGER);
      fields[field] = x;
    }
    results[k] = fields;
  }
  if (results.cK) valid(results.cK.finishing <= results.cK.hits);
  if (results.tK) valid(results.tK.last <= results.tK.dodges);
  if (results.hK) valid(results.hK.braced <= results.hK.softened);
  return results;
}

export function starTotals(rows) {
  const totals = {};
  for (const row of rows) {
    if (row.result !== 'clear' && row.result !== 'death') continue;
    for (const [k, values] of Object.entries(row.keystones || {})) {
      if (!values) continue;
      const group = totals[k] ??= { attempts: 0, values: { ...baseline[k] } };
      group.attempts++;
      for (const field of Object.keys(group.values)) group.values[field] += values[field];
    }
  }
  return totals;
}

const readProfile = p => {
  valid(object(p) && string(p.name) && positive(p.level) && Array.isArray(p.stars) && p.stars.length <= 256);
  valid(Array.isArray(p.equipment) && p.equipment.length <= 20);
  const gear = p.equipment.map(it => {
    valid(object(it) && string(it.name) && integer(it.il) && integer(it.temper));
    return it.name + ' · ' + it.il + (it.temper ? ' +' + it.temper : '');
  });
  if (p.socket) valid(code(p.socket.id) && code(p.socket.skill));
  return { name: p.name, level: p.level, stars: p.stars.length, gear,
    fragment: p.socket ? [p.socket.id, p.socket.eclipse ? 'Eclipse' : 'Light', p.socket.skill].join(' · ') : 'No fragment' };
};

function payout(t) {
  if (!t?.complete) return null;
  valid(t.complete === true && typeof t.repeat === 'boolean' && typeof t.revived === 'boolean' &&
    positive(t.level) && value(t.luck) && counts.every(k => integer(t[k]) && t[k] <= 100));
  valid(t.items > 0 && t.favoured <= t.mythic && t.trophy + t.signature <= 1 &&
    t.trophy + t.signature + t.featured + t.otherSet + t.mythic <= t.items);
  return { repeat: t.repeat, revived: t.revived, level: t.level, luck: t.luck,
    ...Object.fromEntries(counts.map(k => [k, t[k]])) };
}

function attempt(a, build) {
  valid(object(a) && code(a.node) && string(a.site) && (a.boss == null || code(a.boss)) &&
    (a.drill == null || code(a.drill)) && (a.attemptId == null || code(a.attemptId)) &&
    code(a.result) && Object.hasOwn(outcome, a.result) && typeof a.safe === 'boolean' &&
    typeof a.checkpoint === 'boolean' && (a.practice == null || typeof a.practice === 'boolean') &&
    positive(a.threat) && (a.tier == null || positive(a.tier)) && (a.length == null || integer(a.length)) &&
    (a.sun == null || ['carry', 'relight'].includes(a.sun)) &&
    [a.damage, a.bossDamage, a.seconds, a.taken].every(value) && a.bossDamage <= a.damage);
  const c = a.court;
  if (c) valid(a.boss && value(c.seconds) && c.seconds <= a.seconds && value(c.taken) &&
    c.taken <= a.taken && value(c.lowest) && c.lowest <= 1 && value(c.max) && c.max > 0);
  if (a.crown) valid(code(a.crown.route) && Object.hasOwn(runs, a.crown.route) &&
    positive(a.crown.court) && positive(a.crown.total) && a.crown.court <= a.crown.total);
  const start = readProfile(a.profile);
  const profile = c ? readProfile(c.profile) : start;
  if (a.scripted != null) valid(a.practice === true && ['sword', 'skills', 'dodge', 'test'].includes(a.scripted));
  const sample = a.scripted ? samples.script : a.safe ? samples.safe : a.practice || a.performance ? samples.practice :
    a.practice === false ? samples.campaign : samples.unknown;
  const prologue = a.prologue === true || (a.node === 'shelf.arrival' && a.boss === 'aurelienne');
  const boss = a.boss || null, target = a.drill ? 'drill.' + a.drill : prologue ? 'prologue' : a.node;
  const name = boss && Object.hasOwn(BOSSES, boss) ? BOSSES[boss].name.split(', ')[0] : a.site;
  const startRoute = a.crown ? runs[a.crown.route] + ' ' + a.crown.court + '/' + a.crown.total :
    prologue ? 'Prologue' : a.drill ? 'Drill' : a.length === 0 ? 'Direct' :
    a.length == null ? 'Original route' : a.length + (a.length === 1 ? ' island' : ' islands');
  if (a.steering != null) valid(a.scripted && ['target', 'body', 'neutral'].includes(a.steering));
  const route = a.scripted ? [startRoute, a.scripted, a.steering, a.safe && 'Invulnerable'].filter(Boolean).join(' · ') : startRoute;
  const last = Array.isArray(a.recent) && a.recent.at(-1);
  const fellOnClear = a.fellOnClear === true;
  if (a.fellOnClear != null) valid(typeof a.fellOnClear === 'boolean' && (!fellOnClear || (boss && a.result === 'clear')));
  const fatal = (a.result === 'death' || fellOnClear) && last && string(last.id) && value(last.damage) && value(last.before) ?
    { name: last.id === 'boss' ? name : last.id, telegraphed: !!last.telegraphed, damage: last.damage, before: last.before } : null;
  const t = payout(a.payout);
  if (a.retries != null) valid(integer(a.retries.deaths) && value(a.retries.seconds) &&
    (a.checkpoint || (!a.retries.deaths && !a.retries.seconds)));
  const descent = a.node === 'lamps.descent' && boss === 'lamp' && a.sun == null;
  if (t) valid(boss && a.result === 'clear' && (!t.repeat || (!prologue && (a.sun || descent))) &&
    (!fellOnClear || (t.revived && !t.trophy)));
  const row = {
    build, sample, target, name, boss, profile, keystones: readStars(a), route, checkpoint: a.checkpoint ? 'Checkpoint' : 'Fresh start',
    tier: a.tier ?? null, threat: a.threat, sun: a.sun === 'carry' ? 'Carry' : a.sun === 'relight' ? 'Relight' : 'No sun',
    result: a.result, fellOnClear, seconds: a.seconds, damage: a.damage, taken: a.taken, fatal, payout: t,
    court: c ? { seconds: c.seconds, taken: c.taken, damage: a.bossDamage, lowest: c.lowest, max: c.max } : null,
    fps: value(a.performance?.average) ? a.performance.average : null,
    prior: !a.attemptId,
    cost: a.retries ? { seconds: a.seconds + a.retries.seconds, attempts: 1 + a.retries.deaths } : null,
  };
  // Older exports have no attempt key. Deduplicate matching observations
  // conservatively. Nothing from an imported file is used as markup.
  row.key = a.attemptId ? build + '/' + a.attemptId : JSON.stringify(row);
  return row;
}

export function parseReport(text) {
  if (typeof text !== 'string' || text.length > FILE_LIMIT) throw Error('File too large');
  let file;
  try { file = JSON.parse(text); } catch { throw Error('Unreadable JSON'); }
  if (!object(file) || !['cirrus-report-v1', 'cirrus-reports-v1'].includes(file.format)) {
    throw Error('Choose a combat report exported from the game');
  }
  const build = file.build ?? 'unversioned';
  valid(code(build));
  const list = file.format === 'cirrus-reports-v1' ? file.attempts :
    file.comparison == null ? [file.attempt] : [file.attempt, file.comparison];
  valid(Array.isArray(list) && list.length > 0 && list.length <= 6);
  return list.map(a => attempt(a, build));
}

// Keep the last known outcome when a tester sends an export taken mid-run
// and the final result, in either order. Reject a bad file as a unit.
export function mergeReport(book, rows) {
  const additions = new Set(rows.filter(r => !book.has(r.key)).map(r => r.key));
  if (book.size + additions.size > BOOK_LIMIT) throw Error('Limit of 5,000 attempts reached');
  const result = { added: 0, updated: 0, duplicates: 0 };
  for (const r of rows) {
    const old = book.get(r.key);
    if (!old) result.added++;
    else if (old.result === 'live' && (r.result !== 'live' || r.seconds > old.seconds)) result.updated++;
    // The defeat screen can open before the boss finishes falling.
    else if (old.result === 'death' && r.fellOnClear) result.updated++;
    else { result.duplicates++; continue; }
    book.set(r.key, r);
  }
  return result;
}

function median(list) {
  const length = list.length;
  if (!length) return null;
  list.sort((a, b) => a - b);
  const i = Math.floor(length / 2);
  return length % 2 ? list[i] : list[i - 1] / 2 + list[i] / 2;
}

export function summary(rows) {
  const wins = rows.filter(r => r.result === 'clear'), deaths = rows.filter(r => r.result === 'death');
  const kills = wins.filter(r => r.court?.seconds > 0), falls = deaths.filter(r => r.court);
  // A shared fall is one resolved attempt. Count the hero's death but
  // keep the boss's zero life out of the median for unsuccessful fights.
  const shared = wins.filter(r => r.fellOnClear);
  return {
    resolved: wins.length + deaths.length, other: rows.length - wins.length - deaths.length,
    wins: wins.length, deaths: deaths.length + shared.length, ringDeaths: falls.length + shared.filter(r => r.court).length,
    killCount: kills.length, falls: falls.length,
    completed: median(wins.map(r => r.seconds)), fight: median(kills.map(r => r.court.seconds)),
    dps: median(kills.map(r => r.court.damage / r.court.seconds)), taken: median(kills.map(r => r.court.taken)),
    lowest: median(falls.map(r => r.court.lowest)), unhurt: kills.filter(r => !r.court.taken).length,
  };
}

// Each row is comparable on encounter conditions. Build names are optional
// groupings because an unnamed loadout defaults to the current sword name.
export function groupAttempts(rows, byGear = false) {
  const groups = new Map();
  for (const r of rows) {
    const key = JSON.stringify([r.sample, r.build, r.target, r.boss, r.route, r.checkpoint, r.sun, r.tier,
      r.threat, r.profile.level, r.profile.stars, byGear && r.profile.name, byGear && r.profile.fragment,
      byGear && Object.keys(r.keystones || {})]);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(r);
  }
  return [...groups.values()].map(items => ({ items, ...summary(items) }));
}

export function rematches(rows) {
  const groups = new Map();
  for (const r of rows) {
    // Practice Descent rematches have no Carry or Relight choice.
    if (!r.payout?.repeat || r.result !== 'clear' || r.sun === 'No sun') continue;
    const mode = r.sun === 'Carry' ? 'Carry' : r.payout.revived ? 'Revived Relight' : 'Deathless Relight';
    const key = JSON.stringify([r.sample, r.build, mode, r.tier]);
    if (!groups.has(key)) groups.set(key, { mode, build: r.build, tier: r.tier, n: 0,
      timed: 0, attempts: 0, seconds: 0,
      ...Object.fromEntries(counts.map(k => [k, 0])) });
    const group = groups.get(key);
    group.n++;
    if (r.cost) {
      group.timed++;
      group.attempts += r.cost.attempts;
      group.seconds += r.cost.seconds;
    }
    for (const k of counts) group[k] += r.payout[k];
  }
  return [...groups.values()];
}
