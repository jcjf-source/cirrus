import { degrees, dist, polygon, round, signedArea, sub, wrap } from './geometry.js';
import { foeGroups, foes } from './foes.js';
import { endpoints, foeTypes, isFoe, isLine, maxWaves, pathKinds, reference, roles, shapes, span, typeNames, wavesOf, zoneKinds, zoneShapes } from './plan.js';
import { icon } from './icons.js';
import { btn, colourOf, esc } from './shell.js';

const fileLabel = f => f.replace(/\.(png|jpe?g|webp|gif)$/i, '').replace(/[_-]+/g, ' ').trim();
const folderSrc = (file, name) => {
  const path = file?.name;
  if (!path || !path.includes('/')) return '';
  return `/plans/${path.slice(0, path.lastIndexOf('/'))}/${encodeURIComponent(name)}`;
};
export const imageOf = (r, file) => {
  if (r.builtin) return reference[r.builtin];
  if (r.file) {
    const hit = file?.art?.find(a => a.file === r.file);
    return { file: r.file, name: r.name || hit?.name || fileLabel(r.file), src: hit?.src || folderSrc(file, r.file) };
  }
  return r;
};
const field = (key, label, value, unit = 'm', min = -10000, max = 10000, step = 'any') =>
  `<label class="field"><span>${label}</span>${unit ? '<i>' + unit + '</i>' : ''}<input aria-label="${label}" data-prop="${key}" type="number" inputmode="decimal" step="${step}" min="${min}" max="${max}" value="${round(value)}"></label>`;
const choice = (key, label, value, options, wide = false) =>
  `<label class="field${wide ? ' all' : ''}"><span>${label}</span><select data-prop="${key}" aria-label="${label}">${Object.entries(
    options,
  )
    .map(([k, v]) => `<option value="${k}"${value === k ? ' selected' : ''}>${esc(v)}</option>`)
    .join('')}</select></label>`;
const foeChoice = (value, realm) =>
  `<label class="field all"><span>Enemy</span><select data-prop="enemy" aria-label="Enemy">${foeGroups(realm)
    .map(
      g =>
        `<optgroup label="${esc(g.name)}">${g.foes
          .map(id => `<option value="${id}"${id === value ? ' selected' : ''}>${esc(foes[id].name)}${foes[id].planned ? ' (not made yet)' : ''}</option>`)
          .join('')}</optgroup>`,
    )
    .join('')}</select></label>`;
const check = (key, label, value) =>
  `<label class="check all"><input type="checkbox" data-prop="${key}"${value ? ' checked' : ''}>${label}</label>`;
const group = (name, body) => `<section>${name ? `<h3>${name}</h3>` : ''}<div class="fields">${body}</div></section>`;
const line = (title, value) => `<div class="value all"><span>${title}</span><strong>${value}</strong></div>`;
const note = p =>
  `<label class="field"><span class="eyebrow">Design notes</span><textarea aria-label="Design notes" data-prop="notes" maxlength="5000" rows="3" placeholder="Describe the architecture, mood or encounter…">${esc(p.notes)}</textarea></label>`;
const title = (
  p,
  kind,
) => `<section class="head"><div class="item-kind" style="color:${p.type === 'room' ? 'var(--gold)' : colourOf(p) || 'var(--gold)'}">${icon(p.type || 'layers', 15)} ${kind}</div>
  <label class="item-title"><input aria-label="Name" data-prop="name" type="text" maxlength="80" value="${esc(p.name)}" title="Click to rename">${icon('pen', 14)}</label></section>`;

function art(p, app) {
  const galleryTitle = app.file?.art?.length ? 'Level & built-in art' : 'Waxworks art';
  return `<section data-drop>
    <h3 class="refs-title">Reference art <span>${btn('gallery', 'image', '', galleryTitle, 'btn-sub')}${btn('art', 'plus', 'Add', 'Attach image', 'btn-sub')}</span></h3>
    <div class="artwork">${p.refs
      .map((q, i) => {
        const image = imageOf(q, app.file);
        return `<div class="reference">
        <button type="button" data-view="${i}" aria-label="View ${esc(image.name)}"><img alt="${esc(image.name)}" src="${image.src}" draggable="false"></button>
        <button type="button" title="Detach image" aria-label="Detach image" data-remove="${i}">${icon('x', 15)}</button>
      </div>`;
      })
      .join('')}</div>
    ${p.refs.length ? '' : `<label for="art" class="file-button">${icon('image', 16)} Drop or choose images</label>`}
  </section>`;
}
function folderArt(app) {
  const list = app.file?.art;
  if (!list?.length) return '';
  return `<section>
    <h3 class="refs-title">Concept art <span>${list.length}</span></h3>
    <div class="artwork">${list
      .map(
        (image, i) => `<div class="reference">
        <button type="button" data-folder-art="${i}" title="${esc(image.file)}" aria-label="View ${esc(image.name)}"><img alt="${esc(image.name)}" src="${image.src}" draggable="false"></button>
      </div>`,
      )
      .join('')}</div>
    <p class="caption">From this level’s folder. Click to inspect, or select a room to link one without copying image data into the plan.</p>
  </section>`;
}

const angle = value => field('angle', 'Rotation', value, '°', -360, 360);
const level = value => field('level', 'Elevation', value, 'm', -250, 250);
function coordinates(p) {
  return field('x', 'East', p.x) + field('north', 'North', -p.y);
}

const kindHints = {
  architecture: 'Masonry and machines, such as piers, kilns, cauldrons and towers.',
  hazard: 'Floor that hurts, such as hot wax, water jets or a burning wick. It does no damage in the playtest.',
  objective: 'Something the player uses or comes for, such as a fire bowl, lamp, bell, altar or riddle.',
  guide: 'A mark let into the floor, such as a brass line or a medallion.',
};
function objectFields(app, p) {
  const { floor, free } = app.report;
  const notes = `<section>${note(p)}</section>`;
  let info = '',
    geometry = '',
    extra = '';
  if (p.type === 'room') {
    const diameter = round(free.get(p.id) || 0, 10);
    info = choice('shape', 'Shape', p.shape, shapes) + choice('role', 'Purpose', p.role, roles);
    geometry =
      field('w', 'Width', p.w, 'm', 0.5, 3000) +
      field('h', 'Depth', p.h, 'm', 0.5, 3000) +
      coordinates(p) +
      angle(p.angle) +
      level(p.level);
    const heading = app.vertices ? 'Done editing' : 'Edit corners';
    const corner = btn('vertices', app.vertices ? 'check' : 'polygon', heading, 'Edit polygon vertices', 'outlined wide all');
    const hints = app.vertices
      ? `<p class="caption all">Drag a corner or add one with +. Right-click a corner to remove it. Press Esc to finish.</p>`
      : '';
    const n =
      app.vertices && p.points?.length > 3 && app.vertexIndex != null
        ? btn('delVertex', 'minus', 'Remove corner', 'Remove selected corner', 'outlined wide all')
        : '';
    extra = group(
      'Combat space',
      field('clear', 'Target diameter', p.clear, 'm', 0, 3000) +
        `<div class="field"><span>Clear diameter</span><div class="read-metric${diameter + 0.01 < p.clear ? ' warn' : ''}">${diameter} m</div></div>` +
        line('Floor area', round(Math.abs(signedArea(polygon(p))), 1).toLocaleString() + ' m²'),
    );
    geometry += corner + hints + n;
  } else if (isLine(p)) {
    const [a, b] = endpoints(p, floor.index);
    const road = floor.shapes.get(p.id);
    const c = p.type === 'wall';
    const link = (key, label, pos) => {
      const t = floor.index.get(p[key].room);
      return `<div class="value all"><span>${label}</span>${
        t
          ? `<button data-find="${t.id}" class="btn-sub ellipsis" title="Select room">${esc(t.name)} ${icon('right', 13)}</button>`
          : `<strong>${round(pos.x, 10)} E &nbsp; ${round(-pos.y, 10)} N</strong>`
      }</div>`;
    };
    if (!c)
      info =
        choice('type', 'Connection', p.type, { corridor: 'Corridor', bridge: 'Bridge', stairs: 'Stairs' }) +
        choice('way', 'Route', p.way, pathKinds);
    geometry =
      field('width', c ? 'Thickness' : 'Width', p.width, 'm', c ? 0.1 : 1, 300) +
      field('length', 'Length', dist(a, b), 'm', 0.5, 3000) +
      angle(wrap(degrees(sub(b, a))));
    if (c) geometry += field('height', 'Height', p.height, 'm', 0.1, 70);
    if (!c && p.b.room)
      geometry +=
        '<p class="caption all smaller">Changing length or rotation detaches the far end. Move the room to keep it linked.</p>';
    if (!c) {
      extra = group(
        'Connections',
        link('a', 'From', a) +
          link('b', 'To', b) +
          field('level', 'Start height', road?.low ?? p.level, 'm', -250, 250) +
          field('end', 'End height', road?.high ?? p.end, 'm', -250, 250) +
          (p.a.room || p.b.room ? '<p class="caption all smaller">Linked heights move the whole room and its approaches.</p>' : '') +
          (road && p.type === 'stairs' ? line('Risers', road.rise ? road.steps : 0) + line('Rise', round(road.rise) + ' m') : '') +
          (road ? line('Between thresholds', Math.max(0, round(road.leave - road.entry)) + ' m') : '') +
          btn('reverse', 'rotate', 'Reverse direction', 'Swap the ends', 'outlined all'),
      );
    } else extra = '<section><p>Place a door across this wall to open a passage.</p></section>';
  } else {
    geometry = coordinates(p);
    if (p.type === 'zone') {
      info =
        choice('kind', 'Kind', p.kind, Object.fromEntries(Object.entries(zoneKinds).map(([k, { name }]) => [k, name]))) +
        choice('shape', 'Shape', p.shape, zoneShapes) +
        `<p class="caption all">${kindHints[p.kind]}</p>`;
      geometry =
        field('w', 'Width', p.w, 'm', 0.5, 3000) +
        field('h', 'Depth', p.h, 'm', 0.5, 3000) +
        geometry +
        angle(p.angle) +
        field('height', 'Height', p.height, 'm', 0.1, 70) +
        check('solid', 'Blocks movement', p.solid);
    }
    if (p.type === 'door') {
      geometry += field('w', 'Width', p.w, 'm', 1, 300) + angle(p.angle) + check('hidden', 'Secret doorway', p.hidden);
      extra = `<section><p>Doorways cut through drawn walls. Place a room or path on both sides to walk through.</p></section>`;
    }
    if (p.type === 'enemy')
      info =
        foeChoice(p.enemy, app.realm) +
        field('count', 'Pack size', p.count, '', 1, 12, 1) +
        field('radius', 'Spread', p.radius, 'm', 0, 50);
    if (p.type === 'enemy' && foes[p.enemy].planned)
      info += '<p class="caption all">Designed but not made for the game yet. Combat practice uses stand-in strength and speed.</p>';
    if (p.type === 'boss')
      info = '<p class="caption all">This marks a boss encounter. Combat practice uses a heavy melee opponent.</p>';
    if (isFoe(p)) {
      const triggers = app.doc.items.filter(q => q.type === 'trigger');
      info += triggers.length
        ? choice('trigger', 'Arrives', p.trigger ?? '', { '': 'There from the start', ...Object.fromEntries(triggers.map(q => [q.id, 'With ' + q.name])) }, true)
        : '<p class="caption all">There from the start. To have it arrive later, draw a wave trigger (6).</p>';
      if (p.trigger)
        info +=
          field('wave', 'Wave', p.wave, '', 1, maxWaves, 1) +
          `<button data-find="${p.trigger}" class="outlined find-trigger">${icon('trigger', 15)} Show trigger</button>`;
    }
    if (p.type === 'trigger') {
      geometry = field('w', 'Width', p.w, 'm', 0.5, 3000) + field('h', 'Depth', p.h, 'm', 0.5, 3000) + geometry + angle(p.angle);
      const waves = wavesOf(app.doc.items, p),
        next = (waves.at(-1)?.wave ?? 0) + 1;
      const pack = q =>
        `<button data-find="${q.id}" class="btn-sub ellipsis" title="Select ${esc(q.name)}">${q.type === 'boss' ? 'Boss · ' + esc(q.name) : `${q.count} × ${esc(foeTypes[q.enemy])}`} ${icon('right', 13)}</button>`;
      info =
        '<h3 class="all">Waves</h3><p class="caption all">Wave 1 arrives when the player walks into this area. Each later wave arrives once the one before is beaten.</p>' +
        waves
          .map(w => `<div class="value all wave"><span>Wave ${w.wave}</span><div>${w.packs.map(pack).join('')}</div></div>`)
          .join('') +
        (next <= maxWaves ? btn('addWave', 'plus', `Add wave ${next}`, 'Add a pack for the next wave', 'outlined all') : '');
    }
    if (p.parent) {
      const owner = floor.index.get(p.parent);
      if (owner)
        geometry += `<div class="value all"><span>Room</span><button data-find="${owner.id}" class="btn-sub ellipsis">${esc(owner.name)} ${icon('right', 13)}</button></div>`;
    }
  }
  const warnings = app.report.issues.filter(i => i.id === p.id);
  const warning = warnings.length ? `<section>${warnings.map(i => `<p class="warn">${esc(i.message)}</p>`).join('')}</section>` : '';
  return (
    (info || geometry ? group('', info + geometry) : '') +
    warning +
    (p.type === 'room' || p.refs.length ? art(p, app) + notes : notes + art(p, app)) +
    extra
  );
}

function outline(app, panel) {
  const { doc } = app;
  panel.innerHTML = `<section><label class="field"><input id="search" type="search" placeholder="Find a room or object…" aria-label="Find a room or object"></label></section>${[
    ['Rooms', p => p.type === 'room'],
    ['Paths & walls', isLine],
    ['Objects', p => p.type !== 'room' && !isLine(p)],
  ]
    .map(([name, fn]) => {
      const list = doc.items.filter(fn);
      if (!list.length) return '';
      return `<section class="outline-list"><h3>${name} <span>${list.length}</span></h3>${list
        .map(
          (p, i) => `<button data-zoom="${p.id}" title="Focus ${esc(p.name)}" class="${app.ids.has(p.id) ? 'chosen' : ''}">
      <span style="color:${colourOf(p)}">${icon(p.type, 16)}</span>${p.type === 'room' ? `<small>${String(i + 1).padStart(2, '0')}</small>` : ''}
      <span class="ellipsis">${esc(p.name)}</span>${icon('target', 15)}</button>`,
        )
        .join('')}</section>`;
    })
    .join('')}<section class="caption" id="no-matches" hidden>No matches</section>`;
  const input = panel.querySelector('#search');
  input.oninput = () => {
    const query = input.value.toLowerCase().trim();
    for (const b of panel.querySelectorAll('[data-zoom]')) {
      const p = app.report.floor.index.get(b.dataset.zoom);
      b.hidden = ![p.name, p.type, p.notes, typeNames[p.type], foeTypes[p.enemy]].join(' ').toLowerCase().includes(query);
    }
    for (const section of panel.querySelectorAll('.outline-list')) section.hidden = !section.querySelector('button:not([hidden])');
    panel.querySelector('#no-matches').hidden = !!panel.querySelector('[data-zoom]:not([hidden])');
  };
  input.oninput();
}

// A number commits on blur, just before the next mouse click or Tab.
// Keep matching controls in the document during that update. Replacing a
// focused input with innerHTML would swallow the click and reset focus.
function syncTree(current, next) {
  if (current.nodeName !== next.nodeName) {
    current.replaceWith(next);
    return;
  }
  if (current.nodeType === Node.TEXT_NODE) {
    if (current.data !== next.data) current.data = next.data;
    return;
  }
  if (current.nodeType === Node.ELEMENT_NODE) {
    for (const k of current.getAttributeNames()) if (!next.hasAttribute(k)) current.removeAttribute(k);
    for (const k of next.getAttributeNames()) {
      const value = next.getAttribute(k);
      if (current.getAttribute(k) !== value) current.setAttribute(k, value);
    }
    if (current instanceof HTMLInputElement) {
      if (current.value !== next.value) current.value = next.value;
      current.checked = next.checked;
    }
  }
  const old = [...current.childNodes],
    fresh = [...next.childNodes];
  for (let i = 0; i < Math.max(old.length, fresh.length); i++) {
    if (!old[i]) current.append(fresh[i]);
    else if (!fresh[i]) old[i].remove();
    else syncTree(old[i], fresh[i]);
  }
}

function showItem(panel, html, keep) {
  if (!keep) {
    panel.innerHTML = html;
    return;
  }
  const next = panel.cloneNode(false);
  next.innerHTML = html;
  syncTree(panel, next);
}

export function inspector(app, keep = false) {
  const panel = document.querySelector('#panel'),
    actions = document.querySelector('#item-actions');
  const scroll = keep ? panel.scrollTop : 0;
  const p = app.selected,
    doc = app.doc;
  for (const b of document.querySelectorAll('[data-tab]')) b.classList.toggle('active', b.dataset.tab === app.tab);
  const buttons = html => {
    if (actions.innerHTML !== html) showItem(actions, html, keep);
  };
  if (app.tab === 'objects') {
    outline(app, panel);
    buttons(btn('fit', 'fit', 'Fit whole level', null, 'outlined'));
  } else if (p) {
    const kind =
      p.type === 'room'
        ? 'Room ' + String(app.report.floor.rooms.findIndex(c => c.item === p) + 1).padStart(2, '0')
        : typeNames[p.type];
    showItem(panel, title(p, kind) + objectFields(app, p), keep);
    buttons(
      btn('playHere', 'play', 'Play from here', 'Play from selection', 'outlined') +
        (!['start', 'exit'].includes(p.type) ? btn('duplicate', 'copy', '', 'Duplicate (Ctrl D)', 'outlined') : '') +
        btn('delete', 'trash', '', 'Delete', 'outlined'),
    );
  } else if (app.ids.size) {
    panel.innerHTML = `<section><h2>${app.ids.size} items</h2><p>Move them together by dragging a selected item or nudging with the arrow keys.</p></section>`;
    buttons(btn('duplicate', 'copy', 'Duplicate', null, 'outlined') + btn('delete', 'trash', 'Delete', null, 'outlined'));
  } else {
    const { rooms, direct, main, shortest, issues, floor } = app.report;
    const length = v => (Number.isFinite(v) && rooms ? round(v, 10) + ' m' : '—');
    panel.innerHTML =
      title(doc, 'Level') +
      group(
        'Measurements',
        line('Rooms', rooms) +
          line('Connections', floor.roads.length) +
          line('Start to exit', length(direct)) +
          line('Main route', length(main)) +
          line('With shortcuts', length(shortest)) +
          `<p class="caption all">Aim for ${span.min}–${span.max} m from start to exit. Route estimates follow the centres of your connections.</p>` +
          btn(
            'report',
            'check',
            issues.length ? `Review ${issues.length} check${issues.length === 1 ? '' : 's'}` : 'Check level',
            null,
            'outlined wide all',
          ),
      ) +
      `<section>${note(doc)}</section>` +
      folderArt(app) +
      `<section><p>Select a room to edit its dimensions, add notes or attach reference art.</p></section>`;
    buttons(btn('export', 'export', 'Export plan', 'Export a portable copy', 'outlined'));
  }
  panel.scrollTop = scroll;
}
