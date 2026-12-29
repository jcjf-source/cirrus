// Count player decisions once, regardless of how many enemies, fragments
// or reflected hits share the same cast. Attempts hold numbers only, never
// live foes. A mid-voyage change gets its own line in the same report.
import { setResults } from './set_effects.js';
import { MILESTONES, PATHS, jobForPath, pathId, pathRank } from './paths.js';

export const measures = {
  castellan:   ['Seals earned', 'Reprisals', 'Coronations'],
  bloodletter: ['Notches cut', 'Foes harvested', 'Red Ledgers'],
  revenant:    ['Shades left', 'Shades that hit', 'Crossings'],
  gaoler:      ['Chains that cut', 'Recalls that hit', 'Lockdowns'],
  marksman:    ['Far shots landed', 'Full draws at range', 'Scissor Shots'],
  falconer:    ['Third-shot calls', 'Bird strikes', 'Migrations'],
  cantor:      ['Singers called', 'Singers sent', 'Glorias'],
  martyr:      ['Relics placed', 'Relics broken', 'Second Burials'],
  inquisitor:  ['Proofs gathered', 'Sentences', 'Final Appeals'],
};
const lessons = {
  castellan: [
    'Brace during a wind-up. Land a swing before the gold seal fades.',
    'Brace through a blow, then dodge another perfectly. Land a swing to spend both seals at once.',
    'Brace through another blow while the iron crown falls.',
  ],
  bloodletter: [
    'Swing twice at one foe. Catch it in your spin or your hook to harvest the cuts.',
    'Let a third notch appear before harvesting. Aim for the middle of the pack.',
    'Follow the returning blades. The next harvest starts with a notch already open.',
  ],
  revenant: [
    'Dodge through a foe. Aim back past it so that the shade crosses your target.',
    'Dodge, leap, then swing before the first of your two shades expires.',
    'Cut towards the centre of the pull to catch the pack again on the backstroke.',
  ],
  gaoler: [
    'Plant a shot beyond the pack. Step back until the chain tightens, then call it home.',
    'Draw two chains through enemies before recalling them. Stand where you want the slam to land.',
    'Lead the next pack into the brass circle before it closes.',
  ],
  marksman: [
    'Back up beyond seven metres. Hold through three shots and release the third on gold.',
    'Watch for a white mark after the perfect third shot. Recall through it within five seconds.',
    'Line up more foes on either side of the marked one to catch both crossing shots.',
  ],
  falconer: [
    'Keep shooting. Your third arrow calls the falcon. Aim for a foe at the edge of the pack.',
    'At three plumes, step to leave a nest. Recall three ordinary arrows within six seconds.',
    'Leave the next nest near a second pack so the two flocks can hunt in different places.',
  ],
  cantor: [
    'Spend souls, then land bell swings within six seconds to send your singers.',
    'Send three singers within eight seconds. The closing chord earns a soul and shortens Vespers.',
    'Send the last singer on a perfect third swing to add a second voice to the closing chord.',
  ],
  martyr: [
    'Spend your last soul, then stand inside the relic and connect with a bell swing.',
    'Spend a red soul and shatter the relic before it fades. The spot erupts twice.',
    'Dodge out after shattering the relic. The second burst covers your escape.',
  ],
  inquisitor: [
    'Hit a witness with a rite to gather proof. Strike it with your bell to pass sentence.',
    'Bank two proofs, then land a fully charged swing. The third proof calls down Final Appeal.',
    'Follow the new witness after the second blast. Your next sentence can begin at once.',
  ],
};

export function logPath(g, id, event, count = 1) {
  const report = g.report;
  if (report?.result !== 'live' || !(count > 0) || pathId(g.s) !== id) return;
  const records = report.paths ??= {};
  const row = records[id] ??= { setup: 0, payoff: 0, final: 0, rank: 1 };
  const rank = g.p?.arena?.rank ?? g.quiver?.mastery?.rank ?? g.bell?.vow?.rank ?? pathRank(g.s);
  row.rank = Math.max(row.rank, rank);
  row[event] += count;
}

// Derive feedback from what was available in this attempt. Today's level,
// class selection and worn gear have no say in an old report.
export function pathResults(report) {
  const { profile, paths } = report, first = pathId(profile);
  const earned = MILESTONES.filter(n => n <= profile.stars.length).length;
  const gear = setResults(report);
  const ids = new Set([first, ...Object.keys(paths || {}), ...gear.map(row => row.set.path)]);
  return [...ids].map(id => {
    const path = PATHS[jobForPath(id)][id], row = paths?.[id];
    const rank = Math.max(row?.rank ?? 1, id === first ? earned : 1);
    const steps = rank === 5 ? ['setup', 'payoff', 'final'] : ['setup', 'payoff'];
    const alt = gear.find(({set,tier}) => set.path === id && set.variant === 'alternate' && tier === 4)?.set;
    const labels = alt?.id === 'foxfire' ? ['Close shots landed','Two-spark releases','Scissor Shots'] :
      alt?.id === 'mews' ? ['Familiar calls','Bird strikes','Migrations'] : measures[id];
    const stats = steps.map((key, i) => ({ key, label:labels[i], n: row?.[key] || 0 }));
    const note = alt ? alt.hint : !row?.payoff ? lessons[id][0] : rank < 5 ?
      path.talents[rank][0] + ' unlocks at ' + MILESTONES[rank] + ' charted stars.' : lessons[id][row.final ? 2 : 1];
    return { id, name: path.name, rank, stats, note };
  });
}
