// The champion ribbon is part of the combat overlay. It follows the
// creature's normal standing height so every step and flinch doesn't tug
// the player's eyes up and down. All positions are in screen pixels.
import { championTell, drawChampionTell } from './champion_tells.js';

const clamp = (n, lo, hi) => Math.max(lo, Math.min(n, hi));
const overlaps = (x, y, w, h, [cx, cy, bw, bh]) =>
  Math.abs(x - cx) * 2 < w + bw + 4 && Math.abs(y - cy) * 2 < h + bh + 4;

// Prefer the space above the head. Near an edge, try the sides and the
// nearest free rows before using a narrower plate. Never cover the player.
export function plateSlot([x, y], width, { left, right, top, bottom }, blocked) {
  let best, cost = Infinity;
  // A single champion usually has the full width to itself. With two on
  // screen we can also use two equal half widths, even on a narrow phone.
  const half = Math.floor((right - left - 4) / 2);
  const mid = Math.max(134, Math.min(width - 8, Math.max(166, half)));
  for (const w of width < 134 ? [width] : [width, mid, 134]) {
    const h = Math.max(42, Math.round(w * 0.26));
    const minX = left + w / 2, maxX = right - w / 2;
    const minY = top + h / 2, maxY = bottom - h / 2;
    if (maxX < minX || maxY < minY) continue;
    const above = y - h / 2 - 4;
    const cx = clamp(x, minX, maxX), cy = clamp(above, minY, maxY);
    const penalty = (width - w) * 0.52;
    function tryAt(a, b) {
      if (a < minX || a > maxX || b < minY || b > maxY) return;
      const dx = Math.abs(a - x), dy = b - above;
      const gap = Math.max(0, dx - w / 2);
      const distance = penalty + dx * 0.4 + gap + Math.abs(dy) + Math.max(0, dy) * 0.4;
      if (distance >= cost || blocked.some(r => overlaps(a, b, w, h, r))) return;
      best = [a, b, w, h];
      cost = distance;
      return true;
    }
    if (tryAt(cx, cy)) return best;
    // The nearest free slot has at least one edge against a HUD element,
    // a fighter or a screen edge. Check those edges, including corners
    // where two obstacles meet, without searching pixel by pixel.
    function column(a) {
      if (a < minX || a > maxX || penalty + Math.abs(a - x) * 0.4 >= cost) return;
      if (tryAt(a, cy)) return;
      for (const [rx, ry, rw, rh] of blocked) {
        if (Math.abs(a - rx) * 2 >= w + rw + 4) continue;
        const gap = (h + rh) / 2 + 3;
        tryAt(a, ry - gap);
        tryAt(a, ry + gap);
      }
    }
    column(cx);
    for (const [rx, , rw] of blocked) {
      const gap = (w + rw) / 2 + 3;
      column(rx - gap);
      column(rx + gap);
    }
    if (w === 134 || cost <= penalty + 15) break;
  }
  return best;
}

// A gate can have two champions side by side. Try a matched pair before
// letting the first ribbon occupy the only free row on a narrow phone.
export function plateSlots(heads, width, bounds, blocked) {
  if (heads.length === 1) return [plateSlot(heads[0], width, bounds, blocked)];
  const pair = Math.floor((bounds.right - bounds.left - 4) / 2);
  if (heads.length === 2 && pair >= 134 && pair < width && Math.abs(heads[0][1] - heads[1][1]) < 58) {
    const mid = (bounds.left + bounds.right) / 2;
    const left = { ...bounds, right: mid - 2 }, right = { ...bounds, left: mid + 2 };
    const halves = heads[0][0] <= heads[1][0] ? [left, right] : [right, left];
    const slots = heads.map((head, i) => plateSlot(head, pair, halves[i], blocked));
    if (slots.every((slot, i) => slot && Math.abs(slot[1] - heads[i][1]) < 82)) return slots;
  }
  function arrange(w) {
    const taken = blocked.slice();
    return heads.map(head => {
      const box = plateSlot(head, w, bounds, taken);
      if (box) taken.push(box);
      return box;
    });
  }
  const boxes = arrange(width);
  // On a 320px phone the paired guards can flank the hero in two
  // 126px gaps. Keep the regular font sizes and both warning icons.
  if (heads.length === 2 && pair >= 126 && width > 126 && boxes.some(box => !box)) {
    const narrow = arrange(126);
    if (narrow.every(Boolean)) return narrow;
  }
  return boxes;
}

// Standing heights omit the tips of antlers, tall candles and haloes.
// Reserve a little air above those without following a swinging weapon.
const headroom = { hart: 0.47, graft: 0.39, candle: 0.28, choir: 0.14, seraph: 0.32, weaver: 0.1 };

const artwork = {};
export const championCrest = () => artwork['glyph-champion'];
let version = 0;
// after the graphics come back every plate painted before is blank
export const repaintChampions = () => void version++;
export function warmChampions() {
  for (const key of ['champion-plate', 'glyph-champion', 'glyph-champion-quick', 'glyph-champion-aegis', 'glyph-champion-blaze']) {
    if (artwork[key]) continue;
    const img = artwork[key] = new Image();
    img.onload = () => version++;
    // Draw the plain plate now. The next landing can retry this sheet.
    img.onerror = () => { delete artwork[key]; };
    img.src = 'art/ui/' + key + '.webp';
  }
}

// Remember the life that was visible just before a hit. Successive hits
// carry the remaining trail forward, while healing replaces it outright.
const trails = new WeakMap();
export function lifeTrail(e, now = 0) {
  const life = clamp(e.hp / e.max, 0, 1);
  let old = trails.get(e);
  if (!old) {
    trails.set(e, { life, top: life, at: now });
    return 0;
  }
  const left = clamp((old.at + 0.45 - now) / 0.35, 0, 1);
  const top = old.life + (old.top - old.life) * left;
  if (life !== old.life) {
    old.top = life < old.life ? top : life;
    old.life = life;
    old.at = now;
    return old.top - life;
  }
  return top - life;
}

// A hit may start underneath one ribbon and rise into another. Keep it
// on the same side while it floats, unless that would cross a screen edge.
export function numberRow(plates, label, x, y, width, height, screen) {
  let above = y, below = y;
  for (let pass = 0; pass < plates.size; pass++) {
    const before = above, after = below;
    for (const [cx, cy, w, h] of plates.values()) {
      if (Math.abs(x - cx) * 2 >= width + w) continue;
      const gap = (height + h) / 2 + 1;
      if (Math.abs(above - cy) < gap) above = cy - gap;
      if (Math.abs(below - cy) < gap) below = cy + gap;
    }
    if (before === above && after === below) break;
  }
  if (above === below) return y;
  if (above < height / 2) return below;
  if (below > screen - height / 2) return above;
  label.above ??= y - above < below - y;
  return label.above ? above : below;
}

export function championPhase(e, action) {
  if (!(e.broke > 0)) return 'guard';
  return action?.id === 'execute' && action.tgt === e && !action.fired ? 'execution' : 'broken';
}

const headings = {
  blaze: ['DODGE BOLTS', '#ffab85'],
  aegis: ['SHIELD SOON', '#b6efff'],
  execution: ['EXECUTION', '#ead2ff'],
  broken: ['BROKEN · STRIKE', '#fffbab'],
};
const cache = new WeakMap();
function letter(e, width, height, density, phase) {
  // The lettering and paintings change much less frequently than the bars.
  const old = cache.get(e);
  if (old?.width === width && old.density === density && old.phase === phase && old.version === version) return old.c;
  const canvas = document.createElement('canvas'), q = canvas.getContext('2d');
  canvas.width = Math.ceil(width * density);
  canvas.height = Math.ceil(height * density);
  q.scale(canvas.width / width, canvas.height / height);
  const compact = width < 166;
  const frame = artwork['champion-plate'], crest = artwork['glyph-champion'];
  const trait = artwork['glyph-champion-' + e.elite.id];
  q.save();
  q.shadowColor = '#100710e0';
  q.shadowBlur = density * 2;
  q.shadowOffsetY = density;
  if (frame?.naturalWidth) q.drawImage(frame, 0, 0, width, height);
  else {
    q.fillStyle = '#f7c969';
    q.fillRect(2, 0, width - 4, height);
    q.fillStyle = '#2f0c19';
    q.fillRect(3, 1, width - 6, height - 2);
  }
  const badge = Math.round(width * 0.219);
  q.filter = 'brightness(1.35) saturate(1.5)';
  if (crest?.naturalWidth) q.drawImage(crest, 1, (height - badge) / 2, badge, badge);
  const icon = Math.round(width * 0.135);
  if (trait?.naturalWidth) q.drawImage(trait, width * 0.82, (height - icon) / 2, icon, icon);
  q.restore();
  const cx = width * 0.52;
  q.textAlign = 'center';
  q.textBaseline = 'middle';
  q.font = `700 ${compact ? 10 : width < 195 ? 11 : width < 230 ? 12 : 14}px "Gowun Dodum",sans-serif`;
  const heading = headings[phase];
  q.fillStyle = heading ? heading[1] : '#ffdb87';
  const title = heading ? heading[0] : compact ? 'CHAMPION' : e.elite.name.toUpperCase() + ' CHAMPION';
  q.fillText(title, cx, height * 0.266, width * 0.58);
  q.font = `700 ${compact ? 12 : width < 195 ? 14 : width < 230 ? 16 : 18}px "Gowun Batang",Georgia,serif`;
  q.fillStyle = '#fff4df';
  q.fillText(e.name.split(',')[0], cx, height * 0.51, width * 0.56);
  cache.set(e, { c: canvas, width, density, phase, version });
  return canvas;
}

function paint(ui, e, head, feet, [x, y, w, h]) {
  const c = ui.cx, l = Math.round(x - w / 2), t = Math.round(y - h / 2);
  const a = ui.g.p.act, phase = championPhase(e, a);
  const cx = Math.round(l + w * 0.52), bar = Math.round(w * 0.53);
  const vitality = t + Math.round(h * 0.65);
  const reach = clamp(head[0], x - w * 0.37, x + w * 0.37);
  // In a crowded corner the label can sit beside or below its owner.
  // Join the nearest part of the body instead of crossing the whole face.
  const anchor = clamp(y, head[1], feet);
  if (Math.hypot(reach - head[0], Math.max(0, Math.abs(y - anchor) - h / 2)) > 12) {
    c.beginPath();
    c.moveTo(reach, y);
    c.lineTo(head[0], anchor);
    c.strokeStyle = '#210e15b8';
    c.lineWidth = 3;
    c.stroke();
    c.strokeStyle = '#ffda8adc';
    c.lineWidth = 1;
    c.stroke();
  }
  const tell = championTell(e);
  c.drawImage(letter(e, w, h, Math.max(1.5, ui.d), tell || phase), l, t, w, h);
  if (tell) drawChampionTell(c, e, l, t, w, h);
  const hp = Math.round(h * 0.1), life = e.hp / e.max;
  ui.meter(cx, vitality, bar, hp, life, '#c93636', '#ff8c69', true);
  const lost = lifeTrail(e, ui.g.rt);
  if (lost > 0) {
    c.fillStyle = ui.g.feedback.dim ? '#c99069' : '#ffcc94';
    c.fillRect(cx + (life - 0.5) * bar, vitality, bar * lost, hp);
  }
  if (e.shield > 0) {
    c.fillStyle = '#a7ebff';
    c.fillRect(cx - bar / 2, vitality, bar * clamp(e.shield / (e.max * 0.35), 0, 1), 3);
  }
  if (e.guard) {
    const y = vitality + hp + 3, height = h > 50 ? 4 : 3;
    if (phase === 'execution') ui.meter(cx, y, bar * 0.91, height, a.t / (a.at * a.dur), '#c388fa', '#f9eaff');
    else ui.meter(cx, y, bar * 0.91, height, phase === 'broken' ? e.broke / 3.6 : e.pz / e.guard,
      phase === 'broken' ? '#ffe94e' : '#dea950', '#ffecb7');
  }
}

export function drawChampions(ui, list, w, h) {
  const { inset } = ui;
  const bounds = {
    left: inset.left + 4, right: w - inset.right - 4,
    top: inset.top + 4, bottom: h - inset.bottom - 4,
  };
  const small = w < 520 || h < 520;
  const width = small ? clamp(Math.round(w * 0.54), 176, 208) : w > 1200 ? 248 : 220;
  const entries = [];
  let blocked;
  for (const e of list) {
    ui.at(e.x, e.y || 0, e.z);
    const x = ui.px, feet = ui.py;
    const height = e.m.h + (headroom[e.kind] || 0);
    ui.at(e.x, (e.y || 0) + height * e.size + 0.23, e.z);
    if (Math.abs(ui.v.z) > 1 || x < -18 || x > w + 18 || feet < 12 || ui.py > h - 4) continue;
    const head = [ui.px, ui.py];
    const tall = Math.max(12, feet - head[1]);
    // Reserve the body and face. A label tucked against the top HUD may
    // cross the tips of a crest or antlers when there is no other room.
    blocked ??= ui.lootObstacles(ui.g.p);
    blocked.push([x, head[1] + tall * 0.56, clamp(tall * 0.44, 30, 68), tall * 0.88]);
    entries.push({ e, head, feet });
  }
  if (!blocked) return;
  const c = ui.cx;
  c.save();
  // The combat overlay can fall back to a floating prompt if the ribbons
  // have no room. Never cover the damage number with both.
  ui.plated ??= new Map();
  let boxes = plateSlots(entries.map(v => v.head), width, bounds, blocked);
  // When a crowded HUD leaves only one slot, the volley needs a dodge
  // now. Prefer that warning, then an opening, then a shield renewal.
  if (boxes.some((box, i) => !box && (entries[i].e.broke > 0 || championTell(entries[i].e)))) {
    const priority = ({ e }) => championTell(e) === 'blaze' ? 3 : e.broke > 0 ? 2 : championTell(e) ? 1 : 0;
    entries.sort((a, b) => priority(b) - priority(a));
    boxes = plateSlots(entries.map(v => v.head), width, bounds, blocked);
  }
  for (const [i, { e, head, feet }] of entries.entries()) {
    const box = boxes[i];
    if (!box) continue;
    ui.inked = true;
    blocked.push(box);
    ui.plated.set(e, box);
    paint(ui, e, head, feet, box);
  }
  c.restore();
  return blocked;
}
