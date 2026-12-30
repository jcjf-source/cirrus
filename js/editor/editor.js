import { add, bounds, clamp, polygon, reshape, round, wrap } from './geometry.js';
import {
  attachWall,
  byId,
  changeShape,
  cloneItem,
  clonePlan,
  copies,
  isLine,
  isPath,
  marker,
  maxWaves,
  release,
  remove,
  resizeContents,
  roomAt,
  setKind,
  setLine,
  translate,
  tools,
  wavesOf,
  waxworks,
  zoneKinds,
  zoneShapes,
} from './plan.js';
import { firstFoe } from './foes.js';
import { spawn } from './floor.js';
import { audit, survey } from './survey.js';
import { decode, library } from './storage.js';
import { extent, frame, zoomAt } from './viewport.js';
import { draw } from './drawing.js';
import { btn, instructions } from './shell.js';
import { icon } from './icons.js';
import { inspector } from './properties.js';
import { completePolygon, interactions } from './gestures.js';
import { bind, menuAction, context, hideMenu, clash } from './menus.js';
import { levelOf, plansFolder, same } from './projects.js';

const $ = id => document.getElementById(id);
const mobile = () => matchMedia('(max-width:820px)').matches;

export class Editor {
  constructor() {
    this.canvas = $('plan');
    this.nav = $('navigator');
    this.view = { w: 0, h: 0, x: 0, y: 0, zoom: 5 };
    this.defaults = { shape: 'rect', level: 0, corridor: 10, stairs: 8, bridge: 9, door: 4, wall: 0.6, way: 'main', kind: 'architecture', form: 'rect' };
    this.tool = 'select';
    this.tab = 'inspector';
    this.layers = { grid: true, marks: true, detail: true, nav: true, labels: true, combat: true };
    this.snap = true;
    this.grid = 1;
    this.ids = new Set();
    this.undo = [];
    this.redo = [];
    this.modal = $('modal');
    this.revision = 0;
    this.saved = -1;
    this.clipboard = null;
    this.testing = false;
    this.folder = plansFolder();
    this.file = null; // the plan in the plans folder that is open, if it is one
  }

  async start() {
    let record, warning;
    try {
      this.store = await library();
      const recent = (await this.store.list())[0];
      if (recent) {
        record = await this.store.read(recent.id);
        record.doc = decode(record.doc);
      }
      await this.folder.list().catch(() => {});
    } catch {
      record = null;
      warning = 'A local project could not be read. Export your work to keep a copy.';
    }
    this.resize();
    const last = record?.file;
    // Somebody may have saved a newer version of it since
    if (!last || !this.folder.ready || !(await this.openPlan(last.name).then(() => true, () => false)))
      this.open(record?.doc ?? waxworks(), record, !record, last && { ...last, clean: !record.pending });
    bind(this);
    interactions(this);
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe($('stage'));
    document.fonts.ready.then(() => this.redraw());
    if (warning) this.toast(warning);
    window.addEventListener('pagehide', () => {
      if (this.revision !== this.saved) this.save();
      const f = this.file;
      if (this.unwritten && !f.busy && !f.conflict) this.folder.write(f.name, this.doc, f.stamp, { keepalive: true }).catch(() => {});
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.revision !== this.saved) this.save();
      if (document.hidden) this.writeFile().catch(() => {});
    });
    window.addEventListener('focus', () => this.checkFile());
  }

  open(doc, record = null, template = false, file = null) {
    clearTimeout(this.fileTimer);
    this.doc = doc;
    this.file = file;
    this.undo = [];
    this.redo = [];
    this.ids.clear();
    this.tab = 'inspector';
    this.revision++;
    this.saved = -1;
    if (file) file.saved = file.clean ? this.revision : -1;
    this.vertices = false;
    this.vertexIndex = null;
    this.guide = null;
    this.hover = null;
    this.pointer = null;
    this.clipboard = null;
    this.draft = null;
    this.tool = 'select';
    this.panel(false);
    const start = template && doc.items.find(p => p.refs?.some(q => q.builtin === 'waxworks'));
    if (record?.view) {
      const { x, y, zoom, w, h } = record.view;
      const factor = w && h ? Math.min(this.view.w / w, this.view.h / h) : 1;
      Object.assign(this.view, { x, y, zoom: clamp(zoom * factor, 0.025, 120) });
      this.ids = new Set((record.ids || []).filter(id => doc.items.some(p => p.id === id)));
      if (record.grid) this.grid = record.grid;
      this.snap = record.snap ?? true;
    } else if (start) {
      this.ids.add(start.id);
      this.welcome();
    } else {
      this.fit();
    }
    this.refresh();
    if (!doc.items.length) this.setTool('room');
    else this.setTool('select', false);
    this.save();
  }
  welcome() {
    // Open on the working area of the quay with its first branch.
    // The navigator always covers the full 413 m, even in a narrow pane.
    const v = this.view;
    const box = bounds([
      { x: -43, y: -144 },
      { x: 94, y: 21 },
    ]);
    frame(v, box, Math.min(v.w * 0.092, 27), 8);
    v.y -= 2 / v.zoom;
  }

  async save(show = false) {
    clearTimeout(this.writeTimer);
    const revision = this.revision,
      file = this.file;
    const data = this.record();
    this.indicate('Saving…');
    if (file) this.queueFile();
    try {
      if (!this.store) throw Error('No local storage available');
      const stored = await this.store.write(data);
      if (revision === this.revision) {
        this.saved = revision;
        if (!stored && !file && (!this.temporary || show))
          this.toast('Temporary project. Use Export to keep a copy before closing this tab.', 6500);
        this.temporary = !stored && !file;
        this.status();
        if (show && file) await this.saveFile();
        else if (show && stored) this.toast('Saved in this browser');
      }
      return true;
    } catch {
      if (revision === this.revision) {
        this.saved = -1;
        this.indicate('Export to keep');
        this.toast('Browser storage is unavailable. Use Export to keep a copy.', 6200);
      }
      return false;
    }
  }

  // The browser keeps a copy of a plan from the folder too, with whatever
  // has not reached its file yet.
  get key() {
    return this.file ? 'plans/' + this.file.name : this.doc.id;
  }
  get unwritten() {
    const f = this.file;
    return !!f && f.saved !== this.revision && (f.stamp !== null || !!this.doc.items.length);
  }
  record() {
    const { file } = this;
    return {
      id: this.key,
      doc: this.doc,
      file: file && { name: file.name, stamp: file.stamp },
      pending: this.unwritten,
      modified: Date.now(),
      view: { ...this.view },
      ids: [...this.ids],
      grid: this.grid,
      snap: this.snap,
    };
  }
  status() {
    const f = this.file;
    if (f?.conflict) this.indicate('Changed elsewhere');
    else if (f && this.unwritten) this.indicate(f.away ? 'Kept in browser' : 'Saving…');
    else this.indicate(this.saved !== this.revision ? 'Saving…' : this.temporary ? 'In tab only' : 'Saved');
  }
  queueFile() {
    clearTimeout(this.fileTimer);
    this.fileTimer = setTimeout(() => this.writeFile().catch(() => {}), 700);
  }
  // One write at a time, each from the version that the last one left. False
  // if the file has been changed by somebody else in the meantime.
  async writeFile(ask = true) {
    const f = this.file;
    while (f?.busy) await f.busy.catch(() => {});
    if (!f || f !== this.file || !this.unwritten) return true;
    if (f.conflict) return false;
    clearTimeout(this.fileTimer);
    const revision = this.revision,
      doc = clonePlan(this.doc);
    f.busy = this.folder.write(f.name, doc, f.stamp);
    try {
      const { stamp, conflict } = await f.busy;
      f.away = false;
      if (conflict && !(conflict.doc && matches(conflict.doc, doc))) f.conflict = conflict;
      else {
        f.stamp = conflict?.stamp ?? stamp;
        f.saved = revision;
      }
    } catch (err) {
      f.away = true;
      throw err;
    } finally {
      f.busy = null;
      if (f === this.file) this.status();
    }
    if (f !== this.file) return !f.conflict;
    if (f.conflict) {
      if (ask && !this.testing && !this.modal.open) clash(this);
      return false;
    }
    await this.store?.write(this.record()).catch(() => {});
    if (f.replaces) {
      await this.store?.remove(f.replaces).catch(() => {});
      f.replaces = null;
    }
    if (this.unwritten) this.queueFile();
    return true;
  }
  async saveFile() {
    const { file } = this;
    if (file.conflict) return clash(this);
    try {
      if (!(await this.writeFile())) return;
      this.toast(file.stamp ? `Saved to plans/${file.name}.cirrus.json` : 'Draw something first. The file is made with the first room.');
    } catch (err) {
      this.toast(`${err.message} Your changes are kept in this browser until then.`, 7000);
    }
  }
  async openPlan(name) {
    const found = await this.folder.read(name),
      kept = await this.store?.read('plans/' + name).catch(() => null),
      art = found.art ?? [];
    // Changes that never reached the file. If the file has moved on as well,
    // saving them brings up the choice between the two.
    if (kept?.pending && !matches(kept.doc, found.doc)) {
      this.open(decode(kept.doc), kept, false, { ...kept.file, art });
      return;
    }
    this.open(decode(found.doc), kept, false, { name, stamp: found.stamp, clean: true, art });
  }
  // Shows what somebody else saved while this window was in the background.
  async checkFile() {
    const f = this.file,
      idle = () => f && f === this.file && f.stamp && !this.unwritten && !f.busy && !this.testing && !this.modal.open && !this.draft;
    if (!idle()) return;
    const now = await this.folder.read(f.name).catch(() => null);
    if (!now || !idle()) return;
    const art = now.art ?? [];
    const artChanged = JSON.stringify(art) !== JSON.stringify(f.art ?? []);
    if (now.stamp === f.stamp) {
      if (artChanged) {
        f.art = art;
        this.refreshPanel(true);
      }
      return;
    }
    try {
      this.open(decode(now.doc), this.record(), false, { name: f.name, stamp: now.stamp, clean: true, art });
      this.toast('This level has been changed in the plans folder. You are looking at the new version.', 6000);
    } catch {
      // not a whole plan yet
    }
  }

  indicate(label) {
    const b = $('saved'),
      saved = this.revision === this.saved && !this.temporary && !this.unwritten;
    b.innerHTML = icon(saved ? 'saved' : 'save', 16) + '<span>' + label + '</span>';
    b.classList.toggle('unsaved', !saved);
    b.title = this.temporary
      ? 'Only in this tab. Export before closing.'
      : saved
        ? this.file
          ? `Saved in plans/${this.file.name}.cirrus.json`
          : 'Saved in this browser · Ctrl S to save again'
        : this.file
          ? 'Save to the plans folder (Ctrl S)'
          : 'Save to this browser (Ctrl S)';
  }
  get selected() {
    if (this.ids.size === 1) return this.doc.items.find(p => this.ids.has(p.id));
    return null;
  }
  begin() {
    return { doc: clonePlan(this.doc), ids: [...this.ids] };
  }
  finish(before, keep = false, merge = false) {
    try {
      this.doc = decode(this.doc);
    } catch (err) {
      this.toast(err.message, 4500);
      this.restore(before);
      return;
    }
    if (!merge || !this.undo.length) this.undo.push(before);
    if (this.undo.length > 90) this.undo.shift();
    this.redo = [];
    this.markChanged(keep);
  }
  restore(snapshot) {
    this.doc = snapshot.doc;
    this.ids = new Set(snapshot.ids);
    this.draft = null;
    this.guide = null;
    this.hover = null;
    this.vertexIndex = null;
    this.vertices = false;
    this.markChanged();
  }
  markChanged(keep = false) {
    this.lastNudge = null;
    this.revision++;
    this.refresh(true, keep);
    this.save();
  }
  select(ids, tab = 'inspector') {
    this.ids = new Set(ids);
    this.tab = tab;
    this.vertices = false;
    this.vertexIndex = null;
    this.refreshPanel();
    this.redraw();
  }
  panel(show) {
    if (show !== undefined) $('editor').classList.toggle('show-panel', show);
    else $('editor').classList.toggle('show-panel');
  }
  refreshPanel(keep = false) {
    inspector(this, keep);
    if (mobile()) {
      const b = document.querySelector('.mobile-panel');
      b.classList.toggle('selected', !!this.ids.size);
    }
  }
  displayChecks(n, waiting = false) {
    $('checks').classList.toggle('warn', !!n);
    $('checks').innerHTML =
      icon(n ? 'warning' : waiting ? 'route' : 'check', 16) +
      (n ? n + ' check' + (n === 1 ? '' : 's') : waiting ? 'Checking…' : 'Checks passed');
    $('checks').title = 'Open measurements and test access to each room';
  }
  get level() {
    return levelOf({ site: this.doc.site, file: this.file?.name });
  }
  get realm() {
    return this.level?.realmId;
  }
  refresh(side = true, keep = false) {
    this.report = survey(this.doc);
    $('project-name').textContent = this.doc.name;
    $('project-realm').textContent = this.level?.realm ?? '';
    const { issues, floor } = this.report;
    const checkAccess = !!floor.cells.length;
    this.displayChecks(issues.length, checkAccess);
    clearTimeout(this.checkTimer);
    if (checkAccess)
      this.checkTimer = setTimeout(() => {
        this.report.access = audit(this.report);
        this.displayChecks(issues.length + this.report.access.length);
      }, 300);
    const { rooms, direct, main } = this.report;
    const measure = v => (Number.isFinite(v) && this.report.floor.cells.length ? round(v, 1) + ' m' : '—');
    $('stats').innerHTML = `<span>${icon('room', 14)}<b>${rooms}</b> ${rooms === 1 ? 'room' : 'rooms'}</span>
      <span title="Straight line between the start and exit">${icon('ruler', 16)}<b>${measure(direct)}</b> end to end</span>
      <span title="Estimated main route along the connections">${icon('route', 16)}<b>${measure(main)}</b> route</span>`;
    for (const k of ['undo', 'redo']) document.querySelector('[data-act=' + k + ']').disabled = !this[k].length;
    if (side) this.refreshPanel(keep);
    this.redraw();
  }
  resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    const v = this.view;
    if (v.w && v.h && w && h) {
      const ratio = Math.min(w / v.w, h / v.h);
      if (ratio < 0.75 || ratio > 1.35) v.zoom = clamp(v.zoom * ratio, 0.025, 120);
    }
    Object.assign(v, { w, h });
    this.redraw();
  }
  redraw() {
    if (this.pending) return;
    this.pending = requestAnimationFrame(() => {
      this.pending = 0;
      if (!this.testing && this.report) draw(this);
    });
  }
  fit() {
    const v = this.view;
    if (this.doc.items.length) frame(v, extent(this.doc.items, byId(this.doc)), Math.min(70, v.w * 0.13, v.h * 0.15), 11);
    else Object.assign(v, { x: 0, y: 0, zoom: Math.max(2, Math.min(v.w, v.h) / 100) });
    this.redraw();
  }
  focus() {
    if (!this.ids.size) return this.fit();
    const list = this.doc.items.filter(i => this.ids.has(i.id));
    const v = this.view;
    const b = extent(list, this.report.floor.index);
    frame(v, b, Math.min(105, v.w * 0.19, v.h * 0.19), 14);
    this.redraw();
  }
  toast(text, duration = 2700) {
    const el = $('toast');
    clearTimeout(this.timer);
    el.hidden = !text;
    el.textContent = text || '';
    if (text) this.timer = setTimeout(() => (el.hidden = true), duration);
  }
  tip(text) {
    const el = $('tip');
    el.textContent = text || '';
    el.hidden = !text;
  }
  options() {
    const el = $('drawing-options'),
      type = this.tool;
    const choices = (key, opts) =>
      `<select data-option="${key}" aria-label="${key}">${Object.entries(opts)
        .map(([k, v]) => `<option value="${k}"${this.defaults[key] === k ? ' selected' : ''}>${v}</option>`)
        .join('')}</select>`;
    const unit = (key, label, min, max) =>
      `<label>${label} <input data-option="${key}" aria-label="New ${label.toLowerCase()}" type="number" step="any" min="${min}" max="${max}" value="${this.defaults[key]}"> m</label>`;
    let html = '';
    if (type === 'room')
      html =
        choices('shape', { rect: 'Rectangle', round: 'Circle / oval', octagon: 'Octagon' }) + unit('level', 'Elevation', -250, 250);
    if (type === 'polygon')
      html =
        `<strong>${this.draft?.points.length || 0} points</strong>` +
        btn('stepBack', 'undo', '', 'Undo point') +
        btn('complete', 'check', 'Close shape');
    if (['corridor', 'bridge', 'stairs'].includes(type))
      html = unit(type, 'Width', 1, 300) + choices('way', { main: 'Main route', side: 'Shortcut', secret: 'Secret path' });
    if (type === 'door') html = unit(type, 'Width', 1, 300);
    if (type === 'wall') html = unit(type, 'Thickness', 0.1, 50);
    if (!html && !['select', 'pan'].includes(type)) html = '<strong>' + tools[type][0] + '</strong>Click to place';
    if (type === 'zone')
      html = choices('kind', Object.fromEntries(Object.entries(zoneKinds).map(([k, { name }]) => [k, name]))) + choices('form', zoneShapes);
    if (['trigger', 'measure'].includes(type)) html = '<strong>' + tools[type][0] + '</strong>Drag between two points';
    el.hidden = !html;
    el.innerHTML = html ? html + btn('select', 'x', '', 'Cancel (Esc)') : '';
  }
  setTool(key, redo = true) {
    this.tool = key;
    this.draft = null;
    this.vertices = false;
    this.vertexIndex = null;
    this.guide = null;
    this.hover = null;
    this.tip();
    this.canvas.style.cursor = key === 'pan' ? 'grab' : key === 'select' ? 'default' : 'crosshair';
    if (!['pan', 'select'].includes(key)) {
      this.ids.clear();
      this.panel(false);
      this.tab = 'inspector';
    }
    $('hint').textContent = instructions[key];
    $('hint').title = instructions[key];
    for (const b of document.querySelectorAll('[data-tool]')) b.setAttribute('aria-pressed', b.dataset.tool === key);
    this.options();
    this.controls();
    if (redo) {
      this.refreshPanel();
      this.redraw();
    }
  }
  controls() {
    $('grid-step').textContent = this.grid + ' m';
    for (const k of ['grid', 'snap'])
      document.querySelector('[data-act=' + k + ']').setAttribute('aria-pressed', k === 'snap' ? this.snap : this.layers.grid);
  }
  nudge(delta) {
    const before = this.begin();
    translate(this.doc, this.ids, delta);
    for (const p of this.doc.items) if (this.ids.has(p.id) && p.type === 'wall') attachWall(this.doc, p);
    for (const p of this.doc.items)
      if (this.ids.has(p.id) && p.type !== 'room' && !isLine(p)) p.parent = roomAt(this.doc, p)?.id ?? null;
    const signature = [...this.ids].join();
    this.finish(before, true, this.lastNudge?.sig === signature && Date.now() - this.lastNudge.at < 440);
    this.lastNudge = { sig: signature, at: Date.now() };
  }
  edit(input) {
    const key = input.dataset.prop,
      p = this.selected ?? this.doc;
    const numeric = input.type === 'number';
    if (numeric && (input.value === '' || !input.checkValidity())) {
      this.toast(`Choose a value between ${input.min} and ${input.max}.`);
      this.refreshPanel(true);
      return;
    }
    const v = numeric ? input.valueAsNumber : input.type === 'checkbox' ? input.checked : input.value;
    const before = this.begin(),
      original = p.type ? cloneItem(p) : null,
      index = this.report.floor.index;
    if (key === 'shape') changeShape(p, v);
    else if (key === 'angle' || key === 'length') {
      if (isLine(p)) {
        setLine(p, index, { [key]: v });
        if (p.type === 'wall') attachWall(this.doc, p);
      } else p.angle = wrap(v);
    } else if (key === 'north') p.y = -v;
    else if (key === 'name') p.name = v.trim() || p.name;
    else if (isPath(p) && (key === 'level' || key === 'end')) {
      const end = key === 'level' ? 'a' : 'b',
        r = index.get(p[end].room);
      if (r) r.level = v;
      p[key] = v;
    } else if (key === 'kind') setKind(p, v);
    else if (key === 'trigger') {
      if (v) Object.assign(p, { trigger: v, wave: p.wave ?? 1 });
      else release(p);
    } else p[key] = v;
    if (p.type === 'room' && ['angle', 'w', 'h', 'x', 'north'].includes(key)) resizeContents(this.doc, original, p);
    if (p.type && p.type !== 'room' && !isLine(p) && ['x', 'north'].includes(key)) p.parent = roomAt(this.doc, p)?.id ?? null;
    if (key === 'role' && !p.clear && ['arena', 'boss'].includes(v)) p.clear = Math.max(1, Math.floor(this.report.free.get(p.id) || 0));
    if (key === 'shape') this.vertices = false;
    this.finish(before, true);
  }
  context(...args) {
    context(this, ...args);
  }
  hideMenu() {
    hideMenu(this);
  }
  action(id) {
    if (this.testing) return;
    if (id !== 'file' && id !== 'view' && id !== 'spacing') this.hideMenu();
    switch (id) {
      case 'pan':
      case 'select':
        this.setTool(id);
        break;
      case 'save':
        this.save(true);
        break;
      case 'undo':
      case 'redo': {
        if (!this[id].length) return;
        this[id === 'undo' ? 'redo' : 'undo'].push(this.begin());
        this.setTool('select', false);
        this.restore(this[id].pop());
        break;
      }
      case 'all':
        this.setTool('select', false);
        this.select(this.doc.items.map(q => q.id));
        break;
      case 'stepBack': {
        if (this.draft?.points) {
          this.draft.points.pop();
          if (!this.draft.points.length) this.draft = null;
        }
        this.options();
        this.redraw();
        break;
      }
      case 'complete':
        completePolygon(this);
        break;
      case 'grid':
        this.layers.grid = !this.layers.grid;
        this.controls();
        this.redraw();
        break;
      case 'snap':
        this.snap = !this.snap;
        this.controls();
        this.toast('Snapping ' + (this.snap ? 'on' : 'off'));
        break;
      case 'fit':
        this.fit();
        break;
      case 'focus':
        this.focus();
        break;
      case 'actual':
      case 'plus':
      case 'minus': {
        const v = this.view;
        zoomAt(v, { x: v.w / 2, y: v.h / 2 }, id === 'actual' ? 8 : v.zoom * (id === 'plus' ? 1.28 : 1 / 1.28));
        this.redraw();
        break;
      }
      case 'panel':
        this.panel();
        break;
      case 'closePanel':
        this.panel(false);
        break;
      case 'paste':
      case 'duplicate':
      case 'copy':
      case 'cut':
      case 'delete':
        this.arrange(id);
        break;
      case 'addWave': {
        // A pack for the next wave, standing in the area until it is dragged to where it should come from
        const p = this.selected;
        if (p?.type !== 'trigger') return;
        const last = wavesOf(this.doc.items, p).at(-1);
        if (last?.wave >= maxWaves) return this.toast(`A trigger has up to ${maxWaves} waves.`);
        const before = this.begin(),
          wave = (last?.wave ?? 0) + 1,
          side = { x: p.x + ((wave - 1) % 3) * 3, y: p.y + Math.floor((wave - 1) / 3) * 3 },
          at = spawn(this.report.floor, side) ?? p;
        const pack = marker('enemy', round(at.x), round(at.y));
        Object.assign(pack, { name: `Wave ${wave}`, enemy: last?.packs.find(q => q.enemy)?.enemy ?? firstFoe(this.realm), trigger: p.id, wave });
        pack.parent = roomAt(this.doc, pack)?.id ?? null;
        this.doc.items.push(pack);
        this.layers.marks = true;
        this.ids = new Set([pack.id]);
        this.finish(before);
        this.toast(`Wave ${wave} added. Drag it to where it should appear.`);
        break;
      }
      case 'reverse': {
        const p = this.selected,
          before = this.begin();
        if (!p || !isPath(p)) return;
        [p.a, p.b] = [p.b, p.a];
        [p.level, p.end] = [p.end, p.level];
        this.finish(before, true);
        break;
      }
      case 'vertices': {
        const p = this.selected;
        if (!p || p.type !== 'room') return;
        if (!p.points) {
          const before = this.begin();
          changeShape(p, 'polygon');
          this.finish(before, true);
        }
        this.vertices = !this.vertices;
        this.vertexIndex = null;
        this.refreshPanel(true);
        this.redraw();
        this.panel(false);
        break;
      }
      case 'delVertex': {
        const p = this.selected;
        if (!p?.points || this.vertexIndex == null) return;
        if (p.points.length <= 3) {
          this.toast('A room needs at least three corners.');
          return;
        }
        const before = this.begin(),
          points = polygon(p);
        points.splice(this.vertexIndex, 1);
        Object.assign(p, reshape(points, p.angle));
        delete p.anchor;
        this.vertexIndex = null;
        this.finish(before, true);
        break;
      }
      default:
        menuAction(this, id);
    }
  }
  arrange(action) {
    const before = this.begin();
    if (action === 'paste') {
      if (!this.clipboard) return this.toast('Copy something from the plan first.');
      const offset = mulOffset(++this.clipboard.count);
      return this.insert(copies({ items: this.clipboard.items }, new Set(this.clipboard.items.map(p => p.id)), offset), before);
    }
    if (!this.ids.size) return;
    if (action === 'copy' || action === 'cut') {
      const items = copies(this.doc, this.ids, { x: 0, y: 0 }, false);
      if (!items.length) return this.toast('A level has one start and one exit. Move them instead.');
      this.clipboard = { items, count: 0 };
      if (action === 'copy') return this.toast('Copied selection');
    }
    if (action === 'duplicate') return this.insert(copies(this.doc, this.ids, mulOffset(1)), before);
    if (action === 'cut') for (const p of this.doc.items) if (['start', 'exit'].includes(p.type)) this.ids.delete(p.id);
    remove(this.doc, this.ids);
    this.ids.clear();
    this.vertices = false;
    this.finish(before);
  }
  insert(items, before) {
    if (!items.length) return this.toast('A level has one start and one exit. Move them instead.');
    this.doc.items.push(...items);
    const index = byId(this.doc);
    for (const p of items) if (p.trigger && index.get(p.trigger)?.type !== 'trigger') release(p); // pasted into another plan
    this.setTool('select', false);
    const children = new Set(items.filter(p => p.type === 'room').map(p => p.id));
    this.ids = new Set(items.filter(p => !p.parent && !(isLine(p) && children.has(p.a.room) && children.has(p.b.room))).map(p => p.id));
    for (const p of items) if (this.ids.has(p.id) && p.type !== 'room' && !isLine(p)) p.parent = roomAt(this.doc, p)?.id ?? null;
    this.finish(before);
  }
}
const matches = (a, b) => {
  try {
    return same(a, b);
  } catch {
    return false;
  }
};
const mulOffset = count => ({ x: count * 6, y: count * 6 });
