// Both Gear and the chart can open this dialog. Claims move items into the
// bag without auto-equipping, melting or changing any saved build.
import { BAG_SIZE, SLOTS, colorOf, itemLines, setOf } from './items.js';
import { BAG_VIEWS, inBuild, itemKey } from './inventory.js';
import { wanted } from './wanted.js';
import { matchingItems } from './bag_query.js';
import { signatureText, tradeoffs } from './gear_actions.js';
import { claimItems, collectIslandItems, islandItems } from './hold.js';
import { openSheet } from './stat_panel.js';
import { manageGear } from './gear_manager.js';
import { sfx } from './audio.js';

const $ = id => document.getElementById(id);
const options = entries => entries.map(([key, label]) => `<option value="${key}">${label}</option>`).join('');
const show = ['all', 'wanted', 'champion', 'set', 'myth', 'signature', 'trophy', 'locked', 'builds', 'crafted', 'rare'];
const describe = (ui, it) => {
  const h = ui.g.s, worn = h.gear[it.slot], set = setOf(it);
  const labels = [it.locked && 'Locked', inBuild(h, it) && 'Saved in a build', set?.name].filter(Boolean);
  const n = set ? Object.values(h.gear).filter(w => w.set === it.set && w.slot !== it.slot).length + 1 : 0;
  const lines = itemLines(it, n).filter(l => l.kind !== 'signature');
  return `<div class="cargo-head" style="--c:${colorOf(it)}">${ui.icon(it)}<div>${ui.head(it)}
    ${labels.length ? `<small>${labels.join(' · ')}</small>` : ''}</div></div>
    <div class="cargo-actions">
      <button id="claim-one" class="main" ${h.bag.length >= BAG_SIZE ? 'disabled' : ''}>Claim item</button>
      <button id="compare-held" class="quiet">Compare stats</button>
    </div>
    ${signatureText(it)}
    <ul class="cargo-lines">${lines.map(l => `<li class="${l.kind} ${l.on ? 'on' : ''}">${l.text}</li>`).join('')}</ul>
    ${tradeoffs(h, it, worn)}`;
};

export function openHold(ui, inspect, island = false) {
  if ($('ship-hold')) return;
  const g = ui.g, hero = g.s, chart = !$('voyage').hidden;
  if (island && (!chart || !islandItems(g).length)) return;
  const source = island ? 'Island loot' : 'Ship’s hold';
  const search = island ? 'Search island loot' : 'Search the hold';
  const types = island ? ['all', 'rare'] : show.filter(k => k !== 'wanted' || hero.wanted);
  const trigger = document.activeElement?.id;
  const modal = document.createElement('dialog');
  modal.id = 'ship-hold';
  modal.setAttribute('aria-labelledby', 'hold-title');
  modal.innerHTML = `<div class="report-top"><h2 id="hold-title">${source}</h2>
      <button id="hold-close" aria-label="Close ${source.toLowerCase()}"></button></div>
    <div class="cargo-scroll scroll">
      <div class="cargo-space"><span id="hold-capacity"></span>
        ${island ? '' : '<button id="hold-sort">Manage gear</button>'}
        <button class="quiet" id="hold-gear">${island ? 'Manage bag' : 'Gear'}</button></div>
      <input id="hold-search" type="search" class="item-search" placeholder="${search}" aria-label="${search}" maxlength="80" spellcheck="false" autocomplete="off">
      <div class="cargo-controls"><div class="bag-filter">
        <select id="hold-slot" aria-label="Filter by slot">${options([['', 'All slots'], ...Object.entries(SLOTS)])}</select>
        <select id="hold-type" aria-label="Filter by type">${options(types.map(key => [key, BAG_VIEWS[key]]))}</select>
      </div><button id="claim-matching"></button></div>
      <p id="cargo-note" role="status"></p>
      <div class="cargo-body"><div id="cargo-picks" class="scroll" role="group" aria-label="${source}"></div>
        <div id="cargo-details"></div></div>
      <p class="cargo-help">${island ? 'These drops stay on this island when you sail. Claiming puts them in your bag, with the highest rarity first. Your equipped gear stays in place.' :
        'The ship keeps missed champion prizes, set pieces, mythics and wanted rolls, plus bonus rewards and build overflow. Claimed items go into your bag.'}</p>
    </div>`;
  document.body.append(modal);
  const descriptions = new Map(), picks = $('cargo-picks'), input = $('hold-search');
  let last, selected = inspect, chosen = !!inspect, manage = false, updated = false;
  function claim(items) {
    if (g.s !== hero || (island && $('voyage').hidden)) return;
    const taken = island ? collectIslandItems(g, items) : claimItems(hero, items);
    if (!taken.length) return draw();
    last = taken[0];
    const desc = taken.length === 1 ? last.name : taken.length + ' items';
    const saved = g.dev || g.save();
    sfx('claim');
    draw(saved ? desc + ' moved to your bag.' : 'In your bag for this session. Export your crew to keep it.');
    const focus = $('claim-one')?.disabled ? $('hold-gear') : $('claim-one') || $('hold-gear');
    focus.focus({ preventScroll: true });
    focus.scrollIntoView({ block: 'nearest' });
  }
  function draw(message) {
    const slot = $('hold-slot').value, type = $('hold-type').value;
    const stock = island ? islandItems(g) : hero.parcel;
    const list = matchingItems(hero, stock, { slot, view: type, search: input.value, descriptions });
    const free = Math.max(0, BAG_SIZE - hero.bag.length);
    const n = Math.min(free, list.length);
    if (!list.includes(selected)) {
      selected = list[0];
      chosen = false;
    }
    $('hold-capacity').textContent = (island ? 'Island ' : 'Hold ') + stock.length + ' · Bag ' + hero.bag.length + ' / ' + BAG_SIZE;
    $('claim-matching').disabled = !n;
    $('claim-matching').textContent = !free ? 'Bag full' : !list.length ? 'None shown' :
      n < list.length ? 'Claim first ' + n : 'Claim shown (' + n + ')';
    $('cargo-note').textContent = message || (!stock.length ? (island ? 'Nothing left to collect.' : 'The hold is empty.') :
      !list.length ? 'Nothing matches these filters.' : !free ? (island ? 'Make room in your bag before claiming more.' :
        'Bag full. Open Manage gear to equip, store or scrap items directly.') :
      list.length + ' shown · ' + free + ' free in your bag');
    picks.innerHTML = list.map((it, i) => {
      const match = wanted(hero, it);
      return `<button data-held="${i}" class="quiet" aria-pressed="${it === selected}" tabindex="${it === selected ? 0 : -1}"
        aria-label="${it.name}, level ${it.il}${match ? ', wanted roll' : ''}${it.locked ? ', locked' : ''}" title="${it.name}" style="--c:${colorOf(it)}">
        ${ui.icon(it)}${match ? '<i class="wanted-mark" aria-hidden="true">✦</i>' : ''}${it.locked ? '<b class="padlock" aria-hidden="true"></b>' : ''}
        <span>${it.name}<small>${ui.kind(it)} · Lv ${it.il}</small></span>
      </button>`;
    }).join('');
    let active = picks.querySelector('[aria-pressed=true]');
    function select(b) {
      if (!b) return;
      if (active) {
        active.tabIndex = -1;
        active.setAttribute('aria-pressed', 'false');
      }
      active = b;
      b.tabIndex = 0;
      b.setAttribute('aria-pressed', 'true');
      selected = list[Number(b.dataset.held)];
      chosen = true;
      sfx('inspect');
      detail();
    }
    picks.onclick = e => select(e.target.closest('[data-held]'));
    picks.onkeydown = e => {
      if (!active || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
      const i = Number(active.dataset.held), last = list.length - 1;
      const columns = getComputedStyle(picks).gridTemplateColumns.split(' ').length;
      const next = { ArrowLeft: i - 1, ArrowRight: i + 1, ArrowUp: i - columns,
        ArrowDown: i + columns, Home: 0, End: last }[e.key];
      if (!Number.isInteger(next)) return;
      e.preventDefault();
      const target = picks.children[Math.min(last, Math.max(0, next))];
      if (target !== active) select(target);
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'nearest' });
    };
    function detail() {
      $('cargo-details').innerHTML = selected ? describe(ui, selected) : '';
      if (!selected) return;
      $('compare-held').onclick = () => openSheet(g, { candidate: selected, island });
      $('claim-one').onclick = () => claim([selected]);
    }
    picks.scrollTop = 0;
    picks.scrollLeft = 0;
    $('claim-matching').onclick = () => claim(list);
    detail();
  }
  input.oninput = () => draw();
  modal.onkeydown = e => {
    if (e.key !== '/' || e.target === input || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    e.preventDefault();
    input.focus();
    input.select();
  };
  input.onkeydown = e => {
    if ((e.key === 'ArrowDown' || e.key === 'Enter') && !e.isComposing) {
      e.preventDefault();
      picks.querySelector('[tabindex="0"]')?.focus();
      return;
    }
    if (e.key !== 'Escape' || !e.currentTarget.value || e.isComposing) return;
    e.preventDefault();
    e.currentTarget.value = '';
    draw();
  };
  $('hold-slot').onchange = $('hold-type').onchange = () => { selected = null; draw(); };
  $('hold-close').onclick = () => modal.close();
  if (!island) $('hold-sort').onclick = () => manageGear(ui, {
    start: selected,
    autoSelected: !chosen && !input.value.trim() && !$('hold-slot').value && $('hold-type').value === 'all',
    closed(changed) {
      if (!changed) return;
      descriptions.clear();
      const view = $('hold-type').value;
      $('hold-type').innerHTML = options(show.filter(k => k !== 'wanted' || hero.wanted).map(k => [k, BAG_VIEWS[k]]));
      $('hold-type').value = view === 'wanted' && !hero.wanted ? 'all' : view;
      updated = true;
      if (!hero.bag.includes(last)) last = null;
      draw();
    },
  });
  $('hold-gear').onclick = () => {
    manage = true;
    modal.close();
  };
  modal.onclose = () => {
    modal.remove();
    if (last) {
      ui.resetBag();
      ui.sel = last;
    }
    // Claiming the last item removes the hold button. Follow the item
    // into Gear, or return to a visible control on the chart.
    let target;
    if (chart && !manage) {
      ui.redrawChart();
      target = trigger && $(trigger);
      if (!target || !$('voyage').contains(target)) target = (island ? $('review-loot') || $('chart-spoils') : $('claim')) || $('to-gear');
    } else {
      if (chart) ui.openFromChart('gear', island ? 'review-loot' : 'claim', false, last);
      else if (last || manage || updated) ui.keep();
      const cell = last && document.querySelector(`#bag-results [data-item="${itemKey(last)}"]`);
      target = cell || (!manage && $('open-hold')) || $('bag-slot');
    }
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: last && !chart ? 'start' : 'nearest' });
  };
  draw();
  modal.showModal();
  if (inspect) {
    const target = modal.querySelector('[data-held][aria-pressed="true"]');
    target?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    target?.focus({ preventScroll: true });
  }
  sfx('hold');
}
