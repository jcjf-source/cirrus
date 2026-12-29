import { statsOf, SLOTS, colorOf, scrapValue, itemLines, MYTHICS } from './items.js';
import { crafted, inBuild } from './inventory.js';
import { wanted } from './wanted.js';
import { gearPreview, scrapQuote } from './bag_plan.js';
import { activePowers } from './sheet.js';
import { openSheet } from './stat_panel.js';
import { inspectPiece, wornSets } from './set_labels.js';

const $ = id => document.getElementById(id);
const countText = n => n === 1 ? '1 item' : n + ' items';
const number = n => Math.round(n).toLocaleString('en-GB');

function focusBag(id, index = 0) {
  const cells = document.querySelectorAll('#bag-results .cell[data-id]');
  const button = $(id);
  const next = button && !button.disabled ? button : cells[Math.min(index, cells.length - 1)] || $('bag-view');
  next?.focus();
  next?.scrollIntoView({ block: 'nearest' });
}

const canScrap = (hero, it) => hero.bag.includes(it) && !it.locked && !inBuild(hero, it);

// Single-piece scrap may include an upgrade or a forged item. Keep the
// ordinary one-tap action for common finds and review valuable pieces first.
export function scrapItem(ui, it) {
  const g = ui.g;
  if (!canScrap(g.s, it)) return;
  if (it.rarity >= 2 || crafted(it) || wanted(g.s, it)) return reviewBag(ui, [{ it }], undefined, true);
  const index = [...document.querySelectorAll('#bag-results .cell[data-id]')].findIndex(c => c.classList.contains('sel'));
  const value = g.scrap([it]);
  if (!value) return;
  ui.sel = null;
  ui.keep();
  focusBag('sc', index);
  if (!g.saveIssue) ui.toast('+' + number(value) + ' Dusk shards');
}

function changes(s, gear, before) {
  const next = { ...s, gear }, after = statsOf(gear, s.talents, s.lvl, next);
  const old = activePowers(s, before), fresh = activePowers(next, after);
  const diff = (a, b, word, tone) => Object.entries(a).filter(([id]) => !b[id])
    .map(([, q]) => `<span class="${tone}">${word} ${q.name}</span>`).join('');
  const facts = [['Damage/s', 'dps'], ['Life', 'life'], ['Armour', 'armour']].map(([label, key]) => {
    const d = Math.round(after[key]) - Math.round(before[key]);
    return `<span>${label} <b>${number(after[key])}</b> ${d ? `<em class="${d > 0 ? 'more' : 'less'}">${d > 0 ? '+' : '−'}${number(Math.abs(d))}</em>` : ''}</span>`;
  }).join('');
  const warning = after.worth < before.worth ? '<span class="less">This selection lowers the estimated gear score.</span>' : '';
  const suits = wornSets(next).filter(({ set }) => set.path && before.sets[set.id] !== after.sets[set.id])
    .map(({ set, label }) => `<span>${set.name} · ${label}</span>`).join('');
  return `<div class="review-facts">${facts}</div><div class="review-powers">
    ${warning}${suits}${diff(old, fresh, 'Lose', 'less')}${diff(fresh, old, 'Gain', 'more')}</div>`;
}

function row(ui, { it, from }, i, scrap, single) {
  const hero = ui.g.s, { set, label, n } = inspectPiece(hero, it);
  const details = scrap ? itemLines(it, n, hero).map(l => l.text).join(' · ') :
    from ? `Replaces ${from.name} · Lv ${from.il}` : 'Fills an empty slot';
  const tag = single ? 'div' : 'label';
  return `<${tag} class="review-row" style="--c:${colorOf(it)}">
    ${single ? '' : `<input type="checkbox" data-pick="${i}" checked>`}
    ${ui.icon(it)}<span><small>${SLOTS[it.slot]} · ${ui.kind(it)} · Lv ${it.il}</small>
    <b>${it.name}</b>${scrap && set?.path ? `<span>${set.name} · ${label}</span>` : ''}
    ${details ? `<span>${details}</span>` : ''}</span>
    ${scrap && !single ? `<strong>+${number(scrapValue(it))}</strong>` : ''}</${tag}>`;
}

// A native dialog keeps the game paused. Choices are local until confirmation,
// including when the player opens the detailed stat sheet or rotates the phone.
export function reviewBag(ui, rows, below, single = false) {
  if (!rows.length || $('bag-review')) return;
  const g = ui.g, s = g.s, scrap = single || below !== undefined;
  const trigger = single ? 'sc' : scrap ? 'junk' : 'best';
  const index = single ? [...document.querySelectorAll('#bag-results .cell[data-id]')].findIndex(c => c.classList.contains('sel')) : 0;
  const item = single && rows[0].it;
  const learn = item?.rarity === 3 && item.myth && !s.codex[item.myth] && MYTHICS.find(m => m.id === item.myth);
  // A row may keep its identity while being changed by another action.
  // Never apply a different roll or price than the one being reviewed.
  const roll = ({ it, from }) => JSON.stringify([it, from]);
  const displayed = new Map(rows.map(r => [r, roll(r)]));
  const before = statsOf(s.gear, s.talents, s.lvl, s);
  const modal = document.createElement('dialog');
  modal.id = 'bag-review';
  modal.setAttribute('aria-labelledby', 'review-title');
  if (single) {
    modal.className = 'single';
    modal.setAttribute('aria-describedby', 'review-info review-summary');
  }
  modal.innerHTML = `<div class="report-top"><h2 id="review-title">${single ? 'Scrap this item?' : scrap ? 'Review scrap' : 'Wear best'}</h2>
      <button id="review-close" aria-label="Cancel"></button></div>
    <div id="review-info" class="review-scroll scroll">
      <p>${single ? (wanted(s, item) ? 'This is a wanted roll. ' : '') + 'This destroys the piece permanently.' + (learn ? ' You will remember ' + learn.name + ' at the forge.' : '') :
        scrap ? 'Checked pieces will be destroyed. Untick any you want to keep.' :
        'Suggested upgrades from the visible bag. The estimate includes set bonuses. Locked pieces and boss rewards stay put.'}</p>
      ${single ? '' : `<div class="review-tools"><button id="review-toggle" class="quiet">Clear selection</button>
        ${scrap ? '' : '<button id="review-stats" class="quiet">Compare stats</button>'}</div>`}
      <div class="review-items">${rows.map((r, i) => row(ui, r, i, scrap, single)).join('')}</div>
    </div>
    <div class="review-outcome" role="status" id="review-summary"></div>
    <div class="review-footer"><button id="review-cancel" class="quiet">Cancel</button>
      <button id="review-apply" class="main"></button></div>`;
  document.body.append(modal);
  const picks = [...modal.querySelectorAll('[data-pick]')];
  const chosen = () => single ? rows : rows.filter((_, i) => picks[i].checked);
  const update = () => {
    const selected = chosen();
    const gear = scrap ? null : gearPreview(s, selected);
    const value = single ? scrapValue(item) : scrap ? scrapQuote(s, selected.map(r => r.it), below) : null;
    const valid = g.s === s && selected.every(r => displayed.get(r) === roll(r)) &&
      (single ? ui.sel === item && canScrap(s, item) :
      scrap ? value !== null : !!gear);
    if (!single) $('review-toggle').textContent = selected.length ? 'Clear selection' : 'Select all';
    $('review-summary').innerHTML = !valid ? 'The bag changed. Close this review and try again.' :
      !selected.length ? 'Choose at least one item.' : scrap
        ? `Free ${selected.length} ${selected.length === 1 ? 'space' : 'spaces'} · <b>+${number(value)} Dusk shards</b>`
        : changes(s, gear, before);
    const disabled = !valid || !selected.length;
    $('review-apply').disabled = disabled;
    $('review-apply').textContent = single ? 'Scrap item' : (scrap ? 'Scrap ' : 'Wear ') + countText(selected.length);
    if (!scrap) $('review-stats').disabled = disabled;
    return !disabled;
  };
  modal.onchange = update;
  // The stats sheet opens in a second dialog. Revalidate on each confirmation.
  if (!single) $('review-toggle').onclick = () => {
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
    focusBag(trigger, index);
    if (!g.saveIssue && !learn) ui.toast(scrap ? countText(list.length) + ' scrapped for ' + number(result) + ' Dusk shards' :
      countText(list.length) + ' equipped');
  };
  modal.onclose = () => {
    modal.remove();
    if (document.activeElement === document.body) focusBag(trigger, index);
  };
  update();
  modal.showModal();
}
