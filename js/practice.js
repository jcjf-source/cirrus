// A throwaway crew. The selected boss can be previewed even if the real crew has never met it.
import { SLOTS, SETS, makeItem, itemLevel } from './items.js';
import { NODES, voyage } from './atlas.js';
import { FRAGMENTS } from './fragments.js';
import { newAccount } from './saves.js';

export function practiceCrew(target) {
  const account = newAccount(), { chart, heroes: [hero] } = account;
  chart.records = Object.fromEntries(Object.keys(NODES).map((id) => [id, 1]));
  chart.fragments = Object.keys(FRAGMENTS);
  chart.eclipses = [...chart.fragments];
  Object.assign(hero, { lvl: 8, pts: 8, best: 12, shards: 5000 });
  const preview = Object.values(NODES).find((n) => n.boss === target);
  if (preview) Object.assign(hero, voyage(chart, hero, preview, 0, false), { first: false });
  return { account, preview, kit: 'rare', safe: false };
}

// Only run on departure. Picking "Keep gear" lets a tester use their own drops and upgrades.
export function practiceKit(hero, kit) {
  if (!kit) return;
  const set = SETS.find((s) => s.id === kit);
  const level = itemLevel(hero.tier, hero.lvl);
  for (const slot of Object.keys(SLOTS)) {
    const piece = set?.pieces.find((p) => p.slot === slot);
    hero.gear[slot] = makeItem(level, 2, slot, null, piece);
  }
}
