// Character changes go through a clean title load. Preview files and local
// copies without changing the active world, then add the chosen heroes once.
import { decode, fresh, mergeAccount } from './saves.js';
import { saveWarnings, backupLabels } from './save_store.js';
import { CLASSES } from './data.js';
import { playableVoyage } from './atlas.js';

function download(raw, name) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
  link.download = 'cirrus-' + name + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
const count = (n, one, many = one + 's') => n + ' ' + (n === 1 ? one : many);
const heroes = n => count(n, 'hero', 'heroes');
const buildCount = h => count(h.builds?.length || 0, 'build');
const heroLabel = (s, i) => (i + 1) + ' · ' + CLASSES[s.job].name;
function summary(crew) {
  const list = Object.values(crew.chart.records).length;
  return heroes(crew.heroes.length) + ' · ' + count(list, 'site') + ' cleared · ' + count(crew.chart.fragments.length, 'fragment');
}
function reviewHero(h, i) {
  const pieces = Object.keys(h.gear).length + h.bag.length + h.parcel.length;
  return `<div class="crew-hero">
    <strong>${heroLabel(h, i)} · Level ${h.lvl}</strong>
    <span>${h.gear.sword.name} · ${count(pieces, 'item')} · ${buildCount(h)}</span>
    ${h.builds?.length ? `<small>${h.builds.map(b => b.name).join(' · ')}</small>` : ''}
  </div>`;
}

export function characters(g) {
  const dialog = document.querySelector('#characters'), a = g.account;
  const find = sel => dialog.querySelector(sel);
  const canWrite = !g.readOnly && !g.dev;
  const bind = (id, fn) => {
    const button = find('#' + id);
    if (button) button.onclick = fn;
  };
  const status = message => {
    find('[role=status]').textContent = message;
  };
  const view = (title, html, message) => {
    const notice = '<p role="status"></p>';
    dialog.innerHTML = `<h2 class="plaque" tabindex="-1" autofocus>${title}</h2>
      ${g.saveIssue ? notice : ''}${html}${g.saveIssue ? '' : notice}
      <button class="quiet" id="dismiss">Back</button>`;
    status(message);
    if (dialog.open) find('h2').focus({ preventScroll: true });
    dialog.scrollTop = 0;
  };
  const switchTo = next => {
    if (!canWrite || g.readOnly) return;
    if (!g.save(next)) {
      status(saveWarnings[g.saveIssue] || 'No changes saved. Check browser storage or export your crew.');
      return;
    }
    // The final pagehide must save this new selection as well.
    g.account = next;
    location.reload();
  };

  function review(crew, copy = null) {
    const many = crew.heroes.length > 1;
    const existing = new Set(g.crewSnapshot().heroes.map(h => JSON.stringify(h)));
    const when = copy && backupLabels[copy.reason] + ' · ' + new Date(copy.at).toLocaleString();
    const help = 'The chosen heroes join your crew. Their shared unlocks merge with yours. Existing heroes stay intact.';
    view(copy ? 'Recovery copy' : 'Review import', `
      ${copy ? '<p class="copy-date">' + when + '</p>' : ''}
      <p>${summary(crew)}</p>
      ${many && canWrite ? `<label class="crew-choice">Add to this browser
        <select id="import-choice"><option value="all">Entire crew</option>
          ${crew.heroes.map((s, i) => `<option value="${i}">${heroLabel(s, i)} · Level ${s.lvl}</option>`).join('')}
        </select></label>` : ''}
      <div id="review-heroes"></div>
      <p id="duplicate-heroes" hidden></p>
      ${canWrite ? '<button class="main" id="confirm-import"></button>' : ''}
      ${copy ? `<div class="crew-files">
        <button class="quiet" id="export-backup">Export copy</button>
        ${canWrite ? '<button id="replace-copy">Replace copy</button>' : ''}
      </div>` : ''}`, canWrite ? help : saveWarnings[g.saveIssue]);
    let chosen = crew;
    const preview = () => {
      const v = find('#import-choice')?.value ?? 'all';
      const all = v === 'all';
      chosen = all ? crew : { ...crew, active: 0, heroes: [crew.heroes[+v]] };
      find('#review-heroes').innerHTML = all ? crew.heroes.map(reviewHero).join('') : reviewHero(chosen.heroes[0], +v);
      if (canWrite) {
        find('#confirm-import').textContent = 'Add ' + heroes(chosen.heroes.length) + ' and switch';
        const duplicates = chosen.heroes.filter(h => existing.has(JSON.stringify(h))).length;
        const note = find('#duplicate-heroes');
        note.hidden = !duplicates;
        note.textContent = 'Already in this crew · ' + heroes(duplicates) + '. Adding again creates a separate copy.';
      }
    };
    preview();
    if (find('#import-choice')) find('#import-choice').onchange = preview;
    bind('confirm-import', () => switchTo(mergeAccount(g.crewSnapshot(), chosen)));
    bind('export-backup', () => download(copy.raw, 'recovery'));
    bind('replace-copy', () => confirmCopy(copy));
    bind('dismiss', () => draw());
  }

  function confirmCopy(copy) {
    view('Replace copy?', `<p>The saved copy will be replaced by the crew in this tab.</p>
      <div class="crew-hero"><strong>Current crew</strong><span>${summary(a)}</span></div>
      ${copy ? '<button id="export-backup" class="quiet">Export old copy</button>' : ''}
      <button id="keep-crew" class="main">Replace copy</button>`,
    'Your active game stays as it is. There is one recovery slot in this browser.');
    bind('export-backup', () => download(copy.raw, 'recovery'));
    bind('keep-crew', keep);
    bind('dismiss', () => copy ? review(copy.account, copy) : draw());
  }

  function keep() {
    if (!canWrite || g.readOnly) return;
    const issue = g.store.keep(g.crewSnapshot());
    if (issue) {
      g.checkSave();
      status(issue === 'conflict' ? saveWarnings.conflict : 'Could not save a recovery copy. Export your crew instead.');
    } else draw('Recovery copy saved in this browser.');
  }
  function draw(note) {
    let copy, damaged;
    if (!g.dev) {
      try { copy = g.store?.backup(); } catch { damaged = true; }
    }
    const info = g.dev ? 'Practice crew · progress is temporary.' :
      saveWarnings[g.saveIssue] || note || (damaged ? 'The recovery copy is unavailable. Your active crew is separate.' :
        'Switching restarts an unfinished voyage. Import adds a copy and keeps existing heroes.');
    view('The Uncrowned', `
      <p>The chart and stolen fragments belong to the crew. Gear, skills and difficulty belong to each hero.</p>
      <div class="crew-list">${a.heroes.map((s, i) =>
        `<button data-hero="${i}" class="${i === a.active ? 'main' : 'quiet'}" ${canWrite ? '' : 'disabled'}>
        <strong>${heroLabel(s, i)}</strong><span>Level ${s.lvl} · ${(s !== g.s || !g.parked) && playableVoyage(a.chart, s) ? s.isle || 'Halcyon Steps' : 'Aboard the ship'}</span>
        <span>${s.gear.sword.name} · ${buildCount(s)}</span><small>${i === a.active ? 'Active' : 'Switch'}</small></button>`).join('')}</div>
      <button id="recruit" ${canWrite ? '' : 'disabled'}>New Gladiator</button>
      <div class="crew-files">
        <button id="export" class="quiet" ${g.dev ? 'disabled' : ''}>${g.readOnly ? 'Export session' : 'Export crew'}</button>
        <button id="import" class="quiet" ${canWrite ? '' : 'disabled'}>Import copy</button>
        ${g.saveIssue === 'protected' ? '<button class="quiet" id="export-original">Export original</button>' : ''}
        ${g.saveIssue === 'conflict' ? '<button id="reload-crew">Reload saved crew</button>' : ''}
      </div>
      <input type="file" accept=".json,application/json" hidden>
      ${copy || canWrite ? `<div class="crew-recovery">
        <button id="recovery" class="quiet">${copy ? 'Review recovery copy' : damaged ? 'Replace recovery copy' : 'Save recovery copy'}</button>
        <small>${copy ? backupLabels[copy.reason] + ' · ' + new Date(copy.at).toLocaleString() : 'One copy in this browser. Export a file to keep it elsewhere.'}</small>
      </div>` : ''}`, info);
    for (const b of dialog.querySelectorAll('[data-hero]')) b.onclick = () => {
      const active = +b.dataset.hero;
      if (active === a.active) return dialog.close();
      switchTo({ ...a, active });
    };
    bind('recruit', () => switchTo({ ...a, active: a.heroes.length, heroes: [...a.heroes, fresh()] }));
    bind('export', () => download(JSON.stringify(g.crewSnapshot(a)), 'crew'));
    bind('export-original', () => download(g.store.original, 'original'));
    bind('recovery', () => copy ? review(copy.account, copy) : damaged ? confirmCopy(null) : keep());
    bind('reload-crew', event => {
      const b = event.currentTarget;
      if (b.dataset.sure) return location.reload();
      b.dataset.sure = '1';
      b.textContent = 'Discard session and reload';
      status('Unsaved changes here will be lost. Export this session first to keep a copy.');
    });
    const input = find('input');
    bind('import', () => input.click());
    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;
      try {
        if (file.size > 4 * 1024 * 1024) throw new Error();
        const added = decode(await file.text());
        if (dialog.open && input.isConnected && !g.readOnly) review(added);
      } catch {
        if (input.isConnected) status('Could not read that save. Your crew is unchanged.');
        input.value = '';
      }
    };
    bind('dismiss', () => dialog.close());
  }
  draw();
  if (!dialog.open) {
    dialog.showModal();
    dialog.scrollTop = 0;
  }
}
