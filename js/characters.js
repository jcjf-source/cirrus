// Character changes go through a clean title load: no old actor, callback or
// equipped model can carry into another character. The existing world is saved first.
import { decode, fresh, mergeAccount } from './saves.js';
import { CLASSES } from './data.js';
import { playableVoyage } from './atlas.js';

export function characters(g) {
  const dialog = document.querySelector('#characters'), a = g.account;
  const draw = () => {
    dialog.innerHTML = `<h2 class="plaque">The Uncrowned</h2>
      <p>The chart and stolen fragments belong to the crew. Gear, skills and difficulty belong to each hero.</p>
      <div class="crew-list">${a.heroes.map((s, i) =>
        `<button data-hero="${i}" class="${i === a.active ? 'main' : 'quiet'}">
        <strong>${i + 1} · ${CLASSES[s.job].name}</strong><span>Level ${s.lvl} · ${(s !== g.s || !g.parked) && playableVoyage(a.chart, s) ? s.isle || 'Halcyon Steps' : 'Aboard the ship'}</span>
        <small>${i === a.active ? 'Active' : 'Switch'}</small></button>`).join('')}</div>
      <button id="recruit">New Gladiator</button>
      <div class="crew-files"><button id="export" class="quiet">Export crew</button>
      <button id="import" class="quiet">Import copy</button><input type="file" accept=".json,application/json" hidden></div>
      <p role="status">Switching restarts an unfinished voyage. Import adds characters and merges unlocks.</p>
      <button class="quiet" id="dismiss">Back</button>`;
    const status = dialog.querySelector('[role=status]');
    const switchTo = (next) => {
      if (!g.save(next)) {
        status.textContent = 'No changes saved. Check available browser storage or export your crew.';
        return;
      }
      // The pagehide autosave should commit the new selection too.
      g.account = next;
      location.reload();
    };
    for (const b of dialog.querySelectorAll('[data-hero]')) b.onclick = () => {
      const active = +b.dataset.hero;
      if (active === a.active) return dialog.close();
      switchTo({ ...a, active });
    };
    dialog.querySelector('#recruit').onclick = () =>
      switchTo({ ...a, active: a.heroes.length, heroes: [...a.heroes, fresh()] });
    dialog.querySelector('#export').onclick = () => {
      const file = new Blob([JSON.stringify(g.crewSnapshot(a))], { type: 'application/json' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(file);
      link.download = 'cirrus-crew.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    };
    const input = dialog.querySelector('input');
    dialog.querySelector('#import').onclick = () => input.click();
    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;
      try {
        if (file.size > 4 * 1024 * 1024) throw new Error();
        const added = decode(await file.text());
        if (dialog.open) switchTo(mergeAccount(a, added));
      } catch {
        status.textContent = 'Could not read that save. Your crew is unchanged.';
        input.value = '';
      }
    };
    if (g.readOnly || g.dev) {
      status.textContent = g.dev ? 'Practice crew · progress is temporary.' : 'Save unavailable. Playing temporarily to protect the original.';
      for (const b of dialog.querySelectorAll('[data-hero], #recruit, #import')) b.disabled = true;
      if (g.dev) dialog.querySelector('#export').disabled = true;
    }
    dialog.querySelector('#dismiss').onclick = () => dialog.close();
  };
  draw();
  dialog.showModal();
}
