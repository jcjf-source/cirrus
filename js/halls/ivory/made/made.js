// A part of the grey model and the finished thing that stands in its place. A visitor's level is built twice over: once without drawing, by the
// grey parts, which decide what can be walked into, and once by the finished ones, which decide nothing (rooms.js).
export const WORKS = {};
export const made = (name, grey) => {
  const part = (k, ...a) => { const work = !k.muted && k.finished && WORKS[name]; if (k.muted) k.note?.(name, a); if (!work) return grey(k, ...a); return k.low(a[0], () => work(k, ...a)); };
  part.grey = grey; return part;
};
