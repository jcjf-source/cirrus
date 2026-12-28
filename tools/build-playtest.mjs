// On a fresh Practice island, exercise the real menus with an isolated
// character, a full bag and one legacy outfit missing two pieces.
import { newAccount, decode } from '../js/saves.js';
import { makeItem, BAG_SIZE, MYTHICS, SLOTS } from '../js/items.js';
import { starPath } from '../js/stars.js';
import { buildAt, rememberBuild, wearingBuild } from '../js/loadouts.js';
import { inBuild, itemKey } from '../js/inventory.js';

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
    return results;
  } finally {
    for (const id of ['#stat-sheet', '#build-pieces', '#build-assign', '#gear-manager']) await dismiss(id);
    if (!$('#panel').hidden) view.close();
    $('#pbody').replaceChildren();
    chart.hidden = hidden;
    chart.scrollTop = top;
    focus?.focus({ preventScroll: true });
    Object.assign(game, previous);
  }
}
