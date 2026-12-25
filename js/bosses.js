// Everyone who rules an island. A boss with no start, think or die of its own uses the saint's, in bossfight.js.
//   name, title   for the bar and the voyage chart
//   hp, spd, r, dmg, xp   replace the values of D.FOES.boss where given; zoom draws the camera back for the big ones
//   model({ M, body, add, lit })   builds the body (see bossmodel.js)
//   start(g, B), think(g, e, dt, d, ang, go), die(g, e)   the fight. g is the game
//   warm(g)   optional: meshes with the materials that only turn up in the middle of the fight, so they are compiled before it
import { bossModel } from './bossmodel.js';
import { stagModel, stagStart, stagThink, stagDie } from './boss_stag.js';

export const BOSSES = {
  aurelienne: { name: 'Aurelienne, the Kindly Light', title: 'the Kindly Light', model: bossModel },
  stag: {
    name: 'Florimond, the Well Fed',
    title: 'the Well Fed',
    r: 2.3,
    spd: 3.2,
    zoom: 1.12,
    hp: 4400,
    model: stagModel,
    start: stagStart,
    think: stagThink,
    die: stagDie,
import { lampModel, lampStart, lampThink, lampDie } from './boss_lamp.js';

export const BOSSES = {
  aurelienne: { name: 'Aurelienne, the Kindly Light', title: 'the Kindly Light', model: bossModel },
  lamp: {
    name: 'Ignace, the Lamplighter',
    title: 'the Lamplighter',
    hp: 4900,
    guise: ['Tending', 'Open', 'Guttering'],
    model: lampModel,
    start: lampStart,
    think: lampThink,
    die: lampDie,
  },
import { choir } from './boss_choir.js';

export const BOSSES = {
  aurelienne: { name: 'Aurelienne, the Kindly Light', title: 'the Kindly Light', model: bossModel },
  choir,
import { duel } from './boss_duel.js';

export const BOSSES = {
  aurelienne: { name: 'Aurelienne, the Kindly Light', title: 'the Kindly Light', model: bossModel },
  duel,
import { dragonModel, dragonStart, dragonThink, dragonDie } from './boss_dragon.js';

export const BOSSES = {
  aurelienne: { name: 'Aurelienne, the Kindly Light', title: 'the Kindly Light', model: bossModel },
  dragon: { name: 'Haemuri, the Almost Dragon', title: 'the Almost Dragon', hp: 4400, model: dragonModel, start: dragonStart, think: dragonThink, die: dragonDie },
};
