// One modal shared by Pause, defeat and the Firmament. Opening it changes
// neither the selected voyage nor the current attempt.
import { attackNote } from './attack_notes.js';
import { HUNT, TECHNIQUES } from './hunting_skills.js';
import { setResults } from './set_effects.js';
import { pathSet } from './set_catalogue.js';
import { inLabBook } from './lab_model.js';
import { labReport } from './lab_report.js';
import { mountTimeline } from './lab_timeline.js';
import { LAB_SUNS, labDuration } from './lab_targets.js';
import { abilityName } from './action_bar.js';
import { pathResults } from './path_record.js';
import { seal } from './path_art.js';
import { pathOf, ARTS, jobForPath } from './paths.js';
import { huntIcon } from './hunt_icons.js';
import { sfx } from './audio.js';
import { openGuide } from './field_guide.js';
import { guideEntries } from './guide_entries.js';
import { championScale } from './champions.js';
import { championKind, championTrait } from './practice.js';
import { openHold } from './hold_panel.js';
import { manageGear } from './gear_manager.js';
import { gearCopies } from './gear_copies.js';
import { storedFinds } from './voyage_spoils.js';
import { isKept, islandItems } from './hold.js';
import { starRows } from './star_record.js';
import { starResults } from './star_results.js';
import { suggestStars } from './star_suggestions.js';
import { BOSSES } from './bosses.js';
import { NODES, clockTime } from './atlas.js';
import { SKILLS, PALETTES, FOES, MYTHICS, colorOf, SLOTS, TRAITS, className, skillsFor } from './data.js';
import { bossArt, foeArt, buffArt, glyph, isleArt, skillArt, omenArt, itemArt } from './icons.js';
import { omenName } from './fragments.js';
import { comparable, damageRate, frameStats, outcomeName, reportsOf, reportData, sourceName } from './combat_report.js';

const $ = id => document.getElementById(id);
const n = value => Math.round(value).toLocaleString('en-GB');
const fell = r => r?.result === 'death' || r?.fellOnClear;
const verdict = r => r.fellOnClear ? 'Cleared · Both fell' : outcomeName[r.result];
const title = r => BOSSES[r.boss]?.name.split(', ')[0] || r.site;
const attacker = (r, id) => id === 'boss' ? BOSSES[r.boss]?.name.split(', ')[0] || 'Court attack' : id;
const traitName = id => id && TRAITS.find(t => t.id === id)?.name;
const hitSource = (r, w) => {
  const trait = traitName(w.champion);
  return attacker(r, w.id) + (trait ? ' (' + trait + ' champion)' : '');
};
const hitLabel = (r, w) => {
  const move = attackNote(r.boss, w, r.profile);
  const who = hitSource(r, w);
  return move && move.name !== who ? who + ' · ' + move.name : who;
};
const duration = seconds => seconds < 60 ? seconds.toFixed(1) + 's' : clockTime(seconds);
const conditions = r => [r.scripted ? 'Scripted Practice' : r.sandbox ? 'Sandbox' : r.practice ? 'Practice' : '', 'Tier\u00a0' + r.tier, 'Threat\u00a0' + r.threat,
  r.sandbox ? LAB_SUNS[r.sandbox.target.sun] : r.sun === 'carry' ? 'Carry' : r.sun === 'relight' ? 'Relight' : '',
  r.crown ? 'Crown Run ' + r.crown.court + '/' + r.crown.total : '',
  r.checkpoint ? 'Checkpoint' : '', r.safe ? 'Invulnerable' : ''].filter(Boolean).join(' · ');
const build = p => 'Hero Lv\u00a0' + p.level + ' · ' + p.name;
function art(id, sandbox) {
  if (pathSet(id)) return buffArt(id);
  if (sandbox && ['blade','heavy','echo'].includes(id)) return skillArt('attack');
  if (SKILLS[id]) return skillArt(id);
  if (Object.hasOwn(ARTS.gladiator, id) || Object.hasOwn(ARTS.penitent, id) || (id !== 'martyr' && jobForPath(id))) return seal(id);
  if (id === 'bloodrelic') return seal('martyr');
  if (id === 'fourth') return skillArt('attack');
  if (SKILLS === HUNT && Object.hasOwn(TECHNIQUES,id)) return huntIcon(id);
  if (SKILLS === HUNT && ['links','sentence','hawks','splitshot'].includes(id))
    return huntIcon({ links:'dragnet', sentence:'gallows', hawks:'lostfalcon', splitshot:'deadeye' }[id]);
  if (['ash', 'verse', 'splinter'].includes(id)) return omenArt(id);
  const myth = MYTHICS.find(m => m.id === id);
  if (myth) return itemArt(myth.slot, myth.base, id);
  return id === 'borrowed' ? bossArt('guest') : glyph(id === 'thorns' ? 'arm' : 'dps');
}
const medal = r => (r.drill && foeArt(r.drill)) || (r.boss ? bossArt(r.boss) : isleArt(PALETTES[NODES[r.node].pal], 35, r.node));

// Death and the full report use the same saved hit, even if the actor or
// projectile has already been removed from the court.
export function fatalArt(r) {
  const w = r?.recent.at(-1);
  if (w?.id === 'boss' && r.boss) return bossArt(r.boss);
  if (w?.id === 'Eclipse bombardment' || w?.id === 'Falling Candles') return omenArt('ash');
  if (w?.move === 'shards') return omenArt('splinter');
  return foeArt(w?.kind) || glyph('arm');
}

export const fatalMove = r => fell(r) ? attackNote(r.boss, r.recent.at(-1), r.profile)?.name : '';

export function lastBlow(r) {
  const w = r?.recent.at(-1);
  if (!w || !fell(r)) return '';
  return `${hitSource(r, w)} dealt ${n(w.damage)} damage. You had ${Math.ceil(w.before)} life.`;
}

// Reuse the court's own lesson where it is an instruction. Two rulers
// introduce themselves with dialogue, so their advice lives here.
const counters = {
  usher: 'Step behind the Usher as he bows, then attack while his staff is low.',
  keeper: 'Stand near a wall and dodge sideways. Strike when the basin shatters.',
  runner: 'Pull the Runner away from its Wisps or stun the flock.',
  mason: 'Cross the open middle or break a marble panel to reach the Mason.',
  cherub: 'Lead the pear over an enemy, then leave its shadow.',
  gardener: 'Cut either gold stake before the hedge grows.',
  maw: 'Leave the moving petals. Cross while the Maw is chewing.',
  graft: 'Break its graft while it feeds or stay under the antlers during the swing.',
};

export function retryHint(r) {
  const w = r?.recent.at(-1);
  if (!w || !fell(r)) return '';
  const move = attackNote(r.boss, w, r.profile);
  if (move) return move.hint;
  if (w.id === 'boss') {
    if (r.boss === 'aurelienne') return 'Break her halo while she prays. The blast reaches the entire arena.';
    if (r.boss === 'stag') return 'Strike fallen fruit to send it back at Florimond.';
    return BOSSES[r.boss]?.lines?.[1] || '';
  }
  if (w.id === 'Eclipse bombardment') return 'Falling Candles marks your feet. Move as soon as you land the first hit.';
  const key = Object.keys(counters).find(k => FOES[k].name === w.id);
  return counters[key] || (w.telegraphed ? 'Dodge just before impact to earn a critical strike.' : '');
}

function diff(value, reference, invert = false) {
  if (reference == null) return '';
  const d = Math.round(value) - Math.round(reference);
  if (!d) return '<i>Even</i>';
  return `<i class="${(d > 0) !== invert ? 'more' : 'less'}">${d > 0 ? '+' : '−'}${n(Math.abs(d))}</i>`;
}

function bossTime(r, q) {
  const c = r.court;
  if (!c) return r.boss && r.result === 'death' ?
    '<p class="report-court">Defeated on the approach to the boss.</p>' : '';
  const against = q?.court && comparable(r, q) && r.result === 'clear' && q.result === 'clear';
  const delta = against ? c.seconds - q.court.seconds : 0;
  const verdict = Math.abs(delta) >= 0.05 ? `<i class="${delta < 0 ? 'more' : 'less'}">${duration(Math.abs(delta))} ${delta < 0 ? 'faster' : 'slower'}</i>` : '';
  const low = c.lowest > 0 && c.lowest < 0.01 ? 'under 1%' : Math.round(100 * c.lowest) + '%';
  return `<div class="report-court"><span>Boss fight <b>${duration(c.seconds)}</b> ${verdict}</span>
    <span>${c.seconds ? n(r.bossDamage / c.seconds) : '–'} boss DPS</span><span>${n(c.taken)} life lost</span>
    ${r.result === 'clear' ? '' : `<span>Lowest boss life <b>${low}</b></span>`}
    ${r.seconds - c.seconds >= 1 ? `<span>Approach ${duration(r.seconds - c.seconds)}</span>` : ''}
  </div>`;
}

const mixed = r => r?.sandbox?.changedAt != null;
const setupTitle = r => r.sandbox ?
  `${className(r.profile)} Lv ${r.profile.level} · ${r.profile.name} · ${n(r.sandbox.sheetDps)} sheet DPS${mixed(r) ? ' · Build changed mid-fight · Loads opening build' : ''}` : build(r.profile);
function heading(r) {
  const kind = championKind(r.drill);
  const portrait = kind ? `<span class="report-pair-medal">${foeArt(kind)}${glyph('champion')}</span>` : medal(r);
  const pair = kind ? `<p class="report-pair-label">${traitName(championTrait(r.drill))} champion · ${championScale(kind)}× size</p>` : '';
  return `<div class="report-head voyage-scene" data-realm="${NODES[r.node]?.realm}">
    ${portrait}<div><small class="result-${r.result}">${verdict(r)} · ${conditions(r)}</small>
      <h3>${title(r)}</h3>${pair}<p>${setupTitle(r)}</p></div></div>`;
}

// An interrupted burst is useful for inspecting individual hits but can
// dwarf a whole rotation. Only suggest complete timed measurements.
const unfinished = r => r?.sandbox && labDuration(r.sandbox.target) && r.result!=='clear';
export function suggestedComparison(list,index) {
  const r=list[index];
  if (unfinished(r) || mixed(r)) return -1;
  return list.findIndex((other,i)=>i>index && !unfinished(other) && !mixed(other) && comparable(r,other));
}
export function reportOverview(r, q, compact = false) {
  const fact = (caption, value, delta = '') => `<div><span>${caption}</span><b>${value}</b>${delta}</div>`;
  const same = q && comparable(r, q);
  const profile = `${heading(r)}
    ${q ? `<div class="report-vs">Compared with <b>${setupTitle(q)}</b> · ${title(q)} · ${verdict(q)} · ${duration(q.seconds)}
        ${!same ? '<small>Different encounter conditions</small>' : ''}
        ${unfinished(r) || unfinished(q) ? '<small>Incomplete timed trial</small>' : ''}</div>` : ''}`;
  if (compact) return profile;
  return `${profile}<div class="report-numbers">
      ${fact('Total time', duration(r.seconds))}
      ${fact('DPS', n(damageRate(r)), q ? diff(damageRate(r), damageRate(q)) : '')}
      ${fact('Life lost', n(r.taken), diff(r.taken, q?.taken, true))}
      ${fact('Kills', n(r.kills), diff(r.kills, q?.kills))}
    </div>${bossTime(r, q)}`;
}

function pathReport(r, q) {
  const earlier = q && pathResults(q);
  const suits = setResults(r), priorSuits = q && setResults(q);
  return pathResults(r).map(({ id, name, stats, note }) => {
    const compare = earlier?.find(row => row.id === id);
    const gear = suits.filter(({set}) => set.path === id).map(({set,tier,count,four}) => {
      const other = priorSuits?.find(row => row.set.id === set.id);
      const payoff = tier === 4 ? `<span class="set-four">${set.four} <strong>${n(four)}</strong> ${other?.tier === 4 ? diff(four, other.four) : ''}</span>` : '';
      const advice = (tier === 4 ? !four : !count) && (set.variant !== 'alternate' || tier < 4)
        ? `<p>${tier === 4 ? set.hint : set.rows[0].text}</p>` : '';
      return `<div class="set-report">${buffArt(set.id)}<div><b>${set.name} · ${tier}/4</b>
        <span>${set.metric} <strong>${n(count)}</strong> ${other ? diff(count, other.count) : ''}</span>
        ${payoff}${advice}</div></div>`;
    }).join('');
    return `<section class="path-results">
      <div>${seal(id)}<h4>${name}</h4></div>
      <dl>${stats.map(({ key, label, n: amount }) => {
        // Some sets replace the action behind a counter, e.g. full draws
        // at range become early releases at close range.
        const prior = compare?.stats.find(row => row.key === key && row.label === label);
        return `<div><dt>${label}</dt><dd>${n(amount)}${prior ? ' ' + diff(amount, prior.n) : ''}</dd></div>`;
      }).join('')}</dl>
      ${gear}<p>${note}</p></section>`;
  }).join('');
}

function outgoing(r, q, paired = false) {
  // In the Ring a player comes here to review the lesson. Show it before
  // the full source breakdown, especially on a narrow screen.
  const lesson = pathReport(r, q), training = r.drill === 'rounds';
  const list = [...new Set([...Object.keys(r.outgoing), ...Object.keys(q?.outgoing || {})])];
  list.sort((a, b) => (r.outgoing[b]?.damage || 0) - (r.outgoing[a]?.damage || 0));
  const label = paired ? className(r.profile) + ' · Damage dealt' : 'Damage dealt';
  return `<div class="report-side">${training ? lesson : ''}<h4>${label} <b>${n(r.damage)}</b></h4>
    ${list.length ? list.map(id => {
      const row = r.outgoing[id], amount = row?.damage || 0, share = r.damage ? amount / r.damage * 100 : 0;
      return `<div class="report-source">${art(id, r.sandbox)}<div>
        <div class="report-bar-label"><b>${sourceName(id, r.profile)}</b><span>${n(amount)} ${q ? diff(amount, q.outgoing[id]?.damage || 0) : ''}</span></div>
        <div class="report-bar"><i style="width:${share}%"></i></div>
        <small>${share.toFixed(1)}% · ${n(row?.hits || 0)} ${row?.hits === 1 ? 'hit' : 'hits'}${row?.crits ? ' · ' + n(row.crits) + ' critical' : ''}</small>
      </div></div>`;
    }).join('') : '<p class="report-empty">Land an attack to see which weapons and skills deal the most damage.</p>'}
    <div class="report-pairs"><span>Biggest hit <b>${n(r.biggest)}</b></span>
      ${r.boss ? `<span>Boss damage <b>${n(r.bossDamage)}</b></span>` : ''}
      <span>Critical hits <b>${n(r.crits)} / ${n(r.hits)}</b></span>
      ${r.slams ? `<span>Perfect releases <b>${n(r.gleams)} / ${n(r.slams)}</b></span>` : ''}
    </div>${training ? '' : lesson}</div>`;
}

function incoming(g, r, paired = false) {
  const entries = Object.entries(r.incoming).sort((a, b) => b[1].damage - a[1].damage);
  const final = lastBlow(r), move = fatalMove(r);
  const guide = entries.length ? guideEntries(g, r) : [];
  // The aggregate includes ordinary and champion versions of the same
  // creature. Only a recorded hit can tell us which one struck last.
  const champion = guide.find(e => e.id === 'champions' && e.last);
  const trait = champion?.moves.find(m => m.last);
  function threat([id, row], i) {
    // A practice boss and an ordinary creature may share an internal ID.
    // Only offer pages this crew can see, and keep a generic hazard unlinked.
    const page = guide.find(e => id === 'boss' ? e.group === 'court' && e.boss === r.boss :
      e.group !== 'court' && e.name === id);
    const portrait = id === 'boss' ? bossArt(r.boss) : id === 'Falling Candles' || id === 'Eclipse bombardment'
      ? omenArt('ash') : foeArt(page?.id) || glyph('arm');
    const describe = `<span>
      <span class="report-bar-label"><b>${attacker(r, id)}</b><span>${row.damage ? n(row.damage) : 'Warded'}</span></span>
      <span class="report-bar"><i style="width:${r.taken ? row.damage / r.taken * 100 : 0}%"></i></span>
      <small>${row.hits} ${row.hits === 1 ? 'hit' : 'hits'} · ${row.damage ? `Largest loss ${n(row.biggest)} life` : 'No life lost'}</small>
    </span>`;
    if (!page) return `<div class="report-threat">${portrait}${describe}</div>`;
    return `<button id="report-foe-${i}" class="report-threat" data-guide-entry="${page.id}" title="Open in the Field guide">
      ${portrait}${describe}<span role="img" aria-label="Open in the Field guide">›</span></button>`;
  }
  const label = paired ? className(r.profile) + ' · Life lost' : 'Life lost';
  return `<div class="report-side"><h4>${label} <b>${n(r.taken)}</b></h4>
    ${final ? `<p class="report-fatal">${move ? `<b>${move}</b> · ` : ''}${final}</p><p class="report-lesson">${retryHint(r)}</p>` : ''}
    ${trait ? `<button id="report-champion" data-guide-entry="champions" title="Open the champion counter in the Field guide">
      ${glyph('champion-' + trait.move)}
      <span><b>${trait.name} champion</b><small>${final ? trait.hint : 'Last hit · ' + champion.source.name}</small></span>
      <span role="img" aria-label="Open in the Field guide">›</span></button>` : ''}
    ${entries.length ? entries.map(threat).join('') :
    `<p class="report-empty">${r.safe ? 'Invulnerability was on in Practice.' : 'No hits taken.'}</p>`}
    <div class="report-pairs">
      <span>Damage prevented <b>${n(r.prevented)}</b></span><span>Active healing <b>${n(r.healing)}</b></span>
      <span>Perfect dodges <b>${r.perfects} / ${r.dodges}</b></span>
    </div>
    <button class="quiet" id="report-guide">${glyph('bestiary')}Field guide</button>
    ${r.recent.length ? `<details class="report-log" ${final ? 'open' : ''}><summary>Recent hits taken</summary>
      ${r.recent.slice().reverse().map(w => `<div><time>${clockTime(w.at)}</time>
        <span>${hitLabel(r, w)}<small>${w.telegraphed ? 'Telegraphed · ' : ''}${Math.ceil(w.before)} → ${Math.ceil(w.after)} life</small></span>
        <b>${w.damage ? '−' + n(w.damage) : 'Warded'}</b></div>`).join('')}</details>` : ''}
  </div>`;
}

function payout(r) {
  const t = r.payout;
  if (!t?.complete) return '';
  const count = (value, label) => value ? value + ' ' + label + (value > 1 ? 's' : '') : '';
  const special = [count(t.signature, 'signature'), count(t.trophy, 'trophy'),
    count(t.featured, 'featured set piece'), count(t.otherSet, 'random set piece'), count(t.mythic, 'mythic')].filter(Boolean);
  return `<details class="report-context"><summary>Boss spoils · ${t.items} items rolled</summary>
    <p>${special.join(' · ') || 'Ordinary equipment'}${t.favoured ? ' · Favoured mythic' : ''}</p>
    ${r.retries?.deaths ? `<p>${duration(r.retries.seconds + r.seconds)} of play across ${r.retries.deaths + 1} attempts.</p>` : ''}
    <p>Includes the gear dropped on the floor and any delivered rewards. Items left behind still count here.</p></details>`;
}

function extras(r, q) {
  const p = r.profile, f = frameStats(r), book = skillsFor(p);
  const mods = Object.entries(p.mods).filter(([, m]) => m).map(([id, m]) => book[id].mods.find(q => q.id === m).name);
  const gem = p.socket ? omenName(p.socket.id) + ' · ' + (p.socket.eclipse ? 'Eclipse' : 'Light') +
    ' · ' + (r.sandbox ? abilityName(p, p.socket.skill) : book[p.socket.skill].name) : 'No fragment';
  return `${r.rewards.length ? `<div class="report-delivered"><h4>Delivered rewards</h4>
      ${r.rewards.map(it => `<p>${it.name} · Lv ${it.il}${it.hold ? ' · Sent to the hold' : ''}</p>`).join('')}</div>` : ''}
    ${payout(r)}
    ${labReport(r.sandbox, q?.sandbox)}
    <details class="report-context"><summary>Opening build · ${p.stars.length} ${p.stars.length === 1 ? 'star' : 'stars'}</summary>
      ${r.court ? `<p>At the boss · ${build(r.court.profile)} · ${r.court.profile.stars.length} stars</p>` : ''}
      <p>${pathOf(p).name + ' · '}${gem}</p><p>${mods.join(' · ') || 'Original skill forms'}</p>
      <p>${p.equipment.map(it => it.name + (it.temper ? ' +' + it.temper : '') + ' (Lv ' + it.il + ')').join(' · ')}</p>
    </details>
    ${f ? `<details class="report-context"><summary>Practice performance · ${n(f.average)} FPS</summary>
      <p>${n(f.count)} active frames · ${n(f.slow)} slower than 30 FPS · 95th percentile ${f.p95 === 251 ? 'over 250' : f.p95} ms · Peak Tide crowd ${n(f.peak)}</p>
      <p>These numbers reflect this device and its current picture settings.</p></details>` : ''}
    <p class="report-foot">Damage counts shields and excludes overkill. Time excludes menus, entrances and victory scenes. Active healing excludes passive recovery and levelling up. The last six attempts stay in this tab. Exports include build names and gear, with no crew or item IDs.</p>`;
}

// Different jobs share input slots and star coordinates. Keep one breakdown
// per class instead of subtracting a Recall from an Earthsplitter. The
// overall comparison above still measures both attempts on the same scale.
const differentBooks = (r, q) => q && r.profile.job !== q.profile.job;
const readBook = (g, r, draw) => r.sandbox ? inLabBook(r.profile, g.s, draw) : draw();
export function combatPage(g, r, q) {
  const paired = differentBooks(r, q);
  const totals = attempt => readBook(g, attempt, () => outgoing(attempt, paired ? null : q, paired));
  const losses = incoming(g, r, paired);
  const spread = `<div class="report-spread">${totals(r)}${paired ? totals(q) : losses}</div>`;
  const sides = !paired ? spread : fell(r) ? losses + spread : spread + losses;
  return sides + readBook(g, r, () => extras(r, q));
}

export function starPage(g, r, q, label, other, picks) {
  const same = r.profile.job === g.s.job, playable = same && g.mode === 'play';
  if (!same) picks = [];
  if (!differentBooks(r, q))
    return readBook(g, r, () => starResults(r, q, label, other, picks, playable));
  return [r, q].map((attempt, i) => {
    const name = className(attempt.profile) + ' · ' + pathOf(attempt.profile).name;
    return readBook(g, attempt, () => starResults(attempt, null, i ? other : label, '', i ? [] : picks, !i && playable, name));
  }).join('');
}

const held = place => ['bag', 'worn', 'hold'].includes(place);
const where = {
  worn: 'Wearing', bag: 'In bag', hold: 'Ship’s hold', island: 'On island',
  left: 'Left behind', gone: 'No longer held', scrap: 'Auto-scrapped',
};

function gearNote(row) {
  if (!row) return '';
  const tag = row.match ? 'Wanted' : row.upgrade ? 'Upgrade' : row.betterFor ? 'Build upgrade' :
    row.it.locked ? 'Locked' : row.build ? 'In build' : row.spare ? 'Spare' : row.learn ? 'To learn' : '';
  return tag ? `<small class="spoil-note${row.match || row.upgrade || row.betterFor ? ' better' : ''}">${tag}</small>` : '';
}

function spoilsPage(ui, r, rows, available, finds) {
  const s = r.spoils;
  const stock = finds.size && gearCopies(ui.g.s, ui.g.il(), { finds });
  const kept = rows.filter(row => held(row.place)).length;
  const lost = rows.some(row => row.place === 'left' || row.place === 'island');
  const fact = (label, value) => `<div><span>${label}</span><b>${n(value)}</b></div>`;
  const power = (art, title, text) => `<div class="spoils-power">${art}<div><small>${title}</small><b>${text}</b></div></div>`;
  return `${heading(r)}
    <div class="report-numbers">
      ${fact('XP earned', s.xp)}${fact('Shards', s.shards)}${fact('Gear found', rows.length)}${fact('Still held', kept)}
    </div>
    <div class="spoils-powers">
      ${s.learned ? power(omenArt(s.learned), 'Fragment stolen', omenName(s.learned)) : ''}
      ${s.eclipse ? power(omenArt(s.eclipse), 'Eclipse unlocked', omenName(s.eclipse)) : ''}
      ${s.patron ? power(bossArt(s.patron), 'New patron', BOSSES[s.patron].name.split(', ')[0]) : ''}
    </div>
    ${available.size || finds.size ? `<div class="spoils-actions">
      ${finds.size ? `<button id="review-finds" class="quiet">${glyph('copies')}Manage voyage gear (${finds.size})</button>` : ''}
      ${available.size ? `<button id="review-island" class="quiet">${glyph('gear')}Review island loot (${available.size})</button>` : ''}
    </div>` : ''}
    ${rows.length ? `<div class="spoils-list">${rows.map(({ drop, place, item }, i) => {
      const loose = available.has(item);
      const canView = loose || ui.g.mode === 'play' && held(place);
      const status = place === 'island' && (isKept(drop) || item && isKept(item, ui.g.s)) ? 'Reserved for ship' : where[place];
      const tag = canView ? 'button' : 'div';
      return `<${tag} class="spoils-item ${canView ? 'quiet' : 'past'}" style="--c:${colorOf(drop)}"
        ${canView ? `data-spoil="${i}" title="Inspect in ${loose ? 'island loot' : place === 'hold' ? 'the hold' : 'Gear'}"` : ''}>
        ${ui.icon(drop)}
        <span><b>${drop.name}</b><small>${ui.kind(drop)} · ${SLOTS[drop.slot]} · Lv ${drop.il}</small></span>
        <span class="spoils-place">${finds.has(item) ? gearNote(stock.byItem.get(item)) : ''}${status}${drop.scrap ? `<small>+${n(drop.scrap)} shards</small>` : ''}</span>
      </${tag}>`;
    }).join('')}</div>` :
    `<p class="report-empty">${r.result === 'live' ? 'Equipment will appear here as it drops.' : 'No equipment dropped on this attempt.'}</p>`}
    ${payout(r)}
    <p class="report-foot">Gear is shown as it dropped, with its location now. Shards include pickups, hunt rewards and auto-scrap.
      ${lost ? 'The ship saves missed champion prizes, set pieces, mythics and wanted rolls. Pick up other drops before you sail.' : ''}</p>`;
}

function download(r, q, recent) {
  const { build } = document.documentElement.dataset;
  const file = recent ? { format: 'cirrus-reports-v1', build, attempts: recent.map(reportData) } :
    { format: 'cirrus-report-v1', build, attempt: reportData(r), comparison: q ? reportData(q) : null };
  const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.download = recent ? 'cirrus-reports-' + build + '.json' : 'cirrus-' + (r.drill || r.boss || r.node) + '-' + r.result + '.json';
  a.href = url;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}

export function openReport(ui, section = 'combat') {
  const g = ui.g, list = reportsOf(g.s), dialog = $('combat-report');
  if (!list.length || dialog.open) return;
  const wasPaused = g.paused;
  g.paused = true;
  ui.drop();
  const ideas = list.map(r => suggestStars(g.s, r));
  const hasStars = list.some((r, i) => ideas[i].length || Object.keys(starRows(r)).length);
  let index = 0, against = -1, page = section === 'stars' && !hasStars ? 'combat' : section;
  if (page === 'spoils' && list[0].sandbox) page = 'combat';
  const chart = !$('voyage').hidden;
  const trigger = document.activeElement?.id || (page === 'spoils' ? 'chart-spoils' : 'chart-report');
  const suggest = () => suggestedComparison(list,index);
  const attemptLabel = i => i ? '#' + (list.length - i) : 'Latest';
  const options = skip => list.map((r, i) => i === skip ? '' :
    `<option value="${i}">${attemptLabel(i)} · ${mixed(r) ? 'Mixed build · ' : r.sandbox ? pathOf(r.profile).name + ' · ' : ''}${title(r)} · ${verdict(r)} · ${duration(r.seconds)}</option>`).join('');
  const render = (focus) => {
    const r = list[index], q = list[against];
    const spoils = page === 'spoils', stars = page === 'stars', timeline = r.sandbox && page === 'timeline';
    const rows = spoils && r.spoils.rows(g.s, g.loot, r === g.report);
    const finds = rows && g.mode === 'play' ? storedFinds(rows) : new Set();
    const available = new Set(spoils && chart && r === g.report ? islandItems(g) : []);
    if (rows) rows.sort((a, b) => held(b.place) - held(a.place) || b.drop.rarity - a.drop.rarity || b.drop.il - a.drop.il);
    dialog.innerHTML = `<div class="report-top">
        <h2 id="report-title">${spoils ? 'Voyage spoils' : stars ? 'Keystone effects' : timeline ? 'Fight timeline' : 'Combat report'}</h2>
        <div class="report-pages" role="group" aria-label="Report pages">
          <button id="show-combat" aria-pressed="${page === 'combat'}">${glyph('report')}<span>Combat<span> report</span></span></button>
          ${r.sandbox ? `<button id="show-timeline" aria-pressed="${!!timeline}">Timeline</button>` : ''}
          ${hasStars ? `<button id="show-stars" aria-pressed="${stars}">${glyph('stars')}Stars</button>` : ''}
          ${r.sandbox ? '' :
            `<button id="show-spoils" aria-pressed="${spoils}">${glyph('spoils')}Spoils</button>`}
        </div>
        ${r.sandbox ? '<button class="quiet" id="report-lab" aria-haspopup="dialog">Load setup</button>' : ''}
        ${spoils ? '' : '<button class="quiet" id="save-report" title="Download report as JSON">Export</button>'}
        <button id="close-report" aria-label="Close combat report" autofocus></button>
      </div><div class="report-body scroll ${fell(r) && !differentBooks(r, q) ? 'fell' : ''}" tabindex="0">
        <div class="report-pickers">
          <label>Attempt<select id="report-attempt">${options(-1)}</select></label>
          ${!spoils && list.length > 1 ? `<label>Compare with<select id="report-compare"><option value="-1">No comparison</option>${options(index)}</select></label>` : ''}
        </div>
        ${spoils ? spoilsPage(ui, r, rows, available, finds) : `${timeline ? '' : reportOverview(r, q, stars)}
        ${timeline ? '<section id="report-timeline" aria-label="Fight timeline"></section>' :
          stars ? starPage(g, r, q, attemptLabel(index), attemptLabel(against), ideas[index]) : combatPage(g, r, q)}
        ${list.length > 1 ? `<button id="save-recent" class="quiet">Export last ${list.length} attempts</button>` : ''}
        `}
      </div>`;
    if (timeline) {
      const warning = [q && !comparable(r,q) && 'Different encounter conditions',
        (unfinished(r) || unfinished(q)) && 'Incomplete timed trial',
        (mixed(r) || mixed(q)) && 'Build changed mid-fight · Loads opening build'].filter(Boolean).join(' · ');
      mountTimeline($('report-timeline'),r,q,attemptLabel(index),attemptLabel(against),warning);
    }
    if ($('report-lab')) $('report-lab').onclick = () => {
      dialog.close();
      g.paused=wasPaused;
      ui.lab(false,r.sandbox);
    };
    for (const button of dialog.querySelectorAll('.report-pages button[aria-pressed]')) button.onclick = () => {
      const id = button.id, next = id.slice('show-'.length);
      if (page === next) return;
      page = next;
      sfx('page');
      render(id);
    };
    for (const b of dialog.querySelectorAll('[data-star-idea]')) b.onclick = () => {
      if (r.profile.job !== g.s.job) return;
      dialog.close();
      ui.star = ui.starGoal = b.dataset.starIdea;
      if (chart) ui.openFromChart('stars', trigger);
      else ui.open('stars');
      document.querySelector('#chart .sel')?.focus({ preventScroll: true });
    };
    if ($('review-island')) $('review-island').onclick = () => {
      dialog.close();
      openHold(ui, undefined, true);
    };
    if ($('review-finds')) $('review-finds').onclick = () => manageGear(ui, {
      finds,
      closed(changed) {
        if (!dialog.open || !changed) return;
        if (chart) ui.redrawChart();
        else if (!$('panel').hidden) ui.keep();
        const y = dialog.querySelector('.report-body').scrollTop;
        render();
        dialog.querySelector('.report-body').scrollTop = y;
        ($('review-finds') || $('review-island') || $('report-attempt')).focus({ preventScroll: true });
      },
    });
    for (const button of dialog.querySelectorAll('[data-spoil]')) button.onclick = () => {
      const { place, item } = rows[+button.dataset.spoil];
      dialog.close();
      if (available.has(item)) openHold(ui, item, true);
      else if (place === 'hold') {
        if (!chart) ui.open('gear');
        openHold(ui, item);
      } else if (chart) ui.openFromChart('gear', trigger, false, item);
      else ui.open('gear', false, item);
    };
    $('report-attempt').value = index;
    $('report-attempt').onchange = e => {
      index = Number(e.target.value);
      against = suggest();
      render('report-attempt');
    };
    if ($('report-compare')) {
      $('report-compare').value = against;
      $('report-compare').onchange = e => {
        against = Number(e.target.value);
        render('report-compare');
      };
    }
    $('close-report').onclick = () => dialog.close();
    if ($('report-guide')) $('report-guide').onclick = () => openGuide(ui, r);
    for (const button of dialog.querySelectorAll('[data-guide-entry]'))
      button.onclick = () => openGuide(ui, r, button.dataset.guideEntry);
    if ($('save-report')) $('save-report').onclick = () => download(r, q);
    if ($('save-recent')) $('save-recent').onclick = () => download(r, q, list);
    if (focus) $(focus).focus({ preventScroll: true });
  };
  against = suggest();
  render();
  dialog.onclose = () => {
    // A native close event can run on the frame after the player has
    // already reopened the same dialog. Leave the new contents intact.
    if (dialog.open) return;
    if (!wasPaused && g.mode === 'dead') g.paused = false;
    dialog.replaceChildren();
  };
  dialog.showModal();
  sfx('page');
}
