// Edit one section on a private copy. Only the equipment references are
// shared with the hero. Charting, refunds and skill changes stay in the draft.
import { buildAt, planBuild, snapshot, validBuild, wearingBuild } from './loadouts.js';
import { gearCheckpoint } from './inventory.js';
import { savedPath } from './paths.js';
import { savedBar } from './action_bar.js';

const parts = ['gear', 'stars', 'skills'];

export function draftSection(hero, chart, build, part, fromCurrent = false) {
  if (!validBuild(build, hero) || buildAt(hero, build.index) !== build || !parts.includes(part) ||
      (part === 'gear' && !fromCurrent)) return { reason: 'Choose a saved build and a section.' };

  const proposal = fromCurrent ? snapshot(hero, build.index, build.name) : build;
  const available = {}, fallback = [];
  for (const key of parts) {
    const plan = planBuild(hero, chart, key === part ? proposal : build, key);
    if (plan.reason && key === part) return { reason: plan.reason };
    if (plan.reason) fallback.push(key);
    available[key] = plan.change || hero;
  }
  // Even a legacy outfit with a missing piece can have its stars repaired.
  // Preview using the current hero for just the unavailable section.
  const { gear, stars, skills } = available;
  const draft = {
    ...hero, gear: { ...gear.gear }, bag: [...gear.bag], parcel: [...gear.parcel],
    talents: { ...stars.talents }, ...savedPath(hero, stars), pts: stars.pts, ...savedBar(skills), mods: { ...skills.mods },
    socket: skills.socket && { ...skills.socket }, tips: { ...hero.tips },
  };
  const intact = gearCheckpoint(hero), points = hero.pts;
  let done = false;
  const changed = () => !wearingBuild(draft, build, part);

  function save(current, conquest) {
    if (done || !intact(current) || current.pts !== points || buildAt(current, build.index) !== build) {
      return { reason: 'Your hero or saved build changed. Reopen the build to try again.' };
    }
    const choice = snapshot(draft, build.index, build.name);
    const next = { ...build };
    if (part === 'stars') Object.assign(next, { stars: choice.stars }, savedPath(hero, choice));
    if (part === 'skills') Object.assign(next, { mods: choice.mods, socket: choice.socket, ...savedBar(choice) });
    if (part === 'gear') next.gear = choice.gear;
    const check = planBuild(current, conquest, next, part);
    if (check.reason) return { reason: check.reason };
    if (part === 'stars' && check.change.pts !== draft.pts) return { reason: 'Check your star points.' };
    if (!changed()) return { reason: 'This section already matches the saved build.' };
    done = true;
    current.builds = current.builds.map(b => b === build ? next : b);
    return { build: next };
  }

  const note = fallback.length ? 'Preview uses your current ' + fallback.join(' and ') + '.' : '';
  return { draft, note, changed, save };
}
