// Loot and encounter tables can also run without loading the renderer.
export const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const pick = (a) => a[Math.floor(Math.random() * a.length)];

// A saved voyage and its loading preview must consume the same sequence.
export function rng(seed) {
  let s = seed >>> 0 || 1;
  const f = (a = 1, b) => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    const v = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    return b === undefined ? v * a : a + v * (b - a);
  };
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  return f;
}
