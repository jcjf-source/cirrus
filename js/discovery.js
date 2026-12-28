// Skill seals belong to this visit. Only a real level-up creates one.
// Loading another hero, a practice kit or a build never marks their skills new.
import { ORDER, RARITY, SKILLS, SLOTS, setOf } from './data.js';
import { skillArt } from './icons.js';
import { roarGain, roarTime, skillPreview } from './skill_rules.js';

const pending = new WeakMap();

export function newSkill(hero, id) {
  const ids = pending.get(hero);
  return !!(id ? ids?.has(id) : ids?.size);
}

export function skillLabel(hero, id) {
  const skill = SKILLS[id];
  const state = hero.lvl < skill.lvl ? 'Unlocks at level ' + skill.lvl : newSkill(hero, id) && 'New skill';
  return state ? skill.name + ' · ' + state : skill.name;
}

function mark(ui, id) {
  const hero = ui.g.s, button = ui.btn[id];
  button.classList.toggle('new-skill', newSkill(hero, id));
  button.setAttribute('aria-label', skillLabel(hero, id));
  const names = [...pending.get(hero)].map(k => SKILLS[k].name).join(', ');
  for (const tab of document.querySelectorAll('#tabs [data-open=arts], #ptabs [data-t=arts]')) {
    tab.classList.toggle('dot', !!names);
    tab.setAttribute('aria-label', names ? 'Skills · New · ' + names : 'Skills');
  }
}

export function announceLevel(ui, level, id) {
  const title = 'Level ' + level;
  if (!id) return ui.banner(title, 'A new star to chart', 'lv');
  const hero = ui.g.s, name = SKILLS[id].name;
  if (!pending.has(hero)) pending.set(hero, new Set());
  pending.get(hero).add(id);
  ui.skill = id;
  mark(ui, id);
  const text = ui.i.touch ? name + ' unlocked' : name + ' · Press ' + ui.shortcut(id);
  ui.banner(title, text, 'lv');
  document.querySelector('#banner p').insertAdjacentHTML('afterbegin', skillArt(id));
}

// A failed or buffered press does not count. Read the live action or the
// player-visible skill page, never the hidden rehearsal behind the title.
export function seenSkill(ui, id) {
  if (pending.get(ui.g.s)?.delete(id)) mark(ui, id);
}

export function gearLabel(fresh, full) {
  return ['Gear', full && 'Bag full', fresh && fresh + (fresh === 1 ? ' new item' : ' new items')].filter(Boolean).join(' · ');
}

export function pickupLabel(it, worn, stowed = false, match = false) {
  const detail = it.set ? setOf(it)?.name : it.trophy ? 'Deathless trophy' : it.signature ? 'Boss rare' :
    it.rarity > 1 ? RARITY[it.rarity].name : SLOTS[it.slot];
  return [match && 'Wanted', it.champion && 'Champion', stowed ? match ? 'In hold' : 'Spare in hold' : worn ? 'Equipped' : 'In bag', detail].filter(Boolean).join(' · ');
}

// The skill book describes the equipped form. The figures below it and
// the short reminders in How to fight should agree on cost and duration.
export function skillDescription(stats, id, mod) {
  if (id === 'whirl' && stats.blood) return 'Hold to spin through the crowd. Blood Price drains life every second.';
  if (id === 'fissure' && mod === 'fork') return 'Drive the blade into the ground and send three lines of black stone tearing forward.';
  if (id === 'night' && mod === 'rain') return 'Call down seven smaller swords on nearby foes.';
  if (id === 'chain') {
    const text = mod === 'round' ? 'Sweep your chain all around you. It pulls foes into sword range. Bosses stand their ground.' : SKILLS.chain.text;
    return text + (stats.sever ? ' Severance bursts existing bleeds for triple their remaining damage.' : '');
  }
  if (id === 'roar') {
    const time = roarTime(stats).toLocaleString('en-GB', { maximumFractionDigits: 2 });
    return 'Gain ' + roarGain(stats) + ' Umbra instantly. Deal 30% more damage and attack 20% faster for ' + time + ' seconds.' +
      (stats.secondwind ? ' Restore one dodge charge.' : '') +
      (stats.darling ? ' The Crowd’s Darling adds 15% more damage during Roar.' : '');
  }
  return SKILLS[id].text;
}

// The fighting lesson doubles as a key to the pictures on the touch pad.
// Only show usable moves, with the same costs as the Skills page.
export function fightActions(hero, stats, crown) {
  const flask = stats.myth.oath ? 'The Broken Oath doubles damage for 6s. The flask no longer heals.' :
    crown ? 'Drink to heal. Kills do not refill the flask during a Crown Run.' :
    'Drink to heal over time. Kills refill the flask.';
  const rows = [
    { id: 'attack', name: 'Attack', hint: 'Hold to swing. Release on the gold diamond for a critical third blow.' },
    { id: 'dodge', name: 'Dodge', hint: 'Roll just before impact to gain Umbra. Your next sword swing within 3s is critical.' },
    { id: 'flask', name: 'Duskwater', hint: flask + (stats.bottled ? ' Add 5s of Roar, up to 12s.' +
      (stats.myth.oath ? '' : ' Half the healing arrives immediately.') : '') +
      (stats.toast ? ' Restore 30 Umbra.' : '') },
  ];
  const how = {
    fissure: hero.mods.fissure === 'fork' ? 'Send three lines of stone through the foes ahead.' : 'Send a line of stone through the foes ahead.',
    whirl: 'Hold to spin through a crowd.',
    leap: 'Cross gaps and stun nearby foes except bosses.',
    chain: 'Pull foes into sword range. Bosses resist the pull.',
    roar: 'Gain ' + roarGain(stats) + ' Umbra and strike faster and harder.',
    night: hero.mods.night === 'rain' ? 'Drop seven swords on nearby foes.' : 'Call down a giant sword after a delay.',
  };
  for (const id of ORDER) {
    const skill = SKILLS[id];
    if (hero.lvl < skill.lvl) continue;
    const s = skillPreview(stats, id, hero.mods[id]);
    const cost = s.cost ? s.cost.toLocaleString('en-GB') + (s.life ? '% life' : ' Umbra') + (s.interval ? '/s' : '') : 'Free';
    rows.push({ id, name: skill.name, hint: how[id], cost });
  }
  return rows;
}
