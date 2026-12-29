// Practice, the chart's suggestions and the long-range planner share the
// same routes. The first eight purchases are deliberate, one at a time.
// Further out, visit the selected landmarks in order. A shortcut must
// never buy an unlisted trade-off on the way to a different destination.
import { TALENTS, starArm, starNear, starPath } from './stars.js';
import { LEVEL_CAP, LEVEL_HORIZON } from './data.js';
import { pathId, validPath } from './paths.js';

const guides = {
  castellan: {
    start: 'c1 c3 c5 c6 c8 d1 d2 d7', goals: 'cC wC tK t11 d9 c10 pK c27 w29 c41 d41 c29 t41 d27 w45 e29',
    arms: 'cwdtbe', note: 'Keep a dodge in reserve after a shockwave. Brace through a blow on your third swing, then release on gold to spend both seals.',
  },
  bloodletter: {
    start: 'b1 b2 b3 b8 b9 t1 t3 t5', goals: 'tC bK2 b11 wC t11 b27 t29 b41 t43 w29 b45 e29 d41 c29',
    arms: 'btwecd', note: 'Open a bleed with a harvest. Cut a wave through the survivors, then spend their wounds with Severance.',
  },
  revenant: {
    start: 'd1 d2 d4 dK2 t1 t3 t5 tK', goals: 'dC eC t7 d7 e11 cK d41 t27 d43 e45 t41 c43 c45 t29',
    arms: 'dtecbw', note: 'Keep a dodge ready to leave a shade. Leap through its target and cut back through both falling swords.',
  },
  gaoler: {
    start: 'c1 c3 c5 c6 c11 hK t1 t3 t5 tK e1 e2', goals: 'bC cK eC bK2 t11 w6 b43 b27 c43 t41 e43 b45 c29 w29',
    arms: 'bcetwd', note: 'Keep five arrows planted. The narrow trap hits twice as hard when the chains drag the pack across it.',
  },
  marksman: {
    start: 't1 t2 t4 t7 pK c1 c3 c8 c5 c6 e1 e2', goals: 'wC cC t11 cK e7 e6 t9 c45 t29 c29 w43 e45 d41 t41',
    arms: 'ctwedb', note: 'Recall after two shots to clear the field. Release the third on gold and call that single arrow back through the mark.',
  },
  falconer: {
    start: 'e1 e3 e5 e2 e4 t1 t2 t4 e6 eK w1 w2', goals: 'dC tC tK d6 c3 e7 d43 t43 e43 w41 d27 t41 w43',
    arms: 'tdewcb', note: 'Plant three points before stepping across the flock. The bolts converge on landing and the pins stay for Recall.',
  },
  cantor: {
    start: 'd1 d2 d4 dK c1 c3 c5 c6', goals: 'tC cC tK t11 e5 e7 w9 t43 c43 w41 t29 c27 e43 d45',
    arms: 'tcwedb', note: 'Spend several souls together to call the choir. Step across the last blast before summoning a shade at your feet.',
  },
  martyr: {
    start: 'w1 w2 w3 w6 w8 e1 e3 e5', goals: 'wC dC wK dK2 b9 cK c3 c43 b27 d45 w43 e41 d27 w41',
    arms: 'wdcbte', note: 'Turn ivory souls red for a burst of damage. Save a fresh ivory soul for Absolution and aim a charged swing at your relic.',
  },
  inquisitor: {
    start: 'b1 b2 b3 b6 c1 c3 c5 c8', goals: 'bC eC pK w6 e7 cK t11 b43 e43 c45 t29 b45 e29 c43',
    arms: 'becwtd', note: 'Make the most of a short curse. Send peals straight to the witness, then ring the bell before the four seconds run out.',
  },
};

const routes = new Map();
export const guideNote = hero => guides[pathId(hero)].note;
export const pinnedRoute = hero => hero.starPlans?.[pathId(hero)];
export function suggestedRoute(id) {
  if (routes.has(id)) return routes.get(id);
  const { start, goals, arms } = guides[id];
  const route = start.split(' ');
  const lit = Object.fromEntries(['root', ...route].map(k => [k, 1]));
  const visit = goal => {
    for (const k of starPath(lit, goal, true)) {
      lit[k] = 1;
      route.push(k);
    }
  };
  for (const k of goals.split(' ')) visit(k);
  // Work outwards across the preferred arms. Keep choices at 200 by
  // favouring a different set of three complete circuits on each path.
  for (const arm of arms) {
    for (const [k, n] of Object.entries(TALENTS)) {
      if (lit[k] || n.key || n.crown || starArm(k) !== arm) continue;
      visit(k);
      if (route.length >= LEVEL_HORIZON) break;
    }
    if (route.length >= LEVEL_HORIZON) break;
  }
  const list = Object.freeze(route.slice(0, LEVEL_HORIZON));
  routes.set(id, list);
  return list;
}

// Refund and trade can leave the same connected graph in a different
// insertion order. Restore a legal purchase sequence for every prefix.
export function purchaseOrder(talents) {
  const pending = new Set(Object.keys(talents).filter(k => k !== 'root'));
  const seen = new Set(['root']);
  while (pending.size) {
    const size = pending.size;
    for (const k of pending) {
      if (!starNear(k).some(n => seen.has(n))) continue;
      seen.add(k);
      pending.delete(k);
    }
    if (pending.size === size) return null;
  }
  seen.delete('root');
  return [...seen];
}

export function chartDraft(hero, level, saved = pinnedRoute(hero)) {
  if (level !== LEVEL_CAP && level !== LEVEL_HORIZON) return null;
  const list = (saved?.stars || purchaseOrder(hero.talents)).slice(0, level);
  // Copy the kit once. No mutable part of the preview is a live object.
  return { ...structuredClone(hero), lvl: level, xp: 0, pts: level - list.length,
    talents: Object.fromEntries(['root', ...list].map(k => [k, 1])) };
}
export function pinRoute(hero, draft) {
  if (hero.job !== draft.job || !validPath(draft, hero) || ![LEVEL_CAP, LEVEL_HORIZON].includes(draft.lvl)) return false;
  if (!Number.isInteger(draft.pts) || !draft.talents?.root || !Object.values(draft.talents).every(n => n === 1 || n === true)) return false;
  const stars = purchaseOrder(draft.talents);
  if (!stars?.length || stars.length > draft.lvl || stars.length + draft.pts !== draft.lvl) return false;
  (hero.starPlans ??= {})[pathId(draft)] = { level: draft.lvl, stars };
  return true;
}
