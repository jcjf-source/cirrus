// The two suits of a school share one slot. A full oath leaves room for
// three pieces of its counterpart, even when one of them is the blade.
export const ARENA_SETS = [
  {
    id: 'sunkeep', path: 'castellan', variant: 'signature', name: 'Oath of the Sunkeep',
    hint: 'Raise your walls with a Reprisal. Stay inside, catch another blow and aim your next counter through the crowd.',
    metric: 'Keeps raised', four: 'Piercing bolts',
    pieces: [
      ['sword', 3, 'Key of High Noon'],
      ['helm', 2, 'The Sunward Crown'],
      ['chest', 4, 'Gate of Seven Lions'],
      ['ring', 0, 'The Last Castellan'],
    ],
    bonuses: [
      'Reprisal raises a keep at impact for 5 seconds. Take 20% less damage from enemy blows within 4 metres of its centre.',
      'Inside the keep, your first and second swings can also brace.',
      'Use Reprisal from inside your keep to fire a piercing bolt 10 metres for 220% damage per seal and triple guard damage.',
    ],
  },
  {
    id: 'breach', path: 'castellan', variant: 'alternate', name: 'The Breach Company',
    hint: 'Roll to load your lance, then drive Earthsplitter through the line. Once you learn Paired Keys, brace before rolling to spend two seals.',
    metric: 'Lances fired', four: 'Lance blasts',
    pieces: [
      ['chest', 3, 'The Sapper’s Mantle'],
      ['gloves', 1, 'Powder Burns'],
      ['boots', 0, 'March of Cinders'],
      ['amulet', 1, 'The First Brick'],
    ],
    bonuses: [
      'Roll to arm Earthsplitter for 3 seconds. It fires a lance 11 metres through foes for 150% damage.',
      'The first foe the lance hits grants one seal.',
      'Swings save your seals. The lance spends them on Reprisal at the first foe hit, adding a blast for 170% damage with one seal or 600% with two.',
    ],
  },
  {
    id: 'roseglass', path: 'bloodletter', variant: 'signature', name: 'Roseglass Garden',
    hint: 'Harvest a deep cut, then slash the rose before it fades. A full harvest grows a second bloom.',
    metric: 'Roses shattered', four: 'Second blooms',
    pieces: [
      ['helm', 4, 'The Thorn Bride'],
      ['chest', 3, 'Climbing Briar'],
      ['boots', 4, 'Petals Underfoot'],
      ['amulet', 3, 'Heart of the Hothouse'],
    ],
    bonuses: [
      'Harvest at least two notches to grow a rose for 4 seconds. Swing at its bearer to shatter it for 150% area damage. One rose per swing.',
      'The shatter cuts one notch into each survivor and makes them bleed.',
      'Harvest three to grow a double rose. A second burst at the same spot deals 260% damage after 0.55 seconds.',
    ],
  },
  {
    id: 'loom', path: 'bloodletter', variant: 'alternate', name: 'The Red Loom',
    hint: 'Spin to stitch three notches into the front rank. Swing through a stitched foe to harvest the row.',
    metric: 'Threads drawn', four: 'Sword harvests',
    pieces: [
      ['sword', 2, 'The Seam Ripper'],
      ['gloves', 3, 'Weaver’s Knuckles'],
      ['boots', 0, 'Treadles of Bone'],
      ['ring', 1, 'Ivory Bobbin'],
    ],
    bonuses: [
      'Swing at a notched foe to draw a cutting thread 9 metres through the line for 100% damage. Once per swing.',
      'The thread pulls lesser foes towards you and deals double guard damage.',
      'Reverse the harvest. Whirlwind and Black Chain cut a notch on each hit. Sword swings harvest instead of cutting.',
    ],
  },
  {
    id: 'parallax', path: 'revenant', variant: 'signature', name: 'The Twin Moons',
    hint: 'Send two shades together or follow one quickly with another. Their crescents meet in an eclipse.',
    metric: 'Moons called', four: 'Eclipses',
    pieces: [
      ['sword', 5, 'Far Side of Winter'],
      ['helm', 1, 'Crown of Tides'],
      ['gloves', 2, 'The Pale Sisters'],
      ['ring', 2, 'A Sliver of Night'],
    ],
    bonuses: [
      'Each shade that strikes a foe calls a crescent across its cut after 0.35 seconds for 130% damage. Once per shade.',
      'The crescent draws lesser foes within 4 metres into its path before it strikes.',
      'Call two crescents within 4 seconds to eclipse the second impact for an extra 290% area damage.',
    ],
  },
  {
    id: 'wake', path: 'revenant', variant: 'alternate', name: 'The Drowned Procession',
    hint: 'Roll past the pack, then hit with Whirlwind to light a lantern for each shade. Lead the lights into the next wave.',
    metric: 'Lanterns lit', four: 'Lantern bursts',
    pieces: [
      ['helm', 4, 'Ferryman’s Veil'],
      ['chest', 2, 'The Sunken Chapel'],
      ['boots', 1, 'Footsteps on Water'],
      ['amulet', 1, 'Last Light Ashore'],
    ],
    bonuses: [
      'Hit with Whirlwind while shades wait. Each shade lights one lantern at impact. It pulses four times over 2 seconds for 55% area damage per pulse.',
      'Lanterns follow you and draw lesser foes into each pulse.',
      'Only Whirlwind hits command your shades. Each lantern bursts for another 200% damage when it goes out.',
    ],
  },
];
