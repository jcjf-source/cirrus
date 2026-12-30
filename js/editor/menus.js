import { btn, esc, fileMenu } from './shell.js';
import { icon } from './icons.js';
import { blank, byId, middle, reference, roomAt, marker, span, uid, waxworks } from './plan.js';
import { attach, decode, download, exportPlan, fileStem, openFile } from './storage.js';
import { imageOf } from './properties.js';
import { paint, scaleLength } from './drawing.js';
import { extent, frame } from './viewport.js';
import { audit } from './survey.js';
import { round } from './geometry.js';
import { brief, freeName, levelOf, levels, projects, settled } from './projects.js';

const $ = key => document.getElementById(key);
const el = sel => document.querySelector(sel);
const close = btn('close', 'x', '', 'Close');
const cancel = btn('close', '', 'Cancel', null, 'outlined');
function modal(app, title, body, buttons = '', klass = '') {
  const d = app.modal;
  d.className = klass;
  d.innerHTML = `<header><h2 id="modal-title">${esc(title)}</h2>${close}</header>
    <div class="content">${body}</div><p class="dialog-error" hidden></p>${buttons ? '<footer>' + buttons + '</footer>' : ''}`;
  d.setAttribute('aria-labelledby', 'modal-title');
  if (!d.open) d.showModal();
  const input = d.querySelector('[autofocus]');
  if (input) {
    input.focus();
    input.select?.();
  }
}
function error(app, err) {
  const line = el('.dialog-error');
  if (app.modal.open && line) {
    line.textContent = err.message;
    line.hidden = false;
  } else app.toast(err.message, 5500);
}
export function hideMenu(app) {
  app.popover = null;
  $('popover').hidden = true;
  $('project-menu').setAttribute('aria-expanded', 'false');
}
function popover(app, key, html, x, y) {
  if (app.popover === key) {
    hideMenu(app);
    return;
  }
  hideMenu(app);
  const b = $('popover');
  b.innerHTML = html;
  b.hidden = false;
  app.popover = key;
  if (x === undefined) {
    const rect = el('[data-act="' + key + '"]').getBoundingClientRect();
    x = rect.left;
    y = rect.bottom + 9;
  }
  b.style.left = Math.max(7, Math.min(x, innerWidth - b.offsetWidth - 8)) + 'px';
  b.style.top = Math.max(7, Math.min(y, innerHeight - b.offsetHeight - 8)) + 'px';
  if (key === 'file') $('project-menu').setAttribute('aria-expanded', 'true');
}
export function context(app, p, x, y, at) {
  app.contextPoint = at;
  const list = `${btn('playPoint', 'play', 'Playtest from here')}${btn('startPoint', 'start', 'Move start here')}
    ${btn('notePoint', 'note', 'Add note')}<hr>`;
  popover(
    app,
    'context',
    list +
      (p
        ? btn('focus', 'target', 'Focus selection') +
          btn('duplicate', 'copy', 'Duplicate') +
          btn('delete', 'trash', 'Delete', null, 'danger')
        : btn('fit', 'fit', 'Fit level') + (app.clipboard ? btn('paste', 'copy', 'Paste') : '')),
    x,
    y,
  );
}

function projectDialog(app, kind) {
  const rename = kind === 'rename',
    fresh = kind === 'new';
  const site = fresh ? '' : levelOf({ site: app.doc.site, file: app.file?.name })?.site;
  const name = rename ? app.doc.name : fresh ? 'Untitled level' : app.doc.name.slice(0, 70) + ' copy';
  const cards = `<div class="tiles">
    <label class="tile"><input name="starter" type="radio" value="empty" checked><figure>${icon('room', 35)}</figure><span>Blank canvas</span></label>
    <label class="tile"><input name="starter" type="radio" value="waxworks"><img src="art/editor/receiving-hall.jpg" alt=""><span>Waxworks template</span></label>
  </div>`;
  modal(
    app,
    rename ? 'Rename or move level' : fresh ? 'New level' : 'Save a copy',
    `<label class="field"><span>Level name</span><input autofocus id="level-name" maxlength="80" value="${esc(name)}"></label>` +
      siteField(app, site) +
      (fresh ? cards : '') +
      (rename
        ? ''
        : app.folder.ready
          ? '<p>A level of a realm is saved in the plans folder. Any other stays in this browser.</p>'
          : app.temporary
          ? '<p>This browser can only keep plans until you close this tab. Use Export to keep your work.</p>'
          : '<p>Your current project stays in this browser. Use Export to keep a portable copy.</p>'),
    cancel + btn('confirmProject', '', rename ? 'Save' : fresh ? 'Create level' : 'Save a copy', null, 'primary'),
  );
  app.projectMode = kind;
  $('level-name').onkeydown = e => {
    if (e.key === 'Enter' && !e.isComposing) app.action('confirmProject');
  };
  $('level-site').onchange = e => {
    const field = $('level-name'),
      level = levels.get(e.target.value);
    if (level && fresh && (field.value === 'Untitled level' || [...levels.values()].some(l => l.name === field.value))) field.value = level.name;
  };
  for (const r of app.modal.querySelectorAll('[name=starter]'))
    r.onchange = () => {
      const field = $('level-name');
      if (['Untitled level', 'The Waxworks'].includes(field.value))
        field.value = r.value === 'waxworks' ? 'The Waxworks' : 'Untitled level';
    };
}

async function preserve(app) {
  if (app.saved !== app.revision && !(await app.save()))
    throw Error('The current plan could not be saved. Export it before switching projects.');
  // What cannot reach its file now waits in the browser until that level is opened again
  await app.writeFile(false).catch(() => {});
}
async function confirmProject(app) {
  const name = $('level-name').value.trim(),
    site = $('level-site').value || undefined;
  if (!name) throw Error('Give the level a name.');
  if (app.projectMode === 'rename') {
    const file = app.file ? null : await place(app, { ...app.doc, name, site });
    if (app.file && !settled(app.file.name, site)) await relocate(app, site);
    const before = app.begin(),
      old = app.key;
    Object.assign(app.doc, { name, site });
    if (file) app.file = { ...file, saved: -1, replaces: old };
    app.finish(before, true);
  } else {
    const mode = app.projectMode,
      template = el('[name=starter]:checked')?.value;
    await preserve(app);
    const doc = mode === 'copyProject' ? structuredClone(app.doc) : template === 'waxworks' ? waxworks() : blank();
    doc.id = uid();
    doc.name = name;
    doc.site = site;
    if (site && mode === 'new') doc.notes = [brief(levels.get(site)), doc.notes].filter(Boolean).join('\n');
    const file = await place(app, doc, mode === 'copyProject' && !!app.file);
    app.open(decode(doc), mode === 'copyProject' ? { view: app.view, ids: [...app.ids] } : null, template === 'waxworks', file);
  }
  app.modal.close();
}
const when = time => new Date(time).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const count = (n, one) => n + ' ' + one + (n === 1 ? '' : 's');
async function shelf(app) {
  // The folder may have been started, stopped or filled since last time
  const files = await app.folder.list().catch(() => null);
  const kept = app.store ? await app.store.list() : [];
  app.shelf = {
    files,
    // Copies of files are only worth showing when the folder is out of reach
    kept: files ? kept.filter(r => !r.file) : kept,
    pending: new Set(kept.filter(r => r.pending).map(r => r.file)),
  };
  const open = levelOf({ site: app.doc.site, file: app.file?.name });
  app.shelfTab ??= open?.realmId ?? (app.file ? 'other' : projects[0].id);
  drawShelf(app);
}
function drawShelf(app) {
  const { files, kept, pending } = app.shelf;
  const row = (r, inFile, lead) => {
    const key = inFile ? 'plans/' + r.file : r.id,
      current = key === app.key;
    const facts = r.broken
      ? 'This file cannot be read'
      : [current && 'Open now', count(r.rooms, 'room'), r.by, when(r.modified), !inFile && (r.temporary ? 'Tab only' : r.file ? 'Copy in this browser' : 'In this browser only'), pending.has(r.file) && 'Unsaved changes']
          .filter(Boolean)
          .join(' · ');
    return `<div class="shelf-row"><button ${inFile ? 'data-file' : 'data-project'}="${esc(inFile ? r.file : r.id)}" class="${current ? 'current' : ''}"${r.broken ? ' disabled' : ''}>
      ${lead ?? icon('file')}<em>${lead ? '' : `<strong>${esc(r.name)}</strong>`}<small>${esc(facts)}</small></em></button>
      ${inFile || r.file || current ? '' : `<button data-forget="${esc(r.id)}" title="Delete from this browser" aria-label="Delete ${esc(r.name)}">${icon('trash')}</button>`}</div>`;
  };
  const plans = new Map(),
    other = [];
  for (const [r, inFile] of [...(files ?? []).map(r => [r, true]), ...kept.map(r => [r, false])]) {
    const level = levelOf(r);
    if (level) plans.set(level.site, [...(plans.get(level.site) ?? []), [r, inFile]]);
    else other.push([r, inFile]);
  }
  const tabs = projects.map(p => ({ id: p.id, name: p.name, number: p.number, note: `${p.levels.filter(l => plans.has(l.site)).length} / ${p.levels.length}` }));
  if (other.length) tabs.push({ id: 'other', name: 'Other plans', number: '', note: String(other.length) });
  const tab = tabs.find(p => p.id === app.shelfTab) ?? tabs[0],
    realm = projects.find(p => p.id === tab.id);
  const rows = realm
    ? realm.levels.map(l => {
        const lead = `<i>${l.number}</i><span>${esc(l.name)}<small>${esc(l.kind)}${l.boss ? ' · ' + esc(l.boss) : ''}</small></span>`;
        const found = plans.get(l.site);
        if (!found) return `<div class="shelf-row"><button data-begin="${l.site}" class="bare">${lead}<em><small>${icon('plus', 14)}Start drawing</small></em></button></div>`;
        if (found.length === 1) return row(...found[0], lead);
        return `<div class="shelf-row"><div class="shelf-level">${lead}<em><small>${count(found.length, 'plan')}</small></em></div></div><div class="shelf-many">${found.map(f => row(...f)).join('')}</div>`;
      })
    : other.map(f => row(...f));
  modal(
    app,
    'Open',
    `<nav class="shelf-tabs" aria-label="Realms">${tabs
      .map(p => `<button data-shelf="${p.id}" ${p === tab ? 'class="current" aria-current="true" autofocus' : ''}><i>${p.number}</i><span>${esc(p.name)}</span><small>${p.note}</small></button>`)
      .join('')}</nav>
    <section class="shelf-levels"><h3>${esc(tab.name)}</h3>
    ${files ? '' : '<p class="warn">The plans folder is not connected, so only levels kept in this browser are listed. Close the window that runs the editor, then start it again with <strong>npm run editor</strong>.</p>'}${rows.join('')}</section>`,
    btn('import', 'import', 'Import plan', null, 'outlined') + btn('new', 'plus', 'New level', null, 'primary'),
    'shelf',
  );
  el('.shelf-tabs .current').scrollIntoView({ block: 'nearest', inline: 'center' });
}
const siteField = (app, value) => `<label class="field"><span>Realm and level</span><select id="level-site">
  <option value="">Not part of a realm</option>${projects
    .map(p => `<optgroup label="${p.number}. ${esc(p.name)}">${p.levels.map(l => `<option value="${l.site}"${l.site === value ? ' selected' : ''}>${l.number}. ${esc(l.name)}${l.boss ? ' · ' + esc(l.boss) : ''}</option>`).join('')}</optgroup>`)
    .join('')}</select></label>`;
// Where a plan is saved: levels of a realm go in the plans folder when it is there, others stay in the browser.
async function place(app, doc, inFolder = false) {
  if (!app.folder.ready || !(doc.site || inFolder)) return null;
  const files = await app.folder.list();
  return { name: freeName(levels.get(doc.site)?.file ?? fileStem(doc), files.map(f => f.file)), stamp: null };
}
// Takes the file of the open plan to the folder of its realm
async function relocate(app, site) {
  if (!(await app.writeFile(false))) throw Error('This level has been changed elsewhere. Save it first.');
  const { file } = app,
    old = app.key,
    next = await place(app, { site });
  if (file.stamp) {
    const { conflict } = await app.folder.move(file.name, next.name, file.stamp);
    if (conflict) throw Error('This level has just been changed elsewhere. Close this and try again.');
  }
  file.name = next.name;
  file.replaces = old;
}
async function begin(app, site) {
  const level = levels.get(site),
    doc = blank(level.name);
  Object.assign(doc, { site, notes: brief(level) });
  const file = await place(app, doc);
  app.open(doc, null, false, file);
}

// Two people changed the same level. Neither version goes without a decision.
export function clash(app) {
  const theirs = app.file.conflict.doc;
  modal(
    app,
    'This level has changed',
    `<p>Somebody saved another version of <strong>${esc(app.doc.name)}</strong> in the plans folder while you were changing it here.</p>
     <p><strong>Keep both</strong> saves yours as a separate plan of the same level. The other two choices give up one version.</p>`,
    (theirs ? btn('clashTheirs', '', 'Use theirs', 'Give up my changes', 'outlined') : '') +
      btn('clashMine', '', 'Use mine', 'Replace their version', 'outlined') +
      btn('clashBoth', 'copy', 'Keep both', null, 'primary'),
  );
}
async function settle(app, choice) {
  const { file } = app,
    { conflict } = file;
  if (choice === 'clashTheirs') app.open(decode(conflict.doc), app.record(), false, { name: file.name, stamp: conflict.stamp, clean: true });
  else {
    if (choice === 'clashBoth') {
      const doc = { ...app.doc, id: uid(), site: levelOf({ site: app.doc.site, file: file.name })?.site };
      const next = await place(app, doc, true);
      doc.name = doc.name.slice(0, 70) + ' (mine)';
      const { view, ids, grid, snap } = app.record();
      await app.store?.remove(app.key).catch(() => {}); // what was waiting to be saved moves to the new file
      app.open(decode(doc), { view, ids, grid, snap }, false, next);
    } else Object.assign(file, { stamp: conflict.stamp, conflict: null });
    if (!(await app.writeFile(false))) return clash(app);
    app.toast(`Saved to plans/${app.file.name}.cirrus.json`);
  }
  app.modal.close();
}

function gallery(app) {
  const item = app.selected,
    local = app.file?.art ?? [];
  const localCards = local
    .map((r, i) => {
      const attached = item?.refs.some(q => q.file === r.file);
      return `<button type="button" class="tile" data-folder-study="${i}">
      <img src="${r.src}" alt=""><span>${esc(r.name)}${attached ? icon('check', 16) : ''}</span>
    </button>`;
    })
    .join('');
  const cards = Object.entries(reference)
    .map(([id, r]) => {
      const attached = item?.refs.some(q => q.builtin === id);
      return `<button type="button" class="tile" data-study="${id}">
      <img src="${r.src}" alt=""><span>${esc(r.name)}${attached ? icon('check', 16) : ''}</span>
    </button>`;
    })
    .join('');
  const intro = `<p>${item ? 'Open a study to link it to <strong>' + esc(item.name) + '</strong>.' : 'Open a study to see it at full size. Select a room or object to link a study.'}</p>`;
  const body = local.length
    ? `${intro}<h3>This level’s folder</h3><div class="studies">${localCards}</div><h3>Waxworks art</h3><div class="studies">${cards}</div>`
    : `${intro}<div class="studies">${cards}</div>`;
  modal(app, local.length ? 'Concept & reference art' : 'Waxworks art', body, '', 'gallery');
}
function lightbox(app, r, opts = {}) {
  const item = app.selected,
    id = typeof opts === 'string' ? opts : opts.builtin,
    folderIndex = typeof opts === 'object' ? opts.folder : undefined,
    local = app.file?.art ?? [];
  const attached = id ? item?.refs.some(q => q.builtin === id) : r.file ? item?.refs.some(q => q.file === r.file) : false;
  const back = btn('gallery', 'left', local.length ? 'All art' : 'Waxworks art', null, 'outlined');
  const prev = folderIndex > 0 ? `<button type="button" class="outlined" data-folder-art="${folderIndex - 1}">${icon('left', 15)}Previous</button>` : '';
  const next = folderIndex != null && folderIndex < local.length - 1 ? `<button type="button" class="outlined" data-folder-art="${folderIndex + 1}">Next${icon('right', 15)}</button>` : '';
  const add = item && !attached
    ? id
      ? `<button class="primary" data-attach="${id}">${icon('plus')}Attach to selection</button>`
      : r.file
        ? `<button class="primary" data-attach-file="${esc(r.file)}">${icon('plus')}Link to selection</button>`
        : ''
    : '';
  const foot = (id || opts.fromGallery ? back : '') + prev + next + add;
  modal(app, r.name, '', foot, 'lightbox');
  const image = new Image();
  image.alt = r.name;
  image.src = r.src;
  el('dialog .content').replaceWith(image);
}

function report(app) {
  const s = app.report,
    fmt = v => (Number.isFinite(v) ? round(v, 10) + ' m' : 'No route');
  const issues = s.issues.concat(s.access ?? audit(s));
  const current = v => (!s.floor.cells.length ? '—' : fmt(v));
  modal(
    app,
    'Level checks',
    `<div class="readout">
    <span>Rooms</span><b>${s.rooms}</b><span>Connections</span><b>${s.floor.roads.length}</b>
    <span>Start to exit</span><b>${current(s.direct)}</b><span>Main route</span><b>${current(s.main)}</b>
    <span>With shortcuts</span><b>${current(s.shortest)}</b></div>
    <p>${s.direct >= span.min && s.direct <= span.max ? `Within the ${span.min}–${span.max} m target.` : `Aim for ${span.min}–${span.max} m end to end.`} Route distances follow connection centres and stair slopes. A separate check samples walkable floor for blocked rooms and markers.</p>
    <hr><h4>${issues.length ? issues.length + ' thing' + (issues.length > 1 ? 's' : '') + ' to check' : 'All sampled rooms and markers are accessible'}</h4>
    ${
      issues.length
        ? issues
            .map(i =>
              i.id
                ? `<button data-zoom="${i.id}" class="issue outlined">${icon('warning')}<span>${esc(s.floor.index.get(i.id).name)}<small>${esc(i.message)}</small></span></button>`
                : `<p>${esc(i.message)}</p>`,
            )
            .join('')
        : '<p>Walk the route in 3D to check tight corners and the space around each enemy pack.</p>'
    }`,
    btn('close', '', 'Back to plan', null, 'outlined') + btn('play', 'play', '3D Playtest', null, 'primary'),
  );
}
function help(app) {
  modal(
    app,
    'Quick guide',
    `<h4>1 &nbsp; Sketch the floor</h4>
    <p>Choose <strong>New</strong> for a blank canvas or edit this copy. Drag with Room, or click corners with Freeform and close at the first point. Touching rooms share floor. Select a room to resize, rotate or edit its corners.</p>
    <h4>2 &nbsp; Connect and furnish</h4>
    <p>Drag a corridor, bridge or stair between two rooms. Aim near their centres to link them. Stairs rise towards the second room. Use walls for partitions, then add doors. Reserve areas for scenery, hazards, objectives and floor inlays, and choose whether each blocks movement.</p>
    <h4>3 &nbsp; Test and share</h4>
    <p>Place Start, Exit and enemy packs. Use <strong>Checks</strong> for measurements and blocked routes. In 3D, drag to orbit and move with WASD. Try Combat to test space against training opponents. A <strong>Wave trigger</strong> brings packs in one wave after another when the player walks into it. <strong>Pin note</strong> marks your position for modelling. Esc returns to your original view.</p>
    <p><strong>Open</strong> lists the realms and the twelve levels of each. Levels of a realm save to the plans folder as you draw, where Claude and other tools can read your notes. Other plans stay in this browser. <strong>Export</strong> downloads a copy of the layout with its notes and images. Your campaign is separate.</p>
    <hr><div class="helpgrid">
    ${[
      ['Pan', 'Space + drag / middle mouse'],
      ['Zoom', 'Wheel / pinch'],
      ['Fit level / focus item', 'F / .'],
      ['Select several', 'Shift-click / drag box'],
      ['Nudge / large nudge', 'Arrows / Shift + arrows'],
      ['Snap / grid', 'X / G'],
      ['Ignore snap or link', 'Hold Alt'],
      ['Square / angle lock', 'Hold Shift'],
      ['Finish / cancel', 'Enter / Esc'],
      ['Duplicate / delete', 'Ctrl D / Delete'],
      ['Copy and paste', 'Ctrl C / Ctrl V'],
      ['Undo and redo', 'Ctrl Z / Ctrl Shift Z'],
      ['Save project', 'Ctrl S'],
      ['More actions', 'Right-click'],
    ]
      .map(([a, b]) => `<span>${a}</span><kbd>${b}</kbd>`)
      .join('')}
    </div>`,
    btn('close', 'check', 'Got it', null, 'primary'),
  );
}

// The whole drawing with its title, scale and lengths. tools/plan.mjs draws its picture with this too.
export function mapSheet(app) {
  const c = document.createElement('canvas');
  const b = extent(app.doc.items, byId(app.doc));
  const long = Math.max(b.w, b.h, 1);
  const v = { w: Math.round(1400 * Math.max(0.55, b.w / long)) + 170, h: Math.round(1400 * Math.max(0.55, b.h / long)) + 190 };
  c.width = v.w * 2;
  c.height = v.h * 2;
  frame(v, b, 103, 30);
  const g = c.getContext('2d');
  g.scale(2, 2);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  paint(g, app, v, true);
  g.fillStyle = '#141b25';
  g.fillRect(0, 0, v.w, 69);
  g.fillRect(0, v.h - 52, v.w, 52);
  g.fillStyle = '#78674e';
  g.fillRect(0, 69, v.w, 1);
  g.fillRect(0, v.h - 52, v.w, 1);
  g.fillStyle = '#f6d59e';
  g.font = '700 26px Book,Georgia';
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  g.fillText(app.doc.name, 28, 34, v.w - 310);
  const length = scaleLength(v.zoom),
    width = length * v.zoom;
  g.textAlign = 'right';
  g.font = '600 14px sans-serif';
  g.fillText('N  ↑', v.w - 28, 34);
  g.textAlign = 'center';
  g.font = '14px monospace';
  g.fillStyle = '#cfdbe9';
  g.fillText(length + ' m', v.w - 144, 28);
  g.fillRect(v.w - 144 - width / 2, 44, width, 1);
  for (const side of [-1, 1]) g.fillRect(v.w - 144 + (side * width) / 2, 39, 1, 6);
  const { rooms, main, direct } = app.report;
  g.font = '15px sans-serif';
  g.textAlign = 'left';
  g.fillText(
    `Cirrus   /   ${rooms} room${rooms === 1 ? '' : 's'}   ·   ${round(direct, 1)} m end to end   ·   ${Number.isFinite(main) ? round(main, 1) + ' m main route' : 'No main route'}`,
    28,
    v.h - 26,
  );
  return c;
}

function png(app) {
  if (!app.doc.items.length) return app.toast('Draw a room first to export a map.');
  mapSheet(app).toBlob(b => {
    if (b) download(fileStem(app.doc) + '.png', b);
    else app.toast('The browser could not export an image.');
  });
}

async function play(app, at) {
  if (!app.report.floor.cells.length) {
    app.toast('Draw a room or path before starting the playtest.');
    return;
  }
  app.modal.close();
  app.panel(false);
  app.testing = true;
  app.tip();
  app.toast();
  const view = document.createElement('div');
  view.id = 'test';
  view.innerHTML =
    '<div class="loading">Preparing the 3D playtest…<small>Move with WASD or the touch pad. Drag to look around.</small><button class="outlined">Cancel</button></div>';
  document.body.append(view);
  const cancel = e => {
    if (e.key === 'Escape') back();
  };
  const back = (message, here) => {
    window.removeEventListener('keydown', cancel);
    view.remove();
    $('editor').inert = false;
    app.testing = false;
    app.redraw();
    app.canvas.focus({ preventScroll: true });
    if (message) app.toast(message, 5000);
    if (here) {
      app.setTool('select', false);
      if (here.note) {
        app.contextPoint = here.position;
        app.action('notePoint');
        el('#panel [data-prop="notes"]')?.focus();
      } else if (here.id) app.select([here.id]);
      app.focus();
    }
  };
  window.addEventListener('keydown', cancel);
  view.querySelector('button').onclick = () => back();
  try {
    const { playtest } = await import('./playtest.js');
    window.removeEventListener('keydown', cancel);
    if (!view.isConnected) return;
    await playtest(app.doc, app.report, at, view, back);
  } catch (e) {
    if (!view.isConnected) return;
    console.error(e);
    back();
    throw Error(e.message || 'Could not start the playtest.');
  }
}

export async function menuAction(app, id) {
  try {
    switch (id) {
      case 'file':
        popover(app, 'file', fileMenu);
        break;
      case 'view':
        popover(
          app,
          'view',
          `<h3>Map layers</h3>${Object.entries({
            labels: 'Names',
            marks: 'Markers',
            combat: 'Combat space',
            detail: 'Masonry detail',
            nav: 'Navigator',
          })
            .map(
              ([k, v]) =>
                `<label class="check"><input type="checkbox" data-layer="${k}" ${app.layers[k] ? 'checked' : ''}>${v}</label>`,
            )
            .join('')}`,
        );
        break;
      case 'spacing':
        popover(
          app,
          'spacing',
          `<h3>Grid & snap interval</h3>${[0.25, 0.5, 1, 2, 5, 10]
            .map(
              n =>
                `<button data-grid="${n}" class="${app.grid === n ? 'checked' : ''}">${icon(app.grid === n ? 'check' : 'grid', 15)} ${n} m</button>`,
            )
            .join('')}`,
        );
        break;
      case 'play':
      case 'playHere':
      case 'playPoint':
        await play(
          app,
          id === 'playPoint'
            ? app.contextPoint
            : id === 'playHere' && app.selected
              ? middle(app.selected, app.report.floor.index)
              : null,
        );
        break;
      case 'startPoint':
      case 'notePoint': {
        const before = app.begin(),
          p = app.contextPoint;
        const q = marker(id === 'startPoint' ? 'start' : 'note', p.x, p.y, roomAt(app.doc, p)?.id);
        if (q.type === 'start') app.doc.items = app.doc.items.filter(i => i.type !== 'start');
        app.doc.items.push(q);
        app.setTool('select', false);
        app.ids = new Set([q.id]);
        app.tab = 'inspector';
        app.finish(before);
        app.panel(true);
        break;
      }
      case 'library':
        app.shelfTab = undefined;
        await shelf(app);
        break;
      case 'clashTheirs':
      case 'clashMine':
      case 'clashBoth':
        await settle(app, id);
        break;
      case 'rename':
      case 'new':
      case 'copyProject':
        projectDialog(app, id);
        break;
      case 'confirmProject':
        await confirmProject(app);
        break;
      case 'forget': {
        if (app.forget && app.forget !== app.key) await app.store.remove(app.forget);
        await shelf(app);
        break;
      }
      case 'export':
        exportPlan(app.doc);
        app.toast('Exported ' + fileStem(app.doc) + '.cirrus.json');
        break;
      case 'png':
        png(app);
        break;
      case 'import':
        $('import').click();
        break;
      case 'art':
        $('art').click();
        break;
      case 'gallery':
        gallery(app);
        break;
      case 'report':
        report(app);
        break;
      case 'help':
        help(app);
        break;
      case 'close':
        app.modal.close();
        break;
    }
  } catch (e) {
    error(app, e);
  }
}

export function bind(app) {
  const root = $('editor');
  document.addEventListener(
    'pointerdown',
    e => {
      if (app.popover && !e.target.closest('#popover,[data-act="' + app.popover + '"]')) hideMenu(app);
    },
    true,
  );
  root.addEventListener('click', async e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset;
    try {
      if (d.tool) app.setTool(d.tool);
      if (d.act) app.action(d.act);
      if (d.tab) {
        app.tab = d.tab;
        app.refreshPanel();
      }
      if (d.grid) {
        app.grid = +d.grid;
        app.snap = true;
        app.controls();
        app.redraw();
        app.hideMenu();
      }
      if (d.find || d.zoom) {
        app.modal.close();
        app.setTool('select', false);
        app.select([d.find || d.zoom]);
        if (d.zoom) {
          app.focus();
          app.panel(false);
        }
      }
      if (d.project) {
        if (d.project !== app.key) {
          await preserve(app);
          const r = await app.store.read(d.project);
          if (!r) throw Error('That project no longer exists.');
          app.open(decode(r.doc), r, false, r.file && { ...r.file, clean: !r.pending });
        }
        app.modal.close();
      }
      if (d.shelf) {
        app.shelfTab = d.shelf;
        drawShelf(app);
      }
      if (d.file || d.begin) {
        if (!d.file || 'plans/' + d.file !== app.key) {
          await preserve(app);
          if (d.file) await app.openPlan(d.file);
          else await begin(app, d.begin);
        }
        app.modal.close();
      }
      if (d.forget) {
        app.forget = d.forget;
        modal(
          app,
          'Delete saved project?',
          `<p>Delete <strong>${esc(app.shelf.kept.find(r => r.id === d.forget)?.name)}</strong> from this browser? You cannot undo this action.</p>`,
          btn('close', '', 'Cancel', null, 'outlined') + btn('forget', 'trash', 'Delete project', null, 'outlined danger'),
        );
      }
      if (d.view !== undefined) {
        const ref = app.selected.refs[+d.view],
          r = imageOf(ref, app.file),
          folder = ref.file ? app.file?.art?.findIndex(a => a.file === ref.file) : -1;
        lightbox(app, r, folder >= 0 ? { folder } : {});
      }
      if (d.folderArt !== undefined) {
        const i = +d.folderArt;
        if (app.file?.art?.[i]) lightbox(app, app.file.art[i], { folder: i });
      }
      if (d.folderStudy !== undefined) {
        const i = +d.folderStudy;
        if (app.file?.art?.[i]) lightbox(app, app.file.art[i], { folder: i, fromGallery: true });
      }
      if (d.study) lightbox(app, reference[d.study], { builtin: d.study });
      if (d.attach && app.selected) {
        const before = app.begin();
        if (app.selected.refs.length >= 12) throw Error('Each item holds up to 12 reference images.');
        app.selected.refs.push({ builtin: d.attach });
        app.modal.close();
        app.finish(before, true);
        el('[data-drop]')?.scrollIntoView({ block: 'nearest' });
        app.toast('Reference attached');
      }
      if (d.attachFile && app.selected) {
        const before = app.begin();
        if (app.selected.refs.length >= 12) throw Error('Each item holds up to 12 reference images.');
        app.selected.refs.push({ file: d.attachFile });
        app.modal.close();
        app.finish(before, true);
        el('[data-drop]')?.scrollIntoView({ block: 'nearest' });
        app.toast('Concept art linked');
      }
      if (d.remove !== undefined) {
        const before = app.begin();
        app.selected.refs.splice(+d.remove, 1);
        app.finish(before, true);
      }
    } catch (err) {
      error(app, err);
    }
  });
  // Text inputs are live so a tab switch or immediate download cannot lose
  // the last few keystrokes. Group each focus session into one undo step.
  const textField = e => e.matches('[data-prop="notes"],[data-prop="name"]');
  let editSession = null;
  root.addEventListener('focusin', e => {
    if (textField(e.target)) editSession = { input: e.target, first: true };
  });
  root.addEventListener('input', e => {
    const f = e.target;
    if (!textField(f)) return;
    const obj = app.selected ?? app.doc;
    if (!editSession || editSession.input !== f) editSession = { input: f, first: true };
    if (editSession.first) {
      app.undo.push(app.begin());
      if (app.undo.length > 90) app.undo.shift();
      app.redo = [];
      editSession.first = false;
    }
    const prop = f.dataset.prop;
    obj[prop] = prop === 'name' ? f.value.trim() || obj.name : f.value;
    app.revision++;
    app.lastNudge = null;
    app.refresh(false);
    app.indicate('Saving…');
    clearTimeout(app.writeTimer);
    app.writeTimer = setTimeout(() => app.save(), 180);
  });
  root.addEventListener('focusout', e => {
    const f = e.target;
    if (textField(f) && app.revision !== app.saved) app.save();
    if (f.matches('[data-prop="name"]')) f.value = (app.selected ?? app.doc).name;
  });
  root.addEventListener('change', e => {
    const f = e.target;
    if (f.dataset.prop && !textField(f)) app.edit(f);
    if (f.dataset.layer) {
      app.layers[f.dataset.layer] = f.checked;
      app.redraw();
    }
    if (f.dataset.option) {
      const key = f.dataset.option;
      if (!f.checkValidity() || !f.value) {
        f.value = app.defaults[key];
        return;
      }
      app.defaults[key] = f.type === 'number' ? f.valueAsNumber : f.value;
    }
  });
  async function images(files) {
    const item = app.selected;
    if (!item) return app.toast('Select the room or item for this reference first.');
    const id = item.id;
    try {
      const added = await attach([...files], app.doc, item);
      if (app.selected?.id !== id) return;
      const before = app.begin();
      app.selected.refs.push(...added);
      app.finish(before, true);
      el('[data-drop]')?.scrollIntoView({ block: 'nearest' });
      app.toast('Reference attached');
    } catch (e) {
      error(app, e);
    }
  }
  $('art').onchange = e => {
    if (e.target.files.length) images(e.target.files);
    e.target.value = '';
  };
  async function load(file) {
    try {
      const doc = await openFile(file);
      await preserve(app);
      app.open(doc);
      app.modal.close();
      app.toast('Imported as a new project');
    } catch (e) {
      error(app, e);
    }
  }
  $('import').onchange = e => {
    if (e.target.files.length) load(e.target.files[0]);
    e.target.value = '';
  };
  window.addEventListener('paste', e => {
    if (!app.testing && !app.modal.open && e.clipboardData.files.length) images(e.clipboardData.files);
  });
  window.addEventListener('dragover', e => {
    e.preventDefault();
    e.target.closest('[data-drop]')?.classList.add('drag-over');
  });
  window.addEventListener('dragleave', e => e.target.closest('[data-drop]')?.classList.remove('drag-over'));
  window.addEventListener('drop', e => {
    e.preventDefault();
    if (app.testing) return;
    el('.drag-over')?.classList.remove('drag-over');
    const files = e.dataTransfer.files;
    if (!files.length) return;
    if (files[0].name.toLowerCase().endsWith('.json')) load(files[0]);
    else if (!app.modal.open) images(files);
  });
  app.modal.addEventListener('click', e => {
    const r = app.modal.getBoundingClientRect();
    if (e.target === app.modal && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom))
      app.modal.close();
  });
}
