import { AFF, SLOTS, RARITY } from './items.js';
import { affixName, possibleSlots, MAX_WANTED, MAX_RULES, rollsOn, wantedCounts, wantedDraft, wantedRules, wantedTemplate } from './wanted.js';
import { pathSet } from './set_catalogue.js';
import { ROLL_TARGETS } from './gear_family.js';
import { lootRoute, pinProgress, piecePool } from './loot_pin.js';
import { chartName } from './chart_routes.js';
import { realmById } from './realms.js';
import { setChance } from './atlas.js';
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

function huntingTip(c, hero, route) {
  const { source, next, kind } = route;
  const place = chartName(c, source);
  const step = next !== source ? `Start at ${chartName(c, next)} to reach ${place}. ` : '';
  const realm = realmById[source.realm].name;
  if (kind === 'path') return { title: place, text: step +
    'Pin this piece to earn a fresh copy on every clear with either sun. Affixes still roll at random.' };
  if (kind === 'set') {
    const win = c.records[source.id];
    const rate = setChance(source, win, true);
    const odds = rate === 1 ? 'The first win awards a set piece with either sun.' :
      `Relight for a ${Math.round(100 * rate)}% chance at a set piece.`;
    const pool = piecePool(hero, route.piece);
    const pick = !pool.eligible ? `Collect the ${pool.count} missing ${pool.count === 1 ? 'piece' : 'pieces'} before another copy can drop.` :
      pool.count === 1 ? 'This is the only missing piece.' : `This is one of ${pool.count} possible pieces.`;
    return { title: place, text: step + odds + ' ' + pick };
  }
  return source.boss ? {
    title: place,
    text: step + 'If a mythic drops on victory, each unrestricted roll has a 50% chance to target this power.',
  } : { title: realm, text: (step || `Start at ${place}. `) + 'Local drops favour this mythic.' };
}

function catalogue(hero) {
  const groups = new Map();
  for (const [key, piece] of ROLL_TARGETS) {
    const suit = pathSet(piece.set);
    if (suit && suit.job !== hero.job) continue;
    if (!groups.has(piece.group)) groups.set(piece.group, []);
    groups.get(piece.group).push([key, piece.name]);
  }
  return [...groups].map(([name, items]) => {
    items.sort((a, b) => a[1].localeCompare(b[1]));
    return `<optgroup label="${name}">${options(Object.fromEntries(items))}</optgroup>`;
  }).join('');
}

export function describeWanted(rule) {
  if (!rule) return 'Off';
  if (rule.also?.length) return `${rule.also.length + 1} active rules · Keep a match for any rule`;
  const piece = ROLL_TARGETS.get(rule.piece)?.name;
  if (piece && !rule.stats.length) return piece + ' · Any copy';
  const what = rule.stats.map(affixName);
  const type = RARITY[rule.rarity].name + (rule.rarity === 3 ? '' : '+');
  const count = rule.needed < what.length ? `${rule.needed} of ${what.length} · ` : '';
  return [piece || (rule.slot && SLOTS[rule.slot]), !piece && type, floors[rule.minimum], count + what.join(', ')].filter(Boolean).join(' · ');
}

export function ruleTitle(rule, index) {
  const prefix = 'Rule ' + (index + 1) + ' · ';
  const piece = ROLL_TARGETS.get(rule.piece)?.name;
  if (!rule.stats.length) return prefix + (piece ? piece + ' · Any copy' : 'Choose affixes');
  const preset = Object.keys(sets).find(k => sets[k].length === rule.stats.length && sets[k].every(id => rule.stats.includes(id)));
  const name = preset || rule.stats.map(affixName).join(', ');
  return prefix + [piece || (rule.slot && SLOTS[rule.slot]), name, rule.stats.length > 1 && rule.needed + ' of ' + rule.stats.length,
    floors[rule.minimum], !piece && RARITY[rule.rarity].name + (rule.rarity === 3 ? '' : '+')].filter(Boolean).join(' · ');
}

export function editWanted(ui, onSave, { source = ui.sel, initial = 0 } = {}) {
  if (document.getElementById('gear-wanted')) return;
  const g = ui.g, hero = g.s, saved = hero.wanted;
  const savedPin = hero.lootPin;
  const template = wantedTemplate(source);
  const example = template && ROLL_TARGETS.get(template.piece).name;
  const dialog = document.createElement('dialog');
  dialog.id = 'gear-wanted';
  dialog.setAttribute('aria-labelledby', 'want-title');
  const byName = (a, b) => affixName(a).localeCompare(affixName(b));
  dialog.innerHTML = `<div class="report-top">${glyph('spoils')}<h2 id="want-title">Wanted rolls</h2>
      <button id="want-close" aria-label="Cancel"></button></div>
    <div class="want-body scroll">
      <p>Matches skip automatic scrap and spare selection. The ship saves any you leave behind.</p>
      <div class="want-rules">
        <select id="want-rule" aria-label="Rule to edit"></select>
        <button id="want-add" class="quiet">+ Rule</button>
        <button id="want-remove" class="quiet" aria-label="Remove selected rule" hidden>Remove</button>
      </div>
      <p id="want-summary" class="want-note"></p>
      <div class="want-rules want-target">
        <select id="want-piece" aria-label="Specific mythic or set piece">
          <option value="">Any item</option>${catalogue(hero)}
        </select>
        ${template ? `<button id="want-use" class="quiet" title="Copy this piece and its affixes into this rule">Use ${example}</button>` : ''}
      </div>
      <details id="want-route" hidden>
        <summary id="want-where"></summary>
        <div>
          <p id="want-hunt"></p>
          <button id="want-pin" class="quiet"></button>
        </div>
      </details>
      <div class="want-presets"><span>Try</span>${Object.keys(sets).map(key => `<button class="quiet" data-set="${key}">${key}</button>`).join('')}</div>
      <div class="want-limits report-pickers">
        ${pick('slot', 'Slot', { '': 'All slots', ...SLOTS })}
        ${pick('rarity', 'Rarity', { 1: 'Enchanted +', 2: 'Rare +', 3: 'Mythic' })}
        ${pick('needed', 'Match', { 0: 'Any copy', 1: 'At least 1', 2: 'At least 2', 3: 'At least 3', 4: 'All 4' })}
        ${pick('minimum', 'Per affix', floors)}
      </div>
      <p class="want-note" id="want-info"></p>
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
      <button id="want-off" class="quiet" ${saved ? '' : 'hidden'}>${saved?.also ? 'Turn off all' : 'Turn off'}</button>
      <button id="want-apply" class="main">Save</button>
    </div>`;
  document.body.append(dialog);
  const $ = k => dialog.querySelector('#want-' + k);
  const boxes = [...dialog.querySelectorAll('[data-stat]')];
  const blank = () => ({ stats: [], slot: '', minimum: 0, rarity: 2, needed: 1 });
  const rules = wantedRules(saved);
  if (!rules.length) rules.push(blank());
  let index = 0, chosen, confirmOff = false, previousMessage, feedback = '';
  const controls = ['slot', 'rarity', 'needed', 'minimum'];
  function routeInfo(piece, valid) {
    const route = piece && lootRoute(g.conquest, 'piece/' + piece, hero);
    $('route').hidden = !route;
    if (!route) {
      $('route').open = false;
      return;
    }
    const pinned = route.key === savedPin;
    const current = !pinned && lootRoute(g.conquest, savedPin, hero);
    const from = huntingTip(g.conquest, hero, route);
    const note = current ? ` Replaces the pin for ${pinProgress(hero, current).title}.` : '';
    $('where').textContent = (pinned ? 'Pinned hunt · ' : 'Where to hunt · ') + from.title;
    $('hunt').textContent = from.text + note;
    $('pin').hidden = pinned;
    $('pin').disabled = !valid;
    $('pin').textContent = (rules.length > 1 ? 'Save all' : 'Save') + (current ? ' & replace pin' : ' & pin');
  }
  function load(i) {
    index = i;
    const active = rules[i];
    chosen = new Set(active.stats);
    $('piece').value = active.piece || '';
    for (const id of controls) $(id).value = active[id];
    $('search').value = '';
    render();
  }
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
    cancelOff();
    const piece = $('piece').value, target = ROLL_TARGETS.get(piece);
    const stats = [...chosen], anyCopy = !!target && !stats.length;
    if (target) {
      $('slot').value = target.slot;
      $('rarity').value = target.rarity;
    }
    $('slot').disabled = $('rarity').disabled = !!target;
    $('rarity').querySelector('[value="2"]').textContent = target ? 'Set piece' : 'Rare +';
    const slot = $('slot').value;
    $('piece').title = target?.name || 'Choose an original mythic or set piece';
    $('info').textContent = anyCopy ? `Any copy of ${target.name} qualifies. Add affixes below to narrow the search.` :
      target ? `${target.name} only. Clear the affixes to keep any copy.` :
      'Rolls use the range at the item’s level. Base stats and powers are separate.';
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
    const count = $('needed'), max = Math.max(1, Math.min(stats.length, target?.lines || MAX_WANTED));
    count.options[0].hidden = !anyCopy;
    count.disabled = $('minimum').disabled = anyCopy;
    if (anyCopy) {
      count.value = 0;
      $('minimum').value = 0;
    } else count.value = Math.max(1, Math.min(+count.value, max));
    for (const option of count.options) option.disabled = +option.value > max;
    rules[index] = { stats, slot, rarity: +$('rarity').value, minimum: +$('minimum').value, needed: +count.value };
    if (target) rules[index].piece = piece;
    const { rule, error, index: invalid } = wantedDraft(rules);
    $('rule').innerHTML = rules.map((r, i) => `<option value="${i}">${ruleTitle(r, i)}</option>`).join('');
    $('rule').value = index;
    $('rule').title = ruleTitle(rules[index], index);
    $('rule').disabled = rules.length < 2;
    $('remove').hidden = rules.length < 2;
    $('add').disabled = !rule || rules.length >= MAX_RULES;
    $('summary').textContent = `Up to ${MAX_RULES} rules · Choose up to ${MAX_WANTED} affixes per rule.`;
    $('apply').textContent = rules.length > 1 ? 'Save all' : 'Save';
    $('apply').disabled = !rule;
    routeInfo(piece, !!rule);
    const slots = possibleSlots(stats, +count.value).map(id => SLOTS[id]);
    const note = $('note');
    note.textContent = excluded.length ? `Cannot roll on ${SLOTS[slot].toLowerCase()} · ${excluded.map(affixName).join(', ')}` :
      !slot && slots.length && slots.length < Object.keys(SLOTS).length ? 'Possible slots · ' + slots.join(', ') : '';
    note.hidden = !note.textContent;
    let message;
    if (!rule && invalid !== index) message = error;
    else if (!stats.length && !target) message = 'Select a piece or an affix to begin';
    else if (target && !slots.includes(SLOTS[slot])) {
      message = 'Choose affixes for this piece or select Any item';
    } else if (!rule) {
      message = slots.length && (!slot || slots.includes(SLOTS[slot])) ? error :
        slots.length && slot ? 'Try ' + slots.join(' or ') : 'No slot can roll that combination';
    } else {
      const { bag, hold, worn, current, overlap } = wantedCounts(hero, rules, index);
      const many = rules.length > 1;
      if (many) $('summary').textContent = `Rule ${index + 1} · ${current} ${current === 1 ? 'match' : 'matches'}` +
        (overlap ? ` · ${overlap} also match${overlap === 1 ? 'es' : ''} another rule` : '');
      message = (many ? 'All rules · ' : '') + `${bag} in bag · ${hold} in hold · ${worn} worn`;
    }
    $('count').textContent = message;
    $('count').classList.toggle('warn', !!stats.length && !rule);
    search();
  }
  $('rule').onchange = e => load(+e.target.value);
  $('piece').onchange = () => {
    if (!$('piece').value) {
      $('slot').value = '';
      $('rarity').value = 2;
    }
    $('search').value = '';
    render();
  };
  if (template) $('use').onclick = () => {
    rules[index] = template;
    load(index);
  };
  $('add').onclick = () => {
    if (rules.length >= MAX_RULES) return;
    rules.push(blank());
    load(rules.length - 1);
    $('rule').focus({ preventScroll: true });
  };
  $('remove').onclick = () => {
    if (rules.length < 2) return;
    rules.splice(index, 1);
    load(Math.min(index, rules.length - 1));
    (rules.length > 1 ? $('rule') : $('add')).focus({ preventScroll: true });
  };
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
  function apply(rule, piece) {
    if (g.s !== hero || hero.wanted !== saved || (piece && hero.lootPin !== savedPin)) {
      $('count').textContent = 'Gear preferences changed. Reopen Wanted rolls.';
      return;
    }
    if (!g.setWanted(rule, piece)) {
      $('count').textContent = 'Check your rules or reopen Wanted rolls.';
      return;
    }
    if (piece) feedback = ROLL_TARGETS.get(piece).name + ' pinned on the Firmament.';
    sfx(rule ? 'lock' : 'unlock');
    dialog.close('saved');
  }
  $('off').onclick = () => {
    if (!saved?.also || confirmOff) return apply(null);
    confirmOff = true;
    previousMessage = $('count').textContent;
    $('off').textContent = 'Confirm off';
    $('count').textContent = 'Turn off all ' + (1 + saved.also.length) + ' saved rules?';
  };
  function cancelOff() {
    if (!confirmOff || !dialog.open) return;
    confirmOff = false;
    $('off').textContent = 'Turn off all';
    $('count').textContent = previousMessage;
  }
  $('off').onblur = cancelOff;
  dialog.addEventListener('pointerdown', e => {
    if (e.target !== $('off')) cancelOff();
  });
  $('apply').onclick = () => {
    const { rule } = wantedDraft(rules);
    if (rule) apply(rule);
  };
  $('pin').onclick = () => {
    const { rule } = wantedDraft(rules), piece = rules[index].piece;
    if (rule && piece) apply(rule, piece);
  };
  dialog.onclose = () => {
    dialog.remove();
    if (g.s === hero && dialog.returnValue === 'saved') onSave(feedback);
  };
  load(rules[initial] ? initial : 0);
  dialog.showModal();
}
