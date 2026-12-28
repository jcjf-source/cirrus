import test from 'node:test';
import assert from 'node:assert/strict';
import { newAccount } from '../js/saves.js';
import { makeSignature, makeTrophy, statsOf, armourAt, ORDER, SKILLS, STAT } from '../js/data.js';
import { trophyStats } from '../js/trophies.js';
import { skillPreview, skillCooldown, skillCost, whirlInterval, dodgeRate, swingFactor } from '../js/skill_rules.js';
import { heroSheet, statText } from '../js/sheet.js';
import { skillFacts } from '../js/stat_panel.js';
import { TRIAL_BUILDS, trialGear, trialChoices, trialOf } from '../js/trials.js';

const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-7, `${x} vs ${y}`);
const trial = (id, lvl) => {
  const h = newAccount().heroes[0];
  return { ...h, lvl, gear: trialGear(id, lvl), ...trialChoices(h, lvl, trialOf(id), true) };
};

test('all six kits use the equipped stats and stay unchanged when inspecting them at different levels', () => {
  for (const id of ['plain', ...Object.keys(TRIAL_BUILDS)]) for (const lvl of [1, 11, 40]) {
    const h = trial(id, lvl), before = structuredClone(h);
    const stats = statsOf(h.gear, h.talents, lvl);
    const { groups, skills, powers } = heroSheet(h, 8);
    assert.equal(groups.Sword.dps.value, Math.round(stats.dps));
    assert.equal(groups.Survival.life.value, stats.life);
    assert.equal(groups.Survival.armour.value, stats.armour);
    near(groups.Survival.reduction.value, stats.armour / (stats.armour + armourAt(8)));
    assert.equal(!!Object.keys(powers).find(k => k.endsWith('.true')), !!h.socket);
    for (const key of ORDER) {
      const s = skills[key];
      assert.equal(s.locked, lvl < SKILLS[key].lvl);
      assert.equal(s.cd, skillCooldown(stats, key));
      near(s.cost, skillCost(stats, key) * (s.life ? 0.2 : 1));
      near(s.hit, (s.low + s.high) / 2);
      assert.ok(!/NaN|Infinity|undefined/.test(skillFacts(stats, key, h.mods[key])));
    }
    assert.deepEqual(h, before);
  }
});

test('weapon, level, star, set, innate and trophy sources keep their units and signs', () => {
  const h = trial('quake', 11);
  h.gear.sword.temper = 2;
  const full = heroSheet(h, 0);
  assert.ok(full.byKey.dmg[0].from.endsWith(' · blade'));
  assert.ok(full.byKey.s_fissure.find(r => r.from === 'Heavy Hands' && r.text === '+30%'));
  assert.ok(full.byKey.s_fissure.find(r => r.from === 'The Condemned (2)' && r.text === '+25%'));
  assert.equal(full.byKey.life[0].text, '+260');
  assert.equal(full.byKey.critd[0].text, '×2.1');
  assert.ok(Object.values(full.byKey).flat().some(s => s.from.endsWith(' · base')));
  assert.ok(full.powers['condemned.4']);
  const preview = heroSheet({ ...h, gear: { ...h.gear, boots: makeSignature(11, 'pascal') } }, 0);
  assert.ok(preview.powers['sig.pascal']);
  assert.ok(!preview.powers['condemned.4']);
  assert.deepEqual(preview.powers['condemned.3'], full.powers['condemned.3']);
  assert.equal(h.gear.boots.set, 'condemned');
  const it = makeTrophy(11, 'pascal');
  h.gear[it.slot] = it;
  const sheet = heroSheet(h, 0);
  assert.ok(sheet.powers['trophy.pascal.' + it.trophy.roll]);
  for (const [key, v] of Object.entries(trophyStats(it))) {
    const row = sheet.byKey[key].find(r => r.from.endsWith(' · trophy'));
    assert.equal(row.text, (v < 0 ? '−' : '+') + statText(Math.abs(v), STAT[key][1] ? '%' : ''));
  }
});

test('the hit preview adds general and skill bonuses once and prices each line and sword separately', () => {
  const stats = { ...statsOf({}, {}, 1), min: 80, max: 120, inc: 0.4, s_fissure: 0.3 };
  near(swingFactor(stats), 1.4);
  near(swingFactor(stats, 'fissure'), 1.7);
  const a = skillPreview(stats, 'fissure', 'fork');
  near(a.hit, 100 * 2.1 * 1.7 * 0.65);
  assert.equal(a.repeat, 3);
  assert.equal(a.unit, 'per line');
  assert.equal(a.cd, 0.4);
  assert.match(skillFacts(stats, 'fissure', 'fork'), /0\.4s/);
  const rain = skillPreview(stats, 'night', 'rain');
  assert.equal(rain.repeat, 7);
  assert.equal(rain.unit, 'per sword');
  near(rain.hit, 100 * 1.4 * 2.7);
  near(skillPreview(stats, 'night', 'hole').hit, 100 * 1.4 * 9.5);
  near(skillPreview(stats, 'night', 'stand').hit, 100 * 1.4 * 9);
  stats.naked = stats.blood = 1;
  near(skillPreview(stats, 'fissure', 'fork').hit, a.hit * 1.4 * 1.4);
});

test('recharge, reduced costs and resource swaps stay explicit for each skill', () => {
  const s = { ...statsOf({}, {}, 1), aspd: 0.25, cdr: 0.2, roard: 0.25, cd_roar: 0.25, cd_chain: 0.3 };
  near(skillPreview(s, 'chain').cd, 6 * 0.8 * 0.7);
  s.myth.catcher = s.stormeye = 1;
  assert.equal(skillPreview(s, 'chain').cost, 30);
  assert.equal(skillPreview(s, 'chain').cd, 0);
  assert.equal(skillPreview(s, 'whirl').cost, 9);
  near(skillPreview(s, 'whirl').interval, 0.23 / 1.25);
  near(whirlInterval(s, true), 0.23 / 1.25 / 1.2);
  const leap = skillPreview(s, 'leap', 'twice');
  assert.equal(leap.charges, 2);
  assert.equal(leap.cd, 4);
  s.sets.vigil = 2;
  assert.equal(skillPreview(s, 'night').cost, 30);
  s.blood = 1;
  assert.equal(skillPreview(s, 'night').life, true);
  assert.equal(skillPreview(s, 'night').cost, 6);
  assert.match(skillFacts(s, 'whirl'), /1\.8%.*life\/s/);
  const roar = skillPreview(s, 'roar');
  near(roar.cd, 9.6);
  assert.equal(roar.duration, 10);
  assert.equal(roar.life, false);
});

test('caps and keystones are applied even when there are conflicting item lines', () => {
  const h = trial('plain', 13);
  const item = h.gear.chest;
  Object.assign(item.st, { armour: 120, crit: 1, cdr: 1, evade: 1 });
  h.talents = { root: 1, dK: 1, hK: 1, d2: 1, d5: 1 };
  const { groups, powers } = heroSheet(h, 6);
  assert.ok(powers['star.hK']);
  assert.equal(groups.Survival.reduction.value, 0);
  assert.equal(groups.Survival.evade.value, 0.35);
  assert.equal(groups.Sword.crit.value, 0.8);
  assert.equal(groups['Movement and resources'].cdr.value, 0.5);
  near(groups['Movement and resources'].dodge.value, 1.1 / 1.25 * 1.5);
  near(dodgeRate({ immovable: 1, dodger: 0.25 }, true), 1.25 / 1.5 * 2 / 3);
  h.talents.pK = 1;
  assert.equal(heroSheet(h, 6).groups.Sword.crit.value, 0);
  assert.equal(heroSheet(h, 6).groups.Sword.skillcrit.value, 0.8);
});
