// A lab chart is a nested edit. Even the parent draft stays untouched
// until its owner accepts a connected purchase order.
import * as D from './data.js';
import { pathId, pathOf } from './paths.js';
import { seal } from './path_art.js';
import { purchaseOrder, suggestedRoute } from './star_guides.js';
import { starPanel } from './star_panel.js';
import { openSheet } from './stat_panel.js';
import { sfx } from './audio.js';
import { inLabBook } from './lab_model.js';

export function labStarDraft(hero, restoreHero) {
  const s = structuredClone(hero);
  const order = purchaseOrder(s.talents || {});
  if (!order || !Number.isInteger(s.lvl) || s.lvl < 1 || s.lvl > D.LEVEL_HORIZON)
    throw new RangeError('Expected a connected chart and a valid sandbox level.');
  const stars = order.slice(0, s.lvl);
  s.talents = Object.fromEntries(['root', ...stars].map(id => [id, 1]));
  s.pts = s.lvl - stars.length;
  // The parent owns gear and the chosen discipline. Plans, history and
  // the contents of a character's bag have no bearing on this preview.
  delete s.starPlans;
  s.bag = [];
  s.parcel = [];
  const g = {
    s, threat: hero.threat ?? 0, labScale: hero.labScale, draftName: pathOf(s).name, planning: true,
    canChart: k => D.canChartStar(s, k),
    applyStarPlan(plan, undo) {
      return !!plan && (undo ? plan.undo(s) : plan.apply(s));
    },
  };
  // The normal HUD keeps ticking behind a dialog. Switch its shared
  // books only for the duration of a synchronous render or interaction.
  const read = fn => inLabBook(s, restoreHero, fn);
  return {
    g, read,
    suggest: () => read(() => D.guidePlan(s, suggestedRoute(pathId(s)))),
    order: () => purchaseOrder(s.talents),
  };
}

const children = 'dialog:is(#star-guide,#star-exchange,#star-review,#stat-sheet)';

export function editLabStars(hero, restoreHero, done) {
  if (document.getElementById('lab-stars')) return;
  const draft = labStarDraft(hero, restoreHero), { g } = draft, { s } = g;
  const dialogs = () => [...document.querySelectorAll(children)];
  const ours = new WeakSet();
  const opener = document.activeElement;
  const parent = opener?.closest('dialog[open]') || [...document.querySelectorAll('dialog[open]')].at(-1);
  const box = document.createElement('dialog');
  box.id = 'lab-stars';
  box.setAttribute('aria-labelledby', 'lab-stars-title');
  box.innerHTML = `<header class="lab-sky-top">
      <div class="lab-sky-name">${seal(pathId(s))}
        <div><small>Star chart · Level ${s.lvl}</small><h2 id="lab-stars-title">${pathOf(s).name}</h2></div>
      </div>
      <div id="lab-star-count" role="status" aria-live="polite"></div>
      <div class="lab-sky-buttons">
        <button type="button" class="quiet" id="lab-star-stats" aria-haspopup="dialog">Stats</button>
        <button type="button" class="quiet" id="lab-star-cancel">Cancel</button>
        <button type="button" class="main" id="lab-star-apply">Apply stars</button>
      </div>
    </header>
    <div class="v-stars"></div>`;
  const $ = sel => box.querySelector(sel);
  const body = $('.v-stars');
  const ui = {
    g, tab: 'stars', star: 'root', i: { touch: matchMedia('(pointer: coarse)').matches },
    render, toast: message => { $('#lab-star-count').textContent = message; },
  };
  const events = new AbortController();
  // A scene transition can remove a dialog without firing its close event.
  const removed = new MutationObserver(() => {
    if (!box.isConnected || (parent && !parent.isConnected)) close();
  });
  const resize = new ResizeObserver(() => {
    if (!closed && geometry !== size()) run(render);
  });
  const size = () => body.clientWidth + 'x' + body.clientHeight;
  const owned = () => dialogs().filter(d => ours.has(d));
  const guarded = new WeakSet();
  let geometry, closed = false;

  function close() {
    if (closed) return;
    closed = true;
    events.abort();
    removed.disconnect();
    resize.disconnect();
    try {
      for (const dialog of owned().reverse()) {
        dialog.close();
        dialog.remove();
      }
      if (box.open) box.close();
      box.remove();
    } finally {
      D.selectClass(restoreHero);
    }
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  }

  // The shared chart replaces its action buttons on selection, and opens
  // its own search, review, trade and stat dialogs. Bind just those controls
  // after each change. Pan and pinch use the chart's captured geometry.
  function bind(root) {
    const controls = root.querySelectorAll('button, input, select, #chart, #star-guide-results, #trade-choices');
    for (const el of controls) for (const event of ['onclick','onchange','oninput','onkeydown']) {
      const fn = el[event];
      if (!fn || guarded.has(fn)) continue;
      const handle = e => run(() => fn.call(el, e));
      guarded.add(handle);
      el[event] = handle;
    }
  }
  function run(fn) {
    if (closed) return;
    const before = dialogs();
    try {
      let result;
      try { result = draft.read(fn); }
      finally {
        for (const dialog of dialogs()) if (!before.includes(dialog)) ours.add(dialog);
      }
      bind(body);
      for (const dialog of owned()) bind(dialog);
      return result;
    } catch (e) {
      close();
      throw e;
    }
  }

  function render() {
    const focus = body.contains(document.activeElement);
    const used = s.lvl - s.pts;
    geometry = size();
    $('#lab-star-count').innerHTML = `<div><strong>${used} / ${s.lvl}</strong><span>${s.pts} free</span></div>
      <meter min="0" max="${s.lvl}" value="${used}" aria-label="Stars charted"></meter>`;
    const { commit } = starPanel(ui, body);
    // The parent lab owns the path. Use the chart's path badge position
    // for a suggestion that only fills free points and can be undone.
    $('.path-open').remove();
    const suggest = document.createElement('button');
    suggest.id = 'lab-star-suggest';
    suggest.className = 'quiet';
    suggest.disabled = !s.pts;
    suggest.textContent = 'Suggest stars';
    suggest.title = s.pts ? 'Fill free points along the suggested route' : 'Refund stars to make room for suggestions';
    suggest.onclick = () => commit(draft.suggest());
    $('.sky').append(suggest);
    if (focus) $('#chart .sel')?.focus({ preventScroll: true });
  }

  const apply = g.applyStarPlan;
  g.applyStarPlan = (plan, undo) => {
    if (!apply(plan, undo)) return false;
    sfx((undo ? plan.removed : plan.gained).length ? 'star' : 'refundstars');
    return true;
  };
  $('#lab-star-stats').onclick = () => run(() => openSheet(g));
  $('#lab-star-cancel').onclick = close;
  $('#lab-star-apply').onclick = () => {
    if (closed || !box.open || !box.isConnected) return;
    const stars = draft.order();
    close();
    done(stars);
  };
  box.addEventListener('cancel', e => { e.preventDefault(); close(); });
  box.addEventListener('close', close);
  parent?.addEventListener('close', close, { signal: events.signal });
  // The campaign panel can still contain a hidden copy of the chart.
  // Native chart shortcuts look up #chart to restore keyboard focus.
  document.body.prepend(box);
  try {
    box.showModal();
    run(render);
    removed.observe(document.body, { childList: true });
    resize.observe(body);
    $('#chart .sel').focus({ preventScroll: true });
  } catch (e) {
    close();
    throw e;
  }
}
