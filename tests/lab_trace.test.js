import test from 'node:test';
import assert from 'node:assert/strict';
import { startReport,reportData } from '../js/combat_report.js';
import { labTrace,supportLog,traceData } from '../js/lab_trace.js';
import { labSetup,labSheet,labTitle,labOutfit } from '../js/lab_model.js';
import { labSuit } from '../js/lab_gear.js';
import { LAB_FILE_LIMIT,readSetup } from '../js/lab_exchange.js';
import { fresh } from '../js/saves.js';
import { selectClass } from '../js/data.js';

function fight(path='castellan',sandbox=true) {
  const lab=labSetup({build:{path,level:200,il:200},target:{type:'pack',timer:60}});
  const g={dev:sandbox,practice:sandbox?{lab}:null};
  lab.build.recipes=labSuit(lab.build,labOutfit(lab.build).id,200,true);
  selectClass(lab.build);
  g.s=Object.assign(fresh(lab.build.job),labSheet(lab.build,lab.build).hero);
  startReport(g,labTitle(lab.build));
  const r=g.report;
  if (sandbox) r.sandbox=lab;
  const hit=(amount,crit=false,id='blade')=>r.strike(g.s,{kind:'votary',hp:1},amount,crit,id);
  const wound=amount=>r.wound(g.s,{kind:'boss'},'boss',amount+3,amount,120,120);
  return {r,hit,wound,s:g.s};
}
test.afterEach(()=>selectClass());

test('time windows contain the landed damage, wounds, active healing and set counts from that second',()=>{
  const {r,hit,wound,s}=fight();
  assert.deepEqual(labTrace(r).current,[]);
  hit(300);
  r.advance(.25);
  r.pathSets={sunkeep:1};
  hit(12,true,'sunkeep');
  wound(9);
  r.healing=3;
  r.advance(.75);
  for (let i=0;i<30;i++) r.advance(1/30);
  hit(180,true,'heavy');
  r.pathSets.sunkeep+=2;
  r.pathSets.breach=1;
  r.fourPiece={sunkeep:1};
  wound(200);
  r.healing+=4;
  r.advance(.5);
  r.stop('clear',s);
  const trace=labTrace(r);
  assert.equal(trace.step,1);
  assert.equal(trace.current.length,3);
  const [first,gap,last]=trace.current;
  assert.deepEqual(first,{start:0,end:1,damage:312,taken:9,healing:3,hits:2,crits:1,prevented:3,triggers:1,finishes:0,
    sets:{sunkeep:1},fourPiece:{},attacks:{blade:300,sunkeep:12},wounds:{boss:9}});
  assert.deepEqual([gap.hits,gap.taken,gap.damage,gap.triggers],[0,0,0,0]);
  assert.equal(last.taken,120);
  assert.equal(last.damage,180);
  assert.equal(last.healing,4);
  assert.equal(last.triggers,3);
  assert.equal(last.finishes,1);
  assert.deepEqual(last.fourPiece,{sunkeep:1});
  const {columns,rows}=traceData(r);
  assert.deepEqual(rows.map(row=>row[columns.indexOf('four.sunkeep')]),[0,0,1]);
  assert.ok(Math.abs(last.end-2.5)<1e-8);
  assert.deepEqual(last.sets,{sunkeep:2,breach:1});
  assert.deepEqual(last.attacks,{heavy:180});
  assert.deepEqual(last.wounds,{boss:120});
  assert.deepEqual(reportData(r).timeline,traceData(r));
  const {r:campaign,hit:land}=fight('castellan',false);
  land(1);
  campaign.advance(3);
  assert.ok(!('timeline' in reportData(campaign)));
});

test('a shorter comparison ends on its own clock and an exact 60s test keeps every second',()=>{
  const a=fight('cantor'), b=fight();
  a.hit(243);
  a.r.advance(.05);
  for (let i=0;i<60;i++) {
    b.hit(1+i);
    for (let j=0;j<60;j++) b.r.advance(1/60);
  }
  const {step,current,other}=labTrace(a.r,b.r);
  assert.equal(step,1);
  assert.equal(current.length,1);
  assert.equal(current[0].end,.05);
  assert.equal(other.length,60);
  assert.deepEqual(other.map(row=>row.damage),Array.from({length:60},(_,i)=>i+1));
  b.r.advance(4.25);
  b.hit(10);
  const paired=labTrace(b.r,a.r);
  assert.equal(paired.step,2);
  assert.equal(paired.current.length,33);
  assert.equal(paired.current[0].damage,3);
  assert.equal(paired.current.at(-1).damage,10);
  assert.equal(paired.other.length,1);
  assert.deepEqual(labTrace(a.r).current,current);
});

test('grouping long sessions preserves the totals and the complete history fits the setup reader',()=>{
  const attempts=[];
  for (let j=1;j<=6;j++) {
    const {r,hit,wound}=fight();
    r.pathSets={sunkeep:0,breach:0};
    for (let i=0;i<j*700;i++) {
      hit(63+i,i%2===0,'heavy');
      wound(i%18);
      r.pathSets.sunkeep+=1;
      r.pathSets.breach+=2;
      r.advance(i===456?50:.75);
    }
    const {step,current}=labTrace(r);
    assert.ok(step>=8 && current.length<=60);
    for (const k of ['damage','hits','taken','crits','prevented','healing']) {
      assert.equal(current.reduce((n,b)=>n+b[k],0),r[k]);
    }
    assert.equal(current.reduce((n,b)=>n+b.triggers,0),3*700*j);
    attempts.push(reportData(r));
  }
  const text=JSON.stringify({format:'cirrus-reports-v1',attempts},null,2);
  assert.ok(Buffer.byteLength(text)<LAB_FILE_LIMIT);
  assert.deepEqual(readSetup(text).setup,labSetup(attempts[0].sandbox));
});

test('dummy preparation stays separate and an instant pause preserves the first hit',()=>{
  const {r,hit}=fight();
  const setup=supportLog(r);
  setup.healing+=1200;
  setup.dodges++;
  assert.deepEqual(r.sandbox.preparation,{healing:1200,dodges:1,perfects:0});
  assert.equal(r.dodges,0);
  assert.equal(r.healing,0);
  assert.deepEqual(labTrace(r).current,[]);
  hit(240);
  assert.equal(supportLog(r),r);
  const trace=labTrace(r).current;
  assert.equal(trace.length,1);
  assert.equal(trace[0].end,0);
  assert.equal(trace[0].damage,240);
  assert.deepEqual(traceData(r).rows[0].slice(0,5),[0,240,0,0,1]);
  r.advance(.5);
  supportLog(r).healing+=6;
  assert.equal(labTrace(r).current[0].healing,6);
  for (const sandbox of [undefined,{added:1,target:r.sandbox.target},{target:{type:'boss'}},
    {target:{type:'pack',packs:[{kind:'dummy'},{kind:'keeper'}]}}]) {
    const fresh={sandbox,hits:0};
    assert.equal(supportLog(fresh),fresh);
  }
});
