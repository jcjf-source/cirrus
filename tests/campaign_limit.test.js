import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NODES, TRIALS, DESCENT, gate, nextNode, voyage, record, openRealm, realmsFor, playableVoyage,
  availableBoss, inCampaign, campaignComplete,
} from '../js/atlas.js';
import { BOSSES } from '../js/bosses.js';
import { decode, newAccount, fresh, dockForCampaign, withParkedVoyage, mergeAccount } from '../js/saves.js';
import { practiceCrew } from '../js/practice.js';
import { TROPHIES } from '../js/trophies.js';
import { sourcesFor } from '../js/trophy_list.js';
import { patronFor } from '../js/campaign.js';

test('Florimond ends the player campaign without closing side paths or rematches', () => {
  const { chart: c, heroes: [hero] } = newAccount();
  assert.deepEqual(realmsFor(c).map(r => r.id), ['shelf', 'orchards']);
  assert.equal(openRealm(c, 'orchards'), false);
  assert.equal(dockForCampaign(c, hero), null);
  const clear = (n) => {
    const v = voyage(c, hero, n, 0, false);
    assert.ok(v, n.id);
    Object.assign(hero, v, { first: false });
    assert.ok(record(c, hero).first);
  };
  for (const realm of ['shelf', 'orchards']) {
    assert.equal(openRealm(c, realm), true);
    for (const key of ['arrival', 'west', 'watch', 'a', 'gate', 'ruler']) {
      assert.equal(campaignComplete(c), false);
      clear(NODES[realm + '.' + key]);
    }
    const next = nextNode(c, realm);
    assert.equal(next.realm, 'orchards');
    assert.equal(gate(c, next), '');
  }
  assert.equal(campaignComplete(c), true);
  assert.equal(openRealm(c, 'lamps'), false);
  assert.equal(nextNode(c, 'lamps').realm, 'orchards');
  for (const realm of ['shelf', 'orchards']) {
    for (const key of ['east', 'tide', 'b', 'hunt', 'clue', 'secret']) clear(NODES[realm + '.' + key]);
    const n = nextNode(c, realm);
    assert.equal(n.id, realm + '.ruler');
    assert.equal(voyage(c, hero, n, 1, true).length, 0);
  }
  assert.equal(Object.keys(c.records).length, 24);
  assert.equal(Object.keys(BOSSES).filter(id => availableBoss(c, id)).length, 10);
  assert.equal(patronFor(c, 'stag'), 'stag');
  assert.equal(patronFor(c, 'lamp'), 'stolen');
});

test('imports, even full Practice records, cannot expose later sites, trials, rewards or trophy links', () => {
  const { account: prototype } = practiceCrew('collector');
  assert.equal(prototype.heroes[0].realm, 'shelf');
  assert.equal(realmsFor(prototype.chart).length, 12);
  prototype.chart.opened = realmsFor(prototype.chart).map(r => r.id);
  const { chart: c, heroes, active } = mergeAccount(newAccount(), decode(JSON.stringify(prototype)));
  const hero = heroes[active], before = structuredClone(c);
  for (const realm of prototype.chart.opened.slice(2)) assert.equal(openRealm(c, realm), false);
  for (const n of Object.values(NODES)) {
    const allowed = !TRIALS.includes(n) && ['shelf', 'orchards'].includes(n.realm);
    assert.equal(inCampaign(c, n), allowed, n.id);
    assert.equal(!gate(c, n), allowed, n.id);
    assert.equal(!!voyage(c, hero, n, 0, true), allowed, n.id);
    const v = voyage(prototype.chart, hero, n, 0, false);
    assert.equal(playableVoyage(c, v), allowed, n.id);
    if (!allowed) assert.equal(record(c, { ...hero, ...v, tier: 44 }), null);
    if (n.boss && n !== DESCENT) {
      const { slot, base } = TROPHIES[n.boss];
      assert.equal(sourcesFor(slot, base, c).includes(n), allowed, n.id);
    }
  }
  assert.deepEqual(c, before);
  assert.equal(campaignComplete(prototype.chart), false);
  assert.equal(patronFor(prototype.chart, 'lamp'), 'lamp');
});

test('out-of-scope voyages dock safely and survive autosave, crew switching and export', () => {
  const { account } = practiceCrew('lamp');
  for (const n of [NODES['lamps.arrival'], DESCENT, ...TRIALS]) {
    const v = voyage(account.chart, account.heroes[0], n, 0, true);
    const imported = decode(JSON.stringify(account)), hero = imported.heroes[0];
    Object.assign(hero, v, { first: false, isle: 'Old voyage', trophyLost: true, depth: 6, times: { 3: 114 } });
    imported.heroes.push(fresh());
    const old = structuredClone(imported);
    const parked = dockForCampaign(imported.chart, hero);
    assert.ok(parked);
    assert.equal(hero.node, 'orchards.ruler');
    assert.equal(hero.finished, true);
    assert.equal(playableVoyage(imported.chart, hero), true);
    assert.deepEqual(decode(JSON.stringify(withParkedVoyage(imported, hero, parked))), old);
    hero.shards += 9;
    old.heroes[0].shards += 9;
    imported.active = old.active = 1;
    assert.deepEqual(decode(JSON.stringify(withParkedVoyage(imported, hero, parked))), old);
    assert.equal(withParkedVoyage(imported, hero, null).heroes[0].node, 'orchards.ruler');
  }
});

test('a legacy Shelf arrival keeps an in-scope boss and parks a later boss', () => {
  for (const boss of ['pascal', 'lamp']) {
    const { chart, heroes: [hero] } = decode(JSON.stringify({ ...fresh(), first: false, v: 1, realm: 0, boss }));
    assert.equal(playableVoyage(chart, hero), boss === 'pascal');
    const parked = dockForCampaign(chart, hero);
    assert.equal(!!parked, boss === 'lamp');
    assert.equal(hero.boss, parked ? null : 'pascal');
    assert.equal(hero.node, 'shelf.arrival');
    assert.equal(playableVoyage(chart, hero), true);
  }
});
