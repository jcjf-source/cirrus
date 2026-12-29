// A sector has three entrances, two bridges to the next constellation,
// and a crown that can always be left unbought. Angles run clockwise from
// the arm's axis. The geometry, like the original 78 IDs, is save data.
import { outerPower } from './outer_powers.js';

const sectors = 'ewtdcb';
const gates = {
  e: [10, null, 11], w: [11, null, 10], t: [9, 11, 10],
  d: [11, null, 10], c: [10, 11, 9], b: [10, null, 11],
};
// Node 12 through 49, then C. Leave enough room for the inner keystones.
const rings = [
  [74, -20, 0, 20],                         // 12–14
  [84, -25, -15, -5, 5, 15, 25],           // 15–20
  [95, -24, -16, -4, 4, 16, 24],           // 21–26
  [105, -20, 0, 20],                       // 27–29
  [115, -24, -12, 0, 12, 24],              // 30–34
  [126, -26, -18, -7, 7, 18, 26],          // 35–40
  [137, -22, -12, 0, 12, 22],              // 41–45
  [147, -17, -6, 6, 17],                   // 46–49
  [159, 0],                                 // crown
];
const links = {
  12: [15, 16], 13: [17, 18], 14: [19, 20],
  15: [21], 16: [17, 22], 17: [23], 18: [19, 24], 19: [25], 20: [26],
  21: [27], 22: [27, 31], 23: [28], 24: [28], 25: [29, 33], 26: [29],
  27: [30, 31], 28: [31, 32, 33], 29: [33, 34],
  30: [35, 36], 31: [36, 37], 32: [37, 38, 43], 33: [38, 39], 34: [39, 40],
  35: [41], 36: [41, 42], 37: [42], 38: [44], 39: [44, 45], 40: [45],
  41: [46], 42: [46, 47], 43: [47, 48, 'C'], 44: [48, 49], 45: [49],
  47: ['C'], 48: ['C'],
};

export const CROWN_SLOTS = { c: 'fissure', t: 'whirl', d: 'leap', b: 'chain', w: 'roar', e: 'night' };
export const crownFor = Object.fromEntries(Object.entries(CROWN_SLOTS).map(([arm,id]) => [id,arm + 'C']));

export function extendChart(stars, job) {
  for (const [i, arm] of [...sectors].entries()) {
    const next = sectors[(i + 1) % sectors.length];
    for (const [j, gate] of gates[arm].entries()) {
      if (!gate) continue; // The old keystone loop closes the centre of four arms.
      const old = stars[arm + gate];
      old.to = [...old.to, arm + (12 + j)];
    }
    let n = 12;
    for (const [radius, ...angles] of rings) for (const offset of angles) {
      const angle = (i * 60 + offset) * Math.PI / 180;
      const x = +(70 + radius * Math.sin(angle)).toFixed(3);
      const y = +(70 - radius * Math.cos(angle)).toFixed(3);
      const id = n === 50 ? 'C' : n;
      const to = (links[id] || []).map(k => arm + k);
      if (id === 13 && !gates[arm][1]) to.push(arm + 12, arm + 14);
      if (id === 20) to.push(next + 15);
      if (id === 40) to.push(next + 35);
      const power = outerPower(job, arm, id, CROWN_SLOTS[arm]);
      stars[arm + id] = { ...power, x, y, to, outer: true };
      n++;
    }
  }
}
