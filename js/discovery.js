// Skill seals belong to this visit. Only a real level-up creates one.
// Loading another hero, a practice kit or a build never marks their skills new.
import { RARITY, SKILLS, SLOTS, setOf } from './data.js';
import { skillArt } from './icons.js';
import { TECHNIQUES } from './hunting_skills.js';
import { abilityName, barFor } from './action_bar.js';
import { equippedArt } from './paths.js';
import { roarGain, roarTime, skillPreview } from './skill_rules.js';
import { PENITENT, bellText, penitent } from './penitent_skills.js';

const pending = new WeakMap();

export function newSkill(hero, id) {
  const ids = pending.get(hero);
  return !!(id ? ids?.has(id) : ids?.size);
}

export function skillLabel(hero, id) {
  const skill = SKILLS[id];
  const state = hero.lvl < skill.lvl ? 'Unlocks at level ' + skill.lvl : newSkill(hero, id) && 'New skill';
  const name = abilityName(hero, id);
  return state ? name + ' · ' + state : name;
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
  const replacement = SKILLS[id]?.mods.find(m => m.technique && m.id === mod);
  if (replacement && (!SKILLS[id].action || SKILLS === PENITENT)) return replacement.text;
  if (SKILLS === PENITENT) {
    if (id === 'roar') {
      const time = roarTime(stats).toLocaleString('en-GB', { maximumFractionDigits: 2 });
      return 'Trade 25% of maximum life for one red soul, usable only for attacks. Gain ' + roarGain(stats) +
        ' Umbra and ' + time + ' seconds of Fervour for 30% more damage and 20% faster swings.' +
        (stats.secondwind ? ' Restore one dodge charge.' : '') +
        (stats.darling ? ' The Unshriven adds 15% more damage during Fervour.' : '');
    }
    if (id === 'chain' && stats.sever) return SKILLS.chain.text + ' Severance bursts existing bleeds for triple their remaining damage.';
    if (id === 'night' && mod === 'requiem') return SKILLS.night.text.replace('three', 'four');
    if (id === 'chain' && mod === 'accuser') return SKILLS.chain.text.replace('twice', 'three times');
    return SKILLS[id].text;
  }
  if (SKILLS[id].action) {
    const art = TECHNIQUES[mod];
    if (art && id !== 'roar') {
      const extra = id === 'chain' && stats.sever ? ' Severance bursts existing bleeds for triple their remaining damage.' :
        id === 'leap' && stats.falseHome ? ' Recall returns to the feather you leave behind for 2 seconds.' : '';
      return art.text + extra;
    }
    if (id === 'roar') {
      const time = roarTime(stats).toLocaleString('en-GB', { maximumFractionDigits: 2 });
      const shot = art ? 'Fire a hooked arrow that reels lesser foes back for 140% damage.' :
        'Stand your ground to fire a broadhead that shatters guard.';
      return shot + ' Gain ' + roarGain(stats) +
        ' Umbra and ' + time + ' seconds of Focus for 30% more damage and 20% faster shots.' +
        (stats.secondwind ? ' Restore one dodge charge.' : '') +
        (stats.darling ? ' The King’s Favourite adds 15% more damage during Focus.' : '');
    }
    if (id === 'chain' && stats.sever) return SKILLS.chain.text + ' Severance bursts existing bleeds for triple their remaining damage.';
    if (id === 'night' && mod === 'coronet') return SKILLS.night.text.replace('seven', 'ten');
    if (id === 'whirl' && mod === 'flock') return 'Loose five arrows in a fan at 75% strength. The middle three stay for Recall.';
    return SKILLS[id].text;
  }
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
  const bow = hero.job === 'huntsman', bell = penitent(hero);
  if (bell) {
    rows[0].name = 'Swing bell';
    rows[0].hint = 'Hold to swing. Every third connecting swing earns a soul, even against a single boss. Release on the gold diamond for a critical hit.';
    rows[1].hint = bellText(rows[1].hint);
    rows[2].hint = bellText(rows[2].hint);
  } else if (bow) {
    rows[0].name = 'Shoot';
    rows[0].hint = 'Hold to shoot. Aim with the mouse or let touch controls pick a foe. Release the third shot on the gold diamond for a critical hit.';
    rows[1].hint = 'Roll just before impact to gain Umbra. Your next shot within 3s is critical.';
    rows[2].hint = rows[2].hint.replace('of Roar', 'of Focus');
  }
  const how = bell ? {
    fissure: 'Blast the cursed foe or your target. At three masks the blast repeats at full power.',
    whirl: 'Call a shade for one heavy swing. Spends a red soul first.',
    leap: 'Heal 20% of maximum life and push nearby foes back. Only ivory masks can heal.',
    chain: 'Curse one foe. Your next swing against it counts ' + (hero.mods.chain === 'accuser' ? 'three times' : 'twice') + ' and hits nearby foes.',
    roar: 'Fill one empty mask with a red soul for attacks. Gain Fervour and ' + roarGain(stats) + ' Umbra.',
    night: 'Stand still. Every peal that hits earns a soul. Dodge to stop.',
  } : bow ? {
    fissure: 'Move away to tighten a chain and cut foes. Recall pulls arrows back, dragging lesser foes with them.',
    whirl: 'Shoot a fan of arrows. Three stay behind for Recall.',
    leap: 'Shoot from your old position as you move. Stand still to step sideways.' + (stats.falseHome ? ' For 2s Recall goes to the feather you leave behind.' : ''),
    chain: 'Stretch a wire across your target. Recall lifts it.',
    roar: 'Shoot a broadhead. Gain ' + roarGain(stats) + ' Umbra and Focus for faster, harder shots.',
    night: 'Rain arrows behind the target. Recall them alongside your ordinary arrows.',
  } : {
    fissure: hero.mods.fissure === 'fork' ? 'Send three lines of stone through the foes ahead.' : 'Send a line of stone through the foes ahead.',
    whirl: 'Hold to spin through a crowd.',
    leap: 'Cross gaps and stun nearby foes except bosses.',
    chain: 'Pull foes into sword range. Bosses resist the pull.',
    roar: 'Gain ' + roarGain(stats) + ' Umbra and strike faster and harder.',
    night: hero.mods.night === 'rain' ? 'Drop seven swords on nearby foes.' : 'Call down a giant sword after a delay.',
  };
  for (const id of barFor(hero)) {
    const skill = SKILLS[id];
    if (hero.lvl < skill.lvl) continue;
    const s = skillPreview(stats, id, hero.mods[id]);
    const price = s.cost ? s.cost.toLocaleString('en-GB') + (s.life ? '% life' : ' Umbra') + (s.interval ? '/s' : '') : '';
    const cost = [price, s.souls].filter(Boolean).join(' + ') || 'Free';
    const art = equippedArt(hero, id);
    rows.push({ id, name: art?.name || skill.name, hint: art?.text || how[id], cost });
  }
  return rows;
}
