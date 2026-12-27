// "swarm" is a few half-grown wisps at the head of two or three dozen of the horde (tide.js), "crowd" that many asleep on their feet,
// and { tide: 1 } is everybody at once. how: rise (over the rim), drop (from the sky), beam, vault (a leap from below)
export const FIRST = {
  meadow: {
    stand: [
      { wisp: 4, votary: 1 },
      { usher: 1, votary: 1, choir: 1 },
    ],
    waves: [{ how: 'rise', swarm: 11 }, { tide: 1 }],
  },
  ruins: {
    stand: [{ votary: 3, choir: 1 }],
    waves: [
      { how: 'drop', votary: 2, choir: 2, weaver: 1 },
      { how: 'drop', sentinel: 1, choir: 1 },
      { how: 'rise', swarm: 16 },
    ],
  },
  grove: {
    stand: [{ hart: 1, crowd: 26 }],
    waves: [
      { how: 'rise', swarm: 12, choir: 3 },
      { how: 'vault', hart: 2, votary: 1 },
      { how: 'drop', votary: 3, candle: 1, lead: 1 },
    ],
  },
};
export const WAVES = [
  { how: 'drop', votary: 4, choir: 1 },
  { how: 'drop', votary: 3, candle: 1, wisp: 3 },
  { how: 'vault', hart: 2, choir: 1 },
  { how: 'beam', choir: 4, candle: 1 },
  { how: 'vault', hart: 1, votary: 2, choir: 2 },
  { how: 'rise', swarm: 9, votary: 2 },
  { how: 'drop', sentinel: 1, votary: 2 },
  { how: 'beam', weaver: 2, votary: 2 },
  { how: 'rise', swarm: 8, weaver: 1 },
  { how: 'drop', solarius: 1, choir: 2 },
  { how: 'beam', seraph: 1, votary: 2 },
  { how: 'beam', seraph: 1, wisp: 4 },
  { how: 'drop', bellbearer: 1, choir: 2 },
];

export const vaultPack = threat => threat > 1
  ? { solarius: 1, votary: 2, candle: 1, lead: 1 }
  : { votary: 3, candle: 1, lead: 1 };
