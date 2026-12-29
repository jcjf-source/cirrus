// The figures in Stars use the outfit the player is wearing. Count the
// whole route, including any price or recovery changes along the way.
import { sealSource } from './path_art.js';
import { abilityName } from './action_bar.js';
import { ARMS, TALENTS, starArm, starPath } from './stars.js';
import { statsOf } from './items.js';
import { bellText, penitent } from './penitent_skills.js';
import { bleedPower, SEVER_SCALE } from './star_combat.js';
import { DODGE_TIME, dodgeRate, flaskFactor, roarTime, skillCooldown, skillCost, skillPreview } from './skill_rules.js';

export const starCount = n => n + (n === 1 ? ' star' : ' stars');
export const starCrest = k => TALENTS[k].crown ? sealSource(Object.keys(TALENTS[k].st)[0]) : 'art/ui/star-' + (TALENTS[k].key ? 'key-' + k : 'arm-' + starArm(k)) + '.webp';
const number = n => Number(n.toFixed(2)).toLocaleString('en-GB');
const amount = s => number(s.cost) + (s.life ? '% life' : ' Umbra');
const recovery = s => number(DODGE_TIME / dodgeRate(s, false)) + 's per charge';

export function starReading(hero, k) {
  const reading = readStar(hero, k);
  return penitent(hero) ? bellText(reading) : reading;
}

function readStar(hero, k) {
  const crown = TALENTS[k].crown;
  if (!crown && !TALENTS[k].key) return '';
  const talents = { ...hero.talents };
  for (const id of starPath(talents, k, true)) talents[id] = 1;
  const s = statsOf(hero.gear, talents, hero.lvl, hero);
  const preview = id => skillPreview(s, id, hero.mods[id]);
  if (crown) {
    const id = TALENTS[k].slot, info = preview(id);
    const cost = info.cost ? amount(info) : info.souls || 'Free';
    const delay = info.cd ? number(info.cd) + 's cooldown' : 'No cooldown';
    const price = cost + (id === 'whirl' && hero.job === 'gladiator' ? ' per second' : '') +
      (info.cost && info.souls ? ' + ' + info.souls : '');
    const details = [abilityName(hero, id), price, delay];
    if (info.many) details.push('One arrow averages ' + Math.round(info.hit) + '. Two or more average ' + Math.round(info.many) + ' each.');
    if (info.focus) details.push(number(info.focus) + 's of Focus');
    if (info.restores) details.push('+' + number(info.restores) + ' Umbra');
    return details.join(' · ');
  }
  if (penitent(hero)) switch (k) {
    case 'dK': return 'Life · ' + number(s.life + s.reserved) + ' → ' + number(s.life) + '. Three masks spent together call three echoes.';
    case 'eK2': return 'Last Rites saves ' + number(skillCost(s, 'fissure') / 10) + 's. Pallbearer saves ' + number(skillCost(s, 'whirl') / 10) + 's per cast.';
    case 'bK': return 'Last Rites · All souls + ' + amount(preview('fissure')) + ' · Vespers · ' + amount(preview('night'));
  }
  if (hero.job === 'huntsman') switch (k) {
    case 'hK': return 'Keep up to five ordinary arrows. The Royal Hunt and The Empty Perch still add their own arrows.';
    case 'dK': return 'For 2s after Phantom Step, Recall goes to the feather. Its ring shrinks as the effect ends.';
    case 'pK': return number(s.skillcrit * 100) + '% skill critical chance. A timed release still guarantees a critical shot.';
    case 'bK': return 'Recall · ' + amount(preview('fissure')) + ' · The Royal Hunt · ' + amount(preview('night'));
    case 'bK2': return 'Fowler’s Knot · ' + amount(preview('chain')) + '. Each remaining tick adds ' + number(bleedPower(s) * SEVER_SCALE * 100) + '% weapon damage.';
    case 'eK2': return 'Recall saves ' + number(skillCost(s, 'fissure') / 10) + 's. In Flight saves ' + number(skillCost(s, 'whirl') / 10) + 's per volley.';
    case 'wK': return 'Focus · ' + number(roarTime(s)) + 's base duration · ' + number(skillCooldown(s, 'roar')) + 's cooldown';
  }
  switch (k) {
    case 'cK': return 'Watch for the red mark at 40% on the boss bar.';
    case 'hK': return 'Dodge · ' + recovery(s) + '. Heavy boss blows can still kill in one hit.';
    case 'tK': return 'Two dodges · ' + recovery(s) + ' · ' + number(s.life) + ' life';
    case 'pK': return number(s.skillcrit * 100) + '% skill critical chance. Guaranteed sword criticals still work.';
    case 'bK': return 'Earthsplitter · ' + amount(preview('fissure')) + ' · Nightfall · ' + amount(preview('night'));
    case 'bK2': return 'Black Chain · ' + amount(preview('chain')) + '. Each remaining tick adds ' +
      number(bleedPower(s) * SEVER_SCALE * 100) + '% weapon damage.';
    case 'eK': return 'Active below ' + number(s.life * 0.6) + ' life. Heavy boss blows can still kill in one hit.';
    case 'eK2': return 'Earthsplitter saves ' + number(skillCost(s, 'fissure') / 10) + 's. Whirlwind saves ' +
      number(skillCost(s, 'whirl') / 10) + 's per second.';
    case 'wK': return 'Roar · ' + number(roarTime(s)) + 's base duration · ' + number(skillCooldown(s, 'roar')) + 's cooldown';
    case 'wK2': return s.myth.oath ? 'The Broken Oath still replaces healing. You gain both bonuses.' :
      'Duskwater heals ' + number(flaskFactor(s) * 50) + '% life, including ' +
        number(flaskFactor(s) * 25) + '% right away. Drinking never triggers cast effects.';
    case 'dK': {
      delete talents.dK;
      return 'Armour · ' + number(statsOf(hero.gear, talents, hero.lvl, hero).armour) + ' → 0. Evade still works.';
    }
    case 'dK2': return 'Dodge · ' + recovery(s) + '. A perfect roll restores one charge, even with Perpetual Motion.';
  }
}

const tags = {
  cK: 'execute finisher', hK: 'defence armor armour reduction', tK: 'double roll charge critical',
  pK: 'finisher greatsword', wK2: 'duskwater crowd flask', dK2: 'roll riposte', bK2: 'bleed',
};

const terms = text => text.toLowerCase().replace(/[’']/g, '').replace(/\barmor\b/g, 'armour')
  .replace(/\bhp\b/g, 'life').replace(/\brolls?\b/g, 'dodge').replace(/[^a-z0-9%]+/g, ' ').trim();
const catalogues = new WeakMap();
const indexStars = () => Object.entries(TALENTS).filter(([k]) => k !== 'root').map(([k, node]) => {
  const arm = starArm(k);
  const keywords = TALENTS.hK.st.quiver ? { hK: 'arrow capacity recall', pK: 'finisher bow', dK: 'feather recall', wK2: 'duskwater focus flask' }[k] :
    TALENTS.dK.st.fourth ? { pK: 'finisher bell', dK: 'mask soul echoes spirit', wK2: 'duskwater fervour flask' }[k] : null;
  const text = terms([node.name, node.text, ARMS[arm], node.key ? 'keystone' : node.crown ? 'crown' : node.big ? 'bright star' : '', keywords || tags[k]].join(' '));
  return { k, arm, node, text };
});

export function matchingStars(talents, { scope = 'all', arm, search = '' } = {}) {
  const words = terms(search).split(' ').filter(Boolean);
  if (!catalogues.has(TALENTS)) catalogues.set(TALENTS, indexStars());
  return catalogues.get(TALENTS).filter(entry => (!arm || arm === entry.arm) &&
    (scope === 'all' || (scope === 'keys' && entry.node.key) || (scope === 'crowns' && entry.node.crown) || (scope === 'bright' && entry.node.big) ||
      (scope === 'owned' && talents[entry.k])) &&
    words.every(word => entry.text.includes(word))).map(entry => entry.k);
}
