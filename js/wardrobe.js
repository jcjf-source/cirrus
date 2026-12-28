// A try-on builds only the fields used by the renderer. No inventory IDs,
// rolls, forge changes or save writes are needed to sample a look.
import { SETS, SLOTS, BASES, heroLook, swordStyle } from './items.js';
import { ARMOUR } from './regalia.js';
import { glyph, itemArt } from './icons.js';
import { TURNAROUNDS } from './icon_index.js';

// Practice can isolate any one of the three base looks while keeping the
// same blade and viewing angle. These are display items only.
const tiers = ['pit', 'duskborn', 'sovereign'];

export function fittings(gear, { item, set, sword, compare }) {
  if (compare) return gear;
  const kit = { ...gear };
  if (item) kit[item.slot] = item;
  const sample = SETS.find((s) => s.id === set), tier = tiers.indexOf(set);
  if (tier >= 0) {
    const rarity = [0, 2, 3][tier];
    for (const slot of ['helm', 'chest', 'gloves', 'boots'])
      kit[slot] = { slot, base: tier, rarity };
  } else if (sample) {
    // Use a consistent background outfit to compare the same set on different
    // characters. Every sample includes exactly the pieces of its own set.
    for (const slot of Object.keys(SLOTS)) {
      const p = sample.pieces.find((it) => it.slot === slot);
      kit[slot] = p ? { ...p, rarity: 2, set: sample.id } : { slot, base: 1, rarity: 2 };
    }
  }
  if (sword != null && !sample?.pieces.some((p) => p.slot === 'sword')) {
    kit.sword = { slot: 'sword', rarity: 2, base: sword, name: BASES.sword[sword].name };
  }
  return kit;
}

const $ = (sel) => document.querySelector(sel);
const fieldGear = ['Court Falconer', 'Hunter of Dusk', 'The Eclipse Hunt', ...ARMOUR.slice(3)];
const option = (id, name) => `<option value="${id}">${name}</option>`;

// Only ask the renderer for a finished view on release. Vertical gestures
// stay with the panel so the rest of the outfit is easy to reach on a phone.
function turntable(root, fitting, draw) {
  const angles = [...root.querySelectorAll('[data-angle]')], figure = root.querySelector('#portrait');
  function turn(button) {
    if (fitting.angle === button.dataset.angle) return;
    fitting.angle = button.dataset.angle;
    draw();
  }
  const next = (i, step) => angles[(i + step + angles.length) % angles.length];
  for (const [i, button] of angles.entries()) {
    button.onclick = () => turn(button);
    button.onkeydown = e => {
      if (e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
      const to = { ArrowLeft: next(i, -1), ArrowRight: next(i, 1), Home: angles[0], End: angles.at(-1) }[e.key];
      if (!to) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.repeat) return;
      to.focus({ preventScroll: true });
      turn(to);
    };
  }
  let start;
  figure.title = 'Drag left or right to change view';
  figure.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return;
    figure.setPointerCapture(e.pointerId);
    start = e;
  };
  figure.onlostpointercapture = figure.onpointercancel = e => {
    if (start?.pointerId === e.pointerId) start = null;
  };
  figure.onpointerup = e => {
    if (start?.pointerId !== e.pointerId) return;
    const dx = e.clientX - start.clientX, dy = e.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) < Math.max(30, Math.abs(dy) * 1.4)) return;
    turn(next(angles.findIndex(b => b.dataset.angle === fitting.angle), dx < 0 ? 1 : -1));
  };
}

export function wardrobe(ui) {
  const { g, fitting: f } = ui, root = $('#pbody');
  const suits = g.quiver ? fieldGear : ARMOUR, job = g.quiver ? 'Huntsman' : 'Gladiator';
  const views = { front: 'Front', side: 'Side', back: 'Back', blade: g.quiver ? 'Bow' : 'Blade' };
  $('#pname').innerHTML = `<button id="fb" aria-label="Back to gear">${glyph('back')}</button>Armoury`;
  root.className = 'v-armoury scroll';
  root.innerHTML = `<div class="fitting">
    <div class="turntable"><div id="portrait"></div></div>
    <div class="fitting-controls scroll">
      <div class="angle-picker" role="group" aria-label="Viewing angle">
      ${Object.entries(views).map(([id, name]) => `<button data-angle="${id}">${name}</button>`).join('')}
      </div>
      <div class="fitting-caption" aria-live="polite"></div>
      ${f.item ? '<button id="compare-look" class="quiet"></button>' : ''}
      ${g.dev ? `<div class="sample-kit">
        <label>Practice outfit<select id="sample-set">${option('', 'Current outfit')}
          <optgroup label="${job} armour">${tiers.map((id, i) => option(id, suits[i])).join('')}</optgroup>
          <optgroup label="Sets">${SETS.map((s) => option(s.id, s.name)).join('')}</optgroup>
        </select></label>
        <label>Practice ${views.blade.toLowerCase()}<select id="sample-sword">${option('', 'Outfit ' + views.blade.toLowerCase())}${BASES.sword.map((b, i) => option(i, b.name)).join('')}</select></label>
        <a id="set-sheet" target="_blank" rel="noopener" hidden>Outfit turnaround ↗</a>
        <a id="sword-sheet" target="_blank" rel="noopener" hidden>Blade turnaround ↗</a>
      </div>` : ''}
      <div class="fitting-parts"></div>
    </div>
  </div>`;
  const compare = $('#compare-look');
  function draw() {
    const kit = fittings(g.s.gear, f), look = heroLook(kit);
    const set = SETS.find((s) => s.id === look.set);
    const sample = f.set || f.sword != null;
    const name = f.compare ? 'As worn' : sample ? 'Practice' : f.item ? 'Trying on' : 'As worn';
    const blade = kit.sword.name || BASES.sword[kit.sword.base].name;
    const title = f.angle === 'blade' ? blade : set?.name || (f.item && !f.compare && !sample ? f.item.name : suits[look.chest]);
    const text = f.angle === 'blade' ? swordStyle(kit.sword) + ' silhouette'
      : set ? 'Full set · Cloth and trim active' : job;
    $('.fitting-caption').innerHTML = `<small>${name} · ${views[f.angle]}</small><h3>${title}</h3><p>${text}</p>`;
    if (compare) {
      compare.hidden = !!sample;
      compare.textContent = f.compare ? 'Try on' : 'Show worn';
    }
    if (g.dev) {
      $('#sample-set').value = f.set || '';
      const lock = !!f.set && kit.sword.set === f.set;
      $('#sample-sword').value = lock ? '' : (f.sword ?? '');
      $('#sample-sword').disabled = lock;
      // A Gladiator sample can keep a set blade. The outfit link follows
      // the chosen armour, even when the sword belongs to another set.
      const tier = tiers.includes(f.set) && (f.set === 'sovereign' ? 'eclipse' : f.set);
      const outfit = set?.id || kit.sword.set || (!sample && !f.compare && f.item?.set);
      const outfitKey = tier ? 'tier_' + tier : outfit && 'set_' + outfit;
      const bladeId = !kit.sword.set && BASES.sword[kit.sword.base].icon;
      for (const [type, key] of [['set', outfitKey], ['sword', bladeId && 'sword_' + bladeId]]) {
        const link = $('#' + type + '-sheet'), path = !g.quiver && key && TURNAROUNDS[key];
        link.hidden = !path;
        if (path) link.href = path;
        else link.removeAttribute('href');
      }
    }
    for (const b of root.querySelectorAll('[data-angle]')) b.setAttribute('aria-pressed', b.dataset.angle === f.angle);
    const parts = ['sword', 'helm', 'chest', 'gloves', 'boots'];
    $('.fitting-parts').innerHTML = parts.map((slot) => {
      const it = kit[slot], style = slot === 'sword' ? swordStyle(it) : suits[look[slot]];
      return `<div>${itemArt(slot, it?.base, it?.rarity === 3 && it.myth, it?.set)}<span>${SLOTS[slot]}</span><b>${style}</b></div>`;
    }).join('');
    const box = $('#portrait'), w = Math.max(1, Math.round(box.clientWidth)), h = Math.max(1, Math.round(box.clientHeight));
    box.classList.toggle('blade', f.angle === 'blade');
    const canvas = g.heroShot(w, h, kit, f.angle);
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', title + ' · ' + views[f.angle]);
    box.replaceChildren(canvas);
  }
  turntable(root, f, draw);
  if (compare) compare.onclick = () => { f.compare = !f.compare; draw(); };
  if (g.dev) {
    $('#sample-set').onchange = (ev) => { f.compare = false; f.set = ev.target.value; draw(); };
    $('#sample-sword').onchange = (ev) => {
      f.compare = false;
      f.sword = ev.target.value === '' ? null : Number(ev.target.value);
      draw();
    };
  }
  $('#fb').onclick = () => {
    ui.fitting = null;
    ui.render();
    // A card can replace the worn column when the phone turns sideways.
    const original = $(f.item ? '#try-on' : '#inspect');
    const focus = original && getComputedStyle(original).visibility !== 'hidden' ? original : $('#loot-guide');
    focus.focus({ preventScroll: true });
    focus.scrollIntoView({ block: 'nearest' });
  };
  draw();
}
