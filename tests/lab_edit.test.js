import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../js/data.js';
import { PATHS, pathOf } from '../js/paths.js';
import { PATH_SETS, wornCount } from '../js/set_catalogue.js';
import { newControls } from '../js/controls.js';
import { labDraft, labFitting, sameTrial, labMemories, storeLabBuild } from '../js/lab_edit.js';
import { PATRONS } from '../js/roster.js';
import { inLabBook, labSetup, labSheet, labKey } from '../js/lab_model.js';
import { labHero, labOverview, labSkills, labNumber } from '../js/lab_pages.js';
import { labEncounter } from '../js/lab_encounter.js';
import { LAB_BOSSES, LAB_ENEMIES, LAB_OMENS, labDuration, labTarget, labTargetKey, labOmens } from '../js/lab_targets.js';
import { labOptions, labSlot } from '../js/lab_gear.js';
import { editRoll, rollPanel, exactRoll } from '../js/lab_rolls.js';
import { compatible } from '../js/fragments.js';

afterEach(()=>D.selectClass());
function editor(raw) {
  const original=labSetup(raw), {hero:live}=labSheet(original.build);
  D.selectClass(live);
  const draft=labDraft(original,live);
  const show=()=>labSheet(draft.setup.build,live);
  const field=(key,v,n='',checked=true)=>draft.edit({
    id:typeof key==='string'?key:'',dataset:typeof key==='string'?{}:key,
    value:String(v??''),valueAsNumber:Number(n!==''?n:v),checked
  },show().hero);
  return {...draft,original,live,field,show};
}

test('all build presets select four correct pieces and optionally three from the partner, without changing the live book',()=>{
  const {live,field,show,setup}=editor();
  const snapshot=structuredClone(live), skills=D.SKILLS;
  for (const set of PATH_SETS) {
    field({class:set.job});
    field({path:set.path});
    assert.equal(setup.build.job,set.job);
    assert.equal(setup.build.path,set.path);
    for (const mix of [false,true]) {
      field({[mix?'mix':'suit']:set.id});
      const {hero,stats}=show();
      const other=PATH_SETS.find(s=>s.path===set.path && s!==set);
      assert.equal(wornCount(hero.gear,set),4);
      assert.equal(wornCount(hero.gear,other),mix?3:0);
      assert.equal(stats.sets[set.id],4);
      inLabBook(hero,live,()=>{
        assert.match(labHero(hero,setup.build),new RegExp('data-'+(mix?'mix':'suit')+'="'+set.id+'" aria-pressed="true"'));
        assert.ok(labOverview(hero,stats,{},new Map()).includes(set.rows.at(-1).text));
        assert.doesNotMatch(labSkills(hero,setup.build,newControls()),/undefined|NaN/);
      });
      assert.equal(D.SKILLS,skills);
    }
  }
  assert.deepEqual(live,snapshot);
});

test('class and path switches remember drafts, level gates, fragments and action positions independently',()=>{
  const {field,setup,show}=editor();
  field({path:'bloodletter'});
  field({class:'gladiator'});
  assert.equal(setup.build.path,'bloodletter');
  field('lab-level',72);
  field('lab-blank');
  field({position:'fissure'},5);
  field({mod:'chain'},'');
  field('lab-fragment','ash');
  field('lab-face','dark');
  field('lab-bind','chain');
  field('lab-outfit-level',52);
  const hero=show().hero;
  assert.equal(hero.lvl,72);
  assert.equal(hero.bar.at(-1),'fissure');
  assert.equal(hero.pts,72);
  assert.equal(hero.gear.sword.il,52);
  assert.deepEqual(hero.socket,{id:'ash',skill:'chain',eclipse:true});
  assert.equal(hero.mods.chain,undefined);
  field({class:'huntsman'});
  assert.equal(setup.build.level,72);
  assert.equal(setup.build.il,52);
  assert.deepEqual(setup.build.bar,D.ORDER);
  field({path:'marksman'});
  field('lab-level',1);
  field('lab-fragment','verse');
  assert.ok(compatible('verse',setup.build.socket.skill,show().hero));
  assert.equal(show().hero.mods.night,undefined);
  field({class:'gladiator'});
  assert.deepEqual(show().hero,hero);
  field('lab-kit');
  assert.deepEqual(setup.build.bar,D.ORDER);
  assert.deepEqual(setup.build.mods,pathOf(hero).kit);
  field('lab-original');
  assert.deepEqual(setup.build.mods,{});
  field({class:'huntsman'});
  assert.equal(setup.build.level,1);
  assert.equal(setup.build.path,'marksman');
});

test('reinforcements need the same build, rules and terrain but ignore insertion order, enemy count and distance',()=>{
  const {field,setup,original}=editor();
  const form=setup.build.mods.fissure;
  field({mod:'fissure'},'');
  assert.equal(sameTrial(original,setup),false);
  field({mod:'fissure'},form);
  field({target:'distance'},10);
  field({count:'0'},6);
  assert.equal(sameTrial(original,setup),true);
  field({rule:'safe'},'',0,false);
  assert.equal(sameTrial(original,setup),false);
  field({rule:'safe'},'',0,true);
  field({target:'tier'},8);
  assert.equal(sameTrial(original,setup),false);
  field({target:'tier'},original.target.tier);
  field({target:'seed'},12);
  assert.equal(sameTrial(original,setup),false);
});

test('all patron choices preview the finisher, survive sun changes and belong to the copied build',()=>{
  const {setup,original,field,show}=editor();
  for (const [id,text] of Object.entries(PATRONS)) {
    field('lab-patron',id);
    const expected=id==='stolen'?null:id;
    assert.equal(show().hero.patron,expected);
    assert.ok(labEncounter(setup).includes(text));
    assert.equal(labKey(setup),labKey(original));
    field('lab-sun','relight');
    assert.match(labEncounter(setup),/id="lab-patron" disabled/);
    assert.ok(!labEncounter(setup).includes(text));
    assert.equal(sameTrial(setup,original),false);
    field('lab-sun','practice');
    assert.equal(setup.build.patron,expected);
    assert.equal(sameTrial(setup,original),!expected);
  }
  for (const patron of ['constructor','__proto__','pascal']) assert.equal(labSetup({build:{patron}}).build.patron,null);
});

test('custom omens are canonical, retain choices and separate reports from different challenges',()=>{
  const {setup,original,field}=editor();
  field('lab-sun','custom');
  const bare=structuredClone(setup);
  assert.equal(LAB_OMENS.length,10);
  for (const o of [...LAB_OMENS].reverse()) field({omen:o.id},'',0,true);
  assert.deepEqual(labOmens(setup.target),LAB_OMENS.map(o=>o.id));
  assert.equal((labEncounter(setup).match(/data-omen="\w+" checked/g)||[]).length,LAB_OMENS.length);
  const key=labKey(setup);
  assert.notEqual(key,labKey(bare));
  assert.equal(sameTrial(setup,bare),false);
  field('lab-sun','practice');
  assert.equal(labKey(setup),labKey(original));
  assert.equal(sameTrial(setup,original),true);
  field('lab-sun','dark');
  assert.notEqual(labKey(setup),key);
  assert.match(labEncounter(setup),/id="lab-patron" disabled/);
  field('lab-sun','custom');
  assert.equal(labKey(setup),key);
  for (const o of LAB_OMENS) field({omen:o.id},'',0,false);
  assert.deepEqual(setup,bare);
  const raw={sun:'custom',manualOmens:['horde','elite','verse',null,'verse','<b>','toString','__proto__']};
  assert.deepEqual(labOmens(labTarget(raw)),['verse']);
});

test('Gear can stage one different piece or a 4 + 3 preset without changing the current build',()=>{
  for (const set of PATH_SETS) {
    const other=PATH_SETS.find(s=>s.path===set.path && s!==set);
    const family=PATH_SETS.find(s=>s.job===set.job && s.path!==set.path);
    const {setup:{build},live}=editor({build:{path:family.path,level:31,il:17,patron:'redactor'}});
    const before=structuredClone(build);
    for (const {slot} of set.pieces) {
      const one=labFitting(build,{set:set.id,slot});
      assert.equal(one.path,build.path);
      assert.equal(one.recipes[slot].key,'set:'+set.id);
      for (const s of Object.keys(D.SLOTS)) if (s!==slot) assert.equal(one.recipes[s],build.recipes[s]);
      assert.equal(labFitting(one,{set:set.id,slot}),one);
      const staged=labSlot(one,slot,one.recipes[slot]);
      const item=labSlot(one,slot,{...staged.recipe,il:34,rolls:{...staged.recipe.rolls,[staged.rolls[0].key]:97}}).item;
      const bagPiece=labFitting(build,{slot,item});
      assert.deepEqual(labSlot(bagPiece,slot,bagPiece.recipes[slot]).item,item);
      for (const s of Object.keys(D.SLOTS)) if (s!==slot) assert.equal(bagPiece.recipes[s],build.recipes[s]);
    }
    for (const mix of [true,false]) {
      const suit=labFitting(build,{set:set.id,mix});
      assert.deepEqual([suit.path,suit.level,suit.il,suit.patron],[set.path,31,17,'redactor']);
      const {gear}=labSheet(suit,live).hero;
      assert.equal(wornCount(gear,set),4);
      assert.equal(wornCount(gear,other),mix?3:0);
    }
    assert.deepEqual(build,before);
    assert.equal(labFitting(build,{set:'bad'}),build);
    assert.equal(labFitting(build,{set:set.id,slot:'missing'}),build);
    assert.equal(labFitting(build,{set:PATH_SETS.find(s=>s.job!==set.job).id}),build);
  }
});

test('boss, pack and timed target controls preserve dormant options and identify comparable fights',()=>{
  const {field,setup}=editor();
  field({target:'timer'},30);
  field({target:'dummyLife'},10);
  assert.equal(labDuration(setup.target),30);
  const timed=labKey(setup);
  field('lab-more');
  assert.equal(labDuration(setup.target),0);
  field({count:'0'},23);
  assert.deepEqual(setup.target.packs.map(r=>r.count),[19,1]);
  field({kind:'1'},'keeper');
  field({trait:'1'},'blaze');
  assert.equal(setup.target.packs[1].trait,'blaze');
  field({kind:'1'},'dummy');
  assert.equal(setup.target.packs[1].trait,'');
  field({remove:'1'});
  field({count:'0'},1);
  assert.equal(labKey(setup),timed);
  field({type:'boss'});
  field({boss:'nightfall'});
  const one=labKey(setup);
  field({target:'bossHp'},5);
  assert.notEqual(labKey(setup),one);
  assert.equal((labEncounter(setup).match(/data-boss="/g)||[]).length,LAB_BOSSES.length);
  field({type:'pack'});
  assert.equal(labKey(setup),timed);
  assert.equal((labEncounter(setup).match(/<option value="(?:dummy|keeper)"/g)||[]).length,2);
  for (const foe of LAB_ENEMIES) assert.ok(labEncounter(setup).includes('value="'+foe.id+'"'));
  const clamped=labTarget({timer:22,dummyLife:0,bossHp:200});
  assert.deepEqual([clamped.timer,clamped.dummyLife,clamped.bossHp],[0,1,100]);
  assert.notEqual(labTargetKey({timer:10}),labTargetKey({timer:30}));
  assert.notEqual(labTargetKey({dummyLife:10}),labTargetKey({dummyLife:100}));
  assert.equal(labTargetKey({type:'empty',timer:10}),labTargetKey({type:'empty'}));
});

test('typed values and sliders use the actual rounded roller for every item kind, stat and class',()=>{
  for (const job of Object.keys(PATHS)) {
    const {setup,show,live}=editor({build:{path:Object.keys(PATHS[job])[0]}});
    const b=setup.build;
    for (const slot of Object.keys(b.recipes)) for (const part of labOptions(b,slot)) {
      const {recipe,rolls}=labSlot(b,slot,{key:part.key,il:32,quality:76});
      b.recipes[slot]=recipe;
      const {hero}=show();
      const view=inLabBook(hero,live,()=>rollPanel(hero,b,slot));
      assert.doesNotMatch(view,/undefined|NaN/);
      assert.equal((view.match(/type="range"/g)||[]).length,rolls.length);
      for (const r of rolls) {
        const value=Number((r.value*(r.percent?100:1)).toFixed(4));
        const q=exactRoll(hero,slot,recipe,r.key,value);
        const check=labSlot(hero,slot,{...recipe,rolls:{[r.key]:q}}).rolls.find(row=>row.key===r.key);
        assert.ok(Math.abs(check.value-r.value)<1e-6,part.name+' · '+r.key);
      }
    }
  }
});

test('roll edits handle replacement, caps, empty slots, invalid level and full-kit sweeps',()=>{
  const {setup,show}=editor(), b=setup.build;
  const field=(slot,id,dataset={},value='',type='change')=>editRoll(b,slot,{id,dataset,value,valueAsNumber:value===''?NaN:Number(value)},type);
  field('sword','lab-piece',{},'base:0');
  field('sword','lab-lines',{},4);
  field('sword','lab-il',{},190);
  field('sword','lab-il');
  assert.equal(b.recipes.sword.il,190);
  const pool=labSlot(b,'sword',b.recipes.sword);
  const newLine=pool.pool.find(k=>!pool.recipe.affixes.includes(k));
  field('sword','',{affix:'0'},newLine);
  assert.equal(b.recipes.sword.affixes[0],newLine);
  field('sword','lab-imprint',{},pool.imprints[0].id);
  field('sword','lab-temper',{},500);
  field('sword','',{slide:'min'},15,'input');
  field('sword','',{value:'max'},1e20);
  assert.deepEqual([b.recipes.sword.rolls.min,b.recipes.sword.rolls.max],[15,100]);
  assert.equal(show().hero.gear.sword.temper,D.TEMPER_MAX);
  field('helm','lab-piece',{},'empty');
  assert.ok(!show().hero.gear.helm);
  field('sword','',{allLevel:''},'','click');
  field('sword','',{allQuality:'100'},'','click');
  assert.equal(b.il,190);
  assert.equal(show().hero.gear.sword.myth,pool.imprints[0].id);
  for (const r of Object.values(b.recipes)) {
    assert.equal(r.il,190);
    assert.ok(Object.values(r.rolls).every(n=>n===100));
  }
  assert.ok(labNumber(show().stats.life).length<=6);
});

test('rarity edits keep mundane bases wearable and expose only the matching controls',()=>{
  const {setup,show}=editor(), b=setup.build;
  const set=(slot,id,value,dataset={})=>editRoll(b,slot,{id,dataset,value:String(value)},'change');
  const view=slot=>rollPanel(show().hero,b,slot);
  set('sword','lab-piece','base:0');
  assert.match(view('sword'),/id="lab-rarity".*Common.*Enchanted.*value="2" selected>Rare/);
  set('sword','lab-lines',4);
  set('sword','lab-imprint','daybreak');
  assert.equal(show().hero.gear.sword.myth,'daybreak');
  assert.match(view('sword'),/item-sword-0\.webp/);
  assert.doesNotMatch(view('sword'),/item-sword-daybreak\.webp/);
  set('sword','lab-rarity',1);
  assert.equal(show().hero.gear.sword.rarity,1);
  assert.match(view('sword'),/id="lab-lines"><option value="1" selected>1<\/option><option value="2">2/);
  assert.doesNotMatch(view('sword'),/id="lab-imprint"/);
  set('sword','lab-lines',2);
  set('sword','lab-piece','base:1');
  set('sword','',0,{allQuality:'100'});
  assert.equal(show().hero.gear.sword.myth,undefined);
  assert.equal(b.recipes.sword.rarity,1);
  assert.equal(b.recipes.sword.affixes.length,2);
  assert.deepEqual(Object.values(b.recipes.sword.rolls),[100,100,100,100]);
  set('sword','lab-rarity',0);
  assert.equal(show().hero.gear.sword.rarity,0);
  assert.equal(Object.keys(b.recipes.sword.rolls).length,2);
  assert.doesNotMatch(view('sword'),/id="lab-lines"|data-affix=/);
  set('ring','lab-piece','base:0');
  set('ring','lab-rarity',0);
  assert.ok(show().hero.gear.ring.imp);
  assert.doesNotMatch(view('ring'),/data-quality=|data-slide=|id="lab-lines"/);
  set('sword','lab-piece','starter');
  assert.deepEqual(show().hero.gear.sword.dmg,[9,13]);
  assert.doesNotMatch(view('sword'),/id="lab-rarity"|data-slide=|data-quality=/);
  assert.match(view('sword'),/id="lab-temper"/);
  set('sword','lab-piece','myth:daybreak');
  assert.equal(show().hero.gear.sword.rarity,3);
  assert.doesNotMatch(view('sword'),/id="lab-rarity"/);
});

test('forge previews describe inferred levels, retain them for roll edits and clear them on rarity change',()=>{
  const {setup,show}=editor(), b=setup.build;
  b.recipes.sword=labSlot(b,'sword',{key:'base:0',il:25,raisedFrom:4,raisedVia:12,
    affixes:['dmg','crit','echo'],rerolled:{dmg:12,crit:25}}).recipe;
  const view=()=>rollPanel(show().hero,b,'sword');
  assert.match(view(),/Forge replay · Lv 4 → 12 → 25/);
  assert.match(view(),/Recut Lv 12/);
  assert.match(view(),/Recut Lv 25/);
  editRoll(b,'sword',{dataset:{quality:'100'}},'click');
  const model=labSlot(b,'sword',b.recipes.sword);
  assert.equal(model.recipe.raisedVia,12);
  assert.deepEqual(model.recipe.rerolled,{dmg:12,crit:25});
  assert.ok(model.rolls.every(r=>r.value===r.hi));
  editRoll(b,'sword',{id:'lab-rarity',dataset:{},value:'1'},'change');
  assert.doesNotMatch(view(),/Forge replay|Recut Lv/);
  assert.equal(b.recipes.sword.rerolled,undefined);
});

test('two isolated slots survive reload, sanitize stale data, and still work in memory if storage is denied',()=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage');
  const storage=new Map();
  try {
    const {setup,field,live}=editor(), slots={};
    Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{
      setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)
    }});
    storeLabBuild(slots,'A',setup.build);
    field({class:'penitent'});
    storeLabBuild(slots,'B',setup.build);
    field('lab-level',50);
    assert.equal(slots.B.level,40);
    assert.equal(storage.size,1);
    assert.deepEqual(labMemories(live),slots);
    const [key]=storage.keys();
    storage.set(key,JSON.stringify({A:{path:'invalid'},B:slots.B,C:slots.A}));
    assert.deepEqual(labMemories(live),{B:slots.B});
    Object.defineProperty(globalThis,'sessionStorage',{configurable:true,get(){throw Error('private');}});
    assert.deepEqual(labMemories(live),{});
    assert.equal(storeLabBuild(slots,'B',setup.build),false);
    assert.equal(slots.B.level,50);
  } finally {
    if (old) Object.defineProperty(globalThis,'sessionStorage',old);
    else delete globalThis.sessionStorage;
  }
});

test('testing fixed rolls and returning to normal keeps the draft and the starting build comparable',()=>{
  const {field,setup,original,show}=editor();
  const stats=show().stats;
  field({hit:'repeat'},'',0,true);
  field({hit:'weapon'},'mid');
  field({hit:'crit'},'earned');
  assert.equal(sameTrial(setup,original),false);
  const html=labEncounter(setup);
  assert.match(html,/data-hit="repeat" checked/);
  assert.match(html,/value="mid" selected>Midpoint/);
  assert.match(html,/value="earned" selected>Guaranteed only/);
  assert.deepEqual(show().stats,stats);
  field({hit:'repeat'},'',0,false);
  field({hit:'weapon'},'normal');
  field({hit:'crit'},'normal');
  assert.deepEqual(setup,original);
  assert.ok(sameTrial(setup,original));
});

test('the preview distinguishes skill criticals under One Perfect Shot and exposes combat overrides',()=>{
  const {build}=labSetup({build:{path:'marksman'}});
  const {hero,stats}=labSheet(build);
  assert.equal(stats.crit,0);
  assert.ok(stats.skillcrit>0);
  const rendered=inLabBook(hero,{job:'gladiator'},()=>labOverview(hero,stats,{},new Map(),{repeat:true,weapon:'max',crit:'all'}));
  assert.match(rendered,/Weapon crit<\/small><b>0%/);
  assert.ok(rendered.includes('One Perfect Shot · Skill crit <b>'+Math.round(stats.skillcrit*100)+'%'));
  assert.match(rendered,/Repeat hit rolls · Maximum weapon damage · Critical hits · All eligible hits/);
});
