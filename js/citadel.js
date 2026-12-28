// A circular fighting floor. The raised ground beyond it belongs to the
// place where the duel happens. The camera side stays low and open.
import { T, pbr, puff, relief, TAU, rng, lerp, noise, box, cyl, tor } from './gfx.js';
import { courtLayout } from './arena_plans.js';
import { TIER } from './court_edge.js';
import { inlaidFloor } from './court_floor.js';
import { setPieces } from './court_props.js';
import { furnishGallery } from './court_gallery.js';
import { courtFloor } from './porcelain.js';
import { Kit, place, column, fallen } from './props.js';
import { rain } from './sky.js';
import { H, HOLLOW, GOLD, archBay, balustrade, brazier, chain, masonry, pier } from './halcyon.js';

/* ---------- where things stand ---------- */
// bearings are counted from due north, positive to the west. The rail is at 18.6
const TOP = TIER.top,
  BAY = 0.146,
  WATCH = [
    [1.42, 'guard'],
    [0.8, 'grace'],
    [0.18, 'guard'],
    [-0.46, 'maimed'],
    [-1.1, 'guard'],
  ],
  // [bearing of the first bay, how much of each is still up]
  ARCADES = [
    [1.4, [0.5, 1, 1, 1, 0.8]],
    [0.62, [1, 1, 0.7]],
    [-0.6, [0.6, 1, 1, 0.4]],
  ];
export const BASE = -6.2; // where its walls meet the rock
const off = (a) => Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI));
export const onTiers = (a) => off(a) > TIER.from && off(a) < TIER.to;
export const reach = (p, a) => p.gallery.radius(off(a)) + 0.2;
const at = (o, r, y = 0) => [Math.sin(Math.PI + o) * r, y, Math.cos(Math.PI + o) * r];

/* ---------- the floor ---------- */
let floor;
function floorMat(small) {
  if (floor) return floor;
  const S = small ? 1024 : 2048,
    c = document.createElement('canvas'),
    x = c.getContext('2d', { willReadFrequently: true }),
    R = rng(77),
    U = 1010;
  c.width = c.height = S;
  x.scale(S / 2048, S / 2048);
  x.translate(1024, 1024);
  x.lineCap = x.lineJoin = 'round';
  const pol = (deg, r) => [Math.sin((deg * Math.PI) / 180) * r * U, -Math.cos((deg * Math.PI) / 180) * r * U],
    turn = (n, f, o = 0) => {
      for (let i = 0; i < n; i++) {
        x.save();
        x.rotate(((i + o) / n) * TAU);
        f(i);
        x.restore();
      }
    },
    disc = (r, col) => {
      x.fillStyle = col;
      x.beginPath();
      x.arc(0, 0, r * U, 0, TAU);
      x.fill();
    },
    band = (r0, r1, col) => {
      x.fillStyle = col;
      x.beginPath();
      x.arc(0, 0, r1 * U, 0, TAU);
      x.arc(0, 0, r0 * U, TAU, 0, true);
      x.fill();
    },
    gild = (w, f) => {
      for (const [k, grow, col] of [...HOLLOW, ...GOLD]) {
        x.strokeStyle = col;
        x.lineWidth = Math.max(0.8, w * k + grow * 0.6);
        x.beginPath();
        f();
        x.stroke();
      }
    },
    ring = (r, w) => gild(w, () => x.arc(0, 0, r * U, 0, TAU)),
    walk = (X, Y, d, n, l, wild) => {
      const P = [[X, Y]];
      for (let i = 0; i < n; i++) P.push([(X += Math.cos((d += R(-wild, wild))) * R(0.4, 1.3) * l), (Y += Math.sin(d) * l)]);
      return P;
    },
    line = (P, w, col) => {
      x.strokeStyle = col;
      x.lineWidth = w;
      x.beginPath();
      P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
      x.stroke();
    },
    curl = (a, b, r, dir, from, len) => {
      for (let i = 0; i <= 14; i++) {
        const t = i / 14,
          q = r * (1 - t * 0.82),
          e = from + dir * t * len,
          p = [a + Math.cos(e) * q, b + Math.sin(e) * q];
        i ? x.lineTo(...p) : x.moveTo(...p);
      }
    },
    diamond = (r, s) => {
      const [, y] = pol(0, r);
      x.fillStyle = '#6d6a66';
      x.beginPath();
      for (const [a, b] of [[0, -s * 1.5], [s * 1.5, 0], [0, s * 1.5], [-s * 1.5, 0]]) x.lineTo(a, y + b);
      x.fill();
      x.fillStyle = '#c4973f';
      x.beginPath();
      for (const [a, b] of [[0, -s], [s, 0], [0, s], [-s, 0]]) x.lineTo(a, y + b);
      x.fill();
      gild(3, () => {
        for (const [a, b] of [[0, -s * 1.5], [s * 1.5, 0], [0, s * 1.5], [-s * 1.5, 0], [0, -s * 1.5]]) x.lineTo(a, y + b);
      });
    };
  // Marble is not drawn on, it is looked into: clouds without an edge, and veins that are a wide smoke with a thread in it, all of
  // them running one way through a slab and another way through the next
  const cloud = (X, Y, r, flat, lean, col, a) => {
      x.save();
      x.translate(X, Y);
      x.rotate(lean);
      x.scale(1, flat);
      x.globalAlpha = a;
      x.drawImage(puff(col), -r, -r, 2 * r, 2 * r);
      x.restore();
    },
    vein = (X, Y, d, n, w, warm) => {
      const P = walk(X, Y, d, n, 17, 0.42),
        ink = warm ? '112,88,60' : '84,86,96';
      for (const [k, a] of [[15, 0.035], [7, 0.055], [2.6, 0.1], [0.75, 0.34]]) line(P, w * k, `rgba(${ink},${a})`);
      if (w > 0.9) for (let i = 2; i < n; i += 3 + ((R() * 4) | 0)) if (R() < 0.6) vein(...P[i], d + (R() < 0.5 ? 1 : -1) * R(0.4, 0.95), 3 + (R(7) | 0), w * R(0.4, 0.7), warm);
    },
    // one slab: outline is a path, X Y its middle, r how far it reaches
    slab = (outline, X, Y, r, veins, tone = R(-1, 1)) => {
      const lean = R(3);
      x.save();
      x.beginPath();
      outline();
      x.clip();
      x.fillStyle = tone > 0 ? `rgba(240,234,222,${0.34 * tone})` : R() < 0.5 ? `rgba(112,108,112,${-0.19 * tone})` : `rgba(136,116,92,${-0.19 * tone})`;
      x.fillRect(X - 2 * r, Y - 2 * r, 4 * r, 4 * r);
      for (let i = 0; i < 5; i++) cloud(X + R(-r, r), Y + R(-r, r), r * R(0.45, 0.95), R(0.25, 0.6), lean + R(-0.3, 0.3), i % 2 ? '246,241,231' : R() < 0.5 ? '104,102,110' : '142,120,92', R(0.1, 0.26));
      for (let i = 0; i < veins; i++) vein(X + R(-r, r) - Math.cos(lean) * r * 0.7, Y + R(-r, r) - Math.sin(lean) * r * 0.7, lean + R(-0.35, 0.35), 10 + (R(12) | 0), R(0.6, 1.7), R() < 0.55);
      x.restore();
    },
    // where two slabs meet: dirt in the joint, and beside it the edge that stands against the sun
    joint = (P, w) => {
      line(P, w * 3.4, 'rgba(70,60,50,.1)');
      line(P.map(([a, b]) => [a + w * 0.62, b - w * 0.62]), w * 0.8, 'rgba(255,250,238,.42)');
      line(P, w, 'rgba(66,58,52,.62)');
    },
    // Stone breaks along no ruler. It gapes where it began and closes to a hair; one lip of it is in the light
    crack = (X, Y, d, n, w) => {
      const P = [[X, Y]];
      let kinks = d;
      for (let i = 0; i < n; i++) {
        if (R() < 0.16) kinks = d + R(-0.85, 0.85);
        const a = kinks + R(-0.5, 0.5),
          l = R(6, 15);
        P.push([(X += Math.cos(a) * l), (Y += Math.sin(a) * l)]);
        if (w > 1.3 && i > 3 && i < n - 4 && R() < 0.07) crack(X, Y, a + (R() < 0.5 ? 1 : -1) * R(0.5, 1.1), (n * R(0.2, 0.5)) | 0, w * 0.6);
      }
      const at = (i) => w * Math.pow(1 - i / P.length, 0.6) * (0.55 + 0.9 * noise(P[i][0] * 0.05, P[i][1] * 0.05));
      line(P, w * 5, 'rgba(84,68,50,.07)');
      for (const [k, off2, col] of [[1, 0.8, 'rgba(255,250,238,.22)'], [1.5, 0, 'rgba(92,78,64,.4)'], [0.8, 0, 'rgba(44,37,33,.88)']])
        for (let i = 1; i < P.length; i++) {
          const q = at(i),
            o = q * off2;
          line([[P[i - 1][0] + o, P[i - 1][1] - o], [P[i][0] + o, P[i][1] - o]], Math.max(0.5, q * k), col);
        }
    };
  disc(1, '#c9c2b6');
  x.save();
  x.beginPath();
  x.arc(0, 0, U, 0, TAU);
  x.clip();
  for (let i = 0; i < 70; i++) cloud(R(-U, U), R(-U, U), R(90, 260), R(0.3, 0.7), R(3), i % 2 ? '236,230,219' : '112,104,100', R(0.1, 0.24));
  x.restore();
  // the middle is one stone, and the finest
  slab(() => x.arc(0, 0, 0.205 * U, 0, TAU), 0, 0, 0.2 * U, 9, 0.6);
  // big slabs round the outside, their joints pointing at the middle
  turn(28, (i) => {
    const w = 180 / 28;
    slab(() => {
      x.arc(0, 0, U, ((-90 - w) * Math.PI) / 180, ((w - 90) * Math.PI) / 180);
      x.arc(0, 0, 0.93 * U, ((w - 90) * Math.PI) / 180, ((-90 - w) * Math.PI) / 180, true);
    }, 0, -0.965 * U, 110, 2);
  }, 0.5);
  turn(28, (i) => joint([pol(0, 0.93), pol(i % 2 ? 1.2 : 0, 1)], 2.6));
  turn(8, () => gild(6, () => [pol(0, 0.93), pol(0, 1)].forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)))), 0.5);
  // eight petals, and leaves in the corners between them
  const petal = () => {
    x.moveTo(...pol(-18.5, 0.345));
    x.lineTo(...pol(-20.4, 0.55));
    x.quadraticCurveTo(...pol(-20.6, 0.695), ...pol(-10, 0.708));
    x.quadraticCurveTo(...pol(0, 0.722), ...pol(10, 0.708));
    x.quadraticCurveTo(...pol(20.6, 0.695), ...pol(20.4, 0.55));
    x.lineTo(...pol(18.5, 0.345));
    x.quadraticCurveTo(...pol(0, 0.325), ...pol(-18.5, 0.345));
  };
  turn(8, (i) => {
    x.fillStyle = i % 2 ? 'rgba(92,94,100,.16)' : 'rgba(238,233,224,.2)';
    x.beginPath();
    petal();
    x.fill();
    // each laid from four slabs of its own
    const J = [[-4, 0.715], [19.8, 0.47], [3, 0.335], [-19.8, 0.5]].map(([a, b]) => [pol(R(-3, 3), 0.53), pol(a * 0.5 + R(-2, 2), (b + 0.53) / 2), pol(a, b)]),
      far = [pol(26, 0.76), pol(26, 0.3), pol(-26, 0.3), pol(-26, 0.76)];
    x.save();
    x.beginPath();
    petal();
    x.clip();
    J.forEach(([, m, e], j) => {
      const [, m2, e2] = J[(j + 1) % 4],
        c = pol(0, 0.53);
      slab(() => {
        for (const p of [c, m, e, far[j], e2, m2]) x.lineTo(...p);
        x.closePath();
      }, (c[0] + far[j][0]) / 2, (c[1] + far[j][1]) / 2, 150, 4);
    });
    for (const P of J) joint(P, 2.2);
    x.restore();
    gild(6, petal);
    diamond(0.53, 15);
  });
  turn(
    8,
    () => {
      const y = -0.655 * U;
      gild(4.4, () => {
        x.moveTo(...pol(0, 0.34));
        x.lineTo(...pol(0, 0.56));
      });
      for (const d of [-1, 1]) {
        gild(3.8, () => curl(d * 30, y, 25, d, d > 0 ? Math.PI : 0, 7.4));
        gild(3, () => curl(d * 82, y - 26, 17, -d, d > 0 ? Math.PI : 0, 7));
        gild(3.4, () => {
          x.moveTo(0, y + 74);
          x.quadraticCurveTo(d * 24, y + 38, d * 6, y + 6);
          x.moveTo(0, y - 6);
          x.quadraticCurveTo(d * 34, y - 52, d * 118, y - 44);
          x.moveTo(0, y + 30);
          x.quadraticCurveTo(d * 40, y + 34, d * 58, y - 4);
        });
      }
    },
    0.5,
  );
  // the middle, and the dark band of scrollwork that holds it
  band(0.242, 0.322, '#3f3c3a');
  for (const [r, w] of [[0.205, 7], [0.228, 3.4], [0.242, 7], [0.322, 8]]) ring(r, w);
  turn(24, (i) => {
    const y = -0.282 * U,
      d = i % 2 ? 1 : -1;
    gild(3.2, () => curl(0, y + d * 4, 21, d, d > 0 ? Math.PI : 0, 6.6));
    gild(2.6, () => {
      x.moveTo(-34, y - d * 16);
      x.quadraticCurveTo(-6, y - d * 30, 20, y + d * 10);
    });
  });
  turn(8, () => diamond(0.282, 17), 0.5);
  turn(4, () => diamond(0.216, 11), 0.25);
  // rings, and a lattice on dark stone broken by eight squares of mosaic
  band(0.752, 0.782, '#ded8cc');
  for (const [r, w] of [[0.73, 5], [0.752, 9], [0.782, 5]]) ring(r, w);
  band(0.797, 0.9, '#45413d');
  const n = 112;
  gild(2.8, () => {
    for (let i = 0; i < n; i++)
      for (const d of [-1, 1]) {
        x.moveTo(...pol((i / n) * 360, 0.797));
        x.lineTo(...pol(((i + d * 1.5) / n) * 360, 0.9));
      }
  });
  turn(
    8,
    () => {
      const wide = 7.2,
        box4 = (k) => {
          x.moveTo(...pol(-wide * k, 0.849 - 0.05 * k));
          x.lineTo(...pol(wide * k, 0.849 - 0.05 * k));
          x.lineTo(...pol(wide * k, 0.849 + 0.05 * k));
          x.lineTo(...pol(-wide * k, 0.849 + 0.05 * k));
          x.closePath();
        };
      x.fillStyle = '#8d867b';
      x.beginPath();
      box4(1);
      x.fill();
      for (let i = -11; i <= 11; i++)
        for (let j = -4; j <= 4; j++) {
          x.fillStyle = ['#d9d2c5', '#cbc3b5', '#e4ded2', '#b9b0a2'][(R() * 4) | 0];
          const [X, Y] = pol((i / 11.6) * wide, 0.849 + j * 0.0112);
          x.fillRect(X - 4.2 + R(-1, 1), Y - 4.2 + R(-1, 1), 8.6, 8.6);
        }
      gild(5, () => box4(1));
      gild(3, () => box4(0.55));
      diamond(0.849, 14);
    },
    0.5,
  );
  for (const [r, w] of [[0.797, 6], [0.9, 6], [0.925, 17]]) ring(r, w);
  // what has happened to it since: long breaks, and places where it has gone altogether
  const breakUp = (deg, r, s) => {
    const [X, Y] = pol(deg, r);
    for (let i = 0; i < 5; i++) crack(X, Y, i * 1.26 + R(-0.4, 0.4), (R(16, 34) * s) | 0, 3 * s);
    for (let i = 0; i < 9; i++) {
      const a = X + R(-62, 62) * s,
        b = Y + R(-44, 44) * s,
        q = R(16, 40) * s,
        o = R(TAU),
        n = 6 + (i % 3),
        cut = Array.from({ length: n }, (_, j) => [o + (j * TAU) / n + R(-0.3, 0.3), R(0.62, 1.12)]);
      // the hole it lies in, the edge that takes the light, and the piece itself
      for (const [k, d, col] of [[1.2, -1.5, 'rgba(52,44,38,.8)'], [1.02, 2.2, 'rgba(238,230,214,.75)'], [1, 0, ['#a79f92', '#938b7f', '#b6ad9e'][i % 3]]]) {
        x.fillStyle = col;
        x.beginPath();
        for (const [e, l] of cut) x.lineTo(a + d + Math.cos(e) * q * l * k, b - d + Math.sin(e) * q * l * k);
        x.fill();
      }
    }
  };
  for (const [d, r, s] of [[152, 0.87, 1.5], [251, 0.86, 1.2], [18, 0.95, 1.1], [205, 0.97, 1.2], [310, 0.96, 0.9]]) breakUp(d, r, s);
  for (let i = 0; i < 13; i++) crack(...pol(R(360), R(0.15, 0.9)), R(TAU), 12 + (R(20) | 0), R(1.2, 2.3));
  // grime, thicker towards the edge
  for (let i = 0; i < 70; i++) {
    const [X, Y] = pol(R(360), Math.sqrt(R(0.2, 1.1))),
      r = R(40, 190),
      g = x.createRadialGradient(X, Y, 0, X, Y, r);
    g.addColorStop(0, `rgba(64,54,42,${R(0.06, 0.2)})`);
    g.addColorStop(1, 'rgba(64,54,42,0)');
    x.fillStyle = g;
    x.save();
    x.beginPath();
    x.arc(0, 0, U, 0, TAU);
    x.clip();
    x.fillRect(X - r, Y - r, r * 2, r * 2);
    x.restore();
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  floor = pbr({ map: t, normalMap: relief(c, 0.95, S / 2, S / 2, true), alphaTest: 0.5, vertexColors: false }, 'wet');
  return floor;
}

/* ---------- what stands round it ---------- */
// a flat ring segment, and the wall under its inner edge. Bearings run from o0 to o1
function step(S, gallery, r0, r1, y0, y1, col) {
  const n = gallery.angles.length - 1,
    P = [],
    U = [],
    I = [],
    row = (f) => {
      const b = P.length / 3;
      for (const o of gallery.angles) {
        for (const [q, v] of f(o)) {
          P.push(...q);
          U.push((o * r0) / 7, v);
        }
      }
      for (let i = 0; i < n; i++) I.push(b + i * 2, b + i * 2 + 1, b + i * 2 + 2, b + i * 2 + 2, b + i * 2 + 1, b + i * 2 + 3);
    };
  row((o) => {
    const end = r1 || gallery.radius(o);
    return [[at(o, r0, y1), 0], [at(o, end, y1), r1 ? 1 : (end - r0) / 4]];
  });
  row((o) => [[at(o, r0, y0), 0], [at(o, r0, y1), 1]]);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  g.computeVertexNormals();
  // whichever way it was wound, the light falls on it from above and from the floor
  if (g.attributes.normal.getY(0) < 0) {
    for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]];
    g.setIndex(I);
    g.computeVertexNormals();
  }
  S.add(g, col, { tex: ['vein', 1] });
}
function plinth(S, w, h, d, m) {
  const K = new Kit();
  K.add(box(w + 0.7, 0.45, d + 0.7), H.stone, { p: [0, 0.22, 0], tex: ['ashlar', 0.6] })
    .add(box(w + 0.3, 0.2, d + 0.3), H.pale, { p: [0, 0.54, 0], tex: ['vein', 0.5] })
    .add(box(w, h - 0.9, d), H.marble, { p: [0, 0.6 + (h - 0.9) / 2, 0], tex: ['vein', 0.5] })
    .add(box(w + 0.16, 0.1, d + 0.16), H.gold, { p: [0, h - 0.34, 0] })
    .add(box(w + 0.4, 0.3, d + 0.4), H.pale, { p: [0, h - 0.15, 0], tex: ['vein', 0.5] })
    // a gilded wreath on its face
    .add(box(w * 0.62, h * 0.36, 0.06), H.stone, { p: [0, h * 0.46, d / 2 + 0.01] })
    .add(tor(h * 0.13, 0.035, 14), H.gold, { p: [0, h * 0.46, d / 2 + 0.05] });
  for (const s of [-1, 1]) K.add(box(w * 0.2, 0.05, 0.05), H.gold, { p: [s * w * 0.21, h * 0.46, d / 2 + 0.05], r: [0, 0, s * 0.35] });
  S.put(K, m);
}
const rubble = (S, R, o, r, n, spread, y = 0) => {
  for (let i = 0; i < n; i++) {
    const q = at(o + R(-spread, spread) / r, r + R(-spread, spread) * 0.6, y),
      s = R(0.14, 0.5);
    S.add(box(s * R(0.8, 1.7), s * 0.7, s), i % 3 ? H.marble : H.stone, { p: [q[0], y + s * 0.25, q[2]], r: [R(-0.4, 0.4), R(3), R(-0.4, 0.4)], tex: ['vein', 0.1] });
  }
};
// the rim of the arena, in place of the unbroken rail other terraces have
export function brokenRail(S, R, e, i) {
  const { A, B } = e,
    mid = (t) => [lerp(A.x, B.x, t), lerp(A.z, B.z, t)],
    run = (a, b) => balustrade(S, ...mid(a), ...mid(b)),
    k = [0, 0, 1, 0, 0, 2, 0, 0, 3][i % 9];
  if (!k) run(0, 1);
  if (k === 1) run(0, 0.42);
  if (k === 2) {
    run(0, 0.26);
    run(0.7, 1);
  }
  if (k) {
    const o = off(e.mid),
      r = Math.hypot(...mid(0.5));
    rubble(S, R, o, r - 0.35, 4, 0.9);
  }
  pier(S, A.x, A.z, 0, A.a, k === 3 ? 'bare' : i % 3 ? 'bare' : 'ball');
}

export function arena(w, p, { S, G, R, roads }) {
  const layout = courtLayout(w.lay.venue, p.r, roads);
  const plan = w.courtLayout = layout?.realm && !w.night ? null : layout;
  const floor = w.night ? w.night.floor(plan) : inlaidFloor(w, (w.glaze ? courtFloor : floorMat)(!w.rich), plan);
  const m = new T.Mesh(new T.CircleGeometry(p.r * 1.07, 72).rotateX(-Math.PI / 2), floor);
  if (w.night) w.night.court(p, plan, S);
  else setPieces(w, p, plan);
  m.position.set(p.x, 0.032, p.z);
  m.receiveShadow = true;
  m.renderOrder = -1;
  w.g.add(m);

  const { from, to, r, out } = TIER, { wall, radius } = p.gallery;
  const vineyard = plan?.orchard, nave = plan?.realm === 'lamps', organ = plan?.realm === 'stair';
  // The gallery props all have their feet at the same height. Reach it
  // by a planted bank, a shallow chancel, or a flight of marble stairs.
  const courses = vineyard ? [[19.2, 0.28, H.pale], [19.42, 1.27, H.marble], [0, TOP, H.hedge]] :
    nave ? [[19.2, 0.48, 0x584d44], [19.9, 0.96, 0x51463e], [0, TOP, 0x4a4039]] :
    organ ? [[19.18, 0.36, 0x38384f], [19.84, 0.72, 0x746983], [20.47, 1.08, 0x343343], [0, TOP, 0x464558]] :
    [[19.28, 0.36, H.pale], [20.06, 0.72, H.marble], [20.84, 1.08, H.pale], [0, TOP, H.marble]];
  let edge = r, y = 0;
  for (const [end, height, stone] of courses) {
    step(S, p.gallery, edge, end, y, height, stone);
    edge = end;
    y = height;
  }
  for (let i = 1; i < wall.length; i++) {
    const a = wall[i], b = wall[i - 1];
    masonry(S, [a.x, a.z], [b.x, b.z], TOP, BASE, !vineyard, !vineyard && !organ);
    if (nave || (!w.night && !vineyard)) {
      if (plan || i % 3 !== 1) balustrade(S, a.x, a.z, b.x, b.z, TOP);
      pier(S, a.x, a.z, TOP, Math.PI + a.o, i % 3 ? 'bare' : 'ball');
    }
  }
  for (const o of [from, to]) {
    const a = at(o, r - 0.1), b = at(o, radius(o));
    masonry(S, ...(o === to ? [[a[0], a[2]], [b[0], b[2]]] : [[b[0], b[2]], [a[0], a[2]]]), 0.24, BASE, true, true);
    let start = r;
    for (const [end, h, stone] of courses) {
      const finish = end || radius(o);
      const [x, , z] = at(o, (start + finish) * 0.5);
      S.add(box(0.5, h + 0.3, finish - start + 0.02), stone, {
        p: [x, (h - 0.3) / 2, z], r: [0, Math.PI + o, 0], tex: ['vein', 0.3],
      });
      start = finish;
    }
  }

  if (w.night) return;
  if (plan) furnishGallery(w, p, S, plan, TOP);
  else ruinedArcade(S, R, out);
  if (!plan || plan.id === 'aurelienne') watchers(w, p, S, r);

  // Keep the boarding side low and the entrance fires in every court.
  for (const [dx, dz, width] of roads) for (const s of [-1, 1]) {
    const side = s * (width + 0.8), x = dx * (p.r + 0.55) + dz * side, z = dz * (p.r + 0.55) - dx * side;
    brazier(S, x, 0, z, 0.7);
    w.fire(p.x + x, 0.87, p.z + z, 0.9);
  }
  if (!plan) hangChains(S, out);
  if (!plan || plan.id === 'guest') w.g.add(rain(p, w.time, w.rich));
  void G;
}

function ruinedArcade(S, R, out) {
  // the arcade, where it still stands
  for (const [o0, bays] of ARCADES)
    bays.forEach((up, i) => {
      const o = o0 - i * BAY,
        q = at(o, out - 1.15),
        K = new Kit();
      archBay(K, (out - 1.15) * BAY + 0.1, 5.8, { broken: up, R, d: 0.8, frieze: true });
      // what is left of a broken one leans on its neighbour
      S.put(K, place(q[0], TOP, q[2], Math.PI + o + Math.PI, up < 1 && i ? [-1, 1, 1] : 1));
      if (up < 1) rubble(S, R, o, out - 2.3, 9, 1.5, TOP);
    });
  const lone = at(-0.2, out - 1.3);
  column(S, lone[0], lone[2], TOP + 4.2, { broken: true, s: 1.2 });
  const lying = at(0.0, out - 2);
  const K = new Kit();
  fallen(K, 0, 0, 1.2, 1);
  S.put(K, place(lying[0], TOP, lying[2]));
}

function watchers(w, p, S, r) {
  // those who watch, each with a fire at its feet
  const high = 1.9;
  WATCH.forEach(([o, who], i) => {
    const d = r + 1.35,
      q = at(o, d),
      m4 = place(q[0], 0, q[2], o),
      side = i % 2 ? -1 : 1,
      s = 2.75;
    plinth(S, 3.3, high, 3.6, m4);
    // the guards are the angel of the painting; the others are still the plain ones
    S.stand(who === 'guard' ? 'angel' : who, new T.Matrix4().multiplyMatrices(m4, place(0, high, -0.35, 0, [side * s, s, s])), who);
    const f = new T.Vector3(side * 1.12, high, 1.25).applyMatrix4(m4);
    brazier(S, f.x, f.y, f.z, 0.62);
    w.fire(p.x + f.x, high + 0.72, p.z + f.z, 1.0);
  });
}

function hangChains(S, out) {
  // chains, holding it up or holding it down
  const pull = (a, b, sag, k = 0.2) => chain(S, a, b, sag, k);
  pull(at(1.5, out - 0.8, TOP + 3.4), at(1.72, 38, -9), 4.5);
  pull(at(0.27, out - 1.1, TOP + 4.6), at(-0.2, out - 1.3, TOP + 3.7), 1.7, 0.15);
  pull(at(-1.06, out - 0.8, TOP + 3), at(-1.3, 38, -10), 4.5);
  pull(at(2.35, 18.9, -1.2), at(2.5, 34, -13), 3);
  pull(at(-2.45, 18.9, -1.2), at(-2.62, 33, -12), 3);
  for (const o of [2.35, -2.45]) {
    const q = at(o, 18.8, -1.1);
    S.add(tor(0.4, 0.1, 12), [0x14110f, 0x3a322c], { p: q, r: [0, Math.PI + o, 0] }).add(cyl(0.34, 0.34, 0.2, 10), H.gold, { p: at(o, 18.65, -0.75), r: [Math.PI / 2, 0, -(Math.PI + o)] });
  }
}
