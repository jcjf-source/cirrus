// Short lessons for each path in Practice. Read the live state on every step
// so missed attacks, interrupted casts and other skill forms cannot trap
// the player in a scripted sequence. The UI supplies the actual bindings.
import { jobForPath, pathId, PATHS } from './paths.js';
import { pathSet, pathSetsFor } from './set_catalogue.js';
import { setRank } from './set_effects.js';
import { gap } from './arrow_paths.js';

const prompt = (slot, touch, keys = touch) => ({
  mentor: true, slot, on: slot && '.t-' + slot, say: [touch, keys],
});
const swing = (touch, keys) => prompt('attack', touch, keys);
const cues = {
  load: prompt('dodge', 'Roll to load your lance', 'Roll with {dodge} to load your lance'),
  lance: prompt('fissure', 'Aim {name_fissure} through the pack', 'Aim {fissure} through the pack'),
  stitch: prompt('whirl', 'Hold {name_whirl} to stitch notches', 'Hold {whirl} to stitch notches'),
  weave: prompt('chain', 'Stitch a notch with {name_chain}', 'Stitch a notch with {chain}'),
  unpick: swing('Swing to pull the thread and harvest', 'Strike with {attack} to pull the thread and harvest'),
  secondBloom: prompt(null, 'Watch for the second bloom'),
  chimes: prompt(null, 'Listen for both bells'),
  blade: prompt(null, 'Watch the greatsword fall'),
  echo: prompt(null, 'Watch for the second arrow'),
  eclipse: prompt(null, 'Watch the moons eclipse'),
  carry: prompt(null, 'Carry the lanterns into the pack'),
  land: prompt(null, 'Watch the second blast where you land'),
  bloom: swing('Swing through the rose to shatter it', 'Shatter the rose with {attack}'),
  lantern: prompt('whirl', 'Hit with {name_whirl} to command the shades', 'Hit with {whirl} to command the shades'),
  pair: swing('Shoot twice to plant two arrows', 'Fire {attack} twice to plant two arrows'),
  falling: prompt(null, 'Watch the gate fall'),
  dive: prompt(null, 'Watch the falcon dive'),
  gate: prompt('fissure', 'Aim {name_fissure} where the gate should fall', 'Aim {fissure} where the gate should fall'),
  feathers: prompt('fissure', 'Tap {name_fissure} to raise a perch', 'Press {fissure} to raise a perch'),
  perch: prompt(null, 'Step inside the blue perch'),
  summon: swing('Shoot inside the perch to call your falcon', 'Use {attack} inside the perch to call your falcon'),
  close: prompt(null, 'Move within five metres of your quarry'),
  fox: swing('Tap three times. Let the third shot go early', 'Tap {attack} three times. Release the third early'),
  circle: prompt(null, 'Move three metres from the compass rose to send a singer'),
  roll: prompt('dodge', 'Roll through your relic to ignite it', 'Roll through your relic with {dodge}'),
  glass: swing('Swing at a foe beyond the relic to draw the glass', 'Pull the shards back with {attack}'),
  shade: prompt('whirl', 'Name a witness with {name_whirl}', 'Send a shade with {whirl} to name a witness'),
  topUp: swing('Swing until the witness holds three proofs', 'Use {attack} to reach three proofs'),
  charge: prompt(null, 'Use an attacking enemy to practise bracing'),
  walls: swing('Stay inside and swing just before the next blow', 'Inside the keep, press {attack} just before the next blow'),
  write: swing('Swing at the witness to write two proofs', 'Write two proofs on the witness with {attack}'),
  collect: prompt('fissure', 'Tap {name_fissure} to collect the letter', 'Press {fissure} to collect the letter'),
  courier: prompt('whirl', 'Tap {name_whirl} to collect the letter', 'Press {whirl} to collect the letter'),
  vespers: prompt('night', 'Send the final letter with {name_night}', 'Send the final letter with {night}'),
  block: prompt('fissure', 'Tap {name_fissure} just before a blow lands', 'Press {fissure} just before a blow lands'),
  riposte: swing('Swing to spend your seal', 'Swing with {attack} to spend your seal'),
  notch: swing('Cut two notches into one foe', 'Hold {attack} to cut two notches into one foe'),
  harvest: prompt('whirl', 'Hold {name_whirl} to harvest the notches', 'Hold {whirl} to harvest the notches'),
  hook: prompt('chain', 'Harvest with {name_chain}', 'Press {chain} to harvest the notches'),
  dodge: prompt('dodge', 'Roll through a foe to leave a shade', 'Roll through a foe with {dodge} to leave a shade'),
  cross: swing('Swing back towards your shade', 'Swing back towards your shade with {attack}'),
  plant: swing('Shoot through a foe to plant a chain', 'Shoot through a foe with {attack} to plant a chain'),
  tighten: prompt(null, 'Step back until a chain tightens'),
  reel: prompt('fissure', 'Tap {name_fissure} to reel in the chain', 'Press {fissure} to reel in the chain'),
  space: prompt(null, 'Back away beyond seven metres'),
  draw: swing('Hold the bow. Release the third shot on gold', 'Hold {attack}. Release the third shot on gold'),
  bird: swing('Hold the bow to call a falcon on the third shot', 'Hold {attack} to call a falcon on the third shot'),
  peal: swing('Land bell swings to earn a soul', 'Hold {attack} to earn a soul'),
  approach: prompt(null, 'Move within reach of a foe'),
  choir: prompt('fissure', 'Tap {name_fissure} to call singers', 'Press {fissure} to call singers'),
  send: swing('Land a bell swing to send a singer', 'Strike with {attack} to send a singer'),
  offer: prompt('fissure', 'Tap {name_fissure} to leave a relic', 'Press {fissure} to leave a relic'),
  step: prompt(null, 'Step into the circle of your relic'),
  break: swing('Swing inside the circle to break the relic', 'Strike with {attack} inside the circle to break the relic'),
  accuse: prompt('chain', 'Tap {name_chain} to name a witness', 'Press {chain} to name a witness'),
  prove: prompt('whirl', 'Use {name_whirl} to gather proof', 'Press {whirl} to gather proof'),
  sentence: swing('Swing at the witness to pass sentence', 'Strike the witness with {attack} to pass sentence'),
  secondSeal: prompt('dodge', 'Roll on impact for a second seal', 'Press {dodge} on impact for a second seal'),
  both: swing('Swing to spend both seals', 'Press {attack} to spend both seals'),
  thirdCut: swing('Stack three notches on one foe', 'Hold {attack} for three notches on one foe'),
  leap: prompt('leap', 'Leave a second shade with {name_leap}', 'Leap with {leap} to leave a second shade'),
  links: swing('Shoot through the pack to forge two links', 'Fire {attack} through the pack to forge two links'),
  slam: prompt('fissure', 'Tap {name_fissure} to spend your links', 'Spend your links with {fissure}'),
  scissors: prompt('fissure', 'Tap {name_fissure} through the white mark', 'Recall through the white mark with {fissure}'),
  nest: prompt('leap', 'Tap {name_leap} to leave a nest', 'Press {leap} to leave a nest'),
  plantThree: swing('Plant three arrows before the nest fades', 'Hold {attack} to plant three arrows for the nest'),
  flock: prompt('fissure', 'Tap {name_fissure} to call the flock', 'Press {fissure} to call the flock'),
  coda: swing('Send three singers in eight seconds', 'Hold {attack} to send three singers in eight seconds'),
  blood: prompt('roar', 'Trade 25% life for a red soul with {name_roar}', 'Press {roar} to trade 25% life for a red soul'),
  testimony: prompt(null, 'Let the remaining peals gather proof'),
  arrival: prompt(null, 'Wait for the shade to name a witness'),
  evidence: prompt('night', 'Ring {name_night} on your witness for three proofs', 'Press {night} near the witness to collect three proofs'),
};
const success = Object.fromEntries(Object.entries({
  castellan: 'Reprisal · Seal spent', bloodletter: 'Red Harvest · Notches gathered',
  revenant: 'Left Behind · Your shade struck home', gaoler: 'Iron Grip · A return struck home',
  marksman: 'Far Sight · Full draw at range', falconer: 'The falcon struck home',
  cantor: 'Call and Response · Singer sent', martyr: 'Blood Relic · Relic broken',
  inquisitor: 'Inquest · Sentence passed',
}).map(([id, message]) => [id, prompt(null, message)]));

const finale = Object.fromEntries(Object.entries({
  castellan: 'Two seals spent', bloodletter: 'Three notches harvested', revenant: 'Two shades crossed',
  gaoler: 'The links slammed home', marksman: 'White mark broken', falconer: 'A second flock took wing',
  cantor: 'Three singers in time', martyr: 'The relic erupted twice', inquisitor: 'Three proofs spent',
}).map(([id, detail]) => [id, prompt(null, PATHS[jobForPath(id)][id].talents[4][0] + ' · ' + detail)]));

export function nextCue(g, advanced = false) {
  const { p, quiver, bell } = g;
  switch (pathId(g.s)) {
    case 'castellan':
      if (setRank(g,'breach') === 4) {
        if (p.arena.lanceUntil > g.time) return !g.can('fissure') ? cues.lance : null;
        if (advanced && !(p.arena.seals && p.arena.until > g.time) && !g.can('fissure')) return cues.block;
        return p.dodges ? cues.load : null;
      }
      if (advanced && p.arena.until > g.time && p.arena.seals) {
        if (p.arena.seals === 2) return cues.both;
        if (p.dodges) return cues.secondSeal;
        return !g.can('fissure') ? cues.block : null;
      }
      if (p.arena.seals && p.arena.until > g.time) return cues.riposte;
      return !g.can('fissure') ? cues.block : null;
    case 'bloodletter': {
      if (p.arena.roses?.size) return cues.bloom;
      if (setRank(g,'loom') === 4) {
        if ([...p.arena.cuts].some(([e,cut]) => !e.dead && cut.until > g.time && (!advanced || cut.n >= 3))) return cues.unpick;
        if (!g.can('whirl')) return cues.stitch;
        if (!g.can('chain')) return cues.weave;
        return null;
      }
      const ready = [...p.arena.cuts].some(([e, cut]) => !e.dead && cut.n >= (advanced ? 3 : 2) && cut.until > g.time);
      if (ready && !g.can('whirl')) return cues.harvest;
      if (ready && !g.can('chain')) return cues.hook;
      return advanced ? cues.thirdCut : cues.notch;
    }
    case 'revenant': {
      const shades = p.arena.shades.filter(s => s.until > g.time).length;
      if (advanced && shades === 1) {
        if (!g.can('leap')) return cues.leap;
        if (p.dodges) return cues.dodge;
      }
      if (shades && setRank(g,'wake') === 4) return !g.can('whirl') ? cues.lantern : null;
      if (shades) return cues.cross;
      return p.dodges ? cues.dodge : null;
    }
    case 'gaoler':
      if (setRank(g,'portcullis') === 4 && (!advanced || quiver.mastery.links >= 2)) {
        if (quiver.mastery.gear.ordinary().length < 2) return cues.pair;
        if (quiver.feather) return !g.can('fissure') ? cues.reel : null;
        return !g.can('fissure') ? cues.gate : null;
      }
      if (advanced) {
        if (quiver.mastery.links >= 2 && !g.can('fissure') && quiver.pins.some(p => p.type === 'normal')) return cues.slam;
        if (!quiver.pins.some(p => p.type === 'normal' && !p.linked)) return cues.links;
        return cues.tighten;
      }
      if (!quiver.pins.some(p => p.type === 'normal')) return cues.plant;
      if (!quiver.pins.some(p => p.type === 'normal' && p.taut)) return cues.tighten;
      return !g.can('fissure') ? cues.reel : cues.plant;
    case 'marksman':
      if (advanced && quiver.mastery.mark?.perfect && !g.can('fissure')) return cues.scissors;
      if (setRank(g,'foxfire') === 4) {
        if (quiver.mastery.mark?.perfect && !g.can('fissure')) return cues.scissors;
        return p.tgt && !p.tgt.dead && gap(p,p.tgt) > 5 ? cues.close : cues.fox;
      }
      return p.tgt && !p.tgt.dead && gap(p, p.tgt) <= 7 ? cues.space : cues.draw;
    case 'falconer':
      if (advanced && quiver.mastery.nest) {
        if (quiver.pins.filter(p => p.type === 'normal').length < 3) return cues.plantThree;
        return !g.can('fissure') ? cues.flock : null;
      }
      if (advanced && quiver.mastery.plumes === 3 && !g.can('leap')) return cues.nest;
      if (setRank(g,'mews') === 4) {
        const gear = quiver.mastery.gear;
        if (gear.perch) return gear.inside ? cues.summon : cues.perch;
        if (gear.ordinary().length < 2) return cues.pair;
        return !g.can('fissure') ? cues.feathers : cues.pair;
      }
      return cues.bird;
    case 'cantor':
      if (bell.garb?.rose && setRank(g,'wayfarer') === 4) return cues.circle;
      if (bell.vow.voices) return advanced ? cues.coda : cues.send;
      return bell.count ? rite(g, cues.choir) : cues.peal;
    case 'martyr': {
      const relic = bell.vow.relic;
      if (relic?.until > g.time && setRank(g,'pyre') === 4) return p.dodges ? cues.roll : null;
      if (bell.garb?.glass?.until > g.time) return cues.glass;
      if (relic && relic.until > g.time) return gap(p, relic) > relic.r ? cues.step : cues.break;
      if (advanced && !bell.red && !g.can('roar')) return cues.blood;
      return bell.count ? rite(g, cues.offer) : cues.peal;
    }
    case 'inquisitor':
      if (bell.witness && setRank(g,'blackmail') === 4) {
        if (!(bell.curse.proofs >= 2)) return cues.write;
        if (!g.can('fissure')) return cues.collect;
        if (!g.can('whirl')) return cues.courier;
        if (!g.can('night')) return cues.vespers;
        return !bell.count ? cues.peal : null;
      }
      if (bell.witness && advanced && !(bell.curse.proofs >= 3)) {
        if (!g.can('night')) return cues.evidence;
        if (bell.count && !g.can('whirl')) return cues.prove;
      }
      if (bell.witness && bell.curse.proofs) return cues.sentence;
      if (!bell.witness) {
        const bind = g.can('chain');
        if (!bind) return cues.accuse;
        if (bind === 'target') return cues.approach;
      }
      return bell.count ? rite(g, cues.prove) : cues.peal;
  }
}

// A missing target, a cooldown and an empty mask are different problems.
function rite(g, cue) {
  const why = g.can(cue.slot);
  if (!why) return cue;
  if (why === 'target') return cues.approach;
  return !g.bell.count ? cues.peal : null;
}

// An ignored prompt retires after 18 seconds. The success line only
// appears on the first payoff, even if the path is equipped a second time.
const attempts = new WeakMap();
const milestones = { eyrie:2, wayfarer:3 };
export const lessonGoal = id => milestones[id] ?? 1;
export function practiceHint(g, dt, fighting) {
  const r = g.report;
  const kit = g.practice?.kit, guided = g.practice?.lab?.rules?.coach;
  if (r?.result !== 'live' || (!guided && (!kit || !(jobForPath(kit) || pathSet(kit))))) return null;
  const id = pathId(g.s);
  if (!attempts.has(r)) attempts.set(r, {});
  const suit = pathSetsFor(g.s).find(s => s.path === id && setRank(g,s.id) === 4);
  const row = attempts.get(r)[suit?.id || id] ??= { told: 0, shown: 0, challenge: 0, won: 0 };
  // Let a four-piece lesson follow the new mechanic through to its
  // payoff, even if the underlying path already counted a success.
  const drill = guided && suit?.id;
  const needsGlass = drill === 'bloodglass' && g.bell.garb?.glass?.until > g.time;
  const goal = lessonGoal(drill);
  const count = drill ? r.fourPiece?.[drill] || 0 : r.pathSets?.[suit?.id] || 0;
  // High Eyrie can launch the extra birds before the dive lands.
  const ready = !suit || count >= goal && r.pathSets?.[suit.id] > 0;
  if (r.paths?.[id]?.payoff && ready) {
    row.shown += dt;
    if (row.shown <= 2) {
      if (!suit) return success[id];
      if (row.tally !== count) {
        row.tally = count;
        row.reward = prompt(null, suit.name + ' · ' + (drill ? suit.four : suit.metric) + ' ×' + count);
      }
      return row.reward;
    }
    if (r.drill !== 'rounds') return null;
    if (r.paths[id].final) {
      row.won += dt;
      return row.won <= 2 ? finale[id] : null;
    }
    const rank = g.p.arena?.rank ?? g.quiver?.mastery?.rank ?? g.bell?.vow?.rank;
    if (fighting && rank === 5 && g.objective?.wave >= 2 && row.challenge < 14) {
      const next = nextCue(g, true);
      if (next) row.challenge += dt;
      return next;
    }
    return null;
  }
  if (!fighting || (!guided && row.told > 18)) return null;
  let cue;
  if (guided && id === 'castellan' && drill !== 'breach' && !g.boss && g.foes?.every(e => e.dead || e.labDummy))
    cue = cues.charge;
  else if (drill === 'sunkeep' && g.p.arena.keep?.until > g.time &&
    gap(g.p,g.p.arena.keep) <= g.p.arena.keep.r && !(g.p.arena.until > g.time && g.p.arena.seals))
    cue = cues.walls;
  else if (drill === 'roseglass' && g.p.arena.bloomAt > g.time) cue = cues.secondBloom;
  else if (drill === 'belfry' && g.bell.garb?.chiming) cue = cues.chimes;
  else if (drill === 'censure' && g.bell.garb?.falling) cue = cues.blade;
  else if (drill === 'noonglass' && g.quiver.flights?.some(f => f.onRelease && f.outfit === g.quiver.mastery.gear)) cue = cues.echo;
  else if (drill === 'parallax' && g.p.arena.eclipseAt > g.time) cue = cues.eclipse;
  else if (drill === 'wake' && g.p.arena.lanterns?.size) cue = cues.carry;
  else if (drill === 'pyre' && g.bell.garb?.wake) cue = cues.land;
  else if (drill === 'bloodglass' && !g.bell.red && !g.bell.vow.relic && !needsGlass && !g.can('roar'))
    cue = cues.blood;
  else if (drill === 'censure' && g.p.act?.id === 'night' && !g.p.act.cancelled &&
    g.p.act.rang < g.p.act.pulses && g.bell.witness) cue = cues.testimony;
  else if (drill === 'blackmail' && !g.bell.witness && g.bell.pending?.some(hit => hit.kind === 'shade'))
    cue = cues.arrival;
  else if (drill === 'blackmail' && !g.bell.witness && !g.can('whirl')) cue = cues.shade;
  else if (drill === 'blackmail' && g.bell.witness && g.bell.curse.proofs === 2) cue = cues.topUp;
  else if (drill === 'portcullis' && g.quiver.mastery.gear.delayed.some(hit => hit.gate)) cue = cues.falling;
  else if (drill === 'eyrie' && g.quiver.mastery.gear.delayed.length) cue = cues.dive;
  // Recall pays before the arrows move. Keep the last instruction through
  // the wind-up and return instead of asking for two more arrows mid-cast.
  else if (drill && g.quiver && row.last?.slot === 'fissure' && (
    g.p.act?.id === 'fissure' && !g.p.act.fired ||
    drill === 'turnkey' && g.quiver.flights.some(shot => shot.returning && !shot.royal && !shot.ghost)
  )) cue = row.last;
  else if (drill === 'turnkey' && g.quiver.pins.filter(pin => pin.type === 'normal').length < 2) cue = cues.pair;
  else cue = nextCue(g, ['censure','loom','parallax','roseglass'].includes(drill));
  if (guided && (row.last !== cue || row.count !== count)) {
    row.last = cue;
    row.count = count;
    row.told = 0;
    row.progress = cue && goal > 1 && count < goal
      ? { ...cue, say: cue.say.map(line => count + '/' + goal + ' · ' + line) } : null;
  }
  if (guided && row.told > 25) return null;
  if (cue) row.told += dt;
  return row.progress || cue;
}
