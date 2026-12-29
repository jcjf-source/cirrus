// Advice belongs to the blow, not to whatever the attacker is doing when
// the death screen opens. Only the recorded keys cross the report boundary.
import { SKILLS, skillsFor } from './data.js';
import { HUNT } from './hunting_skills.js';
import { PENITENT } from './penitent_skills.js';

const notes = {
  wick: {
    kindling: ['Fire trail', 'Keep walking in a wide curve. Each spark lands where your feet were a moment ago.'],
    braids: ['Burning braids', 'Get behind Wick as she swings her hair. She turns before the second sweep.'],
    pyre: ['Funeral pyre', 'Run out of the large circle as soon as the braid appears.'],
    sparks: ['Sparks', 'Back away to open the gaps between sparks. The next fan curls the other way.'],
  },
  bailiff: {
    bailiffRush: ['Wax charge', 'Aim the gold line through the wax, then leave the red lane. Hit him while his armour melts.'],
    irons: ['Hot irons', 'Step across each line as it appears. The second one turns across your new position.'],
    waxPress: ['Wax press', 'Move behind the Bailiff. The press lands a few steps in front of him.'],
  },
  snuffer: {
    lastLight: ['Last flame', 'Touch the little gold flame before time runs out. In the second half, catch both flames in order.'],
    hood: ['Falling hood', 'Move off the circle under the falling bell and keep moving for a second drop.'],
    shears: ['Shears', 'Run into a gap between the two blades of the cross.'],
  },
  uncounted: {
    blackout: ['Blackout', 'Fight in the gold light, then step out as soon as the lamp turns red.'],
    paperCut: ['Paper rush', 'Cross the marked lane before the Soul flies past.'],
    shroud: ['Shroud', 'Stand in the empty centre of the ring or move beyond its outer edge.'],
    shroudCore: ['Closing shroud', 'The eye closes after the outer ring hits. Move into the space the ring left.'],
  },
  precentor: {
    downbeat: ['Downbeat', 'Land the third swing of your sword combination before the count ends to interrupt the blast.'],
    baton: ['Baton sweep', 'Dodge behind the raised baton. The Precentor turns for a second sweep.'],
    staves: ['Staves', 'Slip into a gap between the lines and watch for a second set crossing the first.'],
  },
  clapper: {
    bellTongue: ['Iron clapper', 'Get the bell between you and the clapper. Once the line turns red, stay clear of it.'],
    toll: ['Toll', 'Leave the wide circle as the bell rises. It strikes where you stood.'],
    peal: ['Near peal', 'Step away from the bell, just beyond the first circle.'],
    afterPeal: ['Far peal', 'The second peal strikes the outer ring. Step back in beside the bell.'],
  },
  soloist: {
    shatter: ['Shattering panes', 'Stand in the dark violet shadow of the real pane until the glass breaks.'],
    glassFan: ['Glass fan', 'Step between the shards. More glass can fly through the first gaps.'],
    facets: ['Cut glass', 'Move off the line, then turn to avoid the second cut.'],
  },
  rest: {
    reply: ['Reply', 'Stop attacking while the Rest listens. Each extra attack calls down another strike. Keep moving.'],
    shutters: ['Shutters', 'Move into the narrow gap between the two red shutters.'],
    hush: ['Hush', 'Get well behind the Rest or roll through its sweeping arms.'],
    quiet: ['Last word', 'After the sweep, leave the small circle that forms at your feet.'],
  },
  lamp: {
    pole: ['Pole sweep', 'Close in under the pole. Leave the inner circle when Ignace raises his foot.'],
    lampStamp: ['Lantern stamp', 'After the last sweep, step well away from Ignace before the stamp lands.'],
    throwLamp: ['Falling lantern', 'Move off each landing circle. Strike the lantern once it touches down.'],
    lamplight: ['Lamplight', 'Put out a lantern with one hit. Its violet pool blocks light and gives you Umbra.'],
    chainCast: ['Chain throw', 'Move to the side of the straight line and clear the round lantern at its tip.'],
    yank: ['Chain return', 'Wait for the chain to come back before crossing the second line. It pulls you in.'],
    sting: ['Sting', 'Change direction as each circle appears. The final stab covers a wider area.'],
    darkRush: ['Dark rush', 'Follow the moving lantern in the dark. Cross the red lane before Ignace charges.'],
    waxRing: ['Closing wax', 'Keep inside the shrinking ring. The pale wax near the edge burns until it cools.'],
    eclipse: ['Turning light', 'Walk with the turning violet lane. A dark pool left by a lantern also shelters you.'],
    double: ['Your shadow', 'Your shadow copies your attacks a moment later. Step away from the spot where you swung.'],
  },
  choir: {
    palm: ['Palm slam', 'Step off the circle beneath the hand. Strike the hand when it lies still.'],
    handSweep: ['Hand sweep', 'Move behind the open palm as the flock forms a hand.'],
    clap: ['Clap', 'Step off the strip between the two hands before they meet.'],
    refrain: ['Ring of voices', 'Stay in either violet wedge until the ring passes. You can also leap its edge.'],
    stave: ['Falling notes', 'Walk between the red lanes. Watch for the next row and a shift in the gap.'],
    serpent: ['Serpent', 'Leave the red strip at the head of the flock. Each new strip can turn towards you.'],
    wall: ['Wall of voices', 'Stand in the violet opening as the wall crosses the floor. The opening can move for the next pass.'],
    bite: ['Bite', 'Keep walking away from the open mouth in the middle. Each breath pulls you closer.'],
    lastBite: ['Last breath', 'Keep clear of the mouth until the long final bite. The pull lasts through the count.'],
    exhale: ['Spiralling voices', 'Step between the curving shots after each bite. Stay clear of the centre as you move.'],
    canon: ['Voice beam', 'Each face aims a line in turn. Cross the lines after they lock onto the ground.'],
  },
  pascal: {
    brace: ['Shield rush', 'Step out of the lane as he charges. A miss sends him over the rim.'],
    steps: ['Rippling steps', 'Move sideways off the stairs or roll towards Pascal through a rising step.'],
    slam: ['Overhead slam', 'Leave the circle as the mace rises. He can aim the next slam again.'],
    swing: ['Mace sweep', 'Get behind the mace. When the shield breaks, watch for a second sweep.'],
  },
  doves: {
    pass: ['Crown volley', 'Follow the flying crown. The bird that catches it fires a fan of feathers.'],
    scatter: ['Scatter', 'Leave the circle beneath the queen when the flock breaks formation.'],
    flock: ['Flock dive', 'Cross the dive lanes sideways. The birds strike one after another.'],
    wire: ['Thorn wire', 'Kill or displace a bird to break its wire before the strands tighten.'],
    gust: ['Wing gust', 'Circle behind the queen as she spreads her wings.'],
    dive: ['Talon dive', 'Move out of the landing circle while the queen is overhead.'],
    scream: ['Scream', 'Leave the inner circle, then slip between the feathers flying out.'],
  },
  parasol: {
    shade: ['Black sun', 'Follow the moving shadow. Stay inside it until the ribs start to shake.'],
    snap: ['Canopy snap', 'Leave the shadow when the ribs tremble and the canopy turns red.'],
    thrust: ['Lance', 'Sidestep the narrow line before the tip reaches you.'],
    spin: ['Spark wheel', 'Back away from the spinning canopy and watch for the sparks.'],
    sparks: ['Flying sparks', 'Move between the spokes. The next volley turns with the canopy.'],
    curtsey: ['Curtsey sweep', 'The curtsey leads into a sweep. Roll behind her as she rises.'],
    sweep: ['Wide sweep', 'Roll behind the canopy as she finishes her curtsey.'],
    tendrils: ['Grasping shadow', 'Leave the marked circle. Roll or leap to escape a grasp.'],
  },
  guest: {
    sweep: ['Wide sweep', 'Stay beyond the sword tip or dodge through the blade.'],
    slam: ['Overhead slam', 'Step to the side of the sword line before it falls.'],
    slap: ['Palm strike', 'Back away from his open hand, then roll through the wave.'],
    wave: ['Rising wave', 'Roll towards the hand through the red edge of the wave.'],
    vault: ['Over the rim', 'Leave the landing circle. He can chase you once he leaves the pool.'],
  },
  aurelienne: {
    sweep: ['Wing sweep', 'Get behind her raised wing. Watch which wing she draws back next.'],
    spears: ['Spears of light', 'Keep moving out of each new circle as she raises her hand.'],
    rings: ['Feather rings', 'Watch for the gap in each ring. There is more room away from her wings.'],
    clap: ['Wall of light', 'Move into the violet wedge before her hands meet.'],
    cocoon: ['Opening wings', 'Clear the circle around her and face the feathers as they spread.'],
    plumes: ['Curving plumes', 'Step between the curving feathers as her wings open.'],
    charge: ['Winged rush', 'Move across the marked lane. Wait for each new direction before dodging.'],
    beam: ['Tracking beam', 'Circle close to her to outrun the beam as it turns.'],
    judge: ['Judgement', 'Reach a violet pool before the floor burns.'],
    quills: ['Prayer feathers', 'Slip between the feathers while you strike the halo.'],
    pray: ['Halo burst', 'Break the gold halo before she finishes praying. The blast fills the room.'],
  },
  widow: {
    drop: ['Falling Widow', 'Back away after the last cut. Strike once she lands.'],
    travel: ['Silk lash', 'Step off the strand or cut a gold knot before she pulls it tight.'],
    lash: ['Whip', 'Step across the marked line. Cut a gold knot to interrupt the lash.'],
  },
  pippin: {
    hop: ['Hop', 'Step out of his shadow before he lands.'],
    slam: ['Overhead slam', 'Leave the wide landing circle while he is in the air.'],
    pray: ['Prayer', 'Slip between the thorns as they fan out from his hands.'],
    scatter: ['Scatter', 'Find a gap in the ring of thorns. A second ring can follow.'],
    split: ['Splitting husk', 'Step away as the husk opens, then look for the gold landing circle.'],
    empty: ['Seed thorns', 'Stand in the gold circle as the seed lands. A missed catch sprays thorns.'],
  },
  gleaner: {
    reap: ['Reaping sweep', 'The first sweep kills in one hit. Get behind the Gleaner and watch for the backswing.'],
    return: ['Backswing', 'The blade comes back. Dodge the second arc before closing in.'],
    furrow: ['Furrows', 'Step across the cut and watch for another line across the floor.'],
    thorn: ['Thorns', 'Slip through the turning gaps. Reach the red fruit first to deny this attack.'],
    honey: ['Honey', 'Keep moving as each new circle forms. Take the gold fruit before the Gleaner.'],
    frost: ['Frost', 'Step diagonally out of the cross. Reach the blue fruit first.'],
  },
  banquet: {
    row: ['Rising row', 'Leave the raised row or break the gold lid and stand in the blue gap.'],
    column: ['Rising column', 'Move sideways out of the column or wedge the jaws in the blue gap.'],
    crawl: ['Lunge', 'Cross the marked lane before the mouth lunges.'],
    gnash: ['Gnash', 'Move behind the jaws as the teeth open.'],
    crumbs: ['Feeding trail', 'Keep moving. Each small mouth bites where you just stood.'],
  },
  stag: {
    reap: ['Antler sweep', 'Slip behind his head or leap over the low sweep.'],
    cross: ['Antler charge', 'Move across the marked lane. He can turn for a second pass.'],
    stamp: ['Hoof slam', 'Leave the landing circle, then watch the shockwave at your feet.'],
    shock: ['Hoof shockwave', 'Leap over the ring or roll through its red edge.'],
    fruit: ['Falling fruit', 'Step out of the circles. Strike the fruit that stays on the floor.'],
    burst: ['Ripe fruit', 'Hit the fallen fruit back at Florimond before it bursts.'],
    cage: ['Rising boughs', 'Move clear of the ring where the branches rise.'],
    close: ['Closing cage', 'Break a bough and leave through the opening before the branches close.'],
    lap: ['Rim charge', 'Move away from the outer edge, then sidestep the charge through the middle.'],
    lapShot: ['Inward volley', 'Watch the rim for shots as he circles the court.'],
    stampede: ['Stampede', 'Stand between the marked lanes. Watch for a new opening on each pass.'],
    shed: ['Shedding', 'Give him room as he shakes. Watch for the spiral coming back.'],
    return: ['Returning spiral', 'Follow a gap in the spiral until it returns to him.'],
    grasp: ['Grasping hands', 'Keep moving across the circles as the hands reach up.'],
  },
};

const threats = {
  pounce: ['Porcelain pounce', 'Step across the narrow lane. The Hound commits as soon as it crouches.'],
  pilgrim: ['Candle sweep', 'Move behind the raised candle or back out of the short fan.'],
  fledge: ['Diving strike', 'The Fledgling aims ahead of you. Change direction when the circle appears.'],
  wisp: ['Light burst', 'Leave the small circle as the Wisp swells.'],
  choir: ['Choir volley', 'Step sideways as the singers fire together.'],
  thrust: ['Sword thrust', 'Move across the narrow mark before the Votary steps forward.'],
  slash: ['Sword sweep', 'Dodge behind the Votary as the sword comes across.'],
  weaver: ['Halo strike', 'Keep moving. A new ring forms beyond the first one.'],
  weave: ['Curving bolts', 'Watch the curve and cross the pattern between shots.'],
  rush: ['Charge', 'Sidestep the charge and strike as the enemy recovers.'],
  candle: ['Pillar of light', 'Leave the marked circle before the light strikes.'],
  seraph: ['Glass volley', 'Back away until you can step between the shards.'],
  toll: ['Bell toll', 'Step outside the marked ring or roll as the bell sounds.'],
  slam: ['Heavy slam', 'Step away from the impact circle in front of the weapon.'],
  cleave: ['Heavy sweep', 'Get behind the raised weapon before it sweeps across.'],
  blaze: ['Blazing volley', 'Step between the bolts as the ring expands.'],
  shards: ['Shrapnel Saints', 'Leave room around fallen enemies until the sparks pass.'],
  ash: ['Falling Candles', 'Move out of the circle that forms under your feet. The light falls where you were.'],
  bow: ['Staff sweep', 'Step behind the Usher as he bows. Strike while the staff is low.'],
  basin: ['Basin rush', 'Sidestep near a wall and strike after the basin shatters.'],
  crown: ['Crown volley', 'Move between the two shots. Pull the Runner away from its Wisps.'],
  spray: ['Water bolt', 'Sidestep the shot and close on the Mason between casts.'],
  water: ['Wall jet', 'Cross through the middle or break a panel before the water fires.'],
  fruit: ['Falling pear', 'Lead the pear over an enemy, then step out of its shadow.'],
  hedge: ['Thorn hedge', 'Cut a gold stake before the hedge grows. Roll through a grown hedge.'],
  thorn: ['Thorn volley', 'Step between the three thorns or circle behind the Gardener.'],
  bite: ['Orchard bite', 'Leave the moving petals. Cross while the Maw is chewing.'],
  graftSwing: ['Grafted antlers', 'Stay close under the antlers during the swing or move beyond their reach.'],
  graftCharge: ['Grafted charge', 'Step off the marked lane as the Hart lowers its head.'],
  spill: ['Wax spill', 'Get behind the raised vat. Stagger the Porter as it tips to drench it in wax and leave it exposed.'],
  shove: ['Vat shove', 'At close range, step behind the Porter or back out of the short fan.'],
  wick: ['Burning wick', 'Move clear of the black line as the Runner turns. The flame travels back to the start of the run.'],
  waxFire: ['Burning wax', 'Leave the burning pools. Lure a Wax Knight through the flames to soften its shield.'],
  waxGuard: ['Wax shield', 'Lead the Knight through a burning wick or pool. Land the third swing of your sword while the wax is soft to break the shield.'],
  mace: ['Mace sweep', 'Dodge behind the Knight when the fan appears. Strike as the mace comes down.'],
  light: ['Stolen flame', 'Stun the Thief to make it drop the flame. Otherwise it strengthens a nearby ally or itself.'],
  claws: ['Claw swipe', 'Stay outside the short fan, then close in before the next flame drops.'],
  count: ['Counted volley', 'Stagger the Prefect during the count. If the third ring appears, move sideways as the bolts fly.'],
  fork: ['Fork sweep', 'Slip behind the Prefect when the fork rises. It swings in a short fan.'],
  pageEcho: ['Echoed mark', 'Watch for a pale flash on the floor. Stay clear when the same outline appears again.'],
  bellSpin: ['Swinging bell', 'Step inside the widening ring just after the bell passes. It can hit again on the next turn.'],
  stamp: ['Stall stamp', 'Circle behind the Stall as it lifts its feet. Stay out of the fan in front.'],
  step: ['Lurching step', 'Sidestep the marked lane, then hit the exposed legs as the Stall goes by.'],
  jet: ['Fountain jet', 'Leave the line before the water fires. Lure a guard into its path.'],
  pear: ['Windfall', 'Step out of the shadow, then collect the fallen pear.'],
  reflection: ['False reflection', 'Stand still and watch for the reflection that draws first.'],
  vat: ['Hot wax', 'Step clear of the red circle. Leave a Wax Knight inside to soften its shield.'],
  spindle: ['Spindle fire', 'Cross the line before it fills. Lead the Tide across the burning wick.'],
  pendulum: ['Pendulum', 'Leave the short red strip. The pendulum swings across the whole strip as it fills.'],
};

const echoed = (id, book) => book[id]?.name || (book === HUNT
  ? { attack: 'Bow shot', execute: 'Execution', heavy: 'Third shot' }
  : { attack: book === PENITENT ? 'Bell swing' : 'Sword swing', execute: 'Execution', heavy: 'Heavy swing' })[id];
function hintFor(move, hint, book = SKILLS) {
  if (book === PENITENT) return hint.replace('your sword', 'your bell');
  if (book === HUNT && move === 'double') return 'Step clear of the red lines. Your shadow shoots down them a moment after you fire.';
  if (book === HUNT && (move === 'downbeat' || move === 'waxGuard'))
    return hint.replace('third swing of your sword combination', 'third shot of your combo').replace('third swing of your sword', 'third shot');
  return hint;
}
const reflection = 'The doubles repeat your last three moves. Mix a roll into the sequence to leave a safe beat.';

// Enumerate the same counters used by defeat and combat reports. Reflections
// share one instruction, so give the Guest a single entry for all his doubles.
export function courtNotes(boss) {
  const list = Object.entries(notes[boss] || {}).map(([move, [name, hint]]) => ({ move, name, hint: hintFor(move, hint) }));
  if (boss === 'guest') list.push({ move: 'echo', name: 'Reflected attacks', hint: reflection });
  return list;
}

export function attackNote(boss, hit, profile) {
  const move = hit?.move;
  if (typeof move !== 'string' || !move) return;
  // Sandbox history spans classes. A reflection and its counter belong to
  // the hero who was struck, even after changing class in the editor.
  const book = profile?.job ? skillsFor(profile) : SKILLS;
  const court = hit.id === 'boss';
  if (court && boss === 'guest' && move.startsWith('echo-')) {
    const id = move.slice(5);
    if (Object.hasOwn(book, id) || ['attack', 'execute', 'heavy'].includes(id)) return { name: 'Reflected ' + echoed(id, book), hint: reflection };
  }
  const pair = (court ? notes[boss] : threats)?.[move];
  if (Array.isArray(pair)) return { name: pair[0], hint: hintFor(move, pair[1], book) };
}
