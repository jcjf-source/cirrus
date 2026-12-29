// 09–10 · One chair high above the jurors' empty stalls. Their verdict
// board is on the projecting terrace, a full bridge away from the court.
import { bench } from './jury.js';
import { Kit, place } from '../props.js';
import { BOTH, ASH, SLATE, PALE, LEAD, BRASS, WOOD, GOLD, arch, foil, lancet, stone, bevel, rod } from './stone.js';
import { arcade, tracery, span } from './bays.js';
import { triforium } from './vault.js';
import { light } from './heraldry.js';
import { pair, vacantRank } from './guard.js';
import { crimsonChair } from './crimson.js';
import { balance } from './balance.js';

const { PI } = Math;
export function seal(s, p) {
  vacantRank(s, p);
  for (const d of BOTH) {
    // Inset the end bays so the step down to the Warrant stays clear.
    arcade(s, p, d * 24.37, -12.256, (-d * PI) / 2, 1, { flags: 1, chains: 1 });
    arcade(s, p, d * 24.37, 11.534, (-d * PI) / 2, 1, { flags: 1, chains: 1 });
    arcade(s, p, d * 12.296, 26.612, PI, 1, { flags: 1 });
    arcade(s, p, d * 16.559, -26.751, 0, 0, { flags: 1 });
    span(s, p, d * 16.559, -26.751, d * 24.37, -16.256);
    span(s, p, d * 16.296, 26.612, d * 24.37, 15.534);
    triforium(s, p, [d * 24.37, -8.256], [d * 24.37, 7.534], { floor: 15, spring: 9, depth: 2.212 });
    light(s, p, d * 19.532, 0, 16.056, 1.124);
    light(s, p, d * 7.897, 0, -27.819, 0.851);
  }
}
export function vigil(s, p) {
  for (const d of BOTH) {
    arcade(s, p, d * 10.411, 0, (-d * PI) / 2, 1, { chains: 1 });
    light(s, p, d * 6.529, 0, 5.884, 0.874);
  }
}

function seats(far = false) {
  const k = new Kit();
  bevel(k, 0, 0, 0, 6.376, 0.217, 2.561, 0.264, SLATE);
  bevel(k, 0, 0.15, 0, 6.292, 0.151, 2.427, 0.191, PALE);
  stone(k, 0, 0.309, 0, 5.947, 0.032, 2.243, LEAD, 0, 'vein');
  for (const d of BOTH) {
    const x = 1.461 * d;
    bevel(k, x, 0.307, 0, 2.342, 0.844, 1.418, 0.097, SLATE);
    bevel(k, x, 1.071, 0, 2.31, 0.192, 1.53, 0.127, ASH);
    bevel(k, x, 1.221, -0.013, 1.86, 0.149, 1.197, 0.169, 0x573232);
    stone(k, x, 2.486, -0.644, 2.028, 2.746, 0.219, LEAD, 0, 'vein');
    bevel(k, x, 3.814, -0.668, 2.236, 0.269, 0.419, 0.083, ASH);
    for (const f of BOTH) {
      stone(k, x + f * 1.083, 1.414, 0, 0.219, 0.756, 1.362, SLATE);
      bevel(k, x + f * 1.056, 1.736, 0, 0.271, 0.132, 1.494, 0.086, PALE);
      if (far) continue;
      stone(k, x + f * 1.007, 2.388, -0.621, 0.181, 3.097, 0.355, ASH);
      stone(k, x + f * 0.807, 2.084, -0.494, 0.122, 1.446, 0.137, WOOD);
      lancet(k, x + f * 1.006, 3.958, -0.658, 0.111, 0.42, BRASS);
      const front = f === 1 ? -0.399 : -0.842;
      arch(k, x, 2.612, front, 0.788, 1.084, 0.084, BRASS, 0.092, 7);
      for (const e of BOTH) arch(k, x + e * 0.354, 2.331, front, 0.311, 0.536, 0.05, ASH, 0.059, 5);
      foil(k, x, 3.019, front, 0.217, ASH, 4, 0.036);
      lancet(k, x, 1.935, front, 0.143, 0.756, GOLD);
    }
  }
  return k;
}

function chamber(s, p, d) {
  const yaw = (-d * PI) / 2;
  arcade(s, p, d * 13.728, 24.412, PI, 1, { flags: 1, chains: 1 });
  arcade(s, p, d * 24.948, 12.495, yaw, 1, { chains: 1 });
  span(s, p, d * 17.728, 24.412, d * 24.948, 16.495);
  // The lower west gallery stops before the crossing to the seal.
  if (d < 0) arcade(s, p, d * 24.948, 0.495, yaw, 2, { flags: 2, skip: [0] });
  else {
    arcade(s, p, d * 24.948, -12.495, yaw, 1, { flags: 1, chains: 1 });
    span(s, p, d * 17.728, -24.412, d * 24.948, -16.495);
  }
  arcade(s, p, d * 13.728, -24.412, 0, 1, { chains: 1, flags: 1 });
  pair(s, p, d * 13.728, -20.22, -d * 0.118, { fine: false });
  for (const f of BOTH) {
    const x = d * 21.694,
      z = f * 11.414;
    s.repeat('10 · silent jurors', () => seats(), place(p.x + x, p.y, p.z + z, yaw), {
      far: () => seats(true),
      cut: 0.113,
      detail: 0.864,
    });
    s.block(p, x, z, 6.376, 2.561, yaw, 4.381);
    light(s, p, d * 17.788, 0, z, 0.942);
  }
  light(s, p, d * 8.736, 0, 20.189, 0.992);
}

export function jury(s, p) {
  balance(s, p, 22.35, 0, -PI / 2);
  s.model(p, '10 · vaulted stalls', bench(), 0, 0, 23, PI);
  const chair = new Kit().put(crimsonChair(), place(0, 3.264, -1.21, 0, 0.977));
  s.model(p, '10 · the crimson chair', chair, 0, 0, 23, PI, true, s.sheen);
  s.block(p, 0, 23, 16, 6, 0, 9);
  for (const d of BOTH) chamber(s, p, d);
}
export function board(s, p) {
  const k = new Kit();
  for (const d of BOTH) {
    for (const t of BOTH) {
      const x = d * 10.711,
        z = t * 10.854;
      bevel(k, x, -3.52, z, 2.625, 3.72, 2.332, 0.402, SLATE);
      for (let j = 0; j < 5; j++) {
        const u = d * (10.29 - j * 0.613),
          y = -3.696 - j * 0.601;
        bevel(k, u, y, z, 2.185, 0.668, 2.592, 0.23, j % 2 ? ASH : SLATE);
      }
      rod(k, [x, -2.93, z], [x - d * 4.538, -9.506, z], 0.264, LEAD, 0.451);
      light(s, p, d * 9.584, 0, t * 9.922, 0.72);
    }
    arch(k, 0, -8.81, d * 11.117, 9.139, 5.683, 0.447, ASH, 0.732, 14);
    tracery(k, 0, -4.618, d * 11.723, 1.141, 0.078, BRASS);
  }
  s.model(p, '10 · gallery corbels', k);
}
