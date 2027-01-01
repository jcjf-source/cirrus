// What each level asks for beyond the usual: which floor, how deep its court lies and where, how high the arches round it are, how much snow has blown in.
const flags = { floor: 'flags' };
export const LAND = {
  'the-causeway': { snow: 0.3, 'vacant-dais': { floor: 'chequer' }, 'outer-nave': { floor: 'chequer' } },
  'the-parade': { 'parade-square': { floor: 'grand', statues: 2 }, 'visor-row': { floor: 'chequer' } },
  'keep-it-dark': { dark: true, 'chapel-nave': { ...flags, walls: true, vault: true, storey: 9 } },
  'regimental-chapel': { 'standard-court': { ...flags, at: [0, 0], reach: 22.4, steps: 4, sink: 0.6 } },
  'the-sword-rack': { snow: 0.05, 'blade-hall': { ...flags, vault: true } },
  'high-water': { 'lists-tide-court': { ...flags, statues: 1 } },
  'the-lists': { 'measure-court': { ...flags, square: true, at: [0, 0], reach: 18.9, steps: 4, sink: 0.68 } },
  'audience-court': { 'great-door-court': { ...flags, vault: true, statues: 2 }, 'long-arcade': { floor: 'chequer', vault: true } },
  'the-citadel': { 'sorrel-seal-court': { ...flags, at: [0, 0], reach: 13.8, steps: 4, sink: 0.68, statues: 2 } },
  'the-warrant': { 'verdict-terrace': { ...flags, at: [0, 0], reach: 18.4, steps: 4, sink: 0.68 } },
  'three-signs': { 'witness-rotunda': { ...flags, at: [0, 0], reach: 7.8, steps: 3, sink: 0.5, vault: true, storey: 8 } },
  'behind-the-veil': { 'robing-rotunda': { floor: 'chequer', at: [0, 0], reach: 15.6, steps: 5, sink: 0.85, vault: true, statues: 1, medal: 12.6 } },
};
const MAIN = new Set(['vacant-dais', 'parade-square', 'chapel-nave', 'standard-court', 'blade-hall', 'lists-tide-court', 'measure-court', 'great-door-court', 'sorrel-seal-court', 'verdict-terrace', 'witness-rotunda', 'robing-rotunda']);
export const chief = (p) => p.boss || p.main || MAIN.has(p.id);
// another realm that builds with these parts brings its own table (foundry/made/plan.js)
export const landOf = (k, p = k.part) => (k.c.land ?? LAND[k.folder])?.[p.id] ?? {};
export const chequered = (folder, p) => chief(p);
