// Open any fresh path in Practice. Exercise the actual menus on a private
// copy and restore the live controls before releasing the simulation.
import { LEVEL_CAP, LEVEL_HORIZON, ORDER, statsOf } from '../js/data.js';
import { newAccount, decode } from '../js/saves.js';
import { pathId, pathsOf, pathRank, spentStars } from '../js/paths.js';
import { barFor, positionOf } from '../js/action_bar.js';
import { pinnedRoute } from '../js/star_guides.js';

const $ = s => document.querySelector(s);
const check = (ok, why) => { if (!ok) throw Error(why); };
const click = selector => {
  const button = $(selector);
  check(button && !button.disabled, 'Missing or disabled control ' + selector);
  button.click();
};
const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
async function removed(selector) {
  // A native close event removes the dialog after the click handler returns.
  for (let i = 0; i < 8 && $(selector); i++) await frame();
  check(!$(selector), 'Stale dialog ' + selector);
}

export async function pathPlaytest() {
  const { game, ui } = window.cirrus || {};
  check(game?.dev && game.practice && !game.testing && !game.crownLive && !game.leaving &&
    game.mode === 'play' && $('#panel').hidden && !$('dialog[open]'), 'Start a new path in Practice first.');
  const account = newAccount({ practice: true, job: game.s.job }), s = account.heroes[0];
  s.lvl = s.pts = LEVEL_CAP;
  const g = Object.assign(Object.create(game), { account, s, loot: [], pw: {}, practice: { kit: 'rare' },
    p: { ...game.p, act: null, cds: { night: 8 }, arena: null },
    // Do not resync an active bell, shade or quiver to the test hero.
    stats() { return this.st = statsOf(s.gear, s.talents, s.lvl); },
    save: () => false, dressHero() {} });
  const view = Object.assign(Object.create(ui), { g, eye: null, star: null, starGoal: null, starUndo: null,
    sel: null, viewed: new Set(), fromChart: false, skill: 'fissure', skyStudy: null, toast() {} });
  g.ui = view;
  g.p.hp = g.stats().life;
  const was = { testing: game.testing, paused: game.paused }, active = document.activeElement;
  const voyage = $('#voyage'), hidden = voyage.hidden, top = voyage.scrollTop;
  const paths = Object.keys(pathsOf(s)), results = [];
  try {
    game.testing = game.paused = true;
    voyage.hidden = true;
    view.open('arts');
    for (const id of paths) {
      const previous = JSON.stringify(s);
      click('.path-open');
      click('[data-school="' + id + '"]');
      for (const slot of barFor(s)) {
        const selector = '[data-inspect="' + slot + '"]';
        click(selector);
        check($('#kit-comparison b') && !$('#kit-comparison').hidden &&
          $(selector).getAttribute('aria-expanded') === 'true', 'Missing suggestion for ' + id + ' ' + slot);
      }
      click('#kit-comparison button');
      check($('#kit-comparison').hidden && document.activeElement.dataset.inspect === barFor(s).at(-1),
        'Did not return to the inspected skill');
      check(previous === JSON.stringify(s), 'Preview equipped ' + id);
      click('#adopt-kit');
      click('#choose-path');
      await removed('#paths');
      check(pathId(s) === id && ORDER.every(k => s.mods[k] === pathsOf(s)[id].kit[k]), 'Wrong kit ' + id);
      results.push(id);
    }
    click('#reorder');
    click('[data-position="1"]');
    click('[data-position="5"]');
    check(positionOf(s, 'night') === 'night', 'Applied a draft bar');
    click('#bar-save');
    await removed('#bar-editor');
    check(positionOf(s, 'night') === 'whirl' && view.btn.night.dataset.position === 'whirl' &&
      g.p.cds.night === 8, 'Lost bar order or cooldown');
    view.open('stars');
    click('#plan-stars');
    click('[data-study="' + LEVEL_HORIZON + '"]');
    await removed('#sky-options');
    click('#fill-study');
    click('#star-route-apply');
    await removed('#star-review');
    check(spentStars(view.skyStudy.g.s) === LEVEL_HORIZON && !spentStars(s), 'Preview spent real points');
    click('#pin-study');
    click('#exit-study');
    check(s.lvl === LEVEL_CAP && s.pts === LEVEL_CAP && pinnedRoute(s).stars.length === LEVEL_HORIZON,
      'Pin lost the preview or raised the live cap');
    click('#plan-stars');
    click('#guide-buy');
    click('#star-route-apply');
    await removed('#star-review');
    check(!s.pts && pathRank(s) === 5 && spentStars(s) === LEVEL_CAP, 'Live plan overspent');
    const copy = decode(JSON.stringify(account)).heroes[0];
    check(pathId(copy) === pathId(s) && pinnedRoute(copy).stars.length === LEVEL_HORIZON &&
      barFor(copy)[1] === 'night' && pathRank(copy) === 5, 'Lost choices on export');
    click('#star-undo');
    check(s.pts === LEVEL_CAP && spentStars(s) === 0 && pathRank(s) === 1, 'Undo did not restore the live chart');
    return { job: s.job, paths: results, secondSlot: barFor(s)[1], pin: pinnedRoute(s).stars.length,
      live: spentStars(copy), refunded: s.pts };
  } finally {
    for (const d of document.querySelectorAll('dialog[open]')) d.close();
    view.skyStudy = null;
    if (!$('#panel').hidden) view.close();
    $('#pbody').replaceChildren();
    ui.setControls(ui.controls);
    voyage.hidden = hidden;
    voyage.scrollTop = top;
    active?.focus({ preventScroll: true });
    Object.assign(game, was);
  }
}
