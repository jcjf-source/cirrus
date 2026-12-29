import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import '../js/audio.js';
import * as D from '../js/data.js';
import { fresh } from '../js/saves.js';
import { Penance } from '../js/penance.js';
import { BELL_SETS } from '../js/bell_sets.js';
import { pathSet } from '../js/set_catalogue.js';
import { pickPath } from '../js/paths.js';
import { setRank } from '../js/set_effects.js';
import { skillCost, skillCooldown } from '../js/skill_rules.js';

afterEach(() => D.selectClass());

const foe = (x=0, z=2) => ({ x,z,r:.45,kind:'votary' });
const close = (a,b) => assert.ok(Math.abs(a-b)<1e-8, a+' != '+b);

// Real items and progression with fixed life and area for exact boundaries.
// Run the cast, contact and ceremony clocks separately to test interruptions.
function floor(id, n=4, { foes=[foe()], stars=0, paired }={}) {
  const s = fresh('penitent'), hits = [], fx = [];
  D.selectClass(s);
  pickPath(s,pathSet(id).path);
  s.lvl = 40;
  const owned = new Set(['root']);
  for (const k of owned) for (const r of D.starNear(k)) if (owned.size<=stars) owned.add(r);
  for (const k of owned) s.talents[k] = 1;
  s.pts = 40-stars;
  const wear = (id, n=4) => {
    for (const part of pathSet(id).pieces.slice(0,n)) s.gear[part.slot]=D.makeItem(4,2,null,null,part);
  };
  if (paired) wear(paired);
  wear(id,n);
  const p = { x:0,z:0,hp:100,um:100,cds:{},dodges:0,roar:0 };
  const sheet = () => ({ ...D.statsOf(s.gear,{root:1},40,s), life:100, area:0 });
  const g = {
    s,p,st:sheet(),foes,time:0,report:{result:'live'},hero:{ face:0, play(){} },
    in:{ ground:foes[0], mx:0, my:0 }, world:{ clampPos(p){return p;} },
    ui:{ deny(id,why){ assert.fail(id+' denied '+why); } },
    can(id) { return p.cds[id]>0 ? 'cd' : this.bell.need(id) || (skillCost(this.st,id)>p.um ? 'um':''); },
    pay(id) { p.um-=skillCost(this.st,id); },
    cdOf(id) { return skillCooldown(this.st,id); },
    worn(id,n) { return this.st.sets[id]>=n; },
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
  const view = Object.fromEntries(['gain','swing','ring','pyre','shade','voice','tithe','accuse','mark','clear',
    'chord','chimes','compass','splinters','returnGlass','flame','blade','letter','collect','clearRegalia']
    .map(k => [k, (...args) => fx.push([k,...args])]));
  const q = g.bell = new Penance(g,view,()=>{});
  q.begin();
  assert.equal(setRank(g,id), n);
  if (paired) assert.equal(setRank(g,paired),3);
  const stats = () => { g.st=sheet(); q.syncPath(); };
  const start = (slot,mod) => {
    s.mods[slot]=mod;
    q.start(slot,1);
    return p.act;
  };
  const release = a => {
    a.t=a.at*a.dur;
    a.fired=true;
    q.fire(a);
    p.act=null;
    return a;
  };
  const cast = (...args) => release(start(...args));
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
  const log = (key=id) => hits.filter(h=>h.credit===key);
  const count = (key=id) => g.report.pathSets?.[key] || 0;
  const buff = (key=id) => { const l=[]; q.pathBuffs(l); return l.find(b=>b.id===key); };
  const shown = k => fx.filter(([name])=>name===k);
  return {q,g,s,p,foes,wear,stats,hits,start,release,cast,swing,tick,log,count,buff,shown};
}

test('Penitent suits fit a real 4 + 3, with independent counts and dormant off-path powers', () => {
  const titles = new Set();
  for (const { id,path,pieces } of BELL_SETS) {
    const paired = BELL_SETS.find(v=>v.path===path && v.id!==id).id;
    const { s,q,stats,g } = floor(id,4,{paired});
    assert.equal(q.garb[id],4);
    assert.equal(q.garb[paired],3);
    for (const [slot,base,title] of pieces) {
      assert.equal(s.gear[slot].base,base);
      assert.equal(s.gear[slot].name,title);
      assert.ok(!titles.has(title));
      titles.add(title);
    }
    pickPath(s,path==='martyr'?'cantor':'martyr');
    stats();
    assert.equal(setRank(g,id),0);
    assert.equal(setRank(g,paired),0);
    assert.equal(q.garb,null);
  }
  assert.equal(titles.size,24);
});

for (const n of [1,2,3,4]) {
  test('Belfry of Dawn · '+n+' pieces · a chord per singer and staggered bell impacts', () => {
    const { q,p,cast,swing,tick,log,count,shown,buff } = floor('belfry',n,{foes:[foe(),foe(0,1),foe(2)]});
    q.earn(); q.earn();
    cast('fissure');
    p.um=26;
    swing();
    assert.equal(q.vow.voices,2);
    assert.equal(q.vow.until,n>=3?8:6);
    assert.equal(p.um,n>=3?30:26);
    assert.equal(buff()?.n,n===4?'1/3':undefined);
    swing(); swing();
    assert.equal(q.vow.voices,0);
    assert.equal(count(),n>=2?3:0);
    assert.equal(shown('chord').length,count());
    assert.equal(log().length,n>=2?6:0);
    assert.ok(log().every(h=>h.proc===1 && h.mult===.8));
    tick(.39);
    assert.equal(log().filter(h=>h.mult===1.45).length,0);
    tick(.01);
    assert.equal(log().filter(h=>h.mult===1.45).length,n===4?3:0);
    assert.equal(q.g.report.fourPiece?.belfry,undefined);
    tick(.41);
    assert.equal(q.g.report.fourPiece?.belfry || 0,+(n===4));
    assert.equal(log().filter(h=>h.mult===1.45).length,n===4?6:0);
    assert.equal(shown('chimes').length,n===4?1:0);
  });
  test('The Wandering Choir · '+n+' pieces · one crossing per rose, one singer per shot', () => {
    const { q,p,cast,swing,tick,log,count,buff,shown } = floor('wayfarer',n,{foes:[foe(),foe(1.5,1)]});
    q.earn(); q.earn();
    cast('fissure');
    p.um=26;
    p.cds.whirl=5;
    swing();
    assert.equal(q.vow.voices,n===4?3:2);
    p.x=2.999;
    tick(.1);
    assert.equal(count(),0);
    assert.equal(!!buff(),n>=2);
    p.x=3;
    tick(.1);
    assert.equal(p.um,n>=3?34:26);
    close(p.cds.whirl,n>=3?3.8:4.8);
    assert.equal(log().length,n===4?2:n>=2?1:0);
    assert.ok(log().every(h=>h.proc===1 && h.mult===1.4));
    assert.equal(q.vow.voices,2);
    tick(.3);
    assert.equal(count(),n>=2?1:0);
    assert.equal(!!buff(),n===4);
    for (const x of [0,3,0]) { p.x=x; tick(.1); }
    assert.equal(count(),n===4?3:n>=2?1:0);
    assert.equal(shown('compass').length,count());
    assert.equal(q.vow.voices,n===4?0:2);
    assert.equal(buff(),undefined);
  });
  test('Bloodglass Reliquary · '+n+' pieces · one red shatter and a later line back', () => {
    const { q,cast,swing,tick,log,count,foes,buff,shown } = floor('bloodglass',n,{foes:[foe(),foe(0,1)]});
    cast('roar'); cast('fissure');
    assert.ok(q.vow.relic.red);
    swing();
    assert.equal(q.vow.relic,null);
    assert.equal(count(),n>=2?1:0);
    assert.equal(shown('splinters').length,count());
    assert.equal(log().length,n>=2?2:0);
    assert.ok(log().every(h=>h.proc===1 && h.mult===1.65));
    assert.ok(foes.every(e=>!!e.bleed===(n>=3)));
    assert.equal(!!buff(),n===4);
    swing([]);
    tick(.25);
    assert.equal(shown('returnGlass').length,0);
    swing([foes[1]]); swing();
    assert.equal(log().filter(h=>h.mult===4.3).length,n===4?2:0);
    assert.equal(shown('returnGlass').length,n===4?1:0);
    assert.equal(buff(),undefined);
  });
  test('The Burning Wake · '+n+' pieces · ignite the swept line once and erupt at the actual end', () => {
    const { q,p,cast,swing,tick,log,count,foes,buff,shown } = floor('pyre',n,{foes:[foe(),foe(6)]});
    cast('fissure');
    p.um=26;
    p.cds.roar=5;
    if(n===4) swing();
    assert.ok(q.vow.relic);
    assert.equal(!!buff(),n>=2);
    p.act={id:'dodge',x0:-4,z0:2};
    p.x=4; p.z=2;
    tick(.1);
    assert.equal(p.um,n>=3?34:26);
    close(p.cds.roar,n>=3?3.4:4.9);
    assert.equal(count(),n>=2?1:0);
    assert.equal(log().length,count());
    assert.ok(log().every(h=>h.proc===1 && h.mult===1.4 && h.e===foes[0]));
    assert.equal(!!q.vow.relic,n!==4);
    p.x=6;
    tick(.1);
    assert.equal(shown('flame').length,count());
    p.act=null;
    tick(.1);
    const blast=log().filter(h=>h.mult===3.9 && h.stun===1 && h.e===foes[1]);
    assert.equal(blast.length,n===4?1:0);
    assert.equal(log('bloodrelic').length,n===4?1:0);
    p.act={id:'dodge',x0:6,z0:2};
    p.x=0;
    tick(.2);
    assert.equal(count(),n>=2?1:0);
    assert.equal(buff(),undefined);
  });
  test('The Court of Censure · '+n+' pieces · three proofs pay one blade, one greatsword', () => {
    const { q,p,cast,swing,tick,log,count,shown } = floor('censure',n);
    cast('whirl','cortege'); tick(1.1);
    assert.equal(q.curse?.proofs,3);
    p.um=26;
    swing();
    assert.equal(q.curse,null);
    assert.equal(p.um,n>=3?35:26);
    assert.equal(count(),n>=2?1:0);
    assert.equal(log().length,count());
    if (n>=2) close(log()[0].mult,1.95);
    assert.equal(shown('blade').length,n===4?2:count());
    tick(.49);
    assert.equal(log().length,count());
    assert.equal(q.g.report.fourPiece?.censure,undefined);
    tick(.01);
    assert.equal(q.g.report.fourPiece?.censure || 0,+(n===4));
    assert.equal(log().filter(h=>h.mult===3.1 && h.stun===1).length,n===4?1:0);
  });
  test('Letters of Blackmail · '+n+' pieces · signed once in melee, sentenced by a real rite', () => {
    const { q,cast,swing,tick,log,count,buff,shown,hits } = floor('blackmail',n,{foes:[foe(),foe(0,1)]});
    cast('whirl');
    tick(.35);
    assert.equal(q.curse.proofs,1);
    close(q.curse.until,n>=3?7.1:6.35);
    assert.equal(count(),n>=2?1:0);
    assert.equal(shown('letter').length,count());
    assert.equal(log().length,count());
    assert.ok(log().every(h=>h.mult===.75 && h.proc===1));
    swing(); swing(); swing();
    assert.equal(q.curse?.proofs,n===4?3:undefined);
    assert.equal(buff()?.n,n===4?'3/3':undefined);
    assert.equal(log('inquisitor').length,n===4?0:2);
    assert.equal(hits.filter(h=>h.src==='chain' && !h.credit).length,1);
    q.earn();
    cast('fissure');
    assert.equal(q.curse,null);
    assert.equal(log('inquisitor').length,2);
    assert.equal(log().filter(h=>h.mult===2.3).length,n===4?2:0);
    assert.equal(shown('collect').length,n===4?1:0);
  });
}

test('Wandering Choir + three Belfry pieces · Counterpoint pays once per shot, Coda once per choir', () => {
  const { q,p,cast,count,tick,log } = floor('wayfarer',4,{stars:32,paired:'belfry',foes:[foe(),foe(0,1),foe(0,.5)]});
  assert.equal(q.vow.rank,5);
  q.earn(); q.earn();
  cast('fissure');
  p.um=80;
  p.cds.night=9;
  for (const x of [3,0,3]) { p.x=x; tick(.1); }
  assert.equal(count(),3);
  assert.equal(count('belfry'),3);
  assert.equal(q.count,1);
  assert.equal(q.beats,0);
  assert.equal(p.um,100);
  tick(.7);
  assert.equal(q.count,2);
  close(p.cds.night,5);
  assert.equal(log('cantor').filter(h=>h.mult===2.2).length,3);
  assert.equal(log('belfry').filter(h=>h.mult===1.45).length,0);
});

test('Belfry + three Wayfarer pieces · moving shoots once without consuming a singer', () => {
  const { q,p,cast,count,tick,swing,log } = floor('belfry',4,{paired:'wayfarer'});
  q.earn(); q.earn(); cast('fissure');
  p.x=3; tick(.1); p.x=0; tick(.1);
  assert.equal(q.vow.voices,3);
  assert.equal(count('wayfarer'),1);
  swing(); swing(); swing();
  tick(1);
  assert.equal(count(),3);
  assert.equal(log().filter(h=>h.mult===1.45).length,2);
});

test('No compass shot into an immune or distant foe, and none when the rose expires', () => {
  const { q,p,foes,cast,count,tick,buff } = floor('wayfarer');
  cast('fissure');
  p.x=3; foes[0].immune=true;
  tick(1);
  assert.equal(count(),0);
  foes[0].immune=false; foes[0].x=16;
  tick(1);
  assert.equal(count(),0);
  foes[0].x=0;
  tick(4);
  assert.equal(count(),0);
  assert.equal(buff(),undefined);
  assert.equal(q.garb.walking,false);
});

test('Bloodglass + three Pyre pieces · a roll ignites but the swing still owns the break', () => {
  const { q,p,cast,swing,count,tick,log } = floor('bloodglass',4,{paired:'pyre'});
  cast('fissure');
  p.act={id:'dodge',x0:0,z0:0}; tick(.15);
  assert.equal(count('pyre'),1);
  assert.ok(q.vow.relic);
  p.act=null; tick(.35);
  swing();
  assert.equal(count(),1);
  assert.equal(log()[0].mult,1.05);
  swing();
  assert.equal(log()[1].mult,3.1);
  assert.equal(log('pyre').length,1);
});

test('Pyre + three Bloodglass pieces · catch a relic on the final segment, pay no charged-swing refund', () => {
  const { q,p,cast,count,tick,log,foes } = floor('pyre',4,{stars:32,paired:'bloodglass'});
  cast('roar'); cast('fissure');
  p.act={id:'dodge',x0:-7.5,z0:2}; p.x=-3.6; p.z=2; tick(.4);
  assert.equal(count(),0);
  p.act={id:'attack'}; p.x=-3.4; tick(.04);
  assert.equal(count(),1);
  assert.equal(count('bloodglass'),1);
  assert.equal(log().length,2);
  assert.equal(log('bloodglass')[0].mult,1.65);
  assert.ok(foes[0].bleed);
  assert.equal(q.count,0);
  assert.equal(p.dodges,1);
  tick(.7);
  assert.equal(log('bloodrelic').length,2);
  assert.equal(log('bloodglass').length,1);
});

test('Censure + three Blackmail pieces · greatsword carries spare proof and never pays for itself', () => {
  const { q,cast,swing,count,tick,log,buff } = floor('censure',4,{paired:'blackmail'});
  cast('whirl'); tick(.35); swing();
  assert.equal(buff().n,'1/3');
  tick(2); q.earn(); cast('whirl','cortege'); tick(1);
  swing();
  assert.equal(buff().n,'1/3');
  tick(2);
  assert.equal(count(),2);
  assert.equal(count('blackmail'),4);
  assert.equal(log().filter(h=>h.mult===3.1).length,1);
  assert.equal(q.curse,null);
});

test('Blackmail + three Censure pieces · a full hand-written case needs one delivered letter', () => {
  const { q,p,foes,cast,swing,count,log } = floor('blackmail',4,{paired:'censure'});
  cast('chain','perjury');
  assert.equal(q.perjury(foes[0]),true);
  swing();
  assert.equal(q.perjury(foes[0]),false);
  swing(); swing(); swing();
  assert.equal(count(),0);
  assert.equal(q.curse.proofs,3);
  p.um=40;
  cast('fissure');
  assert.equal(count(),1);
  assert.equal(count('censure'),1);
  assert.equal(log().length,2);
  close(log('censure')[0].mult,1.95);
  assert.equal(q.curse,null);
  assert.equal(p.um,40-skillCost(q.g.st,'fissure')+9);
});

test('Cross-Examination retains the original letter cap and only one further verdict', () => {
  const { g,q,cast,tick,swing,count,log } = floor('blackmail');
  g.st.bellOath=1;
  cast('chain'); cast('whirl','cortege'); tick(1.1);
  assert.equal(count(),3);
  assert.equal(q.curse.proofs,0);
  assert.equal(q.curse.oath,false);
  close(q.curse.until,6.25);
  q.earn(); cast('fissure');
  close(q.curse.until,6.25);
  swing(); swing();
  tick(1); q.earn(); cast('whirl'); tick(.4);
  assert.equal(log('inquisitor').length,2);
  assert.equal(q.curse,null);
  assert.equal(count(),5);
});

test('Changing technique or gear mid-channel cannot earn free proof from a peal or its echo', () => {
  for (const change of ['technique','gear']) {
    const { g,s,q,cast,tick,count,wear,stats,log } = floor('blackmail');
    g.st.bellOffice=1;
    cast('chain');
    const chant=cast('night');
    assert.equal(q.curse.proofs,1);
    if (change==='gear') { wear('blackmail'); stats(); }
    else s.mods.night='pilgrimage';
    chant.t=chant.dur;
    q.move(chant); tick(.24);
    assert.equal(count(),1);
    assert.equal(log().length,1);
    assert.equal(log('bellOffice').length,chant.pulses);
    assert.equal(log('inquisitor').length,0);
  }
});

test('New gear cannot conduct a paid shade, a previous choir or a previous relic', () => {
  for (const id of ['blackmail','belfry','wayfarer','bloodglass','pyre']) {
    const { q,p,cast,tick,swing,wear,stats,count,shown } = floor(id);
    cast('whirl');
    const prior=q.garb;
    stats();
    assert.equal(q.garb,prior);
    wear(id,1); stats();
    assert.notEqual(q.garb,prior);
    assert.ok(shown('clearRegalia').length);
    if(id==='blackmail') cast('chain');
    tick(.4);
    if(id==='blackmail') assert.ok(!q.curse.proofs);
    p.act={id:'dodge',x0:0,z0:0}; p.x=3; tick(.1);
    p.act=null; tick(.1);
    swing(); tick(1);
    assert.equal(count(),0,id);
  }
});

test('Equipment and technique changes in wind-up preserve a paid rite but forfeit set credit', () => {
  for (const change of ['gear','technique']) {
    const { q,s,start,release,tick,swing,wear,stats,count,hits,log } = floor('belfry');
    const a=start('fissure');
    if (change==='gear') { wear('belfry',1); stats(); }
    else s.mods.fissure='passing';
    release(a); swing(); tick(.4);
    assert.equal(q.count,0);
    assert.equal(log('cantor').length,1);
    assert.ok(hits.some(h=>h.src==='fissure' && !h.proc));
    assert.equal(count(),0);
  }
});

test('Delayed bells and greatswords retire on a reset, path swap or replacing a piece of the same suit', () => {
  for (const id of ['belfry','censure']) for (const swap of ['reset','path','piece','duplicate ID']) {
    const { q,s,cast,tick,swing,wear,stats,log } = floor(id);
    if (id==='belfry') {
      q.earn(); q.earn(); cast('fissure'); swing(); swing(); swing();
    } else { cast('whirl','cortege'); tick(1); swing(); }
    const paid=log().length;
    assert.ok(paid>0);
    if (swap==='reset') q.begin();
    if (swap==='path') {
      pickPath(s,'martyr'); stats();
      pickPath(s,pathSet(id).path); stats();
    }
    if (swap==='piece') { wear(id,1); stats(); }
    if (swap==='duplicate ID') {
      const { slot }=pathSet(id).pieces[0];
      s.gear[slot]={...s.gear[slot]};
      stats();
    }
    tick(2);
    assert.equal(log().length,paid);
  }
});

test('Returning shards and roll landings cannot wait beyond their own window or a gear swap', () => {
  const a=floor('bloodglass');
  a.cast('fissure'); a.swing(); a.tick(4); a.swing();
  assert.equal(a.shown('returnGlass').length,0);
  const b=floor('pyre');
  b.cast('fissure'); b.p.act={id:'dodge',x0:0,z0:0}; b.tick(.1);
  b.wear('pyre',1); b.stats();
  b.p.act=null; b.tick(.35);
  assert.equal(b.count(),1);
  assert.equal(b.log().length,1);
});

test('The four-piece rose stays usable through all Belfry extensions and a fresh soul never shortens them', () => {
  for (const refresh of [false,true]) {
    const { q,p,cast,tick,count,buff } = floor('wayfarer',4,{paired:'belfry'});
    q.earn(); q.earn(); cast('fissure');
    p.x=3; tick(1); p.x=0; tick(1);
    assert.equal(q.vow.voices,1);
    assert.equal(q.vow.until,10);
    if (refresh) { q.earn(); cast('whirl'); }
    assert.equal(q.vow.until,10);
    assert.equal(q.garb.rose.until,10);
    tick(6.2);
    close(buff().t,1.8);
    p.x=3; tick(.1);
    assert.equal(count(),3);
    assert.equal(q.vow.voices,refresh?1:0);
    if (refresh) assert.equal(q.garb.rose.until,12);
    else assert.equal(buff(),undefined);
  }
});

test('Solid set markers have finite geometry, recycle after fading and leave no actor or marker on reset', async () => {
  // Give the two renderer noise textures a blank canvas, then use the
  // real effect clock, meshes and scene with normal and reduced motion.
  const context = new Proxy({}, { get(_, key) {
    return key === 'getImageData' ? (x,y,w,h) => ({data:new Uint8Array(w*h*4)}) : () => context;
  } });
  const prior=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>context})};
  let BellView, FX, T;
  try {
    ({ BellView } = await import('../js/bell_view.js'));
    ({ FX } = await import('../js/fx.js'));
    T = await import('../js/three.js');
  } finally {
    if (prior) globalThis.document=prior;
    else delete globalThis.document;
  }
  for (const steady of [false,true]) {
    const scene=new T.Scene(), fx=new FX(scene), p=foe(0,0), at=foe(2,3);
    const view=new BellView({ scene,fx,p,cam:new T.PerspectiveCamera(),time:.3,feedback:{steady} });
    const draw = () => {
      view.setVigil({ rose:{...p,r:3,until:6}, glass:{...at,red:true,until:4} },.3);
      view.chord(p,at); view.chimes(at); view.compass(p,at);
      view.splinters(at); view.returnGlass(at,p); view.flame(at,3.5,true);
      view.blade(at,true); view.letter(p,at); view.collect(p,at);
      fx.update(.1);
    };
    draw();
    assert.equal(view.props.length,4);
    const objects=[view.rose,view.glass,...view.props.map(o=>o.body)];
    for (const m of objects) {
      assert.equal(m.parent,scene);
      assert.ok(m.material.opacity>0 && m.material.opacity<=1);
      m.geometry.computeBoundingSphere();
      assert.ok(m.geometry.boundingSphere.radius>0 && Number.isFinite(m.geometry.boundingSphere.radius));
      assert.ok([...m.position,...m.scale,...m.quaternion].every(Number.isFinite));
    }
    view.setVigil({},0);
    for(let i=0;i<40;i++) fx.update(1/30);
    assert.ok(objects.every(m=>!m.parent));
    draw();
    assert.equal(view.props.length,4);
    assert.ok(objects.every(m=>m.parent===scene));
    view.clear();
    assert.ok(objects.every(m=>!m.parent));
    fx.clear();
  }
});

test('the clock can run out between the twin bells or under a falling sword', () => {
  const bells=floor('belfry');
  bells.q.earn(); bells.q.earn();
  bells.cast('fissure');
  bells.swing(); bells.swing(); bells.swing();
  bells.tick(.6);
  assert.equal(bells.log().filter(hit=>hit.mult===1.45).length,1);
  const sword=floor('censure');
  sword.cast('whirl','cortege');
  sword.tick(1.1);
  sword.swing();
  sword.tick(.45);
  assert.equal(sword.count(),1);
  for (const trial of [bells,sword]) {
    assert.equal(trial.g.report.fourPiece,undefined);
    trial.g.report.result='clear';
    trial.tick(1);
    assert.equal(trial.g.report.fourPiece,undefined);
  }
});
