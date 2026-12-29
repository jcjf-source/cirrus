// Slot order is also the order of the four stops on a tracked hunt.
export const HUNT_SETS = [
  {
    id: 'turnkey', path: 'gaoler', variant: 'signature', name: 'The Turnkey’s Oath',
    hint: 'Fire through the pack and back away until two chains cut. Recall through the branded foe before its keys fade.',
    metric: 'Keys turned', four: 'Lock bursts',
    pieces: [['gloves',2,'Turnkey’s Grip'],['chest',3,'Keeper of the Keys'],['ring',1,'Split Shackle'],['boots',0,'Steps of the Watch']],
    bonuses: [
      'Each ordinary tether brands the first foe it cuts with a key, up to three per foe. A new key refreshes the 5 second timer. Recall through it to spend the keys for 85% damage each.',
      'Each key spent restores 4 Umbra and takes 0.75 seconds off Fowler’s Knot.',
      'Turn at least two keys together to strike a 3.5 metre circle for 180% damage and double guard damage.',
    ],
  },
  {
    id: 'portcullis', path: 'gaoler', variant: 'alternate', name: 'The Falling Gate',
    hint: 'Plant a fan, then aim Recall at a pack. The teeth close there. Recall one arrow to keep the usual return to your hand.',
    metric: 'Gates dropped', four: 'Aimed gates',
    pieces: [['helm',1,'Portcullis Visor'],['amulet',2,'The Counterweight'],['gloves',3,'Catch and Pawl'],['sword',5,'Iron Lattice']],
    bonuses: [
      'Recall at least two ordinary arrows to drop a gate at the return point after 0.55 seconds. It hits within 3.5 metres for 140% damage.',
      'The gate stuns lesser foes for 1 second and deals triple guard damage.',
      'With at least two ordinary arrows, aim Recall to gather the chains and drop the gate at your target instead of at your hand. An active feather still takes priority.',
    ],
  },
  {
    id: 'noonglass', path: 'marksman', variant: 'signature', name: 'Glass of the Meridian',
    hint: 'Shoot twice from beyond seven metres. Keep the gold sights lit and release your full draw as the diamond flashes.',
    metric: 'Sights spent', four: 'Second arrows',
    pieces: [['helm',1,'The Long Lens'],['sword',1,'Noon at Sea'],['chest',1,'Surveyor’s Brigandine'],['amulet',0,'Polished Meridian']],
    bonuses: [
      'Each of the first two basic shots that hits beyond 7 metres earns a sight for 4 seconds, up to two. A full draw at range spends them for 45% damage each.',
      'Spending both sights restores 8 Umbra and takes 2 seconds off Draw Dead.',
      'Spend both sights to send a second piercing shot down the same line after 0.4 seconds for 155% damage, or 245% on a perfect release.',
    ],
  },
  {
    id: 'foxfire', path: 'marksman', variant: 'alternate', name: 'The Fox’s Wedding',
    hint: 'Fight within five metres. Tap three times, then Recall through the mark. A fully drawn third shot lets the sparks go to waste.',
    metric: 'Fans released', four: 'Two-spark criticals',
    pieces: [['boots',1,'Dance of Foxes'],['gloves',0,'Quick Match'],['ring',3,'The Bride’s Ember'],['helm',3,'Mask of the Vixen']],
    bonuses: [
      'The first two basic shots within 5 metres each bank a spark for 3 seconds, up to two. Release the third early at this range to spend them on a 120° fan for 60% damage per spark.',
      'Each spark spent restores 5 Umbra and takes 1 second off In Flight.',
      'Far Sight moves within 5 metres. Spend two sparks for a guaranteed critical at 80% of full draw power, including charged bonuses. Only this shot sets a perfect White Hart once learned.',
    ],
  },
  {
    id: 'eyrie', path: 'falconer', variant: 'signature', name: 'The High Eyrie',
    hint: 'Call the familiar with a third shot. Let it swoop before you Recall so its first strike can bring two more birds from your pins.',
    metric: 'Diving strikes', four: 'Extra birds launched',
    pieces: [['sword',5,'The Fallow Wind'],['gloves',0,'Falconer’s Jess'],['boots',3,'Steps above the Crags'],['ring',2,'Band of the Crèche']],
    bonuses: [
      'The first hit of each summoned familiar marks a 2 metre circle for a diving strike after 0.45 seconds, dealing 105% damage.',
      'A dive that hits restores 5 Umbra and takes 1 second off Phantom Step.',
      'If three ordinary arrows are still out at the first hit, the two oldest pins each launch another hunting bird for 90% damage.',
    ],
  },
  {
    id: 'mews', path: 'falconer', variant: 'alternate', name: 'The Royal Mews',
    hint: 'Recall a pair of arrows to raise a perch. Stand in its circle and shoot. Move and Recall again to bring the perch with you.',
    metric: 'Perches raised', four: 'Perch summons',
    pieces: [['chest',2,'Keeper’s Mantle'],['helm',2,'Crown of Pinions'],['amulet',1,'Whistle of Ivory'],['gloves',2,'The Open Glove']],
    bonuses: [
      'Recall at least two ordinary arrows to raise a perch at the return point for 6 seconds. It sends a hawk for 85% damage.',
      'The first hit of the perch hawk restores 6 Umbra and takes 1 second off In Flight.',
      'The familiar no longer answers the third shot. Inside the 3 metre perch, each of the first two basic shots calls it instead.',
    ],
  },
];
