// A route can cost more points than a veteran has left. Let the player
// choose refunds without changing the live fight or any saved outfit.
import { ARMS, TALENTS, starArm, tradeStars } from './stars.js';
import { matchingStars, starCount, starCrest, starReading } from './star_preview.js';
import { starDialog, rankNotice } from './star_book.js';
import { openSheet } from './stat_panel.js';
import { sfx } from './audio.js';

const crest = k => `<img alt="" draggable="false" src="${starCrest(k)}">`;
const names = list => list.map(k => TALENTS[k].name).join(' · ');
const keys = list => list.filter(k => TALENTS[k].key || TALENTS[k].crown);

function options(hero, target, picked, plan) {
  const map = new Map();
  for (const k of Object.keys(hero.talents)) {
    if (k === 'root' || !hero.talents[k]) continue;
    const selected = picked.includes(k), dropped = !selected && plan.removed.includes(k);
    const possible = dropped ? null : tradeStars(hero, target, selected ? picked.filter(q => q !== k) : [...picked, k]);
    const lost = possible ? possible.removed.filter(q => !plan.removed.includes(q)) : [];
    const risk = keys(lost);
    const rank = !possible ? 4 : risk.length ? 3 : lost.length > 1 ? 2 : possible.cost >= plan.cost ? 1 : 0;
    let note = dropped ? 'Also refunded' : !possible ? 'Needed for this path' : selected ? 'Keep this star' :
      lost.length === 1 ? 'Refund 1' : 'Refund ' + lost.length;
    if (!selected && possible && possible.gained.length > plan.gained.length) note += ' · Longer path';
    map.set(k, { selected, dropped, possible, risk, rank, note });
  }
  return map;
}

function choice(k, row) {
  const { selected, dropped, possible, risk, note } = row;
  return `<button class="guide-star trade-choice ${selected ? 'picked' : dropped ? 'dropped' : ''}"
      data-release="${k}" aria-pressed="${selected}" ${possible ? '' : 'disabled'}>
    ${crest(k)}<span>
      <small>${ARMS[starArm(k)]}<strong>${note}</strong></small>
      <b>${TALENTS[k].name}</b><span>${TALENTS[k].text}</span>
      ${risk.length && !selected ? `<em>Gives up ${names(risk)}</em>` : ''}
    </span></button>`;
}

function reviewList(title, list, picked) {
  return `<section><h3>${title} · ${list.length}</h3><ol>${list.map(k =>
    `<li class="${TALENTS[k].key || TALENTS[k].crown ? 'major' : ''}">${crest(k)}<div><b>${TALENTS[k].name}</b>
      <small>${picked && !picked.includes(k) ? 'Disconnected' : ARMS[starArm(k)]}</small>
      <p>${TALENTS[k].text}</p></div></li>`).join('')}</ol></section>`;
}

export function reassignStars(ui, target, commit) {
  const hero = ui.g.s;
  const start = tradeStars(hero, target);
  if (!start || document.getElementById('star-exchange')) return;
  const box = starDialog('star-exchange', 'Reassign stars', `
    <div class="trade-target">${crest(target)}<div><b>${TALENTS[target].name}</b>
      <p>${TALENTS[target].text}</p></div></div>
    <div class="guide-controls">
      <div class="guide-query">
        <input id="trade-search" type="search" maxlength="64" aria-label="Search charted stars" class="item-search"
          placeholder="Search charted stars…" autocomplete="off" spellcheck="false">
        <select id="trade-arm" aria-label="Constellation">
          <option value="">All arms</option>${Object.entries(ARMS).map(([k, name]) => `<option value="${k}">${name}</option>`).join('')}
        </select>
      </div>
      <button id="trade-clear" class="quiet">Clear</button>
    </div>
    <div id="trade-choices" class="guide-grid scroll"></div>
    <div id="trade-review" class="route-body scroll" hidden></div>
    <div class="trade-foot">
      <div id="trade-status" role="status"></div>
      <div class="trade-buttons">
        <button id="trade-apply" class="main" hidden>Apply changes</button>
        <button id="trade-back" class="quiet">Cancel</button>
        <button id="trade-stats" class="quiet">Compare stats</button>
        <button id="trade-next" class="main">Review</button>
      </div>
    </div>`);
  const $ = selector => box.querySelector(selector);
  const grid = $('#trade-choices'), review = $('#trade-review'), status = $('#trade-status');
  const controls = $('.guide-controls'), arm = $('#trade-arm'), search = $('#trade-search'), clear = $('#trade-clear');
  const back = $('#trade-back'), compare = $('#trade-stats'), next = $('#trade-next'), apply = $('#trade-apply');
  let picked = [], plan = start, reviewing = false, stale = false;
  let rows = options(hero, target, picked, plan);
  // The order stays put when the cost of a neighbouring branch changes.
  const order = [...rows.keys()].sort((a, b) => rows.get(a).rank - rows.get(b).rank);

  function changed() {
    if (!stale && ui.tab === 'stars' && start.current(ui.g.s)) return false;
    stale = true;
    status.textContent = 'Your stars changed. Close this window to choose a route again.';
    controls.inert = grid.inert = review.inert = true;
    apply.disabled = compare.disabled = next.disabled = true;
    back.textContent = 'Close';
    back.focus({ preventScroll: true });
    return true;
  }

  function list(focus = '') {
    const matches = new Set(matchingStars(hero.talents, { scope: 'owned', search: search.value, arm: arm.value }));
    const top = grid.scrollTop;
    grid.innerHTML = order.filter(k => matches.has(k)).map(k => choice(k, rows.get(k))).join('') ||
      '<div class="guide-empty">No charted stars match.<button id="trade-all" class="quiet">Show all</button></div>';
    if ($('#trade-all')) $('#trade-all').onclick = () => {
      arm.value = search.value = '';
      list();
      search.focus();
    };
    grid.scrollTop = focus ? top : 0;
    if (focus) {
      const button = grid.querySelector(`[data-release="${focus}"]`);
      button?.focus({ preventScroll: true });
      button?.scrollIntoView({ block: 'nearest' });
    }
  }

  function draw(focus = '') {
    const remaining = hero.pts - plan.cost;
    const givingUp = keys(plan.removed);
    const total = 'Refund ' + plan.removed.length + ' · Chart ' + plan.gained.length;
    const balance = remaining < 0 ? `Need ${-remaining} more` : `${starCount(remaining)} left`;
    const note = givingUp.length ? 'Gives up ' + names(givingUp) : !picked.length ?
      'Choose stars to refund. Review the whole route before applying.' : 'No keystones or crowns lost.';
    status.innerHTML = `<strong>${total} · ${balance}</strong><span class="${givingUp.length ? 'trade-risk' : ''}">${note}</span>`;
    clear.disabled = !picked.length;
    next.disabled = !picked.length;
    apply.disabled = !plan.affordable || !picked.length || !reviewing;
    next.hidden = grid.hidden = controls.hidden = reviewing;
    review.hidden = apply.hidden = !reviewing;
    back.textContent = reviewing ? 'Adjust' : 'Cancel';
    box.classList.toggle('reviewing', reviewing);
    $('#star-exchange-title').textContent = reviewing ? 'Review changes' : 'Reassign stars';
    if (!reviewing) return list(focus);
    const reading = starReading({ ...hero, talents: plan.after }, target);
    review.innerHTML = `<p>${plan.affordable ? 'Saved builds stay as they are. You can undo this change on the chart.' :
      'Choose more refunds to afford this route.'}${reading ? ` <em>${reading}</em>` : ''}</p>
      ${rankNotice(hero, plan.after)}
      <div>${reviewList('Refund', plan.removed, picked)}${reviewList('Chart', plan.gained)}</div>`;
    review.scrollTop = 0;
  }

  function update(cuts, after, id) {
    if (changed() || reviewing) return;
    picked = cuts;
    plan = after;
    rows = options(hero, target, picked, plan);
    draw(id);
    sfx('focusstar');
  }
  grid.onclick = e => {
    const id = e.target.closest('[data-release]')?.dataset.release;
    const row = rows.get(id);
    if (!row?.possible) return;
    update(row.selected ? picked.filter(k => k !== id) : [...picked, id], row.possible, id);
  };
  arm.onchange = search.oninput = () => { if (!changed()) list(); };
  search.onkeydown = e => {
    if (e.isComposing) return;
    if (e.key === 'Escape' && search.value) {
      e.preventDefault();
      search.value = '';
      list();
    } else if (e.key === 'Enter' || e.key === 'ArrowDown') {
      e.preventDefault();
      grid.querySelector('button:enabled')?.focus();
    }
  };
  clear.onclick = () => {
    arm.value = search.value = '';
    update([], start);
    if (!stale) grid.querySelector('button:enabled')?.focus({ preventScroll: true });
  };
  compare.onclick = () => {
    if (!changed()) openSheet(ui.g, { preset: { name: TALENTS[target].name, change: { talents: plan.after } } });
  };
  next.onclick = () => {
    if (changed() || !picked.length) return;
    reviewing = true;
    draw();
    back.focus({ preventScroll: true });
  };
  back.onclick = () => {
    if (stale || !reviewing) return box.close();
    reviewing = false;
    draw(picked.at(-1));
    if (!grid.contains(document.activeElement)) next.focus({ preventScroll: true });
  };
  box.oncancel = e => {
    if (reviewing && !stale) {
      e.preventDefault();
      back.click();
    }
  };
  apply.onclick = () => {
    if (changed() || !reviewing || !plan.affordable || !picked.length) return;
    if (!commit(plan)) return changed();
    box.close();
    document.querySelector('#chart .sel')?.focus({ preventScroll: true });
  };
  draw();
  box.showModal();
  grid.querySelector('button:enabled')?.focus({ preventScroll: true });
}
