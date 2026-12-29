// Two independent budgets. Only a normal live chart transaction may
// actually spend points. A pinned route is an ordered list of IDs.
import { LEVEL_CAP, LEVEL_HORIZON, statsOf } from './data.js';
import { canChartStar, guidePlan, TALENTS } from './stars.js';
import { pathId, pathOf, spentStars } from './paths.js';
import { pinnedRoute, suggestedRoute, chartDraft, guideNote, pinRoute, purchaseOrder } from './star_guides.js';
import { starDialog, reviewStars } from './star_book.js';
import { starPanel } from './star_panel.js';
import { starCrest, starCount } from './star_preview.js';
import { openSheet } from './stat_panel.js';
import { seal } from './path_art.js';
import { sfx } from './audio.js';

const $ = id => document.getElementById(id);
const layout = hero => pathId(hero) + '/' + purchaseOrder(hero.talents).join();
const sealRow = list => list.filter(k => TALENTS[k].crown || TALENTS[k].key)
  .map(k => `<span><img src="${starCrest(k)}" alt="">${TALENTS[k].name}</span>`).join('');

function options(ui, { choose, commit }) {
  if ($('sky-options')) return;
  const hero = ui.g.s, id = pathId(hero), path = pathOf(hero), saved = pinnedRoute(hero);
  const list = saved?.stars || suggestedRoute(id).slice(0, LEVEL_CAP);
  const next = list.find(k => !hero.talents[k]), plan = guidePlan(hero, list);
  const on = list.filter(k => hero.talents[k]).length;
  const beyond = Math.max(0, list.length - LEVEL_CAP);
  const atCap = hero.lvl >= LEVEL_CAP && !hero.pts && next;
  const help = atCap ? 'Level ' + LEVEL_CAP + ' cap reached. Show the next star to reassign points, or reset your chart.' :
    !hero.pts && next ? 'Earn another point by levelling up, or reassign stars on the chart.' :
    next ? 'Review purchases before spending your points.' : 'Every star on this route is charted.';
  const box = starDialog('sky-options', 'Plan your stars', `
    <div class="sky-choices scroll">
      <section class="guide-intro">
        ${seal(id)}
        <div><small>${saved ? 'Pinned' : 'Suggested'} route · ${on} / ${list.length} charted</small>
          <h3>${path.name}</h3></div>
      </section>
      ${saved ? '' : `<p>${guideNote(hero)}</p>`}
      ${beyond ? `<p>Up to ${LEVEL_CAP} of these stars fit at the current cap. The other ${beyond} are for future levels or alternative builds.</p>` : ''}
      <p>${help}</p>
      <div class="guide-powers">${sealRow(list)}</div>
      ${next ? `<p>Next · <strong>${TALENTS[next].name}</strong> · ${TALENTS[next].text}</p>` : ''}
      <div class="guide-acts">
        ${plan ? `<button id="guide-buy" class="main">Review ${starCount(plan.cost)}</button>` : ''}
        ${next ? '<button id="guide-show" class="quiet">Show next star</button>' : ''}
        ${saved ? '<button id="guide-remove" class="quiet">Unpin route</button>' : ''}
      </div>
      <section class="guide-sketch">
        <h3>Try a build</h3>
        <p>Explore all ${starCount(Object.keys(TALENTS).length - 1)} with your current equipment. Each level gives one point. The current level cap is ${LEVEL_CAP}.</p>
        <div class="guide-acts">
          <button class="quiet" data-study="${LEVEL_CAP}">Level ${LEVEL_CAP}<small>Current cap</small></button>
          <button class="quiet" data-study="${LEVEL_HORIZON}">Level ${LEVEL_HORIZON}<small>Future preview</small></button>
        </div>
        <p class="guide-help">Start from ${saved ? 'your pinned route' : 'your current stars'} or reset the preview. Planning never spends real points.</p>
      </section>
    </div>`);
  if (next) $('guide-show').onclick = () => { box.close(); choose(next); };
  if (plan) $('guide-buy').onclick = () => {
    box.close();
    reviewStars(ui, plan, commit, saved ? 'Pinned route' : path.name);
  };
  if (saved) $('guide-remove').onclick = e => {
    if (!e.currentTarget.dataset.sure) {
      e.currentTarget.dataset.sure = '1';
      e.currentTarget.textContent = 'Remove pin?';
      return;
    }
    delete hero.starPlans[id];
    if (!Object.keys(hero.starPlans).length) delete hero.starPlans;
    ui.g.save();
    box.close();
    ui.render();
  };
  for (const b of box.querySelectorAll('[data-study]')) b.onclick = () => {
    box.close();
    ui.skyStudy = study(ui, +b.dataset.study);
    ui.render();
    ($('fill-study').disabled ? $('study-stats') : $('fill-study')).focus({ preventScroll: true });
  };
  box.showModal();
  ($('guide-buy') || $('guide-show') || box.querySelector('[data-study]')).focus({ preventScroll: true });
}

function study(ui, level) {
  const owner = ui.g.s, draft = chartDraft(owner, level);
  const g = {
    s: draft, threat: ui.g.threat, draftName: 'Level ' + level, planning: true,
    canChart: k => canChartStar(draft, k),
    applyStarPlan(plan, undo) {
      if (!plan || !(undo ? plan.undo(draft) : plan.apply(draft))) return false;
      sfx((undo ? plan.removed : plan.gained).length ? 'star' : 'refundstars');
      return true;
    },
  };
  const book = {
    g, owner, kept: layout(draft), i: ui.i, tab: 'stars', star: 'root',
    render: () => ui.render(), toast: message => ui.toast(message),
  };
  return book;
}

// Switching panels, keyboard shortcuts and the close button all use this
// prompt. A phone rotation must not silently accept a smaller replacement.
function confirmPlan(ui, leave, replace = false) {
  if ($('plan-confirm')) return;
  const book = ui.skyStudy, { owner, g: { s: draft } } = book;
  const pinned = owner.starPlans?.[pathId(draft)], n = spentStars(draft);
  const notice = pinned ? `This will replace your level ${pinned.level} pin (${starCount(pinned.stars.length)}) with ${starCount(n)} at level ${draft.lvl}.` :
    `Pin ${starCount(n)} to ${pathOf(draft).name} to keep this route. Your hero’s stars stay unchanged.`;
  const box = starDialog('plan-confirm', replace ? 'Replace pinned route?' : 'Keep this route?', `
    <div class="sky-choices scroll">
      <p>${notice}</p>
      <div class="guide-acts">
        <button id="plan-save" class="main">${pinned ? 'Replace pin' : 'Pin route'}</button>
        <button id="plan-back" class="quiet">Keep editing</button>
        ${replace ? '' : '<button id="plan-discard" class="quiet">Discard preview</button>'}
      </div>
    </div>`);
  $('plan-back').onclick = () => box.close();
  const done = keep => {
    if (ui.skyStudy !== book || ui.g.s !== owner) return box.close();
    if (keep) {
      if (!pinRoute(owner, draft)) return;
      ui.g.save();
    }
    book.kept = layout(draft);
    box.close();
    leave();
  };
  $('plan-save').onclick = () => done(true);
  if (!replace) $('plan-discard').onclick = () => done(false);
  box.showModal();
  $('plan-back').focus({ preventScroll: true });
}

export function pendingPlan(ui, leave) {
  const book = ui.skyStudy;
  if (!book || book.owner !== ui.g.s || !spentStars(book.g.s) || book.kept === layout(book.g.s)) return false;
  confirmPlan(ui, leave);
  return true;
}

function renderStudy(ui, book) {
  const { g, owner } = book, draft = g.s, saved = owner.starPlans?.[pathId(draft)];
  g.st = statsOf(draft.gear, draft.talents, draft.lvl, draft);
  const same = saved && saved.level === draft.lvl && saved.stars.join() === purchaseOrder(draft.talents).join();
  $('pname').textContent = 'Plan · Lv ' + draft.lvl;
  $('purse').innerHTML = `<b>${draft.pts}</b> left <button id="exit-study" class="quiet">Exit plan</button>`;
  const body = $('pbody');
  body.className = 'v-study';
  body.innerHTML = `<div class="study-band">
      <span>Preview only <small>· Pin this route to keep it.</small></span>
      <button class="quiet" id="fill-study" ${draft.pts ? '' : 'disabled'}>Suggest<span> stars</span></button>
      <button class="quiet" id="study-stats">Stats</button>
      <button class="main" id="pin-study" ${same || !spentStars(draft) ? 'disabled' : ''}>${same ? 'Pinned' : saved ? 'Update pin' : 'Pin route'}</button>
    </div>
    <div id="study-page" class="v-stars"></div>`;
  const { commit } = starPanel(book, $('study-page'));
  $('study-stats').onclick = () => openSheet(ui.g, {
    preset: { name: pathOf(draft).name + ' · Level ' + draft.lvl, change: draft, study: true },
  });
  $('fill-study').onclick = () => {
    const route = guidePlan(draft, suggestedRoute(pathId(draft)));
    reviewStars(book, route, commit, pathOf(draft).name);
  };
  const pinned = () => {
    book.kept = layout(draft);
    ui.render();
    $('exit-study').focus({ preventScroll: true });
  };
  $('pin-study').onclick = () => {
    if (saved) return confirmPlan(ui, pinned, true);
    if (ui.g.s !== owner || !pinRoute(owner, draft)) return;
    ui.g.save();
    pinned();
  };
  const exit = () => {
    ui.skyStudy = null;
    ui.render();
    $('plan-stars').focus({ preventScroll: true });
  };
  $('exit-study').onclick = () => { if (!pendingPlan(ui, exit)) exit(); };
}

export function starRoom(ui) {
  if (ui.skyStudy?.owner === ui.g.s) return renderStudy(ui, ui.skyStudy);
  const controls = starPanel(ui);
  const button = document.createElement('button');
  button.className = 'quiet';
  button.id = 'plan-stars';
  button.setAttribute('aria-haspopup', 'dialog');
  button.textContent = pinnedRoute(ui.g.s) ? 'Pinned route' : 'Plan';
  button.onclick = () => options(ui, controls);
  $('purse').append(button);
}
