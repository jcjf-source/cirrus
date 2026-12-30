import {
  add,
  bounds,
  clamp,
  degrees,
  dir,
  dist,
  edges,
  expand,
  mix,
  mul,
  overlap,
  perp,
  polygon,
  rad,
  round,
  signedArea,
  strip,
  sub,
  unit,
  world,
} from './geometry.js';
import { endpoints, isLine, isMarker, isPath, middle, origin, wavesOf } from './plan.js';
import { handles, navigatorView, toScreen, toWorld } from './viewport.js';
import { onPath } from './floor.js';
import { strokes } from './icons.js';
import { colourOf, colours } from './shell.js';

const ink = '#0e131b',
  gold = '#ffcf7c',
  pale = '#e4ebed',
  faint = '#b6c8d8';
const mono = 'ui-monospace, "Liberation Mono", monospace';
const type = 'Book, Georgia, serif';
const style = {
  hall: ['#354d65', '#25394e', '#8da8c1'],
  arena: ['#36526d', '#253c54', '#9bb9d2'],
  gallery: ['#304654', '#213342', '#80a4b0'],
  vault: ['#56433e', '#392d2f', '#cca776'],
  quay: ['#325856', '#203c43', '#8dc4b1'],
  boss: ['#594253', '#392b40', '#d2939d'],
};
const zoneText = { architecture: '#e7daff', hazard: '#ffd3b8', objective: '#ffe9ad', guide: '#ecd9b4' };
const shapes = new Map();
function strokeIcon(g, id, x, y, size, colour, weight = 1.85) {
  if (!shapes.has(id)) shapes.set(id, new Path2D(strokes[id]));
  g.save();
  g.translate(x - size / 2, y - size / 2);
  g.scale(size / 24, size / 24);
  g.strokeStyle = colour;
  g.lineWidth = weight;
  g.stroke(shapes.get(id));
  g.restore();
}
function pen(g, colour, w = 1, dash = []) {
  g.lineWidth = w;
  g.strokeStyle = colour;
  g.setLineDash(dash);
  g.stroke();
  if (dash.length) g.setLineDash([]);
}
function fill(g, colour) {
  g.fillStyle = colour;
  g.fill();
}
function trace(g, poly, close = true) {
  g.beginPath();
  for (const p of poly) g.lineTo(p.x, p.y);
  if (close) g.closePath();
}
const line = (g, a, b, colour, w, dash) => {
  trace(g, [a, b], false);
  pen(g, colour, w, dash);
};
function circle(g, p, radius, colour, edge, w = 1, dash = []) {
  g.beginPath();
  g.arc(p.x, p.y, Math.max(0.01, radius), 0, Math.PI * 2);
  if (colour) fill(g, colour);
  if (edge) pen(g, edge, w, dash);
}
function rect(g, x, y, w, h, colour, edge, radius = 0) {
  g.beginPath();
  g.roundRect(x, y, w, h, Math.min(radius, Math.abs(w) / 2, Math.abs(h) / 2));
  if (colour) fill(g, colour);
  if (edge) pen(g, edge);
}
function text(g, at, str, font, colour, shadow = false) {
  g.font = font;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  if (shadow) {
    g.strokeStyle = '#0b111bd9';
    g.lineWidth = 3.5;
    g.strokeText(str, at.x, at.y);
  }
  g.fillStyle = colour;
  g.fillText(str, at.x, at.y);
}
function tag(g, at, str, colour = gold, fill = '#1d222afa') {
  const font = 'bold 11px ' + mono;
  g.font = font;
  const width = g.measureText(str).width + 14;
  rect(g, at.x - width / 2, at.y - 10, width, 20, fill, colour + '65', 4);
  text(g, { x: at.x, y: at.y + 0.5 }, str, font, colour);
}

export function prepare(canvas, width, height, ratio = Math.min(2, devicePixelRatio || 1)) {
  const w = Math.max(1, Math.round(width * ratio)),
    h = Math.max(1, Math.round(height * ratio));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const g = canvas.getContext('2d');
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  return g;
}

export function scaleLength(zoom) {
  let n = 10 ** Math.floor(Math.log10(78 / zoom));
  if (n * zoom < 20) n *= 5;
  else if (n * zoom < 42) n *= 2;
  return round(n, 1000);
}

function backdrop(g, v, grid) {
  const { w, h, zoom } = v;
  const light = g.createRadialGradient(w * 0.45, h * 0.5, 1, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
  light.addColorStop(0, '#172331');
  light.addColorStop(0.7, '#111b27');
  light.addColorStop(1, '#101822');
  g.fillStyle = light;
  g.fillRect(0, 0, w, h);
  if (!grid) return;
  let step = zoom * grid;
  while (step < 10) step *= step < 3 ? 5 : 2;
  const axis = toScreen(v, { x: 0, y: 0 });
  const snap = x => Math.floor(x) + 0.5;
  const start = (p, t) => snap(p - Math.ceil(p / t) * t);
  for (const [interval, colour] of [
    [step, '#9abad112'],
    [step * 5, '#a8c4d717'],
  ]) {
    const sx = start(axis.x, interval),
      sy = start(axis.y, interval);
    g.beginPath();
    for (let x = sx; x < w; x += interval) {
      g.moveTo(snap(x), 0);
      g.lineTo(snap(x), h);
    }
    for (let y = sy; y < h; y += interval) {
      g.moveTo(0, snap(y));
      g.lineTo(w, snap(y));
    }
    pen(g, colour);
    if (interval === step) continue;
    g.beginPath();
    for (let x = sx; x < w; x += interval)
      for (let y = sy; y < h; y += interval) {
        const tx = snap(x),
          ty = snap(y);
        g.moveTo(tx - 2.5, ty);
        g.lineTo(tx + 2.5, ty);
        g.moveTo(tx, ty - 2.5);
        g.lineTo(tx, ty + 2.5);
      }
    pen(g, '#91b3cc42');
  }
}

// Flagstones use a fixed physical size at every scale. Alternate courses
// are offset. The lighter band at the perimeter leaves the room readable.
function flags(g, box, v, grey = false) {
  const s = Math.max(6, v.zoom * 2.4);
  const firstX = Math.max(box.x0, -s),
    firstY = Math.max(box.y0, -s);
  const lastX = Math.min(box.x1, v.w + s),
    lastY = Math.min(box.y1, v.h + s);
  g.beginPath();
  for (let j = 0, y = firstY; y <= lastY; y += s, j++) {
    g.moveTo(firstX, y);
    g.lineTo(lastX, y);
    for (let x = firstX + (j % 2 ? s * 0.8 : 0); x <= lastX; x += s * 1.6) {
      g.moveTo(x, y);
      g.lineTo(x, y + s);
    }
  }
  pen(g, grey ? '#14273770' : '#101e303d', 0.7);
}

function radial(g, centre, radius, color) {
  for (const q of [1, 0.9, 0.65, 0.25]) circle(g, centre, q * radius, null, color, 0.85);
  g.beginPath();
  const count = radius < 36 ? 16 : 32;
  for (let i = 0; i < count; i++) {
    const v = dir((i * 360) / count);
    const point = r => add(centre, mul(v, r * radius));
    let p = point(i % 4 ? 0.9 : 0.65);
    g.moveTo(p.x, p.y);
    p = point(1);
    g.lineTo(p.x, p.y);
    if (i % 4 === 0) {
      const a = add(centre, mul(dir((i * 360) / count - 12), radius * 0.25));
      const b = add(centre, mul(dir((i * 360) / count + 12), radius * 0.25));
      p = point(0.65);
      g.moveTo(a.x, a.y);
      g.lineTo(p.x, p.y);
      g.lineTo(b.x, b.y);
    }
  }
  pen(g, color, 0.8);
}

function drawRoom(g, c, v, active, hover, layers) {
  const S = p => toScreen(v, p),
    p = c.item;
  const poly = c.poly.map(S),
    centre = S(c.center),
    box = bounds(poly);
  const radius = Math.min(p.w, p.h) * v.zoom * 0.5;
  const [field, shade, edge] = style[p.role];
  const tone = active ? gold : hover ? pale : edge;
  const gradient = g.createRadialGradient(centre.x, centre.y, 0, centre.x, centre.y, Math.max(radius * 1.45, 0.5));
  gradient.addColorStop(0, active ? '#665039' : field);
  gradient.addColorStop(1, active ? '#3a332d' : shade);
  trace(g, poly);
  fill(g, gradient);
  if (layers.detail && radius > 16) {
    g.save();
    g.clip();
    flags(g, box, v);
    trace(g, poly);
    pen(g, '#0c162491', clamp(3.8 * v.zoom, 7, 24));
    trace(g, poly);
    pen(g, active ? '#ffd59444' : '#c8d5dd25', clamp(2.9 * v.zoom, 4, 20));
    trace(g, poly);
    pen(g, active ? '#4c4032' : shade, clamp(2.5 * v.zoom, 3, 18));
    if (radius > 34) radial(g, centre, radius * 0.64, active ? '#f0c78036' : '#9bb8cb38');
    if (v.zoom > 2.1 && radius > 45) {
      // Paired inset corner stones along the inside edge of a bay.
      const orientation = Math.sign(signedArea(poly));
      for (const [a, b] of edges(poly)) {
        if (dist(a, b) < 14) continue;
        const u = unit(sub(b, a)),
          n = mul(perp(u), orientation);
        const count = Math.max(1, Math.round(dist(a, b) / (v.zoom * 7.7)));
        const s = clamp(v.zoom * 0.62, 2, 6);
        for (let i = 0; i < count; i++) {
          const q = add(mix(a, b, (i + 0.5) / count), mul(n, s * 2.15));
          circle(g, q, s * 1.15, '#121c26', tone + '6b', 0.85);
          circle(g, q, s * 0.49, tone + '94');
        }
      }
    }
    g.restore();
  }
  trace(g, poly);
  pen(g, tone, active ? 1.9 : 1.2);
  if (p.clear && layers.combat && radius > 20) {
    const r = (p.clear / 2) * v.zoom;
    circle(g, centre, r, active ? '#db9c3911' : '#182e4515', active ? '#ffda97bb' : '#d2e1f18a', 1.05, [5, 5]);
  }
}

function drawRoad(g, c, v, active, hover) {
  const S = p => toScreen(v, p),
    p = c.item;
  const road = c.poly.map(S);
  const stair = p.type === 'stairs',
    bridge = p.type === 'bridge',
    secret = p.way === 'secret';
  const tone = active ? gold : hover ? pale : secret ? '#bb9a72' : bridge || stair ? '#9aafc4' : '#7d9cad';
  trace(g, road);
  fill(g, active ? '#584532' : secret ? '#433830' : bridge ? '#334659' : '#2c4052');
  pen(g, tone, 1.25, secret ? [6, 4] : []);
  const w = p.width * v.zoom,
    L = c.span * v.zoom;
  if (w < 4) return;
  const axis = S(c.a);
  g.save();
  g.translate(axis.x, axis.y);
  g.rotate(degrees(c.forward) * rad);
  // Irregular hatch on a secret walk, continuous kerbs on a corridor.
  for (const sign of [-1, 1]) {
    const y = sign * (w / 2 - clamp(v.zoom * 0.85, 1.5, w * 0.2));
    line(g, { x: 0, y }, { x: L, y }, tone + '84', 0.9);
  }
  if (bridge || stair) {
    const count = stair && c.rise ? c.steps : clamp(Math.round(c.span / 1.8), 3, 145);
    const lo = stair && c.rise ? c.s0 * v.zoom : 0,
      len = stair && c.rise ? c.flight * v.zoom : L;
    g.beginPath();
    for (let j = 0; j <= count; j += Math.max(1, Math.ceil((count * 1.9) / (len || 1)))) {
      const x = lo + (len * j) / count;
      g.moveTo(x, -w * 0.44);
      g.lineTo(x, w * 0.44);
    }
    pen(g, stair ? '#c8d6dfaa' : '#b5cadd40', 0.9);
    if (stair) {
      g.translate(lo + len / 2, 0);
      if (c.rise < 0) g.rotate(Math.PI);
      const d = clamp(len * 0.42, 5, 35);
      trace(
        g,
        [
          { x: -d, y: 0 },
          { x: d, y: 0 },
          { x: d - 4, y: -4 },
          { x: d, y: 0 },
          { x: d - 4, y: 4 },
        ],
        false,
      );
      pen(g, '#0c1628', 3);
      pen(g, '#f0cd92', 1.65);
    }
  } else {
    line(g, { x: 0, y: 0 }, { x: L, y: 0 }, tone + '95', 1, [4, 5]);
  }
  if (p.way === 'main' && !stair && w > 11 && L > 15) {
    const x = (c.entry + c.leave) * v.zoom * 0.5;
    for (const offset of [-3, 2]) {
      trace(
        g,
        [
          { x: x + offset - 2, y: -4 },
          { x: x + offset + 2, y: 0 },
          { x: x + offset - 2, y: 4 },
        ],
        false,
      );
      pen(g, '#152337', 3.25);
      pen(g, active ? gold : '#cedbe5', 1.45);
    }
  }
  g.restore();
}

function drawBoundary(g, s, view, chosen) {
  const a = toScreen(view, s.a),
    b = toScreen(view, s.b),
    size = dist(a, b);
  if (size < 1) return;
  const active = chosen.has(s.source.item.id);
  const width = clamp(view.zoom * 0.62, 1.9, 7);
  line(g, a, b, '#090f18', width + 2.1);
  line(g, a, b, s.cliff ? '#ed8a79' : active ? gold : isPath(s.source.item) ? '#92a5b8' : '#bbcad8', width);
  if (size < 11 || view.zoom < 2.4) return;
  const n = mul(s.n, width * 0.46),
    count = clamp(Math.round(size / (view.zoom * 3)), 2, 105);
  g.beginPath();
  for (let i = 1; i < count; i++) {
    const u = mix(a, b, i / count),
      p = add(u, n),
      q = sub(u, n);
    g.moveTo(p.x, p.y);
    g.lineTo(q.x, q.y);
  }
  pen(g, '#1c283ca0', 0.9);
}

// Fill when it blocks the way, fill when it does not, and the strength of the hatching
const zoneInk = {
  architecture: ['#403b53', '#4d465756', '47'],
  hazard: ['#8c2f17', '#c5421a80', '70'],
  objective: ['#5c4617', '#7a5c1c70', ''],
  guide: ['#a5824a', '#a5824a80', ''],
};
function drawObject(g, p, v, active, over) {
  const at = toScreen(v, p);
  if (isMarker(p)) {
    const tone = colours[p.type],
      size = clamp(8.5 + v.zoom, 9.5, 14.5) + (over ? 2 : 0);
    if (p.type === 'enemy' && active) circle(g, at, p.radius * v.zoom, '#fc75642e', '#ff8a80', 1.25, [4, 3]);
    if (active) circle(g, at, size + 4, '#d6a34b52', gold, 2);
    circle(g, at, size + 1.25, '#11161e', null);
    circle(g, at, size, '#131c27', tone, 1.45);
    circle(g, at, size - 1, tone + '21', null);
    strokeIcon(g, p.type, at.x, at.y, size * 1.23, tone, 2);
    if (p.type === 'enemy' && p.count > 1 && v.zoom >= 2.8) {
      const q = { x: at.x + size * 0.82, y: at.y - size * 0.74 };
      circle(g, q, 6.8, tone, '#131921', 1.2);
      text(g, { x: q.x, y: q.y + 0.5 }, String(p.count), 'bold 10px ' + mono, ink);
    }
    if (p.trigger && v.zoom >= 2.8) {
      const q = { x: at.x + size * 0.82, y: at.y + size * 0.86 };
      rect(g, q.x - 10, q.y - 6.5, 20, 13, colours.trigger, '#131921', 4);
      text(g, { x: q.x, y: q.y + 0.5 }, 'W' + p.wave, 'bold 9.5px ' + mono, ink);
    }
    return;
  }
  const w = p.w * v.zoom,
    h = p.h * v.zoom;
  const tone = active ? gold : over ? pale : colourOf(p);
  g.save();
  g.translate(at.x, at.y);
  g.rotate(p.angle * rad);
  if (p.type === 'door') {
    const t = clamp(h / 2, 3, 10);
    rect(g, -w / 2, -t, w, 2 * t, '#20282d');
    for (const x of [-w / 2, w / 2]) rect(g, x - 2, -t - 1, 4, 2 * t + 2, tone, ink, 0.5);
    line(g, { x: -w / 2, y: 0 }, { x: w / 2, y: 0 }, tone, 1.25, p.hidden ? [2, 2] : []);
    g.beginPath();
    g.arc(-w / 2, 0, w, 0, Math.PI / 2);
    g.lineTo(-w / 2, 0);
    pen(g, tone + 'b0', 1);
  } else if (p.type === 'trigger') {
    rect(g, -w / 2, -h / 2, w, h, active ? '#ffcf7c1f' : '#cbe86b1f');
    g.beginPath();
    g.rect(-w / 2, -h / 2, w, h);
    pen(g, tone, active || over ? 2 : 1.5, [8, 4]);
    g.rotate(-p.angle * rad);
    strokeIcon(g, 'trigger', 0, 0, clamp(Math.min(w, h) * 0.5, 9, 20), tone, 2);
  } else {
    const [tint, clear, hatch] = zoneInk[p.kind];
    const outline = () => {
      g.beginPath();
      if (p.shape === 'round') g.ellipse(0, 0, w / 2, h / 2, 0, 0, 2 * Math.PI);
      else g.rect(-w / 2, -h / 2, w, h);
    };
    outline();
    fill(g, p.solid ? tint : clear);
    if (hatch) {
      g.save();
      g.clip();
      g.beginPath();
      for (let x = -w / 2 - h; x < w / 2; x += Math.max(8, v.zoom * 0.9)) {
        g.moveTo(x, h / 2);
        g.lineTo(x + h, -h / 2);
      }
      pen(g, tone + hatch, p.kind === 'hazard' ? 2.5 : 1);
      g.restore();
    }
    outline();
    pen(g, tone, p.kind === 'guide' && !active ? 0.8 : 1.3, p.solid || p.kind !== 'architecture' ? [] : [4, 4]);
    // A lamp is about a metre wide. Keep it in sight when the whole level is on screen.
    if (p.kind === 'objective') {
      const size = clamp(Math.min(w, h) * 0.3, 4.8, 9);
      const star = Array.from({ length: 8 }, (_, i) => mul(dir(i * 45 - 90 - p.angle), i % 2 ? size * 0.4 : size));
      trace(g, star);
      fill(g, tone);
      pen(g, ink, 0.8);
    }
  }
  g.restore();
}

// Lay type out in screen space so it stays legible at different scales.
// At atlas scale, leaders carry long names beyond the walls.
function labels(g, app, view, cells) {
  const { doc, selected, layers } = app;
  const S = p => toScreen(view, p);
  const busy = layers.marks
    ? doc.items.filter(p => isMarker(p) || p.type === 'trigger').map(p => {
        const q = S(p);
        if (p.type === 'trigger') return { x0: q.x - 50, x1: q.x + 50, y0: q.y - 14, y1: q.y + 28 };
        return { x0: q.x - 14, x1: q.x + 14, y0: q.y - 14, y1: q.y + 14 };
      })
    : [];
  if (selected && selected.type === 'room' && !app.vertices) {
    for (const h of handles(selected, app.report.floor.index, view.zoom)) {
      const p = S(h),
        d = h.key === 'rotate' ? 11 : 5;
      busy.push({ x0: p.x - d, x1: p.x + d, y0: p.y - d, y1: p.y + d });
    }
  }
  const sorted = cells.filter(c => c.center).sort((a, b) => (b.item === selected) - (a.item === selected));
  const frames = new Map(sorted.map(c => [c, bounds(c.poly.map(S))]));
  for (const c of sorted) {
    const p = c.item,
      centre = S(c.center),
      active = p === selected;
    const w = p.w * view.zoom,
      h = p.h * view.zoom;
    if (w < 26 || h < 22) continue;
    const font = '700 ' + clamp(11 + w * 0.024, 12, 17) + 'px ' + type;
    g.font = font;
    const name = p.name || 'Room',
      lines = [];
    const far = w < 87 || h < 71;
    const limit = far ? 135 : Math.max(72, Math.min(195, w - 22));
    for (const part of name.split(' ')) {
      const current = lines.at(-1);
      if (!current || g.measureText(current + ' ' + part).width > limit) lines.push(part);
      else lines[lines.length - 1] += ' ' + part;
    }
    if (lines.length > 2) lines.splice(1, lines.length - 1, lines.slice(1).join(' '));
    for (let i = 0; i < lines.length; i++) {
      while (g.measureText(lines[i]).width > limit + 6 && lines[i].length > 3) lines[i] = lines[i].slice(0, -2) + '…';
    }
    const tw = Math.max(...lines.map(t => g.measureText(t).width));
    const k = Math.min(20, 13 + w * 0.03);
    const clear = p.clear && layers.combat && w >= 126 && h > 92 && lines.length === 1;
    const th = lines.length * k + (clear ? 16 : 0);
    const r = frames.get(c);
    const dy = busy.some(b => centre.x >= b.x0 && centre.x <= b.x1 && centre.y >= b.y0 && centre.y <= b.y1) ? 16 + th / 2 : 0;
    let options = [
      { x: centre.x, y: centre.y + dy },
      { x: centre.x, y: centre.y + 19 },
      { x: centre.x, y: centre.y - 22 },
      { x: centre.x, y: centre.y + 33 },
      { x: centre.x, y: centre.y - 33 },
    ].filter(q => !far && q.y - th / 2 > r.y0 + 3 && q.y + th / 2 < r.y1 - 3);
    const sides = centre.x > view.w / 2 ? [1, -1] : [-1, 1];
    for (const offset of [0, 20, -20, 40, -40, 60, -60])
      for (const sign of sides) {
        options.push({ x: (sign > 0 ? r.x1 : r.x0) + (tw / 2 + 14) * sign, y: centre.y + offset, external: sign });
      }
    for (const q of options) {
      const label = { x0: q.x - tw / 2 - 4, x1: q.x + tw / 2 + 4, y0: q.y - th / 2, y1: q.y + th / 2 };
      if (label.x0 < 2 || label.x1 > view.w - 2 || label.y0 < 0 || label.y1 > view.h || busy.some(b => overlap(b, label, 1))) continue;
      if (q.external && sorted.some(other => other !== c && overlap(frames.get(other), label))) continue;
      busy.push(label);
      const top = q.y - th / 2 + k / 2;
      if (q.external) {
        const start = { x: q.external > 0 ? r.x1 : r.x0, y: centre.y };
        line(g, start, { x: q.external > 0 ? label.x0 : label.x1, y: q.y }, active ? '#edc179b0' : '#9daec181', 0.85);
        rect(g, label.x0, label.y0 - 1, tw + 8, th + 2, '#141c27df', null, 3);
      }
      for (let i = 0; i < lines.length; i++) text(g, { x: q.x, y: top + i * k }, lines[i], font, active ? '#ffe3a9' : '#f0f3fa', true);
      if (clear) text(g, { x: q.x, y: top + k + 1 }, 'Ø ' + round(p.clear, 10) + ' m', '11px ' + mono, active ? gold : '#c1d6e7', true);
      break;
    }
  }
  if (layers.marks)
    for (const p of doc.items) {
      if (p.type !== 'note' && (!['zone', 'trigger'].includes(p.type) || !p.name || p.w * view.zoom < 48)) continue;
      const at = S(p),
        name = p.name.slice(0, 25);
      if (p.type === 'zone') {
        text(g, p.kind === 'objective' ? add(at, { x: 0, y: 17 }) : at, name, '600 12px sans-serif', zoneText[p.kind], true);
      } else if (p.type === 'trigger') {
        text(g, add(at, { x: 0, y: 19 }), name, '600 12px sans-serif', colours.trigger, true);
      } else {
        const x = Math.min(view.w - 4 - name.length * 7, at.x + 24);
        const q = { x: x + name.length * 3.45, y: at.y };
        tag(g, q, name, colours.note);
      }
    }
}
function dimensions(g, p, view, selected) {
  const S = q => toScreen(view, q);
  const angle = p.angle;
  const box = ['room', 'door', 'zone', 'trigger'].includes(p.type);
  if (box) {
    const corners = strip(world(p, { x: -p.w / 2, y: 0 }), world(p, { x: p.w / 2, y: 0 }), p.h).map(S);
    trace(g, corners);
    pen(g, gold, 0.95, [4, 4]);
    if (selected && p.w * view.zoom > 88 && p.h * view.zoom > 65) {
      const a = S(expand(p, { x: 0, y: 0.5 })),
        b = S(expand(p, { x: -0.5, y: 0 }));
      const width = round(p.w, 10) + ' m',
        height = round(p.h, 10) + ' m';
      tag(g, add(a, mul(dir(angle + 90), 21)), width);
      const at = add(b, mul(dir(angle + 180), 39));
      if (at.x > -10 && at.x < view.w + 10) tag(g, { x: clamp(at.x, 34, view.w - 34), y: at.y }, height);
    }
  }
}
function selection(g, app, view) {
  const p = app.selected,
    S = q => toScreen(view, q),
    z = view.zoom;
  if (!p || isMarker(p) || app.tool !== 'select') return;
  if (isLine(p)) {
    const [a, b] = endpoints(p, app.report.floor.index);
    line(g, S(a), S(b), gold, 1.15, [6, 4]);
    tag(g, add(S(mix(a, b)), mul(perp(unit(sub(a, b))), p.width * z * 0.5 + 19)), round(dist(a, b), 10) + ' m');
  } else if (!app.vertices) dimensions(g, p, view, true);
  for (const h of handles(p, app.report.floor.index, z, app.vertices)) {
    const q = S(h);
    if (h.key === 'rotate') {
      line(g, S(h.origin), q, gold, 1);
      circle(g, q, 9, '#222932', gold, 1.25);
      strokeIcon(g, 'rotate', q.x, q.y, 13, gold);
    } else if (h.key === 'insert') {
      circle(g, q, 5, ink, gold);
      strokeIcon(g, 'plus', q.x, q.y, 10, gold, 2.7);
    } else if (h.key === 'vertex') circle(g, q, 5, gold, ink, 1.5);
    else if (h.key === 'a' || h.key === 'b') circle(g, q, 6, gold, ink, 1.5);
    else rect(g, q.x - 4, q.y - 4, 8, 8, '#ffe5b0', '#513c20', 1.5);
  }
}

function rubberBand(g, app, v) {
  const d = app.draft,
    S = p => toScreen(v, p),
    at = app.pointer;
  if (!d || !at) return;
  const q = d.to ?? at;
  if (d.type === 'measure') {
    const a = S(d.from),
      b = S(q);
    line(g, a, b, gold, 1.6, [4, 3]);
    circle(g, a, 4, gold, ink);
    circle(g, b, 4, gold, ink);
    tag(g, add(mix(a, b), { x: 0, y: -17 }), round(dist(q, d.from)) + ' m');
  } else if (d.type === 'marquee') {
    const a = S(d.from),
      b = S(q);
    rect(g, Math.min(a.x, b.x), Math.min(a.y, b.y), Math.abs(a.x - b.x), Math.abs(a.y - b.y), '#abdaff20', '#90c3e9');
  } else if (d.type === 'polygon') {
    const vs = d.points.map(S);
    trace(g, [...vs, S(q)]);
    fill(g, '#eeaf4f1a');
    pen(g, gold, 1.4, [5, 4]);
    trace(g, vs, false);
    pen(g, gold, 2);
    for (const p of vs) circle(g, p, 4, gold, ink);
    circle(g, vs[0], 7, ink, gold, 2);
    tag(g, add(S(q), { x: 10, y: -24 }), round(dist(d.points.at(-1), q), 10) + ' m');
  } else if (d.item) {
    const p = d.item;
    const poly = isLine(p) ? strip(...endpoints(p, app.report.floor.index), p.width) : polygon(p);
    trace(g, poly.map(S));
    fill(g, '#edba6535');
    pen(g, gold, 1.5, [6, 4]);
    const msg = isLine(p)
      ? round(dist(...endpoints(p, app.report.floor.index)), 10) + ' m'
      : round(p.w, 10) + ' × ' + round(p.h, 10) + ' m';
    tag(g, add(S(q), { x: 16, y: -23 }), msg);
    if (isLine(p)) {
      for (const key of ['a', 'b']) {
        const r = app.report.floor.index.get(p[key].room);
        if (!r) continue;
        trace(g, polygon(r).map(S));
        pen(g, gold, 2);
        circle(g, S(origin(r)), 5, gold, ink);
      }
    }
  }
}

// Which packs a trigger calls. On screen only for what is in hand, so a busy plan stays legible.
function waveLinks(g, doc, S, shown) {
  for (const w of doc.items)
    if (w.type === 'trigger')
      for (const { packs } of wavesOf(doc.items, w))
        for (const p of packs) if (shown(w) || shown(p)) line(g, S(w), S(p), colours.trigger + 'b0', 1.4, [3, 4]);
}

export function paint(g, app, v = app.view, clean = false) {
  const { doc, layers, report } = app,
    floor = report.floor;
  const chosen = clean ? new Set() : app.ids,
    S = p => toScreen(v, p);
  const active = p => chosen.has(p.id),
    hover = p => !clean && app.hover === p.id;
  backdrop(g, v, layers.grid ? app.grid : 0);
  const range = bounds([toWorld(v, { x: -120, y: -120 }), toWorld(v, { x: v.w + 120, y: v.h + 120 })]);
  const visible = c => overlap(c.box, range);
  const rooms = floor.rooms.filter(visible),
    roads = floor.roads.filter(visible);
  g.save();
  g.shadowColor = '#000000a0';
  g.shadowBlur = 14;
  g.shadowOffsetY = 4;
  for (const c of [...roads, ...rooms]) {
    trace(g, c.poly.map(S));
    fill(g, ink);
    pen(g, '#0a1019', 6);
  }
  g.restore();
  for (const c of roads) drawRoad(g, c, v, active(c.item), hover(c.item));
  for (const c of rooms) drawRoom(g, c, v, active(c.item), hover(c.item), layers);
  // Re-open the threshold over the decorative inner wall bands.
  for (const c of roads) {
    for (const [r, d] of [
      [c.start, c.entry],
      [c.end, c.leave],
    ])
      if (r) {
        const t = Math.min(2.1, Math.max(0.5, c.item.width * 0.17));
        const a = S(onPath(c, d - t)),
          b = S(onPath(c, d + t));
        const width = Math.max(0.2, c.item.width * v.zoom - 2);
        trace(g, strip(a, b, width));
        fill(g, active(c.item) ? '#624e33' : active(r.item) ? '#4a4135' : '#334759');
        const u = mul(c.side, width / 2);
        for (const s of [1, -1]) {
          const p = add(mix(a, b), mul(u, s));
          circle(g, p, clamp(v.zoom * 0.56, 1.2, 4), '#b6c6d1', '#131b25', 0.85);
        }
      }
  }
  for (const s of floor.outer) if (visible(s)) drawBoundary(g, s, v, chosen);
  for (const s of floor.walls)
    if (visible(s)) {
      const colour = active(s.source.item) ? gold : hover(s.source.item) ? pale : '#adb6c5';
      line(g, S(s.a), S(s.b), ink, Math.max(6, s.thick * 2 * v.zoom + 3));
      line(g, S(s.a), S(s.b), colour, Math.max(3, s.thick * 2 * v.zoom));
    }
  for (const p of doc.items) if (p.type === 'zone' || p.type === 'door') drawObject(g, p, v, active(p), hover(p));
  if (layers.marks) {
    for (const p of doc.items) if (p.type === 'trigger') drawObject(g, p, v, active(p), hover(p));
    waveLinks(g, doc, S, p => clean || active(p) || hover(p));
  }
  if (layers.marks) for (const p of doc.items) if (isMarker(p)) drawObject(g, p, v, active(p), hover(p));
  if (layers.labels) labels(g, clean ? { ...app, selected: null, layers } : app, v, rooms);
  if (!clean) {
    selection(g, app, v);
    rubberBand(g, app, v);
    if (app.guide) circle(g, S(app.guide), 5.5, '#111721', gold, 2);
  }
}

export function overview(g, floor, mini, view, player) {
  const s = p => toScreen(mini, p);
  g.clearRect(0, 0, mini.w, mini.h);
  for (const c of [...floor.roads, ...floor.rooms]) {
    trace(g, c.poly.map(s));
    fill(g, c.center ? style[c.item.role][0] : '#3d5366');
    if (c.center) pen(g, style[c.item.role][2], 0.75);
  }
  if (view) {
    const a = s(toWorld(view, { x: 0, y: 0 })),
      b = s(toWorld(view, { x: view.w, y: view.h }));
    const x = clamp(a.x, 1, mini.w - 2),
      y = clamp(a.y, 1, mini.h - 2);
    rect(g, x, y, Math.max(1, Math.min(b.x, mini.w - 1) - x), Math.max(1, Math.min(b.y, mini.h - 1) - y), '#ffc97912', gold, 1);
  }
  if (player) {
    const p = s(player),
      f = dir(player.angle);
    const side = mul(perp(f), 4.6);
    trace(g, [add(p, mul(f, 8)), add(add(p, side), mul(f, -5)), add(sub(p, side), mul(f, -5))]);
    fill(g, gold);
    pen(g, ink);
  }
}
export function draw(app) {
  const { view: v, canvas, nav, doc, report } = app;
  if (!v.w || !v.h) return;
  paint(prepare(canvas, v.w, v.h), app);
  const scale = scaleLength(v.zoom);
  const bar = document.querySelector('#scale');
  bar.style.width = Math.max(38, scale * v.zoom) + 'px';
  bar.textContent = scale + ' m';
  document.querySelector('#zoom').textContent = round(v.zoom * 12.5, 10) + '%';
  document.querySelector('#empty').hidden = !!(doc.items.length || app.draft);
  nav.hidden = !app.layers.nav || !doc.items.length || v.w < 290 || v.h < 272;
  if (nav.hidden) return;
  const mini = (app.mini = navigatorView(v, doc, report.floor.index, v.w < 570));
  nav.style.width = mini.w + 'px';
  nav.style.height = mini.h + 'px';
  overview(prepare(nav, mini.w, mini.h), report.floor, mini, v);
}
