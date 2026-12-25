// What every piece of music needs: reading a tune, finding the place in a form, and the way each instrument plays a line.
import { G, note } from './synth.js';

const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
// 'A4:3 D5:4 | -:7' is note:length in steps, | between bars, - is silence
export const tune = (s) =>
  s.split('|').map((bar) => {
    let p = 0;
    const L = [];
    for (const q of bar.trim().split(/\s+/)) {
      const [n, l] = q.split(':'),
        m = n === '-' ? 0 : STEP[n[0]] + (n.includes('#') ? 1 : n.includes('b') ? -1 : 0) + 12 * (+n.at(-1) + 1);
      if (m) L.push({ p, m, l: +l });
      p += +l;
    }
    return L;
  });
export const at = (T1, b, p) => T1[b % T1.length].find((e) => e.p === p);

// a form is a list of [section, bars, full]
export const count = (F) => F.reduce((a, s) => a + s[1], 0);
export function find(F, bar) {
  let b = bar % count(F),
    i = 0;
  while (b >= F[i][1]) b -= F[i++][1];
  return { name: F[i][0], full: F[i][2], b, len: F[i][1], turn: (bar / count(F)) | 0 };
}

export const r = Math.random,
  jig = () => (r() - 0.5) * 0.014;

// loudness, attack, how far a note slides in from the one before, and how deeply a long one trembles
const WAY = {
  flute: [1.3, 0.045, 0.45, 0.24],
  fiddle: [1, 0.06, 0.9, 0.38],
  horn: [1.2, 0.05, 0.25, 0.09],
  reed: [0.8, 0.025, 0.8, 0.5],
  kids: [1.25, 0.05, 0.25, 0.13],
  glass: [1.1, 0.13, 0.1, 0.06],
};
// a line for a solo instrument: long notes tremble, repeated and rising ones slide in from below
export function sing(inst, e, t, step, v, k = 0, g = G.isle, prev) {
  const d = e.l * step,
    long = d > 0.6;
  if (inst === 'silk') {
    note('silk', e.m + k, t + jig(), Math.min(2.4, Math.max(0.9, d * 1.3)), v * 3.1, {
      g,
      rel: 0.25,
      from: e.p === 0 || r() < 0.2 ? -1.1 : 0,
      deep: long ? 0.42 : 0.1,
    });
    if (long) note('silk', e.m + k - 12, t + 0.03, 1.6, v * 1.3, { g, rel: 0.3 });
    return;
  }
  const [loud, a, slide, deep] = WAY[inst] || WAY.flute;
  note(inst, e.m + k, t + jig(), d * 0.96, v * loud, {
    g,
    far: true,
    a,
    rel: long ? 0.12 : 0.05,
    swell: long ? 1.35 : 1,
    from: prev ? Math.max(-3, Math.min(3, prev.m - e.m)) * slide : -0.7,
    deep: long ? deep : 0.07,
  });
}
// a chord is a bass note, then four voices
export function chord(ch, t, d, v, k, { g = G.isle, inst = 'str', a = 0.6, top = 4, swell = 1.25 } = {}) {
  for (let i = 1; i <= top; i++) note(inst, ch[i] + k, t, d, v, { g, far: true, a, rel: 0.35, pan: (i - 2.5) * 0.36, swell });
}
export const bass = (ch, t, d, v, k, g = G.isle) => {
  note('str', ch[0] + k, t, d, v, { g, a: 0.25, rel: 0.25 });
  note('str', ch[0] + 12 + k, t, d, v * 0.55, { g, a: 0.35, rel: 0.25 });
};
