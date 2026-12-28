// Start /?dev=huntsman and click Practice, then run
// await (await import('./tools/huntsman-playtest.mjs')).huntsmanPlaytest()
// Only a disposable practice crew can enter. Read the real report at each
// stop, including deaths when safe is false. No direct casts or stat edits.
import { HUNT } from '../js/hunting_skills.js';
import { capacity, gap } from '../js/arrow_paths.js';
import { practiceCrew } from '../js/practice.js';
import { trialOf, TRIAL_BUILDS, MYTHIC_BUILDS, SOLO_BUILDS, SOLO_LEVEL } from '../js/trials.js';
import { starRows } from '../js/star_record.js';
import { decode, SAVE, LEGACY } from '../js/saves.js';

const check = (ok, why) => { if (!ok) throw Error(why); };
const next = () => new Promise(resolve => setTimeout(resolve, 0));
const kitList = () => ['plain',...Object.keys(TRIAL_BUILDS),...Object.keys(MYTHIC_BUILDS),...Object.keys(SOLO_BUILDS)];
const moves = {
  gaoler:['volley','attack','phantom','recall','snare','deadeye','attack','attack','royal','recall'],
  marksman:['deadeye','attack','attack','attack','volley','recall'],
  falconer:['volley','recall','deadeye','royal','attack','attack','attack'],
  finish:['attack','attack','attack','recall'],
  quake:['volley','phantom','recall','snare','deadeye','royal','recall'],
  spin:['volley','recall','deadeye','snare','phantom','recall'],
  night:['deadeye','royal','recall','volley','phantom','recall'],
  bleed:['snare','volley','recall','phantom','deadeye'],
  'solo-hK':['volley','attack','attack','recall'],
  'solo-dK':['volley','phantom','recall'],
};

function exercise(g, kit, seconds, touch) {
  const r = g.report, q = g.quiver, p = g.p, input = g.in;
  let peak = 0, first = null, previous;
  const queue = [...(moves[kit] || ['volley','snare','recall','deadeye','royal','recall','phantom'])];
  const casts = {};
  for (let i=0; i<seconds*30 && r.result==='live' && !g.leaving; i++) {
    const e = g.target(80);
    const d = e ? gap(e,p) : 0;
    input.ground = e && !touch ? {x:e.x,z:e.z} : null;
    input.mx = d>10 ? (e.x-p.x)/d : 0;
    input.my = d>10 ? (e.z-p.z)/d : 0;
    input.attack = false;
    if (e && d<13.5 && !g.cine && !p.act) {
      let action = queue.shift();
      if (!action) {
        if (q.count>=capacity(g.st) && !g.can('recall')) action='recall';
        else if (!g.can('deadeye')) action='deadeye';
        else if (!g.can('royal')) action='royal';
        else if (!g.can('volley') && p.um>=g.costOf('volley')+g.costOf('recall')) action='volley';
        else action='attack';
      }
      if (action !== 'attack' && g.can(action)) action='attack';
      g.press(action);
    }
    g.step(1/30);
    if (p.act && p.act!==previous) {
      const id=HUNT[p.act.id]?.action || p.act.id;
      casts[id]=(casts[id]||0)+1;
    }
    previous=p.act;
    if (!first && r.hits) first=g.time;
    peak=Math.max(peak,q.count);
    check(Number.isFinite(r.damage+p.hp+p.x+p.z+p.um+g.hero.t.x+g.hero.b.y), 'non-finite fight state in '+kit);
    check(q.count<=capacity(g.st)+25 && q.flights.every(f => Number.isFinite(f.pos.x+f.pos.z)), 'invalid arrows in '+kit);
    if (g.bossDead && !q.count && !q.flights.length) break;
  }
  const total=Object.values(r.outgoing).reduce((sum,part)=>sum+part.damage,0);
  check(Math.abs(total-r.damage) < .001, 'missing report credit in '+kit);
  const stars=starRows(r);
  for(const [k,row] of Object.entries(stars)) {
    check(g.s.talents[k] && Object.values(row).every(x=>Number.isFinite(x)&&x>=0),'invalid star result '+k+' in '+kit);
  }
  return {kit,touch,casts,first,peak,hits:r.hits,damage:r.damage,stars,seconds:+r.seconds.toFixed(1),
    result:g.bossDead?'clear':r.result,health:Math.round(p.hp),boss:g.boss?.max,remaining:Math.round(g.boss?.hp||0),
    sources:Object.keys(r.outgoing)};
}

export async function huntsmanPlaytest({ targets=['fountain','pascal'], kits=kitList(), seconds=10, safe=true, eclipse=false }={}) {
  const {game:g,ui}=window.cirrus || {};
  check(g?.dev && !g.exploring && g.quiver && g.mode==='play' && !g.testing && !g.leaving, 'Start /?dev=huntsman first');
  const before=[SAVE,LEGACY].map(k=>localStorage.getItem(k));
  const original={...g.practice}, input=g.in, results=[];
  g.testing=true;
  g.in={...input, mx:0,my:0,attack:false,whirl:false,touch:true,ground:null,keys:{}};
  try {
    for(const target of targets) for(const [index,kit] of kits.entries()) {
      const {preview,drill,account:{heroes:[hero]}}=practiceCrew(target,new URLSearchParams('class=huntsman'));
      check(preview && trialOf(kit),'unknown practice target or outfit');
      const level=SOLO_BUILDS[kit]?SOLO_LEVEL:MYTHIC_BUILDS[kit]?40:8;
      g.paused=true;
      await next();
      Object.assign(g.practice,{preview,drill,safe,kit,level,temper:0,eclipse});
      await g.invite(hero);
      g.sail({...hero,drill});
      g.summon();
      g.paused=false;
      const touch=index%2===0;
      Object.assign(g.in,{touch,mx:0,my:0,ground:null,attack:false,whirl:false});
      const { chains } = g.quiver;
      check(g.quiver.count===0&&!g.quiver.feather&&!g.quiver.wire&&!g.quiver.flights.length&&
        !chains.hung.size&&!chains.pulls.size&&!chains.nets.length,'arrows carried between fights');
      if(trialOf(kit).huntPath)check(g.s.huntPath===kit,'wrong path for '+kit);
      check(g.s.job==='huntsman' && g.hero.archer && g.s.lvl===level,'wrong practice character');
      const result=exercise(g,kit,seconds,touch);
      check(result.hits || result.result==='death',target+' · '+kit+' did not hit a target');
      decode(JSON.stringify(g.account));
      results.push({target,...result});
    }
    check([SAVE,LEGACY].every((k,i)=>localStorage.getItem(k)===before[i]), 'practice changed a real save');
    return results;
  } finally {
    g.paused=true;
    g.testing=false;
    g.in=input;
    Object.assign(g.practice,original);
    ui.voyage();
  }
}
