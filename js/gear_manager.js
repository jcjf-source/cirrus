// Gear and the ship share one view of the same items. Keep the filters and
// selection in this dialog only. No bag sorting or marking goes into a save.
import { BAG_SIZE, MYTHICS, SLOTS, colorOf } from './items.js';
import { itemKey } from './inventory.js';
import { matchingItems } from './bag_query.js';
import { gearCopies, groupedGear, toLearn } from './gear_copies.js';
import { canFindRolls } from './gear_rolls.js';
import { rollFinder } from './roll_finder.js';
import { compareRolls, copyDetails, copyTag, number, placeName, rollOptions, wireRollModes } from './gear_compare.js';
import { reviewGear } from './gear_review.js';
import { editWanted, ruleTitle } from './wanted_panel.js';
import { matchesRoll, wantedRules } from './wanted.js';
import { assignBuilds } from './build_assign.js';
import { openUpgrades } from './forge_book.js';
import { moveStored } from './hold.js';
import { openSheet } from './stat_panel.js';
import { sfx } from './audio.js';
import { glyph } from './icons.js';

const tabs = {
  all: ['All', () => true],
  copies: ['Copies', row => row.group.rows.length > 1],
  learn: ['To learn', row => row.learn],
  better: ['Upgrades', row => row.upgrade || row.betterFor],
  wanted: ['Wanted', row => row.match],
};
const count = n => n === 1 ? '1 item' : n + ' items';
const option = ([k, v]) => `<option value="${k}">${v}</option>`;

function layout() {
  return `<div class="report-top">
      ${glyph('copies')}<h2 id="sort-title">Manage gear</h2><div id="sort-space"></div>
      <button id="sort-close" aria-label="Close gear manager"></button>
    </div>
    <div class="sort-bar">
      <div class="bag-filter">
        <div class="sort-find">
          <input id="sort-search" type="search" maxlength="80" class="item-search" placeholder="Search gear, powers, stats…" aria-label="Search gear, powers or stats" autocomplete="off" spellcheck="false">
          <button class="quiet" id="sort-wanted" aria-label="Choose wanted rolls">Wanted rolls</button>
        </div>
        <select id="sort-slot" aria-label="Equipment slot">${[['', 'All slots'], ...Object.entries(SLOTS)].map(option).join('')}</select>
        <select id="sort-place" aria-label="Storage location"><option value="">Bag + hold</option><option value="bag">Bag</option><option value="hold">Hold</option></select>
      </div>
      <div class="sort-tabs" role="group" aria-label="Show items">${Object.entries(tabs).map(([key, [name]]) =>
        `<button data-view="${key}">${name} <b></b></button>`).join('')}<span id="known-powers"></span></div>
      <p id="sort-teach" hidden></p>
    </div>
    <div class="sort-body">
      <section class="sort-left">
        <div class="sort-picks">
          <button class="quiet" id="sort-groups" hidden>‹ Groups</button>
          <label><input type="checkbox" id="sort-all" aria-label="Select all"> <span>Select all</span><b>All</b></label>
          <span id="sort-groups-title" hidden></span>
          <button class="quiet" id="sort-better" aria-haspopup="dialog">Better rolls</button>
          <button class="quiet" id="sort-spares">Select spares</button>
          <select id="sort-rule" aria-label="Filter by wanted rule" hidden></select>
          <button id="sort-help" aria-label="How are spares chosen?" aria-expanded="false" aria-controls="sort-hint">?</button>
        </div>
        <div id="sort-hint" hidden>Open a group in Copies to compare its rolls. The copy count includes worn gear and both stores. A group checkbox selects all matching rolls you can move. Spares are duplicate mythics or set pieces. We keep the best gear score now, at equal level before tempering and after all available forge upgrades. We also keep worn gear, upgrades, wanted rolls, champion prizes, forged pieces, locks, saved builds and their suggested gear score upgrades. Percentages compare each item with what you wear. Use arrows to inspect, Space to select and Tab to reach the actions.</div>
        <div id="sort-list" class="scroll" role="group" aria-label="Stored items"></div>
      </section>
      <section class="sort-right">
        <div class="sort-small"><button class="quiet" id="sort-back">‹ Items</button><button id="sort-mark"></button></div>
        <div id="sort-info" class="scroll"></div>
      </section>
    </div>
    <div id="sort-message" role="status"><span></span><button class="quiet" id="sort-undo" hidden>Undo scrap</button></div>
    <div class="sort-foot">
      <div id="sort-count" aria-live="polite"></div>
      <button class="quiet" id="sort-clear">Clear</button>
      <button id="sort-stow">To hold</button><button id="sort-claim">To bag</button>
      <button id="sort-review" class="main"></button>
    </div>`;
}

function listed(ui, row, i, picked) {
  const { it, group, value, place, locked, upgrade } = row;
  const tag = copyTag(row);
  const gain = Math.round((value - 1) * 100);
  const worth = !ui.g.s.gear[it.slot] ? 'Empty slot' : (gain > 0 ? '+' : '') + gain + '%';
  const desc = `${placeName[place]} · Lv ${it.il}${it.temper ? ' +' + it.temper : ''}${tag ? ' · ' + tag : ''}`;
  return `<div class="sort-row" style="--c:${colorOf(it)}">
    <label><input type="checkbox" data-pick="${i}" tabindex="-1" ${locked ? 'disabled' : picked ? 'checked' : ''}
      aria-label="${locked ? 'Protected' : 'Select'} ${it.name} · ${desc}"></label>
    <button data-roll="${i}" data-item="${itemKey(it)}" tabindex="-1" aria-pressed="false" aria-keyshortcuts="ArrowUp ArrowDown Space">
      ${ui.icon(it)}<span><b>${it.name}</b><small>${desc}</small></span>
      <span class="sort-gain ${upgrade ? 'higher' : ''}" title="Estimated gear score change against worn gear">
        ${worth}<small>${group.rows.length > 1 ? group.rows.length + ' copies' : SLOTS[it.slot]}</small>
      </span>
    </button></div>`;
}

function groupCard(ui, { first, rows, free, bag, hold }, i, active) {
  const { it, group } = first;
  const places = [bag && `Bag ${bag}`, hold && `Hold ${hold}`,
    group.rows.some(r => r.place === 'worn') && 'Worn'].filter(Boolean).join(' · ');
  const tag = first.upgrade ? 'Upgrade' : rows.some(r => r.betterFor) ? 'Build upgrade' :
    rows.some(r => r.match) ? 'Wanted' : first.learn ? 'To learn' : rows.some(r => r.build) ? 'In build' : '';
  const n = group.rows.length;
  return `<div class="sort-row" style="--c:${colorOf(it)}">
    <label><input type="checkbox" data-group-pick="${i}" tabindex="-1" ${free.length ? '' : 'disabled'}
      aria-label="Select ${free.length} unprotected rolls of ${it.name}"></label>
    <button data-group="${i}" tabindex="${active ? 0 : -1}" aria-keyshortcuts="ArrowUp ArrowDown Space">
      ${ui.icon(it)}<span><b>${it.name}</b><small>${places}${tag ? ` · <em>${tag}</em>` : ''}</small></span>
      <span class="sort-gain" title="Total copies in both stores and on your hero">${n} copies ›<small data-matches></small></span>
    </button></div>`;
}

export function manageGear(ui, { start, autoSelected = false, closed, finds } = {}) {
  if (document.getElementById('gear-manager')) return;
  const g = ui.g, hero = g.s;
  const modal = document.createElement('dialog');
  modal.id = 'gear-manager';
  modal.setAttribute('aria-labelledby', 'sort-title');
  modal.innerHTML = layout();
  document.body.append(modal);
  const $ = id => modal.querySelector('#' + id);
  if (finds) {
    $('sort-title').textContent = 'Voyage gear';
    $('sort-search').placeholder = 'Search this voyage…';
    $('sort-hint').prepend('Only stored finds from this attempt can be selected. Comparisons include your other gear. ');
  }
  const list = $('sort-list'), info = $('sort-info'), search = $('sort-search');
  const views = [...modal.querySelectorAll('[data-view]')], picked = new Set();
  const descriptions = new Map();
  let stock = gearCopies(hero, g.il(), { finds }), visible, free, spares, focus = start, view = 'all';
  let dirty = false, undo = null, ranges = false, projection = 'now';
  let groupKey = null, lastGroup = null, groups, overview = false;
  // Respect a bag or hold selection. Once a collection is complete, a
  // large store dominated by duplicates is easier to open by family.
  if (!finds && (autoSelected || !start || stock.byItem.get(start)?.place === 'worn') && stock.stored.length >= 2 * BAG_SIZE &&
      MYTHICS.every(m => hero.codex[m.id]) && stock.stored.filter(tabs.copies[1]).length > stock.stored.length / 2) {
    view = 'copies';
  }
  const compact = matchMedia('(max-width: 720px)');
  const single = () => compact.matches && modal.classList.contains('detail') && !picked.size;

  function message(text) {
    $('sort-message').querySelector('span').textContent = text;
    $('sort-undo').hidden = !undo;
    $('sort-message').hidden = !text && !undo;
  }
  function changed(text, sound, restore = null, alreadySaved = false) {
    dirty = true;
    undo = restore;
    if (sound) sfx(sound);
    const ok = g.dev || (alreadySaved ? !g.saveIssue : g.save());
    if (hero.bag.length < BAG_SIZE) g.clearBagReminder?.();
    stock = gearCopies(hero, g.il(), { finds });
    descriptions.clear();
    picked.clear();
    message(ok ? text : 'Changes are in this session only. Export your crew to keep them.');
    draw();
  }
  function current(row) {
    return g.s === hero && (row.place === 'bag' ? hero.bag : hero.parcel).includes(row.it);
  }
  function returnToList() {
    modal.classList.remove('detail');
    syncPicks();
    const next = list.querySelector('button[tabindex="0"]') || search;
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: 'nearest' });
  }
  function transfer(selected, to) {
    if (g.s !== hero || !moveStored(hero, selected, to)) return;
    changed(`${count(selected.length)} moved to ${to === 'bag' ? 'your bag' : 'the hold'}.`, 'claim');
  }
  function details() {
    if (overview) {
      modal.classList.remove('detail');
      info.replaceChildren();
      return;
    }
    const row = stock.byItem.get(focus);
    if (!row || row.place === 'worn' || !current(row)) {
      modal.classList.remove('detail');
      info.innerHTML = '<p class="sort-empty">Choose an item to compare its rolls.</p>';
      return;
    }
    const { it, place } = row;
    const choices = rollOptions(hero, stock, row);
    let other = 0;
    info.innerHTML = copyDetails(ui, row);
    for (const b of info.querySelectorAll('[data-better-for]')) b.onclick = () => openRolls(Number(b.dataset.betterFor));
    info.scrollTop = 0;
    function compare(nextFocus) {
      $('roll-facts').innerHTML = compareRolls(hero, row, choices, other, projection, g.il());
      $('show-ranges').checked = ranges;
      $('show-ranges').onchange = e => { ranges = e.target.checked; };
      if (choices.length) $('compare-copy').onchange = e => { other = Number(e.target.value); compare('compare-copy'); };
      wireRollModes($('roll-facts'), (value, id) => { projection = value; compare(id); });
      if (nextFocus) $(nextFocus).focus({ preventScroll: true });
    }
    compare();
    $('store-lock').onclick = () => {
      if (!current(row)) return;
      if (it.locked) delete it.locked;
      else it.locked = true;
      changed(it.name + (it.locked ? ' locked.' : ' unlocked.'), it.locked ? 'lock' : 'unlock');
      $('store-lock')?.focus({ preventScroll: true });
    };
    $('store-move').onclick = () => {
      if (!current(row)) return;
      transfer([it], place === 'bag' ? 'hold' : 'bag');
      if (it !== focus) returnToList();
      else $('store-move')?.focus({ preventScroll: true });
    };
    $('store-equip').onclick = () => {
      if (!current(row)) return;
      const old = hero.gear[it.slot];
      if (!g.equip(it, false, place)) return;
      focus = old;
      changed(`${it.name} equipped.` + (old ? ` ${old.name} returned to ${place === 'hold' ? 'the hold' : 'your bag'}.` : ''), null, null, true);
      returnToList();
    };
    $('store-stats').onclick = () => { if (current(row)) openSheet(g, { candidate: it }); };
    if ($('store-upgrade')) $('store-upgrade').onclick = () => {
      if (!current(row)) return;
      openUpgrades(ui, { item: it, done: text => {
        if (g.s !== hero || !modal.open) return;
        changed(text, null, null, true);
        ($('store-upgrade') || $('store-stats') || search).focus({ preventScroll: true });
      } });
    };
    if ($('store-assign')) $('store-assign').onclick = () => {
      if (!current(row)) return;
      assignBuilds(ui, it, text => {
        if (g.s !== hero || !modal.open) return;
        changed(text, null, null, true);
        ($('store-assign') || search).focus({ preventScroll: true });
      });
    };
  }

  function syncPicks(refreshRows = true) {
    const items = [...picked], n = items.length;
    const bag = items.filter(it => stock.byItem.get(it).place === 'bag').length;
    const hold = n - bag;
    const all = $('sort-all');
    all.disabled = !free.length;
    all.checked = n > 0 && n === free.length;
    all.indeterminate = n > 0 && n < free.length;
    $('sort-clear').hidden = !n;
    $('sort-stow').hidden = !bag;
    $('sort-stow').textContent = 'To hold' + (hold ? ' (' + bag + ')' : '');
    $('sort-claim').hidden = !hold;
    $('sort-claim').disabled = hold + hero.bag.length > BAG_SIZE;
    const need = hold + hero.bag.length - BAG_SIZE;
    $('sort-claim').textContent = $('sort-claim').disabled ? 'Need ' + need + (need === 1 ? ' slot' : ' slots') :
      'To bag' + (bag ? ' (' + hold + ')' : '');
    if (hold && hero.bag.length >= BAG_SIZE) $('sort-claim').textContent = 'Bag full';
    $('sort-count').textContent = n ? n + ' selected' : count(visible.length) + ' shown';
    $('sort-review').disabled = !(n || spares.length);
    $('sort-review').innerHTML = glyph(view === 'learn' && !n ? 'learn' : 'scrap') + (n ? 'Review scrap (' + n + ')' : !spares.length ? 'Review scrap' :
      (view === 'learn' ? 'Learn from spares (' : 'Review spares (') + spares.length + ')');
    const mark = $('sort-mark');
    mark.disabled = !focus || stock.byItem.get(focus)?.locked;
    mark.textContent = mark.disabled ? 'Protected' : picked.has(focus) ? 'Deselect' : 'Select item';
    mark.setAttribute('aria-pressed', String(picked.has(focus)));
    // In the phone detail view the list is hidden. Never offer to scrap a
    // whole batch from a page that shows only the inspected piece.
    if (single()) {
      $('sort-count').textContent = mark.disabled ? 'Protected' : '1 item';
      $('sort-review').textContent = 'Review this item';
      $('sort-review').disabled = mark.disabled;
    }
    if (overview) {
      for (const b of list.querySelectorAll('[data-group-pick]')) {
        const { free: rows, spares } = groups[b.dataset.groupPick];
        const matches = rows.filter(r => picked.has(r.it)).length;
        b.checked = matches > 0 && matches === rows.length;
        b.indeterminate = matches > 0 && matches < rows.length;
        const note = b.closest('.sort-row').querySelector('[data-matches]');
        note.textContent = matches ? matches + ' selected' : spares === 1 ? '1 spare' : spares + ' spares';
      }
    } else if (refreshRows) {
      for (const b of list.querySelectorAll('[data-pick]')) b.checked = picked.has(visible[b.dataset.pick].it);
    }
  }
  function mark(it, checked) {
    if (!it || stock.byItem.get(it)?.locked) return;
    if (checked) picked.add(it);
    else picked.delete(it);
    syncPicks();
  }
  function selectGroup(rows) {
    picked.clear();
    for (const r of rows) picked.add(r.it);
    syncPicks();
  }
  function toggleGroup(i, checked) {
    for (const { it } of groups[i].free) {
      if (checked) picked.add(it);
      else picked.delete(it);
    }
    syncPicks();
  }

  function draw(reset = false) {
    if (g.s !== hero) return modal.close();
    $('sort-space').textContent = `Bag ${hero.bag.length}/${BAG_SIZE} · Hold ${hero.parcel.length}`;
    const known = MYTHICS.filter(m => hero.codex[m.id]).length;
    $('known-powers').textContent = `${known}/${MYTHICS.length} powers remembered`;
    $('sort-wanted').textContent = hero.wanted ? 'Edit wanted' : 'Wanted rolls';
    const place = $('sort-place').value;
    const items = stock.stored.filter(row => !place || place === row.place).map(r => r.it);
    const filtered = matchingItems(hero, items, { slot: $('sort-slot').value, search: search.value, descriptions })
      .map(it => stock.byItem.get(it));
    for (const b of views) {
      b.hidden = b.dataset.view === 'wanted' && !hero.wanted ||
        b.dataset.view === 'learn' && known === MYTHICS.length && view !== 'learn';
      b.setAttribute('aria-pressed', String(view === b.dataset.view));
      const match = filtered.filter(tabs[b.dataset.view][1]);
      b.querySelector('b').textContent = b.dataset.view === 'learn' ? new Set(match.map(r => r.learn.id)).size :
        b.dataset.view === 'copies' ? new Set(match.map(r => r.group)).size : match.length;
    }
    const picker = $('sort-rule'), rules = wantedRules(hero.wanted);
    const byRule = view === 'wanted' && rules.length > 1;
    picker.hidden = !byRule;
    $('sort-spares').hidden = byRule;
    if (byRule) {
      const selected = picker.value;
      picker.innerHTML = '<option value="">All rules</option>' + rules.map((rule, i) =>
        `<option value="${i}">${ruleTitle(rule, i)}</option>`).join('');
      picker.value = selected;
      picker.title = picker.selectedOptions[0]?.textContent || 'All rules';
    }
    const rule = byRule && picker.value !== '' && rules[+picker.value];
    groups = groupedGear(filtered.filter(rule ? row => matchesRoll(rule, row.it) : tabs[view][1]));
    const opened = view === 'copies' && groups.find(group => group.key === groupKey);
    if (!opened) groupKey = null;
    overview = view === 'copies' && !opened;
    modal.classList.toggle('grouped', overview);
    $('sort-groups').hidden = !opened;
    $('sort-better').hidden = !!opened || !(finds ? stock.stored.some(tabs.copies[1]) : canFindRolls(hero));
    $('sort-groups-title').hidden = !overview;
    $('sort-groups-title').textContent = groups.length ? 'Open a group to compare its rolls' : '';
    list.setAttribute('aria-label', overview ? 'Open a group to compare rolls' : opened ? 'Rolls of ' + opened.first.it.name : 'Stored items');
    visible = opened ? opened.rows : groups.flatMap(group => group.rows);
    free = visible.filter(r => !r.locked);
    spares = view === 'learn' ? toLearn(visible) : visible.filter(r => r.spare);
    $('sort-teach').hidden = view !== 'learn';
    $('sort-teach').textContent = `${known}/${MYTHICS.length} remembered. Scrap a mythic to learn its power at the forge. Suggestions use one spare per power.`;
    // Selections never outlive the filter that made them visible.
    const remaining = new Set(free.map(r => r.it));
    for (const it of picked) if (!remaining.has(it)) picked.delete(it);
    if (!visible.some(r => r.it === focus)) focus = visible[0]?.it;
    const top = list.scrollTop;
    const active = Math.max(0, groups.findIndex(group => group.key === lastGroup));
    list.innerHTML = visible.length ? overview ? groups.map((group, i) => groupCard(ui, group, i, i === active)).join('') :
      visible.map((r, i) => listed(ui, r, i, picked.has(r.it))).join('') :
      `<div class="sort-empty">${stock.stored.length ? 'No matches.' : finds ? 'No stored finds left from this voyage.' : 'Your bag and hold are empty.'}
      ${stock.stored.length ? `<button class="quiet" id="sort-reset">${finds ? 'Show all finds' : 'Show everything'}</button>` : ''}</div>`;
    if ($('sort-reset')) $('sort-reset').onclick = () => {
      $('sort-rule').value = $('sort-place').value = $('sort-slot').value = search.value = '';
      view = 'all';
      draw(true);
      search.focus();
    };
    list.scrollTop = reset ? 0 : top;
    $('sort-spares').textContent = (view === 'learn' ? 'One each (' : 'Spares (') + spares.length + ')';
    $('sort-spares').setAttribute('aria-label', (view === 'learn' ? 'Select one per power' : 'Select spares') + ' (' + spares.length + ')');
    $('sort-spares').disabled = !spares.length;
    const i = visible.findIndex(row => row.it === focus);
    const selected = list.querySelector(`[data-roll="${i}"]`);
    if (selected) {
      selected.setAttribute('aria-pressed', 'true');
      selected.tabIndex = 0;
      if (!reset && !dirty && start === focus) selected.scrollIntoView({ block: 'nearest' });
    }
    details();
    syncPicks(false);
  }
  list.onchange = e => {
    if (e.target.hasAttribute('data-pick')) mark(visible[e.target.dataset.pick].it, e.target.checked);
    if (e.target.hasAttribute('data-group-pick')) toggleGroup(e.target.dataset.groupPick, e.target.checked);
  };
  function allGroups() {
    groupKey = null;
    draw(true);
    returnToList();
  }
  $('sort-groups').onclick = allGroups;
  function inspect(button, open) {
    if (!button) return;
    if (overview) {
      lastGroup = groups[button.dataset.group].key;
      if (open) {
        groupKey = lastGroup;
        focus = groups[button.dataset.group].first.it;
        draw(true);
        returnToList();
      } else {
        list.querySelector('button[tabindex="0"]').tabIndex = -1;
        button.tabIndex = 0;
        button.focus({ preventScroll: true });
        button.scrollIntoView({ block: 'nearest' });
      }
      return;
    }
    const next = visible[button.dataset.roll];
    if (!current(next)) return;
    const old = list.querySelector('[aria-pressed=true]');
    if (old) {
      old.setAttribute('aria-pressed', 'false');
      old.tabIndex = -1;
    }
    button.setAttribute('aria-pressed', 'true');
    button.tabIndex = 0;
    focus = next.it;
    modal.classList.toggle('detail', open && compact.matches);
    details();
    syncPicks(false);
    if (open) sfx('inspect');
    if ($('sort-back').offsetWidth) $('sort-back').focus({ preventScroll: true });
    else if (!open) {
      button.focus({ preventScroll: true });
      button.scrollIntoView({ block: 'nearest' });
    }
  }
  list.onclick = e => inspect(e.target.closest('[data-roll], [data-group]'), true);
  list.onkeydown = e => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.isComposing) return;
    const row = e.target.closest('.sort-row')?.querySelector('button');
    if (!row) return;
    const i = Number(overview ? row.dataset.group : row.dataset.roll);
    if (e.key === ' ' && e.target === row) {
      e.preventDefault();
      if (e.repeat) return;
      if (overview) toggleGroup(i, groups[i].free.some(r => !picked.has(r.it)));
      else mark(visible[i].it, !picked.has(visible[i].it));
      return;
    }
    const columns = overview && !compact.matches ? 2 : 1;
    const at = { ArrowUp: i - columns, ArrowDown: i + columns, Home: 0, End: (overview ? groups : visible).length - 1,
      ArrowLeft: overview ? i - 1 : undefined, ArrowRight: overview ? i + 1 : undefined }[e.key];
    if (at === undefined) return;
    e.preventDefault();
    inspect(list.querySelector(`[data-${overview ? 'group' : 'roll'}="${at}"]`), false);
  };
  function refilter() {
    lastGroup = groupKey = null;
    draw(true);
  }
  for (const b of views) b.onclick = () => { view = b.dataset.view; refilter(); };
  $('sort-rule').onchange = $('sort-place').onchange = $('sort-slot').onchange = search.oninput = refilter;
  const openRolls = index => rollFinder(ui, {
    index, finds,
    filter: view === 'wanted' ? $('sort-rule').value || 'any' : '',
    done(text) {
      if (g.s !== hero || !modal.open) return;
      changed(text, null, null, true);
      $('sort-better').focus({ preventScroll: true });
    },
  });
  $('sort-better').onclick = () => openRolls(null);
  $('sort-wanted').onclick = () => editWanted(ui, feedback => {
    if (g.s !== hero || !modal.open) return;
    view = hero.wanted ? 'wanted' : 'all';
    $('sort-rule').value = $('sort-place').value = $('sort-slot').value = search.value = '';
    list.scrollTop = 0;
    changed(hero.wanted ? feedback : 'Wanted rolls turned off.', null, null, true);
    $('sort-wanted').focus({ preventScroll: true });
  }, {
    source: overview ? null : focus ?? null,
    initial: view === 'wanted' ? Number($('sort-rule').value) : 0,
  });
  search.onkeydown = e => {
    if ((e.key === 'ArrowDown' || e.key === 'Enter') && !e.isComposing) {
      e.preventDefault();
      inspect(list.querySelector('[data-roll], [data-group]'), false);
    }
    if (e.key === 'Escape' && search.value && !e.isComposing) {
      e.preventDefault();
      search.value = '';
      refilter();
    }
  };
  $('sort-help').onclick = () => {
    $('sort-hint').hidden = !$('sort-hint').hidden;
    $('sort-help').setAttribute('aria-expanded', String(!$('sort-hint').hidden));
  };
  $('sort-back').onclick = returnToList;
  $('sort-mark').onclick = () => mark(focus, !picked.has(focus));
  $('sort-spares').onclick = () => selectGroup(spares);
  $('sort-clear').onclick = () => selectGroup([]);
  $('sort-all').onchange = e => selectGroup(e.target.checked ? free : []);
  const from = place => [...picked].filter(it => stock.byItem.get(it).place === place);
  $('sort-stow').onclick = () => { transfer(from('bag'), 'hold'); returnToList(); };
  $('sort-claim').onclick = () => { transfer(from('hold'), 'bag'); returnToList(); };
  $('sort-review').onclick = () => {
    if (g.s !== hero) return;
    const items = picked.size ? [...picked] : single() ? [focus] : spares.map(r => r.it);
    reviewGear(ui, items, (plan, restore) => {
      const learned = plan.learned.length > 3 ? ' · Learned ' + plan.learned.length + ' powers' :
        plan.learned.length ? ' · Learned ' + plan.learned.map(m => m.name).join(', ') : '';
      changed(`${count(plan.rows.length)} scrapped · +${number(plan.value)} Dusk shards${learned}`,
        plan.learned.length ? 'remember' : 'salvage', restore, false);
      modal.classList.remove('detail');
      syncPicks();
      $('sort-undo').focus({ preventScroll: true });
    }, finds);
  };
  $('sort-undo').onclick = () => {
    if (!undo?.(g.s)) {
      undo = null;
      return message('Your gear has changed. This scrap can no longer be undone.');
    }
    changed('Items, powers and shards restored.', 'claim');
    returnToList();
  };
  $('sort-close').onclick = () => modal.close();
  modal.oncancel = e => {
    if (modal.classList.contains('detail') && $('sort-back').offsetWidth) {
      e.preventDefault();
      returnToList();
    } else if (groupKey) {
      e.preventDefault();
      allGroups();
    }
  };
  modal.onclose = () => {
    compact.removeEventListener('change', syncPicks);
    modal.remove();
    if (g.s !== hero) return;
    if (closed) closed(dirty);
    else if (dirty) {
      ui.keep();
      document.getElementById('manage-gear')?.focus({ preventScroll: true });
    }
  };
  message('');
  compact.addEventListener('change', syncPicks);
  modal.showModal();
  draw();
}
