import { weaponName, SETS, REALM_SETS, SLOTS, SKILLS, TALENTS, TEMPER_MAX, statsOf, itemLevel } from './data.js';
import { SIGNATURES } from './spoils.js';
import { BASELINE, PATH_BUILDS, SET_BUILDS, TRIAL_BUILDS, MYTHIC_BUILDS, SOLO_BUILDS, SOLO_CONTROL, SOLO_LEVEL,
  chooseTrial, trialName, trialOf, trialChoices, trialGear } from './trials.js';
import { starCrest } from './star_preview.js';
import { PRACTICE_MAX } from './practice.js';
import { skillArt, glyph, itemArt, omenArt } from './icons.js';
import { omenName } from './fragments.js';
import { pathOf } from './paths.js';

const $ = id => document.getElementById(id);
const option = (id, name, selected) => `<option value="${id}" ${selected === id ? 'selected' : ''}>${name}</option>`;
export const kitOptions = value => `${option('', 'Keep gear', value)}${option('rare', 'Rare gear', value)}
  <optgroup label="Class paths">${Object.entries(PATH_BUILDS).map(([key,t]) => option(key, t.name, value)).join('')}</optgroup>
  <optgroup label="Path sets">${Object.entries(SET_BUILDS).map(([key,t]) => option(key, pathOf({ ...t, job:SETS.find(s => s.id === key).job }).name + ' · ' + t.name, value)).join('')}</optgroup>
  <optgroup label="Random rolls">${REALM_SETS.map(s => option(s.id, s.name, value)).join('')}</optgroup>
  <optgroup label="Fixed rares">${option('plain', BASELINE.name, value)}${Object.entries(TRIAL_BUILDS).map(([key, t]) => option(key, t.name, value)).join('')}</optgroup>
  <optgroup label="Fixed mythics">${Object.entries(MYTHIC_BUILDS).map(([key, t]) => option(key, t.name, value)).join('')}</optgroup>
  <optgroup label="One keystone · Lv ${SOLO_LEVEL}+">${Object.keys(SOLO_BUILDS).map(key => option(key, trialName(key), value)).join('')}</optgroup>`;

const crest = t => `<img src="${t.key ? starCrest(t.key) : 'art/ui/star-key-none.webp'}" alt="">`;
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
  const choices = trialChoices(hero, level, t, state.eclipse);
  const { talents, mods, pts, socket } = choices;
  const st = statsOf(gear, talents, level, { ...hero, ...choices });
  const pieces = Object.values(gear).map(it => `<span title="${it.name}" aria-label="${it.name}" role="img" class="build-item r${it.rarity} ${it.set ? 'set' : ''}">
    ${itemArt(it.slot, it.base, it.myth, it.set)}</span>`).join('');
  const fact = (label, value) => `<div><small>${label}</small><b>${Math.round(value).toLocaleString('en-GB')}</b></div>`;
  const keys = Object.keys(talents).filter(key => TALENTS[key].key);
  const keyLevel = t.key && t.stars.split(' ').indexOf(t.key) + 1;
  const set = SETS.find(s => s.id === t.set);
  const driver = SKILLS[t.skill], gem = SKILLS[t.socket];
  const gemInfo = !gem ? 'No fragment' : socket ? omenName(socket.id) + ' · ' + (socket.eclipse ? 'Eclipse' : 'Light') + ' · ' + gem.name :
    gem.name + ' unlocks at level ' + gem.lvl;
  return `<div class="trial-intro">${t.key || t.solo ? crest(t) : driver ? skillArt(t.skill,{ job:hero.job, mods }) : glyph('gear')}<div>
    <small>Threat ${threat + 1} · Gear Lv ${il} · Fixed rolls</small>
    <h3>${t.name}</h3></div></div>
    ${t.key ? `<p class="trial-key">${TALENTS[t.key].text}.</p>` : ''}
    <p>${t.tip}</p>
    ${set?.path ? `<details><summary>Set bonuses · 4 of 4</summary>${set.rows.map(r => `<p><b>${r.n} pieces</b> · ${r.text}</p>`).join('')}</details>` : ''}
    ${keyLevel > level ? `<p class="trial-warning">This path reaches ${t.name} at level ${keyLevel}.</p>` : ''}
    ${driver?.lvl > level ? `<p class="trial-warning">${driver.name} unlocks at level ${driver.lvl}.</p>` : ''}
    <div class="trial-facts">${fact(weaponName(hero) + ' DPS', st.dps)}${fact('Life', st.life)}${fact('Armour', st.armour)}</div>
    <div class="build-items">${pieces}</div>
    <p>${t.powers ? 'Seven mythics' : set ? set.name + ' · ' + st.sets[set.id] + '/' + set.pieces.length : t.signature?.length ? 'Boss rares' : 'Seven plain rares'}${state.temper ? ' · Weapon and armour +' + state.temper : ''}</p>
    <div class="trial-line">${glyph('stars')}<span>${pathOf(hero, choices).name + ' · '}${level - pts} ${level - pts === 1 ? 'star' : 'stars'} assigned${keys.length ? ' · ' + keys.map(k => TALENTS[k].name).join(' · ') : ''}
      ${pts ? ' · ' + pts + ' unspent' : ''}</span></div>
    <div class="trial-line">${gem ? omenArt(t.fragment) : glyph('arts')}<span>${gemInfo}</span></div>
    ${keys.length && !t.solo ? `<details><summary>Keystone effects</summary>
      ${keys.map(k => `<p><b>${TALENTS[k].name}</b> · ${TALENTS[k].text}.</p>`).join('')}</details>` : ''}
    <details><summary>Skills and equipment</summary>
      ${Object.entries(mods).map(([id, mod]) => `<p><b>${SKILLS[id].name}</b> · ${SKILLS[id].mods.find(m => m.id === mod).name}</p>`).join('')}
      ${Object.values(gear).map(it => `<p><b>${SLOTS[it.slot]}</b> · ${it.name}${power(it, t) ? '<br>' + power(it, t) : ''}</p>`).join('')}
    </details>`;
}

export function practiceSettings(g, { course, pack, previewPack }, done) {
  if (!g.dev || !g.practice || $('trial-book')) return;
  const p = g.practice, state = { kit: p.kit, level: p.level || 0, temper: p.temper || 0, eclipse: !!p.eclipse };
  const saved = { full: { kit: 'plain', level: state.level }, solo: { kit: SOLO_CONTROL, level: state.level } };
  const mode = kit => trialOf(kit)?.solo ? 'solo' : 'full';
  const modal = document.createElement('dialog');
  modal.id = 'trial-book';
  modal.setAttribute('aria-labelledby', 'trial-title');
  modal.innerHTML = `<div class="report-top">
      <h2 id="trial-title">Practice builds</h2><button id="trial-close" aria-label="Cancel changes"></button>
    </div>
    <div class="trial-scroll scroll">
      <div class="trial-options">
        <div class="trial-mode" role="group" aria-label="What to test">
          <button data-trial-mode="full">${glyph('outfit')}Full builds</button>
          <button data-trial-mode="solo">${glyph('compare')}One keystone</button>
        </div>
        <label class="trial-outfit">Outfit<select id="trial-outfit">${kitOptions(state.kit)}</select></label>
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
          `<button data-trial="${key}">${skillArt(t.skill, { job:g.s.job, mods:t.mods })}<span>${t.name}</span></button>`).join('')}</div>
        <div id="trial-solo" hidden>
          <div role="group" aria-label="Choose a keystone">
            ${Object.entries(SOLO_BUILDS).map(([id, t]) =>
              `<button data-solo="${id}" aria-label="${t.name}" title="${t.name}">${crest(t)}${t.key ? '' : t.name}</button>`).join('')}
          </div>
          <p>Swap one point. Keep the same gear, skills and other stars. Level ${SOLO_LEVEL} or higher.</p>
        </div>
        <p class="trial-loans">Fixed levels pause XP. Fixed gear is on loan. Lock, modify or save a piece in a build to keep it when you switch.</p>
      </div>
      <div id="trial-preview" aria-live="polite"></div>
    </div>
    <div class="trial-actions"><button id="trial-cancel" class="quiet">Cancel</button>
      <button id="trial-apply" class="main">Use on departure</button></div>`;
  document.body.append(modal);
  const target = $('trial-target');
  const forPack = () => target ? target.value === 'pack' : previewPack;
  const render = () => {
    const kind = mode(state.kit), solo = kind === 'solo';
    for (const b of modal.querySelectorAll('[data-trial-mode]')) b.setAttribute('aria-pressed', b.dataset.trialMode === kind);
    for (const b of modal.querySelectorAll('[data-solo]')) b.setAttribute('aria-pressed', b.dataset.solo === state.kit);
    $('trial-solo').hidden = !solo;
    modal.querySelector('.trial-buttons').hidden = solo;
    for (const o of $('trial-level').options) o.disabled = solo && Number(o.value) < SOLO_LEVEL;
    $('trial-level').value = state.level;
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
  function select(kit) {
    const now = mode(state.kit), next = mode(kit);
    if (now !== next) {
      saved[now] = { kit: state.kit, level: state.level };
      state.level = saved[next].level;
    }
    chooseTrial(state, kit, g.s.lvl);
    render();
  }
  for (const b of modal.querySelectorAll('[data-trial-mode]')) b.onclick = () => {
    if (mode(state.kit) !== b.dataset.trialMode) select(saved[b.dataset.trialMode].kit);
  };
  for (const b of modal.querySelectorAll('[data-trial]')) b.onclick = () => select(b.dataset.trial);
  for (const b of modal.querySelectorAll('[data-solo]')) b.onclick = () => select(b.dataset.solo);
  $('trial-level').onchange = ev => { state.level = Number(ev.target.value); render(); };
  $('trial-temper').onchange = ev => { state.temper = Number(ev.target.value); render(); };
  $('trial-outfit').onchange = ev => select(ev.target.value);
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
