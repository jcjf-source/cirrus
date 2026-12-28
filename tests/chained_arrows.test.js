import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../js/data.js';
import { foe, range } from './bow_range.js';
import { activePowers, heroSheet } from '../js/sheet.js';
import { huntRank, HUNT, TECHNIQUES } from '../js/hunting_skills.js';
import { gap } from '../js/arrow_paths.js';
import { skillDescription, skillLabel, fightActions } from '../js/discovery.js';
import { sourceName } from '../js/combat_report.js';
import { decode, newAccount } from '../js/saves.js';
import { applyBuild, copyBuild, snapshot, validBuild, wearingBuild } from '../js/loadouts.js';
import { draftSection } from '../js/build_sections.js';
import { CHAIN_YARD, PACKS, practiceCrew, practiceKit } from '../js/practice.js';
import { dressTrials, trialChoices, trialOf } from '../js/trials.js';

afterEach(() => { D.selectClass(); dressTrials(false); });
const chart = (s, n) => s.talents = Object.fromEntries(['root','c1','c3','c5','c6','c11','hK','t1','t3'].slice(0,n+1).map(k=>[k,1]));
const roundTrip = crew => decode(JSON.stringify(crew));
const planted = {x:0,z:10};

test('a chain bites once when pulled taut, then cuts a fast enemy crossing between frames', () => {
  const a = foe(0,6), b = foe(-2,4);
  const { s,p,q,tick,hits }=range(a,b);
  chart(s,3);
  const pin=q.plant(planted);
  tick(.2);
  assert.equal(hits.length,0);
  p.z=-.25;tick(.1);
  assert.ok(!pin.taut);
  p.z=-.55;tick(.1);
  assert.deepEqual(hits.map(h=>h.e),[a]);
  assert.ok(pin.taut && a.bleeding);
  b.x=2;tick(.1);
  assert.deepEqual(hits.map(h=>h.e),[a,b]);
  assert.equal(hits[1].credit,'links');
  p.z=.1;tick(.1);p.z=-.6;tick(.1);
  assert.equal(hits.length,2);
  q.remove(pin);b.x=0;tick(.1);
  assert.equal(hits.length,2);
});

test('a new feather and its expiry cannot sweep a line across the room', () => {
  const {g,q,p,tick,hits}=range(foe(3,5));
  g.st.falseHome=1;
  const pin=q.plant(planted);
  p.z=-1;tick(.1);assert.ok(pin.taut);
  q.feather={x:6,z:0,until:.3};tick(.1);
  assert.equal(pin.taut,false);
  p.x=12;tick(.2);
  assert.equal(q.home,p);
  assert.ok(!pin.taut);
  assert.equal(hits.length,0);
});

test('a slack chain cannot cut retrospectively when it tightens or catch a teleport', () => {
  const crossing=foe(-3,5), teleport=foe(-20,5);
  const {q,p,tick,hits}=range(crossing,teleport);
  q.plant(planted);
  tick(.16);
  crossing.x=3;p.z=-.6;tick(.06);
  teleport.x=20;tick(.06);
  assert.equal(hits.length,0);
  crossing.x=-2;tick(.06);
  assert.deepEqual(hits.map(h=>h.e),[crossing]);
});

test('returns tug lesser foes once, hit heavy guards harder and respect hard boundaries', () => {
  const small=foe(0,8), boss={...foe(0,7),kind:'boss'}, champion={...foe(0,6),elite:{}};
  const keeper={...foe(0,5),kind:'keeper'}, fixed={...foe(0,4),fix:true};
  const {q,g,tick,fire,hits}=range(small,boss,champion,keeper,fixed);
  const locked=[boss,champion,keeper,fixed];
  for(let i=0;i<3;i++) q.plant(planted);
  fire('recall');tick(.3);
  assert.equal(q.chains.pulls.size,1);
  assert.equal(small.z,8);
  assert.ok(hits.every(h=>h.knock===0 && (h.e===small || h.guard>=2.69)));
  g.world={clampPos(v){v.z=Math.max(4,v.z);return v;}};
  tick(.13);
  assert.ok(small.z<8 && small.z>4);
  tick(.4);
  assert.equal(small.z,4);
  assert.deepEqual(locked.map(v=>v.z),[7,6,5,4]);
  assert.equal(q.chains.pulls.size,0);
});

test('a Dragnet gathers foes inside its fan even when neither outer arrow touches them', () => {
  const left=foe(-1.35,6), right=foe(1.35,6), outside=foe(5,4);
  const {fire,tick,hits,q}=range(left,right,outside);
  fire('volley','dragnet');
  fire('recall');tick(.1);
  assert.equal(q.chains.pulls.size,0);
  tick(.22);
  assert.equal(q.chains.pulls.size,2);
  assert.equal(hits.length,0);
  tick(.5);
  assert.ok(gap(left,right)<.5 && left.z<3.1);
  assert.equal(outside.z,4);
  assert.ok(hits.every(h=>h.src==='fissure' && h.e!==outside));
  assert.equal(q.chains.nets.length,0);
});

test('losing an outer point opens the net and never pulls through a retired chain', () => {
  const e=foe(-1.35,6);
  const {fire,tick,q}=range(e);
  fire('volley','dragnet');tick();
  q.plant({x:8,z:1});
  fire('recall');tick();tick();
  assert.equal(e.z,6);
});

test('Reaper’s Sweep completes a full circle on a slow frame and strikes each foe once with the arc', () => {
  const flank=foe(3.8,0), rear=foe(-2,-2), lane=foe(0,7), far=foe(-6,0);
  const {q,tick,fire,hits}=range(flank,rear,lane,far);
  for(let i=0;i<3;i++) q.plant(planted);
  fire('recall','reaper');
  tick(1);
  assert.equal(hits.filter(h=>h.e===flank).length,1);
  assert.equal(hits.filter(h=>h.e===rear).length,1);
  assert.equal(hits.filter(h=>h.e===lane).length,3);
  assert.equal(hits.filter(h=>h.e===far).length,0);
  assert.equal(q.flights.length,0);
});

test('Grapnel chooses an aimed point, sweeps its route, caps range, and echoes the actual trip', () => {
  const a=foe(0,3), b=foe(0,9), c=foe(0,12);
  const {g,q,p,s,events,fire,tick,hits}=range(a,b,c);
  s.socket={id:'verse',skill:'leap',eclipse:true};
  q.plant({x:9,z:0});
  const pin=q.plant({x:0,z:15});
  assert.equal(q.chains.hook,pin);
  g.in.touch=true;g.in.mx=1;
  assert.equal(q.chains.hook.x,9);
  g.in.touch=false;
  const act=fire('phantom','grapnel');
  for(const f of [.2,.51,1,1]) q.move(act,f);
  assert.equal(p.z,10);
  assert.deepEqual(events,['land']);
  assert.equal(q.count,2);
  assert.deepEqual(hits.map(h=>h.e),[a,b]);
  assert.equal(q.flights[0].from.z,10);
  tick(.8);
  assert.equal(hits.filter(h=>h.credit==='verse').length,2);
});

test('Grapnel cannot tunnel through a gap or launch from a falling, ghost or caged point', () => {
  const {g,q,p,fire,tick,hits}=range(foe(0,5));
  q.plant({x:0,z:.5});q.plant(planted,'ghost');q.plant(planted,'royal').locked=true;
  q.plant(planted,'normal',.25);
  assert.equal(q.chains.hook,null);
  tick(.3);
  g.world={clampPos(o){if(o.z>3 && o.z<4)o.z=o.z<3.5?3:4;return o;}};
  const act=fire('phantom','grapnel');
  for(const t of [.2,.5,.6,.8,1]) q.move(act,t);
  assert.ok(p.z>2.99 && p.z<=3);
  assert.ok(!hits.length);
});

test('Grapnel keeps the ringed anchor through a touch auto-turn and a midair change of form', () => {
  const {g,q,p,s,fire}=range(foe(2,0));
  g.in.touch=true;
  const ahead=q.plant(planted);
  q.plant({x:10,z:0});
  assert.equal(q.chains.hook,ahead);
  const cast=fire('phantom','grapnel');
  assert.equal(cast.hook,ahead);
  s.mods.leap='parting';
  q.move(cast,1);
  assert.deepEqual([p.x,p.z],[0,10]);
  assert.equal(q.flights.length,0);
  let paid=false;
  q.clear();p.act=null;g.pay=()=>{paid=true};
  s.mods.leap='grapnel';
  q.start('leap',1,false);
  assert.equal(p.act,null);
  assert.equal(paid,false);
});

test('The Gallows hangs and slams a lesser foe even after the wire is recalled', () => {
  const e=foe(0,8), guard={...foe(1.2,8),elite:{}};
  const {q,tick,fire,hits}=range(e,guard);
  fire('snare','gallows');tick(.2);tick(.32);
  assert.equal(q.chains.hung.size,1);
  assert.ok(e.y>1.5 && !guard.y);
  assert.equal(hits.find(h=>h.e===guard).stun,0);
  assert.ok(hits.find(h=>h.e===guard).guard>3);
  fire('recall');tick(.6);
  assert.equal(e.y,0);
  assert.equal(q.chains.hung.size,0);
  assert.equal(hits.filter(h=>h.credit==='gallows' && h.proc).length,1);
});

test('The Harpoon draws itself home without spending Recall or claiming a second return', () => {
  const e=foe(0,9);
  const {q,tick,fire,hits,p}=range(e);
  fire('deadeye','harpoon');tick(.35);
  assert.ok(p.roar>0 && p.um===100);
  assert.equal(hits.length,1);assert.equal(q.count,1);
  tick(.2);tick(.5);
  assert.equal(q.count,0);
  assert.equal(hits.length,2);
  assert.ok(hits.every(h=>h.credit==='harpoon'));
  assert.ok(e.z<2);
  const manual=range(foe(0,8));
  manual.fire('deadeye','harpoon');manual.fire('recall');manual.tick(.8);manual.tick(.8);
  assert.equal(manual.hits.length,2);
});

test('a short ordinary tug gives way to the hook in the same Recall, in either arrival order', () => {
  for(const first of [true,false]){
    const e=foe(0,9);
    const {q,fire,tick}=range(e);
    const pins=[q.plant(planted),q.plant(planted)];
    pins[first?0:1].hook=true;
    fire('recall');tick(.35);
    assert.equal(q.chains.pulls.size,1);
    tick(.5);
    assert.ok(e.z<2);
  }
});

test('interrupting a queued Recall releases the waiting Harpoon and Great Hunt exactly once', () => {
  const {q,fire,tick,p}=range(foe(0,7));
  fire('royal','greathunt');tick(1.6);
  fire('deadeye','harpoon');tick(.3);
  q.start('fissure',1,false);
  tick(.3);
  assert.equal(q.count,25);
  p.act={id:'dodge'};tick(.016);
  assert.equal(q.count,0);
  assert.equal(q.flights.filter(f=>f.hook).length,1);
  assert.equal(q.flights.filter(f=>f.royal).length,24);
  tick(.6);
  assert.equal(q.flights.length,0);
  assert.equal(q.crown,null);
});

test('Iron Maiden locks only its own cage, crushes once and releases eight points', () => {
  const e=foe(2,8), boss={...foe(0,8),kind:'boss'};
  const {q,fire,tick,hits}=range(e,boss);
  fire('royal','maiden');tick(.44);
  assert.equal(q.count,8);assert.ok(!q.callable);
  q.plant({x:7,z:0});
  assert.ok(q.callable);
  fire('recall');
  assert.equal(q.count,8);
  const before=gap(q.pins[0],boss);
  tick(.37);
  assert.ok(gap(q.pins[0],boss)<before);
  tick(.43);
  assert.ok(q.callable && !q.crown);
  assert.ok(e.x<1 && boss.z===8);
  assert.deepEqual(hits.filter(h=>h.credit==='maiden'&&h.e===boss).map(h=>h.mult),[4,3]);
  fire('recall');tick(.4);
  assert.equal(q.count,0);
});

test('The Great Hunt auto-returns 24 arrows, keeps ordinary ones and allows an earlier call', () => {
  for(const early of [false,true]) {
    const {q,tick,fire,hits}=range({...foe(0,8),kind:'boss'});
    q.plant(planted);
    fire('royal','greathunt');
    assert.equal(q.count,25);
    assert.equal(q.flights.filter(f=>f.rising).length,24);
    if(early) fire('recall');
    for(let i=0;i<35;i++)tick(.1);
    assert.equal(q.count,early?0:1);
    assert.equal(q.flights.length,0);
    assert.equal(hits.filter(h=>h.mult===4).length,1);
    const returns=hits.filter(h=>h.mult===.32);
    assert.ok(returns.length>0 && returns.length<=24);
    assert.equal(q.crown,null);
  }
});

test('The Lost Falcon stitches three marks and its points can be recalled in flight', () => {
  const targets=[foe(0,8),foe(4,9),foe(5,5)];
  const {q,tick,fire,hits}=range(...targets);
  fire('volley','lostfalcon');
  assert.equal(q.count,3);
  assert.equal(q.flights.filter(f=>f.bird).length,3);
  fire('recall');
  for(let i=0;i<120;i++)tick(1/60);
  const passes=hits.filter(h=>h.credit==='lostfalcon');
  for(const e of targets) assert.ok(passes.some(h=>h.e===e), 'missed mark at '+e.x+','+e.z);
  assert.ok(!q.count&&!q.flights.length);
});

test('removing the hero clears delayed slams, cage, birds, queued returns and active pulls', () => {
  const e=foe(0,8);
  const {g,q,fire,tick,hits}=range(e);
  fire('snare','gallows');tick(.2);tick(.25);
  assert.ok(e.y>0);
  fire('royal','maiden');fire('volley','lostfalcon');
  const count=hits.length;
  g.leaving=true;tick(.1);
  g.leaving=false;tick(3);
  assert.equal(e.y,0);
  assert.equal(q.chains.hung.size,0);
  assert.equal(q.chains.pulls.size,0);
  assert.equal(q.count+q.flights.length,0);
  assert.equal(hits.length,count);
});

test('the falcon hits its single small mark on all passes at both high and low frame rates', () => {
  for(const dt of [1/144,1/30,.17,1.5]) {
    const {fire,tick,hits}=range({...foe(0,9),r:.16});
    fire('volley','lostfalcon');
    for(let t=0;t<2;t+=dt) tick(dt);
    assert.equal(hits.length,3,dt+'s steps');
  }
});

test('a path grows and shrinks with assigned stars, without consuming points or unlocking other paths', () => {
  const {s,g}=range();
  for(const path of ['gaoler','marksman','falconer']) {
    s.huntPath=path;
    for(const [n,rank] of [[0,1],[2,1],[3,2],[7,2],[8,3],[1,1]]) {
      chart(s,n);
      assert.equal(huntRank(s,path),rank);
      assert.equal(huntRank(s,path==='gaoler'?'falconer':'gaoler'),0);
      const powers=Object.keys(activePowers(s,g.st)).filter(k=>k.startsWith('hunt.'));
      assert.equal(powers.length,rank);
      assert.ok(powers.every(k=>k.startsWith('hunt.'+path+'.')));
      assert.equal(s.pts,1);
    }
  }
});

test('Gaoler Sentence triggers on the first triple return only and neither royal nor ghost arrows count', () => {
  const a=foe(0,6), b=foe(0,5);
  const {q,s,tick,fire,hits}=range(a,b);
  chart(s,8);
  for(let i=0;i<3;i++) q.plant(planted);
  q.plant(planted,'ghost');
  fire('recall');tick();
  assert.equal(hits.filter(h=>h.credit==='sentence').length,2);
  hits.length=0;
  for(const t of ['normal','normal','ghost','royal'])q.plant(planted,t);
  fire('recall');tick();
  assert.equal(hits.filter(h=>h.credit==='sentence').length,0);
});

test('Marksman checks the actual shot origin, and only the perfect third splits into two ghost shots', () => {
  const near=foe(0,5), far=foe(0,8);
  const {g,s,p,q,fire,tick,hits}=range(near,far);
  s.huntPath='marksman';chart(s,8);
  fire('attack');p.z=5;tick();
  assert.deepEqual(hits.map(h=>h.mult),[1,1.3]);
  p.z=0;hits.length=0;
  for(const perfect of [false,true]){
    p.combo=2;p.comboT=1;
    q.start('attack',1,false);
    const a=p.act;
    Object.assign(a,{gleam:perfect,pw:1,fired:true});
    q.fire(a);
    assert.equal(q.flights.length,perfect?3:1);
    tick(.7);
    const shot=hits.find(h=>h.e===near && h.sw);
    assert.ok(Math.abs(shot.mult-2.9*1.25)<.00001);
    assert.equal(shot.guard,2);
    assert.equal(hits.filter(h=>h.e===far && h.credit==='splitshot').length,perfect?2:0);
    hits.length=0;
  }
  assert.equal(q.count,3);
});

test('Falconer’s familiar seeks three different foes, and a full Recall launches three hawks once', () => {
  const a=foe(0,8), b=foe(3,8), c=foe(5,6);
  const {q,s,p,tick,fire,hits}=range(a,b,c);
  chart(s,8);s.huntPath='falconer';p.combo=2;p.comboT=1;
  fire('attack');
  assert.equal(q.flights.filter(f=>f.bird).length,3);
  a.x+=.6;
  for(let i=0;i<60;i++)tick(.025);
  for(const e of [a,b,c]) assert.ok(hits.some(h=>h.e===e && h.credit==='hawks'));
  assert.equal(q.count,1);
  q.plant(planted);q.plant(planted);
  fire('recall');
  assert.equal(q.flights.filter(f=>f.bird).length,3);
  tick(1.5);
  assert.equal(q.flights.length,0);
  assert.equal(q.count,0);
});

test('all techniques have their own report and help entries, with their stable gear and fragment slot', () => {
  const {s,g}=range();s.lvl=8;
  assert.equal(Object.keys(TECHNIQUES).length,8);
  for(const [id,art] of Object.entries(TECHNIQUES)){
    const slot=art.slot;s.mods[slot]=id;
    assert.equal(sourceName(id),art.name);
    assert.equal(skillLabel(s,slot),art.name);
    assert.equal(fightActions(s,g.st).find(r=>r.id===slot).name,art.name);
    assert.ok(skillDescription(g.st,slot,id).length>36);
    assert.equal(heroSheet(s,1).skills[slot].technique,id);
    assert.ok(HUNT[slot].mods.some(m=>m.id===id && m.technique));
  }
});

test('build drafts isolate path changes and only a stars or full load applies them', () => {
  const crew=newAccount({job:'huntsman'}), s=crew.heroes[0];
  D.selectClass(s);s.lvl=8;chart(s,8);s.pts=0;
  s.mods={whirl:'dragnet',leap:'grapnel'};
  const initial=snapshot(s,0,'Hooks');s.builds=[initial];
  const edit=draftSection(s,crew.chart,initial,'stars');
  edit.draft.huntPath='falconer';
  assert.ok(edit.changed());
  assert.equal(s.huntPath,'gaoler');
  const saved=edit.save(s,crew.chart).build;
  assert.equal(saved.huntPath,'falconer');
  assert.equal(copyBuild(s,saved,1,'Spare').huntPath,'falconer');
  assert.ok(wearingBuild(s,saved,'skills') && !wearingBuild(s,saved,'stars'));
  s.mods.whirl='lostfalcon';
  applyBuild(s,crew.chart,0,'skills');
  assert.equal(s.mods.whirl,'dragnet');
  assert.equal(s.huntPath,'gaoler');
  applyBuild(s,crew.chart,0,'stars');
  assert.equal(s.huntPath,'falconer');
  assert.ok(wearingBuild(s,saved));
  assert.equal(roundTrip(crew).heroes[0].builds[0].huntPath,'falconer');
});

test('pre-chain heroes and builds use Gaoler, and a path cannot leak onto a Gladiator', () => {
  const crew=newAccount({job:'huntsman'}), h=crew.heroes[0];
  h.builds=[snapshot(h,0,'First bow')];
  delete h.huntPath;delete h.builds[0].huntPath;
  const old=roundTrip(crew).heroes[0];
  assert.equal(old.huntPath,'gaoler');
  assert.ok(wearingBuild(old,old.builds[0]));
  for(const bad of [null,'','hunter','constructor','__proto__',[]]) {
    h.huntPath=bad;
    assert.throws(()=>roundTrip(crew));
    assert.equal(validBuild({...h.builds[0],huntPath:bad},h),false);
  }
  const gl=newAccount(), sword=gl.heroes[0];
  assert.equal(Object.hasOwn(snapshot(sword,0,'Sword'),'huntPath'),false);
  sword.huntPath='gaoler';
  assert.throws(()=>roundTrip(gl));
});

test('each practice link equips a full, connected level-eight path and its lower-level version remains playable', () => {
  for(const link of ['chains','gaoler','marksman','falconer']) {
    const visit=practiceCrew(link), hero=visit.account.heroes[0], id=link==='chains'?'gaoler':link;
    assert.equal(visit.kit,id);assert.ok(visit.safe);
    if(id==='marksman')assert.equal(visit.preview.boss,'pascal');
    else assert.equal(visit.drill,'yard');
    const kit=trialOf(id);
    practiceKit(hero,id);
    assert.equal(huntRank(hero,id),3);
    assert.equal(Object.keys(hero.mods).length,6);
    assert.ok(validBuild(snapshot(hero,0,'School'),hero));
    const younger=trialChoices(hero,1,kit,true);
    assert.equal(huntRank(younger,id),1);
    assert.deepEqual(Object.keys(younger.mods).sort(),['fissure','whirl']);
    assert.ok(roundTrip(visit.account));
  }
  for(const [kind,n] of Object.entries(PACKS.yard))assert.equal(CHAIN_YARD.filter(row=>row[0]===kind).length,n);
  assert.equal(CHAIN_YARD.filter(row=>row[3]).length,1);
  practiceCrew('pascal');
  assert.equal(trialOf('gaoler'),null);
});
