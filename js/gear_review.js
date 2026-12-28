import { colorOf, itemLines, scrapValue, SLOTS } from './items.js';
import { reviewStoredScrap } from './gear_scrap.js';
import { number, placeName } from './gear_compare.js';
import { glyph } from './icons.js';

const countText = n => n + (n === 1 ? ' piece' : ' pieces');

// Keep the list intact while unticking. Removing a last copy from the
// selection also removes its extra confirmation and updates learned powers.
export function reviewGear(ui, items, done) {
  const g = ui.g, hero = g.s, level = g.il(), first = reviewStoredScrap(hero, items, level);
  if (!first || document.getElementById('gear-review')) return;
  const modal = document.createElement('dialog');
  modal.id = 'gear-review';
  modal.setAttribute('aria-labelledby', 'store-title');
  const $ = selector => modal.querySelector(selector);
  const rows = first.rows.map(({ it, place }, i) => {
    const details = itemLines(it).filter(l => l.kind === 'affix' || l.kind === 'base').map(l => l.text).join(' · ');
    return `<label class="review-row" style="--c:${colorOf(it)}">
      <input type="checkbox" data-check="${i}" checked>${ui.icon(it)}
      <span><small>${placeName[place]} · ${SLOTS[it.slot]} · Lv ${it.il}</small>
        <b>${it.name} <em data-warn="${i}"></em></b>${details}</span>
      <strong>+${number(scrapValue(it))}</strong>
    </label>`;
  }).join('');
  modal.innerHTML = `<div class="report-top"><h2 id="store-title">Review scrap</h2>
      <button id="store-cancel" aria-label="Cancel scrap"></button></div>
    <div class="review-scroll scroll">
      <p>Only checked items will be destroyed. Untick any you want to keep.</p>
      <details class="store-powers" hidden><summary></summary><p></p></details>
      <div class="review-items">${rows}</div>
    </div>
    <div class="review-outcome" role="status" id="store-total"></div>
    <label class="store-allow" hidden><input type="checkbox"> <span></span></label>
    <div class="review-footer"><button class="quiet" id="store-back">Back</button>
      <button class="main" id="store-confirm">Scrap</button></div>`;
  document.body.append(modal);
  const confirm = $('#store-confirm'), note = $('#store-total'), risk = $('.store-allow');
  const powers = $('.store-powers');
  const allow = risk.querySelector('input'), inputs = [...modal.querySelectorAll('[data-check]')];
  const cautions = [...modal.querySelectorAll('[data-warn]')];
  let plan = first;

  function draw() {
    const chosen = new Map(plan?.rows.map(row => [row.it, row]));
    const n = chosen.size;
    for (const [i, el] of cautions.entries()) el.textContent = chosen.get(first.rows[i].it)?.caution || '';
    allow.checked = false;
    risk.hidden = !plan?.risks;
    if (plan?.risks) risk.querySelector('span').textContent =
      `Also destroy the ${plan.risks === 1 ? 'highlighted piece' : plan.risks + ' highlighted pieces'}.`;
    confirm.disabled = !n || !!plan.risks;
    confirm.textContent = n ? 'Scrap ' + countText(n) : 'Scrap';
    const names = plan?.learned.map(p => p.name) || [];
    powers.hidden = names.length <= 3;
    powers.querySelector('summary').textContent = 'See all ' + names.length + ' powers you’ll learn';
    powers.querySelector('p').textContent = names.join(' · ');
    note.innerHTML = !n ? 'Choose at least one item.' :
      `<b>+${number(plan.value)} Dusk shards</b> · ${plan.freed ? 'Free ' + plan.freed + ' bag ' + (plan.freed === 1 ? 'slot' : 'slots') : 'From hold'}
        ${names.length ? `<div>${glyph('learn')}Learn ${names.length > 3 ? names.length + ' mythic powers' : names.join(', ')}</div>` : ''}`;
  }
  function stale() {
    confirm.disabled = true;
    for (const input of inputs) input.disabled = true;
    risk.hidden = true;
    note.textContent = 'Your gear changed. Go back and review it again.';
  }
  allow.onchange = () => { confirm.disabled = !allow.checked; };
  for (const input of inputs) input.onchange = () => {
    if (!first.unchanged(g.s) || g.il() !== level) return stale();
    const selected = first.rows.filter((r, i) => inputs[i].checked).map(r => r.it);
    plan = reviewStoredScrap(hero, selected, level);
    draw();
  };
  $('#store-back').onclick = $('#store-cancel').onclick = () => modal.close();
  confirm.onclick = () => {
    const undo = g.il() === level && plan?.apply(g.s, allow.checked);
    if (!undo) return stale();
    modal.close();
    done(plan, undo);
  };
  modal.onclose = () => modal.remove();
  draw();
  modal.showModal();
  $('#store-back').focus({ preventScroll: true });
}
