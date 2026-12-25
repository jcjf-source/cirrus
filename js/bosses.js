// Everyone who rules an island. A boss with no start, think or die of its own uses the saint's, in bossfight.js.
//   name, title   for the bar and the voyage chart
//   hp, spd, r, dmg, xp   replace the values of D.FOES.boss where given
//   model({ M, body, add, lit })   builds the body (see bossmodel.js)
//   start(g, B), think(g, e, dt, d, ang, go), die(g, e)   the fight. g is the game
//   warm(g)   optional: meshes with the materials that only turn up in the middle of the fight, so they are compiled before it
import { bossModel } from './bossmodel.js';

export const BOSSES = {
  aurelienne: { name: 'Aurelienne, the Kindly Light', title: 'the Kindly Light', model: bossModel },
};
