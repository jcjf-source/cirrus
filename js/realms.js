// Presentation and population are independent of mission IDs and difficulty.
import { COURTS } from './roster.js';
import { grow, itemLevel } from './items.js';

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
    pals: ['porcelain'],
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
export const TELEGRAPH = { enemy: 2.5, tide: 2.2, boss: 5 };
export const CHAMPION_LIFE = 5.6;
const OPENING = { enemy: 1.8, tide: 1.8, boss: 1.6 };
export const telegraphScale = (kind, first) => (first ? OPENING : TELEGRAPH)[kind] ?? 1;
// Spawn already accounts for threat and omens. Timed breaks still use the
// original encounter health because their attack windows haven't changed.
export function bossLife(scaled, first, threat = 0, tier = 0) {
  const baseLife = scaled * (first ? 0.76 : 1);
  // Keep the full campaign curve through Florimond. Ease the compounding
  // life multiplier over the next three steps, then let gear and threat
  // climb together. Equipping a better sword never raises a boss's life.
  const bars = first ? 3.5 : 4 - 0.4 * Math.min(3, Math.max(0, threat - 2));
  // Keep the first two tiers intact. Ease the rematch bonus for five
  // steps, then hold it steady once base life is tracking gear.
  const steps = first ? 0 : Math.min(6, Math.max(0, tier - 1));
  const bonus = 0.06 * steps ** 2 / 1.1 ** Math.min(5, Math.max(0, threat - 10));
  const max = baseLife * bars * (1 + bonus);
  return { baseLife, max, hp: max };
}

// Only committed, visibly marked attacks can kill outright. A projectile
// or follow-up landing during the wind-up never inherits that property.
const lethalMoves = {
  aurelienne: ['judge', 'pray'], pascal: ['slam'], doves: ['dive'],
  guest: ['slam', 'vault'], parasol: ['shade'], widow: ['drop'],
  pippin: ['slam'], gleaner: ['reap'], banquet: ['row', 'column'], stag: ['stamp', 'close'],
  wick: ['pyre'], bailiff: ['waxPress'], snuffer: ['lastLight'], uncounted: ['blackout'],
  precentor: ['downbeat'], clapper: ['toll'], soloist: ['shatter'], rest: ['shutters'],
  lamp: ['lampStamp'], choir: ['lastBite'],
};
export const lethalMove = (who, move) => lethalMoves[who]?.includes(move) === true;

// A clean strike takes roughly half a bar. The weapon's own damage
// coefficient separates direct blows from feathers, beams and hazards.
// Keep armour relevant and leave room for a ward or an active defence.
export function bossImpact(damage, life, power) {
  if (!(damage > 0)) return 0;
  if (power >= 0.9) return Math.min(life * 0.74, 0.42 * Math.min(power, 1.3) * life + damage * 0.6);
  return Math.min(life * 0.45, damage);
}

// A perfect roll sets up one direct sword counter. Scale with the hit
// that got past the guard so a weak weapon cannot bypass a defended phase.
export function riposteDamage(boss, landed, hit) {
  if (!(boss.riposte > 0) || !hit.sw || hit.proc || hit.dot || !(landed > 0)) return 0;
  boss.riposte = 0;
  return Math.min(boss.max * 0.012, landed * 6);
}

// Life on hit and regeneration share a 5% burst during a boss fight.
// Only actual recovery spends it. Keeping fractions on the encounter
// avoids refreshing it by changing gear or hitting several adds at once.
export function bossRecovery(boss, time, life, amount) {
  const dt = time - (boss.mendAt ?? time);
  const available = Math.min(0.05, (boss.mendLeft ?? 0.05) + dt * 0.02);
  const paid = Math.min(amount, available * life);
  boss.mendAt = time;
  boss.mendLeft = Math.max(0, available - paid / life);
  return paid;
}

const climb = (t, first, later) => Math.pow(first, Math.min(t, 4)) * Math.pow(later, Math.max(0, t - 4));
// Threat is zero based. After Threat 10, match the flat power of a drop
// for a level 40 hero. Equipping or tempering gear never raises enemy life.
const hpAnchor = 9;
const openingHp = (t) => climb(t, 1.8, 1.4);
const dropPower = (t) => grow(itemLevel(t, 40));
const hpPerPower = openingHp(hpAnchor) / dropPower(hpAnchor);
export const scaleHp = (t) => t <= hpAnchor ? openingHp(t) : hpPerPower * dropPower(t);
export const scaleDmg = (t) => climb(t, 1.5, 1.265),
  scaleXp = (t) => climb(t, 1.33, 1.25),
  // how much armour it takes to halve a blow
  armourAt = (t) => 95 * climb(t, 1.17, 1.265);
