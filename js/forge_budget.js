// Raising changes affixes. Tempering armour changes just one rounded
// number. For each set of raises keep the cheapest ways to reach higher
// armour values, then compare real outfit stats for each blade and jewel.
import { SLOTS, statsOf, temperMul } from './items.js';
import { forgeQuote, temperLimit } from './forge_plan.js';

function choices(it, level, limit, naked) {
  const groups = [];
  for (const raise of it.il < level ? [false, true] : [false]) {
    const group = [];
    for (let temper = it.temper || 0; temper <= temperLimit(it); temper++) {
      const choice = { it, temper, raise };
      const quote = forgeQuote(choice, level);
      if (!quote) return null;
      const { result, cost } = quote;
      if (cost > limit) break;
      const armour = naked || !result.arm ? 0 : Math.round(result.arm * temperMul(result));
      group.push({ choice, result, cost, armour });
    }
    if (group.length) groups.push(group);
  }
  return groups;
}

function addArmour(plans, group, limit) {
  const candidates = [];
  for (const plan of plans) for (const q of group) {
    const cost = plan.cost + q.cost;
    if (cost > limit) break;
    candidates.push({ cost, armour: plan.armour + q.armour, picks: [...plan.picks, q] });
  }
  candidates.sort((a, b) => a.cost - b.cost || b.armour - a.armour);
  const keep = [];
  for (const q of candidates) if (!keep.length || q.armour > keep.at(-1).armour) keep.push(q);
  return keep;
}

function affordable(plans, limit) {
  let lo = 0, hi = plans.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (plans[mid].cost <= limit) lo = mid + 1;
    else hi = mid;
  }
  return plans[lo - 1];
}

export function suggestUpgrades(hero, pieces, level, limit) {
  const { gear, talents, lvl } = hero;
  if (!Number.isSafeInteger(limit) || limit < 0 || !pieces.length || new Set(pieces).size !== pieces.length) return null;
  const before = statsOf(gear, talents, lvl, hero);
  let armour = [[{ cost: 0, armour: 0, picks: [] }]];
  const other = [];
  for (const it of pieces) {
    if (!it || !Object.hasOwn(SLOTS, it.slot) || gear[it.slot] !== it || (it.dmg && it.slot !== 'sword')) return null;
    const groups = choices(it, level, limit, before.naked);
    if (!groups?.length) return null;
    if (it.arm && !it.dmg) {
      armour = armour.flatMap(plans => groups.map(group => addArmour(plans, group, limit))).filter(list => list.length);
    } else other.push(groups.flat());
  }
  let best;
  const outfit = { ...gear };
  function compare(i, cost, picks) {
    if (i < other.length) {
      for (const q of other[i]) {
        if (cost + q.cost > limit) continue;
        outfit[q.result.slot] = q.result;
        compare(i + 1, cost + q.cost, [...picks, q]);
      }
      return;
    }
    for (const list of armour) {
      const plan = affordable(list, limit - cost);
      if (!plan) continue;
      for (const q of plan.picks) outfit[q.result.slot] = q.result;
      const { worth } = statsOf(outfit, talents, lvl, hero);
      const total = cost + plan.cost;
      if (!best || worth > best.worth || (worth === best.worth && total < best.cost)) {
        const targets = [...picks, ...plan.picks].map(q => q.choice);
        best = { worth, cost: total, targets: pieces.map(it => targets.find(q => q.it === it)), before: before.worth };
      }
    }
  }
  compare(0, 0, []);
  return best || null;
}
