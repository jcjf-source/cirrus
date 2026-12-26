// Use the same pools, progress and gates as the payout. A hidden court stays
// anonymous until the clue is complete, even when filtering by equipment.
import { REGIONS, inCampaign, gate, threatLevel, setChance } from './atlas.js';
import { SIGNATURES, REGIONAL, signatureOdds } from './spoils.js';
import { MYTHICS, SETS, SLOTS, baseName, itemLevel, missingSetPieces } from './items.js';
import { realmById } from './realms.js';
import { BOSSES } from './bosses.js';
import { itemArt, bossArt } from './icons.js';

const regions = Object.keys(REGIONAL);
const courts = regions.flatMap(id => REGIONS[id]).filter(n => SIGNATURES[n.boss]);
const inventory = (s) => [...Object.values(s.gear), ...s.bag, ...s.parcel];
const name = n => BOSSES[n.boss].name.split(', ')[0];
const hidden = (c, n) => n.key === 'secret' && gate(c, n);
const choices = (entries, current) => entries.map(([key, text]) =>
  `<option value="${key}" ${key === current ? 'selected' : ''}>${text}</option>`).join('');
const regionChoices = [['', 'Both realms'], ...regions.map(id => [id, realmById[id].name])];
const slotChoices = [['', 'All slots'], ...Object.entries(SLOTS)];
const field = (id, label, entries, value) =>
  `<label>${label}<select data-hunt-field="${id}">${choices(entries, value || '')}</select></label>`;

export function sourceButton(c, n, relight = false, text = 'Show on chart') {
  const lock = gate(c, n);
  return lock ? `<div class="source-gate">${lock} to unlock</div>` :
    `<button class="main" data-track="${n.id}" data-relight="${relight}">${text}</button>`;
}

export function carryProgress(hero, boss) {
  const { chance, left } = signatureOdds(hero, boss);
  return chance === 1 ? 'Guaranteed this win' : `${Math.round(100 * chance)}% · guaranteed within ${left} wins`;
}

export function regionalPreview(hero, node, relight, il) {
  const pool = REGIONAL[node.realm], sig = SIGNATURES[node.boss];
  if (!pool || node.key === 'beyond') return '';
  if (!sig) return `<div class="local-loot">Favours ${pool.focus.toLowerCase()}</div>`;
  const myth = MYTHICS.find(m => m.id === sig.myth);
  const rare = relight ? '' :
    `<div class="court-trophy carry-rare">${itemArt(sig.slot, sig.base)}
      <div><small>Carry · ${carryProgress(hero, node.boss)}</small>
      <b>${sig.name} · Lv ${il + 1}</b><span>${sig.text}</span></div></div>`;
  return rare + `<details class="local-loot"><summary>Favoured mythic · ${myth.name}</summary>
    <span>${myth.text}</span>Each unrestricted mythic roll on victory has a 50% chance to target this power. Other rolls favour new powers and local gear.</details>`;
}

function signatures(g, t, owned) {
  const c = g.conquest;
  const rows = courts.filter(n => inCampaign(c, n) && (!t.region || t.region === n.realm)).map(n => {
    if (hidden(c, n)) return t.filterSlot ? '' : `<article><div class="source-title">${bossArt(n.boss, false)}
      <div><small>${realmById[n.realm].name}</small><h3>Hidden court</h3></div></div>${sourceButton(c, n)}</article>`;
    const sig = SIGNATURES[n.boss];
    if (t.filterSlot && sig.slot !== t.filterSlot) return '';
    const has = owned.some(q => q.signature === n.boss);
    const il = itemLevel(threatLevel(n, g.s.difficulty), g.s.lvl) + 1;
    return `<article><div class="source-title">${bossArt(n.boss)}
      <div><small>${realmById[n.realm].name} · ${n.type}</small><h3>${name(n)}</h3></div></div>
      <div class="hunt-item">${itemArt(sig.slot, sig.base)}<div><b>${sig.name}</b>
        <small>${baseName(sig)} · Lv ${il}${has ? ' · Owned' : ''}</small></div></div>
      <p>${sig.text}</p><div class="source-chance">${carryProgress(g.s, n.boss)}</div>
      ${sourceButton(c, n)}</article>`;
  });
  return { note: 'Carry the sun to hunt a boss rare. A win can replace one ordinary rare. Each hero keeps their own progress, even when they Relight a court between hunts.', rows };
}

function powers(g, t) {
  const known = g.known();
  const rows = MYTHICS.map(m => {
    const region = regions.find(id => REGIONAL[id].mythics.includes(m.id));
    if ((t.region && t.region !== region) || (t.filterSlot && t.filterSlot !== m.slot)) return '';
    const n = courts.find(n => SIGNATURES[n.boss].myth === m.id && inCampaign(g.conquest, n) && !hidden(g.conquest, n));
    return `<article><div class="source-title">${itemArt(m.slot, m.base, m.id)}
      <div><small>${SLOTS[m.slot]} · ${g.s.codex[m.id] ? 'Remembered' : known.has(m.id) ? 'Owned' : 'Undiscovered'}</small>
      <h3>${m.name}</h3></div></div><p>${m.text}</p>
      <p class="source-chance">${realmById[region].name}${n ? ' · ' + name(n) : ' · Regional pool'}</p>
      ${sourceButton(g.conquest, n || REGIONS[region][0], false, n ? 'Show court' : 'Show landing')}</article>`;
  });
  return { note: 'All mythics can drop anywhere. The listed realm favours this power. On a named court victory, each unrestricted mythic roll has a 50% chance to target it. Scrap a mythic to remember its power at the forge.', rows };
}

function sets(g, t) {
  const set = SETS.find(q => q.id === t.set) || SETS[0];
  const missing = missingSetPieces(g.s, set);
  const rows = courts.filter(n => n.set === set.id && inCampaign(g.conquest, n) && !hidden(g.conquest, n))
    .map(n => {
      const cleared = g.conquest.records[n.id], carry = setChance(n, cleared, false), relight = setChance(n, cleared, true);
      return { n, carry, relight };
    }).sort((a, b) => b.carry - a.carry).map(({ n, carry, relight }) =>
      `<article><div class="source-title">${bossArt(n.boss)}<div><small>${realmById[n.realm].name}</small>
      <h3>${name(n)}</h3></div></div><p class="source-chance">${carry === 1 ? 'First win · guaranteed' :
        (carry ? 'Carry ' + Math.round(100 * carry) + '% · ' : '') + 'Relight ' + Math.round(100 * relight) + '%'}</p>
      ${sourceButton(g.conquest, n, carry < relight)}</article>`);
  const pieces = set.pieces.map(p => `<span class="${missing.includes(p) ? '' : 'owned'}">${itemArt(p.slot, p.base, null, set.id)}
    ${SLOTS[p.slot]} · ${missing.includes(p) ? 'Missing' : 'Owned'}</span>`).join('');
  return { note: 'Featured court rewards fill missing slots first. Relighting any voyage featuring the set also raises the stakes. The ship’s hold counts towards your collection.',
    extra: `<div class="hunt-pieces">${pieces}</div>`, rows };
}

export function huntList(g, t) {
  if (t.kind === 'set') t.set ??= SETS[0].id;
  const fields = t.kind === 'set' ? field('set', 'Set', SETS.map(s => [s.id, s.name]), t.set) :
    field('region', 'Realm', regionChoices, t.region) + field('filterSlot', 'Slot', slotChoices, t.filterSlot);
  const { note, extra = '', rows } = t.kind === 'set' ? sets(g, t) : t.kind === 'power' ? powers(g, t) : signatures(g, t, inventory(g.s));
  return `<div class="trophy-picker hunt-picker">${fields}</div>${extra}<p>${note}</p>
    <div class="trophy-sources hunts">${rows.join('') || '<p>No matches here. Try another slot or realm.</p>'}</div>`;
}
