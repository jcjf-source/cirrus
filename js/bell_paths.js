// Older crews begin as Cantors. The other vows use the same masks and
// gear, so an equipped rite is still useful after a change of path.
export const BELL_PATHS = {
  cantor: {
    name: 'The Cantor', icon: 'whirl',
    summary: 'Spend souls to gather a choir. Conduct the dead with each swing of your bell.',
    opening: 'Spend your first soul on Last Rites. Land a bell swing within 6 seconds to send your singer into the fight.',
    tip: 'Fill your masks with Pilgrimage. Cast Passing Bell and land three swings to bring the choir down on the pack.',
    kit: { fissure: 'passing', whirl: 'watchman', leap: 'pilgrim', chain: 'summons', roar: 'votive', night: 'pilgrimage' },
    talents: [
      ['Call and Response', 'Each soul spent calls a singer, up to three. For 6 seconds each connecting bell swing sends one to strike for 125% damage.'],
      ['Counterpoint', 'Sending a singer adds one extra beat towards your next ivory soul.'],
      ['Coda', 'Send three singers within 8 seconds. The choir strikes the last spot for 220% damage and stuns lesser foes for 1 second.'],
      ['Descant', 'Send a singer with a perfectly timed third swing to call a second voice for 125% damage at no cost.'],
      ['Gloria', 'Each Coda earns one ivory soul and takes 3 seconds off the cooldown of Vespers.'],
    ],
  },
  martyr: {
    name: 'The Martyr', icon: 'roar',
    summary: 'Stake your last mask on a blood relic. Fight inside its circle to win your life back.',
    opening: 'Cast Pallbearer on a nearby foe with your last soul. Step into the relic’s circle and land a bell swing to break it.',
    tip: 'Cast Red Mass, spend your red soul on The Ossuary and step inside the relic to break both with a bell swing.',
    kit: { fissure: 'ossuary', whirl: 'widows', leap: 'hospice', chain: 'perjury', roar: 'redmass', night: 'matins' },
    talents: [
      ['Blood Relic', 'Spending your last soul or a red one places your relic at the cast site for 5 seconds. Land a bell swing from inside to burst it for 210% damage, or 340% for red.'],
      ['Stigmata', 'Breaking a relic mends 4% of your maximum life, or 10% for red. Boss healing limits apply.'],
      ['Bare Bones', 'Break a relic with a fully charged swing to earn one ivory soul.'],
      ['Open Wounds', 'Breaking a relic during Fervour makes its victims bleed and takes 2 seconds off Blood Tithe.'],
      ['Second Burial', 'A red relic, or any relic broken below 60% life, restores a dodge charge and erupts again after 0.7 seconds for 240% damage.'],
    ],
  },
  inquisitor: {
    name: 'The Inquisitor', icon: 'chain',
    summary: 'Bind a witness, collect evidence with your rites and pass sentence with the bell.',
    opening: 'Cast Pallbearer to name a witness. Strike the foe under the eye with your bell to spend the first proof.',
    tip: 'Cast The Summons, send Funeral March through your witness and strike it with the bell.',
    kit: { fissure: 'solace', whirl: 'cortege', leap: 'refuge', chain: 'summons', roar: 'dispense', night: 'pilgrimage' },
    talents: [
      ['Inquest', 'If no witness remains, Pallbearer curses one for 6 seconds. Each hit from Pallbearer, Last Rites or Vespers adds one proof, up to three. A bell swing spends them for 145% area damage each.'],
      ['Next of Kin', 'If a witness dies before your swing, its curse and proofs pass to a nearby foe for the time remaining.'],
      ['Reprieve', 'Spend two or more proofs together to restore one dodge charge and take 3 seconds off False Witness.'],
      ['The Gavel', 'A fully charged swing adds one proof before it passes sentence.'],
      ['Final Appeal', 'Spend three proofs together to strike the same ground again for 280% damage after half a second and curse one survivor.'],
    ],
  },
};

// Keep the numbers used by the stat sheet and by a live cast together.
// A conditional echo, returning spirit or player-triggered burst is extra.
export const BELL_PREVIEWS = {
  passing: { mult: 2.4, unit: 'per soul', repeat: 1 },
  ossuary: { mult: 1, unit: 'first hit per soul', repeat: 1 },
  cortege: { mult: 1.55, unit: 'per shade', repeat: 3 },
  watchman: { mult: 1.85, unit: 'per watch', repeat: 3 },
  hospice: { mult: .7, unit: 'per pulse', repeat: 4 },
  summons: { mult: 1.25, unit: 'curse hit', repeat: 1 },
  redmass: { mult: 1.05, unit: 'per wave', repeat: 1 },
  pilgrimage: { mult: 2.25, unit: 'per peal', repeat: 3 },
};

export const BELL_TECHNIQUES = {
  passing: { slot: 'fissure', name: 'Passing Bell',
    text: 'Spend every soul. Each blasts a new foe within 7 metres of the last for 240% damage. Alone, a foe takes them all. At three souls the bell returns to the first spot for 390%.',
    tip: 'Aim at the front of a line to carry the toll through the pack. Curse a boss first to set the return point.' },
  ossuary: { slot: 'fissure', name: 'The Ossuary',
    text: 'Spend every soul to bury a seal for 100% damage per soul. Hit a foe inside with your bell to burst it for another 270% per soul. After 2.4 seconds or on recast it bursts for only 140% per soul.',
    tip: 'Step close and swing through the ivory ring. A single foe inside is enough to break it.' },
  cortege: { slot: 'whirl', name: 'Funeral March',
    text: 'Spend one soul to march three shades through your target in a straight line. Each hammer deals 155% damage and batters guard.',
    tip: 'Face down a crowded bridge or time the march for a stationary ruler to land all three blows.' },
  watchman: { slot: 'whirl', name: 'The Watchman',
    text: 'Spend one soul to guard a fixed post for 5 seconds. Once a second, if a foe is present, a shade strikes for 185% damage and staggers lesser foes. Three strikes or a recast ends the watch.',
    tip: 'Plant the post in a doorway and lure a second group into it. The shade saves its strength while the post is empty.' },
  hospice: { slot: 'leap', name: 'House of Mercy',
    text: 'Spend one ivory soul to bless the ground at your feet. Four pulses a second apart deal 70% damage each and heal 6.5% of your maximum life when you are inside.',
    tip: 'Roll out to escape a heavy blow. Step back into the silver circle before the next pulse to recover.' },
  summons: { slot: 'chain', name: 'The Summons',
    text: 'Curse a witness for 8 seconds and draw up to eight nearby lesser foes towards it. Strike the witness with your bell to repeat the blow on the crowd and count twice towards a soul.',
    tip: 'Choose a stubborn foe at the edge of your reach. The witness holds still as the court closes in.' },
  redmass: { slot: 'roar', name: 'Red Mass',
    text: 'Trade 25% of maximum life for a red soul, Umbra and Fervour. Your next three connecting bell swings during Fervour cast blood waves through foes up to 11 metres away for 105% damage each.',
    tip: 'Strike the front rank to send a wave behind them. Missed swings keep the wave ready.' },
  pilgrimage: { slot: 'night', name: 'Pilgrimage',
    text: 'Walk at 65% speed while three peals seek your witness or your current target. Each deals 225% damage in a small circle and earns one ivory soul on hit. Dodge to stop.',
    tip: 'Curse a fleeing ruler to keep the peals trained on it. With no target they fall at your feet.' },
};

export const BELL_CROWNS = {
  c: { name: 'The Bell Rope', st: { bellRope: 1 },
    text: 'Last Rites loses 25% radius. Cast Pallbearer within 4 seconds to strike the line from the first blast to the shade for 170% damage per soul spent on Last Rites.' },
  t: { name: 'The Nameless Grave', st: { bellGrave: 1 },
    text: 'Pallbearer summons at your feet instead of at range. A second hammer falls on that spot after 1 second for 260% damage.' },
  b: { name: 'Cross-Examination', st: { bellOath: 1 },
    text: 'False Witness lasts just 4 seconds. Two bell swings can trigger its curse before it expires. Each swing spends only the proofs you have gathered.' },
  w: { name: 'Wine into Blood', st: { bellWine: 1 },
    text: 'Blood Tithe turns all ivory souls red. They cannot heal you. Each red soul spent sends a 135% damage pulse from your bell.' },
  d: { name: 'Borrowed Time', st: { bellGrace: 1 },
    text: 'Absolution heals half as much. Land a fully charged bell swing within 4 seconds to reclaim the ivory soul and take 5 seconds off Blood Tithe.' },
  e: { name: 'The Black Office', st: { bellOffice: 1 },
    text: 'Each peal of Vespers echoes on your witness for 160% damage. The entire channel can earn only one soul.' },
};
