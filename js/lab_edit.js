import { ORDER, LEVEL_HORIZON } from './data.js';
import { swapActions } from './action_bar.js';
import { PATHS, pathOf } from './paths.js';
import { compatible } from './fragments.js';
import { LAB_SPEEDS } from './lab_clock.js';
import { labBuild, captureLabBuild } from './lab_model.js';
import { LAB_MAX_IL, labItemRecipe, labSlot, labSuit } from './lab_gear.js';
import { labTarget, foesIn, labOmens } from './lab_targets.js';
import { pathSet } from './set_catalogue.js';

const bound = (n,lo,hi,current)=>Number.isFinite(n)?Math.max(lo,Math.min(hi,Math.round(n))):current;
const memoryKey = 'cirrus.lab.builds.1';
// Slot data belongs to this tab alone. Never read or write a crew store.
// Invalid or stale imports must go through all the same item and skill checks.
export function labMemories(restore) {
  const saved={};
  try {
    const source=JSON.parse(sessionStorage.getItem(memoryKey));
    for (const key of ['A','B']) {
      const raw=source?.[key];
      if (raw && typeof raw.path==='string' && raw.recipes) saved[key]=labBuild(raw,restore);
    }
  } catch { /* The browser can deny storage. In-memory slots still work. */ }
  return saved;
}
export function storeLabBuild(memories,key,build) {
  memories[key]=structuredClone(build);
  try { sessionStorage.setItem(memoryKey,JSON.stringify(memories)); }
  catch { return false; }
  return true;
}

// The Gear screen can open one slot or a whole suit in the same paused
// draft. A single piece never changes the path or rerolls the other six.
export function labFitting(build,{set,slot,mix,item}) {
  if (item && item.slot===slot && Object.hasOwn(build.recipes,slot)) {
    return {...build,recipes:{...build.recipes,[slot]:labItemRecipe(build,slot,item)}};
  }
  const suit=pathSet(set);
  if (!suit || suit.job!==build.job) return build;
  if (slot) {
    if (!suit.pieces.some(p=>p.slot===slot)) return build;
    const old=build.recipes[slot], key='set:'+suit.id;
    if (old.key===key) return build;
    const il=old.key==='empty'?build.il:old.il;
    const piece=labSlot(build,slot,{key,il}).recipe;
    return {...build,recipes:{...build.recipes,[slot]:piece}};
  }
  const {level,il,patron}=build;
  const base=build.path===suit.path ? build : labBuild({path:suit.path,level,il,patron});
  return {...base,recipes:labSuit(base,suit.id,il,mix)};
}

// Keep a separate draft for each school while the editor is open. The first
// visit borrows the sliders for level and item level, never another class's gear.
export function labDraft(initial,restore) {
  const setup=structuredClone(initial);
  const paths=new Map(), jobs=new Map();
  function replace(next) {
    const old=setup.build;
    paths.set(old.path,old);
    jobs.set(old.job,old.path);
    setup.build=next;
  }
  function select(path) {
    const {level,il,patron}=setup.build;
    if (path!==setup.build.path) replace(paths.get(path) || labBuild({path,level,il,patron},restore));
  }
  function edit(el,hero) {
    const {build:b,rules,target:t}=setup;
    const d=el.dataset, value=el.value, n=el.valueAsNumber;
    if (d.class) {
      if (d.class===b.job) return false;
      select(jobs.get(d.class) || Object.keys(PATHS[d.class])[0]);
    }
    else if (d.path) select(d.path);
    else if (d.level || el.id==='lab-level') b.level=bound(d.level?+d.level:n,1,LEVEL_HORIZON,b.level);
    else if (el.id==='lab-suggest') b.stars=null;
    else if (el.id==='lab-blank') b.stars=[];
    else if (el.id==='lab-outfit-level') {
      b.il=bound(n,1,LAB_MAX_IL,b.il);
      for (const [slot,r] of Object.entries(b.recipes)) b.recipes[slot]=labSlot(b,slot,{...r,il:b.il}).recipe;
    } else if (d.suit || d.mix || el.id==='lab-other' && value!=='choose') {
      b.recipes=labSuit(hero,d.suit || d.mix || value,b.il,!!d.mix);
    } else if (el.id==='lab-speed') {
      if (+value!==1 && LAB_SPEEDS.includes(+value)) rules.speed=+value;
      else delete rules.speed;
    } else if (d.mod) {
      if (value) b.mods[d.mod]=value;
      else delete b.mods[d.mod];
    } else if (d.position) swapActions(b,d.position,b.bar[+value]);
    else if (el.id==='lab-kit' || el.id==='lab-original') {
      b.mods=el.id==='lab-kit'?{...pathOf(hero).kit}:{};
      b.bar=[...ORDER];
    } else if (el.id==='lab-fragment') {
      const previous=b.socket?.skill;
      const fit=skill=>compatible(value,skill,hero);
      b.socket=value?{id:value,skill:previous && fit(previous)?previous:b.bar.find(fit),eclipse:false}:null;
    } else if (el.id==='lab-bind') b.socket.skill=value;
    else if (el.id==='lab-face') b.socket.eclipse=value==='dark';
    else if (d.type) t.type=d.type;
    else if (d.boss) t.boss=d.boss;
    else if (el.id==='lab-patron') b.patron=value==='stolen'?null:value;
    else if (el.id==='lab-sun') t.sun=value;
    else if (d.omen) t.manualOmens=el.checked ? [...t.manualOmens,d.omen] : t.manualOmens.filter(k=>k!==d.omen);
    else if (d.kind) t.packs[d.kind].kind=value;
    else if (d.count) {
      const row=t.packs[d.count];
      row.count=bound(n,1,20-foesIn(t)+row.count,row.count);
    } else if (d.trait) t.packs[d.trait].trait=value;
    else if (d.remove) t.packs.splice(+d.remove,1);
    else if (el.id==='lab-more') t.packs.push({kind:'votary',count:1,trait:''});
    else if (el.id==='lab-dummy') t.packs=[{kind:'dummy',count:1,trait:''}];
    else if (el.id==='lab-match') t.reference=hero.gear.sword.il;
    else if (el.id==='lab-unscale') delete t.reference;
    else if (d.target) {
      if (d.target==='tier' || d.target==='timer') t[d.target]=+value;
      else if (Number.isFinite(n)) t[d.target]=n;
    } else if (d.hit) {
      const mode=d.hit==='repeat'?el.checked:value;
      if (mode && mode!=='normal') rules[d.hit]=mode;
      else delete rules[d.hit];
    } else if ((d.rule==='coach' || d.rule==='frames') && !el.checked) delete rules[d.rule];
    else if (d.rule) rules[d.rule]=el.checked;
    else if (el.id==='lab-life') rules.life=bound(n,1,100,rules.life);
    else return false;
    setup.target=labTarget(t);
    return true;
  }
  return { setup, edit, replace };
}
// Reselecting an original skill may change the insertion order of its mod
// key. Only a value change should disable live reinforcements.
export function sameValues(a,b) {
  if (a===b) return true;
  if (!a || !b || typeof a!=='object' || typeof b!=='object' || Array.isArray(a)!==Array.isArray(b)) return false;
  const keys=Object.keys(a);
  return keys.length===Object.keys(b).length && keys.every(k=>Object.hasOwn(b,k) && sameValues(a[k],b[k]));
}
// The ordinary Gear, Skills and Stars panels edit the hero while paused.
// Check once when returning to play. Switching back before closing the
// menu changes nothing. Once resumed, keep the original build for replay.
export function reviewLabBuild(g) {
  const r=g.report, lab=r?.sandbox;
  if (!lab || !r.engaged || r.result!=='live' || lab.changedAt!=null) return;
  if (!sameValues(lab.build,captureLabBuild(lab.build,g.s))) lab.changedAt=r.seconds;
}
export function sameTrial(a,b) {
  return a.target.tier===b.target.tier && a.target.seed===b.target.seed && a.target.sun===b.target.sun &&
    a.target.reference===b.target.reference &&
    sameValues(labOmens(a.target),labOmens(b.target)) && sameValues(a.rules,b.rules) && sameValues(a.build,b.build);
}
