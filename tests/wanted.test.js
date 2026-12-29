import test from 'node:test';
import assert from 'node:assert/strict';
import { AFF, BAG_SIZE, MYTHICS, REALM_SETS, PATH_SETS, affixRange, makeItem, scrapValue } from '../js/items.js';
import { copyKey, ROLL_TARGETS } from '../js/gear_family.js';
import { newAccount, decode } from '../js/saves.js';
import { MAX_RULES, matchesRoll, possibleSlots, quality, readWanted, wanted, wantedLine, wantedCounts, wantedDraft, wantedRules, wantedTemplate } from '../js/wanted.js';
import { protectedItem, bagMatches } from '../js/inventory.js';
import { scrapQuote } from '../js/bag_plan.js';
import { gearCopies, stowDrop, toLearn } from '../js/gear_copies.js';
import { reviewStoredScrap } from '../js/gear_scrap.js';
import { isKept, reserveDrop, pickedUp, deliverDrops, withHold, islandItems, collectIslandItems } from '../js/hold.js';
import { pickupLabel } from '../js/discovery.js';

const target = { stats: ['crit', 'aspd', 'bossd'], slot: '', rarity: 2, minimum: 75, needed: 2 };
const top = (k, il) => affixRange(k, il)[1];
function rolled(il, rarity = 2) {
  const item = makeItem(il, rarity, 'sword', rarity === 3 ? MYTHICS.find(m => m.id === 'horizon') : null);
  item.st = { crit: top('crit', il), aspd: top('aspd', il) };
  return item;
}
const reload = a => decode(JSON.stringify(a));

test('every roll uses the displayed range at its own level, including rounded small percentages', () => {
  for (const k in AFF) for (const il of [1, 3, 8, 17, 26, 38, 53]) {
    const slot = AFF[k][2].split(' ')[0];
    const [low, high] = affixRange(k, il);
    const stat = value => ({ il, rarity: 2, slot, st: { [k]: value } });
    assert.equal(quality(stat(high), k).percent, 100, k);
    assert.equal(quality(stat(low), k).percent, high === low ? 100 : 0, k);
    const rule = { ...target, needed: 1, stats: [k] };
    for (const fraction of [0, 0.5, 0.75, 1]) {
      const item = stat(low + (high - low) * fraction);
      assert.equal(matchesRoll(rule, item), fraction >= 0.75 || high === low);
      assert.equal(matchesRoll({ ...rule, minimum: 100 }, item), fraction === 1 || high === low);
    }
  }
  const it = rolled(1);
  it.st.crit = 0.06;
  assert.equal(quality(it, 'crit').percent, 75);
  assert.ok(wantedLine(target, it, 'crit'));
  assert.ok(matchesRoll(target, it));
  it.imp = { crit: 0.1 };
  delete it.st.crit;
  assert.equal(matchesRoll(target, it), false);
  assert.equal(matchesRoll(target, { ...it, slot: 'boots', st: { crit: 1, aspd: 1 } }), false);
  assert.equal(matchesRoll(target, { coin: 2 }), false);
});

test('only attainable combinations and valid slots, rarities and thresholds survive import', () => {
  assert.deepEqual(possibleSlots(target.stats, 3), ['sword']);
  assert.deepEqual(possibleSlots(['s_chain', 'ms'], 2), []);
  const crew = newAccount(), h = crew.heroes[0];
  for (const bad of [
    null, 1, 'crit', [], {}, { stats: [] }, { stats: ['crit', 'crit'] }, { stats: ['crit', 'toString'] },
    { stats: ['crit', 'constructor'] }, { stats: ['crit', 'ms', 'inc', 'area', 'loh'] },
    { stats: ['s_chain', 'ms'] }, { needed: -1 }, { needed: 0 }, { needed: 3.5 }, { needed: 4 },
    { slot: 'boots' }, { slot: 'staff' }, { minimum: 10 }, { rarity: 99 }, { rarity: '2' },
  ]) {
    h.wanted = bad && bad.constructor === Object && Object.keys(bad).length ? { ...target, ...bad } : bad;
    assert.equal(readWanted(h.wanted), undefined);
    assert.equal(reload(crew).heroes[0].wanted, undefined);
  }
  h.wanted = { ...target, slot: 'sword', extra: 13 };
  const saved = reload(crew).heroes[0].wanted;
  assert.deepEqual(saved, { ...target, slot: 'sword' });
  assert.ok(matchesRoll(saved, rolled(4)));
  assert.equal(matchesRoll(saved, rolled(4, 1)), false);
  assert.equal(matchesRoll({ ...saved, slot: 'ring' }, rolled(4)), false);
  assert.equal(matchesRoll({ ...saved, rarity: 3 }, rolled(4)), false);
});

test('wanted affixes survive bulk scrap, automatic stow and duplicate selection even at the lowest gear score', () => {
  const h = newAccount().heroes[0];
  h.gear.sword = rolled(30, 3);
  h.stowCopies = true;
  const low = rolled(1, 3), rare = rolled(1), plain = rolled(1);
  low.dmg = [1, 1];
  plain.st = { life: 1 };
  h.bag.push(rare, plain);
  h.parcel.push(low);
  assert.ok(gearCopies(h).byItem.get(low).spare);
  h.wanted = target;
  const group = gearCopies(h);
  assert.ok(group.byItem.get(low).match);
  assert.ok(!group.byItem.get(low).spare);
  assert.deepEqual(toLearn(group.stored), []);
  assert.ok(!stowDrop(h, low));
  assert.ok(wanted(h, rare) && protectedItem(h, rare));
  assert.ok(bagMatches(h, rare, '', 'wanted', false));
  assert.ok(!bagMatches(h, rare, '', 'scrap', false));
  assert.equal(scrapQuote(h, [rare], 3), null);
  assert.equal(scrapQuote(h, [plain], 3), scrapValue(plain));
  assert.equal(pickupLabel(rare, false, true, true), 'Wanted · In hold · Rare');
  const plan = reviewStoredScrap(h, [low, rare]);
  assert.equal(plan.risks, 2);
  assert.ok(plan.rows.every(r => r.caution.startsWith('Wanted roll')));
  const last = rolled(2, 3);
  last.myth = 'daybreak';
  h.bag.push(last);
  assert.equal(reviewStoredScrap(h, [last]).rows[0].caution, 'Wanted roll · Last copy');
  h.bag.pop();
  assert.equal(plan.apply(h), null);
  const undo = plan.apply(h, true);
  assert.ok(undo(h));
  assert.ok(h.parcel.includes(low) && h.bag.includes(rare));
  const stale = reviewStoredScrap(h, [plain]);
  delete h.wanted;
  assert.equal(stale.apply(h), null);
});

test('one complete rule must match without borrowing affixes or rarity from a different rule', () => {
  const a = { ...target, stats: ['crit', 'aspd'], minimum: 100 };
  const b = { ...target, stats: ['critd', 'loh'], minimum: 50, slot: 'sword', rarity: 3 };
  const { rule } = wantedDraft([a, b]);
  const it = rolled(12, 3);
  assert.ok(matchesRoll(rule, it));
  delete it.st.aspd;
  it.st.critd = top('critd', 12);
  assert.equal(matchesRoll(rule, it), false);
  it.st.loh = top('loh', 12);
  assert.ok(matchesRoll(rule, it));
  assert.ok(wantedLine(rule, it, 'loh'));
  assert.equal(matchesRoll(rule, { ...it, rarity: 2 }), false);
  assert.equal(matchesRoll(rule, { ...it, slot: 'ring' }), false);
  assert.equal(matchesRoll(rule, { ...it, st: { crit: it.st.crit, critd: it.st.critd }, imp: { loh: it.st.loh } }), false);
  assert.deepEqual(wantedRules(rule), [a, b]);
  b.stats.pop();
  assert.equal(rule.also[0].stats.length, 2);
});

test('overlapping rules count each find only once while preserving per-rule totals', () => {
  const a = { ...target, stats: ['crit'], needed: 1 };
  const b = { ...a, stats: ['aspd'] };
  const h = { gear: { sword: rolled(15) }, bag: [rolled(12), rolled(12)], parcel: [rolled(12), rolled(12)] };
  delete h.bag[1].st.crit;
  delete h.parcel[0].st.aspd;
  h.parcel[1].st = {};
  const both = { bag: 2, hold: 1, worn: 1, current: 3, overlap: 2 };
  assert.deepEqual(wantedCounts(h, [a, b], 0), both);
  assert.deepEqual(wantedCounts(h, [a, b], 1), both);
});

test('drafts reject reordered duplicates, invalid rules and a seventh rule before saving', () => {
  const rules = [1, 2, 3].flatMap(rarity => [50, 100].map(minimum => ({ ...target, rarity, minimum })));
  assert.equal(rules.length, MAX_RULES);
  assert.deepEqual(wantedDraft([target]).rule, target);
  assert.equal(wantedDraft([target, { ...target, stats: [...target.stats].reverse() }]).index, 1);
  assert.equal(wantedDraft([target, { ...target, slot: 'boots' }]).index, 1);
  assert.ok(wantedDraft([]).error);
  assert.ok(wantedDraft([...rules, target]).error);
  const crew = newAccount(), h = crew.heroes[0];
  h.wanted = wantedDraft(rules).rule;
  assert.deepEqual(wantedRules(reload(crew).heroes[0].wanted), rules);
  const other = { ...target, rarity: 3 };
  h.wanted = { ...target, also: [null, { ...other, also: [target] }, target, { ...other, minimum: 7 }] };
  assert.deepEqual(wantedRules(reload(crew).heroes[0].wanted), [target, other]);
  h.wanted.stats = [];
  assert.deepEqual(wantedRules(reload(crew).heroes[0].wanted), [other, target]);
  assert.equal(wantedRules(readWanted({ ...target, also: rules })).length, MAX_RULES);
});

test('a later rule alone protects against scraps and stow and invalidates older reviews', () => {
  const h = newAccount().heroes[0];
  const a = { ...target, slot: 'helm', stats: ['life'], needed: 1 };
  h.gear.sword = rolled(35, 3);
  h.stowCopies = true;
  const it = rolled(1, 3), rare = rolled(2);
  it.dmg = [1, 1];
  h.bag.push(it, rare);
  h.wanted = a;
  const previous = reviewStoredScrap(h, [it]);
  assert.ok(gearCopies(h).byItem.get(it).spare);
  h.wanted = wantedDraft([a, target]).rule;
  assert.equal(previous.apply(h, true), null);
  assert.ok(!gearCopies(h).byItem.get(it).spare);
  assert.equal(stowDrop(h, it), false);
  assert.equal(scrapQuote(h, [rare], 3), null);
  assert.ok(protectedItem(h, rare) && bagMatches(h, rare, '', 'wanted', false));
  assert.ok(reviewStoredScrap(h, [it, rare]).rows.every(r => r.caution.startsWith('Wanted roll')));
});

test('each named mythic and set piece accepts a precise rule or a template of its rolled affixes', () => {
  const drops = [
    ...MYTHICS.map(m => makeItem(34, 3, null, m)),
    ...[...REALM_SETS,...PATH_SETS].flatMap(s => s.pieces.map(p => makeItem(27, 2, null, null, p))),
  ];
  assert.equal(ROLL_TARGETS.size, drops.length);
  assert.equal(new Set(drops.map(copyKey)).size, drops.length);
  for (const it of drops) {
    const key = copyKey(it), label = ROLL_TARGETS.get(key);
    assert.equal(label.name, it.name);
    const template = wantedTemplate(it);
    assert.deepEqual(template.stats, Object.keys(it.st));
    assert.equal(template.stats.length, label.lines);
    assert.equal(template.piece, key);
    assert.equal(template.needed, 2);
    assert.ok(matchesRoll(readWanted(template), it));
    assert.ok(wantedLine(template, it, template.stats[0]));
    const any = { ...template, stats: [], needed: 0 };
    assert.deepEqual(readWanted(any), any);
    assert.equal(wantedLine(any, it, template.stats[0]), false);
    assert.deepEqual(drops.filter(i => matchesRoll(any, i)), [it]);
    assert.equal(matchesRoll(any, { ...it, name: 'Renamed', st: {}, temper: 6 }), true);
    for (const change of [{ base: 99 }, { signature: 'guest' }, { trophy: {} }, { slot: 'other' },
      { rarity: 1 }, { myth: 'wrong' }, { set: 'wrong' }]) {
      const other = { ...it, ...change };
      assert.equal(wantedTemplate(other), undefined);
      assert.equal(matchesRoll(any, other), false);
      assert.equal(wantedLine(template, other, template.stats[0]), false);
    }
  }
});

test('invalid targets cannot broaden a rule and a three-line set piece cannot demand four lines', () => {
  const piece = 'set.condemned.sword.0';
  const set = { ...target, piece, slot: 'sword', stats: [...target.stats, 'critd'], needed: 3 };
  assert.ok(readWanted(set));
  for (const change of [
    { piece: 'unknown' }, { piece: null }, { piece: '' }, { piece: ['set.condemned.sword.0'] }, { piece: 'constructor' },
    { slot: '' }, { slot: 'boots' }, { rarity: 3 }, { needed: 4 }, { needed: 0 }, { stats: [], needed: 0 },
    { stats: [], minimum: 0, needed: 0, piece: undefined },
  ]) {
    const invalid = { ...set, ...change };
    assert.equal(readWanted(invalid), undefined);
    assert.deepEqual(readWanted({ ...invalid, also: [target] }), target);
    assert.ok(wantedDraft([target, invalid]).error);
  }
});

test('same-slot targets stay separate across reload, held copies, imprints, protection and manual scrap', () => {
  const crew = newAccount(), h = crew.heroes[0];
  const any = { slot: 'sword', rarity: 3, piece: 'myth.horizon', stats: [], minimum: 0, needed: 0 };
  const second = { ...any, piece: 'myth.daybreak' };
  const rules = [any, second, { ...target, slot: 'sword', rarity: 3, piece: any.piece }];
  h.wanted = wantedDraft(rules).rule;
  h.stowCopies = true;
  const horizon = rolled(1, 3), imprint = { ...rolled(5, 2), myth: 'horizon', name: 'Horizon', base: horizon.base };
  const blade = id => makeItem(17, 3, 'sword', MYTHICS.find(m => m.id === id));
  h.gear.sword = rolled(38, 3);
  h.bag.push(horizon, imprint, blade('verdict'));
  h.parcel.push(blade('daybreak'));
  assert.equal(wantedTemplate(imprint), undefined);
  const saved = reload(crew).heroes[0];
  assert.deepEqual(wantedRules(saved.wanted), rules);
  assert.deepEqual(wantedCounts(saved, rules, 0), { bag: 1, hold: 1, worn: 1, current: 2, overlap: 2 });
  assert.ok(!gearCopies(h).byItem.get(horizon).spare);
  assert.equal(stowDrop(h, horizon), false);
  assert.ok(reviewStoredScrap(h, [horizon]).rows[0].caution.startsWith('Wanted roll'));
  assert.equal(wanted(h, imprint), false);
  assert.equal(wanted(h, h.bag[2]), false);
});

test('a reserved wanted drop never duplicates or becomes loose when changing preferences, sailing or reloading', () => {
  const crew = newAccount(), h = crew.heroes[0];
  h.finished = true;
  const it = rolled(7), other = rolled(9);
  assert.equal(reserveDrop(h, it), false);
  h.wanted = target;
  assert.ok(reserveDrop(h, it) && reserveDrop(h, other));
  assert.ok(!reserveDrop(h, other));
  assert.equal(withHold(crew, h).heroes[0].parcel.length, 2);
  delete h.wanted;
  assert.ok(isKept(it, h));
  assert.ok(!isKept(it, newAccount().heroes[0]));
  const g = { mode: 'play', paused: true, s: h, report: { result: 'clear' }, loot: [{ it }] };
  assert.deepEqual(islandItems(g), []);
  assert.deepEqual(collectIslandItems(g, [it]), []);
  pickedUp(h, it);
  h.bag.push(it);
  while (h.bag.length < BAG_SIZE) h.bag.push(makeItem(1, 1, 'helm'));
  const saved = reload(withHold(crew, h)).heroes[0];
  assert.equal(saved.bag.length, BAG_SIZE);
  assert.deepEqual(saved.parcel.map(o => o.id), [other.id]);
  assert.deepEqual([...deliverDrops(h)], [other]);
  assert.equal(deliverDrops(h), null);
  assert.deepEqual(reload(crew).heroes[0], saved);
});
