// A portable setup contains recipes only. Keep the character name, item IDs,
// inventory, progress, storage keys and even the site's existing URL parameters
// out of both the file and the link. The fragment stays in the browser.
import { barFor } from './action_bar.js';
import { itemsFor } from './items.js';
import { pathId } from './paths.js';
import { purchaseOrder } from './star_guides.js';
import { labRecipes } from './lab_gear.js';
import { labSetup } from './lab_model.js';
import { sameValues } from './lab_edit.js';
import { labTarget, LAB_BOSSES, LAB_ENEMIES } from './lab_targets.js';

const FORMAT='cirrus-sandbox-v1';
export const LAB_FILE_LIMIT=512*1024;

export function fromCharacter(hero) {
  const {lvl,gear,talents,mods,socket,tier}=hero;
  return labSetup({
    build:{ path:pathId(hero), level:lvl, il:gear.sword.il, stars:purchaseOrder(talents),
      bar:barFor(hero), mods:mods || {}, socket, patron:hero.patron, recipes:labRecipes(hero,gear) },
    target:{type:'pack',tier}
  },hero);
}

export function setupFile(trial) {
  return JSON.stringify({format:FORMAT,setup:labSetup(trial)},null,2);
}

// Distinguish a folder of exports without exposing any character or
// account names. Only canonical game IDs and levels reach the filename.
export function setupName(trial) {
  const {build,target,rules}=labSetup(trial);
  const sets=new Map();
  for (const {key} of Object.values(build.recipes)) {
    if (!key.startsWith('set:')) continue;
    const id=key.slice(4);
    sets.set(id,(sets.get(id) || 0)+1);
  }
  const outfit=[...sets].sort((a,b)=>b[1]-a[1]).map(([id,n])=>id+n);
  const opponent=target.type==='boss' ? target.boss : target.type==='empty' ? 'empty' :
    target.packs.length>1 ? 'pack' : target.packs[0].kind;
  return ['cirrus',build.path,...outfit,'lv'+build.level,'il'+build.il,opponent,
    rules.coach?'practice':''].filter(Boolean).join('-')+'.json';
}

export function setupLink(trial,href) {
  const setup=labSetup(trial), url=new URL(href);
  url.username='';
  url.password='';
  const {level,il,path}=setup.build;
  url.search=new URLSearchParams({dev:'lab',path,level,il});
  url.hash='setup='+encodeURIComponent(JSON.stringify({format:FORMAT,setup}));
  return url;
}

// Reject partial setups and obsolete powers instead of silently replacing
// them with a default build. A report may contain other run statistics.
// Select only the recipe for a fresh attempt, never health or cooldowns
// carried over from a live fight.
export function readSetup(text) {
  if (typeof text!=='string' || text.length>LAB_FILE_LIMIT) return;
  try {
    const file=JSON.parse(text);
    const raw=file?.format===FORMAT ? file.setup :
      file?.format==='cirrus-report-v1' ? file.attempt?.sandbox :
      file?.format==='cirrus-reports-v1' && Array.isArray(file.attempts) ? file.attempts.find(r=>r?.sandbox)?.sandbox : null;
    if (!raw?.build || !raw.target || !raw.rules) return;
    const setup=labSetup(raw);
    if (!sameValues(setup,{build:raw.build,target:raw.target,rules:raw.rules})) return;
    return {setup,added:!!raw.added,...(Number.isFinite(raw.changedAt)?{mixed:true}:{})};
  } catch { return; }
}

// Links prepare an editable proposal. Nothing spawns until the player
// accepts it. An empty court saved on purpose must stay empty on load.
export function linkedSetup(location,current) {
  const params=new URLSearchParams(location.search), hash=location.hash;
  if (hash?.startsWith('#setup=')) {
    const imported=hash.length<=LAB_FILE_LIMIT && readSetup(new URLSearchParams(hash.slice(1)).get('setup'));
    if (!imported) return {note:'Invalid setup link. Showing defaults.'};
    const slots=itemsFor(imported.setup.build).SLOTS;
    const corrected=(params.get('adjusted') || '').split(',');
    const names=Object.keys(slots).filter(k=>corrected.includes(k)).map(k=>slots[k]);
    const note=names.length ? 'Adjusted to legal rolls · '+names.join(', ') :
      params.get('copy')==='1' ? 'Copied hero · Crew unchanged' : 'Loaded setup from link';
    return {...imported,note};
  }
  const boss=params.get('boss'), enemy=params.get('enemy');
  const target={...current.target};
  if (LAB_BOSSES.some(b=>b.id===boss)) Object.assign(target,{type:'boss',boss,bossHp:Number(params.get('hp')||1)});
  else if (LAB_ENEMIES.some(e=>e.id===enemy)) Object.assign(target,{
    type:'pack', packs:[{kind:enemy,count:Number(params.get('count')||1),trait:params.get('trait')}],
    distance:Number(params.get('distance')||6), timer:Number(params.get('timer')), hp:Number(params.get('hp')||1)
  });
  else return;
  if (params.has('ref')) target.reference=Number(params.get('ref'));
  if (params.has('tier')) target.tier=Number(params.get('tier'))-1;
  return {setup:{...current,target:labTarget(target)}};
}
