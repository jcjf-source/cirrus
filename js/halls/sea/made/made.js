// A part of the grey model and the finished thing that stands in its place. The grey one still decides what can be walked into, so that the
// review models, the tests and the finished level can never disagree about where anything is.
export const WORKS = {};
export const made = (name, grey) => (k, ...a) => {
  const work = WORKS[name];
  if (!k.finished || k.muted || !work) return grey(k, ...a);
  k.muted = true; let out; try { out = grey(k, ...a); } finally { k.muted = false; }
  const was = k.still; k.still = true; try { work(k, ...a); } finally { k.still = was; }
  return out;
};
