import { choices, saveComfort } from './comfort.js';

const captions = {
  motion: ['Camera motion', 'System', 'Full', 'Steady'],
  flash: ['Screen flashes', 'System', 'Full', 'Reduced'],
  numbers: ['Floating numbers', 'All', 'Key hits', 'Off'],
  vibration: ['Vibration with sound', 'On', 'Off'],
};
const notes = {
  motion: 'Steady removes camera shake, impact zoom and screen ripples.',
  flash: 'Reduced softens full-screen flashes. Attack warnings stay visible.',
  numbers: 'Key hits shows critical strikes, life lost and healing. Combat prompts always appear.',
};

export function comfortMenu(g, open) {
  const rows = Object.entries(choices).map(([id, options]) => {
    if (id === 'vibration' && !navigator.vibrate) return '';
    const [label, ...names] = captions[id];
    const buttons = options.map((v, i) => {
      const active = v === g.preferences[id];
      return `<button type="button" data-option="${id}" data-setting="${v}" class="${active ? 'on' : ''}" aria-pressed="${active}">${names[i]}</button>`;
    });
    return `<fieldset><legend>${label}</legend><div class="seg">${buttons.join('')}</div>
      ${notes[id] ? `<p>${notes[id]}</p>` : ''}</fieldset>`;
  });
  return `<details id="combat-options" ${open ? 'open' : ''}>
    <summary>Combat effects</summary>
    ${rows.join('')}
    <p data-result role="status">System follows this device’s reduced motion setting.</p>
  </details>`;
}

export function bindComfort(g, section) {
  section.onclick = e => {
    const b = e.target.closest('button[data-option]');
    if (!b) return;
    const { option, setting } = b.dataset;
    if (!choices[option]?.includes(setting)) return;
    g.preferences[option] = setting;
    g.applyFeedback();
    for (const item of b.parentElement.children) {
      item.classList.toggle('on', item === b);
      item.setAttribute('aria-pressed', String(item === b));
    }
    const saved = saveComfort(g.preferences);
    const result = section.querySelector('[data-result]');
    result.textContent = saved ? 'Saved on this device. System follows reduced motion.' :
      'Storage is unavailable. These settings will last until you close the tab.';
    result.classList.toggle('warn', !saved);
  };
}
