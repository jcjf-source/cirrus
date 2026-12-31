// What each room asks for beyond the usual: whether its floor is let down and how far, what stands round it, and which hall is the heart of its level.
export const LAND = {
  'iron-apron': { 'weighing-apron': { main: true }, 'mould-bay': { walls: 'furnace' } },
  'the-hammer': { 'four-pit-deck': { main: true, storey: 9 } },
  'keep-it-dark': { gloom: 0.74, 'wing-mould-court': { main: true, windows: true, storey: 9 }, 'pattern-floor': { windows: true } },
  'the-die': { 'rivet-rotunda': { main: true, angels: 3, heated: true, storey: 8 } },
  'hot-metal': { 'pouring-avenue': { main: true, sink: 0 } },
  'high-water': { 'quench-baths-deck': { main: true, angels: 2 } },
  'cooling-ponds': { 'quench-court': { main: true, storey: 8 } },
  'the-launch-rails': { 'launch-rails-court': { main: true } },
  'the-citadel': { 'oria-turntable': { main: true, heated: true, angels: 2 } },
  'the-warrant': { 'broken-launch-deck': { main: true } },
  'three-signs': { 'three-pans-court': { main: true } },
  'behind-the-veil': { dark: true, gloom: 0.86, 'first-feather-court': { main: true, angels: 1 } },
};
