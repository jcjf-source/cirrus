import { statsOf, SLOTS, colorOf, scrapValue, itemLines } from './items.js';
import { gearPreview, scrapQuote } from './bag_plan.js';
import { activePowers } from './sheet.js';
import { openSheet } from './stat_panel.js';

const $ = id => document.getElementById(id);
const countText = n => n === 1 ? '1 item' : n + ' items';
const number = n => Math.round(n).toLocaleString('en-GB');

function changes(s, gear, before) {
  const next = { ...s, gear }, after = statsOf(gear, s.talents, s.lvl);
  const old = activePowers(s, before), fresh = activePowers(next, after);
  const diff = (a, b, word, tone) => Object.entries(a).filter(([id]) => !b[id])
    .map(([, q]) => `<span class="${tone}">${word} ${q.name}</span>`).join('');
  const facts = [['Damage/s', 'dps'], ['Life', 'life'], ['Armour', 'armour']].map(([label, key]) => {
    const d = Math.round(after[key]) - Math.round(before[key]);
    return `<span>${label} <b>${number(after[key])}</b> ${d ? `<em class="${d > 0 ? 'more' : 'less'}">${d > 0 ? '+' : '−'}${number(Math.abs(d))}</em>` : ''}</span>`;
  }).join('');
  const warning = after.worth < before.worth ? '<span class="less">This selection lowers the estimated gear score.</span>' : '';
  return `<div class="review-facts">${facts}</div><div class="review-powers">
    ${warning}${diff(old, fresh, 'Lose', 'less')}${diff(fresh, old, 'Gain', 'more')}</div>`;
}

function row(ui, { it, from }, i, scrap) {
  const details = scrap ? itemLines(it).map(l => l.text).join(' · ') :
    from ? `Replaces ${from.name} · Lv ${from.il}` : 'Fills an empty slot';
  return `<label class="review-row" style="--c:${colorOf(it)}">
    <input type="checkbox" data-pick="${i}" checked>
    ${ui.icon(it)}<span><small>${SLOTS[it.slot]} · ${ui.kind(it)} · Lv ${it.il}</small>
    <b>${it.name}</b>${details ? `<span>${details}</span>` : ''}</span>
    ${scrap ? `<strong>+${number(scrapValue(it))}</strong>` : ''}</label>`;
}

// A native dialog keeps the game paused. Choices are local until confirmation,
// including when the player opens the detailed stat sheet or rotates the phone.
export function reviewBag(ui, rows, below) {
  if (!rows.length || $('bag-review')) return;
  const g = ui.g, s = g.s, scrap = below !== undefined;
  const before = statsOf(s.gear, s.talents, s.lvl);
  const modal = document.createElement('dialog');
  modal.id = 'bag-review';
  modal.setAttribute('aria-labelledby', 'review-title');
  modal.innerHTML = `<div class="report-top"><h2 id="review-title">${scrap ? 'Review scrap' : 'Wear best'}</h2>
      <button id="review-close" aria-label="Cancel"></button></div>
    <div class="review-scroll scroll">
      <p>${scrap ? 'Checked pieces will be destroyed. Untick any you want to keep.' :
        'Suggested upgrades from the visible bag. The estimate includes set bonuses. Locked pieces and boss rewards stay put.'}</p>
      <div class="review-tools"><button id="review-toggle" class="quiet">Clear selection</button>
        ${scrap ? '' : '<button id="review-stats" class="quiet">Compare stats</button>'}</div>
      <div class="review-items">${rows.map((r, i) => row(ui, r, i, scrap)).join('')}</div>
    </div>
    <div class="review-outcome" role="status" id="review-summary"></div>
    <div class="review-footer"><button id="review-cancel" class="quiet">Cancel</button>
      <button id="review-apply" class="main"></button></div>`;
  document.body.append(modal);
  const picks = [...modal.querySelectorAll('[data-pick]')];
  const chosen = () => rows.filter((_, i) => picks[i].checked);
  const update = () => {
    const selected = chosen();
    const gear = scrap ? null : gearPreview(s, selected);
    const value = scrap ? scrapQuote(s, selected.map(r => r.it), below) : null;
    const valid = g.s === s && (scrap ? value !== null : !!gear);
    $('review-toggle').textContent = selected.length ? 'Clear selection' : 'Select all';
    $('review-summary').innerHTML = !valid ? 'The bag changed. Close this review and try again.' :
      !selected.length ? 'Choose at least one item.' : scrap
        ? `Free ${selected.length} ${selected.length === 1 ? 'space' : 'spaces'} · <b>+${number(value)} Dusk shards</b>`
        : changes(s, gear, before);
    const disabled = !valid || !selected.length;
    $('review-apply').disabled = disabled;
    $('review-apply').textContent = (scrap ? 'Scrap ' : 'Wear ') + countText(selected.length);
    if (!scrap) $('review-stats').disabled = disabled;
    return !disabled;
  };
  modal.onchange = update;
  // The stats sheet opens in a second dialog. Revalidate on each confirmation.
  $('review-toggle').onclick = () => {
    const all = !picks.some(p => p.checked);
    for (const p of picks) p.checked = all;
    update();
  };
  if (!scrap) $('review-stats').onclick = () => {
    if (update()) openSheet(g, { preset: { name: 'Suggested gear', change: { gear: gearPreview(s, chosen()) } } });
  };
  $('review-cancel').onclick = $('review-close').onclick = () => modal.close();
  $('review-apply').onclick = () => {
    if (!update()) return;
    const list = chosen();
    const result = scrap ? g.scrap(list.map(r => r.it), below) : g.wearSuggested(list);
    if (!result) return update();
    modal.close();
    if (list.some(m => ui.sel === m.it || ui.sel === m.from)) ui.sel = null;
    ui.keep();
    if (!g.saveIssue) ui.toast(scrap ? countText(list.length) + ' scrapped for ' + number(result) + ' Dusk shards' :
      countText(list.length) + ' equipped');
  };
  modal.onclose = () => modal.remove();
  update();
  modal.showModal();
}
