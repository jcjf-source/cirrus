// The last port opens into two figures of eight. The long chains are
// fixed to the broken perimeter columns, beyond the fighting circle.
import { TAU, box, cyl, tor, ico, rng } from './gfx.js';
import { Kit, place } from './props.js';
import { landmark } from './landmarks.js';
import { paving, release, medallion, put, copies } from './terrace_parts.js';
import { slab, span, canStand, base, brazier, burn, flat } from './realm_stone.js';
import { pier, arcade, stands, tie, windlass, diadem, white, soot, dark, old, bronze, gold } from './scorched.js';
import { pendulum } from './clockwork.js';
import { daylight, sunRing } from './solar_floor.js';

const { sin, cos, PI, abs, ceil } = Math;
const skin = { wall: [0x161722, 0x544237], trim: bronze, cap: old, tile: 8.429, depth: 6.2 };
const sides = [-1, 1];

function edge(K, l, broken) {
  K.add(box(l + .096, .233, .721), old, { p: [0, .077, 0], tex: ['vein'] });
  K.add(box(l + .116, .119, .736), bronze, { p: [0, .211, 0] });
  if (broken) return;
  K.add(box(l + .147, .157, .513), white, { p: [0, 1.093, 0], tex: ['vein'] });
  const n = ceil(l / .483);
  for (let j = 0; j < n; j++) {
    const x = ((j + .5) / n - .5) * l;
    K.add(cyl(.061, .133, .88, 6), old, { p: [x, .614, 0] });
    K.add(cyl(.121, .083, .271, 6), bronze, { p: [x, .881, 0] });
  }
}

function corona() {
  const K = new Kit();
  for (const [r, d, c] of [[5.583, .061, gold], [6.021, .364, soot], [5.717, .082, gold], [6.393, .153, bronze], [7.211, .089, gold]])
    K.add(tor(r, d, 64), c, { tex: ['worn', 6] });
  for (let i = 0; i < 48; i++) {
    const a = i * TAU / 48;
    K.add(box(.129, i % 3 ? .897 : 1.809, .367), bronze, { p: [6.925 * sin(a), 6.925 * cos(a), 0], r: [0, 0, -a] });
    K.add(cyl(.116, .126, .26, 7), gold, { p: [6.093 * sin(a), 6.093 * cos(a), .319], r: flat });
  }
  return K;
}

export function build(w, image) {
  const { P, court } = w.lay, R = rng(12008);
  const mat = paving(image, 0x544138, 1.132), sun = daylight(w);
  const ring = sunRing(null), boss = sunRing(court || 'dragon'), minute = sunRing('minute');
  const column = [pier(81), pier(192)], portal = arcade(), flame = brazier(), hoop = corona();
  const walls = [], drums = [[], []], fires = [], suns = [];

  function island(p, index) {
    const K = new Kit(), dock = p.kind === 'dock', centre = p.stop && index === 3, first = p.stop && index === 1;
    slab(w, p, index, mat, skin, (bay, l, { i, n, mid, run }) => {
      const stairs = (centre || first) && cos(mid) < -.922 ||
        p.boss && (cos(mid) < -.334 || cos(mid) > .95);
      if (stairs) return;
      edge(bay, l, p.kind !== 'dock' && R() < .167);
      if (l > .82 && (!run || i % (p.boss ? 6 : 3) === 0)) {
        const x = -l / 2;
        bay.add(box(.768, 1.581, .786), white, { p: [x, .637, 0], tex: ['vein'] });
        bay.add(box(.854, .193, .868), bronze, { p: [x, 1.412, 0] });
        bay.add(cyl(.491, .643, 7.617, 8), dark, { p: [x, -3.84, .271], tex: ['ashlar'] });
      }
      if (l > 1.38 && cos(n) > .3 && i % 3 === 0) {
        bay.add(cyl(.231, .318, 4.677, 8), old, { p: [0, -2.61, .619], tex: ['vein'] });
        bay.add(tor(.371, .072, 8), bronze, { p: [0, -.81, .713], r: flat });
      }
    });
    const arch = (x, z, a, y, k = 1) => {
      if (canStand(w, p, x, z, k * 3.58)) walls.push(place(p.x + x, y, p.z + z, a, k));
    };
    const anchor = (x, z, k, a, y = 0) => {
      if (!canStand(w, p, x, z, 2.22 * k)) return null;
      drums[index % 2].push(place(p.x + x, y, p.z + z, a, k));
      base(w, p, x, z, 2.23 * k, 12.3 * k + y);
      if (R() < .51) {
        w.smokes.push([p.x + x, 11.853 * k + y, p.z + z, 1.821 * k]);
        w.halos.push([p.x + x, 12.18 * k + y, p.z + z, 2.139 * k, 0xffa14f]);
      }
      return [x, 7.991 * k + y, z];
    };
    const torch = (x, z, k = 1) => {
      if (!canStand(w, p, x, z, .749 * k)) return;
      const u = p.x + x, v = p.z + z;
      fires.push(place(u, 0, v, 0, k));
      burn(w, u, 0, v, k);
      w.lamps.push([u, 1.434 * k, v, 1.393 * k, 0, 0xff8d33]);
      base(w, p, x, z, .684 * k);
    };
    const breakage = (x, z, size) => {
      if (!canStand(w, p, x, z, size)) return;
      for (let j = 0; j < 14; j++) {
        const k = size * R(.098, .386), a = R(TAU), d = R(size);
        K.add(ico(1, 0), j % 3 ? old : dark, { p: [x + sin(a) * d, .35 * k, z + cos(a) * d], s: [k, k * .891, k * .727],
          r: [R(.51), R(PI), R(.17)], flat: true, tex: ['worn'] });
      }
      base(w, p, x, z, size * .69);
    };
    function suspended(z, y, k) {
      suns.push(place(p.x, y, p.z + z, 0, k));
      for (const s of sides) tie(K, [s * 6.071 * k, y, z], [s * 11.512 * k, y + .912 * k, z - .274], .852 * k);
      w.halos.push([p.x, y, p.z + z, k * 16, 0xffb546]);
    }
    if (p.boss) {
      const blueHour = court === 'evening', ruler = court === 'dragon', sunset = court === 'horizon';
      medallion(w, p, boss, 16.441);
      if (ruler || court === 'minute') sun.light(p, 16.441);
      // Keep the whole circle at grade. Both entrances, including the
      // second chain road, land on its uninterrupted outside band.
      stands(K, 18.361, PI - 1.23, PI + 1.23, sunset ? 9 : 6);
      stands(K, 18.361, -.269, .269, 3);
      for (let i = -3; i <= 3; i++) {
        const a = i * .349;
        if (ruler && !i || sunset && abs(i) < 2 || blueHour && i % 2) continue;
        arch(24.482 * sin(a), -24.482 * cos(a), -a, sunset ? 3.12 : 2.101, 1.015);
      }
      let last;
      for (const j of [-3, -2, -1, 1, 2, 3]) {
        const a = (j > 0 ? 1 : -1) * (.481 + (abs(j) - 1) * .394);
        if (sunset && abs(j) === 1) continue;
        const k = (abs(j) === 1 ? 1.097 : .817) * (blueHour ? .65 : 1);
        const point = anchor(sin(a) * 22.57, -cos(a) * 22.57, k, -a, 1.951);
        if (point && last && (j !== 1 || !ruler && court !== 'minute') && !(sunset && j === 2))
          tie(K, last, point, j === 1 ? 4.6 : 2.827, true);
        last = point;
        if (point && abs(j) === 3) tie(K, point, [point[0] * 2.89, -8.16, 3.01], 8.41, true);
        if (!blueHour) torch(17.522 * sin(a), -17.522 * cos(a), ruler ? 1.14 : .91);
        else w.halos.push([p.x + sin(a) * 20.539, 4.2, p.z - cos(a) * 20.539, 6.122, 0x82a5ee]);
      }
      if (ruler) suspended(-22.138, 10.173, .926);
      if (sunset) {
        suns.push(place(p.x, .5, p.z - 28.51, 0, 2.09));
        w.halos.push([p.x, 4.168, p.z - 27.93, 21, 0xff8c4f]);
      }
      if (court === 'minute') pendulum(w, p.x, 10.375, p.z - 22.56, 0, 6.681, 0, 1.28);
      if (court === 'herald') for (const s of sides) suns.push(place(p.x + s * 12.946, 6.91, p.z - 17.084, -.61 * s, .667));
    } else {
      const r = dock ? 4.388 : first ? 10.918 : centre ? 16.079 : index === 5 ? 10.41 : p.r * .672;
      if (!p.stop || ![2, 4, 7].includes(index)) medallion(w, p, index === 5 ? minute : ring, r);
      if (!dock && (first || centre || index === 5)) sun.light(p, r);
      if (centre || first) {
        const d = centre ? 19.694 : 17.084;
        stands(K, d - .554, PI - .392, PI + .392, 5);
        if (first) suspended(-18.5, 9.411, .701);
        else {
          // The central altar has no obstruction. Steam escapes through
          // its circular joints at the two ends of the north stair.
          for (const s of sides) {
            w.smokes.push([p.x + s * 5.473, .01, p.z - 7.477, 1.123]);
            w.halos.push([p.x + s * 4.721, .371, p.z - 4.824, 3.123, 0xfd8436]);
          }
          arch(0, -23.692, 0, 1.715, 1.069);
        }
        for (const s of sides) {
          const a = anchor(s * 8.443, -d - 1.119, first ? 1.113 : 1.229, -.36 * s);
          const b = anchor(s * (p.r - .83), 0, centre ? 1.04 : .791, -1.273 * s);
          if (b) tie(K, b, [s * (p.r + 27), -3.7, 7.97], 7.039, true);
          if (a && b && centre) tie(K, a, b, 3.3, true);
          if (centre) {
            const c = anchor(s * 5.331, 17.113, .691, -s * .19);
            if (c && b) tie(K, b, c, 4.24);
            torch(s * 9.057, -14.221, 1.221);
          } else {
            torch(s * 7.778, 11.92, 1.23);
            breakage(s * 11.735, 7.63, 1.776);
          }
        }
      } else if (p.stop && index === 2) {
        K.put(windlass(), place(-13.62, 0, 0));
        // Round return at the far end of the rails. The channels are
        // flush with the floor, even across the wide approach from port.
        for (const [d, r, c] of [[3.622, .517, old], [3.109, .08, gold], [4.116, .08, gold]]) {
          const g = tor(d, r, 32, PI);
          g.rotateZ(-PI / 2); g.rotateX(-PI / 2); g.scale(1, .065, 1);
          K.add(g, c, { p: [9.16, r > .1 ? 0 : .035, 0] });
        }
        for (const s of sides) {
          base(w, p, -13.62, 2.586 * s, 3.211);
          const head = anchor(-10.57, s * 11.811, .942, PI / 2);
          if (head) tie(K, head, [-13.62, 3.69, s * 4.71], 1.436, true);
          torch(-3.87, s * 11.72, 1.31);
          // Parallel rails bedded in the stone lead to the winch.
          K.add(box(21.71, .042, 1.097), old, { p: [-1.692, 0, 3.622 * s], tex: ['ashlar', 4] });
          for (const z of [3.109, 4.116])
            K.add(box(21.71, .073, .117), gold, { p: [-1.692, 0, z * s] });
          for (let i = 0; i < 12; i++)
            K.add(box(.214, .07, 1.102), soot, { p: [-11.51 + i * 1.789, 0, s * 3.623] });
        }
      } else if (p.stop && index === 4) {
        // A split ring on edge, a fallen section, and the empty socket.
        if (landmark(w, 'unsettingRing', p.x - 10.842, p.z + .33, 1.13, .93))
          base(w, p, -10.842, .33, 2.86, 8.05);
        else {
          K.put(diadem(1.32), place(-10.842, .11, .33, PI / 2, 1, .14));
          K.put(diadem(.89), place(-10.842, .11, .33, PI / 2, 1, .14, PI - .91));
        }
        K.put(diadem(1.39), place(-3.544, .132, 1.43, 0, .89, -PI / 2, 2.187));
        for (const s of sides) {
          breakage(-11.218, s * 7.592, 2.254);
          torch(-3.546, s * 10.741, 1.431);
        }
        breakage(-8.772, 2.964, 1.937);
        for (const d of [6.23, 6.718]) K.add(tor(d, .086, 52), bronze, { r: flat });
        for (let j = 0; j < 32; j++) {
          const a = TAU * j / 32;
          if (j > 18 && j < 29) continue;
          K.add(box(1.184, .128, .421), j % 3 ? old : white, {
            p: [sin(a) * 6.472, -.023, cos(a) * 6.472], r: [0, a, 0], tex: ['vein'] });
        }
        const far = anchor(-16.179, .598, .671, -PI / 2);
        if (far) tie(K, far, [-46, -14.121, 4.762], 9.13, true);
      } else if (p.stop && !dock) {
        const side = p.x > 0 ? 1 : -1;
        const a = anchor(side * 11.431, -.433, 1.26, -PI / 2 * side);
        for (const s of sides) {
          const b = anchor(side * 4.761, 10.883 * s, s > 0 ? .641 : .961, s < 0 ? -.422 * side : PI + .439 * side);
          if (a && b) tie(K, a, b, 3.944, true);
          if (b) tie(K, b, [side * 21.612, -12.78, s * 21.937], 5.17);
          breakage(side * 9.494, 6.891 * s, 1.47);
          torch(side * 2.84, s * 9.066, 1.133);
        }
        if (a) tie(K, a, [side * 47, -9.449, -8.828], 10.678, true);
        if (index === 5) {
          for (const s of sides) arch(s * 3.927, -15.21, 0, -.021, .974);
        } else {
          // The eastern chain is locked. A radial bearing fills the pier.
          for (const [d, c] of [[3.741, gold], [4.19, bronze], [8.33, bronze], [8.71, gold]])
            K.add(tor(d, .083, 48), c, { r: flat });
          for (let j = 0; j < 24; j++) {
            const a = TAU * j / 24;
            K.add(box(j % 3 ? .483 : 1.111, .103, 3.911), j % 3 ? old : white, {
              p: [sin(a) * 6.239, -.023, cos(a) * 6.239], r: [0, a, 0], tex: ['vein'] });
          }
        }
      } else {
        const a = anchor(-p.r + .673, 1.937, .661, PI / 2);
        if (a) tie(K, a, [-23, -1.857, 9.174], 4.96, true);
        torch(-5.752, -.919, 1.294);
        breakage(2.73, 6.207, 1.357);
      }
    }
    if (K.n) put(w, K, p.x, 0, p.z);
  }
  function bridge(b) {
    span(w, b, mat, skin, (K, { d, r }) => {
      for (const s of sides) {
        const x = s * (r - .286);
        for (const t of sides) {
          const z = t * (d - .374);
          K.add(cyl(.426, .639, 4.646, 8), soot, { p: [x, .511, z], tex: ['ashlar'] });
          for (const y of [-.516, .482, 2.441, 2.86]) K.add(cyl(.691, .656, .169, 8), bronze, { p: [x, y, z] });
        }
        tie(K, [x, 2.49, -d + .281], [x, 2.49, d - .281], 1.71, d > 6.39);
        K.add(box(.496, .376, 2 * d), white, { p: [x, .097, 0], tex: ['ashlar'] });
        K.add(box(.129, .061, 2 * d), gold, { p: [s * (r - 1.079), .041, 0] });
        for (let j = 0; j < 2 * d - .12; j += 1.671) {
          const z = j - d + .081;
          K.add(box(1.72, .093, .159), bronze, { p: [s * (r - 1.051), .051, z] });
        }
      }
    });
  }
  function horizon() {
    for (const p of P) if (p.boss || p.stop && p.kind === 'ruins' && p.x === 0) {
      const K = new Kit();
      for (const s of sides) {
        let a;
        for (let j = 0; j < 5; j++) {
          const x = s * R(24, 38), z = -45.669 + j * 10.151, h = R(-11, 3.816);
          const k = R(.72, 1.586);
          if (!canStand(w, p, x, z, 7.8) || P.some(q => Math.hypot(q.x - p.x - x, q.z - p.z - z) < (q.bound ?? q.r) + 7.8)) continue;
          drums[j % 2].push(place(p.x + x, h, p.z + z, R(TAU), k));
          const b = [x, h + 7.81 * k, z];
          if (a) tie(K, a, b, 3.653, true);
          a = b;
        }
      }
      if (K.n) put(w, K, p.x, 0, p.z, 0, false);
    }
    copies(w, column[0], drums[0]); copies(w, column[1], drums[1]);
    copies(w, portal, walls); copies(w, hoop, suns); copies(w, flame, fires);
  }
  return {
    island, bridge, horizon,
    dispose() { release(mat, ring, boss, minute); sun.dispose(); },
  };
}
