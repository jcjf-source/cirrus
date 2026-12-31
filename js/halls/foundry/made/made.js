// A part of the grey model and the finished thing that stands in its place, as in the Ivory Throne (ivory/made/made.js). The register is the
// Foundry's own, because both realms have a pier, a lamp and a rail.
export const WORKS = {};
export const made = (name, grey) => {
  const part = (k, ...a) => { const work = !k.muted && k.finished && WORKS[name]; if (k.muted) k.note?.(name, a); if (!work) return grey(k, ...a); return k.low(a[0], () => work(k, ...a)); };
  part.grey = grey; return part;
};
