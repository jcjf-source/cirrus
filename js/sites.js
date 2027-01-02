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
  'lamps.arrival': ['The Tithe Door', 'Carry a flame from the centre to each lamp. Clear the guard.'],
  'lamps.west': ['Waxworks', 'Survive two waves. Draw the Knights into hot wax to soften their shields.'],
  'lamps.watch': ['The Last Taper', 'Guard the altar. Carry fire from the side lamps to mend it.'],
  'lamps.east': ['The Vigil', 'Stop the procession. Light a lamp to stun the escort.'],
  'lamps.tide': ['The Spindle', 'Lure the Tide across the burning wick. Step off the red line.'],
  'lamps.gate': ['The Unlit Nave', 'Light a lamp to soften the Wax Knight. Defeat both champions.'],
  'lamps.clue': ['The Shadow Play', 'Clear the wardens. Strike each projector as its light hits the screen.'],
  'stair.arrival': ['First Breath', 'Strike both bells and clear the guard.'],
  'stair.west': ['The Rehearsal', 'Survive two waves. Strike a bell to interrupt the Choir Prefect.'],
  'stair.watch': ['The Open Book', 'Guard the altar. Strike the bells to drive back the choir.'],
  'stair.east': ['The Bell Walk', 'Stop the procession. Strike a bell to stun the escort.'],
  'stair.tide': ['The Pendulum', 'Draw the Tide into the pendulum’s sweep. Step out before it swings.'],
  'stair.gate': ['Final Refrain', 'Topple the Stall with a bell. Defeat both champions.'],
  'stair.clue': ['The Silent Keys', 'Clear the wardens. Watch the keys, then walk the same sequence.'],
};
export const siteName = (id, fallback) => sites[id]?.[0] ?? fallback;
export const siteObjective = (node) => sites[node.id]?.[1];
export const secretHint = (realm) => realm === 'shelf' ? 'The empty fountain reflects somebody else.' :
  realm === 'orchards' ? 'Leave fruit on every offering plate.' :
  realm === 'lamps' ? 'Fix three beams on the screen.' :
  realm === 'stair' ? 'Repeat the pattern of the keys.' : 'Seek the three signs.';

export const localWaves = {
  'shelf.arrival': [{ usher: 2, wisp: 4 }],
  'shelf.clue': [{ mason: 1, keeper: 1, usher: 2 }],
  'orchards.arrival': [{ cherub: 2, gardener: 1, votary: 2 }],
  'orchards.west': [{ gardener: 1, maw: 1, cherub: 2 }, { gardener: 1, graft: 1, cherub: 2, maw: 1 }],
  'orchards.clue': [{ maw: 1, graft: 1, gardener: 1, cherub: 1 }],
  'lamps.arrival': [{ porter: 1, wickrunner: 1, votary: 2 }],
  'lamps.west': [{ porter: 1, waxknight: 1, wickrunner: 1 }, { waxknight: 2, lampthief: 1, wickrunner: 1 }],
  'lamps.clue': [{ lampthief: 1, porter: 1, wickrunner: 2 }],
  'stair.arrival': [{ prefect: 1, choir: 3, imp: 1 }],
  'stair.west': [{ imp: 1, page: 1, choir: 2 }, { prefect: 1, choir: 3, stall: 1, imp: 1 }],
  'stair.clue': [{ page: 1, imp: 1, stall: 1, choir: 2 }],
};
export const champions = {
  shelf: ['keeper', 'mason'], orchards: ['graft', 'gardener'],
  lamps: ['porter', 'waxknight'], stair: ['stall', 'imp'],
};
export const tideGuards = {
  'lamps.tide': ['wickrunner', 'porter', 'lampthief', 'waxknight'],
  'stair.tide': ['page', 'imp', 'choir', 'stall'],
};
export function sentries(id, wave) {
  const round = wave % 3;
  if (id === 'shelf.watch') return [
    { how: 'beam', usher: 2, wisp: 3 }, { how: 'drop', keeper: 1, votary: 2 }, { how: 'rise', runner: 1, wisp: 4 },
  ][round];
  if (id === 'orchards.watch') return [
    { how: 'drop', cherub: 1, votary: 2 }, { how: 'rise', gardener: 1, swarm: 6 }, { how: 'vault', graft: 1, cherub: 1 },
  ][round];
  if (id === 'lamps.watch') return [
    { how: 'beam', porter: 1, votary: 2 }, { how: 'rise', wickrunner: 2, swarm: 4 }, { how: 'vault', waxknight: 1, lampthief: 1 },
  ][round];
  if (id === 'stair.watch') return [
    { how: 'rise', imp: 1, votary: 2 }, { how: 'beam', prefect: 1, choir: 3 }, { how: 'drop', page: 1, stall: 1 },
  ][round];
}

export function procession(id) {
  if (id === 'shelf.east') return ['runner', 'wisp', 'wisp', 'wisp', 'wisp', 'usher', 'usher', 'keeper', 'sentinel'];
  if (id === 'orchards.east') return ['cherub', 'cherub', 'gardener', 'votary', 'graft', 'votary', 'votary', 'hart'];
  if (id === 'lamps.east') return ['wickrunner', 'wickrunner', 'porter', 'lampthief', 'votary', 'waxknight', 'votary', 'votary'];
  if (id === 'stair.east') return ['imp', 'imp', 'stall', 'choir', 'choir', 'prefect', 'choir', 'page', 'votary'];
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
      if (B.free && !B.free(spot.x, spot.z, r)) continue; // walls and furniture of a hall
      if ([...solids, ...reserved].every(s => Math.hypot(s.x - spot.x, s.z - spot.z) > s.r + r + 0.45)) return spot;
    }
  }
}
