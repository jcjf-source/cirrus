import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { Campaign } from '../js/campaign.js';
import { fresh } from '../js/saves.js';
import { startReport, frameStats } from '../js/combat_report.js';
import { selectClass } from '../js/data.js';
import { labDraft, sameTrial } from '../js/lab_edit.js';
import { labKey, labRules, labSetup } from '../js/lab_model.js';
import { setupFile, readSetup, setupLink, linkedSetup } from '../js/lab_exchange.js';
import {
  LAB_SPEEDS, STEP_SECONDS, clockKeys, labFrame, startLabClock, toggleLabClock, queueLabFrame,
} from '../js/lab_clock.js';

afterEach(()=>selectClass());

test('speeds and frame controls survive a file, link and editor round trip while default keys stay intact',()=>{
  const start=labSetup(), {setup,edit}=labDraft(start);
  const keys=new Set();
  for (const speed of LAB_SPEEDS) for (const frames of [true,false]) {
    edit({dataset:{},id:'lab-speed',value:String(speed)});
    edit({dataset:{rule:'frames'},checked:frames});
    assert.equal(setup.rules.speed || 1,speed);
    assert.equal(!!setup.rules.frames,frames);
    assert.equal(sameTrial(start,setup),speed===1 && !frames);
    assert.deepEqual(readSetup(setupFile(setup)).setup,setup);
    assert.deepEqual(linkedSetup(setupLink(setup,'https://example.invalid/')).setup,setup);
    keys.add(labKey(setup));
  }
  assert.equal(keys.size,8);
  for (const speed of [1,0,-1,Infinity,null,'0.25',[],{},2]) {
    assert.deepEqual(labRules({speed,frames:1}),start.rules);
  }
});

test('frame controls only borrow keys the player has left free',()=>{
  const keys=new Map([['KeyP','attack']]);
  assert.deepEqual(clockKeys(keys),{freeze:'',step:'Period'});
  keys.set('Period','dodge');
  assert.deepEqual(clockKeys(keys),{freeze:'',step:''});
  keys.delete('KeyP');
  assert.deepEqual(clockKeys(keys),{freeze:'KeyP',step:''});
});

function trial(rules) {
  class World {
    step(dt) { if (!this.paused) this.ticks.push(dt); }
    flask() { this.drinks++; }
  }
  const g = new (Campaign(World))();
  const lab=labSetup({target:{type:'boss'},rules});
  Object.assign(g,{s:fresh(),dev:true,mode:'play',practice:{lab},ticks:[],drinks:0,p:{},ui:{}});
  startReport(g);
  g.report.sandbox=structuredClone(lab);
  startLabClock(g,lab.rules);
  return g;
}

test('quarter speed slows the whole simulation, reports combat time and preserves the device sample',()=>{
  const g=trial({speed:.25});
  toggleLabClock(g);
  assert.ok(!g.labClock.held);
  for (let i=0;i<120;i++) g.step(1/30,.05);
  assert.ok(g.ticks.every(dt=>dt===1/120));
  assert.ok(Math.abs(g.report.seconds-1)<1e-8);
  assert.ok(Math.abs(frameStats(g.report).average-20)<1e-8);
});

test('freeze holds the world and queued drink, steps consume exactly once and menu pause does not spend them',()=>{
  const g=trial({speed:.5,frames:true});
  toggleLabClock(g);
  g.labClock.flask=true;
  for (let i=0;i<30;i++) g.step(.03,.25);
  assert.equal(g.drinks,0);
  assert.equal(g.ticks.length,0);
  assert.equal(g.report.seconds,0);
  queueLabFrame(g);
  queueLabFrame(g);
  g.paused=true;
  queueLabFrame(g);
  g.step(.03);
  assert.equal(g.labClock.queued,2);
  g.paused=false;
  for (let i=0;i<5;i++) g.step(.03,.25);
  assert.equal(g.drinks,1);
  assert.equal(g.report.sandbox.steps,2);
  assert.deepEqual(g.ticks,[STEP_SECONDS,STEP_SECONDS]);
  assert.equal(g.report.seconds,2*STEP_SECONDS);
  assert.equal(frameStats(g.report),null);
  queueLabFrame(g);
  toggleLabClock(g);
  assert.equal(g.labClock.queued,0);
  g.step(.03,.25);
  assert.equal(g.ticks.at(-1),.015);
  assert.equal(g.report.sandbox.steps,2);
});

test('a hidden HUD never leaves the simulation frozen and another setup discards every pending frame',()=>{
  for (const key of ['cine','dead','bossDead']) {
    const g=trial({frames:true});
    toggleLabClock(g);
    queueLabFrame(g);
    g.labClock.flask=true;
    if (key==='dead') g.p.dead=true;
    else g[key]=true;
    assert.equal(labFrame(g,.02),.02);
    assert.ok(!g.labClock.held && !g.labClock.queued && !g.labClock.flask);
    toggleLabClock(g);
    assert.ok(!g.labClock.held);
    startLabClock(g,{});
    assert.equal(g.labClock,null);
  }
});
