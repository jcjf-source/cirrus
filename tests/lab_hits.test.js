import test from 'node:test';
import assert from 'node:assert/strict';
import { labHits,hitLabels } from '../js/lab_hits.js';
import { labRules,labSetup,labKey } from '../js/lab_model.js';
import { readSetup,setupFile,linkedSetup,setupLink } from '../js/lab_exchange.js';
import { sameTrial } from '../js/lab_edit.js';

const setup=(rules,seed=1122)=>labSetup({build:{path:'gaoler'},target:{seed},rules});
const series=rolls=>Array.from({length:60},()=>[rolls.weapon(100,200),rolls.critical(.3)]);
test('a seed repeats hero hit rolls independently of other effects and of cosmetic randomness',()=>{
  const s=setup({repeat:true}), a=labHits(s), b=labHits(s);
  for (let i=0;i<40;i++) {
    assert.equal(a.weapon(127.25,175.5),b.weapon(127.25,175.5));
    for (let k=0;k<i%5;k++) { a.echo(); b.bleed(); Math.random(); }
    assert.equal(a.evade(),b.evade());
    assert.equal(a.critical(.31),b.critical(.31));
  }
  const reference=series(labHits(s));
  assert.deepEqual(reference,series(labHits(s)));
  assert.notDeepEqual(reference,series(labHits(setup({repeat:true},1123))));
  for (const key of ['bleed','echo','evade','blades','rain','wager']) {
    const x=labHits(s),y=labHits(s);
    for (let i=0;i<60;i++) assert.equal(x[key](),y[key]());
  }
  const rolls=labHits(s);
  assert.equal(new Set([rolls.bleed(),rolls.echo(),rolls.evade(),rolls.weapon(0,1),rolls.blades(),rolls.rain(),rolls.wager()]).size,7);
});

test('the extrema and midpoint are exact, guaranteed-only disables chance and all keeps a zero chance ineligible',()=>{
  const values={min:10.25,mid:30.625,max:51};
  for (const [weapon,value] of Object.entries(values)) {
    const {rules}=setup({weapon,crit:'all'});
    const x=labHits(setup(rules));
    assert.equal(x.weapon(10.25,51),value);
    assert.equal(x.critical(.01),true);
    assert.equal(x.critical(0),false);
    const y=labHits(setup({weapon,crit:'earned'}));
    assert.equal(y.critical(.8),false);
    assert.equal(y.weapon(10.25,51),value);
  }
  assert.equal(labHits(setup()),null);
  assert.deepEqual(labRules({repeat:1,weapon:'constructor',crit:['all']}),labRules());
});

test('24 roll configurations have distinct comparison rules and restore from files and links',()=>{
  const keys=new Set(), defaults=setup();
  for (const repeat of [true,false]) for (const weapon of ['normal','min','mid','max']) for (const crit of ['normal','earned','all']) {
    const s=setup({repeat,weapon,crit});
    keys.add(labKey(s));
    assert.equal(sameTrial(s,defaults),!repeat && weapon==='normal' && crit==='normal');
    assert.deepEqual(readSetup(setupFile(s)).setup,s);
    assert.deepEqual(linkedSetup(setupLink(s,'https://example.invalid/'),defaults).setup,s);
    assert.equal(hitLabels(s.rules).length,Number(repeat)+Number(weapon!=='normal')+Number(crit!=='normal'));
  }
  assert.equal(keys.size,24);
  assert.deepEqual(setup({repeat:false,weapon:'normal',crit:'normal'}),defaults);
});
