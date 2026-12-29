// Short lessons for each path in Practice. Read the live state on every step
// so missed attacks, interrupted casts and other skill forms cannot trap
// the player in a scripted sequence. The UI supplies the actual bindings.
import { jobForPath, pathId, PATHS } from './paths.js';
import { gap } from './arrow_paths.js';

const prompt = (slot, touch, keys = touch) => ({
  mentor: true, slot, on: slot && '.t-' + slot, say: [touch, keys],
});
const swing = (touch, keys) => prompt('attack', touch, keys);
const cues = {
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
      if (advanced && p.arena.until > g.time && p.arena.seals) {
        if (p.arena.seals === 2) return cues.both;
        if (p.dodges) return cues.secondSeal;
        return !g.can('fissure') ? cues.block : null;
      }
      if (p.arena.seals && p.arena.until > g.time) return cues.riposte;
      return !g.can('fissure') ? cues.block : null;
    case 'bloodletter': {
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
      if (shades) return cues.cross;
      return p.dodges ? cues.dodge : null;
    }
    case 'gaoler':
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
      return p.tgt && !p.tgt.dead && gap(p, p.tgt) <= 7 ? cues.space : cues.draw;
    case 'falconer':
      if (advanced && quiver.mastery.nest) {
        if (quiver.pins.filter(p => p.type === 'normal').length < 3) return cues.plantThree;
        return !g.can('fissure') ? cues.flock : null;
      }
      if (advanced && quiver.mastery.plumes === 3 && !g.can('leap')) return cues.nest;
      return cues.bird;
    case 'cantor':
      if (bell.vow.voices) return advanced ? cues.coda : cues.send;
      return bell.count ? rite(g, cues.choir) : cues.peal;
    case 'martyr': {
      const relic = bell.vow.relic;
      if (relic && relic.until > g.time) return gap(p, relic) > relic.r ? cues.step : cues.break;
      if (advanced && !bell.red && !g.can('roar')) return cues.blood;
      return bell.count ? rite(g, cues.offer) : cues.peal;
    }
    case 'inquisitor':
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
export function practiceHint(g, dt, fighting) {
  const r = g.report;
  if (!g.practice?.kit || !jobForPath(g.practice.kit) || r?.result !== 'live') return null;
  const id = pathId(g.s);
  if (!attempts.has(r)) attempts.set(r, {});
  const row = attempts.get(r)[id] ??= { told: 0, shown: 0, challenge: 0, won: 0 };
  if (r.paths?.[id]?.payoff) {
    row.shown += dt;
    if (row.shown <= 2) return success[id];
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
  if (!fighting || row.told > 18) return null;
  const cue = nextCue(g);
  if (cue) row.told += dt;
  return cue;
}
