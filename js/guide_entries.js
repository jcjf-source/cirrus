// The guide is a read-only view of the current crew and the selected attempt.
// Use the same move keys as the wounds log, including shots that outlive a foe.
import { attackNote, courtNotes } from './attack_notes.js';
import { NODES, openRealm, REGIONS } from './atlas.js';
import { BOSSES } from './bosses.js';
import { CHAMPION_KINDS, championScale } from './champions.js';
import { BOLT_COUNT, TELL_SECONDS } from './champion_tells.js';
import { ELITE_NAMES, FOES, HORDE, lethalMove, realmById, TRAITS } from './data.js';
import { SHELF_FOES } from './shelf.js';
import { ORCHARD_FOES } from './orchard.js';
import { LAMP_FOES } from './lamplit.js';
import { STAIR_FOES } from './stairway.js';
import { championKind, championTrait, PACKS, packName } from './practice.js';

// The word above the life bar is the trait. The rest of the name is
// random, so searches for “Swift Mercy” must also find this page.
const traits = {
  blaze: `Fires ${BOLT_COUNT} bolts after 3s, then every 4.5s. The nameplate ring fills in the last ${TELL_SECONDS}s. Step back to widen the gaps between rays. A break pauses the bursts.`,
  quick: 'Moves and winds up 35% faster. Give it room and dodge on the flash.',
  aegis: `After 2s it gains a shield worth 22% of its maximum life. It can renew every 8s. The nameplate ring gives ${TELL_SECONDS}s of warning. Break its guard to strip the shield.`,
};

export function championPage() {
  return {
    id: 'champions', group: 'champions', name: 'Champions', type: 'Traits and finishers',
    tip: 'The winged helm marks a larger foe. Match its trait by name or symbol.',
    aliases: ['elite', ...ELITE_NAMES].join(' '),
    moves: [
      ...TRAITS.map(({ id, name }) => ({ move: id, name, hint: traits[id], trait: true })),
      { move: 'break', name: 'Break their guard',
        hint: 'Keep striking to fill the thin gold stagger bar below its life. Heavy blows and critical hits fill it faster.' },
      { move: 'execute', name: 'Execution', warning: 'Broken · Strike',
        hint: 'Face it up close and press Attack within 3.6 seconds. The critical hit deals at least 40% of its maximum life and restores 25 Umbra.' },
      { move: 'prize', name: 'Prize drop', aliases: 'loot gear reward auto-sift',
        hint: 'The prize is Rare or better. Auto-scrap skips it. If you leave it behind, claim it from the ship’s hold after you sail.' },
    ],
  };
}

// What to look for even before the first attack. The individual tells and
// their counters come from attack_notes.js.
const creatures = {
  wisp: [['wisp'], 'A Wisp spends its life in one burst. A quick hit can interrupt it. Keep moving if several crowd around you.'],
  choir: [['choir'], 'Three singers can fire in sequence. Watch the halos and keep moving until the last singer fires. A champion fans out five bolts at once.'],
  votary: [['slash', 'thrust'], 'Three or more Votaries can thrust in a ripple. Close on one end to break the formation. Champions stay out of the rank and sweep with their swords.'],
  hart: [['rush'], 'Watch for dust under its hooves. A champion can turn at the end of the lane and charge straight back.'],
  candle: [['candle'], 'Follow the threads of light to the back of the pack. Stop her before she heals and shields the others. Alone, she targets your feet.'],
  weaver: [['weave', 'weaver'], 'The Weaver alternates curving bolts with a cluster of rings. A champion fires six bolts and marks four rings. Stun it to stop the rings.'],
  sentinel: [['cleave', 'slam'], 'The Sentinel alternates a wide sweep with a downward blow. A fan marks the sweep. A circle marks the slam.'],
  solarius: [['rush', 'cleave', 'slam'], 'The Champion can charge from a distance. Up close, expect a slam straight after the sweep.'],
  seraph: [['seraph', 'rush'], 'Two fans of glass, then a charge. A champion fires nine shards, then eight through the gaps. A stun can stop the second fan.'],
  bellbearer: [['toll', 'cleave', 'slam'], 'Count the blows. On every third attack the Bellbearer plants its feet and strikes in all directions.'],

  hound: [['pounce'], 'Hounds reach you first. Sweep through the front rank with Whirlwind to interrupt several pounces at once.'],
  pilgrim: [['pilgrim'], 'Pilgrims gather close together. Draw them into a line and send Earthsplitter through the crowd.'],
  fledge: [['fledge'], 'Watch the floor beneath the flock. Each Fledgling picks a landing spot before it dives. The circle stays put.'],

  usher: [['bow'], 'The staff covers a full half-circle. The Usher picks a direction at the start of the bow and holds it through the swing.'],
  keeper: [['basin'], 'A collision with a wall or a Mason’s panel stuns the Keeper and leaves it vulnerable.'],
  runner: [['crown'], 'Wisps intercept sword blows meant for the crowned Runner. Stun the flock or use Black Chain to pull the Runner clear.'],
  mason: [['water', 'spray'], 'The Mason needs room to raise two walls. Close the gap to force a single shot instead.'],

  cherub: [['fruit'], 'The shadow follows you until the pear falls. A direct hit can stun a Gardener. Collect the gold fruit afterwards for Umbra.'],
  gardener: [['hedge', 'thorn'], 'Sever a stake early to stun the Gardener. Once the hedge grows, drive the Gardener into its own thorns.'],
  maw: [['bite'], 'Lure an ordinary foe into the jaws. A fed Maw is vulnerable while it chews. It takes a pear first if one lies in reach.'],
  graft: [['graftCharge', 'graftSwing'], 'A gold circle marks the Hart’s next meal. Take the pear or cut the hedge before it feeds to leave it vulnerable.'],

  porter: [['spill', 'shove'], 'Pale wax slows your steps. Roll or leap across it. A burning wick can set the whole spill alight.'],
  wickrunner: [['wick'], 'The Runner darts past you, laying a black wick. Stagger it before it strikes a spark. Once lit, the wick keeps burning even if the Runner falls.'],
  waxknight: [['waxGuard', 'mace'], 'When “Shield broken” appears, attack immediately. Stagger the Knight as it dips its shield or the new wax will set.'],
  lampthief: [['light', 'claws'], 'Reach the loose flame first. When “Kindled” appears, swing your sword within seven seconds for a critical hit.'],

  prefect: [['count', 'fork'], 'Count the raised fingers. Each sends a ring through nearby singers. After the third ring they fire together. Alone, the Prefect fires three bolts.'],
  page: [['pageEcho'], 'The Page copies a recent circle, fan or lane in the same place. With nobody to copy, it marks a circle under your feet.'],
  imp: [['bellSpin'], 'Draw a Sentinel or Choir Stall into the path of the bell. The collision stuns the larger foe and leaves the Imp vulnerable.'],
  stall: [['stamp', 'step'], 'The oak front shelters singers behind it. The Stall turns slowly. Flank it to reach the choir, or lure a Clapper Imp into toppling it.'],
};

const courts = {
  pascal: 'Punish a missed charge while Pascal hangs over the rim. Once the shield breaks, he trades the rush for a double sweep.',
  doves: 'Bring down the bird wearing the crown to expose the queen. Clear the whole flock to ground her. The birds regroup at half life.',
  parasol: 'Watch the moving circle. Violet shade shelters you from the sun. When the spokes appear, the same patch of ground becomes a trap.',
  guest: 'The pool remembers your moves. Evade every double in a sequence to expose the Guest. After he vaults out, he can chase you during the replay.',
  aurelienne: 'Save a strong attack for her prayer. Breaking the halo leaves her exposed. If she finishes, she heals and the whole court burns.',
  widow: 'Cut a gold knot at either end of her strand. At half life a second strand can catch her. Cut that one too, then strike after she falls.',
  pippin: 'Follow the bouncing seed. Catch it as the gold seal closes, then turn back to the husk and attack before it regrows.',
  gleaner: 'Follow the gold path to the next fruit. Each theft denies one attack. Steal the whole crop to leave the Gleaner exposed.',
  banquet: 'Break the lid or run. Aim for the gold lid in the middle of the teeth. Stand in blue as the jaws close to wedge them open.',
  stag: 'Strike ripe fruit back at Florimond to expose him. If the boughs rise around you, cut one down and step through the gap.',
  wick: 'Walk around Wick so the fuse follows a wide curve. Turn back to strike after the final spark lands.',
  bailiff: 'The wax pot breaks his armour. Put it between you and the Bailiff, then step out of his way once the lane turns red.',
  snuffer: 'Collect the gold flame to stop the blast and expose the Snuffer. At half life, a second flame appears the instant you catch the first.',
  uncounted: 'Gold light lets your sword reach the shadow. Strike from the pool and leave it when it turns red.',
  lamp: 'One hit shatters a standing lantern. Its dark pool shields you from burning light and fills your Umbra. Watch the edge for wax.',
  precentor: 'Start a sword combination as the count begins. Land the third swing to break the baton and expose the Precentor.',
  clapper: 'Follow the gold circle behind the bell. The clapper stops at the bell if you line it up before the shot locks.',
  soloist: 'The violet floor under one pane gives it away, even with shadows turned off. Stay there until all three panes break.',
  rest: 'Move and dodge while the Rest listens. Silence leaves it exposed. Attacks and skills draw a string of replies.',
  choir: 'When a hand rests on the floor, cut it. The flock takes the damage too. Breaking a hand scatters the flock and exposes Evensong.',
};

// Players often remember the words on the HUD rather than the name in the
// wounds log. Pair warnings that differ with their corresponding attacks.
const warnings = {
  pascal: { steps: 'Climb the steps' },
  doves: { pass: 'Follow the crown', scatter: 'Clear the queen', wire: 'Break the wires' },
  parasol: { shade: 'Follow the shade', snap: 'Leave the shade', tendrils: 'Watch the shadow' },
  guest: { echo: 'Reflection' },
  aurelienne: { clap: 'Find the wedge', judge: 'Reach the dark', pray: 'Break halo' },
  widow: { drop: 'Stand clear' },
  pippin: { split: 'Watch the seed' },
  stag: { burst: 'Cut the fruit', cage: 'Thorn cage', shed: 'Shedding petals' },
  wick: { kindling: 'Keep moving' },
  bailiff: { bailiffRush: 'Aim through the wax' },
  snuffer: { lastLight: 'Catch the flame' },
  uncounted: { blackout: 'Leave the light' },
  lamp: { double: 'Your shadow', eclipse: 'Follow shade' },
  precentor: { downbeat: 'Land third swing' },
  clapper: { bellTongue: 'Get behind bell' },
  soloist: { shatter: 'Find the shadow' },
  rest: { reply: 'Hold your attack' },
  choir: { stave: 'Find the gap', wall: 'Cross the wall' },
  porter: { spill: 'Drenched' },
  waxknight: { waxGuard: 'Softened' },
  lampthief: { light: 'Lit' },
  prefect: { count: 'Lost count' },
  imp: { bellSpin: 'Toppled' },
  stall: { stamp: 'Guarded' },
};

// A trap has no creature portrait. Only include its page when it was the
// last hit, so the index cannot give away a riddle or an unopened site.
function hazard(hit, node) {
  const fallback = {
    jet: 'shelf.tide', pear: 'orchards.tide', reflection: 'shelf.clue',
    waxFire: 'lamps.west', vat: 'lamps.west', spindle: 'lamps.tide', pendulum: 'stair.tide',
  }[hit.move];
  const site = NODES[fallback];
  if (site) {
    const tip = {
      jet: 'A fountain can hit several enemies in one line. At an altar, smash the spout before the jet reaches the shrine.',
      pear: 'Falling pears hit everyone underneath them. Draw the crowd into the shadow and collect the fruit after impact.',
      reflection: 'The wrong reflection strikes back. The pretender changes pools after a mistake.',
      waxFire: 'A Wick Runner can ignite the Porter’s spill. Pale wax slows you. Burning wax hurts you and nearby foes.',
      vat: 'The second shift pours a wider circle of wax. Follow up with the third sword swing while a Knight’s shield is soft.',
      spindle: 'The two spools take turns firing across the room. Lure the crowd onto the strip and step sideways.',
      pendulum: 'The pendulum alternates between two directions. The weight crushes anyone in the marked strip, including the Tide.',
    }[hit.move];
    const where = NODES[node]?.realm === site.realm ? NODES[node] : site;
    return { id: where.id, group: 'hazard', name: where.name, tip, moves: [{ ...attackNote(null, hit), move: hit.move }] };
  }
  if (hit.id === 'Falling Candles' && hit.move === 'ash') return {
    id: 'ash', group: 'hazard', name: hit.id, tip: 'During combat this omen calls down light on the spot where you stood.',
    moves: [{ ...attackNote(null, hit), move: hit.move }],
  };
  if (hit.id === 'Eclipse bombardment') return {
    id: 'ash', group: 'hazard', name: hit.id, tip: 'The Eclipse face of Falling Candles marks your own position when a skill connects.',
    moves: [{ name: 'Falling Candles', hint: 'Move away from the mark as soon as the first hit lands.' }],
  };
}

const huntTips = {
  hound: 'Hounds reach you first. Lay a wire between you and the pack before they pounce.',
  pilgrim: 'Pilgrims gather close together. Plant arrows behind the pack, then Recall through the group.',
  runner: 'Wisps can intercept basic shots meant for the crowned Runner. Catch the flock in a wire and use Recall.',
  lampthief: 'Reach the loose flame first. While Kindled, shoot within seven seconds for a critical hit.',
  stall: 'Shoot through the oak front, then Recall to strike from behind. The exposed legs are vulnerable during a step.',
  mason: 'Shoot through a marble panel to open a gap before the jet. At close range the Mason fires only one shot.',
  uncounted: 'Gold light lets your arrows reach the shadow. Shoot from the pool and leave it when it turns red.',
  precentor: 'Start shooting as the count begins. Land the third shot to break the baton and expose the Precentor.',
};

const bellTips = {
  hound: 'Call a Pallbearer as the pack gathers to pounce. Its swing can break guards across the front rank.',
  pilgrim: 'Let the Pilgrims bunch together before spending three masks on Last Rites.',
  runner: 'Wisps intercept swings meant for the crowned Runner. Aim Last Rites into the flock or push it back with Absolution.',
  lampthief: 'Reach the loose flame first. While Kindled, swing the bell within seven seconds for a critical hit.',
  uncounted: 'Gold light lets the bell reach the shadow. Strike from the pool and leave it when it turns red.',
  precentor: 'Start swinging as the count begins. Land the third bell swing to break the baton and expose the Precentor.',
};

export function guideEntries(g, report = g.report) {
  const entries = [];
  const tips = g.bell ? bellTips : g.quiver ? huntTips : {};
  const open = id => g.dev || openRealm(g.conquest, id);
  const packs = g.dev ? Object.entries(PACKS).filter(([id]) => !FOES[id]) : [];
  for (const [id, [keys, tip]] of Object.entries(creatures)) {
    const group = HORDE[id] ? 'tide' : SHELF_FOES[id] ? 'shelf' : ORCHARD_FOES[id] ? 'orchards' :
      LAMP_FOES[id] ? 'lamps' : STAIR_FOES[id] ? 'stair' : 'shared';
    if (!g.dev && practiceSection(group)) continue;
    if (group === 'orchards' && !open(group)) continue;
    const moves = keys.map(move => ({ move, ...attackNote(null, { move }), warning: warnings[id]?.[move] }));
    const drills = packs.filter(([, pack]) => pack[id]).map(([key]) => key);
    const page = { id, group, name: (FOES[id] || HORDE[id]).name, tip: tips[id] || tip, moves, drills };
    if (CHAMPION_KINDS.includes(id)) page.scale = championScale(id);
    entries.push(page);
  }
  // Keep the first encounter first. The champion primer is always in sight
  // just below it, even on a new hero's chart.
  const champions = championPage();
  entries.splice(1, 0, champions);
  for (const realm of ['shelf', 'orchards', 'lamps', 'stair']) {
    if (practiceSection(realm) && !g.dev) continue;
    if (!open(realm)) continue;
    for (const { id: node, boss: id, type } of REGIONS[realm]) {
      if (!id || !(g.dev || g.s.faced.includes(id) || g.conquest.records[node])) continue;
      const moves = courtNotes(id).map(m => ({ ...m, warning: g.quiver && m.move === 'downbeat' ? 'Land third shot' : warnings[id]?.[m.move], lethal: lethalMove(id, m.move) }));
      // Evensong and a regular enemy both use "choir". Namespace the
      // page link, keeping the original boss key for portraits and reports.
      const link = FOES[id] || HORDE[id] ? 'court-' + id : id;
      entries.push({ id: link, boss: id, group: 'court', realm, type, name: BOSSES[id].name, tip: tips[id] || courts[id], moves });
    }
  }
  const hit = report?.recent?.at(-1);
  if (!g.dev && (report?.practice || ['waxFire', 'count', 'vat', 'spindle', 'pendulum'].includes(hit?.move))) return entries;
  // A destination boss can be present in the report even on the approach.
  const boss = hit?.id === 'boss';
  let page = hit && entries.find(e => e !== champions && (e.group === 'court') === boss && (boss ? e.boss === report.boss : e.id === hit.kind));
  if (hit && !page && !boss && !hit.kind) {
    page = hazard(hit, report.node);
    if (g.quiver && page?.tip) page.tip = page.tip.replace('third sword swing', 'third shot');
    if (g.bell && page?.tip) page.tip = page.tip.replace('third sword swing', 'third bell swing');
    if (page) entries.unshift(page);
  }
  if (page) {
    page.last = report.result === 'death' || report.fellOnClear ? 'Killing blow' : 'Last hit';
    const note = attackNote(report.boss, hit, report.profile);
    const key = page.id === 'guest' && hit.move?.startsWith('echo-') ? 'echo' : hit.move;
    const found = page.moves.find(m => m.move === key);
    if (found) Object.assign(found, note, { last: true });
    // Radiant champions and the Shrapnel Saints omen add attacks.
    else if (note) page.moves.unshift({ ...note, move: hit.move, last: true });
  }
  // A comparison drill can show the trait even before the first hit.
  // Never credit an ordinary attack in that pair to its champion.
  const direct = page?.scale && hit.champion;
  const drill = g.dev && championKind(report?.drill);
  const source = direct ? page : drill && entries.find(e => e.id === drill);
  if (source) {
    const trait = champions.moves.find(m => m.trait && m.move === (direct || championTrait(report.drill)));
    if (trait) {
      champions.source = { id: source.id, name: source.name, scale: source.scale };
      if (direct) {
        source.champion = trait.name;
        champions.last = page.last;
        champions.source.attack = attackNote(report.boss, hit, report.profile);
        trait.last = true;
      } else {
        source.pair = trait.name;
        champions.drill = report.drill;
        trait.featured = true;
      }
    }
  }
  return entries;
}

// A pause captures just what is around the player. Annotate the already
// unlocked pages, never the underlying encounter, hero or combat report.
export function markNearby(entries, g, onScreen) {
  if (!g.paused || g.mode !== 'play' || g.cine || !g.p || g.p.dead || g.docked) return;
  const creatures = new Map(entries.filter(e => e.drills).map(e => [e.id, e]));
  for (const foe of g.foes) {
    const page = creatures.get(foe.kind);
    if (!page || foe.dead || foe.enter || foe.born > 0) continue;
    // Tide bodies are instanced. Their individual placeholder roots are hidden.
    if (!foe.horde && !foe.m?.root?.visible) continue;
    if (!g.active(foe) && !(g.here >= 0 && foe.plat === g.here)) continue;
    const distance = Math.hypot(foe.x - g.p.x, foe.z - g.p.z);
    // Match the camera's fourteen-metre look-ahead for active packs.
    if (distance > 14 || (page.nearby && distance >= page.nearby.distance) || !onScreen(foe)) continue;
    page.nearby = { distance, trait: page.scale && TRAITS.find(t => t.id === foe.elite?.id) };
  }
}

// A grouped drill like Waxworks has no creature of its own. Lead with
// a local member of that pack until an actual wound gives us a better cue.
export function guideLead(entries, report) {
  const champions = entries.find(e => e.id === 'champions');
  const hit = champions?.last ? champions : entries.find(e => e.last);
  if (hit || !report) return hit;
  if (report.court) return entries.find(e => e.group === 'court' && e.boss === report.boss);
  if (!report.drill) return filterGuide(entries, 'nearby', '')[0];
  if (champions?.drill === report.drill) return champions;
  const pair = championKind(report.drill);
  return entries.find(e => e.drills && e.id === report.drill) ||
    entries.find(e => (e.id === pair || e.group !== 'shared') && e.drills?.includes(report.drill));
}

export const sections = {
  all: 'All entries', nearby: 'Nearby', champions: 'Champions', court: 'Courts', shelf: realmById.shelf.name,
  orchards: realmById.orchards.name, shared: 'Shared foes', tide: 'The Tide', hazard: 'Hazard',
  lamps: realmById.lamps.name, stair: realmById.stair.name,
};
export const practiceSection = key => key === 'lamps' || key === 'stair';
export const caption = e => e.group === 'champions' ? e.type : e.realm ? sections[e.realm] + ' · ' + e.type + (practiceSection(e.realm) ? ' · Practice' : '') :
  (e.nearby ? 'Nearby · ' : '') + sections[e.group] + (practiceSection(e.group) ? ' · Practice' : '');
const normal = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g, '');
const terms = text => normal(text).split(/\s+/).filter(Boolean);
function moveScore(m, word) {
  if (m.lethal && 'lethal'.includes(word)) return 2;
  if (normal(m.name).includes(word) || normal(m.warning || '').includes(word) || (m.trait && m.move.includes(word))) return 2;
  return normal(m.hint).includes(word) || (m.aliases && normal(m.aliases).includes(word)) ? 1 : 0;
}

export function filterGuide(entries, group, query) {
  const words = terms(query);
  const phrase = words.length > 1 && words.join(' ');
  const matches = [];
  for (const e of entries) {
    if (group === 'nearby' ? !e.nearby : group !== 'all' && e.group !== group && e.realm !== group) continue;
    const base = normal([e.name, caption(e), e.tip, e.last, e.aliases, e.source?.name, e.source?.attack?.name,
      e.champion, e.pair, e.nearby?.trait?.name, e.scale && 'champion', e.group === 'court' && 'boss court',
      e.drills?.map(packName).join(' ')].filter(Boolean).join(' '));
    const name = normal(e.name);
    const rank = word => name.includes(word) ? 3 :
      Math.max(base.includes(word) ? 1 : 0, ...e.moves.map(m => moveScore(m, word)));
    const scores = words.map(rank);
    // A complete cue such as “black line” beats scattered matches.
    if (!scores.includes(0)) matches.push({ entry: e, exact: phrase ? rank(phrase) : 0,
      score: scores.reduce((a, b) => a + b, 0) });
  }
  return matches.sort((a, b) => b.exact - a.exact || b.score - a.score ||
    (group === 'nearby' ? a.entry.nearby.distance - b.entry.nearby.distance : 0)).map(m => m.entry);
}

// Put the matching move within sight even on a phone. Preserve the original
// order of equally relevant moves and never rewrite a stored report.
export function orderedMoves(entry, query) {
  const words = terms(query);
  const exact = words.length > 1 ? m => moveScore(m, words.join(' ')) : () => 0;
  const score = m => words.reduce((n, word) => n + moveScore(m, word), 0) * 2 + (m.last || m.featured ? 1 : 0);
  return [...entry.moves].sort((a, b) => exact(b) - exact(a) || score(b) - score(a));
}
