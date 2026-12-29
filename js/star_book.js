// Browsing never spends a point. Confirm the precise set of stars before
// a multi-star change, and let the ordinary character sheet compare it.
import { ARMS, TALENTS, starArm, starPath } from './stars.js';
import { matchingStars, starCount, starCrest, starReading } from './star_preview.js';
import { pathRank, pathOf } from './paths.js';
import { openSheet } from './stat_panel.js';
import { reportsOf } from './combat_report.js';
import { recentSuggestions } from './star_suggestions.js';

const scopes = { keys: 'Keystones', crowns: 'Crowns', bright: 'Bright', all: 'All', owned: 'Charted' };
const crest = k => `<img src="${starCrest(k)}" alt="" draggable="false">`;

export function starDialog(id, title, content) {
  const box = document.createElement('dialog');
  box.id = id;
  box.setAttribute('aria-labelledby', id + '-title');
  box.innerHTML = `<div class="report-top"><h2 id="${id}-title">${title}</h2>
    <button class="star-dismiss" aria-label="Close"></button></div>${content}`;
  box.querySelector('.star-dismiss').onclick = () => box.close();
  box.onclose = () => box.remove();
  document.body.append(box);
  return box;
}

export function starBook(ui, choose, initial = 'keys') {
  if (document.getElementById('star-guide')) return;
  const hero = ui.g.s;
  const picks = recentSuggestions(hero, reportsOf(hero));
  let scope = initial;
  const box = starDialog('star-guide', 'Find a star', `
    <div class="guide-controls">
      <div class="guide-query">
        <input type="search" id="star-search" maxlength="64" aria-label="Search stars by name, skill or effect"
          class="item-search" spellcheck="false" autocomplete="off" placeholder="Name, skill or effect…">
        <select id="star-arm" aria-label="Constellation">
          <option value="">All arms</option>${Object.entries(ARMS).map(([id,name]) => `<option value="${id}">${name}</option>`).join('')}
        </select>
      </div>
      <div class="guide-tabs" role="group" aria-label="Show stars">${Object.entries(scopes).map(([id, label]) =>
        `<button data-scope="${id}">${label} <b></b></button>`).join('')}</div>
    </div>
    <div class="guide-summary"><span id="star-found" aria-live="polite"></span><span>${hero.pts} to chart</span></div>
    <div class="guide-grid scroll" id="star-guide-results"></div>`);
  const $ = selector => box.querySelector(selector);
  const search = $('#star-search'), arm = $('#star-arm'), grid = $('#star-guide-results');
  const filters = [...box.querySelectorAll('[data-scope]')];
  const cards = new Map();
  function card(k) {
    if (cards.has(k)) return cards.get(k);
    const t = TALENTS[k], n = starPath(hero.talents, k, true).length, on = hero.talents[k];
    const note = starReading(hero, k);
    const pick = picks.find(p => p.k === k);
    const state = on ? 'Charted' : starCount(n);
    const html = `<button data-star="${k}" class="guide-star${on ? ' on' : n <= hero.pts ? ' ready' : ''}">
      ${crest(k)}<span><small>${ARMS[starArm(k)]}<strong>${state}</strong></small><b>${t.name}</b>
        ${pick ? `<span class="star-reason">Last fight · ${pick.why}</span>` : ''}
        <span>${t.text}</span>${note ? `<em>${note}</em>` : ''}</span></button>`;
    cards.set(k, html);
    return html;
  }
  function draw() {
    const get = key => matchingStars(hero.talents, { scope: key, search: search.value, arm: arm.value });
    const matches = get(scope);
    if (scope === 'keys' && picks.length) {
      const rank = k => picks.findIndex(p => p.k === k) + 1 || picks.length + 1;
      matches.sort((a, b) => rank(a) - rank(b));
    }
    for (const b of filters) {
      const id = b.dataset.scope;
      b.setAttribute('aria-pressed', String(scope === id));
      b.querySelector('b').textContent = get(id).length;
    }
    $('#star-found').textContent = matches.length ? 'Select a star to see its path.' : 'No matches.';
    const more = scope !== 'all' && get('all').length;
    grid.innerHTML = matches.length ? matches.map(card).join('') : `<div class="guide-empty">
      ${scope === 'owned' && !search.value && !arm.value ? 'No stars charted yet.' : 'No stars match these filters.'}
      <button id="star-guide-reset" class="quiet">${more ? 'Search all stars' : 'Show all stars'}</button></div>`;
    grid.scrollTop = 0;
    if ($('#star-guide-reset')) $('#star-guide-reset').onclick = () => {
      scope = 'all';
      if (!more) search.value = arm.value = '';
      draw();
      search.focus();
    };
  }
  for (const b of filters) b.onclick = () => { scope = b.dataset.scope; draw(); };
  arm.onchange = search.oninput = draw;
  search.onkeydown = e => {
    if (e.isComposing) return;
    if (e.key === 'Escape' && search.value) {
      e.preventDefault();
      search.value = '';
      draw();
    }
    if (e.key === 'ArrowDown' || e.key === 'Enter') {
      e.preventDefault();
      $('#star-guide-results button')?.focus();
    }
  };
  grid.onclick = e => {
    const id = e.target.closest('[data-star]')?.dataset.star;
    if (!id) return;
    box.close();
    if (hero === ui.g.s && ui.tab === 'stars') choose(id);
  };
  draw();
  box.showModal();
  if (initial === 'all' && !ui.i.touch) search.focus();
  else $('[aria-pressed="true"]').focus({ preventScroll: true });
}

export function rankNotice(hero, after) {
  const before = pathRank(hero), later = pathRank({ ...hero, talents: after });
  if (before === later) return '';
  const talents = pathOf(hero).talents.slice(Math.min(before, later), Math.max(before, later));
  const losing = before > later;
  return `<p class="rank-change${losing ? ' lost' : ''}">${losing ? 'Lose' : 'Unlock'} · ${talents.map(t => t[0]).join(' · ')}</p>`;
}

export function reviewStars(ui, plan, commit, guide) {
  if (!plan || document.getElementById('star-review')) return;
  const { target, cost, keys, after } = plan, hero = ui.g.s;
  const refund = cost < 0, name = TALENTS[target].name;
  const total = starCount(keys.length);
  const title = guide || (refund ? 'Refund ' : 'Path to ') + name;
  const reason = guide ? (ui.g.planning ? 'Preview these stars on the plan. Your hero stays unchanged.' :
    'Spend only unallocated points. Your current stars, equipment and abilities stay in place.') : refund ? `These stars would lose their connection to ${TALENTS.root.name}. Connected stars and saved builds stay in place.` :
    'Each star costs one point. The route avoids buying other keystones or crowns.';
  const effects = rankNotice(hero, after);
  const box = starDialog('star-review', title, `
    <div class="route-body scroll"><p>${reason}</p>${effects}
      <ol>${keys.map(k => `<li class="${TALENTS[k].key || TALENTS[k].crown ? 'major' : ''}">${crest(k)}
        <div><b>${TALENTS[k].name}</b> <small>${ARMS[starArm(k)]}</small><p>${TALENTS[k].text}</p></div></li>`).join('')}</ol>
    </div>
    <div class="route-outcome"><span role="status" id="star-route-result">${plan.affordable ?
      'Unspent stars · ' + hero.pts + ' → ' + (hero.pts - cost) : 'Need ' + starCount(cost - hero.pts) + ' more'}</span>
      <button id="star-route-compare" class="quiet">Compare stats</button></div>
    <div class="route-actions"><button class="quiet" id="star-route-back">Back</button>
      <button id="star-route-apply" class="main" ${plan.affordable ? '' : 'disabled'}>${refund ? 'Refund' : ui.g.planning ? 'Preview' : 'Chart'} ${total}</button></div>`);
  const $ = selector => box.querySelector(selector);
  $('#star-route-compare').onclick = () => {
    if (ui.g.s === hero) openSheet(ui.g, { preset: { name: title, change: { talents: after } } });
  };
  $('#star-route-back').onclick = () => box.close();
  $('#star-route-apply').onclick = () => {
    if (ui.tab === 'stars' && commit(plan)) {
      box.close();
      document.querySelector('#chart .sel')?.focus({ preventScroll: true });
    }
    else {
      $('#star-route-result').textContent = 'Your stars changed. Check the path again.';
      $('#star-route-apply').disabled = $('#star-route-compare').disabled = true;
    }
  };
  box.showModal();
  $('#star-route-back').focus({ preventScroll: true });
}
