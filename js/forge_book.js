// The planner upgrades owned items in place. Opening it on a held piece
// or a saved build never borrows, equips or transfers anything.
import { colorOf, raiseCost, SLOTS, statsOf, temperCost, TEMPER_MAX } from './items.js';
import { canImprove, planUpgrades, temperLimit } from './forge_plan.js';
import { suggestUpgrades } from './forge_budget.js';
import { comparisonRows, gearDelta, number, placeName } from './gear_compare.js';
import { inspectPiece } from './set_labels.js';
import { openSheet } from './stat_panel.js';
import { glyph } from './icons.js';

const current = it => it.temper || 0;
const price = n => `<span class="bill-price">${glyph('shard')}${number(n)}</span>`;
const itemLevel = it => `Lv ${it.il}${it.temper ? ' +' + it.temper : ''}`;
const pieceCount = n => n === 1 ? '1 piece' : n + ' pieces';
const wornPieces = gear => Object.keys(SLOTS).map(slot => gear[slot]).filter(Boolean);
export const upgradesAvailable = (gear, level) => Object.values(gear).some(it => canImprove(it, level));

function layout(scope, forgeLevel, anyTemper, anyRaise, shards) {
  return `<div class="report-top">${glyph('forge')}<h2 id="upgrade-title">Plan upgrades</h2>
      <span>Forge · Lv ${forgeLevel}</span>
      <button class="build-dismiss" aria-label="Close upgrade planner"></button>
    </div>
    <div class="upgrade-scroll scroll">
      <div class="upgrade-head"><h3>${scope}</h3><button class="quiet" id="upgrade-stats">Compare stats</button></div>
      <div id="upgrade-outlook"></div>
      <p id="upgrade-hint"></p>
      <details id="upgrade-budget">
        <summary>${glyph('shard')}Set a budget <span id="budget-label"></span></summary>
        <form id="budget-form">
          <label for="shard-limit">Shard limit</label>
          <input id="shard-limit" type="number" min="0" max="${shards}" step="1" value="${shards}" inputmode="numeric" required>
          <button type="submit" id="budget-suggest">Suggest upgrades</button>
        </form>
        <p>Suggest upgrades replaces your choices with the highest estimated gear score within budget. You can adjust the result. Reset clears the limit.</p>
        <p id="budget-note" role="status"></p>
      </details>
      <div id="upgrade-shortcuts">
        ${anyTemper ? `<button id="upgrade-temper">${glyph('temper')}Temper to +${TEMPER_MAX}</button>` : ''}
        ${anyRaise ? `<button id="upgrade-raise">${glyph('raise')}Raise to Lv ${forgeLevel}</button>` : ''}
        <button id="upgrade-reset" class="quiet">Reset</button>
      </div>
      <div id="upgrade-items"></div>
    </div>
    <div class="upgrade-foot">
      <div id="upgrade-bill" role="status"></div>
      <button id="upgrade-confirm" class="main" hidden></button>
      <button id="upgrade-back" class="quiet">Cancel</button>
      <button id="upgrade-review" class="main">Review</button>
    </div>`;
}

function controls(q, level) {
  const { it, result } = q;
  if (!canImprove(it, level)) return '<span class="bill-max">Fully upgraded here</span>';
  const from = current(it), options = [];
  let cost = 0;
  if (from < temperLimit(it)) {
    for (let t = from; t <= TEMPER_MAX; t++) {
      if (t > from) cost += temperCost({ ...it, temper: t - 1 });
      const label = cost ? '+' + t + ' · ' + number(cost) : 'Keep +' + from;
      options.push(`<option value="${t}" ${current(result) === t ? 'selected' : ''}>${label}</option>`);
    }
  }
  return `<div class="bill-controls bag-filter">
    ${options.length ? `<label>Temper<select data-temper="${it.slot}" aria-label="Temper ${it.name} · total shards">${options.join('')}</select></label>` : ''}
    ${it.il < level ? `<label><input type="checkbox" data-raise="${it.slot}" ${q.raising ? 'checked' : ''} aria-label="Raise ${it.name} to level ${level}">
      <span>Raise to ${level}<small>${price(raiseCost(it, level))}</small></span></label>` : ''}
    </div>`;
}

function card(ui, q, level, reviewing, outfit) {
  const { it, result, place, cost } = q;
  const { set, label } = inspectPiece(outfit, it);
  const sharing = ui.g.s.builds?.filter(b => b.gear[it.slot] === it.id).map(b => b.name);
  const tags = [placeName[place], itemLevel(it), it.locked && 'Locked'].filter(Boolean);
  const raised = itemLevel(result);
  const detail = [q.tempering && 'Temper · ' + number(q.tempering), q.raising && 'Raise · ' + number(q.raising)].filter(Boolean);
  return `<section class="bill-piece ${cost ? 'changing' : ''}" data-bill="${it.slot}" style="--c:${colorOf(it)}">
    <div class="bill-main">
      <div class="bill-title">${ui.icon(it)}<div><b>${it.name}</b><small>${tags.join(' · ')}${cost ? ` → <strong>${raised}</strong>` : ''}</small></div></div>
      ${reviewing ? `<span class="bill-steps">${detail.join(' + ')}</span>` : controls(q, level)}
      ${cost ? price(cost) : '<span class="bill-no-cost">—</span>'}
    </div>
    ${set?.path ? `<p class="bill-links">${set.name} · ${label}</p>` : ''}
    ${cost && sharing?.length ? `<p class="bill-links">Saved in ${sharing.join(' · ')}</p>` : ''}
    ${cost ? `<details class="bill-facts"><summary>See stat changes</summary>
      <table class="roll-table"><thead><tr><th scope="col">${SLOTS[it.slot]}</th><th scope="col">After</th><th scope="col">Before</th></tr></thead>
      <tbody>${comparisonRows(ui.g.s, result, it)}</tbody></table></details>` : ''}
  </section>`;
}

export function openUpgrades(ui, { item, preset, done } = {}) {
  if (document.getElementById('upgrade-plan')) return;
  const g = ui.g, hero = g.s, level = g.il();
  const original = preset ? preset.change : item ? { gear: { ...hero.gear, [item.slot]: item } } : { gear: hero.gear };
  const pieces = item ? [item] : wornPieces(original.gear);
  if (!pieces.some(it => canImprove(it, level))) return;
  const outfit = { ...hero, ...original };
  const stats = gear => statsOf(gear, outfit.talents, outfit.lvl, outfit);
  const available = Math.floor(hero.shards);
  const title = preset?.name || (item ? item.name : 'Worn outfit');
  const anyTemper = pieces.some(it => current(it) < temperLimit(it)), anyRaise = pieces.some(it => it.il < level);
  const targets = pieces.map(it => ({ it, temper: current(it), raise: false }));
  const initial = planUpgrades(hero, level, targets);
  if (!initial) return;
  const modal = document.createElement('dialog');
  modal.id = 'upgrade-plan';
  modal.setAttribute('aria-labelledby', 'upgrade-title');
  modal.innerHTML = layout(title, level, anyTemper, anyRaise, available);
  document.body.append(modal);
  const $ = id => modal.querySelector('#' + id);
  const list = $('upgrade-items'), hint = $('upgrade-hint'), bill = $('upgrade-bill');
  const review = $('upgrade-review'), confirm = $('upgrade-confirm'), back = $('upgrade-back');
  const compare = $('upgrade-stats'), shortcuts = $('upgrade-shortcuts');
  const budget = $('upgrade-budget'), field = $('shard-limit'), note = $('budget-note');
  const body = modal.querySelector('.upgrade-scroll');
  let plan, preview, reviewing = false, broken = false;

  function stale() {
    broken = true;
    $('upgrade-title').textContent = 'No upgrades applied';
    budget.hidden = shortcuts.hidden = compare.hidden = review.hidden = confirm.hidden = true;
    back.textContent = 'Close';
    list.inert = true;
    bill.textContent = 'Gear, builds, forge level or shards changed. Nothing was spent.';
    back.focus();
  }

  function balance() {
    const { cost, remaining } = plan;
    const limit = field.valueAsNumber;
    const valid = field.validity.valid;
    const restricted = valid && limit < available;
    const over = cost - limit;
    $('budget-label').textContent = restricted ? number(limit) + ' / ' + number(available) : '';
    $('budget-suggest').disabled = !valid;
    $('upgrade-reset').disabled = !cost && valid && !restricted;
    review.disabled = !valid || !cost || remaining < 0 || over > 0;
    const status = !valid ? `<b class="lower">Choose 0 to ${number(available)} shards</b>` :
      restricted && over > 0 ? `<b class="lower">${number(over)} over budget</b>` :
      remaining < 0 ? `<b class="lower">Need ${number(-remaining)} more</b>` :
      `<span>${number(remaining)} left</span>`;
    const changes = plan.rows.filter(q => q.cost).length;
    bill.innerHTML = cost ? `<strong>${pieceCount(changes)} · ${price(cost)}</strong>${status}` :
      `<strong>Available · ${price(hero.shards)}</strong>${valid ? '<span>No upgrades selected</span>' : status}`;
  }
  function draw(focus = '') {
    if (broken) return;
    if (!initial.current(g.s, g.il())) return stale();
    plan = planUpgrades(hero, level, targets);
    if (!plan) return stale();
    const { rows, cost, saving } = plan;
    const changes = rows.filter(q => q.cost);
    const gear = { ...original.gear };
    for (const q of changes) gear[q.it.slot] = q.result;
    preview = { ...original, gear };
    const top = body.scrollTop;
    const expanded = [...list.querySelectorAll('details[open]')].map(e => e.closest('section').dataset.bill);
    list.innerHTML = (reviewing ? changes : rows).map(q => card(ui, q, level, reviewing, outfit)).join('');
    for (const id of expanded) {
      const facts = list.querySelector(`[data-bill="${id}"] details`);
      if (facts) facts.open = true;
    }
    $('upgrade-title').textContent = reviewing ? 'Review upgrades' : 'Plan upgrades';
    $('upgrade-outlook').innerHTML = gearDelta(stats(gear), stats(original.gear));
    const reference = preset ? 'Uses the stars and gear in this preview.' :
      item && hero.gear[item.slot] !== item ? 'Shows this piece in your current outfit. It stays in storage.' : 'Uses your worn gear.';
    hint.textContent = reviewing ? 'These changes are permanent and apply to every build sharing a piece.' :
      reference + (item ? '' : ' Shortcuts apply to every eligible piece.');
    if (saving) hint.innerHTML += ` <strong>Tempering first saves ${number(saving)} shards.</strong>`;
    budget.hidden = shortcuts.hidden = reviewing;
    compare.disabled = !cost;
    review.hidden = reviewing;
    confirm.hidden = !reviewing;
    confirm.textContent = 'Spend ' + number(cost);
    back.textContent = reviewing ? 'Adjust' : 'Cancel';
    balance();
    if (focus) {
      body.scrollTop = top;
      const target = modal.querySelector(focus);
      if (target?.disabled) back.focus({ preventScroll: true });
      else target?.focus({ preventScroll: true });
    } else body.scrollTop = 0;
  }

  const target = slot => targets.find(t => t.it.slot === slot);
  field.oninput = () => {
    if (broken || reviewing) return;
    note.textContent = '';
    balance();
  };
  field.onfocus = () => field.select();
  $('budget-form').onsubmit = e => {
    e.preventDefault();
    if (broken || reviewing || !field.validity.valid) return;
    if (!initial.current(g.s, g.il())) return stale();
    const best = suggestUpgrades(outfit, pieces, level, field.valueAsNumber);
    if (!best?.cost) {
      note.textContent = 'No upgrade improves your score within this limit. Your choices are unchanged.';
      return;
    }
    for (const q of best.targets) Object.assign(target(q.it.slot), q);
    const gain = (best.worth / best.before - 1) * 100;
    note.textContent = 'Estimated gear score up ' + (gain < .1 ? 'under 0.1' : gain.toFixed(1)) + '%. Review the changes below.';
    draw('#budget-suggest');
  };
  list.onchange = e => {
    if (reviewing || broken) return;
    note.textContent = '';
    const { temper, raise } = e.target.dataset;
    if (temper) target(temper).temper = Number(e.target.value);
    else if (raise) target(raise).raise = e.target.checked;
    else return;
    draw(temper ? `[data-temper="${temper}"]` : `[data-raise="${raise}"]`);
  };
  shortcuts.onclick = e => {
    const id = e.target.closest('button')?.id;
    if (!id || reviewing || broken) return;
    if (id === 'upgrade-reset') field.value = available;
    note.textContent = '';
    for (const t of targets) {
      if (id === 'upgrade-temper') t.temper = temperLimit(t.it);
      if (id === 'upgrade-raise') t.raise = t.it.il < level;
      if (id === 'upgrade-reset') {
        t.temper = current(t.it);
        t.raise = false;
      }
    }
    draw('#' + id);
  };
  compare.onclick = () => {
    if (!plan.current(g.s, g.il())) return stale();
    openSheet(g, { preset: { name: title, original, change: preview, forge: true } });
  };
  review.onclick = () => {
    if (broken || reviewing || !plan.cost || plan.remaining < 0 || !field.validity.valid || plan.cost > field.valueAsNumber) return;
    reviewing = true;
    draw();
    back.focus({ preventScroll: true });
  };
  confirm.onclick = () => {
    if (!reviewing || broken) return;
    if (!field.validity.valid || plan.cost > field.valueAsNumber || !plan.apply(g.s, g.il())) return stale();
    if (g.practice) g.practice.kit = '';
    g.forged();
    modal.close();
    const text = pieceCount(plan.rows.filter(q => q.cost).length) + ' upgraded · ' + number(plan.cost) + ' shards spent.';
    if (done) done(text);
    else {
      ui.keep();
      ui.toast(g.saveIssue ? 'Changes are temporary. Export your crew to keep them.' : text);
      (document.getElementById('plan-upgrades') || document.getElementById('fb'))?.focus({ preventScroll: true });
    }
  };
  back.onclick = () => {
    if (!reviewing || broken) return modal.close();
    reviewing = false;
    draw();
    review.focus({ preventScroll: true });
  };
  modal.oncancel = e => {
    if (reviewing && !broken) {
      e.preventDefault();
      back.click();
    }
  };
  modal.querySelector('.build-dismiss').onclick = () => modal.close();
  modal.onclose = () => modal.remove();
  draw();
  modal.showModal();
  back.focus({ preventScroll: true });
}
