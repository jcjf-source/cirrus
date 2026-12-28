// The same book opens from Pause, the chart, defeat and an earlier report.
import { sfx } from './audio.js';
import { NODES } from './atlas.js';
import { PALETTES } from './data.js';
import { bossArt, foeArt, glyph, isleArt, omenArt } from './icons.js';
import { caption, championPage, filterGuide, guideEntries, guideLead, markNearby, orderedMoves, practiceSection, sections } from './guide_entries.js';

function picture(entry, index = false) {
  if (entry.group === 'champions') return glyph('champion');
  if (entry.group === 'court') return bossArt(entry.boss);
  if (entry.group !== 'hazard') return foeArt(entry.id) || glyph('bestiary');
  if (entry.id === 'ash') return omenArt('ash');
  const site = NODES[entry.id];
  // An unpainted site draws inline gradients. Keep their ids separate
  // from the chart, report and the second copy in this book.
  return isleArt(PALETTES[site.pal], index ? 36 : 39, site.id);
}

function related(entry) {
  if (entry.scale) {
    const trait = entry.champion || entry.nearby?.trait?.name;
    const title = trait ? trait + ' champion' : entry.pair ? 'Compare the ' + entry.pair + ' champion' : 'Champion form';
    return `<button data-guide-related="champions">${glyph('champion')}<span>${title}
      <small>${entry.scale}× size · Traits and counters</small></span></button>`;
  }
  const source = entry.source;
  if (!source) return '';
  const attack = source.attack;
  return `<button data-guide-related="${source.id}">${foeArt(source.id)}<span>${source.name}
    <small>${source.scale}× size · ${attack?.name || 'See attacks'}</small></span></button>
    ${attack ? '<p class="guide-counter">' + attack.hint + '</p>' : ''}`;
}

function page(entry, query) {
  const [name, title] = entry.name.split(', ');
  const moves = orderedMoves(entry, query);
  const champion = entry.group === 'champions';
  const link = related(entry);
  const row = m => {
    const featured = entry.source?.nearby ? 'Nearby' : 'Practice pair';
    const badge = m.last ? entry.last : m.featured ? featured : m.warning && '“' + m.warning + '”';
    return `<div class="${m.last ? 'guide-hit' : m.featured ? 'guide-pair' : ''}${m.trait ? ' guide-trait' : ''}">
      <dt>${m.trait ? glyph('champion-' + m.move) : ''}${m.name}${m.lethal ? '<small class="guide-lethal">Lethal</small>' : ''}${badge ? '<small>' + badge + '</small>' : ''}</dt>
      <dd>${m.hint}</dd></div>`;
  };
  // Put the exact counter above the general advice on a return from defeat.
  const priority = m => m?.last || m?.featured;
  const lead = priority(moves[0]) || (champion && query.trim()) ? row(moves.shift()) : '';
  // Keep the enemy portrait with its own trait when a search has moved
  // a different trait to the top of the page.
  const delayed = entry.source ? moves.findIndex(priority) : -1;
  const later = delayed >= 0 ? row(moves.splice(delayed, 1)[0]) : '';
  const first = entry.source || entry.champion || entry.nearby?.trait || (entry.pair && !entry.last);
  return `<div class="guide-heading${entry.nearby ? ' guide-near' : ''}">
      ${picture(entry)}
      <div><small>${caption(entry)}</small>
        <h3 id="guide-name">${name}${title ? ' <span>' + title + '</span>' : ''}</h3></div>
    </div>
    ${lead ? '<dl class="guide-priority">' + lead + '</dl>' : ''}
    ${first && !later ? link : ''}
    <p class="guide-tip">${entry.tip}</p>
    ${later ? '<dl>' + later + '</dl>' + link : ''}
    ${moves.length ? '<dl>' + moves.map(row).join('') + '</dl>' : ''}
    ${first ? '' : link}`;
}

export function openGuide(ui, report = ui.g.report, entryId) {
  if (document.getElementById('field-guide')) return;
  const g = ui.g, paused = g.paused, trigger = document.activeElement?.id;
  const entries = guideEntries(g, report);
  // Only Pause gets a live view. Reports, including the current attempt,
  // always retain their own source and trait.
  if (ui.tab === 'menu' && !document.getElementById('panel').hidden && !document.getElementById('combat-report').open &&
      report === g.report && report?.result === 'live') {
    markNearby(entries, g, foe => {
      ui.at(foe.x, foe.m.h * .5, foe.z);
      return ui.px >= 0 && ui.px <= innerWidth && ui.py >= 0 && ui.py <= innerHeight;
    });
  }
  const lead = entries.find(e => e.id === entryId) || guideLead(entries, report);
  const dialog = document.createElement('dialog');
  dialog.id = 'field-guide';
  dialog.setAttribute('aria-labelledby', 'guide-title');
  const groups = Object.keys(sections).filter(k => k === 'court' || filterGuide(entries, k, '').length);
  const options = keys => keys.map(k => `<option value="${k}">${sections[k]}</option>`).join('');
  const extras = options(groups.filter(practiceSection));
  dialog.innerHTML = `<div class="report-top">${glyph('bestiary')}<h2 id="guide-title">Field guide</h2>
      <small role="status" id="guide-count"></small>
      <button id="guide-close" aria-label="Close field guide" autofocus></button>
    </div>
    <div class="guide-body">
      <div class="guide-index">
        <div class="guide-tools">
          <input id="guide-search" type="search" placeholder="Search foes or attacks" aria-label="Search foes, traits, attacks and counters"
            aria-keyshortcuts="/" title="Press / to search" maxlength="80" spellcheck="false" autocomplete="off" enterkeyhint="search">
          <select id="guide-group" aria-label="Field guide section">
            ${options(groups.filter(k => !practiceSection(k)))}
            ${extras ? `<optgroup label="Practice only">${extras}</optgroup>` : ''}
          </select>
        </div>
        <div id="guide-list" role="group" aria-label="Field guide entries" class="scroll"></div>
      </div>
      <div class="guide-reader">
        <article id="guide-page" tabindex="0" aria-labelledby="guide-name" class="scroll"></article>
        <nav aria-label="Browse field guide">
          <button class="quiet" id="guide-index">Index</button>
          <button class="quiet" id="guide-prev" aria-label="Previous entry">‹</button>
          <span id="guide-position" role="status"></span>
          <button class="quiet" id="guide-next" aria-label="Next entry">›</button>
        </nav>
      </div>
    </div>`;
  document.body.append(dialog);
  const $ = id => document.getElementById('guide-' + id);
  const search = $('search'), group = $('group'), list = $('list'), article = $('page');
  let shown, selected, lastFocus, origin;
  const view = entry => (origin?.target === entry && origin.preview) || entry;
  const detail = e => {
    if (e.last) return e.last;
    if (!search.value && e.nearby) {
      if (e.nearby.trait) return e.nearby.trait.name + ' champion';
      if (group.value !== 'nearby') return sections.nearby;
    }
    return (!search.value && e.type) || orderedMoves(e, search.value)[0].name;
  };

  function reveal() {
    if (list.offsetWidth) list.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' });
  }
  function select(i) {
    selected = shown[i];
    if (origin && origin.target !== selected) {
      if (origin.preview) list.children[shown.indexOf(origin.target)].querySelector('small').textContent = detail(origin.target);
      origin = null;
    }
    for (const button of list.children) {
      const active = button === list.children[i];
      button.tabIndex = active ? 0 : -1;
      button.setAttribute('aria-pressed', active);
    }
    const reading = article.contains(document.activeElement);
    article.classList.toggle('guide-champions', selected.group === 'champions');
    article.innerHTML = page(view(selected), search.value);
    if (reading && document.activeElement !== article) article.focus({ preventScroll: true });
    article.scrollTop = 0;
    $('position').textContent = (i + 1) + ' / ' + shown.length;
    $('position').setAttribute('aria-label', selected.name + ', ' + (i + 1) + ' of ' + shown.length);
    reveal();
  }
  function read(i) {
    select(i);
    dialog.classList.add('reading');
    if (!list.offsetWidth) article.focus({ preventScroll: true });
  }
  function turn(step) {
    if (shown.length > 1) select((shown.indexOf(selected) + step + shown.length) % shown.length);
  }
  function draw(start) {
    shown = filterGuide(entries, group.value, search.value);
    $('count').textContent = shown.length + (shown.length === 1 ? ' entry' : ' entries');
    $('prev').disabled = $('next').disabled = shown.length < 2;
    dialog.classList.toggle('empty', !shown.length);
    list.scrollTop = 0;
    if (!shown.length) {
      const first = group.value === 'court' && !entries.some(e => e.group === 'court');
      list.innerHTML = `<p>${first ? 'Meet a boss to add its portrait and attacks.' : 'No matching entries.'}</p>
        <button class="quiet" id="guide-reset">Show all</button>`;
      $('reset').onclick = () => {
        search.value = '';
        group.value = 'all';
        draw();
        list.children[0].focus({ preventScroll: true });
      };
      article.replaceChildren();
      return;
    }
    list.innerHTML = shown.map((e, i) => {
      return `<button data-guide="${i}" aria-controls="guide-page">
        ${picture(e, true)}<span>${e.name.split(', ')[0]}<small>${detail(view(e))}</small></span>
      </button>`;
    }).join('');
    select(Math.max(0, shown.indexOf(start)));
  }
  list.onclick = e => {
    const button = e.target.closest('[data-guide]');
    if (button) read(+button.dataset.guide);
  };
  // Following a trait from a filtered creature page should not lose the
  // player's place. The reciprocal link restores the original filter.
  article.onclick = e => {
    const id = e.target.closest('[data-guide-related]')?.dataset.guideRelated;
    if (!id) return;
    const target = entries.find(entry => entry.id === id);
    if (!target) return;
    if (origin?.from === target) {
      search.value = origin.query;
      group.value = origin.group;
      origin = null;
    } else {
      origin = { from: selected, target, query: search.value, group: group.value };
      // A creature link is about that species, even if another champion
      // landed the last hit in this attempt.
      if (id === 'champions' && target.source?.id !== selected.id) {
        origin.preview = { ...championPage(), source: selected };
        const nearby = origin.preview.moves.find(m => m.trait && m.move === selected.nearby?.trait?.id);
        if (nearby) nearby.featured = true;
      }
      search.value = '';
      group.value = 'all';
    }
    dialog.classList.add('reading');
    draw(target);
    article.focus({ preventScroll: true });
  };
  $('index').onclick = () => {
    dialog.classList.remove('reading');
    reveal();
    list.children[shown.indexOf(selected)].focus({ preventScroll: true });
  };
  $('prev').onclick = () => turn(-1);
  $('next').onclick = () => turn(1);
  $('close').onclick = () => dialog.close();
  search.oninput = group.onchange = event => {
    origin = null;
    dialog.classList.remove('reading');
    draw();
    if (document.activeElement === document.body) event.target.focus({ preventScroll: true });
  };
  // A phone switches between the index and the page. Remember which side
  // the reader was using when a split view becomes a single column.
  dialog.addEventListener('focusin', event => {
    lastFocus = event.target;
    if (lastFocus === search || lastFocus === group) dialog.classList.remove('reading');
    if (lastFocus.closest('.guide-reader')) dialog.classList.add('reading');
  });
  dialog.onkeydown = e => {
    if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key;
    if (key === '/' && e.target !== search) {
      e.preventDefault();
      dialog.classList.remove('reading');
      search.focus({ preventScroll: true });
      search.select();
    } else if (e.target === search) {
      if (key === 'Escape' && search.value) {
        e.preventDefault();
        search.value = '';
        draw();
      } else if (shown.length && (key === 'ArrowDown' || key === 'Enter')) {
        e.preventDefault();
        if (key === 'Enter') read(0);
        else select(0);
        if (list.offsetWidth) list.children[0].focus();
      }
    } else if (e.target.matches('[data-guide]')) {
      const i = shown.indexOf(selected);
      const to = { ArrowUp: i - 1, ArrowDown: i + 1, Home: 0, End: shown.length - 1 }[key];
      if (to == null) return;
      e.preventDefault();
      if (shown[to]) {
        select(to);
        list.children[to].focus({ preventScroll: true });
      }
    } else if (e.target.closest('.guide-reader') && (key === 'ArrowLeft' || key === 'ArrowRight')) {
      e.preventDefault();
      turn(key === 'ArrowLeft' ? -1 : 1);
    }
  };
  const resize = new ResizeObserver(() => {
    if (!dialog.open) return;
    const active = document.activeElement;
    if (lastFocus && !lastFocus.offsetWidth && (active === document.body || active === lastFocus)) {
      const visible = article.offsetWidth ? article : list.querySelector('[aria-pressed="true"]') || search;
      visible.focus({ preventScroll: true });
    }
    reveal();
  });
  dialog.onclose = () => {
    resize.disconnect();
    dialog.remove();
    g.paused = paused;
    // The panel under the guide may have been rebuilt after a rotation.
    const target = trigger && document.getElementById(trigger);
    if (target && document.activeElement === document.body) target.focus({ preventScroll: true });
    if (target && document.activeElement === target) target.scrollIntoView({ block: 'nearest' });
  };
  draw(lead);
  if (lead) dialog.classList.add('reading');
  ui.drop();
  g.paused = true;
  dialog.showModal();
  resize.observe(list);
  resize.observe(article);
  reveal();
  sfx('page');
}
