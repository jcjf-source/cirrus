// node tools/lab-playtest.mjs [--only builds|lessons|scaling|clock|rules|packs|bosses] [--boss pascal] [--verbose]
// Run every trial in one session so stale timers, actors and reports can surface.
// Import the renderer and mobile input shim before any game module.
import { headlessGame } from './headless.mjs';
import assert from 'node:assert/strict';
import { parseArgs } from 'node:util';
import { swapActions } from '../js/action_bar.js';
import { comparable, reportData, reportsOf } from '../js/combat_report.js';
import { ORDER, TRAITS, telegraphScale } from '../js/data.js';
import { onFloor } from '../js/footprint.js';
import { labTrace, eventBin } from '../js/lab_trace.js';
import { labEvents } from '../js/lab_events.js';
import { labRoll, labSlot, labSuit } from '../js/lab_gear.js';
import { captureLab, labKey } from '../js/lab_model.js';
import { readSetup } from '../js/lab_exchange.js';
import { reinforceLab, runLab } from '../js/lab_runtime.js';
import { LAB_BOSSES, LAB_ENEMIES, labTargetName, labOmens, hasLabPatron } from '../js/lab_targets.js';
import { pathId } from '../js/paths.js';
import { SOUL_LIMIT } from '../js/penitent_skills.js';
import { PATH_SETS } from '../js/set_catalogue.js';
import { setRank, setResults } from '../js/set_effects.js';

const { values } = parseArgs({ options: {
  only: { type: 'string' }, boss: { type: 'string' }, verbose: { type: 'boolean' },
} });
const suites = { builds, lessons, scaling, clock, rules, packs, bosses };
const only = values.only || (values.boss && 'bosses');
if (only && !Object.hasOwn(suites, only)) throw Error('Unknown suite: ' + only);
if (values.boss && (only !== 'bosses' || !LAB_BOSSES.some(b => b.id === values.boss)))
  throw Error('Use --boss with a sandbox boss ID, e.g. --boss pascal');

const started = Date.now();
let label, runs = 0, state;
function mark(name) {
  label = name;
  state = 1122;
  if (values.verbose) console.log('  ' + name);
}
mark('sandbox setup');
Math.random = () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 2 ** 32;
// Several court floors use canvas paths. Combat, animations, reports,
// delayed effects and AI still run with the picture and UI mocked out.
globalThis.Path2D = class { constructor() { return new Proxy({}, { get: () => () => {} }); } };
location.search = '?dev=lab';
innerWidth = 390;
innerHeight = 844;
const writes = [];
localStorage.setItem = localStorage.removeItem = key => writes.push(key);
const g = headlessGame();
assert.ok(g.dev && g.practice?.lab && g.in.touch);
const chart = structuredClone(g.conquest);
const startingShards = g.s.shards;
const rigs = new Map([[g.s.job, g.hero]]);
const plain = { path: 'marksman', level: 40, il: 23, recipes: labSuit({ job: 'huntsman' }, '', 23), stars: [], mods: {} };
const live = () => g.foes.filter(e => !e.dead);
const frame = () => g.step(1 / 30);
function play(seconds, attack = false) {
  g.in.attack = attack;
  for (let i = 0; i < seconds * 30; i++) frame();
  g.in.attack = false;
}
function until(done, seconds, message, action) {
  for (let i = 0; i < seconds * 30 && !done(); i++) {
    action?.(i);
    frame();
  }
  assert.ok(done(), message);
}

// Skip only the asynchronous loading screen and GPU warmup. sail() builds
// the same island synchronously when no preconstructed scene was supplied.
g.depart = async (voyage, prepare) => {
  await g.invite(voyage);
  assert.ok(prepare());
  assert.notEqual(g.sail(voyage), false);
  g.summon();
  g.paused = false;
  g.hero.cape.update = g.hero.waist.update = () => {}; // same as headlessGame on the first rig
  return true;
};

function noRewards() {
  const { s, report: r } = g;
  assert.deepEqual(g.conquest, chart, 'Practice changed the campaign chart');
  assert.equal(g.save(), false);
  assert.deepEqual(writes, [], 'Practice wrote to storage');
  assert.deepEqual([s.xp, s.clears, s.shards, s.bag.length, s.parcel.length, g.loot.length], [0, 0, startingShards, 0, 0, 0]);
  assert.deepEqual([r.rewards.length, r.spoils.xp, r.spoils.shards, r.spoils.items.size], [0, 0, 0, 0]);
  assert.ok(!s.finished && !g.atShip, 'Unexpected return to ship');
  if (r.seconds>0 || r.hits || r.taken || r.pathSets) {
    const { current,step }=labTrace(r);
    assert.ok(current.length<=60);
    for (const key of ['damage','taken','healing','hits','crits']) {
      const total=current.reduce((n,bin)=>n+bin[key],0);
      assert.ok(Math.abs(total-r[key])<1e-7*Math.max(1,total),'Timeline missed '+key);
    }
    const counts=Object.values(r.pathSets || {}).reduce((n,k)=>n+k,0);
    assert.equal(current.reduce((n,bin)=>n+bin.triggers,0),counts);
    const four=Object.values(r.fourPiece || {}).reduce((n,k)=>n+k,0);
    assert.equal(current.reduce((n,bin)=>n+bin.finishes,0),four);
    const {rows,skipped}=labEvents(r);
    if (!skipped) {
      const totals=current.map(()=>({damage:0,hits:0,crits:0,taken:0,triggers:0,finishes:0}));
      for (const e of rows) {
        const sum=totals[eventBin(e.at,step,current.length)];
        if (e.type==='hit') {
          sum.damage+=e.amount;
          sum.hits++;
          if (e.crit) sum.crits++;
        } else if (e.type==='wound') sum.taken+=e.amount;
        else if (e.type==='trigger') sum.triggers+=e.amount;
        else if (e.type==='four') sum.finishes+=e.amount;
      }
      for (const [i,sum] of totals.entries()) for (const [key,value] of Object.entries(sum))
        assert.ok(Math.abs(current[i][key]-value)<1e-7*Math.max(1,value),r.site+' · hit log missed '+key+' in interval '+i);
    }
  }
}

async function start(raw) {
  const old = { hero: g.hero, job: g.s.job, p: g.p, world: g.world, report: g.report };
  assert.ok(await runLab(g, raw));
  runs++;
  const { hero, p, s, report, practice: { lab } } = g;
  assert.ok(!g.settingUpLab && !g.paused && g.mode === 'play');
  assert.ok(p !== old.p && report !== old.report && old.report?.result !== 'live');
  assert.ok(!old.world?.g.parent && g.world.g.parent === g.scene, 'Previous island is still attached');
  assert.ok(!g.cine && !g.boss && !g.bossDead && !g.objective && !g.world.lock && !g.wall && !g.outro);
  for (const list of ['tasks', 'foes', 'fallers', 'bolts', 'loot']) assert.equal(g[list].length, 0, 'Stale ' + list);
  if (old.job !== s.job) assert.ok(!old.hero.root.parent && !old.hero.cape.m.parent, 'Previous rig is still attached');
  if (rigs.has(s.job)) assert.ok(rigs.get(s.job) === hero, 'Recreated a cached rig');
  else rigs.set(s.job, hero);
  assert.equal(g.account.heroes.length, rigs.size);
  assert.ok(hero.root.parent === g.scene && hero.cape.m.parent === g.scene);
  assert.equal(!!g.quiver, s.job === 'huntsman');
  assert.equal(!!g.bell, s.job === 'penitent');
  assert.equal(report.result, 'live');
  assert.equal(report.drill, labKey(lab));
  assert.equal(reportsOf(s)[0],report);
  assert.equal(report.site, labTargetName(lab.target));
  assert.deepEqual(report.sandbox.target, lab.target);
  assert.deepEqual(s.omens, labOmens(lab.target));
  assert.equal(s.patron,lab.build.patron);
  assert.deepEqual(report.sandbox.rules, lab.rules);
  assert.deepEqual(report.sandbox.build, lab.build);
  assert.equal(report.sandbox.sheetDps, Math.round(g.st.dps));
  assert.equal(report.sandbox.start.life,p.hp);
  assert.equal(report.sandbox.start.umbra,p.um);
  assert.deepEqual([s.job, pathId(s), s.lvl, s.tier], [lab.build.job, lab.build.path, lab.build.level, lab.target.tier]);
  assert.deepEqual([report.profile.job, pathId(report.profile), report.profile.level], [s.job, pathId(s), s.lvl]);
  assert.equal(p.hp, Math.max(1, Math.round(g.st.life * lab.rules.life / 100)));
  assert.ok(p.hp > 0 && !p.dead && Number.isFinite(g.st.max));
  const full = lab.rules.full || lab.rules.infinite;
  assert.equal(p.um, full ? 100 : g.quiver ? 50 : 40);
  if (g.bell) assert.equal(g.bell.count, full ? SOUL_LIMIT : 1);
  assert.equal(g.practice.safe, lab.rules.safe);
  assert.equal(g.practice.wide, lab.rules.wide);
  g.world.callShip = () => assert.fail('Sandbox tried to summon the ship');
  frame(); // reach the real court and let Missions install its encounter
  if (lab.target.type !== 'boss') assert.ok(g.objective?.lab && !g.boss);
  noRewards();
}

async function builds() {
  const byJob = Object.groupBy(PATH_SETS, set => set.job);
  const { Scene } = await import('../js/three.js');
  const studio = new Scene(), models = new Map();
  // Interleave jobs to exercise both fresh and cached hero + weapon rigs.
  const all = Object.values(byJob);
  for (let i = 0; i < Math.max(...all.map(a => a.length)); i++) for (const list of all) {
    const set = list[i];
    if (!set) continue;
    const other = list.find(s => s !== set && s.path === set.path);
    mark(set.id + ' + ' + other.id);
    const recipes = labSuit(set, set.id, 32, true);
    const weapon = labRoll(recipes.sword, [0, 37.5, 100][i % 3]);
    weapon.temper = 2;
    weapon.rolls.max = 93.125;
    recipes.sword = labSlot(set, 'sword', weapon).recipe;
    const level = i % 2 ? 200 : 40;
    const target = { type: 'pack', distance: 3, packs: [{ kind: 'dummy', count: 3 }] };
    const model = g.studioModel(studio,set.job);
    studio.remove(model.root,model.cape.m);
    assert.equal(!!model.archer,set.job==='huntsman');
    assert.equal(!!model.penitent,set.job==='penitent');
    assert.ok(model !== g.hero && (g.labModels?.size || 0) <= 2);
    if (models.has(set.job)) assert.equal(model,models.get(set.job),'New mannequin on a repeated preview');
    models.set(set.job,model);
    await start({ target, build: { path: set.path, recipes, level } });
    assert.equal(g.mannequin,model,'Class switch lost the preview mannequin');
    assert.deepEqual([pathId(g.s), g.s.job, g.s.lvl], [set.path, set.job, level]);
    assert.equal(setRank(g, set.id), 4);
    const secondary = other.pieces.filter(p => !set.pieces.some(q => q.slot === p.slot)).length;
    assert.equal(secondary,3);
    assert.equal(setRank(g, other.id), secondary);
    const profile = g.report.profile;
    assert.equal(profile.stars.length + g.s.pts, level);
    assert.deepEqual(profile.mods, g.s.mods);
    assert.deepEqual(Object.fromEntries(setResults(g.report).map(r => [r.set.id, r.tier])),
      { [set.id]: 4, [other.id]: secondary });
    assert.equal(live().length, 3);
    g.press('chain'); // different art for each class, same mobile button
    frame();
    assert.equal(g.p.act?.id, 'chain');
    play(2.2, true);
    assert.ok(g.report.damage > 0 && g.report.result === 'live' && g.p.hp > 0);
    assert.deepEqual(captureLab(g).build.recipes, recipes);
    const saved=JSON.stringify({format:'cirrus-report-v1',attempt:reportData(g.report)});
    assert.deepEqual(readSetup(saved)?.setup,captureLab(g));
    noRewards();
  }
  assert.equal(rigs.size, all.length);
  console.log('Builds passed · ' + PATH_SETS.length + ' hybrid loadouts across ' + all.length + ' classes');
}

// Follow the same prompts a player sees, including real actions, cooldowns,
// windups and travel. Nothing calls a set handler or directly hurts a foe.
async function lessons() {
  const {lessonFor} = await import('../js/lab_lessons.js');
  const {practiceHint,lessonGoal} = await import('../js/path_coach.js');
  const failures=[];
  for (const {id,name} of PATH_SETS) {
    mark(name);
    const {setup}=lessonFor(id,g.s);
    await start(setup);
    const {p,report:r,in:input}=g;
    const oldTouch=input.touch;
    const log=[];
    let complete=false;
    for (let i=0;i<30*22;i++) {
      Object.assign(input,{attack:false,whirl:false,mx:0,my:0,ground:null,touch:false});
      const hint=practiceHint(g,1/30,g.fighting());
      const cue=hint?.slot, a=p.act;
      const target=g.bell?.witness || g.target(60);
      if(hint && log.at(-1)!==hint.say[0]) log.push(hint.say[0]);
      if (hint?.say[0].startsWith(name)) {
        assert.ok(r.pathSets?.[id] > 0, name + ' lesson ended before the first set effect');
        assert.ok(r.fourPiece?.[id] >= lessonGoal(id), name + ' lesson ended before its four-piece effect');
        if (id==='foxfire') {
          const { rows }=labEvents(r);
          const snap=rows.findIndex(e=>e.type==='four' && e.id==='foxfire');
          assert.ok(snap>0 && rows[snap-1].crit && rows[snap-1].id==='heavy',
            'The third shot completes Foxfire before the fan');
        }
        if (id==='wake') {
          const { rows }=labEvents(r);
          const lantern=rows.findIndex(e=>e.type==='trigger' && e.id==='wake');
          assert.ok(lantern>0 && rows[lantern-1].type==='hit' && rows[lantern-1].id==='whirl',
            'Whirlwind must connect before the lanterns light');
        }
        complete=true;
        break;
      }
      if (target) {
        const x=target.x-p.x,z=target.z-p.z,d=Math.hypot(x,z) || .01;
        input.ground={x:target.x,z:target.z};
        if (id==='wayfarer' && g.bell.garb.rose) {
          input.mx=z/d;input.my=-x/d;
        } else if (id==='turnkey' && hint && !cue) {
          input.mx=-x/d;input.my=-z/d;
        } else if (!g.quiver && d>2.3 && (!a || a.id==='whirl')) {
          input.mx=x/d;input.my=z/d;
        }
        if(a) {
          if (a.id==='attack' && a.n===2 && !a.up) input.attack=id==='noonglass' && !a.lit;
          if (a.id==='whirl' && p.arena) input.whirl=id==='loom' && a.n<4;
        } else if (cue && !p.buf && !p.rollBuffer) {
          if (cue==='dodge') {input.mx=x/d;input.my=z/d;}
          const guard=id==='sunkeep' && (cue==='fissure' || !p.arena.seals);
          if (!guard || live().some(e=>e.st==='wind' && e.w<.16)) g.press(cue);
        }
      }
      frame();
    }
    Object.assign(input,{touch:oldTouch,attack:false,whirl:false,mx:0,my:0,ground:null});
    if (!complete) {
      console.log('FAILED',id,r.pathSets,r.fourPiece,r.paths,log.slice(-6));
      failures.push(id);
    } else if (values.verbose) {
      console.log('    '+id+' · '+r.hits+' hits · '+r.pathSets[id]+' triggers · four-piece ×'+r.fourPiece[id]+' · '+log.slice(0,6).join(' / '));
    }
    noRewards();
  }
  assert.deepEqual(failures,[]);
  console.log('Lessons passed · '+PATH_SETS.length+' set effects activated via combat prompts');
}


async function scaling() {
  const {labProfile}=await import('../js/lab_stats.js');
  const close=(x,y)=>Math.abs(x-y)<Math.max(1,y)*1e-9;
  const build={...plain,level:200,il:200,recipes:labSuit({job:'huntsman'},'',200)};
  const pack={type:'pack',tier:7,distance:5,packs:[{kind:'votary',count:1},{kind:'hound',count:1}]};
  const rules={safe:false};
  mark('normal pack for reference');
  await start({build,target:pack,rules});
  const normal=live().map(e=>e.max);
  assert.equal(g.labScale,1);
  mark('level 200 foe and horde, armour and reinforcement');
  const field={...pack,reference:200};
  await start({build,target:field,rules});
  const factor=g.labScale, lab=g.practice.lab;
  assert.ok(Number.isFinite(factor) && factor>1e6);
  assert.ok(normal.length===2 && live().every((e,i)=>close(e.max,normal[i]*factor)));
  const defence=labProfile(lab.build,g.threat,g.s,lab.target).sheet.groups.Survival.reduction.value;
  assert.ok(defence>0 && defence<.99);
  const e=live()[0], hp=g.p.hp;
  g.p.inv=0;
  assert.ok(g.hurt(e.dmg,e,'enemy'));
  const wound=g.report.recent[0];
  assert.ok(close(wound.raw,e.dmg*factor*telegraphScale('enemy',false)));
  assert.ok(close(hp-g.p.hp,Math.round(wound.raw*(1-defence))));
  assert.ok(g.p.hp>0 && g.p.hp<hp);
  const gain=await reinforceLab(g,{...pack,reference:30,packs:[{kind:'votary',count:1}]});
  assert.equal(gain,1);
  assert.equal(g.practice.lab.target.reference,200);
  assert.equal(live().at(-1).max,e.max);
  const boss={type:'boss',boss:'pascal',tier:7,bossHp:3};
  mark('normal Pascal');
  await start({build:plain,target:boss});
  const original=g.boss.max;
  assert.equal(g.labScale,1);
  mark('Pascal at item level 200');
  await start({build,target:{...boss,reference:200}});
  const raised=g.boss.max;
  assert.ok(close(raised,original*g.labScale));
  until(()=>!g.boss.immune && !g.cine,15,'Scaled boss stayed immune');
  play(3.5,true);
  assert.ok(g.boss?.hp>0 && g.report.bossDamage>0);
  assert.ok(live().every(e=>Number.isFinite(e.hp) && e.max<Number.MAX_SAFE_INTEGER));
  assert.equal(readSetup(JSON.stringify({format:'cirrus-report-v1',attempt:reportData(g.report)})).setup.target.reference,200);
  mark('reference unchanged after switch');
  await start({build:{path:'martyr',level:8},target:{...boss,reference:200}});
  assert.equal(g.boss.max,raised);
  mark('back to ordinary enemies');
  await start({build:plain,target:pack});
  assert.equal(g.labScale,1);
  assert.deepEqual(live().map(e=>e.max),normal);
  console.log('Scaling passed · level 200 health, damage, armour, reinforcements, boss and reset');
}


async function clock() {
  const { toggleLabClock, queueLabFrame } = await import('../js/lab_clock.js');
  const rules = {speed:.25, frames:true};
  const target = {type:'pack',timer:10,distance:4,packs:[{kind:'dummy',count:1}]};
  mark('quarter speed, freeze, input queue and individual frames');
  await start({build:plain,target,rules});
  const {p,report:r} = g;
  const time = g.rt;
  play(1);
  assert.ok(Math.abs(g.rt-time-.25)<1e-8);
  assert.equal(r.seconds,0);
  toggleLabClock(g);
  const still = [g.time,g.rt,p.x,p.z,r.hits,r.seconds];
  g.press('attack');
  play(1);
  assert.deepEqual([g.time,g.rt,p.x,p.z,r.hits,r.seconds],still);
  assert.ok(!p.act);
  queueLabFrame(g);
  frame();
  assert.equal(p.act?.id,'attack');
  const step = p.act.t;
  play(.5);
  assert.equal(p.act.t,step);
  for (let i=0;i<59;i++) queueLabFrame(g);
  play(2);
  assert.ok(Math.abs(g.rt-time-1.25)<1e-8);
  assert.ok(r.hits>0 && r.seconds>0 && r.seconds<1);
  assert.equal(r.sandbox.steps,60);
  const paused = r.seconds;
  play(1);
  assert.equal(r.seconds,paused);
  toggleLabClock(g);
  play(40,true);
  assert.equal(r.result,'clear');
  assert.equal(r.seconds,10);
  assert.equal(r.sandbox.steps,60);
  noRewards();

  mark('freeze an enemy mid-attack and buffer a roll');
  await start({build:{path:'castellan'},target:{type:'pack',distance:3,packs:[{kind:'votary'}]},rules:{frames:true}});
  const e = live()[0];
  until(()=>e.st==='wind' && e.w>.1,10,'No attack warning');
  toggleLabClock(g);
  const before = [e.st,e.w,e.x,e.z,g.p.hp,g.time,g.rt];
  play(2);
  assert.deepEqual([e.st,e.w,e.x,e.z,g.p.hp,g.time,g.rt],before);
  g.press('dodge');
  queueLabFrame(g);
  frame();
  assert.equal(g.p.act?.id,'dodge');
  assert.ok(e.w<before[1]);
  assert.equal(g.report.sandbox.steps,1);
  noRewards();

  mark('fresh start forgets the paused animation');
  queueLabFrame(g);
  await start({build:plain,target});
  assert.equal(g.labClock,null);
  play(2,true);
  assert.ok(g.report.hits>0);
  assert.equal(g.report.sandbox.steps,undefined);
  noRewards();
  console.log('Clock passed · quarter speed, frame stepping, attack, roll, timer and reset');
}

async function rules() {
  mark('refills and dummy');
  const build = { ...plain, path: 'cantor', recipes: labSuit({ job: 'penitent' }, '', 23) };
  const target = { type: 'pack', packs: [{ kind: 'dummy' }], hp: 100, tier: 12 };
  await start({ build, target, rules: { safe: true, life: 42, infinite: true, haste: true, wide: true } });
  const drain = () => {
    Object.assign(g.p, { um: 2, dodges: 0, leaps: 0, dodgeT: .1, leapT: .1 });
    for (const id of ORDER) g.p.cds[id] = 5;
    g.bell.earned = 0;
    g.bell.sync();
    frame();
  };
  drain();
  assert.deepEqual([g.p.um, g.bell.count, g.p.dodges, g.p.leaps], [100, SOUL_LIMIT, 2, 2]);
  assert.ok(ORDER.every(k => !g.p.cds[k]));
  const [dummy] = live(), { x, z } = dummy;
  assert.ok(dummy.labDummy);
  const hp = g.p.hp;
  g.hurt(1e9, dummy, 'enemy');
  assert.equal(g.p.hp, hp);
  const direct = g.hit(dummy, 1e5, { knock: 35, lift: 12 });
  assert.ok(direct > dummy.max);
  g.harm(dummy, 321, 'effects');
  g.bleed(dummy);
  play(6);
  assert.deepEqual([dummy.x, dummy.z, dummy.hp, dummy.st], [x, z, dummy.max * .6, 'rest']);
  assert.equal(g.report.outgoing.bleed.hits, 8);
  assert.equal(g.report.damage, direct + 321 + g.report.outgoing.bleed.damage);
  assert.equal(g.report.result, 'live');
  noRewards();

  mark('timed dummy, opening and finishing bonuses');
  let old;
  for (const [timer,dummyLife] of [[10,100],[30,60],[60,10]]) {
    await start({build:{...build,level:200}, target:{...target,timer,dummyLife}});
    const d=live()[0], r=g.report;
    assert.equal(d.hp, d.max*(dummyLife/100));
    play(.5);
    assert.equal(r.seconds,0);
    g.hit(d,5000);
    const first=r.damage;
    assert.ok(first>0);
    g.paused=true;
    play(.5);
    g.paused=false;
    assert.equal(r.seconds,0);
    g.step(1/30,15); // One real frame after a long background-tab stall.
    assert.equal(r.seconds,1/30);
    play(timer);
    assert.equal(r.seconds,timer);
    assert.equal(r.result,'clear');
    assert.equal(g.objective.labClear,true);
    const data=structuredClone(reportData(r));
    g.hit(d,10000);
    play(.2);
    assert.deepEqual(structuredClone(reportData(r)),data);
    assert.equal(d.hp,d.max*(dummyLife/100));
    if (old) assert.equal(comparable(old,r),false);
    old=r;
  }

  mark('patron miracles under all light settings and fixed dummy life under Long Candles');
  for (const sun of ['practice','carry','relight','unlit','custom','dark']) {
    await start({build:{...build,patron:'redactor'}, target:{...target,sun,manualOmens:['thin','mend','glare'],dummyLife:10}});
    g.p.um=0;
    g.miracle();
    assert.equal(g.p.um,hasLabPatron({sun})?20:0);
    const [anchor]=live();
    play(.5);
    assert.equal(anchor.hp,anchor.max*.1);
    g.hit(anchor,1500);
    play(1);
    assert.equal(anchor.hp,anchor.max*.1);
    noRewards();
  }

  mark('seeded hits, fixed damage and critical overrides');
  const hits = async (rules,seed=1913) => {
    await start({build:plain,target:{...target,seed},rules});
    const [d]=live();
    const strikes=Array.from({length:24},()=>g.hit(d,1));
    const crits=g.report.crits;
    g.hit(d,1,{crit:true});
    assert.equal(g.report.crits,crits+1,'Guaranteed critical failed');
    g.hit(d,1,{dot:1});
    assert.equal(g.report.crits,crits+1,'Damage over time became a critical hit');
    noRewards();
    return {strikes,crits};
  };
  const sequence=await hits({repeat:true});
  for (let i=0;i<91;i++) Math.random();
  assert.deepEqual(await hits({repeat:true}),sequence);
  assert.notDeepEqual(await hits({repeat:true},413),sequence);
  const low=await hits({crit:'earned',weapon:'min'});
  const high=await hits({crit:'all',weapon:'max'});
  assert.equal(low.crits,0);
  assert.equal(high.crits,24);
  assert.ok(low.strikes[0]<high.strikes[0]);
  assert.equal(new Set(low.strikes).size,1);
  assert.equal(new Set(high.strikes).size,1);

  mark('boss life scaling');
  const boss={type:'boss',boss:'pascal'};
  await start({build,target:boss});
  assert.equal(g.labHits,null,'Fixed rolls leaked into the next fight');
  const life=g.boss.max, attempt=g.report;
  await start({build,target:{...boss,bossHp:5}});
  assert.ok(Math.abs(g.boss.max-life*5)<1);
  assert.equal(comparable(attempt,g.report),false);

  mark('normal costs, defeat and immediate replay');
  await start({ build, target: { type: 'empty' }, rules: { full: false, safe: false } });
  drain();
  assert.ok(g.p.um < 100 && !g.bell.count);
  assert.deepEqual([g.p.dodges, g.p.leaps], [0, 0]);
  assert.ok(ORDER.every(k => g.p.cds[k] > 4));
  // Changes from the native ability screen must survive the retry button.
  assert.ok(swapActions(g.s, 'chain', 'leap'));
  g.s.mods.chain = 'perjury';
  const draft = captureLab(g);
  assert.deepEqual(draft.build.bar, g.s.bar);
  assert.equal(draft.build.mods.chain, 'perjury');
  g.hurt(1e9, { kind: 'votary' }, 'enemy');
  assert.ok(g.p.dead && g.report.result === 'death');
  assert.equal(await reinforceLab(g, {}), 0);
  noRewards();
  await start(); // retry button uses captureLab, before the death panel can arrive
  assert.deepEqual(captureLab(g), draft);
  assert.deepEqual(g.report.profile.bar, draft.build.bar);
  assert.equal(g.report.profile.mods.chain, 'perjury');
  play(2);
  assert.ok(g.mode === 'play' && !g.p.dead && !live().length && g.report.result === 'live');
  console.log('Rules passed · refill, haste, health, immunity, dummy, sun, omens, patron, defeat and retry');
}

async function packs() {
  mark('Second Verse keeps the report open through resurrection');
  const wave={sun:'custom',manualOmens:['verse','tough'],hp:7,packs:[{kind:'votary',count:20}]};
  await start({build:plain,target:wave});
  const max=live()[0].max;
  for (const e of live()) g.harm(e,1e9,'effects');
  const returning=g.objective.returning;
  assert.ok(returning>0);
  assert.equal(live().length,0);
  play(.25);
  assert.equal(g.report.result,'live');
  until(()=>g.objective.returning===0,3,'No enemies returned');
  assert.equal(live().length,returning);
  for (const e of live()) {
    assert.equal(e.max,max);
    assert.equal(e.hp,e.max/2);
    g.harm(e,1e9,'effects');
  }
  until(()=>g.report.result==='clear',2,'Second Verse did not finish');
  noRewards();

  mark('empty court');
  await start({ build: plain, target: { type: 'empty', tier: 7 } });
  play(1);
  assert.ok(!live().length && !g.objective.labClear && g.report.result === 'live');
  const enemies = LAB_ENEMIES.filter(e => e.id !== 'dummy');
  const champions = enemies.filter(e => e.champion);
  const rows = [
    ...enemies.map(e => ({ kind: e.id, count: 1, trait: '' })),
    ...champions.map((e, i) => ({ kind: e.id, count: 1, trait: TRAITS[i % TRAITS.length].id })),
  ];
  let attempts = 0;
  const hurt = g.hurt;
  g.hurt = function (...args) { attempts++; return hurt.apply(this, args); };
  for (let i = 0; i < rows.length; i += 5) {
    const packs = rows.slice(i, i + 5);
    mark(packs.map(p => p.kind + (p.trait && '/' + p.trait)).join(', '));
    const n = await reinforceLab(g, { packs, hp: 10, distance: 4 });
    assert.equal(n, packs.length);
    assert.equal(g.report.sandbox.alreadyHere,0);
    assert.equal(g.report.sandbox.added,n);
    assert.equal(comparable(g.report,structuredClone(g.report)),false);
    assert.ok(!g.objective.labClear && g.report.result === 'live');
    assert.deepEqual(live().map(e => [e.kind, e.elite?.id || '']), packs.map(p => [p.kind, p.trait]));
    assert.ok(live().every(e => onFloor(g.objective.B, e.x, e.z, e.r) && e.hp === e.max && !e.born));
    play(3);
    until(() => g.report.result === 'clear', 10, 'Pack did not clear', () => {
      for (const e of live()) g.harm(e, 1e9, 'effects');
    });
    assert.ok(g.objective.labClear && live().length === 0 && g.p.hp === g.st.life);
    noRewards();
  }
  g.hurt = hurt;
  assert.ok(attempts > 0, 'Hostile packs never attempted to strike');

  mark('mixed reinforcements near the rim');
  const B = g.objective.B;
  Object.assign(g.p, { x: B.x, z: B.z + B.r - 1 });
  g.world.clampPos(g.p, .5);
  g.hero.face = 0;
  assert.equal(await reinforceLab(g, { packs: [{ kind: 'dummy', count: 2 }], distance: 3 }), 2);
  const previous = live(), oldReport = g.report;
  g.p.cds.fissure = 3;
  g.p.um = 17;
  const n = await reinforceLab(g, { packs: [{ kind: 'hound', count: 2 }, { kind: 'votary', count: 18 }], distance: 3 });
  assert.equal(n, 18);
  assert.ok(previous.every(e => live().includes(e)) && oldReport.result === 'left');
  assert.deepEqual([g.p.cds.fissure, g.p.um], [3, 17]);
  const report = g.report;
  assert.deepEqual([report.sandbox.alreadyHere, report.sandbox.added], [2, 18]);
  assert.deepEqual(report.sandbox.placed.map(row=>[row.kind,row.count]),[['hound',2],['votary',16]]);
  assert.match(report.drill, /\.extra\./);
  assert.equal(await reinforceLab(g, {}), 0);
  assert.ok(g.report === report && live().length === 20 && live().every(e => onFloor(B, e.x, e.z, e.r)));
  play(1);
  noRewards();
  await start({ build: plain, target: { type: 'empty' } });
  play(2);
  assert.ok(!live().length && !g.objective.labClear && g.report.damage === 0);
  console.log('Packs passed · ' + enemies.length + ' enemies, ' + champions.length + ' champions, 20-body cap and mixed waves');
}

async function bosses() {
  const list = LAB_BOSSES.filter(b => !values.boss || b.id === values.boss);
  for (const { id, node } of list) {
    mark('boss ' + id);
    await start({ build: plain, target: { type: 'boss', boss: id, tier: 0 } });
    const b = g.boss;
    assert.equal(b?.who, id);
    assert.equal(g.s.node, node.id);
    assert.equal(await reinforceLab(g, {}), 0);
    // The Orchard Widow stays aloft until a shot severs a silk knot.
    until(() => !b.immune && !g.cine, 15, 'Boss never became vulnerable', () => {
      g.in.attack = !!b.aimPoints?.length;
    });
    play(2.2, true);
    assert.ok(Number.isFinite(b.hp) && b.hp > 0 && g.report.damage > 0, 'Opening volley failed');
    // Shorten only the health bars. hit() respects guards, phase floors,
    // transformations and immunity. The real death sequence must conclude.
    until(() => g.report.result === 'clear', 45, 'Boss fight did not resolve', i => {
      if (!b.dead && !b.immune && i % 3 === 0) g.hit(b, 1e8, { proc: true, knock: 0 });
    });
    assert.ok(g.bossDead && b.dead && !g.boss && !g.foes.includes(b) && !g.world.lock && !g.wall);
    assert.ok(g.report.bossDamage > 0 && g.p.hp > 0);
    noRewards();
  }
  // Each next fight checks the previous cleanup. Cover the final one too.
  mark('reset after last boss');
  await start({ build: plain, target: { type: 'empty' } });
  play(1);
  assert.ok(!live().length && g.report.result === 'live');
  console.log('Bosses passed · ' + list.length + ' entrances, attacks, defeats and resets');
}

try {
  for (const [name, suite] of Object.entries(suites)) if (!only || only === name) await suite();
  noRewards();
  console.log('Sandbox passed · ' + runs + ' runs, no rewards or saves (' + ((Date.now() - started) / 1000).toFixed(1) + 's)');
} catch (error) {
  console.error('Sandbox failed at ' + label + ' after ' + runs + ' runs');
  throw error;
}
