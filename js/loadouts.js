// A build is an equipment list, never a second inventory. Forging a piece
// updates every build that wears it. The active hero owns all referenced ids.
import { SLOTS, BAG_SIZE, SKILLS, TALENTS, starNear } from './data.js';
import { compatible } from './fragments.js';

export const BUILD_SLOTS = 3;
const object = v => !!v && typeof v === 'object' && !Array.isArray(v);
const slotOK = index => Number.isInteger(index) && index >= 0 && index < BUILD_SLOTS;
export const buildAt = (hero, index) => hero.builds?.find(b => b.index === index);
export const buildName = text => Array.from(text.replace(/&/g, ' and ').replace(/[<>"\x00-\x1f]/g, '')
  .trim().replace(/\s+/g, ' ')).slice(0, 26).join('').trimEnd();
const selected = hero => Object.keys(hero.talents).filter(key => key !== 'root' && hero.talents[key]);

function connected(stars) {
  const set = new Set(stars);
  if (set.size !== stars.length || set.has('root') || stars.some(k => typeof k !== 'string' || !Object.hasOwn(TALENTS, k))) return false;
  const queue = ['root'];
  for (const k of queue) for (const next of starNear(k)) if (set.delete(next)) queue.push(next);
  return !set.size;
}

export function validBuild(b) {
  if (!object(b) || !slotOK(b.index) || typeof b.name !== 'string' || !b.name || buildName(b.name) !== b.name) return false;
  if (!object(b.gear) || !Object.hasOwn(b.gear, 'sword') ||
      !Object.entries(b.gear).every(([slot, id]) => Object.hasOwn(SLOTS, slot) && Number.isSafeInteger(id) && id >= 0)) return false;
  if (!Array.isArray(b.stars) || !connected(b.stars) || !object(b.mods) ||
      !Object.entries(b.mods).every(([id, mod]) => Object.hasOwn(SKILLS, id) && SKILLS[id].mods.some(m => m.id === mod))) return false;
  const s = b.socket;
  return s === null || (object(s) && typeof s.id === 'string' && typeof s.skill === 'string' &&
    typeof s.eclipse === 'boolean' && compatible(s.id, s.skill));
}

export function validBuilds(list) {
  return Array.isArray(list) && list.length <= BUILD_SLOTS && list.every(validBuild) &&
    new Set(list.map(b => b.index)).size === list.length;
}

export function snapshot(hero, index, name) {
  const gear = Object.fromEntries(Object.entries(hero.gear).map(([slot, it]) => [slot, it.id]));
  const mods = Object.fromEntries(Object.entries(hero.mods).filter(([, value]) => value));
  return { index, name: buildName(name) || 'Build ' + (index + 1), gear, stars: selected(hero), mods,
    socket: hero.socket ? { ...hero.socket } : null };
}

// Old crews may contain two pieces in the same slot with the same id.
// Keep both pieces intact. A new preset must identify a unique outfit.
export function buildConflict(hero) {
  const spares = [...hero.bag, ...hero.parcel];
  const slot = Object.keys(hero.gear).find(slot =>
    spares.some(it => it.slot === slot && it.id === hero.gear[slot].id));
  if (!slot) return '';
  const action = slot === 'sword' ? 'Equip a different greatsword' : 'Change or unequip this piece';
  return `${SLOTS[slot]} · Two pieces share the same item number. ${action} before saving the build.`;
}

export function rememberBuild(hero, index, name) {
  const b = snapshot(hero, index, name);
  if (!validBuild(b) || buildConflict(hero)) return false;
  hero.builds = [...(hero.builds || []).filter(q => q.index !== index), b].sort((a, b) => a.index - b.index);
  return b;
}

export function forgetBuild(hero, index) {
  if (!buildAt(hero, index)) return false;
  hero.builds = hero.builds.filter(b => b.index !== index);
  return true;
}

export function wearingBuild(hero, build) {
  if (!build || buildConflict(hero)) return false;
  const current = snapshot(hero, build.index, build.name);
  const same = (a, b) => Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => a[k] === b[k]);
  return same(build.gear, current.gear) && same(build.mods, current.mods) &&
    same(build.socket || {}, current.socket || {}) && current.stars.length === build.stars.length &&
    current.stars.every(k => build.stars.includes(k));
}

// Resolve everything before moving anything. Missing or ambiguous items make
// only this preset unavailable. They must never strand the rest of a crew.
export function planBuild(hero, chart, b) {
  if (!validBuild(b)) return { reason: 'Choose a saved build.' };
  const pts = hero.pts + selected(hero).length - b.stars.length;
  if (pts < 0) return { reason: 'Needs ' + (-pts) + ' more star points.' };
  for (const id of [...Object.keys(b.mods), b.socket?.skill].filter(Boolean)) {
    if (hero.lvl < SKILLS[id].lvl) return { reason: SKILLS[id].name + ' unlocks at level ' + SKILLS[id].lvl + '.' };
  }
  if (b.socket && (!chart.fragments.includes(b.socket.id) || (b.socket.eclipse && !chart.eclipses.includes(b.socket.id)))) {
    return { reason: 'Unlock the saved fragment face first.' };
  }
  const all = [...Object.values(hero.gear), ...hero.bag, ...hero.parcel];
  const gear = {};
  for (const [slot, id] of Object.entries(b.gear)) {
    const matches = all.filter(it => it.slot === slot && it.id === id);
    if (!matches.length) return { reason: `${SLOTS[slot]} unavailable. Save a replacement build.` };
    if (matches.length > 1) return { reason: `${SLOTS[slot]} · Two pieces share the saved item number. Choose different gear and replace this build.` };
    gear[slot] = matches[0];
  }
  const left = it => it !== gear[it.slot];
  const bag = hero.bag.filter(left);
  const parcel = hero.parcel.filter(left);
  const before = parcel.length;
  for (const it of Object.values(hero.gear).filter(left)) (bag.length < BAG_SIZE ? bag : parcel).push(it);
  const talents = { root: 1 };
  for (const k of b.stars) talents[k] = 1;
  return { overflow: parcel.length - before, change: { gear, bag, parcel, pts, talents,
    mods: { ...b.mods }, socket: b.socket ? { ...b.socket } : null } };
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

export function applyBuild(hero, chart, index) {
  const plan = planBuild(hero, chart, buildAt(hero, index));
  if (!plan.change) return plan;
  Object.assign(hero, plan.change);
  for (const it of Object.values(hero.gear)) delete it.fresh;
  return plan;
}
