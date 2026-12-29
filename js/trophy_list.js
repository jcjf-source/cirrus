// Track any base from a gear card. The chart still checks progression and
// requires the player to sail. A locked secret keeps its name and face hidden.
import { TROPHIES, TROPHY_MODS } from './trophies.js';
import { huntList, sourceButton, pinnedLoot, changePin } from './hunts.js';
import { lootRoute } from './loot_pin.js';
import { NODES, DESCENT, inCampaign, gate, threatLevel } from './atlas.js';
import { BASES, SLOTS, STAT, itemLevel, baseStats, itemLines } from './items.js';
import { realmById, OMENS } from './realms.js';
import { BOSSES } from './bosses.js';
import { itemArt, omenArt, glyph } from './icons.js';

export function sourcesFor(slot, base, chart) {
  return Object.values(NODES).filter((node) => {
    const t = TROPHIES[node.boss];
    return node !== DESCENT && t?.slot === slot && t.base === base && inCampaign(chart, node);
  });
}

export function trophyList(ui) {
  const { g, tracking: t } = ui;
  const root = document.getElementById('pbody');
  const options = (entries, value) => entries.map(([id, name]) =>
    `<option value="${id}" ${id === value ? 'selected' : ''}>${name}</option>`).join('');
  const row = (n) => {
    const source = TROPHIES[n.boss], roll = TROPHY_MODS[source.omen],
      omen = OMENS.find((o) => o.id === source.omen), locked = gate(g.conquest, n),
      title = locked && n.key === 'secret' ? 'Hidden court' : BOSSES[n.boss].name,
      realm = n.key === 'beyond' ? 'The Beyond' : realmById[n.realm].name,
      level = itemLevel(threatLevel(n, g.s.difficulty), g.s.lvl) + 1,
      imp = itemLines({ imp: baseStats(t.slot, t.base, level), st: {} }, 0, g.s).map((l) => l.text).join(' · ');
    if (locked && n.key === 'secret') return `<article><h3>Hidden court</h3><div class="source-gate">${locked} to unlock</div></article>`;
    return `<article>
      <div class="source-title">${omenArt(source.omen)}
        <div><small>${realm} · ${n.type}</small><h3>${title}</h3></div></div>
      <p class="source-omen"><b>${omen.name}</b> · ${omen.text}</p>
      <div class="source-roll">
        <b>${roll.prefix} ${BASES[t.slot][t.base].name} · Lv ${level}</b>
        <p class="source-base">Base · ${imp}</p>
        <p>+${roll.min}–${roll.max}% ${STAT[roll.stat][0]}</p>
        <p>−${roll.loss}% ${STAT[roll.cost][0]}</p>
      </div>
      ${sourceButton(g, 'trophy', n)}
    </article>`;
  };
  document.getElementById('pname').innerHTML = `<button id="fb" aria-label="Back to gear">${glyph('back')}</button>Find loot`;
  root.className = 'v-trophies scroll';
  // Keep the inspected item selectable even if its trophy is outside this campaign.
  const bases = (slot) => BASES[slot].map((b, i) => [i, b.name])
    .filter(([i]) => (slot === t.slot && i === t.base) || sourcesFor(slot, i, g.conquest).length);
  const trophyRows = () => {
    const sources = sourcesFor(t.slot, t.base, g.conquest);
    const slots = Object.entries(SLOTS).filter(([slot]) => bases(slot).length);
    root.innerHTML = `<div class="trophy-picker">${itemArt(t.slot, t.base)}
      <label>Slot<select id="target-slot">${options(slots, t.slot)}</select></label>
      <label>Base<select id="target-base">${options(bases(t.slot), t.base)}</select></label>
    </div>
    <p>Relight a court and finish the voyage without dying. One rare becomes a trophy with three forgeable affixes and a fixed trade-off.</p>
    <div class="trophy-sources">${sources.map(row).join('') || '<p>This base has no trophy in these realms. Choose another slot or base.</p>'}</div>`;
    const select = (id, change) => {
      root.querySelector(id).onchange = (e) => {
        change(e.target.value);
        draw();
        root.querySelector(id).focus({ preventScroll: true });
      };
    };
    select('#target-slot', (value) => { t.base = bases(value)[0][0]; t.slot = value; });
    select('#target-base', (value) => { t.base = Number(value); });
  };
  const draw = () => {
    if (t.kind === 'trophy') trophyRows();
    else root.innerHTML = huntList(g, t);
    const pin = lootRoute(g.conquest, g.s.lootPin, g.s);
    const tabs = { signature: 'Boss rares', trophy: 'Trophies', set: 'Sets', power: 'Mythics' };
    root.insertAdjacentHTML('afterbegin', `<div class="hunt-tabs" role="group" aria-label="Loot source">
      ${Object.entries(tabs).map(([key, label]) => `<button class="${key === t.kind ? 'main' : ''}" data-hunt="${key}" aria-pressed="${key === t.kind}">${label}</button>`).join('')}</div>${pinnedLoot(g, pin)}`);
    const follow = root.querySelector('[data-follow]');
    if (follow) follow.onclick = () => ui.voyage(pin.next, pin.relight);
    for (const b of root.querySelectorAll('[data-pin], [data-unpin]')) b.onclick = () => {
      const key = b.dataset.pin;
      changePin(g, key);
      draw();
      const button = key && root.querySelector(`[data-pin="${key}"]`);
      (button || root.querySelector('[data-hunt][aria-pressed="true"]')).focus({ preventScroll: true });
      if (button) button.scrollIntoView({ block: 'nearest' });
    };
    for (const b of root.querySelectorAll('[data-hunt]')) b.onclick = () => {
      t.kind = b.dataset.hunt;
      draw();
      root.scrollTop = 0;
      root.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
    };
    for (const b of root.querySelectorAll('[data-hunt-field]')) b.onchange = () => {
      t[b.dataset.huntField] = b.value;
      draw();
      root.querySelector(`[data-hunt-field="${b.dataset.huntField}"]`).focus({ preventScroll: true });
    };
    for (const b of root.querySelectorAll('[data-track]')) {
      b.onclick = () => ui.voyage(NODES[b.dataset.track], b.dataset.relight !== 'false');
    }
  };
  document.getElementById('fb').onclick = () => {
    ui.tracking = null;
    ui.render();
    document.getElementById(t.back || 'find-trophy')?.focus();
  };
  draw();
}
