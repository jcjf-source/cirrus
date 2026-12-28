// Everyone who rules an island. A boss with no start, think or die of its own uses the saint's, in bossfight.js.
// Names and words are here from the start. The body and the fight arrive with loadBoss(id), only when somebody is about to need
// them: together they are half the size of the game.
//   name, title   for the bar and the voyage chart
//   hp, spd, r, dmg, xp   replace the values of D.FOES.boss where given; zoom draws the camera back for the big ones
//   guise   what the bar calls each phase. lines: the words over the gate, [name, sentence]
//   model({ M, body, add, lit })   builds the body (see bossmodel.js)
//   start(g, B), think(g, e, dt, d, ang, go), die(g, e)   the fight. g is the game
//   warm(g)   optional: meshes with the materials that only turn up in the middle of the fight, so they are compiled before it
import { PROTOTYPES } from './roster.js';
export const BOSSES = {
  aurelienne: { name: 'Aurelienne, the Kindly Light', title: 'the Kindly Light' },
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
  },
  lamp: {
    name: 'Ignace, the Lamplighter',
    title: 'the Lamplighter',
    lines: ['The Lamplighter', 'It has counted every flame twice. There is one more lamp than there are flames.'],
    guise: ['Tending', 'Open', 'Guttering'],
    hp: 8400,
    dmg: 50,
  },
  choir: {
    name: 'Evensong, the Voice of All',
    title: 'the Voice of All',
    lines: ['The Voice of All', 'They were each asked once whether they would like to sing. It was only polite.'],
    guise: ['In unison', 'In canon'],
  },
  duel: {
    name: 'Sorrel, the First to Kneel',
    title: 'the First to Kneel',
    lines: ['The First to Kneel', 'The ring has been swept. Somebody has been expecting you for a very long time.'],
    guise: ['Gilded', 'Cracked'],
  },
  dragon: {
    name: 'Haemuri, the Almost Dragon',
    title: 'the Almost Dragon',
    lines: ['The Almost Dragon', 'A thousand years of patience, and then he saw how easily the sun would fit.'],
    guise: ['Serpent', 'Almost'],
    hp: 7800,
    dmg: 50,
  },
  ...Object.fromEntries(Object.entries(PROTOTYPES).map(([id, def]) => [id, { ...def }])),
};

const shelf = async (who, sculpture) => {
  const [m, { default: mesh }] = await Promise.all([import('./boss_shelf.js'), sculpture]);
  await m.painted(who);
  return m.shelf[who](mesh);
};
// The same for those in the Painted Orchards
const orchard = async (who, body, sculpture) => {
  const [m, { default: mesh }] = await Promise.all([body, sculpture]);
  await m.painted(who);
  return m[who](mesh);
};
// Load only the corresponding court's painted rig and move set.
async function night(who, body, sculpture, fights) {
  const [rig, book] = await Promise.all([orchard(who, body, sculpture), fights]);
  return { ...rig, fight: book[who] };
}
const lamps = (who, sculpture) => night(who, import('./boss_lamps.js'), sculpture, import('./fight_lamps.js'));
const stair = (who, sculpture) => night(who, import('./boss_stair.js'), sculpture, import('./fight_stair.js'));
const FETCH = {
    wick: () => lamps('wick', import('./mesh/boss_wick.js')),
    bailiff: () => lamps('bailiff', import('./mesh/boss_bailiff.js')),
    snuffer: () => lamps('snuffer', import('./mesh/boss_snuffer.js')),
    uncounted: () => lamps('uncounted', import('./mesh/boss_uncounted.js')),
    precentor: () => stair('precentor', import('./mesh/boss_precentor.js')),
    soloist: () => stair('soloist', import('./mesh/boss_soloist.js')),
    rest: () => stair('rest', import('./mesh/boss_rest.js')),
    clapper: () => stair('clapper', import('./mesh/boss_clapper.js')),
    gleaner: async () => {
      const [body, { gleaner }] = await Promise.all([
        orchard('gleaner', import('./boss_gleaner.js'), import('./mesh/boss_gleaner.js')),
        import('./fight_gleaner.js'),
      ]);
      return { ...body, fight: gleaner };
    },
    banquet: async () => {
      const [body, { banquet }] = await Promise.all([
        orchard('banquet', import('./boss_banquet.js'), import('./mesh/boss_banquet.js')),
        import('./fight_banquet.js'),
      ]);
      return { ...body, fight: banquet };
    },
    widow: async () => {
      const [body, { widow }] = await Promise.all([
        orchard('widow', import('./boss_widow.js'), import('./mesh/boss_widow.js')),
        import('./fight_widow.js'),
      ]);
      await widow.load();
      return { ...body, fight: widow };
    },
    pippin: async () => {
      const [body, { pippin }] = await Promise.all([
        orchard('pippin', import('./boss_pippin.js'), import('./mesh/boss_pippin.js')),
        import('./fight_pippin.js'),
      ]);
      return { ...body, fight: pippin };
    },
    // A new model may reuse its existing court fight: these bring a body and nothing else
    pascal: () => shelf('pascal', import('./mesh/boss_pascal.js')),
    doves: () => shelf('doves', import('./mesh/boss_doves.js')),
    parasol: () => shelf('parasol', import('./mesh/boss_parasol.js')),
    guest: () => shelf('guest', import('./mesh/boss_guest.js')),
    aurelienne: () => import('./bossmodel.js').then(async (m) => (await m.painted(), { model: m.bossModel })),
    stag: () => import('./boss_stag.js').then(async (m) => (await m.painted(), { model: m.stagModel, start: m.stagStart, think: m.stagThink, die: m.stagDie, warm: m.stagWarm })),
    lamp: () => import('./boss_lamp.js').then(async (m) => (await m.painted(), { model: m.lampModel, start: m.lampStart, think: m.lampThink, die: m.lampDie, warm: m.lampWarm })),
    choir: () => import('./boss_choir.js').then(async (m) => (await m.painted(), m.choir)),
    duel: () => import('./boss_duel.js').then(async (m) => (await m.painted(), m.duel)),
    dragon: () => import('./boss_dragon.js').then((m) => ({ model: m.dragonModel, start: m.dragonStart, think: m.dragonThink, die: m.dragonDie })),
  },
  coming = {};
// after this, everything about the boss works at once. A dropped connection is tried again; it can also be asked for again later
export const loadBoss = (id) =>
  (coming[id] ??= (async () => {
    for (let n = 0; ; n++)
      try {
        const base = PROTOTYPES[id] && (await import('./boss_court.js')).court;
        const custom = await FETCH[id]?.();
        // An authored model replaces the borrowed rig and gets its own shatter geometry.
        // The move set, basic attack, title and encounter ID are independent of that choice.
        return Object.assign(BOSSES[id], base, custom?.model ? { body: null } : null, custom);
      } catch (e) {
        if (n > 2) {
          coming[id] = null;
          throw e;
        }
        await new Promise((r) => setTimeout(r, 600 * 2 ** n));
      }
  })());
