// The Painted Orchards, after concept-art/realms/02_painted_orchards/option_a_blossom_trellis.jpg: white porcelain in plain daylight,
// laid in broad square tiles and mended with thin gold. Halcyon builds the islands; this only says what they are made of.
import { T, pbr, relief, TAU, rng, lerp, noise } from './gfx.js';
import { polish } from './polish.js';

const slabs = [];
export const porcelain = {
  id: 'porcelain',
  look: {
    marble: [0xc4c0b8, 0xfffcf4],
    pale: [0xd2cec5, 0xfffdf6],
    stone: [0xa9a69f, 0xe6e2d8],
    gold: [0xa87a2a, 0xe6c47c],
    red: [0x8b7e70, 0xd8cbb9],
    teal: [0xa87a2a, 0xe2c07a],
    roof: [0xaaa9a6, 0xe2dfd8],
    night: [0x77736d, 0xb7b1a7],
    wood: [0xa39a8d, 0xe9e2d5],
    trim: [0x9a8f80, 0xd9cfbf],
    banner: [0xd9b4b4, 0xf6dedc],
    wall: [0xaeaaa3, 0xf2eee5],
    hollow: [0x85837f, 0xbcb9b2],
    deep: 0xd9b4b4,
    hedge: [0x6f7d5c, 0xb7c39a],
    cypress: [0x66765a, 0xa3b28a],
    vine: [0x5e4d42, 0xa48f7d],
    iron: [0x6d5836, 0xc2a670],
    water: 0x8fb4bd,
    soil: 0xa7ad8c,
    earth: 0x9aa07e,
    petals: [0xf3c3ca, 0xe49daa],
    blossom: [0xc07c8a, 0xe9a6b2, 0xf8c9d0, 0xfff0ef].map((h) => new T.Color(h)),
  },
  // the tiles of the approach islands: see flagMat in halcyon.js. clean: how much of the usual wear is left out
  flags: {
    ground: '#aaa59a',
    tint: (v, warm) => [246 + v * 0.3 + warm * 0.2, 243 + v * 0.3, 237 + v * 0.3 - warm * 0.25],
    clean: 0.72,
    mended: true,
    // each slab with nothing but its edges, and the marble in it afterwards
    slab: (x, R, ...at) => {
      for (const [w, k] of [[9, 0.05], [4, 0.09]]) {
        x.strokeStyle = `rgba(120,112,100,${k})`;
        x.lineWidth = w;
        x.strokeRect(...at);
      }
      return slabs.push(at);
    },
    finish: (m) => {
      const x = m.map.image.getContext('2d'),
        R = rng(97);
      for (const at of slabs.splice(0)) marbling(x, R, ...at);
      m.map.needsUpdate = true;
      return polish(m);
    },
    breaks: [6, 8, 0.72],
  },
};

// What each court lays into its floor: the same patterns as elsewhere, in glazes a shade or two off the white, so that they can be
// followed without ever being taken for a warning
export const INLAY = {
  gold: '#c19a4c', light: '#fffaf0', umber: '#cbc1b0', ink: '#d8d5cd', inlay: '#d8dccf',
  leaf: '#ded3b8', petal: ['#ecd3d1', '#f0dcd6'], blush: '#e6d0cc',
};

// What lies in the marble and under its polish: clouds, a hairline, and the grey that runs through it, a soft smoke with a fine dark
// thread. It is painted once the relief has been taken from the picture, because none of it can be felt: only joints and gold can
function marbling(x, R, X, Y, W, Q) {
  const lean = R(3),
    walk = (a, b, d, n, l, bend) => {
      const P = [[a, b]];
      for (let m = 0; m < n; m++) P.push([(a += Math.cos((d += R(-bend, bend))) * l), (b += Math.sin(d) * l)]);
      return P;
    },
    draw = (P, w, col) => {
      x.strokeStyle = col;
      x.lineWidth = w;
      x.beginPath();
      P.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
      x.stroke();
    };
  x.save();
  x.beginPath();
  x.rect(X, Y, W, Q);
  x.clip();
  for (let n = 0; n < 6; n++) {
    x.fillStyle = n % 2 ? `rgba(255,255,253,${R(0.12, 0.32)})` : `rgba(150,154,164,${R(0.03, 0.08)})`;
    x.beginPath();
    x.ellipse(X + R(W), Y + R(Q), R(24, 80), R(9, 30), lean, 0, TAU);
    x.fill();
  }
  draw(walk(X + R(W), Y + R(Q), lean, 6, 22, 0.5), R(0.7, 1.4), `rgba(146,147,154,${R(0.12, 0.3)})`);
  for (let n = R() < 0.35 ? 2 : R() < 0.8 ? 1 : 0; n--; ) {
    const d = lean + R(-0.3, 0.3),
      P = walk(X + R(W) - Math.cos(d) * W * 0.9, Y + R(Q) - Math.sin(d) * W * 0.9, d, 16, W * 0.12, 0.42);
    for (const [w, k] of [[24, 0.035], [12, 0.05], [5, 0.07], [1.1, 0.24]]) draw(P, w * R(0.7, 1.2), `rgba(112,116,130,${k})`);
  }
  x.restore();
}

/* ---------- the floor of a court ---------- */
let floor;
export function courtFloor(small) {
  if (floor) return floor;
  const S = small ? 1024 : 2048, U = 1010, N = 17, q = (U * 2) / N,
    c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), R = rng(211);
  c.width = c.height = S;
  x.scale(S / 2048, S / 2048);
  x.translate(1024, 1024);
  x.lineCap = x.lineJoin = 'round';
  x.beginPath();
  x.arc(0, 0, U, 0, TAU);
  x.clip();
  x.fillStyle = '#b9b5ad';
  x.fillRect(-U, -U, 2 * U, 2 * U);
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const X = i * q - U + 1.3, Y = j * q - U + 1.3, W = q - 2.6, v = R(-9, 3), warm = R(-2, 4);
      x.save();
      x.beginPath();
      x.rect(X, Y, W, W);
      x.clip();
      x.fillStyle = `rgb(${248 + v + warm * 0.4},${245 + v},${239 + v - warm * 0.5})`;
      x.fillRect(X, Y, W, W);
      // its edges are rounded, and lie a little in shade
      for (const [w, k] of [[9, 0.05], [4, 0.09]]) {
        x.strokeStyle = `rgba(120,112,100,${k})`;
        x.lineWidth = w;
        x.strokeRect(X, Y, W, W);
      }
      x.restore();
    }
  // Where it broke. Cracks run outwards and fork, but never close: a gold ring on a floor would mean something in a fight
  const all = [],
    crack = (X, Y, d, n, w) => {
      const P = [[X, Y]];
      for (let i = 0; i < n; i++) {
        d += R(-0.55, 0.55);
        const l = R(9, 27);
        P.push([(X += Math.cos(d) * l), (Y += Math.sin(d) * l)]);
        if (w > 1.9 && i > 2 && R() < 0.13) crack(X, Y, d + (R() < 0.5 ? 1 : -1) * R(0.5, 1), 5 + R(9), w * 0.6);
      }
      all.push([P, w]);
    };
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * TAU + R(-0.2, 0.2), r = U * R(0.2, 0.86);
    crack(Math.cos(a) * r, Math.sin(a) * r, a + R(-0.6, 0.6), 13 + R(16), R(2.2, 3.4));
  }
  for (const [grow, k, col] of [[9, 1, 'rgba(120,100,70,.07)'], [4, 1, 'rgba(110,86,50,.13)'], [0, 1.1, '#a57a2c'], [0, 0.72, '#cfa348']])
    for (const [P, w] of all) {
      x.strokeStyle = col;
      for (let i = 1; i < P.length; i++) {
        const [[a, b], [e, f]] = [P[i - 1], P[i]], n = Math.ceil(Math.hypot(e - a, f - b) / 6);
        for (let j = 0; j < n; j++) {
          const X = lerp(a, e, j / n), Y = lerp(b, f, j / n);
          x.lineWidth = Math.max(0.8, w * k * (0.5 + 0.85 * noise(X * 0.03, Y * 0.03)) * (1.15 - 0.75 * (i / P.length))) + grow;
          x.beginPath();
          x.moveTo(X, Y);
          x.lineTo(lerp(a, e, (j + 1) / n), lerp(b, f, (j + 1) / n));
          x.stroke();
        }
      }
    }
  // a plain kerb round the outside
  for (const [r, w, col] of [[0.962, 74, '#e9e5dc'], [0.926, 5, '#b9ad9a'], [0.93, 2.6, '#c79f50'], [0.996, 8, '#c4bcae']]) {
    x.strokeStyle = col;
    x.lineWidth = w;
    x.beginPath();
    x.arc(0, 0, r * U, 0, TAU);
    x.stroke();
  }
  const normalMap = relief(c, 0.55, S / 2, S / 2);
  x.beginPath();
  x.arc(0, 0, U * 0.92, 0, TAU);
  x.clip();
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) marbling(x, R, i * q - U + 1.3, j * q - U + 1.3, q - 2.6, q - 2.6);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return (floor = polish(pbr({ map: t, normalMap, alphaTest: 0.5, vertexColors: false, roughness: 0.82 }, 'inlay'), [2048 / q, U / q]));
}
