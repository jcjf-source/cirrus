import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../js/data.js';
import { PATHS, pathId, pickPath } from '../js/paths.js';
import { PATH_SETS } from '../js/set_catalogue.js';
import { newAccount } from '../js/saves.js';
import { practiceCrew } from '../js/practice.js';
import { swapActions } from '../js/action_bar.js';
import { labRoll, labSlot } from '../js/lab_gear.js';
import { captureLab, labBuild, labKey, labOutfit, labSetup, labSheet, labTitle } from '../js/lab_model.js';
import { runLab, installLab, nameLabReport, reinforceLab } from '../js/lab_runtime.js';
import { startReport, comparable, reportData } from '../js/combat_report.js';
import { labReport } from '../js/lab_report.js';

afterEach(()=>D.selectClass());

function scene(query='') {
  const practice=practiceCrew('lab',new URLSearchParams(query));
  const account=practice.account, s=account.heroes[0];
  const st=D.statsOf(s.gear,s.talents,s.lvl,s);
  return {dev:true,practice,account,s,st,threat:s.tier,conquest:account.chart,p:{hp:st.life,um:100,cds:{}}};
}
test('a lab deep link uses the suit’s class, keeps both tiers and leaves all other modes capped',()=>{
  for (const set of PATH_SETS) {
    const g=scene('class=gladiator&path=cantor&set='+set.id+'&mix=1&level=200&il=32');
    const b=g.practice.lab.build;
    const second=PATH_SETS.find(s=>s!==set && s.path===set.path);
    assert.equal(g.s.job,set.job);
    assert.equal(g.s.lvl,200);
    assert.equal(pathId(g.s),set.path);
    assert.equal(g.s.gear.sword.il,32);
    assert.equal(g.st.sets[set.id],4);
    assert.equal(g.st.sets[second.id],3);
    assert.equal(labOutfit(b),set);
    assert.equal(g.practice.lab.target.type,'empty');
    assert.deepEqual(captureLab(g),g.practice.lab);
  }
  assert.equal(D.LEVEL_CAP,40);
  assert.notEqual(practiceCrew('marksman',new URLSearchParams('level=200')).level,200);
});

test('an edited recipe is bounded, cannot supply an item or power, and cannot corrupt the active class',()=>{
  const g=scene('class=huntsman');
  const before=D.SKILLS;
  const raw=JSON.parse('{"path":"__proto__","stars":["<script>"],"socket":{"id":"constructor","skill":"attack"},"bar":["roar"],"recipes":{"sword":{"name":"fake","id":8,"key":"set:pyre","st":{"life":1e50}}}}');
  const b=labBuild({...raw,level:500,il:-1,mods:{night:'__proto__',chain:'missing'}},g.s);
  assert.deepEqual([b.job,b.path,b.level,b.il,b.bar,b.socket,b.stars],['gladiator','castellan',200,1,D.ORDER,null,null]);
  const {hero}=labSheet(b,g.s);
  assert.deepEqual(hero.mods,{});
  assert.equal(hero.gear.sword.set,undefined);
  assert.ok(hero.gear.sword.st.life!==1e50);
  assert.equal(D.SKILLS,before);
  assert.deepEqual(labSetup({rules:{life:Infinity,safe:0,full:'no',haste:true}}).rules,
    {safe:true,full:true,life:100,haste:true,infinite:false,wide:false});
});

test('changing path in the ordinary Skills panel preserves the existing chart on every class',()=>{
  for (const job of Object.keys(PATHS)) {
    const g=scene('class='+job);
    const next=Object.keys(PATHS[job])[1];
    assert.equal(g.practice.lab.build.stars,null);
    assert.ok(pickPath(g.s,next));
    assert.ok(swapActions(g.s,'chain','fissure'));
    delete g.s.mods.night;
    const edited=captureLab(g).build;
    const {hero,stats}=labSheet(edited,g.s);
    assert.ok(Array.isArray(edited.stars));
    assert.equal(pathId(hero),next);
    assert.deepEqual(hero.bar,g.s.bar);
    assert.deepEqual(hero.mods,g.s.mods);
    assert.deepEqual(hero.talents,g.s.talents);
    assert.equal(stats.dps,D.statsOf(g.s.gear,g.s.talents,g.s.lvl,g.s).dps);
  }
});

test('tempering or locking a piece in Gear keeps every unchanged slider, even after another level sweep',()=>{
  const g=scene('path=marksman');
  const b=g.practice.lab.build;
  for (const [k,r] of Object.entries(b.recipes)) b.recipes[k]=labSlot(b,k,labRoll(r,37.5)).recipe;
  g.s.gear=labSheet(b,g.s).hero.gear;
  g.s.gear.helm.locked=true;
  g.s.gear.boots.temper=1;
  const after=captureLab(g).build;
  for (const [k,r] of Object.entries(after.recipes)) {
    assert.deepEqual(r.rolls,b.recipes[k].rolls,k);
    assert.equal(r.temper,k==='boots'?1:0);
  }
  const raise=recipe=>labSlot(b,'sword',{...recipe,il:50}).item;
  assert.deepEqual(raise(after.recipes.sword),raise(b.recipes.sword));
  const high=labSlot(b,'sword',labRoll(b.recipes.sword,100));
  g.s.gear.sword.dmg[0]=high.item.dmg[0];
  const changed=captureLab(g).build;
  assert.equal(changed.recipes.sword.rolls.max,37.5);
  assert.equal(labSheet(changed,g.s).hero.gear.sword.dmg[0],high.item.dmg[0]);
});

test('unspent points and options hidden by level gates are preserved for future tests',()=>{
  const g=scene();
  const advanced=labBuild({path:'cantor',level:200,socket:{id:'ash',skill:'night',eclipse:true}},g.s);
  const {hero}=labSheet(advanced,g.s);
  const manual=Object.keys(hero.talents).slice(1,111);
  const early=labBuild({...advanced,stars:manual,level:1},g.s);
  assert.equal(labSheet(early,g.s).hero.mods.night,undefined);
  assert.equal(labSheet(early,g.s).hero.socket,null);
  assert.equal(advanced.socket.id,'ash');
  const back=labSheet({...early,level:200},g.s).hero;
  assert.deepEqual(back.mods,hero.mods);
  assert.deepEqual(back.socket,advanced.socket);
  assert.equal(back.pts,90);
  assert.deepEqual(Object.keys(back.talents).slice(1),manual);
});

test('a failed or unauthorized crossing cannot switch the rig or mutate the current build',async()=>{
  const real=newAccount();
  const live={s:real.heroes[0],conquest:real.chart,account:real,practice:null};
  const before=structuredClone(real);
  assert.equal(installLab(live),false);
  assert.equal(await runLab(live),false);
  assert.equal(await reinforceLab(live),0);
  assert.deepEqual(real,before);
  const g=scene();
  const active=structuredClone(g.s), now=structuredClone(g.practice.lab);
  const next={build:{path:'cantor'},target:{type:'pack',packs:[{kind:'wisp'}]}};
  g.paused=false;
  g.depart=async()=>false;
  assert.equal(await runLab(g,next),false);
  assert.ok(!g.paused && !g.settingUpLab);
  g.paused=true;
  g.depart=async()=>{throw Error('preflight');};
  await assert.rejects(runLab(g,next),/preflight/);
  assert.ok(g.paused && !g.settingUpLab);
  assert.deepEqual(g.s,active);
  assert.deepEqual(g.practice.lab,now);
  assert.equal(D.SKILLS,D.skillsFor(g.s));
});

test('reports keep the actual recipes and opening state without item identifiers, and can recreate the build',()=>{
  const g=scene('path=bloodletter');
  const tryRoll=quality=>{
    const b=g.practice.lab.build;
    for (const [slot,r] of Object.entries(b.recipes)) b.recipes[slot]=labSlot(b,slot,labRoll(r,quality)).recipe;
    const {hero,stats}=labSheet(b,g.s);
    Object.assign(g.s,hero);
    g.st=stats;
    g.p={hp:stats.life,um:100,cds:{}};
    g.practice.lab.target.type='pack';
    startReport(g,'Training dummy');
    nameLabReport(g);
    g.report.strike(g.s,{hp:100},325,false,'attack');
    g.report.stop('clear',g.s);
    return g.report;
  };
  const low=tryRoll(0), before=structuredClone(low.sandbox), high=tryRoll(100);
  assert.ok(comparable(low,high));
  assert.deepEqual(low.sandbox,before);
  assert.ok(low.sandbox.sheetDps<high.sandbox.sheetDps);
  const exported=JSON.parse(JSON.stringify(reportData(high)));
  assert.equal(labKey(exported.sandbox),high.drill);
  assert.ok(!JSON.stringify(exported.sandbox).includes(String(g.s.gear.sword.id)));
  assert.deepEqual(labSetup(exported.sandbox,g.s).build,g.practice.lab.build);
  assert.match(labReport(high.sandbox,low.sandbox),/Changed/);
  assert.doesNotMatch(labReport(low.sandbox),/Changed|undefined|NaN/);
  high.sandbox.added=1;
  assert.ok(!comparable(low,high) && !comparable(high,high));
});

test('the first hit freezes edits made after spawning and keeps the original starting health',()=>{
  const g=scene(), original=g.p.hp;
  startReport(g,'Training dummy');
  nameLabReport(g);
  assert.ok(pickPath(g.s,'bloodletter'));
  g.s.gear.sword.temper=3;
  g.p.hp-=10;
  g.report.strike(g.s,{hp:150},50,false,'attack');
  const {sandbox,profile}=g.report, before=structuredClone(sandbox);
  assert.equal(sandbox.start.life,original);
  assert.equal(sandbox.build.path,'bloodletter');
  assert.equal(sandbox.build.recipes.sword.temper,3);
  assert.equal(sandbox.sheetDps,Math.round(D.statsOf(g.s.gear,g.s.talents,g.s.lvl,g.s).dps));
  assert.match(profile.name,/Bloodletter/);
  g.s.gear.sword.temper=4;
  g.report.strike(g.s,{hp:100},50,false,'attack');
  assert.deepEqual(sandbox,before);
});
test('a complete realm suit and a complete path suit both appear in the title, portrait first',()=>{
  let matches=0;
  for (const set of PATH_SETS) for (const shared of D.setsFor(set).filter(s=>!s.path)) {
    if (set.pieces.some(p=>shared.pieces.some(q=>q.slot===p.slot))) continue;
    const build=labBuild({path:set.path});
    for (const s of [set,shared]) for (const {slot} of s.pieces) {
      build.recipes[slot]=labSlot(set,slot,{key:'set:'+s.id,il:23}).recipe;
    }
    assert.equal(labOutfit(build),set);
    assert.ok(labTitle(build).endsWith(set.name+' + '+shared.name));
    assert.equal(D.heroLook(labSheet(build,{job:'gladiator'}).hero.gear).set,set.id);
    matches++;
  }
  assert.equal(matches,3);
});

test('reports identify the requested mixed pack and the exact groups that fit in a crowded court',()=>{
  const g=scene();
  g.practice.lab.target=labSetup({target:{type:'pack',packs:[
    {kind:'votary',count:3,trait:'aegis'},{kind:'hound',count:4},
  ]}}).target;
  startReport(g,'Mixed pack');
  nameLabReport(g);
  const r=g.report.sandbox, names=r.target.packs;
  assert.match(labReport(r),/Pack · 3 × Hallowed Gilded Votary · 4 × /);
  Object.assign(r,{alreadyHere:15,added:5,placed:[names[0],{...names[1],count:2}]});
  const html=labReport(r);
  assert.match(html,/Added · 3 × Hallowed Gilded Votary · 2 × /);
  assert.match(html,/Requested · 3 × Hallowed Gilded Votary · 4 × /);
  assert.match(html,/5 of 7 added to 15 survivors/);
  assert.equal(names[1].count,4);
});

test('a four-piece suit and its seven-piece hybrid have distinct titles throughout Sandbox',()=>{
  for (const set of PATH_SETS) {
    const kit=scene('set='+set.id).practice.lab.build;
    const pair=scene('set='+set.id+'&mix=1').practice.lab.build;
    assert.match(labTitle(pair),/4 \+ 3/);
    assert.doesNotMatch(labTitle(kit),/4 \+ 3/);
    assert.notEqual(labTitle(kit),labTitle(pair));
  }
});
