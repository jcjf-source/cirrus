// What each room asks for beyond the usual: how its floor is laid, whether it is let down and how far, what stands round it, which hall is the heart of its level.
// motif: the figure its floors are marked with; ice, stone: the cast of its lakes and its paving.
// aurora: how much of it there is; gloom: how dark the picture is developed; shelf, cave: a level that is nothing but ice, or lies inside it
// ring: what stands round its halls, rail: what runs along their edges (own.js); paving: how a side hall is laid
export const LAND = {
  'fresh-snow': { ring: 'fins', motif: 'rose', stone: [0.98, 0.98, 0.98], aurora: 1.2, 'rose-forecourt': { main: true, floor: 'flags' }, 'slit-deck': { floor: 'cross', sink: 0 }, 'brazier-parvis': { floor: 'flags' }, 'north-cloister': { floor: 'court', square: true }, 'south-buttress': { floor: 'cross' } },
  'the-footpath': { ring: 'tombs', rail: 'wall', motif: 'quatrefoil', paving: 'way', ice: [0.95, 1.1, 1.05], 'burial-shelf-court': { main: true, floor: 'court', square: true, steps: 5 } },
  'keep-it-dark': { ring: 'burnt', rail: 'rope', motif: 'ember', ice: [0.6, 0.62, 0.72], stone: [0.7, 0.72, 0.8], gloom: 0.9, aurora: 0.5, fire: 0.62, paving: 'flags', 'ember-altar-court': { main: true, floor: 'cross', sink: 0 }, 'arch-turn-se': { floor: 'cross' } },
  'burial-ground': { ring: 'graveyard', motif: 'moons', paving: 'graves', rail: 'iron', fire: 0.75, ice: [0.5, 0.55, 0.6], stone: [0.85, 0.9, 0.95], aurora: 0.3, 'sexton-court': { main: true, floor: 'lake', dim: true } },
  'the-pilgrimage': { ring: 'pilgrims', motif: 'trefoil', paving: 'maze', ice: [1.1, 1.15, 1.12], stone: [1.0, 1.0, 0.98], aurora: 0.7, 'glacier-chapel': { main: true, floor: 'maze' }, 'tie-beam': { floor: 'way' } },
  'high-water': { ring: 'organ', ice: [0.8, 1.1, 1.35], stone: [0.8, 0.88, 1], aurora: 1.6, 'icicle-rotunda': { main: true, sink: 1.15, steps: 7, reach: 16 }, 'sunken-ante': { sink: 1.15, steps: 7, reach: 14 }, 'glacier-ledge-e': { floor: 'cross' }, 'window-bay-w': { floor: 'lake' }, 'lower-seats': { floor: 'flags' } },
  'the-ice-house': { ring: 'coldStore', rail: 'block', motif: 'seven', paving: 'tiles', ice: [1.3, 1.35, 1.3], aurora: 0.4, 'bear-court': { main: true } },
  'the-last-aisle': { ring: 'lintels', motif: 'lozenge', stone: [1.1, 1.08, 1.05], aurora: 0.6, 'last-aisle-court': { main: true, floor: 'court', square: true }, 'broken-pier-yard': { floor: 'flags' }, 'congregation-south': { floor: 'flags' }, 'aisle-turn': { floor: 'way' } },
  'the-citadel': { ring: 'crown', rail: 'ice', motif: 'flake', ice: [0.8, 0.95, 1.5], stone: [0.75, 0.85, 1.05], aurora: 1.1, 'yselle-court': { main: true, dim: true }, 'melt-run-se': { floor: 'cross' }, 'crack-pier-ne': { floor: 'court' }, 'niche-ante-n': { floor: 'cross' } },
  'the-warrant': { ring: 'combed', motif: 'etched', ice: [1.25, 1.35, 1.35], shelf: true, aurora: 2, 'skater-court': { main: true, floor: 'shelf', dim: true } },
  'three-signs': { ring: 'screens', rail: 'glass', motif: 'whorl', ice: [0.75, 0.7, 1.1], stone: [0.85, 0.82, 0.95], aurora: 2.2, 'brazier-chapel': { main: true, floor: 'court' }, 'thumb-wing': { floor: 'cross' }, 'palm-wing': { floor: 'court' }, 'trident-w-hub': { floor: 'cross' }, 'forefinger': { floor: 'way' }, 'ring-finger': { floor: 'way' } },
  'behind-the-veil': { ring: 'grotto', rail: 'ice', motif: 'sun', ice: [0.6, 1.5, 1.35], stone: [0.82, 0.93, 0.97], cave: true, paving: 'melt', 'stranger-court': { main: true, dim: true } },
};
