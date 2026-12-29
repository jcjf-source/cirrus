// Stable IDs belong to the encounter. A placeholder borrows only its body from the host.
// The five columns are branch A, branch B, bounty, secret and ruler.
export const COURTS = {
  shelf: ['pascal', 'doves', 'parasol', 'guest', 'aurelienne'],
  orchards: ['widow', 'pippin', 'gleaner', 'banquet', 'stag'],
  lamps: ['wick', 'bailiff', 'snuffer', 'uncounted', 'lamp'],
  stair: ['precentor', 'clapper', 'soloist', 'rest', 'choir'],
  sea: ['anchorite', 'pearls', 'undertow', 'lighthouse', 'vesper'],
  hours: ['borrower', 'twins', 'courier', 'yesterday', 'meridian'],
  ivory: ['standard', 'measure', 'juror', 'armour', 'duel'],
  foundry: ['riveter', 'quench', 'flight', 'feather', 'oria'],
  archive: ['index', 'binder', 'errata', 'unwritten', 'redactor'],
  winter: ['sexton', 'bear', 'skater', 'stranger', 'yselle'],
  garden: ['heliotrope', 'grafter', 'umbel', 'root', 'gardeners'],
  unsetting: ['horizon', 'herald', 'minute', 'evening', 'dragon'],
};
export const PATRONS = {
  stolen: 'Fire a ray straight ahead',
  aurelienne: 'Send three rays through the crowd',
  stag: 'Stun enemies in a wide circle',
  lamp: 'Call down fire on the nearest enemy',
  choir: 'Echo your blow in two pulses',
  vesper: 'Sweep both flanks with a broadside',
  meridian: 'Recover two seconds of all cooldowns',
  duel: 'Ready a critical strike and restore a dodge',
  oria: 'Launch enemies into the air',
  redactor: 'Recover 20 Umbra',
  yselle: 'Gain a ward for 12% of your life',
  gardeners: 'Bleed and weaken nearby enemies',
  dragon: 'Lay three blasts in a line',
};

export const BEYOND = ['collector', 'shipbreaker', 'below', 'seat', 'cartographer', 'nightfall'];

// Portraits and 3D bodies can ship separately.
export { PORTRAITS } from './icon_index.js';

const cast = {
  pascal: ['Pascal, Keeper of the Steps', 'sentinel', 'Dodge the rush. Strike while he lies at the rim.'],
  doves: ['The Nine Doves', 'seraph', 'Follow the crown. Break the wires to bring her down.'],
  parasol: ['Dame Parasol', 'weaver', 'Shelter in the shade until it turns crimson.'],
  guest: ['The Other Guest', 'votary', 'The basin repeats your last three moves. Evade them to expose him.'],

  widow: ['The Orchard Widow', 'weaver', 'Strike a gold knot to cut the strand. Dodge her fall, then attack.'],
  pippin: ['Pippin, the Last Seed', 'candle', 'Stand in the gold ring to catch the seed. Strike the husk while it’s open.'],
  gleaner: ['The Gleaner', 'solarius', 'Beat it to the fruit. Empty its basket and the scythe will fall.'],
  banquet: ['The Guest Beneath the Table', 'bellbearer', 'The table rises. Run, or break the golden lid and stand in the gap.'],

  wick: ['Sister Wick', 'choir', 'Walk a wide circle. Fire follows your footsteps.'],
  bailiff: ['The Wax Bailiff', 'bellbearer', 'Lead him back to the molten wax to melt his armour.'],
  snuffer: ['The Snuffer', 'sentinel', 'Reach the little flame before the bell drops.'],
  uncounted: ['The Uncounted Soul', 'candle', 'Stand in the lamplight to strike at its shadow.'],

  precentor: ['The Precentor', 'choir', 'A hard blow interrupts the downbeat.'],
  clapper: ['The Bell Without a Tongue', 'bellbearer', 'Stand behind the bell. Its own clapper will stun it.'],
  soloist: ['The Glass Soloist', 'seraph', 'Seek the one pane that casts a shadow.'],
  rest: ['The Rest', 'choir', 'The busier your hands, the longer the reply.'],

  anchorite: ['The Anchorite', 'bellbearer', 'Circle the golden post to catch the anchor chain.'],
  pearls: ['Mother of Pearls', 'weaver', 'Reach the first pearl to stop the cascade.'],
  undertow: ['The Undertow', 'seraph', 'Ride the current across the warning lines.'],
  lighthouse: ['The Drowned Lighthouse', 'candle', 'Follow the revolving light. Never run ahead of it.'],
  vesper: ['Admiral Vesper, the Last Ashore', 'solarius', 'Find the break in the broadside before the guns turn.'],

  borrower: ['The Borrower', 'votary', 'After you dodge he may slip the next blow.'],
  twins: ['The Pendulum Twins', 'choir', 'Two pendulums cross the floor. Stay clear of the centre.'],
  courier: ['The Late Courier', 'seraph', 'Intercept the parcel before it delivers the last attack again.'],
  yesterday: ['Yesterday’s Champion', 'solarius', 'It dashes along the line you just walked.'],
  meridian: ['Meridian, the Stolen Noon', 'bellbearer', 'The hand sweeps past, and the old strikes fall again.'],

  standard: ['The Standard Bearer', 'sentinel', 'Break a banner to open a path through the ranks.'],
  measure: ['The King’s Measure', 'votary', 'Cross the lance line while the thrust is still drawing back.'],
  juror: ['The Last Juror', 'candle', 'The tile under your feet decides the sentence.'],
  armour: ['The Empty Armour', 'solarius', 'Destroy the loose sword before the suit takes it up again.'],

  riveter: ['The Riveter', 'bellbearer', 'Draw the hammer over a glowing rivet.'],
  quench: ['The Quench', 'candle', 'Reach the cool vent before the metal hardens.'],
  flight: ['The Flight Test', 'seraph', 'Dodge the dive to send it crashing through the rails.'],
  feather: ['The First Feather', 'weaver', 'Each blow adds another blade to the next volley.'],
  oria: ['Oria, Who Taught Iron to Fly', 'seraph', 'Break the wing guards to ground the forge.'],

  index: ['The Index', 'votary', 'Follow the lit gaps between the closing shelves.'],
  binder: ['The Bookbinder', 'weaver', 'Tear the binding apart to stop the borrowed strength.'],
  errata: ['Saint Errata', 'choir', 'The next correction falls in the last safe place.'],
  unwritten: ['The Unwritten Child', 'sentinel', 'Draw it into the ink to make it vulnerable.'],
  redactor: ['The Redactor', 'solarius', 'Recover the loose page to restore your sealed skill.'],

  sexton: ['The Snow Sexton', 'votary', 'Watch the footprints close in. The last lands at your feet.'],
  bear: ['The Reliquary Bear', 'sentinel', 'Dodge the paw to crack the shrine on its back.'],
  skater: ['The Skater', 'weaver', 'The ice gives it no purchase. Expect a second pass.'],
  stranger: ['The Warm Stranger', 'candle', 'The circle of warmth shrinks with each visit.'],
  yselle: ['Yselle, the Last Thaw', 'choir', 'Only one aisle thaws at a time. Something wakes there.'],

  heliotrope: ['The Heliotrope', 'candle', 'Aim the beam back through the root.'],
  grafter: ['The Grafter', 'bellbearer', 'Cut the new growth before it flowers.'],
  umbel: ['Saint Umbel', 'seraph', 'Shelter beneath the petal, then flee its fall.'],
  root: ['The Root Above', 'weaver', 'The roots close from the outside in.'],
  gardeners: ['The Two Gardeners', 'sentinel', 'The safe shadow switches sides between the two suns.'],

  horizon: ['The Horizon', 'solarius', 'Find the break in each advancing wall of daylight.'],
  herald: ['The Sun Eater’s Herald', 'votary', 'Smother the little sun before it is swallowed.'],
  minute: ['The Golden Minute', 'choir', 'Enter the dial to freeze the next barrage.'],
  evening: ['Evening, At Last', 'candle', 'Stay in the travelling pool of twilight.'],

  collector: ['The Collector of Suns', 'solarius', 'Shatter the crown before it spends its stolen fire.'],
  shipbreaker: ['The Shipbreaker', 'bellbearer', 'Cut the boarding lines to silence the guns.'],
  below: ['The Choir Below', 'choir', 'Step on the singing vent before the floor answers.'],
  seat: ['The Thirteenth Seat', 'sentinel', 'Follow the last empty chair through the banquet.'],
  cartographer: ['The Cartographer', 'weaver', 'The crossings fold in two directions. Watch both.'],
  nightfall: ['The First Night', 'seraph', 'Leave the light to draw a strike, then return before the sky goes out.'],
};

export const PROTOTYPES = Object.fromEntries(Object.entries(cast).map(([id, [name, body, hint]]) => {
  const ruler = Object.values(COURTS).some((row) => row[4] === id),
    end = BEYOND.includes(id);
  return [id, {
    name, title: name.split(', ')[1] || '', body, lines: [name.split(', ')[0], hint],
    weapon: ['candle', 'weaver', 'seraph', 'choir'].includes(body) ? 'volley' : body === 'votary' ? 'thrust' : 'slam',
    hp: end ? 10000 : ruler ? 7600 : 4300, dmg: end ? 56 : ruler ? 48 : 39,
    spd: 3.25, r: body === 'bellbearer' ? 1.65 : 1.22,
    xp: end ? 420 : ruler ? 300 : 180, guise: ['Crowned', 'Unbound'],
  }];
}));
