// Use the same pools, progress and gates as the payout. A hidden court stays
// anonymous until the clue is complete, even when filtering by equipment.
import { inCampaign, gate, threatLevel, setChance } from './atlas.js';
import { SIGNATURES, REGIONAL, signatureOdds } from './spoils.js';
import { MYTHICS, SETS, SLOTS, baseName, itemLevel, missingSetPieces } from './items.js';
import { PATHS } from './paths.js';
import { pieceKey } from './set_hunts.js';
import { setStyle, setMatches } from './set_catalogue.js';
import { realmById } from './realms.js';
import { BOSSES } from './bosses.js';
import { itemArt, bossArt, isleArt } from './icons.js';
import { PALETTES } from './data.js';
import { localNodes, hiddenCourt as hidden, localPool, powerSource, lootRoute, pinProgress, piecePool } from './loot_pin.js';

const regions = Object.keys(REGIONAL);
const courts = localNodes.filter(n => SIGNATURES[n.boss]);
const inventory = (s) => [...Object.values(s.gear), ...s.bag, ...s.parcel];
const name = n => n.boss ? BOSSES[n.boss].name.split(', ')[0] : n.name;
const choices = (entries, current) => entries.map(([key, text]) =>
  `<option value="${key}" ${key === current ? 'selected' : ''}>${text}</option>`).join('');
const regionChoices = [['', 'Both realms'], ...regions.map(id => [id, realmById[id].name])];
const slotChoices = () => [['', 'All slots'], ...Object.entries(SLOTS)];
const field = (id, label, entries, value) =>
  `<label>${label}<select data-hunt-field="${id}">${choices(entries, value || '')}</select></label>`;

export function sourceButton(g, kind, n, power) {
  const key = kind + '/' + (power || n.id);
  const route = lootRoute(g.conquest, key, g.s), lock = gate(g.conquest, n);
  const why = lock ? `<div class="source-gate">${lock} to unlock</div>` : '';
  if (!route) return why;
  const pinned = key === g.s.lootPin;
  const text = lock ? 'Show next step' : 'Show on chart';
  const action = pinned ? 'Unpin' : 'Pin';
  return why + `<div class="source-actions">
    <button class="main" data-track="${route.next.id}" data-relight="${route.relight}">${text}</button>
    <button class="quiet" data-pin="${key}" aria-pressed="${pinned}" aria-label="${action} ${pinProgress(g.s, route).title} · ${name(n)}">${action}</button></div>`;
}

export function pinnedLoot(g, pin) {
  if (!pin) return '';
  const { source, next, kind, relight } = pin;
  const { item, set, myth, title, status } = pinProgress(g.s, pin);
  const locked = next !== source;
  const rate = kind === 'set' ? setChance(source, g.conquest.records[source.id], relight) : 0;
  const pool = piecePool(g.s, pin.piece);
  const missing = pool && !pool.eligible ? ` · ${pool.count} missing ${pool.count === 1 ? 'piece' : 'pieces'} first` : '';
  const note = kind === 'path'
    ? (locked ? 'Next · ' + name(next) + ' → ' : '') + name(source) + ' · ' + (pin.piece ? 'Guaranteed every clear' : item.name)
    : locked ? 'Next · ' + name(next) : [name(source), relight ? 'Relight' : 'Carry sun',
    kind === 'signature' ? carryProgress(g.s, source.boss) : kind === 'trophy' ? 'Deathless' :
      rate ? Math.round(100 * rate) + (pin.piece ? '% for a set piece' : '%') :
        source.boss ? 'Favoured mythic' : 'Regional pool'].join(' · ');
  return `<section class="loot-pin" aria-label="Pinned loot">
    ${itemArt(item.slot, item.base, myth, set)}<div>
      <small>Pinned · ${locked && !pin.piece && kind !== 'path' ? name(source) : status || SLOTS[item.slot]}</small>
      <b>${title}</b><span>${note}${missing}</span></div>
    <div class="pin-buttons"><button class="quiet" data-follow>Show route</button>
      <button class="quiet" data-unpin>Unpin</button></div>
  </section>`;
}

export function changePin(g, key) {
  const pin = lootRoute(g.conquest, key, g.s);
  if (pin && pin.key !== g.s.lootPin) g.s.lootPin = pin.key;
  else delete g.s.lootPin;
  g.save();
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
      <div><small>${realmById[n.realm].name}</small><h3>Hidden court</h3></div></div>${sourceButton(g, 'signature', n)}</article>`;
    const sig = SIGNATURES[n.boss];
    if (t.filterSlot && sig.slot !== t.filterSlot) return '';
    const has = owned.some(q => q.signature === n.boss);
    const il = itemLevel(threatLevel(n, g.s.difficulty), g.s.lvl) + 1;
    return `<article><div class="source-title">${bossArt(n.boss)}
      <div><small>${realmById[n.realm].name} · ${n.type}</small><h3>${name(n)}</h3></div></div>
      <div class="hunt-item">${itemArt(sig.slot, sig.base)}<div><b>${sig.name}</b>
        <small>${baseName(sig)} · Lv ${il}${has ? ' · Owned' : ''}</small></div></div>
      <p>${sig.text}</p><div class="source-chance">${carryProgress(g.s, n.boss)}</div>
      ${sourceButton(g, 'signature', n)}</article>`;
  });
  return { note: 'Carry the sun to hunt a boss rare. A win can replace one ordinary rare. Each hero keeps their own progress, even when they Relight a court between hunts.', rows };
}

function powers(g, t) {
  const known = g.known();
  const rows = MYTHICS.map(m => {
    const region = localPool(m.id);
    if ((t.region && t.region !== region) || (t.filterSlot && t.filterSlot !== m.slot)) return '';
    const n = powerSource(g.conquest, m.id);
    return `<article><div class="source-title">${itemArt(m.slot, m.base, m.id)}
      <div><small>${SLOTS[m.slot]} · ${g.s.codex[m.id] ? 'Remembered' : known.has(m.id) ? 'Owned' : 'Undiscovered'}</small>
      <h3>${m.name}</h3></div></div><p>${m.text}</p>
      <p class="source-chance">${realmById[region].name}${n.boss ? ' · ' + name(n) : ' · Regional pool'}</p>
      ${sourceButton(g, 'power', n, m.id)}</article>`;
  });
  return { note: 'All mythics can drop anywhere. The listed realm favours this power. On a named court victory, each unrestricted mythic roll has a 50% chance to target it. Scrap a mythic to remember its power at the forge.', rows };
}

function pathRows(g, set, missing) {
  const { s, conquest } = g, path = PATHS[s.job][set.path];
  const active = setMatches(set, s);
  const note = `${path.name} · ${setStyle(set)}. ${active ? set.hint : 'Switch to this path to activate the bonuses.'}
    Pin the set to earn missing pieces in either realm, in any order. Pin one piece to earn a new copy on every clear. Either sun works.`;
  const all = 'path/' + set.id;
  const pinned = s.lootPin === all;
  const extra = missing.length ? `<button data-pin="${all}" class="main" aria-pressed="${pinned}">${pinned ? 'Unpin' : 'Pin'} set · ${4 - missing.length}/4 owned</button>`
    : '<p>All four pieces owned</p>';
  const rows = set.pieces.map(p => {
    const key = 'piece/' + pieceKey(p), mine = s.lootPin === key;
    const { source, next } = lootRoute(conquest,key,s);
    const tracked = mine || pinned && missing.includes(p);
    return `<article><div class="source-title">${itemArt(p.slot,p.base,null,set.id)}
      <div><small>${SLOTS[p.slot]} · ${missing.includes(p) ? 'Missing' : 'Owned'}</small>
      <h3>${p.name}</h3></div></div>
      <p class="source-chance">${name(source)} · ${tracked ? 'Guaranteed' : 'Pin to earn'}</p>
      <div class="source-actions">
      ${tracked ? `<button class="main" data-track="${next.id}" data-relight="false">${source === next ? 'Show on chart' : 'Show next step'}</button>` : ''}
      <button class="quiet" data-pin="${key}" aria-pressed="${mine}" aria-label="${mine ? 'Unpin' : 'Pin'} ${p.name}">${mine ? 'Unpin' : 'Pin piece'}</button></div></article>`;
  });
  return { note, rows, extra };
}

function sets(g, t) {
  const set = SETS.find(q => q.id === t.set) || SETS[0];
  const missing = missingSetPieces(g.s, set);
  if (set.path) return pathRows(g,set,missing);
  const rows = localNodes.filter(n => n.set === set.id && inCampaign(g.conquest, n) && !hidden(g.conquest, n))
    .map(n => {
      const cleared = g.conquest.records[n.id], carry = setChance(n, cleared, false), relight = setChance(n, cleared, true);
      return { n, carry, relight, locked: !!gate(g.conquest, n) };
    }).sort((a, b) => a.locked - b.locked || b.carry - a.carry || Number(!!b.n.boss) - Number(!!a.n.boss))
    .map(({ n, carry, relight }) =>
      `<article><div class="source-title">${n.boss ? bossArt(n.boss) : isleArt(PALETTES[n.pal], n.key, n.id)}
      <div><small>${realmById[n.realm].name} · ${n.type}</small>
      <h3>${name(n)}</h3></div></div><p class="source-chance">${carry === 1 ? 'First win · guaranteed' :
        (carry ? 'Carry ' + Math.round(100 * carry) + '% · ' : '') + 'Relight ' + Math.round(100 * relight) + '%'}</p>
      ${sourceButton(g, 'set', n)}</article>`);
  const pieces = set.pieces.map(p => `<span class="${missing.includes(p) ? '' : 'owned'}">${itemArt(p.slot, p.base, null, set.id)}
    ${SLOTS[p.slot]} · ${missing.includes(p) ? 'Missing' : 'Owned'}</span>`).join('');
  return { note: 'Featured rewards fill missing slots first. Pin a voyage to follow the best odds as you clear it. The ship’s hold counts towards your collection.',
    extra: `<div class="hunt-pieces">${pieces}</div>`, rows };
}

export function huntList(g, t) {
  if (t.kind === 'set') t.set ??= SETS[0].id;
  const fields = t.kind === 'set' ? field('set', 'Set', SETS.map(s => [s.id, s.path ? PATHS[s.job][s.path].name + ' · ' + s.name : s.name]), t.set) :
    field('region', 'Realm', regionChoices, t.region) + field('filterSlot', 'Slot', slotChoices(), t.filterSlot);
  const { note, extra = '', rows } = t.kind === 'set' ? sets(g, t) : t.kind === 'power' ? powers(g, t) : signatures(g, t, inventory(g.s));
  return `<div class="trophy-picker hunt-picker">${fields}</div>${extra}<p>${note}</p>
    <div class="trophy-sources hunts">${rows.join('') || '<p>No matches here. Try another slot or realm.</p>'}</div>`;
}
