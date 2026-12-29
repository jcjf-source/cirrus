import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { range, foe } from './bow_range.js';
import { makeItem, selectClass, statsOf } from '../js/data.js';
import { pathSet } from '../js/set_catalogue.js';
import { suggestedRoute } from '../js/star_guides.js';
import { sourceName, startReport } from '../js/combat_report.js';

afterEach(() => selectClass());
function deck(id, n, ...enemies) {
  const d = range(...enemies), { g, q, s, hits } = d;
  s.huntPath = pathSet(id).path;
  s.talents = Object.fromEntries(['root', ...suggestedRoute(s.huntPath).slice(0, 40)].map(k => [k,1]));
  s.lvl = 40;
  d.sync = () => {
    g.st = statsOf(s.gear, s.talents, 40, s);
    q.syncPath();
  };
  d.add = (outfit, count, empty = false) => {
    for (const p of pathSet(outfit).pieces.filter(p => !empty || !s.gear[p.slot]?.set).slice(0, count))
      s.gear[p.slot] = makeItem(40, 2, p.slot, null, p);
    d.sync();
    assert.equal(g.st.sets[outfit], count);
    assert.equal(sourceName(outfit), pathSet(outfit).name);
  };
  d.add(id, n);
  startReport(g, 'Practice');
  d.result = (name = id) => hits.filter(h => h.credit === name);
  d.count = (name = id) => g.report.pathSets?.[name] || 0;
  d.plant = (count, z=10) => { for (let i=0; i<count; i++) q.plant({ x:0,z }); };
  return d;
}

function shoot(d, n, charge=0, perfect=false) {
  d.p.combo=n; d.p.comboT=1;
  d.q.start('attack',1,false);
  Object.assign(d.p.act,{ gleam:perfect, pw:charge, fired:true });
  d.q.fire(d.p.act);
}
function bank(d) {
  shoot(d,0); d.tick(.4);
  shoot(d,1); d.tick(.4);
}
for (const n of [1,2,3,4]) {
  test(`Turnkey ${n} · each tether brands only its first victim, one Recall consumes the pile`, () => {
    const a=foe(0,2), b=foe(0,3);
    const d=deck('turnkey',n,a,b);
    d.plant(3);
    d.p.z=-1;
    d.tick(.1); d.tick(.1);
    assert.equal(d.q.mastery.gear.keys.size, n>=2 ? 1 : 0);
    d.p.um=0; d.p.cds.chain=3;
    d.fire('recall'); d.tick(.45);
    assert.equal(d.count(), n>=2 ? 3 : 0);
    assert.equal(d.result().length, n===4 ? 3 : n>=2 ? 1 : 0);
    if (n>=2) {
      assert.equal(d.result()[0].e, a);
      assert.equal(d.result()[0].mult,.85*3);
    }
    assert.equal(d.result().filter(h => h.guard===2).length,n===4 ? 2 : 0);
    assert.equal(d.p.cds.chain, n>=3 ? .75 : 3);
    assert.equal(d.p.um,n>=3?30:18);
    assert.equal(d.q.mastery.gear.keys.size,0);
  });
  test(`Falling Gate ${n} · delay, anchors, stun, guard and the aimed gathering point`, () => {
    const z = n===4 ? 8 : 0;
    const d=deck('portcullis',n,foe(0,z),{ ...foe(1,z),kind:'boss' });
    d.plant(2);
    d.fire('recall');
    assert.ok(d.q.flights.filter(f=>f.call).every(f=>f.to.z===z));
    d.tick(.54);
    assert.equal(d.count(),0);
    d.tick(.02);
    assert.equal(d.count(),+(n>=2));
    assert.equal(d.result().length, n>=2 ? 2 : 0);
    if (n>=2) {
      assert.equal(d.result()[0].stun,+(n>=3));
      assert.equal(d.result()[1].stun,0);
      assert.ok(d.result().every(h=>h.guard===(n>=3?3:1)));
    }
  });
  test(`Meridian ${n} · piercing basics count once, the echo has its own delay and no new charges`, () => {
    const d = deck('noonglass',n, foe(0,8), foe(0,9));
    bank(d);
    assert.equal(d.q.mastery.gear.sights?.n || 0,n>=2 ? 2:0);
    d.p.cds.roar=5; d.p.um=0;
    shoot(d,2,1,true);
    d.tick(.36);
    assert.equal(d.result().length,+(n>=2));
    assert.equal(d.g.report.fourPiece?.noonglass,undefined);
    assert.equal(d.count(), n>=2 ? 2:0);
    assert.equal(d.p.cds.roar,n>=3?3:5);
    assert.ok(Math.abs(d.p.um - 11.5*(1+d.g.st.gain) - (n>=3?8:0)) < 1e-6);
    d.tick(.39);
    assert.equal(d.result().length,+(n>=2));
    d.tick(.34);
    assert.equal(d.result().filter(h=>h.mult===2.45).length,n===4?2:0);
    assert.equal(d.g.report.fourPiece?.noonglass || 0,+(n===4));
    assert.ok(!d.q.mastery.gear.sights);
  });
  test(`Fox’s Wedding ${n} · taps bank sparks inside five metres and sweep a forward cone`, () => {
    const a=foe(0,5), b=foe(2,3), back=foe(0,-1);
    const d=deck('foxfire',n,a,b,back);
    bank(d);
    assert.equal(d.hits.find(h=>h.sw)?.mult, n===4 ? 1.3:1);
    d.p.cds.whirl=4; d.p.um=0;
    shoot(d,2,.25);
    d.tick(.4);
    assert.equal(d.count(),+(n>=2));
    assert.deepEqual(d.result().map(h=>h.e),n>=2 ? [a,b] : []);
    assert.ok(d.result().every(h=>h.mult===1.2));
    assert.equal(d.p.cds.whirl,n>=3?2:4);
    assert.ok(Math.abs(d.p.um - 9*(1+d.g.st.gain) - (n>=3?10:0)) < 1e-6);
    assert.equal(!!d.q.mastery.mark?.perfect,n===4);
    d.fire('recall'); d.tick(.5);
    assert.equal(d.result('scissors').length,n===4?2:0);
  });
  test(`High Eyrie ${n} · one dive per familiar across piercing contacts and extra birds`, () => {
    const d=deck('eyrie',n,foe(0,8),foe(1,8),foe(0,9));
    bank(d); shoot(d,2); d.p.um=0; d.p.cds.leap=6;
    for(let i=0; i<30; i++) d.tick(.1);
    assert.equal(d.count(),+(n>=2));
    assert.equal(d.result().filter(h=>h.mult===1.05).length,n>=2 ? 3 : 0);
    assert.equal(d.p.cds.leap,n>=3?5:6);
    assert.equal(d.result().some(h=>h.mult===.9), n===4);
    assert.equal(d.q.pins.length,3);
  });
  test(`Royal Mews ${n} · perch hawk pays once and the full suit moves familiar calls to shots one and two`, () => {
    const d=deck('mews',n,foe(0,8),foe(0,7));
    d.p.cds.whirl=4; d.p.um=0;
    d.plant(2); d.fire('recall');
    d.tick(.75);
    assert.equal(d.count(),+(n>=2));
    assert.equal(d.p.cds.whirl,n>=3?3:4);
    assert.equal(d.p.um,n>=3?6:0);
    for (const i of [0,1,2]) {
      shoot(d,i);
      assert.equal(d.q.flights.some(f=>f.familiar),n===4 ? i!==2:i===2);
      d.tick(2);
    }
    d.tick(.2);
    shoot(d,0);
    assert.ok(!d.q.flights.some(f=>f.familiar));
    assert.ok(!d.q.mastery.gear.perch);
  });
}

test('A single pin, a royal volley and a feather retain their own Recall rules', () => {
  const d=deck('portcullis',4,foe(0,8));
  d.plant(1);
  d.q.plant({x:0,z:8},'royal');
  d.fire('recall');
  assert.ok(d.q.flights.every(f=>f.to.z===0));
  d.tick(1);
  assert.equal(d.count(),0);
  d.q.feather={x:5,z:2,until:4};
  d.plant(2);
  d.fire('recall');
  assert.ok(d.q.flights.filter(f=>f.call).every(f=>f.to.x===5 && f.to.z===2));
  d.tick(.6);
  assert.equal(d.count(),1);
});
test('A fully drawn third shot at close range wastes sparks, and a stale full draw never banks sights', () => {
  const e=foe(0,4), d=deck('foxfire',4,e);
  d.add('noonglass',3,true);
  bank(d); shoot(d,2,1,true); d.tick(.4);
  assert.ok(!d.q.mastery.gear.sparks);
  assert.equal(d.count(),0);
  e.z=9;
  bank(d);
  assert.equal(d.q.mastery.gear.sights.n,2);
  d.tick(4);
  shoot(d,2,1); d.tick(.4);
  assert.equal(d.count('noonglass'),0);
  assert.ok(!d.q.mastery.mark);
  assert.equal(d.hits.filter(h=>h.sw===1).at(-1).mult,1);
});
test('Four Mews and three Eyrie pieces reward perch summons, not Recall flocks or reinforcements', () => {
  const d=deck('mews',4,foe(0,8));
  d.add('eyrie',3,true);
  d.plant(3); d.fire('recall'); d.tick(1); d.tick(1);
  assert.equal(d.count('eyrie'),0);
  d.s.mods.leap='twice'; d.p.leaps=1; d.p.leapT=0;
  bank(d);
  for(let i=0;i<14;i++) d.tick(.1);
  assert.equal(d.count('eyrie'),2);
  assert.equal(d.p.leapT,2);
  d.p.x=3.1; shoot(d,0);
  assert.ok(!d.q.flights.some(f=>f.familiar));
});
test('Removing or replacing a piece retires the delayed gate, rechecking identical gear preserves it', () => {
  for (const change of ['none','piece','path','dead']) {
    const d=deck('portcullis',4,foe(0,8));
    d.plant(2); d.fire('recall');
    if (change==='piece') d.add('portcullis',4);
    if (change==='path') d.s.huntPath='falconer';
    d.sync(); d.p.dead=change==='dead';
    d.tick(1);
    assert.equal(d.count(),+(change==='none'));
    assert.ok(!d.q.mastery.gear.busy);
  }
});

test('A two-spark critical marks the first surviving close target once across a piercing line', () => {
  const first=foe(0,3), survivor=foe(0,4.5), outside=foe(0,6);
  const d=deck('foxfire',4,first,survivor,outside);
  bank(d);
  const hit=d.g.hit;
  d.g.hit=(e,m,o) => {
    if (e===first && o.heavy) first.dead=true;
    return hit(e,m,o);
  };
  shoot(d,2); d.tick(.5);
  assert.equal(d.q.mastery.mark?.foe,survivor);
  assert.equal(d.q.mastery.mark.perfect,true);
  assert.equal(d.count(),1);
  const crit=d.hits.filter(h=>h.heavy && h.crit && h.charged);
  assert.deepEqual(crit.map(h=>h.e),[first,survivor]);
  assert.ok(Math.abs(crit[0].mult - 2.9 * 1.25 * .8 * 1.3)<1e-6);
});
test('An equal-ID copy cannot inherit a trigger or a pending Meridian echo', () => {
  const d=deck('noonglass',4,foe(0,8));
  bank(d); shoot(d,2,1,true); d.tick(.38);
  assert.equal(d.q.flights.filter(f=>f.outfit).length,1);
  const old = d.q.mastery;
  d.s.gear.sword={ ...d.s.gear.sword };
  d.sync(); d.tick(1);
  assert.notEqual(d.q.mastery,old);
  assert.equal(d.result().length,1);
  assert.equal(d.q.flights.filter(f=>f.outfit).length,0);
});

test('a second arrow waiting to launch cannot earn credit in a completed trial', () => {
  const d = deck('noonglass',4,foe(0,8));
  bank(d);
  shoot(d,2,1,true);
  d.tick(.36);
  assert.equal(d.count(),2);
  assert.ok(d.q.flights.some(shot => shot.onRelease && shot.age < 0));
  d.g.report.result='clear';
  d.tick(1);
  assert.equal(d.g.report.fourPiece,undefined);
});
