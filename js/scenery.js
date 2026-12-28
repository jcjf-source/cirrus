// What stands on the islands: plazas, gates, trees, bridges.
import { T, pbr, Geo, TAU, rng, lerp, sph, ico, cyl, cone, box, tor } from './gfx.js';
import { weeper } from './weeper.js';
import { avenueWidth } from './footprint.js';
import { raiseStands, stand, standHere } from './stands.js';
import {
  Kit,
  C,
  propMat,
  wind,
  hero,
  place,
  roof,
  beam,
  bracket,
  post,
  silkLantern,
  lantern,
  column,
  fallen,
  rock,
  rimWall,
  ribbons,
  ribbon,
  bowl,
  candles,
  bench,
  well,
  saint,
  angel,
  statue,
  blossom,
  elder,
  shrub,
} from './props.js';

/* ---------- plazas ---------- */
// Inlaid stone. There are only three designs, so each is painted once and kept: a fresh canvas for every plaza
// used to leave some twenty megabytes behind on each island.
const floors = {};
function floorMat(kind) {
  if (floors[kind]) return floors[kind];
  const S = 1024,
    c = document.createElement('canvas'),
    x = c.getContext('2d', { willReadFrequently: true }),
    H = S / 2,
    boss = kind === 'boss',
    ruin = kind === 'ruins',
    R = rng(31),
    bands = boss ? 9 : 5;
  c.width = c.height = S;
  x.translate(H, H);
  const tones = boss ? ['#d9d0ee', '#e6dff5', '#cdc3e6', '#f0eafa'] : ['#b9aede', '#c8bee8', '#ab9ed6', '#d3caee'],
    disc = (r, col) => {
      x.beginPath();
      x.arc(0, 0, r * H, 0, TAU);
      x.fillStyle = col;
      x.fill();
    },
    ring = (r, w, col) => {
      x.beginPath();
      x.arc(0, 0, r * H, 0, TAU);
      x.lineWidth = w;
      x.strokeStyle = col;
      x.stroke();
    },
    inlay = (r, w) => {
      ring(r, w + 5, '#7d6cb4');
      ring(r, w, '#d9a552');
      ring(r - w / 5 / H, w * 0.4, '#ffe9b0');
    },
    // a pointed petal or ray from r0 to r1, folded down the middle so it catches light on one side
    blade = (n, off, r0, r1, w, light, dark) => {
      for (let i = 0; i < n; i++) {
        x.save();
        x.rotate(((i + off) / n) * TAU);
        for (const s of [-1, 1]) {
          x.beginPath();
          x.moveTo(0, -r0 * H);
          x.quadraticCurveTo(s * w, -lerp(r0, r1, 0.4) * H, 0, -r1 * H);
          x.closePath();
          x.fillStyle = s < 0 ? light : dark;
          x.fill();
        }
        x.restore();
      }
    };
  if (boss) disc(0.99, '#9f91cc');
  for (let b = bands - 1; b >= 0; b--) {
    const r0 = (b / bands) * H,
      r1 = ((b + 1) / bands) * H,
      n = b ? 6 + b * 6 : 1;
    for (let i = 0; i < n; i++) {
      if (!boss && b >= bands - 2 && R() < (b === bands - 1 ? 0.5 : 0.16)) continue;
      const a0 = ((i + (b % 2) * 0.5) / n) * TAU,
        a1 = a0 + TAU / n,
        slab = (inset) => {
          x.beginPath();
          x.arc(0, 0, r1 - 2 - inset, a0 + (2.5 + inset) / r1, a1 - (2.5 + inset) / r1);
          x.arc(0, 0, r0 + 2 + inset, a1 - (2.5 + inset) / (r0 + 6), a0 + (2.5 + inset) / (r0 + 6), true);
          x.closePath();
        };
      slab(0);
      x.fillStyle = '#8579b8';
      x.fill();
      x.save();
      x.translate(0, -2);
      x.fillStyle = R.pick(tones);
      x.fill();
      slab(5);
      x.strokeStyle = 'rgba(255,255,255,.4)';
      x.lineWidth = 3;
      x.stroke();
      // wear: a cloudier patch, and now and then a crack
      x.clip();
      const am = (a0 + a1) / 2 + R(-0.1, 0.1),
        rm = lerp(r0, r1, R(0.2, 0.8));
      x.beginPath();
      x.ellipse(Math.cos(am) * rm, Math.sin(am) * rm, R(14, 46), R(10, 30), R(3), 0, TAU);
      x.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.22)' : 'rgba(110,90,170,.14)';
      x.fill();
      if (b && R() < (ruin ? 0.4 : 0.14)) {
        let X = Math.cos(am) * r0,
          Y = Math.sin(am) * r0;
        x.beginPath();
        x.moveTo(X, Y);
        for (let k = 1; k <= 5; k++) {
          const q = r0 + ((r1 - r0) * k) / 5,
            e = am + R(-0.05, 0.05);
          x.lineTo((X = Math.cos(e) * q), (Y = Math.sin(e) * q));
        }
        x.strokeStyle = 'rgba(84,66,140,.75)';
        x.lineWidth = 2.5;
        x.stroke();
      }
      x.restore();
    }
  }
  if (boss) {
    // a rose window laid flat, to be stood on
    inlay(0.965, 14);
    disc(0.6, '#cabfe6');
    blade(24, 0, 0.18, 0.585, 34, '#f7c0cc', '#e597ab');
    blade(12, 0.5, 0.17, 0.56, 46, '#fff0c4', '#e9bd66');
    blade(12, 0, 0.16, 0.43, 40, '#c5b6f0', '#9c88d8');
    disc(0.6, 'rgba(232,224,248,.4)'); // washed back, so warnings on the floor stay the loudest thing on it
    inlay(0.6, 13);
    for (let i = 0; i < 24; i++) {
      x.save();
      x.rotate(((i + 0.5) / 24) * TAU);
      x.translate(0, -0.715 * H);
      x.beginPath();
      x.arc(0, 0, 17, 0, TAU);
      x.fillStyle = '#d9a552';
      x.fill();
      x.beginPath();
      x.arc(0, 0, 12, 0, TAU);
      x.fillStyle = i % 2 ? '#f2a3b4' : '#a9d8f2';
      x.fill();
      x.restore();
    }
    inlay(0.83, 7);
    disc(0.185, '#d9a552');
    disc(0.17, '#fff3cf');
    blade(16, 0, 0.03, 0.16, 12, '#ffe09a', '#f0bd62');
    disc(0.05, '#fffaf0');
  } else if (ruin) {
    // the names go round and round
    ring(0.5, 40, '#efe9fb');
    x.fillStyle = '#7d6cb0';
    for (let i = 0; i < 132; i++) {
      x.save();
      x.rotate((i / 132) * TAU);
      x.translate(0, -0.5 * H);
      x.fillRect(-4, -14, 7, 2.5);
      x.fillRect(i % 2 ? -4 : 1, -14, 2.5, 11);
      x.fillRect(5, -15, 2.5, 14);
      x.fillRect(-4, 3, 10, 2.5);
      x.fillRect(-4, 3, 2.5, 10);
      x.fillRect(4, 3, 2.5, 10);
      x.restore();
    }
    ring(0.54, 4, '#8f7fc8');
    ring(0.46, 4, '#8f7fc8');
    blade(8, 0.5, 0.09, 0.32, 30, '#b9a9ec', '#9382cf');
    blade(8, 0, 0.09, 0.42, 34, '#ded2ff', '#7f6dc6');
    disc(0.1, '#7f6dc6');
    disc(0.085, '#f2ecff');
  } else {
    // the moon in all its moods, round a compass that points at the ship
    inlay(0.62, 7);
    for (let i = 0; i < 8; i++) {
      x.save();
      x.rotate((i / 8) * TAU);
      x.translate(0, -0.52 * H);
      x.beginPath();
      x.arc(0, 0, 25, 0, TAU);
      x.fillStyle = '#4b3a94';
      x.fill();
      x.beginPath();
      x.arc(0, 0, 19, 0, TAU);
      x.fillStyle = '#fff1c8';
      x.fill();
      if (i) {
        x.beginPath();
        x.arc((i - 4) * 9.5 + (i === 4 ? 0 : Math.sign(i - 4) * 3), 0, 20, 0, TAU);
        x.fillStyle = '#4b3a94';
        x.fill();
      }
      x.restore();
    }
    blade(8, 0.5, 0.09, 0.27, 26, '#b9a9ec', '#9382cf');
    blade(4, 0, 0.09, 0.4, 38, '#8f7be0', '#5b46b4');
    blade(1, 0.25, 0.09, 0.43, 38, '#ffe9b0', '#d9a552');
    disc(0.1, '#d9a552');
    disc(0.085, '#f2ecff');
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return (floors[kind] = pbr({ map: t, transparent: true, depthWrite: false, vertexColors: false }));
}

/* ---------- on the islands ---------- */
export const Scenery = (Base) =>
  class extends Base {
    floor(p, R) {
      const kind = p.boss ? 'boss' : p.kind === 'dock' ? 'dock' : 'ruins',
        rad = p.r * { boss: 0.97, dock: 0.66, ruins: 0.74 }[kind],
        m = new T.Mesh(new T.CircleGeometry(rad, 64).rotateX(-Math.PI / 2), floorMat(kind));
      p.floorRadius = rad;
      m.position.set(p.x, 0.025, p.z);
      if (kind === 'ruins') m.rotation.y = R(TAU); // so that no two look alike
      m.receiveShadow = true;
      m.renderOrder = -1;
      this.g.add(m);
    }
    onRoad(roads, x, z, w) {
      return roads.some((d) => {
        const t = x * d[0] + z * d[1];
        return t > -1 && Math.abs(x * d[1] - z * d[0]) < Math.max(w, avenueWidth(d, t) + 0.75);
      });
    }
    dress(p, idx, edge, roads) {
      const R = this.R,
        S = new Kit(),
        G = new Kit(),
        pal = this.pal,
        solid = (x, z, r, shade = r * 1.5 + 0.5) => {
          this.solids.push({ x: p.x + x, z: p.z + z, r });
          if (shade) this.ao(p.x + x, p.z + z, shade);
        };
      if (!idx)
        this.anim.push((t) => {
          wind.value = t;
          if (this.push) hero.value.copy(this.push.value);
        });
      const spots = [];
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
      };
      // the angle nearest to `want` that keeps `room` radians from every road; north is PI, away from the camera
      const niche = (want, room) => {
        for (let k = 0; k < 40; k++) {
          const a = want + Math.ceil(k / 2) * 0.12 * (k % 2 ? 1 : -1);
          if (roads.every((d) => Math.cos(a - Math.atan2(d[0], d[1])) < Math.cos(room))) return a;
        }
        return want;
      };
      const rim = (a, d) => [Math.sin(a) * d, Math.cos(a) * d];
      const claim = (a, d, r) => {
        const q = rim(a, d);
        spots.push([q[0], q[1], r]);
        return q;
      };
      // walls run along the rim wherever there is no road, never on the camera's side
      const walls = (from, to, h) => {
        let start = null;
        const step = 0.1;
        for (let a = from; a <= to + 1e-6; a += step) {
          const ok = a + step <= to && roads.every((d) => Math.cos(a - Math.atan2(d[0], d[1])) < Math.cos(3.3 / p.r));
          if (ok && start === null) start = a;
          if (!ok && start !== null) {
            if (a - start > 0.35) rimWall(S, p.r + 0.12, start, a, h);
            start = null;
          }
        }
      };
      // a gate where each bridge leaves the island, dressed for the place it stands in
      this.lay.B.filter((b) => b.a === idx).forEach((b) => {
        const o = this.lay.P[b.b],
          a = Math.atan2(o.x - p.x, o.z - p.z),
          d = p.r - 0.9,
          x = Math.sin(a) * d,
          z = Math.cos(a) * d,
          g = new Kit(),
          l = new Kit();
        (o.boss ? grandGate : o.kind === 'vault' ? nightGate : p.kind === 'ruins' ? archGate : p.kind === 'meadow' ? arrowGate : tileGate)(g, l, R);
        S.put(g, place(x, 0, z, a));
        G.put(l, place(x, 0, z, a));
        for (const s of [-1, 1]) solid(x + Math.cos(a) * 2.35 * s, z - Math.sin(a) * 2.35 * s, 0.4);
        spots.push([x, z, 3.4]);
      });
      this[p.boss ? 'sanctum' : p.kind](p, { S, G, R, pal, solid, free, niche, rim, claim, walls, roads, spots });
      // lanterns along the rim
      for (let i = 0; i < (p.boss || p.kind === 'vault' ? 0 : 5); i++) {
        const q = free(p.r - 0.9, p.r - 0.3, 4, 2.6);
        if (q) {
          lantern(S, G, q[0], q[1], R(TAU), R(0.95, 1.15));
          solid(q[0], q[1], 0.25);
        }
      }
      // shrubs on the edge break up the outline
      for (let i = 0; i < (p.kind === 'dock' ? 6 : p.boss ? 0 : 11); i++) {
        const a = R(TAU),
          d = edge(a) - 0.3,
          x = Math.sin(a) * d,
          z = Math.cos(a) * d;
        if (this.onRoad(roads, x, z, 2.6) || (p.kind === 'dock' && x > 5)) continue;
        shrub(S, R, x, z, R(0.55, 1), pal.grass[0], R() < 0.3 ? pal.leaf[1] : pal.grass[1]);
      }
      const m = new T.Mesh(S.build(), propMat());
      m.position.set(p.x, 0, p.z);
      m.castShadow = m.receiveShadow = true;
      this.g.add(m);
      raiseStands(S, m, this.g);
      if (G.n) {
        const n = new T.Mesh(G.build(), this.glow);
        n.position.copy(m.position);
        this.g.add(n);
      }
      if (!p.boss && p.kind !== 'vault') this.waterfall(p, edge, roads);
    }

    /* ---------- the Halcyon Steps: a harbour with one great lamp ---------- */
    dock(p, { S, G, R, pal, solid, free, niche, claim, walls }) {
      const z0 = -0.6;
      for (let i = 0; i < 6; i++)
        S.add(box(0.56, 0.13, 2.3 + (i % 2) * 0.12), C.wood, {
          p: [p.r + 0.3 + i * 0.62, 0.05 + R(-0.015, 0.015), z0],
          r: [0, R(-0.02, 0.02), 0],
          tex: ['plank', 0.3],
        });
      for (const s of [-1, 1]) {
        S.add(box(3.9, 0.12, 0.14), C.night, { p: [p.r + 1.9, 0, z0 + s * 0.95] });
        for (const x of [0.2, 3.5]) {
          S.add(cyl(0.11, 0.14, 2.6, 8), C.red, { p: [p.r + x, 0.0, z0 + s * 1.16] })
            .add(cyl(0.15, 0.15, 0.1, 8), C.gold, { p: [p.r + x, 1.02, z0 + s * 1.16] })
            .add(cone(0.15, 0.2, 8), C.gold, { p: [p.r + x, 1.38, z0 + s * 1.16] });
          G.add(cyl(0.1, 0.1, 0.18, 6, true), 0xffd890, { p: [p.r + x, 1.2, z0 + s * 1.16] });
        }
        S.add(tor(0.2, 0.05, 10), [0xb48a58, 0xe6c795], { p: [p.r + 3.5, 0.62, z0 + s * 1.16], r: [Math.PI / 2, 0, 0] });
      }
      // a landing stone at the edge, where the title finds you waiting
      S.add(cyl(1.15, 0.8, 0.6, 8), C.pale, { p: [p.r - 0.2, -0.2, 4.1], tex: ['block', 2] });
      // the lamp that guided the lost
      const a = niche(Math.PI + 0.75, 0.62),
        [x, z] = claim(a, p.r - 0.9, 3.2),
        L = new Kit(),
        l = new Kit();
      L.add(cyl(1.35, 1.55, 0.3, 8), C.stone, { p: [0, 0.12, 0], tex: ['block', 3] })
        .add(cyl(1.0, 1.15, 0.3, 8), C.pale, { p: [0, 0.4, 0] })
        .add(cyl(0.4, 0.62, 2.5, 8, true), C.marble, { p: [0, 1.8, 0], tex: ['block', 1.5] })
        .add(cyl(0.95, 0.42, 0.42, 8), C.marble, { p: [0, 3.2, 0] })
        .add(cyl(1.02, 1.02, 0.12, 8), C.gold, { p: [0, 3.45, 0] });
      for (let i = 0; i < 4; i++) {
        const b = (i / 4) * TAU + Math.PI / 4;
        L.add(cyl(0.08, 0.09, 1.1, 6, true), C.red, { p: [Math.sin(b) * 0.84, 4.05, Math.cos(b) * 0.84] });
        bracket(L, Math.sin(b) * 0.72, 4.4, Math.cos(b) * 0.72, 0.6);
      }
      roof(L, 3.3, 3.3, 4.62, { rise: 1.15, gable: 0, ridge: 0.5, lift: 0.5, ends: false, nu: 6, nv: 3 });
      L.add(cyl(0.16, 0.24, 0.3, 8), C.gold, { p: [0, 5.95, 0] })
        .add(sph(0.2, 8), C.gold, { p: [0, 6.2, 0] })
        .add(cone(0.09, 0.6, 6), C.gold, { p: [0, 6.6, 0] });
      l.add(sph(0.52, 12), [0xffb860, 0xfff0c0], { p: [0, 4.05, 0], s: [1, 1.05, 1] });
      bowl(L, l, 0, 0.55, 1.05, 1);
      S.put(L, place(x, 0, z, a + Math.PI));
      G.put(l, place(x, 0, z, a + Math.PI));
      solid(x, z, 1.35);
      walls(2.4, 5.1, 0.75);
      // sotdae: wooden birds on poles, all watching the one spot the ships come in
      for (let i = 0; i < 3; i++) {
        const b = 1.98 + i * 0.13,
          X = Math.sin(b) * (p.r + 0.1),
          Z = Math.cos(b) * (p.r + 0.1),
          h = 2.6 + (i % 2) * 0.7;
        S.add(cyl(0.035, 0.055, h, 5), C.wood, { p: [X, h / 2, Z] })
          .add(sph(0.16, 7), C.wood, { p: [X, h + 0.06, Z], s: [0.7, 0.7, 1.7], r: [0, 1.3, 0] })
          .add(cone(0.055, 0.26, 5), C.gold, { p: [X + 0.32, h + 0.18, Z - 0.03], r: [0, 0, -1.6] })
          .add(sph(0.08, 6), C.wood, { p: [X + 0.2, h + 0.17, Z] });
        ribbon(S, X, h - 0.05, Z, R(3), 0.7, i % 2 ? 0xe2506a : 0xf2b23e);
      }
      // cargo
      for (let i = 0; i < 3; i++) {
        const q = free(5.2, p.r - 1, 3.4);
        if (!q) continue;
        const g = new Kit();
        crate(g, 0, 0, 0, 0.9);
        if (i < 2) crate(g, 0.1, 0.9, 0.04, 0.58, 0.5);
        g.add(cyl(0.27, 0.23, 0.36, 9), C.wood, { p: [0.75, 0.52, 0.35], tex: ['plank', 1] })
          .add(cyl(0.23, 0.27, 0.34, 9, true), C.wood, { p: [0.75, 0.17, 0.35], tex: ['plank', 1] })
          .add(cyl(0.285, 0.285, 0.06, 9, true), C.gold, { p: [0.75, 0.34, 0.35] });
        S.put(g, place(q[0], 0, q[1], R(TAU)));
        solid(q[0], q[1], 0.75);
      }
      const q = free(5.5, p.r - 0.8, 3);
      if (q) {
        blossom(S, R, q[0], q[1], pal.leaf, 1);
        solid(q[0], q[1], 0.45, 1.6);
      }
    }

    /* ---------- the Petting Lawn: the hart they came to touch ---------- */
    meadow(p, { S, G, R, pal, solid, free, niche, claim, walls }) {
      const a = niche(Math.PI - 0.6, 0.55),
        [x, z] = claim(a, p.r - 1.9, 5),
        face = southward(a, 0.6),
        L = new Kit(),
        l = new Kit();
      L.add(box(3.0, 0.34, 4.6), C.stone, { p: [0, 0.12, 0], tex: ['block', 1] })
        .add(box(2.5, 0.75, 4.0), C.pale, { p: [0, 0.6, 0], tex: [C.names, 1] })
        .add(box(2.7, 0.16, 4.2), C.marble, { p: [0, 1.03, 0] });
      statue(L, 'hart', place(0, 1.08, -0.2, 0, 1.5));
      if (!standHere('hart')) l.add(tor(0.5, 0.035, 22), 0xffd884, { p: [0, 3.65, 0.85], r: [0.2, 0, 0] });
      // the shoes, in pairs, smallest first
      for (let i = 0; i < 9; i++)
        for (const s of [-1, 1])
          L.add(ico(0.1, 0), [0xe2506a, 0xf2b23e, 0x4a6fd0, 0x3fae9a][i % 4], {
            p: [(i - 4) * 0.33 + s * 0.075, 0.36, 2.12 + (i % 2) * 0.05],
            s: [0.62, 0.6, 1.25].map((v) => v * (0.75 + i * 0.05)),
          });
      for (const s of [-1, 1]) bowl(L, l, s * 1.15, 1.1, 1.75, 0.95, true);
      S.put(L, place(x, 0, z, face));
      G.put(l, place(x, 0, z, face));
      for (const d of [-1, -0.05, 0.9]) solid(x + Math.sin(face) * d, z + Math.cos(face) * d, 1.45);
      walls(2.1, 4.9, 0.7);
      for (let i = 0; i < 2; i++) {
        const q = free(p.r * 0.55, p.r - 1.4, 4);
        if (!q) continue;
        const b = Math.atan2(x - q[0], z - q[1]);
        bench(S, q[0], q[1], b);
        for (const s of [-0.5, 0.5]) solid(q[0] + Math.cos(b) * s, q[1] - Math.sin(b) * s, 0.4, 0.9);
      }
      const w = free(p.r * 0.55, p.r - 1.8, 4);
      if (w) {
        well(S, G, w[0], w[1], R(-0.4, 0.4));
        solid(w[0], w[1], 1.05);
      }
      this.orchard(p, 4, { S, R, pal, solid, free });
      this.stones(p, 3, { S, R, pal, solid, free });
    }
    orchard(p, n, { S, R, pal, solid, free }) {
      for (let i = 0; i < n; i++) {
        const q = free(p.r * 0.5, p.r - 0.7, 4),
          s = R(0.9, 1.3);
        if (!q) continue;
        blossom(S, R, q[0], q[1], pal.leaf, s);
        solid(q[0], q[1], 0.45, 1.7 * s);
      }
    }
    stones(p, n, { S, R, pal, solid, free }) {
      for (let i = 0; i < n; i++) {
        const q = free(4, p.r - 1, 3);
        if (!q) continue;
        const s = R(0.55, 1.05);
        rock(S, q[0], s * 0.32, q[1], s, R(TAU), new T.Color(pal.rock[1]).lerp(new T.Color(0xffffff), 0.5).getHex());
        solid(q[0], q[1], s * 0.95);
      }
    }

    /* ---------- the Hall of Thank-Yous: what fell off the biggest of them ---------- */
    ruins(p, { S, G, R, solid, free, niche, claim, rim, roads }) {
      const a = niche(Math.PI + 0.62, 0.6),
        [x, z] = claim(a, p.r - 2.1, 5.2);
      this.g.add(weeper(p.x + x, p.z + z, southward(a, 0.35)));
      solid(x, z, 2.15, 3.4);
      for (let i = 0; i < 16; i++) R(); // boulders lay here until she brought her own; the dice go on as before
      candles(S, G, x + Math.sin(a + Math.PI) * 2.7, z + Math.cos(a + Math.PI) * 2.7, 7, R);
      // two stretches of colonnade along the rim, still carrying their lintels, and the wall of names between
      const n = 16,
        clear = (b) => roads.every((d) => Math.cos(b - Math.atan2(d[0], d[1])) < Math.cos(3.6 / p.r)) && Math.cos(b - a) < Math.cos(0.42);
      let prev = null;
      for (let i = 0; i <= n; i++) {
        const b = Math.PI + (i / n - 0.5) * 3.9;
        if (!clear(b)) {
          prev = null;
          continue;
        }
        const [X, Z] = rim(b, p.r - 0.35),
          gone = R() < 0.3,
          h = gone ? R(1.3, 2.8) : 4.3,
          top = column(S, X, Z, h, { broken: gone, ry: b, glow: null, s: 0.92 });
        solid(X, Z, 0.55);
        claim(b, p.r - 0.35, 2.2);
        if (!gone && prev) {
          const mx = (X + prev[0]) / 2,
            mz = (Z + prev[1]) / 2,
            w = Math.hypot(X - prev[0], Z - prev[1]),
            r = Math.atan2(X - prev[0], Z - prev[1]) - Math.PI / 2;
          S.add(box(w + 0.7, 0.42, 0.62), C.marble, { p: [mx, top + 0.19, mz], r: [0, r, 0], tex: [C.names, w / 4] }).add(
            box(w + 0.8, 0.13, 0.86),
            C.pale,
            { p: [mx, top + 0.46, mz], r: [0, r, 0] },
          );
          if (R() < 0.6) ribbons(S, [prev[0], top - 0.4, prev[1]], [X, top - 0.4, Z], 5, R, { sag: 0.45, len: 0.8 });
        }
        prev = gone ? null : [X, Z];
      }
      for (let i = 0; i < 5; i++) {
        const q = free(p.r * 0.45, p.r - 2, 3.8);
        if (!q) continue;
        if (i % 2) {
          fallen(S, q[0], q[1], R(TAU), 1.05);
          solid(q[0], q[1], 0.7);
        } else {
          column(S, q[0], q[1], R(1.2, 2.6), { broken: true, ry: R(TAU) });
          solid(q[0], q[1], 0.62);
        }
      }
      const q = free(p.r * 0.6, p.r - 1.5, 4);
      if (q) {
        saint(S, G, q[0], q[1], Math.atan2(-q[0], -q[1]));
        solid(q[0], q[1], 0.95);
      }
    }

    /* ---------- the Quiet Orchard: the oldest tree, and what it was fed ---------- */
    grove(p, { S, G, R, pal, solid, free, niche, claim, walls, roads }) {
      const a = niche(Math.PI - 0.55, 0.55),
        [x, z] = claim(a, p.r - 1.6, 5.6),
        here = standHere('elder');
      elder(S, G, R, x, z, a + Math.PI, 1.12, pal.leaf, here);
      if (here) {
        const t = stand('elder');
        t.position.set(p.x + x, 0, p.z + z);
        t.rotation.y = a + Math.PI;
        t.scale.setScalar(1.12);
        this.g.add(t);
      }
      solid(x, z, here ? 1.75 : 1.15, 4.6);
      // cords of prayers run from it to two posts
      for (const s of [-1, 1]) {
        const b = a + (s * 4.1) / p.r,
          X = Math.sin(b) * (p.r - 0.5),
          Z = Math.cos(b) * (p.r - 0.5);
        if (this.onRoad(roads, X, Z, 2.9)) continue;
        post(S, X, Z, 2.5, 0.12);
        solid(X, Z, 0.25, 0.7);
        ribbons(S, [x + Math.cos(a) * s * 0.55, 2.3, z - Math.sin(a) * s * 0.55], [X, 2.35, Z], 8, R, { sag: 0.45, len: 0.75 });
      }
      const out = here ? 2.2 : 1.75; // clear of its steps
      for (const s of [-0.8, 0, 0.8]) bowl(S, G, x - Math.sin(a) * out + Math.cos(a) * s, 0.02, z - Math.cos(a) * out - Math.sin(a) * s, 0.9, !s);
      if (!here) candles(S, G, x - Math.sin(a) * 1.5 + Math.cos(a) * 1.5, z - Math.cos(a) * 1.5 - Math.sin(a) * 1.5, 6, R);
      walls(2.0, 4.6, 0.6);
      this.orchard(p, 7, { S, R, pal, solid, free });
      const q = free(p.r * 0.6, p.r - 1.6, 3.6);
      if (q) {
        saint(S, G, q[0], q[1], Math.atan2(-q[0], -q[1]), 0.85);
        solid(q[0], q[1], 0.85);
      }
      this.stones(p, 2, { S, R, pal, solid, free });
    }

    /* ---------- the vault: a treasury that is not even locked ---------- */
    vault(p, { S, G, R, solid, niche, claim, walls, rim, roads }) {
      const a = niche(Math.PI, 0.6),
        [x, z] = claim(a, p.r - 0.7, 3),
        L = new Kit(),
        l = new Kit(),
        roofs = { col: [0x2a2058, 0x5a48ac], trim: C.gold };
      L.add(box(4.6, 0.34, 3.4), C.stone, { p: [0, 0.12, 0], tex: ['block', 1.4] }).add(box(4.0, 0.3, 2.8), C.pale, {
        p: [0, 0.42, 0],
        tex: ['block', 1.2],
      });
      for (const X of [-1.6, 1.6]) for (const Z of [-1, 1]) post(L, X, Z, 3.1, 0.17, C.night);
      for (const Z of [-1, 1]) beam(L, 3.7, 0.3, 0.2, 0, 2.95, Z);
      for (const X of [-1.6, 1.6]) beam(L, 2.4, 0.3, 0.2, X, 2.95, 0, Math.PI / 2);
      for (const X of [-1.6, -0.53, 0.53, 1.6]) bracket(L, X, 3.1, 1.02, 0.75);
      roof(L, 5.6, 4.2, 3.35, { rise: 1.1, lift: 0.5, gable: 0.3, ends: false, ...roofs });
      L.add(box(2.3, 0.9, 1.3), C.red, { p: [0, 4.55, 0], tex: ['lat', 0.6] });
      roof(L, 3.7, 2.7, 4.9, { rise: 0.95, lift: 0.4, ...roofs });
      L.add(sph(0.2, 8), C.gold, { p: [0, 5.98, 0] });
      // the back wall is a moon with its own light, and the floor is what people gave up
      L.add(tor(1.1, 0.13, 26), C.gold, { p: [0, 1.75, -0.95] });
      l.add(new T.CircleGeometry(1.02, 24), [0xff9f6a, 0xfff0c4], { p: [0, 1.75, -0.98] });
      heap(L, R, 0, 0.55, 0.1, 1.15);
      heap(L, R, -1.75, 0.0, 1.95, 0.55);
      heap(L, R, 1.8, 0.0, 1.9, 0.48);
      S.put(L, place(x, 0, z, a + Math.PI));
      G.put(l, place(x, 0, z, a + Math.PI));
      for (const s of [-1.3, 0, 1.3]) solid(x + Math.cos(a) * s, z - Math.sin(a) * s, 1.55, 2.4);
      // the pair that decides who is honest
      for (const s of [-1, 1]) {
        const b = a + s * 0.62,
          q = claim(b, p.r - 1.35, 2.4),
          g = new Kit();
        if (this.onRoad(roads, q[0], q[1], 2.4)) continue;
        g.add(box(1.25, 0.5, 1.5), C.pale, { p: [0, 0.22, 0], tex: [C.names, 0.5] }).add(box(1.4, 0.14, 1.65), C.gold, { p: [0, 0.52, 0] });
        statue(g, 'haetae', place(0, 0.58, 0, 0, [s * 1.12, 1.12, 1.12]));
        S.put(g, place(q[0], 0, q[1], b + Math.PI + s * 0.35));
        solid(q[0], q[1], 0.95);
        // nobody gets wedged in the corner behind it
        const c = rim(a + s * 0.45, p.r - 0.8);
        solid(c[0], c[1], 0.6, 0);
      }
      walls(1.2, 5.1, 0.85);
      for (let i = 0; i < 6; i++) {
        const b = a + Math.PI + (i - 2.5) * 0.66,
          q = rim(b, p.r - 0.35);
        if (this.onRoad(roads, q[0], q[1], 2.4)) continue;
        // braziers on the near side, low enough to see over
        S.add(cyl(0.42, 0.5, 0.2, 8), C.stone, { p: [q[0], 0.1, q[1]] })
          .add(cyl(0.12, 0.2, 0.7, 8, true), C.night, { p: [q[0], 0.5, q[1]] })
          .add(cyl(0.42, 0.16, 0.32, 8), C.gold, { p: [q[0], 0.98, q[1]] });
        G.add(cone(0.3, 0.75, 6), [0xff9a4a, 0xfff0b8], { p: [q[0], 1.42, q[1]] });
        solid(q[0], q[1], 0.42);
      }
      // paved in rings, so nothing grows where the money is
      for (let i = 0; i < 4; i++)
        S.add(paving(0.7 + i * 1.15, 1.87 + i * 1.15, 14 + i * 8), [0xcfc5ec, 0xb4a7de], { p: [0, 0.02, 0], tex: ['block', 1 + i] });
      for (const r of [0.62, 5.3]) S.add(paving(r - 0.09, r + 0.09, 36), 0xe8bd6c, { p: [0, 0.03, 0] });
      S.add(new T.CircleGeometry(0.55, 16).rotateX(-Math.PI / 2), 0xf2ecff, { p: [0, 0.03, 0] });
    }

    /* ---------- the sanctum: a cathedral that let the sky in ---------- */
    sanctum(p, { S, G, R, roads }) {
      const D = p.r + 1.0,
        N = 18,
        cols = [],
        north = (a) => Math.abs(((a - Math.PI + TAU * 1.5) % TAU) - Math.PI);
      for (let i = 0; i < N; i++) {
        const a = ((i + 0.5) / N) * TAU,
          x = Math.sin(a) * D,
          z = Math.cos(a) * D,
          k = north(a);
        if (this.onRoad(roads, x, z, 3.1) || k < 0.3) continue;
        S.add(cyl(0.95, 0.25, 2.2, 8, true), [0x6f669c, 0xc9c0e4], { p: [x, -1.25, z] });
        // tall behind the altar, stumps on the side you look from
        const tall = k < 1.45,
          h = k < 0.9 ? 8.4 : 7;
        const top = tall ? column(S, x, z, h, { ry: a, s: 1.12 }) : column(S, x, z, 1.5 + R(0.5), { broken: true, ry: a, s: 1.1 });
        cols.push(tall ? { a, x, z, top } : null);
        if (!tall) candles(S, G, x * 0.965, z * 0.965, 6, R);
        else {
          // banners: a sun with its eyes shut
          const g = new Kit(),
            b = new T.PlaneGeometry(1.05, 3.6, 2, 6).translate(0, -1.8, 0),
            P = b.attributes.position;
          for (let j = 0; j < P.count; j++) if (P.getY(j) < -3.5 && Math.abs(P.getX(j)) < 0.1) P.setY(j, -4.1);
          g.add(b, C.banner, { two: true, sway: (t) => (1 - t) * 0.5 });
          g.add(new T.CircleGeometry(0.3, 12), 0xffd98a, { p: [0, -1.2, 0.03], sway: 0.33 });
          for (let j = 0; j < 8; j++)
            g.add(new T.CircleGeometry(0.07, 3), 0xffd98a, {
              p: [Math.sin((j / 8) * TAU) * 0.42, -1.2 + Math.cos((j / 8) * TAU) * 0.42, 0.03],
              r: [0, 0, Math.PI / 2 - (j / 8) * TAU],
              sway: 0.33,
            });
          g.add(cyl(0.05, 0.05, 1.3, 6), C.gold, { p: [0, 0, 0], r: [0, 0, Math.PI / 2] });
          S.put(g, place(x * 0.955, top - 1.0, z * 0.955, a + Math.PI));
        }
      }
      const rail = (pts, r, col, n = 9) => S.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(...q))), n, r, 5), col);
      cols.forEach((c, i) => {
        if (!c) return;
        const o = cols[i + 1];
        if (o && Math.abs(o.a - c.a) < 0.5) {
          // a pointed arch from this one to the next
          const mx = (c.x + o.x) / 2,
            mz = (c.z + o.z) / 2,
            y = Math.min(c.top, o.top);
          for (const e of [c, o])
            rail(
              [
                [e.x, e.top - 0.05, e.z],
                [lerp(e.x, mx, 0.2), lerp(e.top, y + 1.6, 0.55), lerp(e.z, mz, 0.2)],
                [mx, y + 2.35, mz],
              ],
              0.19,
              C.marble,
              6,
            );
          S.add(cone(0.2, 1.1, 6), C.gold, { p: [mx, y + 2.9, mz] });
        }
        // ribs of the vanished vault, reaching for each other and not arriving
        const reach = 0.52 + R(0.16),
          f = (d, y) => [Math.sin(c.a) * d, y, Math.cos(c.a) * d];
        rail([f(D, c.top - 0.1), f(D * 0.93, c.top + 2.2), f(D * 0.8, c.top + 3.9), f(D * reach, c.top + 5.2)], 0.2, [0xb9aedd, 0xffffff], 10);
        S.add(sph(0.3, 8), C.gold, { p: f(D * reach, c.top + 5.2) });
        S.add(cone(0.42, 1.7, 8), C.roof, { p: [c.x, c.top + 1.3, c.z] }).add(sph(0.16, 6), C.gold, { p: [c.x, c.top + 2.2, c.z] });
      });
      roseWindow(S, G, place(0, 0, -D - 0.5));
      for (const s of [-1, 1]) angel(S, G, s * 5.3, 0, -D + 0.9, s * -0.22, 1.35);
      // steps to an altar nobody uses, beyond the fighting floor
      for (let i = 0; i < 3; i++)
        S.add(box(7.4 - i * 1.5, 0.28, 2.1 - i * 0.5), C.pale, { p: [0, 0.12 + i * 0.27, -D + 0.35 - i * 0.2], tex: ['worn', 1.6] });
      for (const s of [-1, 1]) candles(S, G, s * 2.1, -D + 1.0, 12, R, 0.25);
    }
    waterfall(p, edge, roads) {
      const R = this.R;
      let a;
      for (let k = 0; k < 20; k++) {
        a = R(-1.2, 1.2);
        if (!this.onRoad(roads, Math.sin(a) * p.r, Math.cos(a) * p.r, 4)) break;
      }
      const m = new T.Mesh(
        new T.PlaneGeometry(1.9, 17, 1, 10),
        new T.ShaderMaterial({
          transparent: true,
          side: T.DoubleSide,
          depthWrite: false,
          uniforms: { t: { value: 0 } },
          vertexShader:
            'varying vec2 u; void main(){u=uv; vec3 p=position; p.x*=1.+(1.-uv.y)*.7; p.z+=(1.-uv.y)*1.6; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
          fragmentShader: `varying vec2 u; uniform float t; void main(){float s=sin(u.x*23.+sin(u.y*9.+t*3.)*.8)*.5+.5; float f=fract(u.y*2.5+t*.9+s*.3); float w=smoothstep(.55,.95,s*.6+f*.5);
        gl_FragColor=vec4(mix(vec3(.17,.57,.89),vec3(1.25),w),(.75-.2*w)*smoothstep(0.,.55,u.y)*smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x));}`,
        }),
      );
      const d = edge(a) + 0.05;
      m.position.set(p.x + Math.sin(a) * d, -8.6, p.z + Math.cos(a) * d);
      m.rotation.y = a;
      this.g.add(m);
      this.anim.push((t) => {
        m.material.uniforms.t.value = t;
      });
    }
    bridge(b) {
      const A = this.lay.P[b.a],
        B = this.lay.P[b.b],
        R = this.R,
        a = Math.atan2(B.x - A.x, B.z - A.z),
        D = Math.hypot(B.x - A.x, B.z - A.z),
        s0 = A.r - 0.4,
        s1 = D - B.r + 0.4,
        mid = (s0 + s1) / 2,
        L = s1 - s0,
        S = new Kit(),
        G = new Kit(),
        n = Math.round(L / 0.62),
        w = b.w + 0.25,
        holy = B.boss;
      if (!holy) b.planks = { dx: (B.x - A.x) / D, dz: (B.z - A.z) / D, start: s0, end: s1, width: w };
      for (let i = 0; i < n; i++) {
        const z = s0 + ((i + 0.5) * L) / n;
        if (holy) S.add(box(w * 2, 0.18, 0.59), i % 2 ? C.marble : C.pale, { p: [0, -0.07, z], tex: ['worn', 0.7] });
        else
          S.add(box(w * 2 + (i % 3) * 0.08, 0.14, 0.55), i % 2 ? [0xb48fb0, 0xe2c4d8] : [0xa582a8, 0xd2b0cb], {
            p: [0, -0.05 + R(-0.012, 0.012), z],
            r: [0, R(-0.014, 0.014), 0],
            tex: ['plank', 0.8],
          });
      }
      // a runner for guests of the Kindly Light
      if (holy)
        for (const [k, y, col] of [
          [1.0, 0.03, 0xe8bd6c],
          [0.86, 0.035, 0xc8405f],
        ])
          S.add(new T.PlaneGeometry(k * 2, L, 1, 1).rotateX(-Math.PI / 2), col, { p: [0, y, mid] });
      const k = Math.max(2, Math.round(L / 2.4)),
        zs = Array.from({ length: k + 1 }, (_, i) => lerp(s0 + 0.3, s1 - 0.3, i / k));
      for (const s of [-1, 1]) {
        S.add(box(0.2, 0.22, L), holy ? C.gold : C.red, { p: [s * w, 0.04, mid] });
        // a slung arch beneath
        const under = new T.CatmullRomCurve3([
          new T.Vector3(s * w * 0.8, -0.9, s0 - 0.3),
          new T.Vector3(s * w * 0.8, -0.35, lerp(s0, s1, 0.25)),
          new T.Vector3(s * w * 0.8, -0.2, mid),
          new T.Vector3(s * w * 0.8, -0.35, lerp(s0, s1, 0.75)),
          new T.Vector3(s * w * 0.8, -0.9, s1 + 0.3),
        ]);
        S.add(new T.TubeGeometry(under, 8, 0.12, 4), holy ? C.marble : C.night);
        zs.forEach((z, i) => {
          const end = !i || i === k,
            h = end ? 1.15 : 0.8;
          S.add(box(end ? 0.34 : 0.22, h, end ? 0.34 : 0.22), holy ? C.pale : C.red, { p: [s * w, h / 2, z], tex: holy ? ['worn', 0.2] : undefined })
            .add(box(end ? 0.42 : 0.28, 0.08, end ? 0.42 : 0.28), C.gold, { p: [s * w, h, z] })
            .add(
              new T.LatheGeometry(
                [
                  [0.05, 0],
                  [0.13, 0.08],
                  [0.11, 0.18],
                  [0.03, 0.3],
                  [0, 0.36],
                ].map((q) => new T.Vector2(q[0] * (end ? 1.3 : 0.9), q[1])),
                6,
              ),
              holy ? C.gold : C.teal,
              { p: [s * w, h + 0.03, z] },
            );
          if (end) G.add(sph(0.12, 6), 0xffdf90, { p: [s * w, h + 0.5, z] });
          if (!i) return;
          // rope between the posts, and what the visitors tied to it
          const z0 = zs[i - 1],
            gap = z - z0;
          if (holy) S.add(box(0.08, 0.1, gap), C.gold, { p: [s * w, 0.62, z - gap / 2] });
          else ribbons(S, [s * w, 0.74, z0], [s * w, 0.74, z], 2, R, { sag: 0.2, len: 0.34, cord: 0xe6c795 });
        });
      }
      const m = new T.Mesh(S.build(), propMat()),
        q = new T.Mesh(G.build(), this.glow);
      for (const o of [m, q]) {
        o.position.set(A.x, 0, A.z);
        o.rotation.y = a;
        this.g.add(o);
      }
      m.receiveShadow = m.castShadow = true;
    }
    foliage() {
      const R = this.R,
        N = this.rich ? 6400 : 3400,
        M = new T.Matrix4(),
        blade = new Geo();
      for (let i = 0; i < 3; i++)
        blade.add(cone(0.05, 0.42, 3), [0x9a9a9a, 0xffffff], {
          p: [Math.sin(i * 2.1) * 0.09, 0.2, Math.cos(i * 2.1) * 0.09],
          r: [Math.cos(i * 2.1) * 0.35, 0, -Math.sin(i * 2.1) * 0.35],
        });
      // five cupped petals and an eye: a flower is a few pixels wide, so it gets a few triangles
      const petal = new Geo();
      for (let i = 0; i < 5; i++)
        petal.add(
          new T.CircleGeometry(0.085, 5)
            .rotateX(-Math.PI / 2 + 0.35)
            .translate(0, 0.35, 0.085)
            .rotateY((i / 5) * TAU),
          0xffffff,
        );
      petal.add(ico(0.05, 0), 0xffc44a, { p: [0, 0.37, 0] }).add(cyl(0.012, 0.016, 0.34, 3, true), 0x3d9c80, { p: [0, 0.17, 0] });
      const push = (this.push = hero), // where the player stands: grass bends from it, and tall things fade in front of it
        mk = () => {
          const m = pbr({}, 'soft');
          m.onBeforeCompile = (s) => {
            s.uniforms.w = wind;
            s.uniforms.pu = push;
            s.vertexShader =
              'uniform float w; uniform vec3 pu;\n' +
              s.vertexShader.replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>\n float ph=instanceMatrix[3].x*.6+instanceMatrix[3].z*.4; transformed.x+=sin(w*1.8+ph)*.22*position.y; transformed.z+=cos(w*1.3+ph)*.1*position.y; vec2 dp=instanceMatrix[3].xz-pu.xz; float dl=length(dp), f=smoothstep(1.7,.2,dl); vec3 bd=vec3(dp.x,0.,dp.y)/max(dl,.05)*f*position.y*1.5; transformed+=vec3(dot(bd,instanceMatrix[0].xyz),-f*position.y*.55,dot(bd,instanceMatrix[2].xyz));`,
              );
          };
          return m;
        };
      const grass = new T.InstancedMesh(blade.build(), mk(), N),
        fl = new T.InstancedMesh(petal.build(), mk(), 520),
        c0 = new T.Color(this.pal.grass[0]),
        c1 = new T.Color(this.pal.grass[1]),
        c = new T.Color();
      const P = this.lay.P.map((p, i) => ({ p, i })).filter((q) => !q.p.boss),
        roads = P.map(({ p, i }) =>
          this.lay.B.filter((b) => b.a === i || b.b === i).map((b) => {
            const o = this.lay.P[b.a === i ? b.b : b.a],
              d = Math.hypot(o.x - p.x, o.z - p.z);
            return [(o.x - p.x) / d, (o.z - p.z) / d];
          }),
        );
      const fill = (im, n, clump, hue) => {
        let k = 0,
          cx,
          cz,
          q,
          guard = 0;
        while (k < n && guard++ < n * 20) {
          if (!q || guard % clump === 0) {
            const i = R(P.length) | 0;
            q = { p: P[i].p, r: roads[i] };
            const a = R(TAU),
              d = Math.sqrt(R()) * q.p.r;
            cx = Math.sin(a) * d;
            cz = Math.cos(a) * d;
          }
          const x = cx + R(-1.6, 1.6),
            z = cz + R(-1.6, 1.6),
            l = Math.hypot(x, z);
          if (
            l > q.p.r + 0.1 ||
            this.onRoad(q.r, x, z, 2) ||
            ((q.p.kind === 'ruins' || q.p.kind === 'dock' || q.p.kind === 'vault') && l < q.p.r * 0.66)
          )
            continue;
          const s = R(0.7, 1.5);
          M.compose(new T.Vector3(q.p.x + x, 0, q.p.z + z), new T.Quaternion().setFromEuler(new T.Euler(0, R(TAU), 0)), new T.Vector3(s, s, s));
          im.setMatrixAt(k, M);
          im.setColorAt(k, hue());
          k++;
        }
        im.count = k;
        im.frustumCulled = false;
        this.g.add(im);
      };
      fill(grass, N, 14, () => c.copy(c0).lerp(c1, R(0.3, 1.1)));
      const f = [this.pal.leaf[1], 0xffffff, this.pal.leaf[0], 0xffe08a].map((h) => new T.Color(h));
      let fc = f[0];
      fill(fl, 520, 9, () => (R() < 0.2 && (fc = R.pick(f)), fc));
    }
  };

// which way a landmark at rim angle a should look: k of the way from straight at the camera to straight at the plaza
export const southward = (a, k) => k * Math.atan2(-Math.sin(a), -Math.cos(a));

/* ---------- gates: posts stand at x = +-2.35, whatever the style ---------- */
function plaque(S, y, z, w = 1.3) {
  S.add(box(w, 0.52, 0.1), C.gold, { p: [0, y, z], r: [0.12, 0, 0] }).add(box(w - 0.14, 0.38, 0.1), 0x241a52, {
    p: [0, y, z + 0.02],
    r: [0.12, 0, 0],
  });
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.36 * (w / 1.3);
    S.add(box(0.2, 0.04, 0.03), 0xffe3a0, { p: [x, y + 0.1, z + 0.09] })
      .add(box(0.04, 0.24, 0.03), 0xffe3a0, { p: [x + (i - 1) * 0.05, y, z + 0.08] })
      .add(box(0.22, 0.04, 0.03), 0xffe3a0, { p: [x, y - 0.1, z + 0.065] });
  }
}
function frame(S, y, col) {
  for (const s of [-1, 1]) {
    post(S, s * 2.35, 0, y + 0.1, 0.2, col);
    S.add(box(0.16, 0.7, 0.5), C.gold, { p: [s * 2.35, 0.62, 0] });
  }
  beam(S, 5.7, 0.34, 0.3, 0, y - 0.18, 0);
  beam(S, 4.5, 0.2, 0.2, 0, y - 0.72, 0);
  for (const x of [-1.5, -0.5, 0.5, 1.5]) S.add(box(0.14, 0.36, 0.16), C.teal, { p: [x, y - 0.48, 0] });
  S.add(box(4.9, 0.1, 1.2), C.pale, { p: [0, 0.0, 0], tex: ['worn', 1.5] });
}
function tileGate(S, G) {
  frame(S, 3.45);
  for (let i = 0; i < 5; i++) bracket(S, (i - 2) * 1.17, 3.44, 0, 0.85);
  roof(S, 6.9, 2.5, 3.8, { rise: 0.95 });
  plaque(S, 3.12, 0.2);
  for (const s of [-1, 1]) silkLantern(S, G, s * 1.65, 2.05, 0, 0.9);
}
function nightGate(S, G) {
  frame(S, 3.2, C.night);
  for (let i = 0; i < 5; i++) bracket(S, (i - 2) * 1.17, 3.2, 0, 0.75);
  roof(S, 6.2, 2.1, 3.5, { rise: 0.85, col: [0x2a2058, 0x5a48ac], trim: C.gold });
  for (const s of [-1, 1]) silkLantern(S, G, s * 1.65, 1.85, 0, 0.85, 0xffc062);
}
function grandGate(S, G, R) {
  frame(S, 3.7, [0xb98a4a, 0xf2d590]);
  for (let i = 0; i < 6; i++) bracket(S, (i - 2.5) * 1.0, 3.7, 0, 0.95);
  const gold = { col: [0xb8843c, 0xf0c878], trim: [0xe8dcf4, 0xffffff] };
  roof(S, 7.4, 2.9, 4.1, { rise: 0.9, gable: 0, ridge: 4.6, ends: false, lift: 0.42, ...gold });
  S.add(box(3.9, 0.75, 0.9), 0xffffff, { p: [0, 5.05, 0], tex: ['lat', 1] });
  roof(S, 5.4, 2.2, 5.4, { rise: 0.85, lift: 0.36, ...gold });
  plaque(S, 3.35, 0.22, 1.7);
  for (const s of [-1, 1]) {
    silkLantern(S, G, s * 1.7, 2.2, 0, 1.0, 0xffe0a0);
    for (let i = 0; i < 3; i++) ribbon(S, s * (0.5 + i * 0.35), 2.95, 0.12, 0, 1.0 - i * 0.15, i % 2 ? 0xffffff : 0xf08a96, 0.16);
  }
  candles(S, G, 2.95, 0.6, 5, R);
  candles(S, G, -2.95, 0.6, 5, R);
}
// hongsalmun: the red arrow gate that says bow your head
function arrowGate(S, G, R) {
  for (const s of [-1, 1]) {
    post(S, s * 2.35, 0, 4.1, 0.17);
    S.add(sph(0.17, 8), C.gold, { p: [s * 2.35, 4.2, 0] });
  }
  for (const y of [3.7, 3.05]) S.add(box(5.3, 0.13, 0.13), C.red, { p: [0, y, 0] });
  for (let i = 0; i < 11; i++) {
    const x = (i - 5) * 0.42,
      h = 1.35 + (i === 5 ? 0.5 : (i % 2) * 0.12);
    S.add(box(0.06, h, 0.06), C.red, { p: [x, 2.85 + h / 2, 0] }).add(cone(0.085, 0.24, 4), C.gold, { p: [x, 2.95 + h, 0] });
  }
  S.add(tor(0.36, 0.06, 18), C.gold, { p: [0, 3.38, 0.05] });
  G.add(new T.CircleGeometry(0.32, 16), [0xff9f8a, 0xffe6a8], { p: [0, 3.38, 0.08] });
  S.add(new T.CircleGeometry(0.32, 16), 0x4a6fd0, { p: [0, 3.38, 0.0], r: [0, Math.PI, 0] });
  ribbons(S, [-2.3, 3.0, 0], [2.3, 3.0, 0], 9, R, { sag: 0.35, len: 0.55 });
}
// what is left of a marble arch
function archGate(S, G, R) {
  for (const s of [-1, 1]) {
    S.add(box(1.0, 0.4, 1.0), C.stone, { p: [s * 2.35, 0.12, 0], tex: ['block', 0.5] })
      .add(box(0.72, 2.7, 0.72), C.marble, { p: [s * 2.35, 1.6, 0], tex: ['block', 0.6] })
      .add(box(0.98, 0.2, 0.98), C.pale, { p: [s * 2.35, 3.0, 0] });
    for (let i = 0; i < 6; i++) {
      // the crown stones hang on in their places, a hand's breadth apart
      const a = (i + 0.5) * (Math.PI / 12),
        r = 2.35,
        loose = i > 3 ? R(0.05, 0.3) : 0;
      if (s > 0 && i === 4) continue;
      S.add(box(0.74, 0.55, 0.7), i % 2 ? C.pale : C.marble, {
        p: [s * Math.cos(a) * r, 3.1 + Math.sin(a) * r * 0.86 + loose, 0],
        r: [0, 0, s * a + (loose ? R(-0.2, 0.2) : 0)],
        tex: ['worn', 0.2],
      });
    }
  }
  S.add(new T.OctahedronGeometry(0.4, 0), C.gold, { p: [0, 5.75, 0], s: [0.8, 1.2, 0.6] });
  G.add(tor(0.62, 0.035, 20), 0xffd884, { p: [0, 5.75, 0] });
}

/* ---------- small things ---------- */
export function crate(S, x, y, z, s, ry = 0) {
  const g = new Kit();
  g.add(box(0.94, 0.94, 0.94), C.wood, { p: [0, 0.47, 0], tex: ['plank', 0.3] });
  for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(box(0.12, 1, 0.12), C.trim, { p: [a * 0.45, 0.5, b * 0.45] });
  for (const Y of [0.06, 0.94]) g.add(box(1.02, 0.12, 1.02), C.trim, { p: [0, Y, 0] });
  g.add(box(0.3, 0.32, 0.04), C.gold, { p: [0, 0.52, 0.48] });
  S.put(g, place(x, y, z, ry, s));
}
export function heap(S, R, x, y, z, s) {
  S.add(new T.ConeGeometry(s, s * 0.62, 11, 2), [0xc07f2c, 0xffd878], { p: [x, y + s * 0.3, z] });
  for (let i = 0; i < 16; i++) {
    const a = R(TAU),
      d = Math.sqrt(R()) * s * 1.05;
    S.add(cyl(0.1, 0.1, 0.035, 6), [0xe0a040, 0xfff0b0], {
      p: [x + Math.sin(a) * d, y + (1 - Math.min(1, d / s)) * s * 0.62 + 0.03, z + Math.cos(a) * d],
      r: [R(-0.6, 0.6), 0, R(-0.6, 0.6)],
    });
  }
  for (let i = 0; i < 3; i++)
    S.add(new T.OctahedronGeometry(0.13 * Math.sqrt(s), 0), [0xe2506a, 0x4fc0e0, 0xa98cff][i], {
      p: [x + Math.sin(i * 2.2) * s * 0.42, y + s * 0.42, z + Math.cos(i * 2.2) * s * 0.42],
      r: [i, i, 0],
    });
}
export function roseWindow(S, G, m) {
  const W = new Kit(),
    L = new Kit(),
    Y = 6.2,
    ring = (r, w, col, n) => W.add(new T.TorusGeometry(r, w, 5, n), col, { p: [0, Y, 0] }),
    glass = C.glass;
  W.add(box(9.4, 1.4, 1.5), C.pale, { p: [0, 0.4, 0], tex: ['block', 2.4] })
    .add(box(9.8, 0.24, 1.8), C.gold, { p: [0, 1.2, 0] })
    .add(cyl(2.6, 0.7, 3, 8, true), [0x6f669c, 0xc9c0e4], { p: [0, -1.7, 0] });
  ring(4.5, 0.34, C.marble, 40);
  ring(4.1, 0.13, C.gold, 40);
  ring(2.25, 0.13, C.gold, 28);
  ring(1.05, 0.15, C.gold, 20);
  // stone petals between the panes; each pane is a teardrop of light
  const petal = (r0, r1, w) => {
    const s = new T.Shape();
    s.moveTo(0, r0);
    s.quadraticCurveTo(w * 1.5, lerp(r0, r1, 0.62), w * 0.55, r1 - w * 0.45);
    s.quadraticCurveTo(0, r1 + w * 0.12, -w * 0.55, r1 - w * 0.45);
    s.quadraticCurveTo(-w * 1.5, lerp(r0, r1, 0.62), 0, r0);
    return new T.ShapeGeometry(s, 5);
  };
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    W.add(box(0.12, 1.95, 0.16), C.gold, { p: [Math.sin(a) * 3.2, Y + Math.cos(a) * 3.2, 0], r: [0, 0, -a] });
    L.add(petal(2.45, 3.95, 0.72), [glass[i % 4], glass[i % 4]], { p: [0, Y, 0], r: [0, 0, -a - TAU / 24], two: true });
    L.add(petal(1.25, 2.12, 0.38), i % 2 ? 0xffe2a0 : 0xffa0b0, { p: [0, Y, 0], r: [0, 0, -a], two: true });
    W.add(cone(0.16, i % 3 ? 0.7 : 1.5, 5), C.gold, {
      p: [Math.sin(a) * (4.95 + (i % 3 ? 0 : 0.4)), Y + Math.cos(a) * (4.95 + (i % 3 ? 0 : 0.4)), 0],
      r: [0, 0, -a],
    });
  }
  // the middle pane is an eye, very nearly closed
  L.add(new T.CircleGeometry(0.92, 20), [0xffd98a, 0xfff6da], { p: [0, Y, 0], two: true });
  W.add(new T.TorusGeometry(0.62, 0.07, 5, 12, Math.PI), 0x6a3a6a, { p: [0, Y + 0.18, 0.08], r: [0, 0, Math.PI] });
  for (let i = 0; i < 5; i++) {
    const a = Math.PI + (i - 2) * 0.42;
    W.add(box(0.05, 0.24, 0.05), 0x6a3a6a, { p: [Math.sin(a) * 0.76, Y + 0.18 + Math.cos(a) * 0.76, 0.08], r: [0, 0, -a] });
  }
  for (const s of [-1, 1]) {
    W.add(box(1.05, 7.6, 1.2), C.marble, { p: [s * 4.75, 4.6, -0.1], tex: ['block', 0.6] })
      .add(box(1.3, 0.24, 1.45), C.gold, { p: [s * 4.75, 8.4, -0.1] })
      .add(cone(0.85, 2.8, 4), C.roof, { p: [s * 4.75, 9.9, -0.1], r: [0, Math.PI / 4, 0] })
      .add(sph(0.18, 6), C.gold, { p: [s * 4.75, 11.35, -0.1] });
    for (const y of [3.4, 5.4, 7.2])
      L.add(new T.CircleGeometry(0.26, 10), y > 5 && y < 6 ? 0xff8fa4 : 0xffd98a, { p: [s * 4.75, y, 0.52], s: [1, 1.5, 1] });
  }
  S.put(W, m);
  G.put(L, m);
}

// a flat ring with its paint running round it
export function paving(r0, r1, n) {
  const g = new T.PlaneGeometry(1, 1, n, 1),
    P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const a = (P.getX(i) + 0.5) * TAU,
      r = P.getY(i) > 0 ? r0 : r1;
    P.setXYZ(i, Math.sin(a) * r, 0, Math.cos(a) * r);
  }
  g.computeVertexNormals();
  return g;
}
// a far-off pagoda for the haze; plain Geo, a few hundred triangles
export function pagoda(S, G) {
  S.add(cyl(2.6, 2.8, 0.5, 8), 0xf0e8fa, { p: [0, 0.25, 0] });
  for (let i = 0; i < 4; i++) {
    const k = 1 - i * 0.19,
      y = 0.5 + i * 1.75;
    S.add(cyl(1.35 * k, 1.35 * k, 1.3, 6, true), [0x9c2f50, 0xf2a0ae], { p: [0, y + 0.6, 0] })
      .add(new T.CylinderGeometry(1.1 * k, 2.75 * k, 0.75, 6, 1, true), C.roof, { p: [0, y + 1.5, 0] })
      .add(cyl(2.78 * k, 2.6 * k, 0.12, 6), 0xf0c878, { p: [0, y + 1.1, 0] });
  }
  S.add(cone(0.22, 2, 6), 0xf0c878, { p: [0, 8.2, 0] });
}

// plain: the ruined zones keep theirs in bare dark oak
export function chestMesh(plain) {
  // lacquer, brass, and a lock in the shape of a closed eye. The lid hinges at the back
  const S = new Kit(),
    L = new Kit(),
    g = new T.Group(),
    lac = plain ? [0x2e1c12, 0x6e4a2c] : [0xb9aae0, 0xffffff],
    skin = (n) => (plain ? ['bough', n] : ['lac', n]);
  S.add(box(1.6, 0.14, 1.05), C.gold, { p: [0, 0.07, 0] })
    .add(box(1.5, 0.6, 0.95), lac, { p: [0, 0.42, 0], tex: skin(0.4) })
    .add(box(1.56, 0.09, 1.01), C.gold, { p: [0, 0.7, 0] })
    .add(new T.PlaneGeometry(1.36, 0.8).rotateX(-Math.PI / 2), 0xffd070, { p: [0, 0.755, 0] });
  for (const x of [-0.68, 0.68]) for (const z of [-0.42, 0.42]) S.add(box(0.2, 0.74, 0.18), C.gold, { p: [x, 0.37, z] });
  for (const s of [-1, 1]) S.add(new T.TorusGeometry(0.14, 0.03, 5, 10), C.gold, { p: [s * 0.82, 0.42, 0], r: [0, Math.PI / 2, 0] });
  // lid: a vault of three brass ribs over lacquer
  const arc = (r, w, x, col, tex) =>
    L.add(new T.CylinderGeometry(r, r, w, 12, 1, false, 0, Math.PI), col, { r: [0, 0, Math.PI / 2], p: [x, 0.02, 0.475], s: [0.8, 1, 1], tex });
  arc(0.48, 1.5, 0, lac, skin(0.5));
  for (const x of [-0.68, 0, 0.68]) arc(0.52, 0.16, x, C.gold);
  L.add(box(1.5, 0.06, 0.95), plain ? 0x24160e : 0x2a1c60, { p: [0, 0.03, 0.475] })
    .add(cyl(0.2, 0.2, 0.08, 14), C.gold, { p: [0, 0.02, 1.0], r: [Math.PI / 2, 0, 0] })
    .add(new T.TorusGeometry(0.11, 0.025, 4, 8, Math.PI), plain ? 0x3a2a1c : 0x4a2560, { p: [0, 0.05, 1.05], r: [0, 0, Math.PI] })
    .add(new T.OctahedronGeometry(0.1, 0), [0xe2506a, 0xffb0c0], { p: [0, 0.42, 0.475 + 0.02], s: [1, 1, 1] });
  const a = new T.Mesh(S.build(), propMat()),
    b = new T.Mesh(L.build(), propMat());
  b.position.set(0, 0.75, -0.475);
  a.castShadow = b.castShadow = true;
  g.add(a, b);
  g.userData.lid = b;
  return g;
}
