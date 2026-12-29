import test, {afterEach} from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../js/data.js';
import { fresh } from '../js/saves.js';
import { PATH_SETS } from '../js/set_catalogue.js';
import { practiceCrew } from '../js/practice.js';
import { labSetup, labSheet } from '../js/lab_model.js';
import { labGearDifferences } from '../js/lab_gear.js';
import { LAB_BOSSES, LAB_ENEMIES } from '../js/lab_targets.js';
import { fromCharacter, readSetup, setupFile, setupName, setupLink, linkedSetup, LAB_FILE_LIMIT } from '../js/lab_exchange.js';

const base='https://visitor:example@example.invalid/cirrus/?dev=lab&old=discard#private';
afterEach(()=>D.selectClass());

test('test a copy preserves a fresh character and never copies crew, inventory or account data',()=>{
  for (const job of ['gladiator','huntsman','penitent']) {
    const hero=fresh(job);
    hero.name='Name to exclude';
    hero.gear.sword.name='Name to exclude';
    hero.gear.sword.id=333222111;
    hero.bag.push({name:'Also secret'});
    const old=structuredClone(hero);
    const setup=fromCharacter(hero);
    const link=setupLink(setup,base);
    assert.equal(link.pathname,'/cirrus/');
    assert.equal(link.username,'');
    assert.equal(link.password,'');
    assert.doesNotMatch(link.search,/recipes|gear|old|hash/);
    assert.doesNotMatch(decodeURIComponent(link.href),/Name to exclude|Also secret|333222111|private|shards|parcel|account/);
    assert.deepEqual(linkedSetup(link).setup,setup);
    link.searchParams.set('adjusted','helm,helm,<script>,unknown');
    assert.equal(linkedSetup(link).note,'Adjusted to legal rolls · Helm');
    assert.equal(setup.build.job,job);
    assert.deepEqual(labGearDifferences(hero,hero.gear,setup.build.recipes),[]);
    assert.deepEqual(hero,old);
  }
});

test('all 18 mixed presets round-trip exact rolls, talents, skill positions and encounters',()=>{
  for (const [i,set] of PATH_SETS.entries()) {
    const p=practiceCrew('lab',new URLSearchParams({set:set.id,mix:'1',level:'200',il:'126'}));
    const hero=p.account.heroes[0];
    hero.bar=[...D.ORDER].reverse();
    const setup=fromCharacter(hero);
    assert.equal(setup.build.path,set.path);
    assert.equal(setup.build.stars.length,200);
    assert.deepEqual(setup.build.bar,hero.bar);
    assert.deepEqual(labGearDifferences(hero,hero.gear,setup.build.recipes),[]);
    const active=setup.build.recipes.sword.rolls;
    for (const k of Object.keys(active)) active[k]=37.29863;
    setup.rules.life=17;
    setup.rules.haste=true;
    setup.target.type=['boss','pack','empty'][i%3];
    setup.target.boss=LAB_BOSSES[i].id;
    setup.target.bossHp=18;
    setup.target.timer=60;
    setup.build.patron='duel';
    setup.target.sun=i%2?'dark':'custom';
    setup.target.manualOmens=['tough','verse','ash'];
    const draft=readSetup(setupFile(setup));
    assert.deepEqual(draft.setup,setup);
    assert.deepEqual(linkedSetup(setupLink(setup,base)).setup,setup);
    assert.deepEqual(labSheet(draft.setup.build,hero).hero,labSheet(setup.build,hero).hero);
  }
});

test('report imports select only a legal repeatable recipe, including the latest in a batch',()=>{
  const setup=labSetup({build:{path:'martyr',level:40},target:{type:'boss',boss:'pascal'}});
  const attempt={sandbox:{...setup,start:{life:19},added:1,alreadyHere:10},profile:{name:'omit'}};
  for (const file of [{format:'cirrus-report-v1',attempt},{format:'cirrus-reports-v1',attempts:[{},attempt]}]) {
    assert.deepEqual(readSetup(JSON.stringify(file)),{setup,added:true});
  }
});

test('handwritten links can select every boss and enemy without starting a fight',()=>{
  const setup=labSetup({target:{type:'empty',tier:7}});
  for (const {id} of LAB_BOSSES) {
    const next=linkedSetup(new URL('https://example.invalid/?dev=lab&boss='+id+'&hp=5&tier=13'),setup).setup;
    assert.equal(next.target.type,'boss');
    assert.equal(next.target.boss,id);
    assert.equal(next.target.bossHp,5);
    assert.equal(next.target.tier,12);
  }
  for (const {id} of LAB_ENEMIES) {
    const url=new URL('https://example.invalid/?dev=lab&enemy='+id+'&count=60&timer=30&distance=999');
    const {target}=linkedSetup(url,setup).setup;
    assert.equal(target.type,'pack');
    assert.equal(target.packs[0].kind,id);
    assert.equal(target.packs[0].count,20);
    assert.equal(target.distance,11);
  }
  assert.equal(setup.target.type,'empty');
  assert.equal(linkedSetup(new URL(base),setup),undefined);
});

test('invalid imports fail closed without changing the current class book',()=>{
  const setup=labSetup({build:{path:'marksman'}});
  const old=D.SKILLS;
  for (const mutate of [
    x=>x.build.path='unknown',x=>x.build.job='other',x=>x.build.level=201,
    x=>x.build.stars=['constructor'],x=>x.build.socket={id:'toString',skill:'bad'},
    x=>x.build.recipes.sword.key='set:pyre',x=>x.build.recipes.sword.name='<script>',
    x=>x.target.boss='not a real boss',x=>x.rules.safe='false'
  ]) {
    const file=JSON.parse(setupFile(setup));
    mutate(file.setup);
    assert.equal(readSetup(JSON.stringify(file)),undefined);
  }
  for (const text of ['x'.repeat(LAB_FILE_LIMIT+1),'{','{"format":"cirrus-sandbox-v2"}',null,'{}']) assert.equal(readSetup(text),undefined);
  assert.equal(linkedSetup(new URL(base.split('#')[0]+'#setup=%3f')).setup,undefined);
  assert.equal(D.SKILLS,old);
});

test('download names identify the set, levels and opponent with game IDs only',()=>{
  const p=practiceCrew('lab',new URLSearchParams({set:'foxfire',mix:'1',level:'40',il:'23'}));
  const setup=fromCharacter(p.account.heroes[0]);
  setup.target={type:'boss',boss:'pascal'};
  assert.equal(setupName(setup),'cirrus-marksman-foxfire4-noonglass3-lv40-il23-pascal.json');
  setup.target={type:'empty'};
  setup.rules.coach=true;
  assert.match(setupName(setup),/-empty-practice\.json$/);
  setup.target={type:'pack',packs:[{kind:'votary'}]};
  assert.match(setupName(setup),/-votary-practice\.json$/);
  assert.match(setupName({build:{path:'../crew'},target:{type:'boss',boss:'file://'}}),/^[a-z0-9-]+\.json$/);
});
