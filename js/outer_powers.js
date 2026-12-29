// The outer circuits. Each constellation has a pair of flanks, a skill
// spine and a final optional crown. Arc names are shared across the sky,
// but the six central notables and all the crowns belong to the class.
import { ARENA_CROWNS } from './arena_paths.js';
import { BELL_CROWNS } from './bell_paths.js';
import { bowText } from './hunting_skills.js';
import { bellText } from './penitent_skills.js';

export const HUNT_CROWNS = {
  c: { name: 'One in the Heart', st: { loneArrow: 1 },
    text: 'Recall a single ordinary arrow to deal double damage with its return. Recall two or more to deal 25% less with each. Royal and ghost arrows are unchanged.' },
  t: { name: 'Split Sky', st: { splitSky: 1 },
    text: 'In Flight costs 8 extra Umbra. Two spectral arrows cross the point you aimed at for 95% damage each. They leave no chains.' },
  b: { name: 'The Turnstile', st: { turnstile: 1 },
    text: 'Fowler’s Knot spans half the distance. The wire strikes for double damage, including when sprung by Recall.' },
  w: { name: 'The Golden Hour', st: { goldenHour: 1 },
    text: 'Focus lasts 25% less time. During Focus, each basic shot sends a second, piercing arrow along the same line for 85% damage. It leaves no chain.' },
  d: { name: 'Parting Shot', st: { lastFlight: 1 },
    text: 'Phantom Step takes 30% longer to recharge. Every ordinary arrow planted when you land fires a 90% bolt at your destination. The arrows stay planted.' },
  e: { name: 'The King’s Toll', st: { kingsToll: 1 },
    text: 'The Royal Hunt takes 25% longer to recharge. After 1 second a second rain falls in half the radius, dealing 450% damage and shattering guards.' },
};

const crowns = { gladiator: ARENA_CROWNS, huntsman: HUNT_CROWNS, penitent: BELL_CROWNS };
const disciplines = {
  gladiator: { c: 'Siege Engineer', t: 'Millstone', d: 'World Strider', b: 'The Pit Boss', w: 'The Ovation', e: 'Black Blade' },
  huntsman: { c: 'True Return', t: 'Raking Fire', d: 'Dancing String', b: 'Silk Merchant', w: 'Hawk’s Eye', e: 'A Murder of Crows' },
  penitent: { c: 'The Departed', t: 'Hollow Choir', d: 'Redemption', b: 'Interrogator', w: 'Sanctuary Lamp', e: 'Ninth Hour' },
};
const skills = { c: 'Earthsplitter', t: 'Whirlwind', d: 'Eclipse Leap', b: 'Black Chain', w: 'Crowd’s Roar', e: 'Nightfall' };

// A value and its caption live together. Repeating the same benefit on
// two routes never silently changes its size or its display.
const gifts = {
  life: [{ life: 20 }, '+20 life'],
  coat: [{ armour: 18 }, '+18 armour'],
  heart: [{ lifep: .025 }, '+2.5% maximum life'],
  stitch: [{ regen: 2 }, '+2 life per second'],
  sip: [{ flaskp: .06 }, 'Duskwater heals 6% more'],
  leech: [{ loh: 1 }, '+1 life on hit'],
  steel: [{ inc: .045 }, '+4.5% damage'],
  edge: [{ dmg: 2 }, '+2 weapon damage'],
  peak: [{ crit: .015 }, '+1.5% critical chance'],
  spike: [{ critd: .075 }, '+7.5% critical damage'],
  tempo: [{ aspd: .025 }, '+2.5% attack speed'],
  arc: [{ area: .045 }, '+4.5% area of effect'],
  stride: [{ ms: .02 }, '+2% movement speed'],
  flicker: [{ dodger: .05 }, 'Dodge returns 5% faster'],
  shadow: [{ evade: .01 }, '+1% chance to shrug off a blow'],
  breath: [{ gain: .065 }, '+6.5% Umbra from attacks'],
  spring: [{ umr: .35 }, 'Recover 0.35 Umbra per second'],
  wheel: [{ cdr: .015 }, '+1.5% cooldown reduction'],
  thorn: [{ thorns: .25 }, 'Reflect 25% weapon damage when hit'],
  reach: [{ bossd: .055 }, '+5.5% damage against champions and bosses'],
  bleed: [{ bleedc: .04 }, '+4% chance to cause bleeding'],
  pain: [{ bleedm: .09 }, 'Bleeding deals 9% more damage'],
  pounce: [{ afterd: .055 }, '+5.5% damage for 3 seconds after a dodge'],
  opener: [{ full: .09 }, '+9% damage to foes with at least 95% life'],
  finisher: [{ execute: .07 }, 'Deal 7% more damage to foes below 30% life'],
  charge: [{ charged: .07 }, '+7% damage with fully charged third swings'],
  answer: [{ echo: .025 }, '+2.5% chance for a swing to strike twice'],
  bellows: [{ roard: .045 }, '+4.5% Roar duration'],
  brawl: [{ crowd: .01 }, '+1% damage per foe within 6 metres, up to six'],
  single: [{ duel: .055 }, '+5.5% damage with exactly one foe within 6 metres'],
  victory: [{ rush: .035 }, '+3.5% movement speed for 3 seconds after a kill'],
};

// Rows follow the rings of the sector from the inside out. The six
// named intersections per arm below replace the gaps in these routes.
const routes = {
  c: [
    'Gatehouse coat|Leverage steel|Forward Scout opener',
    'Rivets life|Palisade thorn|Hammerhead edge|Pulley breath|First Light peak|Bear Down reach',
    'Chain Mail coat|Hunker Down heart|Heel of the Hand charge|Strike the Bell spike|Foray opener|High Ground arc',
    'Stone Steps heart|Pressure Plate thorn|Deep Foundations skill|Flagstone arc|Breach steel',
    'Guardroom stitch|Iron Shod coat|Tempered Haft charge|Counterweight breath|Giant Killer reach|Blunt Force edge',
    'Masonry life|Causeway skill',
    'Keep the Wall heart|Final Effort single|The Vanguard reach|Clear the Way opener',
  ],
  t: [
    'Weathervane stride|Gathering Wind tempo|Salt Spray arc',
    'Sea Legs flicker|Squall pounce|Turning Point peak|Slipstream breath|Cold Front arc|Spindrift spike',
    'Whitecaps victory|Catch the Wind stride|Hailstone tempo|Warm Current spring|Lightning Rod peak|Cloud Break opener',
    'Fair Wind stride|Spiral Stair pounce|Whorl skill|Gust spike|Night Wind brawl',
    'Eddies shadow|Stormchaser flicker|Distant Thunder breath|Rain Dance tempo|Backwash arc|Stinging Rain edge',
    'Trade Wind answer|Cyclone skill',
    'Silver Lining shadow|Airspeed tempo|Waterspout peak|Cross Current brawl',
  ],
  d: [
    'Worn Path stride|The Short Way wheel|Travelling Cloak life',
    'Fallen Log flicker|Waymarker pounce|Milestone breath|Salt Road stitch|Wellspring sip|Dry Boots coat',
    'Side Street stride|Out of Reach shadow|The Long Mile pounce|Open Field wheel|Bedroll life|Hostel stitch',
    'Westward victory|Switchback flicker|Wayfarer skill|Walking Staff edge|Caravan heart',
    'Safe Conduct shadow|Byway pounce|Shortcut wheel|Last Ferry arc|Cold Spring sip|Resting Place stitch',
    'Crossing stride|Toll Road skill',
    'Freedom flicker|Gate of Horn pounce|Gate of Ivory wheel|The Way Home heart',
  ],
  b: [
    'Gut Hook bleed|Sharp Practice steel|Scrap Iron coat',
    'First Cut opener|Deep Red pain|The Rack skill|Sawtooth edge|Barbed Ring thorn|Cistern leech',
    'Salt Rub pain|Carter’s Knife bleed|Meat Hook reach|Bone Saw peak|The Stocks brawl|Scrub Clean stitch',
    'Skin Deep bleed|Open Vein leech|Spiked Collar skill|Work Table arc|Crowded Pens brawl',
    'Bloodhound victory|Pick the Bone finisher|Long Knife spike|Carving Fork edge|Rusty Nails thorn|Shackle coat',
    'Bright Red pain|The Cleaver skill',
    'Second Skin leech|Red Mist bleed|Grim Work finisher|The Kennel brawl',
  ],
  w: [
    'Balcony bellows|A Full House breath|Footlights brawl',
    'Trumpets wheel|Encore Call bellows|Small Change spring|Shared Cup sip|Ringside Seats single|The Pit life',
    'Clap of Hands tempo|Stage Door stride|Whistle Back breath|Good Fortune spring|Hangman’s Box reach|Admirer peak',
    'Fine Wine sip|Songbook wheel|The Herald skill|Fanfare bellows|Sold Out brawl',
    'Gilded Cup heart|Green Room stitch|First Voice spring|High Note spike|House Rules single|Thunderous Applause edge',
    'Boisterous bellows|In Concert skill',
    'Warm Welcome sip|Box Office breath|Last Call wheel|Standing Room brawl',
  ],
  e: [
    'Moonrise spring|New Moon skill|Violet Hour finisher',
    'Starfall arc|Half Light leech|Evening Star wheel|Rising Tide breath|Waning Light reach|Night Watch heart',
    'Thin Crescent shadow|Star Dust spring|Occultation skill|Totality steel|Ragged Sky pain|Red Moon finisher',
    'Low Tide stitch|Midnight Bell breath|Sun Eater skill|Night Air arc|Twilight edge',
    'Starlit Path stride|Deep Water heart|Black Tide spring|Umbra Minor wheel|Last Light reach|The Veil finisher',
    'Penumbral arc|Shattered Moon skill',
    'Silver Shore leech|Eventide wheel|The Darkest Hour finisher|First Dawn heart',
  ],
};
const minors = Object.fromEntries(Object.entries(routes).map(([arm, rows]) => [arm, rows.join('|').split('|')]));

// Index 28 is a skill-specific play pattern. Its rule is resolved by
// starFactor at contact, so it also works for alternate casts of the slot.
const bright = {
  c: {
    27: ['Hold the Line', { armour: 40, thorns: .6 }, '+40 armour. Reflect 60% weapon damage when hit.'],
    28: ['', { ironFront: 1 }, 'Earthsplitter deals 30% more damage while you have at least 75% life.'],
    29: ['Crack the Shell', { full: .25, bossd: .07 }, '+25% damage against foes on at least 95% life and +7% against champions and bosses.'],
    41: ['The Citadel', { lifep: .06, regenp: .002 }, '+6% maximum life. Recover 0.2% of your life per second.'],
    43: ['A Great Weight', { s_fissure: .2, area: .08 }, '+20% Earthsplitter damage and +8% area of effect.'],
    45: ['The Final Round', { duel: .15, charged: .15 }, '+15% damage with exactly one foe within 6 metres. Fully charged third swings hit 15% harder.'],
  },
  t: {
    27: ['Rolling Thunder', { afterd: .14, ms: .035 }, '+14% damage for 3 seconds after a dodge and +3.5% movement speed.'],
    28: ['', { wildWind: 1 }, 'Whirlwind deals 30% more damage for 3 seconds after you dodge.'],
    29: ['Forked Lightning', { crit: .04, critd: .1 }, '+4% critical chance and +10% critical damage.'],
    41: ['Westerlies', { rollgain: 6, dodger: .08 }, 'Dodging restores 6 Umbra. Dodge returns 8% faster.'],
    43: ['Into the Gale', { s_whirl: .2, aspd: .04 }, '+20% Whirlwind damage and +4% attack speed.'],
    45: ['Thunderclap', { echo: .055, area: .1 }, '+5.5% chance for a swing to strike twice and +10% area of effect.'],
  },
  d: {
    27: ['Leap of Faith', { evade: .025, dodger: .09 }, '+2.5% chance to shrug off a blow. Dodge returns 9% faster.'],
    28: ['', { lastRoad: 1 }, 'Eclipse Leap deals 65% more damage while you have less than 60% life.'],
    29: ['Roadside Shrine', { flaskp: .18, regen: 3 }, 'Duskwater heals 18% more. Recover 3 life per second.'],
    41: ['No Turning Back', { rush: .08, afterd: .10 }, '+8% movement speed after a kill and +10% damage after a dodge, each for 3 seconds.'],
    43: ['The Open Gate', { s_leap: .25, cd_leap: .08 }, '+25% Eclipse Leap damage. Its cooldown is 8% shorter.'],
    45: ['The Pilgrim', { life: 45, lifeline: 3 }, '+45 life. Recover 3 more life on hit while below 60% life.'],
  },
  b: {
    27: ['The Red Table', { bleedc: .08, bleedm: .2 }, '+8% chance to cause bleeding. Bleeding deals 20% more damage.'],
    28: ['', { freshMeat: 1 }, 'Black Chain deals 40% more damage against bleeding enemies.'],
    29: ['Razor Wire', { thorns: .65, bleedc: .05 }, 'Reflect 65% weapon damage when hit. +5% chance to cause bleeding.'],
    41: ['The Abattoir', { twist: .2, loh: 2 }, 'Your sword swings deal 20% more damage against bleeding enemies. +2 life on hit.'],
    43: ['Hard Labour', { s_chain: .22, cd_chain: .08 }, '+22% Black Chain damage. Its cooldown is 8% shorter.'],
    45: ['Closing Time', { execute: .14, rush: .06 }, 'Deal 14% more damage to foes below 30% life. +6% movement speed for 3 seconds after a kill.'],
  },
  w: {
    27: ['Raise a Glass', { toast: 10, flaskp: .11 }, 'Drinking a flask restores 10 extra Umbra. Duskwater heals 11% more.'],
    28: ['', { curtainCall: 1 }, 'During Crowd’s Roar, basic attacks deal 20% more damage.'],
    29: ['The Front Row', { crowd: .025, armour: 25 }, '+25 armour and +2.5% damage per foe within 6 metres, up to six.'],
    41: ['House Spirits', { umr: .85, gain: .08 }, '+0.85 Umbra per second and +8% Umbra from attacks.'],
    43: ['The Chorus', { cd_roar: .09, roargain: 8 }, 'Crowd’s Roar restores 8 extra Umbra. Its cooldown is 9% shorter.'],
    45: ['Centre Stage', { duel: .13, crowd: .015 }, '+13% damage with exactly one foe within 6 metres. Also gain +1.5% per nearby foe, up to six.'],
  },
  e: {
    27: ['Lunar Well', { gain: .14, umr: .55 }, '+14% Umbra from attacks. Recover 0.55 Umbra per second.'],
    28: ['', { longNight: 1 }, 'Nightfall deals 45% more damage to enemies below 40% life.'],
    29: ['End of Days', { bossd: .12, execute: .09 }, '+12% damage against champions and bosses. Deal 9% more damage to foes below 30% life.'],
    41: ['The Waxing Moon', { regenp: .0025, lifeline: 2 }, 'Recover 0.25% life per second and 2 extra life on hit while below 60% life.'],
    43: ['Solstice', { s_night: .2, cd_night: .07 }, '+20% Nightfall damage. Its cooldown is 7% shorter.'],
    45: ['Starless Sea', { lastdrop: .2, critd: .12 }, '+12% critical damage. Your sword swings hit 20% harder when out of flasks.'],
  },
};

const indices = [12,13,14, 15,16,17,18,19,20, 21,22,23,24,25,26, 30,31,32,33,34, 35,36,37,38,39,40, 42,44, 46,47,48,49];

export function outerPower(job, arm, id, slot) {
  if (id === 'C') return { ...crowns[job][arm], crown: true, slot };
  const local = job === 'huntsman' ? bowText : job === 'penitent' ? bellText : s => s;
  const notable = bright[arm][id];
  if (notable) {
    const [name, st, text] = notable;
    return { name: name || disciplines[job][arm], st, text: local(text), big: 1, conditional: id === 28 };
  }
  const entry = minors[arm][indices.indexOf(id)], cut = entry.lastIndexOf(' ');
  const name = entry.slice(0, cut), gift = entry.slice(cut + 1);
  if (gift === 'skill') return { name, ...(arm === 'w'
    ? { st: { roargain: 4 }, text: local('Crowd’s Roar restores 4 extra Umbra') }
    : { st: { ['s_' + slot]: .075 }, text: '+7.5% ' + local(skills[arm]) + ' damage' }) };
  const [st, text] = gifts[gift];
  return { name, st, text: local(text) };
}
