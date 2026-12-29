// A Penitent can complete one habit and wear three pieces of the other.
// The base and the slot belong to the piece, even when its vow is dormant.
export const BELL_SETS = [
  {
    id: 'belfry', path: 'cantor', variant: 'signature',
    name: 'Belfry of Dawn', metric: 'Chords struck', four: 'Double chimes',
    hint: 'Spend three souls together, then land three swings. Keep the last foe between you and the rest of the pack.',
    pieces: [
      ['sword', 1, 'The Daybell'], ['helm', 2, 'Crown of Morning'],
      ['chest', 2, 'First Light Mantle'], ['amulet', 2, 'Golden Clapper'],
    ],
    bonuses: [
      'Each singer you send strikes a chord through foes between you and its target for 80% damage.',
      'Each chord restores 4 Umbra and gives the remaining singers 2 extra seconds.',
      'Every third chord calls twin bells over the target. They strike after 0.4 and 0.8 seconds for 145% damage each.',
    ],
  },
  {
    id: 'wayfarer', path: 'cantor', variant: 'alternate',
    name: 'The Wandering Choir', metric: 'Compass shots', four: 'Singers sent by moving',
    hint: 'Spend souls and walk out of the compass rose. At four pieces, circle a foe to send your whole choir on the move.',
    pieces: [
      ['chest', 1, 'Coat of the Lost Road'], ['gloves', 2, 'Guiding Hands'],
      ['boots', 0, 'Milewalkers'], ['ring', 2, 'Ring of True North'],
    ],
    bonuses: [
      'Spending souls plants a compass rose for 6 seconds. Move 3 metres from it to shoot your target within 11 metres for 140% damage, once per rose.',
      'A compass shot restores 8 Umbra and takes 1 second off Pallbearer.',
      'Only compass shots send singers. Each shot pierces the line to its target and replants the rose for as long as singers remain.',
    ],
  },
  {
    id: 'bloodglass', path: 'martyr', variant: 'signature',
    name: 'Bloodglass Reliquary', metric: 'Relics shattered', four: 'Shards recalled',
    hint: 'Break a red relic inside a crowd. At four pieces, strike a foe on the far side to sweep the shards back through the pack.',
    pieces: [
      ['sword', 2, 'The Ruby Censer'], ['helm', 4, 'Veil of Splinters'],
      ['gloves', 4, 'Glazier’s Grasp'], ['ring', 1, 'Heart in Glass'],
    ],
    bonuses: [
      'Breaking a relic scatters glass in a 4 metre circle for 105% damage, or 165% for red.',
      'The glass opens a bleeding wound on every foe it strikes.',
      'Your next bell hit within 4 seconds draws the shards from the relic to that foe. The line deals 310% damage, or 430% for red.',
    ],
  },
  {
    id: 'pyre', path: 'martyr', variant: 'alternate',
    name: 'The Burning Wake', metric: 'Relics ignited', four: 'Landing blasts',
    hint: 'Roll through the relic on your way out of danger. At four pieces, aim the end of your roll at the next pack.',
    pieces: [
      ['helm', 1, 'Coalbright Visor'], ['chest', 3, 'Cloak of Cinders'],
      ['boots', 1, 'Ashen Footfalls'], ['amulet', 4, 'Ember on a Chain'],
    ],
    bonuses: [
      'Roll into or across your relic to ignite its circle for 140% damage. Each relic ignites once.',
      'Igniting a relic restores 8 Umbra and takes 1.5 seconds off Blood Tithe.',
      'Only a roll breaks the relic. The ground where your roll ends erupts for 390% damage and stuns lesser foes for 1 second.',
    ],
  },
  {
    id: 'censure', path: 'inquisitor', variant: 'signature',
    name: 'The Court of Censure', metric: 'Cases judged', four: 'Greatswords',
    hint: 'Gather proofs before striking the witness. At four pieces, track the blade count and spend the third proof in a crowd.',
    pieces: [
      ['helm', 1, 'The High Judge'], ['chest', 4, 'Robes of Office'],
      ['gloves', 3, 'Hands of the Court'], ['amulet', 1, 'The Lead Seal'],
    ],
    bonuses: [
      'Each sentence calls a blade down on the witness for 65% area damage per proof spent.',
      'Recover 3 Umbra per proof spent.',
      'Every third proof spent drops a greatsword after 0.5 seconds for 310% area damage and stuns lesser foes for 1 second. Spare proofs carry over.',
    ],
  },
  {
    id: 'blackmail', path: 'inquisitor', variant: 'alternate',
    name: 'Letters of Blackmail', metric: 'Letters delivered', four: 'Sentences by rite',
    hint: 'Name a witness with Pallbearer. At four pieces, write proofs with the bell, then send one more rite to collect from a distance.',
    pieces: [
      ['sword', 5, 'The Silent Courier'], ['gloves', 0, 'Ink on Ivory'],
      ['boots', 4, 'Midnight Errand'], ['ring', 4, 'Signet of Secrets'],
    ],
    bonuses: [
      'Every proof written by Last Rites, Pallbearer or Vespers sends a letter to the witness for 75% damage.',
      'Each letter extends the curse by 0.75 seconds, up to 2.25 extra seconds per curse.',
      'Bell swings write proofs instead of spending the curse. At three proofs, a rite hit sends the final letter, passes sentence and strikes the line for 230% damage.',
    ],
  },
];
