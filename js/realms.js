// The voyage: four realms, what lives in them, and the omens that hang over an island.

// kinds of target: clears, elites, chests, omens (omens on islands you put out), tier (put out an island this high)
// Each realm lasts `tiers` tiers, the last one for ever. One that is `parked` is left out of the voyage, and the others move up.
const ROUTE = [
  {
    id: 'shelf',
    name: 'The Halcyon Shelf',
    tiers: 3,
    story: 'The outermost islands, kept pretty for visitors. The lamps are new. The scorch marks under them are not.',
    end: 'The Shelf is dark. Further up, someone has already lit another.',
    pals: ['halcyon'],
    omens: ['horde', 'swift', 'dry'],
    goal: { kind: 'clears', n: 3, text: 'Put out 3 islands' },
    packs: [{ wisp: 6, choir: 1 }, { votary: 4 }, { hart: 1, wisp: 4 }, { choir: 3, wisp: 3 }, { votary: 2, choir: 2 }, { votary: 3, candle: 1 }, { sentinel: 1, wisp: 3 }, { weaver: 1, votary: 2 }, { seraph: 1, wisp: 3 }],
  },
  {
    id: 'orchards',
    name: 'The Painted Orchards',
    parked: true, // until it has been painted
    tiers: 3,
    story: 'Everything here ripens at once. The Dawnharts are fed by hand, and nobody will say whose.',
    end: 'The harts have stopped coming when they are called.',
    pals: ['amber', 'dawn'],
    omens: ['swift', 'splinter', 'elite', 'breath'],
    goal: { kind: 'elites', n: 12, text: 'Bring down 12 champions' },
    packs: [
      { hart: 2, wisp: 3 },
      { hart: 2, choir: 1 },
      { wisp: 7, votary: 1 },
      { hart: 1, votary: 3 },
      { hart: 1, choir: 2, candle: 1 },
      { hart: 3 },
      { sentinel: 1, hart: 1 },
      { weaver: 2, wisp: 3 },
      { seraph: 1, hart: 1 },
    ],
  },
  {
    id: 'lamps',
    name: 'The Thousand Lamps',
    tiers: 3,
    story: 'One flame for every soul that was saved. You have read the tithe rolls. There are more flames than names.',
    end: 'A thousand small, dark, peaceful rooms.',
    pals: ['dusk', 'amber', 'lilac'],
    omens: ['mend', 'ash', 'tough', 'glare'],
    goal: { kind: 'chests', n: 2, text: 'Break open 2 forgotten tithes' },
    packs: [
      { votary: 4, candle: 1 },
      { candle: 2, votary: 3 },
      { votary: 5 },
      { wisp: 5, candle: 1 },
      { hart: 1, votary: 2, candle: 1 },
      { solarius: 1, votary: 2 },
      { sentinel: 2, candle: 1 },
      { bellbearer: 1, votary: 2 },
      { bellbearer: 1, candle: 1 },
      { choir: 2, votary: 2, candle: 1 },
    ],
  },
  {
    id: 'stair',
    name: 'The Choir Stair',
    tiers: 3,
    story: 'The hymn is loud enough to lean on now. You catch yourself humming it. Do stop.',
    end: 'Silence, all the way up. Somebody holds one last note.',
    pals: ['noon', 'lilac'],
    omens: ['verse', 'glare', 'horde', 'thin'],
    goal: { kind: 'omens', n: 6, text: 'Put out islands under 6 omens in all' },
    packs: [
      { choir: 5 },
      { choir: 4, candle: 1 },
      { choir: 3, wisp: 5 },
      { choir: 3, votary: 2 },
      { hart: 2, choir: 3 },
      { weaver: 2, choir: 2 },
      { solarius: 1, choir: 2 },
      { bellbearer: 1, choir: 3 },
      { seraph: 1, choir: 2 },
      { votary: 3, choir: 2, candle: 1 },
    ],
  },
  {
    id: 'unsetting',
    name: 'The Unsetting',
    tiers: Infinity,
    story: 'Here it is always the same golden minute. She was put out below, again and again. This is where she is lit.',
    end: 'For one whole second, evening. Then the lamps catch again, higher up. So: higher up.',
    pals: ['dusk', 'lilac', 'amber', 'noon', 'dawn'],
    omens: ['ash', 'verse', 'splinter', 'mend', 'elite', 'tough'],
    goal: { kind: 'tier', n: 12, text: 'Put out an island at tier 12' },
    packs: [
      { hart: 2, choir: 2, candle: 1 },
      { votary: 5, candle: 1 },
      { choir: 4, votary: 2 },
      { wisp: 8, hart: 1 },
      { hart: 2, votary: 3 },
      { solarius: 1, sentinel: 1 },
      { bellbearer: 1, seraph: 1 },
      { seraph: 2, votary: 2 },
      { weaver: 2, votary: 3 },
      { votary: 3, choir: 3, candle: 1 },
    ],
  },
];
let first = 0;
export const REALMS = ROUTE.filter((r) => !r.parked).map((r) => ({ ...r, from: first, to: (first += r.tiers) - 1 }));
export const realmAt = (tier) => REALMS.findIndex((r) => tier <= r.to);

export const OMENS = [
  { id: 'swift', name: 'Tailwind', text: 'Enemies move and strike 20% faster', loot: 1.35 },
  { id: 'horde', name: 'Full Choir', text: '40% more enemies', loot: 1.25 },
  { id: 'tough', name: 'Thick Gilding', text: 'Enemies have 35% more life', loot: 1.3 },
  { id: 'elite', name: 'Procession', text: 'Every pack is led by a champion', loot: 1.5 },
  { id: 'glare', name: 'Glare', text: 'Enemies hit 25% harder', loot: 1.4 },
  { id: 'mend', name: 'Long Candles', text: 'All but the island’s ruler mend 2% of their life every second', loot: 1.3 },
  { id: 'splinter', name: 'Shrapnel Saints', text: 'The slain throw sparks where they fall', loot: 1.35 },
  { id: 'verse', name: 'Second Verse', text: 'One in four of the slain rises again at half life', loot: 1.35 },
  { id: 'ash', name: 'Falling Candles', text: 'Now and then, light falls where you stand', loot: 1.4 },
  { id: 'dry', name: 'Dry Wells', text: 'Duskwater heals half as much', loot: 1.25 },
  { id: 'thin', name: 'Thin Shadows', text: 'Your attacks build 30% less Umbra', loot: 1.25 },
  { id: 'breath', name: 'Short of Breath', text: 'Your dodge takes 50% longer to return', loot: 1.3 },
];

/* ---------- how hard a tier is ---------- */
// steep at first, then settling to a pace that gear of the same tier can match for as long as you care to climb
const climb = (t, first, later) => Math.pow(first, Math.min(t, 4)) * Math.pow(later, Math.max(0, t - 4));
export const scaleHp = (t) => climb(t, 1.8, 1.4),
  scaleDmg = (t) => climb(t, 1.5, 1.265),
  scaleXp = (t) => climb(t, 1.33, 1.25),
  // how much armour it takes to halve a blow
  armourAt = (t) => 95 * climb(t, 1.17, 1.265);
