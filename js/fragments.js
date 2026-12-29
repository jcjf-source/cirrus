import { SKILLS, OMENS, skillsFor } from './data.js';
import { FORK_SCALE } from './skill_rules.js';
import { syncWarning } from './attack_shapes.js';

export const FRAGMENTS = {
  verse: {
    accepts: ['Line', 'Movement', 'Rite'],
    light: 'Repeat the impact at 65% strength. Split lines echo together.',
    dark: 'Leap leaves a blast at takeoff. Earthsplitter returns along its path at 85% strength.',
    source: 'Clear Halcyon Steps or defeat Aurelienne.',
  },
  ash: {
    accepts: ['Line', 'Movement', 'Pull', 'Channel', 'Spread', 'Bind', 'Rite'],
    light: 'The first foe hit marks a small bombardment after half a second.',
    dark: 'Drop a larger blast at your feet. Move clear or take up to 12% of your life in damage.',
    source: 'Defeat Pascal on the Halcyon Shelf.',
  },
  splinter: {
    accepts: ['Line', 'Movement', 'Pull', 'Channel', 'Spread', 'Bind', 'Rite'],
    light: 'The first kill scatters sparks through nearby enemies.',
    dark: 'The first kill drives the sparks into one nearby champion or ruler.',
    source: 'Defeat the Nine Doves on the Halcyon Shelf.',
  },
};
export const omenName = (id) => OMENS.find((q) => q.id === id)?.name;
export function fragmentInfo(hero, id) {
  if (hero.job === 'penitent' && id === 'verse') return {
    ...FRAGMENTS.verse,
    light: 'Repeat the first blast of Last Rites or the first shade’s swing at 65% strength, without spending another soul.',
    dark: 'Echo that impact around you instead, at 85% strength. The echo cannot earn or spend souls.',
  };
  if (hero.job !== 'huntsman' || id !== 'verse') return FRAGMENTS[id];
  return {
    ...FRAGMENTS.verse,
    light: 'Repeat the arrow’s path at 65% strength. On Recall, each ordinary return echoes once.',
    dark: 'An echo travels back along the path at 85% strength. Recall sends it out from your glove or feather.',
  };
}
export function compatible(id, skill, hero) {
  const book = hero ? skillsFor(hero) : SKILLS;
  return Object.hasOwn(FRAGMENTS, id) && Object.hasOwn(book, skill) && FRAGMENTS[id].accepts.some(t => book[skill].tags.includes(t));
}

// One socket follows the hero, including when a fragment moves to another
// skill. Invalid choices leave it alone. Only the bound face removes it.
export function chooseFragment(hero, chart, id, skill, eclipse) {
  if (!compatible(id, skill, hero) || !chart.fragments.includes(id) || hero.lvl < skillsFor(hero)[skill].lvl ||
      typeof eclipse !== 'boolean' || (eclipse && !chart.eclipses.includes(id))) return false;
  const before = hero.socket;
  const remove = before?.id === id && before.skill === skill && before.eclipse === eclipse;
  hero.socket = remove ? null : { id, skill, eclipse };
  return true;
}

// The token is created by a manual cast, then shared by all its lines, targets and ticks.
// A triggered fissure (set, echo, aftershock or basic attack) never receives a token.
export function armFragment(s, act) {
  const gem = s.socket;
  if (gem?.skill === act.id && compatible(gem.id, act.id, s)) act.gem = { ...gem, fired: false };
}

export function echo(g, a, face, x, z) {
  const gem = a.gem;
  if (gem?.id !== 'verse' || gem.fired) return;
  gem.fired = true;
  const scale = gem.eclipse ? 0.85 : 0.65, area = 1 + g.st.area;
  if (a.id === 'leap') {
    if (gem.eclipse) { x = a.x0; z = a.z0; }
    g.fx.decal('circle', x, z, { r: 3.5 * area, dur: 0.45, c: 0xac78ff });
    g.after(0.45, () => g.boom(x, z, 3.5 * area, (a.leapPower ?? SKILLS.leap.mult) * scale, { src: 'leap', proc: 1, credit: 'verse', debt: a.debt }));
  } else {
    const fork = (a.mod === undefined ? g.s.mods.fissure : a.mod) === 'fork';
    g.after(0.42, () => {
      for (const offset of fork ? [-0.42, 0, 0.42] : [0]) {
        const f = face + offset, d = gem.eclipse ? 10 * area : 0;
        g.fissure(f + (gem.eclipse ? Math.PI : 0), scale * (fork ? FORK_SCALE : 1), x + Math.sin(f) * d, z + Math.cos(f) * d, undefined, 'verse', a.debt);
      }
    });
  }
}

export function bombard(g, x, z, dark = false, credit = 'miracle') {
  const r = dark ? 4.6 : 2.6, t = dark ? 0.95 : 0.5;
  const mark = g.fx.decal('circle', x, z, { r, dur: t, c: dark ? 0xee2745 : 0xffca71 });
  syncWarning(g.tasks, mark, () => {
    g.fx.beam(x, z, r * 0.7, 0xffb150, 0.42);
    g.boom(x, z, r, dark ? 3.5 : 1.4, { proc: 1, c: 0xffbd5a, credit });
    if (dark && !g.p.dead && Math.hypot(g.p.x - x, g.p.z - z) < r) g.hurt(g.st.life * 0.12, { self: 'ash' });
  });
}

export function fragmentHit(g, e, gem) {
  if (!gem || gem.fired || gem.id === 'verse' || (gem.id === 'splinter' && e.hp > 0)) return;
  gem.fired = true;
  const { x, z } = gem.id === 'ash' && gem.eclipse ? g.p : e;
  if (gem.id === 'ash') return bombard(g, x, z, gem.eclipse, 'ash');
  // Resolve after the killing blow has finished removing its victim.
  g.after(0.06, () => {
    const targets = [], d = (f) => Math.hypot(f.x - x, f.z - z);
    g.near(x, z, gem.eclipse ? 14 : 6, (f) => {
      if (f !== e && (!gem.eclipse || f.elite || f.kind === 'boss')) targets.push(f);
    });
    g.fx.sparks(x, 1, z, 22, [0xffd475, 0xfff9d4], 13);
    for (const f of targets.sort((a, b) => d(a) - d(b)).slice(0, gem.eclipse ? 1 : 8)) {
      g.fx.chainTo({ x, z }, f.x, f.z, f, targets.length);
      g.hit(f, gem.eclipse ? 4.2 : 0.85, { proc: 1, knock: 3, credit: 'splinter' });
    }
  });
}
