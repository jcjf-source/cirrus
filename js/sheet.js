// Derive the same permanent sheet for worn gear, one candidate or a saved
// build. Never swap the live character just to get a comparison.
import { setsFor, ORDER, SKILLS, STAT, MYTHICS, TALENTS, itemLines, levelStats, statsOf, temperMul, armourAt, className, weaponName } from './data.js';
import { setMatches } from './set_catalogue.js';
import { wornSets } from './set_labels.js';
import { SIGNATURES } from './spoils.js';
import { pathId, pathOf, pathRank, techniqueId } from './paths.js';
import { fragmentInfo, omenName } from './fragments.js';
import { DODGE_TIME, dodgeRate, flaskFactor, skillPreview } from './skill_rules.js';

const format = (value, decimals = 1) => Number(value.toFixed(decimals)).toLocaleString('en-GB');
const places = unit => unit === '×' || unit === 's' ? 2 : 1;
const visible = (v, unit) => Number((unit === '%' ? v * 100 : v).toFixed(places(unit))) || 0;
const suffix = unit => unit === '%' || unit === 's' ? unit : '';
const sources = {
  life: ['life', 'lifep'], roll: ['dmg'], critFactor: ['critd'], reduction: ['armour'],
  recovery: ['regen', 'regenp'], dodge: ['dodger', 'immovable', 'thread'], flask: ['flaskp', 'bottled'], skillcrit: ['crit'],
};
export const statText = (v, unit) => (unit === '×' ? '×' : '') + visible(v, unit).toLocaleString('en-GB') + suffix(unit);

// Subtract the two displayed values, retaining the precision of their unit.
// A critical multiplier of ×2.13 against ×2.10 should read +0.03.
export function statDelta(now, old, unit) {
  if (old == null) return '';
  const d = visible(now, unit) - visible(old, unit);
  return d ? (d > 0 ? '+' : '−') + format(Math.abs(d), places(unit)) + suffix(unit) : '';
}

function breakdown(hero, stats) {
  const byKey = {};
  function add(key, from, value, unit) {
    if (!value) return;
    const signed = (unit === '×' ? '' : value > 0 ? '+' : '−') + statText(Math.abs(value), unit || (STAT[key]?.[1] ? '%' : ''));
    (byKey[key] ??= []).push({ from, text: signed });
  }
  function collect(q, name) {
    for (const [key, v] of Object.entries(q || {})) {
      if (key === 'immovable') add(key, name + ' · recharge time', 0.5, '%');
      else if (key === 'thread') add(key, name + ' · recharge time', 0.25, '%');
      else if (key === 'bottled') add(key, name + ' · total healing', -0.2, '%');
      else add(key, name, v, ['regenp', 'dodger', 'killheal', 'bleedm', 'crowd', 'sipx', 'cd_roar', 'cd_chain',
        'cd_leap', 'charged', 'duel', 'twist', 'lastdrop'].includes(key) ? '%' : '');
    }
  }
  const base = levelStats(hero.lvl);
  add('life', 'Level ' + hero.lvl, base.life);
  add('inc', 'Level ' + hero.lvl, base.inc);
  add('crit', className(hero), base.crit);
  add('critd', 'Base multiplier', 1.5 + base.critd, '×');
  for (const item of Object.values(hero.gear)) {
    for (const line of itemLines(item, stats.sets[item.set] || 0, hero)) {
      if (line.k) {
        const suffix = line.kind === 'imp' ? ' · base' : line.kind === 'trophy' ? ' · trophy' : '';
        add(line.k, item.name + suffix, line.v);
      }
    }
    if (item.arm) add('armour', item.name + ' · base', Math.round(item.arm * temperMul(item)));
    if (item.dmg) {
      const text = item.dmg.map(v => format(v * temperMul(item))).join('–');
      (byKey.dmg ??= []).unshift({ from: item.name + ' · ' + (hero.job === 'gladiator' ? 'blade' : weaponName(hero).toLowerCase()), text });
    }
  }
  for (const set of setsFor(hero)) for (const row of set.rows) {
    if (stats.sets[set.id] >= row.n && setMatches(set, hero)) collect(row.st, set.name + ' (' + row.n + ')');
  }
  for (const k of Object.keys(hero.talents)) collect(TALENTS[k].st, TALENTS[k].name);
  if (stats.reserved) add('life', TALENTS.dK.name + ' · reserved', -stats.reserved);
  return byKey;
}

// Each power has a stable comparison key. Include the trophy roll and
// fragment face so swapping two copies of the same base can show a change.
export function activePowers(hero, stats) {
  const rows = {};
  const add = (id, name, text) => { rows[id] = { name, text }; };
  const id = pathId(hero), path = pathOf(hero);
  path.talents.slice(0, pathRank(hero)).forEach(([name, text], i) =>
    add((hero.job === 'huntsman' ? 'hunt.' : 'path.') + id + '.' + i, path.name + ' · ' + name, text));
  for (const it of Object.values(hero.gear)) {
    if (it.signature) add('sig.' + it.signature, it.name, SIGNATURES[it.signature].text);
    if (it.myth) {
      const myth = MYTHICS.find(m => m.id === it.myth);
      add('myth.' + it.myth, myth.name, myth.text);
    }
    if (it.trophy) add('trophy.' + it.trophy.boss + '.' + it.trophy.roll, it.name,
      itemLines(it, 0, hero).filter(line => line.kind === 'trophy').map(line => line.text).join(' · '));
  }
  for (const set of setsFor(hero)) for (const row of set.rows) {
    if (stats.sets[set.id] >= row.n && setMatches(set, hero)) add(set.id + '.' + row.n, set.name + ' (' + row.n + ')', row.text);
  }
  for (const k of Object.keys(hero.talents)) {
    const t = TALENTS[k];
    if (t.key || t.crown || t.conditional || t.st?.stormeye || t.st?.payback || t.st?.moonlit || t.st?.footfall || t.st?.libation || t.st?.secondKnell ||
        t.st?.secondwind || t.st?.deepcut || t.st?.lifeline || t.st?.rollgain || t.st?.toast || t.st?.roargain || t.st?.combo)
      add('star.' + k, t.name, t.text);
  }
  const gem = hero.socket;
  if (gem) add([gem.id, gem.skill, gem.eclipse].join('.'), omenName(gem.id) + ' · ' +
    (gem.eclipse ? 'Eclipse' : 'Light') + ' · ' + SKILLS[gem.skill].name, fragmentInfo(hero, gem.id)[gem.eclipse ? 'dark' : 'light']);
  return rows;
}

export function heroSheet(hero, threat, field = 1) {
  const s = statsOf(hero.gear, hero.talents, hero.lvl, hero);
  const byKey = breakdown(hero, s);
  const skills = Object.fromEntries(ORDER.map(key => {
    const id = hero.mods[key], ability = SKILLS[key];
    return [key, { ...skillPreview(s, key, id), mod: ability.mods.find(m => m.id === id)?.name,
      technique: techniqueId(hero, key),
      locked: hero.lvl < ability.lvl }];
  }));
  const groups = {};
  const row = (title, id, label, value = s[id] || 0, unit = '%', note = '') => {
    const lines = (sources[id] || [id]).flatMap(k => byKey[k] || []);
    (groups[title] ??= {})[id] = { label, value, unit, note, lines };
  };
  const bow = hero.job === 'huntsman', offence = weaponName(hero), defence = 'Survival', speed = 'Movement and resources', bonus = 'Conditional damage';
  row(offence, 'dps', 'Estimated ' + offence.toLowerCase() + ' DPS', Math.round(s.dps), '', 'Based on average weapon damage, attack speed and critical hits.' +
    (s.quiver ? ' Includes the 20% shot penalty from Deep Quiver.' : '') +
    (s.naked ? ' Includes the 40% bonus from Naked to the Sky.' : '') + ' Combos, powers and enemy defences vary in combat.');
  row(offence, 'roll', 'Average weapon roll', (s.min + s.max) / 2, '', 'Includes flat damage and tempering, before percentage bonuses.');
  row(offence, 'inc', 'Damage bonus');
  row(offence, 'aspd', 'Attack speed bonus');
  row(offence, 'crit', offence + ' critical chance', s.crit, '%', s.perfect ? TALENTS.pK.name + ' removes random weapon criticals. Guaranteed criticals still work.' : 'Capped at 80%.');
  row(offence, 'skillcrit', 'Skill critical chance', s.skillcrit, '%', 'Direct skill hits only. Capped at 80%.');
  row(offence, 'critFactor', 'Critical multiplier', 1.5 + s.critd, '×');
  row(offence, 'echo', bow ? 'Double shot chance' : 'Double swing chance');
  row(offence, 'area', 'Area bonus');
  row(defence, 'life', 'Maximum life', s.life, '', s.fourth ? 'The Fourth Voice reserves 25% after all life bonuses.' : 'Flat bonuses apply before percentage bonuses.');
  row(defence, 'armour', 'Armour', s.armour, '', s.naked ? 'Naked to the Sky removes all armour.' : '');
  const half = armourAt(threat) * field;
  row(defence, 'reduction', 'Armour reduction', s.armour / (s.armour + half), '%',
    (field > 1 ? 'With enemy scaling, ' : 'At Threat ' + (threat + 1) + ', ') +
      Math.round(half).toLocaleString('en-GB') + ' armour halves a hit. Other defences apply separately.');
  row(defence, 'evade', 'Evade chance', s.evade, '%', 'Capped at 35%.');
  row(defence, 'loh', 'Life per hit', s.loh, '', 'Direct hits only. During bosses, hit healing and regeneration share a 5% life reserve that refills by 2% of maximum life per second.');
  row(defence, 'recovery', 'Life per second', s.regen + (s.regenp || 0) * s.life, '', 'Shares the boss healing limit with life per hit. Duskwater and healing on kills are separate.');
  row(defence, 'killheal', 'Life per kill', s.killheal || 0, '%', 'Tide enemies grant a quarter of this.');
  row(defence, 'flask', 'Duskwater healing', s.myth.oath ? 0 : 0.5 * flaskFactor(s), '%',
    s.myth.oath ? 'The Broken Oath replaces healing with a damage bonus.' :
      'Percentage of maximum life per drink, before omens.' + (s.bottled ? ' Half arrives immediately.' : ''));
  row(defence, 'sipx', 'Duskwater refill bonus', s.sipx || 0, '%', 'Extra refill progress from kills.');
  row(speed, 'ms', 'Movement speed bonus');
  row(speed, 'rush', 'Speed after a kill', s.rush, '%', 'Lasts three seconds.');
  row(speed, 'dodge', 'Dodge recovery', DODGE_TIME / dodgeRate(s, false), 's', s.motion ? 'Two charges. Time per charge, before omens.' : 'Time per charge, before omens.');
  row(speed, 'cdr', 'Cooldown reduction', s.cdr, '%', 'Capped at 50%. Individual skill modifiers apply separately.');
  row(speed, 'gain', 'Umbra gain bonus');
  row(speed, 'umr', 'Umbra per second', s.umr, '');
  row(speed, 'luck', 'Better loot');
  row(speed, 'shards', 'Extra shards');
  row(bonus, 'bossd', 'Champions and bosses');
  row(bonus, 'full', 'Opening damage', s.full, '%', 'Applies while a target has at least 95% life.');
  row(bonus, 'execute', 'Below 30% enemy life');
  row(bonus, 'afterd', 'After dodging', s.afterd, '%', 'Lasts three seconds.');
  row(bonus, 'crowd', 'Per nearby enemy', s.crowd || 0, '%', 'Counts up to six enemies within six metres.');
  row(bonus, 'duel', 'Single opponent', s.duel || 0, '%', 'Exactly one foe within six metres.');
  row(bonus, 'charged', bow ? 'Fully drawn third shot' : 'Charged third swing');
  row(bonus, 'twist', offence + ' vs bleeding');
  row(bonus, 'lastdrop', offence + ' with no flasks');
  row(bonus, 'bleedc', 'Bleed chance');
  row(bonus, 'bleedm', 'Bleed damage bonus');
  row(bonus, 'thorns', 'Thorns', s.thorns, '%', 'Weapon damage to nearby foes when struck.');
  const suits = wornSets(hero).filter(row => row.set.path);
  return { groups, skills, byKey, powers: activePowers(hero, s), suits, worth: s.worth };
}
