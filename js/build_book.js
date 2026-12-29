// Six named builds per hero. The preview uses the existing Gear mannequin
// and compares permanent stats only, so temporary combat buffs cannot skew it.
import { BUILD_PARTS, BUILD_SLOTS, buildAt, buildConflict, buildName, copyBuild, forgetBuild, planBuild, rememberBuild, wearingBuild } from './loadouts.js';
import { className, weaponName, ARMS, ORDER, SETS, SKILLS, SLOTS, TALENTS, starArm, statsOf } from './data.js';
import { omenName } from './fragments.js';
import { abilityName, barFor, sameBar } from './action_bar.js';
import { pathOf } from './paths.js';
import { glyph, itemArt, omenArt, skillArt } from './icons.js';
import { numerals } from './build_assign.js';
import { editBuildGear } from './build_editor.js';
import { draftSection } from './build_sections.js';
import { editBuildChoices } from './build_choices.js';
import { openUpgrades, upgradesAvailable } from './forge_book.js';
import { canFindRolls } from './gear_rolls.js';
import { rollFinder } from './roll_finder.js';
import { starCrest } from './star_preview.js';
import { sfx } from './audio.js';
import { openSheet } from './stat_panel.js';

const $ = (id) => document.getElementById(id);
const number = n => Math.round(n).toLocaleString('en-GB');
const label = (hero, i) => buildAt(hero, i)?.name || 'Save';
const slots = (hero, current) => Array.from({ length: BUILD_SLOTS }, (_, i) => {
  const b = buildAt(hero, i);
  const key = b?.stars.find(k => TALENTS[k].crown || TALENTS[k].key);
  const status = !b ? 'Open slot' : wearingBuild(hero, b) ? 'Equipped' : 'Saved';
  return `<button class="build-tab" data-build="${i}" data-k="build-slot-${i}" aria-pressed="${i === current}" title="${label(hero, i)}">
    <b>${numerals[i]}</b><span><span>${label(hero, i)}${b ? '' : '<i> current</i>'}</span>
      <small>${status}</small></span>${key ? `<img src="${starCrest(key)}" alt="${TALENTS[key].name}">` : ''}</button>`;
}).join('');

export function buildLinks(hero, item) {
  if (!hero.builds?.length) return '';
  const builds = hero.builds?.filter(b => b.gear[item.slot] === item.id);
  return `<div class="build-links">${builds.length ? 'Saved in ' : ''}${builds.map(b =>
    `<button data-preset="${b.index}" data-k="build-link-${b.index}">${b.name}</button>`).join('')}
    ${builds.length < hero.builds.length ? '<button id="assign-piece" class="quiet">Use in builds…</button>' : ''}</div>`;
}

function suggested(hero, i) {
  const worn = Object.values(hero.gear);
  const set = SETS.find(s => worn.filter(it => it.set === s.id).length >= 2);
  return set?.name || worn.find(it => it.signature || it.myth)?.name || className(hero) + ' ' + numerals[i];
}

function numbers(hero, view) {
  const current = statsOf(hero.gear, hero.talents, hero.lvl);
  const target = statsOf(view.gear, view.talents, hero.lvl);
  const stat = (id, text, k) => {
    const n = Math.round(target[k]), d = n - Math.round(current[k]);
    const diff = d ? `<i class="${d > 0 ? 'good' : 'bad'}">${d > 0 ? '+' : '−'}${number(Math.abs(d))}</i>` : '';
    return `<div>${glyph(id)}<span>${text}<b>${number(n)} ${diff}</b></span></div>`;
  };
  return `<div class="build-stats">${stat('dps', weaponName(hero) + ' DPS', 'dps')}${stat('life', 'Life', 'life')}${stat('arm', 'Armour', 'armour')}</div>`;
}

function choices(hero, view) {
  const { gear, talents, socket, mods } = view;
  const stars = Object.keys(talents).filter(k => k !== 'root');
  const keys = stars.filter(k => TALENTS[k].key || TALENTS[k].crown).map(k => TALENTS[k].name);
  const paths = Object.entries(ARMS).map(([key, name]) => {
    const n = stars.filter(k => starArm(k) === key).length;
    return n ? name + ' ' + n : '';
  }).filter(Boolean);
  const sets = SETS.map(set => {
    const n = set.pieces.filter(q => gear[q.slot]?.set === set.id).length;
    return n ? `${set.name} · ${n}/${set.pieces.length}` : '';
  }).filter(Boolean);
  const skills = barFor(view).filter(id => mods[id]).map(id => {
    const m = SKILLS[id].mods.find(q => q.id === mods[id]);
    return `<span>${m.technique ? skillArt(id,{job:hero.job,mods}) : skillArt(id)}<span><small>${SKILLS[id].name}</small>${m.name}</span></span>`;
  }).join('');
  return `<div class="build-notes">
    ${sets.length ? `<div>${glyph('gear')}<span>${sets.join(' · ')}</span></div>` : ''}
    <div>${glyph('stars')}<span>${pathOf(hero, view).name + ' · '}${paths.join(' · ') || 'No stars assigned'}${keys.length ? `<b>${keys.join(' · ')}</b>` : ''}</span></div>
    <div>${socket ? omenArt(socket.id) : glyph('arts')}<span>${socket ?
      omenName(socket.id) + ' · ' + (socket.eclipse ? 'Eclipse' : 'Light') + ' · ' + SKILLS[socket.skill].name : 'No fragment equipped'}</span></div>
    ${!sameBar(view, {}) ? `<div>${glyph('arts')}<span>Bar · ${barFor(view).map(id => abilityName({ job: hero.job, mods }, id)).join(' · ')}</span></div>` : ''}
    ${skills ? `<div class="build-skills">${skills}</div>` : '<p>Skills use their original forms.</p>'}
  </div>`;
}

const targets = { all: 'build', gear: 'gear', stars: 'stars', skills: 'skills' };
const notes = { all: '', gear: 'Keep your stars, skills and fragment.', stars: 'Keep your gear, skills and fragment.',
  skills: 'Abilities, bar order and fragment switch together. Keep your gear and stars.' };
const actions = (current, reason, part, free, upgrades, course, resetTrial) =>
  `<div class="build-actions">
    <button class="main" id="wear-build" ${(current && !resetTrial) || reason ? 'disabled' : ''}>${current && !resetTrial ? 'Equipped' :
      course && part === 'all' ? 'Equip &amp; return' : 'Equip ' + targets[part]}</button>
    ${part === 'all' || part === 'gear' ? '<button id="edit-pieces">Edit gear</button>' :
      `<button id="edit-section" aria-haspopup="dialog" ${reason ? 'disabled' : ''}>Edit ${part}</button>`}
    ${upgrades ? '<button id="upgrade-build">Upgrade</button>' : ''}
  </div>
  <div class="build-manage">
    ${free >= 0 ? '<button data-edit="copy" data-k="build-copy">Copy</button>' : ''}
    <button data-edit="rename" data-k="build-rename">Rename</button>
    <button data-edit="replace" data-k="build-replace" ${part !== 'all' && current ? 'disabled' : ''}>Replace${part === 'all' ? '' : ' ' + part}</button>
    <button data-edit="forget" data-k="build-forget">Forget</button>
  </div>`;

export function buildBook(ui) {
  const g = ui.g, s = g.s, state = ui.buildBook, i = state.index;
  const b = buildAt(s, i), part = state.part || 'all', current = wearingBuild(s, b, part);
  const free = numerals.findIndex((_, k) => !buildAt(s, k));
  const plan = b && planBuild(s, g.conquest, b, part);
  const view = plan?.change || s;
  const editor = state.edit || (!b ? 'save' : '');
  const replace = editor === 'replace', remove = editor === 'forget', copy = editor === 'copy';
  const section = replace && part !== 'all' ? draftSection(s, g.conquest, b, part, true) : null;
  const preview = section?.draft || (replace ? s : view);
  const original = section?.draft && planBuild(s, g.conquest, b).change;
  const reason = plan?.reason;
  const unavailable = reason && !replace;
  const spill = plan?.overflow || 0;
  const hint = reason || (spill ? `Equipping moves ${spill} ${spill === 1 ? 'item' : 'items'} to the hold.` : '');
  // A queued loan would replace the outfit on departure. A lower fixed
  // level could cut off part of its chart. Explain both before switching.
  const raise = state.course && part === 'all' && g.practice?.level && g.practice.level < s.lvl;
  const resetTrial = state.course && part === 'all' && (g.practice?.kit || raise);
  const title = section ? b.name : replace || !b ? 'Current equipment' : b.name;
  const editable = !editor && (part === 'all' || part === 'gear');
  const rolls = editable && b && !reason && canFindRolls(s);
  const tag = editable ? 'button' : 'span';
  const art = Object.keys(SLOTS).map(slot => {
    const it = preview.gear[slot];
    const name = (editable ? 'Edit ' : '') + SLOTS[slot] + ' · ' + (it?.name || 'Empty');
    return `<${tag} title="${name}" aria-label="${name}" ${editable ? `data-slot-edit="${slot}" data-k="edit-${slot}"` : 'role="img"'}
      class="build-item ${it ? 'r' + it.rarity + (it.set ? ' set' : '') : 'empty'}">${it ? ui.icon(it) : itemArt(slot)}</${tag}>`;
  }).join('');
  const action = !editor ? actions(current, reason, part, free, editable && !reason && upgradesAvailable(view.gear, g.il()), state.course, resetTrial) :
    remove ? `<div class="build-edit"><p>Forget ${b.name}? You keep every item.</p>
      <div class="build-actions"><button id="forget-build">Forget build</button><button id="cancel-build">Cancel</button></div></div>` :
    section ? `<div class="build-edit">
      <p>${section.reason || `Use your current ${part === 'skills' ? 'skill forms and fragment' : part} in ${b.name}? All other saved choices stay the same. ${original ? 'Stats compare against this saved build.' : section.note}`}</p>
      <div class="build-actions">
        <button id="save-section" class="main" ${section.reason ? 'disabled' : ''}>Replace ${part}</button>
        <button id="cancel-build">Cancel</button>
      </div></div>` :
    `<form id="build-edit" class="build-edit">
      <label for="build-name">${replace ? 'Replace ' + b.name + ' with your current build' :
        copy ? 'Copy this build to slot ' + numerals[free] : b ? 'Rename build' : 'Name this build'}</label>
      <div class="build-input"><input id="build-name" maxlength="26" placeholder="${copy ? 'Build ' + (free + 1) : suggested(s, i)}" autocomplete="off" value="${copy ? buildName('Copy of ' + b.name) : b?.name || ''}">
      <button class="main" type="submit" data-k="build-submit">${replace ? 'Replace build' : copy ? 'Save copy' : b ? 'Rename' : 'Save build'}</button>
      ${b ? '<button type="button" id="cancel-build">Cancel</button>' : ''}</div>
    </form>`;
  $('pname').innerHTML = `<button id="fb" aria-label="Back to ${state.course ? 'the Firmament' : 'gear'}">${glyph('back')}</button>Builds`;
  const root = $('pbody');
  root.className = 'v-builds scroll';
  root.innerHTML = `<div class="build-tabs" role="group" aria-label="Saved builds">${slots(s, i)}</div>
    <div class="build-spread">
      ${unavailable ? `<div class="build-unavailable">${glyph('gear')}Outfit unavailable</div>` :
        `<div class="build-model"><div id="build-portrait"></div><div class="build-items">${art}</div></div>`}
      <div class="build-info">
        <small>${section ? 'Preview · ' + BUILD_PARTS[part] : replace || !b ? className(s) : 'Build ' + numerals[i]} · Level ${s.lvl} · ${preview.pts} unspent ${preview.pts === 1 ? 'star' : 'stars'}</small>
        <h3>${title}</h3>
        ${!editor ? `<div class="build-parts" role="group" aria-label="Build section to equip or replace">
          ${Object.entries(BUILD_PARTS).map(([k, name]) => `<button data-part="${k}" data-k="part-${k}" aria-pressed="${k === part}">${name}</button>`).join('')}
        </div>${notes[part] ? `<p class="build-part-note">${notes[part]}</p>` : ''}` : ''}
        ${hint && !replace ? `<p class="build-hint">${hint}</p>` : ''}
        ${!editor && !reason && resetTrial ? `<p class="build-part-note">Equipping switches Practice to Keep gear${raise ? ' at level ' + s.lvl : ''}.</p>` : ''}
        ${unavailable ? '' : numbers(original ? { ...s, ...original } : s, preview)}
        ${rolls ? `<div class="build-comparisons">
          <button id="compare-build" class="quiet">${current ? 'Stats and powers' : 'Compare stats'}</button>
          <button id="better-build" class="quiet" aria-haspopup="dialog">Better rolls</button></div>` :
          !editor && !unavailable ? `<button id="compare-build" class="quiet">${current ? 'View stats and powers' : 'Compare stats and powers'}</button>` : ''}
        <div class="build-actions-wrap">${action}</div>
        <div id="build-status" role="status" ${state.status ? 'tabindex="0"' : ''} ${state.error ? 'class="build-hint"' : ''}>${state.status || ''}</div>
        ${unavailable ? '' : choices(s, preview)}
        <p class="build-foot">Saved items stay protected from scrap. Forging changes the original item in every build.${g.dev ? ' Practice builds last for this session.' : ''}</p>
      </div>
    </div>`;
  const portrait = $('build-portrait');
  if (portrait) {
    const w = Math.max(108, portrait.clientWidth), h = Math.max(122, portrait.clientHeight);
    const mask = g.bell && preview.talents.dK ? 'voice/' : '';
    const key = mask + w + '/' + h + '/' + Object.values(preview.gear).map(q => q.slot + q.id).join('/');
    if (state.look !== key || state.shot?.job?.cancelled) {
      state.look = key;
      state.shot = g.heroShot(w, h, preview.gear, 'front', preview.talents);
    }
    portrait.append(state.shot);
  }

  const change = (props, selector) => {
    const top = root.scrollTop;
    Object.assign(state, { edit: null, status: '', error: false }, props);
    buildBook(ui);
    root.scrollTop = top;
    const next = root.querySelector(selector || (props.status ? '#build-status' : '[aria-pressed="true"]'));
    next?.focus({ preventScroll: true });
    next?.scrollIntoView({ block: 'nearest' });
  };
  const saved = text => {
    if (g.practice) g.practice.kit = '';
    const success = g.dev || g.save();
    if (success && !g.dev && (editor === 'save' || replace || copy || !editor)) sfx('savebuild');
    else sfx('ui');
    change({ status: success ? text : 'Changes are temporary. Export your crew to keep them.', error: !success });
  };
  $('fb').onclick = () => {
    ui.buildBook = null;
    if (state.course) return ui.close();
    ui.render();
    // A replacement or deletion may have removed this particular link.
    const link = state.fromPreset != null && root.querySelector(`[data-preset="${state.fromPreset}"]`);
    const target = link || $('builds');
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: link ? 'nearest' : 'start' });
  };
  for (const button of root.querySelectorAll('[data-build]')) button.onclick = () => {
    const index = +button.dataset.build;
    // Tapping the active slot must not throw away a name in progress.
    if (index !== i) change({ index, part: 'all' });
    else $('build-name')?.focus();
  };
  for (const button of root.querySelectorAll('[data-part]')) button.onclick = () => {
    const part = button.dataset.part;
    change({ part }, `[data-part="${part}"]`);
  };
  for (const button of root.querySelectorAll('#edit-pieces, [data-slot-edit]')) button.onclick = () =>
    editBuildGear(ui, b, button.dataset.slotEdit, saved);
  if ($('edit-section')) $('edit-section').onclick = () => editBuildChoices(ui, b, part, saved);
  if ($('better-build')) $('better-build').onclick = () =>
    rollFinder(ui, { index: i, done: text => {
      ui.keep();
      change({ status: text, error: !!g.saveIssue });
    } });
  if ($('upgrade-build')) $('upgrade-build').onclick = () =>
    openUpgrades(ui, { preset: { name: b.name, change: view }, done: text => {
      ui.keep();
      change(g.saveIssue ? { error: true, status: 'Changes are temporary. Export your crew to keep them.' } : { status: text });
    } });
  for (const button of root.querySelectorAll('[data-edit]')) button.onclick = () => {
    const edit = button.dataset.edit;
    const scope = edit === 'replace' ? part : 'all';
    change({ edit, part: scope }, edit === 'forget' || scope !== 'all' ? '#cancel-build' : '#build-name');
    $('build-name')?.select();
  };
  if ($('compare-build')) $('compare-build').onclick = () =>
    openSheet(g, current ? {} : { preset: { name: b.name + (part === 'all' ? '' : ' · ' + BUILD_PARTS[part]), change: plan.change } });
  if ($('cancel-build')) {
    $('cancel-build').onclick = () => change({}, `[data-edit="${editor}"]`);
    root.querySelector('.build-edit').onkeydown = event => {
      if (event.key !== 'Escape' || event.isComposing) return;
      event.preventDefault();
      event.stopPropagation();
      $('cancel-build').click();
    };
  }
  if ($('save-section')) $('save-section').onclick = () => {
    const result = section.save(g.s, g.conquest);
    if (result.reason) return change({ status: result.reason, error: true });
    saved(b.name + ' · ' + BUILD_PARTS[part] + ' saved');
  };
  if ($('build-edit')) $('build-edit').onsubmit = (event) => {
    event.preventDefault();
    const name = buildName($('build-name').value) || (copy ? 'Build ' + (free + 1) : buildName(suggested(s, i)));
    if (copy) {
      if (!copyBuild(s, b, free, name)) return change({ error: true, status: 'Choose an open slot and try again.' });
      state.index = free;
      return saved(name + ' saved');
    }
    if (editor === 'rename') b.name = name;
    else if (!rememberBuild(s, i, name)) {
      const status = $('build-status');
      status.textContent = buildConflict(s) || 'Check your stars and gear before saving.';
      status.className = 'build-hint';
      status.tabIndex = 0;
      status.focus();
      return;
    }
    saved(name + (editor === 'rename' ? ' renamed' : ' saved'));
  };
  if ($('forget-build')) $('forget-build').onclick = () => {
    if (forgetBuild(s, i)) saved('Build removed. Your items are safe.');
  };
  if ($('wear-build')) $('wear-build').onclick = () => {
    const result = g.wearBuild(i, part);
    if (result.reason) return change({ status: result.reason, error: true });
    if (part === 'all' || part === 'gear') {
      ui.sel = s.gear.sword;
      ui.resetBag();
    }
    if (result.persisted && !g.dev) sfx('wearbuild');
    else sfx('equip');
    if (state.course && part === 'all' && result.persisted) {
      if (raise) g.practice.level = s.lvl;
      return ui.close();
    }
    const name = b.name + (part === 'all' ? '' : ' · ' + BUILD_PARTS[part]);
    change({ status: result.persisted ? name + ' equipped' : 'Equipped for this session. Export your crew to keep changes.', error: !result.persisted });
  };
}
