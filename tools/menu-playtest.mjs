// Run after entering a fresh Practice island. Use the actual menu controls
// on a private hero, then close the fixture before the next game frame.
import { newAccount } from '../js/saves.js';
import { makeItem, MYTHICS, referenceRare } from '../js/items.js';
import { starPath } from '../js/stars.js';

const $ = selector => document.querySelector(selector);
const check = (ok, why) => { if (!ok) throw Error(why); };
function click(selector) {
  const b = $(selector);
  check(b && !b.disabled, 'Missing or locked control ' + selector);
  b.focus({ preventScroll: true });
  b.click();
}
function key(k, code = k) {
  document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: k, code, bubbles: true, cancelable: true }));
}
function visibleFocus(selector) {
  const control = $(selector);
  check(control, 'No control matching ' + selector);
  const r = control.getBoundingClientRect();
  const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  check(document.activeElement === control && control.contains(hit), 'Lost or covered focus on ' + selector);
}

function gear(ui, hero) {
  hero.bag = MYTHICS.map(m => makeItem(9, 3, m.slot, m));
  ui.open('gear');
  const grid = () => [...document.querySelectorAll('.bag button')];
  const unique = new Set(grid().map(cell => cell.querySelector('img').getAttribute('src')));
  check(unique.size === MYTHICS.length, 'Mythics share an inventory picture');
  const jump = $('#jump-bag');
  if (jump && !jump.hidden) {
    click('#jump-bag');
    check(document.activeElement === grid()[0] && !ui.sel && $('#pbody').scrollTop > 0, 'Bag shortcut lost the first piece');
    click('#jump-bag');
    check(document.activeElement === $('#inspect') && $('#pbody').scrollTop === 0, 'Worn shortcut lost the doll');
  }
  const query = $('#bag-search');
  key('/', 'Slash');
  check(document.activeElement === query, 'Slash did not focus search');
  query.value = MYTHICS[0].name;
  query.dispatchEvent(new Event('input'));
  check(grid().length === 1, 'Search did not narrow the bag');
  key('Escape');
  check(!query.value && grid().length === MYTHICS.length, 'Escape did not clear search');
  key('ArrowDown');
  check(document.activeElement === grid()[0], 'Search did not enter the bag');
  key('End');
  check(document.activeElement === grid().at(-1) && document.activeElement.matches('.sel'), 'End lost the selection');
  check(grid().filter(b => b.tabIndex === 0).length === 1, 'Extra bag tab stops');
  const selected = ui.sel;
  key('Enter');
  check(document.activeElement === $('#eq') && hero.bag.includes(selected), 'Enter should focus the action before equipping');
  click('#loot-guide');
  check($('.hunt-tabs [data-hunt="power"][aria-pressed="true"]'), 'Wrong Find loot page');
  click('#fb');
  check(ui.sel === selected && $('#card .pic'), 'Lost the item on return from Find loot');
}

// Rotation rebuilds the panel. A draft lives only for the current visit,
// and a spare is identified by its exact piece even in an older crew.
function redraw(ui, hero) {
  const rare = keys => referenceRare(5, 'sword', null, keys);
  const item = rare(['dmg', 'inc', 'crit']), first = rare(['critd', 'aspd', 'loh']);
  const second = rare(['area', 'bossd', 'execute']);
  second.id = first.id;
  hero.bag = [item, first, second];
  ui.open('gear', false, item);
  if (getComputedStyle($('#card')).position === 'sticky') {
    // A docked card should never cover the keyboard's next stop.
    for (const selector of ['#gear-stats', '#bag-slot', '.bag button']) {
      $(selector).focus();
      visibleFocus(selector);
    }
    // Simulate returning from landscape with a worn piece still selected.
    ui.sel = hero.gear.sword;
    $('#builds').focus({ preventScroll: true });
    $('#pbody').scrollTop = 0;
    ui.keep();
    visibleFocus('#builds');
    ui.sel = item;
    ui.render();
  } else if (getComputedStyle($('#inspect')).visibility === 'hidden') {
    // In two columns the item card replaces the worn controls.
    ui.sel = null;
    ui.render();
    $('#inspect').focus();
    ui.sel = item;
    ui.keep();
    visibleFocus('#loot-guide');
  }
  click('#builds');
  click('[data-build="2"]');
  ui.keep();
  check(document.activeElement === $('[data-build="2"]'), 'Build slot lost focus');
  const name = $('#build-name');
  name.value = 'Evening';
  name.focus();
  name.setSelectionRange(1, 5);
  ui.keep();
  const field = $('#build-name');
  check(document.activeElement === field && field.value === 'Evening' &&
    field.selectionStart === 1 && field.selectionEnd === 5, 'Build name or selection lost');
  click('[data-build="2"]');
  check($('#build-name').value === 'Evening', 'Active slot discarded the draft');
  click('#fb');
  click('#fg');
  click('#graft-summary');
  const select = (selector, value) => {
    const field = $(selector);
    field.value = value;
    field.dispatchEvent(new Event('change'));
  };
  select('#spare', '1');
  select('#remove-line', 'inc');
  select('#gain-line', 'execute');
  hero.bag.reverse();
  ui.keep();
  check($('#transfer').open && $('#spare').value === '0' && $('#remove-line').value === 'inc' &&
    $('#gain-line').value === 'execute' && document.activeElement === $('#gain-line'), 'Graft preview changed on redraw');
  click('#fb');
  click('#fg');
  check(!$('#transfer').open && !item.graft && hero.bag.length === 3, 'Graft preview spent or kept a stale selection');
}

function stars(ui, hero) {
  ui.open('stars');
  const target = 'dK', path = starPath(hero.talents, target), points = hero.pts;
  const find = $('#find-star');
  find.value = target;
  find.dispatchEvent(new Event('change'));
  check(path.length > 1 && document.querySelectorAll('.star-trail [data-step]').length === path.length, 'Missing route');
  click('#next-star');
  check(ui.star === path[0] && ui.starGoal === target && hero.pts === points, 'Preview spent a star or lost its target');
  click('#tk');
  check(hero.talents[path[0]] && hero.pts === points - 1, 'Incorrect star purchase');
  check(document.activeElement === $('#chart .sel'), 'The chart lost focus');
  click('#rs');
  check(hero.pts === points - 1, 'Refund skipped its confirmation');
  $('#find-star').focus();
  click('#rs');
  check(hero.pts === points - 1, 'Refund kept a stale confirmation');
  click('#rs');
  check(hero.pts === points && Object.keys(hero.talents).length === 1, 'Refund did not restore the exact balance');
  click('#star-book');
  check(document.querySelectorAll('#star-guide [data-star]').length === 12, 'Keystones missing from the index');
  click('#star-guide [data-star="bK2"]');
  const route = starPath(hero.talents, 'bK2');
  click('#chart-route');
  check($('#star-review').open && hero.pts === points, 'Opening a route spent points');
  click('#star-route-apply');
  check(hero.pts === points - route.length && hero.talents.bK2, 'Wrong route price');
  click('#refund-star');
  check(!hero.talents.bK2 && hero.pts === points - route.length + 1, 'Leaf refund cut the wrong path');
  click('#star-undo');
  check(hero.talents.bK2 && hero.pts === points - route.length, 'Undo failed to restore the keystone');
  click('#rs');
  click('#rs');
  check(hero.pts === points && Object.keys(hero.talents).length === 1, 'Route left a star behind');
  exchange(ui, hero, points);
  return path.length;
}

function exchange(ui, hero, points) {
  hero.talents = Object.fromEntries('root c1 c3 c5 c6 t1 t3 t5 tK b1 b2 b3 b6'.split(' ').map(k => [k, 1]));
  hero.pts = 0;
  ui.g.stats();
  ui.render();
  const find = $('#find-star');
  find.value = 'eK';
  find.dispatchEvent(new Event('change'));
  click('#reassign-stars');
  check($('#trade-next').disabled && $('#trade-apply').hidden, 'Unconfirmed swap can be applied');
  click('[data-release="c6"]');
  click('#trade-next');
  check($('#trade-apply').disabled && !hero.talents.eK, 'Overspend was offered');
  click('#trade-back');
  click('#trade-clear');
  const search = $('#trade-search');
  search.value = 'wrist';
  search.dispatchEvent(new Event('input'));
  check(document.querySelectorAll('[data-release]').length === 1, 'Charted star search failed');
  click('[data-release="t1"]');
  check($('#trade-status .trade-risk').textContent.includes('Perpetual Motion'), 'A keystone was lost without warning');
  click('#trade-next');
  check($('#trade-review').textContent.includes('Disconnected') && hero.talents.tK, 'Missing branch warning');
  click('#trade-stats');
  check($('#stat-sheet').open && hero.talents.tK, 'Preview changed live stars');
  click('#sheet-close');
  click('#trade-apply');
  check(hero.talents.eK && !hero.talents.tK && hero.pts === 2, 'Trade miscounted the bridge to Total Eclipse');
  click('#star-undo');
  check(hero.talents.tK && !hero.talents.eK && hero.pts === 0, 'Trade undo failed');
  click('#rs');
  click('#rs');
  check(hero.pts === points, 'Trade created or lost points');
}

function forms(ui, hero) {
  ui.open('arts');
  click('.pick [data-k="fissure"]');
  click('[data-m="fork"]');
  check(hero.mods.fissure === 'fork', 'Form was not applied');
  click('[data-m="fork"]');
  check(!hero.mods.fissure, 'Form was not removed');
  click('#jump-reliquary');
  visibleFocus('#reliquary :focus');
  if ($('#back-to-forms').getClientRects().length) {
    click('#back-to-forms');
    visibleFocus('.skill-forms :focus');
    click('#jump-reliquary');
  }
  const light = '[data-gem="verse"][data-dark="0"]', dark = '[data-gem="verse"][data-dark="1"]';
  check($(dark).disabled, 'Locked Eclipse was offered');
  click(light);
  check(hero.socket?.skill === 'fissure' && !hero.socket.eclipse, 'Wrong socket');
  ui.g.conquest.eclipses.push('verse');
  click('.pick [data-k="leap"]');
  click(dark);
  check(hero.socket?.skill === 'leap' && hero.socket.eclipse, 'Moving the fragment did not change its face');
  click(dark);
  check(!hero.socket, 'Removing a fitted fragment failed');
}

export function menuPlaytest() {
  const { game, ui } = window.cirrus || {};
  if (!game?.dev || game.mode !== 'play' || game.testing || game.leaving || game.crownLive || !$('#panel').hidden || $('dialog[open]'))
    throw Error('Open /?dev and select Practice first.');
  const chart = $('#voyage'), hidden = chart.hidden, top = chart.scrollTop, focus = document.activeElement;
  const account = newAccount({ practice: true }), s = account.heroes[0];
  Object.assign(s, { lvl: 12, pts: 12 });
  account.chart.fragments.push('verse');
  const g = Object.assign(Object.create(game), { account, s, loot: [], p: { ...game.p }, save: () => false });
  const view = Object.assign(Object.create(ui), { g, sel: null, viewed: new Set(), eye: null, fromChart: false });
  g.ui = view;
  g.stats();
  try {
    chart.hidden = true;
    gear(view, s);
    redraw(view, s);
    const steps = stars(view, s);
    forms(view, s);
    return { mythics: MYTHICS.length, steps, refund: s.pts, socket: 'ok' };
  } finally {
    if (!$('#panel').hidden) view.close();
    $('#pbody').replaceChildren();
    chart.hidden = hidden;
    chart.scrollTop = top;
    focus?.focus({ preventScroll: true });
  }
}
