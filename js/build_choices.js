// The same panels as the hero's chart and skill book, operating on a draft.
// Nothing here touches live health, skill timers, points or equipped items.
import { draftSection } from './build_sections.js';
import { canChartStar, TALENTS } from './stars.js';
import { statsOf } from './items.js';
import { starPanel } from './star_panel.js';
import { skillPanel } from './skill_panel.js';
import { openSheet } from './stat_panel.js';
import { glyph } from './icons.js';
import { sfx } from './audio.js';
import { pathId, pathOf, savedPath } from './paths.js';
import { savedBar, sameBar, positionOf } from './action_bar.js';
import { keyText } from './controls.js';

function edits(build, draft, stars) {
  if (stars) {
    const before = new Set(build.stars);
    const added = Object.keys(draft.talents).filter(k => k !== 'root' && !before.has(k)).length;
    const lost = build.stars.filter(k => !draft.talents[k]).length;
    const path = pathId(draft, build) !== pathId(draft) && pathOf(draft).name;
    return [path, added && added + ' charted', lost && lost + ' refunded'].filter(Boolean).join(' · ');
  }
  const before = build.socket, after = draft.socket;
  const gem = before?.id !== after?.id || before?.skill !== after?.skill || before?.eclipse !== after?.eclipse;
  const keys = new Set([...Object.keys(build.mods), ...Object.keys(draft.mods)]);
  const count = [...keys].filter(id => (draft.mods[id] || null) !== (build.mods[id] || null)).length;
  return [count && count + (count === 1 ? ' form changed' : ' forms changed'), !sameBar(build, draft) && 'Bar rearranged', gem && 'Fragment changed'].filter(Boolean).join(' · ');
}

export function editBuildChoices(ui, build, part, done) {
  if (document.getElementById('build-choices')) return;
  const game = ui.g, hero = game.s, stars = part === 'stars';
  const session = draftSection(hero, game.conquest, build, part);
  if (session.reason) return ui.toast(session.reason);
  const { draft } = session;
  const original = { job: draft.job, ...savedBar(draft), gear: draft.gear, talents: { ...draft.talents }, ...savedPath(draft), mods: { ...draft.mods },
    socket: draft.socket && { ...draft.socket } };
  const dialog = document.createElement('dialog');
  dialog.id = 'build-choices';
  dialog.setAttribute('aria-labelledby', 'choice-title');
  dialog.innerHTML = `<div class="report-top">
      ${glyph(stars ? 'stars' : 'arts')}
      <h2 id="choice-title"><small>Edit ${part}</small><span title="${build.name}">${build.name}</span></h2>
      <div id="choice-extra"></div>
      <button id="choice-close" class="build-dismiss" aria-label="Close editor"></button>
    </div>
    <div id="choice-page" class="${stars ? 'v-stars' : 'v-arts'}"></div>
    <div class="draft-footer">
      <span id="choice-status" role="status"></span>
      <button id="choice-preview" class="quiet">Compare stats</button>
      <button id="choice-cancel" class="quiet">Cancel</button>
      <button id="choice-save" class="main" disabled>Save ${part}</button>
      <button id="choice-discard" hidden>Discard edits</button>
    </div>`;
  document.body.append(dialog);
  const $ = id => dialog.querySelector('#' + id);
  const body = $('choice-page'), extra = $('choice-extra'), cancel = $('choice-cancel');
  const save = $('choice-save'), preview = $('choice-preview'), status = $('choice-status');
  let discard = false, stale = '';

  function footer() {
    const dirty = session.changed();
    status.textContent = stale || (discard ? 'Discard unsaved edits?' :
      [session.note, dirty ? edits(build, draft, stars) : 'Only this saved build will change.'].filter(Boolean).join(' '));
    cancel.textContent = discard ? 'Keep editing' : stale ? 'Close' : 'Cancel';
    save.hidden = discard || !!stale;
    save.disabled = !dirty;
    preview.hidden = discard || !!stale;
    preview.textContent = dirty ? 'Compare stats' : 'View stats';
    $('choice-discard').hidden = !discard;
    body.inert = extra.inert = discard || !!stale;
    dialog.classList.toggle('discard', discard || !!stale);
  }
  const model = {
    s: draft, st: statsOf(draft.gear, draft.talents, draft.lvl, draft), conquest: game.conquest,
    dev: game.dev, draftName: build.name, threat: game.threat,
    canChart: k => canChartStar(draft, k),
    applyStarPlan(plan, undo) {
      if (discard || stale || !plan || !(undo ? plan.undo(draft) : plan.apply(draft))) return false;
      sfx((undo ? plan.removed : plan.gained).length ? 'star' : 'refundstars');
      return true;
    },
  };
  const book = {
    g: model, tab: stars ? 'stars' : 'arts', i: ui.i, shortcut: id => keyText(ui.controls.keys[positionOf(draft, id)][0]),
    star: build.stars.find(k => TALENTS[k].key || TALENTS[k].crown), skill: build.socket?.skill,
    toast: text => { status.textContent = text; },
    render() {
      if (stars) {
        extra.textContent = draft.pts + ' to chart';
        starPanel(book, body);
      } else skillPanel(book, { body, purse: extra, draft: true });
      footer();
    },
    keep() {
      // Rebuilding a skill panel must not send the player back up the book.
      const key = document.activeElement.dataset.k;
      const top = body.querySelector('.book').scrollTop;
      const pick = body.querySelector('.pick').scrollTop;
      book.render();
      body.querySelector('.book').scrollTop = top;
      body.querySelector('.pick').scrollTop = pick;
      if (key) body.querySelector(`[data-k="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
    },
  };
  preview.onclick = () => openSheet(model, session.changed() ? { preset: {
    original, name: build.name, change: draft,
  } } : {});
  function close() {
    if (!session.changed() || stale) return dialog.close();
    discard = !discard;
    footer();
    cancel.focus({ preventScroll: true });
  }
  cancel.onclick = $('choice-close').onclick = close;
  $('choice-discard').onclick = () => dialog.close();
  dialog.oncancel = e => { e.preventDefault(); close(); };
  save.onclick = () => {
    if (discard || stale || !session.changed()) return;
    const result = session.save(game.s, game.conquest);
    if (result.reason) {
      stale = result.reason;
      footer();
      cancel.focus();
      return;
    }
    dialog.close();
    done(build.name + ' · ' + (stars ? 'Stars' : 'Skills and fragment') + ' saved');
  };
  dialog.showModal();
  book.render();
  const resize = stars && new ResizeObserver(() => {
    if (!dialog.open || discard || stale) return;
    const box = $('chart');
    if (box.clientWidth === width && box.clientHeight === height) return;
    const focused = box.contains(document.activeElement);
    book.render();
    width = $('chart').clientWidth;
    height = $('chart').clientHeight;
    if (focused) body.querySelector('#chart .sel')?.focus({ preventScroll: true });
  });
  let width = $('chart')?.clientWidth, height = $('chart')?.clientHeight;
  if (resize) resize.observe(body);
  dialog.onclose = () => {
    if (resize) resize.disconnect();
    dialog.remove();
  };
}
