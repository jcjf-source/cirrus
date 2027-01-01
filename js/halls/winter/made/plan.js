// What each room asks for beyond the usual: how its floor is laid, whether it is let down and how far, what stands round it, which hall is the heart of its level
export const LAND = {
  'fresh-snow': { 'rose-forecourt': { main: true, floor: 'cross', around: 'ruin' }, 'slit-deck': { floor: 'cross', sink: 0 } },
  'footpath': { 'burial-shelf-court': { main: true, floor: 'cross' } },
  'keep-it-dark': { gloom: 0.82, 'ember-altar-court': { main: true, floor: 'cross', sink: 0 } },
  'burial-ground': { 'sexton-court': { main: true, floor: 'lake', dim: true } },
  'pilgrimage': { 'glacier-chapel': { main: true } },
  'high-water': { 'icicle-rotunda': { main: true }, 'sunken-ante': {} },
  'ice-house': { 'bear-court': { main: true } },
  'last-aisle': { 'last-aisle-court': { main: true } },
  'the-citadel': { 'yselle-court': { main: true, dim: true } },
  'the-warrant': { shelf: true, 'skater-court': { main: true, floor: 'shelf', dim: true } },
  'three-signs': { 'brazier-chapel': { main: true } },
  'behind-the-veil': { cave: true, 'stranger-court': { main: true, dim: true } },
};
