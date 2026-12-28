// In a fresh /?dev tab, select Practice, then run
// await (await import('./tools/guide-playtest.mjs')).guidePlaytest()
// Dialogs use a private hero and history. Nothing is written to a save.
import { newAccount } from '../js/saves.js';
import { startReport } from '../js/combat_report.js';
import { openGuide } from '../js/field_guide.js';
import { openReport } from '../js/report_book.js';
import { drillSite, packName } from '../js/practice.js';

const $ = selector => document.querySelector(selector);
const check = (ok, why) => { if (!ok) throw Error(why); };
const text = selector => $(selector)?.textContent.trim();
function click(selector) {
  const button = $(selector);
  check(button && !button.disabled && button.offsetWidth, 'Missing control ' + selector);
  button.focus({ preventScroll: true });
  button.click();
}
function key(key) {
  document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}
function search(value) {
  key('/');
  const field = $('#guide-search');
  check(document.activeElement === field, 'Search shortcut lost focus');
  field.value = value;
  field.dispatchEvent(new Event('input', { bubbles: true }));
  key('Enter');
}
async function close(selector, button) {
  const dialog = $(selector);
  if (!dialog?.open) return;
  const closed = new Promise(resolve => dialog.addEventListener('close', resolve, { once: true }));
  if (button) click(button);
  else dialog.close();
  await closed;
}
function attempt(g, drill, hits) {
  const site = drillSite(drill);
  Object.assign(g.s, { node: site.id, boss: null, finished: false });
  g.practice = { drill, safe: !hits.length };
  startReport(g, packName(drill));
  if (!hits.length) g.report.strike(g.s, { kind: 'choir', hp: 50 }, 25, false, { sw: 1 });
  for (const [i, [kind, move, champion]] of hits.entries()) {
    g.report.wound(g.s, { kind, champion, projectile: move === 'count' }, 'enemy', 40, 30, (hits.length - i) * 30, 100, move);
  }
  g.report.stop(hits.length ? 'death' : 'left', g.s);
}

export async function guidePlaytest() {
  const { game } = window.cirrus || {};
  if (!game?.dev || game.mode !== 'play' || game.testing || game.leaving || $('dialog[open]'))
    throw Error('Open /?dev and select Practice first.');
  const paused = game.paused, focus = document.activeElement;
  const { chart, heroes } = newAccount();
  const g = { s: heroes[0], conquest: chart, dev: false, mode: 'dead', paused: false, threat: 1 };
  const ui = { g, drop() {} };
  const choose = index => {
    const menu = $('#report-attempt');
    menu.value = index;
    menu.dispatchEvent(new Event('change'));
    check(+$('#report-attempt').value === index, 'Wrong historical attempt');
  };
  const back = async selector => {
    const before = $('#report-attempt').value;
    await close('#field-guide', '#guide-close');
    check(g.paused && document.activeElement === $(selector), 'Lost focus returning to ' + selector);
    check($('#report-attempt').value === before, 'Closing the guide changed attempts');
  };
  game.paused = game.testing = true;
  try {
    openGuide(ui);
    check(!$('#guide-group optgroup') && !$('#guide-group [value="orchards"]'), 'Spoiler in the index');
    search('waxworks');
    check($('#guide-reset'), 'Practice pack leaked into campaign');
    click('#guide-reset');
    search('Swift Mercy');
    check(text('#guide-name') === 'Champions' && text('#guide-page dt') === 'Swift', 'Trait search failed');
    await Promise.all([...document.querySelectorAll('.guide-trait img')].map(img => img.decode()));
    await close('#field-guide', '#guide-close');
    check(!g.paused, 'Guide left the game paused');

    g.dev = true;
    // A ruler and an ordinary enemy share a key in different catalogues.
    // Both must stay reachable from the same session's damage reports.
    Object.assign(g.s, { node: 'stair.ruler', boss: 'choir', finished: false });
    g.practice = { safe: false };
    startReport(g, 'Evensong');
    g.report.wound(g.s, null, 'boss', 110, 110, 100, 100, 'lastBite');
    g.report.stop('death', g.s);
    const ordinary = ['votary', 'slash'], champion = ['votary', 'slash', 'aegis'];
    attempt(g, 'champion-choir', []);
    attempt(g, 'rehearsal', [['choir', 'count']]);
    attempt(g, 'champion-votary', [champion, ordinary]);
    attempt(g, 'champion-votary', [ordinary, champion]);
    openReport(ui);
    check(text('.report-pair-label')?.includes('Hallowed') && $('.report-pair-medal img[src$="foe-votary.webp"]'), 'Wrong drill medal');
    click('#report-champion');
    check(text('.guide-hit dt')?.includes('Hallowed') && text('.guide-counter') === text('.report-lesson'), 'Wrong champion counter');
    click('[data-guide-related="votary"]');
    check(text('#guide-name') === 'Gilded Votary' && text('.guide-hit dd') === text('.report-lesson'), 'Wrong underlying attack');
    search('Halo Weaver');
    click('[data-guide-related="champions"]');
    check(!$('.guide-hit'), 'Another champion inherited the fatal hit');
    click('[data-guide-related="weaver"]');
    check($('#guide-search').value === 'Halo Weaver', 'Related link lost the filter');
    await back('#report-champion');
    choose(1);
    check(!$('#report-champion') && !text('.report-fatal').includes('champion'), 'Ordinary twin marked as champion');
    click('#report-foe-0');
    check(text('#guide-name') === 'Gilded Votary', 'Enemy link opened the wrong page');
    await back('#report-foe-0');
    choose(2);
    click('#report-guide');
    check(text('#guide-name') === 'Choirling' && text('.guide-hit dt').includes('Counted volley'), 'Lost the actual shooter');
    await back('#report-guide');
    choose(3);
    click('#report-guide');
    check(text('.guide-pair dt')?.includes('Radiant') && !$('.guide-hit'), 'Unread drill has a false wound');
    await back('#report-guide');
    choose(4);
    click('#report-foe-0');
    check(text('#guide-name').includes('Evensong') && text('.guide-hit dt').includes('Last breath') &&
      $('.guide-hit .guide-lethal') && $('.guide-heading img[src$="boss-choir.webp"]'), 'Wrong ruler counter or portrait');
    search('lethal');
    check(text('#guide-count').includes('20'), 'Could not find the twenty courts');
    search('Land third swing');
    check(text('#guide-name').includes('Precentor') && text('#guide-page dt').includes('Downbeat'), 'Could not find a timed counter');
    await back('#report-foe-0');
    await close('#combat-report', '#close-report');
    check(!g.paused, 'Report left the game paused');
    return { campaignSearch: 'ok', attempts: 5, nestedReturns: 5 };
  } finally {
    await close('#field-guide');
    await close('#combat-report');
    game.paused = paused;
    game.testing = false;
    focus?.focus({ preventScroll: true });
  }
}
