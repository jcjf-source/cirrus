// One item can replace the same slot in several saved outfits. Compare it
// with each build independently, using that build's own stars and sets.
import { colorOf, SLOTS } from './items.js';
import { canStage, draftGear, draftStats, draftView, gearIndex, saveDrafts, stagePiece } from './build_draft.js';
import { tradeoffs } from './gear_actions.js';
import { number } from './gear_compare.js';
import { sfx } from './audio.js';

export const numerals = ['I', 'II', 'III', 'IV', 'V', 'VI'];
export const level = it => 'Lv ' + it.il + (it.temper ? ' +' + it.temper : '');
export const countBuilds = n => n === 1 ? '1 build' : n + ' builds';
export const staleDraft = 'Your gear or builds changed. Reopen this window to try again.';

export function buildDelta(draft, before, after) {
  const a = draftStats(draft, after), b = draftStats(draft, before);
  const change = (key, label) => {
    const diff = Math.round(a[key]) - Math.round(b[key]);
    return `<span>${label}<b class="${diff > 0 ? 'higher' : diff < 0 ? 'lower' : ''}">${diff > 0 ? '+' : ''}${number(diff)}</b></span>`;
  };
  return `<div class="roll-delta">${change('dps', 'Sword DPS')}${change('life', 'Life')}${change('armour', 'Armour')}</div>`;
}

function choice(draft, it, i) {
  const { original, issues, build } = draft, saved = original[it.slot];
  const eligible = stagePiece(draft, it.slot, it);
  const { gear, changes, unresolved } = draftView(draft);
  const next = Object.keys(unresolved)[0];
  const reason = !eligible ? 'Two pieces share this number.' : !changes ? 'Already in build' :
    next ? 'Repair ' + SLOTS[next].toLowerCase() + ' in Builds first.' : '';
  const old = saved ? `${saved.name} · ${level(saved)}` : (issues[it.slot] || 'Empty') + ' · ' + SLOTS[it.slot];
  const showDelta = !reason && !issues[it.slot];
  return `<label class="assign-row">
      <input type="checkbox" data-assign="${i}" ${reason ? 'disabled' : ''}>
      <span><b>${numerals[build.index]} · ${build.name}</b><small>${reason || 'Replaces ' + old}</small>
      ${showDelta ? tradeoffs({ gear: original }, it, saved) : ''}</span>
      ${showDelta ? buildDelta(draft, original, gear) : ''}
    </label>`;
}

export function assignBuilds(ui, it, done) {
  const g = ui.g, hero = g.s;
  if (!hero.builds?.length || !it || document.getElementById('build-assign')) return;
  const stock = gearIndex(hero), drafts = hero.builds.map(b => draftGear(stock, b));
  if (!stock.rows.has(it)) return;
  const modal = document.createElement('dialog');
  modal.id = 'build-assign';
  modal.setAttribute('aria-labelledby', 'assign-title');
  modal.innerHTML = `<div class="report-top"><h2 id="assign-title">Use in builds</h2>
      <button class="build-dismiss" aria-label="Cancel changes"></button></div>
    <div class="assign-list scroll">
      <div class="roll-head" style="--c:${colorOf(it)}">${ui.icon(it)}<div>${ui.head(it)}</div></div>
      <p>${canStage(stock, it) ? 'Choose which builds should use this piece. Each comparison uses the stars and gear saved in that build.' :
        'Two items in this slot have the same number. Choose a different piece to save in your builds.'}</p>
      ${drafts.map((draft, i) => choice(draft, it, i)).join('')}
    </div>
    <div class="draft-footer">
      <span role="status">You keep all items. Only pieces still saved in a build keep its scrap protection.</span>
      <button id="assign-back" class="quiet">Cancel</button><button id="assign-save" class="main" disabled>Save changes</button>
    </div>`;
  document.body.append(modal);
  const checks = [...modal.querySelectorAll('[data-assign]')], save = modal.querySelector('#assign-save');
  const chosen = () => drafts.filter((_, i) => checks[i].checked && !checks[i].disabled);
  modal.onchange = () => {
    const n = chosen().length;
    save.disabled = !n;
    save.textContent = n ? 'Update ' + countBuilds(n) : 'Save changes';
  };
  modal.querySelector('.build-dismiss').onclick = modal.querySelector('#assign-back').onclick = () => modal.close();
  modal.onclose = () => modal.remove();
  save.onclick = () => {
    const selected = chosen();
    if (!saveDrafts(g.s, selected)) {
      modal.querySelector('[role=status]').textContent = staleDraft;
      checks.forEach(input => { input.disabled = true; });
      save.disabled = true;
      return;
    }
    if (g.practice) g.practice.kit = '';
    const ok = g.dev || g.save();
    sfx(ok && !g.dev ? 'savebuild' : 'ui');
    modal.close();
    done(ok ? it.name + ' saved in ' + countBuilds(selected.length) + '.' :
      'Changes are temporary. Export your crew to keep them.');
  };
  modal.showModal();
  (checks.find(b => !b.disabled) || modal.querySelector('#assign-back')).focus({ preventScroll: true });
}
