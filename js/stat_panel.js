// Permanent stats and optional comparisons. The game stays paused behind
// this dialog, with the selected item or preset still in place on return.
import { ORDER, SKILLS, className } from './data.js';
import { glyph, skillArt, itemArt, formArt } from './icons.js';
import { heroSheet, statDelta, statText } from './sheet.js';
import { skillPreview } from './skill_rules.js';
import { islandItems } from './hold.js';

const $ = id => document.getElementById(id);
const number = n => Math.round(n).toLocaleString('en-GB');
const value = s => s.duration ? statText(s.duration, 's') : number(s.hit);
const cost = s => s.cost ? statText(s.cost) + (s.life ? '%' : '') : s.souls || 'Free';
const unit = s => s.repeat > 1 ? s.unit + ' (×' + s.repeat + ')' : s.duration ? 'duration' : s.unit;
const cadence = s => s.interval ? statText(1 / s.interval) + ' hits/s' :
  s.cd ? statText(s.cd, 's') + (s.charges > 1 ? ' × ' + s.charges + ' charges' : ' cooldown') : 'No cooldown';
const resource = s => s.cost ? (s.life ? 'life' : 'Umbra') + (s.interval ? '/s' : '') + (s.souls ? ' + ' + s.souls : '') : s.souls ? 'cost' : '';
const range = s => s.duration ? '' : number(s.low) + '–' + number(s.high);
const focusLabel = s => s.focus ? ' · ' + statText(s.focus, 's') + ' Focus' : '';

export function skillFacts(st, id, mod) {
  const s = skillPreview(st, id, mod);
  const fact = (v, n) => `<div><b>${v}</b>${n}</div>`;
  return `<div class="facts">${fact(value(s), unit(s))}${fact(cost(s), resource(s) || 'no cost')}${
    s.interval ? fact(statText(1 / s.interval), 'hits per second') :
    fact(s.cd ? statText(s.cd, 's') : 'None', s.charges > 1 ? 'per charge' : 'cooldown')
  }</div><button id="skill-sheet" class="quiet">Skill details</button>`;
}

function delta(a, b, unit, reverse = false) {
  const text = statDelta(a, b, unit);
  return text && `<i class="${(a > b) !== reverse ? 'more' : 'less'}">${text}</i>`;
}
const list = rows => rows.map(r => `<div class="sheet-source"><span>${r.from}</span><b>${r.text}</b></div>`).join('');

function attributes(now, old, changes, focus, previousLabel) {
  const groups = Object.entries(now.groups).map(([group, stats]) => {
    const rows = Object.entries(stats).map(([key, s]) => {
      const ref = old?.groups[group][key];
      const d = delta(s.value, ref?.value, s.unit, key === 'dodge');
      if (changes && !d) return '';
      const line = `<span>${s.label}</span><b>${statText(s.value, s.unit)} ${d}</b>`;
      if (!s.lines.length && !s.note && !ref?.lines.length) return `<div class="sheet-row">${line}</div>`;
      return `<details><summary class="sheet-row">${line}</summary><div class="sheet-sources">
        ${ref && d ? `<p>${previousLabel} · ${statText(ref.value, s.unit)}</p>` : ''}
        ${list(s.lines)}${s.note ? `<p>${s.note}</p>` : ''}</div></details>`;
    }).join('');
    return rows ? `<div class="sheet-group"><h3>${group}</h3>${rows}</div>` : '';
  }).join('');
  return groups && `<div class="sheet-grid">${groups}</div>`;
}

function skills(now, old, changes, focus, previousLabel) {
  const order = focus ? [focus, ...ORDER.filter(key => key !== focus)] : ORDER;
  const rows = order.map(id => {
    const s = now.skills[id], k = SKILLS[id], ref = old?.skills[id];
    const d = s.duration ? delta(s.duration, ref?.duration, 's') :
      delta(Math.round(s.hit), ref && Math.round(ref.hit));
    const differentRoll = ref && range(s) !== range(ref);
    const changed = ref && (d || differentRoll || s.focus !== ref.focus || s.restores !== ref.restores ||
      s.locked !== ref.locked || s.mod !== ref.mod || unit(s) !== unit(ref) ||
      cost(s) !== cost(ref) || resource(s) !== resource(ref) || cadence(s) !== cadence(ref));
    if (changes && !changed) return '';
    const single = s.many ? 'Roll ' + range(s) + ' for one ordinary arrow. With two or more, each averages ' + number(s.many) + '.' :
      s.duration ? 'Gain ' + s.restores + ' Umbra, 30% damage and 20% attack speed.' :
      'Roll ' + range(s) + (s.repeat > 1 ? ' ' + s.unit : ' per hit') + (s.focus ?
        ' before Focus. Gain ' + s.restores + ' Umbra and ' + statText(s.focus, 's') + ' of Focus for 30% more damage and 20% faster shots.' : '.');
    const detail = s.mod ? k.mods.find(m => m.name === s.mod).text : '';
    const version = skill => skill.locked ? 'Locked until level ' + k.lvl : skill.mod || 'Original';
    const previous = changed ? `<p>${previousLabel} · ${version(ref)} · ${value(ref)} ${unit(ref)}${differentRoll ? ' · Roll ' + range(ref) : ''} · ${cost(ref)} ${resource(ref)} · ${cadence(ref)}${focusLabel(ref)}${ref.restores !== s.restores ? ' · +' + ref.restores + ' Umbra' : ''}</p>` : '';
    const lines = [id === 'roar' ? 'roard' : 's_' + id, 'cd_' + id].flatMap(key =>
      (now.byKey[key] || []).map(r => ({ ...r, from: r.from + (key.startsWith('cd_') ? ' · cooldown reduction' : '') })));
    return `<details class="sheet-skill" ${id === focus ? 'open' : ''}><summary>
      ${s.technique ? formArt(s.technique) : skillArt(id)}<span><b>${k.name}</b><small>${version(s)}</small></span>
      <span><b>${value(s)} ${d}</b><small>${unit(s)}</small>${differentRoll && !d ? '<small>Roll ' + range(s) + '</small>' : ''}</span>
      <span class="sheet-cadence">${cost(s)} ${resource(s)} · ${cadence(s)}${focusLabel(s)}</span></summary>
      <div class="sheet-sources">${previous}<p>${single} ${detail}</p>
        ${lines.length ? '<small>Skill bonuses</small>' + list(lines) : ''}
      </div></details>`;
  }).join('');
  return rows && `<p class="sheet-explain">Average damage before critical hits, conditions and enemy defences. Skill bonuses add to general damage. Extra attacks are separate.</p>
    <div class="sheet-grid">${rows}</div>`;
}

function powers(now, old, changes) {
  const cards = [];
  for (const id of new Set([...Object.keys(now.powers), ...Object.keys(old?.powers || {})])) {
    const a = now.powers[id], b = old?.powers[id];
    if (changes && a && b) continue;
    const q = a || b;
    const mark = !a ? '<small class="less">Lose</small>' : old && !b ? '<small class="more">Gain</small>' : '';
    cards.push(`<div class="sheet-power"><h3>${mark} ${q.name}</h3><p>${q.text}</p></div>`);
  }
  return cards.length ? `<div class="sheet-grid">${cards.join('')}</div>` :
    changes ? '' : '<p class="sheet-explain">Equip a boss rare, trophy, mythic power, set bonus or fragment, or chart a keystone to see it here.</p>';
}

// Share one status per suit across all three tabs. The power list below
// contains only effects the sheet's hero can use in this outfit.
export function outfitSummary(now, old) {
  if (!now.suits.length && !old?.suits.length) return '';
  const before = Math.round(old?.worth || 0), score = number(now.worth);
  const change = old && before !== Math.round(now.worth) ? number(before) + ' → ' : '';
  const rows = now.suits.map(({ set, label }) => `<b>${set.name}</b> · ${label}`);
  const note = now.suits.some(s => s.dormant) ? 'Dormant powers require their named path. Item stats still apply.' : '';
  return `<p class="sheet-explain">${[`Gear score · ${change}${score}`, ...rows, note].filter(Boolean).join('<br>')}</p>`;
}

export const sheetSections = { attributes, skills, powers };

export function openSheet(g, { candidate, preset, skill, island = false } = {}) {
  if ($('stat-sheet')) return;
  const trigger = document.activeElement?.id;
  const hero = g.s;
  const item = hero.bag.includes(candidate) || hero.parcel.includes(candidate) || (island && islandItems(g).includes(candidate)) ? candidate : null;
  const current = heroSheet(preset?.original ? { ...hero, ...preset.original } : hero, g.threat, g.labScale);
  const compare = preset ? { ...hero, ...preset.change } : item ? { ...hero, gear: { ...hero.gear, [item.slot]: item } } : null;
  const preview = compare && heroSheet(compare, g.threat, g.labScale);
  const name = preset?.name || item?.name;
  const art = item ? itemArt(item.slot, item.base, item.rarity === 3 && item.myth, item.set) : glyph('gear');
  const modal = document.createElement('dialog');
  modal.id = 'stat-sheet';
  modal.setAttribute('aria-labelledby', 'sheet-title');
  modal.innerHTML = `<div class="report-top"><h2 id="sheet-title">${className(hero)} stats</h2>
    <button id="sheet-close" aria-label="Close stats"></button></div>
    <div class="sheet-scroll scroll">
      <div class="sheet-heading">${art}<div>
        <small>Level ${hero.lvl} · Threat ${g.threat + 1}</small>
        <h3>${compare ? 'Preview · ' + name : g.draftName ? 'Draft · ' + g.draftName : 'Equipped'}</h3></div>
        ${compare ? `<label><input type="checkbox" id="only-changes"> Changes only</label>` : ''}
      </div>
      <div class="sheet-tabs" role="group" aria-label="Stat categories">
        <button data-sheet="attributes">Attributes</button>
        <button data-sheet="skills">Skills</button>
        <button data-sheet="powers">Powers</button>
      </div>
      <p class="sheet-explain">${preset?.study ? 'Projected stats at level ' + compare.lvl + ' with the same equipment. Combat and your saved build stay unchanged.' :
        preset?.forge ? 'Compares the same outfit before and after these upgrades. No shards spent.' :
        preset?.original ? 'Compared with this saved build before your edits. Your worn gear stays in place.' :
        g.draftName ? 'Using the draft of ' + g.draftName + '. Your active build stays the same.' :
        compare ? 'Compared with your current build. Nothing is equipped by this preview.' : 'Permanent bonuses only. Select a stat to see its sources.'}</p>
      ${outfitSummary(preview || current, preview && current)}
      <div id="sheet-rows"></div>
    </div>`;
  document.body.append(modal);
  let tab = skill ? 'skills' : 'attributes';
  const draw = () => {
    const changes = !!$('only-changes')?.checked;
    const previous = preset?.forge ? 'Before' : preset?.original ? 'Saved' : g.draftName ? 'Draft' : 'Equipped';
    const html = sheetSections[tab](preview || current, preview && current, changes, skill, previous);
    for (const b of modal.querySelectorAll('[data-sheet]')) b.setAttribute('aria-pressed', b.dataset.sheet === tab);
    $('sheet-rows').innerHTML = html || '<p class="sheet-explain">No changes in this category.</p>';
  };
  for (const b of modal.querySelectorAll('[data-sheet]')) b.onclick = () => {
    tab = b.dataset.sheet;
    draw();
  };
  if (compare) $('only-changes').onchange = draw;
  $('sheet-close').onclick = () => modal.close();
  modal.onclose = () => {
    modal.remove();
    // A resized Gear or Skills panel replaced the opener while Stats was up.
    const target = trigger && $(trigger);
    if (target && document.activeElement === document.body) target.focus({ preventScroll: true });
    if (target && document.activeElement === target) target.scrollIntoView({ block: 'nearest' });
  };
  draw();
  modal.showModal();
}
