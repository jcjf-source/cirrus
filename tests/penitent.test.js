import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../js/data.js';
import { bellSlot, BELL_STARTER, PENITENT, SOUL_LIMIT } from '../js/penitent_skills.js';
import { Penance } from '../js/penance.js';
import { fresh, newAccount, mergeAccount, decode } from '../js/saves.js';
import { snapshot, validBuild } from '../js/loadouts.js';
import { practiceCrew, practiceKit } from '../js/practice.js';
import { trialOf, trialChoices, TRIAL_BUILDS, MYTHIC_BUILDS, SOLO_BUILDS, dressTrials } from '../js/trials.js';
import { chooseFragment, compatible, fragmentInfo } from '../js/fragments.js';
import { skillCost, skillPreview, skillCooldown } from '../js/skill_rules.js';
import { leaping } from '../js/combat_timing.js';
import { sourceName } from '../js/combat_report.js';
import { StarRecord } from '../js/star_record.js';
import { starMetrics } from '../js/star_results.js';
import { starReading, matchingStars } from '../js/star_preview.js';
import { heroSheet } from '../js/sheet.js';
import { fightActions, skillDescription } from '../js/discovery.js';
import { skillArt, formArt, itemArt } from '../js/icons.js';
import { echoShape, remember } from '../js/court_rules.js';
import { walkUrl } from '../js/explore.js';
import { bake } from '../js/bake.js';
import { hitSound } from '../js/audio.js';

const roundTrip = a => decode(JSON.stringify(a));
afterEach(() => { D.selectClass(); dressTrials(); });

test('the chain peaks just before contact and the bell rings out without a spinning blade cue', () => {
  for (const name of ['bellChain', 'funeralBell']) {
    const { sr, ch:[samples] } = bake(name);
    const peak = samples.reduce((p, x, i) => Math.abs(x) > Math.abs(samples[p]) ? i : p, 0);
    assert.ok(samples.every(Number.isFinite));
    assert.ok(Math.abs(samples[peak]) > .5 && Math.abs(samples[peak]) < 1);
    assert.equal(samples.at(-1), 0);
    if (name === 'bellChain') assert.ok(peak / sr > .06 && peak / sr < .11);
    else assert.ok(samples.length / sr > 1);
  }
  for (const hit of [{ sw:1 }, { src:'whirl' }, { credit:'fourth', sw:1.75 }]) {
    assert.equal(hitSound(false, hit, true), 'hit');
    assert.equal(hitSound(true, hit, true), 'crit');
  }
});

test('the bell has its own six skills, 18 forms, equipment and descriptions', () => {
  const h = fresh('penitent');
  assert.equal(h.gear.sword.name, BELL_STARTER);
  assert.equal(D.skillsFor(h), PENITENT);
  assert.deepEqual(D.CLASSES.penitent.skills, ['rites','pallbearer','absolution','witness','tithe','vespers']);
  assert.deepEqual(Object.keys(PENITENT), D.ORDER);
  D.selectClass(h);
  const stats = D.statsOf(h.gear, h.talents, 8);
  const icons = new Set(), forms = new Set();
  for (const [slot, skill] of Object.entries(PENITENT)) {
    assert.equal(bellSlot(skill.action), slot);
    assert.equal(bellSlot(slot), slot);
    assert.equal(skill.mods.filter(m => !m.technique).length, 3);
    assert.ok(skill.mods.some(m => m.technique));
    assert.equal(sourceName(slot), skill.name);
    icons.add(skillArt(slot));
    for (const m of skill.mods) {
      forms.add(formArt(m.id));
      assert.ok(Number.isFinite(skillPreview(stats, slot, m.id).hit));
      assert.doesNotMatch(skillDescription(stats, slot, m.id), /arrow|sword|Earthsplitter|Whirlwind|Nightfall/i);
    }
  }
  assert.equal(icons.size, 6);
  assert.equal(forms.size, 26);
  assert.equal(D.SLOTS.sword, 'Funeral bell');
  assert.match(D.itemLines(h.gear.sword)[0].text, /bell damage/);
  assert.equal(itemArt('sword'), skillArt('attack'));
  assert.equal(sourceName('fourth'), 'The Fourth Voice');
  assert.equal(sourceName('daybreak'), 'The Bell Without a Tongue');
  const hints = fightActions({ ...h, lvl: 8 }, stats);
  assert.match(hints.find(a => a.id === 'roar').cost, /25% life/);
  assert.equal(hints.find(a => a.id === 'leap').cost, '1 ivory soul');
  assert.match(hints.find(a => a.id === 'whirl').cost, /Umbra \+ 1 soul/);
  assert.doesNotMatch(JSON.stringify(hints), /sword|arrow|Whirlwind|Nightfall/i);
  assert.equal(skillPreview({ ...stats, blood: true }, 'roar').cost, 25);
  assert.equal(skillPreview({ ...stats, blood: true }, 'fissure').cost, 2);
  assert.deepEqual(Object.keys(D.TALENTS).filter(k => D.TALENTS[k].st?.fourth), ['dK']);
  assert.deepEqual(matchingStars(h.talents, { search: 'fourth' }), ['dK']);
  assert.match(starReading(h, 'dK'), /140 → 105/);
  D.selectClass(fresh('huntsman'));
  assert.equal(D.TALENTS.dK.name, 'False Home');
  assert.equal(sourceName('blade'), 'Bow shots');
  D.selectClass(fresh());
  assert.equal(D.TALENTS.dK.name, 'Naked to the Sky');
  assert.equal(sourceName('blade'), 'Sword swings');
});

test('all three heroes, their fragments and their builds round-trip regardless of which hero is active', () => {
  const crews = ['gladiator','huntsman','penitent'].map(job => newAccount({ job }));
  for (const a of crews) {
    const h = a.heroes[0];
    h.lvl = 8;
    h.mods = Object.fromEntries(Object.entries(D.skillsFor(h)).map(([k,s]) => [k,s.mods[0].id]));
    a.chart.fragments = ['verse','ash'];
    assert.ok(chooseFragment(h, a.chart, 'verse', h.job === 'penitent' ? 'whirl' : 'fissure', false));
    h.builds = [snapshot(h, 0, 'My build')];
  }
  const mixed = crews.reduce(mergeAccount);
  for (const [i,hero] of mixed.heroes.entries()) {
    D.selectClass(hero);
    const saved = roundTrip({ ...mixed, active: i });
    assert.deepEqual(saved.heroes.map(h => h.job), ['gladiator','huntsman','penitent']);
    for (const h of saved.heroes) {
      assert.ok(validBuild(h.builds[0], h));
      assert.deepEqual(h.builds[0].mods, h.mods);
      assert.deepEqual(h.builds[0].socket, h.socket);
    }
    const penitent = saved.heroes[2];
    assert.equal(penitent.gear.sword.name, BELL_STARTER);
    assert.equal(penitent.huntPath, undefined);
    assert.equal(penitent.souls, undefined);
    assert.equal(compatible('verse','leap',penitent), false);
    assert.match(fragmentInfo(penitent,'verse').dark, /around you/);
    penitent.builds[0].mods.whirl = 'grind';
    assert.throws(() => roundTrip(saved));
    penitent.builds = [];
    penitent.mods.whirl = 'dragnet';
    assert.throws(() => roundTrip(saved));
  }
});

test('temporary Pascal, equipment, realm walks and every trial use legal bell choices', () => {
  const demo = practiceCrew('penitent'), h = demo.account.heroes[0];
  assert.equal(demo.preview.boss, 'pascal');
  assert.equal(demo.safe, true);
  assert.equal(demo.kit, 'choir');
  practiceKit(h, demo.kit);
  assert.equal(h.job, 'penitent');
  assert.equal(h.talents.dK, 1);
  assert.equal(h.gear.sword.name, 'The Bell Without a Tongue');
  assert.equal(h.gear.helm.myth, 'crown');
  assert.equal(h.socket.skill, 'whirl');
  const sheet = heroSheet(h,0);
  assert.ok(sheet.groups.Bell.dps);
  assert.ok(sheet.groups.Survival.life.lines.some(l => l.from.includes('The Fourth Voice')));
  assert.ok(sheet.powers['star.dK']);
  assert.equal(sheet.skills.whirl.souls, '1 soul');
  assert.ok(walkUrl('shelf', 'pascal', 2, true, false, 'penitent').includes('class=penitent'));
  const stock = roundTrip(practiceCrew('gear', new URLSearchParams('class=penitent')).account).heroes[0];
  assert.ok(stock.builds.length > 1);
  for (const id of Object.keys({ ...TRIAL_BUILDS, ...MYTHIC_BUILDS, ...SOLO_BUILDS })) {
    for (const level of [1,4,8,40]) {
      const draft = trialChoices(stock,level,trialOf(id),true);
      assert.ok(validBuild(snapshot({ ...stock, ...draft },0,id),stock),id);
      if (draft.socket) assert.ok(D.SKILLS[draft.socket.skill].lvl <= level, id);
      for (const key of Object.keys(draft.mods)) assert.ok(D.SKILLS[key].lvl <= level,id);
    }
  }
  assert.equal(practiceCrew('choir').account.heroes[0].job, 'gladiator');
  assert.equal(trialOf('choir'), null);
});

// A combat floor without a renderer. Keep the actual cast timing, target
// selection, modifiers, fragments and scheduled strikes of the class.
const enemy = (x=0, z=2) => ({ x,z,r:.5,hp:1e6,max:1e6,kind:'boss' });
function court(...foes) {
  const s = fresh('penitent'), hits = [], events = [], denied = [], log = new StarRecord();
  D.selectClass(s);
  const p = { x:0,z:0,um:80,hp:100,cds:{},inv:0,dodges:0 };
  const g = {
    s, p, time:0, foes, st:{ ...D.statsOf(s.gear,s.talents,8), life:100 },
    hero:{ face:0, play(){} }, in:{ ground:{ x:0,z:2 }, mx:0,my:0 },
    ui:{ deny(id, why) { denied.push(why); } }, report:{ starLog:log },
    can(id) { return p.cds[id] > 0 ? 'cd' : this.bell.need(id) || (p.um < skillCost(this.st,id) ? 'um' : ''); },
    pay(id) { p.um -= skillCost(this.st,id); },
    cdOf(id) { return skillCooldown(this.st,id); },
    onSkill(){}, onCaught(){}, onFire(){}, onLand(){ events.push('land'); },
    bleed(e){ e.bleed = 1; }, worn(key,n){ return this.st.sets[key] >= n; },
    heal(n) { p.hp = Math.min(this.st.life,p.hp+n); },
    near(x,z,r,f) { for (const e of foes) if (!e.dead && Math.hypot(e.x-x,e.z-z)<r+e.r) f(e); },
    hit(e,mult,o) {
      if (e.dead || e.immune || e.parry) return;
      hits.push({ e,mult,...o });
      log.strike(this.st,p,o,false,Math.round(10*mult),e);
      return 1;
    },
  };
  const view = Object.fromEntries(['gain','swing','ring','pyre','shade','voice','tithe','accuse','mark','clear']
    .map(k => [k, () => events.push(k)]));
  const q = g.bell = new Penance(g,view,()=>{});
  q.begin();
  const tick = dt => {
    g.time += dt;
    for (const k of Object.keys(p.cds)) p.cds[k] = Math.max(0,p.cds[k] - dt);
    q.update();
  };
  const swing = (targets = foes, mult = 1) => {
    const a = { n:mult === 1 ? 0 : 2, pw:mult === 3 ? 1 : 0 };
    for (const e of targets) q.connect(a,e,mult);
    q.finishSwing(a);
  };
  const start = (action, mod) => {
    const id = bellSlot(action);
    s.mods[id] = mod;
    q.start(id,1);
    return p.act;
  };
  const release = a => {
    a.t = a.dur*a.at;
    a.fired = true;
    q.fire(a);
    return a;
  };
  const cast = (action, mod) => release(start(action,mod));
  return { g,s,p,q,hits,log,events,denied,tick,swing,start,release,cast };
}

test('three connecting swings light one mask against a boss or 320 targets, misses and overflow never bank a soul', () => {
  for (const count of [1,320]) {
    const { q,swing } = court(...Array.from({ length:count },()=>enemy()));
    assert.equal(q.earned,1);
    swing(); swing([]); swing();
    assert.equal(q.beats,2);
    swing();
    assert.equal(q.earned,2);
    for (let i=0;i<14;i++) swing();
    assert.equal(q.count,SOUL_LIMIT);
    assert.equal(q.beats,0);
    assert.deepEqual(q.pending,[]);
  }
});

test('Pallbearer, Blood Tithe and Last Rites use three masks for a second full blast', () => {
  const { g,q,cast,p,tick,hits,events } = court(enemy());
  g.practice = { kit:'choir' };
  q.begin();
  assert.equal(q.need('roar'),'masks');
  cast('pallbearer');
  assert.equal(q.count,2);
  assert.equal(hits.length,0);
  tick(.339);
  assert.equal(hits.length,0);
  tick(.001);
  assert.equal(hits.length,1);
  assert.equal(hits[0].guard,2);
  cast('tithe');
  assert.deepEqual([q.earned,q.red,p.hp],[2,1,75]);
  cast('rites');
  assert.equal(q.count,0);
  tick(.379);
  assert.equal(hits.length,2);
  tick(.001);
  assert.deepEqual(hits.slice(1).map(h => h.mult),Array(2).fill(3*PENITENT.fissure.mult));
  assert.equal(events.filter(e => e === 'shade').length,1);
  assert.equal(g.foes.length,1);
  assert.equal(q.pending.length,0);
});

test('red souls pay for offence first and cannot be spent on Absolution', () => {
  const { cast,q,p,denied,tick } = court(enemy());
  cast('tithe');
  cast('pallbearer');
  assert.deepEqual([q.earned,q.red],[1,0]);
  tick(20);
  cast('tithe');
  cast('absolution');
  assert.deepEqual([p.hp,q.earned,q.red],[70,0,1]);
  tick(13);
  cast('absolution');
  assert.deepEqual(denied,['ivory']);
  assert.equal(p.hp,70);
  assert.equal(p.cds.leap,0);
  cast('rites');
  assert.equal(q.red,0);
});

test('a roll before release, a lethal sacrifice or a lost target never consumes a price or starts recovery', () => {
  const foe = enemy(), { q,start,release,p,denied,tick } = court(foe);
  start('tithe');
  p.act = null;
  tick(.9);
  assert.equal(p.hp,100);
  assert.equal(q.count,1);
  const tithe = start('tithe');
  p.hp = 25;
  release(tithe);
  assert.equal(tithe.cancelled,true);
  assert.equal(p.hp,25);
  assert.equal(p.cds.roar,undefined);
  const call = start('pallbearer');
  foe.immune = true;
  release(call);
  assert.deepEqual(denied,['tithe','target']);
  assert.deepEqual([q.count,p.um,p.cds.whirl],[1,80,undefined]);
  assert.equal(q.need('chain'),'target');
  foe.immune = false;
  foe.z = 14;
  assert.equal(q.need('fissure'),'target');
});

test('The Fourth Voice reserves life after bonuses and echoes the last heavy blow once per soul, even on a heal', () => {
  const boss = enemy(), { g,q,p,s,cast,tick,hits,log,swing } = court(boss);
  const full = D.statsOf(s.gear,{ root:1, d1:1, d2:1, d4:1 },1);
  g.st = D.statsOf(s.gear,{ root:1, d1:1, d2:1, d4:1, dK:1 },1);
  assert.equal(g.st.reserved,Math.round(full.life/4));
  assert.equal(g.st.life,full.life-g.st.reserved);
  assert.equal(g.st.armour,full.armour);
  p.hp = 35;
  swing([boss],3);
  cast('absolution','refuge');
  assert.equal(p.inv,.8);
  tick(.2);
  assert.equal(p.hp,35+g.st.life*.2);
  assert.equal(g.hero.fourth,true);
  q.earn(); q.earn(); q.earn();
  cast('rites');
  tick(.69);
  const echoes = hits.filter(h => h.credit === 'fourth');
  assert.equal(echoes.length,4);
  assert.ok(echoes.every(h => h.proc && h.mult === 3 && h.charged && !h.bellSwing));
  assert.equal(q.count,0);
  assert.equal(q.beats,0);
  assert.equal(log.observed.souls,4);
  assert.deepEqual(log.row('dK'),{ voices:4, hits:4, damage:120 });
  assert.deepEqual(starMetrics.dK(log.dK).map(([,n])=>n),['4','4','120']);
});

test('False Witness follows one enemy, rewards one swing through a crowd, then ends or expires', () => {
  const a = enemy(), b = enemy(1), { g,q,swing,cast,tick,hits } = court(a,b);
  cast('witness','perjury');
  assert.equal(q.perjury(a),true);
  assert.equal(q.perjury(b),false);
  swing([b]);
  assert.equal(q.witness,a);
  swing([b,a],3);
  assert.equal(q.witness,null);
  assert.equal(q.earned,2);
  assert.equal(q.beats,0);
  assert.deepEqual(hits.map(h => [h.e,h.mult]),[[a,PENITENT.chain.mult],[b,3]]);
  tick(5);
  cast('witness','recant');
  swing([a],2);
  assert.ok(hits.some(h => h.e === a && h.proc && h.mult === 3));
  tick(5);
  cast('witness','accuser');
  swing([a]);
  assert.equal(q.earned,3);
  tick(5);
  cast('witness','perjury');
  g.in.ground = b;
  assert.equal(q.target(true),a);
  tick(8);
  assert.equal(q.target(true),b);
  assert.equal(q.perjury(a),false);
});

test('Last Rites honours the curse and its forms keep the first impact fixed through death', () => {
  const first = enemy(), second = enemy(2), { g,q,p,hits,cast,tick } = court(first,second);
  cast('witness');
  g.in.ground = second;
  q.earn(); q.earn();
  g.st.secondKnell = 1;
  const a = cast('rites','solace');
  assert.deepEqual(a.impact,{x:0,z:2});
  const power = PENITENT.fissure.mult*3;
  assert.deepEqual(hits.slice(1).map(h => h.mult),[power*1.5,power]);
  first.dead = true;
  first.z = 25;
  tick(.38);
  assert.equal(hits.at(-1).mult,power*1.25);
  tick(2);
  q.earn();
  cast('rites','ashes');
  tick(3);
  assert.equal(hits.filter(h => h.dot).length,3);
  q.earn();
  const knell = cast('rites','knell');
  assert.ok(knell.radius > a.radius);
  assert.equal(hits.at(-1).stun,.7);
  assert.equal(p.um,36);
});

test('Pallbearer has one swing per shade, a departure peal per shade and one fragment per cast', () => {
  const first = enemy(), far = enemy(0,10), { g,q,s,cast,tick,hits } = court(first,far);
  s.socket = { id:'verse',skill:'whirl',eclipse:false };
  g.st.myth.daybreak = true;
  cast('pallbearer','twins');
  tick(.34);
  assert.ok(Math.abs(hits[0].mult - PENITENT.whirl.mult*.7)<1e-9);
  tick(.07);
  tick(.13);
  tick(.21);
  tick(.04);
  tick(.16);
  assert.deepEqual(hits.map(h => h.credit || h.src),['whirl','daybreak','whirl','verse','daybreak']);
  assert.ok(hits.every(h => h.e === first));
  assert.equal(q.count,0);
  assert.equal(q.pending.length,0);
});

test('a second shade can retarget a dead foe and the eclipse echo stays with the caster', () => {
  const first = enemy(0,8), next = enemy(), { g,s,cast,tick,hits } = court(first,next);
  g.in.ground = first;
  s.socket = { id:'verse',skill:'whirl',eclipse:true };
  cast('pallbearer','twins');
  tick(.34);
  first.dead = true;
  tick(.08);
  tick(.38);
  assert.deepEqual(hits.map(h => h.e),[first,next,next]);
  assert.equal(hits.at(-1).credit,'verse');
});

test('Iron Bier breaks guard and Widow’s Train grants Umbra only once per crowd', () => {
  const a = enemy(), b = enemy(1), { q,p,cast,tick,hits } = court(a,b);
  cast('pallbearer','bier');
  tick(.35);
  assert.equal(hits[0].guard,6);
  assert.equal(hits[0].stun,1.2);
  tick(2); q.earn();
  p.um = 50;
  cast('pallbearer','widows');
  tick(.35);
  assert.equal(p.um,54);
  assert.ok(a.bleed && b.bleed);
});

test('Vespers pays once, earns one soul per connecting pulse and stops with the interrupted action', () => {
  const { g,q,cast,p,tick,hits } = court(enemy(),enemy(.7));
  g.st.sets.vigil = 4;
  q.clear();
  const a = cast('vespers','requiem');
  assert.equal(a.pulses,4);
  assert.equal(q.count,1);
  assert.equal(p.um,60);
  assert.equal(q.move(a),0);
  a.t += a.interval;
  q.move(a);
  assert.equal(q.count,2);
  assert.equal(hits.length,4);
  p.act = { id:'dodge' };
  tick(4);
  assert.equal(q.count,2);
  assert.equal(hits.filter(h => h.proc).length,4);
  assert.equal(q.pending.length,0);
});

test('missed peals give nothing, Matins is faster and Great Silence can hit on a long frame', () => {
  const fast = court(enemy(0,20)), ordinary = court(enemy());
  const a = fast.cast('vespers','matins'), b = ordinary.cast('vespers','silence');
  assert.equal(a.dur*2,b.dur);
  for (const [c, action] of [[fast,a],[ordinary,b]]) {
    action.t = action.dur;
    c.q.move(action);
    c.q.move(action);
    assert.equal(action.rang,3);
  }
  assert.equal(fast.q.earned,1);
  assert.equal(ordinary.q.earned,3);
  assert.equal(ordinary.hits.length,3);
  assert.ok(ordinary.hits.every(h => h.stun === .8 && h.guard === 2));
});

test('Blood Tithe forms grant faster earning, an immediate reset or a bleeding hit', () => {
  const { p,q,swing,tick,cast,hits,g } = court(enemy());
  cast('tithe','votive');
  assert.equal(q.cadence,2);
  swing(); swing();
  assert.deepEqual([q.earned,q.red],[2,1]);
  cast('rites');
  tick(17);
  p.roar = 0;
  assert.equal(q.cadence,3);
  Object.assign(p.cds,{ fissure:1, whirl:1, chain:1, night:4 });
  cast('tithe','dispense');
  assert.deepEqual([p.cds.fissure,p.cds.whirl,p.cds.chain,p.cds.night],[0,0,0,4]);
  tick(17);
  cast('tithe','martyrs');
  assert.equal(hits.at(-1).src,'roar');
  assert.ok(g.foes[0].bleed);
  assert.equal(p.hp,25);
  assert.equal(q.need('roar'),'tithe');
});

test('Votive Candle never displays a completed pair before a hit and keeps progress on expiry', () => {
  for (const expired of [false, true]) {
    const { q, p, cast, swing } = court(enemy());
    cast('pallbearer');
    swing(); swing();
    assert.equal(q.progress, 2);
    cast('tithe', 'votive');
    assert.deepEqual([q.earned, q.red, q.progress, q.cadence], [0, 1, 1, 2]);
    if (expired) {
      p.roar = 0;
      assert.deepEqual([q.progress, q.cadence], [2, 3]);
    }
    swing();
    assert.deepEqual([q.earned, q.red, q.progress], [1, 1, 0]);
  }
});

test('Absolution does not leap over hazards, and reflected skills inherit the right shape', () => {
  const { p,q,cast,tick,hits } = court(enemy());
  const mimic = {actions:[]};
  p.hp = 30;
  const a = cast('absolution','mercy');
  assert.equal(p.hp,65);
  assert.equal(leaping(p),false);
  assert.equal(leaping({act:{id:'leap'}}),true);
  remember(mimic,a,p,0,0);
  assert.deepEqual(echoShape(mimic.actions.at(-1)),{kind:'circle',at:{x:0,z:0},r:a.radius});
  tick(13);
  q.earn();
  cast('absolution','pilgrim');
  assert.equal(p.dodges,1);
  assert.equal(hits.at(-1).mult,PENITENT.leap.mult*2);
  const c = cast('tithe');
  remember(mimic,c,p,0,0);
  assert.equal(echoShape(mimic.actions.at(-1)),null);
});

test('restarting an attempt clears curses, masks, the last swing and all deferred damage', () => {
  const { g,q,cast,swing,tick,hits } = court(enemy());
  g.st.fourth = 1;
  swing();
  cast('witness');
  cast('pallbearer','twins');
  assert.ok(q.pending.length);
  const before = hits.length;
  q.begin();
  tick(15);
  assert.equal(hits.length,before);
  assert.deepEqual([q.earned,q.red,q.beats,q.last,q.witness,q.pending.length],[1,0,0,null,null,0]);
});
