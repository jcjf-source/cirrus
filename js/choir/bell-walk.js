// 05. One wall of pointed arches, with daylight on both sides. Five bays
// follow the same diagonal as the player. The second bell stands 2 m higher.
import { cyl, tor } from '../gfx.js';
import { BOTH, INK, SLATE, BRASS, GOLD, PALE, LEAD, frame, stone, arch, rod } from './stone.js';
import { ogive, shaft, cap } from './architecture.js';
import { plinth, COPPER, TIN } from './carving.js';
import { thurible } from './casing.js';

const { atan2, PI } = Math;

function arcade(c, b) {
  const [dx, dz] = b.d,
    bay = b.L / 5,
    y = c.lay.P[b.a].y;
  const yaw = atan2(-dz, dx);
  const local = frame(b.A[0], y, b.A[1], yaw);
  c.mount(...local(0, 0, -0.59), yaw, 1, K => {
    for (let i = 0; i < 6; i++) {
      const u = i * bay,
        high = i >= 4 ? 2 : 0;
      // The arch springs 6.2 m below the exposed edge. The fluted
      // shafts continue past it into the clouds, on one side only.
      const spring = high - 6.2;
      stone(K, u, spring - 7.6, 0, 0.85, 15.2, 1.67, INK, 0, 'blocks');
      for (const s of BOTH) {
        shaft(K, u, spring - 14.3, s * 0.79, 14.3, 0.36, 6);
        shaft(K, u, spring, s * 0.87, 5.88, 0.24, 6);
        rod(K, [u, high - 4.72, s * 0.81], [u, high - 0.53, s * 3.02], 0.116, BRASS, 0.15);
      }
      // The exposed piers broaden in two courses below the spring.
      // The final shoe seats both flutes, including the one facing away.
      stone(K, u, spring - 12.36, 0, 1.02, 5.5, 1.92, SLATE, 0, 'ashlar');
      stone(K, u, spring - 9.61, 0, 1.16, 0.19, 2.49, PALE);
      stone(K, u, spring - 9.48, 0, 1.17, 0.084, 2.51, BRASS);
      plinth(K, u, spring - 15.32, 0, 1.48, 1.31, 2.89, 0.19, SLATE);
      stone(K, u, spring - 14.12, 0, 1.52, 0.121, 2.95, GOLD);
      for (const h of [spring - 0.23, spring + 0.22, high - 2.7, high - 0.68]) {
        stone(K, u, h, 0, 1.2, 0.21, 2.15, SLATE);
        stone(K, u, h + 0.09, 0, 1.27, 0.074, 2.27, GOLD);
      }
      if (i === 5) break;
      const centre = u + bay / 2;
      const rise = i === 3 ? 2 : 0;
      const h = high + rise / 2;
      // One spandrel grows under the short flight between the bells.
      stone(K, u, spring + 2.67, 0, 0.89, 5.61, 1.79, INK, 0, 'ashlar');
      ogive(K, centre, spring, 0, bay * 0.5, 3.46, 0.33);
      for (const s of BOTH) arch(K, centre, spring, s * 0.68, bay * 0.5, 3.51, 0.142, PALE, 0.28, 7);
      stone(K, centre, spring + 3.83, 0, bay, 0.57, 1.73, SLATE, 0, 'ashlar');
      for (let j = -3; j <= 3; j++) {
        const X = centre + j * 0.526,
          top = h + 0.24 * j * (rise / 2),
          d = 0.73 + (3 - Math.abs(j)) * 0.31;
        const bottom = spring + 4.09;
        stone(K, X, (bottom + top) / 2 - 0.29, 0, 0.524, top - bottom - 0.51, 1.08, INK, 0, 'blocks');
        rod(K, [X, top - 0.65, 1.26], [X, top - d - 0.65, 1.26], 0.158, j % 2 ? COPPER : TIN, 0.158, 8);
        K.add(cyl(0.178, 0.178, 0.075, 8, true), GOLD, { p: [X, top - d - 0.58, 1.26] });
        K.add(cyl(0.143, 0.143, 0.03, 8), 0x140f16, { p: [X, top - d - 0.63, 1.26] });
      }
    }
  });
  for (const i of [1, 3]) {
    c.put('Bridge', ...local(bay * (i + 0.5), -0.76, -0.94), yaw + PI, 1);
    c.put('Buttress', ...local(bay * i, -5.14, 1.04), yaw - PI * 0.5, 1);
    c.put('Flowers', ...local(bay * (i + 0.25), -0.58, 2.99), yaw, 1.16);
  }
  // A missing bell. The small broken suspension ring is still on
  // its pin. There is no second line of columns closing off this view.
  c.mount(...local(bay * 1.95, 0, 3.51), yaw, 1, K => {
    plinth(K, 0, -0.43, 0, 4.61, 0.63, 2.24, 0.43, SLATE);
    for (const s of BOTH) {
      shaft(K, s * 1.84, 0.13, 0, 3.07, 0.262);
      rod(K, [s * 1.88, -0.37, 0.46], [s * 1.38, -3.57, -3.89], 0.16, SLATE, 0.23, 7);
      cap(K, s * 1.84, 3.18, 0, 0.225);
    }
    ogive(K, 0, 3.09, 0, 1.84, 1.83, 0.237);
    stone(K, 0, 3.63, 0, 3.42, 0.21, 0.38, BRASS);
    K.add(tor(0.28, 0.061, 12), GOLD, { p: [0, 3.31, 0] });
    rod(K, [0, 3.6, 0], [0.03, 3.31, 0], 0.083, LEAD);
  });
  thurible(c, ...local(bay * 1.97, -0.56, 3.47), 3.66, 0.73);
}

function station(c, p, yaw) {
  const { x, y, z } = p,
    high = p.role === 'far';
  const X = x + 4.28,
    Z = z + (high ? -0.48 : 0.44);
  c.mount(X, y, Z, yaw, 1, K => {
    plinth(K, 0, 0, 0, 4.56, 0.2, 2.24, 0.39, SLATE);
    for (const s of BOTH) {
      shaft(K, s * 2.06, 0.2, 0, 3.76, 0.31);
      stone(K, s * 2.09, 2.02, -0.47, 0.43, 3.83, 0.73, INK, 0, 'ashlar');
      stem(K, s);
    }
    arch(K, 0, 3.74, 0, 2.08, 2.29, 0.26, SLATE, 0.51);
    arch(K, 0, 3.75, 0.45, 2.04, 2.31, 0.057, GOLD);
    stone(K, 0, 6.08, 0, 4.88, 0.26, 1.09, PALE);
    stone(K, 0, 5.88, 0, 4.78, 0.12, 1.02, BRASS);
  });
  c.furniture('Bell', X, y + 0.2, Z, yaw);
  const at = frame(X, y, Z, yaw);
  for (const s of BOTH) c.solid(...at(s * 1.98, 0, 0), 0.47);
  // Only the bell side has a canopy. The opposite rail is open over the drop.
  const edge = x - 4.88;
  c.lantern(edge, y, z + (high ? 2.23 : -2.81), 0.77);
  c.put('Flowers', edge - 0.81, y + 0.21, z, -PI / 2);
  c.shade(X, y, Z, 2.92, 0.73, 1.64, yaw);
}

function stem(k, s) {
  stone(k, s * 2.06, 4.94, -0.08, 0.46, 2.39, 0.82, SLATE, 0, 'blocks');
  for (const h of [3.93, 5.52, 6.29]) stone(k, s * 2.06, h, -0.04, 0.81, 0.12, 1.08, GOLD);
  cap(k, s * 2.06, 6.23, 0, 0.176);
}

export function bellWalk(c, p) {
  const { x, y, z } = p;
  const b = c.lay.B.find(b => b.viaduct);
  if (p.role === 'east') {
    c.put('Lancet', x + 0.31, y, z + 5.83, PI);
    c.furniture('Wreck', x + 4.49, y, z + 2.34, 0.83);
    c.tree(x + 4.24, y, z - 3.47, 0.96);
    c.lantern(x - 3.49, y, z - 4.49, 0.82);
    c.put('Flowers', x + 6.25, y + 0.12, z + 0.52, PI / 2);
  } else if (p.role === 'lip') {
    c.furniture('Tools', x - 4.57, y, z - 0.61, 0.73);
    c.furniture('Wreck', x - 5.41, y, z + 2.19, -0.28);
    c.lantern(x + 5.41, y, z - 1.93, 0.88);
    c.put('Spire', x + 6.46, y, z + 0.85, 0, 0.93);
    c.solid(x + 6.46, y, z + 0.85, 0.51);
  } else {
    if (p.role === 'near') arcade(c, b);
    station(c, p, -PI / 2 + atan2(b.d[0], -b.d[1]) * 0.47);
  }
}
