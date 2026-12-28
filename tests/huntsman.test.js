import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../js/data.js';
import { bowSlot, HUNT, BOW_STARTER } from '../js/hunting_skills.js';
import { fresh, newAccount, decode, mergeAccount } from '../js/saves.js';
import { snapshot, validBuild } from '../js/loadouts.js';
import { compatible, chooseFragment, fragmentInfo } from '../js/fragments.js';
import { practiceCrew } from '../js/practice.js';
import { dressTrials, trialChoices, trialOf, TRIAL_BUILDS, MYTHIC_BUILDS, SOLO_BUILDS } from '../js/trials.js';
import { walkUrl } from '../js/explore.js';
import { skillPreview } from '../js/skill_rules.js';
import { advance, arcPins, capacity, flight, freshContact, landing, quarry } from '../js/arrow_paths.js';
import { foe, ground, origin, range } from './bow_range.js';
import { canSever } from '../js/star_cues.js';
import { starMetrics } from '../js/star_results.js';
import { StarRecord } from '../js/star_record.js';
import { matchingStars, starReading } from '../js/star_preview.js';
import { remember, echoShape } from '../js/court_rules.js';
import { formArt, skillArt } from '../js/icons.js';
import { fronted } from '../js/stairway.js';
import { SIGNATURES } from '../js/spoils.js';

const wire = crew => decode(JSON.stringify(crew));
afterEach(() => { D.selectClass(); dressTrials(false); });

test('new characters start with their own weapon, book and six controls', () => {
  const h = fresh('huntsman'), gl = fresh();
  assert.equal(gl.job, 'gladiator');
  assert.equal(h.gear.sword.name, BOW_STARTER);
  assert.notEqual(gl.gear.sword.name, BOW_STARTER);
  assert.equal(D.skillsFor(h), HUNT);
  assert.equal(D.skillsFor(gl).fissure.name, 'Earthsplitter');
  assert.deepEqual(D.CLASSES.huntsman.skills, ['recall','volley','phantom','snare','deadeye','royal']);
  assert.deepEqual(Object.keys(HUNT), D.ORDER);
  for (const [slot, skill] of Object.entries(HUNT)) {
    assert.equal(bowSlot(skill.action), slot);
    assert.equal(bowSlot(slot), slot);
    assert.equal(skill.mods.filter(m => !m.technique).length, 3);
    assert.equal(new Set(skill.mods.map(m => m.id)).size, skill.mods.length);
    for (const m of skill.mods) if (m.technique) assert.equal(bowSlot(m.id), slot);
    assert.ok(skill.cost >= 0 && skill.mult > 0 && skill.cd > 0);
  }
  assert.deepEqual(Object.values(HUNT).filter(s => s.lvl === 1).map(s => s.action), ['recall','volley']);
  assert.equal(bowSlot('dodge'), 'dodge');
  D.selectClass(h);
  assert.equal(D.SLOTS.sword, 'War bow');
  assert.equal(D.SKILLS.leap.name, 'Phantom Step');
  assert.equal(D.TALENTS.dK.name, 'False Home');
  assert.equal(D.MYTHICS.find(m => m.id === 'daybreak').name, 'The Empty Perch');
  D.selectClass(gl);
  assert.notEqual(D.SLOTS.sword, 'War bow');
  assert.equal(D.SKILLS.leap.name, 'Eclipse Leap');
  assert.equal(D.TALENTS.dK.name, 'Naked to the Sky');
  assert.equal(D.BASES.sword[0].name, 'Arena Slab');
});

test('a mixed crew, both skill loadouts and a recovery copy validate independently of the live book', () => {
  const a = newAccount(), b = newAccount({ job: 'huntsman' });
  for (const c of [a, b]) {
    const h = c.heroes[0];
    h.lvl = 8;
    c.chart.fragments = ['verse','ash'];
    h.mods = Object.fromEntries(Object.entries(D.skillsFor(h)).map(([id, skill]) => [id, skill.mods[0].id]));
    assert.ok(chooseFragment(h, c.chart, 'verse', 'fissure', false));
    h.builds = [snapshot(h, 0, 'Whole kit')];
  }
  const mixed = mergeAccount(a, b);
  for (const active of [0, 1]) {
    mixed.active = active;
    D.selectClass(mixed.heroes[active]);
    const result = wire(mixed);
    assert.deepEqual(result.heroes.map(h => h.job), ['gladiator','huntsman']);
    for (const h of result.heroes) {
      assert.ok(validBuild(h.builds[0], h));
      assert.deepEqual(h.builds[0].mods, h.mods);
      assert.deepEqual(h.builds[0].socket, h.socket);
    }
    assert.ok(!validBuild(result.heroes[0].builds[0], result.heroes[1]));
    result.heroes[1].builds[0].mods.whirl = result.heroes[0].mods.whirl;
    assert.throws(() => wire(result));
  }
  const bad = structuredClone(mixed);
  bad.heroes[1].mods.chain = 'round';
  assert.throws(() => wire(bad));
  for (const job of ['constructor', '__proto__', [], 'bard', null]) {
    bad.heroes[1] = {...mixed.heroes[1], job};
    assert.throws(() => wire(bad));
  }
});

test('each bow practice kit has legal modifiers, socket and saved gear', () => {
  const demo = practiceCrew('huntsman');
  assert.equal(demo.account.heroes[0].job, 'huntsman');
  assert.equal(demo.preview.boss, 'pascal');
  assert.ok(demo.safe);
  const {account} = practiceCrew('gear', new URLSearchParams('class=huntsman'));
  const h = wire(account).heroes[0];
  assert.ok(h.builds.length > 1);
  assert.ok(h.builds.every(build => build.huntPath === 'gaoler'));
  assert.equal(D.SKILLS, HUNT);
  for (const key of Object.keys({...TRIAL_BUILDS, ...MYTHIC_BUILDS, ...SOLO_BUILDS})) {
    const kit = trialOf(key);
    const choices = trialChoices(h, 40, kit, true);
    assert.ok(validBuild(snapshot({...h,...choices}, 0, key), h), key);
    if (choices.socket) assert.ok(compatible(choices.socket.id, choices.socket.skill, h), key);
  }
  assert.equal(chooseFragment(h, account.chart, 'verse', 'whirl', false), false);
  assert.equal(chooseFragment(h, account.chart, 'ash', 'whirl', true), true);
  assert.equal(chooseFragment(h, account.chart, 'splinter', 'chain', false), true);
  assert.ok(walkUrl('shelf', 'pascal', 2, true, false, 'huntsman').includes('class=huntsman'));
  assert.equal(practiceCrew('pascal').account.heroes[0].job, 'gladiator');
  assert.notEqual(D.SKILLS, HUNT);
});

test('the bow keystones replace the melee tradeoffs and the skill sheet shows discrete volleys', () => {
  const h = fresh('huntsman');
  D.selectClass(h);
  const base = D.statsOf(h.gear, h.talents, 8);
  const combined = D.statsOf(h.gear, {root:1,dK:1,hK:1}, 8);
  assert.equal(capacity(base), 3);
  assert.equal(capacity(combined), 5);
  assert.ok(combined.falseHome && !combined.immovable && !combined.naked);
  assert.ok(Math.abs(combined.dps - base.dps * .8) < 1e-8);
  const shot = skillPreview(base, 'whirl');
  const five = skillPreview(base, 'whirl', 'flock');
  assert.equal(shot.interval, 0);
  assert.equal(shot.repeat, 3);
  assert.equal(five.repeat, 5);
  assert.ok(Math.abs(five.hit / shot.hit - .75) < 1e-8);
  assert.equal(skillPreview(base, 'leap', 'twice').charges, 2);
  assert.equal(skillPreview(base, 'fissure').unit, 'per return');
  const deadeye = skillPreview({...base, roard:.25, roargain:20}, 'roar');
  assert.equal(deadeye.focus, 10);
  assert.equal(deadeye.restores, 60);
  assert.equal(deadeye.unit, 'per arrow');
  assert.ok(deadeye.hit > 0 && !deadeye.duration);
});

test('the skill book, fragment hints and star search follow the active character', () => {
  const s = fresh('huntsman');
  D.selectClass(s);
  const icons = Object.keys(HUNT).map(skillArt);
  const seals = Object.values(HUNT).flatMap(k => k.mods.map(m => formArt(m.id)));
  assert.equal(new Set(icons).size, 6);
  assert.equal(new Set(seals).size, 26);
  const twoShadows = formArt('twice');
  assert.ok([...icons, ...seals].every(pic => pic && !/undefined|NaN/.test(pic)));
  assert.match(fragmentInfo(s,'verse').dark, /feather/);
  assert.match(starReading(s,'dK'), /Phantom Step/);
  assert.match(starReading(s,'hK'), /five/);
  assert.match(SIGNATURES.banquet.text, /During Focus/);
  assert.doesNotMatch(D.MYTHICS.find(m=>m.id==='hourglass').text, /except/);
  assert.deepEqual(matchingStars(s.talents, {search:'feather'}), ['dK']);
  assert.deepEqual(matchingStars(s.talents, {search:'arrow capacity'}), ['hK']);
  D.selectClass();
  assert.deepEqual(matchingStars(s.talents, {search:'feather'}), []);
  assert.match(SIGNATURES.banquet.text, /Crowd’s Roar/);
  assert.match(D.MYTHICS.find(m=>m.id==='hourglass').text, /except Whirlwind/);
  assert.notEqual(formArt('twice'),twoShadows);
  assert.match(fragmentInfo(fresh(),'verse').dark, /Earthsplitter/);
});

test('mouse can pick open floor, touch can kite and neither locks onto a dead target', () => {
  const target = foe(0,8), wrong = foe(3,9), far = foe(-50,0);
  const g = {p:origin, hero:{face:0}, in:{touch:false,mx:0,my:0,ground:{x:3.5,z:9}}};
  assert.equal(quarry(g, [target,wrong]).target, wrong);
  g.in.ground = {x:4,z:0};
  assert.equal(quarry(g,[target,wrong]).target, null);
  assert.equal(quarry(g,[target,wrong]).yaw, Math.PI/2);
  g.in.touch = true;
  g.in.my = -1;
  assert.equal(quarry(g,[{...wrong,dead:true}, far, target]).target, target);
  assert.equal(quarry(g,[far]).yaw, Math.PI);
});

test('an opening touch volley can plant behind a protected boss without targeting it', () => {
  const boss = {...foe(0, 8), immune:true};
  const g = {p:origin, boss, hero:{face:-Math.PI/2}, in:{touch:true,mx:0,my:0}};
  const early = quarry(g,[boss]);
  assert.equal(early.target, null);
  assert.equal(early.yaw, 0);
  assert.ok(early.range > 8 + boss.r);
  const guard = foe(-4, 2);
  assert.equal(quarry(g, [boss,guard]).target, guard);
  g.in = {touch:false,mx:0,my:0,ground:{x:4,z:0}};
  assert.equal(quarry(g, [boss]).yaw, Math.PI/2);
});

test('swept arrows cross a small enemy once per direction, even in a long frame', () => {
  const end={x:0,z:13}, e=foe(.5,7);
  for (const [a,b] of [[origin,end],[end,origin]]) {
    const arrow=flight(a,b,{speed:40,delay:.2});
    assert.ok(!advance(arrow,.1));
    assert.deepEqual(arrow.pos,a);
    assert.ok(advance(arrow,.5));
    assert.equal(arrow.t,1);
    assert.ok(freshContact(arrow,a,e,.1));
    assert.ok(!freshContact(arrow,a,e,.1));
    assert.ok(!freshContact(arrow,a,foe(.9,7),.1));
  }
});

test('floor pins stop at a ledge and a surrounding crown never duplicates its endpoints', () => {
  const w={clampPos(p){p.z = Math.min(4,p.z);return p;}};
  const pin=landing(w,origin,0,14);
  assert.ok(Math.abs(pin.z-4)<.03);
  const circle=arcPins(ground,origin,.3,7,4,Math.PI*2);
  assert.equal(new Set(circle.map(p=>Math.round(p.z*1e4)+','+Math.round(p.x*1e4))).size,7);
  assert.ok(arcPins(w,origin,0,10,9,1.9).every(p=>p.z<=4));
});

test('a quick Recall waits for outgoing arrows and does not duplicate or erase damage', () => {
  const {fire,tick,hits,q,p,marks}=range(foe(0,3),foe(0,8));
  fire('attack');
  tick(.08);
  assert.equal(q.count,1);
  fire('recall');
  assert.equal(q.count,0);
  assert.equal(q.flights.length,2);
  tick(.08);
  assert.ok(hits.every(hit=>!hit.src));
  tick(.18);
  assert.equal(hits.filter(h=>!h.src).length,2);
  assert.ok(p.um>70);
  tick(.4);
  assert.equal(hits.filter(h=>h.src==='fissure').length,2);
  assert.equal(q.flights.length,0);
  assert.ok(marks.length>10);
});

test('a step changes the lane before the call, but walking afterwards cannot steer a return', () => {
  const centre=foe(0,5), side=foe(3,5);
  const {fire,q,p,tick,hits}=range(centre,side);
  q.plant({x:0,z:10});
  p.x=6;
  fire('recall');
  p.x=-5;
  tick();
  assert.deepEqual(hits.map(h=>h.e),[side]);
});

test('Phantom Step preserves the shot origin, lands once and False Home expires after two seconds', () => {
  const {q,p,g,fire,tick,events}=range(foe(0,8));
  g.st.falseHome=1;
  g.in.mx=1;
  const a=fire('phantom','twice');
  assert.equal(p.leaps,1);
  assert.deepEqual(q.flights[0].from,origin);
  q.move(a,1);q.move(a,1);
  assert.deepEqual(events,['land']);
  assert.ok(Math.abs(p.x-5)<1e-6);
  assert.equal(q.home.x,0);
  tick(.6);
  fire('recall');
  assert.deepEqual(q.flights[0].to,origin);
  tick(1.41);
  assert.equal(q.home,p);
  assert.equal(q.feather,null);
});

test('only the middle three of five stay, retired pins still deal damage, and Deep Quiver holds two more', () => {
  const {g,fire,q,tick,hits}=range(foe(0,1));
  fire('volley','flock');
  assert.equal(q.count,3);
  assert.equal(q.flights.length,5);
  assert.ok(q.pins.every(p=>Math.abs(p.x)<3));
  fire('attack');
  tick(.65);
  assert.equal(q.count,3);
  assert.equal(hits.length,6);
  assert.ok(hits.slice(0,5).every(h=>h.mult===HUNT.whirl.mult*.75));
  g.st.quiver=1;
  fire('attack');fire('attack');
  assert.equal(q.count,5);
  tick();
  g.st.quiver=0;
  tick();
  assert.equal(q.count,3);
});

test('a triple return produces one Empty Perch arrow, never a chain of copies', () => {
  const {g,fire,q,tick,hits}=range(foe(0,5),foe(0,6));
  g.st.myth.daybreak=1;
  for (const x of [-.4,0,.4]) q.plant({x,z:10});
  fire('recall','quarry');
  tick(.6);
  assert.equal(hits.length,6);
  assert.equal(hits.filter(h=>h.mult===HUNT.fissure.mult*1.35).length,4);
  assert.equal(q.count,1);
  assert.equal(q.pins[0].type,'ghost');
  fire('recall');
  tick();
  assert.equal(hits.length,8);
  assert.equal(q.count,0);
  assert.equal(q.ghost,null);
});

test('Soft Landing pays once per cast, Fishhooks and Parting Gift affect actual hits', () => {
  const e=foe(0,5);
  const {p,q,fire,tick,hits}=range(e);
  for (let i=0;i<3;i++) q.plant({x:0,z:10});
  fire('recall','plume');tick();
  assert.equal(p.um,82);
  assert.equal(hits.length,3);
  q.plant({x:0,z:10});
  fire('recall','barbs');tick();
  assert.ok(e.bleeding);
  const a=fire('phantom','parting');q.move(a,1);
  assert.equal(q.count,2);
  assert.equal(q.flights[1].mult,HUNT.leap.mult*.7);
});

test('the wire arms on arrival and strikes once per foe plus one Alarm Cord hit on Recall', () => {
  const e=foe(0,8), other=foe(2,6);
  const {q,tick,fire,hits}=range(e,other);
  fire('snare','bells');tick(.1);
  assert.equal(hits.length,0);
  tick(.1);tick(.1);
  assert.equal(hits.length,1);
  other.z=8;tick(.1);
  assert.equal(hits.length,2);
  fire('recall');
  assert.equal(q.wire,null);
  assert.equal(hits.length,4);
  assert.ok(hits.slice(2).every(h=>h.mult===HUNT.chain.mult*.65));
  tick();
  assert.equal(q.count,0);
});

test('the royal crown can recall itself without lifting the wire or ordinary arrows', () => {
  const {q,p,fire,tick,hits}=range(foe(0,8));
  fire('attack');fire('snare');fire('royal','command');
  assert.equal(q.count,10);
  tick(.45);
  assert.equal(hits.filter(h=>h.src==='night').length,1);
  tick(1.15);tick(.5);
  assert.equal(q.count,3);
  assert.ok(q.wire);
  assert.equal(q.crown,null);
  assert.ok(hits.some(h=>h.src==='night' && h.mult===.95));
  fire('royal','coronet');
  assert.equal(q.count,13);
  p.dead=true;tick();
  assert.equal(q.count+q.flights.length,0);
  assert.equal(q.wire,null);
});

test('a Second Verse token follows the whole Recall and echoes each line only once', () => {
  const {q,s,fire,tick,hits}=range(foe(0,6));
  for(let i=0;i<3;i++) q.plant({x:0,z:10});
  s.socket={id:'verse',skill:'fissure',eclipse:true};
  fire('recall');tick();
  assert.equal(hits.length,3);
  assert.equal(q.flights.length,3);
  assert.ok(q.flights.every(f=>f.echo && f.from.z===0 && f.to.z===10));
  tick(.55);tick(.55);
  assert.equal(hits.length,6);
  assert.equal(q.flights.length,0);
  assert.equal(q.count,0);
});

test('focus starts with a broadhead, movement clears old pins and restarts clear all projectiles', () => {
  const e=foe(0,8);
  const {p,q,fire,tick,hits}=range(e);
  p.um=10;fire('deadeye','dread');
  assert.equal(p.um,50);
  assert.equal(p.roar,8);
  tick();
  assert.equal(hits[0].guard,3.5);
  assert.ok(e.dreadUntil>8);
  p.x=34;tick();
  assert.equal(q.count,0);
  fire('volley');q.clear();
  assert.equal(q.count+q.flights.length,0);
});

test('the Severance indicator previews the actual wire and keeps the targeting lock untouched', () => {
  const e = {...foe(4.5,8), hp:100, bleed:2};
  const {q, g, p, s, fire, tick, hits} = range(e);
  g.can = () => '';
  g.quiver = q;
  g.st.sever = 1;
  assert.equal(canSever(g), false);
  s.mods.chain = 'net';
  assert.equal(canSever(g), true);
  assert.equal(p.tgt, undefined);
  assert.equal(q.count, 0);
  assert.equal(q.flights.length, 0);
  e.bleed = q.wireTime + .49;
  assert.equal(canSever(g), false);
  e.bleed = 4;
  g.in.ground.z = 4;
  assert.equal(canSever(g), false);
  g.in.ground.z = 8;
  fire('snare');
  tick();
  assert.equal(hits.length, 1);
  assert.equal(hits[0].e, e);
});

test('keystone records separate the two oldest returns from all five sent to the feather', () => {
  const e = foe(0,6);
  const {g,p,q,fire,tick,hits} = range(e);
  const log = new StarRecord();
  g.report = {starLog: log};
  g.st.quiver = g.st.falseHome = 1;
  log.wear({dK:1, hK:1});
  for (let i=0; i<5; i++) q.plant({x:0,z:10});
  q.feather = {x:0, z:0, until:2};
  p.x = 6;
  fire('recall');
  tick();
  for(const hit of hits) log.strike(g.st, p, hit, false, 10, e);
  assert.deepEqual(log.hK, {calls:2, hits:2, damage:20});
  assert.deepEqual(log.dK, {calls:1, hits:5, damage:50});
  assert.match(starMetrics.hK(log.hK)[0][0], /arrows/);
  assert.match(starMetrics.dK(log.dK)[0][0], /feather/);
});

test('the Guest replays locked arrow paths, merging overlapping returns into a single lane', () => {
  const {g,p,q,fire,tick} = range(foe(0,8));
  const guest = g.boss = {who:'guest', actions:[]};
  function play(slot) {
    const a = fire(slot);
    remember(guest,a,p,g.hero.face,0);
    return echoShape(guest.actions.at(-1));
  }
  const shot = play('attack');
  assert.equal(shot.kind,'arrows');
  assert.equal(shot.lanes.length,1);
  const end = shot.lanes[0].end;
  q.plant(end);
  p.x = 3;
  const call = play('recall');
  p.x = 9;
  tick();
  assert.equal(call.lanes.length,1);
  assert.equal(call.lanes[0].z,end.z);
  assert.deepEqual(call.lanes[0].end,{x:3,z:0});
  p.x = 0;
  assert.equal(play('volley').lanes.length,3);
  const crown = play('royal');
  assert.equal(crown.kind,'circle');
  assert.deepEqual(crown.at,{x:0,z:8});
  assert.equal(guest.actions.length,3);
});

test('The Final Word lands at the original target without consuming a slot or following the foe', () => {
  const e = foe(1,7);
  const {g,q,tick} = range(e);
  const impacts = [];
  g.fx.nightfall = g.fx.nightLand = () => {};
  g.boom = (...args) => impacts.push(args);
  q.verdict(e);
  e.z = 12;
  assert.ok(q.flights[0].falling);
  tick(.25);
  assert.equal(impacts.length,0);
  tick(.1);
  assert.equal(impacts.length,1);
  assert.deepEqual(impacts[0].slice(0,4),[1,7,2.4,2]);
  assert.equal(impacts[0][4].credit,'verdict');
  assert.equal(q.count + q.flights.length,0);
});

test('an arrow that passes a directional guard returns from the other side', () => {
  const e = {...foe(0,8), face:Math.PI};
  const {p,fire,tick,hits} = range(e);
  fire('attack');
  p.x = 1;
  tick();
  p.x = 0;
  fire('recall');
  tick();
  assert.deepEqual(hits.map(({launch}) => fronted(e, launch.x, launch.z)), [true,false]);
  assert.deepEqual(hits[0].launch,origin);
});

test('a paid Recall has priority when By Royal Decree comes due during its wind-up', () => {
  const {q,fire,tick,p} = range(foe(0,8));
  fire('royal','command');
  tick(.5);
  q.start('fissure',1,false);
  tick(1.1);
  assert.equal(q.count,7);
  p.act.fired = true;
  q.fire(p.act);
  assert.equal(q.count,0);
  assert.equal(q.flights.filter(f=>f.royal).length,7);
  tick(.04);
  assert.equal(q.crown,null);
});
