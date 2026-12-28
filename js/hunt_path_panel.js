import { HUNT_PATHS, HUNT_STARS, huntPath, huntRank, huntStars, huntsman } from './hunting_skills.js';
import { huntIcon } from './hunt_icons.js';
import { sfx } from './audio.js';

export function pathButton(hero) {
  if (!huntsman(hero)) return '';
  const id = huntPath(hero), path = HUNT_PATHS[id];
  return `<button class="quiet hunt-path" aria-haspopup="dialog" aria-label="Choose a Huntsman path. ${path.name}, ${huntRank(hero,id)} of 3 talents active">
    ${huntIcon(path.icon)}<span><small>Path · ${huntRank(hero,id)}/3</small>${path.name}</span>
    <span aria-hidden="true">›</span></button>`;
}

function card(h, id) {
  const chosen = id === huntPath(h), path = HUNT_PATHS[id], stars = huntStars(h);
  const talents = path.talents.map(([name,text], i) => {
    const locked = stars < HUNT_STARS[i];
    return `<li class="${locked ? 'locked' : ''}">
      <small>${i === 0 ? 'Innate' : HUNT_STARS[i] + ' stars'}${locked ? ' · Locked' : chosen ? ' · Active' : ''}</small>
      <b>${name}</b><p>${text}</p></li>`;
  }).join('');
  return `<section class="path-card ${chosen ? 'selected' : ''}" data-school="${id}">
    <h3>${huntIcon(path.icon)}${path.name}</h3>
    <ol>${talents}</ol>
    <button data-path="${id}" aria-pressed="${chosen}" class="${chosen ? 'quiet' : 'main'}">
      ${chosen ? 'Current path' : 'Choose ' + path.name.replace('The ', '')}</button>
  </section>`;
}

export function bindPath(ui, body) {
  const opener = body.querySelector('.hunt-path');
  if (!opener) return;
  opener.onclick = () => {
    if (document.getElementById('hunt-paths')) return;
    const { g } = ui, h = g.s, stars = huntStars(h);
    const dialog = document.createElement('dialog');
    dialog.id = 'hunt-paths';
    dialog.setAttribute('aria-labelledby', 'hunt-heading');
    dialog.innerHTML = `<header>
      <div><small>${g.draftName ? 'Edit build · ' : ''}${stars} ${stars === 1 ? 'star' : 'stars'} charted</small>
      <h2 id="hunt-heading">Huntsman paths</h2></div>
      <button class="build-dismiss" aria-label="Close paths" autofocus></button></header>
      <p>Choose one path. Chart any 3 stars for its second talent and 8 for its third. Switch freely and keep your stars.</p>
      <div class="hunt-deck scroll">${Object.keys(HUNT_PATHS).map(id => card(h,id)).join('')}</div>`;
    document.body.append(dialog);
    dialog.onclose = () => {
      dialog.remove();
      body.querySelector('.hunt-path')?.focus({ preventScroll: true });
    };
    dialog.querySelector('.build-dismiss').onclick = () => dialog.close();
    for (const b of dialog.querySelectorAll('[data-path]')) b.onclick = () => {
      dialog.close();
      const choice = b.dataset.path;
      if (choice === huntPath(h) || g.s !== h) return;
      h.huntPath = choice;
      if (!g.draftName) g.save();
      sfx('shape');
      if (ui.tab === 'stars') ui.render();
      else ui.keep();
    };
    dialog.showModal();
  };
}
