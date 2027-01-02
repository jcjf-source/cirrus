// One close study per harbour. Azimuth, elevation, target, radius and
// vertical field of view at 16:9. The chart selects the matching room.
export const details={
  'launch-bed': ['Launch winch', -47, 14, [24,1.81,-133], 10, 38],
  'warping-ground': ['Chain pier', -149, 13, [92,5,9], 18, 44],
  'lantern-foot': ['Storm lantern', -26.565, 10, [114, 5.86, -2], 22, 39],
  'capstan-court': ['Broken capstan', 24, 10, [-21.54, 7.4, -129.2], 17.9, 42],
  'pool-bed': ['Diving bell', -115, 13, [136,3.5,-42], 19, 42],
  'breach': ['The breach', -14, 7, [49, 11, -120], 17.8, 40],
  'nacre-bed': ['Nacre fan', 7, 13, [24, 5, 65.5], 27, 43],
  'muster-yard': ['Guns below decks', -136, 11, [14,7.6,-151], 21, 45],
  'quarterdeck': ['Vesper’s helm', -7, 8, [92,20.2,-121], 43, 42],
  'silt-basin': ['Sundered keel', 9, 11, [-63, 16, -16], 68, 43],
  'sighting-table': ['Shell shutter', 91, 17, [-71.5, 1.56, -20.3], 7.81, 39],
  'foundation-raft': ['Leaning light', -7, 13, [149.8, 12, -35.7], 39, 42],
};

// Elevated views of each court, looking along its painted approach.
export const panoramas={
  'launch-bed': ['salt-harbour', -47, 15, [30, 6.5, -118], 87, 42],
  'warping-ground': ['mooring', -141, 24, [94, 4, 31], 70, 41],
  'lantern-foot': ['keep-it-dark', -26.565, 21, [102, 6.75, 21], 74, 45],
  'capstan-court': ['anchor-watch', 18, 22, [-11, 9, -106], 79, 44],
  'pool-bed': ['pearl-divers', 12, 19, [157, 5, -33], 79, 43],
  'breach': ['high-water', -41, 25, [43, 11.4, -94], 76, 44],
  'nacre-bed': ['breakwater', -28, 23, [17, 4, 96], 74, 43],
  'muster-yard': ['admiralty-pier', -5, 19, [0, 9.8, -111], 73, 45],
  'quarterdeck': ['citadel', -30, 24, [91, 15, -101], 75, 42],
  'silt-basin': ['warrant', -12, 20, [-67, 8, 36], 84, 43],
  'sighting-table': ['three-signs', 31, 25, [-92, 4, -32], 70, 39],
  'foundation-raft': ['behind-the-veil', 1, 21, [134, 6, -15], 74, 42],
};
