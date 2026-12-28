import { SETS, SLOTS, SKILLS, TALENTS, TEMPER_MAX, statsOf, itemLevel } from './data.js';
import { SIGNATURES } from './spoils.js';
import { BASELINE, TRIAL_BUILDS, MYTHIC_BUILDS, trialOf, trialChoices, trialGear } from './trials.js';
import { starCrest } from './star_preview.js';
import { PRACTICE_MAX } from './practice.js';
import { skillArt, glyph, itemArt, omenArt } from './icons.js';
import { omenName } from './fragments.js';

const $ = id => document.getElementById(id);
const option = (id, name, selected) => `<option value="${id}" ${selected === id ? 'selected' : ''}>${name}</option>`;
export const kitOptions = value => `${option('', 'Keep gear', value)}${option('rare', 'Rare gear', value)}
  <optgroup label="Random rolls">${SETS.map(s => option(s.id, s.name, value)).join('')}</optgroup>
  <optgroup label="Fixed rares">${option('plain', BASELINE.name, value)}${Object.entries(TRIAL_BUILDS).map(([key, t]) => option(key, t.name, value)).join('')}</optgroup>
  <optgroup label="Fixed mythics">${Object.entries(MYTHIC_BUILDS).map(([key, t]) => option(key, t.name, value)).join('')}</optgroup>`;

const crest = t => `<img src="${starCrest(t.key)}" alt="">`;
const power = (it, t) => SIGNATURES[it.signature]?.text || t.powers?.find(m => m.id === it.myth)?.text;

function preview(hero, state, threat) {
  const t = trialOf(state.kit), level = state.level || hero.lvl;
  const il = itemLevel(threat, level);
  if (!t) return `<div class="trial-intro">${glyph('gear')}<div>
    ${state.kit ? `<small>Threat ${threat + 1} · Gear Lv ${il}</small>` : ''}
    <h3>${SETS.find(s => s.id === state.kit)?.name ||
    (state.kit ? 'Rare gear' : 'Keep gear')}</h3>
    <p>${state.kit ? 'Roll a fresh outfit on departure. Save or lock favourites before you leave.' :
    'Use your current equipment, stars, skills and fragment.'}</p></div></div>
    <p>Try a fixed build for the same rolls every time. Fixed mythics include a star path up to level 40.</p>`;
  const gear = trialGear(state.kit, il, state.temper);
  const { talents, mods, pts, socket } = trialChoices(hero, level, t, state.eclipse);
  const st = statsOf(gear, talents, level);
  const pieces = Object.values(gear).map(it => `<span title="${it.name}" aria-label="${it.name}" role="img" class="build-item r${it.rarity} ${it.set ? 'set' : ''}">
    ${itemArt(it.slot, it.base, it.myth, it.set)}</span>`).join('');
  const fact = (label, value) => `<div><small>${label}</small><b>${Math.round(value).toLocaleString('en-GB')}</b></div>`;
  const keys = Object.keys(talents).filter(key => TALENTS[key].key);
  const keyLevel = t.key && t.stars.split(' ').indexOf(t.key) + 1;
  const set = SETS.find(s => s.id === t.set);
  const driver = SKILLS[t.skill], gem = SKILLS[t.socket];
  const gemInfo = !gem ? 'No fragment' : socket ? omenName(socket.id) + ' · ' + (socket.eclipse ? 'Eclipse' : 'Light') + ' · ' + gem.name :
    gem.name + ' unlocks at level ' + gem.lvl;
  return `<div class="trial-intro">${t.key ? crest(t) : driver ? skillArt(t.skill) : glyph('gear')}<div>
    <small>Threat ${threat + 1} · Gear Lv ${il} · Fixed rolls</small>
    <h3>${t.name}</h3></div></div>
    ${t.key ? `<p class="trial-key">${TALENTS[t.key].text}.</p>` : ''}
    <p>${t.tip}</p>
    ${keyLevel > level ? `<p class="trial-warning">This path reaches ${t.name} at level ${keyLevel}.</p>` : ''}
    ${driver?.lvl > level ? `<p class="trial-warning">${driver.name} unlocks at level ${driver.lvl}.</p>` : ''}
    <div class="trial-facts">${fact('Sword DPS', st.dps)}${fact('Life', st.life)}${fact('Armour', st.armour)}</div>
    <div class="build-items">${pieces}</div>
    <p>${t.powers ? 'Seven mythics' : set ? set.name + ' · ' + st.sets[set.id] + '/' + set.pieces.length : t === BASELINE ? 'Seven plain rares' : 'Boss rares'}${state.temper ? ' · Sword and armour +' + state.temper : ''}</p>
    <div class="trial-line">${glyph('stars')}<span>${level - pts} ${level - pts === 1 ? 'star' : 'stars'} assigned${keys.length ? ' · ' + keys.map(k => TALENTS[k].name).join(' · ') : ''}
      ${pts ? ' · ' + pts + ' unspent' : ''}</span></div>
    <div class="trial-line">${gem ? omenArt(t.fragment) : glyph('arts')}<span>${gemInfo}</span></div>
    ${keys.length ? `<details><summary>Keystone effects</summary>
      ${keys.map(k => `<p><b>${TALENTS[k].name}</b> · ${TALENTS[k].text}.</p>`).join('')}</details>` : ''}
    <details><summary>Skills and equipment</summary>
      ${Object.entries(mods).map(([id, mod]) => `<p><b>${SKILLS[id].name}</b> · ${SKILLS[id].mods.find(m => m.id === mod).name}</p>`).join('')}
      ${Object.values(gear).map(it => `<p><b>${SLOTS[it.slot]}</b> · ${it.name}${power(it, t) ? '<br>' + power(it, t) : ''}</p>`).join('')}
    </details>`;
}

export function practiceSettings(g, { course, pack, previewPack }, done) {
  if (!g.dev || !g.practice || $('trial-book')) return;
  const p = g.practice, state = { kit: p.kit, level: p.level || 0, temper: p.temper || 0, eclipse: !!p.eclipse };
  const modal = document.createElement('dialog');
  modal.id = 'trial-book';
  modal.setAttribute('aria-labelledby', 'trial-title');
  modal.innerHTML = `<div class="report-top">
      <h2 id="trial-title">Practice builds</h2><button id="trial-close" aria-label="Cancel changes"></button>
    </div>
    <div class="trial-scroll scroll">
      <div class="trial-options">
        <label>Outfit<select id="trial-outfit">${kitOptions(state.kit)}</select></label>
        <label>Starting level<select id="trial-level">${option(0, 'Lv ' + g.s.lvl + ' · Earn XP', state.level)}
          ${Array.from({ length: PRACTICE_MAX }, (_, i) => option(i + 1, 'Lv ' + (i + 1) + ' · Fixed', state.level)).join('')}</select></label>
        <label>Temper<select id="trial-temper">${option(0, 'Unforged', state.temper)}
          ${Array.from({ length: TEMPER_MAX }, (_, i) => option(i + 1, '+' + (i + 1), state.temper)).join('')}</select></label>
        <div class="trial-face" role="group" aria-label="Fragment face"><button data-trial-face="light">Light</button>
          <button data-trial-face="eclipse">Eclipse</button></div>
        ${course.threat === pack.threat ? '' : `<label class="trial-target">Preview gear for
          <select id="trial-target">
            ${option('course', 'Chart · ' + course.name, previewPack ? '' : 'course')}
            ${option('pack', 'Pack · ' + pack.name, previewPack ? 'pack' : '')}
          </select></label>`}
        <div class="trial-buttons">
          ${Object.entries(MYTHIC_BUILDS).map(([key, t]) => `<button data-trial="${key}">${crest(t)}<span>${t.name}</span></button>`).join('')}
          <button data-trial="plain">${glyph('gear')}<span>${BASELINE.name}</span></button>${Object.entries(TRIAL_BUILDS).map(([key, t]) =>
          `<button data-trial="${key}">${skillArt(t.skill)}<span>${t.name}</span></button>`).join('')}</div>
        <p>Fixed levels pause XP. Fixed gear is on loan. Lock, modify or save a piece in a build to keep it when you switch.</p>
      </div>
      <div id="trial-preview" aria-live="polite"></div>
    </div>
    <div class="trial-actions"><button id="trial-cancel" class="quiet">Cancel</button>
      <button id="trial-apply" class="main">Use on departure</button></div>`;
  document.body.append(modal);
  const target = $('trial-target');
  const forPack = () => target ? target.value === 'pack' : previewPack;
  const render = () => {
    $('trial-outfit').value = state.kit;
    $('trial-temper').disabled = !trialOf(state.kit);
    for (const button of modal.querySelectorAll('[data-trial-face]')) {
      button.disabled = !trialOf(state.kit)?.fragment;
      button.setAttribute('aria-pressed', !button.disabled && state.eclipse === (button.dataset.trialFace === 'eclipse'));
    }
    for (const b of modal.querySelectorAll('[data-trial]')) b.setAttribute('aria-pressed', b.dataset.trial === state.kit);
    if (target) target.disabled = !state.kit;
    $('trial-preview').innerHTML = preview(g.s, state, forPack() ? pack.threat : course.threat);
  };
  if (target) target.onchange = render;
  for (const b of modal.querySelectorAll('[data-trial-face]')) b.onclick = () => {
    state.eclipse = b.dataset.trialFace === 'eclipse';
    render();
  };
  for (const b of modal.querySelectorAll('[data-trial]')) b.onclick = () => {
    state.kit = b.dataset.trial;
    render();
  };
  $('trial-level').onchange = ev => { state.level = Number(ev.target.value); render(); };
  $('trial-temper').onchange = ev => { state.temper = Number(ev.target.value); render(); };
  $('trial-outfit').onchange = ev => { state.kit = ev.target.value; render(); };
  $('trial-cancel').onclick = $('trial-close').onclick = () => modal.close();
  $('trial-apply').onclick = () => {
    Object.assign(p, state);
    modal.close();
    done(forPack());
  };
  modal.onclose = () => modal.remove();
  render();
  modal.showModal();
}
