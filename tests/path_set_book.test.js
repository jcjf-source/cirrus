import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import '../js/audio.js';
import * as D from '../js/data.js';
import { Campaign } from '../js/campaign.js';
import { decode, newAccount } from '../js/saves.js';
import { voyage } from '../js/atlas.js';
import { pathId, pickPath } from '../js/paths.js';
import { wearSet } from '../js/set_book.js';
import { setRank } from '../js/set_effects.js';
import { pathSet, PATH_SETS, wornCount } from '../js/set_catalogue.js';
import { huntReward, huntSite, pieceKey } from '../js/set_hunts.js';
import { protectedItem } from '../js/inventory.js';
import { reserveDrop, withHold } from '../js/hold.js';
import { applyBuild, rememberBuild } from '../js/loadouts.js';
import { changePin, huntList, pinnedLoot } from '../js/hunts.js';
import { lootRoute, pinProgress } from '../js/loot_pin.js';
import { pickupLabel } from '../js/discovery.js';
import { startReport } from '../js/combat_report.js';

// Only the renderer needs a canvas. Exercise real pickups and clear payouts.
const context = new Proxy({}, { get(_, key) {
  return key === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8Array(w * h * 4) }) : () => context;
} });
const prior = globalThis.document;
globalThis.document = { createElement: () => ({ getContext: () => context }) };
const { Loot } = await import('../js/loot.js');
if (prior) globalThis.document = prior;
else delete globalThis.document;
afterEach(() => D.selectClass());

const roll = p => D.makeItem(15, 2, null, null, p);
const inventory = s => [...Object.values(s.gear), ...s.bag, ...s.parcel];
const mate = set => PATH_SETS.find(other => other.path === set.path && other !== set);
function stock(hero, pieces) {
  return pieces.map((p, i) => {
    const it = roll(p);
    it.fresh = 1;
    (i % 2 ? hero.bag : hero.parcel).push(it);
    return { it, place: i % 2 ? 'bag' : 'hold' };
  });
}

test('Wear owned swaps the chosen copies through a full bag and hold in both directions of all nine hybrids', () => {
  for (const set of PATH_SETS) {
    const account = newAccount(set), s = account.heroes[0], partner = mate(set);
    D.selectClass(s);
    pickPath(s, set.path);
    for (const slot of Object.keys(D.SLOTS)) s.gear[slot] = D.makeItem(3, 0, slot);
    const a = stock(s, set.pieces), b = stock(s, partner.pieces);
    const overlap = b.find(row => a.some(r => r.it.slot === row.it.slot));
    const rest = b.filter(row => row !== overlap);
    while (s.bag.length < D.BAG_SIZE) s.bag.push(D.makeItem(1, 0, 'ring'));
    const all = new Set(inventory(s)), before = { ...s.gear };
    assert.ok(wearSet(s, set, a));
    assert.ok(wearSet(s, partner, rest));
    for (const { it, place } of [...a, ...rest]) {
      assert.equal(s.gear[it.slot], it);
      assert.ok(!it.fresh && protectedItem(s, it));
      assert.ok((place === 'bag' ? s.bag : s.parcel).includes(before[it.slot]));
    }
    assert.equal(s.bag.length, D.BAG_SIZE);
    assert.equal(pathId(s), set.path);
    assert.equal(D.heroLook(s.gear).set, set.id);
    const counts = hero => [wornCount(hero.gear, set), wornCount(hero.gear, partner)];
    assert.deepEqual(counts(s), [4, 3]);
    assert.ok(rememberBuild(s, 0, 'Four and three'));
    assert.ok(wearSet(s, partner, [overlap, ...rest.map(({ it }) => ({ it, place: 'worn' }))]));
    assert.deepEqual(counts(s), [3, 4]);
    assert.equal(D.heroLook(s.gear).set, partner.id);
    const after = inventory(s);
    assert.equal(after.length, all.size);
    assert.equal(new Set(after).size, all.size);
    assert.ok(after.every(it => all.has(it)));
    const loaded = decode(JSON.stringify(account)).heroes[0];
    assert.deepEqual(counts(loaded), [3, 4]);
    assert.ok(applyBuild(loaded, account.chart, 0).change);
    assert.deepEqual(counts(loaded), [4, 3]);
    assert.deepEqual(loaded.gear, Object.fromEntries([...a, ...rest].map(({ it }) => [it.slot, it])));
  }
});

test('a stale review rejects the entire change, while distinct rolls sharing a legacy id remain selectable', () => {
  const set = pathSet('foxfire'), s = newAccount(set).heroes[0];
  D.selectClass(s);
  const rows = stock(s, set.pieces), last = rows.at(-1);
  const copy = structuredClone(last.it);
  copy.locked = true;
  s.parcel.push(copy);
  const before = structuredClone(s);
  assert.equal(wearSet(s, set, [...rows.slice(0, 3), { it: copy, place: 'bag' }]), false);
  assert.equal(wearSet(s, set, [...rows, { it: copy, place: 'hold' }]), false);
  assert.equal(wearSet(s, set, [...rows.slice(0, 3), structuredClone(last)]), false);
  assert.equal(wearSet(s, mate(set), rows), false);
  assert.equal(wearSet(s, set, []), false);
  assert.deepEqual(s, before);
  assert.ok(wearSet(s, set, [...rows.slice(0, 3), { it: copy, place: 'hold' }]));
  assert.equal(s.gear[copy.slot], copy);
  assert.ok(copy.locked && s.bag.includes(last.it));
  assert.equal(pathId(s), 'gaoler');
  const rank = () => setRank({ s, st: D.statsOf(s.gear, s.talents, s.lvl, s) }, set.id);
  assert.equal(rank(), 0);
  pickPath(s, set.path);
  assert.equal(rank(), 4);
});

class Run extends Campaign(Loot(class {})) {
  loot = [];
  p = { dead: false };
  messages = [];
  ui = { got: (...args) => this.messages.push(pickupLabel(...args)), toast: msg => this.messages.push(msg) };
  constructor(set) {
    super();
    this.account = newAccount(set);
    this.s = this.account.heroes[0];
    D.selectClass(this.s);
    pickPath(this.s, set.path);
  }
  save() { this.saved = JSON.stringify(withHold(this.account, this.s)); }
  gearChanged() { this.save(); }
  after(_, fn) { fn(); }
}

test('pin changes replace the old prize and the route follows the hero to the second realm', () => {
  for (const set of PATH_SETS) {
    const g = new Run(set), { s } = g, partner = mate(set), piece = partner.pieces[1];
    const pin = key => {
      changePin(g, key);
      assert.equal(decode(g.saved).heroes[0].lootPin, s.lootPin);
      return lootRoute(g.conquest, s.lootPin, s);
    };
    const whole = pin('path/' + set.id);
    assert.ok(pinnedLoot(g, whole).includes(set.name));
    assert.equal(huntReward(s, whole.source).name, set.pieces[0].name);
    const one = pin('piece/' + pieceKey(piece));
    assert.equal(pinProgress(s, one).title, piece.name);
    assert.ok(pinnedLoot(g, one).includes('Guaranteed every clear'));
    assert.equal(huntReward(s, one.source).set, partner.id);
    assert.ok(huntList(g, { kind: 'set', set: partner.id }).includes('Unpin ' + piece.name));
    g.conquest.opened.push('orchards');
    s.realm = 'orchards';
    const route = lootRoute(g.conquest, one.key, s);
    assert.equal(route.source, huntSite(partner, piece, 'orchards'));
    assert.equal(route.next.realm, 'orchards');
    assert.equal(huntReward(s, route.source).name, piece.name);
    s.realm = 'shelf';
    assert.equal(pin(one.key), null);
    assert.equal(huntReward(s, one.source), undefined);
  }
});

test('a fourth untracked drop in bag, worn or delivered to the hold retires a whole-set pin, never a repeat hunt', () => {
  const set = pathSet('belfry');
  for (const place of ['bag', 'worn', 'hold', 'repeat']) {
    const g = new Run(set), { s } = g;
    const piece = set.pieces.find(p => p.slot === (place === 'worn' ? 'helm' : 'sword'));
    stock(s, set.pieces.filter(p => p !== piece));
    const exact = 'piece/' + pieceKey(piece);
    changePin(g, place === 'repeat' ? exact : 'path/' + set.id);
    startReport(g);
    const it = roll(piece);
    g.report.spoils.note(it);
    assert.ok(reserveDrop(s, it));
    if (place === 'hold') g.bankDrops();
    else assert.ok(g.take(it));
    assert.equal(s.lootPin, place === 'repeat' ? exact : undefined);
    assert.equal(decode(g.saved).heroes[0].lootPin, s.lootPin);
    const [row] = g.report.spoils.rows(s, [], true);
    assert.equal(row.place, place === 'repeat' ? 'bag' : place);
    assert.equal(row.item, it);
    if (place !== 'hold') assert.ok(g.messages.some(m => m.includes(set.name)));
    assert.ok(!g.sifts(it));
  }
});

test('the last guaranteed piece gives one completion toast and one visible reward, including a full bag', () => {
  const set = pathSet('sunkeep');
  for (const full of [false, true]) {
    const g = new Run(set), { s } = g;
    const [piece, ...others] = set.pieces;
    stock(s, others);
    if (full) while (s.bag.length < D.BAG_SIZE) s.bag.push(D.makeItem(1, 0, 'ring'));
    changePin(g, 'path/' + set.id);
    g.conquest.records['shelf.arrival'] = 1;
    const node = huntSite(set, piece, 'shelf');
    Object.assign(s, voyage(g.conquest, s, node, 0, false, 1), { first: false });
    startReport(g);
    g.onClear();
    g.onClear();
    assert.equal(s.lootPin, undefined);
    assert.equal(g.messages.filter(m => m === 'Set complete · ' + set.name).length, 1);
    const rewards = g.report.rewards.filter(r => r.name === piece.name);
    assert.equal(rewards.length, 1);
    assert.equal(rewards[0].hold, full);
    const hero = decode(g.saved).heroes[0];
    assert.equal(D.missingSetPieces(hero, set).length, 0);
    assert.equal(inventory(hero).filter(it => it.set === set.id).length, 4);
  }
});
