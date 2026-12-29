// The arena schools share six bindings. A technique can be borrowed
// from another school without giving up a fragment or tempered gear.
export const ARENA_PATHS = {
  castellan: {
    name: 'The Castellan', icon: 'fissure',
    summary: 'Brace as a blow lands, then shatter the enemy’s guard with a gilded counter.',
    opening: 'Start Earthsplitter just before an enemy hits you. Swing to spend the gold seal.',
    tip: 'Plant The Black Standard. Brace with Rampart as a blow lands, then swing under the banner.',
    kit: { fissure: 'rampart', whirl: 'pull', leap: 'crater', chain: 'round', roar: 'standard', night: 'crossroads' },
    talents: [
      ['Stand Fast', 'Brace while winding up Earthsplitter or your third swing. The first nonlethal enemy blow deals 60% less damage and grants a seal for 6 seconds. Your next swing to land spends it on a 210% shockwave with double guard damage.'],
      ['At the Gate', 'Perfect dodges also grant a seal. Each seal spent restores 8 Umbra.'],
      ['Paired Keys', 'Hold two seals. A perfectly released third swing that lands grants one before the shockwave.'],
      ['Sally Forth', 'Each seal spent takes 1.5 seconds off Black Chain and Eclipse Leap, including a second leap charge.'],
      ['Coronation', 'Spend two seals together to drop an iron crown on the impact half a second later. It deals 320% damage and launches lesser enemies.'],
    ],
  },
  bloodletter: {
    name: 'The Bloodletter', icon: 'chain',
    summary: 'Carve notches with your sword. Harvest them together in a spray of blood.',
    opening: 'Swing twice at the same foe, then hold Whirlwind to harvest both notches.',
    tip: 'Cut the front rank with two swings. Catch the wounded in Iron Tree, then aim Catherine Wheel at the trunk.',
    kit: { fissure: 'fork', whirl: 'wheel', leap: 'hunt', chain: 'irontree', roar: 'blood', night: 'rain' },
    talents: [
      ['Red Harvest', 'Every sword swing cuts a notch into each foe it hits. Stack up to three for 5 seconds. Whirlwind or Black Chain harvests all the notches on contact for 110% damage apiece.'],
      ['Serration', 'Harvest two or more notches to make the victim bleed for 4 seconds.'],
      ['First Press', 'A harvest of three restores 12 Umbra and mends 2% of your life, once a second. Boss recovery limits apply.'],
      ['Cut to the Bone', 'Earthsplitter and Eclipse Leap each carve a notch. Even split lines and a leap through a crowd carve only once per foe per cast.'],
      ['Red Ledger', 'Harvest three notches to fling blades at up to three nearby foes. Each deals 160% damage and opens one notch. Against a lone target, one blade returns to it. Once a second.'],
    ],
  },
  revenant: {
    name: 'The Revenant', icon: 'leap',
    summary: 'Leave a shade behind when you roll and strike from both sides of the court.',
    opening: 'Dodge through an enemy. Turn and swing back towards the blade you left behind.',
    tip: 'Dodge through the pack. Turn and send Pale Cutter towards the shade to cross its blade.',
    kit: { fissure: 'palecutter', whirl: 'blades', leap: 'passage', chain: 'leash', roar: 'encore', night: 'retinue' },
    talents: [
      ['Left Behind', 'Dodge leaves a shade for 4 seconds. Your next sword swing or Earthsplitter makes it cut a line to your strike for 205% damage. A fresh shade replaces the old one.'],
      ['The Empty Step', 'Eclipse Leap leaves a shade at takeoff. If a shade strikes a foe, regain 10 Umbra once per shade.'],
      ['Backstroke', 'Each shade cuts back down its line after 0.4 seconds for 115% damage.'],
      ['Second Shadow', 'Keep two shades at once. One swing commands them both.'],
      ['Court of the Absent', 'When two shade blades reach the same point, they draw lesser enemies in. After 0.6 seconds the crossing explodes for 330% damage.'],
    ],
  },
};

export const ARENA_TECHNIQUES = {
  rampart: {
    slot: 'fissure', name: 'Rampart',
    text: 'Raise a wall of stone across your front for 205% damage. Its spikes hurl foes into the air and deal triple guard damage.',
    tip: 'Stand three metres from the front rank. The wall rises across your aim, even when the target is far away.',
  },
  palecutter: {
    slot: 'fissure', name: 'Pale Cutter',
    text: 'Throw a moon blade 9 metres. It cuts through foes for 135% damage, then returns to you for another 135%.',
    tip: 'Dodge sideways after the throw. The blade aims at where you are when it turns.',
  },
  wheel: {
    slot: 'whirl', name: 'Catherine Wheel',
    text: 'Hold to spin a wheel of blades 3 metres ahead of you for 80% per hit. Steer it as you move. Enemies behind you are out of reach.',
    tip: 'Guide the wheel with the pointer or movement stick. Stand still on touch to track a nearby foe.',
  },
  passage: {
    slot: 'leap', name: 'Secret Passage',
    text: 'Cut a path through the air. Each foe beneath your flight takes 145% damage once. Land for a further 175% and stun nearby enemies.',
    tip: 'Aim just beyond a heavy foe to catch it with both the crossing cut and the landing.',
  },
  irontree: {
    slot: 'chain', name: 'Iron Tree',
    text: 'Plant a spike up to 7 metres away. Hooks gather lesser foes at its foot for 110% damage. The spike bursts 0.8 seconds later for another 110%.',
    tip: 'Aim at the enemy you want to hold in place. Champions and rulers resist the pull but take double guard damage from the hook.',
  },
  standard: {
    slot: 'roar', name: 'The Black Standard',
    text: 'Plant a banner as you gain Umbra and Crowd’s Roar. While the banner flies, enemy hits inside its ring deal 25% less damage to you. Lethal warnings still kill.',
    tip: 'The banner stays where you planted it. Draw the enemy into the gold ring and fight under its crest.',
  },
  crossroads: {
    slot: 'night', name: 'At the Crossroads',
    text: 'Call down one greatsword at your mark and four more in a cross a moment later. Each impact deals 320% damage.',
    tip: 'Strike a stationary target at the centre of the cross to overlap all five impacts.',
  },
  retinue: {
    slot: 'night', name: 'Midnight Retinue',
    text: 'Five spectral swords follow you. Every 0.7 seconds one sweeps the ground around you for 300% damage. Keep fighting as they fall.',
    tip: 'Leap or dodge into a fresh pack between strikes. The last sword sweeps a wider circle.',
  },
};

// Both the sheet and the actual hit use the same base multipliers. The
// channel still inherits Whirlwind’s speed and per-second resource cost.
const blows = {
  rampart:   { mult: 2.05, repeat: 1, unit: 'wall hit' },
  palecutter:{ mult: 1.35, repeat: 2, unit: 'per pass' },
  wheel:     { mult: .8, repeat: 1, unit: 'per hit' },
  passage:   { mult: 1.75, repeat: 1, unit: 'landing hit' },
  irontree:  { mult: 1.1, repeat: 2, unit: 'per hit' },
  standard:  { mult: 0, repeat: 1, unit: 'duration' },
  crossroads:{ mult: 3.2, repeat: 5, unit: 'per sword' },
  retinue:   { mult: 3, repeat: 5, unit: 'per sword' },
};
export const arenaPreview = mod => Object.hasOwn(blows, mod) ? blows[mod] : null;

export const ARENA_CROWNS = {
  c: {
    name: 'The Battering Ram', st: { ram: 1 },
    text: 'If a dodge is ready, Earthsplitter spends one charge to send a 230% shockwave around you. It deals triple guard damage.',
  },
  t: {
    name: 'The Flywheel', st: { flywheel: 1 },
    text: 'Move at half speed during Whirlwind. Release after four strikes to send a 210% cutting wave through enemies ahead.',
  },
  b: {
    name: 'The Last Hook', st: { lastHook: 1 },
    text: 'Black Chain can catch only one foe. Aim to choose it. The hook deals triple damage and makes the victim bleed for 4 seconds.',
  },
  w: {
    name: 'War Choir', st: { warChoir: 1 },
    text: 'Crowd’s Roar restores half as much Umbra. Its ring travels with you, striking each foe once for 180% damage and stunning lesser enemies.',
  },
  d: {
    name: 'The Narrow Gate', st: { narrowGate: 1 },
    text: 'Eclipse Leap travels at most 5 metres. A spectral sword falls at each end of the leap for 135% damage apiece.',
  },
  e: {
    name: 'King’s Judgement', st: { judgement: 1 },
    text: 'Nightfall takes 25% longer to recharge. It marks foes for 5 seconds. Swing at a marked foe to call down a 650% sword. Once per cast.',
  },
};
