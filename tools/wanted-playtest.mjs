// Run with a new Practice island open. Exercise the game's drop, beam,
// pickup and save paths on a private hero without changing the live crew.
import { newAccount, decode } from '../js/saves.js';
import { BAG_SIZE, makeItem, affixRange, scrapValue, referenceRare } from '../js/items.js';
import { withHold, onIsland, islandItems } from '../js/hold.js';
import { matchesRoll } from '../js/wanted.js';

export function wantedPlaytest() {
  const game = window.cirrus?.game;
  if (!game?.dev || game.mode !== 'play' || game.leaving || game.testing) throw Error('Start a fresh Practice island first.');
  const check = (ok, why) => { if (!ok) throw Error(why); };
  const crew = newAccount({ practice: true }), s = crew.heroes[0], receipts = [];
  const reload = () => decode(JSON.stringify(withHold(crew, s))).heroes[0];
  const g = Object.assign(Object.create(game), {
    account: crew, s, paused: true, testing: true, cine: null, report: { result: 'clear' }, foes: [], loot: [],
    p: { ...game.p, dead: false }, st: null, lg: null, scene: new game.scene.constructor(),
    fx: { lootBeam: (...args) => game.fx.lootBeam(...args), ring() {}, burst() {} },
    save() { reload(); return true; },
    ui: { got(it, bare, stowed) { receipts.push({ it, bare, stowed }); }, toast() {}, dismissToast() {} },
  });
  const rule = { stats: ['crit', 'aspd'], needed: 2, slot: 'sword', minimum: 100, rarity: 2 };
  function blade(match = true) {
    const it = referenceRare(2, 'sword', null, ['crit', 'aspd', 'inc']);
    for (const k of rule.stats) it.st[k] = affixRange(k, it.il)[+match];
    return it;
  }
  function drop(it) {
    g.toss(it, g.p.x, g.p.z);
    const l = g.loot.at(-1);
    l.down = 1;
    l.t = 2;
    g.landed(l);
    return l;
  }
  function collect(l) {
    l.x = g.p.x + 0.2;
    l.z = g.p.z;
    g.updateLoot(1 / 60);
  }
  s.gear.sword = referenceRare(25, 'sword', null, ['crit', 'aspd', 'inc']);
  s.sift = 3;
  s.finished = true;
  const start = s.shards;
  g.stats();
  try {
    const first = blade(), l = drop(first), beam = l.g.userData.beam;
    check(l.sift && !beam.visible, 'weak drop started visible');
    l.pull = 1;
    l.x += 1;
    l.z += 1;
    check(!g.setWanted({ ...rule, slot: 'helm' }) && !s.wanted && l.sift, 'bad rule changed loot');
    check(g.setWanted(rule) && matchesRoll(s.wanted, first), 'rule did not apply');
    check(!l.sift && !l.pull && beam.visible && beam.x === l.x && beam.z === l.z, 'beam or position not restored');
    check(onIsland(s, first) && !islandItems(g).length && reload().parcel[0]?.id === first.id, 'unsecured or duplicated drop');
    g.setWanted(null);
    g.setSift(3);
    check(!l.sift && !s.wanted && !reload().wanted && !g.sifts(first), 'toggling the rule revoked the reservation');
    collect(l);
    check(s.bag[0] === first && !s.parcel.length && !reload().parcel.length && !onIsland(s, first), 'reservation duplicated at pickup');
    check(!g.loot.length && !g.scene.children.length && !receipts[0].stowed && s.shards === start, 'pickup failed');

    while (s.bag.length < BAG_SIZE) s.bag.push(makeItem(1, 0, 'sword'));
    g.setSift(0);
    const full = blade(), blocked = drop(full);
    collect(blocked);
    check(blocked.bagBlocked && g.loot.length === 1 && !onIsland(s, full), 'failed to exercise the full bag path');
    const helmet = { slot: 'helm', stats: ['life'], needed: 1, minimum: 50, rarity: 2 };
    g.setWanted({ ...helmet, also: [rule] });
    check(!matchesRoll(helmet, full) && matchesRoll(s.wanted, full), 'did not match the second rule independently');
    g.setSift(3);
    check(!blocked.bagBlocked && !blocked.sift && onIsland(s, full), 'old full bag blocked a new match');
    collect(blocked);
    check(receipts.at(-1).it === full && receipts.at(-1).stowed && s.parcel[0] === full, 'full bag lost a wanted rare');
    check(s.bag.length === BAG_SIZE && !onIsland(s, full) && reload().parcel.length === 1, 'pickup made a second copy');

    const ordinary = blade(false), trash = drop(ordinary);
    check(trash.sift && !onIsland(s, ordinary), 'a low roll bypassed the threshold');
    collect(trash);
    check(s.shards === start + scrapValue(ordinary) && !g.loot.length, 'unchanged scrap path failed');
    const missed = blade();
    drop(missed);
    check(onIsland(s, missed) && !islandItems(g).length, 'an uncollected match appeared in loose spoils');
    const before = reload();
    check(before.parcel.length === 2 && before.parcel[1].id === missed.id && matchesRoll(before.wanted, before.parcel[1]), 'reload lost the matching item');
    g.bankDrops();
    g.bankDrops();
    check(!g.loot.length && !g.scene.children.length && s.parcel.length === 2 && s.parcel[1] === missed, 'banking must be idempotent');
    check(JSON.stringify(reload()) === JSON.stringify(before), 'saved inventory changed when sailing');
    const horizon = { ...rule, rarity: 3, piece: 'myth.horizon' };
    s.lootPin = 'signature/shelf.a';
    const previous = s.wanted;
    check(!g.setWanted(horizon, 'myth.daybreak') && s.lootPin === 'signature/shelf.a' && previous === s.wanted,
      'a mismatched pin partially saved a rule');
    check(g.setWanted({ ...helmet, also: [horizon] }, horizon.piece), 'could not pin the second rule');
    const pinned = reload();
    check(pinned.lootPin === 'piece/myth.horizon' && pinned.wanted.also[0].piece === horizon.piece, 'pin lost on reload');
    check(g.setWanted(null) && reload().lootPin === pinned.lootPin && !s.wanted, 'disabling rules changed the pin');
    return { picked: receipts.length, bag: s.bag.length, hold: s.parcel.length, scraps: 1, saves: 'ok' };
  } finally {
    for (const l of g.loot) g.removeDrop(l);
    g.lg?.gem.dispose();
    for (const mat of g.lg?.facets.values() || []) mat.dispose();
  }
}
