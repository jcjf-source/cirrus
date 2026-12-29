import test, {afterEach} from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../js/data.js';
import { labSection, labProfile } from '../js/lab_stats.js';
import { labBuild, inLabBook } from '../js/lab_model.js';
import { labSuit } from '../js/lab_gear.js';
import { PATH_SETS } from '../js/set_catalogue.js';
import { skillArt, formArt } from '../js/icons.js';

afterEach(()=>D.selectClass());
const tabs=['attributes','skills','powers'];
test('detailed sheets compare every path pair at the same threat without changing live skill, chart or gear books',()=>{
  const live={job:'penitent'};
  D.selectClass(live);
  const stars=D.TALENTS;
  const check=()=>{
    assert.equal(D.SKILLS,D.skillsFor(live));
    assert.equal(D.SETS,D.setsFor(live));
    assert.equal(D.TALENTS,stars);
  };
  const entries=PATH_SETS.map((s,i)=>{
    const build=labBuild({path:s.path,level:i%2?40:200,il:i%2?23:36,recipes:labSuit(s,s.id,i%2?23:36,true)});
    const profile=labProfile(build,13,live);
    check();
    assert.ok(profile.title.includes(s.name));
    assert.match(profile.sheet.groups.Survival.reduction.note,/Threat 14/);
    assert.ok(Object.values(profile.sheet.powers).some(p=>p.name===s.name+' (4)'));
    for (const tab of tabs) assert.equal(labSection(tab,profile,profile,true,'A',live),'');
    return profile;
  });
  for (const draft of entries) for (const prev of entries) {
    const same=draft.hero.job===prev.hero.job;
    if (draft===prev) continue;
    const attrs=labSection('attributes',draft,prev,false,'A',live);
    assert.ok(attrs.includes('Estimated '+D.weaponName(draft.hero).toLowerCase()+' DPS'));
    if (prev.hero.lvl!==draft.hero.lvl) assert.ok(attrs.includes('A · '));
    const details=labSection('skills',draft,prev,true,'A',live);
    const rows=(details.match(/class="sheet-skill"/g)||[]).length;
    if (same) assert.ok(rows<=6);
    else assert.equal(rows,12);
    if (!same) {
      assert.ok(details.includes(draft.title) && details.includes(prev.title));
      for (const {hero,sheet} of [draft,prev]) for (const id of D.ORDER) {
        const form=sheet.skills[id].technique;
        const icon=form?inLabBook(hero,live,()=>formArt(form)):skillArt(id,hero);
        assert.ok(icon && details.includes(icon),hero.job+' '+id);
      }
    }
    const powers=labSection('powers',draft,prev,true,'A',live);
    assert.ok(powers.includes('Gain') && powers.includes('Lose'));
    assert.ok(!/NaN|undefined/.test(attrs+details+powers));
    check();
  }
});

test('changing the threat previews armour mitigation on the same draft',()=>{
  const live={job:'gladiator'}, build=labBuild({path:'marksman'});
  const read=t=>labProfile(build,t,live).sheet.groups.Survival.reduction.value;
  assert.ok(read(0)>read(12));
});

test('skill comparisons include unlocks even when only the level changes',()=>{
  const live={job:'gladiator'};
  for (const path of ['castellan','cantor','marksman']) {
    const build=labBuild({path,level:1,stars:[],il:21,mods:{}});
    const low=labProfile(build,7,live), high=labProfile({...build,level:40},7,live);
    const gain=labSection('skills',high,low,true,'Build A',live);
    const lose=labSection('skills',low,high,true,'Build B',live);
    for (const key of D.ORDER) if (low.sheet.skills[key].locked) {
      const skill=D.skillsFor(low.hero)[key];
      assert.ok(gain.includes(skill.name) && lose.includes(skill.name));
      assert.ok(gain.includes('Build A · Locked until level '+skill.lvl));
      assert.ok(lose.includes('Locked until level '+skill.lvl));
    }
  }
});

test('two patrons give distinct active miracle comparisons, with no combat gain under an unlit sun',()=>{
  const live={job:'gladiator'};
  const entry=(patron,sun)=>labProfile(labBuild({path:'castellan',patron}),8,live,{sun});
  const dragon=entry('dragon','practice'), redactor=entry('redactor','practice');
  assert.notEqual(dragon.title,redactor.title);
  const changes=labSection('powers',dragon,redactor,true,'A',live);
  assert.match(changes,/Lay three blasts in a line/);
  assert.match(changes,/Recover 20 Umbra/);
  for (const sun of ['unlit','dark','relight']) {
    const a=entry('dragon',sun), b=entry('redactor',sun);
    assert.equal(a.active,false);
    assert.notEqual(a.patron,b.patron);
    assert.equal(labSection('powers',a,b,true,'A',live),'');
  }
});
