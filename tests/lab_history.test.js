import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../js/data.js';
import { dressTrials } from '../js/trials.js';
import { practiceCrew } from '../js/practice.js';
import { labSetup, labTitle } from '../js/lab_model.js';
import { reviewLabBuild } from '../js/lab_edit.js';
import { readSetup } from '../js/lab_exchange.js';
import { labReport } from '../js/lab_report.js';
import { labSuit } from '../js/lab_gear.js';
import { labVoyage } from '../js/lab_targets.js';
import { installLab, nameLabReport } from '../js/lab_runtime.js';
import { comparable, reportData, reportsOf, REPORT_LIMIT, sourceName, startReport } from '../js/combat_report.js';
import { combatPage, starPage, reportOverview, suggestedComparison } from '../js/report_book.js';
import { skillArt } from '../js/icons.js';
import { lastStarResult } from '../js/star_results.js';
import { suggestStars, recentSuggestions } from '../js/star_suggestions.js';

afterEach(() => { D.selectClass(); dressTrials('gladiator'); });

function scene() {
  const practice = practiceCrew('lab', new URLSearchParams('path=castellan&level=40'));
  const { account } = practice;
  return { practice, account, dev: true, s: account.heroes[0], conquest: account.chart,
    mode: 'play', changeLabRig() {} };
}

function run(g, path, damage = 100, build = {}) {
  // The same three coordinates have different meanings on the three charts.
  const lit = { root: 1 };
  for (const key of ['dK', 'hK', 'eK2']) for (const id of D.starPath(lit, key, true)) lit[id] = 1;
  const setup = labSetup({
    build: { path, level: 40, stars: Object.keys(lit).slice(1), socket: { id: 'ash', skill: 'night' }, ...build },
    target: { type: 'pack', timer: 10 },
  }, g.s);
  const voyage = labVoyage(g, setup.target);
  assert.ok(installLab(g, setup, voyage));
  Object.assign(g.s, voyage);
  g.threat = 7;
  g.p = { hp: g.st.life, um: 100, cds: {} };
  startReport(g, 'Training dummy');
  nameLabReport(g);
  const r = g.report;
  if (damage) {
    r.strike(g.s, { hp: 10 }, damage, false, { src: 'fissure' });
    r.strike(g.s, { hp: 10 }, 2 * damage, true, { sw: 1.75 });
    r.strike(g.s, { hp: 10 }, 100, false, 'daybreak');
    r.perfects = r.dodges = 2;
    r.advance(10);
    r.stop('clear', g.s);
  }
  return r;
}

test('a short interrupted burst never displaces a previous full timed measurement',()=>{
  const g=scene(), a=run(g,'castellan'), burst=run(g,'marksman',0);
  burst.strike(g.s,{hp:10},800,false,{src:'fissure'});
  burst.advance(1/30);
  assert.equal(suggestedComparison([burst,a],0),-1);
  const b=run(g,'cantor'), list=reportsOf(g.s);
  assert.equal(burst.result,'left');
  assert.equal(suggestedComparison(list,0),2);
  assert.equal(suggestedComparison(list,1),-1);
  assert.ok(comparable(b,burst));
  assert.match(reportOverview(b,burst),/Incomplete timed trial/);
  assert.doesNotMatch(reportOverview(b,a),/Incomplete timed trial/);
});

test('one bounded Sandbox history follows class switches, never another session or campaign', () => {
  const g = scene(), empty = run(g, 'castellan', 0);
  assert.equal(empty.profile.name, labTitle(empty.sandbox.build));
  const a = run(g, 'cantor'), b = run(g, 'marksman'), c = run(g, 'castellan');
  assert.equal(empty.result, 'left');
  assert.ok(comparable(c, b) && comparable(b, a));
  const list = reportsOf(g.s);
  assert.deepEqual(list, [c, b, a]);
  for (const hero of g.account.heroes) assert.equal(reportsOf(hero), list);
  for (const path of ['inquisitor', 'gaoler', 'cantor', 'marksman']) run(g, path);
  assert.equal(list.length, REPORT_LIMIT);
  assert.equal(list.at(-1), b);
  const other = scene();
  run(other, 'marksman');
  assert.deepEqual(reportsOf(other.s), [other.report]);
  assert.equal(reportsOf(g.s), list);
  g.practice = null;
  g.dev = false;
  startReport(g, 'Campaign');
  assert.deepEqual(reportsOf(g.s), [g.report]);
  assert.equal(list.length, REPORT_LIMIT);
});

test('cross-class comparisons separate shared slot IDs and keep skill art, fragments and set coaching local', () => {
  const g = scene(), sword = run(g, 'castellan'), bell = run(g, 'cantor', 200), bow = run(g, 'marksman');
  const before = JSON.stringify([g.s, g.practice.lab]), skills = D.SKILLS, stars = D.TALENTS, sets = D.SETS;
  const page = combatPage(g, bell, sword);
  for (const text of ['Penitent · Damage dealt', 'Gladiator · Damage dealt', 'Last Rites', 'Earthsplitter',
    'Heavy tolls', 'Heavy swings', 'The Bell Without a Tongue', 'Daybreaker’s End', 'Singers sent', 'Seals earned',
    'Belfry of Dawn', 'Light · Pilgrimage', skillArt('fissure', { job:'penitent' }), skillArt('fissure', { job:'gladiator' })])
    assert.ok(page.includes(text), text);
  assert.doesNotMatch(page, /Recall|Third shots|class="report-bar-label".*<i|NaN|undefined/);
  assert.equal(sourceName('blade', bell.profile), 'Bell swings');
  assert.equal(sourceName('blade', sword.profile), 'Sword swings');
  assert.equal(sourceName('blade', bow.profile), 'Bow shots');
  const { build, rules, target } = bell.sandbox;
  assert.deepEqual(labSetup(bell.sandbox, g.s), { build, rules, target });
  assert.equal(build.path, 'cantor');
  assert.equal(JSON.stringify([g.s, g.practice.lab]), before);
  assert.equal(D.SKILLS, skills);
  assert.equal(D.TALENTS, stars);
  assert.equal(D.SETS, sets);
});

test('foreign keystones are readable without offering live chart actions or contaminating last-used evidence', () => {
  const g = scene(), bow = run(g, 'marksman'), bell = run(g, 'cantor');
  const picks = suggestStars(g.s, bell);
  assert.ok(picks.some(p => p.k === 'dK2'));
  bell.perfects = 0;
  run(g, 'marksman', 0);
  const list = reportsOf(g.s);
  assert.deepEqual(suggestStars(g.s, bell), []);
  assert.ok(recentSuggestions(g.s, list).some(p => p.k === 'dK2'));
  assert.match(lastStarResult(list, 'dK'), /Recalls to the feather/);
  const page = starPage(g, bell, bow, '#2', '#1', picks);
  for (const text of ['The Fourth Voice', 'False Home', 'Deep Quiver', 'Immovable',
    'Vespers cooldown saved', 'Royal Hunt cooldown saved', 'Souls spent', 'Recalls to the feather'])
    assert.ok(page.includes(text), text);
  assert.doesNotMatch(page, /data-star-idea|NaN|undefined/);
  assert.match(starPage(g, bow, bell, '#1', '#2', suggestStars(g.s, bow)), /data-star-idea="dK2"/);
  assert.equal(D.SKILLS, D.skillsFor(g.s));
});

test('unused keystones export the original class counters even after changing hero', () => {
  const g = scene();
  const rows = ['cantor', 'marksman', 'castellan'].map(path => {
    const attempt = run(g, path, 0);
    attempt.stop('clear', g.s);
    return attempt;
  });
  const [bell, bow, sword] = rows.map(r => reportData(r).keystones);
  assert.deepEqual(bell.dK, { voices: 0, hits: 0, damage: 0 });
  assert.deepEqual(bow.dK, { calls: 0, hits: 0, damage: 0 });
  assert.deepEqual(bow.hK, bow.dK);
  assert.deepEqual(sword.dK, { damage: 0, lost: 0 });
  assert.deepEqual(sword.hK, { softened: 0, braced: 0 });
});

test('same-class deltas still work when both reports belong to an inactive hero', () => {
  const g = scene(), a = run(g, 'cantor'), b = run(g, 'cantor', 200);
  run(g, 'marksman');
  const page = combatPage(g, b, a);
  assert.match(page, /Last Rites<\/b><span>200 <i class="more">\+100/);
  const stars = starPage(g, b, a, '#2', '#1', []);
  assert.match(stars, /Souls spent/);
  assert.match(stars, /#2<\/th><th scope="col">#1/);
  assert.doesNotMatch(stars, /False Home/);
  assert.equal(D.SKILLS, D.skillsFor(g.s));
  const broken = { ...a, get outgoing() { throw new Error('interrupted'); } };
  assert.throws(() => combatPage(g, broken, null), /interrupted/);
  assert.equal(D.SKILLS, D.skillsFor(g.s));
});

test('matching recipe numbers still mark the changed weapon, and loading an old setup restores the original class', () => {
  const g = scene(), build = { recipes: { sword: { key: 'base:0', il: 21 }, helm: { key: 'base:0', il: 21 } } };
  const sword = run(g, 'castellan', 100, build), bell = run(g, 'cantor', 100, build);
  const first = structuredClone(sword.sandbox);
  assert.deepEqual(sword.sandbox.build.recipes, bell.sandbox.build.recipes);
  assert.equal(combatPage(g, bell, sword).match(/<span>Changed<\/span>/g)?.length, 1);
  run(g, 'revenant');
  run(g, 'marksman');
  const restored = labSetup(sword.sandbox, g.s);
  assert.ok(installLab(g, restored, labVoyage(g, restored.target)));
  assert.equal(g.s.job, 'gladiator');
  assert.equal(g.s.path, 'castellan');
  assert.deepEqual(g.s.mods, sword.profile.mods);
  assert.equal(g.s.gear.sword.name, sword.profile.equipment.find(item => item.slot === 'sword').name);
  assert.deepEqual(sword.sandbox, first);
});

test('changing style compares only counters that still measure the same action',()=>{
  for (const [path,alt,label,shared] of [['marksman','foxfire','Close shots landed','Scissor Shots'],
    ['falconer','mews','Familiar calls','Migrations']]) {
    const g=scene(), a=run(g,path);
    const b=run(g,path,100,{recipes:labSuit(g.s,alt,23,true)});
    a.paths={[path]:{setup:13,payoff:2,final:1,rank:5}};
    b.paths={[path]:{setup:14,payoff:4,final:4,rank:5}};
    const html=combatPage(g,b,a);
    const row=label=>html.split('<dt>'+label+'</dt>')[1]?.split('</dd>')[0];
    assert.equal(row(label),'<dd>14');
    if (alt==='foxfire') assert.equal(row('Two-spark releases'),'<dd>4');
    assert.match(row(shared),/\+3/);
  }
});


test('changes during a fight keep the opening recipe and disqualify the run from automatic comparisons',()=>{
  for (const adjust of [
    h=>h.huntPath='gaoler', h=>h.bar.reverse(), h=>h.socket={id:'ash',skill:'fissure',eclipse:true}, h=>delete h.mods.whirl,
    h=>h.gear.sword.temper=2, h=>delete h.gear.helm, h=>h.talents={root:1}, h=>h.patron='aurelienne',
  ]) {
    const g=scene(), a=run(g,'marksman'), b=run(g,'marksman',0);
    g.s.huntPath='falconer';
    reviewLabBuild(g);
    assert.equal(b.sandbox.changedAt,undefined);
    g.s.huntPath='marksman';
    b.strike(g.s,{hp:10},10,false,'attack');
    const start=structuredClone(b.sandbox.build);
    b.advance(5);
    reviewLabBuild(g);
    assert.equal(b.sandbox.changedAt,undefined);
    adjust(g.s);
    reviewLabBuild(g);
    assert.equal(b.sandbox.changedAt,5,adjust.toString());
    b.advance(5);
    reviewLabBuild(g);
    b.stop('clear',g.s);
    assert.equal(b.sandbox.changedAt,5);
    assert.deepEqual(b.sandbox.build,start);
    assert.match(reportOverview(b),/Build changed mid-fight/);
    assert.match(labReport(b.sandbox),/changed at 5s/);
    const loaded=readSetup(JSON.stringify({format:'cirrus-report-v1',attempt:reportData(b)}));
    assert.equal(loaded.mixed,true);
    assert.deepEqual(loaded.setup.build,start);
    assert.equal(suggestedComparison([b,a],0),-1);
    const c=run(g,'marksman');
    assert.equal(suggestedComparison([c,b,a],0),2);
  }
});
test('comparing empty slots ignores the unused item level',()=>{
  const g=scene();
  const at=il=>run(g,'castellan',100,{il,recipes:{sword:{key:'base:0',il}}}).sandbox;
  const a=at(20), b=at(50);
  assert.equal((labReport(a,b).match(/<span>Changed<\/span>/g)||[]).length,1);
});
