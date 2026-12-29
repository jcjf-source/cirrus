import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import {
  REALM_SETS, BASES, MYTHICS, STAT, makeItem, makeTrophy, itemLevel, itemLines, canImprint, canReroll, rerollAffix,
  raiseItem, heroLook, swordLook, baseName, statsOf,
} from '../js/items.js';
import { NODES, REGIONS, TRIALS, DESCENT, threatLevel, voyage, record } from '../js/atlas.js';
import { REALMS, OMENS, scaleHp, scaleDmg } from '../js/realms.js';
import { TROPHIES, TROPHY_MODS, trophyTarget, trophyStats, validTrophy } from '../js/trophies.js';
import { newAccount, decode } from '../js/saves.js';
import { practiceCrew, practiceKit } from '../js/practice.js';
import { sourcesFor } from '../js/trophy_list.js';
import { fittings } from '../js/wardrobe.js';
import { ARMOUR, REGALIA } from '../js/regalia.js';
import { hasMythArt, itemArt } from '../js/icons.js';

const courts = Object.values(NODES).filter((n) => n.boss && n !== DESCENT);

test('each mythic has a distinct painting and unknown powers keep their base', () => {
  const paths = new Set();
  for (const m of MYTHICS) {
    const own = 'art/ui/item-' + m.slot + '-' + m.id + '.webp';
    assert.ok(hasMythArt(m.slot, m.id), m.name);
    assert.ok(itemArt(m.slot, m.base, m.id).includes(own), m.name);
    assert.equal(itemArt(m.slot, m.base, 'unknown'), itemArt(m.slot, m.base));
    assert.equal(readFileSync(new URL('../' + own, import.meta.url)).toString('ascii', 8, 12), 'WEBP');
    paths.add(own);
  }
  assert.equal(paths.size, MYTHICS.length);
});
const nearly = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + ' != ' + b);

test('realm threat raises enemy stats and gear without granting tiers, records or Descent skips', () => {
  const { account: { chart, heroes: [hero] } } = practiceCrew('');
  hero.best = 0;
  let previous = -1;
  for (const [i, realm] of REALMS.entries()) {
    const node = NODES[realm.id + '.arrival'], threat = threatLevel(node, 0);
    assert.equal(threat, i);
    if (i) {
      assert.ok(scaleHp(threat) > scaleHp(previous) && scaleDmg(threat) > scaleDmg(previous));
      assert.ok(itemLevel(threat, 10) > itemLevel(previous, 10));
    }
    previous = threat;
    for (const n of REGIONS[realm.id]) {
      const base = ['gate','ruler','hunt','secret'].includes(n.key) ? i + 1 : i;
      assert.equal(threatLevel(n, 3), base + 3);
      assert.equal(voyage(chart, hero, n, 90, false).tier, 0);
    }
  }
  assert.ok(TRIALS.every((n, i) => threatLevel(n, 0) >= (i < 3 ? 4 : REALMS.length)));
  Object.assign(hero, voyage(chart, hero, NODES['unsetting.ruler'], 50, false));
  record(chart, hero);
  assert.equal(chart.records[hero.node], 1);
  assert.equal(hero.best, 1);
  const depth = voyage(chart, hero, DESCENT, 90, true);
  assert.equal(depth.tier, 0);
  assert.equal(threatLevel(DESCENT, depth.tier), 3);
  assert.equal(trophyTarget(depth), undefined);
  practiceKit(hero, 'rare');
  for (const it of Object.values(hero.gear)) assert.equal(it.il, itemLevel(threatLevel(NODES[hero.node], 0), hero.lvl));
});

test('each Relit boss offers a distinct extra omen and an exact target, covering all 36 bases', () => {
  const { account: { chart, heroes: [hero] } } = practiceCrew('');
  const bases = new Set();
  assert.equal(courts.length, 66);
  assert.equal(Object.keys(TROPHIES).length, courts.length);
  for (const n of courts) {
    const target = TROPHIES[n.boss], mod = TROPHY_MODS[target.omen];
    const v = voyage(chart, hero, n, 2, true);
    assert.deepEqual(v.omens, [...n.omens, target.omen]);
    assert.ok(!n.omens.includes(target.omen) && OMENS.some((o) => o.id === target.omen));
    assert.equal(trophyTarget(v), target);
    const sources = sourcesFor(target.slot, target.base, chart);
    assert.ok(sources.includes(n) && !sources.includes(DESCENT));
    assert.equal(trophyTarget({ ...v, finished: true }), undefined);
    assert.equal(trophyTarget({ ...v, omens: n.omens }), undefined);
    assert.equal(trophyTarget(voyage(chart, hero, n, 2, false)), undefined);
    assert.ok(STAT[mod.stat][1] && STAT[mod.cost][1]);
    assert.ok(mod.min > 0 && mod.max > mod.min && mod.loss > 0);
    bases.add(baseName(target));
  }
  assert.equal(bases.size, 36);
  for (const base of Object.values(BASES).flat()) assert.ok(bases.has(base.name));
  for (const n of Object.values(NODES).filter((n) => !n.boss)) {
    assert.equal(trophyTarget(voyage(chart, hero, n, 0, true)), undefined);
  }
});

test('trophies use ordinary gear math, three mutable affixes and one fixed trade-off', () => {
  const a = newAccount(), hero = a.heroes[0];
  for (const { boss } of courts) {
    const it = makeTrophy(7, boss), { slot, base, omen } = TROPHIES[boss], m = TROPHY_MODS[omen];
    assert.equal(it.slot, slot);
    assert.equal(it.base, base);
    assert.equal(it.rarity, 2);
    assert.ok(!it.set && !it.myth && validTrophy(it) && canImprint(it));
    assert.ok(Object.keys(it.st).length === 3 && Object.keys(it.st).every((k) => canReroll(it, k)));
    const trade = trophyStats(it);
    assert.equal(trade[m.cost], -m.loss / 100);
    assert.equal(trade[m.stat], it.trophy.roll / 100);
    const lines = itemLines(it).filter((l) => l.kind === 'trophy');
    assert.equal(lines.length, 2);
    assert.deepEqual(lines[0].range, [m.min, m.max]);
    assert.equal(lines[1].v, trade[m.cost]);
    const plain = { ...it, trophy: undefined };
    const a = statsOf({ [slot]: plain }, {}, 8), b = statsOf({ [slot]: it }, {}, 8);
    for (const key of [m.stat, m.cost]) {
      nearly(b[key] - a[key], trade[key]);
      if (key === 'lifep') assert.ok(Math.sign(b.life - a.life) === Math.sign(trade[key]));
    }
    assert.equal(baseName(plain), baseName(it));
    rerollAffix(it, Object.keys(it.st)[0]);
    it.temper = 4;
    it.myth = MYTHICS.find((q) => q.slot === slot).id;
    raiseItem(it, 17);
    assert.deepEqual(trophyStats(it), trade);
    assert.ok(validTrophy(it));
    hero.parcel.push(it);
  }
  hero.trophyLost = true;
  assert.deepEqual(decode(JSON.stringify(a)), a);
});

test('a malformed trophy cannot forge another base, bypass its limits or become a set', () => {
  for (const altered of [{ trophy: null }, { trophy: { boss: 'unknown', roll: 32 } },
    { trophy: { boss: 'pascal', roll: 390 } }, { trophy: { boss: 'pascal', roll: 32.5 } },
    { trophy: { boss: 'pascal', roll: -2 } }, { rarity: 3 }, { set: 'condemned' }, { base: 1 }]) {
    const a = newAccount();
    a.heroes[0].bag.push({ ...makeTrophy(4, 'pascal'), ...altered });
    assert.throws(() => decode(JSON.stringify(a)));
  }
  const a = newAccount();
  a.heroes[0].trophyLost = 'yes';
  assert.throws(() => decode(JSON.stringify(a)));
  assert.deepEqual(decode(JSON.stringify(newAccount())).heroes[0].gear.sword.base, 0);
});

test('every painted set fits independently and all four can be worn at once', async () => {
  const samples = {};
  for (const { id } of REALM_SETS) {
    const kit = samples[id] = fittings({}, { set: id });
    const look = heroLook(kit);
    const { default: mesh } = await import('../js/mesh/' + id + '.js');
    assert.ok(existsSync(new URL('../art/gear/' + id + '.webp', import.meta.url)));
    for (const [slot, index] of Object.entries(REGALIA[id].pieces)) {
      assert.equal(look[slot], index);
      assert.equal(heroLook({ [slot]: kit[slot] })[slot], index);
      assert.equal(heroLook({ [slot]: { ...kit[slot], rarity: 3 } })[slot], 2);
      const part = mesh[slot + index];
      assert.ok(part?.main?.t2 && part.low?.t2, id + ' ' + slot);
    }
  }
  const { condemned, storm, vigil, butcher } = samples;
  assert.deepEqual(heroLook({ helm: condemned.helm, chest: vigil.chest, gloves: storm.gloves, boots: butcher.boots }),
    { helm: 3, chest: 5, gloves: 4, boots: 6 });
  assert.deepEqual(heroLook({ helm: vigil.helm, chest: condemned.chest, gloves: butcher.gloves, boots: storm.boots }),
    { helm: 5, chest: 3, gloves: 6, boots: 4 });
});

test('fixed silhouettes, icons and full-set colours work without changing the source gear', () => {
  assert.equal(REALM_SETS.length, 4);
  assert.deepEqual(Object.keys(REGALIA).sort(), REALM_SETS.map((s) => s.id).sort());
  const worn = newAccount().heroes[0].gear, original = structuredClone(worn);
  const hasIcon = (slot, base, myth, set) => {
    const path = itemArt(slot, base, myth, set).match(/src="([^"]+)"/)[1];
    assert.ok(existsSync(new URL('../' + path, import.meta.url)), path);
    return path;
  };
  for (const [slot, list] of Object.entries(BASES)) {
    for (let base = 0; base < list.length; base++) {
      const path = hasIcon(slot, base);
      if (slot === 'sword') {
        const kit = fittings(worn, { sword: base });
        assert.equal(kit.sword.base, base);
        const shape = swordLook(kit.sword);
        assert.equal(shape, base);
        const own = 'art/ui/item-' + (list[base].icon ?? 'sword-' + base) + '.webp';
        assert.equal(path, existsSync(new URL('../' + own, import.meta.url)) ? own : 'art/ui/item-sword-' + (list[base].look ?? base) + '.webp');
      }
    }
  }
  for (const set of REALM_SETS) {
    for (const { slot, base } of set.pieces) {
      const own = 'art/ui/item-' + set.id + '-' + slot + '.webp';
      assert.equal(hasIcon(slot, base, null, set.id), existsSync(new URL('../' + own, import.meta.url)) ? own : hasIcon(slot, base));
    }
    const sample = fittings(worn, { set: set.id });
    const look = heroLook(sample);
    assert.equal(look.set, set.id);
    if (set.id === 'storm') {
      assert.deepEqual([look.gloves, look.boots], [4, 4]);
      const mixed = { ...sample, chest: { slot: 'chest', set: 'condemned' } };
      assert.deepEqual(heroLook(mixed), { ...look, chest: 3 });
    }
    if (set.id === 'condemned') {
      assert.equal(swordLook(sample.sword), 6);
      assert.equal(swordLook({ base: sample.sword.base }), 0);
      assert.deepEqual([look.helm, look.chest, look.boots], [3, 3, 3]);
    }
    for (const slot of Object.keys(REGALIA[set.id].pieces)) {
      assert.equal(look[slot], REGALIA[set.id].pieces[slot]);
      assert.ok(ARMOUR[look[slot]]);
    }
    const kit = {};
    for (const p of set.pieces) {
      assert.equal(heroLook(kit).set, undefined);
      kit[p.slot] = makeItem(3, 2, null, null, p);
    }
    assert.equal(heroLook(kit).set, set.id);
    for (const p of set.pieces) {
      const partial = { ...kit };
      delete partial[p.slot];
      assert.equal(heroLook(partial).set, undefined);
      assert.equal(heroLook(fittings(partial, { item: kit[p.slot] })).set, set.id);
      assert.equal(fittings(partial, { item: kit[p.slot], compare: true }), partial);
    }
  }
  assert.deepEqual(worn, original);
});
