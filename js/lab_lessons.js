// One short rehearsal for the decision each suit changes. The recommended
// setups use the base forms, so a new player can transfer the steps to the
// campaign before learning the replacement skills. The live mentor reads
// actual cooldowns and contacts in path_coach.js.
import { abilityName, positionOf } from './action_bar.js';
import { lessonGoal } from './path_coach.js';
import { pathSet } from './set_catalogue.js';
import { pathOf } from './paths.js';
import { setArt } from './set_art.js';
import { skillArt, glyph } from './icons.js';
import { keyText } from './controls.js';
import { labSetup, labSheet } from './lab_model.js';
import { labSuit } from './lab_gear.js';
import { labTargetName, LAB_TIER } from './lab_targets.js';

const lesson=(count,distance,...steps)=>({count,distance,steps});
const drills={
  sunkeep:lesson(2,4,
    ['fissure','Face a Votary. Start the strike just before its blow lands to earn a seal.'],
    ['attack','Swing at the attacker. Reprisal raises a golden keep for five seconds.'],
    ['attack','Stay inside. Catch a blow with an early swing and spend the new seal to fire a piercing bolt.']),
  breach:lesson(3,5,
    ['dodge','Roll across the line of targets to load your lance.'],
    ['fissure','Turn towards the line and strike within three seconds. The first hit earns and spends a seal.'],
    ['dodge','Roll again as the skill recovers. Line up more than one target on the next pass.']),
  roseglass:lesson(1,3,
    ['attack','Cut at least two notches into the same target. Three earns a double rose.'],
    ['whirl','Spin briefly to harvest the notches. Release as soon as the rose appears.'],
    ['attack','Hit the bearer within four seconds. Watch for the second burst where the rose broke.']),
  loom:lesson(4,3,
    ['whirl','Hold the spin in the pack until the front rank carries three notches.'],
    ['attack','Release and swing through a marked foe. The sword harvests the cuts and draws a thread.'],
    ['chain','Hook another target to stitch a fresh notch, then swing again.']),
  parallax:lesson(3,3,
    ['dodge','Roll through the group. Leave your first shade on the far side.'],
    ['leap','Leap back through the same group to leave a second shade.'],
    ['attack','Swing towards both shades. Two crescents within four seconds make an eclipse.']),
  wake:lesson(3,3,
    ['dodge','Roll past the targets to leave a shade. Ordinary swings keep it waiting.'],
    ['whirl','Land a spinning hit to send the shade and light a lantern.'],
    ['move','Move back into the pack before the light bursts. Take the next lantern to a different enemy.']),

  turnkey:lesson(3,5,
    ['attack','Plant two ordinary arrows through the same target.'],
    ['move','Back away until both tethers cut through the target and leave keys.'],
    ['fissure','Reel through the branded foe within five seconds. Spending two keys strikes the whole group.']),
  portcullis:lesson(4,7,
    ['attack','Fire two ordinary arrows into the group.'],
    ['fissure','Aim at the middle of the pack to bring the chains together there. The gate drops a moment later.'],
    ['attack','Fire just one arrow, then recall it. Watch the return travel all the way to your hand.']),
  noonglass:lesson(1,10,
    ['attack','Hit twice from beyond seven metres. Look for two gold sights.'],
    ['attack','Hold the third shot. Release on the gold flash while both sights are lit.'],
    ['fissure','Watch for a second arrow along the same line. Recall through the marked target.']),
  foxfire:lesson(3,3,
    ['attack','Stay within five metres. Two quick hits bank two sparks.'],
    ['attack','Tap the third shot early. A full draw wastes the sparks. Aim the fan through the other targets.'],
    ['fissure','Recall through the mark before it fades. Then repeat from outside the group to feel the difference.']),
  eyrie:lesson(3,7,
    ['attack','Plant two arrows in the group. Leave them in place.'],
    ['attack','Fire a third shot to call your falcon. Wait for its first strike to send the reinforcements.'],
    ['fissure','Recall after the swoop. Next time, recall after two shots and fire the third. Compare the extra birds and High Eyrie damage.']),
  mews:lesson(3,6,
    ['attack','Plant two ordinary arrows.'],
    ['fissure','Bring the pair home to raise a blue perch. Stand inside its circle.'],
    ['attack','Use the first shots of a new sequence to summon your falcon. Move and recall a pair again to move the perch.']),

  belfry:lesson(3,3,
    ['fissure','Spend all three souls together to call three singers.'],
    ['attack','Stand in line with the group. Land one swing for each singer.'],
    ['attack','On the third chord, watch two bells fall in succession. Keep swinging to earn new souls.']),
  wayfarer:lesson(3,4,
    ['fissure','Spend three souls together. Find the compass rose beneath your feet.'],
    ['move','Walk three metres out of the rose to send your first singer.'],
    ['move','Circle the group. Each time the rose follows you, cross its edge again until all three singers have flown.']),
  bloodglass:lesson(3,3,
    ['roar','Trade life for a red soul. This drill leaves an empty mask for the sacrifice.'],
    ['fissure','Spend the red soul with the rest. Step into the relic circle and swing to scatter the glass.'],
    ['attack','Within four seconds, hit a target across the group. Shards sweep from the relic to that foe.']),
  pyre:lesson(4,4,
    ['fissure','Spend every soul to leave a relic at the target.'],
    ['dodge','Roll through the circle within five seconds. Only a roll can break this relic.'],
    ['move','Aim the end of the roll at a second target. Look for a second blast where you land.']),
  censure:lesson(3,3,
    ['chain','Pick a target in the middle of the group and name it as your witness.'],
    ['night','Stay close and let all three peals hit the witness to gather proofs.'],
    ['attack','Swing at the witness to pass sentence. Each third proof spent calls down a greatsword.']),
  blackmail:lesson(1,3,
    ['whirl','Send a shade to name a witness and write the first proof.'],
    ['attack','Land bell swings on that same witness until it carries three proofs.'],
    ['fissure','Step back and spend your remaining souls. The last letter passes sentence from a distance.']),
};

export function lessonFor(id,live) {
  const set=pathSet(id);
  if (!set) return;
  const {count,distance,steps}=drills[id];
  // Bracing needs an attacker. All other lessons work on fixed targets.
  const kind=id==='sunkeep'?'votary':'dummy', il=23;
  const setup=labSetup({
    build:{path:set.path,level:40,il,mods:{},recipes:labSuit(set,id,il)},
    target:{type:'pack',tier:LAB_TIER,distance,hp:kind==='votary'?100:1,packs:[{kind,count}]},
    rules:{safe:true,full:id!=='bloodglass',coach:true,repeat:true}
  },live);
  return {set,steps,setup};
}


function action(hero,id) {
  if (id==='move') return 'Move';
  if (id==='dodge') return 'Roll';
  if (id==='attack') return hero.job==='gladiator'?'Swing':hero.job==='huntsman'?'Shoot':'Swing bell';
  return abilityName(hero,id);
}

export function lessonPage({set,setup,steps},hero,controls,touch) {
  const {target}=setup;
  const body=steps.map(([id,text],i)=>{
    const key=id!=='move' && !touch && controls?.keys?.[positionOf(hero,id)]?.[0];
    const icon=id==='move'?glyph('voyage'):skillArt(id,hero);
    return `<li>${icon}<div><b>${i+1} · ${action(hero,id)}</b>${key?`<kbd>${keyText(key)}</kbd>`:''}
      <p>${text}</p></div></li>`;
  }).join('');
  return `<header>${setArt(set.id)}<div><small>${pathOf(hero).name} · Set lesson</small>
    <h2 id="lesson-title">${set.name}</h2></div>
    <button class="build-dismiss" aria-label="Close lesson"></button></header>
    <div class="lesson-body">
      <div class="lesson-arena"><b>${labTargetName(target)} · ${target.distance} m</b>
        <span>${target.hp>1?target.hp+'× life · ':''}Invulnerable · No timer</span></div>
      <ol>${body}</ol>
      <p class="lesson-goal"><b>Goal · ${set.four} ×${lessonGoal(set.id)}</b><br>Report tracks this separately from ${set.metric.toLowerCase()}.</p>
    </div>
    <footer><small>Replaces this draft and encounter with a level 40 drill, four pieces, base skills and combat prompts. Review before spawning.</small>
      <button id="lab-lesson-use" class="main">Use drill setup</button></footer>`;
}

export function openLesson(ui,id,apply) {
  const data=lessonFor(id,ui.g.s);
  if (!data) return;
  const box=document.createElement('dialog');
  box.id='lab-lesson';
  box.setAttribute('aria-labelledby','lesson-title');
  const {hero}=labSheet(data.setup.build,ui.g.s);
  box.innerHTML=lessonPage(data,hero,ui.controls,ui.i?.touch);
  document.body.append(box);
  box.querySelector('.build-dismiss').onclick=()=>box.close();
  box.querySelector('#lab-lesson-use').onclick=()=>box.close('use');
  box.onclose=()=>{
    box.remove();
    if (box.returnValue==='use') apply(data.setup);
  };
  box.showModal();
}
