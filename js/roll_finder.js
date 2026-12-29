// Same powers and set bonuses, with the new rolls priced together. The
// player confirms one outfit and can reverse that change before closing.
import { SKILLS, SLOTS, colorOf } from './data.js';
import { ROLL_GOALS, findRolls } from './gear_rolls.js';
import { gearDelta, comparisonRows, placeName } from './gear_compare.js';
import { openSheet } from './stat_panel.js';
import { inBuild } from './inventory.js';
import { wantedRules } from './wanted.js';
import { ruleTitle } from './wanted_panel.js';
import { glyph } from './icons.js';
import { sfx } from './audio.js';
import { inspectPiece } from './set_labels.js';

const level = it => 'Lv ' + it.il + (it.temper ? ' +' + it.temper : '');
const signed = value => (value > 0 ? '+' : '') + value.toLocaleString('en-GB', { maximumFractionDigits: 1 });
const qty = n => n === 1 ? '1 copy' : n + ' copies';
const amount = n => n.toLocaleString('en-GB', { maximumFractionDigits: 1 });

function row(ui, offer, plan, single) {
  const { it, slot, old, place, match } = offer;
  const { set, label } = inspectPiece(plan.outfit, old);
  const tags = [placeName[place], match && 'Wanted', inBuild(ui.g.s, it) && 'In build', it.champion && 'Champion'].filter(Boolean);
  return `<article class="finder-row" style="--c:${colorOf(it)}">
      <label><input type="checkbox" checked data-swap="${slot}">${ui.icon(it)}
        <span><b>${it.name}</b><small>${SLOTS[slot]} · ${tags.join(' · ')}</small>
        <small>${level(old)} → ${level(it)}</small>
        ${set?.path ? `<small>${set.name} · ${label}</small>` : ''}</span></label>
      <details${single ? ' open' : ''}><summary>Compare rolls</summary>
        <table class="roll-table"><thead><tr><th scope="col">Item stats</th>
          <th scope="col">New</th><th scope="col">${plan.build ? 'Saved' : 'Worn'}</th>
        </tr></thead><tbody>${comparisonRows(ui.g.s, it, old)}</tbody></table>
      </details></article>`;
}

export function rollFinder(ui, { index = null, done, finds, filter = '' } = {}) {
  const g = ui.g, hero = g.s;
  if (document.getElementById('roll-finder')) return;
  const rules = wantedRules(hero.wanted);
  const box = document.createElement('dialog');
  box.id = 'roll-finder';
  box.setAttribute('aria-labelledby', 'finder-title');
  box.innerHTML = `<div class="report-top">${glyph('compare')}
      <h2 id="finder-title">${finds ? 'Voyage rolls' : 'Better rolls'}</h2><button class="build-dismiss" aria-label="Close"></button>
    </div>
    <div class="finder-choices">
      <label>Outfit<select id="finder-outfit">
        <option value="">Worn gear</option>
        ${(hero.builds || []).map(b => `<option value="${b.index}">${b.name}</option>`).join('')}
      </select></label>
      <label>Improve<select id="finder-goal">
        ${Object.entries(ROLL_GOALS).map(([key, name]) =>
          `<option value="${key}" ${SKILLS[key]?.lvl > hero.lvl ? 'disabled' : ''}>${name}</option>`).join('')}
      </select></label>
      ${rules.length > 1 ? `<label class="finder-rules">Copies<select id="finder-wanted">
        <option value="">All copies</option><option value="any">Wanted only</option>
        ${rules.map((r, i) => `<option value="${i}">${ruleTitle(r, i)}</option>`).join('')}
      </select></label>` :
        `<label class="finder-want" ${hero.wanted ? '' : 'hidden'}><input id="finder-wanted" type="checkbox">Wanted only</label>`}
    </div>
    <div class="finder-summary" aria-live="polite"></div>
    <div id="finder-list" class="scroll"></div>
    <div class="finder-foot">
      <div id="finder-status" role="status"></div>
      <div class="finder-buttons">
        <button id="finder-exit" class="quiet">Cancel</button>
        <button id="finder-stats" class="quiet">Compare stats</button>
        <button id="finder-apply" class="main"></button>
        <button id="finder-undo" class="quiet" hidden>Undo</button>
      </div>
    </div>`;
  document.body.append(box);
  const $ = selector => box.querySelector(selector);
  const outfit = $('#finder-outfit'), goal = $('#finder-goal'), wanted = $('#finder-wanted');
  const list = $('#finder-list'), totals = $('.finder-summary'), status = $('#finder-status');
  const compare = $('#finder-stats'), apply = $('#finder-apply'), undo = $('#finder-undo'), close = $('#finder-exit');
  let plan, quote, restore, result = '', stale = false;
  const kit = g.practice?.kit;

  function expired() {
    if (!stale && !restore && plan?.current?.(g.s)) return false;
    stale = true;
    status.textContent = 'Equipment changed. Close this window and check again.';
    apply.disabled = compare.disabled = undo.disabled = true;
    close.textContent = 'Close';
    list.inert = $('.finder-choices').inert = true;
    close.focus({ preventScroll: true });
    return true;
  }

  function price() {
    if (expired()) return;
    const selected = [...list.querySelectorAll('[data-swap]:checked')].map(e => e.dataset.swap);
    const n = selected.length;
    quote = plan.preview(selected);
    const end = quote?.end ?? plan.start;
    const gain = plan.start ? signed(100 * (end / plan.start - 1)) + '%' : '';
    const metric = plan.goal === 'worth' ? gain + ' · ' + n + ' selected' :
      amount(plan.start) + ' → ' + amount(end) + (gain ? ' (' + gain + ')' : '');
    totals.innerHTML = `<div>${ROLL_GOALS[plan.goal]}<strong>${metric}</strong></div>
      ${gearDelta(quote?.after || plan.before, plan.before)}`;
    totals.hidden = !plan.rows.length;
    status.textContent = !plan.rows.length ? 'No changes selected.' : !quote ? 'Select a copy to compare.' :
      !quote.improves ? 'These choices no longer improve the selected stat.' : plan.build ?
      'Only this saved build changes. Worn gear stays in place.' : 'Old pieces return to storage. Saved builds stay intact.';
    compare.disabled = !quote;
    apply.disabled = !quote?.improves;
    apply.textContent = plan.build ? 'Update build' : n ? 'Equip ' + qty(n) : 'Equip';
  }

  function draw() {
    if (stale || restore || g.s !== hero) return expired();
    const which = outfit.value === '' ? null : Number(outfit.value);
    const rule = rules.length > 1 ? wanted.value === 'any' || rules[wanted.value] : wanted.checked;
    plan = findRolls(hero, which, goal.value, rule, finds);
    const reason = !plan ? 'This outfit is unavailable. Check the items in Gear.' : plan.reason;
    list.scrollTop = 0;
    if (reason) {
      quote = null;
      totals.hidden = apply.disabled = compare.disabled = true;
      apply.textContent = 'Apply';
      list.innerHTML = `<p class="finder-hint">${reason}</p>`;
      status.textContent = 'No changes selected.';
      return;
    }
    const notes = [plan.locked && plan.locked + ' skipped due to locks',
      plan.excluded && plan.excluded + ' outside the wanted filter',
      plan.ambiguous && plan.ambiguous + ' skipped due to duplicate item numbers'].filter(Boolean);
    const explain = plan.copies ? qty(plan.copies) + ' found' + (notes.length ? ' · ' + notes.join(' · ') : '') + '.' :
      'No other copies of this outfit’s mythics or set pieces.';
    const metric = goal.value === 'worth' ? 'Gear score estimates overall strength.' :
      SKILLS[goal.value] ? 'Uses one direct hit with the selected skill form, before critical hits.' : '';
    const empty = plan.rows.length || !plan.copies ? '' :
      `<p class="finder-empty">No ${rule ? 'wanted ' : ''}copies improve ${ROLL_GOALS[plan.goal].toLowerCase()}. Try another stat or outfit.</p>`;
    list.innerHTML = `<p class="finder-hint">${finds ? 'Checking only stored finds from this attempt. ' : ''}${explain} ${metric} Your powers and sets stay the same.</p>
      ${empty}<div class="finder-grid">${plan.rows.map(r => row(ui, r, plan, plan.rows.length === 1)).join('')}</div>`;
    price();
  }
  function save(revert) {
    if (g.practice) g.practice.kit = revert ? kit : '';
    if (plan.build) {
      sfx('equip');
      if (!g.dev) g.save();
    } else g.gearChanged(false);
    if (g.saveIssue) result = 'Changes are temporary. Export your crew to keep them.';
    status.textContent = result;
  }
  list.onchange = ev => { if (ev.target.hasAttribute('data-swap')) price(); };
  outfit.onchange = goal.onchange = wanted.onchange = draw;
  compare.onclick = () => {
    if (!quote || expired()) return;
    openSheet(g, { preset: { name: plan.build?.name || 'Better rolls',
      original: plan.build ? plan.outfit : undefined, change: quote.change } });
  };
  apply.onclick = () => {
    if (!quote?.improves || expired()) return;
    restore = quote.apply(g.s);
    if (!restore) return expired();
    result = plan.build ? 'Updated ' + plan.build.name + ' · ' + qty(quote.chosen.length) : 'Equipped ' + qty(quote.chosen.length);
    save(false);
    for (const input of box.querySelectorAll('input, select')) input.disabled = true;
    compare.hidden = apply.hidden = true;
    undo.hidden = false;
    close.textContent = 'Done';
    close.focus({ preventScroll: true });
  };
  undo.onclick = () => {
    if (!restore?.(g.s)) return expired();
    restore = null;
    result = plan.build ? 'Saved build restored.' : 'Original gear restored.';
    save(true);
    box.close();
  };
  close.onclick = $('.build-dismiss').onclick = () => box.close();
  box.onclose = () => {
    box.remove();
    if (g.s === hero && result) done?.(result);
  };
  outfit.value = index ?? '';
  if (rules.length > 1) wanted.value = filter;
  else wanted.checked = !!filter;
  draw();
  box.showModal();
  goal.focus({ preventScroll: true });
}
