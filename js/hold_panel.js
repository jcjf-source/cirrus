// Both Gear and the chart can open this dialog. Claims move items into the
// bag without auto-equipping, melting or changing any saved build.
import { BAG_SIZE, SLOTS, colorOf, itemLines, setOf } from './items.js';
import { BAG_VIEWS, bagMatches, inBuild } from './inventory.js';
import { signatureText, tradeoffs } from './gear_actions.js';
import { claimItems } from './hold.js';
import { openSheet } from './stat_panel.js';
import { sfx } from './audio.js';

const $ = id => document.getElementById(id);
const options = entries => entries.map(([key, label]) => `<option value="${key}">${label}</option>`).join('');
const show = ['all', 'set', 'myth', 'signature', 'trophy', 'locked', 'builds', 'crafted', 'rare'];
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

export function openHold(ui) {
  if ($('ship-hold')) return;
  const g = ui.g, hero = g.s, chart = !$('voyage').hidden;
  const modal = document.createElement('dialog');
  modal.id = 'ship-hold';
  modal.setAttribute('aria-labelledby', 'hold-title');
  modal.innerHTML = `<div class="report-top"><h2 id="hold-title">Ship’s hold</h2>
      <button id="hold-close" aria-label="Close hold"></button></div>
    <div class="cargo-scroll scroll">
      <div class="cargo-space"><span id="hold-capacity"></span><button class="quiet" id="hold-gear">Manage bag</button></div>
      <div class="cargo-controls"><div class="bag-filter">
        <select id="hold-slot" aria-label="Filter hold by slot">${options([['', 'All slots'], ...Object.entries(SLOTS)])}</select>
        <select id="hold-type" aria-label="Filter hold by type">${options(show.map(key => [key, BAG_VIEWS[key]]))}</select>
      </div><button id="claim-matching"></button></div>
      <p id="cargo-note" role="status"></p>
      <div class="cargo-body"><div id="cargo-picks" class="scroll" role="group" aria-label="Items in the hold"></div>
        <div id="cargo-details"></div></div>
      <p class="cargo-help">The ship keeps missed set pieces and mythics, bonus rewards and build overflow. Claimed items go into your bag. Your gear stays equipped.</p>
    </div>`;
  document.body.append(modal);
  let last, selected, manage = false;
  function claim(items) {
    const taken = claimItems(hero, items);
    if (!taken.length) return draw();
    last = taken[0];
    const desc = taken.length === 1 ? last.name : taken.length + ' items';
    const saved = g.dev || g.save();
    sfx('ui');
    draw(saved ? desc + ' moved to your bag.' : 'In your bag for this session. Export your crew to keep it.');
    const focus = $('claim-one')?.disabled ? $('hold-gear') : $('claim-one') || $('hold-gear');
    focus.focus({ preventScroll: true });
  }
  function draw(message) {
    const slot = $('hold-slot').value, type = $('hold-type').value;
    const list = hero.parcel.filter(it => bagMatches(hero, it, slot, type));
    const free = Math.max(0, BAG_SIZE - hero.bag.length);
    const n = Math.min(free, list.length);
    if (!list.includes(selected)) selected = list[0];
    $('hold-capacity').textContent = 'Hold ' + hero.parcel.length + ' · Bag ' + hero.bag.length + ' / ' + BAG_SIZE;
    $('claim-matching').disabled = !n;
    $('claim-matching').textContent = !free ? 'Bag full' : !list.length ? 'None shown' :
      n < list.length ? 'Claim first ' + n : 'Claim shown (' + n + ')';
    $('cargo-note').textContent = message || (!hero.parcel.length ? 'The hold is empty.' :
      !list.length ? 'Nothing matches these filters.' : !free ? 'Make room in your bag before claiming more.' :
      list.length + ' shown · ' + free + ' free in your bag');
    const picks = $('cargo-picks');
    picks.innerHTML = list.map((it, i) => `<button data-held="${i}" class="quiet" aria-pressed="${it === selected}"
      aria-label="${it.name}, level ${it.il}" title="${it.name}" style="--c:${colorOf(it)}">
      ${ui.icon(it)}<span>${it.name}<small>${ui.kind(it)} · Lv ${it.il}</small></span>
    </button>`).join('');
    for (const b of picks.querySelectorAll('button')) b.onclick = () => {
      selected = list[+b.dataset.held];
      for (const item of picks.children) item.setAttribute('aria-pressed', item === b);
      detail();
    };
    function detail() {
      $('cargo-details').innerHTML = selected ? describe(ui, selected) : '';
      if (!selected) return;
      $('compare-held').onclick = () => openSheet(g, { candidate: selected });
      $('claim-one').onclick = () => claim([selected]);
    }
    picks.scrollTop = 0;
    picks.scrollLeft = 0;
    $('claim-matching').onclick = () => claim(list);
    detail();
  }
  $('hold-slot').onchange = $('hold-type').onchange = () => { selected = null; draw(); };
  $('hold-close').onclick = () => modal.close();
  $('hold-gear').onclick = () => {
    manage = true;
    modal.close();
  };
  modal.onclose = () => {
    modal.remove();
    if (last) {
      ui.bagSlot = '';
      ui.bagView = 'all';
      ui.sel = last;
    }
    if (chart && manage) {
      $('voyage').hidden = true;
      ui.fromChart = true;
      ui.open('gear');
    } else if (chart) ui.redrawChart();
    else if (last || manage) ui.keep();
  };
  draw();
  modal.showModal();
}
