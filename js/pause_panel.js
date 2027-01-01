// Pause keeps the current voyage and the settings together. Opening another
// page (or changing picture quality) never advances the island.
import { sfx, setOn, isOn, mix, setMix } from './audio.js';
import { FAR, NEAR, restingView } from './camera_view.js';
import { bindComfort, comfortMenu } from './comfort_panel.js';
import { characters } from './characters.js';
import { editControls } from './control_panel.js';
import { abilityName, actionAt } from './action_bar.js';
import { openGuide } from './field_guide.js';
import { openReport } from './report_book.js';
import { saveWarnings } from './save_store.js';
import { glyph, omenArt, skillArt } from './icons.js';
import { className, OMENS, realmById } from './data.js';
import { fightActions } from './discovery.js';
import { BOSSES } from './bosses.js';
import { PATRONS, patronFor } from './campaign.js';

const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const opened = id => $(id)?.open ? 'open' : '';

function voyage(ui) {
  const g = ui.g, h = g.s, r = g.report;
  const boss = h.boss && h.faced.includes(h.boss) ? BOSSES[h.boss]?.name.split(', ')[0] : '';
  const title = r?.drill ? r.site : h.isle || g.node.name;
  const facts = [g.dev ? 'Practice' : '', realmById[h.realm]?.name, 'Hero Lv\u00a0' + h.lvl,
    !h.first && 'Tier\u00a0' + (h.tier + 1)].filter(Boolean);
  let goal;
  if (g.parked) goal = 'Choose a destination on the Firmament to replace the saved voyage.';
  else if (h.finished) goal = 'Island cleared. Check your spoils and choose your next destination.';
  else if (g.bossDead) goal = 'Gathering the last spoils…';
  else if (g.tide?.left && !g.boss) goal = 'Break the Tide · ' + g.tide.left + ' remaining';
  else goal = ui.missionStatus() || (boss ? 'Defeat ' + boss : 'Follow the path to the citadel.');
  return `<div class="pause-voyage voyage-scene" data-realm="${h.realm}"><div>
      <small>${facts.join(' · ')}</small>
      <h3>${title}</h3>
      <p>${goal}</p>
    </div></div>`;
}

function conditions(g) {
  const s = g.s;
  if (s.finished || g.parked || g.run) return '';
  const row = (icon, name, text) => `<li>${icon}<div><b>${name}</b> ${text}</div></li>`;
  const omens = s.omens.map(id => OMENS.find(o => o.id === id)).filter(Boolean);
  const carry = s.sun === 'carry';
  if (!omens.length && !carry) return '';
  const patron = patronFor(g.conquest, s.patron);
  return `<ul class="pause-omens">
    ${carry ? row(glyph('carry'), 'Carry', PATRONS[patron] + (g.quiver ? ' on a perfect third shot.' : ' on a perfect third blow.')) : ''}
    ${omens.map(o => row(omenArt(o.id), o.name, o.text + '.')).join('')}
  </ul>`;
}

function instructions(ui) {
  const { g } = ui, touch = ui.i.touch;
  const key = id => '<kbd>' + (id === 'menu' ? 'Esc' : ui.shortcut(id)) + '</kbd>';
  const move = touch ? 'Drag to move. Attacks aim automatically.' :
    `Move with ${['up', 'left', 'down', 'right'].map(key).join(' ')}. Aim with the mouse. Hold left to ${g.quiver ? 'shoot' : g.bell ? 'swing the bell' : 'swing'}. Right-click for ${abilityName(g.s, actionAt(g.s, 'whirl'))}.`;
  const resource = g.st.blood ? 'Blood Price spends life to cast skills.' :
    g.quiver ? (touch ? 'Arrow hits fill the Umbra ring around Shoot.' : 'Arrow hits refill the Umbra bar below your life.') :
    g.bell ? 'Bell hits refill Umbra. Every third swing that connects lights a mask. Red masks can only attack.' : touch ? 'Sword hits fill the Umbra ring around Attack.' : 'Sword hits refill the Umbra bar below your life.';
  const actions = fightActions(g.s, g.st, g.crownLive);
  const tabs = [['gear', 'Gear'], ['stars', 'Stars'], ['arts', 'Skills'], ['menu', 'Menu']];
  if (!touch) tabs.push(['chart', 'Firmament'], ['sound', 'Sound']);
  const weapon = g.quiver ? ' Move away from planted arrows to tighten the chains. Each cuts once. Heavy foes resist pulls.' :
    g.bell && g.st.fourth ? ' The fourth mask reserves 25% of your life. Each soul you spend repeats your last bell strike.' : '';
  return `<p class="fight-move">${move} ${resource}${weapon}</p>
    <dl class="fight-actions">${actions.map(({ id, name, hint, cost }) => `<div>
      <dt>${skillArt(id,g.s)}${name}${cost ? ' <small>' + cost + '</small>' : ''} ${touch ? '' : key(id)}</dt>
      <dd>${hint}</dd></div>`).join('')}</dl>
    <div class="fight-tabs">${tabs.map(([id, label]) => {
      const icon = id === 'stars' ? '<b>' + g.s.lvl + '</b>' : glyph(id);
      return `<span>${touch ? icon : key(id)} ${label}</span>`;
    }).join('')}</div>`;
}

// the zoom slider runs from far to near, so that both grow to the right
const closeness = zoom => Math.round((FAR - zoom) / (FAR - NEAR) * 100);
const fromCloseness = n => n === closeness(1) ? 1 : FAR - n / 100 * (FAR - NEAR);
function cameraMenu(g, ui) {
  if (g.exploring) return '';
  const rows = [['tilt', 'Look down', Math.round(g.sight.tilt * 100)], ['zoom', 'Closeness', closeness(g.sight.zoom)]];
  return `<h4>Camera</h4>
    <div class="levels" id="camera">${rows.map(([k, n, v]) =>
      `<label for="cam-${k}">${n}</label><input id="cam-${k}" type="range" min="0" max="100" value="${v}" style="--v:${v}%" /><output for="cam-${k}">${v}</output>`).join('')}</div>
    <p class="camera-note">${ui.i.touch ? 'While playing, put two fingers on the island. Slide both up to look down from above, or pinch to zoom.' :
      'While playing, hold the middle mouse button and drag up to look down from above. Shift and scroll, or Page Up and Page Down, do the same. Scroll to zoom.'}</p>
    <button class="quiet" id="camera-reset">Reset camera</button>`;
}

function bindCamera(ui) {
  if (!$('#camera')) return;
  const tilt = $('#cam-tilt'), zoom = $('#cam-zoom');
  const draw = () => {
    for (const q of [tilt, zoom]) {
      q.style.setProperty('--v', q.value + '%');
      q.nextElementSibling.textContent = q.value;
    }
  };
  tilt.oninput = zoom.oninput = () => {
    ui.sight({ tilt: +tilt.value / 100, zoom: fromCloseness(+zoom.value) });
    draw();
  };
  $('#camera-reset').onclick = () => {
    ui.sight(restingView());
    tilt.value = 0;
    zoom.value = closeness(1);
    draw();
  };
}

function settings(g, ui) {
  const pic = g.fixed ? g.quality : 'auto', on = isOn(), snd = mix();
  const choices = (id, attr, label, list, active) => `<div class="seg" id="${id}" role="group" aria-label="${label}">
    ${list.map(([value, text]) => `<button data-${attr}="${value}" class="${active === value ? 'on' : ''}" aria-pressed="${active === value}">${text}</button>`).join('')}
  </div>`;
  return `<h4>Picture</h4>
    ${choices('pic', 'p', 'Picture quality', [['auto', 'Auto'], [2, 'High'], [1, 'Balanced'], [0, 'Light']], pic)}
    ${comfortMenu(g, $('#combat-options')?.open)}
    ${cameraMenu(g, ui)}
    <h4>Sound</h4>
    ${choices('snd', 'v', 'Sound', [['1', 'On'], ['', 'Off']], on ? '1' : '')}
    <div class="levels sound${on ? '' : ' off'}">
      ${[['all', 'Everything'], ['music', 'Music'], ['fx', 'Effects']].map(([k, n]) =>
        `<label for="vol-${k}">${n}</label><input id="vol-${k}" type="range" min="0" max="100" step="5" value="${snd[k]}" style="--v:${snd[k]}%" /><output for="vol-${k}">${snd[k]}</output>`).join('')}
    </div>`;
}

function confirmReset(g) {
  if (g.dev || g.readOnly || $('#reset-hero')) return;
  let version;
  try {
    version = g.store.backupVersion();
  } catch {
    g.saveStatus('backup');
    $('#save-alert').scrollIntoView({ block: 'nearest' });
    return;
  }
  const modal = document.createElement('dialog');
  modal.id = 'reset-hero';
  modal.setAttribute('aria-labelledby', 'reset-heading');
  modal.innerHTML = `<div class="scroll">
    <h2 id="reset-heading">Reset hero ${g.account.active + 1}?</h2>
    <p>This replaces your level ${g.s.lvl} hero, including their equipment, builds and progress, with a new ${className(g.s)}. Other heroes and crew unlocks stay.</p>
    <p>The current crew will replace your recovery copy. You can export a separate copy from Characters first.</p>
    <div><button id="cancel-reset" class="main" autofocus>Keep hero</button>
    <button id="confirm-reset" class="quiet">Reset hero</button></div>
  </div>`;
  document.body.append(modal);
  $('#cancel-reset').onclick = () => modal.close();
  $('#confirm-reset').onclick = () => {
    modal.close();
    if (!g.readOnly) g.resetHero(version);
    if (g.saveIssue) $('#save-alert').scrollIntoView({ block: 'nearest' });
  };
  modal.onclose = () => modal.remove();
  modal.showModal();
}

export function saveNote(g) {
  if (g.dev) return 'Practice is temporary.';
  if (g.readOnly) return 'Saving is paused.';
  if (g.saveIssue) return 'Check the save warning above.';
  return 'Progress is saved in this browser.';
}

// When a resize replaces the menu behind an open dialog, the browser
// can no longer return focus to the button that opened it.
function menuDialog(selector, show) {
  const button = $(selector);
  if (!button) return;
  button.onclick = () => {
    show();
    $('dialog[open]')?.addEventListener('close', () => {
      if (document.activeElement === document.body && !$('dialog[open]') && !$('#panel').hidden)
        $(selector)?.focus();
    }, { once: true });
  };
}

export function pausePanel(ui) {
  const g = ui.g;
  const back = ui.fromChart ? 'Back to the Firmament' : g.s.finished ? 'Back to the island' : 'Back to the fight';
  $('#pbody').innerHTML = `<div class="scroll menu">
    ${voyage(ui)}
    <p id="save-alert" role="alert" ${g.saveIssue ? '' : 'hidden'}>${saveWarnings[g.saveIssue] || ''}</p>
    <div class="pause-columns">
      <div class="pause-play">
        <button id="back" class="main">${back}</button>
        <div class="menu-links">
          ${g.report ? `<button class="quiet" id="open-report">${glyph('report')}Combat report</button>` : ''}
          <button class="quiet" id="open-guide">${glyph('bestiary')}Field guide</button>
          ${ui.fromChart ? '' : `<button id="atlas-link">${glyph('voyage')}${g.practice?.lab ? 'Sandbox' : 'The Firmament'}</button>`}
          <button id="crew-link">${glyph('crew')}Characters</button>
        </div>
        <button id="control-settings" class="quiet">Controls</button>
        ${conditions(g)}
        <details id="battle-help" ${opened('#battle-help')}><summary>How to fight</summary>${instructions(ui)}</details>
        <details id="met-courts" ${opened('#met-courts')}><summary>Faces you have met</summary>${ui.faces()}</details>
      </div>
      <div class="pause-settings">${settings(g, ui)}</div>
    </div>
    <div class="foot"><span><span id="save-note">${saveNote(g)}</span><br>Build ${document.documentElement.dataset.build}</span>
      ${g.dev ? '<button class="quiet" id="exit-practice">Exit practice</button>' :
        '<button class="quiet" id="wipe">Reset hero</button>'}</div>
  </div>`;
  $('#back').onclick = () => ui.close();
  menuDialog('#open-report', () => openReport(ui));
  $('#open-guide').onclick = () => openGuide(ui);
  if ($('#atlas-link')) $('#atlas-link').onclick = () => ui.voyage();
  menuDialog('#crew-link', () => characters(ui.g));
  menuDialog('#control-settings', () => editControls(ui));
  const help = $('#battle-help');
  let expanded = help.open;
  help.ontoggle = () => {
    if (help.open && !expanded) help.scrollIntoView({ block: 'start' });
    expanded = help.open;
  };
  bindComfort(ui.g, $('#combat-options'));
  bindCamera(ui);
  for (const b of $$('#snd button'))
    b.onclick = () => {
      setOn(!!b.dataset.v);
      ui.hushed();
      ui.keep();
    };
  for (const q of $$('.levels.sound input')) {
    const k = q.id.slice(4);
    q.oninput = () => {
      q.style.setProperty('--v', q.value + '%');
      q.nextElementSibling.textContent = q.value;
      // whoever moves a slider wants to hear something
      if (!isOn()) {
        setOn(true);
        ui.hushed();
        $('.levels.sound').classList.remove('off');
        for (const b of $$('#snd button')) {
          b.classList.toggle('on', !!b.dataset.v);
          b.setAttribute('aria-pressed', !!b.dataset.v);
        }
      }
      setMix({ [k]: +q.value });
    };
    if (k !== 'music') q.onchange = () => sfx(g.quiver ? 'bow' : g.bell ? 'peal' : 'swing', 1);
  }
  for (const b of $$('#pic button'))
    b.onclick = () => {
      const v = b.dataset.p;
      ui.g.picture(v === 'auto' ? v : +v);
      ui.shotK = '';
      ui.keep();
    };
  if (g.dev) $('#exit-practice').onclick = () => location.replace(location.pathname);
  else {
    $('#wipe').disabled = !!g.readOnly;
    menuDialog('#wipe', () => confirmReset(g));
  }
}
