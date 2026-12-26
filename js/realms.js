// Presentation and population are independent of mission IDs and difficulty.
import { COURTS } from './roster.js';

const ROUTE = [
  {
    id: 'shelf',
    name: 'The Halcyon Shelf',
    story: 'The outermost islands, kept pretty for visitors. The lamps are new. The scorch marks under them are not.',
    end: 'The Shelf is dark. Further up, someone has already lit another.',
    pals: ['halcyon'],
    omens: ['horde', 'swift', 'dry'],
    packs: [{ wisp: 6, choir: 1 }, { votary: 4 }, { hart: 1, wisp: 4 }, { choir: 3, wisp: 3 }, { votary: 2, choir: 2 }, { votary: 3, candle: 1 }, { sentinel: 1, wisp: 3 }, { weaver: 1, votary: 2 }, { seraph: 1, wisp: 3 }],
  },
  {
    id: 'orchards',
    name: 'The Painted Orchards',
    story: 'Everything here ripens at once. The Dawnharts are fed by hand, and nobody will say whose.',
    end: 'The harts have stopped coming when they are called.',
    pals: ['amber', 'dawn'],
    omens: ['swift', 'splinter', 'elite', 'breath'],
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
    story: 'One flame for every soul that was saved. You have read the tithe rolls. There are more flames than names.',
    end: 'A thousand small, dark, peaceful rooms.',
    pals: ['cloister'],
    omens: ['mend', 'ash', 'tough', 'glare'],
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
    story: 'The hymn is loud enough to lean on now. You catch yourself humming it. Do stop.',
    end: 'Silence, all the way up. Somebody holds one last note.',
    pals: ['reliquary'],
    omens: ['verse', 'glare', 'horde', 'thin'],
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
    story: 'Here it is always the same golden minute. She was put out below, again and again. This is where she is lit.',
    end: 'For one whole second, evening. Then the lamps catch again, higher up. So: higher up.',
    pals: ['reliquary', 'halcyon', 'cloister'],
    omens: ['ash', 'verse', 'splinter', 'mend', 'elite', 'tough'],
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
// Until their scenery arrives, new realms borrow the nearest sky and a few of its inhabitants.
function region(id, name, pals, omens, hosts, story, end, packs) {
  const donor = ROUTE.find((r) => r.id === hosts);
  ROUTE.push({ id, name, pals, omens, story, end, packs: [...packs, ...donor.packs.slice(0, 4)] });
}
region('sea', 'The Silent Sea', ['lilac', 'dusk'], ['swift', 'breath', 'thin'], 'stair',
  'The ships are still at anchor. Nobody can remember which way the water went.',
  'The last anchor lifts. A ship settles gently on the sea bed.',
  [{ weaver: 2, sentinel: 2 }, { bellbearer: 1, seraph: 2 }, { choir: 3, solarius: 1 }]);
region('hours', 'The Court of Hours', ['noon', 'reliquary'], ['verse', 'swift', 'elite'], 'shelf',
  'All twelve clocks strike at once. The thirteenth waits for a reply.',
  'For the first time in years the couriers are late.',
  [{ seraph: 2, votary: 3 }, { choir: 2, wisp: 7 }, { weaver: 2, bellbearer: 1 }]);
region('ivory', 'The Ivory Throne', ['halcyon', 'noon'], ['elite', 'tough', 'glare'], 'unsetting',
  'An unbroken line of knights kneels before an empty seat. One has just stood up.',
  'All along the avenue the knees straighten.',
  [{ sentinel: 2, votary: 3 }, { solarius: 2, candle: 1 }, { bellbearer: 1, sentinel: 2 }]);
region('foundry', 'The Foundry of Wings', ['cloister', 'amber'], ['ash', 'tough', 'splinter'], 'lamps',
  'A long queue of angels waits outside. Wings are issued in pairs and reclaimed by weight.',
  'The last mould cools. What comes out of it has feet.',
  [{ seraph: 3 }, { solarius: 2, wisp: 3 }, { sentinel: 1, bellbearer: 2 }]);
region('archive', 'The Archive of Names', ['reliquary', 'cloister'], ['thin', 'verse', 'mend'], 'stair',
  'The pages are blank until you touch them. The handwriting is yours.',
  'The last name has been returned to its owner.',
  [{ weaver: 3 }, { candle: 2, choir: 3 }, { bellbearer: 2, wisp: 4 }]);
region('winter', 'The Winter Basilica', ['lilac', 'halcyon'], ['breath', 'dry', 'tough'], 'orchards',
  'Inside the ice, a whole congregation waits for the end of a sentence.',
  'In the nave, a hundred people take a breath.',
  [{ hart: 2, sentinel: 1 }, { choir: 2, weaver: 2 }, { solarius: 1, seraph: 2 }]);
region('garden', 'The Garden of Eclipses', ['dusk', 'reliquary'], ['horde', 'glare', 'splinter'], 'orchards',
  'Two gardeners tend the same flower. They have never seen each other.',
  'The shadows touch. Only one pair of shears falls.',
  [{ hart: 2, seraph: 2 }, { weaver: 2, solarius: 1 }, { choir: 2, bellbearer: 2 }]);

export const REALMS = Object.keys(COURTS).map((id) => ROUTE.find((r) => r.id === id));
export const realmById = Object.fromEntries(REALMS.map((r) => [r.id, r]));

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
// Only apply this to a hit whose source gave a warning. Damage to the
// altar, incidental contact, reflected blasts and death sparks stay raw.
export const TELEGRAPH = { opening: 1.6, enemy: 2.25, tide: 2, boss: 4.5 };
export const telegraphScale = (kind, first) => kind ? TELEGRAPH[first ? 'opening' : kind] ?? 1 : 1;
// Spawn already accounts for threat and omens. Timed breaks still use the
// original encounter health because their attack windows haven't changed.
export function bossLife(scaled, first) {
  const baseLife = scaled * (first ? 0.76 : 1);
  const max = baseLife * 4;
  return { baseLife, max, hp: max };
}

// steep at first, then settling to a pace that gear of the same tier can match for as long as you care to climb
const climb = (t, first, later) => Math.pow(first, Math.min(t, 4)) * Math.pow(later, Math.max(0, t - 4));
export const scaleHp = (t) => climb(t, 1.8, 1.4),
  scaleDmg = (t) => climb(t, 1.5, 1.265),
  scaleXp = (t) => climb(t, 1.33, 1.25),
  // how much armour it takes to halve a blow
  armourAt = (t) => 95 * climb(t, 1.17, 1.265);
