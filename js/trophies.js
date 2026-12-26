// A Relit court stakes one named base on a deathless voyage. Each extra
// omen must threaten the Gladiator even in a duel without summoned enemies.
// Percentages are whole numbers so an exported roll survives raising and import.
export const TROPHY_MODS = {
  swift:  { prefix: 'Fleet',      stat: 'aspd',   min: 13, max: 19, cost: 'lifep',  loss: 7 },
  tough:  { prefix: 'Ironbound',  stat: 'lifep',  min: 15, max: 22, cost: 'ms',     loss: 6 },
  glare:  { prefix: 'Sunstruck',  stat: 'bossd',  min: 26, max: 38, cost: 'lifep',  loss: 9 },
  ash:    { prefix: 'Ashen',      stat: 'execute', min: 30, max: 46, cost: 'aspd',   loss: 6 },
  dry:    { prefix: 'Parched',    stat: 'crit',   min:  8, max: 12, cost: 'flaskp', loss: 12 },
  thin:   { prefix: 'Hollow',     stat: 'critd',  min: 34, max: 50, cost: 'gain',   loss: 10 },
  breath: { prefix: 'Breathless', stat: 'afterd', min: 30, max: 45, cost: 'cdr',    loss: 6 },
};

// Saved items refer to these stable boss IDs. Base numbers are the same as
// those on ordinary items. Several courts offer different takes on one base.
const target = (slot, base, omen) => ({ slot, base, omen });
export const TROPHIES = {
  // Halcyon Shelf
  pascal:     target('sword', 0, 'glare'),
  doves:      target('gloves', 0, 'swift'),
  parasol:    target('helm', 1, 'dry'),
  guest:      target('boots', 1, 'breath'),
  aurelienne: target('sword', 1, 'ash'),
  // Painted Orchards
  widow:      target('sword', 2, 'dry'),
  pippin:     target('ring', 1, 'tough'),
  gleaner:    target('gloves', 4, 'thin'),
  banquet:    target('chest', 3, 'ash'),
  stag:       target('helm', 0, 'glare'),
  // Thousand Lamps
  wick:       target('amulet', 3, 'dry'),
  bailiff:    target('chest', 0, 'tough'),
  snuffer:    target('boots', 0, 'swift'),
  uncounted:  target('ring', 0, 'thin'),
  lamp:       target('sword', 3, 'ash'),
  // Choir Stair
  precentor:  target('amulet', 2, 'thin'),
  clapper:    target('sword', 3, 'glare'),
  soloist:    target('helm', 2, 'breath'),
  rest:       target('gloves', 2, 'dry'),
  choir:      target('chest', 2, 'swift'),
  // Silent Sea
  anchorite:  target('boots', 2, 'tough'),
  pearls:     target('amulet', 0, 'dry'),
  undertow:   target('gloves', 3, 'glare'),
  lighthouse: target('helm', 4, 'ash'),
  vesper:     target('sword', 5, 'breath'),
  // Court of Hours
  borrower:   target('amulet', 4, 'breath'),
  twins:      target('ring', 2, 'swift'),
  courier:    target('boots', 3, 'thin'),
  yesterday:  target('chest', 1, 'dry'),
  meridian:   target('sword', 1, 'swift'),
  // Ivory Throne
  standard:   target('gloves', 1, 'tough'),
  measure:    target('chest', 4, 'breath'),
  juror:      target('ring', 4, 'dry'),
  armour:     target('helm', 1, 'tough'),
  duel:       target('sword', 4, 'glare'),
  // Foundry of Wings
  riveter:    target('gloves', 1, 'swift'),
  quench:     target('chest', 3, 'tough'),
  flight:     target('boots', 1, 'glare'),
  feather:    target('helm', 3, 'thin'),
  oria:       target('sword', 0, 'swift'),
  // Archive of Names
  index:      target('ring', 3, 'thin'),
  binder:     target('gloves', 3, 'breath'),
  errata:     target('helm', 4, 'dry'),
  unwritten:  target('boots', 4, 'ash'),
  redactor:   target('sword', 4, 'dry'),
  // Winter Basilica
  sexton:     target('amulet', 1, 'dry'),
  bear:       target('chest', 0, 'glare'),
  skater:     target('boots', 3, 'swift'),
  stranger:   target('ring', 1, 'ash'),
  yselle:     target('helm', 2, 'tough'),
  // Garden of Eclipses
  heliotrope: target('ring', 0, 'glare'),
  grafter:    target('gloves', 4, 'ash'),
  umbel:      target('amulet', 3, 'thin'),
  root:       target('chest', 2, 'tough'),
  gardeners:  target('sword', 2, 'swift'),
  // The Unsetting
  horizon:    target('sword', 5, 'glare'),
  herald:     target('ring', 4, 'thin'),
  minute:     target('amulet', 4, 'swift'),
  evening:    target('boots', 4, 'breath'),
  dragon:     target('sword', 4, 'ash'),
  // The Beyond
  collector:    target('chest', 4, 'dry'),
  shipbreaker:  target('gloves', 0, 'glare'),
  below:        target('amulet', 2, 'breath'),
  seat:         target('helm', 0, 'thin'),
  cartographer: target('ring', 2, 'breath'),
  nightfall:    target('sword', 2, 'thin'),
};

// Old mid-voyage saves may have drawn a different Relight omen. Only wager
// the item if this voyage actually carries the court's extra omen.
export function trophyTarget(s) {
  if (s.sun !== 'relight' || !s.boss || s.first || s.finished || s.length === null) return;
  const target = TROPHIES[s.boss];
  if (target && s.omens.at(-1) === target.omen) return target;
}

export function validTrophy(it) {
  const t = it.trophy;
  if (!t || typeof t.boss !== 'string' || !Object.hasOwn(TROPHIES, t.boss)) return false;
  const target = TROPHIES[t.boss], mod = TROPHY_MODS[target.omen];
  return !it.set && it.rarity === 2 && it.slot === target.slot && it.base === target.base &&
    Number.isInteger(t.roll) && t.roll >= mod.min && t.roll <= mod.max;
}

export function trophyStats(it) {
  if (!it.trophy) return {};
  const mod = TROPHY_MODS[TROPHIES[it.trophy.boss].omen];
  return { [mod.stat]: it.trophy.roll / 100, [mod.cost]: -mod.loss / 100 };
}
