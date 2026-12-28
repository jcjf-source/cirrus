// Offer up to three ideas with evidence from a single attempt. Specific
// interactions come before general damage shares. We never estimate a win,
// a prevented death or a damage gain from replaying a different build.
import { SKILLS } from './data.js';
import { starPath } from './stars.js';
import { starRows } from './star_record.js';

export function suggestStars(hero, r) {
  if (!r) return [];
  const picks = [], used = starRows(r), seen = r.keystones?.observed;
  if (!seen) return picks;
  function offer(k, why) {
    if (picks.length === 3 || used[k] || hero.talents[k]) return;
    picks.push({ k, why, cost: starPath(hero.talents, k).length });
  }
  if (seen.hooks && hero.lvl >= SKILLS.chain.lvl) offer('bK2', seen.hooks === 1
    ? 'You hooked a bleeding enemy with a tick left to spend.'
    : 'Black Chain caught enemies with unspent bleeds ' + seen.hooks + ' times.');
  if (r.perfects >= 2 && r.perfects * 2 >= r.dodges)
    offer('dK2', r.perfects + ' of your ' + r.dodges + ' dodges were perfect.');
  if (seen.nightSpend >= 10 && hero.lvl >= SKILLS.night.lvl)
    offer('eK2', 'While Nightfall recharged, your other skills cost the equivalent of ' + Math.round(seen.nightSpend) + ' Umbra.');
  const heavy = r.outgoing?.heavy;
  if (r.slams >= 2 && heavy?.hits >= 2)
    offer('pK', 'Your third swings dealt ' + Math.round(heavy.damage).toLocaleString('en-GB') + ' damage across ' + heavy.hits + ' hits.');
  if (seen.flasks) offer('wK2', 'You used a flask with room for all five seconds of Roar.');
  if (r.result === 'clear' && !r.safe && !r.fellOnClear && r.court?.seconds >= 5 && !r.court.taken && r.bossDamage > 0)
    offer('dK', 'You cleared the court without losing life to hits.');
  if (r.hits >= 4 && r.damage > 0) {
    const share = (k, part, minimum, action) => {
      if (part >= r.damage * minimum) offer(k, Math.round(part * 100 / r.damage) + '% of your damage ' + action);
    };
    share('wK', seen.roar, 0.5, 'landed during Roar.');
    share('eK', seen.low, 0.25, 'landed while you were below 60% life.');
    share('bK', seen.skills, 0.5, 'came from skills.');
    share('cK', seen.finish, 0.25, 'hit enemies already below 40% life.');
  }
  if (seen.ordinary >= 2) offer('hK', 'You took damage from ' + seen.ordinary + ' ordinary hits.');
  if (r.dodges >= 3 && r.perfects * 2 < r.dodges)
    offer('tK', 'You dodged ' + r.dodges + ' times. A second charge can cover an early roll.');
  return picks;
}

export function recentSuggestions(hero, reports) {
  const latest = reports.find(r => r.result !== 'live' && r.engaged);
  return suggestStars(hero, latest);
}
