// A build is an equipment list, never a second inventory. Forging a piece
// updates every build that wears it. The active hero owns all referenced ids.
import { SLOTS, BAG_SIZE, SKILLS, TALENTS, starNear, skillsFor } from './data.js';
import { compatible } from './fragments.js';
import { HUNT } from './hunting_skills.js';
import { PENITENT } from './penitent_skills.js';
import { pathId, savedPath, validPath } from './paths.js';
import { savedBar, validBar, sameBar } from './action_bar.js';

export const BUILD_SLOTS = 6;
export const BUILD_PARTS = { all: 'Full build', gear: 'Gear', stars: 'Stars', skills: 'Skills' };
const object = v => !!v && typeof v === 'object' && !Array.isArray(v);
const slotOK = index => Number.isInteger(index) && index >= 0 && index < BUILD_SLOTS;
export const buildAt = (hero, index) => hero.builds?.find(b => b.index === index);
export const buildName = text => Array.from(text.replace(/&/g, ' and ').replace(/[<>"\x00-\x1f]/g, '')
  .trim().replace(/\s+/g, ' ')).slice(0, 26).join('').trimEnd();
const selected = hero => Object.keys(hero.talents).filter(key => key !== 'root' && hero.talents[key]);

export function connectedStars(stars) {
  const set = new Set(stars);
  if (set.size !== stars.length || set.has('root') || stars.some(k => typeof k !== 'string' || !Object.hasOwn(TALENTS, k))) return false;
  const queue = ['root'];
  for (const k of queue) for (const next of starNear(k)) if (set.delete(next)) queue.push(next);
  return !set.size;
}

export function validBuild(b, hero) {
  const book = hero ? skillsFor(hero) : SKILLS;
  if (!object(b) || !slotOK(b.index) || typeof b.name !== 'string' || !b.name || buildName(b.name) !== b.name) return false;
  const owner = hero || { job: book === HUNT ? 'huntsman' : book === PENITENT ? 'penitent' : 'gladiator' };
  if (!validPath(b, owner) || !validBar(b)) return false;
  if (!object(b.gear) || !Object.hasOwn(b.gear, 'sword') ||
      !Object.entries(b.gear).every(([slot, id]) => Object.hasOwn(SLOTS, slot) && Number.isSafeInteger(id) && id >= 0)) return false;
  if (!Array.isArray(b.stars) || !connectedStars(b.stars) || !object(b.mods) ||
      !Object.entries(b.mods).every(([id, mod]) => Object.hasOwn(book, id) && book[id].mods.some(m => m.id === mod))) return false;
  const s = b.socket;
  return s === null || (object(s) && typeof s.id === 'string' && typeof s.skill === 'string' &&
    typeof s.eclipse === 'boolean' && compatible(s.id, s.skill, hero));
}

export function validBuilds(list, hero) {
  return Array.isArray(list) && list.length <= BUILD_SLOTS && list.every(b => validBuild(b, hero)) &&
    new Set(list.map(b => b.index)).size === list.length;
}

export function snapshot(hero, index, name) {
  const gear = Object.fromEntries(Object.entries(hero.gear).map(([slot, it]) => [slot, it.id]));
  const mods = Object.fromEntries(Object.entries(hero.mods).filter(([, value]) => value));
  return { index, name: buildName(name) || 'Build ' + (index + 1), gear, stars: selected(hero), ...savedPath(hero), ...savedBar(hero), mods,
    socket: hero.socket ? { ...hero.socket } : null };
}

// Old crews may contain two pieces in the same slot with the same id.
// Keep both pieces intact. A new preset must identify a unique outfit.
export function buildConflict(hero) {
  const spares = [...hero.bag, ...hero.parcel];
  const slot = Object.keys(hero.gear).find(slot =>
    spares.some(it => it.slot === slot && it.id === hero.gear[slot].id));
  if (!slot) return '';
  const action = slot === 'sword' ? 'Equip a different ' + SLOTS.sword.toLowerCase() : 'Change or unequip this piece';
  return `${SLOTS[slot]} · Two pieces share the same item number. ${action} before saving the build.`;
}

export function rememberBuild(hero, index, name) {
  const b = snapshot(hero, index, name);
  if (!validBuild(b, hero) || buildConflict(hero)) return false;
  hero.builds = [...(hero.builds || []).filter(q => q.index !== index), b].sort((a, b) => a.index - b.index);
  return b;
}

export function copyBuild(hero, source, index, name) {
  if (buildAt(hero, index) || !validBuild(source, hero) || buildAt(hero, source.index) !== source) return false;
  const copy = { index, name: buildName(name) || 'Build ' + (index + 1), gear: { ...source.gear },
    stars: [...source.stars], ...savedPath(hero, source), ...savedBar(source), mods: { ...source.mods }, socket: source.socket && { ...source.socket } };
  if (!validBuild(copy, hero)) return false;
  hero.builds = [...hero.builds, copy].sort((a, b) => a.index - b.index);
  return copy;
}

export function forgetBuild(hero, index) {
  if (!buildAt(hero, index)) return false;
  hero.builds = hero.builds.filter(b => b.index !== index);
  return true;
}

const includes = (part, key) => part === 'all' || part === key;
const partOK = part => typeof part === 'string' && Object.hasOwn(BUILD_PARTS, part);

export function wearingBuild(hero, build, part = 'all') {
  if (!build || !partOK(part)) return false;
  const current = snapshot(hero, build.index, build.name);
  const same = (a, b) => Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => a[k] === b[k]);
  return (!includes(part, 'gear') || same(build.gear, current.gear) && !buildConflict(hero)) &&
    (!includes(part, 'skills') || sameBar(current, build) && same(build.mods, current.mods) && same(build.socket || {}, current.socket || {})) &&
    (!includes(part, 'stars') || pathId(hero, current) === pathId(hero, build) &&
      current.stars.length === build.stars.length && current.stars.every(k => build.stars.includes(k)));
}

// A single outfit can be saved with several different charts. Only
// attribute the gear to a particular build when the choice is unambiguous.
export function buildSelection(hero) {
  const builds = hero.builds || [];
  const full = builds.find(b => wearingBuild(hero, b));
  if (full) return { index: full.index, title: full.name, label: 'Equipped' };
  const gear = builds.filter(b => wearingBuild(hero, b, 'gear'));
  if (gear.length === 1) return { index: gear[0].index, title: gear[0].name, label: 'Gear from' };
  return { index: builds[0]?.index ?? 0, title: 'Custom outfit', label: 'Equipped' };
}

function skillIssue(hero, chart, b) {
  for (const id of [...Object.keys(b.mods), b.socket?.skill].filter(Boolean)) {
    const skill = skillsFor(hero)[id];
    if (hero.lvl < skill.lvl) return skill.name + ' unlocks at level ' + skill.lvl + '.';
  }
  if (b.socket && (!chart.fragments.includes(b.socket.id) || (b.socket.eclipse && !chart.eclipses.includes(b.socket.id)))) {
    return 'Unlock the saved fragment face first.';
  }
}

// Only resolve the selected sections. A missing ring should never prevent
// trying out a saved path through the star chart.
export function planBuild(hero, chart, b, part = 'all') {
  if (!validBuild(b, hero) || !partOK(part)) return { reason: 'Choose a saved build.' };
  const change = { gear: hero.gear, bag: hero.bag, parcel: hero.parcel, pts: hero.pts,
    talents: hero.talents, ...savedPath(hero), ...savedBar(hero), mods: hero.mods, socket: hero.socket };
  if (includes(part, 'stars')) {
    Object.assign(change, savedPath(hero, b));
    change.pts += selected(hero).length - b.stars.length;
    if (change.pts < 0) return { reason: 'Needs ' + (-change.pts) + ' more star points.' };
    change.talents = { root: 1 };
    for (const k of b.stars) change.talents[k] = 1;
  }
  if (includes(part, 'skills')) {
    const reason = skillIssue(hero, chart, b);
    if (reason) return { reason };
    Object.assign(change, savedBar(b));
    change.mods = { ...b.mods };
    change.socket = b.socket ? { ...b.socket } : null;
  }
  if (!includes(part, 'gear')) return { overflow: 0, change };
  const all = [...Object.values(hero.gear), ...hero.bag, ...hero.parcel];
  const gear = {};
  for (const [slot, id] of Object.entries(b.gear)) {
    const matches = all.filter(it => it.slot === slot && it.id === id);
    if (!matches.length) return { reason: `${SLOTS[slot]} unavailable. Choose a replacement in Edit gear.` };
    if (matches.length > 1) return { reason: `${SLOTS[slot]} · Two pieces share the saved item number. Choose a replacement in Edit gear.` };
    gear[slot] = matches[0];
  }
  const left = it => it !== gear[it.slot];
  const bag = hero.bag.filter(left);
  const parcel = hero.parcel.filter(left);
  const before = parcel.length;
  for (const it of Object.values(hero.gear).filter(left)) (bag.length < BAG_SIZE ? bag : parcel).push(it);
  return { overflow: parcel.length - before, change: { ...change, gear, bag, parcel } };
}

// Leap has separate cooldown and charge timers. Crossing between the two
// must carry over a spent Leap, including a switch through the Skills tab.
export function syncLeap(p, before, after, interval) {
  if (!p || (before === 'twice') === (after === 'twice')) return;
  if (before === 'twice') {
    p.cds.leap = p.leaps > 0 ? 0 : Math.max(0, interval - (p.leapT || 0));
  } else if (p.cds.leap > 0) {
    p.leaps = 0;
    p.leapT = Math.max(0, interval - p.cds.leap);
  } else {
    p.leaps = Math.max(1, p.leaps);
  }
}

export function applyBuild(hero, chart, index, part = 'all') {
  const plan = planBuild(hero, chart, buildAt(hero, index), part);
  if (!plan.change) return plan;
  Object.assign(hero, plan.change);
  if (includes(part, 'gear')) for (const it of Object.values(hero.gear)) delete it.fresh;
  return plan;
}
