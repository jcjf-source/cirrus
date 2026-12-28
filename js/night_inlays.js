// Approaches to the two night courts. Unlike the single shared paving,
// wax actually runs between the candle stands and across the brass strips.
import { TAU, rng } from './gfx.js';
import { paint, stone } from './terrace_parts.js';

const { sin, cos, PI } = Math;

export function tallow(c, random, x, z, r) {
  const pool = new Path2D();
  function spill(x, z, r) {
    pool.moveTo(x + r, z);
    pool.arc(x, z, r, 0, TAU);
  }
  // Round lobes run together, and a few drops beside them.
  for (let j = 0; j < 9; j++) {
    const a = TAU * (j + random(-.3, .3)) / 9;
    let u = x, v = z, k = r * random(.5, .72);
    for (let i = 0; i < 3; i++) {
      spill(u, v, k);
      const step = k * random(.3, .62);
      u += cos(a + random(-.4, .4)) * step;
      v += sin(a + random(-.4, .4)) * step;
      k *= random(.7, .86);
    }
    if (j % 3 === 0) spill(u + cos(a) * (k + .16), v + sin(a) * (k + .16), random(.04, .11));
  }
  c.save();
  // Oil has soaked into the stone all round it. Then the wax itself, thin and
  // honey-coloured at the edge, thicker and paler towards the middle.
  c.lineJoin = 'round';
  for (const [w, colour] of [[.5, '#1d120d1c'], [.32, '#1d120d2a'], [.17, '#20140e48']]) { c.lineWidth = w; c.strokeStyle = colour; c.stroke(pool); }
  c.fillStyle = '#6b573c'; c.fill(pool);
  c.clip(pool);
  for (const [k, colour] of [[.94, '#8a7455a0'], [.86, '#a18b6a90'], [.76, '#b39e7d80'], [.62, '#c3b08f70']]) {
    c.save(); c.translate(x + .02, z - .03); c.scale(k, k); c.translate(-x, -z);
    c.fillStyle = colour; c.fill(pool); c.restore();
  }
  c.restore();
}

function wick(c, R, stage) {
  // Pale wax has set round the foot of each pier.
  for (const side of [-1, 1]) {
    for (const dir of [-1, 1]) {
      // In the last hall great candles stand there instead, in the middle of their own.
      if (stage === 3) tallow(c, R, side * 8.55, 7.8 * dir, 1.2);
      else tallow(c, R, side * 8.51, 6.45 * dir, .879);
    }
  }
  const r = stage === 2 ? 6.94 : stage === 3 ? 4.98 : 3.34;
  const ring = (k, width, color) => {
    c.beginPath(); c.arc(0, 0, k * r, 0, TAU);
    c.lineWidth = width; c.strokeStyle = color; c.stroke();
  };
  ring(.923, .43, '#1f1917e6');
  for (const k of [1, .967, .876, .234]) ring(k, .05, '#8b6d42');
  ring(.191, .21, '#36201cbd');
  for (let i = 0; i < 64; i++) {
    c.rotate(TAU / 64);
    c.fillStyle = i % 4 ? '#4d3d2b' : '#7c6442';
    c.fillRect(-.044, r * .907, .088, i % 4 ? .082 : .187);
  }
  c.scale(r, r);
  const n = [0, 7, 4, 12][stage];
  for (let i = 0; i < n; i++) {
    c.rotate(TAU / n);
    c.beginPath();
    c.moveTo(0, -.231);
    if (stage === 2) {
      c.lineTo(.265, -.51); c.lineTo(.083, -.69); c.lineTo(0, -.836);
      c.lineTo(-.083, -.69); c.lineTo(-.265, -.51);
    } else {
      c.bezierCurveTo(.147, -.417, -.04, -.54, .018, -.832);
      c.bezierCurveTo(-.204, -.59, -.119, -.352, 0, -.231);
    }
    c.closePath();
    c.fillStyle = stage === 3 ? '#251a1990' : '#251a19b7';
    c.fill();
    c.strokeStyle = '#8b6d42e0'; c.lineWidth = .065 / r; c.stroke();
    if (stage === 2) {
      c.beginPath(); c.arc(0, -.514, .116, 0, TAU);
      c.lineWidth = .034; c.strokeStyle = '#6f5a3c'; c.stroke();
    }
  }
}

// The blue fretwork at the bell landing gives way to a window set
// underfoot on the highest balcony, repeating the light of its chapel.
function tracery(c, stage) {
  const bell = stage === 2, n = bell ? 8 : 14;
  const colours = bell ? ['#26323e', '#3c5866', '#384957'] : ['#542037', '#593248', '#352744'];
  for (const [r, w, color] of [[.965, .056, '#201b29'], [.945, .008, '#e8b571'],
    [.88, .01, '#ae7a3f'], [.396, .063, '#251e2b'], [.427, .007, '#a58758']]) {
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.lineWidth = w; c.strokeStyle = color; c.stroke();
  }
  for (let i = 0; i < n; i++) {
    c.rotate(TAU / n);
    c.beginPath(); c.moveTo(0, -.4);
    if (bell) {
      c.lineTo(.122, -.512); c.lineTo(.218, -.738); c.lineTo(0, -.861);
      c.lineTo(-.218, -.738); c.lineTo(-.122, -.512);
    } else {
      c.bezierCurveTo(.153, -.555, .137, -.721, 0, -.852);
      c.bezierCurveTo(-.137, -.721, -.153, -.555, 0, -.4);
    }
    c.closePath(); c.fillStyle = colours[i % 3]; c.fill();
    c.strokeStyle = '#bd8e50'; c.lineWidth = .014; c.stroke();
    c.beginPath(); c.arc(0, -.657, bell ? .105 : .057, 0, TAU);
    c.fillStyle = bell ? '#171923' : '#8e4348'; c.fill(); c.lineWidth = .009; c.stroke();
    c.save(); c.rotate(PI / n);
    c.fillStyle = '#c59b6c';
    for (let j = 0; j < 4; j++) c.fillRect(-.01, -.857 + j * .106, .02, .04);
    c.restore();
  }
  for (let i = 0; i < (bell ? 4 : 7); i++) {
    c.rotate(bell ? PI / 2 : TAU / 7);
    c.beginPath(); c.ellipse(0, -.196, .061, .151, 0, 0, TAU);
    c.fillStyle = '#231b2b'; c.fill(); c.stroke();
  }
}

export function landing(lamps, stage) {
  const c = paint(768);
  c.translate(384, 384);
  if (lamps) {
    c.scale(32, 32);
    wick(c, rng(2536 * stage), stage);
  } else {
    c.scale(384, 384);
    tracery(c, stage);
  }
  return stone(c, lamps ? .62 : .84, true);
}
