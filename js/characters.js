// Character changes go through a clean title load. Preview files and local
// copies without changing the active world, then add the chosen heroes once.
import { decode, fresh, mergeAccount } from './saves.js';
import { saveWarnings, backupLabels, readBackup } from './save_store.js';
import { CLASSES, SETS, TRAITS } from './data.js';
import { playableVoyage } from './atlas.js';
import { bossArt, foeArt, glyph } from './icons.js';
import { huntIcon } from './hunt_icons.js';
import { bellIcon } from './bell_icons.js';
import { BOSSES } from './bosses.js';
import { championKind, championTrait, packName } from './practice.js';
import { trialName, trialOf } from './trials.js';
import { isKept } from './hold.js';
import { PATHS, pathOf, pickPath } from './paths.js';
import { chooseDiscipline, equipKit } from './path_panel.js';
import { PATH_SETS } from './set_catalogue.js';
import { seal } from './path_art.js';

function download(raw, name) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
  link.download = 'cirrus-' + name + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
const count = (n, one, many = one + 's') => n + ' ' + (n === 1 ? one : many);
const heroes = n => count(n, 'hero', 'heroes');
const builds = h => h.builds?.length ? ' · ' + count(h.builds.length, 'build') : '';
const heroLabel = (s, i) => (i + 1) + ' · ' + CLASSES[s.job].name;

// The requested level and kit are applied on departure. A drill shares a
// landing with other packs, so the island alone cannot identify the target.
function practiceDetail(g, preview) {
  const p = g.practice;
  if (preview && p?.gearDemo) return 'Level ' + g.s.lvl + ' · Full bag · ' + g.s.parcel.length + ' in hold';
  const target = packName(p?.drill) || (preview ?
    BOSSES[p?.preview?.boss]?.name.split(',')[0] || p?.preview?.name || 'Choose a voyage' : g.s.isle);
  const level = preview && p?.level || g.s.lvl;
  return 'Level ' + level + ' · ' + target;
}

// An existing crew may have changed gear or spent a star before its first kill.
export function titleLabel(g) {
  const s = g.s;
  if (g.readOnly) {
    const detail = g.saveIssue === 'conflict' ? 'Newer crew · see Characters' :
      g.saveIssue === 'protected' ? 'Original save protected' : 'Storage unavailable';
    return ['Play temporarily', detail];
  }
  const title = !s.job || s.job === 'gladiator' ? '' : CLASSES[s.job].name + ' · ';
  if (g.dev) return ['Practice', title + practiceDetail(g, true)];
  if (!g.store?.original) return ['Set sail'];
  const hero = title || (g.account.heroes.length > 1 ? 'Hero ' + (g.account.active + 1) + ' · ' : '');
  const label = g.crownLive ? 'Resume run' : s.finished ? 'Board the ship' : 'Continue';
  return [label, hero + (g.parked ? 'Choose a new voyage' : 'Level ' + s.lvl + (hero ? ', ' : ' · ') + (s.isle || 'Halcyon Steps'))];
}

// A switch reloads the world. Checkpoints and unclaimed ordinary drops live
// there, while gear, experience and the crew chart belong to the save.
export function switchWarning(g) {
  if (g.mode !== 'play' || g.docked) return '';
  const messages = [];
  if (!g.s.finished) messages.push('Switching ends this attempt. You keep your gear and experience but restart this voyage at the landing.');
  if (g.loot?.some(l => !l.gone && !isKept(l.it, g.s)))
    messages.push('Collect any loose drops you want to keep. The ship keeps champion prizes, set pieces, mythics and wanted rolls automatically.');
  return messages.join(' ');
}

function summary(crew) {
  const list = Object.values(crew.chart.records).length;
  return heroes(crew.heroes.length) + ' · ' + count(list, 'site') + ' cleared · ' + count(crew.chart.fragments.length, 'fragment');
}
function reviewHero(h, i) {
  const pieces = Object.keys(h.gear).length + h.bag.length + h.parcel.length;
  return `<div class="crew-hero">
    <strong>${heroLabel(h, i)} · Level ${h.lvl}</strong>
    <span>${h.gear.sword.name} · ${count(pieces, 'item')}${builds(h)}</span>
    ${h.builds?.length ? `<small>${h.builds.map(b => b.name).join(' · ')}</small>` : ''}
  </div>`;
}

export function characters(g) {
  const dialog = document.querySelector('#characters'), a = g.account;
  const find = sel => dialog.querySelector(sel);
  const canWrite = !g.readOnly && !g.dev;
  const pending = g.mode === 'play' && g.bossDead && !g.s.finished;
  const canSwitch = canWrite && !pending;
  const warning = switchWarning(g);
  const bind = (id, fn) => {
    const button = find('#' + id);
    if (button) button.onclick = fn;
  };
  const status = message => {
    const notice = find('[role=status]');
    notice.hidden = !message;
    notice.textContent = message || '';
  };
  const view = (title, html, message, back) => {
    dialog.innerHTML = `<div class="crew-head">${glyph('crew')}
        <h2 tabindex="-1" autofocus>${title}</h2>
        <button class="quiet" id="dismiss">${back ? 'Back' : 'Close'}</button>
      </div>
      <p role="status"></p>
      <div class="crew-body scroll">${html}</div>`;
    status(message);
    bind('dismiss', back || (() => dialog.close()));
    dialog.oncancel = back ? e => { e.preventDefault(); back(); } : null;
    if (dialog.open) find('h2').focus({ preventScroll: true });
  };
  const returnTo = selector => () => {
    draw();
    find(selector)?.focus();
  };
  let switching = false;
  const switchTo = next => {
    if (!canSwitch || g.readOnly || switching) return;
    switching = true;
    if (!g.save(next)) {
      switching = false;
      status(saveWarnings[g.saveIssue] || 'No changes saved. Check browser storage or export your crew.');
      return;
    }
    // The final pagehide must save this new selection as well.
    g.account = next;
    location.reload();
  };
  const choose = (next, selector) => {
    if (!warning) return switchTo(next);
    const adding = next.heroes.length > a.heroes.length;
    view(adding ? 'New ' + CLASSES[next.heroes[next.active].job].name + '?' : 'Switch hero?', `
      ${reviewHero(next.heroes[next.active], next.active)}
      <p class="crew-warning">${warning}</p>
      <button class="main" id="switch-confirm">${adding ? 'Create and switch' : 'Save and switch'}</button>`,
    '', returnTo(selector));
    bind('switch-confirm', () => switchTo(next));
  };

  function review(crew, copy = null, selected = 'all') {
    const many = crew.heroes.length > 1;
    const existing = new Set(g.crewSnapshot().heroes.map(h => JSON.stringify(h)));
    const when = copy && backupLabels[copy.reason] + ' · ' + new Date(copy.at).toLocaleString();
    const help = 'Adding heroes keeps your current crew and merges shared unlocks.';
    const files = copy ? `<div class="crew-files">
      <button class="quiet" id="export-backup">Export copy</button>
      ${canWrite ? '<button id="replace-copy">Replace copy</button>' : ''}
    </div>` : '';
    view(copy ? 'Recovery copy' : 'Review import', `
      ${copy ? '<p class="copy-date">' + when + '</p>' : ''}
      <p>${summary(crew)}</p>
      ${!canSwitch ? files : ''}
      ${many && canSwitch ? `<label class="crew-choice">Add to this browser
        <select id="import-choice"><option value="all">Entire crew · play hero ${crew.active + 1}</option>
          ${crew.heroes.map((s, i) => `<option value="${i}">${heroLabel(s, i)} · Level ${s.lvl}</option>`).join('')}
        </select></label>` : ''}
      <div id="review-heroes"></div>
      <p id="duplicate-heroes" hidden></p>
      ${canSwitch ? `<p>${help}</p>
        ${warning ? '<p class="crew-warning">' + warning + '</p>' : ''}
        <button class="main" id="confirm-import"></button>` : ''}
      ${canSwitch ? files : ''}`, saveWarnings[g.saveIssue], returnTo(copy ? '#recovery' : '#import'));
    const choices = find('#import-choice');
    let chosen = crew;
    const preview = () => {
      const v = choices?.value ?? 'all';
      const all = v === 'all';
      chosen = all ? crew : { ...crew, active: 0, heroes: [crew.heroes[+v]] };
      find('#review-heroes').innerHTML = all ? crew.heroes.map(reviewHero).join('') : reviewHero(chosen.heroes[0], +v);
      if (canSwitch) {
        find('#confirm-import').textContent = 'Add ' + heroes(chosen.heroes.length) + ' and switch';
        const duplicates = chosen.heroes.filter(h => existing.has(JSON.stringify(h))).length;
        const note = find('#duplicate-heroes');
        note.hidden = !duplicates;
        note.textContent = 'Already in this crew · ' + heroes(duplicates) + '. Adding again creates a separate copy.';
      }
    };
    if (choices) {
      choices.value = selected;
      choices.onchange = preview;
    }
    preview();
    bind('confirm-import', () => switchTo(mergeAccount(g.crewSnapshot(), chosen)));
    bind('export-backup', () => download(copy.raw, 'recovery'));
    bind('replace-copy', () => confirmCopy(copy, choices?.value));
  }

  function confirmCopy(copy, selected) {
    view('Replace copy?', `<p>The crew in this tab will replace the only recovery copy in this browser. Your active game stays as it is.</p>
      <div class="crew-hero"><strong>Current crew</strong><span>${summary(a)}</span></div>
      ${copy ? '<button id="export-backup" class="quiet">Export old copy</button>' : ''}
      <button id="keep-crew" class="main">Replace copy</button>`,
    '', copy ? () => review(copy.account, copy, selected) : returnTo('#recovery'));
    bind('export-backup', () => download(copy.raw, 'recovery'));
    bind('keep-crew', keep);
  }

  let version;
  function keep() {
    if (!canWrite || g.readOnly || version === undefined) return;
    const issue = g.store.keep(g.crewSnapshot(), 'manual', version);
    if (issue === 'backupChanged') return draw(saveWarnings[issue]);
    if (issue) {
      g.checkSave();
      status(issue === 'conflict' ? saveWarnings.conflict : 'Could not save a recovery copy. Export your crew instead.');
    } else draw('Recovery copy saved in this browser.');
  }
  function draw(note) {
    if (g.dev) {
      const p = g.practice, preview = g.mode === 'title';
      const kind = championKind(p.drill), trait = TRAITS.find(t => t.id === championTrait(p.drill));
      const boss = preview && p.preview?.boss;
      const portrait = foeArt(kind || p.drill) || (boss ? bossArt(boss) : glyph('voyage'));
      const kit = trialName(p.kit) || SETS.find(set => set.id === p.kit)?.name || 'Rare gear';
      const detail = preview && p.gearDemo ? 'All mythics learned · ' + count(g.s.builds.length, 'build') :
        preview ? kit : g.s.gear.sword.name;
      view('Practice crew', `<div class="crew-practice">${portrait}<div>
        <strong>${practiceDetail(g, preview)}</strong>
        <span>${detail}</span><span>Invulnerable · ${p.safe ? 'On' : 'Off'}</span>
      </div></div>
      ${trait ? `<p>Compare the ordinary foe with its ${trait.name} champion.</p>` : ''}
      ${g.quiver && p.kit === 'quake' ? '<p>Aim In Flight at your quarry, then use Phantom Step. Recall within two seconds to pull the arrows back to your feather.</p>' : ''}
      ${trialOf(p.kit) ? `<p>${trialOf(p.kit).tip}</p>` : ''}
      <p>Use the ${p.lab ? 'Sandbox' : 'Firmament'} to change your kit, enemies or invulnerability.</p>
      <button id="back-to-crew" class="quiet">Exit practice</button>`,
      'Practice is temporary. Your saved crew stays unchanged.');
      bind('back-to-crew', () => location.replace(location.pathname));
      return;
    }
    let copy, damaged;
    version = undefined;
    if (g.store) {
      try {
        version = g.store.backupVersion();
        copy = readBackup(version);
      } catch { damaged = true; }
    }
    const info = note || saveWarnings[g.saveIssue] ||
      (pending ? 'Return to the fight to collect your spoils before switching heroes.' :
        version === undefined ? 'Could not read the recovery slot. Export your crew to keep a file.' :
        damaged ? 'The recovery copy is unreadable. Your active crew is separate.' : '');
    const roster = `
      <p>Your crew shares the chart and fragments. Gear, skills and difficulty stay with each hero.</p>
      <div class="crew-list">${a.heroes.map((s, i) =>
        `<button data-hero="${i}" class="${i === a.active ? 'main' : 'quiet'}" aria-current="${i === a.active}" ${canSwitch ? '' : 'disabled'}>
        <strong>${heroLabel(s, i)} · ${pathOf(s).name}</strong><span>Level ${s.lvl} · ${!s.finished && playableVoyage(a.chart, s) ? s.isle || 'Halcyon Steps' : 'Aboard the ship'}</span>
        <span>${s.gear.sword.name}${builds(s)}</span><small>${i === a.active ? 'Active' : 'Switch'}</small></button>`).join('')}</div>
      <div class="crew-recruits">
        <button id="recruit" ${canSwitch ? '' : 'disabled'}><img alt="" src="art/ui/attack.webp">
          <strong>New Gladiator</strong><span>Greatsword · Close combat</span></button>
        <button id="recruit-huntsman" ${canSwitch ? '' : 'disabled'}>${huntIcon('bowshot')}
          <strong>New Huntsman</strong><span>War bow · Chained arrows</span></button>
        <button id="recruit-penitent" title="She once rang the bell for the condemned. Three still answer." ${canSwitch ? '' : 'disabled'}>${bellIcon('attack')}
          <strong>New Penitent</strong><span>Funeral bell · Bound souls</span></button>
      </div>
      ${g.mode === 'title' ? `<div class="bow-drills">
        <button class="quiet" id="try-lab">Sandbox <span>All classes · Gear rolls · Spawn enemies</span></button>
        <button class="quiet" id="try-current">Test a copy <span>${pathOf(g.s).name} · Level ${g.s.lvl} · Worn gear</span></button>
      </div>
      <button class="quiet try-paths" id="try-paths">Practise a path <span>All nine paths · No save</span></button>
      <div class="bow-drills">
        <button class="quiet" id="try-chains">Try chained arrows <span>The Gaoler · Pack · No save</span></button>
        <button class="quiet" id="try-huntsman">Practise as the Huntsman <span>False Home · Pascal · No save</span></button>
        <button class="quiet" id="try-penitent">Practise as the Penitent <span>The Fourth Voice · Pascal · No save</span></button>
      </div>` : ''}`;
    const files = `
      <div class="crew-files">
        <button id="export" class="quiet">${g.readOnly ? 'Export session' : 'Export crew'}</button>
        <button id="import" class="quiet" ${canSwitch ? '' : 'disabled'}>Import copy</button>
        ${g.saveIssue === 'protected' ? '<button class="quiet" id="export-original">Export original</button>' : ''}
        ${g.saveIssue === 'conflict' ? '<button id="reload-crew">Reload saved crew</button>' : ''}
      </div>
      <input type="file" accept=".json,application/json" hidden>
      ${copy || (canWrite && version !== undefined) ? `<div class="crew-recovery">
        <button id="recovery" class="quiet">${copy ? 'Review recovery copy' : damaged ? 'Replace recovery copy' : 'Save recovery copy'}</button>
        <small>${copy ? backupLabels[copy.reason] + ' · ' + new Date(copy.at).toLocaleString() : 'One slot in this browser. Export your crew for a portable copy.'}</small>
      </div>` : ''}`;
    view('Characters', g.readOnly ? files + roster : roster + files, info);
    for (const b of dialog.querySelectorAll('[data-hero]')) b.onclick = () => {
      const active = +b.dataset.hero;
      if (active === a.active) return dialog.close();
      choose({ ...a, active }, '[data-hero="' + active + '"]');
    };
    for (const job of Object.keys(CLASSES)) {
      const button = job === 'gladiator' ? 'recruit' : 'recruit-' + job;
      bind(button, () => {
        const hero = fresh(job);
        chooseDiscipline(hero, { recruit: true, commit(id, kit) {
          pickPath(hero, id);
          if (kit) equipKit(hero, id);
          choose({ ...a, active: a.heroes.length, heroes: [...a.heroes, hero] }, '#' + button);
        } });
      });
    }
    bind('try-lab', () => location.assign('?dev=lab'));
    bind('try-current', async () => {
      try {
        const {fromCharacter,setupLink}=await import('./lab_exchange.js');
        const {labGearDifferences}=await import('./lab_gear.js');
        if (!dialog.open || !find('#try-current')) return;
        const setup=fromCharacter(g.s);
        const link=setupLink(setup,location.href);
        link.searchParams.set('copy','1');
        const changed=labGearDifferences(g.s,g.s.gear,setup.build.recipes);
        if (changed.length) link.searchParams.set('adjusted',changed.join(','));
        location.assign(link.href);
      } catch { status('Could not copy this build. Open Sandbox to make a new one.'); }
    });
    bind('try-paths', () => {
      view('Practise a path', `<p>Train with fixed gear and invulnerability. Follow the combat prompts and open Combat report to review your technique. Your crew stays untouched.</p>
        <div class="school-drill">
          <label>Level <select id="school-level"><option>8</option><option>18</option><option>32</option><option selected>40</option></select></label>
          <label>Outfit <select id="school-kit"><option value="">Standard</option><option value="signature">Signature set</option><option value="alternate">Alternate set</option></select></label>
          <label>Opponent <select id="school-target"><option value="rounds">The Proving Ring · 3 rounds</option><option value="yard">The Chain Yard</option><option value="pascal">Pascal</option></select></label>
        </div>
        ${Object.entries(PATHS).map(([job, paths]) => `<h3>${CLASSES[job].name}</h3>
          <div class="drill-choices">${Object.entries(paths).map(([id, path]) =>
            `<button class="quiet" data-try="${id}">${seal(id)}<span>${path.name}<small>${path.summary}</small></span></button>`).join('')}</div>`).join('')}`,
        '', returnTo('#try-paths'));
      const outfits = find('#school-kit'), buttons = dialog.querySelectorAll('[data-try]');
      const suit = id => PATH_SETS.find(s => s.path === id && s.variant === outfits.value);
      outfits.onchange = () => {
        for (const b of buttons) {
          const id = b.dataset.try, s = suit(id);
          const path = Object.values(PATHS).find(paths => paths[id])[id];
          b.querySelector('small').textContent = s ? s.name + ' · ' + s.hint : path.summary;
        }
      };
      for (const b of buttons) b.onclick = () => {
        const params = new URLSearchParams({ dev: b.dataset.try, level: find('#school-level').value, target: find('#school-target').value });
        const s = suit(b.dataset.try);
        if (s) params.set('kit', s.id);
        location.assign('?' + params);
      };
    });
    bind('try-penitent', () => location.assign('?dev=penitent'));
    bind('try-huntsman', () => location.assign('?dev=huntsman'));
    bind('try-chains', () => location.assign('?dev=chains'));
    bind('export', () => download(JSON.stringify(g.crewSnapshot(a)), 'crew'));
    bind('export-original', () => download(g.store.original, 'original'));
    bind('recovery', () => copy ? review(copy.account, copy) : damaged ? confirmCopy(null) : keep());
    bind('reload-crew', () => {
      view('Reload crew?', `<p>Another tab saved a newer crew. Reloading will discard changes made here since then.</p>
        <button id="export" class="main">Export session</button>
        <div class="crew-files"><button id="reload-crew">Discard session and reload</button></div>`,
      '', returnTo('#reload-crew'));
      bind('export', () => download(JSON.stringify(g.crewSnapshot(a)), 'crew'));
      bind('reload-crew', () => location.reload());
    });
    const input = find('input');
    bind('import', () => input.click());
    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;
      try {
        if (file.size > 4 * 1024 * 1024) {
          status('That file is larger than 4 MB. Your crew is unchanged.');
          input.value = '';
          return;
        }
        const added = decode(await file.text());
        if (dialog.open && input.isConnected && !g.readOnly) review(added);
      } catch {
        if (input.isConnected) status('Could not read that save. Your crew is unchanged.');
        input.value = '';
      }
    };
  }
  draw();
  if (!dialog.open) {
    dialog.showModal();
    dialog.onclose = () => {
      if (dialog.open) return;
      dialog.oncancel = null;
      dialog.replaceChildren();
    };
  }
}
