// Everyone who rules an island. A boss with no start, think or die of its own uses the saint's, in bossfight.js.
//   name, title   for the bar and the voyage chart
//   hp, spd, r, dmg, xp   replace the values of D.FOES.boss where given
//   model({ M, body, add, lit })   builds the body (see bossmodel.js)
//   start(g, B), think(g, e, dt, d, ang, go), die(g, e)   the fight. g is the game
import { bossModel } from './bossmodel.js';
import { dragonModel, dragonStart, dragonThink, dragonDie } from './boss_dragon.js';

export const BOSSES = {
  aurelienne: { name: 'Aurelienne, the Kindly Light', title: 'the Kindly Light', model: bossModel },
  dragon: { name: 'Haemuri, the Almost Dragon', title: 'the Almost Dragon', hp: 4400, model: dragonModel, start: dragonStart, think: dragonThink, die: dragonDie },
};
