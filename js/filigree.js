// The engravings on the hero's armour, drawn once into a small texture. Red: bronze laid into the iron. Green: a dark line cut
// round it, or a slot. Blue: a vein that burns. The bottom left corner stays blank, and everything plain points there.
//   0 .5 | .5 1    breastplate (half of it, mirrored)  |  pauldron
//   0 .5 | 0 .5    visor and brow (half, mirrored)     |  a leaf, a wheel, and under them cracked plate
import { T, TAU, rng } from './gfx.js';
const N = 512,
  { sin, cos, PI } = Math;

let made;
export const filigree = () => (made ??= draw());
function draw() {
  const cv = document.createElement('canvas');
  cv.width = cv.height = N;
  const g = cv.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, N, N);
  g.lineCap = g.lineJoin = 'round';
  g.globalCompositeOperation = 'lighter';
  // everything is drawn in a cell x y w of its own, 0..1 both ways with y upwards; widths are in hundredths of the cell
  let X = 0,
    Y = 0,
    W = 1,
    hgt = 1;
  const cell = (x, y, w, h = w) => ([X, Y, W, hgt] = [x, y, w, h]),
    at = (x, y) => [(X + x * W) * N, (1 - Y - y * hgt) * N];
  // a run of points, each [x, y, width]: a dark bed first, then the bronze
  const line = (P, w = 1) => {
    for (const [c, k, o] of [
      ['#090', 1, 4.2],
      ['#f00', 1, 0],
    ])
      for (let i = 1; i < P.length; i++) {
        g.strokeStyle = c;
        g.globalCompositeOperation = o ? 'lighten' : 'lighter';
        g.lineWidth = (((P[i][2] ?? 1) * w * k) / 100) * W * N + o;
        g.beginPath();
        g.moveTo(...at(P[i - 1][0], P[i - 1][1]));
        g.lineTo(...at(P[i][0], P[i][1]));
        g.stroke();
      }
  };
  const bez = (a, b, c, d, w0, w1, w = 1) =>
    line(
      Array.from({ length: 25 }, (_, i) => {
        const t = i / 24,
          k = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3],
          f = (j) => k[0] * a[j] + k[1] * b[j] + k[2] * c[j] + k[3] * d[j];
        return [f(0), f(1), w0 + (w1 - w0) * t];
      }),
      w,
    );
  // a tendril that curls up on itself, with a leaf where it turns
  const curl = (x, y, r, from, turn, w = 3, dir = 1) => {
    const P = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40,
        a = from + dir * t * turn,
        R = r * (1 - t * 0.86);
      P.push([x + cos(a) * R, y + sin(a) * R, w * (1 - t * 0.55)]);
    }
    line(P);
    const [e, f] = P[40];
    line([
      [e, f, w * 1.5],
      [e + 0.001, f, w * 1.5],
    ]);
  };
  const leaf = (x, y, a, l, w = 4) =>
    line(
      Array.from({ length: 13 }, (_, i) => {
        const t = i / 12;
        return [x + cos(a + t * 0.5) * l * t, y + sin(a + t * 0.5) * l * t, w * sin(PI * (0.15 + 0.85 * t)) + 0.4];
      }),
    );

  // the breastplate: x runs from the keel to his side, y from the belt to the collar
  cell(0, 0.5, 0.5);
  line([
    [0.045, 0.32, 1],
    [0.05, 0.5, 5],
    [0.05, 0.75, 7],
    [0.05, 0.93, 3],
  ]);
  bez([0.05, 0.5], [0.1, 0.72], [0.28, 0.66], [0.36, 0.86], 5, 2.4);
  bez([0.05, 0.42], [0.14, 0.62], [0.36, 0.5], [0.62, 0.72], 4.5, 2.2);
  bez([0.05, 0.36], [0.16, 0.5], [0.42, 0.44], [0.8, 0.4], 4, 1.6);
  curl(0.44, 0.83, 0.11, PI, 5.4, 3.6, -1);
  curl(0.7, 0.68, 0.12, PI * 0.8, 5.6, 3.6, -1);
  curl(0.27, 0.61, 0.085, -0.3, 5, 3.2);
  curl(0.46, 0.57, 0.07, 2.6, 5, 2.8, -1);
  curl(0.2, 0.84, 0.075, -1, 5, 3);
  leaf(0.3, 0.72, 0.5, 0.14);
  leaf(0.56, 0.66, -0.4, 0.13);
  leaf(0.14, 0.62, 1.2, 0.13);
  bez([0.06, 0.12], [0.2, 0.2], [0.34, 0.2], [0.42, 0.34], 2.4, 1);
  bez([0.06, 0.2], [0.14, 0.27], [0.22, 0.28], [0.28, 0.38], 2, 1);
  bez([0.46, 0.08], [0.6, 0.18], [0.74, 0.2], [0.86, 0.3], 2.4, 1);

  // the pauldron: x across it from back to front, y from the neck down the arm (upwards here is towards the arm)
  cell(0.5, 0.5, 0.5);
  curl(0.34, 0.5, 0.17, 0.4, 6.4, 4.6);
  curl(0.66, 0.5, 0.17, PI - 0.4, 6.4, 4.6, -1);
  curl(0.24, 0.74, 0.1, -0.6, 5.4, 3.6);
  curl(0.76, 0.74, 0.1, PI + 0.6, 5.4, 3.6, -1);
  curl(0.5, 0.29, 0.09, -PI / 2, 5.6, 3.6);
  bez([0.5, 0.92], [0.5, 0.75], [0.42, 0.7], [0.5, 0.56], 5, 2);
  bez([0.12, 0.45], [0.2, 0.3], [0.32, 0.22], [0.44, 0.2], 3, 2);
  bez([0.88, 0.45], [0.8, 0.3], [0.68, 0.22], [0.56, 0.2], 3, 2);
  for (const s of [-1, 1]) {
    leaf(0.5 + s * 0.05, 0.62, s > 0 ? 0.3 : PI - 0.8, 0.15, 5);
    leaf(0.5 + s * 0.2, 0.3, s > 0 ? -0.6 : PI + 0.1, 0.13, 4);
  }

  // visor and brow: x from the prow to the ear, y from the chin up to the spire
  cell(0, 0, 0.5);
  g.globalCompositeOperation = 'lighten';
  for (let i = 0; i < 4; i++) {
    // breathing slots
    const x = 0.2 + i * 0.13;
    g.strokeStyle = '#0f0';
    g.lineWidth = 0.05 * W * N;
    g.beginPath();
    g.moveTo(...at(x + 0.02, 0.16 + i * 0.035));
    g.lineTo(...at(x, 0.36 + i * 0.01));
    g.stroke();
  }
  line([
    [0.03, 0.56, 6],
    [0.035, 0.7, 6],
    [0.03, 0.9, 2],
  ]);
  curl(0.24, 0.62, 0.1, PI, 5, 4, -1);
  curl(0.5, 0.6, 0.085, PI, 5, 3.4, -1);
  bez([0.04, 0.55], [0.2, 0.5], [0.4, 0.5], [0.8, 0.53], 3, 2);
  leaf(0.07, 0.68, 0.9, 0.14, 4);
  curl(0.74, 0.62, 0.06, PI, 5, 3, -1);

  // a leaf for small plates
  cell(0.5, 0.25, 0.25);
  bez([0.5, 0.06], [0.5, 0.4], [0.5, 0.6], [0.5, 0.95], 7, 3);
  for (const s of [-1, 1]) {
    curl(0.5 + s * 0.2, 0.62, 0.15, s > 0 ? PI : 0, 5, 7, -s);
    curl(0.5 + s * 0.17, 0.3, 0.11, s > 0 ? PI : 0, 5, 6, -s);
  }
  // a wheel for the round ones
  cell(0.75, 0.25, 0.25);
  const ring = (r, w) => line(Array.from({ length: 41 }, (_, i) => [0.5 + cos((i / 40) * TAU) * r, 0.5 + sin((i / 40) * TAU) * r, w]));
  ring(0.42, 9);
  ring(0.1, 9);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    line([
      [0.5 + cos(a) * 0.13, 0.5 + sin(a) * 0.13, 9],
      [0.5 + cos(a) * 0.36, 0.5 + sin(a) * 0.36, 4],
    ]);
  }
  // black plate that broke and was mended with something bright
  cell(0.5, 0, 0.5, 0.25);
  const R = rng(5),
    crack = (x, y, a, l, w) => {
      for (let i = 0; i < l; i++) {
        const nx = x + cos(a) * 0.055,
          ny = y + sin(a) * 0.11;
        if (nx < 0.04 || nx > 0.98 || ny < 0.06 || ny > 0.96) return;
        for (const [c, k] of [
          ['#200', 3.4],
          ['#00f', 1],
        ]) {
          g.strokeStyle = c === '#200' ? '#500' : c;
          g.globalCompositeOperation = 'lighten';
          g.lineWidth = w * k;
          g.beginPath();
          g.moveTo(...at(x, y));
          g.lineTo(...at(nx, ny));
          g.stroke();
        }
        if (R() < 0.2) crack(nx, ny, a + (R() < 0.5 ? 1 : -1) * R(0.6, 1.2), l - i - 1, w * 0.72);
        [x, y] = [nx, ny];
        a += R(-0.55, 0.55);
      }
    };
  for (let i = 0; i < 5; i++) crack(0.5, 0.55, (i / 5) * TAU + 0.3, 12, 2.4);

  const t = new T.CanvasTexture(cv);
  t.anisotropy = 4;
  return t;
}

// For porcelain that broke all over and was mended: a web of gold lines in the upper half, a few of them still alight, and the leaf
// from above where it always was
let web;
export const mended = () => (web ??= craze());
function craze() {
  const cv = document.createElement('canvas'),
    H = N / 2;
  cv.width = cv.height = N;
  const g = cv.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, N, N);
  g.drawImage(filigree().image, H, H, H / 2, H / 2, H, H, H / 2, H / 2);
  const img = g.createImageData(N, H),
    R = rng(11),
    S = 11, // cells across
    K = Array.from({ length: S * (S + 2) }, () => [R(), R(), R()]),
    at = (x, y) => K[((x + S) % S) + ((y + S) % S) * S],
    // a kink every so often, so that no line is ruled
    kink = (x, y) => sin(x * 2.9 + sin(y * 3.7) * 1.3) * 0.09 + sin(x * 9.1 + y * 7.3) * 0.035;
  for (let j = 0; j < H; j++)
    for (let i = 0; i < N; i++) {
      const u = (i / N) * S,
        v = (j / N) * S,
        x = u + kink(u, v),
        y = v + kink(v + 5, u),
        X = Math.floor(x),
        Y = Math.floor(y);
      let a = 9,
        b = 9,
        ka = 0,
        kb = 0;
      for (let q = -1; q < 2; q++)
        for (let p = -1; p < 2; p++) {
          const c = at(X + p, Y + q),
            d = Math.hypot(X + p + c[0] - x, Y + q + c[1] - y);
          if (d < a) [a, b, ka, kb] = [d, a, c[2], ka];
          else if (d < b) [b, kb] = [d, c[2]];
        }
      // which two pieces meet here decides how wide the join is, whether it shows, and whether it burns
      const h = ((ka + kb) * 7.31) % 1,
        lit = h > 0.8 ? 1 : 0,
        w = h < 0.24 ? 0 : 0.014 + 0.03 * h,
        e = b - a,
        k = w ? Math.max(0, Math.min(1, (w + 0.02 - e) / 0.025)) : 0,
        o = (i + j * N) * 4;
      img.data[o] = k * 255 * (lit ? 0.6 : 0.9);
      img.data[o + 1] = w ? Math.max(0, 1 - e / (w + 0.09)) * (1 - k) * 90 : 0;
      img.data[o + 2] = lit * k * 255;
      img.data[o + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  const t = new T.CanvasTexture(cv);
  t.anisotropy = 4;
  return t;
}

// The first set again, for those whose plate has cracked and mostly been left that way: where its one great crack was there is a web
// of dark hairlines, and here and there one filled with gold
let hair;
export const crazed = () => (hair ??= split());
function split() {
  const cv = document.createElement('canvas'),
    H = N / 2;
  cv.width = cv.height = N;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(mended().image, 0, 0, 330, 165, H, N - H / 2, H, H / 2);
  const img = g.getImageData(H, N - H / 2, H, H / 2),
    d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const k = Math.max(d[i], d[i + 2]);
    [d[i], d[i + 1], d[i + 2]] = d[i + 2] > 40 ? [k * 0.9, d[i + 1], 0] : [0, Math.min(255, k * 0.95 + d[i + 1] * 0.5), 0];
  }
  g.drawImage(filigree().image, 0, 0);
  g.putImageData(img, H, N - H / 2);
  const t = new T.CanvasTexture(cv);
  t.anisotropy = 4;
  return t;
}
