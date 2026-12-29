import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../js/data.js';
import { newControls } from '../js/controls.js';
import { practiceHint } from '../js/path_coach.js';
import { labSetup, labSheet, labKey } from '../js/lab_model.js';
import { labDraft } from '../js/lab_edit.js';
import { readSetup, setupFile } from '../js/lab_exchange.js';
import { lessonFor, lessonPage } from '../js/lab_lessons.js';
import { dummyCourt } from '../js/lab_targets.js';
import { PATH_SETS } from '../js/set_catalogue.js';

afterEach(()=>D.selectClass());

test('all eighteen lessons can be inspected on another class without changing any live book',()=>{
  const current={job:'penitent'};
  D.selectClass(current);
  const before=D.SKILLS, controls=newControls();
  assert.equal(lessonFor('unknown',current),undefined);
  for (const set of PATH_SETS) {
    const lesson=lessonFor(set.id,current);
    const {setup,steps}=lesson;
    const {build,target,rules}=setup;
    const {hero,stats}=labSheet(build,current);
    assert.equal(steps.length,3);
    assert.equal(set.path,build.path);
    assert.equal(set.job,hero.job);
    assert.equal(hero.lvl,40);
    assert.equal(hero.pts,0);
    assert.equal(stats.sets[set.id],4);
    assert.equal(Object.keys(hero.gear).length,7);
    assert.deepEqual(hero.mods,{});
    assert.equal(dummyCourt(target),set.id!=='sunkeep');
    assert.equal(target.timer,0);
    assert.equal(rules.coach,true);
    assert.equal(rules.full,set.id!=='bloodglass');
    assert.equal(rules.safe,true);
    const markup=lessonPage(lesson,hero,controls,false);
    assert.ok(markup.includes(set.metric.toLowerCase()) && markup.includes(set.four) && markup.includes(set.name));
    assert.equal((markup.match(/<li>/g)||[]).length,3);
    assert.match(markup,/<kbd>/);
    assert.doesNotMatch(markup,/undefined|NaN/);
    assert.doesNotMatch(lessonPage(lesson,hero,controls,true),/<kbd>/);
    assert.deepEqual(readSetup(setupFile(setup)).setup,setup);
    assert.equal(D.SKILLS,before);
  }
});

test('lesson steps follow remapped keys and toggling the prompts does not alter a damage comparison',()=>{
  const data=lessonFor('foxfire'), {hero}=labSheet(data.setup.build);
  const controls=newControls();
  controls.keys.attack=['KeyU'];
  assert.match(lessonPage(data,hero,controls,false),/Shoot<\/b><kbd>U<\/kbd>/);
  const {setup,edit}=labDraft(data.setup,hero);
  const key=labKey(setup);
  for(const checked of [false,true]) {
    edit({dataset:{rule:'coach'},checked},hero);
    assert.equal(!!setup.rules.coach,checked);
    assert.equal(labKey(setup),key);
    assert.deepEqual(labSetup(setup,hero),setup);
  }
  assert.equal(Object.hasOwn(labSetup().rules,'coach'),false);
});

test('coaching is opt-in and reports when a dummy cannot provide a brace',()=>{
  const lab=lessonFor('sunkeep').setup;
  const {hero,stats}=labSheet(lab.build);
  const g={s:hero,st:stats,practice:{lab},report:{result:'live'},p:{arena:{}},
    time:0,foes:[{labDummy:true}],can:()=>''};
  assert.match(practiceHint(g,.1,true).say[0],/attacking enemy/);
  g.foes[0].labDummy=false;
  assert.equal(practiceHint(g,.1,true).slot,'fissure');
  delete lab.rules.coach;
  assert.equal(practiceHint(g,.1,true),null);
  g.practice.kit='sunkeep';
  assert.equal(practiceHint(g,.1,true).slot,'fissure');
});


test('Inquisitor prompts wait for Vespers and a flying shade, then recover after an interrupt or a miss',()=>{
  function rehearsal(id) {
    const lab=lessonFor(id).setup;
    const {hero,stats}=labSheet(lab.build);
    return {s:hero,st:stats,practice:{lab},report:{result:'live'},p:{},
      bell:{count:2,witness:{},curse:{proofs:1}},can:id=>id==='night'?'cooldown':''};
  }
  const c=rehearsal('censure');
  c.p.act={id:'night',rang:1,pulses:3};
  assert.equal(practiceHint(c,.1,true).slot,null);
  c.p.act=null;
  assert.equal(practiceHint(c,.1,true).slot,'whirl');
  c.p.act={id:'night',rang:3,pulses:3};
  c.bell.curse.proofs=3;
  assert.equal(practiceHint(c,.1,true).slot,'attack');

  const b=rehearsal('blackmail');
  b.bell.witness=null;
  b.bell.pending=[{kind:'shade'}];
  assert.equal(practiceHint(b,.1,true).slot,null);
  b.bell.pending=[{kind:'echo'}];
  assert.equal(practiceHint(b,.1,true).slot,'whirl');
  b.bell.witness={};
  assert.equal(practiceHint(b,.1,true).slot,'attack');
});

test('Huntsman prompts follow the recall, delayed gate and diving strike before starting another volley',()=>{
  for (const id of ['portcullis','turnkey','mews','eyrie']) {
    const lab=lessonFor(id).setup;
    const {hero,stats}=labSheet(lab.build);
    const pins=[{type:'normal',taut:true},{type:'normal',taut:true}];
    const gear={ordinary:()=>pins,delayed:[]};
    const quiver={mastery:{gear},pins,flights:[]};
    const g={s:hero,st:stats,practice:{lab},report:{result:'live'},p:{},quiver,can:()=>''};
    const hint=()=>practiceHint(g,.03,true);
    if (id==='eyrie') {
      gear.delayed.push({});
      assert.match(hint().say[0],/dive/);
      continue;
    }
    const reel=hint();
    assert.equal(reel.slot,'fissure');
    g.p.act={id:'fissure',fired:false};
    g.can=()=> 'cooldown';
    assert.equal(hint(),reel);
    g.p.act.fired=true;
    pins.length=0;
    if (id==='mews') {
      gear.perch=true;
      gear.inside=true;
      assert.equal(hint().slot,'attack');
    } else if (id==='turnkey') {
      quiver.flights.push({returning:true});
      assert.equal(hint(),reel);
      quiver.flights.length=0;
      assert.equal(hint().slot,'attack');
    } else {
      gear.delayed.push({gate:true});
      assert.match(hint().say[0],/gate fall/);
      gear.delayed.length=0;
      assert.equal(hint().slot,'attack');
    }
  }
});
