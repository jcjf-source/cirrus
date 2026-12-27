import test from 'node:test';
import assert from 'node:assert/strict';
import { SETS, statsOf } from '../js/items.js';
import { fresh } from '../js/saves.js';
import { announceLevel, fightActions, gearLabel, newSkill, pickupLabel, seenSkill, skillDescription, skillLabel } from '../js/discovery.js';

test('new skills follow the hero for this visit, label both tabs and clear one at a time', t => {
  const node = () => {
    const state = { classList: { toggle: (name, on) => state[name] = on },
      setAttribute: (name, value) => state[name] = value };
    return state;
  };
  const tabs = [node(), node()], notices = [], pictures = [];
  const before = globalThis.document;
  t.after(() => { if (before) globalThis.document = before; else delete globalThis.document; });
  globalThis.document = {
    querySelectorAll: () => tabs,
    querySelector: () => ({ insertAdjacentHTML: (_, html) => pictures.push(html) }),
  };
  const hero = fresh(), ui = { g: { s: hero }, i: { touch: false }, btn: { leap: node(), chain: node() },
    shortcut: () => 'Z', banner: (...text) => notices.push(text) };
  assert.match(skillLabel(hero, 'leap'), /Unlocks at level 2/);
  hero.lvl = 2;
  announceLevel(ui, 2, 'leap');
  assert.equal(ui.skill, 'leap');
  assert.deepEqual(notices[0], ['Level 2', 'Eclipse Leap · Press Z', 'lv']);
  assert.match(pictures[0], /leap\.webp/);
  hero.lvl = 3;
  ui.i.touch = true;
  const snapshot = structuredClone(hero);
  announceLevel(ui, 3, 'chain');
  assert.equal(ui.skill, 'chain');
  assert.equal(notices[1][1], 'Black Chain unlocked');
  assert.match(pictures[1], /chain\.webp/);
  assert.ok(tabs.every(tab => tab.dot && tab['aria-label'].includes('Eclipse Leap, Black Chain')));
  assert.equal(newSkill(snapshot), false);
  seenSkill(ui, 'attack');
  seenSkill(ui, 'chain');
  assert.equal(newSkill(hero, 'leap'), true);
  assert.equal(newSkill(hero, 'chain'), false);
  assert.ok(tabs.every(tab => tab.dot && !tab['aria-label'].includes('Black Chain')));
  assert.equal(ui.btn.chain['aria-label'], 'Black Chain');
  assert.equal(ui.btn.leap['new-skill'], true);
  seenSkill(ui, 'leap');
  assert.ok(tabs.every(tab => !tab.dot && tab['aria-label'] === 'Skills'));
  assert.equal(newSkill(hero), false);
  assert.deepEqual(hero, snapshot);
  announceLevel(ui, 6);
  assert.deepEqual(notices[2], ['Level 6', 'A new star to chart', 'lv']);
  assert.equal(pictures.length, 2);
});

test('pickups say where the item went and keep special prize labels', () => {
  assert.equal(pickupLabel({ slot: 'sword', rarity: 1 }, false), 'In bag · Greatsword');
  assert.equal(pickupLabel({ slot: 'boots', rarity: 0 }, true), 'Equipped · Boots');
  assert.equal(pickupLabel({ slot: 'ring', rarity: 2 }, false), 'In bag · Rare');
  assert.equal(pickupLabel({ slot: 'ring', rarity: 3 }, true), 'Equipped · Mythic');
  assert.equal(pickupLabel({ set: SETS[0].id }, false), 'In bag · ' + SETS[0].name);
  assert.equal(pickupLabel({ trophy: true }, false), 'In bag · Deathless trophy');
  assert.equal(pickupLabel({ signature: true }, false), 'In bag · Boss rare');
  assert.equal(pickupLabel({ champion: 'votary', rarity: 2 }, false), 'Champion · In bag · Rare');
  assert.equal(pickupLabel({ champion: 'hart', rarity: 3 }, true), 'Champion · Equipped · Mythic');
  assert.equal(pickupLabel({ champion: 'choir', set: SETS[0].id }, false), 'Champion · In bag · ' + SETS[0].name);
  assert.equal(gearLabel(0, false), 'Gear');
  assert.equal(gearLabel(1, false), 'Gear · 1 new item');
  assert.equal(gearLabel(2, true), 'Gear · Bag full · 2 new items');
  assert.equal(gearLabel(0, true), 'Gear · Bag full');
});

test('the fighting lesson matches the unlocked HUD buttons and active skill costs', () => {
  const h = fresh(), stats = statsOf(h.gear, h.talents, h.lvl);
  const actions = () => Object.fromEntries(fightActions(h, stats).map(a => [a.id, a]));
  assert.deepEqual(Object.keys(actions()), ['attack', 'dodge', 'flask', 'fissure', 'whirl']);
  assert.equal(actions().fissure.cost, '25 Umbra');
  assert.equal(actions().whirl.cost, '15 Umbra/s');
  h.lvl = 2;
  assert.equal(actions().leap.cost, '20 Umbra');
  assert.equal(actions().chain, undefined);
  h.lvl = 5;
  stats.stormeye = 1;
  stats.myth.catcher = true;
  stats.sets.vigil = 2;
  assert.equal(actions().whirl.cost, '9 Umbra/s');
  assert.equal(actions().chain.cost, '30 Umbra');
  assert.equal(actions().roar.cost, 'Free');
  assert.equal(actions().night.cost, '30 Umbra');
  stats.blood = 1;
  assert.equal(actions().whirl.cost, '2.7% life/s');
  assert.equal(actions().fissure.cost, '7.5% life');
  assert.equal(actions().roar.cost, 'Free');
  h.mods.night = 'rain';
  h.mods.fissure = 'fork';
  assert.match(actions().night.hint, /seven swords/);
  assert.match(actions().fissure.hint, /three lines/);
  assert.match(actions().chain.hint, /Bosses resist/);
  assert.match(actions().leap.hint, /except bosses/);
});

test('equipped forms, Blood Price and Roar duration change the skill description', () => {
  const h = fresh(), stats = statsOf(h.gear, h.talents, h.lvl);
  assert.match(skillDescription(stats, 'whirl'), /Drains Umbra/);
  assert.match(skillDescription(stats, 'fissure'), /a line/);
  assert.match(skillDescription(stats, 'night'), /colossal sword/);
  assert.match(skillDescription(stats, 'roar'), /8 seconds/);
  stats.blood = 1;
  stats.roard = 0.25;
  assert.match(skillDescription(stats, 'whirl'), /drains life/);
  assert.match(skillDescription(stats, 'roar'), /10 seconds/);
  assert.match(skillDescription(stats, 'fissure', 'fork'), /three lines/);
  assert.match(skillDescription(stats, 'night', 'rain'), /seven smaller swords/);
  assert.match(skillDescription(stats, 'chain', 'round'), /all around you/);
});

test('Duskwater help respects the Crown Run and the Broken Oath', () => {
  const h = fresh(), stats = statsOf(h.gear, h.talents, h.lvl);
  const hint = crown => fightActions(h, stats, crown).find(row => row.id === 'flask').hint;
  assert.match(hint(false), /heal over time.*Kills refill/);
  assert.match(hint(true), /Kills do not refill/);
  stats.myth.oath = true;
  assert.match(hint(false), /doubles damage for 6s.*no longer heals/);
  assert.equal(hint(true), hint(false));
});
