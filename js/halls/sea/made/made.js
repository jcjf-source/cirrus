// A part of the grey model and the finished thing that stands in its place. The grey one still decides what can be walked into, so that the
// review models, the tests and the finished level can never disagree about where anything is.
export const WORKS = {};
// what lies along the ground, or goes from one place to another, bends with it. All else stands on it in one piece, wherever its foot is
const LIES = new Set(['salt', 'bank', 'paving', 'ashlar', 'roadBed', 'treads', 'sandEdge', 'boards', 'furrow', 'buriedChain', 'cable', 'chain', 'rail', 'grating', 'hatch', 'coil', 'coils', 'portsAlong', 'keelbed', 'shoal', 'ledge']);
export const made = (name, grey) => (k, ...a) => {
  const work = WORKS[name];
  if (!k.finished || k.muted || !work) return grey(k, ...a);
  k.muted = true; let out; try { out = grey(k, ...a); } finally { k.muted = false; }
  const was = k.still, foot = !LIES.has(name) && Array.isArray(a[0]) && a[0].length === 2 && k.stand?.(a[0]); k.still = true; try { work(k, ...a); } finally { k.still = was; if (foot) foot(); }
  return out;
};
