import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, newAccount } from '../js/saves.js';
import { NODES, REGIONS, voyage } from '../js/atlas.js';
import { labSetup } from '../js/lab_model.js';
import { Campaign } from '../js/campaign.js';
import { DropTable } from '../js/drop_table.js';
import { SIGNATURES, SIGNATURE_LIMIT } from '../js/spoils.js';
import { rememberBuild } from '../js/loadouts.js';
import { MYTHICS } from '../js/items.js';
import { REPORT_LIMIT, comparable, damageRate, frameStats, reportData, reportsOf, sourceName, startReport } from '../js/combat_report.js';

function game(dev = false) {
  const g = { s: fresh(), threat: 0, node: { name: 'Halcyon Steps' }, dev };
  startReport(g);
  return g;
}

test('attempts count effective damage through shields, overkill and phase floors without counting props', () => {
  const { report: r, s } = game();
  assert.equal(damageRate(r), 0);
  r.strike(s, { hp: 20, kind: 'boss' }, 50, true, { sw: 1.75 });
  r.strike(s, { hp: -420 }, 510, false, { src: 'whirl' });
  r.strike(s, { hp: 200 }, 0, false, { src: 'leap' });
  r.strike(s, { hp: 10, snap() {} }, 640, false, { src: 'leap' });
  r.strike(s, { hp: 200 }, 10, false, 'borrowed');
  r.advance(2);
  assert.equal(r.damage, 150);
  assert.equal(r.bossDamage, 50);
  assert.equal(damageRate(r), 75);
  assert.equal(r.hits, 3);
  assert.equal(r.crits, 1);
  assert.equal(r.biggest, 90);
  assert.deepEqual(Object.keys(r.outgoing), ['heavy', 'whirl', 'borrowed']);
  assert.equal(r.outgoing.heavy.crits, 1);
  assert.equal(r.outgoing.whirl.damage, 90);
});

test('echoes, skills, fragments and bleeds keep distinct credit even when they share an attack type', () => {
  const { report: r, s } = game();
  for (const o of [{ sw: 1 }, { sw: 1.75, proc: 1 }, { src: 'chain' }, { src: 'leap', credit: 'verse' },
    { src: 'fissure', credit: 'miracle' }, { dot: 1, credit: 'bleed' }, {}, { src: 'execute' }]) {
    r.strike(s, { hp: 10 }, 15, false, o);
  }
  assert.deepEqual(Object.keys(r.outgoing), ['blade', 'echo', 'chain', 'verse', 'miracle', 'bleed', 'effects', 'execute']);
  assert.equal(r.damage, 120);
});

test('damage triggered by mythic items retains the item name in the report', () => {
  const { report: r, s } = game();
  for (const m of MYTHICS) {
    r.strike(s, { hp: 10 }, 12, false, { src: 'night', credit: m.id });
    assert.equal(r.outgoing[m.id].damage, 12);
    assert.equal(sourceName(m.id), m.name);
  }
  assert.equal(sourceName('verdict'), 'The Final Word');
  assert.equal(sourceName('unknown'), 'Other effects');
});

test('a warded hit records prevention without a fictional loss of life', () => {
  const { report: r, s } = game();
  r.wound(s, { kind: 'boss' }, 'boss', 38, 0, 1, 210);
  assert.equal(r.taken, 0);
  assert.equal(r.prevented, 38);
  assert.equal(r.incoming.boss.hits, 1);
  assert.equal(r.incoming.boss.damage, 0);
  assert.equal(r.recent.at(-1).after, 1);
});

test('an enemy omen and a socketed Eclipse have different damage sources', () => {
  const { report: r, s } = game();
  r.wound(s, { self: 'ash' }, 'enemy', 12, 12, 100, 100);
  r.wound(s, { omen: 'ash' }, 'enemy', 18, 18, 88, 100, 'ash');
  assert.equal(r.incoming['Eclipse bombardment'].damage, 12);
  assert.equal(r.incoming['Falling Candles'].damage, 18);
  assert.equal(reportData(r).recent.at(-1).attack, 'Falling Candles');
});

test('only the last eight blows are retained, with attempted damage separate from life lost', () => {
  const { report: r, s } = game();
  for (let i = 0; i < 12; i++) {
    r.advance(1);
    r.wound(s, { kind: 'fledge' }, 'tide', 24, 15, 150, 150);
  }
  r.wound(s, { projectile: true, kind: 'wisp' }, 'enemy', 65, 30, 120, 150);
  r.wound(s, { self: 'ash' }, null, 10, 9, 90, 150);
  r.wound(s, null, 'boss', 392, 311, 81, 150);
  r.stop('death', s);
  assert.equal(r.taken, 12 * 15 + 120);
  assert.equal(r.prevented, 12 * 9 + 35 + 1 + 81);
  assert.equal(r.incoming.Fledgling.hits, 12);
  assert.equal(r.incoming['Lumen Wisp'].damage, 30);
  assert.equal(r.incoming.boss.damage, 81);
  assert.equal(r.recent.length, 8);
  assert.equal(r.recent[0].at, 8);
  assert.deepEqual(r.recent.at(-1), { id: 'boss', at: 12, telegraphed: true, raw: 392, damage: 311, before: 81, after: 0, life: 150 });
  r.advance(5);
  r.wound(s, null, 'enemy', 100, 70, 50, 100);
  r.stop('clear', s);
  assert.equal(r.result, 'death');
  assert.equal(r.seconds, 12);
  assert.equal(r.recent.at(-1).id, 'boss');
});

test('attempts are bounded, separate per hero and absent from saved data', () => {
  const g = game(), other = game(), original = JSON.stringify(g.s);
  for (let i = 0; i < 40; i++) {
    startReport(g);
    g.report.advance(i);
    g.report.stop('death', g.s);
  }
  const list = reportsOf(g.s);
  assert.equal(list.length, REPORT_LIMIT);
  assert.equal(list[0].seconds, 39);
  assert.equal(list.at(-1).seconds, 40 - REPORT_LIMIT);
  assert.deepEqual(reportsOf(other.s), [other.report]);
  assert.equal(JSON.stringify(g.s), original);
  g.s.finished = true;
  startReport(g);
  assert.equal(g.report, null);
  assert.equal(reportsOf(g.s)[0].result, 'death');
});

test('a profile freezes at first contact, short exits are skipped and comparisons flag mismatched conditions', () => {
  const g = game();
  startReport(g);
  assert.equal(reportsOf(g.s).length, 1);
  const a = g.report;
  rememberBuild(g.s, 1, 'The First');
  a.strike(g.s, { hp: 1 }, 10, true, { sw: 1 });
  rememberBuild(g.s, 1, 'The Second');
  g.s.gear.sword.temper++;
  g.s.kills += 12;
  startReport(g);
  assert.equal(a.result, 'left');
  assert.equal(a.kills, 12);
  assert.equal(a.profile.name, 'The First');
  assert.equal(a.profile.equipment[0].temper, 0);
  assert.equal(g.report.profile.name, 'The Second');
  assert.ok(comparable(g.report, a));
  const b = g.report;
  startReport(g, null, true);
  assert.ok(!comparable(g.report, b));
  g.s.kills += 3;
  g.report.stop('clear', g.s);
  assert.equal(g.report.kills, 4);
  assert.ok(!('id' in reportData(a).profile.equipment[0]));
});

test('Practice sampling uses real frame durations, excludes invalid intervals and exports only aggregate values', () => {
  const r = game(true).report;
  r.advance(NaN, 0);
  r.advance(-1, 0);
  for (let i = 0; i < 95; i++) r.advance(0.016, 120);
  for (let i = 0; i < 5; i++) r.advance(0.08, 440);
  const f = frameStats(r);
  assert.equal(f.count, 100);
  assert.equal(f.slow, 5);
  assert.equal(f.peak, 440);
  assert.equal(f.p95, 16);
  assert.ok(Math.abs(f.average - 100 / 1.92) < 0.001);
  assert.ok(!('frames' in reportData(r)));
  assert.equal(frameStats(game(false).report), null);
});

test('a dummy uses combat time for DPS and wall time for frame rate, including the final partial step', () => {
  const g = new (Campaign(class { step() {} }))();
  Object.assign(g, { s:fresh(), mode:'play', dev:true, objective:{}, ui:{ banner() {} } });
  startReport(g);
  const r=g.report;
  r.sandbox=labSetup({target:{type:'pack',packs:[{kind:'dummy',count:1}],timer:10}},g.s);
  g.step(.034,.5);
  assert.equal(frameStats(r),null);
  r.strike(g.s,{kind:'dummy',hp:1},1200,false,'attack');
  for (let i=0;i<50;i++) g.step(.034,.1);
  assert.ok(Math.abs(r.seconds-1.7)<1e-8);
  assert.equal(frameStats(r).p95,100);
  assert.ok(Math.abs(frameStats(r).average-10)<1e-8);
  for (let i=0;i<250;i++) g.step(.034,.1);
  assert.equal(r.result,'clear');
  assert.equal(r.seconds,10);
  assert.equal(damageRate(r),120);
  const {performance:f}=reportData(r);
  assert.equal(f.count,295);
  assert.equal(f.slow,f.count);
  assert.ok(Math.abs(f.average-10)<1e-8);
});

test('Sandbox clocks the same combat time on bosses, reinforcements and packs despite frame stalls', () => {
  for (const type of ['boss','pack','added']) {
    const g = new (Campaign(class { step() {} }))();
    Object.assign(g, { s:fresh(), mode:'play', dev:true, objective:{}, ui:{ banner() {} } });
    if (type==='boss') g.boss={kind:'boss',hp:400,max:400};
    startReport(g);
    const r=g.report;
    r.sandbox=labSetup({target:{type,packs:[{kind:type==='added'?'dummy':'votary',count:1}]}},g.s);
    if (type==='added') r.sandbox.added=1;
    for (let i=0;i<100;i++) g.step(.02,.2);
    g.paused=true;
    g.step(.02,1);
    assert.ok(Math.abs(r.seconds-2)<1e-8);
    if (g.boss) assert.ok(Math.abs(r.court.seconds-2)<1e-8);
    assert.ok(Math.abs(frameStats(r).average-5)<1e-8);
  }
});

test('boss time excludes the approach, paused frames and entrances and starts before the first hit', () => {
  const g = new (Campaign(class { step() {} }))();
  Object.assign(g, { s: fresh(), mode: 'play' });
  startReport(g);
  const a = g.report;
  g.step(14);
  a.wound(g.s, null, 'enemy', 25, 23, 100, 100);
  g.s.lvl++;
  g.boss = { hp: 1000, max: 1000, kind: 'boss' };
  for (const prop of ['cine', 'paused', 'leaving', 'bossDead']) {
    g[prop] = true;
    g.step(4);
    g[prop] = false;
  }
  assert.equal(a.court, undefined);
  g.step(0.034, 0.5);
  assert.equal(a.court.profile.level, 2);
  assert.equal(a.profile.level, 1);
  g.boss.hp = 123;
  a.strike(g.s, g.boss, 877, true, { sw: 1 });
  g.boss.hp = 600;
  g.step(2);
  a.wound(g.s, g.boss, 'boss', 125, 100, 77, 100);
  a.stop('death', g.s);
  g.step(4);
  assert.equal(a.seconds, 16.5);
  assert.equal(a.court.seconds, 2.5);
  assert.equal(a.court.lowest, 0.123);
  assert.equal(a.court.taken, 77);
  assert.equal(a.taken, 100);
  assert.equal(a.bossDamage, 877);
  const key = reportData(a).attemptId;
  assert.ok(key && reportData(a).attemptId === key);
  g.beginAttempt(true);
  assert.notEqual(g.report.attemptId, key);
  assert.equal(g.report.court, undefined);
  assert.equal(g.report.checkpoint, true);
});

test('a final bleed keeps the fatal encounter and pays once before or after Rise', () => {
  class Session extends Campaign(DropTable(class { revive() { this.p.dead = false; } })) {
    save() {}
    after() {}
    take(it) { this.s.bag.push(it); }
  }
  for (const quick of [true, false]) {
    const g = new Session(), node = NODES['shelf.ruler'];
    g.account = newAccount();
    g.s = g.account.heroes[0];
    g.conquest.records[node.id] = 1;
    Object.assign(g.s, voyage(g.conquest, g.s, node, 0, true), { first: false });
    startReport(g);
    const r = g.report, target = { kind: 'boss', hp: 1, max: 1000 };
    r.advance(23, 0, target, g.s);
    r.strike(g.s, target, 999, false, 'blade');
    r.wound(g.s, target, 'boss', 77, 72, 6, 100);
    r.stop('death', g.s);
    g.p = { dead: true };
    g.s.trophyLost = true;
    target.hp = -14;
    r.strike(g.s, target, 15, false, { dot: 1, credit: 'bleed' });
    g.bossDead = true;
    if (quick) g.revive();
    const floor = g.bossDrops(g.onClear());
    if (!quick) g.revive();
    assert.equal(g.report, r);
    assert.equal(reportsOf(g.s).length, 1);
    assert.equal(r.result, 'clear');
    assert.equal(r.fellOnClear, true);
    assert.equal(r.seconds, 23);
    assert.equal(r.bossDamage, 1000);
    assert.equal(r.outgoing.bleed.damage, 1);
    assert.equal(r.recent.at(-1).after, 0);
    assert.equal(r.kills, 1);
    assert.equal(r.payout.complete, true);
    assert.equal(r.payout.revived, true);
    assert.equal(r.payout.trophy, 0);
    const earned = g.s.bag.length;
    g.onClear();
    assert.equal(g.s.bag.length, earned);
    assert.equal(r.payout.items, floor.length + r.rewards.length);
  }
});

test('the recorded payout matches actual direct and floor awards for all ten bosses and both sun choices', () => {
  class Session extends Campaign(DropTable(class {})) {
    save() {}
    after() {}
    take(it) { this.direct.push(it); }
  }
  for (const node of [...REGIONS.shelf, ...REGIONS.orchards].filter(q => q.boss)) {
    for (const mode of ['first', 'carry', 'relight', 'revived']) {
      const g = new Session();
      g.account = newAccount();
      g.s = g.account.heroes[0];
      g.p = { dead: false };
      g.direct = [];
      for (const id of Object.keys(NODES)) g.conquest.records[id] = 1;
      if (mode === 'first') delete g.conquest.records[node.id];
      Object.assign(g.s, voyage(g.conquest, g.s, node, 0, ['relight', 'revived'].includes(mode)), {
        first: false, trophyLost: mode === 'revived', misses: { [node.boss]: SIGNATURE_LIMIT - 1 },
      });
      startReport(g, null, g.s.trophyLost);
      g.report.strike(g.s, { hp: -10, max: 1000, kind: 'boss' }, 1010, false, 'blade');
      const reserved = g.onClear();
      const r = g.report;
      assert.equal(r.result, 'clear');
      assert.equal(r.court.lowest, 0);
      assert.equal(r.payout.complete, false);
      assert.equal(r.payout.repeat, mode !== 'first');
      assert.equal(r.payout.revived, mode === 'revived');
      assert.equal(r.payout.signature, +(['first', 'carry'].includes(mode)));
      assert.equal(r.payout.trophy, +(mode === 'relight'));
      const floor = g.bossDrops(reserved);
      const all = g.direct.concat(floor);
      assert.equal(r.spoils.items.size, g.direct.length);
      for (const it of g.direct) assert.ok(r.spoils.items.get(it.id).reward);
      assert.equal(r.spoils.shards, node.key === 'hunt' ? 100 : 0);
      assert.equal(r.spoils.patron, node.key === 'ruler' && mode === 'first' ? node.boss : undefined);
      assert.equal(r.spoils.learned, node.fragment);
      assert.equal(r.spoils.eclipse, node.eclipse);
      assert.equal(r.payout.complete, true);
      assert.equal(r.payout.items, all.length);
      assert.equal(r.payout.otherSet, floor.filter(it => it.set).length);
      assert.equal(r.payout.featured, g.direct.filter(it => it.set).length);
      assert.equal(r.payout.mythic, all.filter(it => it.myth).length);
      assert.equal(r.payout.favoured, all.filter(it => it.myth === SIGNATURES[node.boss].myth).length);
      assert.equal(r.payout.luck, g.luck());
      r.finishPayout(g.s, all, 0);
      assert.equal(r.payout.items, all.length);
    }
  }
});
