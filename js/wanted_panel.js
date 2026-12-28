import { AFF, SLOTS, RARITY } from './items.js';
import { affixName, possibleSlots, MAX_WANTED, matchesRoll, readWanted, rollsOn } from './wanted.js';
import { glyph } from './icons.js';
import { sfx } from './audio.js';

const sets = {
  'Boss damage': ['crit', 'critd', 'aspd', 'bossd'],
  Survival: ['life', 'armour', 'regen', 'loh'],
  Skills: ['cdr', 'gain', 'area', 's_night'],
};
const floors = { 0: 'Any roll', 50: 'Top half', 75: 'Top quarter', 100: 'Maximum' };
const options = list => Object.entries(list).map(([key, text]) => `<option value="${key}">${text}</option>`).join('');
const pick = (id, title, list) => `<label>${title}<select id="want-${id}">${options(list)}</select></label>`;

export function describeWanted(rule) {
  if (!rule) return 'Off';
  const what = rule.stats.map(affixName);
  const type = RARITY[rule.rarity].name + (rule.rarity === 3 ? '' : '+');
  const count = rule.needed < what.length ? `${rule.needed} of ${what.length} · ` : '';
  return [rule.slot && SLOTS[rule.slot], type, floors[rule.minimum], count + what.join(', ')].filter(Boolean).join(' · ');
}

export function editWanted(ui, onSave) {
  if (document.getElementById('gear-wanted')) return;
  const g = ui.g, hero = g.s, saved = hero.wanted;
  const dialog = document.createElement('dialog');
  dialog.id = 'gear-wanted';
  dialog.setAttribute('aria-labelledby', 'want-title');
  const byName = (a, b) => affixName(a).localeCompare(affixName(b));
  dialog.innerHTML = `<div class="report-top">${glyph('spoils')}<h2 id="want-title">Wanted rolls</h2>
      <button id="want-close" aria-label="Cancel"></button></div>
    <div class="want-body scroll">
      <p>Choose up to ${MAX_WANTED} affixes. Matches skip automatic scrap and spare selection. The ship saves any you leave behind.</p>
      <div class="want-presets"><span>Try</span>${Object.keys(sets).map(key => `<button class="quiet" data-set="${key}">${key}</button>`).join('')}</div>
      <div class="want-limits report-pickers">
        ${pick('slot', 'Slot', { '': 'All slots', ...SLOTS })}
        ${pick('rarity', 'Rarity', { 1: 'Enchanted +', 2: 'Rare +', 3: 'Mythic' })}
        ${pick('needed', 'Match', { 1: 'At least 1', 2: 'At least 2', 3: 'At least 3', 4: 'All 4' })}
        ${pick('minimum', 'Per affix', floors)}
      </div>
      <p class="want-note">Rolls use the range at the item’s level. Base stats and powers are separate.</p>
      <div class="want-chosen" id="want-chosen" aria-label="Selected affixes"></div>
      <p class="want-note" id="want-note"></p>
      <div class="want-filter bag-filter">
        <input type="search" id="want-search" class="item-search" placeholder="Find an affix…" aria-label="Find an affix" maxlength="60" autocomplete="off">
        <button class="quiet" id="want-clear">Clear</button>
      </div>
      <div id="want-stats" aria-label="Affixes" role="group">
        ${Object.keys(AFF).sort(byName).map(k => `<label><input type="checkbox" data-stat="${k}">${affixName(k)}</label>`).join('')}
      </div>
      <p class="want-note" id="want-empty" hidden>No matching affixes. Try another search or slot.</p>
    </div>
    <div class="want-foot">
      <div id="want-count" role="status"></div>
      <button id="want-off" class="quiet" ${saved ? '' : 'hidden'}>Turn off</button>
      <button id="want-apply" class="main">Save</button>
    </div>`;
  document.body.append(dialog);
  const $ = k => dialog.querySelector('#want-' + k);
  const boxes = [...dialog.querySelectorAll('[data-stat]')];
  const chosen = new Set(saved?.stats);
  const controls = ['slot', 'rarity', 'needed', 'minimum'];
  for (const id of controls) $(id).value = saved?.[id] ?? (id === 'slot' ? '' : id === 'rarity' ? 2 : id === 'needed' ? 1 : 0);
  const draft = () => readWanted({
    stats: [...chosen], slot: $('slot').value, rarity: +$('rarity').value,
    minimum: +$('minimum').value, needed: +$('needed').value,
  });
  const search = () => {
    const text = $('search').value.trim().toLowerCase(), slot = $('slot').value;
    let shown = 0;
    for (const input of boxes) {
      const k = input.dataset.stat;
      const visible = (!slot || rollsOn(slot, k)) && affixName(k).toLowerCase().includes(text);
      input.parentElement.hidden = !visible;
      if (visible) shown++;
    }
    $('empty').hidden = !!shown;
  };
  function render() {
    const stats = [...chosen], slot = $('slot').value;
    for (const input of boxes) {
      input.checked = chosen.has(input.dataset.stat);
      input.disabled = chosen.size === MAX_WANTED && !input.checked;
    }
    const excluded = stats.filter(k => slot && !rollsOn(slot, k));
    $('chosen').innerHTML = stats.map(k => {
      const state = excluded.includes(k) ? 'unavailable' : '';
      return `<button class="quiet ${state}" data-remove="${k}" aria-label="Remove ${affixName(k)}">${affixName(k)} ×</button>`;
    }).join('');
    $('clear').disabled = !stats.length;
    const count = $('needed');
    if (+count.value > stats.length) count.value = Math.max(1, stats.length);
    for (const option of count.options) option.disabled = +option.value > Math.max(1, stats.length);
    const rule = draft();
    $('apply').disabled = !rule;
    const slots = possibleSlots(stats, +count.value).map(id => SLOTS[id]);
    const note = $('note');
    note.textContent = excluded.length ? `Cannot roll on ${SLOTS[slot].toLowerCase()} · ${excluded.map(affixName).join(', ')}` :
      !slot && slots.length && slots.length < Object.keys(SLOTS).length ? 'Possible slots · ' + slots.join(', ') : '';
    note.hidden = !note.textContent;
    let message;
    if (!stats.length) message = 'Select an affix to begin';
    else if (!rule) {
      message = slots.length && slot ? 'Try ' + slots.join(' or ') : 'No slot can roll that combination';
    } else {
      const filter = it => matchesRoll(rule, it);
      const n = items => items.filter(filter).length;
      const bag = n(hero.bag), hold = n(hero.parcel), worn = n(Object.values(hero.gear));
      message = `${bag} in bag · ${hold} in hold · ${worn} worn`;
    }
    $('count').textContent = message;
    $('count').classList.toggle('warn', !!stats.length && !rule);
    search();
  }
  for (const b of dialog.querySelectorAll('[data-set]')) b.onclick = () => {
    chosen.clear();
    for (const k of sets[b.dataset.set]) chosen.add(k);
    $('slot').value = $('search').value = '';
    $('needed').value = 2;
    render();
  };
  $('chosen').onclick = e => {
    const k = e.target.dataset.remove;
    if (!k) return;
    chosen.delete(k);
    render();
    ($('chosen').querySelector('button') || $('search')).focus({ preventScroll: true });
  };
  $('stats').onchange = e => {
    const k = e.target.dataset.stat;
    if (!k) return;
    if (e.target.checked) chosen.add(k);
    else chosen.delete(k);
    render();
  };
  $('clear').onclick = () => {
    chosen.clear();
    $('search').value = '';
    render();
    $('search').focus({ preventScroll: true });
  };
  for (const id of controls) $(id).onchange = render;
  $('search').oninput = search;
  $('search').onkeydown = e => {
    if (e.key !== 'Escape' || e.isComposing || !e.currentTarget.value) return;
    e.preventDefault();
    e.currentTarget.value = '';
    search();
  };
  $('close').onclick = () => dialog.close();
  function apply(rule) {
    if (g.s !== hero || !g.setWanted(rule)) return;
    sfx(rule ? 'lock' : 'unlock');
    dialog.close('saved');
  }
  $('off').onclick = () => apply(null);
  $('apply').onclick = () => {
    const rule = draft();
    if (rule) apply(rule);
  };
  dialog.onclose = () => {
    dialog.remove();
    if (g.s === hero && dialog.returnValue === 'saved') onSave();
  };
  render();
  dialog.showModal();
}
