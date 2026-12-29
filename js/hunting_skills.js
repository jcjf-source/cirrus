// The six bindings, equipment bonus columns and save fields predate the
// second class. They are stable slots. A cast also has a class-specific
// action name, used by the bow, its icons and the practice controls.
export const HUNT = {
  fissure: {
    action: 'recall', name: 'Recall', key: 'Q', lvl: 1, tags: ['Strike', 'Line', 'Return'],
    cost: 10, cd: .45, mult: 1.55,
    text: 'Step away from a planted arrow to tighten its chain. A taut chain cuts each foe once. Recall rips the arrows home, dragging lesser foes with them and battering heavier guards.',
    mods: [
      { id: 'plume', name: 'Soft Landing', text: 'The first return to hit a foe restores 12 Umbra.' },
      { id: 'quarry', name: 'One Quarry', text: 'Each return after the first to hit the same target deals 35% more damage.' },
      { id: 'barbs', name: 'Fishhooks', text: 'Returning arrows make their targets bleed.' },
    ],
  },
  whirl: {
    action: 'volley', name: 'In Flight', key: 'E', lvl: 1, tags: ['Strike', 'Spread', 'Projectile'],
    cost: 22, cd: 2.3, mult: .92,
    text: 'Loose three arrows in a fan. They pierce the front rank and replace your three planted arrows. Close in to land several at once.',
    mods: [
      { id: 'flock', name: 'Black Flock', text: 'Fire five arrows at 75% strength. The middle three stay for Recall.' },
      { id: 'pinion', name: 'Folded Wings', text: 'Narrow the fan to put three arrows into a distant quarry.' },
      { id: 'repel', name: 'Wingbeat', text: 'Knock ordinary foes back and deal double guard damage.' },
    ],
  },
  leap: {
    action: 'phantom', name: 'Phantom Step', key: 'R', lvl: 2, tags: ['Strike', 'Movement', 'Projectile'],
    cost: 12, cd: 5, mult: 1.65,
    text: 'Leave an arrow flying from your old position as you slip 5 metres. Move to choose a direction, or stand still to sidestep your shot. Your dodge stays available.',
    mods: [
      { id: 'twice', name: 'Two Shadows', text: 'Store two independent steps.' },
      { id: 'hunt', name: 'Blood Trail', text: 'A kill with the departing arrow instantly restores Phantom Step.' },
      { id: 'parting', name: 'Parting Gift', text: 'On arrival, loose a second arrow at the same point for 70% damage.' },
    ],
  },
  chain: {
    action: 'snare', name: 'Fowler’s Knot', key: 'F', lvl: 3, tags: ['Strike', 'Trap', 'Bind'],
    cost: 16, cd: 6, mult: 2.15,
    text: 'Plant two arrows across your target. For 4 seconds a taut wire strikes each foe that crosses it once. Stun lesser foes and chip a champion’s guard. Recall lifts the wire.',
    mods: [
      { id: 'net', name: 'Wide Net', text: 'A 50% wider wire lasts 2 seconds longer.' },
      { id: 'cut', name: 'Razor Silk', text: 'The wire makes its victims bleed.' },
      { id: 'bells', name: 'Alarm Cord', text: 'Spring the trap for a second hit at 65% damage when you Recall.' },
    ],
  },
  roar: {
    action: 'deadeye', name: 'Draw Dead', key: 'C', lvl: 4, tags: ['Strike', 'Buff', 'Projectile'],
    cost: 0, cd: 16, mult: 3.6,
    text: 'Stand your ground to fire a broadhead that shatters guard. Gain 40 Umbra and 8 seconds of Focus for 30% more damage and 20% faster shots.',
    mods: [
      { id: 'blood', name: 'Red Fletching', text: 'Direct hits mend your wounds during Focus, subject to the boss healing limit.' },
      { id: 'dread', name: 'Mark of Dread', text: 'Foes hit by the broadhead take 20% more damage for 8 seconds.' },
      { id: 'encore', name: 'Nock Again', text: 'In Flight, Phantom Step and Fowler’s Knot are ready again at once.' },
    ],
  },
  night: {
    action: 'royal', name: 'The Royal Hunt', key: 'X', lvl: 5, tags: ['Strike', 'Area', 'Return'],
    cost: 60, cd: 26, mult: 4,
    text: 'Rain seven arrows behind your quarry. The landing strikes the area once. Recall pulls the crown of arrows through the enemy at 95% each, in addition to your three normal arrows.',
    mods: [
      { id: 'coronet', name: 'The High Court', text: 'Plant ten royal arrows in a wider arc.' },
      { id: 'ring', name: 'The Beaters', text: 'Surround the mark with a full ring. Pull nearby ordinary foes towards the centre.' },
      { id: 'command', name: 'By Royal Decree', text: 'The royal arrows return on their own after 1.2 seconds. You can still Recall earlier.' },
    ],
  },
};
// A technique changes the cast itself. It occupies the form slot, so its
// original binding, costs, equipment bonuses, fragments and unlock carry over.
export const TECHNIQUES = {
  reaper: { slot: 'fissure', name: 'Reaper’s Sweep',
    tip: 'One arrow is enough for the full sweep. Plant more to hit the same enemy on the way back.',
    text: 'Whip your ordinary arrows in a circle on their way home. The chains cut each nearby foe once for 145% damage before the arrows retract.' },
  dragnet: { slot: 'whirl', name: 'Dragnet',
    tip: 'Keep both outer arrows planted. Fire through the front rank, then step back to widen the trap.',
    text: 'Fire three barbed arrows in a wide fan. Recall the outer chains together to gather the enemies caught between them in front of you.' },
  lostfalcon: { slot: 'whirl', name: 'The Lost Falcon',
    tip: 'Call the arrows back while the bird is flying. Each point will return as soon as it lands.',
    text: 'A spectral falcon threads a chained arrow through three marks, planting a point beyond each. With only one foe, it circles back for another pass.' },
  grapnel: { slot: 'leap', name: 'Grapnel',
    tip: 'Look for the ring on the floor. Aim with the pointer or move towards an arrow on touch. Ride its chain before you Recall.',
    text: 'Reel yourself up to 10 metres towards the planted arrow nearest your aim. Strike every enemy on the way and keep your dodge.' },
  gallows: { slot: 'chain', name: 'The Gallows',
    tip: 'Set the wire across a narrow approach. Once a foe is hanging you can Recall without losing the slam.',
    text: 'Hang lesser foes caught by the wire for a moment, then slam them down for 120% damage. Heavy foes stay grounded and take extra guard damage.' },
  harpoon: { slot: 'roar', name: 'The Harpoon',
    tip: 'Open with the hook to pull a distant threat into reach. A champion stays put but takes a heavy blow to its guard.',
    text: 'Fire a great hooked arrow. It reels back on its own for 140% damage, hauling lesser foes up to 8 metres. Gain the usual Umbra and Focus.' },
  maiden: { slot: 'night', name: 'Iron Maiden',
    tip: 'Aim at the centre of a pack or a stationary boss. Your ordinary arrows can still return while the cage closes.',
    text: 'Slam eight arrows around your quarry. The cage contracts, dragging lesser foes in for a second crushing blow at 300% damage. Recall the points once it closes.' },
  greathunt: { slot: 'night', name: 'The Great Hunt',
    tip: 'Step round the pack as the arrows fall. Their automatic return leaves your ordinary arrows planted.',
    text: 'Loose 24 chained arrows into the sky. They rain down over a wide area, then rip back at 32% damage each after 1.2 seconds. Recall can pull them sooner.' },
};
for (const [id, art] of Object.entries(TECHNIQUES)) HUNT[art.slot].mods.push({ ...art, id, technique: true });
export const BOW_SLOTS = Object.fromEntries(Object.entries(HUNT).map(([key, s]) => [s.action, key]));
export const huntsman = h => h?.job === 'huntsman';
export const bowSlot = id => Object.hasOwn(BOW_SLOTS, id) ? BOW_SLOTS[id] : Object.hasOwn(TECHNIQUES, id) ? TECHNIQUES[id].slot : id;
export const techniqueOf = (h, slot) => huntsman(h) && TECHNIQUES[h.mods?.[slot]]?.slot === slot ? h.mods[slot] : '';
export const huntName = (h, slot) => TECHNIQUES[techniqueOf(h, slot)]?.name || HUNT[slot]?.name;

// Each discipline grows with stars already charted. Changing path is free
// and never spends or returns the underlying stars.
export const HUNT_PATHS = {
  gaoler: { name: 'The Gaoler', icon: 'harpoon',
    summary: 'Lay a web of chains, stretch them tight and reel a whole court into the same sentence.',
    opening: 'Plant two arrows past a pack. Walk back to pull the chains taut, then call the arrows home.',
    tip: 'Loose Dragnet past a pack. Step back and sweep sideways, then use Reaper’s Sweep.',
    kit: { fissure: 'reaper', whirl: 'dragnet', leap: 'grapnel', chain: 'gallows', roar: 'harpoon', night: 'maiden' },
    talents: [
    ['Iron Grip', 'Pull lesser foes 2 metres farther. Returning chains deal 50% more guard damage to heavy foes.'],
    ['Serrated Links', 'Taut chains make the foes they cut bleed.'],
    ['Sentence', 'The first foe hit by three ordinary arrows in one Recall bursts for 200% area damage.'],
    ['Turn the Key', 'Each ordinary chain that cuts a foe stores one link, up to three. Recall spends them for 6 Umbra each.'],
    ['Lockdown', 'Spend at least two links to slam the ground where the arrows return. After half a second, deal 200% damage and stun lesser foes.'],
  ] },
  marksman: { name: 'The Marksman', icon: 'deadeye',
    summary: 'Fight at range. Loose the third shot on the gleam, then thread the same target on the return.',
    opening: 'Keep seven metres between you and the target. Hold your attack through the third shot and release on the gleam.',
    tip: 'Open with Draw Dead. Hold your attack beyond 7 metres, release on gold, then Recall.',
    kit: { fissure: 'plume', whirl: 'pinion', leap: 'twice', chain: 'cut', roar: 'dread', night: 'command' },
    talents: [
    ['Far Sight', 'Basic shots deal 30% more damage beyond 7 metres.'],
    ['Full Draw', 'A fully drawn third shot deals 25% more damage and double guard damage.'],
    ['Split the Reed', 'A perfectly timed third shot sends two ghost arrows into the same mark for 65% damage each.'],
    ['The White Hart', 'A fully drawn third shot beyond 7 metres marks its first surviving target for 5 seconds. An ordinary return through the mark deals an extra 175% damage.'],
    ['Scissor Shot', 'When a perfect release sets the mark, breaking it also sends two piercing arrows across the target for 90% damage each.'],
  ] },
  falconer: { name: 'The Falconer', icon: 'lostfalcon',
    summary: 'Hunt in tandem. Send your familiar ahead and call a flock as your arrows fly home.',
    opening: 'Keep shooting until the third arrow calls your falcon. Move sideways before recalling the arrows through the pack.',
    tip: 'Shoot three times, send The Lost Falcon through the pack, then Recall all three points.',
    kit: { fissure: 'plume', whirl: 'lostfalcon', leap: 'parting', chain: 'gallows', roar: 'harpoon', night: 'greathunt' },
    talents: [
    ['The Familiar', 'Every third basic shot calls a falcon to hunt a nearby foe for 85% damage.'],
    ['On the Wing', 'The familiar hunts two more nearby foes for 65% damage each.'],
    ['A Cast of Hawks', 'Recall at least three ordinary arrows to send out three seeking hawks for 60% damage each.'],
    ['On the Glove', 'Each hawk or Lost Falcon pass that hits banks a plume, up to three. Phantom Step spends the plumes to send that many hawks for 75% damage each.'],
    ['Migration', 'Spend three plumes to leave a nest at departure for 6 seconds. Recall three ordinary arrows to call a second flock from the nest.'],
  ] },
};
export const HUNT_STARS = [0, 3, 8, 18, 32];
export const huntPath = h => h?.huntPath || 'gaoler';
export const huntStars = h => Object.keys(h.talents).length - 1;
export function huntRank(h, id) {
  if (huntPath(h) !== id) return 0;
  const stars = huntStars(h);
  return HUNT_STARS.reduce((n, cost) => n + (stars >= cost), 0);
}

export const BOW_BASES = ['Hollow Yew', 'Stolen Crescent', 'Briar Bow', 'Sunstring', 'The Hartbreaker', 'Moonbow', 'The Last Pardon'];
export const BOW_STARTER = 'Falconer’s Bow';
export const HUNT_NAMES = {
  'Earthsplitter': 'Recall', 'Whirlwind': 'In Flight', 'Eclipse Leap': 'Phantom Step',
  'Black Chain': 'Fowler’s Knot', 'During Crowd’s Roar': 'During Focus', 'Crowd’s Roar': 'Draw Dead', 'Nightfall': 'The Royal Hunt',
  'Roar': 'Focus', 'sword swings': 'shots', 'sword swing': 'shot', 'swings': 'shots', 'swing': 'shot',
  'sword damage': 'bow damage', 'while spinning': 'while firing In Flight', 'third blow': 'third shot', 'Swing': 'Shoot', 'One Perfect Blow': 'One Perfect Shot',
  'The Crowd’s Darling': 'The King’s Favourite', 'sword criticals': 'bow criticals',
};
const terms = new RegExp('\\b(' + Object.keys(HUNT_NAMES).join('|') + ')\\b', 'g');
export const bowText = text => text?.replace(terms, word => HUNT_NAMES[word]);
