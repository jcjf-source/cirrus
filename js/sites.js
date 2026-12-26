// Node IDs remain stable across the campaign, records, saves and practice.
const sites = {
  'shelf.arrival': ['Halcyon Steps', 'Break both blue urns and clear the guard.'],
  'shelf.west': ['Fountain Court', 'Survive two watches. Smash the spouts to stop the jets.'],
  'shelf.watch': ['The Last Fountain', 'Guard the altar. Break the spouts before the jets hit it.'],
  'shelf.east': ['Honour Guard', 'Intercept the crowned Runner and its escort. Let none pass.'],
  'shelf.tide': ['The Spillway', 'Draw the Tide into the jets. Step out before they fire.'],
  'shelf.gate': ['The Stair of Guests', 'Break the Mason’s cover. Defeat both champions.'],
  'shelf.clue': ['Still Water', 'Defeat the wardens. Find the reflection that draws first.'],
  'orchards.arrival': ['First Harvest', 'Cut both fruit boughs, take the pears and clear the guard.'],
  'orchards.west': ['The Trellis', 'Survive two waves. Turn the Maws against the Gardeners.'],
  'orchards.watch': ['The Grafting Stone', 'Guard the altar. Cut the boughs and take pears to mend it.'],
  'orchards.east': ['Ripe Avenue', 'Stop the harvest procession. Lead a pear into the escort.'],
  'orchards.tide': ['Windfall', 'Draw the Tide under falling pears. Collect the fruit.'],
  'orchards.gate': ['The Long Table', 'Deny the Hart its graft. Defeat both champions.'],
  'orchards.clue': ['A Place for Three', 'Defeat the wardens. Leave a pear on every plate.'],
};
export const siteName = (id, fallback) => sites[id]?.[0] ?? fallback;
export const siteObjective = (node) => sites[node.id]?.[1];
export const secretHint = (realm) => realm === 'shelf' ? 'The empty fountain reflects somebody else.' :
  realm === 'orchards' ? 'Leave fruit on every offering plate.' : 'Seek the three signs.';

export const localWaves = {
  'shelf.arrival': [{ usher: 2, wisp: 4 }],
  'shelf.clue': [{ mason: 1, keeper: 1, usher: 2 }],
  'orchards.arrival': [{ cherub: 2, gardener: 1, votary: 2 }],
  'orchards.west': [{ gardener: 1, maw: 1, cherub: 2 }, { gardener: 1, graft: 1, cherub: 2, maw: 1 }],
  'orchards.clue': [{ maw: 1, graft: 1, gardener: 1, cherub: 1 }],
};
export const champions = { shelf: ['keeper', 'mason'], orchards: ['graft', 'gardener'] };
export function sentries(id, wave) {
  const round = wave % 3;
  if (id === 'shelf.watch') return [
    { how: 'beam', usher: 2, wisp: 3 }, { how: 'drop', keeper: 1, votary: 2 }, { how: 'rise', runner: 1, wisp: 4 },
  ][round];
  if (id === 'orchards.watch') return [
    { how: 'drop', cherub: 1, votary: 2 }, { how: 'rise', gardener: 1, swarm: 6 }, { how: 'vault', graft: 1, cherub: 1 },
  ][round];
}

export function procession(id) {
  if (id === 'shelf.east') return ['runner', 'wisp', 'wisp', 'wisp', 'wisp', 'usher', 'usher', 'keeper', 'sentinel'];
  if (id === 'orchards.east') return ['cherub', 'cherub', 'gardener', 'votary', 'graft', 'votary', 'votary', 'hart'];
}

// Keep interactive scenery and all mandatory pickups clear of bridges,
// landmarks and other pickups. The central arenas normally have no solids.
export function freeSpace(B, x, z, solids, reserved = [], r = 1.3) {
  const a = Math.atan2(x - B.x, z - B.z);
  const d = Math.min(Math.hypot(x - B.x, z - B.z), B.r - r - 1);
  for (const travel of [d, d * 0.7, (B.r - r) * 0.85, 2]) {
    for (let j = 0; j < 24; j++) {
      const t = a + Math.ceil(j / 2) * (j % 2 ? 1 : -1) * Math.PI / 12;
      const spot = { x: B.x + Math.sin(t) * travel, z: B.z + Math.cos(t) * travel, r };
      if ([...solids, ...reserved].every(s => Math.hypot(s.x - spot.x, s.z - spot.z) > s.r + r + 0.45)) return spot;
    }
  }
}
