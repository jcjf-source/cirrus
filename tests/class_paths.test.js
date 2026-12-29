import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { fresh, newAccount, decode } from '../js/saves.js';
import * as D from '../js/data.js';
import { PATHS, ARTS, MILESTONES, jobForPath, pathId, pathOf, pathRank, pickPath, validPath,
  equippedArt, techniqueId } from '../js/paths.js';
import { equipKit } from '../js/path_panel.js';
import { barFor, swapActions, actionAt, positionOf, abilityName, validBar } from '../js/action_bar.js';
import { rememberBuild, snapshot, validBuild, wearingBuild, applyBuild } from '../js/loadouts.js';
import { trialOf, trialChoices, dressTrials } from '../js/trials.js';
import { suggestedRoute } from '../js/star_guides.js';
import { actionSlot, skillPreview, skillCost, skillCooldown, BLOOD_COST } from '../js/skill_rules.js';
import { starFactor } from '../js/star_combat.js';
import { heroSheet } from '../js/sheet.js';

afterEach(() => { D.selectClass(); dressTrials('gladiator'); });
const jobs = Object.keys(PATHS);
const roundTrip = crew => decode(JSON.stringify(crew));
const charted = (id, n) => Object.fromEntries(['root', ...suggestedRoute(id).slice(0, n)].map(k => [k, 1]));

test('each class has three paths with five distinct talents and a legal opening kit at every level', () => {
  assert.deepEqual(jobs, Object.keys(D.CLASSES));
  assert.deepEqual(MILESTONES, [0, 3, 8, 18, 32]);
  const ids = new Set(), gifts = new Set();
  for (const [job, group] of Object.entries(PATHS)) {
    assert.equal(Object.keys(group).length, 3);
    for (const [id, path] of Object.entries(group)) {
      assert.equal(jobForPath(id), job);
      ids.add(id);
      assert.ok(path.summary && path.tip && path.opening);
      assert.equal(path.talents.length, MILESTONES.length);
      for (const [name, description] of path.talents) {
        assert.ok(name && description);
        gifts.add(name);
      }
      for (let lvl = 1; lvl <= 5; lvl++) {
        const h = Object.assign(fresh(job), { lvl, pts: lvl });
        pickPath(h, id);
        const before = structuredClone(h);
        equipKit(h, id);
        assert.deepEqual({ ...h, mods: {} }, before);
        for (const key of D.ORDER) {
          const skill = D.skillsFor(h)[key];
          assert.equal(h.mods[key], skill.lvl <= lvl ? path.kit[key] : undefined);
          assert.ok(skill.mods.some(m => m.id === path.kit[key]));
        }
        assert.ok(validBuild(snapshot(h, 0, id), h));
      }
    }
  }
  assert.equal(ids.size, 9);
  assert.equal(gifts.size, 45);
});

for (const [job, group] of Object.entries(PATHS)) {
  test(job + ' ranks follow spent stars across all milestones, refitting and refunding', () => {
    const h = fresh(job);
    D.selectClass(h);
    for (const [id, path] of Object.entries(group)) {
      pickPath(h, id);
      assert.equal(pathOf(h), path);
      const other = Object.keys(group).find(q => q !== id);
      assert.equal(pickPath(h, '__proto__'), false);
      assert.equal(pickPath(h, 'constructor'), false);
      for (const spent of [0, 1, 2, 3, 7, 8, 17, 18, 31, 32, 40, 18, 7, 0]) {
        Object.assign(h, { lvl: 40, pts: 40 - spent, talents: charted(id, spent) });
        const before = structuredClone(h);
        const rank = MILESTONES.filter(n => n <= spent).length;
        assert.equal(pathRank(h, id), rank);
        assert.equal(pathRank(h, other), 0);
        assert.ok(pickPath(h, other));
        assert.equal(pathRank(h, other), rank);
        assert.equal(pathRank(h, id), 0);
        assert.ok(pickPath(h, id));
        assert.deepEqual(h, before);
      }
    }
  });

  test(job + ' has 14 actions and 18 forms with real previews at live and future budgets', () => {
    const h = fresh(job);
    D.selectClass(h);
    const game = { s: h, quiver: job === 'huntsman', bell: job === 'penitent' };
    const actions = new Set(), forms = new Set();
    for (const slot of D.ORDER) {
      const base = D.SKILLS[slot];
      actions.add(base.name);
      assert.equal(actionSlot(game, base.action || slot), slot);
      const mods = base.mods.filter(m => !m.technique);
      assert.equal(mods.length, 3);
      for (const mod of base.mods) {
        h.mods[slot] = mod.id;
        if (mod.technique) {
          assert.equal(techniqueId(h, slot), mod.id);
          assert.equal(equippedArt(h, slot), ARTS[job][mod.id]);
          assert.equal(actionSlot(game, mod.id), slot);
          actions.add(mod.name);
        } else {
          forms.add(slot + '/' + mod.id);
          assert.equal(equippedArt(h, slot), null);
        }
        assert.equal(abilityName(h, slot), mod.technique ? mod.name : base.name);
        for (const lvl of [8, 40, 200]) {
          for (const id of Object.keys(group)) {
            const st = D.statsOf(h.gear, charted(id, lvl), lvl);
            const info = skillPreview(st, slot, mod.id);
            for (const key of ['hit', 'low', 'high', 'cd', 'cost', 'repeat', 'charges']) {
              assert.ok(Number.isFinite(info[key]) && info[key] >= 0, [job, id, slot, mod.id, key].join(' '));
            }
            assert.ok(info.high >= info.hit && info.hit >= info.low);
            assert.equal(info.cd, skillCooldown(st, slot));
            if (job !== 'penitent' || slot !== 'roar') {
              const price = skillCost(st, slot) * (info.life ? BLOOD_COST * 100 : 1);
              assert.ok(Math.abs(info.cost - price) < 1e-7);
            }
          }
        }
      }
    }
    assert.equal(actions.size, 14);
    assert.equal(forms.size, 18);
  });

  test(job + ' practice kits and routes agree with all 40 levels of live recommendations', () => {
    const h = fresh(job);
    D.selectClass(h);
    dressTrials(h.job);
    for (const id of Object.keys(group)) {
      for (let lvl = 1; lvl <= D.LEVEL_CAP; lvl++) {
        const trial = trialChoices(h, lvl, trialOf(id), false);
        const live = { ...fresh(job), lvl };
        pickPath(live, id);
        equipKit(live, id);
        assert.equal(pathId(h, trial), id);
        assert.deepEqual(trial.mods, live.mods);
        assert.equal(trial.pts, 0);
        assert.deepEqual(trial.talents, charted(id, lvl));
        assert.ok(heroSheet({ ...live, ...trial }, 0).skills);
      }
    }
  });

  test(job + ' all 720 hotbars map in both directions without moving any skill state', () => {
    const crew = newAccount({ job }), h = crew.heroes[0], seen = new Set();
    h.lvl = h.pts = 40;
    equipKit(h, pathId(h));
    const before = structuredClone(h);
    function visit(index) {
      if (index < D.ORDER.length) {
        for (let i = index; i < D.ORDER.length; i++) {
          const a = h.bar[index], b = h.bar[i];
          swapActions(h, a, b);
          visit(index + 1);
          swapActions(h, a, b);
        }
        return;
      }
      const saved = roundTrip(crew).heroes[0];
      seen.add(saved.bar.join());
      assert.deepEqual(saved.bar, h.bar);
      assert.ok(validBar(saved));
      for (const position of D.ORDER) assert.equal(positionOf(saved, actionAt(saved, position)), position);
      for (const action of ['attack', 'dodge', 'flask']) assert.equal(actionAt(saved, action), action);
      assert.deepEqual({ ...h, bar: before.bar }, before);
    }
    visit(0);
    assert.equal(seen.size, 720);
    assert.deepEqual(h, before);
    assert.equal(swapActions(h, 'attack', 'night'), false);
  });

  test(job + ' path and hotbar are restored independently from a build on a mixed crew', () => {
    const crew = newAccount({ job }), h = crew.heroes[0], [first, second] = Object.keys(group);
    h.lvl = 40;
    h.pts = 8;
    h.talents = charted(second, 32);
    pickPath(h, second);
    equipKit(h, second);
    swapActions(h, 'night', 'whirl');
    const b = rememberBuild(h, 1, 'Evening');
    pickPath(h, first);
    equipKit(h, first);
    swapActions(h, 'whirl', 'night');
    h.talents = { root: 1 };
    h.pts = 40;
    for (const k of jobs) if (k !== job) crew.heroes.push(fresh(k));
    D.selectClass(crew.heroes[1]);
    const restored = roundTrip(crew), r = restored.heroes[0];
    assert.ok(applyBuild(r, restored.chart, 1, 'stars').change);
    assert.ok(wearingBuild(r, b, 'stars'));
    assert.ok(!wearingBuild(r, b, 'skills'));
    assert.equal(pathId(r), second);
    assert.equal(r.pts, 8);
    assert.deepEqual(barFor(r), D.ORDER);
    assert.deepEqual(r.mods, group[first].kit);
    assert.ok(applyBuild(r, restored.chart, 1, 'skills').change);
    assert.ok(wearingBuild(r, b));
    assert.equal(actionAt(r, 'whirl'), 'night');
    assert.deepEqual(r.mods, group[second].kit);
    assert.equal(r.bar === b.bar, false);
    pickPath(r, first);
    assert.ok(applyBuild(r, restored.chart, 1, 'skills').change);
    assert.equal(pathId(r), first);
    assert.equal(pathId(r, r.builds[0]), second);
  });
}

test('legacy heroes and dormant builds keep stable defaults and malformed path or bar fields fail before use', () => {
  for (const job of jobs) {
    const crew = newAccount({ job }), h = crew.heroes[0], first = Object.keys(PATHS[job])[0];
    const b = rememberBuild(h, 0, 'Legacy');
    for (const obj of [b, h]) {
      delete obj.path;
      delete obj.huntPath;
      delete obj.bar;
    }
    const hero = roundTrip(crew).heroes[0];
    assert.equal(pathId(hero), first);
    assert.ok(wearingBuild(hero, hero.builds[0]));
    assert.deepEqual(barFor(hero), D.ORDER);
    const foreign = Object.keys(PATHS[jobs.find(q => q !== job)])[0];
    for (const value of [foreign, null, '__proto__', 'toString', 2, []]) {
      const field = job === 'huntsman' ? 'huntPath' : 'path';
      assert.ok(!validPath({ [field]: value }, h));
      for (const obj of [b,h]) {
        obj[field] = value;
        assert.throws(() => roundTrip(crew));
        delete obj[field];
      }
    }
    for (const invalid of [null, ['attack'], [...D.ORDER, 'night'], Array(6).fill('leap'), D.ORDER.join(',')]) {
      for (const obj of [b,h]) {
        obj.bar = invalid;
        assert.throws(() => roundTrip(crew));
        delete obj.bar;
      }
    }
  }
});

test('One Perfect Blow, Shot and Toll scale the critical finisher by weapon', () => {
  for (const [job, multi] of Object.entries({ gladiator: 2.5, huntsman: 1.4, penitent: 1.9 })) {
    const h = fresh(job);
    D.selectClass(h);
    const st = D.statsOf(h.gear, { root: 1, pK: 1 }, 8);
    assert.equal(st.crit, 0);
    assert.ok(st.skillcrit > 0);
    const rate = sw => starFactor(st, {}, {}, {}, { sw }, 0);
    assert.equal(rate(1), 1);
    assert.equal(rate(1.75), multi);
    assert.ok(D.TALENTS.pK.text.includes(Math.round((multi - 1) * 100) + '%'));
  }
});
