// The Halcyon Terraces: ivory marble mended with gold, balustrades, sunken gardens, iron and fire over a storm.
// Worlds whose palette carries a style are raised by this builder; where feet may go is the same as anywhere else.
import { flight } from './lift.js';
import { propHere, scatter, nightStage } from './realmprops.js';
import { sceneryRealm } from './arena_plans.js';
import { weeper } from './weeper.js';
import { raiseStands, stand, standHere } from './stands.js';
import { puff, T, pbr, relief, TAU, rng, lerp, noise, sph, cyl, cone, box, tor } from './gfx.js';
import { Kit, C, propMat, seeThrough, wind, hero, place, sheet, rail, lathe, model, toned, statue, elder, shrub, canopy, candles, fallen } from './props.js';
import { cherryTree, elderBloom, bloomMat, hedgeLeaves, cypressLeaves, bedLeaves } from './cherry.js';
import { Land, TURF, ROCK, cliff, hangings, landMat, paving as crazy } from './land.js';
import { crate, heap, paving, southward } from './scenery.js';
import { arena, brokenRail, onTiers, reach, BASE } from './citadel.js';
import { flames, wicks } from './firelight.js';
import { halos, smokes } from './gothic.js';
import { cloister } from './cloister.js';
import { reliquary } from './reliquary.js';
import { porcelain } from './porcelain.js';

/* ---------- colours ---------- */
export const H = {
  marble: [0x6c6a68, 0xd4cfc6],
  pale: [0x87837d, 0xdfdad1],
  stone: [0x3d3c40, 0x9d988f],
  gold: [0x7d5518, 0xe0b252],
  red: [0x1c1612, 0x40352c],
  teal: [0x755220, 0xc99b44],
  roof: [0x2c2b30, 0x5c5a62],
  night: [0x15110f, 0x352d28],
  wood: [0x3a2416, 0x7c5636],
  trim: [0x241610, 0x5a3d28],
  glass: [0xc8842c, 0x7d2f24, 0xe0b45a, 0x4a4f5c],
  banner: [0x120e0c, 0x4a3a22],
  wall: [0x47464b, 0xb4afa6], // the big faces of masonry
  hollow: [0x242429, 0x56545a], // what lies inside a blind arch
  names: 'vein',
  vein: 'vein', // the paint plain marble wears
  deep: 0xa88088,
  bough: 'bough',
  iron: [0x14110f, 0x3a322c],
  water: 0x1a2c33,
  hedge: [0x181f15, 0x525c3c],
  cypress: [0x0f150e, 0x33402a],
  soil: 0x2f3b2c, // what blossom is planted in
  earth: 0x1f1a14,
  petals: [0xb87c86, 0x865260],
};
export const IRON = H.iron,
  FLAME = [0xff9a3c, 0xffe9a8];
// old sculptures were painted lavender; pale stone turns ivory and dark bark turns brown, anything truly coloured is left alone
const DARK = new T.Color(0x23170f),
  LIGHT = new T.Color(0xdad5cc),
  _q = new T.Color();
const ivory = (c) => {
  const l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
  if (c.b > c.g * 1.02) c.copy(DARK).lerp(_q.copy(LIGHT), Math.min(1, l * 1.12));
};
// Other zones are built with the same tools in other stone. A zone says what differs: its colours (look), its floor (flags), how deep
// its walls go, and how it furnishes each kind of island. Whatever it leaves out is as it is here
const ZONES = { cloister, reliquary };
// A glaze only changes what the terraces are made of: they keep their shape and their furniture
const GLAZES = { porcelain };
let worn = 'halcyon';
function dressed(zone, work) {
  const was = { ...H },
    before = worn;
  worn = zone ? zone.id : 'halcyon';
  if (zone) Object.assign(H, zone.look);
  try {
    return toned(zone?.tone || ivory, H, work);
  } finally {
    Object.assign(H, was);
    worn = before;
  }
}

/* ---------- the floor ---------- */
// how gold sits in stone: [share of the width, how much wider, colour], from the outside in
export const HOLLOW = [
    [1, 17, 'rgba(70,56,44,.07)'],
    [1, 11, 'rgba(66,52,40,.1)'],
    [1, 6, 'rgba(62,46,32,.16)'],
  ],
  GOLD = [
    [1.1, 0, '#94702f'],
    [0.85, 0, '#c4973f'],
    [0.4, 0, '#e4bd68'],
  ];
// One painting of laid marble, 14 m across, that tiles: flags, veins, wear, and long cracks filled with gold.
const TILE = 14;
const flags = {};
const IVORY = {
  ground: '#8b857b',
  tint: (v, warm) => [212 + v + warm * 0.3, 207 + v, 198 + v - warm * 0.5],
  mended: true, // its breaks are filled with gold
};
function flagMat(small, zone) {
  const id = zone?.id || 'halcyon',
    look = zone?.flags || IVORY;
  if (flags[id]) return flags[id];
  const S = small ? 1024 : 2048,
    k = S / 2048,
    c = document.createElement('canvas'),
    x = c.getContext('2d', { willReadFrequently: true }),
    R = rng(404),
    worn = 1 - (look.clean ?? 0),
    N = 11,
    q = 2048 / N;
  c.width = c.height = S;
  x.scale(k, k);
  // anything drawn through here comes back in on the other side
  const wrap = (f) => {
    for (const a of [-2048, 0, 2048])
      for (const b of [-2048, 0, 2048]) {
        x.save();
        x.translate(a, b);
        f(a, b);
        x.restore();
      }
  };
  x.fillStyle = look.ground;
  x.fillRect(0, 0, 2048, 2048);
  const used = new Set();
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      if (used.has(i + j * N)) continue;
      const u = R(),
        w = u < 0.2 && i < N - 1 && !used.has(i + 1 + j * N) ? 2 : 1,
        h = w === 1 && u > 0.84 && j < N - 1 ? 2 : 1;
      for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) used.add(i + a + (j + b) * N);
      // no two slabs came from the same quarry
      const v = R() < 0.24 ? R(-44, -20) : R(-20, 8),
        warm = R(-5, 9),
        X = i * q + 1.4,
        Y = j * q + 1.4,
        W = w * q - 2.8,
        Q = h * q - 2.8;
      x.save();
      x.beginPath();
      x.rect(X, Y, W, Q);
      x.clip();
      x.fillStyle = `rgb(${look.tint(v, warm)})`;
      x.fillRect(X, Y, W, Q);
      if (look.slab?.(x, R, X, Y, W, Q)) {
        x.restore();
        continue;
      }
      // clouds in the stone, then hairline veins, all leaning one way within a flag
      const lean = R(3);
      for (let n = 0; n < 11; n++) {
        // without an edge: stone is looked into, not drawn on
        const [col, a] = n % 2 ? ['240,236,228', R(0.1, 0.28) * (look.clouds ?? 1)] : [n % 4 ? '84,84,92' : '112,98,82', R(0.08, 0.22) * worn],
          px = X + R(W),
          py = Y + R(Q),
          r = R(45, 130);
        x.save();
        x.translate(px, py);
        x.rotate(lean + R(-0.3, 0.3));
        x.scale(1, R(0.3, 0.5));
        x.globalAlpha = a;
        x.drawImage(puff(col), -r, -r, 2 * r, 2 * r);
        x.restore();
      }
      for (let n = 0; n < 3; n++) {
        let a = X + R(W),
          b = Y + R(Q),
          d = lean + R(-0.4, 0.4);
        // a thread, and the smoke round it
        const ink = R(0.16, 0.42) * worn,
          wide = R(0.8, 1.8);
        x.beginPath();
        x.moveTo(a, b);
        for (let m = 0; m < 13; m++) x.lineTo((a += Math.cos((d += R(-0.42, 0.42))) * 16), (b += Math.sin(d) * 16));
        for (const [w, k] of [[8, 0.13], [3.6, 0.2], [0.8, 0.8]]) {
          x.strokeStyle = `rgba(86,82,84,${ink * k})`;
          x.lineWidth = wide * w;
          x.stroke();
        }
      }
      // rain has stood along the joints
      for (const [gx, gy, gw, gh, a, b, c2, d] of [
        [X, Y, W, 26, X, Y, X, Y + 26],
        [X, Y + Q - 34, W, 34, X, Y + Q, X, Y + Q - 34],
        [X, Y, 26, Q, X, Y, X + 26, Y],
        [X + W - 34, Y, 34, Q, X + W, Y, X + W - 34, Y],
      ]) {
        const g = x.createLinearGradient(a, b, c2, d);
        g.addColorStop(0, `rgba(68,63,60,${R(0.05, 0.22) * worn})`);
        g.addColorStop(1, 'rgba(68,63,60,0)');
        x.fillStyle = g;
        x.fillRect(gx, gy, gw, gh);
      }
      // edges rounded by feet, not ruled
      for (const [e, a] of [
        [7, 0.04],
        [4, 0.05],
        [2, 0.08],
      ]) {
        x.strokeStyle = `rgba(66,61,58,${a * worn})`;
        x.lineWidth = e * 2;
        x.strokeRect(X, Y, W, Q);
      }
      // a corner gone here and there
      if (R() < 0.3) {
        const e = R(14, 40);
        x.fillStyle = `rgba(74,69,66,${0.5 * worn})`;
        x.beginPath();
        x.moveTo(X, Y);
        x.lineTo(X + e, Y);
        x.lineTo(X + e * 0.4, Y + e * 0.45);
        x.lineTo(X, Y + e * R(0.7, 1.2));
        x.fill();
      }
      x.restore();
    }
  // dirt walked into the joints
  for (let i = 0; i < 90; i++) {
    const X = R(2048),
      Y = R(2048),
      r = R(50, 260),
      a = R(0.07, 0.22) * worn;
    wrap(() => {
      const g = x.createRadialGradient(X, Y, 0, X, Y, r);
      g.addColorStop(0, `rgba(54,53,60,${a})`);
      g.addColorStop(1, 'rgba(54,53,60,0)');
      x.fillStyle = g;
      x.fillRect(X - r, Y - r, r * 2, r * 2);
    });
  }
  // the breaks. Each forks, and every one of them has been filled with gold
  const crack = (X, Y, d, n, w, out) => {
    const P = [[X, Y]];
    for (let i = 0; i < n; i++) {
      d += (i % 2 ? 1 : -1) * R(0.1, 1.05);
      const l = R(16, 70);
      P.push([(X += Math.cos(d) * l), (Y += Math.sin(d) * l)]);
      if (w > 2.6 && i > 1 && R() < 0.3) crack(X, Y, d + (R() < 0.5 ? 1 : -1) * R(0.7, 1.3), 2 + R(5), w * 0.55, out);
    }
    // no break runs straight from one bend to the next
    const Q = [];
    P.forEach(([a, b], i) => {
      const [c2, e] = P[i + 1] || [a, b],
        n = Math.ceil(Math.hypot(c2 - a, e - b) / 7) || 1;
      for (let j = 0; j < n; j++) {
        const u = lerp(a, c2, j / n),
          v = lerp(b, e, j / n);
        Q.push([u + (noise(u * 0.07, v * 0.07) - 0.5) * 17 + (noise(u * 0.23, v * 0.23) - 0.5) * 6, v + (noise(v * 0.07 + 40, u * 0.07) - 0.5) * 17 + (noise(v * 0.23 + 40, u * 0.23) - 0.5) * 6]);
      }
    });
    const far = (k, s) => Math[s](...Q.map((p) => p[k]));
    out.push([Q, w, [far(0, 'min') - 20, far(1, 'min') - 20, far(0, 'max') + 20, far(1, 'max') + 20]]);
  };
  const all = [];
  const [long, short, thin] = look.breaks || [9, 15, 1];
  for (let i = 0; i < long; i++) crack(R(2048), R(2048), R(TAU), 9 + R(12), R(4.4, 6.6) * thin, all);
  for (let i = 0; i < short; i++) crack(R(2048), R(2048), R(TAU), 4 + R(8), R(2, 3.2) * thin, all);
  // hairlines nobody has mended yet
  wrap(() => {
    const R2 = rng(91);
    x.strokeStyle = 'rgba(62,57,55,.42)';
    x.lineWidth = 1.7;
    for (let i = 0; i < 26; i++) {
      let X = R2(2048),
        Y = R2(2048),
        d = R2(TAU);
      x.beginPath();
      x.moveTo(X, Y);
      for (let n = 0; n < 7; n++) x.lineTo((X += Math.cos((d += R2(-0.8, 0.8))) * R2(12, 44)), (Y += Math.sin(d) * R2(12, 44)));
      x.stroke();
    }
  });
  const fill = look.mended ? GOLD : [[0.8, 0, look.crack]];
  // first the hollow the stone falls away into, then the gold in it, never quite the same width twice
  wrap((ox, oy) => {
    x.lineCap = x.lineJoin = 'round';
    const here = all.filter(([, , b]) => b[2] + ox > 0 && b[0] + ox < 2048 && b[3] + oy > 0 && b[1] + oy < 2048);
    for (const [k, grow, col] of [...HOLLOW, ...fill])
      for (const [P, w] of here) {
        x.strokeStyle = col;
        if (grow > 0) {
          x.lineWidth = w + grow;
          x.beginPath();
          P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
          x.stroke();
          continue;
        }
        for (let i = 1; i < P.length; i++) {
          const [X, Y] = P[i - 1];
          x.lineWidth = Math.max(0.7, w * k * (0.55 + 0.75 * noise(X * 0.016, Y * 0.016)));
          x.beginPath();
          x.moveTo(X, Y);
          x.lineTo(...P[i]);
          x.stroke();
        }
      }
  });
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 8;
  const m = pbr({ map: t, normalMap: relief(c, look.mended ? 1.05 : 1.35, S / 2, S / 2, true) }, look.kind || 'inlay');
  return (flags[id] = look.finish?.(m) ?? m);
}
// Flat stone to walk on, painted by where it lies. shapes are lists of [x, z] going round; turn and slip keep neighbours from matching
class Floor {
  constructor(turn, slip) {
    this.p = [];
    this.uv = [];
    this.c = [];
    this.i = [];
    this.cs = Math.cos(turn) / TILE;
    this.sn = Math.sin(turn) / TILE;
    this.o = slip;
  }
  point(x, y, z, k = 1) {
    this.p.push(x, y, z);
    this.uv.push(x * this.cs + z * this.sn + this.o, z * this.cs - x * this.sn + this.o * 1.7);
    this.c.push(k, k, k * 0.985);
    return this.p.length / 3 - 1;
  }
  fan(P, y = 0.02, k = 1) {
    let mx = 0,
      mz = 0;
    for (const p of P) {
      mx += p[0] / P.length;
      mz += p[1] / P.length;
    }
    const m = this.point(mx, y, mz, k),
      ids = P.map((p) => this.point(p[0], y, p[1], k));
    ids.forEach((a, i) => {
      const b = ids[(i + 1) % ids.length],
        A = P[i],
        B = P[(i + 1) % P.length],
        up = (A[1] - mz) * (B[0] - mx) - (A[0] - mx) * (B[1] - mz) > 0;
      this.i.push(m, up ? a : b, up ? b : a);
    });
    return this;
  }
  mesh(mat) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    g.setIndex(this.i);
    const m = new T.Mesh(g, mat);
    m.receiveShadow = true;
    return m;
  }
}
// Gold laid into a plaza: a ring with scrollwork at its quarters, or for the cathedral a sun
const inlays = {};
function inlayMat(kind) {
  if (inlays[kind]) return inlays[kind];
  const S = 1024,
    c = document.createElement('canvas'),
    x = c.getContext('2d', { willReadFrequently: true }),
    U = 500;
  c.width = c.height = S;
  x.translate(S / 2, S / 2);
  x.lineCap = x.lineJoin = 'round';
  const gild = (f, w) => {
    for (const [k, grow, col] of [...HOLLOW, ...GOLD]) {
      x.save();
      x.strokeStyle = col;
      x.lineWidth = Math.max(0.8, w * k + grow * 0.7);
      x.beginPath();
      f();
      x.stroke();
      x.restore();
    }
  };
  const ring = (r, w) => gild(() => x.arc(0, 0, r * U, 0, TAU), w),
    turn = (n, off, f) => {
      for (let i = 0; i < n; i++) {
        x.save();
        x.rotate(((i + off) / n) * TAU);
        f(i);
        x.restore();
      }
    },
    // a curl that starts at a, b and winds up
    curl = (a, b, r, dir, from, len) => {
      for (let i = 0; i <= 18; i++) {
        const t = i / 18,
          q = r * (1 - t * 0.82),
          e = from + dir * t * len,
          X = a + Math.cos(e) * q,
          Y = b + Math.sin(e) * q;
        i ? x.lineTo(X, Y) : x.moveTo(X, Y);
      }
    },
    leafy = (y, s) => {
      for (const d of [-1, 1]) {
        gild(() => curl(d * 26 * s, y, 24 * s, d, d > 0 ? Math.PI : 0, 7.5), 4 * s);
        gild(() => curl(d * 66 * s, y + 13 * s, 17 * s, -d, d > 0 ? Math.PI : 0, 7), 3.4 * s);
        gild(() => {
          x.moveTo(0, y - 40 * s);
          x.quadraticCurveTo(d * 20 * s, y - 18 * s, d * 6 * s, y + 6 * s);
          x.moveTo(d * 4 * s, y + 12 * s);
          x.quadraticCurveTo(d * 60 * s, y + 40 * s, d * 104 * s, y + 20 * s);
        }, 3.6 * s);
      }
    };
  if (kind === 'sun') {
    ring(0.985, 9);
    ring(0.95, 3);
    ring(0.7, 8);
    ring(0.665, 3);
    turn(12, 0, () => leafy(-0.82 * U, 0.72));
    turn(48, 0.5, () =>
      gild(() => {
        x.moveTo(0, -0.968 * U);
        x.arc(0, -0.968 * U, 1, 0, TAU);
      }, 5),
    );
    // rays, long and short, round a shut eye
    turn(24, 0, (i) =>
      gild(
        () => {
          const r = (i % 2 ? 0.5 : 0.63) * U;
          x.moveTo(-9, -0.27 * U);
          x.quadraticCurveTo(i % 2 ? 12 : -4, -r * 0.7, 0, -r);
          x.quadraticCurveTo(i % 2 ? -12 : 14, -r * 0.7, 9, -0.27 * U);
        },
        i % 2 ? 2.6 : 4,
      ),
    );
    ring(0.245, 8);
    ring(0.205, 3);
    gild(() => x.arc(0, -26, 74, Math.PI * 0.16, Math.PI * 0.84), 7);
    for (let i = -2; i <= 2; i++)
      gild(() => {
        const a = Math.PI / 2 + i * 0.36;
        x.moveTo(Math.cos(a) * 80, -26 + Math.sin(a) * 80);
        x.lineTo(Math.cos(a) * 104, -26 + Math.sin(a) * 104);
      }, 4);
  } else {
    ring(0.76, 10);
    ring(0.7, 4);
    turn(64, 0, () =>
      gild(() => {
        x.moveTo(-10, -0.744 * U);
        x.quadraticCurveTo(0, -0.712 * U, 10, -0.744 * U);
      }, 2.2),
    );
    turn(4, 0.5, () => leafy(-0.86 * U, 1));
    turn(4, 0, () => leafy(-0.84 * U, 0.72));
    turn(4, 0.5, () => {
      x.scale(1, -1);
      leafy(0.6 * U, 0.6);
    });
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return (inlays[kind] = pbr({ map: t, normalMap: relief(c, 1, S, S), transparent: true, depthWrite: false, vertexColors: false }, 'inlay'));
}

/* ---------- walls, rails, stairs ---------- */
const BAL = [
    [0.09, 0],
    [0.055, 0.07],
    [0.105, 0.19],
    [0.09, 0.31],
    [0.045, 0.46],
    [0.085, 0.57],
  ],
  kept = {};
export const once = (k, f) => (kept[worn + k] ||= (() => {
  const K = new Kit();
  f(K);
  return K;
})());
const baluster = () => once('bal', ZONES[worn]?.baluster || ((K) => K.add(lathe(BAL, 7), [0x64625f, 0xd8d3ca])));
const flat = (dx, dz) => Math.atan2(-dz, dx);
// Each island and bridge owns its own three batches. Keep the original
// openings, gaps in the ruined ring and flame-bearing piers.
function stonework(w) {
  const S = new Kit();
  if (sceneryRealm(w.lay.venue) === 'shelf' && propHere('railBay')) {
    S.rails = { railBay: [], railPier: [], railFinial: [] };
  }
  return S;
}
function placeRails(w, S, p, yaw = 0) {
  if (!S.rails) return;
  for (const [name, spans] of Object.entries(S.rails)) {
    if (!spans.length) continue;
    const group = scatter(name, spans);
    group.position.set(p.x, 0, p.z);
    group.rotation.y = yaw;
    w.g.add(group);
  }
}

// a run of balusters under a rail, from one point to another
export function balustrade(S, x0, z0, x1, z1, y = 0) {
  const dx = x1 - x0,
    dz = z1 - z0,
    L = Math.hypot(dx, dz),
    ry = flat(dx, dz),
    mx = (x0 + x1) / 2,
    mz = (z0 + z1) / 2,
    n = Math.max(1, Math.round((L - 0.5) / 0.4)),
    o = (Y) => ({ p: [mx, y + Y, mz], r: [0, ry, 0], tex: ['vein', L / 7] });
  if (S.rails) {
    // Only stretch the 1.8 m bay along its length, never the posts or height.
    const bays = Math.max(1, Math.round(L / 1.8));
    const at = i => ({ x: x0 + dx * i / bays, z: z0 + dz * i / bays, y, yaw: ry });
    for (let i = 0; i < bays; i++) {
      if (i) S.rails.railPier.push(at(i));
      S.rails.railBay.push({ ...at(i + 0.5), scaleX: L / (1.8 * bays) });
    }
    return;
  }
  S.add(box(L, 0.18, 0.4), H.marble, o(0.09))
    .add(box(L, 0.07, 0.28), H.marble, o(0.78))
    .add(box(L, 0.1, 0.42), H.pale, o(0.86));
  for (let i = 0; i < n; i++) {
    const t = (0.25 + ((i + 0.5) / n) * (L - 0.5)) / L;
    S.put(baluster(), place(x0 + dx * t, y + 0.18, z0 + dz * t));
  }
}
const URN = [
  [0.07, 0],
  [0.05, 0.08],
  [0.17, 0.2],
  [0.19, 0.34],
  [0.12, 0.42],
  [0.15, 0.46],
  [0.05, 0.56],
  [0.04, 0.64],
  [0, 0.7],
];
const piers = {
  ball: (K) => K.add(cyl(0.08, 0.13, 0.1, 8), H.pale, { p: [0, 1.17, 0] }).add(sph(0.17, 9), H.pale, { p: [0, 1.36, 0] }),
  urn: (K) => K.add(lathe(URN, 9), H.pale, { p: [0, 1.12, 0] }),
  flame: (K) =>
    K.add(cyl(0.15, 0.2, 0.1, 8), H.gold, { p: [0, 1.17, 0] })
      .add(sph(0.19, 8), H.gold, { p: [0, 1.38, 0], s: [1, 1.15, 1] })
      .add(cone(0.14, 0.42, 6), H.gold, { p: [0, 1.7, 0] }),
  bare: () => {},
  bowl: (K) =>
    K.add(cyl(0.3, 0.12, 0.24, 8, true), H.iron, { p: [0, 1.32, 0] })
      .add(new T.CircleGeometry(0.27, 8).rotateX(-Math.PI / 2), 0x2a1c14, { p: [0, 1.4, 0] })
      .add(tor(0.3, 0.03, 10), H.gold, { p: [0, 1.44, 0], r: [Math.PI / 2, 0, 0] })
      .add(cyl(0.09, 0.16, 0.14, 8), H.iron, { p: [0, 1.17, 0] }),
};
export function pier(S, x, z, y, ry, top = 'ball') {
  if (S.rails && (top === 'bare' || top === 'ball')) {
    S.rails[top === 'bare' ? 'railPier' : 'railFinial'].push({ x, y, z, yaw: ry });
    return;
  }
  S.put(
    once('pier' + top, (K) => {
      K.add(box(0.66, 0.2, 0.66), H.stone, { p: [0, 0.1, 0] })
        .add(box(0.5, 0.82, 0.5), H.marble, { p: [0, 0.6, 0], tex: ['vein', 0.1] })
        .add(box(0.66, 0.12, 0.66), H.pale, { p: [0, 1.06, 0] });
      piers[top](K);
    }),
    place(x, y, z, ry),
  );
}
// a wall face from one corner to the next, with a cornice above, a plinth below, and blind arches where they will be seen
// grand: one tall arch to a stretch, under a gilded frieze
export function masonry(S, a, b, y1, y0, arches, grand) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    L = Math.hypot(dx, dz),
    h = y1 - y0,
    ry = flat(dx, dz),
    m = place((a[0] + b[0]) / 2, y0, (a[1] + b[1]) / 2, ry),
    K = new Kit();
  K.add(new T.PlaneGeometry(L, h).translate(0, h / 2, 0), H.wall, { tex: ['ashlar', Math.max(0.2, L / 7)] })
    .add(box(L + 0.1, 0.16, 0.3), H.pale, { p: [0, h - 0.12, 0], tex: ['vein', L / 7] })
    .add(box(L + 0.05, 0.1, 0.2), H.marble, { p: [0, h - 0.36, 0] })
    .add(box(L + 0.1, 0.3, 0.34), H.stone, { p: [0, 0.15, 0] });
  if (arches && h > 1.6) {
    const n = Math.max(1, Math.round(L / (grand ? 3.4 : 1.7))),
      w = L / n,
      r = w * 0.31,
      top = h - (grand ? 1.5 : 0.62) - r;
    if (grand) frieze(K, L, h - 0.78, 0.04);
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * w - L / 2,
        s = new T.Shape();
      s.moveTo(-r, 0.3);
      s.lineTo(r, 0.3);
      s.lineTo(r, top);
      s.absarc(0, top, r, 0, Math.PI);
      s.lineTo(-r, 0.3);
      K.add(new T.ShapeGeometry(s, 6), (grand && H.niche) || H.hollow, { p: [x, 0, 0.03] })
        .add(tor(r + 0.05, 0.06, 9, Math.PI), H.pale, { p: [x, top, 0.04] })
        .add(box(0.16, 0.24, 0.14), H.pale, { p: [x, top + r + 0.06, 0.06] });
      for (const q of [-1, 1]) K.add(box(0.12, top - 0.3, 0.1), H.marble, { p: [x + q * (r + 0.05), 0.3 + (top - 0.3) / 2, 0.04] });
      if (grand) {
        // a half column between every two arches, and a smaller arch set back in each
        K.add(cyl(0.2, 0.22, h - 1.5, 8, true), H.pale, { p: [x - w / 2, (h - 1.5) / 2 + 0.3, 0.1], tex: ['vein', 0.3] })
          .add(cyl(0.34, 0.2, 0.36, 8), H.gold, { p: [x - w / 2, h - 1.25, 0.1] })
          .add(box(0.62, 0.34, 0.4), H.stone, { p: [x - w / 2, 0.34, 0.1] })
          .add(tor(r * 0.72, 0.05, 9, Math.PI), H.gold, { p: [x, top, 0.05] });
        for (const q of [-1, 1]) K.add(cyl(0.06, 0.06, top - 0.3, 6, true), H.marble, { p: [x + q * r * 0.72, 0.3 + (top - 0.3) / 2, 0.06] });
      }
    }
  }
  S.put(K, m);
}
// a dark band with gold running along it, w long, its middle at y, on a wall that faces z
export function frieze(K, w, y, z) {
  K.add(box(w, 0.5, 0.1), H.stone, { p: [0, y, z], tex: ['vein', w / 7] });
  for (const s of [-1, 1]) K.add(box(w + 0.02, 0.055, 0.16), H.gold, { p: [0, y + s * 0.25, z] });
  const n = Math.max(1, Math.round(w / 0.62));
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n - 0.5) * w;
    K.add(tor(0.13, 0.03, 9, Math.PI * 1.5), H.gold, { p: [x, y, z + 0.06], r: [0, 0, i % 2 ? 0.4 : Math.PI + 0.4] }).add(box(0.09, 0.09, 0.05), H.gold, {
      p: [x + w / n / 2, y, z + 0.06],
      r: [0, 0, Math.PI / 4],
    });
  }
}
// The flowered capital from the old colonnades, recut in the stone and gold of whichever realm is being built.
const crown = () =>
  once('crown', (K) => {
    const [stone, gilt] = [H.pale, H.gold].map((c) => [c].flat().map((h) => new T.Color(h)));
    K.put(model('capital'), place(0, 0, 0), (n, y, c) => {
      const l = Math.min(1, (c.r * 0.3 + c.g * 0.59 + c.b * 0.11) * 1.12),
        to = c.b > c.g * 1.02 ? stone : gilt;
      c.copy(to[0]).lerp(to.at(-1), l);
    });
  });
const TURNED = [[1.42, 0], [1.48, 0.2], [1.4, 0.4], [1.17, 0.52], [1.17, 0.64], [1.29, 0.78], [1.04, 1]];
const FLUTED = 0.16; // any thinner and the flutes are too fine to see from where the camera stands
function shaft(r, h) {
  const n = 24,
    g = new T.CylinderGeometry(1, 1, h, n, 2, true),
    P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const t = P.getY(i) / h + 0.5,
      q = r * (lerp(1, 0.88, t) + Math.sin(t * Math.PI) * 0.03 - ((i % (n + 1)) % 2 ? 0.12 : 0));
    P.setXYZ(i, P.getX(i) * q, P.getY(i), P.getZ(i) * q);
  }
  return g;
}
// a marble shaft on a turned foot, under a flowered capital and a slab. h is its height, slab and all
export function pillar(K, x, z, h, r = 0.3, y = 0) {
  const top = h - 0.18 - r * 2.3, // where the capital begins
    H0 = top - 0.38,
    thick = r >= FLUTED;
  K.add(box(r * 3, 0.22, r * 3), H.stone, { p: [x, y + 0.11, z] })
    .add(lathe(TURNED.map(([a, b]) => [a * r, b * 0.18]), 12), H.pale, { p: [x, y + 0.21, z] })
    // cut with hard edges: smoothed over, a groove is lit just as the ridge beside it is
    .add(thick ? shaft(r, H0) : cyl(r * 0.88, r, H0, 12, true), H.marble, { p: [x, y + 0.38 + H0 / 2, z], tex: ['vein', 0.35], flat: thick })
    .add(tor(r * 0.94, r * 0.13, 12), H.gold, { p: [x, y + top, z], r: [Math.PI / 2, 0, 0] })
    .put(crown(), place(x, y + top, z, 0, [r * 2.1, (r * 2.3) / 0.66, r * 2.1]))
    .add(box(r * 2.75, 0.05, r * 2.75), H.gold, { p: [x, y + h - 0.16, z] })
    .add(box(r * 3.1, 0.14, r * 3.1), H.pale, { p: [x, y + h - 0.07, z] });
}
// one bay of an arcade, w wide, standing across x. broken: how much of it is still up, 0 to 1
export function archBay(K, w, h, { d = 0.7, broken = 1, frieze: gilt = false } = {}) {
  const r = w * 0.31,
    y = h * 0.56,
    s = new T.Shape(),
    o = new T.Path(),
    X = w / 2;
  s.moveTo(-X, 0);
  s.lineTo(X, 0);
  if (broken < 1) {
    s.lineTo(X, h);
    s.lineTo(X * 0.55, h * 0.97);
    s.lineTo(X * 0.3, h * 0.88);
    s.lineTo(r * 0.4, y + r * 0.9);
    s.lineTo(r, y);
    s.lineTo(r, 0.01);
    s.lineTo(-r, 0.01);
    s.lineTo(-r, y * 0.7 * broken + 0.6);
    s.lineTo(-X * 0.8, y * 0.62 * broken + 0.5);
    s.lineTo(-X, y * 0.8 * broken + 0.5);
  } else {
    s.lineTo(X, h);
    s.lineTo(-X, h);
    o.moveTo(-r, 0.01);
    o.lineTo(-r, y);
    o.absarc(0, y, r, Math.PI, 0, true);
    o.lineTo(r, 0.01);
    o.lineTo(-r, 0.01);
    s.holes.push(o);
  }
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 9 }).translate(0, 0, -d / 2),
    P = g.attributes.position,
    U = g.attributes.uv;
  for (let i = 0; i < P.count; i++) U.setXY(i, (P.getX(i) + P.getZ(i)) / 7, P.getY(i) / h);
  K.add(g, H.marble, { tex: ['vein', 1] });
  for (const q of [-1, 1]) {
    if (broken < 1 && q < 0) continue;
    pillar(K, q * (r + 0.16), d / 2 + 0.16, y + 0.1, 0.13);
    pillar(K, q * (r + 0.5), d / 2 + 0.16, y + 0.1, 0.13);
  }
  if (broken < 1) return;
  if (gilt) for (const s of [0, Math.PI]) {
    const B = new Kit();
    frieze(B, w, h - 0.5, d / 2 + 0.03);
    K.put(B, place(0, 0, 0, s));
  }
  K.add(tor(r + 0.08, 0.09, 12, Math.PI), H.pale, { p: [0, y, d / 2] })
    .add(tor(r + 0.2, 0.035, 12, Math.PI), H.gold, { p: [0, y, d / 2 + 0.03] })
    .add(box(0.3, 0.5, d + 0.3), H.pale, { p: [0, y + r + 0.16, 0] })
    .add(box(w + 0.1, 0.2, d + 0.3), H.pale, { p: [0, h, 0], tex: ['vein', 0.4] })
    .add(box(w, 0.07, d + 0.14), H.gold, { p: [0, h - 0.17, 0] })
    .add(box(w + 0.1, 0.14, d + 0.5), H.pale, { p: [0, h + 0.17, 0] });
}

/* ---------- iron and fire ---------- */
export const bent = (K, pts, r, col = H.iron, n = 8) =>
  K.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), n, r, 5), col);
export function lampPost(S, G, x, z, ry, s = 1) {
  const m = place(x, 0, z, ry, s);
  S.put(
    once('lamp', (K) => {
      K.add(box(0.5, 0.14, 0.5), H.pale, { p: [0, 0.07, 0] })
        .add(
          lathe(
            [
              [0.2, 0],
              [0.19, 0.1],
              [0.09, 0.22],
              [0.11, 0.5],
              [0.06, 0.62],
              [0.045, 1.9],
              [0.08, 1.98],
              [0.04, 2.08],
              [0.04, 2.5],
            ],
            8,
          ),
          H.iron,
          { p: [0, 0.14, 0] },
        );
      for (const q of [-1, 1])
        bent(
          K,
          [
            [0, 1.95, 0],
            [q * 0.28, 1.82, 0],
            [q * 0.48, 1.98, 0],
            [q * 0.46, 2.2, 0],
          ],
          0.026,
        );
      for (const [X, Y] of [
        [-0.46, 2.2],
        [0.46, 2.2],
        [0, 2.62],
      ]) {
        K.add(cyl(0.11, 0.05, 0.07, 4), H.iron, { p: [X, Y + 0.03, 0], r: [0, Math.PI / 4, 0] })
          .add(cone(0.2, 0.18, 4), H.iron, { p: [X, Y + 0.45, 0], r: [0, Math.PI / 4, 0] })
          .add(sph(0.035, 5), H.gold, { p: [X, Y + 0.57, 0] });
        for (let i = 0; i < 4; i++) K.add(box(0.022, 0.32, 0.022), H.iron, { p: [X + (i & 1 ? 0.11 : -0.11), Y + 0.21, i & 2 ? 0.11 : -0.11] });
      }
    }),
    m,
  );
  G.put(
    once('lampLight', (K) => {
      for (const [X, Y] of [
        [-0.46, 2.2],
        [0.46, 2.2],
        [0, 2.62],
      ])
        K.add(cyl(0.13, 0.08, 0.28, 4, true), [0xff9d3e, 0xffd98c], { p: [X, Y + 0.21, 0], r: [0, Math.PI / 4, 0] });
    }),
    m,
  );
}
export function brazier(S, x, y, z, s = 1) {
  S.put(
    once('brazier', (K) => {
      K.add(cyl(0.5, 0.2, 0.42, 12, true), H.iron, { p: [0, 1.0, 0], s: [1, 1, 1] })
        .add(new T.CircleGeometry(0.46, 12).rotateX(-Math.PI / 2), 0xff7a26, { p: [0, 1.12, 0] })
        .add(tor(0.62, 0.035, 18), H.iron, { p: [0, 1.38, 0], r: [Math.PI / 2, 0, 0] })
        .add(tor(0.52, 0.045, 16), H.gold, { p: [0, 1.17, 0], r: [Math.PI / 2, 0, 0] })
        .add(sph(0.16, 8), H.iron, { p: [0, 0.76, 0] })
        .add(tor(0.34, 0.03, 12), H.iron, { p: [0, 0.34, 0], r: [Math.PI / 2, 0, 0] });
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU;
        K.add(box(0.045, 0.42, 0.045), H.iron, { p: [Math.sin(a) * 0.59, 1.3, Math.cos(a) * 0.59], r: [Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25] }).add(
          cone(0.05, 0.16, 4),
          H.iron,
          { p: [Math.sin(a) * 0.65, 1.58, Math.cos(a) * 0.65] },
        );
      }
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + 0.4,
          f = (d, Y) => [Math.sin(a) * d, Y, Math.cos(a) * d];
        bent(K, [f(0.3, 0.92), f(0.12, 0.66), f(0.4, 0.3), f(0.52, 0.04), f(0.66, 0.1)], 0.045, H.iron, 9);
      }
    }),
    place(x, y, z, 0, s),
  );
}
export function chain(S, a, b, sag, r = 0.12) {
  const A = new T.Vector3(...a),
    B = new T.Vector3(...b),
    M = A.clone().lerp(B, 0.5);
  M.y -= sag;
  const c = new T.QuadraticBezierCurve3(A, M, B),
    n = Math.round(c.getLength() / (r * 1.75)),
    q = new T.Quaternion(),
    m = new T.Matrix4(),
    link = once('link', (K) => K.add(new T.TorusGeometry(1, 0.27, 4, 8), H.iron, { s: [0.72, 1.12, 1] }));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    q.setFromUnitVectors(new T.Vector3(0, 1, 0), c.getTangentAt(t));
    if (i % 2) q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI / 2));
    S.put(link, m.compose(c.getPointAt(t), q, new T.Vector3(r, r, r)));
  }
}
function anchor(S, x, y, z, ry, s = 1, lean = 0.35) {
  S.put(
    once('anchor', (K) => {
      K.add(cyl(0.08, 0.13, 2.1, 7), H.iron, { p: [0, 1.25, 0] })
        .add(tor(0.2, 0.055, 12), H.iron, { p: [0, 2.46, 0] })
        .add(cyl(0.06, 0.06, 1.1, 6), H.iron, { p: [0, 2.08, 0], r: [Math.PI / 2, 0, 0] });
      bent(
        K,
        [
          [-0.82, 0.86, 0],
          [-0.6, 0.36, 0],
          [0, 0.16, 0],
          [0.6, 0.36, 0],
          [0.82, 0.86, 0],
        ],
        0.11,
        H.iron,
        12,
      );
      for (const q of [-1, 1]) {
        K.add(cone(0.24, 0.5, 4), H.iron, { p: [q * 0.84, 0.98, 0], r: [0, 0, q * 0.25], s: [1, 1, 0.5] });
        K.add(sph(0.09, 6), H.iron, { p: [0, 2.08, q * 0.55] });
      }
    }),
    place(x, y, z, ry, s, lean, 0),
  );
}
const bollard = (S, x, y, z) =>
  S.put(
    once('bollard', (K) =>
      K.add(cyl(0.36, 0.42, 0.14, 8), H.iron, { p: [0, 0.07, 0] })
        .add(cyl(0.2, 0.26, 0.6, 8), H.iron, { p: [0, 0.42, 0] })
        .add(cyl(0.32, 0.24, 0.16, 8), H.iron, { p: [0, 0.78, 0] })
        .add(tor(0.25, 0.03, 10), H.gold, { p: [0, 0.64, 0], r: [Math.PI / 2, 0, 0] }),
    ),
    place(x, y, z),
  );

/* ---------- gates ---------- */
const GW = 2.35;
// stone piers with a fire of gold on top, an iron arch between, both leaves standing open
function ironGate(S, G, tall = 0) {
  for (const s of [-1, 1]) {
    const h = 3.0 + tall;
    S.add(box(0.94, 0.4, 0.94), H.stone, { p: [s * GW, 0.2, 0], tex: ['ashlar', 0.14] })
      .add(box(0.72, h, 0.72), H.marble, { p: [s * GW, 0.4 + h / 2, 0], tex: ['vein', 0.2] })
      .add(box(0.4, h - 0.9, 0.78), H.gold, { p: [s * GW, 0.4 + h / 2, 0] })
      .add(box(0.32, h - 0.98, 0.8), H.pale, { p: [s * GW, 0.4 + h / 2, 0], tex: ['vein', 0.1] })
      .add(box(0.98, 0.16, 0.98), H.pale, { p: [s * GW, h + 0.45, 0] })
      .add(box(0.82, 0.08, 0.82), H.gold, { p: [s * GW, h + 0.56, 0] })
      .add(box(0.7, 0.16, 0.7), H.pale, { p: [s * GW, h + 0.67, 0] })
      .add(lathe(URN, 9), H.gold, { p: [s * GW, h + 0.74, 0], s: 1.05 })
      .add(cone(0.15, 0.5, 6), H.gold, { p: [s * GW, h + 1.6, 0] });
    // the open leaf, folded back along the way out
    const L = new Kit(),
      w = 1.7;
    for (let i = 0; i <= 7; i++) {
      const x = 0.08 + (i / 7) * w,
        t = 2.1 + tall * 0.5 + Math.sin((i / 7) * Math.PI * 0.5) * 0.45;
      L.add(box(0.045, t, 0.045), H.iron, { p: [x, t / 2 + 0.08, 0] }).add(cone(0.05, 0.18, 4), H.iron, { p: [x, t + 0.16, 0] });
    }
    for (const y of [0.24, 1.0, 1.95]) L.add(box(w + 0.1, 0.06, 0.06), H.iron, { p: [w / 2 + 0.08, y, 0] });
    for (let i = 0; i < 3; i++) L.add(tor(0.17, 0.025, 10), H.iron, { p: [0.4 + i * 0.5, 1.22, 0] });
    S.put(L, place(s * (GW - 0.36), 0, 0.1, s > 0 ? -Math.PI / 2 - 0.12 : -Math.PI / 2 + 0.12));
  }
  const y = 2.75 + tall,
    r = GW - 0.36;
  for (const [k, w] of [
    [1, 0.05],
    [0.8, 0.032],
  ])
    bent(
      S,
      Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI - (i / 8) * Math.PI;
        return [Math.cos(a) * r * (0.12 + 0.88 * (k + 0.2 * (1 - Math.sin(a)) * (1 - k) * 5)), y + Math.sin(a) * 1.05 * k, 0];
      }),
      w,
      H.iron,
      16,
    );
  for (let i = 1; i < 8; i++) {
    const a = Math.PI - (i / 8) * Math.PI,
      X = Math.cos(a) * r,
      Y = y + Math.sin(a) * 1.05;
    S.add(tor(0.1, 0.02, 8), i % 2 ? H.iron : H.gold, { p: [X * 0.9, Y - 0.12 * Math.sin(a), 0] }).add(cone(0.045, 0.3, 4), H.iron, {
      p: [X * 1.04, Y + 0.18, 0],
      r: [0, 0, -Math.cos(a) * 0.6],
    });
  }
  S.add(tor(0.26, 0.04, 14), H.gold, { p: [0, y + 1.38, 0] })
    .add(sph(0.12, 8), H.gold, { p: [0, y + 1.38, 0] })
    .add(cone(0.08, 0.55, 5), H.gold, { p: [0, y + 1.92, 0] });
}
// for the way to the cathedral: the same gate, taller, under a marble arch
function triumph(S, G) {
  for (const s of [-1, 1]) {
    S.add(box(1.5, 0.5, 1.5), H.stone, { p: [s * 2.75, 0.25, 0], tex: ['ashlar', 0.2] }).add(box(1.1, 4.3, 1.1), H.marble, {
      p: [s * 2.75, 2.6, 0],
      tex: ['vein', 0.3],
    });
    for (const q of [-1, 1]) pillar(S, s * 2.35, q * 0.72, 4.4, 0.17, 0.4);
    pillar(S, s * 3.15, 0.72, 4.4, 0.17, 0.4);
    S.add(box(1.7, 0.3, 1.9), H.pale, { p: [s * 2.75, 4.95, 0] });
    S.add(lathe(URN, 9), H.gold, { p: [s * 3.05, 6.7, 0], s: 1.3 });
  }
  const n = 11;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * Math.PI;
    S.add(box(0.72, 0.68, 1.1), i % 2 ? H.pale : H.marble, { p: [Math.cos(a) * 2.35, 4.75 + Math.sin(a) * 1.25, 0], r: [0, 0, a], tex: ['vein', 0.1] });
  }
  S.add(box(7.0, 0.42, 1.5), H.pale, { p: [0, 6.45, 0], tex: ['vein', 1] })
    .add(box(6.8, 0.1, 1.42), H.gold, { p: [0, 6.2, 0] })
    .add(box(3.4, 0.7, 1.1), H.marble, { p: [0, 7.0, 0], tex: ['vein', 0.5] })
    .add(tor(0.62, 0.07, 22), H.gold, { p: [0, 7.9, 0] });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    S.add(cone(0.06, i % 2 ? 0.4 : 0.75, 4), H.gold, { p: [Math.sin(a) * (i % 2 ? 0.82 : 0.98), 7.9 + Math.cos(a) * (i % 2 ? 0.82 : 0.98), 0], r: [0, 0, -a] });
  }
  G.add(sph(0.3, 10), FLAME, { p: [0, 7.9, 0] });
  for (const s of [-1, 1]) {
    chain(S, [s * 1.4, 5.2, 0], [s * 1.4, 4.0, 0], 0, 0.07);
    S.add(cone(0.24, 0.2, 6), H.gold, { p: [s * 1.4, 3.95, 0] }).add(cyl(0.14, 0.2, 0.08, 6), H.gold, { p: [s * 1.4, 3.42, 0] });
    G.add(cyl(0.19, 0.15, 0.4, 6), FLAME, { p: [s * 1.4, 3.66, 0] });
  }
}

/* ---------- the garden ---------- */
export function cypress(S, B, R, x, y, z, h = 2.6) {
  cypressLeaves(B, R, x, y, z, h, H.cypress);
  canopy(
    S,
    R,
    [
      [0, 0.72, 0, 0.92],
      [0, 1.4, 0, 0.72],
      [0, 2.0, 0, 0.46],
      [0, 2.45, 0, 0.24],
    ],
    place(x, y, z, R(TAU), [h * 0.17, h * 0.38, h * 0.17]),
    H.cypress.map((q) => new T.Color(q).multiplyScalar(0.7).getHex()),
    { flakes: 0, sway: 0.05 },
  );
}
// a clipped hedge between two points: a dark body in S, its leaves in B
export function hedge(S, B, R, x0, z0, x1, z1, y = 0, h = 0.62, w = 0.62) {
  hedgeLeaves(B, R, x0, z0, x1, z1, y, h, w, H.hedge);
  const L = Math.hypot(x1 - x0, z1 - z0),
    g = new T.BoxGeometry(L, h, w, Math.max(2, Math.round(L * 2.5)), 2, 2),
    P = g.attributes.position,
    k = R(50);
  for (let i = 0; i < P.count; i++) {
    const X = P.getX(i),
      Y = P.getY(i),
      Z = P.getZ(i),
      n = noise(X * 2.3 + k, Z * 2.3 + Y * 3) - 0.5,
      top = Y > 0 ? 0.88 : 1;
    P.setXYZ(i, X + n * 0.1, Y + (Y > 0 ? n * 0.16 : 0), Z * top * (1 + n * 0.3));
  }
  g.computeVertexNormals();
  S.add(g, H.hedge.map((q) => new T.Color(q).multiplyScalar(0.7).getHex()), { p: [(x0 + x1) / 2, y + h / 2, (z0 + z1) / 2], r: [0, flat(x1 - x0, z1 - z0), 0], tex: ['bough', L / 3], sway: 0.01 });
}
// All the garden fountains on an island share one lit draw. Keep each
// bowl's own coordinates for the seven points where the streams fall.
let spring;
function springMat() {
  if (spring) return spring;
  spring = pbr({ roughness: 0.16, metalness: 0.18 }, 'soft');
  spring.userData.keep = true;
  spring.customProgramCacheKey = () => 'garden-water';
  spring.onBeforeCompile = shader => {
    seeThrough(shader);
    shader.vertexShader = 'attribute vec4 basin; varying vec4 vBasin; varying float vFlow;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        vBasin = basin;
        vFlow = w + dot(position.xz, vec2(.13,.09));
        if (basin.w > .5) transformed.xz += .004 * sin(12. * w + 25. * basin.y) * basin.xz;
      `);
    shader.fragmentShader = 'varying vec4 vBasin; varying float vFlow;\n' + shader.fragmentShader
      .replace('#include <normal_fragment_maps>', `
        #include <normal_fragment_maps>
        vec2 pool = vBasin.xz;
        float radius = length(pool), pulse = 0., froth = 0.;
        if (vBasin.w > .5) {
          // Narrow, bright strands run down the clear side of a stream.
          float rush = vBasin.y * 34. + vFlow * 11. + dot(pool, vec2(8., 12.));
          pulse = .18 + .62 * smoothstep(.1, 1., sin(rush) * .65 + sin(1.7 * rush) * .35);
          diffuseColor.rgb = vec3(.18,.46,.51);
        } else {
          bool upper = vBasin.y > .8;
          float turn = upper ? .4 : 0., sector = 6.2831853 / 7.;
          float angle = floor((atan(pool.x, pool.y) - turn) / sector + .5) * sector + turn;
          vec2 splash = pool - vec2(sin(angle), cos(angle)) * (upper ? .43 : .96);
          float dist = length(splash), unit = upper ? .6 : 1.;
          float d = dist / unit;
          // Different phases break up the rings. Fade each train before
          // the next stream takes over, and the finer crests at a distance.
          vec2 drift = sin(pool * vec2(22.,13.) + pool.yx * vec2(11.,-18.) + vFlow * vec2(2.,-2.3));
          float phase = d * 44. - vFlow * 5.7 + 2.8 * sin(3. * angle) + dot(drift, vec2(.82,.53));
          float wave = sin(phase), reach = 1. - smoothstep(.04, upper ? .30 : .40, d);
          float detail = 1. - smoothstep(.045, .11, length(fwidth(pool)) / unit);
          vec2 slope = .075 * drift + .18 * wave * reach * splash / max(.02, dist);
          normal = normalize(normal + mat3(viewMatrix) * vec3(slope.x, 0., slope.y));
          float depth = ((upper ? .65 : 1.36) - radius) / unit;
          float shallow = .72 * (1. - smoothstep(0., .34, depth)) + .08 * drift.x * drift.y;
          diffuseColor.rgb = .085 * diffuseColor.rgb + mix(vec3(.018,.099,.105), vec3(.17,.34,.30), shallow);
          // Shade from the rim and the marble pedestal.
          diffuseColor.rgb *= (.4 + .6 * smoothstep(0.,.09,depth)) * (.48 + .52 * smoothstep(.08,.54,radius / unit));
          float churn = sin(phase * 1.3 + drift.x * 3.) * sin(dot(pool, vec2(47.,63.)) + 2. * drift.y - vFlow * 3.);
          froth = (1. - smoothstep(.026,.125 + .023 * detail * churn,d)) * (.61 + .18 * detail * churn);
          pulse = detail * (.18 * reach * (.75 + .25 * drift.x) * smoothstep(.44, 1., wave)
                  + .10 * (1. - smoothstep(0.,.018,abs(depth - .047))));
        }
      `)
      .replace('#include <opaque_fragment>', `
        float glancing = 1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.);
        outgoingLight += vec3(.47,.69,.78) * (froth + pulse + .38 * glancing * glancing);
        #include <opaque_fragment>
      `);
  };
  return spring;
}

function springWater(K, tiers) {
  const Y = tiers > 1 ? 1.15 : .62;
  if (tiers > 1) K.add(new T.RingGeometry(.18, 1.36, 18).rotateX(-Math.PI / 2), H.water, { p: [0, .66, 0] });
  K.add(new T.RingGeometry(.08, .65, 14).rotateX(-Math.PI / 2), H.water, { p: [0, Y + .30, 0] });
  K.streamStart = K.n;
  // Start just inside the lip. The water arcs over the stone, narrows
  // as it falls and ends below the receiving surface.
  function spill(angle, high, low, source, landing, width, arch) {
    const stream = new T.CylinderGeometry(width, width * .63, 1, 6, 8, true);
    const P = stream.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const t = .5 - P.getY(i), r = lerp(source, landing, t * (1.5 - .5 * t));
      const y = lerp(high, low, t * t) + arch * t * (1 - t);
      P.setXYZ(i, P.getX(i) + Math.sin(angle) * r, y, P.getZ(i) + Math.cos(angle) * r);
    }
    stream.computeVertexNormals();
    K.add(stream, 0xffffff);
  }
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * TAU;
    if (tiers > 1) spill(a, Y + .29, .65, .56, .96, .027, .61);
    spill(a + .4, Y + .73, Y + .29, .22, .43, .019, .28);
  }
}

function fountain(S, x, y, z, s = 1, tiers = 2) {
  const m = place(x, y, z, 0, s);
  S.put(
    once('fountain' + tiers, (K) => {
      if (tiers > 1)
        K.add(cyl(1.75, 1.85, 0.18, 16), H.stone, { p: [0, 0.09, 0] })
          .add(
            lathe(
              [
                [1.5, 0],
                [1.42, 0.3],
                [1.6, 0.5],
                [1.56, 0.6],
                [1.36, 0.6],
                [1.34, 0.3],
              ],
              18,
            ),
            H.marble,
            { p: [0, 0.16, 0], tex: ['vein', 1.5] },
          )
          .add(
            lathe(
              [
                [0.42, 0],
                [0.2, 0.3],
                [0.26, 0.6],
                [0.16, 0.95],
              ],
              10,
            ),
            H.marble,
            { p: [0, 0.3, 0] },
          );
      const Y = tiers > 1 ? 1.15 : 0.62;
      if (tiers < 2)
        K.add(cyl(0.4, 0.46, 0.14, 10), H.stone, { p: [0, 0.07, 0] }).add(
          lathe(
            [
              [0.26, 0],
              [0.13, 0.16],
              [0.18, 0.34],
              [0.1, 0.52],
            ],
            9,
          ),
          H.marble,
          { p: [0, 0.12, 0] },
        );
      K.add(
        lathe(
          [
            [0.12, 0],
            [0.5, 0.12],
            [0.72, 0.3],
            [0.68, 0.34],
            [0.58, 0.26],
          ],
          14,
        ),
        H.pale,
        { p: [0, Y, 0] },
      )
        .add(
          lathe(
            [
              [0.14, 0],
              [0.07, 0.2],
              [0.12, 0.38],
              [0.3, 0.5],
              [0.26, 0.54],
              [0.05, 0.5],
              [0.08, 0.66],
              [0, 0.8],
            ],
            9,
          ),
          H.pale,
          { p: [0, Y + 0.2, 0] },
        );
    }),
    m,
  );
  const water = once('water' + tiers, K => springWater(K, tiers));
  const batch = S.water ??= new Kit(), local = batch.local ??= [];
  batch.put(water, m);
  for (let i = 0; i < water.n; i++)
    local.push(water.pos[i * 3], water.pos[i * 3 + 1], water.pos[i * 3 + 2], i >= water.streamStart ? 1 : 0);
}
export function seat(S, x, y, z, ry) {
  S.put(
    once('seat', (K) => {
      K.add(box(1.7, 0.12, 0.56), H.pale, { p: [0, 0.46, 0], tex: ['vein', 0.3] });
      for (const s of [-1, 1])
        K.add(box(0.2, 0.4, 0.46), H.marble, { p: [s * 0.62, 0.2, 0] }).add(box(0.3, 0.08, 0.54), H.stone, { p: [s * 0.62, 0.04, 0] });
    }),
    place(x, y, z, ry),
  );
}
// a robed saint on a plinth
function saintly(S, x, y, z, ry, s = 1) {
  const K = new Kit();
  K.add(box(1.3, 0.24, 1.3), H.stone, { p: [0, 0.12, 0] })
    .add(box(1.0, 0.9, 1.0), H.marble, { p: [0, 0.68, 0], tex: ['vein', 0.2] })
    .add(box(0.7, 0.55, 1.04), H.gold, { p: [0, 0.68, 0] })
    .add(box(0.62, 0.47, 1.06), H.pale, { p: [0, 0.68, 0] })
    .add(box(1.2, 0.14, 1.2), H.pale, { p: [0, 1.18, 0] })
    .stand('saint', place(0, 1.24, 0));
  if (!standHere('saint')) K.add(tor(0.34, 0.03, 18), H.gold, { p: [0, 3.3, -0.24] });
  S.put(K, place(x, y, z, ry, s));
}
export const fallenPetals = (S, R, x, y, z, r, n = 34, hues = H.petals) => {
  for (let i = 0; i < n; i++) {
    const a = R(TAU),
      d = Math.sqrt(R()) * r;
    S.add(new T.CircleGeometry(R(0.05, 0.1), 4).rotateX(-Math.PI / 2 + R(-0.2, 0.2)), hues[i % 3 ? 0 : 1], {
      p: [x + Math.sin(a) * d, y + 0.045, z + Math.cos(a) * d],
      r: [0, R(3), 0],
    });
  }
};

/* ---------- the shape of a terrace ---------- */
const turnTo = (a) => ((a % TAU) + TAU) % TAU;
// Straight runs between corners, fitted round the circle people walk in. ways: [{ a, h, ... }], openings left in it
function outline(R0, ways) {
  const W = ways.map((w) => ({ ...w, a: turnTo(w.a), d: Math.asin(Math.min(0.9, w.h / R0)) })).sort((a, b) => a.a - b.a),
    Rc = R0 * 1.013,
    V = [],
    E = [];
  const corner = (a) => V.push({ a, x: Math.sin(a) * Rc, z: Math.cos(a) * Rc }) - 1;
  W.forEach((w, i) => {
    const o = W[(i + 1) % W.length],
      a0 = w.a + w.d,
      a1 = o.a - o.d + (i === W.length - 1 ? TAU : 0),
      n = Math.max(1, Math.round(((a1 - a0) * R0) / 3.3));
    E.push({ way: w, a0: w.a - w.d, a1: a0 });
    for (let k = 0; k < n; k++) E.push({ a0: lerp(a0, a1, k / n), a1: lerp(a0, a1, (k + 1) / n) });
  });
  E.forEach((e) => (e.i = corner(e.a0)));
  E.forEach((e, i) => {
    e.A = V[e.i];
    e.B = V[E[(i + 1) % E.length].i];
    e.mid = (e.a0 + e.a1) / 2;
    e.half = (e.a1 - e.a0) / 2;
  });
  const rad = (a) => {
    for (const e of E) {
      const d = Math.atan2(Math.sin(a - e.mid), Math.cos(a - e.mid));
      if (Math.abs(d) <= e.half + 1e-4) return (Rc * Math.cos(e.half)) / Math.cos(d);
    }
    return Rc;
  };
  return { V, E, rad, Rc };
}
// The same for the ruined zones, as a broad eight-sided court: long straight walls that touch the circle people walk in, one
// square to every way out, and corners beyond it. Long walls are cut into bays. e.n: which way its wall faces
function court(R0, ways) {
  const W = ways.map((w) => ({ ...w, a: turnTo(w.a) })).sort((a, b) => a.a - b.a),
    on = (n, t) => ({ a: n, x: Math.sin(n) * R0 + Math.cos(n) * t, z: Math.cos(n) * R0 - Math.sin(n) * t }),
    V = [],
    E = [],
    // walls between two corners, or between a corner and an opening
    run = (n, A, B) => {
      const l = Math.hypot(B.x - A.x, B.z - A.z),
        k = Math.max(1, Math.round(l / 3.3));
      let u = A;
      for (let i = 1; i <= k; i++) {
        const v = i === k ? B : { a: n, x: lerp(A.x, B.x, i / k), z: lerp(A.z, B.z, i / k) };
        E.push({ n, A: u, B: v });
        u = v;
      }
    };
  const legs = W.map((w, i) => {
    const o = W[(i + 1) % W.length],
      gap = o.a - w.a + (i === W.length - 1 ? TAU : 0),
      need = Math.max(w.h, o.h) + 0.45;
    let m = Math.max(1, Math.round(gap / (TAU / 8)));
    while (m > 1 && R0 * Math.tan(gap / m / 2) < need) m--;
    return { m, d: gap / m, cut: R0 * Math.tan(Math.min(1.2, gap / m / 2)) < need, gap };
  });
  const corner = (n, d) => ({ ...on(n, R0 * Math.tan(d / 2)), a: n + d / 2 });
  W.forEach((w, i) => {
    const b = legs[i],
      z = legs[(i + W.length - 1) % W.length],
      A = on(w.a, -w.h),
      B = on(w.a, w.h);
    if (!z.cut) run(w.a, corner(w.a - z.d, z.d), A);
    E.push({ n: w.a, way: w, A, B });
    if (b.cut) {
      const o = W[(i + 1) % W.length];
      run(w.a + b.gap / 2, B, on(w.a + b.gap, -o.h));
      return;
    }
    run(w.a, B, corner(w.a, b.d));
    for (let k = 1; k < b.m; k++) run(w.a + k * b.d, corner(w.a + (k - 1) * b.d, b.d), corner(w.a + k * b.d, b.d));
  });
  // one object for every corner, whichever wall it was reached by
  E.forEach((e, i) => (e.B = E[(i + 1) % E.length].A));
  E.forEach((e, i) => {
    e.i = V.push(e.A) - 1;
    e.mid = Math.atan2(e.A.x + e.B.x, e.A.z + e.B.z);
    e.a0 = Math.atan2(e.A.x, e.A.z);
    e.a1 = Math.atan2(e.B.x, e.B.z);
    e.turns = E[(i + E.length - 1) % E.length].n !== e.n; // a corner of the court, not a joint in a wall
  });
  const rad = (a) => {
    const x = Math.sin(a),
      z = Math.cos(a);
    for (const { A, B } of E) {
      const p = x * A.z - z * A.x,
        q = x * B.z - z * B.x;
      if (p >= -1e-6 !== q >= -1e-6 || Math.abs(q) < 1e-6) {
        const t = p / (p - q || 1),
          r = x * lerp(A.x, B.x, t) + z * lerp(A.z, B.z, t);
        if (r > 0) return r;
      }
    }
    return R0;
  };
  return { V, E, rad };
}
// What time has done to a whole floor, laid over the flags of an island: soot and dirt along the walls, flags gone to
// pieces and some gone altogether, with the bed of the floor showing. One picture for a zone, turned differently on every island
const worns = {};
function wornMat(zone) {
  if (worns[zone.id]) return worns[zone.id];
  const S = 1024,
    c = document.createElement('canvas'),
    x = c.getContext('2d', { willReadFrequently: true }),
    R = rng(77),
    { dirt, bed, chip } = zone.wear;
  c.width = c.height = S;
  x.translate(S / 2, S / 2);
  const g = x.createRadialGradient(0, 0, S * 0.24, 0, 0, S * 0.5);
  g.addColorStop(0, `rgba(${dirt},0)`);
  g.addColorStop(0.6, `rgba(${dirt},.14)`);
  g.addColorStop(1, `rgba(${dirt},.42)`);
  x.fillStyle = g;
  x.fillRect(-S / 2, -S / 2, S, S);
  for (let i = 0; i < 70; i++) {
    const a = R(TAU),
      d = S * 0.5 * Math.sqrt(R(0.12, 1)),
      r = R(20, 90),
      X = Math.cos(a) * d,
      Y = Math.sin(a) * d,
      q = x.createRadialGradient(X, Y, 0, X, Y, r);
    q.addColorStop(0, `rgba(${dirt},${R(0.05, 0.24)})`);
    q.addColorStop(1, `rgba(${dirt},0)`);
    x.fillStyle = q;
    x.fillRect(X - r, Y - r, r * 2, r * 2);
  }
  const shard = (X, Y, r, col) => {
    const n = 4 + (R(3) | 0),
      o = R(TAU);
    x.beginPath();
    for (let i = 0; i < n; i++) x.lineTo(X + Math.cos(o + (i / n) * TAU) * r * R(0.65, 1.2), Y + Math.sin(o + (i / n) * TAU) * r * R(0.65, 1.2));
    x.closePath();
    x.fillStyle = col;
    x.fill();
  };
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4 + R(0.6),
      d = S * R(0.24, 0.47),
      X = Math.cos(a) * d,
      Y = Math.sin(a) * d,
      r = R(16, 46);
    // cracks run out from the hole
    for (let k = 0; k < 6; k++) {
      let u = X,
        v = Y,
        b = (k / 6) * TAU + R(0.6);
      x.strokeStyle = `rgba(${dirt},.85)`;
      for (let n = 0; n < 7; n++) {
        x.lineWidth = Math.max(0.6, 3.4 - n * 0.45);
        x.beginPath();
        x.moveTo(u, v);
        x.lineTo((u += Math.cos((b += R(-0.6, 0.6))) * r * 0.5), (v += Math.sin(b) * r * 0.5));
        x.stroke();
      }
    }
    for (const [k, al] of [[1.25, 0.3], [1, 0.82]]) {
      x.fillStyle = `rgba(${bed},${al})`;
      x.beginPath();
      for (let n = 0; n < 13; n++) {
        const q = r * k * (0.62 + 0.5 * noise(n * 0.9 + i * 7, k * 3));
        x.lineTo(X + Math.cos((n / 13) * TAU) * q * 1.3, Y + Math.sin((n / 13) * TAU) * q);
      }
      x.fill();
    }
    // what is left of the flags, lying in it
    for (let k = 0; k < r * 0.95; k++) {
      const b = R(TAU),
        q = r * Math.sqrt(R()) * 1.1,
        z = R(3, 10),
        px = X + Math.cos(b) * q * 1.2,
        py = Y + Math.sin(b) * q;
      shard(px + 1.5, py + 2, z, 'rgba(12,10,12,.4)');
      const v = R(-34, 16);
      shard(px, py, z, `rgb(${chip.map((n) => Math.round(n + v))})`);
    }
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return (worns[zone.id] = pbr({ map: t, transparent: true, depthWrite: false, vertexColors: false, polygonOffset: true, polygonOffsetFactor: -1 }, 'inlay'));
}
const LOW = -1.25, // how far the side gardens lie below the terrace
  FOOT = -2.75, // where the masonry gives way to rock
  DEEP = 2.9; // how far a side garden reaches out

export const Halcyon = (Base) =>
  class extends Base {
    get zone() {
      return this.night?.stone ?? ZONES[this.pal.style];
    }
    get glaze() {
      return GLAZES[this.pal.style];
    }
    path(roads, x, z, wob = 0) {
      if (!this.pal.style) return super.path(roads, x, z, wob);
      let w = Math.hypot(x, z) < 3.9 ? 1 : 0;
      for (const d of roads) {
        const t = x * d[0] + z * d[1];
        if (t > 0 && Math.abs(x * d[1] - z * d[0]) < 2.25) w = 1;
      }
      return w;
    }
    island(p, idx) {
      return this.pal.style || p.boss ? this.terrace(p, idx) : super.island(p, idx);
    }
    // where a side garden can go without touching a bridge, another island or the ship
    openAir(p, a) {
      const d = p.r + DEEP + 0.6,
        x = p.x + Math.sin(a) * d,
        z = p.z + Math.cos(a) * d,
        dock = this.lay.P[0],
        boss = this.lay.P.find((q) => q.boss);
      for (const q of [dock, boss]) if (Math.abs(x - (q.x + q.r + 5.2)) < 4.6 && Math.abs(z - q.z - 1) < 9) return false;
      return this.lay.P.every((q) => q === p || Math.hypot(q.x - x, q.z - z) > q.r + 3.2);
    }
    *terrace(p, idx) {
      if (!idx) this.night = nightStage(this, sceneryRealm(this.lay.venue));
      const R = this.R,
        pal = this.pal,
        ns = idx * 17.3,
        zone = p.boss ? null : this.zone, // the round fight uses the citadel outline
        roads = this.roadsOf(idx),
        R0 = p.r + (p.boss ? 1.9 : 0.35),
        paved = (p.paved = p.boss || !!zone || !!this.glaze || p.kind === 'dock' || p.kind === 'ruins' || p.kind === 'vault'),
        links = this.lay.B.filter((b) => b.a === idx || b.b === idx),
        ways = links.map((b, i) => ({ kind: b.a === idx ? 'gate' : 'way', to: this.lay.P[b.a === idx ? b.b : b.a], a: Math.atan2(roads[i][0], roads[i][1]), h: GW }));
      if (p.kind === 'dock') ways.push({ kind: 'quay', a: Math.PI / 2, h: 3.45 });
      if (p.boss) ways.push({ kind: 'berth', a: Math.PI / 2, h: 1.6 });
      const clear = (a, room) => ways.every((w) => Math.cos(a - w.a) < Math.cos(Math.asin(Math.min(0.9, w.h / R0)) + room));
      // bastions with a fire on each, as near as they can be to where a painter would want them
      p.bast = [];
      p.chapel = null;
      if (zone?.chapel[p.kind]) {
        // a chapel hangs on the far side, where the camera can see into it
        const h = zone.chapel[p.kind];
        for (let k = 0; k < 40 && !p.chapel; k++) {
          const a = Math.PI + 0.12 + Math.ceil(k / 2) * 0.07 * (k % 2 ? 1 : -1);
          if (!clear(a, (h + 0.5) / R0) || !this.openAir(p, a)) continue;
          ways.push({ kind: 'chapel', a, h });
          p.chapel = { a, h };
        }
      }
      const want = { dock: [Math.PI + 0.8, Math.PI - 0.62], ruins: [Math.PI + 1.25, Math.PI - 1.25], vault: [], meadow: [], grove: [], sanctum: [] }[p.kind] || [];
      for (const w of p.boss ? [] : want)
        for (let k = 0; k < 26; k++) {
          const a = w + Math.ceil(k / 2) * 0.09 * (k % 2 ? 1 : -1);
          if (!clear(a, 2.3 / R0) || !this.openAir(p, a)) continue;
          ways.push({ kind: 'bastion', a, h: 1.95 });
          p.bast.push(a);
          break;
        }
      const out = (p.out = (zone ? court : outline)(R0, ways)),
        { E, rad } = out,
        N = E.length;
      // side gardens hang on runs of two or three edges
      const bays = (p.bays = []);
      if (!p.boss && !zone)
        for (let i = 0; i < N && bays.length < 5; i++) {
          const run = [];
          while (run.length < 3 && run.length + i < N) {
            const e = E[i + run.length];
            if (e.way || !this.openAir(p, e.mid) || !this.openAir(p, e.a0) || !this.openAir(p, e.a1)) break;
            run.push(e);
          }
          if (run.length < 2) continue;
          i += run.length; // always one plain run of rail between two gardens
          bays.push({ run, a0: run[0].a0, a1: run[run.length - 1].a1, r: R0 + DEEP });
        }
      const bayAt = (a) =>
          bays.find((b) => {
            const m = (b.a0 + b.a1) / 2;
            return Math.abs(Math.atan2(Math.sin(a - m), Math.cos(a - m))) <= (b.a1 - b.a0) / 2 + 0.02;
          }),
        foot = (p.foot = p.boss ? BASE : (zone?.foot ?? FOOT)),
        edge = (a) => (p.boss && onTiers(a) ? reach : bayAt(a) ? R0 + DEEP + 0.35 : rad(a) + 0.3 + (p.chapel ? 2.2 * Math.max(0, 1 - Math.abs(Math.atan2(Math.sin(a - p.chapel.a), Math.cos(a - p.chapel.a))) * (p.r / 5.5)) : 0)) + (noise(Math.cos(a) * 2.6 + ns, Math.sin(a) * 2.6) - 0.35) * 0.5;

      this.bloom = new Kit(); // the blossom of this island
      const L = new Land(),
        c = new T.Color(),
        moss = this.tone[0].clone().lerp(this.tone[1], 0.35),
        top = new T.Color(pal.rock[1]),
        low = new T.Color(pal.rock[0]),
        grid = (rows, y, k) => {
          // rings of turf between rows of [radius(angle)]
          const seg = 96,
            pos = [],
            col = [],
            kk = [],
            ind = [];
          rows.forEach((f, j) => {
            for (let i = 0; i <= seg; i++) {
              const a = (i / seg) * TAU,
                r = f(a),
                x = Math.sin(a) * r,
                z = Math.cos(a) * r;
              pos.push(x, y, z);
              this.turf(c, x + p.x, z + p.z).multiplyScalar(k);
              col.push(c.r, c.g, c.b);
              kk.push(0, TURF, 0);
              if (j && i < seg) {
                const u = (j - 1) * (seg + 1) + i;
                ind.push(u, u + seg + 1, u + 1, u + 1, u + seg + 1, u + seg + 2);
              }
            }
          });
          L.grid(pos, col, kk, ind);
        };
      if (!paved) grid([0.02, 0.2, 0.4, 0.6, 0.8, 0.995].map((q) => (a) => rad(a) * q), 0, 1);
      grid([(a) => rad(a) * 0.93, edge], foot + 0.3, 0.72);
      const { on } = cliff(L, { edge, ns, depth: 0.7 + p.r / 32, seg: 96, at: [0, foot + 0.55, 0], grass: moss, r0: low, r1: top });
      p.shelves = [];
      if (!zone) hangings(
        L,
        R,
        (a) => (p.boss && onTiers(a) ? reach - 0.1 : bayAt(a) ? R0 + DEEP + 0.1 : rad(a) + 0.12),
        (a, y) => {
          const q = on(a, Math.min(-0.3, y - foot - 0.55));
          return [q[0], y, q[2]];
        },
        pal,
        p.r / 15,
        foot,
      );
      // stone broken off and still hanging about
      for (let i = 0; i < 12; i++) {
        const a = R() < 0.6 ? R(-1.6, 1.6) : R(TAU),
          d = edge(a) * R(0.8, 1.25);
        L.boulder(Math.sin(a) * d, d > R0 + 2 ? R(-9, -4.5) : R(-15, -11), Math.cos(a) * d, R(0.3, 1.1), R, top, low, i % 3 ? moss : top);
      }
      yield;

      const F = new Floor(roads[0] ? Math.atan2(roads[0][0], roads[0][1]) : 0, idx * 0.37),
        S = stonework(this),
        G = new Kit();
      p.lawns = [];
      this.beds ||= [];
      dressed(zone ?? (this.night ? this.zone : this.glaze), () => {
        if (paved) F.fan(out.V.map((v) => [v.x, v.z]));
        else this.avenues(p, F, S, roads, R0);
        this.edging(p, S, G, F);
        for (const b of bays) this.garden(p, b, L, S, G);
      });
      yield;
      // what stands inside, with the same helpers the other islands use
      this.furnish = { S, G, F };
      this.dress(p, idx, edge, roads);
      placeRails(this, S, p);
      this.furnish = null;

      const m = new T.Mesh(L.build(), this.ground);
      m.position.set(p.x, 0, p.z);
      m.receiveShadow = true;
      m.renderOrder = 3;
      const f = F.mesh(this.night?.flags ?? flagMat(!this.rich, zone ?? this.glaze));
      f.position.set(p.x, 0, p.z);
      f.renderOrder = 2;
      this.g.add(m, f);
      if (zone?.wear) {
        // the same outline as the floor, the picture laid over it
        const P = out.V.map((v) => [v.x, v.z]),
          k = 0.5 / (p.r * 1.08),
          b = new T.BufferGeometry(),
          spin = idx * 2.3,
          cs = Math.cos(spin) * k,
          sn = Math.sin(spin) * k,
          Q = [[0, 0], ...P];
        b.setAttribute('position', new T.Float32BufferAttribute(Q.flatMap(([x, z]) => [x, 0.0275, z]), 3));
        b.setAttribute('normal', new T.Float32BufferAttribute(Q.flatMap(() => [0, 1, 0]), 3));
        b.setAttribute('uv', new T.Float32BufferAttribute(Q.flatMap(([x, z]) => [0.5 + x * cs + z * sn, 0.5 + z * cs - x * sn]), 2));
        b.setIndex(P.flatMap((_, i) => [0, i + 1, ((i + 1) % P.length) + 1]));
        const o = new T.Mesh(b, wornMat(zone));
        o.position.set(p.x, 0, p.z);
        o.receiveShadow = true;
        o.renderOrder = 2;
        this.g.add(o);
      }
      yield;
    }
    // marble ways across the grass, edged in gold, meeting in a round
    avenues(p, F, S, roads, R0) {
      const r = 3.7,
        w = 1.95;
      p.avenues = { roads, radius: r, width: w };
      F.fan(
        Array.from({ length: 28 }, (_, i) => [Math.sin((i / 28) * TAU) * r, Math.cos((i / 28) * TAU) * r]),
        0.03,
      );
      for (const [dx, dz] of roads) {
        const at = (t, s) => [dx * t + dz * s, dz * t - dx * s],
          ry = Math.atan2(dx, dz);
        F.fan([at(1, -w), at(1, w), at(R0 + 0.1, w), at(R0 + 0.1, -w)], 0.024);
        for (const s of [-1, 1]) {
          const t0 = Math.sqrt(r * r - w * w),
            l = R0 - t0;
          S.add(box(0.2, 0.1, l), H.pale, { p: [...at(t0 + l / 2, s * (w + 0.06))].toSpliced(1, 0, 0.02), r: [0, ry, 0], tex: ['vein', 1] }).add(
            box(0.07, 0.03, l),
            H.gold,
            { p: [...at(t0 + l / 2, s * (w - 0.3))].toSpliced(1, 0, 0.022), r: [0, ry, 0] },
          );
        }
      }
      S.add(paving(r - 0.42, r - 0.34, 40), 0xd09c3e, { p: [0, 0.04, 0] });
    }
    // everything that runs round the rim: walls below, rails above, and what fills each opening
    edging(p, S, G, F) {
      const { E, V } = p.out,
        R = this.R,
        zone = p.boss ? null : this.zone,
        tops = zone?.tops || ['ball', 'urn'],
        inBay = (e) => p.bays.some((b) => b.run.includes(e)),
        north = (e) => Math.cos(e.n ?? e.mid) < -0.5;
      // dirt gathers and light fails at the foot of the rail
      const S0 = this.pal.shade || [0.1, 0.09, 0.13],
        foot = 1.7 / Math.hypot(V[0].x, V[0].z);
      for (const e of E) {
        if (e.way || (p.boss && onTiers(e.mid))) continue;
        const u = [e.A, e.B].map((v) => [p.x + v.x, p.z + v.z]),
          v = [e.A, e.B].map((q) => [p.x + q.x * (1 - foot), p.z + q.z * (1 - foot)]);
        for (const [q, a] of [[u[0], 0.86], [v[1], 0], [u[1], 0.86], [u[0], 0.86], [v[0], 0], [v[1], 0]]) {
          this.aoP.push(q[0], 0.036, q[1]);
          this.aoC.push(...S0, a);
        }
      }
      // on the lawns a hedge follows it round, with a gap now and then
      if (!p.paved)
        E.forEach((e, i) => {
          if (e.way || i % 4 === 3) return;
          const k = 1 - 0.42 / Math.hypot(e.A.x, e.A.z),
            t = [0.06, 0.94].map((f) => [lerp(e.A.x, e.B.x, f) * k, lerp(e.A.z, e.B.z, f) * k]);
          hedge(S, this.bloom, R, ...t[0], ...t[1], 0, 0.5, 0.5);
        });
      E.forEach((e, i) => {
        const { A, B } = e,
          kind = e.way?.kind,
          a = [A.x, A.z],
          b = [B.x, B.z];
        if (p.boss && onTiers(e.mid)) return;
        if (p.boss) masonry(S, a, b, 0, BASE, true, true);
        else masonry(S, a, b, 0, inBay(e) ? LOW : p.foot, !inBay(e) && kind !== 'bastion' && kind !== 'chapel' && Math.cos(e.mid) > -0.35, !!zone);
        if (!e.way) {
          const pre = E[(i + E.length - 1) % E.length];
          if (this.night) this.night.rim(p, e, i, S);
          else if (zone) zone.rim(this, p, e, i, { S, G, R, north: north(e), first: !!pre.way, top: tops[i % tops.length] });
          else if (p.kind === 'ruins' && north(e)) {
            const L = Math.hypot(B.x - A.x, B.z - A.z),
              K = new Kit();
            archBay(K, L + 0.06, 5.2, { broken: R() < 0.72 ? 1 : R(0.3, 0.9), R });
            S.put(K, place((A.x + B.x) / 2, 0, (A.z + B.z) / 2, flat(B.x - A.x, B.z - A.z) + Math.PI));
          } else if (p.boss) brokenRail(S, R, e, i);
          else {
            balustrade(S, A.x, A.z, B.x, B.z);
            if (!pre.way || pre.way.kind === 'berth') pier(S, A.x, A.z, 0, A.a, tops[i % 2]);
          }
        }
        if (kind === 'way' || kind === 'berth')
          for (const [v, s] of [
            [A, -1],
            [B, 1],
          ]) {
            void s;
            pier(S, v.x, v.z, 0, e.way.a, 'flame');
          }
        if (kind === 'gate') {
          if (this.night) return this.night.gateway(p, e.way.a);
          const d = p.r + 0.3,
            m = place(Math.sin(e.way.a) * d, 0, Math.cos(e.way.a) * d, e.way.a),
            g = new Kit(),
            l = new Kit();
          (e.way.to.boss ? triumph : zone?.gate || ironGate)(g, l, e.way.to.kind === 'vault' ? -0.4 : 0);
          S.put(g, m);
          G.put(l, m);
        }
      });
      void V;
      for (const a of p.bast) this.bastion(p, S, a, G);
      if (p.chapel) zone.raise(this, p, { S, G, R, F });
    }
    // a round tower that carries a fire above the rim
    bastion(p, S, a, G) {
      const d = p.r + 0.75,
        r = 2.05,
        x = Math.sin(a) * d,
        z = Math.cos(a) * d,
        h = -p.foot + 0.2;
      S.add(cyl(r + 0.06, r + 0.2, h, 20, true), H.wall, { p: [x, -h / 2, z], tex: ['ashlar', 2] })
        .add(cyl(r + 0.2, r + 0.12, 0.2, 20, true), H.pale, { p: [x, -0.1, z] })
        .add(cyl(r + 0.3, r + 0.3, 0.3, 20, true), H.stone, { p: [x, -h + 0.15, z] });
      for (let i = 0; i < 3; i++)
        S.add(cyl(r + 0.02 - i * 0.3, r + 0.02 - i * 0.3, 0.16, 28), i % 2 ? H.marble : H.pale, { p: [x, 0.08 + i * 0.16, z], tex: ['vein', 1.4] });
      S.add(paving(r - 0.92, r - 0.85, 28), 0xd09c3e, { p: [x, 0.49, z] });
      if (this.zone?.beacon) this.zone.beacon(this, p, { S, G, R: this.R }, x, 0.48, z, a);
      else {
        brazier(S, x, 0.48, z, 1.15);
        this.fire(p.x + x, 1.85, p.z + z, 1.5);
      }
      // its own rail, round the outer side
      const n = 6,
        q = (i) => {
          const b = a + lerp(-1.75, 1.75, i / n);
          return [x + Math.sin(b) * (r - 0.05), z + Math.cos(b) * (r - 0.05)];
        };
      for (let i = 0; i < n; i++) balustrade(S, ...q(i), ...q(i + 1), 0.02);
      for (const i of [0, 2, 4, 6]) pier(S, ...q(i), 0, a, i % 6 ? 'bare' : 'ball');
    }
    fire(x, y, z, s) {
      (this.flames ||= []).push([x, y, z, s]);
      this.lamps.push([x, y + 0.9 * s, z, s * 0.8, 0]);
    }
    // a lawn a few steps down, outside the rail: nobody walks there, which is why it is still so pretty
    garden(p, b, L, S, G) {
      const R = this.R,
        { a0, a1, run } = b,
        n = run.length,
        rc = b.r / Math.cos((a1 - a0) / n / 2),
        at = (a, r) => [Math.sin(a) * r, Math.cos(a) * r],
        O = Array.from({ length: n + 1 }, (_, i) => at(lerp(a0, a1, i / n), rc)),
        I = [run[0].A, ...run.map((e) => e.B)].map((v) => [v.x, v.z]),
        pos = [],
        col = [],
        k = [],
        ind = [],
        c = new T.Color(),
        W = 5;
      for (let i = 0; i <= n; i++)
        for (let j = 0; j <= W; j++) {
          const x = lerp(I[i][0], O[i][0], j / W),
            z = lerp(I[i][1], O[i][1], j / W);
          pos.push(x, LOW, z);
          this.turf(c, x + p.x, z + p.z);
          col.push(c.r, c.g, c.b);
          k.push(0, TURF, 0);
          if (i < n && j < W) {
            const q = i * (W + 1) + j;
            ind.push(q, q + 1, q + W + 1, q + 1, q + W + 2, q + W + 1);
          }
        }
      L.grid(pos, col, k, ind);
      const south = Math.cos((a0 + a1) / 2),
        ring = [I[0], ...O, I[n]];
      for (let i = 0; i < ring.length - 1; i++) {
        const u = ring[i],
          v = ring[i + 1];
        masonry(S, u, v, LOW, FOOT - 0.1, false);
        balustrade(S, ...u, ...v, LOW);
        if (i) pier(S, ...u, LOW, lerp(a0, a1, (i - 1) / n), i % 2 ? 'ball' : 'urn');
      }
      // u runs along the garden from 0 to 1, v from the wall to the outer rail
      const spot = (u, v) => at(lerp(a0, a1, u), lerp(p.r + 0.6, b.r, v)),
        grass = (area) => {
          for (let i = 0; i < area; i++) {
            const [x, z] = spot(R(0.03, 0.97), R(0.02, 0.96));
            p.lawns.push([x, LOW, z]);
          }
        },
        bed = (u0, u1, v0, v1, hues, m) => {
          for (let i = 0; i < m * 3.4; i++) {
            const [x, z] = spot(R(u0, u1), R(v0, v1));
            if (i % 3) this.beds.push([p.x + x, p.z + z, R.pick(hues), LOW]);
            else bedLeaves(this.bloom, R, x, LOW, z, H.hedge);
          }
        },
        side = (u0, u1, v) => hedge(S, this.bloom, R, ...spot(u0, v), ...spot(u1, v), LOW);
      const hues = [pick3(this.pal), [0xdad5cc, 0xb79aa0, 0xb08c3c], [0x8a3a4e, 0xb87c86, 0xdad5cc]][Math.floor(R(3))],
        kind = south > 0.45 ? 'fountain' : R() < 0.5 ? 'tree' : 'saint',
        tree = (u, v, s) => {
          const [x, z] = spot(u, v);
          cherryTree(S, this.bloom, R, x, LOW, z, s, H.blossom);
          fallenPetals(S, R, x, LOW, z, 1.9);
        };
      for (let i = 0; i < n; i++) side((i + 0.04) / n, (i + 0.96) / n, 0.16);
      if (kind === 'fountain') {
        const [x, z] = spot(0.5, 0.58);
        fountain(S, x, LOW, z, 0.72, 2);
        tree(R() < 0.5 ? 0.12 : 0.88, 0.62, 0.85);
        bed(0.22, 0.38, 0.35, 0.85, hues, 26);
        bed(0.62, 0.78, 0.35, 0.85, hues, 26);
      } else if (kind === 'tree') {
        tree(0.5, 0.6, 1.05);
        for (const u of [0.1, 0.9]) {
          const [x, z] = spot(u, 0.55);
          cypress(S, this.bloom, R, x, LOW, z, 2.9);
        }
        const [x, z] = spot(0.27, 0.6);
        seat(S, x, LOW, z, lerp(a0, a1, 0.27));
        bed(0.62, 0.8, 0.35, 0.85, hues, 30);
      } else {
        const [x, z] = spot(0.5, 0.62);
        saintly(S, x, LOW, z, (a0 + a1) / 2 + Math.PI, 0.9);
        bed(0.34, 0.66, 0.4, 0.92, hues, 40);
        tree(0.14, 0.6, 0.9);
        const q = spot(0.86, 0.55);
        cypress(S, this.bloom, R, q[0], LOW, q[1], 3.1);
      }
      grass(((a1 - a0) * (p.r + 1.8) * DEEP) * (this.rich ? 6 : 4));
    }
    dress(p, idx, edge, roads) {
      if (!p.out) return super.dress(p, idx, edge, roads);
      const R = this.R,
        { S, G, F } = this.furnish,
        pal = this.pal,
        solid = (x, z, r, shade = r * 1.5 + 0.5) => {
          this.solids.push({ x: p.x + x, z: p.z + z, r });
          if (shade) this.ao(p.x + x, p.z + z, shade, 0.72);
        },
        spots = [],
        zone = p.boss ? null : this.zone,
        busy = p.bast.map((a) => [Math.sin(a) * p.r, Math.cos(a) * p.r, 3.4]);
      spots.push(...busy);
      if (p.chapel) spots.push([Math.sin(p.chapel.a) * p.r, Math.cos(p.chapel.a) * p.r, p.chapel.h + 2]);
      if (!idx)
        this.anim.push((t) => {
          wind.value = t;
          if (this.push) hero.value.copy(this.push.value);
        });
      const free = (rmin, rmax, gap, rw = 3) => {
          for (let k = 0; k < 40; k++) {
            const a = R(TAU),
              d = R(rmin, rmax),
              x = Math.sin(a) * d,
              z = Math.cos(a) * d;
            if (this.onRoad(roads, x, z, rw) || spots.some((s) => Math.hypot(s[0] - x, s[1] - z) < Math.max(gap, s[2] || 0))) continue;
            spots.push([x, z]);
            return [x, z];
          }
          return null;
        },
        niche = (want, room) => {
          for (let k = 0; k < 40; k++) {
            const a = want + Math.ceil(k / 2) * 0.12 * (k % 2 ? 1 : -1);
            if (roads.every((d) => Math.cos(a - Math.atan2(d[0], d[1])) < Math.cos(room)) && p.bast.every((b) => Math.cos(a - b) < Math.cos(room * 0.8)))
              return a;
          }
          return want;
        },
        claim = (a, d, r) => {
          const q = [Math.sin(a) * d, Math.cos(a) * d];
          spots.push([q[0], q[1], r]);
          return q;
        };
      const o = { S, G, R, F, pal, solid, free, niche, claim, roads, spots };
      for (const a of p.bast) solid(Math.sin(a) * (p.r + 0.75), Math.cos(a) * (p.r + 0.75), 2.1, 3.1);
      dressed(zone ?? (this.night ? this.zone : this.glaze), () => {
        if (zone) zone.furnish(this, p, o);
        else this['terrace_' + (p.boss ? 'sanctum' : p.kind)](p, o);
        // lamps just inside the rail
        for (let i = 0; i < (zone ? 0 : 1) * (p.boss ? 0 : p.kind === 'vault' ? 2 : 5); i++) {
          const q = free(p.r - 0.62, p.r - 0.5, 5, 2.7);
          if (!q) continue;
          lampPost(S, G, q[0], q[1], Math.atan2(q[0], q[1]), R(1.1, 1.2));
          this.lamps.push([p.x + q[0], 2.6, p.z + q[1], 0.62, 0]);
          solid(q[0], q[1], 0.2, 0.9);
        }
      });
      if (!zone && !this.night) this.vigil(p, S, G, roads);
      const m = new T.Mesh(S.build(), propMat());
      m.position.set(p.x, 0, p.z);
      m.castShadow = m.receiveShadow = true;
      this.g.add(m);
      raiseStands(S, m, this.g, !!this.glaze);
      if (S.water) {
        const g = S.water.build();
        g.setAttribute('basin', new T.Float32BufferAttribute(S.water.local, 4));
        const n = new T.Mesh(g, springMat());
        n.name = 'garden-water';
        n.receiveShadow = true;
        n.position.copy(m.position);
        this.g.add(n);
      }
      if (G.n) {
        const n = new T.Mesh(G.build(), this.glow);
        n.position.copy(m.position);
        this.g.add(n);
      }
      if (this.bloom.n) {
        const n = new T.Mesh(this.bloom.build(), bloomMat());
        n.position.copy(m.position);
        n.castShadow = true; // but takes none: petals let the light through
        this.g.add(n);
      }
    }
    // candles somebody still lights, in the corners of the rail and on top of it. They have dice of their own, so that nothing else moves
    vigil(p, S, G, roads) {
      const R = rng(p.x * 13 + p.z * 7 + 900);
      let left = p.boss ? 8 : p.paved ? 5 : 3;
      for (const e of [...p.out.E].sort(() => R() - 0.5)) {
        if (!left) break;
        const k = 0.6 / Math.hypot(e.A.x, e.A.z),
          x = e.A.x * (1 - k),
          z = e.A.z * (1 - k);
        if (e.way || this.onRoad(roads, x, z, 2.6) || (!p.paved && !p.boss)) continue;
        left--;
        candles(S, G, x, z, 5 + R(4), R);
        if (R() < 0.7) candles(S, G, lerp(e.A.x, e.B.x, 0.3), lerp(e.A.z, e.B.z, 0.3), 2, R, 0.9);
        this.lamps.push([p.x + x, 0.8, p.z + z, 0.5, 0]);
      }
    }
    medal(p, r, kind, turn = 0) {
      if (this.glaze) return; // on white, a gold ring would look like a place to stand
      const m = new T.Mesh(new T.CircleGeometry(r, 48).rotateX(-Math.PI / 2), inlayMat(kind));
      m.position.set(p.x, 0.032, p.z);
      m.rotation.y = turn;
      m.receiveShadow = true;
      m.renderOrder = -1;
      this.g.add(m);
    }
    kerb(S, x, z, r, col = H.pale) {
      S.add(new T.TorusGeometry(r, 0.16, 5, 26), col, { p: [x, 0.08, z], r: [Math.PI / 2, 0, 0] });
    }
    planted(p, x, z, r, n, hues) {
      for (let i = 0; i < n * 3.4; i++) {
        const a = this.R(TAU),
          d = Math.sqrt(this.R()) * r;
        if (i % 3) this.beds.push([p.x + x + Math.sin(a) * d, p.z + z + Math.cos(a) * d, this.R.pick(hues), 0.04]);
        else bedLeaves(this.bloom, this.R, x + Math.sin(a) * d, 0.04, z + Math.cos(a) * d, H.hedge);
      }
    }
    benches(p, n, { S, R, solid, free }, r0 = 0.6) {
      for (let i = 0; i < n; i++) {
        const q = free(p.r * r0, p.r - 1.3, 4);
        if (!q) continue;
        const b = Math.atan2(-q[0], -q[1]);
        seat(S, q[0], 0, q[1], b);
        for (const s of [-0.5, 0.5]) solid(q[0] + Math.cos(b) * s, q[1] - Math.sin(b) * s, 0.4, 0.9);
      }
    }
    cherries(p, n, { S, R, pal, solid, free }, r0 = 0.5) {
      for (let i = 0; i < n; i++) {
        const q = free(p.r * r0, p.r - 0.9, 4.2),
          s = R(0.95, 1.25);
        if (!q) continue;
        cherryTree(S, this.bloom, R, q[0], 0, q[1], s, H.blossom);
        fallenPetals(S, R, q[0], 0, q[1], 2.3 * s, 44);
        solid(q[0], q[1], 0.45, 1.7 * s);
        if (!p.paved) continue;
        this.kerb(S, q[0], q[1], 0.95);
        S.add(new T.CircleGeometry(0.95, 18).rotateX(-Math.PI / 2), H.soil, { p: [q[0], 0.06, q[1]] });
        this.planted(p, q[0], q[1], 0.8, 16, pick3(pal));
      }
    }

    /* ---------- the Halcyon Steps: where the ship ties up ---------- */
    terrace_dock(p, o) {
      const { S, R, solid, free, spots, F } = o,
        X = p.r + 3.25,
        y = 0.44;
      if (!this.zone) this.medal(p, 5.4, 'ring', 0.4);
      // a half-round of steps, and the quay on top of it
      const step = (r, h, col) =>
        S.add(new T.CylinderGeometry(r, r, h, 26, 1, false, Math.PI, Math.PI), col, { p: [X, h / 2, 0], tex: ['vein', 1.6] });
      for (let i = 0; i < 4; i++) step(3.5 - i * 0.36, 0.11 * (i + 1), i % 2 ? H.marble : H.pale);
      F.fan([...Array.from({ length: 15 }, (_, i) => [X - Math.sin((i / 14) * Math.PI) * 2.38, Math.cos((i / 14) * Math.PI) * 2.38])], y + 0.012);
      const h = -p.foot + 0.3;
      S.add(new T.CylinderGeometry(3.52, 3.6, h, 26, 1, true, Math.PI, Math.PI), H.wall, { p: [X, -h / 2, 0], tex: ['ashlar', 1.6] }).add(
        box(0.3, h + y, 7.1),
        H.marble,
        { p: [X, (y - h) / 2, 0], tex: ['ashlar', 1] },
      );
      for (const z of [-1.75, 1.95]) {
        bollard(S, X - 0.65, y, z);
        chain(S, [X - 0.65, y + 0.5, z], [X + 0.85, 1.5, z * 1.55 + 0.6], 0.55, 0.1);
        for (let i = 0; i < 2; i++) S.add(tor(0.34 - i * 0.04, 0.05, 12), H.iron, { p: [X - 1.25, y + 0.06 + i * 0.09, z * 1.02], r: [Math.PI / 2, 0, 0] });
      }
      // up to the deck
      const g = new Kit(),
        n = 7;
      for (let i = 0; i < n; i++) g.add(box(0.34, 0.09, 1.15), H.wood, { p: [i * 0.23, 0.1 + i * 0.235, 0], tex: ['plank', 0.2] });
      for (const s of [-1, 1]) {
        g.add(rail([[-0.1, -0.06, s * 0.6], [1.6, 1.62, s * 0.6]], 0.1, 0.2), H.wood).add(rail([[-0.1, 0.8, s * 0.6], [1.6, 2.45, s * 0.6]], 0.08, 0.08), H.wood);
        for (const t of [0, 0.5, 1]) g.add(box(0.08, 0.9, 0.08), H.wood, { p: [-0.05 + t * 1.6, 0.4 + t * 1.65, s * 0.6] });
      }
      S.put(g, place(X - 0.95, y, 0.1));
      // two anchors dropped where they were dropped, chains and all
      for (const [a, s] of [
        [0.94, 1],
        [2.24, -1],
      ]) {
        const d = p.r - 0.75,
          x = Math.sin(a) * d,
          z = Math.cos(a) * d;
        if (this.onRoad(o.roads, x, z, 3)) continue;
        anchor(S, x, 0, z, a + s * 0.5, 0.92, 0.2);
        chain(S, [x + 0.1, 2.25, z + 0.3], [X + 1.15, 1.75, s * 4.6 + 1], 0.9, 0.11);
        solid(x, z, 0.55);
        spots.push([x, z, 2.6]);
      }
      spots.push([p.r - 0.4, 0, 4.2]);
      for (let i = 0; i < 3; i++) {
        const q = free(5.6, p.r - 1, 3.2);
        if (!q) continue;
        if (this.night) {
          this.night.cargo(p, i, q[0], q[1], R(-0.3, 0.3));
          solid(q[0], q[1], 0.75);
          continue;
        }
        const k = new Kit();
        crate(k, 0, 0, 0, 0.85);
        if (i < 2) crate(k, 0.08, 0.85, 0.04, 0.55, 0.5);
        for (const [e, u] of [
          [0.51, 0.23],
          [0.17, 0.27],
        ])
          k.add(cyl(e > 0.3 ? 0.27 : 0.23 + 0.04 * (u > 0.25), u, 0.34, 9), H.wood, { p: [0.75, e, 0.35], tex: ['plank', 1] });
        k.add(cyl(0.285, 0.285, 0.06, 9, true), H.iron, { p: [0.75, 0.34, 0.35] });
        S.put(k, place(q[0], 0, q[1], R(TAU)));
        solid(q[0], q[1], 0.75);
      }
      if (this.zone) return;
      this.benches(p, 1, o, 0.7);
      this.cherries(p, 1, o, 0.7);
    }

    /* ---------- the Petting Lawn: the hart they came to touch ---------- */
    terrace_meadow(p, o) {
      const { S, G, R, solid, free, niche, claim, pal } = o,
        a = niche(Math.PI - 0.6, 0.55),
        [x, z] = claim(a, p.r - 1.9, 5),
        face = southward(a, 0.6),
        K = new Kit();
      this.medal(p, 3.2, 'ring');
      K.add(box(3.2, 0.24, 4.8), H.stone, { p: [0, 0.12, 0], tex: ['vein', 0.6] })
        .add(box(2.5, 0.8, 4.0), H.marble, { p: [0, 0.62, 0], tex: ['vein', 0.6] })
        .add(box(1.7, 0.5, 4.06), H.gold, { p: [0, 0.62, 0] })
        .add(box(1.6, 0.4, 4.1), H.pale, { p: [0, 0.62, 0] })
        .add(box(2.8, 0.16, 4.3), H.pale, { p: [0, 1.06, 0], tex: ['vein', 0.6] });
      statue(K, 'hart', place(0, 1.12, -0.2, 0, 1.5));
      // the shoes, in pairs, smallest first
      for (let i = 0; i < 9; i++)
        for (const s of [-1, 1])
          K.add(sph(0.1, 6), [0x7a4a2c, 0x5a2a24, 0x3c4452, 0xc9a24a][i % 4], {
            p: [(i - 4) * 0.33 + s * 0.075, 0.29, 2.28 + (i % 2) * 0.04],
            s: [0.62, 0.6, 1.25].map((v) => v * (0.75 + i * 0.05)),
          });
      S.put(K, place(x, 0, z, face));
      if (!standHere('hart')) G.add(tor(0.5, 0.035, 22), 0xffcf74, { p: [x + Math.sin(face) * 0.85, 3.7, z + Math.cos(face) * 0.85], r: [0.2, face, 0] });
      for (const d of [-1, -0.05, 0.9]) solid(x + Math.sin(face) * d, z + Math.cos(face) * d, 1.45);
      const w = free(p.r * 0.52, p.r - 2.4, 5, 4.4);
      if (w) {
        fountain(S, w[0], 0, w[1], 0.95, 2);
        solid(w[0], w[1], 1.7, 2.6);
      }
      this.cherries(p, 4, o);
      this.benches(p, 2, o);
      this.stepping(p, o);
      this.flowerbeds(p, 3, o);
      void R;
      void pal;
    }
    // a walk of odd stones round the lawn
    stepping(p, { S, R, roads }) {
      if (p.paved) return;
      const L = new Land(),
        r = p.r * 0.7,
        base = new T.Color(0xaca79e),
        t = new T.Color();
      p.flags = crazy(
        L,
        R,
        p.r,
        (x, z) => {
          const l = Math.hypot(x, z) + (noise(x * 0.3 + 5, z * 0.3) - 0.5) * 2.2;
          return this.onRoad(roads, x, z, 2.7) ? 0 : 1 - Math.abs(l - r) * 1.1;
        },
        (c, x, z) => c.copy(base).lerp(this.turf(t, x + p.x, z + p.z), 0.12 + noise(x, z) * 0.2),
        0.05,
      );
      const m = new T.Mesh(L.build(), this.ground);
      m.position.set(p.x, 0, p.z);
      m.receiveShadow = true;
      m.renderOrder = 2;
      this.g.add(m);
      void S;
    }
    flowerbeds(p, n, { S, R, free, pal }) {
      for (let i = 0; i < n; i++) {
        const q = free(p.r * 0.45, p.r - 1.6, 3.4);
        if (!q) continue;
        const r = R(0.8, 1.15);
        this.planted(p, q[0], q[1], r, 40, i % 2 ? pick3(pal) : [0xdad5cc, 0x8a3a4e, 0xb08c3c]);
        // a low kerb, and dark earth inside it
        S.add(new T.TorusGeometry(r + 0.13, 0.14, 4, 8), H.pale, { p: [q[0], 0.06, q[1]], r: [Math.PI / 2, 0, R(1)] });
        S.add(new T.CircleGeometry(r + 0.08, 8).rotateX(-Math.PI / 2), H.earth, { p: [q[0], 0.045, q[1]] });
        this.ao(p.x + q[0], p.z + q[1], r + 0.7, 0.4);
      }
    }

    /* ---------- the Hall of Thank-Yous: an arena under an arcade ---------- */
    terrace_ruins(p, o) {
      const { S, G, R, solid, free, niche, claim } = o,
        a = niche(Math.PI + 0.62, 0.6),
        [x, z] = claim(a, p.r - 2.1, 5.2);
      this.medal(p, p.r * 0.7, 'ring', R(TAU));
      this.g.add(weeper(p.x + x, p.z + z, southward(a, 0.35), !!this.glaze));
      solid(x, z, 2.15, 3.4);
      candles(S, G, x + Math.sin(a + Math.PI) * 2.7, z + Math.cos(a + Math.PI) * 2.7, 9, R);
      this.lamps.push([p.x + x - Math.sin(a) * 2.7, 0.8, p.z + z - Math.cos(a) * 2.7, 0.5, 0]);
      for (let i = 0; i < 4; i++) {
        const q = free(p.r * 0.5, p.r - 1.8, 3.8);
        if (!q) continue;
        if (i % 2) {
          fallen(S, q[0], q[1], R(TAU), 1.05);
          solid(q[0], q[1], 0.7);
        } else {
          S.add(box(1.2, 0.3, 1.2), H.stone, { p: [q[0], 0.15, q[1]] })
            .add(cyl(0.42, 0.48, 1.3, 14, true), H.marble, { p: [q[0], 0.95, q[1]], tex: ['vein', 0.5] })
            .put(model('drum'), place(q[0], 1.55, q[1], i * 7, 0.95));
          solid(q[0], q[1], 0.62);
        }
      }
      const q = free(p.r * 0.62, p.r - 1.5, 4);
      if (q) {
        saintly(S, q[0], 0, q[1], Math.atan2(-q[0], -q[1]));
        solid(q[0], q[1], 0.95);
      }
      this.benches(p, 2, o, 0.7);
      this.cherries(p, 2, o, 0.72);
    }

    /* ---------- the Quiet Orchard: the oldest tree, and what it was fed ---------- */
    terrace_grove(p, o) {
      const { S, G, R, solid, free, niche, claim, pal } = o,
        a = niche(Math.PI - 0.55, 0.55),
        [x, z] = claim(a, p.r - 1.9, 5.6),
        here = standHere('elder'),
        K = new Kit(),
        g = new Kit();
      this.medal(p, 3.2, 'ring', 0.4);
      elder(K, g, R, 0, 0, 0, 1.12, null, here);
      elderBloom(this.bloom, R, place(x, 0, z, a + Math.PI, 1.12), H.blossom);
      S.put(K, place(x, 0, z, a + Math.PI));
      G.put(g, place(x, 0, z, a + Math.PI));
      fallenPetals(S, R, x, 0, z, 4.2, 120);
      if (here) {
        const t = stand('elder', 'main', !!this.glaze);
        t.position.set(p.x + x, 0, p.z + z);
        t.rotation.y = a + Math.PI;
        t.scale.setScalar(1.12);
        this.g.add(t);
        // flowers between its roots, but not before its shrine
        for (const b of [-2.2, -1.5, -0.8, 0, 0.8, 1.5, 2.2]) this.planted(p, x + Math.sin(a + b) * 2.2, z + Math.cos(a + b) * 2.2, 0.42, 5, pick3(pal));
      } else {
        this.kerb(S, x, z, 1.7);
        this.planted(p, x, z, 1.5, 40, pick3(pal));
      }
      solid(x, z, 1.75, 4.6);
      const out = here ? 1.9 : 2.2;
      if (!here) candles(S, G, x - Math.sin(a) * out, z - Math.cos(a) * out, 8, R); // it has its own
      this.lamps.push([p.x + x - Math.sin(a) * out, 0.8, p.z + z - Math.cos(a) * out, 0.5, 0]);
      this.cherries(p, 6, o);
      const q = free(p.r * 0.6, p.r - 1.6, 3.6);
      if (q) {
        saintly(S, q[0], 0, q[1], Math.atan2(-q[0], -q[1]), 0.9);
        solid(q[0], q[1], 0.85);
      }
      const w = free(p.r * 0.5, p.r - 2, 3.6);
      if (w) {
        fountain(S, w[0], 0, w[1], 1.15, 1);
        solid(w[0], w[1], 0.8);
      }
      this.benches(p, 2, o);
      this.stepping(p, o);
      this.flowerbeds(p, 4, o);
    }

    /* ---------- the vault: a rotunda that is not even locked ---------- */
    terrace_vault(p, o) {
      const { S, G, R, solid, niche, claim, roads } = o,
        a = niche(Math.PI, 0.6),
        [x, z] = claim(a, p.r - 0.7, 3),
        K = new Kit(),
        g = new Kit(),
        r = 1.75;
      if (!this.zone) this.medal(p, 4.6, 'ring', 0.2);
      for (let i = 0; i < 3; i++) K.add(cyl(2.4 - i * 0.22, 2.4 - i * 0.22, 0.16, 24), i % 2 ? H.marble : H.pale, { p: [0, 0.08 + i * 0.16, 0], tex: ['vein', 1.4] });
      for (let i = 0; i < 8; i++) {
        const b = ((i + 0.5) / 8) * TAU;
        pillar(K, Math.sin(b) * r, Math.cos(b) * r, 3.0, 0.15, 0.44);
      }
      K.add(cyl(2.08, 2.08, 0.34, 24, true), H.marble, { p: [0, 3.6, 0], tex: ['vein', 1.4] })
        .add(cyl(2.12, 2.12, 0.08, 24, true), H.gold, { p: [0, 3.5, 0] })
        .add(cyl(2.24, 2.12, 0.14, 24), H.pale, { p: [0, 3.84, 0] })
        .add(new T.SphereGeometry(1.95, 24, 7, 0, TAU, 0, Math.PI / 2), H.roof, { p: [0, 3.9, 0], s: [1, 0.86, 1] });
      for (let i = 0; i < 8; i++) {
        const b = (i / 8) * TAU;
        K.add(new T.TorusGeometry(1.97, 0.05, 4, 10, Math.PI / 2), H.gold, { p: [0, 3.9, 0], r: [0, b, 0], s: [1, 0.86, 1] });
      }
      K.add(lathe(URN, 8), H.gold, { p: [0, 5.5, 0], s: 1.1 });
      g.add(sph(0.26, 8), FLAME, { p: [0, 3.0, 0] });
      heap(K, R, 0, 0.5, 0.1, 1.15);
      heap(K, R, -1.9, 0.0, 2.1, 0.5);
      heap(K, R, 1.95, 0.0, 2.05, 0.44);
      S.put(K, place(x, 0, z, a + Math.PI));
      G.put(g, place(x, 0, z, a + Math.PI));
      solid(x, z, 2.35, 3.2);
      for (const s of [-1, 1]) {
        const b = a + s * 0.72,
          q = claim(b, p.r - 1.3, 2.4);
        if (this.onRoad(roads, q[0], q[1], 2.4)) continue;
        const k = new Kit();
        k.add(box(1.3, 0.24, 1.3), H.stone, { p: [0, 0.12, 0] })
          .add(cyl(0.55, 0.62, 0.7, 12), H.marble, { p: [0, 0.56, 0], tex: ['vein', 0.5] })
          .add(cyl(0.7, 0.6, 0.12, 12), H.gold, { p: [0, 0.96, 0] });
        statue(k, 'haetae', place(0, 1.0, 0, 0, [s * 0.95, 0.95, 0.95]));
        S.put(k, place(q[0], 0, q[1], b + Math.PI + s * 0.35));
        solid(q[0], q[1], 0.85);
        solid(Math.sin(a + s * 0.46) * (p.r - 0.8), Math.cos(a + s * 0.46) * (p.r - 0.8), 0.6, 0);
      }
      for (const s of [-1, 1]) {
        const b = a + Math.PI + s * 0.95,
          q = [Math.sin(b) * (p.r - 0.75), Math.cos(b) * (p.r - 0.75)];
        if (this.onRoad(roads, q[0], q[1], 2.6)) continue;
        brazier(S, q[0], 0, q[1], 0.85);
        this.fire(p.x + q[0], 1.0, p.z + q[1], 1.05);
        solid(q[0], q[1], 0.6);
        o.spots.push([...q, 3]);
      }
    }

    /* ---------- the cathedral that let the sky in ---------- */
    terrace_sanctum(p, o) {
      arena(this, p, o);
    }

    /* ---------- between the islands ---------- */
    bridge(b) {
      if (!this.pal.style && !this.lay.P[b.b].boss) return super.bridge(b);
      const A = this.lay.P[b.a],
        B = this.lay.P[b.b],
        a = Math.atan2(B.x - A.x, B.z - A.z),
        D = Math.hypot(B.x - A.x, B.z - A.z),
        s0 = A.r + 0.15,
        s1 = D - B.r - (B.boss ? 1.7 : 0.15),
        L = s1 - s0,
        mid = (s0 + s1) / 2,
        w = b.w + 0.28,
        S = stonework(this),
        G = new Kit(),
        F = new Floor(0, b.b * 0.21),
        zone = this.zone;
      const up = zone && flight(this.lay, b);
      if (this.night) this.night.span(A, a, w, s0, s1, S);
      if (up) {
        dressed(zone ?? this.glaze, () => this.stairs({ S, G, F, w, s0, s1, L, up, boss: B.boss, zone }));
        const at = (X, Z) => [A.x + X * Math.cos(a) + Z * Math.sin(a), A.z - X * Math.sin(a) + Z * Math.cos(a)];
        dressed(zone ?? this.glaze, () => zone.span?.(this, { S, G, R: this.R, w, s0, s1, at, up }));
      } else
      dressed(zone ?? this.glaze, () => {
        F.fan([[-w, s0 - 0.1], [w, s0 - 0.1], [w, s1 + 0.1], [-w, s1 + 0.1]], 0.015, 0.99);
        for (const s of [-1, 1]) {
          // rail in stretches, with a pier between; the first pier stands clear of the gate
          const n = Math.max(1, Math.round((L - 1) / 2.8));
          for (let i = 0; !this.night && i < n; i++) {
            const z0 = lerp(s0 + 0.5, s1 - 0.3, i / n),
              z1 = lerp(s0 + 0.5, s1 - 0.3, (i + 1) / n);
            balustrade(S, s * w, z0, s * w, z1);
            if (i) pier(S, s * w, z0, 0, 0, B.boss ? 'flame' : zone ? zone.tops[0] : 'ball');
          }
          S.add(box(0.08, 0.02, L), H.gold, { p: [s * (w - 0.42), 0.02, mid] }).add(box(0.04, 0.02, L), H.gold, { p: [s * (w - 0.56), 0.02, mid] });
          // the span: a low arch cut from one slab of wall
          const sh = new T.Shape(),
            f = -1.9;
          sh.moveTo(-L / 2 - 0.5, 0.02);
          sh.lineTo(-L / 2 - 0.5, f - 0.7);
          sh.lineTo(-L / 2 + 0.1, f - 0.7);
          sh.quadraticCurveTo(-L / 2 + 0.6, -0.55, 0, -0.5);
          sh.quadraticCurveTo(L / 2 - 0.6, -0.55, L / 2 - 0.1, f - 0.7);
          sh.lineTo(L / 2 + 0.5, f - 0.7);
          sh.lineTo(L / 2 + 0.5, 0.02);
          const g = new T.ShapeGeometry(sh, 10),
            P = g.attributes.position,
            U = g.attributes.uv;
          for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / 7, (P.getY(i) - f + 0.7) / (0.72 - f));
          S.add(g, H.wall, { p: [s * (w + 0.2), 0, mid], r: [0, (s * Math.PI) / 2, 0], tex: ['ashlar', 1], two: true })
            .add(box(0.24, 0.16, L), H.pale, { p: [s * (w + 0.24), -0.1, mid] })
            .add(box(0.3, 0.62, 0.42), H.pale, { p: [s * (w + 0.22), -0.4, mid] });
        }
        S.add(sheet(1, 8, (u, v) => {
          const t = v * 2 - 1;
          return [(0.5 - u) * 2 * w, -0.5 - t ** 6 * 1.6, mid + (t * L) / 2];
        }), [0x65635f, 0x9d988f], { two: true });
        zone?.span?.(this, { S, G, R: this.R, w, s0, s1, at: (X, Z) => [A.x + X * Math.cos(a) + Z * Math.sin(a), A.z - X * Math.sin(a) + Z * Math.cos(a)] });
        if (B.boss && !zone)
          for (const s of [-1, 1])
            for (let i = 0; i < 3; i++) {
              const X = s * (w - 0.42),
                Z = lerp(s0 + 1.4, s1 - 1, i / 2);
              candles(S, G, X, Z, 4, this.R);
              this.lamps.push([A.x + X * Math.cos(a) + Z * Math.sin(a), 0.7, A.z - X * Math.sin(a) + Z * Math.cos(a), 0.38, 0]);
            }
      });
      placeRails(this, S, A, a);
      const f = F.mesh(this.night?.flags ?? flagMat(!this.rich, this.zone ?? this.glaze)),
        m = new T.Mesh(S.build(), propMat()),
        out = [f, m];
      if (G.n) out.push(new T.Mesh(G.build(), this.glow));
      f.renderOrder = 2;
      for (const q of out) {
        q.position.set(A.x, 0, A.z);
        q.rotation.y = a;
        this.g.add(q);
      }
      m.receiveShadow = m.castShadow = true;
    }

    // a broad flight between two islands. lift.js slopes whatever stands here; so every tread is built leaning the other way, by as much
    stairs({ S, F, w, s0, s1, L, up, boss, zone }) {
      const { s0: u0, s1: u1, rise } = up,
        n = Math.round(rise / 0.17),
        dy = rise / n,
        ds = (u1 - u0) / n,
        cuts = [s0, u0, u1, s1];
      F.fan([[-w, s0 - 0.1], [w, s0 - 0.1], [w, u0], [-w, u0]], 0.015, 0.99);
      F.fan([[-w, u1], [w, u1], [w, s1 + 0.1], [-w, s1 + 0.1]], 0.015, 0.99);
      for (let i = 0; i < n; i++) {
        const z = u0 + i * ds,
          // up to the edge of the next step, which is drawn level with the end of this one
          q = [[-w, z, dy], [w, z, dy], [w, z + ds, 0], [-w, z + ds, 0]].map(([x, z1, y]) => F.point(x, y + 0.012, z1, 0.97));
        F.i.push(q[0], q[2], q[1], q[0], q[3], q[2]);
        S.add(new T.PlaneGeometry(2 * w, dy).rotateY(Math.PI), H.pale, { p: [0, dy / 2 + 0.01, z], tex: ['vein', 0.6] }).add(box(2 * w, 0.045, 0.06), H.pale, { p: [0, dy - 0.01, z - 0.01] });
      }
      for (const s of [-1, 1]) {
        // rail and kerb, broken where the slope begins and ends
        for (let i = 0; i < 3; i++) {
          const [z0, z1] = [cuts[i], cuts[i + 1]],
            k = Math.max(1, Math.round((z1 - z0) / 2.9));
          for (let j = 0; j < k; j++) {
            const e0 = lerp(z0, z1, j / k),
              e1 = lerp(z0, z1, (j + 1) / k);
            if (!this.night && (i || !boss)) balustrade(S, s * w, e0, s * w, e1);
          }
          S.add(box(0.26, 0.2, z1 - z0), H.pale, { p: [s * (w + 0.24), -0.08, (z0 + z1) / 2] }).add(box(0.2, 0.12, z1 - z0), H.gold, { p: [s * (w + 0.22), -0.42, (z0 + z1) / 2] });
        }
        if (!this.night) for (const z of [u0, u1]) pier(S, s * w, z, 0, 0, boss ? 'flame' : zone.tops[0]);
        // the wall under it, open in one tall arch
        const sh = new T.Shape(),
          f = -3.6;
        sh.moveTo(s0 - 0.4, 0.02);
        sh.lineTo(s0 - 0.4, f);
        sh.lineTo(u0 - 0.1, f);
        const c = (u0 + u1) / 2,
          h = (u1 - u0) / 2 + 0.1;
        for (let i = 0; i <= 14; i++) {
          const t = i / 14 * 2 - 1;
          sh.lineTo(c + t * h, f + (3.6 - 0.75) * Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 2.4)));
        }
        sh.lineTo(s1 + 0.4, f);
        sh.lineTo(s1 + 0.4, 0.02);
        sh.lineTo(u1, 0.02);
        sh.lineTo(u0, 0.02);
        const g = new T.ShapeGeometry(sh, 1),
          P = g.attributes.position,
          U = g.attributes.uv;
        for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / 7, (P.getY(i) - f) / 3.7);
        S.add(g, H.wall, { p: [s * (w + 0.2), 0, 0], r: [0, -Math.PI / 2, 0], tex: ['ashlar', 1], two: true });
      }
      S.add(sheet(1, 12, (u, v) => {
        const t = v * 2 - 1;
        return [(0.5 - u) * 2 * w, -0.6 - 2.9 * (1 - Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 2.4))), (s0 + s1) / 2 + (t * L) / 2];
      }), [0x3d3a38, 0x7a756e], { two: true });
    }

    // the glow round candles, and what rises from censers
    haze() {
      if (this.halos.length) this.g.add(halos(this.halos, this.time));
      if (this.smokes.length) this.g.add(smokes(this.smokes, this.time));
    }

    /* ---------- fire ---------- */
    fires() {
      if (this.flames?.length) this.g.add(flames(this.flames, this.time));
      if (this.wicks?.length) this.g.add(wicks(this.wicks, this.time));
    }
  };
export { GW };
const pick3 = (pal) => [pal.leaf[1], pal.leaf[0], 0xdad5cc];

/* ---------- far away ---------- */
// what is left of a tower or a cloister on a rock nobody goes to; plain Geo, stands about 9 high
export function folly(S, R, [st, cap, trim] = [[0x4f4e52, 0xaca79e], 0xa5a097, 0xb4afa6]) {
  const tall = R() < 0.6,
    arch = (x, z, w, h, ry) => {
      const c = Math.cos(ry),
        s = Math.sin(ry);
      for (const q of [-1, 1]) S.add(box(w * 0.2, h, 0.7), st, { p: [x + (c * q * w) / 2, h / 2, z - (s * q * w) / 2], r: [0, ry, 0] });
      S.add(new T.TorusGeometry(w * 0.5, w * 0.11, 4, 8, Math.PI), cap, { p: [x, h, z], r: [0, ry, 0], s: [1, 1.15, 2.2] });
    };
  S.add(box(6.4, 0.5, 5.4), cap, { p: [0, 0.1, 0] });
  if (tall) {
    for (let j = 0; j < 2; j++) {
      const y = j * 4.1,
        w = 3.4 - j * 0.3;
      for (const a of [-1, 1])
        for (const b of [-1, 1]) S.add(box(0.8, j && a > 0 && b > 0 ? 1.8 : 3.7, 0.8), st, { p: [(a * w) / 2, y + (j && a > 0 && b > 0 ? 0.9 : 1.85), (b * w) / 2] });
      for (const b of [-1, 1])
        if (!j || b < 0) S.add(new T.TorusGeometry(w * 0.36, 0.34, 4, 8, Math.PI), cap, { p: [0, y + 2.4, (b * w) / 2], s: [1, 1.2, 1.6] });
      if (!j) S.add(box(w + 1.3, 0.4, w + 1.3), trim, { p: [0, y + 3.9, 0] });
    }
    S.add(box(2.6, 0.5, 0.9), trim, { p: [-0.6, 7.9, -1.6], r: [0, 0, 0.06] });
    arch(-4.6, 0.6, 2.4, 2.4, 0.4);
  } else {
    for (let i = 0; i < 3; i++) arch((i - 1) * 3, 0, 2.5, 3.6 - (i % 2) * 0.3, 0);
    S.add(box(6.4, 0.6, 0.9), trim, { p: [-1.4, 5.4, 0], r: [0, 0, -0.02] });
    S.add(box(0.9, 7.4, 0.9), st, { p: [4.6, 3.7, 0.2], r: [0, 0, 0.03] });
  }
  for (let i = 0; i < 5; i++) S.add(box(R(0.5, 1.2), R(0.4, 0.9), R(0.5, 1.1)), cap, { p: [R(-3.6, 3.6), 0.4, R(1.6, 3)], r: [R(0.4), R(3), R(0.4)] });
}
