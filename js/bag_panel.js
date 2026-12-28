// The filter controls stay mounted while typing, including on a phone.
// Only the result area changes. Each bulk action closes over this exact list.
import { BAG_SIZE, SLOTS } from './items.js';
import { BAG_VIEWS } from './inventory.js';
import { BAG_ORDERS, bagSelection } from './bag_query.js';
import { reviewBag } from './bag_review.js';

const $ = id => document.getElementById(id);
const columns = grid => getComputedStyle(grid).gridTemplateColumns.split(' ').length;
const options = (entries, current) => entries.map(([key, text]) =>
  `<option value="${key}" ${current === key ? 'selected' : ''}>${text}</option>`).join('');

export function bagTools(ui) {
  const count = ui.g.s.bag.filter(it => it.fresh).length;
  const views = { ...BAG_VIEWS, fresh: count ? `New (${count})` : 'New' };
  if (!ui.g.s.wanted) {
    delete views.wanted;
    if (ui.bagView === 'wanted') ui.bagView = 'all';
  }
  return `<div class="bag-filter">
      <select aria-label="Filter bag by slot" id="bag-slot">${options([['', 'All slots'], ...Object.entries(SLOTS)], ui.bagSlot)}</select>
      <select aria-label="Filter bag by type" id="bag-view">${options(Object.entries(views), ui.bagView)}</select>
    </div>
    <div class="bag-filter bag-find">
      <input type="search" id="bag-search" aria-label="Search items, stats, skills or bosses" placeholder="Search gear…" title="Search gear, stats, skills or bosses" aria-keyshortcuts="/" maxlength="80" spellcheck="false" autocomplete="off" enterkeyhint="search">
      <select aria-label="Sort bag" id="bag-order">${options(Object.entries(BAG_ORDERS), ui.bagOrder)}</select>
    </div>
    <div id="bag-results"></div>`;
}

// On a phone the first bag row can be a full screen below the doll.
// Keep a way back next to the shards, even with a card docked below it.
function syncJump() {
  const jump = $('jump-bag');
  if (!jump) return;
  const body = $('pbody'), worn = body.querySelector('.wear');
  if (!worn) return;
  const range = body.scrollHeight - body.clientHeight;
  jump.hidden = range < 20;
  const up = body.scrollTop > Math.min(worn.offsetHeight, range) / 2;
  if (jump.dataset.up === String(up)) return;
  jump.dataset.up = String(up);
  jump.textContent = up ? 'Worn ↑' : 'Bag ↓';
  jump.classList.toggle('dot', !up && !!jump.dataset.fresh);
  jump.setAttribute('aria-label', up ? 'Show worn gear' : 'Show bag' + (jump.dataset.fresh ? `, ${jump.dataset.fresh} new` : ''));
}

function bindJump(ui) {
  const body = $('pbody');
  if (getComputedStyle(body).display !== 'flex') return;
  const jump = document.createElement('button');
  jump.id = 'jump-bag';
  jump.className = 'quiet';
  jump.dataset.fresh = ui.g.s.bag.filter(it => it.fresh).length || '';
  $('purse').prepend(jump);
  jump.onclick = () => {
    const up = jump.dataset.up === 'true';
    if (ui.sel) {
      ui.sel = null;
      ui.keep();
    }
    body.scrollTop = up ? 0 : body.querySelector('.wear').offsetHeight;
    syncJump();
    const focus = up ? $('inspect') : body.querySelector('.bag button') || $('bag-slot');
    focus.focus({ preventScroll: true });
  };
  body.addEventListener('scroll', syncJump, { passive: true });
  syncJump();
}

export function bindBag(ui, pick) {
  const g = ui.g, s = g.s, results = $('bag-results'), input = $('bag-search');
  const values = new Map(s.bag.map(it => [it, g.worth(it)]));
  input.value = ui.bagSearch || '';
  function draw() {
    const fresh = ui.bagView === 'fresh';
    const active = ui.bagSlot || ui.bagView && ui.bagView !== 'all' || input.value.trim();
    const { bag, below, junk, upgrades } = bagSelection(s, {
      slot: ui.bagSlot, view: ui.bagView, search: input.value, order: ui.bagOrder,
    }, values);
    if (s.bag.includes(ui.sel) && !bag.includes(ui.sel)) {
      ui.sel = null;
      $('card').replaceChildren();
    }
    results.innerHTML = `
      <div class="cap"><span>Bag <b>${s.bag.length}</b> / ${BAG_SIZE}</span>
        <button id="best" ${upgrades.length ? '' : 'disabled'}>Wear best</button>
        <button id="junk" ${junk.length ? '' : 'disabled'}>Scrap ${junk.length || 'none'}</button></div>
      ${active ? `<div class="filtered"><span role="status">${!bag.length ? 'No matches' : fresh ? bag.length + ' new' : bag.length + ' shown · actions apply to these items'}</span>
        ${fresh && bag.length ? '<button id="mark-seen" class="quiet" aria-label="Mark the shown items as seen">Mark as seen</button>' : ''}
        <button id="clear-bag">${fresh ? 'Show all' : 'Clear'}</button></div>` : ''}
      <div class="bag" role="group" aria-label="Items in bag">${bag.map(it => ui.cell(it, it.slot, s.gear[it.slot] ? values.get(it) : Infinity)).join('')}</div>
      ${s.bag.length ? '' : '<p class="note">Your bag is empty.</p>'}`;
    const grid = results.querySelector('.bag'), cols = columns(grid);
    const target = Math.max(active ? 1 : 2, Math.ceil(bag.length / cols)) * cols;
    // Finish the last visible row without implying more free slots than
    // the bag actually has. The grid can change width on rotation.
    const pad = Math.max(0, Math.min(BAG_SIZE - s.bag.length, target - bag.length));
    grid.insertAdjacentHTML('beforeend', '<i class="cell" aria-hidden="true"></i>'.repeat(pad));
    const focus = grid.querySelector('.sel') || grid.querySelector('button');
    for (const cell of grid.querySelectorAll('button')) cell.tabIndex = cell === focus ? 0 : -1;
    $('best').onclick = () => reviewBag(ui, upgrades);
    $('junk').onclick = () => reviewBag(ui, junk.map(it => ({ it })), below);
    if ($('mark-seen')) $('mark-seen').onclick = () => {
      for (const it of bag) delete it.fresh;
      ui.bagView = 'all';
      g.save();
      ui.keep();
      $('bag-view').focus({ preventScroll: true });
    };
    if ($('clear-bag')) $('clear-bag').onclick = () => {
      ui.resetBag();
      ui.keep();
      $('bag-slot').focus({ preventScroll: true });
    };
    ui.pickCells(pick);
  }
  for (const [id, key] of [['bag-slot', 'bagSlot'], ['bag-view', 'bagView'], ['bag-order', 'bagOrder']]) {
    $(id).onchange = e => { ui[key] = e.target.value; draw(); };
  }
  input.oninput = () => { ui.bagSearch = input.value; draw(); };
  input.onkeydown = e => {
    if (e.isComposing) return;
    if (e.key === 'Escape' && input.value) {
      e.preventDefault();
      e.stopPropagation();
      input.value = ui.bagSearch = '';
      draw();
    } else if (e.key === 'Enter' || e.key === 'ArrowDown') {
      e.preventDefault();
      const cell = results.querySelector('.bag button');
      cell?.focus();
      if (cell && !cell.classList.contains('sel')) cell.click();
    }
  };
  // After a review, return the bag's one tab stop to the surviving item
  // that received focus. Keep the other items reachable by their arrows.
  results.addEventListener('focusin', e => {
    if (!e.target.matches('.bag button')) return;
    for (const cell of results.querySelectorAll('.bag button')) cell.tabIndex = cell === e.target ? 0 : -1;
  });
  results.onkeydown = e => {
    if (!e.target.matches('.bag button') || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (e.key === 'Enter' && e.target.classList.contains('sel')) {
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat) ($('eq') || $('compare-item'))?.focus();
      return;
    }
    const cols = columns(e.target.parentElement);
    const cells = [...results.querySelectorAll('.bag button')];
    const i = cells.indexOf(e.target);
    const at = { ArrowLeft: i - 1, ArrowRight: i + 1, ArrowUp: i - cols,
      ArrowDown: i + cols, Home: 0, End: cells.length - 1 }[e.key];
    if (at === undefined) return;
    e.preventDefault();
    e.stopPropagation();
    const next = cells[at];
    if (!next || next === e.target) return;
    next.focus();
    if (!next.classList.contains('sel')) next.click();
  };
  draw();
  bindJump(ui);
}
