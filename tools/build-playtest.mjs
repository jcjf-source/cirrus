// On a fresh Practice island, exercise the real menus with an isolated
// character, a full bag and one legacy outfit missing two pieces.
import { newAccount, decode } from '../js/saves.js';
import { makeItem, BAG_SIZE, MYTHICS, SLOTS } from '../js/items.js';
import { starPath } from '../js/stars.js';
import { NODES } from '../js/atlas.js';
import { buildAt, rememberBuild, wearingBuild } from '../js/loadouts.js';
import { inBuild, itemKey } from '../js/inventory.js';
import { startReport } from '../js/combat_report.js';
import { openReport } from '../js/report_book.js';

const $ = selector => document.querySelector(selector);
const key = (el, key) => el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
const check = (ok, reason) => { if (!ok) throw Error(reason); };
function click(selector) {
  const button = $(selector);
  check(button && !button.disabled && !button.hidden, 'Unavailable control ' + selector);
  button.focus({ preventScroll: true });
  button.click();
}
const ids = items => items.map(itemKey).join('/');
const outfit = il => Object.fromEntries(Object.keys(SLOTS).map(slot => [slot, makeItem(il, 2, slot)]));
const myth = id => makeItem(30, 3, null, MYTHICS.find(item => item.id === id));
async function dismiss(selector) {
  const dialog = $(selector);
  if (!dialog) return;
  if (dialog.open) dialog.close();
  if (dialog.isConnected) await new Promise(resolve => dialog.addEventListener('close', resolve, { once: true }));
}

async function editChoices(g, results) {
  const hero = g.s;
  const active = () => JSON.stringify([{ ...hero, builds: [] }, g.p.hp, g.p.cds, g.p.leaps, g.p.flasks]);
  const before = active(), old = buildAt(hero, 5);
  click('[data-part=stars]');
  click('#edit-section');
  click('#star-book');
  click('[data-star=wK2]');
  await dismiss('#star-guide');
  click('#chart-route');
  click('#star-route-apply');
  await dismiss('#star-review');
  click('#choice-preview');
  check($('.sheet-explain').textContent.includes('before your edits'), 'Star comparison lost the saved outfit');
  await dismiss('#stat-sheet');
  click('#star-undo');
  check($('#choice-save').disabled, 'Undo left a changed draft');
  click('#chart-route');
  click('#star-route-apply');
  await dismiss('#star-review');
  click('#choice-close');
  check($('#choice-page').inert && !$('#choice-discard').hidden, 'Closed an unsaved chart');
  click('#choice-cancel');
  click('#choice-save');
  await dismiss('#build-choices');
  const saved = buildAt(hero, 5);
  check(!old.stars.includes('wK2') && saved.stars.includes('wK2') && active() === before, 'Chart draft changed the active hero');
  results.push('draft a route, compare, undo and save a chart');

  click('[data-part=skills]');
  click('#edit-section');
  click('#choice-page .pick [data-k=leap]');
  click('#choice-page [data-m=twice]');
  click('#choice-page [data-gem=verse][data-dark="0"]');
  check(active() === before && !saved.socket, 'A draft applied Leap early');
  click('#choice-save');
  await dismiss('#build-choices');
  click('[data-part=stars]');
  click('[data-edit=replace]');
  click('#save-section');
  const next = buildAt(hero, 5);
  check(active() === before && wearingBuild(hero, next, 'stars') && next.mods.leap === 'twice' &&
    next.socket?.skill === 'leap' && next.socket.id === 'verse' && next.name === old.name &&
    JSON.stringify(next.gear) === JSON.stringify(old.gear), 'Replacing stars overwrote another section');
  results.push('draft a socket and form, then replace only stars');
}

async function upgrades(g, view, copy, results) {
  const s = g.s;
  Object.assign(s, { tier: 14, shards: 22000 });
  view.render();
  const before = JSON.stringify(s);
  const health = g.p.hp / g.st.life;
  const balance = v => {
    const input = $('#shard-limit');
    input.value = v;
    input.dispatchEvent(new Event('input'));
  };
  click('#builds');
  click(`[data-build="${copy.index}"]`);
  click('#upgrade-build');
  click('#upgrade-raise');
  click('#upgrade-temper');
  check($('#upgrade-review').disabled && $('#upgrade-bill').textContent.includes('more'), 'An unaffordable outfit reached review');
  click('#upgrade-budget summary');
  for (const invalid of ['', '3.4', '-1', '22001']) {
    balance(invalid);
    check($('#budget-suggest').disabled && $('#upgrade-review').disabled, 'Invalid limit accepted');
  }
  balance('10000');
  click('#budget-suggest');
  check(!$('#upgrade-review').disabled && $('#budget-note').textContent.includes('score'), 'No affordable suggestion');
  click('#upgrade-stats');
  check($('.sheet-explain').textContent.includes('before and after'), 'Forge compared with the wrong gear');
  await dismiss('#stat-sheet');
  click('#upgrade-review');
  check(document.activeElement === $('#upgrade-back'), 'A second tap could spend shards');
  click('#upgrade-back');
  click('#upgrade-temper');
  check($('#upgrade-review').disabled, 'Manually exceeded the limit');
  click('#upgrade-reset');
  check($('#shard-limit').valueAsNumber === s.shards && $('#upgrade-review').disabled, 'Reset left a stale cap');
  click('#upgrade-back');
  await dismiss('#upgrade-plan');
  check(JSON.stringify(s) === before, 'Preview spent something');
  results.push('forge limits and cancellation');

  click('#upgrade-build');
  click('#upgrade-budget summary');
  balance('10000');
  click('#budget-suggest');
  click('#upgrade-review');
  s.shards--;
  click('#upgrade-confirm');
  check($('#upgrade-bill').textContent.includes('Nothing was spent') && $('#upgrade-confirm').hidden, 'Spent an old quote');
  s.shards++;
  check(JSON.stringify(s) === before, 'Rejected upgrade affected saved gear');
  await dismiss('#upgrade-plan');
  click('#upgrade-build');
  click('#upgrade-budget summary');
  balance('10000');
  click('#budget-suggest');
  click('#upgrade-review');
  const amount = +$('#upgrade-confirm').textContent.replace(/\D/g, '');
  const inventory = () => [ids(s.bag), ids(s.parcel), ids(Object.values(s.gear))].join(':');
  const prior = inventory();
  click('#upgrade-confirm');
  await dismiss('#upgrade-plan');
  check(amount > 0 && amount <= 10000 && s.shards === 22000 - amount, 'Budget or shard mismatch');
  check(prior === inventory() && Math.abs(g.p.hp / g.st.life - health) < 1e-6, 'Forge healed or moved an item');
  results.push('stale payment protection and multi-piece forge');

  click('#fb');
  click('#manage-gear');
  const it = s.bag[0];
  click(`#sort-list [data-item="${itemKey(it)}"]`);
  click('#base-roll');
  check($('.roll-hint').textContent.includes('without tempering'), 'Missing base comparison');
  click('#forge-roll');
  check($('.roll-cost') && $('#forge-roll').checked, 'Missing projected prices');
  const temper = it.temper, shards = s.shards;
  click('#store-upgrade');
  click('#upgrade-temper');
  click('#upgrade-review');
  const cost = +$('#upgrade-confirm').textContent.replace(/\D/g, '');
  click('#upgrade-confirm');
  await dismiss('#upgrade-plan');
  check(it.temper === 6 && temper < 6 && s.shards === shards - cost && $('#sort-message').textContent.includes('upgraded'),
    'Stored item failed to update in the manager');
  check(prior === inventory(), 'Stored upgrade moved gear');
  await dismiss('#gear-manager');
  results.push('direct forge and roll comparison from storage');
}

async function matchingRolls(g, view, results) {
  const h = g.s, id = 'hunger';
  const old = makeItem(5, 3, null, MYTHICS.find(m => m.id === id));
  const next = myth(id);
  h.parcel.push(h.gear.sword, next);
  h.gear.sword = old;
  const saved = rememberBuild(h, 5, 'Keep powers');
  g.stats();
  const bag = ids(h.bag), cargo = ids(h.parcel);
  g.p.hp = g.st.life * 0.37;
  view.sel = null;
  view.render();
  click('#manage-gear');
  click('#sort-better');
  check($('[data-swap=sword]').checked, 'Better copy of worn sword missing');
  check(!$('.finder-row:only-child') || $('.finder-row details').open, 'Single comparison should open its stats');
  click('#finder-stats');
  check($('#stat-sheet').open && h.gear.sword === old, 'Stats changed the worn outfit');
  await dismiss('#stat-sheet');
  click('#finder-apply');
  check(h.gear.sword === next && h.parcel.at(-1) === old && saved.gear.sword === old.id &&
    Math.abs(g.p.hp / g.st.life - 0.37) < 1e-6, 'Roll selection moved a saved build or restored health');
  click('#finder-undo');
  await dismiss('#roll-finder');
  check(ids(h.bag) === bag && ids(h.parcel) === cargo && h.gear.sword === old, 'Roll undo changed the inventory');
  click(`#sort-list [data-item="${itemKey(next)}"]`);
  click('[data-better-for="5"]');
  check($('#finder-outfit').value === '5', 'An upgrade did not lead to its saved build');
  await dismiss('#roll-finder');
  await dismiss('#gear-manager');
  results.push('matching rolls, full bag, health and undo');
  click('#builds');
  click('[data-build="5"]');
  click('#better-build');
  check($('#finder-outfit').value === '5', 'Better rolls selected the wrong outfit');
  click('#finder-apply');
  click('#finder-exit');
  await dismiss('#roll-finder');
  check(saved.gear.sword === next.id && h.gear.sword === old && ids(h.parcel) === cargo, 'Saved rolls moved worn gear');
  click('#better-build');
  const field = $('#finder-outfit');
  field.value = '';
  field.dispatchEvent(new Event('change'));
  h.shards++;
  click('#finder-apply');
  check(h.gear.sword === old && $('#finder-apply').disabled, 'A stale set of swaps was applied');
  await dismiss('#roll-finder');
  results.push('matching rolls in a saved build and stale review');
}

async function voyageGear(g, view, results) {
  const s = g.s;
  const sword = power => ({ ...myth('horizon'), st: {}, imp: {}, dmg: [power, power * 2] });
  const old = sword(200), small = sword(10), strong = sword(130);
  Object.assign(s, { builds: [], gear: { sword: sword(80) }, bag: [old, small], parcel: [strong] });
  g.stats();
  startReport(g, 'Gear review');
  g.report.spoils.note(small, 'taken');
  g.report.spoils.note(strong, 'taken');
  view.open('menu');
  openReport(view, 'spoils');
  click('#review-finds');
  check(document.querySelectorAll('[data-roll]').length === 2, 'An unrelated item entered the voyage review');
  click('[data-view=copies]');
  check(document.querySelectorAll('[data-group]').length === 1, 'Matching swords split across stores');
  click('[data-group]');
  click('#sort-all');
  click('#sort-review');
  check($('#store-confirm').disabled && !$('.store-risk').hidden, 'No warning for a useful roll');
  click('#store-keep');
  click('#store-confirm');
  await dismiss('#gear-review');
  check(s.bag.length === 1 && s.bag[0] === old && s.parcel[0] === strong, 'Kept the wrong roll');
  click('#sort-undo');
  check(s.bag[1] === small && s.parcel[0] === strong, 'Undo changed storage order');
  click('#sort-groups');
  click('#sort-better');
  click('#finder-apply');
  check(s.gear.sword === strong && s.bag[0] === old, 'Equipped a piece from a different voyage');
  await dismiss('#roll-finder');
  await dismiss('#gear-manager');
  check($('#review-finds').textContent.includes('(1)'), 'The return to Spoils lost its current item count');
  await dismiss('#combat-report');
  results.push('voyage scope, grouped copies, keep warnings, undo and equip');
}

function switchBeforeSailing(g, view, results) {
  // Exercise the actual course buttons on a temporary chart without
  // replacing a Practice tester's selected route or its event handlers.
  const original = $('#voyage'), chart = original.cloneNode(true);
  original.replaceWith(chart);
  try {
    const s = g.s, fresh = s.bag[0], next = s.parcel[0];
    s.best = 4;
    s.difficulty = 1;
    g.practice = { kit: 'toll', level: 9 };
    view.voyage(NODES['shelf.arrival'], false);
    check(!$('#course-builds'), 'Build shortcut offered with no saves');
    fresh.fresh = 1;
    rememberBuild(s, 4, 'Court of Iron');
    const b = rememberBuild(s, 1, 'Night watch');
    b.gear.sword = next.id;
    view.redrawChart();
    click('[data-step="1"]');
    click('[data-sun=relight]');
    const tier = $('.tier-choice b').textContent;
    click('#course-builds');
    check($('[data-build="4"][aria-pressed=true]') && $('.build-part-note').textContent.includes('Keep gear'), 'Lost worn outfit or Practice warning');
    click('#fb');
    check(fresh.fresh && g.practice.kit === 'toll' && g.practice.level === 9, 'Browsing changed the bag or queued kit');
    click('#course-builds');
    click('[data-build="1"]');
    click('#wear-build');
    check(!chart.hidden && document.activeElement === $('#course-builds') && $('#course-builds').textContent.includes(b.name), 'Failed to return to outfit on chart');
    check(fresh.fresh && s.gear.sword === next && !g.practice.kit && g.practice.level === s.lvl, 'Did not retain the full chosen build');
    check($('[data-sun=relight][aria-pressed=true]') && $('.tier-choice b').textContent === tier, 'Sun or tier changed');
    results.push('switch on the chart without losing new drops, course or tier');
  } finally {
    chart.replaceWith(original);
  }
}

export async function buildPlaytest() {
  const { game, ui } = window.cirrus || {};
  if (!game?.dev || game.mode !== 'play' || game.testing || game.leaving || game.crownLive || !$('#panel').hidden || $('dialog[open]'))
    throw Error('Open /?dev and select Practice first.');
  const chart = $('#voyage'), hidden = chart.hidden, top = chart.scrollTop, focus = document.activeElement;
  const previous = { testing: game.testing, paused: game.paused };
  const account = newAccount({ practice: true }), s = account.heroes[0];
  account.chart.fragments.push('verse');
  const saved = outfit(12), worn = outfit(26), blade = myth('horizon'), ring = myth('plague');
  const stars = starPath({ root: 1 }, 'tK');
  Object.assign(s, { gear: saved, lvl: 30, pts: 30 - stars.length, mods: { leap: 'twice' },
    talents: Object.fromEntries(['root', ...stars].map(k => [k, 1])),
    socket: { id: 'verse', skill: 'leap', eclipse: false } });
  const first = rememberBuild(s, 0, 'Twice');
  const bag = Array.from({ length: BAG_SIZE }, () => makeItem(15, 2, 'sword'));
  const parcel = [...Object.values(saved), blade, ring];
  Object.assign(s, { gear: worn, bag, parcel, mods: {}, socket: null, talents: { root: 1, c1: 1, c2: 1 }, pts: 28 });
  const baseline = rememberBuild(s, 1, 'Armour');
  const missing = rememberBuild(s, 5, 'The forgotten');
  missing.gear.boots = missing.gear.helm = Number.MAX_SAFE_INTEGER;
  const final = rememberBuild(s, 4, 'Still');
  const pack = ids(bag), cargo = ids(parcel);
  blade.fresh = 1;
  const g = Object.assign(Object.create(game), { account, s, loot: [], practice: { kit: 'rare' }, pw: {},
    p: { ...game.p, cds: { ...game.p.cds, leap: 3 }, leaps: 2 }, save: () => false, dressHero() {} });
  const view = Object.assign(Object.create(ui), { g, sel: null, viewed: new Set(), eye: null, fromChart: false });
  g.ui = view;
  g.stats();
  g.p.hp = g.st.life * .37;
  const stillWorn = () => check(s.gear === worn && ids(s.bag) === pack && ids(s.parcel) === cargo && blade.fresh,
    'Browsing a build moved an item or changed its new flag');
  const results = [];
  try {
    game.testing = game.paused = true;
    chart.hidden = true;
    view.open('gear');
    click('#builds');
    check(document.querySelectorAll('.build-tabs [data-build]').length === 6, 'Missing slots');
    click('[data-edit=copy]');
    $('#build-name').value = 'Ash & Snow';
    view.keep();
    click('[data-k=build-submit]');
    const copy = buildAt(s, 2);
    check(copy.name === 'Ash and Snow' && copy.gear !== first.gear, 'Build copy lost its draft or aliases the original');
    check($('[data-build="2"]').getAttribute('aria-pressed') === 'true', 'New build did not open');
    results.push('copy into open slot');

    click('[data-slot-edit=sword]');
    check(document.querySelectorAll('[data-candidate]').length === 32 && $('#piece-more'), 'Large inventory has no paging');
    key($('#piece-list [aria-pressed=true]'), 'End');
    check(+document.activeElement.dataset.candidate === 32, 'End did not reach the final piece');
    key(document.activeElement, 'Home');
    check(+document.activeElement.dataset.candidate === 0, 'Home did not restore the draft piece');
    const input = $('#piece-search');
    input.value = blade.name;
    input.dispatchEvent(new Event('input'));
    check(document.querySelectorAll('[data-candidate]').length === 1, 'Name search missed a held item');
    key(input, 'Escape');
    check(input.value === '' && $('#build-pieces[open]'), 'Escape discarded a draft while clearing search');
    click(`#piece-list [data-item="${itemKey(blade)}"]`);
    click('#piece-pick');
    check($('#piece-restore').hidden === false && !$('#piece-preview').hidden, 'Editing did not offer a preview or a way back');
    click('#piece-restore');
    check($('#piece-save').disabled, 'Reverting the only edit left a dirty draft');
    click('[data-piece=ring]');
    click('#piece-remove');
    click('#piece-cancel');
    check($('#piece-save').hidden && !$('#piece-discard').hidden, 'No explicit discard confirmation');
    click('#piece-cancel');
    check(!$('#piece-save').disabled, 'Keep editing lost the change');
    click('#piece-cancel');
    click('#piece-discard');
    await dismiss('#build-pieces');
    check(copy.gear.ring === saved.ring.id, 'Cancelled clear removed a saved item');
    stillWorn();
    results.push('search, keyboard, pagination and cancellation');

    click('#edit-pieces');
    click(`#piece-list [data-item="${itemKey(blade)}"]`);
    click('#piece-pick');
    click('[data-piece=ring]');
    click(`#piece-list [data-item="${itemKey(ring)}"]`);
    click('#piece-pick');
    click('#piece-preview');
    check($('.sheet-explain').textContent.includes('before your edits'), 'Wrong stat baseline');
    click('#only-changes');
    click('[data-sheet=powers]');
    check($('#sheet-rows').textContent.includes(blade.name), 'New mythic missing from power comparison');
    await dismiss('#stat-sheet');
    click('#piece-save');
    await dismiss('#build-pieces');
    check(copy.gear.sword === blade.id && copy.gear.ring === ring.id && first.gear.sword === saved.sword.id, 'Wrong reference edited');
    stillWorn();
    results.push('two pieces from the hold with a full bag and comparison with saved gear');

    click('[data-build="5"]');
    check($('#wear-build').disabled && $('.build-hint'), 'Broken suit still offered to equip');
    click('#edit-pieces');
    check($('#piece-bar [aria-pressed=true]').dataset.piece === 'helm', 'Did not start with the missing piece');
    click(`#piece-list [data-item="${itemKey(worn.helm)}"]`);
    click('#piece-pick');
    check($('#piece-save').disabled, 'Enabled save before resolving all pieces');
    click('[data-piece=boots]');
    click('#piece-remove');
    click('#piece-save');
    await dismiss('#build-pieces');
    check(!$('#wear-build').disabled && !missing.gear.boots && missing.gear.helm === worn.helm.id, 'Broken slots failed to repair');
    stillWorn();
    results.push('repair unavailable gear');
    await editChoices(g, results);

    click('[data-build="2"]');
    click('[data-part=stars]');
    click('#wear-build');
    check(g.st.motion && s.pts === 30 - stars.length && !s.socket && !s.mods.leap, 'Stars-only change leaked into skills');
    check(Math.abs(g.p.hp / g.st.life - .37) < 1e-6 && g.p.cds.leap === 3, 'Free heal or cooldown reset');
    stillWorn();
    click('[data-part=skills]');
    click('#wear-build');
    check(s.socket?.id === 'verse' && s.mods.leap === 'twice' && !g.p.leaps && g.st.motion, 'Leap or fragment failed to transfer');
    stillWorn();
    click('[data-part=gear]');
    click('#wear-build');
    check(s.gear.sword === blade && !blade.fresh && s.gear.ring === ring && wearingBuild(s, copy), 'Partial equip did not compose');
    check(s.bag.length === BAG_SIZE && g.practice.kit === '', 'Equip lost the full bag or Practice loadout');
    click('[data-build="1"]');
    click('#wear-build');
    check(wearingBuild(s, baseline) && g.p.cds.leap > 0 && !s.socket, 'Full equip refreshed Leap');
    results.push('stars, skills, gear and full equip');

    click('#fb');
    view.sel = bag[0];
    view.render();
    click('#assign-piece');
    click('[data-assign="0"]');
    click('[data-assign="1"]');
    click('#assign-save');
    await dismiss('#build-assign');
    check(first.gear.sword === bag[0].id && baseline.gear.sword === bag[0].id && s.gear.sword === worn.sword, 'Mass assignment wore or overwrote gear');
    click('#manage-gear');
    const chosen = bag[2], row = `#sort-list [data-item="${itemKey(chosen)}"]`;
    click(row);
    click('#store-assign');
    click('[data-assign="3"]');
    click('#assign-save');
    await dismiss('#build-assign');
    check(inBuild(s, chosen) && final.gear.sword === chosen.id, 'Gear manager failed to assign one piece');
    check($(row).closest('.sort-row').querySelector('input').disabled, 'Scrap could still select a saved item');
    await dismiss('#gear-manager');
    check(decode(JSON.stringify(account)).heroes[0].builds.length === 5, 'Round trip lost a build');
    results.push('multi-build assignment, scrap protection and export');
    await upgrades(g, view, copy, results);
    await matchingRolls(g, view, results);
    check(decode(JSON.stringify(account)).heroes[0].shards === s.shards, 'Upgraded character could not be reloaded');
    await voyageGear(g, view, results);
    switchBeforeSailing(g, view, results);
    return results;
  } finally {
    for (const id of ['#stat-sheet', '#star-review', '#star-guide', '#build-choices', '#roll-finder', '#upgrade-plan',
      '#build-pieces', '#build-assign', '#gear-review', '#gear-manager', '#combat-report[open]']) await dismiss(id);
    if (!$('#panel').hidden) view.close();
    $('#pbody').replaceChildren();
    chart.hidden = hidden;
    chart.scrollTop = top;
    focus?.focus({ preventScroll: true });
    Object.assign(game, previous);
  }
}
