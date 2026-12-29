import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../js/data.js';
import { fresh } from '../js/saves.js';
import { pickPath } from '../js/paths.js';
import { fittings } from '../js/wardrobe.js';
import { PATH_REGALIA, regalia } from '../js/regalia.js';
import { DIES } from '../js/set_crests.js';
import { buffArt, itemArt } from '../js/icons.js';
import { setSource } from '../js/set_art.js';
import { PATH_SETS, pathSet, wornCount } from '../js/set_catalogue.js';
import { recordOutfit, recordSet, recordFourPiece, setResults } from '../js/set_effects.js';
import { reportData, sourceName, startReport } from '../js/combat_report.js';
import { logPath, pathResults } from '../js/path_record.js';
import { nextCue, practiceHint } from '../js/path_coach.js';
import { suggestedRoute } from '../js/star_guides.js';

afterEach(() => D.selectClass());
const kit = set => Object.fromEntries(set.pieces.map(p => [p.slot, D.makeItem(15, 2, null, null, p)]));
const mate = set => PATH_SETS.find(q => q.path === set.path && q !== set);
const capture = report => JSON.parse(JSON.stringify(reportData(report)));

test('all path sets share their own crest between cloth, buff and four distinct item paintings', () => {
  const names = PATH_SETS.map(s => s.id).sort();
  assert.deepEqual(Object.keys(DIES).sort(), names);
  assert.deepEqual(Object.keys(PATH_REGALIA).sort(), names);
  const seen = new Set(), dies = new Set();
  for (const { id, pieces } of PATH_SETS) {
    const { cape, trim, vein } = regalia(id);
    assert.equal(cape.crest, id);
    dies.add(DIES[id].join(' '));
    for (const { slot, base } of [{}, ...pieces]) {
      const url = setSource(id, slot);
      const art = slot ? itemArt(slot, base, null, id) : buffArt(id);
      assert.ok(art.includes('src="' + url + '"'));
      assert.ok(!seen.has(url));
      seen.add(url);
      assert.match(url, /^data:image\/svg\+xml,/);
      const svg = decodeURIComponent(url.split(',')[1]);
      assert.doesNotMatch(svg, /undefined|NaN|Infinity/);
      for (const d of DIES[id]) assert.ok(svg.includes(d), id);
      for (const n of [cape.light, cape.dark, trim, vein]) assert.ok(svg.includes('#' + n.toString(16).padStart(6, '0')));
      for (const [, ref] of svg.matchAll(/url\(#([a-z]+)\)/g)) assert.ok(svg.includes('id="' + ref + '"'));
    }
  }
  assert.equal(seen.size, 90);
  assert.equal(dies.size, 18);
});

test('trying on a complete suit or just its last piece previews the real silhouette and dye without touching live gear', async () => {
  const meshes = ['pit', 'duskborn', 'sovereign', 'condemned', 'storm', 'vigil', 'butcher'];
  for (const set of PATH_SETS) {
    D.selectClass(set);
    const worn = { ...fresh(set.job).gear, ...kit(mate(set)) }, before = structuredClone(worn);
    const preview = fittings(worn, { set: set.id, sword: 0 });
    const actual = kit(set), look = D.heroLook(actual);
    assert.equal(wornCount(preview, set), 4);
    assert.equal(wornCount(preview, mate(set)), 0);
    assert.equal(D.heroLook(preview).set, set.id);
    assert.equal(look.set, set.id);
    assert.equal(preview.sword.base, actual.sword?.base ?? 0);
    assert.ok(D.swordStyle(preview.sword));
    const visible = Object.keys(actual).filter(k => ['helm', 'chest', 'gloves', 'boots'].includes(k));
    assert.ok(visible.length >= 2);
    assert.deepEqual(Object.keys(regalia(set.id).pieces).sort(), visible.sort());
    for (const [slot, index] of Object.entries(regalia(set.id).pieces)) {
      assert.equal(look[slot], index);
      assert.equal(D.heroLook(preview)[slot], index);
      const { default: mesh } = await import('../js/mesh/' + meshes[index] + '.js');
      const part = mesh[slot + index];
      assert.ok(part?.main?.t2 && part.low?.t2, set.id + ' ' + slot);
    }
    for (const item of Object.values(actual)) {
      const partial = { ...actual };
      delete partial[item.slot];
      assert.equal(D.heroLook(partial).set, undefined);
      assert.deepEqual(D.heroLook(fittings(partial, { item })), look);
    }
    assert.equal(fittings(worn, { set: set.id, compare: true }), worn);
    assert.deepEqual(worn, before);
  }
});

function fight(set) {
  D.selectClass(set);
  const s = fresh(set.job);
  pickPath(s, set.path);
  s.lvl = 40;
  s.pts = 0;
  for (const id of suggestedRoute(set.path).slice(0, 40)) s.talents[id] = 1;
  s.gear = { ...kit(mate(set)), ...kit(set) };
  const g = {
    s, time: 1, dev: true, threat: 0, practice: { kit: set.id }, can: () => '',
    p: { x: 0, z: 0, dodges: 2, arena: { cuts: new Map(), shades: [] } },
    bell: { count: 0, vow: {} }, quiver: { pins: [], mastery: { gear: { ordinary: () => [] } } },
    get st() { return D.statsOf(s.gear, s.talents, s.lvl, s); },
  };
  startReport(g, 'Test');
  return g;
}

test('each hybrid gives the full suit’s success cue, separates both counters and keeps damage independent from activations', () => {
  for (const set of PATH_SETS) {
    const g = fight(set), { s, report } = g, partner = mate(set);
    const success = () => practiceHint(g, 0.1, true)?.say[0]?.includes(set.metric);
    assert.equal(sourceName(set.id), set.name);
    assert.ok(!success());
    logPath(g, set.path, 'payoff');
    recordSet(g, partner.id);
    assert.ok(!success());
    recordSet(g, set.id, 2);
    assert.ok(success(), set.id);
    for (const hp of [90, 40, -5]) report.strike(s, { hp }, 20, false, { credit: set.id });
    report.stop('clear', s);
    recordSet(g, set.id);
    assert.equal(practiceHint(g, 0.1, true), null);
    s.gear = {};
    D.selectClass();
    const saved = capture(report);
    assert.equal(saved.outgoing[set.id].damage, 55);
    assert.equal(saved.outgoing[set.id].hits, 3);
    assert.deepEqual(Object.fromEntries(setResults(saved).map(row => [row.set.id, [row.tier, row.count]])),
      { [set.id]: [4, 2], [partner.id]: [3, 1] });
    const [row] = pathResults(saved);
    assert.equal(row.rank, 5);
    if (set.variant === 'alternate') assert.equal(row.note, set.hint);
  }
});

test('a mid-fight path change preserves even unused active suits at the rank actually worn', () => {
  const g = fight(pathSet('belfry')), { s, report } = g;
  pickPath(s, 'martyr');
  report.engage(s);
  recordSet(g, 'belfry');
  recordOutfit(g);
  assert.deepEqual(setResults(report), []);
  pickPath(s, 'cantor');
  recordOutfit(g);
  s.gear = {};
  s.talents = { root: 1 };
  pickPath(s, 'inquisitor');
  recordOutfit(g);
  report.stop('left', s);
  const saved = capture(report);
  assert.deepEqual(setResults(saved).map(r => [r.set.id, r.tier, r.count]), [['belfry', 4, 0], ['wayfarer', 3, 0]]);
  assert.deepEqual(pathResults(saved).map(r => [r.id, r.rank]), [['martyr', 5], ['cantor', 5]]);
  assert.ok(pathResults(saved)[1].stats.every(q => !q.n));
});

test('alternate practice cues respond to the actual set state instead of the name of the practice kit', () => {
  const cue = g => nextCue(g)?.say[0];
  const bow = fight(pathSet('foxfire'));
  assert.match(cue(bow), /early/);
  bow.s.gear = kit(pathSet('noonglass'));
  assert.doesNotMatch(cue(bow), /early/);
  const knight = fight(pathSet('breach'));
  assert.match(cue(knight), /load/);
  knight.p.arena.lanceUntil = 2;
  assert.match(cue(knight), /Aim/);
  const bell = fight(pathSet('pyre'));
  bell.bell.vow.relic = { x: 0, z: 0, r: 1, until: 2 };
  assert.match(cue(bell), /Roll/);
  bell.p.dodges = 0;
  assert.equal(nextCue(bell), null);
});

test('a four-piece counter belongs only to the live suit and survives exporting the report',()=>{
  for (const set of PATH_SETS) {
    const g=fight(set), other=mate(set);
    recordSet(g,set.id,2);
    recordSet(g,other.id,2);
    assert.equal(g.report.fourPiece,undefined);
    recordFourPiece(g,other.id);
    recordFourPiece(g,set.id);
    assert.deepEqual(g.report.fourPiece,{[set.id]:1});
    g.report.stop('clear',g.s);
    recordFourPiece(g,set.id);
    const saved=capture(g.report);
    assert.equal(saved.fourPiece[set.id],1);
    assert.deepEqual(Object.fromEntries(setResults(saved).map(({set,four})=>[set.id,four])),{[set.id]:1,[other.id]:0});
  }
});

test('separate triggers never earn a bolt, eclipse, paired-key burst or extra arrow in a guided lesson',()=>{
  for (const id of ['sunkeep','parallax','turnkey','noonglass']) {
    const set=pathSet(id), g=fight(set);
    g.practice.lab={rules:{coach:true}};
    g.foes=[{kind:'votary'}];
    logPath(g,set.path,'payoff');
    recordSet(g,id);
    g.time+=10;
    recordSet(g,id);
    const cue=()=>practiceHint(g,.1,true)?.say[0] || '';
    assert.ok(!cue().includes(set.name),id+' completed without its four-piece effect');
    recordFourPiece(g,id);
    assert.ok(cue().includes(set.four),id);
  }
});
