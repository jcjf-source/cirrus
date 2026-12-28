// Settings for the damage bot. Edit, save, then run:
//
//   node tools/damage-bot.mjs
//
// It plays the game's real combat code, so changes you make in js/ show up
// here too. Nothing in this file changes the game itself.
// Every name you can use is printed by:  node tools/damage-bot.mjs --list

export default {
  /* ---------- the test ---------- */
  // 'dummy'  one target that never moves or fights back, under boss rules
  // 'crowd'  several ordinary enemies standing still, replaced as they fall
  // or any practice pack or boss: 'fountain', 'trellis', 'pascal', 'doves' ...
  targets: ['dummy', 'crowd', 'pascal'],
  runs: 5,            // fights per target. More runs, steadier averages
  seconds: 60,        // how long to hit the dummy or the crowd
  fightLimit: 240,    // give up on a real fight after this long
  seed: 1,            // same seed, same luck. Change it to reroll
  dummyLife: 20000,   // the dummy refills when it falls, so effects tied to enemy life still count
  crowd: { kind: 'votary', count: 5, life: 2000 },

  /* ---------- the hero ---------- */
  level: 11,
  tier: 1,            // enemy tier, as shown on the chart. Gear follows it
  // plain (rares, no stars), finish, quake, spin, bleed or night.
  // These are the Test builds from Practice. Everything below changes the kit.
  kit: 'plain',
  itemLevel: 'auto',  // or a number, to wear the same gear against every target
  gear: {
    // sword: { base: 'Moonhook', lines: 'crit critd dmg', temper: 3 },
    // ring: { power: 'plague' },     a mythic power
    // gloves: { set: 'storm' },      a set piece
    // helm: { boss: 'doves' },       a boss's signature rare
  },
  bonus: {
    // Extra stats on top of the gear. 0.1 is 10%.
    // crit: 0.1,
  },
  // Leave these out to use the kit's own choices.
  // stars: 'c1 c3 c5 c6',            in the order you would buy them
  // mods: { fissure: 'after', night: 'rain' },
  // fragment: { id: 'verse', skill: 'fissure', eclipse: false },

  /* ---------- how the bot plays ---------- */
  // It uses the first skill in this list that is ready and in reach, and
  // swings the sword otherwise. Reorder, delete or add conditions.
  //   when   b => true or false. b has: umbra, life, targetLife (all 0 to 100), near (enemies
  //          within 6 m), gap (metres), roar (seconds left), combo (0, 1 or 2 for the
  //          next swing), bleeding, open, time and cooldown('night')
  //   range  metres to the target's edge, if you want more or less than usual
  //   hold   seconds to keep spinning, for whirl
  skills: [
    { use: 'roar' },
    { use: 'night' },
    { use: 'chain' },
    { use: 'leap' },
    // { use: 'whirl', hold: 2, when: b => b.near >= 3 && b.umbra > 50 },
    // Keeps enough Umbra back when Nightfall (60) is nearly ready.
    { use: 'fissure', when: b => b.umbra > 85 || b.cooldown('night') > 5 },
  ],
  thirdBlow: 'quick', // quick, held (charged until it falls by itself) or perfect (released on the gold gleam)
  reaction: 0.1,      // seconds before the bot notices a skill is ready
  invulnerable: true, // false lets enemies hurt and kill the bot
  drinkBelow: 40,     // drink Duskwater under this % life
  dodge: 0,           // share of ground warnings it rolls out of, 0 to 1

  /* ---------- try out new numbers ---------- */
  // Any number in the game's tables: skills, foes, bosses, stars, affixes, bases, sets.
  tune: {
    // 'skills.fissure.mult': 2.4,
    // 'skills.night.cd': 20,
    // 'stars.c1.st.inc': 0.15,
    // 'bosses.pascal.hp': 5000,
  },
  // Multiply everything one source deals, using the names in the report.
  damage: {
    // heavy: 1.2,
    // whirl: 0.9,
  },

  /* ---------- compare ideas side by side ---------- */
  // Each entry is played with the same luck as the settings above. It can change any of them.
  compare: {
    'Earthsplitter 2.1 to 2.5': { tune: { 'skills.fissure.mult': 2.5 } },
    'Perfect third blows': { thirdBlow: 'perfect' },
  },
};
