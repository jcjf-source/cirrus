// Everyone who rules an island. A boss with no start, think or die of its own uses the saint's, in bossfight.js.
//   name, title   for the bar and the voyage chart
//   hp, spd, r, dmg, xp   replace the values of D.FOES.boss where given; zoom draws the camera back for the big ones
//   model({ M, body, add, lit })   builds the body (see bossmodel.js)
//   start(g, B), think(g, e, dt, d, ang, go), die(g, e)   the fight. g is the game
//   guise   what the bar calls each phase. lines: the words over the gate, [name, sentence]
//   warm(g)   optional: meshes with the materials that only turn up in the middle of the fight, so they are compiled before it
import { bossModel } from './bossmodel.js';
import { stagModel, stagStart, stagThink, stagDie } from './boss_stag.js';
import { lampModel, lampStart, lampThink, lampDie } from './boss_lamp.js';
import { choir } from './boss_choir.js';
import { duel } from './boss_duel.js';
import { dragonModel, dragonStart, dragonThink, dragonDie } from './boss_dragon.js';

export const BOSSES = {
  aurelienne: { name: 'Aurelienne, the Kindly Light', title: 'the Kindly Light', model: bossModel },
  stag: {
    name: 'Florimond, the Well Fed',
    title: 'the Well Fed',
    lines: ['The Well Fed', 'He has never once been hungry. He would like you to know how grateful he is.'],
    guise: ['In blossom', 'Bare'],
    hp: 6600,
    dmg: 50,
    r: 2.3,
    spd: 3.2,
    zoom: 1.12,
    model: stagModel,
    start: stagStart,
    think: stagThink,
    die: stagDie,
  },
  lamp: {
    name: 'Ignace, the Lamplighter',
    title: 'the Lamplighter',
    lines: ['The Lamplighter', 'One flame for every soul that was saved. It has counted them. It has counted you.'],
    guise: ['Tending', 'Open', 'Guttering'],
    hp: 8400,
    dmg: 50,
    model: lampModel,
    start: lampStart,
    think: lampThink,
    die: lampDie,
  },
  choir: { lines: ['The Voice of All', 'They were each asked once whether they would like to sing. It was only polite.'], guise: ['In unison', 'In canon'], ...choir },
  duel: { lines: ['The First to Kneel', 'The ring has been swept. Somebody has been expecting you for a very long time.'], guise: ['Gilded', 'Cracked'], ...duel },
  dragon: {
    name: 'Haemuri, the Almost Dragon',
    title: 'the Almost Dragon',
    lines: ['The Almost Dragon', 'A thousand years of patience, and then it saw how easily the sun would fit.'],
    guise: ['Serpent', 'Almost'],
    hp: 7800,
    dmg: 50,
    model: dragonModel,
    start: dragonStart,
    think: dragonThink,
    die: dragonDie,
  },
};
