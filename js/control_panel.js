import { SKILLS, ORDER } from './data.js';
import { abilityName, actionAt } from './action_bar.js';
import { PENITENT } from './penitent_skills.js';
import { newControls, keyText, bindKey, saveControls } from './controls.js';

const $ = id => document.getElementById(id);
const titles = { up: 'Move up', left: 'Move left', down: 'Move down', right: 'Move right',
  attack: 'Swing sword', dodge: 'Dodge', flask: 'Drink Duskwater',
  gear: 'Gear', stars: 'Stars', arts: 'Skills', chart: 'Firmament', sound: 'Sound',
  wide: 'Wide view in Practice' };
const fixedTitle = id => id === 'attack' && SKILLS.fissure.action ? SKILLS === PENITENT ? 'Swing bell' : 'Shoot bow' : titles[id];
const groups = [
  ['Movement', ['up', 'left', 'down', 'right']],
  ['Combat', ['attack', 'dodge', 'flask', ...ORDER]],
  ['Menus', ['gear', 'stars', 'arts', 'chart', 'sound', 'wide']],
];

export function editControls(ui) {
  if ($('controls-book')) return;
  let draft = structuredClone(ui.controls), capture = null;
  const modal = document.createElement('dialog');
  modal.id = 'controls-book';
  modal.setAttribute('aria-labelledby', 'controls-title');
  const label = id => fixedTitle(id) || abilityName(ui.g.s, actionAt(ui.g.s, id));
  const table = groups.map(([name, commands]) =>
    `<div class="key-group"><h3>${name}</h3><small>Primary</small><small>Alternate</small>
      ${commands.map(id => `<span>${label(id)}</span>
        <button class="quiet" data-command="${id}" data-slot="0"></button>
        <button class="quiet" data-command="${id}" data-slot="1"></button>`).join('')}</div>`).join('');
  modal.innerHTML = `<div class="report-top"><h2 id="controls-title">Controls</h2>
      <button id="keys-close" aria-label="Cancel"></button></div>
    <div class="key-scroll scroll">
      <h3 id="hand-title">Combat buttons</h3>
      <div class="seg" role="group" aria-labelledby="hand-title">
        <button data-hand="left">Left thumb</button><button data-hand="right">Right thumb</button>
      </div>
      <p>Drag with your other thumb to move. With a mouse, hold left to ${ui.g.quiver ? 'shoot' : ui.g.bell ? 'swing the bell' : 'swing'}. Right-click uses the second slot, ${label('whirl')}. Reorder the bar in Skills.</p>
      <p>Hold the middle mouse button and drag to tilt the camera, and scroll to zoom. Page Up and Page Down also tilt it. Home resets it. On a touchscreen, slide or pinch with two fingers.</p>
      <p>Choose a key, then press its replacement. Two assigned keys swap places. Escape cancels a change. Delete clears an alternate.</p>
      ${table}
    </div>
    <p id="key-status" role="status"></p>
    <div class="review-footer">
      <button id="keys-defaults" class="quiet">Defaults</button>
      <button id="keys-cancel" class="quiet">Cancel</button>
      <button id="keys-apply" class="main">Apply</button></div>`;
  document.body.append(modal);
  const buttons = modal.querySelectorAll('[data-command]');
  const hands = modal.querySelectorAll('[data-hand]');
  // Rotation and longer prompts can shrink the key list. Keep a visible
  // keyboard choice in view, but let people scroll away to read the rest.
  const list = modal.querySelector('.key-scroll');
  let anchor;
  const track = () => {
    const key = list.querySelector('button:focus-visible');
    const r = key?.getBoundingClientRect(), box = list.getBoundingClientRect();
    anchor = r && r.bottom > box.top && r.top < box.bottom ? key : null;
  };
  list.addEventListener('focusin', track);
  list.addEventListener('scroll', track);
  const resize = new ResizeObserver(() => {
    if (anchor && document.activeElement === anchor) anchor.scrollIntoView({ block: 'nearest' });
  });
  resize.observe(list);
  function draw(message) {
    $('key-status').textContent = message;
    for (const b of buttons) {
      const { command, slot } = b.dataset;
      const text = keyText(draft.keys[command][slot]) || '—';
      b.textContent = b === capture ? 'Press a key' : text;
      b.setAttribute('aria-label', label(command) + (slot === '0' ? ' primary, ' : ' alternate, ') +
        (b === capture ? 'listening' : text === '—' ? 'unassigned' : text));
      b.setAttribute('aria-pressed', b === capture);
    }
    for (const b of hands) b.setAttribute('aria-pressed', draft.left === (b.dataset.hand === 'left'));
    $('keys-apply').disabled = !!capture;
  }
  const cancel = () => { capture = null; draw('Key unchanged.'); };
  for (const b of hands) b.onclick = () => {
    capture = null;
    draft.left = b.dataset.hand === 'left';
    draw('The touch buttons will be on the ' + b.dataset.hand + '.');
  };
  for (const b of buttons) b.onclick = () => {
    if (capture === b) return cancel();
    capture = b;
    b.focus({ preventScroll: true });
    draw(label(b.dataset.command) + ' · Press a key or Escape to cancel.' +
      (b.dataset.slot === '1' ? ' Delete clears this alternate.' : ''));
  };
  modal.onkeydown = e => {
    if (!capture || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.code === 'Tab') return cancel();
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat) return;
    if (e.code === 'Escape') return cancel();
    const { command, slot } = capture.dataset;
    const code = ['Delete', 'Backspace'].includes(e.code) ? '' : e.code;
    const { error, other, prev } = bindKey(draft.keys, command, Number(slot), code);
    if (error === 'primary') return draw('A primary key is required. Press another key or Escape.');
    if (error === 'occupied') return draw(label(other) + ' needs that primary key. Pick a free key or swap two assigned keys.');
    if (error) return draw('Use a letter, number, arrow, punctuation key, Shift or Space.');
    capture = null;
    const action = code ? label(command) + ' · ' + keyText(code) : label(command) + ' alternate cleared';
    draw(action + (other ? '   /   ' + label(other) + ' · ' + (prev ? keyText(prev) : 'alternate cleared') : ''));
  };
  modal.oncancel = e => {
    if (capture) { e.preventDefault(); cancel(); }
  };
  $('keys-close').onclick = $('keys-cancel').onclick = () => modal.close();
  $('keys-defaults').onclick = () => {
    capture = null;
    draft = newControls();
    draw('Choose Apply to restore the default keys and right thumb layout.');
  };
  $('keys-apply').onclick = () => {
    if (capture) return;
    ui.setControls(draft);
    const saved = saveControls(draft);
    modal.close();
    ui.keep();
    $('control-settings')?.focus();
    ui.toast(saved ? 'Controls saved on this device' : 'Controls changed for this tab only. Storage unavailable.');
  };
  modal.onclose = () => {
    resize.disconnect();
    modal.remove();
  };
  draw('Apply changes for all heroes on this device.');
  modal.showModal();
}
