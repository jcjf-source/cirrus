// Each boss has a different botanical inlay inside the same brass dial.
// These are cut into a single floor texture, with nothing above the tiles.
import { TAU } from './gfx.js';
import { paint, stone } from './terrace_parts.js';

const gold = '#e6bf79', aubergine = '#312638da', rose = '#ac7e5fbf', jade = '#385045cc';
const sides = [-1, 1];
function ring(x, r, width, color) {
  x.beginPath(); x.arc(0, 0, r, 0, TAU);
  x.lineWidth = width; x.strokeStyle = color; x.stroke();
}
function cut(x, path, fill, width = 5) {
  if (fill) { x.fillStyle = fill; x.fill(path); }
  x.strokeStyle = gold; x.lineWidth = width; x.stroke(path);
}
function scatter(x, n, draw) {
  x.save();
  for (let i = 0; i < n; i++) {
    x.save(); draw(i); x.restore();
    x.rotate(TAU / n);
  }
  x.restore();
}

function twinSuns(x) {
  x.rotate(-.31);
  for (const angle of [-.54, .54]) {
    x.beginPath(); x.ellipse(0, 0, 318, 171, angle, 0, TAU);
    x.lineWidth = 12; x.strokeStyle = aubergine; x.stroke();
    x.lineWidth = 4; x.strokeStyle = gold; x.stroke();
  }
  for (const s of sides) {
    x.save(); x.translate(166 * s, 0);
    ring(x, 63, 126, s === 1 ? '#80648d' : '#bc7845');
    x.save(); x.translate(25 * s, -7); ring(x, 49, 98, '#291d32ed'); x.restore();
    ring(x, 126, 6, gold);
    scatter(x, 28, i => {
      x.fillStyle = i % 2 ? gold : aubergine;
      x.fillRect(-4, 130, 8, i % 2 ? 18 : 32);
    });
    x.restore();
  }
}

function graft(x) {
  const stem = new Path2D('M-155 235C-73 189 12 30 80-94Q111-155 120-256');
  const leaf = new Path2D('M0 0Q-20-86 108-104Q107-3 0 0Z');
  for (const s of sides) {
    x.save(); x.scale(s, 1);
    x.strokeStyle = aubergine; x.lineWidth = 36; x.stroke(stem);
    cut(x, stem, null, 8);
    for (const [u, v, a, k] of [[94, -126, .38, 1.22], [114, -189, -1.42, .77], [55, -42, .99, 1.35], [-76, 134, -2.48, .84]]) {
      x.save(); x.translate(u, v); x.rotate(a); x.scale(k, k);
      cut(x, leaf, s === 1 ? jade : '#64415ade');
      cut(x, new Path2D('M0 0L79 -73'), null, 4);
      x.restore();
    }
    x.restore();
  }
  for (let i = -1; i <= 1; i++) {
    x.save(); x.translate(0, i * 29); x.rotate(-.16);
    x.fillStyle = aubergine; x.fillRect(-69, -14, 138, 28);
    x.strokeStyle = gold; x.lineWidth = 5; x.strokeRect(-69, -14, 138, 28);
    x.restore();
  }
}

function umbel(x) {
  ring(x, 166, 332, '#322238a6');
  const petal = new Path2D('M0 0C-61-21-35-91 0-91C35-91 61-21 0 0Z');
  scatter(x, 9, i => {
    cut(x, new Path2D('M0 0 Q-39-160 0-216'), null, 7);
    x.translate(0, -228);
    scatter(x, 5, j => cut(x, petal, (i + j) % 2 ? '#cda9c6c4' : '#f7e1b3c4', 3));
    ring(x, 11, 22, aubergine); ring(x, 19, 6, gold);
  });
  ring(x, 46, 92, aubergine); ring(x, 88, 7, gold); ring(x, 65, 6, gold);
}

function rootAbove(x) {
  // The broad trunk emerges from the top. The roots divide in pairs.
  ring(x, 167, 334, '#2b2033cf');
  x.save(); x.beginPath(); x.arc(0, 0, 333, 0, TAU); x.clip();
  for (const s of sides) {
    x.save(); x.scale(s, 1);
    for (const d of [
      'M-12-335L85-335C24-244 93-128 179-153Q240-169 333-67Q244-128 170-105Q68-82 31-159Q104 23 168-12Q248-76 312 92Q230-23 190 17Q105 70 52-10Q65 113 233 174Q100 167 58 94Q41 218 123 306Q-2 243 13 101L-10 170Z',
      'M169-134Q280-148 252-250Q241-175 169-134Z',
      'M179 6Q237 15 244 157Q261 34 179 6Z',
      'M43 103Q182 163 151 302Q132 199 43 103Z',
    ]) cut(x, new Path2D(d), '#ac7858', 4);
    x.restore();
  }
  x.restore();
  ring(x, 329, 6, gold);
}

function flower(x, sunflower) {
  const petal = new Path2D(sunflower
    ? 'M0 316Q-71 191 0 64Q71 191 0 316Z'
    : 'M0 316L-51 103L0 81L51 103Z');
  scatter(x, sunflower ? 24 : 16, i => cut(x, petal, i % 2 ? rose : aubergine, 3));
  ring(x, 56, 112, aubergine); ring(x, 108, 7, gold); ring(x, 88, 4, gold);
  if (!sunflower) return;
  x.fillStyle = gold;
  for (let i = 0; i < 78; i++) {
    x.rotate(2.4);
    x.beginPath(); x.arc(0, Math.sqrt(i) * 9, 4.5, 0, TAU); x.fill();
  }
}

export function dial(court) {
  const x = paint(1024);
  x.translate(512, 512);
  x.lineJoin = 'round';
  for (const [r, d, c] of [[477, 51, aubergine], [501, 5, gold], [454, 4, gold], [386, 78, '#6552379e'],
    [420, 6, gold], [363, 4, gold], [341, 14, aubergine], [341, 4, gold]]) ring(x, r, d, c);
  scatter(x, 48, j => {
    x.fillStyle = gold;
    x.fillRect(-4.2, 466, 8.4, 22);
    x.beginPath(); x.arc(0, 391, j % 3 ? 4 : 13, 0, TAU); x.fill();
  });
  if (court === 'root') rootAbove(x);
  else if (court === 'grafter') graft(x);
  else if (court === 'umbel') umbel(x);
  else if (court === 'gardeners') twinSuns(x);
  else flower(x, court === 'heliotrope');
  return stone(x, .74, true);
}
