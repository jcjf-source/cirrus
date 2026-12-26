// A try-on builds only the fields used by the renderer. No inventory IDs,
// rolls, forge changes or save writes are needed to sample a look.
import { SETS, SLOTS, BASES, heroLook, swordLook } from './items.js';
import { ARMOUR } from './regalia.js';
import { glyph, itemArt } from './icons.js';
import { TURNAROUNDS } from './icon_index.js';

export function fittings(gear, { item, set, sword, compare }) {
  if (compare) return gear;
  const kit = { ...gear };
  if (item) kit[item.slot] = item;
  const sample = SETS.find((s) => s.id === set);
  if (sample) {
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
const views = { front: 'Front', side: 'Side', back: 'Back', blade: 'Blade' };
const option = (id, name) => `<option value="${id}">${name}</option>`;
export function wardrobe(ui) {
  const { g, fitting: f } = ui, root = $('#pbody');
  $('#pname').innerHTML = `<button id="fb" aria-label="Back to gear">${glyph('back')}</button>Armoury`;
  root.className = 'v-armoury scroll';
  root.innerHTML = `<div class="fitting">
    <div class="turntable"><div id="portrait"></div></div>
    <div class="fitting-controls">
      <div class="angle-picker" role="group" aria-label="Viewing angle">
      ${Object.entries(views).map(([id, name]) => `<button data-angle="${id}">${name}</button>`).join('')}
      </div>
      <div class="fitting-caption" aria-live="polite"></div>
      ${f.item ? '<button id="compare-look" class="quiet"></button>' : ''}
      ${g.dev ? `<div class="sample-kit">
        <label>Practice outfit<select id="sample-set">${option('', 'Current outfit')}${SETS.map((s) => option(s.id, s.name)).join('')}</select></label>
        <label>Practice blade<select id="sample-sword">${option('', 'Outfit blade')}${BASES.sword.map((b, i) => option(i, b.name)).join('')}</select></label>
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
    const title = f.angle === 'blade' ? blade : set?.name || (f.item && !f.compare && !sample ? f.item.name : ARMOUR[look.chest]);
    const text = f.angle === 'blade' ? BASES.sword[swordLook(kit.sword)].name + ' silhouette'
      : set ? 'Full set · Cloth and trim active' : 'Gladiator';
    $('.fitting-caption').innerHTML = `<small>${name} · ${views[f.angle]}</small><h3>${title}</h3><p>${text}</p>`;
    if (compare) {
      compare.hidden = !!sample;
      compare.textContent = f.compare ? 'Try on' : 'Show worn';
    }
    if (g.dev) {
      $('#sample-set').value = f.set || '';
      const lock = !!f.set && !!kit.sword.set;
      $('#sample-sword').value = lock ? '' : (f.sword ?? '');
      $('#sample-sword').disabled = lock;
      const outfit = set?.id || kit.sword.set || (!sample && !f.compare && f.item?.set);
      const bladeId = !kit.sword.set && BASES.sword[kit.sword.base].icon;
      for (const [type, id] of [['set', outfit], ['sword', bladeId]]) {
        const link = $('#' + type + '-sheet'), path = id && TURNAROUNDS[type + '_' + id];
        link.hidden = !path;
        if (path) link.href = path;
        else link.removeAttribute('href');
      }
    }
    for (const b of root.querySelectorAll('[data-angle]')) b.setAttribute('aria-pressed', b.dataset.angle === f.angle);
    const parts = ['sword', 'helm', 'chest', 'gloves', 'boots'];
    $('.fitting-parts').innerHTML = parts.map((slot) => {
      const it = kit[slot], style = slot === 'sword' ? BASES.sword[swordLook(it)].name : ARMOUR[look[slot]];
      return `<div>${itemArt(slot, it?.base, it?.rarity === 3 && it.myth, it?.set)}<span>${SLOTS[slot]}</span><b>${style}</b></div>`;
    }).join('');
    const box = $('#portrait'), w = Math.max(1, Math.round(box.clientWidth)), h = Math.max(1, Math.round(box.clientHeight));
    const canvas = g.heroShot(w, h, kit, f.angle);
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', title + ' · ' + views[f.angle]);
    box.replaceChildren(canvas);
  }
  for (const b of root.querySelectorAll('[data-angle]')) b.onclick = () => {
    if (f.angle === b.dataset.angle) return;
    f.angle = b.dataset.angle;
    draw();
  };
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
    const focus = $(f.item ? '#try-on' : '#inspect');
    focus?.focus({ preventScroll: true });
    focus?.scrollIntoView({ block: 'nearest' });
  };
  draw();
}
