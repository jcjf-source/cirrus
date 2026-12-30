import { btn, esc, fileMenu } from './shell.js';
import { icon } from './icons.js';
import { blank, byId, middle, reference, roomAt, marker, uid, waxworks } from './plan.js';
import { attach, decode, download, exportPlan, fileStem, openFile } from './storage.js';
import { imageOf } from './properties.js';
import { paint, scaleLength } from './drawing.js';
import { extent, frame } from './viewport.js';
import { audit } from './survey.js';
import { round } from './geometry.js';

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
  const name = rename ? app.doc.name : fresh ? 'Untitled level' : app.doc.name.slice(0, 70) + ' copy';
  const cards = `<div class="tiles">
    <label class="tile"><input name="starter" type="radio" value="empty" checked><figure>${icon('room', 35)}</figure><span>Blank canvas</span></label>
    <label class="tile"><input name="starter" type="radio" value="waxworks"><img src="art/editor/receiving-hall.jpg" alt=""><span>Waxworks template</span></label>
  </div>`;
  modal(
    app,
    rename ? 'Rename level' : fresh ? 'New level' : 'Save a copy',
    `<label class="field"><span>Level name</span><input autofocus id="level-name" maxlength="80" value="${esc(name)}"></label>` +
      (fresh ? cards : '') +
      (rename
        ? ''
        : app.temporary
          ? '<p>This browser can only keep plans until you close this tab. Use Export to keep your work.</p>'
          : '<p>Your current project stays in this browser. Use Export to keep a portable copy.</p>'),
    cancel + btn('confirmProject', '', rename ? 'Rename' : fresh ? 'Create level' : 'Save a copy', null, 'primary'),
  );
  app.projectMode = kind;
  $('level-name').onkeydown = e => {
    if (e.key === 'Enter' && !e.isComposing) app.action('confirmProject');
  };
  for (const r of app.modal.querySelectorAll('[name=starter]'))
    r.onchange = () => {
      const field = $('level-name');
      if (['Untitled level', 'The Waxworks'].includes(field.value))
        field.value = r.value === 'waxworks' ? 'The Waxworks' : 'Untitled level';
    };
}

async function preserve(app) {
  if (app.saved === app.revision || (await app.save())) return;
  throw Error('The current plan could not be saved. Export it before switching projects.');
}
async function confirmProject(app) {
  const name = $('level-name').value.trim();
  if (!name) throw Error('Give the level a name.');
  if (app.projectMode === 'rename') {
    const before = app.begin();
    app.doc.name = name;
    app.finish(before, true);
  } else {
    const mode = app.projectMode,
      template = el('[name=starter]:checked')?.value;
    await preserve(app);
    const doc = mode === 'copyProject' ? structuredClone(app.doc) : template === 'waxworks' ? waxworks() : blank();
    doc.id = uid();
    doc.name = name;
    app.open(doc, mode === 'copyProject' ? { view: app.view, ids: [...app.ids] } : null, template === 'waxworks');
  }
  app.modal.close();
}
async function projects(app) {
  if (!app.store) throw Error('Local project storage is unavailable.');
  const all = await app.store.list();
  modal(
    app,
    'Open project',
    `<p>Saved in this browser. Import a plan to open it on another device.</p>
     <div>${all
       .map(row => {
         const active = row.id === app.doc.id;
         return `<div class="project-card"><button class="${active ? 'current' : ''}" data-project="${esc(row.id)}">${icon('file')}<span>${esc(row.name)}${active ? ' · Open' : ''}<small>${row.temporary ? 'Tab only · ' : ''}${row.rooms} ${row.rooms === 1 ? 'room' : 'rooms'} · ${esc(new Date(row.modified).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }))}</small></span></button>
        ${active ? '' : `<button data-forget="${esc(row.id)}" title="Delete saved project" aria-label="Delete ${esc(row.name)}">${icon('trash')}</button>`}</div>`;
       })
       .join('')}</div>`,
    btn('import', 'import', 'Import plan', null, 'outlined') + btn('new', 'plus', 'New level', null, 'primary'),
  );
}

function gallery(app) {
  const item = app.selected;
  const cards = Object.entries(reference)
    .map(([id, r]) => {
      const attached = item?.refs.some(q => q.builtin === id);
      return `<button type="button" class="tile" data-study="${id}">
      <img src="${r.src}" alt=""><span>${esc(r.name)}${attached ? icon('check', 16) : ''}</span>
    </button>`;
    })
    .join('');
  modal(
    app,
    'Waxworks art',
    `<p>${item ? 'Open a study to attach it to <strong>' + esc(item.name) + '</strong>.' : 'Open a study to see it at full size. Select a room or object to attach a study.'}</p>
      <div class="studies">${cards}</div>`,
    '',
    'gallery',
  );
}
function lightbox(app, r, id) {
  const item = app.selected,
    attached = item?.refs.some(q => q.builtin === id);
  const back = btn('gallery', 'left', 'Waxworks art', null, 'outlined');
  const add = item && !attached ? `<button class="primary" data-attach="${id}">${icon('plus')}Attach to selection</button>` : '';
  modal(app, r.name, '', id ? back + add : '', 'lightbox');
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
    <p>${s.direct >= 400 && s.direct <= 500 ? 'Within the 400–500 m target.' : 'Aim for 400–500 m end to end.'} Route distances follow connection centres and stair slopes. A separate check samples walkable floor for blocked rooms and markers.</p>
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
    <p>Drag a corridor, bridge or stair between two rooms. Aim near their centres to link them. Stairs rise towards the second room. Use walls for partitions, then add doors. Reserve space for scenery and choose whether to block movement.</p>
    <h4>3 &nbsp; Test and share</h4>
    <p>Place Start, Exit and enemy packs. Use <strong>Checks</strong> for measurements and blocked routes. In 3D, drag to orbit and move with WASD. Try Combat to test space against training opponents. <strong>Pin note</strong> marks your position for modelling. Esc returns to your original view.</p>
    <p>Projects save to this browser only. <strong>Export</strong> downloads the layout with notes and attached images. Share the JSON for modelling. Your campaign is separate.</p>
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
        await projects(app);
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
        if (app.forget && app.forget !== app.doc.id) await app.store.remove(app.forget);
        await projects(app);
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
        if (d.project !== app.doc.id) {
          await preserve(app);
          const r = await app.store.read(d.project);
          if (!r) throw Error('That project no longer exists.');
          app.open(decode(r.doc), r);
        }
        app.modal.close();
      }
      if (d.forget) {
        app.forget = d.forget;
        modal(
          app,
          'Delete saved project?',
          `<p>Delete <strong>${esc(b.parentElement.querySelector('span').firstChild.textContent)}</strong> from this browser? You cannot undo this action.</p>`,
          btn('library', '', 'Cancel', null, 'outlined') + btn('forget', 'trash', 'Delete project', null, 'outlined danger'),
        );
      }
      if (d.view !== undefined) {
        const r = imageOf(app.selected.refs[+d.view]);
        lightbox(app, r);
      }
      if (d.study) lightbox(app, reference[d.study], d.study);
      if (d.attach && app.selected) {
        const before = app.begin();
        if (app.selected.refs.length >= 12) throw Error('Each item holds up to 12 reference images.');
        app.selected.refs.push({ builtin: d.attach });
        app.modal.close();
        app.finish(before, true);
        el('[data-drop]')?.scrollIntoView({ block: 'nearest' });
        app.toast('Reference attached');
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
