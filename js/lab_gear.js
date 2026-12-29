// Dev-only equipment recipes. All names, powers and ranges are resolved
// from the hero's class each time, without switching the active rule book.
import { AFF, SLOTS, TEMPER_MAX, affixPool, baseStats, canImprint, drawBase, itemsFor, raiseItem, rollAffix, starterTemplate } from './items.js';
import { SIGNATURES } from './spoils.js';
import { TROPHIES, TROPHY_MODS } from './trophies.js';
import { BOSSES } from './bosses.js';

export const LAB_MAX_IL = 200;
const slots = Object.keys(SLOTS);
const basics = ['life', 'armour', 'inc', 'dmg', 'aspd', 'gain', 'cdr', 'ms'];
const own = (o, k) => o && typeof o === 'object' && Object.hasOwn(o, k) ? o[k] : undefined;
const clamp = (n, lo, hi, fallback) => Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback;
const integer = (n, lo, hi, fallback) => Math.round(clamp(n, lo, hi, fallback));
const quality = (n, fallback = 50) => clamp(n, 0, 100, fallback);
const at = (lo, hi, pct) => pct === 0 ? lo : pct === 100 ? hi : pct === 50 ? (lo + hi) / 2 : lo + (hi - lo) * pct / 100;
const bossName = id => BOSSES[id].name.split(', ')[0];
const books = new WeakMap();
const baseLines = [[0], [1, 2], [3, 4]].map(Object.freeze);
const baseRarity = n => n === 0 || n === 1 ? n : 2;

// An option is the authority for slot, rarity, base, permitted line counts
// and powers. A recipe can never supply its own item name, stat or effect.
export function labOptions(hero, slot) {
  if (!slots.includes(slot)) return [];
  const kit = itemsFor(hero);
  if (!books.has(kit)) books.set(kit, new Map());
  const book = books.get(kit);
  if (book.has(slot)) return book.get(slot);
  const options = [];
  const add = (kind, id, name, base, group = '', minIl = 1) => {
    const lines = kind === 'base' ? baseLines[2] : kind === 'empty' || kind === 'starter' ? [0] : kind === 'myth' ? [4] : [3];
    const key = kind === 'empty' || kind === 'starter' ? kind : kind + ':' + id;
    options.push(Object.freeze({ key, kind, id, name, group, base, minIl, lines: Object.freeze(lines) }));
  };
  if (slot !== 'sword') add('empty', '', 'Empty', null);
  kit.BASES[slot].forEach((b, base) => add('base', base, b.name, base, '', b.min));
  if (slot === 'sword') add('starter', '', starterTemplate(hero?.job).name, 0);
  // Named items use their own drops and can use an advanced base at Lv 1.
  for (const set of kit.SETS) {
    const piece = set.pieces.find(p => p.slot === slot);
    if (piece) add('set', set.id, piece.name, piece.base, set.name);
  }
  for (const m of kit.MYTHICS) if (m.slot === slot) add('myth', m.id, m.name, m.base);
  for (const [id, s] of Object.entries(SIGNATURES)) {
    if (s.slot === slot) add('signature', id, s.name, s.base, bossName(id));
  }
  for (const [id, t] of Object.entries(TROPHIES)) {
    if (t.slot !== slot) continue;
    const name = TROPHY_MODS[t.omen].prefix + ' ' + kit.BASES[slot][t.base].name;
    add('trophy', id, name, t.base, bossName(id));
  }
  book.set(slot, Object.freeze(options));
  return options;
}

function affixKeys(raw, count, pool) {
  const selected = Array.isArray(raw) ? raw.slice(0, count) : [];
  return [...new Set([...selected, ...basics, ...pool])].filter(k => pool.includes(k)).slice(0, count);
}

// Only levels are retained, never stat overrides. A recut can replace a
// legal line at either forge stop. A starting weapon always begins at 1.
function forgeFields(input, recipe, minIl = 1) {
  const from = recipe.key === 'starter' ? 1 : own(input, 'raisedFrom');
  if (!Number.isInteger(from) || from < minIl || from >= recipe.il) return recipe;
  if (recipe.key !== 'starter') recipe.raisedFrom = from;
  const via = own(input, 'raisedVia');
  if (Number.isInteger(via) && from < via && via < recipe.il) recipe.raisedVia = via;
  for (const k of recipe.affixes) {
    const level = own(own(input, 'rerolled'), k);
    if (level === recipe.il || (recipe.raisedVia && level === recipe.raisedVia)) {
      (recipe.rerolled ??= {})[k] = level;
    }
  }
  return recipe;
}

function project(item, via, end, rerolled, draw) {
  for (const level of [via, end]) {
    if (!level || level <= item.il) continue;
    raiseItem(item, level);
    if (rerolled) for (const [k, at] of Object.entries(rerolled)) {
      if (at === level) item.st[k] = rollAffix(k, level, draw);
    }
  }
  return item;
}

// A missing weapon always resolves to a usable rare. Other missing slots
// are genuinely unequipped. Percentile and rolled game value are distinct:
// many positions of the slider may round to the same displayed number.
export function labSlot(hero, slot, input) {
  const options = labOptions(hero, slot);
  if (!options.length) return null;
  const selected = options.find(o => o.key === own(input, 'key')) || options[0];
  const { key, kind, id, name, base, minIl } = selected;
  const rarity = kind === 'base' ? baseRarity(own(input, 'rarity')) :
    kind === 'myth' ? 3 : kind === 'starter' ? 0 : 2;
  const option = kind === 'base' ? { ...selected, lines: baseLines[rarity] } : selected;
  const il = integer(own(input, 'il'), minIl, LAB_MAX_IL, minIl);
  const count = option.lines.includes(own(input, 'count')) ? input.count : option.lines[0];
  const pool = affixPool(slot);
  const affixes = affixKeys(own(input, 'affixes'), count, pool);
  const recipe = { key, il, temper: 0, count, affixes, rolls: {}, imprint: '' };
  const rolls = [];
  if (kind === 'empty') return { recipe, option, item: null, pool, rolls, imprints: [] };
  if (kind === 'base') recipe.rarity = rarity;

  const kit = itemsFor(hero);
  const fallback = quality(own(input, 'quality'));
  const pct = k => quality(own(own(input, 'rolls'), k), fallback);
  const draw = (a, b, k) => at(a, b, pct(k));
  forgeFields(input, recipe, minIl);
  const source = recipe.raisedFrom ?? il;
  const build = f => {
    const it = kind === 'starter' ? starterTemplate(hero?.job) : drawBase(source, rarity, slot, base, f, kit.BASES);
    for (const k of affixes) it.st[k] = rollAffix(k, source, f);
    return it.il < il ? project(it, recipe.raisedVia, il, recipe.rerolled, f) : it;
  };
  const item = build(draw);
  // Stable IDs reserved for the sandbox. No save, drop number or random
  // stream advances while an option is inspected or a slider is moved.
  item.id = Number.MAX_SAFE_INTEGER - slots.indexOf(slot);
  item.name = name;
  if (recipe.rerolled) item.recut = Object.keys(recipe.rerolled).length;
  if (kind === 'myth' || kind === 'set' || kind === 'signature') item[kind] = id;

  function record(k, label, lo, hi, value, percent = false) {
    recipe.rolls[k] = pct(k);
    rolls.push({ key: k, label, lo, hi, value, pct: recipe.rolls[k], percent });
  }
  if (item.dmg || item.arm) recipe.temper = item.temper = integer(own(input, 'temper'), 0, TEMPER_MAX, 0);
  // The starter has fixed damage and no implicit. Temper and raising
  // still apply, but there are no sliders that could alter its rolls.
  if (kind === 'starter') return { recipe, item, option, pool, rolls, imprints: [] };
  const low = build(a => a), high = build((a, b) => b);
  if (item.dmg || item.arm) {
    if (item.arm) record('arm', 'Base armour', low.arm, high.arm, item.arm);
    else {
      record('min', 'Min damage', low.dmg[0], high.dmg[0], item.dmg[0]);
      record('max', 'Max damage', low.dmg[1], high.dmg[1], item.dmg[1]);
    }
  }
  if (kind === 'trophy') {
    const mod = TROPHY_MODS[TROPHIES[id].omen];
    const roll = Math.round(draw(mod.min, mod.max, 'trophy'));
    item.trophy = { boss: id, roll };
    record('trophy', kit.STAT[mod.stat][0], mod.min / 100, mod.max / 100, roll / 100, true);
  }
  for (const k of affixes) {
    record(k, kit.STAT[k][0], low.st[k], high.st[k], item.st[k], !!kit.STAT[k][1]);
  }
  const imprints = canImprint(item) ? kit.MYTHICS.filter(m => m.slot === slot) : [];
  const imprint = imprints.find(m => m.id === own(input, 'imprint'));
  if (imprint) recipe.imprint = item.myth = imprint.id;
  return { recipe, item, option, rolls, pool, imprints };
}

// Apply a common percentile even to a recipe that has not yet chosen its
// default affixes. labSlot returns just the currently applicable fields.
export function labRoll(recipe, pct) {
  const q = quality(pct);
  const key = own(recipe, 'key');
  const il = integer(own(recipe, 'il'), 1, LAB_MAX_IL, 1);
  const imprint = own(recipe, 'imprint');
  const affixes = own(recipe, 'affixes');
  const rolls = {};
  for (const k of ['min', 'max', 'arm', 'trophy', ...Object.keys(AFF)]) {
    if (own(own(recipe, 'rolls'), k) !== undefined) rolls[k] = q;
  }
  return forgeFields(recipe, {
    key: typeof key === 'string' && /^(empty|starter|(base|set|myth|signature|trophy):[a-z0-9]+)$/.test(key) ? key : 'empty',
    il,
    rarity: baseRarity(own(recipe, 'rarity')),
    temper: integer(own(recipe, 'temper'), 0, TEMPER_MAX, 0),
    count: [0, 1, 2, 3, 4].includes(own(recipe, 'count')) ? recipe.count : 3,
    affixes: Array.isArray(affixes) ? affixes.slice(0, 4).filter(k => typeof k === 'string' && Object.hasOwn(AFF, k)) : [],
    imprint: typeof imprint === 'string' && /^[a-z]+$/.test(imprint) ? imprint : '',
    quality: q, rolls,
  });
}

export function labGear(hero, recipes) {
  const gear = {};
  for (const slot of slots) {
    const { item } = labSlot(hero, slot, own(recipes, slot));
    if (item) gear[slot] = item;
  }
  return gear;
}

// Only compare combat properties. Random names, IDs, provenance and
// inventory flags are private to the crew and do not belong in a draft.
const sameLines = (a, b) => Object.keys(a || {}).length === Object.keys(b || {}).length &&
  Object.entries(a || {}).every(([k, v]) => own(b, k) === v);
const sameFrame = (a, b) => ['slot', 'base', 'il', 'rarity', 'set', 'signature', 'myth'].every(k => a[k] === b[k]) &&
  (a.temper || 0) === (b.temper || 0) && a.trophy?.boss === b.trophy?.boss;
function sameItem(a, b) {
  if (!a || !b) return !a && !b;
  return sameFrame(a, b) && a.arm === b.arm && sameLines(a.dmg, b.dmg) && sameLines(a.imp, b.imp) &&
    sameLines(a.st, b.st) && a.trophy?.roll === b.trophy?.roll;
}

export function labGearDifferences(hero, gear, recipes) {
  const copy = labGear(hero, recipes);
  return slots.filter(slot => !sameItem(own(gear, slot), copy[slot]));
}

function rollValue(it, key) {
  if (key === 'min' || key === 'max') return it.dmg?.[key === 'min' ? 0 : 1];
  if (key === 'arm') return it.arm;
  if (key === 'trophy') return Number.isFinite(it.trophy?.roll) ? it.trophy.roll / 100 : undefined;
  return own(it.st, key);
}

function fitRolls(hero, slot, it, { recipe, rolls }) {
  const targets = {};
  for (const { key, lo, hi, percent } of rolls) {
    const v = rollValue(it, key);
    if (!Number.isFinite(v) || hi <= lo) continue;
    const step = percent ? 100 : 1;
    const target = Math.round(clamp(v, lo, hi, lo) * step) / step;
    recipe.rolls[key] = quality(100 * (target - lo) / (hi - lo));
    targets[key] = { min: 0, max: 100, target };
  }
  // The game rounds after scaling. Interpolating between rounded endpoints
  // can miss a half-step tie by one point. Check against the actual roller
  // and bisect any missed values together, even for high-level flat stats.
  for (let i = 0; rolls.length && i < 48; i++) {
    let exact = true;
    for (const { key, value, pct } of labSlot(hero, slot, recipe).rolls) {
      const range = targets[key];
      if (!range || value === range.target) continue;
      if (value < range.target) range.min = pct;
      else range.max = pct;
      recipe.rolls[key] = (range.min + range.max) / 2;
      exact = false;
    }
    if (exact) break;
  }
  return recipe;
}

// Each roll is rounded *before* a raise. Test the small set of possible
// rounded source values by binary search through the actual forge. This
// avoids trying to fit sliders across unreachable gaps for every history.
function reaches(row, target, from, via, end) {
  const { key, percent } = row;
  if (!Number.isFinite(target)) return false;
  const unit = percent ? 100 : 1;
  if (from === end || key === 'trophy') {
    return target >= row.lo && target <= row.hi && Math.round(target * unit) / unit === target;
  }
  let lo = Math.round(row.lo * unit), hi = Math.round(row.hi * unit);
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const sample = { il: from, st: {} };
    if (key === 'arm') sample.arm = mid;
    else if (key === 'min' || key === 'max') sample.dmg = [mid, mid];
    else sample.st[key] = mid / unit;
    const result = rollValue(project(sample, via, end), key);
    if (result === target) return true;
    if (result < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return false;
}

// Campaign gear records raises and recuts but not their levels. Prefer a
// single raise, then search two-step routes through campaign levels. Even
// an unmatched Lv 200 item costs at most 199 direct and 1128 paired probes.
// Only initial capture searches. All subsequent previews use the recipe.
function forgeCopy(hero, slot, it, current) {
  const { recipe, option } = current, end = recipe.il;
  const starter = option.kind === 'starter';
  if (end <= option.minIl || !sameFrame(it, current.item) || !!current.item.arm !== !!it.arm ||
      !current.rolls.every(row => Number.isFinite(rollValue(it, row.key)))) return;
  // Reject extra or missing fields once, before trying any forge routes.
  for (const field of ['st', 'imp', 'dmg']) {
    const keys = Object.keys(current.item[field] || {});
    if (keys.length !== Object.keys(it[field] || {}).length ||
        keys.some(k => !Number.isFinite(own(it[field], k)))) return;
  }
  const bases = itemsFor(hero).BASES;
  const implicit = new Map();
  const levels = new Map([[end, current]]);
  const atLevel = il => {
    if (!levels.has(il)) levels.set(il, labSlot(hero, slot, { ...recipe, il }));
    return levels.get(il);
  };
  const recuts = integer(it.recut, 0, recipe.count, 0) + (it.graft ? 1 : 0);
  const tryPath = (from, via) => {
    if (!implicit.has(from)) implicit.set(from, starter ? {} : baseStats(slot, option.base, from, bases));
    const fixed = { il: from, st: {}, imp: { ...implicit.get(from) } };
    if (starter) fixed.dmg = atLevel(from).item.dmg;
    project(fixed, via, end);
    if (!sameLines(fixed.imp, it.imp) || (starter && !sameLines(fixed.dmg, it.dmg))) return;
    let remaining = recuts;
    const rerolled = {};
    for (const [index, row] of atLevel(from).rolls.entries()) {
      const target = rollValue(it, row.key);
      if (reaches(row, target, from, via, end)) continue;
      if (!remaining || !recipe.affixes.includes(row.key)) return;
      if (via && reaches(atLevel(via).rolls[index], target, via, null, end)) rerolled[row.key] = via;
      else if (reaches(current.rolls[index], target, end, null, end)) rerolled[row.key] = end;
      else return;
      remaining--;
    }
    const model = labSlot(hero, slot, { ...recipe, raisedFrom: from, raisedVia: via, rerolled });
    const candidate = fitRolls(hero, slot, it, model);
    if (sameItem(labSlot(hero, slot, candidate).item, it)) return candidate;
  };
  const last = starter ? 1 : end - 1;
  for (let from = option.minIl; from <= last; from++) {
    const direct = tryPath(from);
    if (direct) return direct;
  }
  for (let via = option.minIl + 1; via < end && via <= 48; via++) {
    for (let from = option.minIl; from < via && from <= last; from++) {
      const paired = tryPath(from, via);
      if (paired) return paired;
    }
  }
}

export function labItemRecipe(hero, slot, it) {
  if (!it || it.slot !== slot) return labSlot(hero, slot).recipe;
  const starter = slot === 'sword' && it.base === 0 && it.rarity === 0 && !Object.keys(it.imp || {}).length;
  const kind = it.set ? 'set' : it.signature ? 'signature' : it.trophy ? 'trophy' : it.rarity === 3 ? 'myth' : 'base';
  const id = kind === 'trophy' ? it.trophy.boss : it[kind];
  const key = starter ? 'starter' : typeof id === 'string' || Number.isInteger(id) ? kind + ':' + id : '';
  const affixes = Object.keys(it.st || {});
  const input = { key, rarity: it.rarity, il: it.il, temper: it.temper, count: affixes.length, affixes, imprint: it.myth };
  const current = labSlot(hero, slot, input);
  if (it.raised && current.item) return forgeCopy(hero, slot, it, current) ?? fitRolls(hero, slot, it, current);
  return fitRolls(hero, slot, it, current);
}

export function labRecipes(hero, gear, previous) {
  return Object.fromEntries(slots.map(slot => {
    const it = own(gear, slot), old = own(previous, slot);
    // Several possible forge levels can produce identical numbers. Keep
    // the chosen level when a different slot or just temper has changed.
    if (it && (old?.raisedFrom || old?.raisedVia)) {
      const prior = labSlot(hero, slot, { ...old, temper: it.temper });
      if (sameItem(it, prior.item)) return [slot, prior.recipe];
    }
    const next = labItemRecipe(hero, slot, it);
    // A single game value spans a range of slider positions. Prefer the
    // player's actual setting if it still gives the same roll. Changing
    // temper, locking an item or replacing a different slot needn't move it.
    if (old?.key === next.key) {
      const suggested = labSlot(hero, slot, { ...next, rolls:old.rolls });
      const current = labSlot(hero, slot, next);
      for (const [i,row] of current.rolls.entries()) {
        if (own(old.rolls,row.key) !== undefined && suggested.rolls[i].value === row.value) {
          next.rolls[row.key] = suggested.recipe.rolls[row.key];
        }
      }
    }
    return [slot,next];
  }));
}

// The chosen suit wins overlaps. Its partner can fill only the free slots,
// leaving exactly the legal secondary bonuses for that pair.
export function labSuit(hero, setId, il, hybrid = false) {
  const { SETS } = itemsFor(hero);
  const main = SETS.find(s => s.id === setId);
  const partner = hybrid === true && main?.path && SETS.find(s => s.path === main.path && s !== main);
  return Object.fromEntries(slots.map(slot => {
    const set = [main, partner].find(s => s && s.pieces.some(p => p.slot === slot));
    const key = set ? 'set:' + set.id : 'base:0';
    return [slot, labSlot(hero, slot, { key, il }).recipe];
  }));
}
