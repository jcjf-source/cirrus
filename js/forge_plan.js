// Preview the same deterministic operations as repeated visits to the
// forge. Tempering first costs less and raising preserves the temper.
import { canTemper, raiseCost, raiseItem, SLOTS, TEMPER_MAX, temperCost } from './items.js';

export const temperLimit = it => it.dmg || it.arm ? TEMPER_MAX : 0;
export const canImprove = (it, level) => it.il < level || canTemper(it);
export const fullTarget = (it, level) => ({ it, temper: temperLimit(it), raise: it.il < level });

function clone(it) {
  const copy = { ...it, st: { ...it.st } };
  if (it.dmg) copy.dmg = [...it.dmg];
  if (it.imp) copy.imp = { ...it.imp };
  return copy;
}

export function forgeQuote({ it, temper, raise }, level) {
  if (!it || !Object.hasOwn(SLOTS, it.slot) || !Number.isSafeInteger(level) || level < 1 ||
      !Number.isSafeInteger(it.il) || it.il < 0 || typeof raise !== 'boolean' || (raise && it.il >= level)) return null;
  const from = it.temper ?? 0;
  if (!Number.isInteger(from) || from < 0 || !Number.isInteger(temper) || temper < from || temper > temperLimit(it)) return null;
  const result = clone(it);
  let tempering = 0, saving = 0;
  for (let n = from; n < temper; n++) {
    if (!canTemper(result)) return null;
    const cost = temperCost(result);
    tempering += cost;
    if (raise) saving += temperCost({ ...result, il: level }) - cost;
    result.temper = n + 1;
  }
  const raising = raise ? raiseCost(result, level) : 0;
  if (raise) raiseItem(result, level);
  const cost = tempering + raising;
  if (!Number.isSafeInteger(cost) || cost < 0) return null;
  return { it, result, tempering, raising, saving, cost };
}

// Never consume a price quoted for another piece. Track live objects rather
// than IDs, since two old drops can share a number.
function location(hero, it) {
  const worn = hero.gear[it.slot] === it;
  const bag = hero.bag.indexOf(it), hold = hero.parcel.indexOf(it);
  if (+worn + Number(bag >= 0) + Number(hold >= 0) !== 1 ||
      hero.bag.lastIndexOf(it) !== bag || hero.parcel.lastIndexOf(it) !== hold) return null;
  return worn ? 'worn' : bag >= 0 ? 'bag' : 'hold';
}

export function planUpgrades(hero, level, targets) {
  if (!targets.length || targets.length > Object.keys(SLOTS).length) return null;
  const request = targets.map(({ it, temper, raise }) => ({ it, temper, raise }));
  const quotes = request.map(q => forgeQuote(q, level));
  if (quotes.some(q => !q) || new Set(quotes.map(q => q.it.slot)).size !== quotes.length) return null;
  const rows = quotes.map(q => ({ ...q, place: location(hero, q.it) }));
  if (rows.some(q => !q.place)) return null;
  const cost = rows.reduce((n, q) => n + q.cost, 0);
  const saving = rows.reduce((n, q) => n + q.saving, 0);
  if (!Number.isSafeInteger(cost) || !Number.isFinite(hero.shards)) return null;
  const remaining = hero.shards - cost;
  const state = () => JSON.stringify([hero.lvl, hero.job, hero.path, hero.huntPath, hero.shards, hero.talents, hero.mods, hero.socket, hero.builds, hero.gear,
    request.map(({ it }) => [it, location(hero, it)])]);
  const stamp = state();
  const equipped = Object.values(hero.gear);
  const current = (owner, at) => hero === owner && at === level && equipped.every(it => hero.gear[it.slot] === it) &&
    state() === stamp;
  let paid = false;
  function apply(owner, at) {
    if (paid || !cost || remaining < 0 || !current(owner, at)) return false;
    // Rebuild from the choices. A comparison may have used the preview
    // objects and should have no authority to change the final rolls.
    const final = request.map(q => forgeQuote(q, level));
    if (final.some(q => !q) || final.reduce((n, q) => n + q.cost, 0) !== cost) return false;
    paid = true;
    for (const q of final) if (q.cost) Object.assign(q.it, q.result);
    hero.shards = remaining;
    return true;
  }
  return { rows, cost, remaining, saving, current, apply };
}
