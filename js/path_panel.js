import { className, ORDER, skillsFor } from './data.js';
import { barFor } from './action_bar.js';
import { MILESTONES, pathId, pathOf, pathRank, pathsOf, pickPath, spentStars } from './paths.js';
import { seal, pathColor } from './path_art.js';
import { pathSetsFor, setStyle } from './set_catalogue.js';
import { setArt } from './set_art.js';
import { skillArt } from './icons.js';
import { syncLeap } from './loadouts.js';
import { sfx } from './audio.js';

const shortName = path => path.name.replace(/^The /, '');
export function pathButton(hero) {
  const id = pathId(hero), path = pathOf(hero), rank = pathRank(hero);
  return `<button class="quiet path-open" aria-haspopup="dialog" aria-label="Choose a ${className(hero)} path. ${path.name}, ${rank} of ${MILESTONES.length} talents active">
    ${seal(id)}<span><small>Path · ${rank}/${MILESTONES.length}</small>${path.name}</span>
    <span aria-hidden="true">›</span></button>`;
}

// Only change unlocked forms. The six skill identities, their bar positions,
// cooldowns, fragment and ongoing casts belong to the hero, not a path.
export function equipKit(hero, id, game) {
  const path = pathsOf(hero)[id], skills = skillsFor(hero), before = hero.mods.leap;
  for (const slot of ORDER) {
    if (hero.lvl >= skills[slot].lvl) hero.mods[slot] = path.kit[slot];
  }
  if (game?.p) syncLeap(game.p, before, hero.mods.leap, game.cdOf('leap'));
}

function kitList(hero, path) {
  const model = { job: hero.job, mods: path.kit }, skills = skillsFor(hero);
  return barFor(hero).map(slot => {
    const skill = skills[slot], form = skill.mods.find(m => m.id === path.kit[slot]);
    const locked = hero.lvl < skill.lvl;
    return `<li class="${locked ? 'locked' : ''}"><button data-inspect="${slot}" aria-controls="kit-comparison" aria-expanded="false">
      ${skillArt(slot, model)}<span><small>${skill.name}${locked ? ' · Lv ' + skill.lvl : ''}</small>${form.name}</span></button></li>`;
  }).join('');
}

// A recruit can be a different class from the active crew member. Read
// descriptions from their own book, even for slots that are still locked.
function compareSkill(hero, path, slot) {
  const skill = skillsFor(hero)[slot], locked = hero.lvl < skill.lvl;
  const current = skill.mods.find(m => m.id === hero.mods[slot]) || skill;
  const next = skill.mods.find(m => m.id === path.kit[slot]);
  const label = locked ? 'Level ' + skill.lvl : current === next ? 'Equipped' : 'Suggested';
  const kind = next.technique ? 'Replaces ' : 'Modifies ';
  return `<div><small>${label} · ${kind}${skill.name}</small><b>${next.name}</b><p>${next.text}</p></div>` +
    (locked || current === next ? '' : `<div><small>Equipped</small><b>${current.name}</b><p>${current.text}</p></div>`);
}

function bindKit(dossier, hero, path) {
  const area = dossier.querySelector('#kit-comparison'), choices = dossier.querySelectorAll('[data-inspect]');
  const back = area.querySelector('button');
  for (const button of choices) button.onclick = () => {
    const open = button.getAttribute('aria-expanded') !== 'true';
    for (const b of choices) b.setAttribute('aria-expanded', open && b === button);
    area.hidden = !open;
    if (!open) {
      button.focus({ preventScroll: true });
      button.scrollIntoView({ block: 'nearest' });
      return;
    }
    area.querySelector('#kit-text').innerHTML = compareSkill(hero, path, button.dataset.inspect);
    back.onclick = () => button.click();
    area.scrollIntoView({ block: area.offsetHeight > dossier.clientHeight ? 'start' : 'nearest' });
    // On a short screen the description can displace its control. Keep
    // focus visible and let a second Enter return to that exact skill.
    const pane = dossier.getBoundingClientRect(), row = button.getBoundingClientRect();
    if (row.top < pane.top || row.bottom > pane.bottom) back.focus({ preventScroll: true });
  };
}

function notes(hero, path, spent, id) {
  return `<section class="path-lesson">
      <h3>${path.name}</h3><p>${path.summary}</p>
      ${hero.lvl < 5 ? `<h4>Start here</h4><p>${path.opening}</p>` : ''}
      <h4>With suggested skills · Lv 5</h4><p>${path.tip}</p>
      <h4>Suggested skills <small>Select to compare</small></h4>
      <ul class="path-kit">${kitList(hero, path)}</ul>
      <div id="kit-comparison" hidden>
        <button aria-label="Back to suggested skills" aria-describedby="kit-text">Back ↑</button>
        <div id="kit-text"></div>
      </div>
      <details class="school-sets"><summary>Path sets · 2 outfits</summary>
          ${pathSetsFor(hero).filter(s=>s.path===id).map(s=>`<p>${setArt(s.id)}<b>${setStyle(s)} · ${s.name}</b> ${s.hint}</p>`).join('')}
          <small>Track individual pieces in Gear → Path sets.</small></details>
    </section>
    <section class="path-gifts"><h3>Path talents</h3>
      <ol>${path.talents.map(([name,text], i) => {
        const cost = MILESTONES[i], future = cost > spent;
        return `<li class="${future ? 'locked' : 'earned'}"><span>${cost || '✦'}</span>
          <div><b>${name}</b> <small>${!cost ? 'Innate' : future ? cost + ' stars' : 'Unlocked'}</small>
          <p>${text}</p></div></li>`;
      }).join('')}</ol>
    </section>`;
}

// The same preview works before recruitment, on the live hero and when
// editing only the Stars section of a saved build. Inspecting is read-only.
export function chooseDiscipline(hero, { recruit = false, draft = false, planning = false, commit }) {
  if (document.getElementById('paths')) return;
  const paths = pathsOf(hero), current = pathId(hero), spent = spentStars(hero);
  const dialog = document.createElement('dialog');
  dialog.id = 'paths';
  dialog.setAttribute('aria-labelledby', 'paths-heading');
  dialog.innerHTML = `<header>
    <div><small>${planning ? 'Plan · ' : draft ? 'Edit build · ' : ''}${spent} ${spent === 1 ? 'star' : 'stars'} charted · Change freely</small>
      <h2 id="paths-heading">${className(hero)} paths</h2></div>
      <button class="build-dismiss" aria-label="Close paths"></button></header>
    <div class="path-tabs" role="group" aria-label="Preview a path">
    ${Object.entries(paths).map(([id, path]) => `<button data-school="${id}" style="--metal:${pathColor(id)}">
      ${seal(id)}<span>${shortName(path)}<small>${!recruit && current === id ? 'Equipped' : 'Preview'}</small></span></button>`).join('')}
    </div>
    <div class="path-dossier scroll" tabindex="0" aria-live="polite"></div>
    <footer>
      ${draft ? '<span>Your skills stay equipped.</span>' : `<label><input type="checkbox" id="adopt-kit"> Equip suggested skills <small>Unlocked only</small></label>`}
      <button id="choose-path" class="main"></button>
    </footer>`;
  document.body.append(dialog);
  let focus = current;
  const dossier = dialog.querySelector('.path-dossier'), use = dialog.querySelector('#adopt-kit');
  const confirm = dialog.querySelector('#choose-path'), buttons = [...dialog.querySelectorAll('[data-school]')];
  const action = () => {
    const change = current !== focus;
    confirm.disabled = !recruit && !change && !use?.checked;
    confirm.dataset.path = focus;
    confirm.textContent = recruit ? 'Create ' + shortName(paths[focus]) : change ? 'Choose ' + shortName(paths[focus]) :
      use?.checked ? 'Equip skills' : 'Current path';
  };
  const preview = id => {
    focus = id;
    dialog.style.setProperty('--metal', pathColor(id));
    for (const b of buttons) b.setAttribute('aria-pressed', b.dataset.school === id);
    dossier.innerHTML = notes(hero, paths[id], spent, id);
    bindKit(dossier, hero, paths[id]);
    dossier.scrollTop = 0;
    action();
  };
  for (const b of buttons) b.onclick = () => preview(b.dataset.school);
  if (use) use.onchange = action;
  dialog.querySelector('.build-dismiss').onclick = () => dialog.close();
  confirm.onclick = () => {
    dialog.close();
    commit(focus, !!use?.checked);
  };
  dialog.onclose = () => dialog.remove();
  preview(current);
  dialog.showModal();
  buttons.find(b => b.dataset.school === current).focus({ preventScroll: true });
}

export function bindPath(ui, body) {
  const opener = body.querySelector('.path-open');
  if (!opener) return;
  opener.onclick = () => {
    const { g } = ui, hero = g.s, draft = !!g.draftName;
    chooseDiscipline(hero, { draft, planning: g.planning, commit(id, kit) {
      if (g.s !== hero) return;
      pickPath(hero, id);
      if (kit && !draft) equipKit(hero, id, g);
      if (!draft) {
        g.stats();
        g.save();
      }
      sfx('shape');
      if (ui.tab === 'stars') ui.render();
      else ui.keep();
      const host = body.isConnected ? body : document.getElementById('pbody');
      host?.querySelector('.path-open')?.focus({ preventScroll: true });
    } });
  };
}
