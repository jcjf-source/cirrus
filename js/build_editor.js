import { colorOf, itemLines, SLOTS } from './items.js';
import { glyph, itemArt } from './icons.js';
import { itemKey } from './inventory.js';
import { signatureText, tradeoffs } from './gear_actions.js';
import { matchingItems } from './bag_query.js';
import { inspectPiece } from './set_labels.js';
import { draftChoices, draftGear, draftView, gearIndex, saveDrafts, stagePiece } from './build_draft.js';
import { buildDelta, level, staleDraft } from './build_assign.js';
import { comparisonRows, placeName, rollProjection, wireRollModes } from './gear_compare.js';
import { openSheet } from './stat_panel.js';
import { sfx } from './audio.js';

const page = 32;
const slots = Object.keys(SLOTS);

function layout(build, hero) {
  return `<div class="report-top">${glyph('outfit')}<h2 id="pieces-title">Edit gear · ${build.name}</h2>
      <button class="build-dismiss" aria-label="Close editor"></button></div>
    <div id="piece-bar" role="group" aria-label="Build slots"></div>
    <div class="piece-body">
      <section class="piece-left">
        <div class="piece-actions">
          <span id="piece-count"></span>
          <button class="quiet" id="piece-restore">Revert</button>
          <button class="quiet" id="piece-remove">Clear slot</button>
        </div>
        <div class="bag-filter">
          <input id="piece-search" type="search" class="item-search" placeholder="Name, power, affix…" maxlength="80" aria-label="Search for a piece" autocomplete="off">
          <select id="piece-view" aria-label="Show items">
            <option value="all">All gear</option><option value="fresh">New</option>
            ${hero.wanted ? '<option value="wanted">Wanted</option>' : ''}
            <option value="myth">Mythics</option><option value="set">Set pieces</option>
            <option value="crafted">Forged</option><option value="builds">In builds</option>
            <option value="locked">Locked</option>
          </select>
        </div>
        <div id="piece-list" class="scroll" role="group" aria-label="Possible replacements"></div>
      </section>
      <section class="piece-right">
        <div class="piece-actions">
          <button id="piece-back" class="quiet">‹ Items</button>
          <span id="piece-label"></span>
          <button id="piece-pick">Choose</button>
        </div>
        <div class="scroll" id="piece-details"></div>
      </section>
    </div>
    <div class="draft-footer">
      <span id="piece-status" role="status"></span>
      <button id="piece-preview" class="quiet">Compare stats</button>
      <button id="piece-cancel" class="quiet">Cancel</button>
      <button id="piece-save" class="main">Save changes</button>
      <button id="piece-discard" hidden>Discard edits</button>
    </div>`;
}

function slotBar(ui, draft, view, slot) {
  return slots.map(k => {
    const it = view.gear[k], issue = view.unresolved[k], pending = Object.hasOwn(draft.edits, k);
    const name = SLOTS[k] + ' · ' + (issue || it?.name || 'Empty') + (pending ? ' · Changed' : '');
    return `<button data-piece="${k}" title="${name}" aria-label="${name}" aria-pressed="${k === slot}">
      <span class="build-item ${it ? 'r' + it.rarity + (it.set ? ' set' : '') : 'empty'}">
        ${it ? ui.icon(it) : itemArt(k)}</span><span>${SLOTS[k]}</span>
      ${issue ? '<b class="bad">!</b>' : pending ? '<b class="good">✓</b>' : ''}
    </button>`;
  }).join('');
}

function row(ui, r, i, active) {
  const { it, place, match, chosen, gain } = r;
  const percent = Math.round((gain - 1) * 100);
  const extra = [match && '✦ Wanted', it.fresh && 'New', it.locked && 'Locked'].filter(Boolean);
  const text = [placeName[place], level(it), ...extra].join(' · ');
  return `<button data-candidate="${i}" data-item="${itemKey(it)}" aria-pressed="${active}" tabindex="${active ? 0 : -1}" style="--c:${colorOf(it)}">
    ${ui.icon(it)}<span><b>${it.name}</b><small>${text}</small></span>
    <span class="${chosen || percent > 0 ? 'higher' : ''}" title="Estimated score change against your draft">${chosen ? 'In draft' : (percent > 0 ? '+' : '') + percent + '%'}</span>
  </button>`;
}

function details(ui, draft, view, it, mode) {
  const old = draft.original[it.slot], compare = old && old !== it;
  const { left, right, tabs, prices, title } = rollProjection(it, compare ? old : null, mode, ui.g.il());
  const after = { ...view.gear, [it.slot]: left }, before = { ...after };
  if (old) before[it.slot] = right || old;
  else delete before[it.slot];
  const profile = { ...draft.profile, gear: view.gear };
  const { set, n, label } = inspectPiece(profile, it);
  const lines = itemLines(it, n, profile);
  const effects = lines.filter(l => l.kind === 'set' || l.kind === 'power')
    .map(l => `<p class="${l.kind}${l.on ? ' on' : ''}">${l.text}</p>`).join('');
  const issue = draft.issues[it.slot];
  const saved = old ? old.name + ' · ' + level(old) : 'Empty ' + SLOTS[it.slot].toLowerCase();
  const complete = !issue && !Object.keys(view.unresolved).length;
  return `<div class="roll-head" style="--c:${colorOf(it)}">${ui.icon(it)}<div>${ui.head(it)}</div></div>
    <div class="roll-effects">${set?.path ? `<p><b>${set.name}</b> · ${label}</p>` : ''}${effects}${signatureText(it)}${ui.trophy(it, lines)}${complete ? tradeoffs({ ...draft.profile, gear: before }, it, old) : ''}</div>
    <p>${issue ? 'Saved piece · ' + issue.toLowerCase() : 'Saved · ' + saved}</p>
    ${tabs}
    ${complete && left !== old ? buildDelta(draft, before, after) : ''}
    <table class="roll-table"><thead><tr><th scope="col">${title}</th>
      <th scope="col">${old === it ? 'Saved' : 'Chosen'}</th>${compare ? '<th scope="col">Saved</th>' : ''}</tr></thead>
      <tbody>${prices}${comparisonRows(ui.g.s, left, right)}</tbody></table>`;
}

export function editBuildGear(ui, build, requestedSlot, saved) {
  const g = ui.g, hero = g.s;
  if (document.getElementById('build-pieces')) return;
  const draft = draftGear(gearIndex(hero), build);
  if (!draft) return;
  const descriptions = new Map();
  const modal = document.createElement('dialog');
  modal.id = 'build-pieces';
  modal.setAttribute('aria-labelledby', 'pieces-title');
  modal.innerHTML = layout(build, hero);
  document.body.append(modal);
  const $ = id => modal.querySelector('#' + id);
  const bar = $('piece-bar'), list = $('piece-list'), info = $('piece-details'), search = $('piece-search');
  const filter = $('piece-view'), pick = $('piece-pick'), back = $('piece-back'), status = $('piece-status');
  const cancel = $('piece-cancel'), save = $('piece-save'), preview = $('piece-preview');
  let slot = requestedSlot || Object.keys(draft.issues)[0] || 'sword';
  let focus, view, rows, visible, shown, discard = false, stale = false, projection = 'now';

  function message() {
    const unresolved = Object.keys(view.unresolved);
    const note = unresolved.length ? 'Choose another piece for ' + unresolved.map(k => SLOTS[k]).join(', ') + '.' :
      !view.changes ? 'Choose gear from any location. Your worn gear stays in place.' :
      view.changes + (view.changes === 1 ? ' slot changed.' : ' slots changed.') + ' Replaced pieces stay in your inventory.';
    status.textContent = stale ? staleDraft : discard ? 'Discard all changes to this build?' : note;
    cancel.textContent = discard ? 'Keep editing' : 'Cancel';
    save.hidden = discard;
    save.disabled = stale || !view.changes || !!unresolved.length;
    $('piece-discard').hidden = !discard;
    bar.inert = modal.querySelector('.piece-body').inert = discard;
    preview.hidden = discard || !view.changes || !!unresolved.length || !!Object.keys(draft.issues).length;
    modal.classList.toggle('discard', discard);
  }
  function inspect(it, open = false) {
    focus = it;
    const old = list.querySelector('[aria-pressed=true]');
    if (old) {
      old.setAttribute('aria-pressed', 'false');
      old.tabIndex = -1;
    }
    const active = it && list.querySelector(`[data-item="${itemKey(it)}"]`);
    if (active) {
      active.setAttribute('aria-pressed', 'true');
      active.tabIndex = 0;
    }
    $('piece-label').textContent = it ? SLOTS[slot] : '';
    pick.disabled = !it || view.gear[slot] === it;
    pick.classList.toggle('main', !pick.disabled);
    pick.textContent = pick.disabled && it ? 'In draft' : 'Choose';
    function compare(id) {
      info.innerHTML = it ? details(ui, draft, view, it, projection) : '<p>Choose an item to inspect its rolls.</p>';
      wireRollModes(info, (mode, field) => { projection = mode; compare(field); });
      if (id) $(id).focus({ preventScroll: true });
    }
    compare();
    info.scrollTop = 0;
    modal.classList.toggle('detail', open);
    if (open) {
      sfx('inspect');
      if (back.offsetWidth) back.focus({ preventScroll: true });
    }
  }
  function show(first) {
    const profile = { ...hero, ...draft.profile, gear: view.gear };
    const items = matchingItems(profile, rows.map(r => r.it), { view: filter.value, search: search.value, descriptions });
    const found = new Set(items);
    visible = rows.filter(r => found.has(r.it));
    if (first || !found.has(focus)) focus = items[0];
    shown = Math.min(items.length, Math.max(page, items.indexOf(focus) + 1));
    drawList();
    inspect(focus);
    const issue = view.unresolved[slot];
    $('piece-count').textContent = issue || visible.length + (visible.length === 1 ? ' piece' : ' pieces');
    $('piece-count').classList.toggle('bad', !!issue);
    $('piece-restore').hidden = !Object.hasOwn(draft.edits, slot);
    $('piece-remove').hidden = slot === 'sword' || (!issue && !view.gear[slot]);
  }
  function drawList() {
    list.innerHTML = visible.length ? visible.slice(0, shown).map((r, i) => row(ui, r, i, r.it === focus)).join('') +
      (shown < visible.length ? `<button class="quiet" id="piece-more">Show more · ${visible.length - shown} left</button>` : '') :
      `<div class="sort-empty">No matching pieces.${filter.value !== 'all' || search.value ?
        '<button id="piece-reset" class="quiet">Clear filters</button>' : ''}</div>`;
    if ($('piece-reset')) $('piece-reset').onclick = () => { refresh(true); search.focus(); };
  }
  function refresh(reset) {
    discard = false;
    view = draftView(draft);
    rows = draftChoices(draft, slot);
    bar.innerHTML = slotBar(ui, draft, view, slot);
    if (reset) {
      search.value = '';
      filter.value = 'all';
    }
    show(true);
    list.scrollTop = 0;
    message();
  }
  const activeSlot = () => bar.querySelector('[aria-pressed=true]');
  function returnToList() {
    modal.classList.remove('detail');
    const target = list.querySelector('[aria-pressed=true]') || activeSlot();
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'nearest' });
  }
  function edit(it) {
    if (it === undefined) delete draft.edits[slot];
    else if (!stagePiece(draft, slot, it)) return;
    sfx('ui');
    refresh(true);
    returnToList();
  }
  bar.onclick = e => {
    const button = e.target.closest('[data-piece]');
    if (!button) return;
    slot = button.dataset.piece;
    refresh(true);
    activeSlot().focus({ preventScroll: true });
  };
  list.onclick = e => {
    const button = e.target.closest('[data-candidate]');
    if (button) inspect(visible[button.dataset.candidate].it, true);
    if (e.target.id === 'piece-more') {
      const i = shown;
      shown = Math.min(visible.length, shown + page);
      drawList();
      inspect(visible[i].it);
      returnToList();
    }
  };
  list.onkeydown = e => {
    if (!e.target.hasAttribute('data-candidate') || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
    const i = +e.target.dataset.candidate;
    const next = { ArrowUp: i - 1, ArrowDown: i + 1, Home: 0, End: visible.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    if (!visible[next]) return;
    if (next >= shown) {
      shown = Math.min(visible.length, Math.max(next + 1, shown + page));
      drawList();
    }
    inspect(visible[next].it);
    returnToList();
  };
  search.oninput = filter.onchange = () => { show(true); list.scrollTop = 0; };
  search.onkeydown = e => {
    if (e.isComposing) return;
    if (e.key === 'Escape' && search.value) {
      e.preventDefault();
      search.value = '';
      search.oninput();
    } else if (e.key === 'Enter' || e.key === 'ArrowDown') {
      e.preventDefault();
      returnToList();
    }
  };
  pick.onclick = () => { if (focus) edit(focus); };
  back.onclick = returnToList;
  $('piece-remove').onclick = () => edit(null);
  $('piece-restore').onclick = () => edit(undefined);
  preview.onclick = () => {
    const common = { ...draft.profile, talents: draft.talents, mods: build.mods, socket: build.socket };
    openSheet(g, { preset: { name: build.name, original: { ...common, gear: draft.original },
      change: { ...common, gear: view.gear } } });
  };
  function close() {
    if (!view.changes || stale) return modal.close();
    discard = !discard;
    message();
    cancel.focus({ preventScroll: true });
  }
  modal.oncancel = e => {
    e.preventDefault();
    if (!discard && modal.classList.contains('detail') && back.offsetWidth) returnToList();
    else close();
  };
  cancel.onclick = modal.querySelector('.build-dismiss').onclick = close;
  $('piece-discard').onclick = () => modal.close();
  save.onclick = () => {
    if (discard) return;
    if (!saveDrafts(g.s, [draft])) {
      stale = true;
      message();
      return;
    }
    modal.close();
    saved(build.name + ' updated. Your current outfit is unchanged.');
  };
  modal.onclose = () => modal.remove();
  refresh(true);
  modal.showModal();
  activeSlot().focus({ preventScroll: true });
}
