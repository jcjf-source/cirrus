import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../js/data.js';
import { Penance } from '../js/penance.js';
import { BELL_CROWNS, BELL_PATHS, BELL_PREVIEWS, BELL_TECHNIQUES } from '../js/bell_paths.js';
import { fresh } from '../js/saves.js';
import { pickPath } from '../js/paths.js';
import { skillCost, skillCooldown, skillPreview } from '../js/skill_rules.js';
import { sourceName } from '../js/combat_report.js';
import { practiceCrew, practiceKit } from '../js/practice.js';
import { dressTrials } from '../js/trials.js';

afterEach(() => {
  D.selectClass();
  dressTrials('gladiator');
});
const foe = (x=0, z=2, kind='boss') => ({ x,z,r:.45,kind });
const near = (a,b) => assert.ok(Math.abs(a-b)<1e-8, a+' != '+b);

// Use the real cast clock, area scans, gem tokens, path ranks and wards.
// Keep the weapon fixed so each test isolates one talent or crown.
function floor(path, stars=0, foes=[foe()]) {
  const s = fresh('penitent'), hits = [], denied = [];
  D.selectClass(s);
  pickPath(s,path);
  const st = { ...D.statsOf(s.gear,s.talents,40), life:100 };
  s.lvl = 40;
  s.pts = 40-stars;
  const owned = new Set(['root']);
  for (const k of owned) for (const n of D.starNear(k)) if (owned.size<=stars) owned.add(n);
  for (const id of owned) s.talents[id] = 1;
  const p = { x:0,z:0,hp:100,um:100,cds:{},dodges:0,roar:0 };
  const g = {
    s,p,st,foes,time:0, hero:{ face:0, play(){} }, in:{ ground:foes[0], mx:0, my:0 },
    ui:{ deny(id,why){ denied.push(why); } }, world:{ clampPos(p){return p;} },
    can(id) { return p.cds[id]>0 ? 'cd' : this.bell.need(id) || (skillCost(st,id)>p.um ? 'um':''); },
    pay(id) { p.um-=skillCost(st,id); },
    cdOf(id) { return skillCooldown(st,id); },
    worn(id,n) { return st.sets[id]>=n; },
    onLand(){}, onCaught(){}, onSkill(){}, onFire(){},
    bleed(e){ e.bleed=4; },
    heal(v){ p.hp=Math.min(100,p.hp+v); },
    mend(v){ this.heal(v); },
    near(x,z,r,fn) {
      for(const e of foes) if (!e.dead && Math.hypot(e.x-x,e.z-z)<r+e.r) fn(e);
    },
    hit(e, mult, o) {
      if (e.dead || e.immune || e.parry) return;
      hits.push({e,mult,...o});
      return 1;
    },
  };
  const view = Object.fromEntries(['gain','swing','ring','pyre','shade','voice','tithe','accuse','mark','clear']
    .map(k => [k, () => {}]));
  const q = g.bell = new Penance(g,view,()=>{});
  q.begin();
  const cast = (art, mod) => {
    const slot = BELL_TECHNIQUES[art]?.slot || art;
    s.mods[slot] = art===slot ? mod : art;
    q.start(slot,1);
    const a=p.act;
    a.t=a.at*a.dur;
    a.fired=true;
    q.fire(a);
    return a;
  };
  const tick = dt => {
    g.time+=dt;
    p.roar=Math.max(0,p.roar-dt);
    for(const k of Object.keys(p.cds)) p.cds[k]=Math.max(0,p.cds[k]-dt);
    q.update();
  };
  const swing = (list=foes, charged=false, gleam=false) => {
    const a={ n:charged?2:0, pw:+charged, gleam };
    for(const e of list) q.connect(a,e,charged?3:1);
    q.finishSwing(a);
  };
  const log = id => hits.filter(h=>h.credit===id);
  const buffs = () => { const list=[]; q.pathBuffs(list); return list; };
  return {q,g,s,p,st,foes,hits,denied,cast,swing,tick,log,buffs};
}

test('every Penitent path has a full legal kit and the eight techniques have matching previews', () => {
  const {st} = floor('cantor');
  assert.equal(Object.keys(BELL_TECHNIQUES).length,8);
  for(const [id,path] of Object.entries(BELL_PATHS)) {
    assert.equal(path.talents.length,5);
    if (id !== 'martyr') assert.equal(sourceName(id),path.name);
    else {
      assert.equal(sourceName('bloodrelic'),'Blood Relic');
      assert.equal(sourceName(id),'Martyr’s Invitation');
    }
    for(const slot of D.ORDER) assert.ok(D.SKILLS[slot].mods.some(m=>m.id===path.kit[slot]));
  }
  for(const [id,art] of Object.entries(BELL_TECHNIQUES)) {
    const chosen=D.SKILLS[art.slot].mods.find(m=>m.id===id);
    assert.ok(chosen.technique && chosen.text && chosen.tip);
    const preview=skillPreview(st,art.slot,id), base=BELL_PREVIEWS[id];
    near(preview.low,st.min*base.mult*(1+st.inc));
    assert.equal(preview.repeat,base.repeat);
    assert.equal(sourceName(id),art.name);
  }
});

test('each Penitent crown can be reached along a legal route and only grants its own effect', () => {
  const { s } = floor('cantor');
  for (const [arm, crown] of Object.entries(BELL_CROWNS)) {
    const id = arm + 'C', route = D.starPath({ root: 1 }, id);
    assert.equal(route.at(-1), id);
    assert.equal(D.TALENTS[id].name, crown.name);
    assert.equal(D.TALENTS[id].text, crown.text);
    const hero = { ...s, pts: 40, talents: { root: 1 } };
    for (const key of route) {
      assert.ok(D.canChartStar(hero, key), key);
      hero.talents[key] = 1;
      hero.pts--;
    }
    const stats = D.statsOf(hero.gear, hero.talents, hero.lvl);
    for (const other of Object.values(BELL_CROWNS)) {
      const effect = Object.keys(other.st)[0];
      assert.equal(stats[effect] || 0, other === crown ? 1 : 0);
      assert.equal(sourceName(effect), other.name);
    }
  }
});

test('each opening works at level one with one mask, no stars and no replacement abilities', () => {
  for (const [id, path] of Object.entries(BELL_PATHS)) {
    const { s, q, cast, tick, swing, log } = floor(id);
    s.lvl = 1;
    s.pts = 1;
    const skill = id === 'cantor' ? 'fissure' : 'whirl';
    assert.equal(D.SKILLS[skill].lvl, 1);
    assert.ok(path.opening.includes(D.SKILLS[skill].name));
    assert.equal(q.vow.rank, 1);
    cast(skill);
    tick(.4);
    swing();
    tick(.4);
    assert.equal(log(id === 'martyr' ? 'bloodrelic' : id).length, 1);
  }
});

// Load the actual temporary crew, including its connected chart, fragment,
// weapon and skill choices. Feed that build into the timed combat floor.
function trialFloor(path) {
  const f = floor(path), { q, g, s, st, p, cast } = f;
  const trial = practiceCrew(path, new URLSearchParams('level=40&target=pascal'));
  Object.assign(s, trial.account.heroes[0]);
  practiceKit(s, trial.kit, trial);
  Object.assign(st, D.statsOf(s.gear, s.talents, s.lvl));
  g.heal = v => { p.hp = Math.min(st.life, p.hp + v); };
  p.hp = st.life;
  q.begin();
  assert.equal(s.pts, 0);
  assert.equal(q.vow.id, path);
  assert.equal(q.vow.rank, 5);
  q.g.report = { result: 'live' };
  const press = id => {
    const a = cast(id, s.mods[id]);
    assert.ok(!a.cancelled, id);
    if (id === 'night') {
      a.t = a.dur;
      q.move(a);
    }
    return a;
  };
  return { ...f, press };
}

test('level 40 Cantor links a three-soul return to a grave at his feet and conducts Gloria', () => {
  const { q, p, press, swing, tick, log } = trialFloor('cantor');
  press('night');
  assert.equal(q.count, 3);
  press('fissure');
  const remaining = p.cds.night;
  tick(.8);
  swing();
  swing();
  assert.equal(q.count, 1);
  press('whirl');
  swing(undefined, true, true);
  tick(1.1);
  assert.equal(log('bellGrave').length, 1);
  near(log('bellRope')[0].mult, 5.1);
  assert.equal(log('cantor').length, 5);
  assert.equal(q.count, 2);
  near(p.cds.night, remaining - 1.9 - 3);
  assert.deepEqual(q.g.report.paths.cantor, { setup: 4, payoff: 3, final: 1, rank: 5 });
});

test('level 40 Martyr spends converted masks, breaks a red relic, then reclaims an ivory soul', () => {
  const { q, p, press, swing, tick, log } = trialFloor('martyr');
  press('roar');
  assert.equal(q.red, 2);
  press('fissure');
  swing(undefined, true);
  tick(.72);
  assert.equal(log('bellWine').length, 2);
  assert.equal(log('bloodrelic').length, 2);
  assert.equal(q.earned, 1);
  const remaining = p.cds.roar;
  press('leap');
  swing(undefined, true);
  assert.equal(q.earned, 2);
  near(p.cds.roar, Math.max(0, remaining - 2 - 5));
  assert.deepEqual(q.g.report.paths.martyr, { setup: 2, payoff: 2, final: 1, rank: 5 });
});

test('level 40 Inquisitor builds two cases on one oath and reopens the case after the second sentence', () => {
  const { q, press, swing, tick, log, foes } = trialFloor('inquisitor');
  press('chain');
  press('night');
  tick(.3);
  assert.equal(q.earned, 2);
  assert.equal(log('bellOffice').length, 3);
  assert.equal(q.curse.proofs, 3);
  swing();
  tick(.51);
  assert.equal(q.curse.oath, false);
  assert.equal(q.curse.proofs, 0);
  press('whirl');
  tick(1);
  assert.equal(q.curse.proofs, 3);
  swing();
  assert.equal(q.witness, null);
  tick(.51);
  assert.equal(q.witness, foes[0]);
  assert.equal(q.curse.borrowed, true);
  assert.equal(log('inquisitor').length, 4);
  assert.deepEqual(q.g.report.paths.inquisitor, { setup: 6, payoff: 2, final: 2, rank: 5 });
});

test('Cantor calls once per swing, hears the gleam and pays out each Coda once at the right rank', () => {
  for(const stars of [0,2,3,7,8,17,18,31,32,40]) {
    const {q,cast,swing,tick,p,log,buffs,foes} = floor('cantor',stars);
    q.earned=3;
    cast('passing');
    p.cds.night=10;
    swing([]);
    assert.equal(buffs()[0].n,3);
    swing(Array(320).fill(foes[0]));
    assert.equal(q.beats,stars>=3?2:1);
    assert.equal(q.vow.voices,2);
    swing();
    swing(foes,true,true);
    assert.equal(q.vow.voices,0);
    tick(.339);
    assert.equal(log('cantor').length,0);
    tick(.321);
    assert.equal(log('cantor').filter(h=>h.mult===1.25).length,stars>=18?4:3);
    assert.equal(log('cantor').filter(h=>h.stun===1).length,stars>=8?1:0);
    near(p.cds.night,stars>=32?6.34:9.34);
    assert.equal(q.count,stars>=32?3:stars>=3?2:1);
  }
});

test('switching a vow discards its charges and late bonus but leaves paid rites intact', () => {
  const {q,g,s,cast,swing,tick,log} = floor('cantor',32);
  cast('cortege');
  swing();
  pickPath(s,'inquisitor');
  q.syncPath();
  tick(1);
  assert.equal(log('cortege').length,3);
  assert.equal(log('cantor').length,0);
  assert.equal(q.witness,null);
  q.earn(); tick(1); cast('whirl');
  tick(.35);
  assert.equal(q.witness,g.foes[0]);
  pickPath(s,'martyr');
  q.syncPath();
  assert.equal(q.witness,null);
  assert.equal(q.count,0);
  assert.equal(q.vow.relic,null);
});

test('changing paths during wind-up cannot charge a new vow with the previous cast', () => {
  for (const path of ['martyr', 'inquisitor']) {
    const { s, q, p, tick, hits } = floor('cantor', 32);
    q.start('whirl', 1);
    pickPath(s, path);
    q.syncPath();
    q.fire(p.act);
    tick(.4);
    assert.equal(hits.length, 1);
    assert.equal(q.count, 0);
    assert.equal(q.vow.relic, null);
    assert.equal(q.witness, null);
  }
});

test('earning a path rank preserves active abilities and their clocks, while a downgrade clears them', () => {
  for (const path of Object.keys(BELL_PATHS)) {
    const { s, q, cast, tick, swing, log } = floor(path, 7);
    const star = Object.keys(D.TALENTS).find(id => D.canChartStar(s, id));
    assert.ok(star);
    q.earned = 3;
    if (path === 'inquisitor') {
      cast('cortege');
      tick(.35);
      assert.equal(q.curse.proofs, 1);
    } else {
      cast('passing');
      if (path === 'cantor') swing();
    }
    const before = q.vow;
    const deadline = q.vow.until ?? q.vow.relic?.until ?? q.curse?.until;
    s.talents[star] = 1;
    q.syncPath();
    assert.equal(q.vow, before);
    assert.equal(q.vow.rank, 3);
    tick(.8);
    assert.equal(q.vow.until ?? q.vow.relic?.until ?? q.curse?.until, deadline);
    if (path === 'cantor') {
      assert.equal(log('cantor').length, 1);
      assert.equal(q.vow.voices, 2);
      swing();
      assert.equal(q.vow.answers, 1);
    } else if (path === 'martyr') assert.ok(q.vow.relic);
    else assert.equal(q.curse.proofs, 3);
    delete s.talents[star];
    q.syncPath();
    assert.equal(q.vow.rank, 2);
    assert.equal(q.vow.voices, 0);
    assert.equal(q.vow.answers, 0);
    assert.equal(q.vow.relic, null);
    assert.equal(q.curse, null);
    tick(.8);
    if (path === 'cantor') assert.equal(log('cantor').length, 1);
  }
});

test('Martyr must enter the relic, then receives one payout even on a crowd hit', () => {
  const {q,g,cast,swing,tick,p,log,foes} = floor('martyr',32,[foe(0,8),foe(0,8.5)]);
  cast('roar');
  cast('ossuary');
  assert.equal(q.vow.relic.red,true);
  assert.equal(q.count,0);
  swing([foe()]);
  assert.equal(log('bloodrelic').length,0);
  p.z=7;
  swing(foes,true);
  assert.equal(log('bloodrelic').length,2);
  assert.equal(q.vow.relic,null);
  assert.equal(p.hp,85);
  assert.equal(q.count,1);
  assert.equal(p.dodges,1);
  assert.equal(p.cds.roar,14);
  assert.ok(foes.every(e=>e.bleed===4));
  assert.ok(log('bloodrelic').every(h=>h.mult===3.4));
  swing();
  tick(.7);
  assert.equal(log('bloodrelic').length,4);
  tick(5);
  assert.equal(log('bloodrelic').length,4);
  assert.equal(g.bell.pending.length,0);
});

test('Martyr respects expiry and tests the life threshold before healing', () => {
  const {q,p,swing,tick,log,cast}=floor('martyr',32);
  cast('whirl');
  tick(5);
  swing();
  assert.equal(log('bloodrelic').length,0);
  q.earn();
  p.hp=59;
  cast('fissure');
  swing();
  assert.equal(p.hp,63);
  tick(.7);
  assert.deepEqual(log('bloodrelic').map(h=>h.mult),[2.1,2.4]);
});

test('Inquisitor gathers proof once per shade, excludes gear and fragment echoes and reopens one case', () => {
  const {q,g,cast,swing,tick,p,log,buffs,foes,s,st}=floor('inquisitor',32,[foe(),foe(.8)]);
  s.socket={ id:'verse', skill:'whirl', eclipse:false };
  st.myth.daybreak=true;
  cast('summons');
  cast('cortege');
  tick(.88);
  assert.equal(q.curse.proofs,2);
  assert.ok(log('verse').length && log('daybreak').length);
  assert.equal(buffs().find(b=>b.name==='Proofs').n,2);
  tick(.03);
  assert.equal(q.curse.proofs,3);
  swing(foes,true);
  assert.equal(q.witness,null);
  assert.equal(p.dodges,1);
  near(p.cds.chain,1.09);
  near(log('inquisitor')[0].mult,4.35);
  tick(.5);
  assert.equal(q.witness,g.foes[0]);
  assert.equal(q.curse.proofs,undefined);
  assert.equal(log('inquisitor').filter(h=>h.mult===2.8).length,2);
});

test('The Gavel adds one proof before testing Reprieve on a fully charged third blow', () => {
  for (const stars of [17,18]) {
    const {q,p,cast,tick,swing,foes,log}=floor('inquisitor',stars);
    cast('whirl');
    tick(.34);
    assert.equal(q.curse.proofs,1);
    swing(foes,true);
    assert.equal(log('inquisitor')[0].mult,stars===18?2.9:1.45);
    assert.equal(p.dodges,stars===18?1:0);
  }
});

test('a fallen witness passes one intact case with its original deadline', () => {
  const {q,cast,tick,foes}=floor('inquisitor',3,[foe(),foe(1),foe(2)]);
  cast('whirl');
  tick(.35);
  assert.equal(q.witness,foes[0]);
  assert.equal(q.curse.proofs,1);
  const until=q.curse.until;
  foes[0].dead=true;
  foes[1].immune=true;
  tick(.1);
  assert.equal(q.witness,foes[2]);
  assert.equal(q.curse.until,until);
  assert.equal(q.curse.proofs,1);
  tick(6);
  assert.equal(q.witness,null);
});

test('Passing Bell seeks fresh targets then returns to the first spot and shares one gem token', () => {
  const {q,s,cast,log,tick,foes}=floor('cantor',3,[foe(),foe(0,7),foe(0,12)]);
  q.earned=3;
  s.socket={id:'verse',skill:'fissure',eclipse:false};
  cast('passing');
  tick(1);
  assert.deepEqual(log('passing').map(h=>h.e),[...foes,foes[0]]);
  assert.deepEqual(log('passing').map(h=>h.mult),[2.4,2.4,2.4,3.9]);
  assert.equal(log('verse').length,1);
  assert.equal(q.pending.length,0);
});

test('The Ossuary shatters on a real hit or expires for a smaller blast exactly once', () => {
  for(const when of [1.5,2.4]) {
    const {q,swing,tick,log,cast}=floor('cantor',0);
    cast('ossuary');
    tick(when);
    swing();
    swing();
    tick(3);
    assert.deepEqual(log('ossuary').map(h=>h.mult),[1,when<2.4?2.7:1.4]);
    assert.equal(q.crypt,null);
  }
});

test('The Watchman keeps charges on empty ground, grants only one fragment and retires after three swings', () => {
  const {q,s,tick,log,cast,foes}=floor('cantor');
  s.socket={ id:'verse', skill:'whirl', eclipse:true };
  cast('watchman');
  tick(.8);
  foes[0].z=10;
  tick(.4);
  assert.equal(q.watch.left,2);
  foes[0].z=2;
  tick(4);
  assert.equal(log('watchman').length,3);
  assert.equal(log('verse').length,1);
  assert.equal(q.watch,null);
});

test('House of Mercy rewards re-entry, spends one ivory soul and leaves the red one alone', () => {
  const {q,p,tick,cast,log}=floor('martyr');
  cast('roar');
  cast('hospice');
  assert.equal(p.hp,81.5);
  p.z=8; tick(1);
  assert.equal(p.hp,81.5);
  p.z=0; tick(2);
  assert.equal(p.hp,94.5);
  assert.equal(log('hospice').length,4);
  assert.equal(q.red,1);
  assert.equal(q.house,null);
});

test('The Summons honours immovable enemies, walls, the chosen witness and the eight-target bound', () => {
  const pack=[foe(), foe(4), ...Array.from({length:10},()=>foe(5,2,'choir'))];
  const {q,g,cast,tick}=floor('inquisitor',0,pack);
  g.world.clampPos=p=>{ p.x=Math.max(2.5,p.x); return p; };
  cast('summons');
  tick(.4);
  assert.equal(q.witness,pack[0]);
  assert.equal(pack[1].x,4);
  assert.equal(pack.filter(e=>e.x===2.5).length,8);
  assert.equal(pack.filter(e=>e.x===5).length,2);
});

test('Red Mass sends just three lines down the chosen lane and retains waves on misses', () => {
  const {q,cast,swing,log,foes}=floor('martyr',0,[foe(),foe(0,9),foe(4,9)]);
  cast('redmass');
  swing([]);
  assert.equal(q.waves.left,3);
  for(let i=0;i<4;i++) swing([foes[0]]);
  assert.deepEqual(log('redmass').map(h=>h.e),[...foes.slice(0,2),...foes.slice(0,2),...foes.slice(0,2)]);
  assert.equal(q.waves,null);
});

test('Pilgrimage moves, tracks the chosen witness on touch and stops when the channel is interrupted', () => {
  const {q,g,p,tick,cast,foes,log}=floor('inquisitor',0,[foe(0,8),foe()]);
  cast('chain');
  g.in.touch=true;
  const a=cast('pilgrimage');
  foes[0].x=5;
  a.t+=a.interval;
  assert.equal(q.move(a),.65);
  assert.equal(q.curse.proofs,2);
  p.act=null;
  tick(5);
  assert.deepEqual(log('pilgrimage').map(h=>h.e),[foes[0],foes[0]]);
});

test('The Bell Rope narrows each rite and strikes once along both endpoints and the intervening line', () => {
  for (const id of ['fissure', 'passing', 'ossuary']) {
    const line = [foe(-5,2), foe(0,2), foe(5,2), foe(0,6)];
    const { q, g, cast, st, log, buffs } = floor('cantor', 0, line);
    Object.assign(st, BELL_CROWNS.c.st);
    q.earned = 3;
    const rite = cast(id);
    near(rite.radius, .75 * (id === 'passing' ? 2.25 : 3.6));
    assert.equal(buffs().find(b => b.name === 'The Bell Rope').n, 3);
    g.in.ground = line[2];
    q.earn();
    cast('cortege');
    assert.equal(q.rope, null);
    assert.deepEqual(log('bellRope').map(h => h.e), line.slice(0,3));
    for (const h of log('bellRope')) near(h.mult, 5.1);
  }
});

test('The Bell Rope has a strict time limit and a coincident rope hits only once', () => {
  for (const delay of [3.99, 4]) {
    const { q, st, cast, tick, log } = floor('martyr');
    Object.assign(st, BELL_CROWNS.c.st);
    cast('fissure');
    tick(delay);
    q.earn();
    cast('watchman');
    assert.equal(log('bellRope').length, delay < 4 ? 1 : 0);
  }
});

test('The Nameless Grave gives up range, holds both twins at the original spot and adds one hammer', () => {
  const {q,p,cast,tick,hits,foes,st}=floor('cantor',0,[foe(),foe(0,9)]);
  Object.assign(st,BELL_CROWNS.t.st);
  assert.equal(q.need('whirl',false),'');
  cast('whirl','twins');
  p.z=8;
  tick(1.1);
  assert.deepEqual(hits.map(h=>h.e),[foes[0],foes[0],foes[0]]);
  assert.equal(hits.at(-1).credit,'bellGrave');
});

test('Cross-Examination spends proofs per swing and keeps only the original four second deadline', () => {
  const { q, cast, swing, tick, st, log, foes } = floor('inquisitor', 8);
  Object.assign(st, BELL_CROWNS.b.st);
  cast('chain', 'perjury');
  assert.equal(q.curse.until, 4);
  assert.ok(q.curse.oath);
  cast('whirl');
  tick(.35);
  swing();
  assert.equal(log('inquisitor').length, 1);
  assert.equal(q.curse.proofs, 0);
  assert.equal(q.curse.until, 4);
  assert.equal(q.curse.oath, false);
  assert.ok(q.perjury(foes[0]));
  swing();
  assert.equal(q.witness, null);
  assert.equal(log('inquisitor').length, 1);
  assert.equal(q.count, 1);
  tick(5);
  cast('summons');
  tick(3.9);
  swing();
  assert.equal(q.witness, foes[0]);
  tick(.11);
  assert.equal(q.witness, null);
});

test('Cross-Examination leaves the Inquisitor’s automatic accusation at one swing', () => {
  const { q, cast, st, tick, swing } = floor('inquisitor');
  Object.assign(st, BELL_CROWNS.b.st);
  cast('whirl');
  tick(.4);
  assert.equal(q.curse.until, 6.4);
  swing();
  assert.equal(q.witness, null);
});

test('Wine into Blood seals off healing and pays once for every red mask actually spent', () => {
  const {q,st,cast,tick,log}=floor('martyr',0);
  Object.assign(st,BELL_CROWNS.w.st);
  q.earn();
  cast('roar');
  assert.deepEqual([q.red,q.earned],[3,0]);
  assert.equal(q.need('leap'),'ivory');
  cast('fissure');
  tick(1);
  assert.equal(log('bellWine').length,3);
  assert.equal(q.count,0);
});

test('Borrowed Time halves recovery, keeps other Absolution benefits and rewards one charged contact', () => {
  for (const [mod, restored] of [['mercy',17.5], ['refuge',10], ['pilgrim',10], ['hospice',13]]) {
    const { q, p, cast, st, tick, swing, buffs } = floor('cantor');
    Object.assign(st, BELL_CROWNS.d.st);
    p.hp = 30;
    p.inv = 0;
    p.cds.roar = 12;
    cast('leap', mod);
    tick(3);
    near(p.hp, 30 + restored);
    if (mod === 'refuge') assert.equal(p.inv, .8);
    if (mod === 'pilgrim') assert.equal(p.dodges, 1);
    assert.equal(buffs().find(b => b.name === 'Borrowed Time').t, 1);
    swing([], true);
    swing();
    assert.equal(q.count, 0);
    swing(undefined, true);
    assert.equal(q.count, 1);
    assert.equal(p.cds.roar, 4);
    swing(undefined, true);
    assert.equal(p.cds.roar, 4);
  }
});

test('unlearning a crown or exceeding its deadline cannot leave a refund armed', () => {
  for (const expired of [true, false]) {
    const { q, p, cast, st, tick, swing } = floor('cantor');
    Object.assign(st, BELL_CROWNS.d.st);
    p.cds.roar = 12;
    cast('leap');
    if (!expired) {
      delete st.bellGrace;
      q.syncPath();
      Object.assign(st, BELL_CROWNS.d.st);
      q.syncPath();
    } else tick(4);
    swing(undefined, true);
    assert.equal(q.count, 0);
    assert.equal(p.cds.roar, expired ? 8 : 12);
  }
});

test('The Black Office cannot farm additional masks from peals or their echoes', () => {
  const {q,cast,st,tick,log}=floor('inquisitor',3);
  Object.assign(st,BELL_CROWNS.e.st);
  q.earned=0;
  cast('chain');
  const a=cast('night','requiem');
  a.t=a.dur;
  q.move(a);
  tick(2);
  assert.equal(q.count,1);
  assert.equal(log('bellOffice').length,4);
  assert.equal(q.curse.proofs,3);
});

test('restarting mid-rite removes every outstanding effect, including marks and delayed guards', () => {
  for (const path of Object.keys(BELL_PATHS)) {
    const {q,st,cast,hits,tick,buffs}=floor(path,32);
    Object.assign(st,BELL_CROWNS.t.st);
    q.earned=2;
    cast('watchman'); cast('redmass'); cast('ossuary');
    assert.ok(q.pending.length);
    q.begin();
    const count=hits.length;
    tick(20);
    assert.equal(hits.length,count);
    assert.deepEqual(buffs(),[]);
    assert.equal(q.pending.length,0);
    assert.equal(q.count,1);
  }
});
