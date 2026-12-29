// Practice keeps one session hero per class. The encounter, its callbacks,
// boss films, buffs, hit lists and pending attacks are rebuilt for each run.
import { ORDER, selectClass } from './data.js';
import { fresh } from './saves.js';
import { dressTrials } from './trials.js';
import { SOUL_LIMIT } from './penitent_skills.js';
import { NODES } from './atlas.js';
import { startReport } from './combat_report.js';
import { labHits } from './lab_hits.js';
import { startLabClock } from './lab_clock.js';
import { labKey, labSetup, labSheet, labTitle, captureLab } from './lab_model.js';
import { addLabEnemies, dummyCourt, labDuration, labOccupancy, labScale, labTarget, labTargetName, labTargetKey, labVoyage, warmLab } from './lab_targets.js';

export function nameLabReport(g) {
  const lab=g.practice.lab, r=g.report;
  r.drill=labKey(lab);
  r.site=labTargetName(lab.target);
  // Starting conditions are immutable. A setup can be reloaded from an
  // attempt even if A and B have since been overwritten. No live item IDs.
  const {p,st}=g;
  r.sandbox={ ...captureLab(g), sheetDps:Math.round(st.dps),
    start:{ life:p.hp, max:st.life, umbra:p.um, souls:g.bell?.count || 0, cooldowns:{...p.cds} } };
}
// Stalls must not inflate encounter times or reduce reported DPS. Only
// count the simulation budget before hit-stop. Frame statistics retain
// the actual wall-clock duration. Dummy-only sessions start on first hit.
export function labElapsed(r, frame) {
  if (r.sandbox.added || !dummyCourt(r.sandbox.target)) return frame;
  if (!r.hits) return 0;
  const timer=labDuration(r.sandbox.target);
  return timer ? Math.max(0,Math.min(frame,timer-r.seconds)) : frame;
}
export function finishLabTimer(g) {
  const r=g.report, timer=labDuration(r.sandbox.target);
  if (!timer || r.sandbox.added || r.seconds+1e-8<timer || r.result!=='live') return;
  r.seconds=timer;
  r.stop('clear',g.s);
  g.objective.labClear=true;
  g.objective.caption=timer+'s complete';
  g.ui.banner(g.objective.caption,Math.round(r.damage/timer).toLocaleString('en-GB')+' DPS · Open Report for details','drill');
}
export function chargeLab(g, start=false) {
  const { p, bell }=g, rules=g.practice.lab.rules;
  if (!p || p.dead) return;
  if (start) {
    p.hp=Math.max(1,Math.round(g.st.life*rules.life/100));
    p.inv=0;
  }
  if (start && rules.full || rules.infinite) {
    p.um=100;
    if (bell && bell.count<SOUL_LIMIT) {
      bell.earned=SOUL_LIMIT-bell.red;
      bell.beats=0;
      bell.sync();
    }
  }
  if (rules.haste) {
    for (const slot of ORDER) p.cds[slot]=0;
    p.leaps=2;
    p.dodges=2;
    p.dodgeT=p.leapT=0;
  }
}

// Enter only after scenery and models have loaded. Failure to prepare a
// destination leaves both the running trial and its class book intact.
export function installLab(g, setup, voyage) {
  if (!g.dev || !g.practice?.lab) return false;
  const {build,rules}=setup;
  const {hero,stats}=labSheet(build,g.s);
  if (g.report?.result==='live') g.report.stop('left',g.s);
  g.report=null;
  g.ui?.drop?.();
  const switchJob=hero.job!==g.s.job;
  const heroes=g.account.heroes;
  let next=heroes.find(s=>s.job===hero.job);
  if (!next) {
    next=fresh(hero.job);
    next.best=12;
    next.shards=5000;
    heroes.push(next);
  }
  g.quiver?.clear();
  g.bell?.clear();
  const old=g.s.job;
  Object.assign(next,hero,{ xp:0, bag:[], parcel:[], builds:[] });
  g.account.active=heroes.indexOf(next);
  g.s=next;
  g.st=stats;
  startLabClock(g,rules);
  g.labHits=labHits(setup);
  g.labScale=labScale(setup.target);
  selectClass(g.s);
  dressTrials(g.s.job);
  Object.assign(g.practice,{ lab:setup, preview:NODES[voyage.node], kit:'', level:hero.lvl, safe:rules.safe,
    wide:rules.wide, trialName:labTitle(build), drill:null });
  if (switchJob) g.changeLabRig(old);
  g.ui?.labRefresh?.();
  return true;
}

export async function runLab(g, raw) {
  if (!g.dev || !g.practice?.lab || g.leaving || g.settingUpLab) return false;
  g.settingUpLab=true;
  const wasPaused=g.paused;
  let ready=false;
  g.paused=true;
  try {
    const setup=labSetup(raw || captureLab(g),g.s), v=labVoyage(g,setup.target);
    if (!v) return false;
    await warmLab(g,setup.target);
    ready=await g.depart(v,()=>installLab(g,setup,v));
    return ready;
  } finally {
    g.settingUpLab=false;
    if (!ready) g.paused=wasPaused;
  }
}

// Add to an existing pack without resetting the player, cooling skills or
// discarding living enemies. A new composition starts its own damage log.
export async function reinforceLab(g, raw) {
  if (!g.dev || !g.practice?.lab || !g.objective?.lab || g.p.dead || g.leaving || g.settingUpLab) return 0;
  const lab=g.practice.lab, {tier,seed,sun,manualOmens,reference}=lab.target;
  const target=labTarget({...raw,type:'pack',tier,seed,sun,manualOmens,reference});
  if (labDuration(target)) return 0;
  g.settingUpLab=true;
  try {
    await warmLab(g,target);
    const live=labOccupancy(g);
    const placed=[];
    const n=addLabEnemies(g,target,placed);
    if (!n) return 0;
    if (g.report?.result==='live') g.report.stop('left',g.s);
    lab.target=target;
    g.practice.trialName=labTitle(captureLab(g).build);
    startReport(g,labTargetName(target),false);
    nameLabReport(g);
    // Even an empty court can have the previous wave’s cooldowns,
    // wounds, projectiles and marks. Never compare it to a fresh spawn.
    g.report.drill=labTargetKey(target)+'.extra.'+g.report.attemptId;
    g.report.site='Reinforcements · '+n+' added';
    g.report.sandbox.alreadyHere=live;
    g.report.sandbox.added=n;
    g.report.sandbox.placed=placed;
    return n;
  } finally { g.settingUpLab=false; }
}
