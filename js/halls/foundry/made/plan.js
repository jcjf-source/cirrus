// What each room asks for beyond the usual: whether its floor is let down and how far, what stands round it, and which hall is the heart of its level.
export const LAND = {
  'iron-apron': { 'weighing-apron': { main: true, motif: 'compass', veins: 'bracket', own: true }, 'mould-bay': { walls: 'furnace' } },
  'the-hammer': { 'four-pit-deck': { main: true, motif: 'wheel', engines: 'hammer' } },
  'keep-it-dark': { gloom: 0.74, 'wing-mould-court': { main: true, own: true, motif: 'grates', windows: true, storey: 9 }, 'pattern-floor': { windows: true } },
  'the-die': { 'rivet-rotunda': { main: true, motif: 'wheel', veins: 'seams', angels: 3, heated: 'ring', engines: 'press', clear: true, dome: true } },
  'hot-metal': { 'pouring-avenue': { main: true, storey: 8, arcade: [[90, -58.5], [138, -58.5], 6], sink: 0, over: [[[99, -54.6], [99, 10.6]], [[128, -54.6], [128, 10.6]]] } },
  'high-water': { 'quench-baths-deck': { main: true, motif: 'ripple', veins: 'bracket', angels: 2 } },
  'cooling-ponds': { 'quench-court': { main: true, clear: true, motif: 'ripple', storey: 8 } },
  'the-launch-rails': { 'launch-rails-court': { main: true, clear: true, motif: 'compass' } },
  'the-citadel': { 'oria-turntable': { main: true, motif: 'rose', own: true, heated: true, angels: 2 } },
  'the-warrant': { cranes: 2, 'wind-tunnel-deck': { veins: 'launch', gutter: 0.8, panel: 12, islands: [[-22.5, 0], [22.5, 0]], debris: 2.2, runs: [-1, 1].flatMap((z) => [[[-30, 9], [-24, 9], [-20, 13], [20, 13], [24, 9], [30, 9]], [[-9, 21], [-9, 17.4], [-7, 15.6], [7, 15.6], [9, 17.4], [9, 21]]].map((L) => L.map(([u, v]) => [u, v * z]))) },
    'broken-launch-deck': { main: true, veins: 'launch', gutter: 0.95, own: true, panel: 12, islands: true, quiet: [132, -62, 25], gap: [169, -32, 10], debris: 2.4 } },
  'three-signs': { 'three-pans-court': { main: true, motif: 'signs', veins: 'cross', own: true } },
  'behind-the-veil': { dark: true, gloom: 0.86, 'first-feather-court': { main: true, clear: true, veins: 'seams', own: true, angels: 1 } },
};
