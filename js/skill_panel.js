// Both the skill book and the chart lead to the same shared socket.
import { NODES, REGIONS, realmsFor } from './atlas.js';
import { sfx } from './audio.js';
import { SKILLS, ORDER, TALENTS, crownFor, realmById } from './data.js';
import { newSkill, seenSkill, skillDescription } from './discovery.js';
import { chooseFragment, compatible, FRAGMENTS, fragmentInfo, omenName } from './fragments.js';
import { formArt, glyph, omenArt, skillArt } from './icons.js';
import { syncLeap } from './loadouts.js';
import { bindPath, pathButton } from './path_panel.js';
import { abilityName, barFor } from './action_bar.js';
import { arrangeBar } from './bar_panel.js';
import { starCrest } from './star_preview.js';
import { openSheet, skillFacts } from './stat_panel.js';

const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const faceName = dark => dark ? 'Eclipse' : 'Light';
const binding = s => `${omenName(s.id)} · ${faceName(s.eclipse)} · ${SKILLS[s.skill].name}`;

function skills(ui, active) {
  const h = ui.g.s;
  return `<div class="pick scroll" role="group" aria-label="Choose a skill">${barFor(h).map(id => {
    const k = SKILLS[id], locked = h.lvl < k.lvl, selected = id === active, gem = h.socket?.skill === id;
    const mod = k.mods.find(m => m.id === h.mods[id]), fresh = newSkill(h, id);
    const label = [ui.shortcut(id), k.name, locked && 'Unlocks at level ' + k.lvl, fresh && 'New skill', mod?.name, gem && binding(h.socket)].filter(Boolean);
    return `<button data-k="${id}" class="${selected ? 'on' : ''} ${locked ? 'off' : fresh ? 'new-skill' : ''}"
        aria-label="${label.join(', ')}" aria-pressed="${selected}" title="${label.join(' · ')}">
      <span class="art">${skillArt(id,h)}</span><kbd>${ui.shortcut(id)}</kbd>
      ${locked ? `<span class="skill-level" aria-hidden="true">Lv ${k.lvl}</span>` : ''}
      <span class="skill-caption"><span class="nm">${locked ? 'Lv ' + k.lvl : abilityName(h, id)}</span>
      <small>${locked ? k.name : mod?.technique ? 'Replaces ' + k.name : mod?.name || 'Original'}</small></span>
      ${gem ? `<span class="skill-socket">${omenArt(h.socket.id)}</span>` : mod ? '<i></i>' : ''}
    </button>`;
  }).join('')}</div>`;
}

function forms(ui, id, draft) {
  const { s, st } = ui.g, k = SKILLS[id], locked = s.lvl < k.lvl;
  const tags = [...k.tags, !ui.i.touch && ui.shortcut(id)].filter(Boolean).join(' · ');
  const shape = k.mods.find(m => m.id === s.mods[id]);
  const state = locked ? 'Unlocks at level ' + k.lvl : shape?.technique ? 'Replaces ' + k.name : shape ? shape.name : 'Original form';
  const crown = crownFor[id];
  const options = k.mods.filter(m => m.technique).concat(k.mods.filter(m => !m.technique));
  const paths = !draft ? pathButton(s) : '';
  return `<div class="skill-forms ${locked ? 'off' : ''}">
    <div class="face"><span class="art">${skillArt(id,s)}</span>
      <div><small>${tags}</small><h3 id="skill-name" tabindex="-1">${shape?.technique ? shape.name : k.name}</h3>
        <p>${skillDescription(st, id, s.mods[id])}</p><b>${newSkill(s, id) ? 'New · ' : ''}${state}</b></div>
    </div>
    ${skillFacts(st, id, s.mods[id])}
    ${s.talents[crown] ? `<div class="skill-crown"><img src="${starCrest(crown)}" alt=""><span><b>${TALENTS[crown].name} · Crown</b>${TALENTS[crown].text}</span></div>` : ''}
    <div class="skill-links">${paths}<button id="reorder" class="quiet" aria-haspopup="dialog">Arrange bar</button><button id="skill-fragment" class="quiet">${glyph('reliquary')}${s.socket ? binding(s.socket) : 'Visit the Reliquary'}</button></div>
    <h4>${locked ? 'Preview abilities' : 'Swap ability'} <small>· ${k.name} slot</small></h4>
    <div class="mods">${options.map(m => {
      const on = s.mods[id] === m.id, art = formArt(m.id);
      return `${m === k.mods[0] ? '<h4>Modify ' + k.name + ' <small>· Use the base skill with one form</small></h4>' : ''}<button data-k="${id + m.id}" data-s="${id}" data-m="${m.id}" class="${on ? 'on' : ''} ${art ? 'illustrated' : ''} ${m.technique ? 'technique' : ''}"
        aria-pressed="${on}" ${locked ? 'disabled' : ''}>
        ${art}<b>${m.technique ? '<small>Replacement</small>' : ''}${m.name}</b><span>${on && m.tip || m.text}</span><em>${locked ? 'Lv ' + k.lvl : on ? 'Restore' : m.technique ? 'Equip' : 'Choose'}</em>
      </button>`;
    }).join('')}</div>
  </div>`;
}

function destination(node, name) {
  return `<button class="quiet find-gem" data-site="${node.id}" aria-label="Show where to unlock ${name} on the Firmament">
    ${glyph('voyage')}Show on chart</button>`;
}

function alternatives(s, id) {
  return `<p>Fits these skills</p><div class="gem-fits">${ORDER.filter(k => compatible(id, k)).map(k => {
    const z = SKILLS[k], locked = s.lvl < z.lvl;
    return `<button class="quiet" data-fit="${k}" data-fragment="${id}" title="View ${z.name}">${skillArt(k)}
      ${z.name}${locked ? ' · Lv ' + z.lvl : ''}</button>`;
  }).join('')}</div>`;
}

function fragment(g, skill, id, d, matches) {
  const s = g.s, socket = s.socket, name = omenName(id), chart = g.conquest;
  const here = socket?.id === id && socket.skill === skill;
  const known = chart.fragments.includes(id), fits = compatible(id, skill);
  const dark = chart.eclipses.includes(id), level = SKILLS[skill].lvl;
  const secret = realmsFor(chart).map(r => NODES[r.id + '.secret']).find(n => n.eclipse === id);
  const buttons = [false, true].map(eclipse => {
    const on = here && socket.eclipse === eclipse, locked = eclipse && !dark;
    const verb = on ? 'Remove' : !socket ? 'Fit' : socket.id === id && !here ? 'Move' : 'Swap to';
    const face = faceName(eclipse), label = locked ? 'Eclipse locked' : verb + ' ' + face;
    return `<button data-gem="${id}" data-k="gem-${id}-${+eclipse}" data-dark="${+eclipse}" class="quiet"
      ${locked ? 'disabled' : ''} aria-pressed="${on}" aria-label="${label} · ${name} · ${SKILLS[skill].name}">${label}</button>`;
  }).join('');
  let description;
  if (!known) {
    description = `<p>${d.source}</p>${destination(REGIONS.shelf.find(n => n.fragment === id), name)}`;
  } else if (!fits) {
    description = alternatives(s, id);
  } else {
    const source = dark ? '' : g.dev ? 'Unlock in the Descent or a secret court.' :
      secret ? 'Clear the hidden court in ' + realmById[secret.realm].name + '.' : 'Unavailable in these two realms.';
    description = `<p><strong>Light</strong> ${d.light}</p>
      <p class="gem-dark"><strong>Eclipse</strong> ${d.dark}</p>
      ${source ? `<p class="gem-source">${source}</p>` : ''}
      ${s.lvl < level ? `<p>Reach level ${level} to fit this to ${SKILLS[skill].name}.</p>` :
        `<div class="faces-choice">${buttons}</div>`}`;
  }
  return `<div id="fragment-${id}" class="gem-row ${here ? 'bound' : ''}">
    ${matches ? `<span class="gem-pair">${[id,...matches].map(k => omenArt(k)).join('')}</span>` : omenArt(id)}
    <div><b>${matches ? [id,...matches].map(omenName).join(' &amp; ') : name}</b>${here ? `<small> · ${faceName(socket.eclipse)} fitted</small>` : ''}${description}</div>
  </div>`;
}

// Incompatible fragments that fit the same skills can share their picker.
// Keep each earned fragment separate when the player can actually fit it.
function fragmentRows(g, skill) {
  const groups = new Map(), rows = new Map();
  for (const id of Object.keys(FRAGMENTS)) {
    if (g.conquest.fragments.includes(id) && !compatible(id, skill)) {
      const key = ORDER.filter(k => compatible(id, k)).join(',');
      const first = groups.get(key);
      if (first) {
        (rows.get(first).matches ??= []).push(id);
        continue;
      }
      groups.set(key, id);
    }
    rows.set(id, { data: fragmentInfo(g.s, id) });
  }
  return [...rows].map(([id, row]) => fragment(g, skill, id, row.data, row.matches)).join('');
}

function reliquary(g, skill) {
  const s = g.s.socket, other = s && s.skill !== skill;
  const title = s ? binding(s) : 'One shared socket';
  const fits = Object.keys(FRAGMENTS).some(id => compatible(id, skill));
  const note = !fits ? SKILLS[skill].name + ' cannot hold a fragment. Choose a compatible skill.' :
    !s ? 'Fit one stolen fragment to a compatible skill.' :
    other ? 'Fitting a fragment here removes the one on ' + SKILLS[s.skill].name + '.' :
    'Choose another face to swap, or remove it for free.';
  return `<section id="reliquary" tabindex="-1" aria-labelledby="reliquary-title">
    <div class="gem-head">
      ${glyph('reliquary')}<div><h3 id="reliquary-title" tabindex="-1">Reliquary</h3>
        <small>For ${SKILLS[skill].name}</small></div>
      <button class="quiet" id="back-to-forms">Forms</button>
    </div>
    <div class="gem-summary">
      <b>${title}</b><p>${note}</p>
      ${other ? `<button class="quiet" data-fit="${s.skill}" data-fragment="${s.id}">View fitted fragment</button>` : ''}
    </div>
    ${fragmentRows(g, skill)}
  </section>`;
}

// A first action can be a full screen below its heading in landscape.
// Keep the heading and return button in view on a section jump.
function focusSection(action, heading) {
  const book = $('.book').getBoundingClientRect(), control = action?.getBoundingClientRect();
  const fits = control && control.top >= book.top && control.bottom <= book.bottom;
  const target = fits ? action : $(heading);
  target.focus({ preventScroll: true });
  if (!fits) target.scrollIntoView({ block: 'nearest' });
}

function showSocket(id) {
  const block = id ? $('#fragment-' + id) : $('#reliquary');
  block.scrollIntoView({ block: 'start' });
  const fitted = block.querySelector('[data-gem][aria-pressed="true"]');
  const active = fitted || block.querySelector('button:enabled:not(#back-to-forms)');
  if (!id && !fitted) return focusSection(active, '#reliquary-title');
  (active || block).focus({ preventScroll: true });
  active?.scrollIntoView({ block: 'nearest' });
}

export function skillPanel(ui, { body = $('#pbody'), purse = $('#purse'), draft = false } = {}) {
  const g = ui.g, h = g.s, id = (ui.skill ??= ORDER[0]);
  purse.innerHTML = `<button id="jump-reliquary" class="quiet" aria-controls="reliquary">
    ${h.socket ? omenArt(h.socket.id) : glyph('reliquary')}Reliquary<span> · ${g.conquest.fragments.length} / ${Object.keys(FRAGMENTS).length}</span></button>`;
  body.innerHTML = skills(ui, id) +
    `<div class="scroll book">${forms(ui, id, draft)}${reliquary(g, id)}</div>`;
  bindPath(ui, body);
  body.querySelector('#reorder').onclick = () => arrangeBar(ui, body, draft);
  if (!draft && !$('#panel').inert && newSkill(h, id)) {
    $('.pick .on').scrollIntoView({ block: 'nearest' });
    seenSkill(ui, id);
  }
  const pick = (key, gem) => {
    const y = $('.pick').scrollTop;
    ui.skill = key;
    sfx('ui');
    ui.render();
    $('.pick').scrollTop = y;
    const active = $('.pick .on');
    active.scrollIntoView({ block: 'nearest' });
    if (gem) showSocket(gem);
    else active.focus({ preventScroll: true });
  };
  $('#jump-reliquary').onclick = $('#skill-fragment').onclick = () => showSocket();
  $('#back-to-forms').onclick = () => {
    $('.book').scrollTop = 0;
    focusSection($('#skill-sheet'), '#skill-name');
  };
  $('#skill-sheet').onclick = () => openSheet(g, { skill: id });
  for (const b of $$('#reliquary [data-site]')) {
    if (draft) b.remove();
    else b.onclick = () => ui.voyage(NODES[b.dataset.site], false);
  }
  for (const b of $$('#reliquary [data-fit]')) b.onclick = () => pick(b.dataset.fit, b.dataset.fragment);
  for (const b of $$('#reliquary [data-gem]')) b.onclick = () => {
    if (!chooseFragment(h, g.conquest, b.dataset.gem, id, b.dataset.dark === '1')) return;
    if (!draft) g.save();
    sfx(h.socket ? 'socket' : 'unsocket');
    ui.keep();
    $('#reliquary [data-k="' + b.dataset.k + '"]')?.scrollIntoView({ block: 'nearest' });
  };
  for (const b of $$('.pick button')) b.onclick = () => pick(b.dataset.k);
  $('.pick').onkeydown = e => {
    const bar = barFor(h), at = bar.indexOf(e.target.dataset.k);
    const next = { ArrowLeft: at - 1, ArrowUp: at - 1, ArrowRight: at + 1, ArrowDown: at + 1, Home: 0, End: ORDER.length - 1 }[e.key];
    if (at < 0 || next === undefined || e.ctrlKey || e.altKey || e.metaKey) return;
    e.preventDefault();
    e.stopPropagation();
    pick(bar[(next + bar.length) % bar.length]);
  };
  for (const b of $$('.mods button')) b.onclick = () => {
    const before = h.mods[id], mod = b.dataset.m;
    h.mods[id] = before === mod ? null : mod;
    if (!draft) {
      h.tips.l_shape = 1;
      if (id === 'leap') syncLeap(g.p, before, h.mods[id], g.cdOf('leap'));
      g.save();
    }
    sfx(h.mods[id] ? 'shape' : 'unshape');
    ui.keep();
  };
}
