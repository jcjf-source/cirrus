// Only recipes, node ids and bounded numbers cross the sandbox boundary.
// Materialise a fresh class-correct loadout when the trial actually starts.
import * as D from './data.js';
import { pathId, pathOf, jobForPath, savedPath } from './paths.js';
import { pathSet, pathSetsFor, wornCount } from './set_catalogue.js';
import { barFor, validBar } from './action_bar.js';
import { suggestedRoute, purchaseOrder } from './star_guides.js';
import { compatible } from './fragments.js';
import { labGear, labSlot, labRecipes, labSuit, LAB_MAX_IL } from './lab_gear.js';
import { labTarget, labTargetKey, labPatronName, LAB_TIER } from './lab_targets.js';
import { PATRONS } from './roster.js';
import { hitRules,hitRuleKey } from './lab_hits.js';
import { clockRules } from './lab_clock.js';

const integer = (x,hi,fallback) => Number.isFinite(x) ? Math.max(1,Math.min(Math.round(x),hi)) : fallback;
const own = (obj,key) => obj && Object.hasOwn(obj,key) ? obj[key] : undefined;
const pathHero = path => {
  const hero = { job:jobForPath(path) };
  Object.assign(hero, savedPath(hero,{ path, huntPath:path }));
  return hero;
};

// A star preview can be for any of the three classes. The active skill
// and item books must be restored before the next live HUD frame.
export function inLabBook(hero, restore, fn) {
  if (D.skillsFor(hero) === D.SKILLS) return fn();
  D.selectClass(hero);
  try { return fn(); }
  finally { D.selectClass(restore); }
}
export function labBuild(raw, restore) {
  const path = typeof raw?.path === 'string' && jobForPath(raw.path) ? raw.path : 'castellan';
  const h = pathHero(path), job = h.job, kit = pathOf(h).kit;
  const level = integer(raw?.level,D.LEVEL_HORIZON,D.LEVEL_CAP);
  const il = integer(raw?.il,LAB_MAX_IL,D.itemLevel(8,level));
  const stars = Array.isArray(raw?.stars)
    ? purchaseOrder(Object.fromEntries(raw.stars.slice(0,D.LEVEL_HORIZON).filter(k=>typeof k==='string').map(k=>[k,1]))) : null;
  const mods = {}, skills = D.skillsFor(h);
  for (const id of D.ORDER) {
    const mod = own(raw?.mods || kit,id);
    if (skills[id].mods.some(m=>m.id===mod)) mods[id] = mod;
  }
  const gem = raw?.socket;
  const socket = typeof gem?.id==='string' && typeof gem.skill==='string' && compatible(gem.id,gem.skill,h)
    ? { id:gem.id, skill:gem.skill, eclipse:gem.eclipse===true } : null;
  const bar = raw?.bar && validBar(raw) ? [...raw.bar] : [...D.ORDER];
  const recipes = {};
  const gear = raw?.recipes || labSuit(h,pathSetsFor(h).find(s=>s.path===path).id,il);
  for (const k of Object.keys(D.SLOTS)) recipes[k] = labSlot(h,k,own(gear,k)).recipe;
  const patron=typeof raw?.patron==='string' && raw.patron!=='stolen' && Object.hasOwn(PATRONS,raw.patron) ? raw.patron : null;
  return { job, path, level, il, stars, mods, socket, bar, recipes, patron };
}
export function labRules(raw) {
  return { safe:raw?.safe!==false, full:raw?.full!==false, infinite:raw?.infinite===true,
    haste:raw?.haste===true, wide:raw?.wide===true, life:integer(raw?.life,100,100), ...hitRules(raw), ...clockRules(raw), ...(raw?.coach===true?{coach:true}:{}) };
}
export function labSetup(raw,restore) {
  return { build:labBuild(raw?.build,restore), target:labTarget(raw?.target), rules:labRules(raw?.rules) };
}
export function labSheet(build, restore) {
  const h=pathHero(build.path);
  return inLabBook(h,restore,()=>{
    const lvl = build.level, stars = (build.stars || suggestedRoute(build.path)).slice(0,lvl);
    const talents = Object.fromEntries(['root',...stars].map(k=>[k,1]));
    const mods = Object.fromEntries(Object.entries(build.mods).filter(([id])=>D.SKILLS[id].lvl<=lvl));
    const socket = build.socket && D.SKILLS[build.socket.skill].lvl<=lvl ? {...build.socket} : null;
    const gear = labGear(h,build.recipes);
    Object.assign(h,{lvl,gear,bar:[...build.bar],talents,pts:lvl-stars.length,mods,socket,patron:build.patron});
    return { hero:h, stats:D.statsOf(gear,talents,lvl,h) };
  });
}
// Some shared suits fit in the three remaining slots. Name both completed
// sets in the same order as the portrait's choice of regalia.
function completeOutfits(build) {
  const gear=labGear(build,build.recipes), visible=D.heroLook(gear).set;
  return D.setsFor(build).filter(s=>wornCount(gear,s)===s.pieces.length)
    .sort((a,b)=>Number(b.id===visible)-Number(a.id===visible));
}
export const labOutfit=build=>completeOutfits(build)[0];
export function labTitle(build) {
  const outfits=completeOutfits(build).map(s=>s.name).join(' + ');
  const patron=build.patron?' · '+labPatronName(build.patron):'';
  const counts=new Map();
  for (const {key} of Object.values(build.recipes)) {
    if (key.startsWith('set:')) counts.set(key,(counts.get(key) || 0)+1);
  }
  const mix=[...counts.values()].filter(n=>n>=2).sort((a,b)=>b-a);
  const badge=mix.length>1?mix.join(' + ')+' / ':'';
  return pathOf(pathHero(build.path)).name + ' · ' + badge + (outfits || 'Custom gear') + patron;
}

export function initialLab(params, live) {
  const suit=pathSet(params.get('set'));
  const id=suit?.path || params.get('path');
  const path=jobForPath(id) ? id : pathId(live);
  const h=pathHero(path);
  const level=integer(Number(params.get('level') || '40'),D.LEVEL_HORIZON,40);
  const il=integer(Number(params.get('il') || D.itemLevel(8,level)),LAB_MAX_IL,23);
  const recipes=suit && labSuit(h,suit.id,il,params.get('mix')==='1');
  const target=labTarget({ type:'empty',tier:LAB_TIER });
  const build=labBuild({ path,level,il,recipes },live);
  return { build,target,rules:labRules() };
}
export function labKey({target,rules}) {
  return labTargetKey(target) + '.' + [rules.life, +rules.full, +rules.infinite, +rules.haste].join('.')+hitRuleKey(rules) +
    (rules.speed?'.speed'+rules.speed*100:'') + (rules.frames?'.frames':'');
}

// Native gear, skills and chart panels remain available between tests.
// Honor edits made there. Retain the exact editor percentages while their
// rounded numbers are unchanged, and retain stars above the current level.
export function captureLabBuild(source,h) {
  const build=structuredClone(source);
  const {hero:applied}=labSheet(build,h);
  if (JSON.stringify(applied.gear)!==JSON.stringify(h.gear)) build.recipes=labRecipes(h,h.gear,build.recipes);
  // The native path picker preserves the chart. A null route would
  // silently replace it with the newly selected path's recommendations.
  if (build.stars===null && build.path!==pathId(h) ||
      JSON.stringify(applied.talents)!==JSON.stringify(h.talents)) build.stars=purchaseOrder(h.talents);
  for (const k of D.ORDER) if (applied.mods[k]!==h.mods[k]) {
    if (h.mods[k]) build.mods[k]=h.mods[k];
    else delete build.mods[k];
  }
  if (JSON.stringify(applied.socket)!==JSON.stringify(h.socket)) build.socket=h.socket && {...h.socket};
  build.path=pathId(h);
  build.level=h.lvl;
  build.patron=h.patron;
  build.bar=[...barFor(h)];
  return labBuild(build,h);
}
export function captureLab(g) {
  const {build,rules,target}=g.practice.lab;
  return {build:captureLabBuild(build,g.s),target:labTarget(target),rules:labRules({...rules,wide:!!g.practice.wide})};
}
