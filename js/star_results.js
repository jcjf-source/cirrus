// Summaries use only the attempt. Looking at yesterday’s loadout with a
// different set of stars today must never reinterpret an earlier result.
import { TALENTS } from './stars.js';
import { SKILLS, skillsFor } from './data.js';
import { starCount, starCrest } from './star_preview.js';
import { keystones, starRows } from './star_record.js';
import { bowText } from './hunting_skills.js';
import { bellText } from './penitent_skills.js';

const n = value => Math.round(value).toLocaleString('en-GB');
const seconds = value => value > 0 && value < 0.05 ? '<0.1s' : Number(value.toFixed(1)) + 's';
const amount = value => value > 0 && value < 0.5 ? '<1' : n(value);
const ratio = (a, b) => n(a) + ' / ' + n(b);

// The first measurement also appears on the star’s own detail card.
export const starMetrics = {
  cK: x => [['Hits below 40%', ratio(x.finishing, x.hits)], ['Finishing damage', n(x.damage)]],
  hK: x => 'calls' in x ? [['Extra arrows recalled', n(x.calls)], ['Extra arrow hits', n(x.hits)], ['Damage from extra arrows', n(x.damage)]] :
    [['Hits softened', n(x.softened)], ['Knockbacks resisted', n(x.braced)]],
  tK: x => [['Last charge used', ratio(x.last, x.dodges)], ['Critical hits from Motion', n(x.criticals)]],
  pK: x => [[TALENTS.hK.st.quiver ? 'Third shot damage' : 'Third swing damage', n(x.damage)], ['Hits including echoes', n(x.heavy)]],
  eK: x => [['Damage below 60%', n(x.damage)], ['Boosted hits', n(x.boosted)], ['Hits softened', n(x.softened)]],
  eK2: x => TALENTS.hK.st.quiver ? [['Royal Hunt cooldown saved', seconds(x.saved)], ['Royal Hunts started', n(x.casts)]] :
    TALENTS.dK.st.fourth ? [['Vespers cooldown saved', seconds(x.saved)], ['Vespers started', n(x.casts)]] :
    [['Nightfall cooldown saved', seconds(x.saved)], ['Nightfalls started', n(x.casts)]],
  bK: x => [['Life spent', amount(x.paid)], ['Skill damage', n(x.damage)]],
  bK2: x => [['Bleeds consumed', n(x.bleeds)], ['Burst damage', n(x.damage)]],
  wK: x => TALENTS.hK.st.quiver ? [['Damage during Focus', n(x.loud)], ['Damage outside Focus', n(x.quiet)], ['Focus extended', seconds(x.extended)]] :
    TALENTS.dK.st.fourth ? [['Damage during Fervour', n(x.loud)], ['Damage outside Fervour', n(x.quiet)], ['Fervour extended', seconds(x.extended)]] :
    [['Damage in Roar', n(x.loud)], ['Damage in silence', n(x.quiet)], ['Roar extended', seconds(x.extended)]],
  wK2: x => [[TALENTS.hK.st.quiver ? 'Focus granted' : TALENTS.dK.st.fourth ? 'Fervour granted' : 'Roar granted', seconds(x.granted)], ['Drinks', n(x.drinks)]],
  dK: x => 'calls' in x ? [['Recalls to the feather', n(x.calls)], ['Feather hits', n(x.hits)], ['Damage on the way to the feather', n(x.damage)]] :
    'voices' in x ? [['Souls spent', n(x.voices)], ['Echoes landed', n(x.hits)], ['Echo damage', n(x.damage)]] :
    [['Damage dealt', n(x.damage)], ['Life lost to hits', n(x.lost)]],
  dK2: x => [['Dodges refunded', n(x.charges)], ['Skill recovery saved', seconds(x.saved)]],
};

function advice(k, x) {
  if (TALENTS.dK.st.fourth) {
    if (k === 'dK') return !x.hits && 'Land a heavy bell swing before spending souls. Keep a foe close enough for the fourth mask to strike.';
    if (k === 'eK2') return !x.saved && 'Ring Vespers before spending Umbra on Last Rites or Pallbearer.';
    if (k === 'bK2') return !x.bleeds && 'Curse a bleeding foe with False Witness while the wound is fresh.';
    if (k === 'wK') return x.quiet > x.loud && 'Try Blood Tithe before your hardest hits. Kills and perfect dodges extend Fervour.';
  }
  if (TALENTS.hK.st.quiver) {
    if (k === 'dK') return !x.hits && 'Plant arrows beyond your quarry. Stand in line with it, use Phantom Step, then Recall within two seconds.';
    if (k === 'hK') return !x.hits && 'Fire at least four ordinary arrows before Recall. Land the oldest arrows beyond your target.';
    if (k === 'eK2') return !x.saved && 'Use The Royal Hunt before spending Umbra on a volley or Recall.';
    if (k === 'bK2') return !x.bleeds && 'Place Fowler’s Knot across a bleeding enemy before the wound closes.';
    if (k === 'wK') return x.quiet > x.loud && 'Try Draw Dead before your hardest hits. Kills and perfect dodges extend Focus.';
  }
  switch (k) {
    case 'cK': return !x.finishing && 'The enemy must already be below 40% when the hit lands. Try saving Nightfall for the finish.';
    case 'hK': return !x.softened && 'Heavy lethal blows bypass damage reduction. Save a dodge for those attacks.';
    case 'tK': return !x.criticals && 'Swing within three seconds of a dodge. Perfect dodges already guarantee a critical hit.';
    case 'pK': return !x.heavy && 'Finish the three swings. A quick release still earns the full keystone multiplier.';
    case 'eK': return !x.boosted && !x.softened && 'The bonus starts below 60% life. Blood Price also counts towards that threshold.';
    case 'eK2': return !x.saved && 'Start Nightfall before spending Umbra on other skills. Whirlwind earns time continuously.';
    case 'bK': return !x.paid && 'Try a skill with an Umbra cost. You need enough life to pay and survive.';
    case 'bK2': return !x.bleeds && 'Apply a bleed first, then hook that enemy with Black Chain while the wound is fresh.';
    case 'wK': return x.quiet > x.loud && 'More damage landed in silence. Try Roar just before your hardest hits, then extend it with kills or perfect dodges.';
    case 'wK2': return !x.granted && 'Drink with seven seconds of Roar or less left to gain the full five seconds.';
    case 'dK': return x.lost > 0 && 'Armour is inactive. Evade, wards and perfect dodges can still protect you.';
    case 'dK2': return !x.charges && 'Roll just before impact to earn a refund. A perfect dodge with both charges full cannot add another.';
  }
}

export function lastStarResult(history, key) {
  for (const r of history) {
    if (r.result === 'live' || (r.profile?.job && skillsFor(r.profile) !== SKILLS)) continue;
    const data = starRows(r)[key];
    if (!data) continue;
    const [label, value] = starMetrics[key](data)[0];
    return `Last used · ${label} ${value}`;
  }
  return '';
}

function ideas(picks, playable) {
  if (!picks.length) return '';
  return `<div class="report-keystones">
    <h3>Keystones to try</h3>
    <p>Based on this attempt. ${playable ? 'Preview a path without spending points.' : 'Find these in Stars after you rise.'}</p>
    <div class="key-grid star-ideas">${picks.map(({ k, why, cost }) => `<section class="star-performance star-idea">
      <div class="key-heading"><img src="${starCrest(k)}" alt="" draggable="false">
        <h4>${TALENTS[k].name}</h4></div>
      <p>${why}</p><p>${TALENTS[k].text}.</p>
      ${playable ? `<button data-star-idea="${k}" class="quiet" aria-label="View path to ${TALENTS[k].name} · ${starCount(cost)}">View path · ${starCount(cost)}</button>` : ''}
    </section>`).join('')}</div></div>`;
}

export function starResults(r, against, currentLabel = 'Attempt', otherLabel = 'Other', picks = [], playable = false, name = '') {
  const current = starRows(r), prior = starRows(against);
  const keys = [...Object.keys(current), ...keystones.filter(k => !current[k] && prior[k])];
  const suggestions = ideas(picks, playable);
  if (!keys.length) return name ? `<div class="report-keystones"><h3>${name}</h3>
    <p class="report-empty">No keystones used.</p></div>${suggestions}` :
    suggestions || '<p class="report-empty">No keystones used. Choose another attempt to see its effects.</p>';
  const card = k => {
    const x = current[k], y = prior[k];
    const rows = starMetrics[k](x || y), comparison = y && starMetrics[k](y);
    const text = x && advice(k, x);
    const tip = text && (TALENTS.hK.st.quiver ? bowText(text) : TALENTS.dK.st.fourth ? bellText(text) : text);
    return `<section class="star-performance" data-result="${k}">
      <div class="key-heading">
        <img src="${starCrest(k)}" alt="" draggable="false">
        <h4>${TALENTS[k].name}</h4>
      </div>
      <table><thead><tr><th scope="col">Effect</th><th scope="col">${currentLabel}</th>${against ? `<th scope="col">${otherLabel}</th>` : ''}</tr></thead>
      <tbody>${rows.map(([label, value], i) => `<tr><th scope="row">${label}</th>
        <td>${x ? value : '—'}</td>${against ? `<td>${y ? comparison[i][1] : '—'}</td>` : ''}</tr>`).join('')}</tbody></table>
      ${tip ? `<p>${tip}</p>` : ''}
      <details><summary>How it works</summary>${TALENTS[k].text}</details>
    </section>`;
  };
  return `<div class="report-keystones">
    <h3>${name || 'Keystones'}</h3>
    <p>Damage shows what landed while a keystone applied. Several stars can affect one hit.${against ? ' A dash means the star was absent.' : ''}</p>
    <div class="key-grid">${keys.map(card).join('')}</div>
    <p class="report-foot">Only the time actually restored counts, across all affected skills. A blow that kills outright ignores damage reduction. Switching stars during a fight keeps the earlier results.</p>
  </div>${suggestions}`;
}
