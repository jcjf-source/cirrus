import { colorOf, itemLines, scrapValue, SLOTS } from './items.js';
import { reviewStoredScrap } from './gear_scrap.js';
import { number, placeName } from './gear_compare.js';
import { glyph } from './icons.js';
import { inspectPiece } from './set_labels.js';

const countText = n => n + (n === 1 ? ' piece' : ' pieces');

// Keep the list intact while unticking. Removing a last copy from the
// selection also removes its extra confirmation and updates learned powers.
export function reviewGear(ui, items, done, finds) {
  const g = ui.g, hero = g.s, level = g.il(), first = reviewStoredScrap(hero, items, level, finds);
  if (!first || document.getElementById('gear-review')) return;
  const modal = document.createElement('dialog');
  modal.id = 'gear-review';
  modal.setAttribute('aria-labelledby', 'store-title');
  const $ = selector => modal.querySelector(selector);
  const rows = first.rows.map(({ it, place }, i) => {
    const { set, label, n } = inspectPiece(hero, it);
    const details = itemLines(it, n, hero).filter(l => l.kind === 'affix' || l.kind === 'base').map(l => l.text).join(' · ');
    return `<label class="review-row" style="--c:${colorOf(it)}">
      <input type="checkbox" data-check="${i}" checked>${ui.icon(it)}
      <span><small>${placeName[place]} · ${SLOTS[it.slot]} · Lv ${it.il}</small>
        <b>${it.name} <em data-warn="${i}"></em></b>
        ${set?.path ? `<span>${set.name} · ${label}</span>` : ''}${details}</span>
      <strong>+${number(scrapValue(it))}</strong>
    </label>`;
  }).join('');
  modal.innerHTML = `<div class="report-top"><h2 id="store-title">${finds ? 'Scrap voyage gear' : 'Review scrap'}</h2>
      <button id="store-cancel" aria-label="Cancel scrap"></button></div>
    <div class="review-scroll scroll">
      <p>Only checked items will be destroyed. Untick any you want to keep.</p>
      <details class="store-powers" hidden><summary></summary><p></p></details>
      <div class="review-items">${rows}</div>
    </div>
    <div class="review-outcome" role="status" id="store-total"></div>
    <div class="store-risk" hidden>
      <button class="quiet" id="store-keep">Keep highlighted</button>
      <label class="store-allow"><input type="checkbox"> <span></span></label>
    </div>
    <div class="review-footer"><button class="quiet" id="store-back">Back</button>
      <button class="main" id="store-confirm">Scrap</button></div>`;
  document.body.append(modal);
  const confirm = $('#store-confirm'), note = $('#store-total'), risk = $('.store-risk'), keep = $('#store-keep');
  const powers = $('.store-powers');
  const allow = risk.querySelector('input'), inputs = [...modal.querySelectorAll('[data-check]')];
  const cautions = [...modal.querySelectorAll('[data-warn]')];
  let plan = first;

  function draw(kept = 0) {
    const chosen = new Map(plan?.rows.map(row => [row.it, row]));
    const n = chosen.size;
    for (const [i, el] of cautions.entries()) {
      const text = chosen.get(first.rows[i].it)?.caution || '';
      if (el.textContent !== text) el.textContent = text;
    }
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
    if (kept) note.insertAdjacentHTML('afterbegin', `<div class="more">Keeping ${countText(kept)}.</div>`);
  }
  function stale() {
    confirm.disabled = true;
    for (const input of inputs) input.disabled = true;
    risk.hidden = true;
    note.textContent = 'Your gear changed. Go back and review it again.';
  }
  allow.onchange = () => { confirm.disabled = !allow.checked; };
  function revise(kept = 0) {
    if (g.il() !== level) return stale();
    const selected = first.rows.filter((r, i) => inputs[i].checked).map(r => r.it);
    plan = first.revise(g.s, selected);
    if (!plan && (selected.length || !first.unchanged(g.s))) return stale();
    draw(kept);
  }
  for (const input of inputs) input.onchange = () => revise();
  keep.onclick = () => {
    if (!plan?.risks) return;
    const saved = new Set(plan.rows.filter(r => r.caution).map(r => r.it));
    first.rows.forEach((r, i) => { if (saved.has(r.it)) inputs[i].checked = false; });
    revise(saved.size);
    $('#store-back').focus({ preventScroll: true });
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
