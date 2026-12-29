// The two columns use actual rolled numbers. Normalising copies applies
// the same forge raise on disposable items and removes both temper bonuses.
import { BAG_SIZE, colorOf, itemLines, statsOf, temperMul } from './items.js';
import { affixName, affixNumber, matchesRoll, quality, wantedLine, wantedRules } from './wanted.js';
import { crafted } from './inventory.js';
import { baseRoll } from './gear_copies.js';
import { canImprove, forgeQuote, fullTarget } from './forge_plan.js';
import { signatureText, tradeoffs } from './gear_actions.js';
import { glyph } from './icons.js';
import { weaponName } from './data.js';
import { inspectPiece } from './set_labels.js';

export const placeName = { bag: 'Bag', hold: 'Hold', worn: 'Worn' };
export const number = n => Math.round(n).toLocaleString('en-GB');

export function copyTag(row) {
  if (row.it.locked) return 'Locked';
  if (row.build) return 'In build';
  if (row.betterFor) return 'Build upgrade';
  if (row.match) return 'Wanted';
  if (row.it.trophy) return 'Trophy';
  if (row.it.signature) return 'Boss rare';
  if (row.spare) return 'Spare';
  if (row.it.champion) return 'Champion';
  if (crafted(row.it)) return 'Forged';
  if (row.group.best === row) return 'Best now';
  if (row.group.roll === row) return 'Best roll';
  if (row.group.peak === row) return 'Best forged';
  if (row.upgrade) return 'Upgrade';
  return '';
}

export function rollOptions(s, stock, row) {
  const { it, group } = row;
  const worn = stock.byItem.get(s.gear[it.slot]);
  return [...new Set([group.best, group.roll, group.peak, worn, ...group.rows])].filter(r => r && r !== row);
}

const difference = (left, right) => left === right ? '' : left > right ? 'higher' : 'lower';

export function gearDelta(A, B) {
  const change = (key, label) => {
    const diff = Math.round(A[key]) - Math.round(B[key]);
    return `<span>${label}<b class="${difference(diff, 0)}">${diff > 0 ? '+' : ''}${number(diff)}</b></span>`;
  };
  return `<div class="roll-delta">${change('dps', weaponName() + ' DPS')}${change('life', 'Life')}${change('armour', 'Armour')}</div>`;
}

export function comparisonRows(hero, a, b) {
  const rows = [];
  const add = (label, va, vb, show = number) => {
    const cell = (it, v, c = '') => `<td class="${c}">${v === undefined ? '—' : show(v, it)}</td>`;
    rows.push(`<tr><th scope="row">${label}</th>${cell(a, va, b ? difference(va || 0, vb || 0) : '')}${b ? cell(b, vb) : ''}</tr>`);
  };
  if (a.dmg) {
    for (const i of [0, 1]) add(i ? 'Max damage' : 'Min damage', Math.round(a.dmg[i] * temperMul(a)),
      b && Math.round(b.dmg[i] * temperMul(b)));
  }
  if (a.arm || b?.arm) add('Base armour', a.arm && Math.round(a.arm * temperMul(a)), b?.arm && Math.round(b.arm * temperMul(b)));
  for (const key of ['imp', 'st']) {
    const A = a[key] || {}, B = b?.[key] || {};
    for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
      add(affixName(k) + (key === 'imp' ? ' · base' : ''), A[k], B[k], (v, it) => {
        const value = affixNumber(k, v);
        const q = key === 'st' && quality(it, k);
        if (!q) return value;
        const star = wantedLine(hero.wanted, it, k) ? '<span class="wanted-tag" aria-label="Wanted affix">✦ </span>' : '';
        const range = affixNumber(k, q.low) + '–' + affixNumber(k, q.high);
        return `${star}${value}<span class="roll-bar" role="img" aria-label="Range ${range}" title="${range}" style="--roll:${q.percent}%"></span>
          <small class="roll-range">${range}</small>`;
      });
    }
  }
  return rows.join('');
}

function optionLabel(other, i) {
  const { it, place } = other;
  const tag = copyTag(other);
  return `${i + 1}. ${placeName[place]} · Lv ${it.il}${it.temper ? ' +' + it.temper : ''} · ${it.name}${tag ? ' · ' + tag : ''}`;
}

// Equal level isolates the roll itself. After forge uses the actual local
// level, leaves higher-level drops intact and quotes each piece separately.
export function rollProjection(a, b, mode, forgeLevel, level = Math.max(a.il, b?.il || 0)) {
  const qa = forgeQuote(fullTarget(a, forgeLevel), forgeLevel);
  const qb = b && forgeQuote(fullTarget(b, forgeLevel), forgeLevel);
  const upgrade = qa && (!b || qb) && (qa.cost || qb?.cost);
  const base = mode === 'base' && b, forge = mode === 'forge' && upgrade;
  const left = base ? baseRoll(a, level) : forge ? qa.result : a;
  const right = base ? baseRoll(b, level) : forge ? qb?.result : b;
  const title = base ? 'Base rolls' : forge ? 'After forge' : 'Item stats';
  const options = [['now', 'Now']];
  if (b) options.push(['base', 'Equal level']);
  if (upgrade) options.push(['forge', 'After forge']);
  const selected = base ? 'base' : forge ? 'forge' : 'now';
  const hint = base ? `Both at Lv ${level} without tempering.` :
    forge ? 'Highest available level and temper. Each price is for one piece.' : '';
  const tabs = options.length > 1 ? `<div class="roll-modes" role="radiogroup" aria-label="Compare upgrades">
      ${options.map(([id, label]) => `<label><input type="radio" name="roll-mode" id="${id}-roll" value="${id}"
        ${id === selected ? 'checked' : ''}>${label}</label>`).join('')}
    </div>${hint ? `<p class="roll-hint">${hint}</p>` : ''}` : '';
  const cost = q => `<td>Lv ${q.result.il}${q.result.temper ? ' +' + q.result.temper : ''}<small>
    ${q.cost ? glyph('shard') + number(q.cost) : 'Maxed'}</small></td>`;
  const prices = forge ? `<tr class="roll-cost"><th scope="row">Upgrade</th>${cost(qa)}${qb ? cost(qb) : ''}</tr>` : '';
  return { left, right, title, tabs, prices };
}

export function compareRolls(hero, row, options, selected, mode, forgeLevel) {
  const other = options[selected], a = row.it, b = other?.it;
  const level = Math.max(row.group.level, b?.il || 0);
  const { left, right, title, tabs, prices } = rollProjection(a, b, mode, forgeLevel, level);
  const stats = it => statsOf({ ...hero.gear, [a.slot]: it }, hero.talents, hero.lvl, hero);
  return `${other ? `<div class="roll-compare bag-filter"><label for="compare-copy">Against</label>
      <select id="compare-copy">${options.map((r, i) =>
        `<option value="${i}" ${i === selected ? 'selected' : ''}>${optionLabel(r, i)}</option>`).join('')}</select></div>` : ''}
    ${tabs}
    ${gearDelta(stats(left), stats(right || hero.gear[a.slot]))}
    <table class="roll-table"><thead><tr><th scope="col">${title}</th>
      <th scope="col">Chosen</th>${b ? `<th scope="col">${placeName[other.place]}</th>` : ''}</tr></thead>
      <tbody>${prices}${comparisonRows(hero, left, right)}</tbody></table>
    <label class="roll-level roll-ranges"><input id="show-ranges" type="checkbox"> Show affix ranges</label>`;
}

export function wireRollModes(root, compare) {
  for (const field of root.querySelectorAll('.roll-modes input')) field.onchange = () => {
    if (field.checked) compare(field.value, field.id);
  };
}

export function copyDetails(ui, row) {
  const { it, place, group, learn, build } = row;
  const h = ui.g.s, worn = h.gear[it.slot], full = h.bag.length >= BAG_SIZE;
  const { set, label, n } = inspectPiece(h, it);
  const lines = itemLines(it, n, h);
  const effect = lines.filter(l => l.kind === 'set' || l.kind === 'power')
    .map(l => `<p class="${l.kind}${l.on ? ' on' : ''}">${l.text}</p>`).join('');
  const tags = [placeName[place], group.rows.length > 1 && group.rows.length + ' copies',
    build && 'In build', it.locked && 'Locked', learn ? 'Learn on scrap' : it.myth && h.codex[it.myth] && 'Remembered'].filter(Boolean);
  if (h.wanted?.also && row.match) {
    const ids = wantedRules(h.wanted).flatMap((r, i) => matchesRoll(r, it) ? [i + 1] : []);
    tags.push((ids.length === 1 ? 'Wanted rule ' : 'Wanted rules ') + ids.join(', '));
  }
  return `<div class="roll-head" style="--c:${colorOf(it)}">${ui.icon(it)}
      <div><span>${tags.join(' · ')}</span>${ui.head(it)}</div></div>
    ${row.betterFor ? `<div class="roll-builds">Better rolls for ${row.betterFor.map(b =>
      `<button class="quiet" data-better-for="${b.index}">${b.name}</button>`).join('')}</div>` : ''}
    <div class="roll-tools">
      <button id="store-equip">Equip</button>
      <button id="store-lock" class="quiet">${glyph('lock')}${it.locked ? 'Unlock' : 'Lock'}</button>
      <button id="store-move" class="quiet" ${place === 'hold' && full ? 'disabled' : ''}>${place === 'bag' ? 'To hold' : full ? 'Bag full' : 'To bag'}</button>
      <button id="store-stats" class="quiet">Stats</button>
    </div>
    <div class="roll-extras">
      ${canImprove(it, ui.g.il()) ? `<button id="store-upgrade" class="quiet">${glyph('forge')}Plan upgrades</button>` : ''}
      ${h.builds?.length ? '<button id="store-assign" class="quiet">Use in builds…</button>' : ''}
    </div>
    <div class="roll-effects">${set?.path ? `<p><b>${set.name}</b> · ${label}</p>` : ''}${effect}${signatureText(it)}${ui.trophy(it, lines)}${tradeoffs(h, it, worn)}</div>
    <div id="roll-facts"></div>`;
}
