import test, {afterEach} from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../js/data.js';
import { labDraft, sameTrial } from '../js/lab_edit.js';
import { setupFile, readSetup, setupLink, linkedSetup } from '../js/lab_exchange.js';
import { labSetup, labSheet, labKey } from '../js/lab_model.js';
import { labProfile } from '../js/lab_stats.js';
import {
  LAB_BOSSES, LAB_TIER, labTarget, labScale, labThreat, referenceDrop, scaleLabel
} from '../js/lab_targets.js';

afterEach(()=>D.selectClass());

test('enemy scaling is optional, stays in the design range and never weakens an encounter',()=>{
  const base=labTarget();
  for (const reference of [null,undefined,0,-1,'200',NaN,Infinity,true,{},[]]) {
    assert.deepEqual(labTarget({reference}),base);
  }
  assert.equal(labTarget({reference:201}).reference,200);
  assert.equal(labTarget({reference:36.7}).reference,37);
  assert.equal(labScale(),1);
  for (const {id:boss} of LAB_BOSSES) {
    for (let tier=0;tier<=12;tier++) {
      const t=labTarget({type:'boss',boss,tier});
      const normal=referenceDrop(t);
      assert.equal(normal,D.itemLevel(labThreat({...t,tier:LAB_TIER}),D.LEVEL_CAP));
      assert.equal(labScale(t),1);
      for (const reference of [1,normal,normal+1,100,200]) {
        const factor=labScale({...t,reference});
        assert.ok(Number.isFinite(factor));
        assert.equal(factor,reference<=normal?1:D.grow(reference)/D.grow(normal));
        if (tier>0) {
          const lower={...t,reference,tier:tier-1};
          for (const curve of [D.scaleHp,D.scaleDmg,D.armourAt]) {
            assert.ok(curve(labThreat(t))*factor>curve(labThreat(lower))*labScale(lower));
          }
        }
      }
    }
  }
});

test('Use weapon captures a fixed benchmark that survives A/B, a new weapon and an imported report',()=>{
  const initial=labSetup({build:{path:'marksman',level:200,il:171},target:{type:'boss',tier:7}});
  const {setup,edit,replace}=labDraft(initial);
  const {hero}=labSheet(setup.build);
  assert.ok(edit({id:'lab-match',dataset:{}},hero));
  assert.equal(setup.target.reference,171);
  assert.notEqual(labKey(setup),labKey(initial));
  assert.equal(sameTrial(setup,initial),false);
  const factor=labScale(setup.target), key=labKey(setup);
  assert.ok(edit({id:'lab-outfit-level',valueAsNumber:40,dataset:{}},hero));
  assert.equal(labSheet(setup.build).hero.gear.sword.il,40);
  replace(labSetup({build:{path:'cantor',il:28}}).build);
  assert.equal(labScale(setup.target),factor);
  assert.equal(labKey(setup),key);
  assert.match(scaleLabel(setup.target),/^Gear Lv 171 · [\d,.]+×$/);
  assert.deepEqual(readSetup(setupFile(setup)).setup,setup);
  assert.deepEqual(linkedSetup(setupLink(setup,'https://example.invalid/')).setup,setup);
  const report=JSON.stringify({format:'cirrus-report-v1',attempt:{sandbox:setup}});
  assert.deepEqual(readSetup(report).setup,setup);
  assert.ok(edit({dataset:{target:'reference'},valueAsNumber:210}));
  assert.equal(setup.target.reference,200);
  assert.ok(edit({id:'lab-unscale',dataset:{}}));
  assert.deepEqual(setup.target,initial.target);
  assert.equal(labKey(setup),labKey(initial));
});

test('an encounter link and all classes in the comparison sheet use the same scaled armour requirement',()=>{
  const base=labSetup({build:{path:'castellan',level:200,il:200}});
  for (const fight of ['boss=pascal','enemy=votary']) {
    const {target}=linkedSetup({search:'?dev=lab&'+fight+'&tier=8&ref=200'},base).setup;
    assert.equal(target.reference,200);
    const threat=labThreat(target), half=D.armourAt(threat)*labScale(target);
    for (const path of ['castellan','falconer','martyr']) {
      const {build}=labSetup({build:{...base.build,path,recipes:undefined}});
      const {armour,reduction}=labProfile(build,threat,base.build,target).sheet.groups.Survival;
      assert.equal(reduction.value,armour.value/(armour.value+half));
      assert.ok(reduction.note.includes(Math.round(half).toLocaleString('en-GB')));
      assert.match(reduction.note,/enemy scaling/);
      assert.match(labProfile(build,threat,base.build).sheet.groups.Survival.reduction.note,/At Threat/);
    }
  }
});
