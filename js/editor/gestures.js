import {
  add,
  clamp,
  contains,
  degrees,
  dist,
  local,
  mix,
  mul,
  nearest,
  perp,
  polygon,
  reshape,
  rotate,
  round,
  simple,
  sub,
  unit,
  wrap,
  bounds,
} from './geometry.js';
import {
  attachWall,
  box,
  byId,
  clonePlan,
  endpoints,
  isLine,
  isMarker,
  isPath,
  line,
  marker,
  pin,
  resizeContents,
  resolve,
  roomAt,
  roomCount,
  setKind,
  tools,
  translate,
} from './plan.js';
import { firstFoe } from './foes.js';
import { cursor, findAt, footprint, handleAt, toWorld, zoomAt } from './viewport.js';
import { inspector } from './properties.js';

const coords = (e, el) => {
  const b = el.getBoundingClientRect();
  return { x: e.clientX - b.left, y: e.clientY - b.top };
};
const alt = e => e.altKey || e.metaKey;
const point = p => ({ x: p.x, y: p.y });
const snap = (app, p, e) => {
  const s = app.snap && !alt(e) ? app.grid : 0.01;
  return { x: round(p.x, 1 / s), y: round(p.y, 1 / s) };
};
const align = (p, o, step = 45) => {
  const d = sub(p, o);
  return add(o, rotate({ x: dist(p, o), y: 0 }, round(degrees(d), 1 / step)));
};

// Connect sockets to the room under the cursor. Clicking away from the
// centre lets the designer choose which part of a wall takes a passage.
function socket(app, at, e, previous) {
  if (!alt(e)) {
    const r = roomAt(app.doc, at);
    if (r) {
      const centre = app.report.floor.shapes.get(r.id).center;
      const magnet = Math.min(Math.min(r.w, r.h) * 0.35, Math.max(3, 18 / app.view.zoom));
      if (dist(centre, at) < magnet) return pin(r, centre);
      const a = snap(app, at, e);
      return pin(r, contains(polygon(r), a) ? a : at);
    }
  }
  const q = snap(app, at, e);
  return e.shiftKey && previous ? align(q, previous) : q;
}
function placeDoor(app, at, event) {
  const q = box('door', at.x, at.y, app.defaults.door, 1.35);
  q.angle = at.angle ?? 0;
  let best = 2 + 6 / app.view.zoom;
  if (!alt(event))
    for (const w of app.doc.items.filter(p => p.type === 'wall')) {
      const [a, b] = endpoints(w, app.report.floor.index),
        hit = nearest(at, a, b);
      if (dist(hit, at) >= best) continue;
      Object.assign(q, hit, { angle: degrees(sub(b, a)) });
      best = dist(hit, at);
    }
  return q;
}
function commitItem(app, p) {
  const previous = app.begin();
  if (p.type === 'room') {
    p.name = 'Room ' + String(roomCount(app.doc) + 1).padStart(2, '0');
    p.level = app.defaults.level;
  }
  if (p.type === 'start' || p.type === 'exit') {
    const prior = app.doc.items.find(obj => obj.type === p.type);
    if (prior) {
      Object.assign(prior, point(p), { parent: p.parent });
      p = prior;
    }
  }
  if (p.type === 'enemy') p.enemy = firstFoe(app.realm);
  if (p.type === 'trigger') {
    const others = app.doc.items.filter(obj => obj.type === 'trigger').length;
    if (others) p.name += ' ' + (others + 1);
  }
  if (p.type === 'trigger' || p.type === 'zone') p.parent = roomAt(app.doc, p)?.id ?? null;
  if (isPath(p)) {
    const first = app.report.floor.index.get(p.a.room),
      last = app.report.floor.index.get(p.b.room);
    p.level = first?.level ?? (last && p.type !== 'stairs' ? last.level : app.defaults.level);
    p.end = last?.level ?? (p.type === 'stairs' ? p.level + 3 : p.level);
    if (p.type === 'stairs' && p.level === p.end && first !== last && last) {
      if (p.level <= 247) {
        p.end = last.level = p.level + 3;
        app.toast(last.name + ' raised 3 m · Adjust the two heights in Inspector');
      }
    }
  }
  if (!app.doc.items.includes(p)) app.doc.items.push(p);
  if (isMarker(p)) app.layers.marks = true;
  app.draft = null;
  app.ids = new Set([p.id]);
  app.tab = 'inspector';
  app.setTool('select', false);
  app.finish(previous);
  if (p.type === 'note') {
    app.panel(true);
    document.querySelector('#panel [data-prop=notes]')?.focus();
  }
}
function dragItem(app, d, at, e, tap = false) {
  const type = d.type,
    a = d.from;
  let b = snap(app, at, e);
  if (['room', 'zone', 'trigger'].includes(type)) {
    if (e.shiftKey) {
      const s = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y));
      b = { x: a.x + (b.x < a.x ? -s : s), y: a.y + (b.y < a.y ? -s : s) };
    }
    const mid = tap ? a : mix(a, b),
      size = { room: [42, 36], zone: [8, 6], trigger: [12, 8] }[type];
    const w = tap ? size[0] : Math.abs(a.x - b.x),
      h = tap ? size[1] : Math.abs(a.y - b.y);
    const p = box(type, mid.x, mid.y, w, h);
    if (type === 'room') p.shape = app.defaults.shape;
    if (type === 'zone') setKind(p, app.defaults.kind).shape = app.defaults.form;
    return p;
  }
  if (type === 'wall') return line(type, a, e.shiftKey ? align(b, a) : b, app.defaults.wall);
  const end = socket(app, at, e, a);
  return { ...line(type, d.first, end, app.defaults[type]), way: app.defaults.way };
}

export function completePolygon(app) {
  const d = app.draft;
  if (d?.type !== 'polygon') return;
  if (d.points.length < 3) {
    app.toast('Choose at least three corners.');
    return;
  }
  if (!simple(d.points)) {
    app.toast('Edges cross. Remove the last corner with Backspace.');
    return;
  }
  const shape = reshape(d.points);
  if (!shape || shape.w < 0.5 || shape.h < 0.5) {
    app.toast('Draw a larger floor.');
    return;
  }
  commitItem(app, Object.assign(box('room', 0, 0, 1, 1), shape));
}

function drawDown(app, at, e) {
  const type = app.tool,
    snapped = snap(app, at, e);
  if (type === 'polygon') {
    const d = (app.draft ??= { type, points: [] });
    let q = snapped;
    if (e.shiftKey && d.points.length) q = align(q, d.points.at(-1));
    if (
      d.points.length >= 3 &&
      (dist(at, d.points[0]) * app.view.zoom < (e.pointerType === 'touch' ? 20 : 11) || dist(q, d.points[0]) < 0.01)
    ) {
      completePolygon(app);
      return;
    }
    if (d.points.length && dist(d.points.at(-1), q) < 0.01) return;
    if (d.points.length >= 128) {
      app.toast('Close the room at 128 corners.');
      return;
    }
    d.points.push(q);
    d.to = q;
    app.options();
    app.redraw();
    return;
  }
  if (isMarker({ type }) || type === 'door') {
    const p = type === 'door' ? placeDoor(app, snapped, e) : marker(type, snapped.x, snapped.y);
    p.parent = roomAt(app.doc, p)?.id ?? null;
    commitItem(app, p);
    return;
  }
  const twoClick = app.draft?.wait && app.draft.type === type;
  if (!twoClick) {
    const first = isPath({ type }) ? socket(app, at, e) : snapped;
    app.draft = { type, first, from: resolve(first, app.report.floor.index), to: snapped };
  }
  return { kind: 'draw', twoClick };
}

function drawMove(app, at, event) {
  const d = app.draft;
  if (!d) return;
  d.to = snap(app, at, event);
  if (d.type === 'polygon') {
    if (event.shiftKey && d.points.length) d.to = align(d.to, d.points.at(-1));
  } else if (d.type !== 'measure' && d.type !== 'marquee') d.item = dragItem(app, d, at, event);
  app.redraw();
}
function drawUp(app, g, at, event) {
  const d = app.draft;
  if (!d) return;
  drawMove(app, at, event);
  const click = !g.moved && !g.twoClick;
  if (d.type === 'measure') {
    d.wait = click;
    d.fixed = !click;
    if (d.fixed) app.toast(`${round(dist(d.from, d.to))} m · Click to measure again`);
    return;
  }
  if (isLine({ type: d.type }) && click) {
    d.wait = true;
    app.tip('Click the other end · Esc to cancel');
    return;
  }
  const p = dragItem(app, d, at, event, click);
  if (isLine(p) ? dist(...endpoints(p, app.report.floor.index)) < 0.5 : p.w < 0.5 || p.h < 0.5) {
    app.toast('Draw a longer section or hold Alt to ignore snapping.');
    app.draft = null;
    app.tip();
    app.redraw();
    return;
  }
  if (p.type === 'wall') attachWall(app.doc, p, alt(event));
  commitItem(app, p);
}

function adjust(app, g, at, e) {
  const h = g.handle,
    p = app.selected,
    original = g.original;
  if (!p) return;
  const q = snap(app, at, e);
  if (h.key === 'resize') {
    // Work in the unrotated frame. The opposite corner remains fixed.
    const o = original,
      u = local(o, q);
    let w = h.dx ? Math.max(0.55, h.dx * u.x + o.w / 2) : o.w;
    let depth = h.dy ? Math.max(0.55, h.dy * u.y + o.h / 2) : o.h;
    if (e.shiftKey && h.dx && h.dy) {
      const factor = Math.max(w / o.w, depth / o.h);
      w = o.w * factor;
      depth = o.h * factor;
    }
    if (p.type === 'door') w = Math.max(1, Math.min(300, w));
    const centre = add(o, rotate({ x: (h.dx * (w - o.w)) / 2, y: (h.dy * (depth - o.h)) / 2 }, o.angle));
    Object.assign(p, centre, { w, h: depth });
    resizeContents(app.doc, o, p);
  } else if (h.key === 'rotate') {
    const base = degrees(sub(g.start, p));
    const angle = original.angle + degrees(sub(at, p)) - base;
    p.angle = wrap(e.shiftKey ? round(angle, 1 / 45) : alt(e) ? round(angle, 10) : round(angle, 1 / 5));
    resizeContents(app.doc, original, p);
    app.tip(p.angle + '° · Shift for 45°');
  } else if (h.key === 'vertex' || h.key === 'insert') {
    const list = polygon(original);
    if (h.key === 'insert') list.splice(h.i + 1, 0, q);
    else list[h.i] = q;
    const shape = reshape(list, original.angle);
    if (!shape || !simple(list)) {
      app.tip('These edges would cross');
      return;
    }
    Object.assign(p, shape);
    delete p.anchor;
    app.vertexIndex = h.key === 'insert' ? h.i + 1 : h.i;
    app.tip();
  } else if (h.key === 'width') {
    const [a, b] = endpoints(p, byId(app.doc));
    const n = perp(unit(sub(b, a))),
      l = sub(q, a);
    p.width = clamp(round(Math.abs(l.x * n.x + l.y * n.y) * 2), p.type === 'wall' ? 0.1 : 1, 300);
  } else {
    const index = byId(app.doc),
      other = resolve(p[h.key === 'a' ? 'b' : 'a'], index);
    const socketAt = p.type === 'wall' ? q : socket(app, at, e, other);
    if (dist(resolve(socketAt, index), other) < 0.5) return;
    p[h.key] = socketAt;
    if (p.type === 'wall') attachWall(app.doc, p, alt(e));
    const r = index.get(socketAt.room);
    if (r) app.guide = resolve(socketAt, index);
  }
}

function mouseMove(app, g, at, e) {
  const before = g.before;
  app.doc = clonePlan(before.doc);
  app.guide = null;
  if (g.kind === 'handle') adjust(app, g, at, e);
  else {
    const diff = sub(at, g.start);
    const delta = snap(app, diff, e);
    if (e.shiftKey && !g.shift) {
      if (Math.abs(delta.x) > Math.abs(delta.y)) delta.y = 0;
      else delta.x = 0;
    }
    translate(app.doc, app.ids, delta);
    for (const p of app.doc.items) if (app.ids.has(p.id) && p.type === 'wall') attachWall(app.doc, p, alt(e));
    for (const p of app.doc.items)
      if (app.ids.has(p.id) && !isLine(p) && p.type !== 'room' && !p.parent) {
        if (p.type === 'door') {
          const q = placeDoor(app, p, e);
          Object.assign(p, point(q), { angle: q.angle });
        }
        p.parent = roomAt(app.doc, p)?.id ?? null;
      }
  }
  app.refresh(false);
  const p = app.selected;
  if (p) {
    const values = { ...p, north: -p.y };
    if (isLine(p)) {
      const [a, b] = endpoints(p, app.report.floor.index);
      values.length = dist(a, b);
      values.angle = wrap(degrees(sub(b, a)));
    }
    for (const el of document.querySelectorAll('#panel input[type=number]')) {
      const value = values[el.dataset.prop];
      if (Number.isFinite(value)) el.value = round(value);
    }
  }
}

function selectionDown(app, at, e) {
  const h = handleAt(app, at, e.pointerType === 'touch' ? 13 : 8);
  if (h) {
    app.vertexIndex = h.key === 'vertex' ? h.i : null;
    return { kind: 'handle', handle: h, before: app.begin(), original: app.selected };
  }
  const p = findAt(app, at, e.pointerType === 'touch');
  if (!p) {
    if (!e.shiftKey) app.select([]);
    app.draft = { type: 'marquee', from: at, to: at };
    return { kind: 'marquee', last: new Set(app.ids) };
  }
  if (e.shiftKey) {
    const ids = new Set(app.ids);
    if (ids.has(p.id)) ids.delete(p.id);
    else ids.add(p.id);
    app.select(ids);
    if (!ids.has(p.id)) return;
  } else if (!app.ids.has(p.id)) app.select([p.id]);
  return { kind: 'move', before: app.begin(), hit: p.id, shift: e.shiftKey };
}

export function interactions(app) {
  const { canvas, nav, view } = app;
  const touches = new Map();
  let g,
    space = false,
    pinch;
  function cancel() {
    if (g?.before && g.moved) app.doc = g.before.doc;
    g = null;
    pinch = null;
    app.guide = null;
    app.draft = null;
    app.tip();
    app.refresh();
  }
  app.cancel = cancel;
  canvas.addEventListener('pointerdown', e => {
    if (e.button === 2) return;
    if (document.activeElement?.matches('input,textarea,select')) document.activeElement.blur();
    canvas.focus({ preventScroll: true });
    const pos = coords(e, canvas),
      at = toWorld(view, pos);
    touches.set(e.pointerId, pos);
    canvas.setPointerCapture(e.pointerId);
    if (touches.size >= 2) {
      const [u, v] = touches.values();
      const path = app.draft?.type === 'polygon' ? app.draft : null;
      cancel();
      app.draft = path;
      pinch = { d: Math.max(1, dist(u, v)), zoom: view.zoom, anchor: toWorld(view, mix(u, v)) };
      return;
    }
    app.pointer = at;
    let data;
    if (e.button === 1 || space || app.tool === 'pan') {
      data = { kind: 'pan', startView: point(view) };
      canvas.style.cursor = 'grabbing';
    } else if (app.tool === 'select') data = selectionDown(app, at, e);
    else data = drawDown(app, at, e);
    g = data && { ...data, id: e.pointerId, start: at, pos, moved: false };
  });
  canvas.addEventListener('pointermove', e => {
    const pos = coords(e, canvas),
      at = toWorld(view, pos);
    app.pointer = at;
    if (touches.has(e.pointerId)) touches.set(e.pointerId, pos);
    if (pinch && touches.size >= 2) {
      const [u, v] = touches.values();
      view.zoom = clamp((pinch.zoom * dist(u, v)) / pinch.d, 0.025, 120);
      Object.assign(view, add(view, sub(pinch.anchor, toWorld(view, mix(u, v)))));
      app.redraw();
      return;
    }
    document.querySelector('#position').textContent = `E ${round(at.x, 10)}   N ${round(-at.y, 10)}  m`;
    if (!g) {
      app.hover = null;
      app.guide = null;
      if (app.tool === 'select') {
        const h = handleAt(app, at),
          p = findAt(app, at);
        app.hover = p?.id;
        canvas.style.cursor = h ? cursor(app.selected, h) : space ? 'grab' : p ? 'move' : 'default';
      } else if (app.tool !== 'pan') {
        canvas.style.cursor = space ? 'grab' : 'crosshair';
        if (app.draft && !app.draft.fixed) drawMove(app, at, e);
        else if (!app.draft) app.guide = snap(app, at, e);
      }
      app.redraw();
      return;
    }
    if (g.id !== e.pointerId) return;
    g.moved ||= dist(pos, g.pos) > 3;
    if (!g.moved) return;
    if (g.kind === 'pan') {
      Object.assign(view, sub(g.startView, mul(sub(pos, g.pos), 1 / view.zoom)));
      app.redraw();
    } else if (g.kind === 'draw' || g.kind === 'marquee') drawMove(app, at, e);
    else mouseMove(app, g, at, e);
  });
  canvas.addEventListener('pointerup', e => {
    touches.delete(e.pointerId);
    if (pinch) {
      if (!touches.size) pinch = null;
      return;
    }
    if (g?.id !== e.pointerId) return;
    const pos = coords(e, canvas),
      at = toWorld(view, pos);
    const operation = g;
    g = null;
    app.guide = null;
    const { kind, moved, before } = operation;
    if (kind === 'pan') canvas.style.cursor = app.tool === 'pan' || space ? 'grab' : 'default';
    else if (kind === 'draw') drawUp(app, operation, at, e);
    else if (kind === 'marquee') {
      app.draft = null;
      const many = operation.last,
        extent = bounds([operation.start, at]);
      if (moved)
        for (const p of app.doc.items) {
          const b = bounds(footprint(p, app.report.floor.index));
          if (b.x0 >= extent.x0 && b.x1 <= extent.x1 && b.y0 >= extent.y0 && b.y1 <= extent.y1) many.add(p.id);
        }
      app.select(many);
    } else if (moved) {
      mouseMove(app, operation, at, e);
      app.guide = null;
      app.tip();
      app.finish(before, true);
    } else if (kind === 'move' && !e.shiftKey && app.ids.size > 1) app.select([operation.hit]);
    else if (kind === 'handle') {
      if (operation.handle.key === 'insert') {
        adjust(app, operation, operation.handle, { altKey: true });
        app.finish(before, true);
      } else if (app.vertices) inspector(app, true);
    }
    app.redraw();
  });
  function release(e) {
    touches.delete(e.pointerId);
    if (g?.id === e.pointerId) cancel();
    if (!touches.size) pinch = null;
  }
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('lostpointercapture', release);
  canvas.addEventListener('pointerleave', () => {
    if (g) return;
    app.hover = null;
    app.guide = null;
    app.redraw();
    document.querySelector('#position').textContent = '';
  });
  canvas.addEventListener('contextmenu', e => {
    e.preventDefault();
    const pos = coords(e, canvas),
      at = toWorld(view, pos);
    if (app.draft) {
      cancel();
      return;
    }
    const h = handleAt(app, at);
    if (h?.key === 'vertex') {
      app.vertexIndex = h.i;
      app.action('delVertex');
      return;
    }
    if (app.tool !== 'select') {
      app.setTool('select');
      return;
    }
    const p = findAt(app, at);
    if (p && !app.ids.has(p.id)) app.select([p.id]);
    app.context(p, e.clientX, e.clientY, at);
  });
  canvas.addEventListener('dblclick', e => {
    if (app.tool === 'polygon') completePolygon(app);
    else if (app.selected && app.tool === 'select' && !app.vertices) {
      app.focus();
      app.panel(true);
    }
  });
  canvas.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      if (g && g.kind !== 'pan') return;
      const dy = e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 200 : 1);
      zoomAt(view, coords(e, canvas), view.zoom * Math.exp(-clamp(dy * (e.ctrlKey ? 0.008 : 0.0016), -0.66, 0.66)));
      app.redraw();
    },
    { passive: false },
  );
  function navigate(e) {
    const q = toWorld(app.mini, coords(e, nav));
    Object.assign(view, q);
    app.redraw();
  }
  nav.onpointerdown = e => {
    nav.setPointerCapture(e.pointerId);
    navigate(e);
  };
  nav.onpointermove = e => {
    if (nav.hasPointerCapture(e.pointerId)) navigate(e);
  };
  nav.onkeydown = e => {
    if (e.key === 'Enter') app.fit();
  };
  window.addEventListener('blur', () => {
    space = false;
    if (g) cancel();
    touches.clear();
  });
  window.addEventListener('keyup', e => {
    if (e.code === 'Space') {
      space = false;
      canvas.style.cursor = app.tool === 'pan' ? 'grab' : app.tool === 'select' ? 'default' : 'crosshair';
    }
  });
  window.addEventListener('keydown', e => {
    if (app.testing || document.querySelector('dialog[open]')) return;
    const typing = e.target.matches('input,select,textarea,[contenteditable=true]');
    const ctrl = e.ctrlKey || e.metaKey;
    if (typing && !(ctrl && e.key.toLowerCase() === 's')) {
      if (e.key === 'Escape' || (e.key === 'Enter' && e.target.nodeName === 'INPUT')) e.target.blur();
      return;
    }
    if (app.popover && e.key === 'Escape') {
      app.hideMenu();
      return;
    }
    if (g && e.key !== 'Escape') return;
    if (e.altKey && e.key !== 'Alt') return;
    const key = e.key.toLowerCase();
    if (ctrl) {
      const action = {
        z: e.shiftKey ? 'redo' : 'undo',
        y: 'redo',
        s: 'save',
        d: 'duplicate',
        n: 'new',
        o: 'library',
        e: 'export',
        a: 'all',
        c: 'copy',
        v: 'paste',
        x: 'cut',
      }[key];
      if (action) {
        e.preventDefault();
        if (typing) e.target.blur();
        if (action === 'undo' && app.draft?.type === 'polygon') app.action('stepBack');
        else app.action(action);
      }
      return;
    }
    if (key === 'escape') {
      if (g || app.draft) {
        const measuring = app.tool === 'measure';
        cancel();
        if (measuring) app.setTool('select');
      } else if (app.vertices) {
        app.vertices = false;
        app.vertexIndex = null;
        app.refresh();
      } else if (app.tool !== 'select') app.setTool('select');
      else if (document.querySelector('#editor').classList.contains('show-panel')) app.panel(false);
      else app.select([]);
      return;
    }
    if (e.code === 'Space') {
      e.preventDefault();
      space = true;
      canvas.style.cursor = 'grab';
      return;
    }
    const arrow = { arrowup: [0, -1], arrowdown: [0, 1], arrowleft: [-1, 0], arrowright: [1, 0] }[key];
    if (arrow) {
      e.preventDefault();
      const dir = { x: arrow[0], y: arrow[1] };
      if (app.ids.size && app.tool === 'select') app.nudge(mul(dir, (app.snap ? app.grid : 0.1) * (e.shiftKey ? 5 : 1)));
      else {
        Object.assign(view, add(view, mul(dir, 50 / view.zoom)));
        app.redraw();
      }
      return;
    }
    if (key === 'backspace' || key === 'delete') {
      e.preventDefault();
      app.action(app.draft?.type === 'polygon' ? 'stepBack' : app.vertices && app.vertexIndex != null ? 'delVertex' : 'delete');
      return;
    }
    if (key === 'enter' && app.draft?.type === 'polygon') {
      e.preventDefault();
      completePolygon(app);
      return;
    }
    const action = {
      '?': 'help',
      f: 'fit',
      '.': 'focus',
      x: 'snap',
      g: 'grid',
      '+': 'plus',
      '=': 'plus',
      '-': 'minus',
      0: 'fit',
      f5: 'play',
      i: 'panel',
    }[key];
    if (action) {
      e.preventDefault();
      if (!e.repeat) app.action(action);
      return;
    }
    const tool = Object.keys(tools).find(t => tools[t][1].toLowerCase() === key);
    if (tool && !e.repeat) {
      e.preventDefault();
      app.setTool(tool);
    }
  });
}
