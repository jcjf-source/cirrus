import test from 'node:test';
import assert from 'node:assert/strict';
import { statsOf } from '../js/items.js';
import { sourceName } from '../js/combat_report.js';
import { bleedTick, drinkPortion, recoverSkills, startDrink } from '../js/combat_timing.js';
import { dodgeRate, flaskFactor, passiveFactor, roarGain, skillCost, skillPreview } from '../js/skill_rules.js';
import { bleedPower, drinkStars, extendRoar, payToll, perfectStars, restoreDodge, severBleed, starFactor, sureSwing } from '../js/star_combat.js';
import { syncStarEffects } from '../js/stars.js';

const stats = keys => statsOf({}, Object.fromEntries(keys.split(' ').map(k => [k, 1])), 22);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' vs ' + b);

test('Executioner, Total Eclipse and the Crowd switch at their advertised thresholds', () => {
  const s = stats('cK eK wK'), e = { hp: 40, max: 100 }, p = { hp: s.life * 0.6, roar: 0 };
  const factor = () => starFactor(s, p, {}, e, {}, 0);
  near(factor(), 0.92 * 0.9);
  e.hp -= 0.01;
  near(factor(), 1.8 * 0.9);
  p.hp -= 0.01;
  near(factor(), 1.8 * 1.4 * 0.9);
  p.roar = 3;
  near(factor(), 1.8 * 1.4 * 1.15);
  extendRoar(s, p);
  assert.equal(p.roar, 4);
  p.roar = 11.85;
  extendRoar(s, p);
  assert.equal(p.roar, 12);
  p.roar = 15;
  extendRoar(s, p);
  assert.equal(p.roar, 15);
  p.roar = 0;
  extendRoar(s, p);
  assert.equal(p.roar, 0);
});

test('One Perfect Blow keeps skill criticals and conditional sword bonuses never multiply spells', () => {
  const s = stats('pK t4 c8 c10 b9 d11 e11'), e = { bleed: 2 };
  assert.equal(s.crit, 0);
  near(s.skillcrit, 0.13);
  const p = { flasks: 0 }, powers = { payback: 4, moonlit: 5 };
  const rate = (hit, time = 0) => starFactor(s, p, powers, e, hit, time);
  near(rate({ sw: 1.75, charged: true }), 2.5 * 1.25 * 1.15 * 1.15 * 1.25);
  near(rate({ sw: 1.75 }, 5), 2.5 * 1.15 * 1.15);
  near(rate({ sw: 1 }), 1.15 * 1.15 * 1.25);
  assert.equal(rate({ src: 'fissure' }), 1.45);
  assert.equal(rate({ src: 'leap' }, 4), 1);
  assert.equal(rate({ src: 'night' }), 1);
  assert.equal(rate({ dot: 1 }), 1);
  e.bleed = 0;
  p.flasks = 1;
  assert.equal(rate({ sw: 1 }, 5), 1);
  syncStarEffects(p, {}, powers);
  assert.deepEqual(powers, { payback: 0, moonlit: 0 });
});

test('Severance only pays remaining bleed ticks, before applying a fresh wound', () => {
  const s = stats('b2 bK2');
  near(bleedPower(s), 0.375 * 1.4);
  assert.equal(skillCost(s, 'chain'), 20);
  s.myth.catcher = 1;
  assert.equal(skillCost(s, 'chain'), 40);
  assert.equal(sourceName('severance'), 'Severance');
  for (const hz of [30, 60, 120, 144]) {
    for (const elapsed of [0, 0.01, 0.35, 0.5, 1.3, 3.81, 4.2]) {
      const e = { bleed: 4 };
      let paid = 0;
      for (let i = 0; i < hz * elapsed; i++) if (bleedTick(e, 1 / hz)) paid++;
      const pulse = severBleed(s, e);
      near(pulse, (8 - paid) * 3 * bleedPower(s));
      assert.equal(e.bleed, 0);
      assert.equal(severBleed(s, e), 0);
    }
  }
  const clean = { bleed: 3 };
  assert.equal(severBleed({}, clean), 0);
  assert.equal(clean.bleed, 3);
});

test('Midnight Toll uses the final price, skips Nightfall itself, and spends channel time at the same rate at any frame rate', () => {
  const s = stats('c11 e9 eK2 t3');
  s.sets.vigil = 2;
  const p = { cds: { night: 17, leap: 5 } };
  assert.equal(skillCost(s, 'night'), 20);
  assert.equal(skillCost(s, 'fissure'), 20);
  payToll(s, p, 'night', skillCost(s, 'night'));
  assert.equal(p.cds.night, 17);
  payToll(s, p, 'fissure', skillCost(s, 'fissure'));
  assert.deepEqual(p.cds, { night: 15, leap: 5 });
  for (const hz of [30, 60, 144]) {
    p.cds.night = 15;
    for (let i = 0; i < 2 * hz; i++) payToll(s, p, 'whirl', skillCost(s, 'whirl') / hz);
    near(p.cds.night, 13.2);
  }
  payToll(s, p, 'chain', 300);
  assert.equal(p.cds.night, 0);
  const blade = (s.min + s.max) / 2 * (1 + s.inc);
  near(skillPreview(s, 'night').hit, blade * 9 * 1.35);
  near(skillPreview(s, 'night', 'rain').hit, blade * 2.7 * 1.35);
  near(skillPreview(s, 'fissure').hit, blade * 2.1 * 0.9);
  s.blood = s.naked = 1;
  near(skillPreview(s, 'night').cost, 4);
  near(skillPreview(s, 'whirl').cost, 1.8);
  near(skillPreview(s, 'night').hit, blade * 9 * 1.35 * 1.4 * 1.4);
  near(skillPreview(s, 'fissure').hit, blade * 2.1 * 0.9 * 1.4 * 1.4);
  near(passiveFactor(s, null), 1.4);
});

test('Bottled Thunder grants a short basic aura without faking a cast or cutting short a real Roar', () => {
  const s = stats('w8 w9 w11 wK2 d3');
  assert.equal(roarGain(s), 60);
  near(flaskFactor(s), 1.3 * 0.8);
  const p = { um: 84, roar: 0, roarMod: 'blood', dodges: 0, cds: { roar: 2 } };
  assert.equal(drinkStars(s, p), true);
  assert.equal(p.roar, 5);
  assert.equal(p.roarMod, null);
  assert.equal(p.um, 100);
  assert.equal(p.dodges, 0);
  assert.equal(p.cds.roar, 2);
  Object.assign(p, { roar: 9, roarMod: 'blood', um: 0 });
  assert.equal(drinkStars(s, p), true);
  assert.equal(p.roar, 12);
  assert.equal(p.roarMod, 'blood');
  assert.equal(p.um, 30);
  p.roar = 14;
  assert.equal(drinkStars(s, p), false);
  assert.equal(p.roar, 14);
  p.roar = 4;
  assert.equal(drinkStars(s, p), true);
  assert.equal(p.roar, 9);
});

test('Bottled Thunder pays half the reduced healing immediately and never twice, including with dry omens', () => {
  for (const hz of [15, 30, 60, 144]) for (const omen of [1, 0.5]) for (const bottled of [true, false]) {
    const p = {}, s = stats(bottled ? 'wK2' : 'root');
    const upfront = 0.5 * startDrink(p, flaskFactor(s) * omen, s.bottled);
    near(upfront, bottled ? 0.2 * omen : 0);
    s.bottled = !bottled;
    let total = upfront;
    for (let frame = 0; frame < hz && p.drink > 0; frame++) total += 0.5 * p.drinkScale * drinkPortion(p, 1 / hz);
    near(total, (bottled ? 0.4 : 0.5) * omen);
    assert.equal(p.drink, 0);
  }
});

test('Thread the Needle restores only one charge, respects double Leap and leaves unused recharge time alone', () => {
  const s = stats('dK2 tK d2 wK');
  near(dodgeRate(s, false), 1);
  const p = { dodges: 0, dodgeT: 0.2, leaps: 0, leapT: 3.9, roar: 8, cds: { leap: 0, night: 0.9, chain: 2.9, roar: 3 } };
  perfectStars(s, p, 4);
  assert.equal(p.dodges, 1);
  near(p.dodgeT, 0.2);
  assert.equal(p.leaps, 1);
  near(p.leapT, 0.9);
  assert.equal(p.cds.night, 0);
  near(p.cds.chain, 1.9);
  assert.equal(p.roar, 9);
  recoverSkills(p, 0.9, 4, 2, dodgeRate(s, false));
  assert.equal(p.dodges, 2);
  assert.equal(p.dodgeT, 0);
  restoreDodge(s, p);
  assert.equal(p.dodges, 2);
  const old = structuredClone(p);
  perfectStars({}, p);
  assert.deepEqual(p, old);
});

test('switching out of a dodge build removes its guaranteed critical, never a true perfect dodge', () => {
  const p = { dodges: 0, dodgeT: 0.8 };
  sureSwing(p, 'motion');
  syncStarEffects(p, {}, {});
  assert.equal(p.sure, false);
  assert.equal(p.dodgeT, 0.8);
  sureSwing(p, 'motion');
  sureSwing(p);
  syncStarEffects(p, {}, {});
  assert.equal(p.sure, true);
  assert.equal(p.sureT, 3);
});
