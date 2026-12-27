import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NODES, REGIONS } from '../js/atlas.js';
import { SIGNATURES, SIGNATURE_LIMIT, signatureOdds, winSignature, REGIONAL, prefer, mythicFor } from '../js/spoils.js';
import { signatureDamage, signatureHit, signatureKill, signatureFire, signatureLand, signatureBuffs } from '../js/signature_powers.js';
import { BASES, MYTHICS, SLOTS, affixPool, makeItem, makeSignature, statsOf, itemLines, canImprint, raiseItem, rerollAffix } from '../js/items.js';
import { decode, newAccount } from '../js/saves.js';

const courts = [...REGIONS.shelf, ...REGIONS.orchards].filter((n) => n.boss);
const miss = () => 0.99, hit = () => 0;
test('each real court has one unique signature on a supported base with its own regional mythic', () => {
  assert.deepEqual(Object.keys(SIGNATURES).sort(), courts.map((n) => n.boss).sort());
  assert.equal(new Set(Object.values(SIGNATURES).map((v) => v.name)).size, 10);
  for (const n of courts) {
    const cfg = SIGNATURES[n.boss], it = makeSignature(7, n.boss);
    assert.ok(BASES[cfg.slot][cfg.base]);
    assert.ok(REGIONAL[n.realm].mythics.includes(cfg.myth));
    assert.equal(it.rarity, 2);
    assert.equal(it.name, cfg.name);
    assert.equal(it.signature, n.boss);
    assert.equal(canImprint(it), false);
    assert.equal(Object.keys(it.st).length, 3);
    rerollAffix(it, Object.keys(it.st)[1]);
    raiseItem(it, 17);
    const stats = statsOf({ [it.slot]: it }, {}, 9);
    assert.ok(stats.signature[n.boss] && Number.isFinite(stats.worth));
    assert.equal(itemLines(it).find((l) => l.kind === 'signature').text, cfg.text);
    assert.equal(Object.keys(it.st).length, 3);
  }
});

test('Carry protects the fifth clear of each boss independently and never spends progress on Relight', () => {
  const a = NODES['shelf.a'], b = NODES['shelf.b'];
  const hero = { boss: a.boss, sun: 'carry' };
  assert.deepEqual(signatureOdds(hero, a.boss), { left: 5, chance: 0.2 });
  assert.equal(winSignature(hero, NODES['shelf.arrival'], hit), false);
  assert.equal(winSignature(hero, b, hit), false);
  assert.ok(!hero.misses);
  for (let i = 1; i < SIGNATURE_LIMIT; i++) {
    assert.equal(winSignature(hero, a, miss), false);
    assert.equal(signatureOdds(hero, a.boss).left, SIGNATURE_LIMIT - i);
    assert.equal(signatureOdds(hero, b.boss).left, SIGNATURE_LIMIT);
  }
  hero.sun = 'relight';
  assert.equal(winSignature(hero, a, hit), false);
  assert.deepEqual(signatureOdds(hero, a.boss), { left: 1, chance: 1 });
  hero.sun = 'carry';
  assert.ok(winSignature(hero, a, miss));
  assert.equal(signatureOdds(hero, a.boss).left, SIGNATURE_LIMIT);
  assert.ok(winSignature(hero, a, hit));
  assert.equal(winSignature({ boss: 'lamp', sun: 'carry' }, NODES['lamps.ruler'], hit), false);
});

test('regional draws respect level gates, unique legal affixes and the full catalogue', () => {
  assert.deepEqual(Object.values(REGIONAL).flatMap((p) => p.mythics).sort(), MYTHICS.map((m) => m.id).sort());
  assert.equal(prefer([1, 2], [2], hit), 2);
  assert.equal(prefer([1, 2], [3], hit), 1);
  assert.equal(prefer([1, 2], [1], miss), 2);
  for (const slot of Object.keys(SLOTS)) {
    assert.deepEqual(Object.values(REGIONAL).flatMap((p) => p.bases[slot]).sort(), BASES[slot].map((_, i) => i));
    for (const region of Object.values(REGIONAL)) {
      assert.ok(affixPool(slot).some((k) => region.affixes.includes(k)), slot);
      for (const il of [1, 4, 7, 11]) {
        const it = makeItem(il, 2, slot, null, null, region);
        assert.ok((BASES[slot][it.base].min || 1) <= il);
        assert.ok(Object.keys(it.st).length >= 3 && Object.keys(it.st).every(k => affixPool(slot).includes(k)));
      }
    }
  }
});

test('targeted mythics preserve slot requests and can still find the last unseen power outside the local pool', () => {
  for (const node of courts) {
    const region = REGIONAL[node.realm], own = new Set(MYTHICS.map(m => m.id));
    assert.equal(mythicFor(MYTHICS, own, null, region, node.boss, hit).id, SIGNATURES[node.boss].myth);
    for (const slot of Object.keys(SLOTS)) assert.equal(mythicFor(MYTHICS, own, slot, region, node.boss, hit).slot, slot);
    const last = MYTHICS.find(m => !region.mythics.includes(m.id));
    own.delete(last.id);
    assert.equal(mythicFor(MYTHICS, own, null, region, null, hit).id, last.id);
  }
});

test('the old crew keeps its loot under Orchard daylight and new drops and streaks reload safely', () => {
  const raw = readFileSync(new URL('./playtest-v2.json', import.meta.url), 'utf8');
  const expected = JSON.parse(raw);
  assert.equal(expected.heroes[0].pal, 'dawn');
  expected.heroes[0].pal = 'porcelain';
  assert.deepEqual(decode(raw), expected);
  const a = newAccount(), h = a.heroes[0];
  h.misses = { pascal: 4, doves: 1 };
  h.bag = courts.map(n => makeSignature(4, n.boss));
  h.bag[0].locked = true;
  h.parcel.push(h.bag.pop());
  assert.deepEqual(decode(JSON.stringify(a)), a);
  for (const bad of [{ unknown: 1 }, { guest: 5 }, { pascal: -1 }, { widow: 2.5 }, null]) {
    assert.throws(() => decode(JSON.stringify({ ...a, heroes: [{ ...h, misses: bad }] })));
  }
  for (const invalid of [{ signature: 'wick' }, { signature: 'doves' }, { locked: 1 }, { myth: 'wing' }, { set: 'storm' }, { rarity: 3 }]) {
    assert.throws(() => decode(JSON.stringify({ ...a, heroes: [{ ...h, bag: [{ ...h.bag[0], ...invalid }] }] })));
  }
});

test('signature perks require their trigger and obey resource, time and proc limits', () => {
  const sig = {}, g = {
    p: { hp: 22, um: 40, roar: 0, cds: { roar: 1, night: 6, leap: 5 } },
    st: { life: 100, signature: sig }, time: 1, pw: { near: 2 },
    heal(n) { this.p.hp += n; },
    near(x, z, r, visit) { assert.equal(r, 8); for (let i = 0; i < 9; i++) visit({}); },
    bleed() { this.bled = (this.bled || 0) + 1; },
    after(t, fn) { assert.equal(t, 0.6); fn(); },
    harm(e, n) { e.hp -= n; },
  };
  const target = { hp: 100, bleed: 1 };
  signatureLand(g);
  signatureHit(g, target, 100, { sw: 1.75 });
  assert.equal(target.hp, 100);
  assert.equal(g.p.hp, 22);
  for (const boss of Object.keys(SIGNATURES)) sig[boss] = 1;
  assert.equal(signatureDamage(g, target, { src: 'whirl' }), 1);
  g.pw.near = 3;
  assert.equal(signatureDamage(g, target, { src: 'whirl' }), 1.3);
  g.pw.silk = 4;
  assert.equal(signatureDamage(g, target, { src: 'whirl' }), 1.3 * 1.4);
  signatureLand(g);
  signatureLand(g);
  assert.equal(g.p.hp, 32);
  assert.equal(signatureDamage(g, target, { src: 'fissure' }), 1.35);
  assert.equal(signatureDamage(g, target, { sw: 1 }), 1);
  assert.equal(signatureDamage(g, target, { sw: 1.75 }), 1.45);
  for (const o of [{ sw: 1 }, { sw: 1.75, proc: 1 }, { sw: 1.75, dot: 1 }, { sw: 1.75 }]) signatureHit(g, target, 100, o);
  assert.equal(target.hp, 55);
  signatureFire(g, { id: 'attack', gleam: true });
  assert.deepEqual(g.p.cds, { roar: 0, night: 4, leap: 5 });
  signatureFire(g, { id: 'roar' });
  assert.equal(g.bled, 9);
  assert.equal(g.p.um, 65);
  signatureKill(g);
  assert.equal(g.p.um, 65);
  g.p.roar = 2;
  signatureKill(g);
  signatureKill(g);
  assert.equal(g.p.um, 71);
  assert.equal(g.p.hp, 34);
  const buffs = [];
  g.pw.shade = 2;
  signatureBuffs(g, buffs);
  assert.deepEqual(buffs.map(b => b.id).sort(), ['doves', 'parasol', 'pascal', 'pippin', 'widow']);
  g.time = 4;
  assert.equal(signatureDamage(g, target, { src: 'whirl' }), 1.3);
  assert.equal(signatureDamage(g, target, { src: 'fissure' }), 1);
  g.time = 9;
  signatureLand(g);
  assert.equal(g.p.hp, 44);
});
