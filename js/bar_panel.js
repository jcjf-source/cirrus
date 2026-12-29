import { ORDER, SKILLS } from './data.js';
import { abilityName, barFor, sameBar, savedBar, swapActions } from './action_bar.js';
import { skillArt } from './icons.js';
import { sfx } from './audio.js';

// Two taps also work on a gamepad-style touch layout and with a keyboard.
// Confirm a local copy so Escape always leaves the original controls intact.
export function arrangeBar(ui, body, draft) {
  if (document.getElementById('bar-editor')) return;
  const hero = ui.g.s, copy = savedBar(hero), keys = barFor(hero).map(id => ui.shortcut(id));
  const dialog = document.createElement('dialog');
  dialog.id = 'bar-editor';
  dialog.setAttribute('aria-labelledby', 'bar-header');
  dialog.innerHTML = `<div class="report-top"><h2 id="bar-header">Arrange abilities</h2>
      <button class="build-dismiss" aria-label="Cancel"></button></div>
    <div class="bar-body scroll">
      <p>Choose two positions to swap. Right-click uses slot 2. The same order sets your touch controls.</p>
      <div class="bar-grid"></div>
      <p id="bar-feedback" role="status">Cooldowns and fragments follow each ability.</p>
    </div>
    <div class="bar-actions"><button class="quiet" id="bar-reset">Default order</button>
      <button class="main" id="bar-save">Apply order</button></div>`;
  const list = dialog.querySelector('.bar-grid'), apply = dialog.querySelector('#bar-save');
  const reset = dialog.querySelector('#bar-reset'), status = dialog.querySelector('#bar-feedback');
  let picked = '';
  function draw() {
    list.innerHTML = copy.bar.map((id, i) => {
      const locked = SKILLS[id].lvl > hero.lvl;
      return `<button data-position="${i}" aria-pressed="${picked === id}">
        <small>${i + 1} · ${keys[i]}${i === 1 ? ' / RMB' : ''}</small>
        ${skillArt(id, hero)}<span>${abilityName(hero, id)}</span>
        ${locked ? `<small>Lv ${SKILLS[id].lvl}</small>` : ''}
      </button>`;
    }).join('');
    apply.disabled = sameBar(copy, hero);
    reset.disabled = sameBar(copy, {});
  }
  list.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    const n = +b.dataset.position, id = copy.bar[n];
    if (picked && swapActions(copy, picked, id)) {
      status.textContent = abilityName(hero, picked) + ' and ' + abilityName(hero, id) + ' swapped.';
      picked = '';
    } else {
      picked = picked ? '' : id;
      status.textContent = picked ? 'Choose a new position for ' + abilityName(hero, id) + '.' : 'Choose two positions to swap.';
    }
    sfx('ui');
    draw();
    list.children[n].focus({ preventScroll: true });
  };
  reset.onclick = () => {
    copy.bar = [...ORDER];
    picked = '';
    status.textContent = 'Default order restored in this preview.';
    draw();
  };
  apply.onclick = () => {
    dialog.close();
    if (hero !== ui.g.s) return;
    hero.bar = copy.bar;
    if (!draft) {
      ui.drop();
      ui.setControls(ui.controls);
      ui.g.save();
    }
    sfx('shape');
    ui.keep();
    body.querySelector('#reorder')?.focus({ preventScroll: true });
  };
  dialog.querySelector('.build-dismiss').onclick = () => dialog.close();
  dialog.onclose = () => dialog.remove();
  document.body.append(dialog);
  draw();
  dialog.showModal();
  list.children[0].focus({ preventScroll: true });
}
