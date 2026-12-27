// Run from a fresh Practice tab. Isolate the inventory and chart while using
// the live campaign, item generator, save decoder and equipment mixins.
import { newAccount, decode } from '../js/saves.js';
import { NODES, REGIONS, voyage } from '../js/atlas.js';
import { SIGNATURES, SIGNATURE_LIMIT } from '../js/spoils.js';
import { BAG_SIZE, makeItem, makeSignature, makeTrophy, referenceRare, SETS } from '../js/items.js';

// A sword can become an upgrade between landing and pickup. Keep the live
// loot logic, substituting only the scene objects for this isolated drop.
function checkDropUpgrade(fixture, check) {
  const account = newAccount({ practice: true }), s = account.heroes[0], weak = s.gear.sword;
  const blade = level => referenceRare(level, 'sword', null, ['dmg', 'inc', 'critd']);
  const it = blade(6), beam = { x: 7, z: 9 };
  const drop = { it, x0: 0, z0: 0, x: 7, z: 9, down: 1, arc: 1, fly: 0.5, t: 1,
    g: { userData: { beam }, children: [{ rotation: { y: 0 }, position: {} }], position: { set() {} } } };
  const g = Object.assign(Object.create(fixture), {
    account, s, p: { x: 0, z: 0, hp: 100 }, foes: [], loot: [drop], removeDrop() {},
    fullMessage: '', ui: { got() {}, toast(text) { this.notice = text; },
      dismissToast(text) { if (this.notice === text) this.notice = ''; } },
  });
  s.gear.sword = blade(20);
  s.bag = [weak];
  s.sift = 3;
  const shards = s.shards;
  g.stats();
  g.landed(drop);
  check(drop.sift && !beam.visible, 'the weaker drop was not marked for scrap');
  Object.assign(drop, { x: 0.3, z: 0.2, pull: 1 });
  g.equip(weak, true);
  check(!drop.sift && !drop.pull && beam.visible && beam.x === drop.x && beam.z === drop.z,
    'changing swords did not restore the upgrade at its current location');
  // Even a stale mark at the final instant must leave the upgrade intact.
  while (s.bag.length < BAG_SIZE) s.bag.push(makeItem(1, 0, 'sword'));
  drop.sift = true;
  g.updateLoot(0.016);
  check(!drop.sift && !drop.gone && s.shards === shards, 'a full bag melted the upgrade');
  s.bag.pop();
  g.updateLoot(0.016);
  check(!g.loot.length && s.bag.at(-1) === it && it.fresh && s.shards === shards, 'upgrade lost at pickup');
  check(!g.ui.notice && !g.fullMessage, 'bag full reminder survived the pickup');
}

function checkBagReminder(fixture, check) {
  const notices = [];
  const g = Object.assign(Object.create(fixture), {
    ui: { advising: true, toast: text => notices.push(text) },
    time: 0, cine: null, bagNotice: false, fullNear: false, fullT: 0,
    loot: [{ down: true, it: {} }],
  });
  g.bagReminder(true);
  check(!notices.length, 'bag reminder interrupted a lesson');
  g.ui.advising = false;
  g.bagReminder(false);
  check(notices[0]?.includes('Gear'), 'missed drop was not explained after walking past');
  g.bagReminder(true);
  check(notices.length === 1, 'bag reminders too frequent');
  g.time = 13;
  g.bagReminder(true);
  g.time = 30;
  g.bagReminder(true);
  check(notices.length === 2, 'bag reminder repeated while standing still');
  g.bagReminder(false);
  g.ui.advising = true;
  g.bagReminder(true);
  g.ui.advising = false;
  g.loot[0].sift = true;
  g.bagReminder(false);
  check(notices.length === 2, 'stale reminder after enabling automatic scrap');
}

export function lootPlaytest() {
  const game = window.cirrus?.game;
  if (!game?.dev || game.mode !== 'play' || game.leaving || game.testing) throw Error('Open /?dev and select Practice first.');
  const check = (ok, why) => { if (!ok) throw Error(why); };
  const g = Object.create(game);
  const account = newAccount({ practice: true }), s = account.heroes[0];
  Object.assign(g, { account, s, p: { dead: false, hp: 90 }, run: null, loot: [], report: null, ui: { toast() {}, got() {} },
    after() {}, dressHero() {}, pw: { hunger: 0, ward: 0, near: 0, dodged: -9 }, st: null });
  // The fixture has no storage or rendering side effects.
  g.save = function () { decode(JSON.stringify(this.account)); return false; };
  Object.assign(s, { lvl: 10, first: false, misses: {}, best: 5 });
  g.stats();
  account.chart.records = Object.fromEntries(Object.keys(NODES).map(id => [id, 1]));
  const courts = [...REGIONS.shelf, ...REGIONS.orchards].filter(n => n.boss);
  const checkDrop = (node, relight, lost) => {
    Object.assign(s, voyage(g.conquest, s, node, 1, relight), { finished: false, trophyLost: lost });
    const id = node.boss;
    s.misses[id] = SIGNATURE_LIMIT - 1;
    const before = s.parcel.length;
    const drop = g.onClear();
    if (relight) {
      check(s.misses[id] === SIGNATURE_LIMIT - 1, 'Relight changed Carry progress');
      if (lost) check(!drop, 'lost trophy paid');
      else check(drop?.trophy?.boss === id, 'wrong trophy ' + id);
    } else {
      check(drop?.signature === id && !s.misses[id], 'wrong signature ' + id);
      check(drop.il === g.il() + 1 && drop.name === SIGNATURES[id].name, 'wrong level or name');
    }
    if (drop) check(s.parcel.length > before && s.parcel.at(-1) === drop, 'missing overflow');
    const paid = JSON.stringify(s);
    check(!g.onClear() && JSON.stringify(s) === paid, 'double payout');
  };
  s.bag = Array.from({ length: BAG_SIZE }, () => makeItem(1, 0, 'sword'));
  checkBagReminder(g, check);
  checkDropUpgrade(g, check);
  for (const n of courts) {
    checkDrop(n, true, true);
    checkDrop(n, true, false);
    checkDrop(n, false, false);
  }
  const rewards = s.parcel.filter(q => q.trophy || q.signature);
  check(rewards.length === 2 * courts.length, 'wrong award count');
  s.bag = [makeSignature(1, 'guest'), makeTrophy(1, 'guest'), makeItem(2, 2, null, null, SETS[0].pieces[0])];
  s.sift = 3;
  g.better = () => false;
  check(!g.weaker(3).length && !s.bag.some(it => g.sifts(it)), 'valuable item marked for automatic scrap');
  g.equip(s.bag[0], true);
  check(g.st.signature.guest && s.gear.gloves.signature === 'guest', 'signature not active');
  for (const n of courts) {
    const it = makeSignature(9, n.boss);
    s.bag.push(it);
    g.equip(it, true);
    check(g.st.signature[n.boss] && !g.imprints(it).length, 'power slot conflict');
  }
  const amount = g.taken(100);
  g.onDodge();
  check(Math.abs(g.taken(100) - amount * 0.75) < 0.01, 'parasol guard');
  g.onCaught({}, '');
  check(g.pw.silk === g.time + 3, 'missing silk');
  return { courts: courts.length, awards: rewards.length, saves: 'ok' };
}

// A UI regression check, run after selecting Practice. Keep the temporary
// inventory private to this call. The chart stays open after the check.
export function reviewPlaytest() {
  const { game: g, ui } = window.cirrus || {};
  if (!g?.dev || g.mode !== 'play' || g.leaving || g.testing || g.crownLive || document.querySelector('dialog[open]'))
    throw Error('Open /?dev and select Practice first.');
  const $ = q => document.querySelector(q);
  const check = (ok, why) => { if (!ok) throw Error(why); };
  const h = g.s;
  if (!$('#panel').hidden) ui.close();
  const old = { bag: h.bag, tips: h.tips }, sel = ui.sel;
  const count = () => h.bag.filter(it => it.fresh).length;
  try {
    g.paused = true;
    h.tips = { ...h.tips };
    h.bag = [makeSignature(10, 'doves'), makeItem(9, 2, 'sword'), makeItem(7, 1, 'sword'),
      makeItem(6, 1, 'boots'), makeItem(1, 0, 'gloves')];
    for (const it of h.bag.slice(0, 4)) it.fresh = 1;
    ui.voyage(NODES['shelf.b'], true);
    $('#to-arts').click();
    ui.close();
    check(count() === 4, 'Skills cleared new gear');
    $('#to-gear').click();
    check($('#bag-view')?.value === 'fresh' && document.querySelectorAll('.bag [data-id]').length === 4, 'New filter');
    $('.bag [data-id]').click();
    check(count() === 4, 'a marker moved before closing Gear');
    ui.close();
    check(count() === 3 && !$('#voyage').hidden, 'unseen gear lost its markers');
    $('#to-gear').click();
    $('#bag-slot').value = 'sword';
    $('#bag-slot').dispatchEvent(new Event('change'));
    $('#mark-seen').click();
    check(count() === 1 && h.bag[3].fresh && h.bag.length === 5, 'slot filter leaked');
    ui.close();
    check(count() === 1 && $('[data-sun="relight"]')?.getAttribute('aria-pressed') === 'true' &&
      document.activeElement === $('#to-gear'), 'chart selection lost');
    return { inspected: 1, marked: 2, unseen: count() };
  } finally {
    if (!$('#panel').hidden) ui.close();
    Object.assign(h, old);
    ui.sel = sel;
    ui.redrawChart();
  }
}
