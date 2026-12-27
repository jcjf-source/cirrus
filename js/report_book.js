// One modal shared by Pause, defeat and the Firmament. Opening it changes
// neither the selected voyage nor the current attempt.
import { attackNote } from './attack_notes.js';
import { BOSSES } from './bosses.js';
import { NODES, clockTime } from './atlas.js';
import { SKILLS, PALETTES, FOES } from './data.js';
import { bossArt, foeArt, glyph, isleArt, skillArt, omenArt } from './icons.js';
import { omenName } from './fragments.js';
import { comparable, damageRate, frameStats, outcomeName, reportsOf, reportData, sourceName } from './combat_report.js';

const $ = id => document.getElementById(id);
const n = value => Math.round(value).toLocaleString('en-GB');
const title = r => BOSSES[r.boss]?.name.split(', ')[0] || r.site;
const attacker = (r, id) => id === 'boss' ? BOSSES[r.boss]?.name.split(', ')[0] || 'Court attack' : id;
const hitLabel = (r, w) => {
  const move = attackNote(r.boss, w);
  return attacker(r, w.id) + (move ? ' · ' + move.name : '');
};
const duration = seconds => seconds < 60 ? seconds.toFixed(1) + 's' : clockTime(seconds);
const conditions = r => [r.scripted ? 'Scripted Practice' : r.practice ? 'Practice' : '', 'Tier ' + r.tier, 'Threat ' + r.threat, r.sun === 'carry' ? 'Carry' : r.sun === 'relight' ? 'Relight' : '',
  r.crown ? 'Crown Run ' + r.crown.court + '/' + r.crown.total : '',
  r.checkpoint ? 'Checkpoint' : '', r.safe ? 'Invulnerable' : ''].filter(Boolean).join(' · ');
const build = p => p.name + ' · Lv ' + p.level;
const art = id => SKILLS[id] ? skillArt(id) :
  ['ash', 'verse', 'splinter'].includes(id) ? omenArt(id) :
  id === 'borrowed' ? bossArt('guest') : glyph(id === 'thorns' ? 'arm' : 'dps');
const medal = r => r.boss ? bossArt(r.boss) : isleArt(PALETTES[NODES[r.node].pal], 35, r.node);

// Death and the full report use the same saved hit, even if the actor or
// projectile has already been removed from the court.
export function fatalArt(r) {
  const w = r?.recent.at(-1);
  if (w?.id === 'boss' && r.boss) return bossArt(r.boss);
  if (w?.id === 'Eclipse bombardment') return omenArt('ash');
  if (w?.move === 'shards') return omenArt('splinter');
  return foeArt(w?.kind) || glyph('arm');
}

export const fatalMove = r => r?.result === 'death' ? attackNote(r.boss, r.recent.at(-1))?.name : '';

export function lastBlow(r) {
  const w = r?.recent.at(-1);
  if (!w || r.result !== 'death') return '';
  return `${attacker(r, w.id)} dealt ${n(w.damage)} damage. You had ${Math.ceil(w.before)} life.`;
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
  if (!w || r.result !== 'death') return '';
  const move = attackNote(r.boss, w);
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

function overview(r, q) {
  const fact = (caption, value, delta = '') => `<div><span>${caption}</span><b>${value}</b>${delta}</div>`;
  const same = q && comparable(r, q);
  return `<div class="report-head">${medal(r)}
      <div><small class="result-${r.result}">${outcomeName[r.result]} · ${conditions(r)}</small>
        <h3>${title(r)}</h3><p>${build(r.profile)}</p></div></div>
    ${q ? `<div class="report-vs">Compared with <b>${build(q.profile)}</b> · ${title(q)} · ${outcomeName[q.result]} · ${duration(q.seconds)}
        ${!same ? '<small>Different encounter conditions</small>' : ''}</div>` : ''}
    <div class="report-numbers">
      ${fact('Total time', duration(r.seconds))}
      ${fact('DPS', n(damageRate(r)), q ? diff(damageRate(r), damageRate(q)) : '')}
      ${fact('Life lost', n(r.taken), diff(r.taken, q?.taken, true))}
      ${fact('Kills', n(r.kills), diff(r.kills, q?.kills))}
    </div>${bossTime(r, q)}`;
}

function outgoing(r, q) {
  const list = [...new Set([...Object.keys(r.outgoing), ...Object.keys(q?.outgoing || {})])];
  list.sort((a, b) => (r.outgoing[b]?.damage || 0) - (r.outgoing[a]?.damage || 0));
  return `<div class="report-side"><h4>Damage dealt <b>${n(r.damage)}</b></h4>
    ${list.length ? list.map(id => {
      const row = r.outgoing[id], amount = row?.damage || 0, share = r.damage ? amount / r.damage * 100 : 0;
      return `<div class="report-source">${art(id)}<div>
        <div class="report-bar-label"><b>${sourceName(id)}</b><span>${n(amount)} ${q ? diff(amount, q.outgoing[id]?.damage || 0) : ''}</span></div>
        <div class="report-bar"><i style="width:${share}%"></i></div>
        <small>${share.toFixed(1)}% · ${n(row?.hits || 0)} ${row?.hits === 1 ? 'hit' : 'hits'}${row?.crits ? ' · ' + n(row.crits) + ' critical' : ''}</small>
      </div></div>`;
    }).join('') : '<p class="report-empty">Land an attack to see which weapons and skills deal the most damage.</p>'}
    <div class="report-pairs"><span>Biggest hit <b>${n(r.biggest)}</b></span>
      ${r.boss ? `<span>Boss damage <b>${n(r.bossDamage)}</b></span>` : ''}
      <span>Critical hits <b>${n(r.crits)} / ${n(r.hits)}</b></span>
      ${r.slams ? `<span>Perfect releases <b>${n(r.gleams)} / ${n(r.slams)}</b></span>` : ''}
    </div></div>`;
}

function incoming(r) {
  const entries = Object.entries(r.incoming).sort((a, b) => b[1].damage - a[1].damage);
  const final = lastBlow(r), move = fatalMove(r);
  return `<div class="report-side"><h4>Life lost <b>${n(r.taken)}</b></h4>
    ${final ? `<p class="report-fatal">${move ? `<b>${move}</b> · ` : ''}${final}</p><p class="report-lesson">${retryHint(r)}</p>` : ''}
    ${entries.length ? entries.map(([id, row]) => `<div class="report-threat">
      <div class="report-bar-label"><b>${attacker(r, id)}</b><span>${n(row.damage)}</span></div>
      <div class="report-bar"><i style="width:${row.damage / r.taken * 100}%"></i></div>
      <small>${row.hits} ${row.hits === 1 ? 'hit' : 'hits'} · Largest loss ${n(row.biggest)} life</small></div>`).join('') :
    `<p class="report-empty">${r.safe ? 'Invulnerability was on in Practice.' : 'No hits taken.'}</p>`}
    <div class="report-pairs">
      <span>Damage prevented <b>${n(r.prevented)}</b></span><span>Active healing <b>${n(r.healing)}</b></span>
      <span>Perfect dodges <b>${r.perfects} / ${r.dodges}</b></span>
    </div>
    ${r.recent.length ? `<details class="report-log" ${final ? 'open' : ''}><summary>Recent hits taken</summary>
      ${r.recent.slice().reverse().map(w => `<div><time>${clockTime(w.at)}</time>
        <span>${hitLabel(r, w)}<small>${w.telegraphed ? 'Telegraphed · ' : ''}${Math.ceil(w.before)} → ${Math.ceil(w.after)} life</small></span>
        <b>−${n(w.damage)}</b></div>`).join('')}</details>` : ''}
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

function extras(r) {
  const p = r.profile, f = frameStats(r);
  const mods = Object.entries(p.mods).filter(([, m]) => m).map(([id, m]) => SKILLS[id].mods.find(q => q.id === m).name);
  const gem = p.socket ? omenName(p.socket.id) + ' · ' + (p.socket.eclipse ? 'Eclipse' : 'Light') +
    ' · ' + SKILLS[p.socket.skill].name : 'No fragment';
  return `${r.rewards.length ? `<div class="report-delivered"><h4>Delivered rewards</h4>
      ${r.rewards.map(it => `<p>${it.name} · Lv ${it.il}${it.hold ? ' · Sent to the hold' : ''}</p>`).join('')}</div>` : ''}
    ${payout(r)}
    <details class="report-context"><summary>Opening build · ${p.stars.length} ${p.stars.length === 1 ? 'star' : 'stars'}</summary>
      ${r.court ? `<p>At the boss · ${build(r.court.profile)} · ${r.court.profile.stars.length} stars</p>` : ''}
      <p>${gem}</p><p>${mods.join(' · ') || 'Original skill forms'}</p>
      <p>${p.equipment.map(it => it.name + (it.temper ? ' +' + it.temper : '') + ' (Lv ' + it.il + ')').join(' · ')}</p>
    </details>
    ${f ? `<details class="report-context"><summary>Practice performance · ${n(f.average)} FPS</summary>
      <p>${n(f.count)} active frames · ${n(f.slow)} slower than 30 FPS · 95th percentile ${f.p95 === 251 ? 'over 250' : f.p95} ms · Peak Tide crowd ${n(f.peak)}</p>
      <p>These numbers reflect this device and its current picture settings.</p></details>` : ''}
    <p class="report-foot">Damage counts shields and excludes overkill. Time excludes menus, entrances and victory scenes. Active healing excludes passive recovery and levelling up. The last six attempts stay in this tab. Exports include build names and gear, with no crew or item IDs.</p>`;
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

export function openReport(ui) {
  const g = ui.g, list = reportsOf(g.s), dialog = $('combat-report');
  if (!list.length || dialog.open) return;
  const wasPaused = g.paused;
  g.paused = true;
  ui.drop();
  let index = 0, against = -1;
  const suggest = () => list.findIndex((other, i) => i > index && comparable(list[index], other));
  const options = skip => list.map((r, i) => i === skip ? '' :
    `<option value="${i}">${i ? '#' + (list.length - i) : 'Latest'} · ${title(r)} · ${outcomeName[r.result]} · ${duration(r.seconds)}</option>`).join('');
  const render = (focus) => {
    const r = list[index], q = list[against];
    dialog.innerHTML = `<div class="report-top">
        <h2 id="report-title">Combat report</h2>
        <button class="quiet" id="save-report" title="Download report as JSON">Export</button>
        <button id="close-report" aria-label="Close combat report" autofocus></button>
      </div><div class="report-body scroll ${r.result === 'death' ? 'fell' : ''}" tabindex="0">
        <div class="report-pickers">
          <label>Attempt<select id="report-attempt">${options(-1)}</select></label>
          ${list.length > 1 ? `<label>Compare with<select id="report-compare"><option value="-1">No comparison</option>${options(index)}</select></label>` : ''}
        </div>
        ${overview(r, q)}
        <div class="report-spread">${outgoing(r, q)}${incoming(r)}</div>
        ${extras(r)}
        ${list.length > 1 ? `<button id="save-recent" class="quiet">Export last ${list.length} attempts</button>` : ''}
      </div>`;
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
    $('save-report').onclick = () => download(r, q);
    if ($('save-recent')) $('save-recent').onclick = () => download(r, q, list);
    if (focus) $(focus).focus({ preventScroll: true });
  };
  against = suggest();
  render();
  dialog.onclose = () => {
    if (!wasPaused && g.mode === 'dead') g.paused = false;
    dialog.replaceChildren();
  };
  dialog.showModal();
}
