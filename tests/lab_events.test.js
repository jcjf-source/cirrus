import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { labSetup,labSheet,labTitle } from '../js/lab_model.js';
import { labSuit } from '../js/lab_gear.js';
import { selectClass } from '../js/data.js';
import { fresh } from '../js/saves.js';
import { reportData, startReport } from '../js/combat_report.js';
import { recordSet, recordFourPiece } from '../js/set_effects.js';
import { EVENT_LIMIT, labEvents } from '../js/lab_events.js';
import { labTrace } from '../js/lab_trace.js';
import { eventBook, eventCSV, selectEvents } from '../js/lab_event_view.js';

afterEach(()=>selectClass());
function fight(lab=true) {
  const setup=labSetup({build:{path:'castellan',level:40,il:23},target:{type:'pack',timer:60}});
  const build=setup.build;
  build.recipes=labSuit(build,'sunkeep',23,true);
  selectClass(build);
  const sheet=labSheet(build,build);
  const g={dev:lab,practice:lab?{lab:setup}:null,s:Object.assign(fresh(build.job),sheet.hero),st:sheet.stats};
  startReport(g,labTitle(build));
  if (lab) g.report.sandbox=setup;
  return g;
}
const log=(r,q)=>eventBook(r,q,'Latest','#1',labTrace(r,q));
const sum=rows=>rows.reduce((n,e)=>n+e.amount,0);

test('the hit log distinguishes targets, preserves release order and counts only damage actually dealt',()=>{
  const g=fight(), r=g.report;
  const a={kind:'votary',hp:50,labDummy:true}, b={kind:'votary',hp:-3,champion:'aegis'};
  r.strike(g.s,a,11,true,{sw:1});
  r.advance(.5);
  recordSet(g,'sunkeep',2);
  recordFourPiece(g,'breach');
  recordFourPiece(g,'sunkeep');
  r.strike(g.s,b,10,false,{credit:'sunkeep'});
  r.strike(g.s,a,25,false,{credit:'sunkeep'});
  r.wound(g.s,{kind:'boss'},'boss',160,115,30,300);
  r.stop('clear',g.s);
  recordFourPiece(g,'sunkeep');
  r.strike(g.s,b,77,false,{credit:'sunkeep'});
  // The defeated enemy may be reused or released by the time we look.
  b.champion=null;
  b.kind='keeper';
  const {events}=log(r);
  assert.deepEqual(events.map(e=>e.number),[1,2,3,4,5,6]);
  assert.deepEqual(events.map(e=>e.type),['hit','trigger','four','hit','hit','wound']);
  assert.deepEqual(events.filter(e=>e.type==='hit').map(e=>e.target),['Training dummy #1','Hallowed Gilded Votary #2','Training dummy #1']);
  assert.deepEqual(selectEvents(events,0,'sets').map(e=>e.target),['Keeps raised','Piercing bolts']);
  assert.equal(sum(selectEvents(events,null,'hit')),r.damage);
  assert.equal(r.damage,43);
  assert.equal(sum(selectEvents(events,0,'crit')),11);
  assert.equal(sum(selectEvents(events,0,'four')),1);
  const [w]=selectEvents(events,0,'wound');
  assert.equal(w.amount,30);
  assert.equal(w.raw,160);
  assert.equal(w.prevented,45);
  assert.equal(w.amount,r.taken);
  assert.ok(!JSON.stringify(labEvents(r)).includes('keeper'));
});

test('paired and coarsened intervals reconcile exactly, including a hit on the last tick',()=>{
  const a=fight(), b=fight();
  for (const [g,n] of [[a,4],[b,124]]) {
    const enemy={kind:'boss',hp:20,max:20};
    for (let i=0;i<=n;i++) {
      if (i) for (let k=0;k<30;k++) g.report.advance(1/30);
      g.report.strike(g.s,enemy,i+1,i%2===0,'blade');
      if (i%3===0) recordSet(g,'sunkeep',2);
      if (i%5===0) recordFourPiece(g,'sunkeep');
    }
  }
  const trace=labTrace(a.report,b.report), {events}=log(a.report,b.report);
  assert.equal(trace.step,4);
  assert.equal(trace.current.length,1);
  assert.equal(events[0].run.label,'Latest');
  assert.equal(events.at(-1).run.label,'#1');
  for (const alt of [false,true]) {
    const rows=events.filter(e=>e.run.alt===alt);
    const bins=alt?trace.other:trace.current;
    for (const [i,row] of bins.entries()) {
      assert.equal(sum(selectEvents(rows,i,'hit')),row.damage);
      assert.equal(selectEvents(rows,i,'crit').length,row.crits);
      assert.equal(sum(selectEvents(rows,i,'four')),row.finishes);
      assert.equal(sum(selectEvents(rows,i,'sets')),row.triggers+row.finishes);
    }
  }
  const text=eventCSV(events);
  assert.equal(text.trim().split('\r\n').length,events.length+1);
  assert.match(text,/"Latest",1,0,/);
  assert.match(text,/"#1",1,0,/);
  assert.match(text,/"four","Oath of the Sunkeep","Piercing bolts",1/);
});

test('only the last 2,048 events are retained per fight, totals and ordinary exports stay intact',()=>{
  for (const lab of [false,true]) {
    const g=fight(lab), r=g.report;
    const a={kind:'runner',hp:5};
    for (let i=0;i<EVENT_LIMIT*2+53;i++) r.strike(g.s,a,1,false,'blade');
    const {skipped,rows}=labEvents(r);
    assert.equal(rows.length,lab?EVENT_LIMIT:0);
    assert.equal(skipped,lab?EVENT_LIMIT+53:0);
    if (lab) {
      assert.equal(rows[0].number,skipped+1);
      assert.equal(rows.at(-1).number,r.hits);
      assert.ok(rows.every((e,i)=>e.number===skipped+i+1));
      assert.equal(labTrace(r).current[0].damage,r.damage);
    }
    assert.equal(r.damage,EVENT_LIMIT*2+53);
    assert.ok(!Object.hasOwn(reportData(r),'events'));
    assert.ok(JSON.stringify(reportData(r)).length<40000);
  }
});

test('Guest reflections in a past attempt keep the original class in the log and both exports',()=>{
  const g=fight(), r=g.report;
  r.boss='guest';
  r.advance(1);
  r.wound(g.s,{kind:'boss'},'boss',10,10,100,100,'echo-fissure');
  r.stop('clear',g.s);
  for (const job of ['huntsman','penitent','gladiator']) {
    selectClass({job});
    const {events}=log(r);
    assert.match(events[0].source,/Reflected Earthsplitter/);
    assert.match(eventCSV(events),/Reflected Earthsplitter/);
    assert.equal(reportData(r).recent[0].attack,'Reflected Earthsplitter');
  }
});

test('early death and a missed cast leave a visible log without starting the dummy clock',()=>{
  const a=fight(), b=fight();
  a.report.wound(a.s,{omen:'ash'},'enemy',145,120,98,500,'ash');
  a.report.stop('death',a.s);
  recordSet(b,'breach');
  const r=a.report, q=b.report;
  const trace=labTrace(r,q);
  assert.equal(trace.current[0].end,0);
  assert.equal(trace.current[0].hits,0);
  assert.equal(trace.current[0].taken,98);
  assert.equal(trace.other[0].triggers,1);
  const {events}=log(r,q);
  assert.deepEqual(events.map(e=>[e.type,e.at,e.interval]),[['wound',0,0],['trigger',0,0]]);
  assert.equal(events[0].source,'Falling Candles');
  assert.equal(reportData(r).timeline.rows[0][0],0);
  assert.equal(reportData(q).dps,0);
});
