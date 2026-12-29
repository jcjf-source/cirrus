// The pictures of the menus. All are paintings, cut from concept-art/ by tools/uikit.py, but for the islands and the loudspeaker, which are drawn here as SVG.
import { BASES, SKILLS, skillsFor } from './data.js';
import { huntForm, huntIcon } from './hunt_icons.js';
import { bellIcon } from './bell_icons.js';
import { PENITENT } from './penitent_skills.js';
import { techniqueId, ARTS, jobForPath } from './paths.js';
import { pathSet } from './set_catalogue.js';
import { setArt } from './set_art.js';
import { seal } from './path_art.js';
import { PORTRAITS, FOE_ART, ITEM_ART, STAGE_ART, FORM_ART } from './icon_index.js';
const pic = (id, c = '') => `<img src="art/ui/${id}.webp" class="${c}" alt="" draggable="false">`;
export const skillArt = (id, hero) => {
  const technique = techniqueId(hero, id);
  if (technique) return hero.job === 'huntsman' ? huntIcon(technique) : seal(technique);
  const book = hero?.job ? skillsFor(hero) : SKILLS;
  if (book === PENITENT) return book[id] || id === 'attack' ? bellIcon(book[id]?.action || id) : pic(id);
  const art = book[id]?.action || (id === 'attack' && book.fissure.action && 'bowshot');
  return art ? huntIcon(art) : pic(id);
};
export const formArt = id => {
  if (Object.hasOwn(ARTS.gladiator, id) || Object.hasOwn(ARTS.penitent, id)) return seal(id, 'form-art');
  return SKILLS === PENITENT ? bellIcon(id) : SKILLS.fissure.action ? huntForm(id) : FORM_ART.has(id) ? pic('form-' + id, 'form-art') : '';
};
export const glyph = (id) => pic('glyph-' + id);
export const omenArt = (id) => pic('omen-' + id);
// what is running on you: a skill, or a state with a picture of its own
export function buffArt(id) {
  if (pathSet(id)) return setArt(id);
  if (jobForPath(id) || Object.hasOwn(ARTS.penitent, id) || Object.hasOwn(ARTS.gladiator, id)) return seal(id);
  if (id === 'riposte') return skillArt('attack');
  if (SKILLS.fissure.action && (id === 'attack' || SKILLS[id])) return skillArt(id);
  return pic(['hunger', 'oath', 'gift', 'still', 'husk'].includes(id) ? 'buff-' + id : id);
}
// who waits at the end. met: false shows only that somebody is there
export function bossArt(id, met = true) {
  const key = id === 'banquet' && !PORTRAITS.has(id) ? 'table' : id;
  return pic('boss-' + (met && PORTRAITS.has(key) ? key : 'other'), 'emblem ' + (met ? '' : 'unmet'));
}

// Artists can deliver portraits in batches. Never request a missing painting.
export const foeArt = id => FOE_ART.has(id) ? pic('foe-' + id, 'emblem') : '';

/* ---------- what can be worn ---------- */
// A base can get its own icon before the matching blade or set model is ready.
export const hasMythArt = (slot, myth) => !!myth && ITEM_ART.has(slot + '-' + myth);
export function itemArt(slot, base = 0, myth, set) {
  if (pathSet(set)) return setArt(set,slot);
  if (slot === 'sword' && SKILLS === PENITENT) return bellIcon('attack', set ? 6 : base);
  if (slot === 'sword' && SKILLS.fissure.action) return huntIcon('bowshot', set ? 6 : base);
  const piece = set + '-' + slot, direct = BASES[slot]?.[base]?.icon ?? slot + '-' + base;
  if (set && ITEM_ART.has(piece)) return pic('item-' + piece);
  if (hasMythArt(slot, myth)) return pic('item-' + slot + '-' + myth);
  const key = slot === 'sword' && !ITEM_ART.has(direct) ? 'sword-' + (BASES.sword[base]?.look ?? base) : direct;
  return pic('item-' + key);
}

/* ---------- drawn ---------- */
const stops = (a) => a.map((c, i) => `<stop offset="${(i / (a.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join('');
const lin = (id, a) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops(a)}</linearGradient>`;
const rad = (id, a, v) => `<radialGradient id="${id}" ${v}>${stops(a)}</radialGradient>`;
const p = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`,
  o = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`,
  g = (t, s) => `<g transform="${t}">${s}</g>`;

// A floating island in the colours of its own sky fills in for an unpainted stage.
export function isleArt(pal, kind, nodeId) {
  const idArt = nodeId?.replace('.', '-');
  if (STAGE_ART.has(idArt)) return pic('stage-' + idArt, 'emblem');
  const h = (n) => '#' + n.toString(16).padStart(6, '0'),
    id = 'i' + kind,
    tree = (x, y, s) =>
      g(
        `translate(${x} ${y}) scale(${s})`,
        p('M-1.500 0L-1 -10H1L1.500 0Z', '#2f2d3a') +
          o(-5, -13, 6, h(pal.leaf[0])) +
          o(5, -13, 6, h(pal.leaf[0])) +
          o(0, -18, 8, h(pal.leaf[0])) +
          o(-2, -20, 5, h(pal.leaf[1])) +
          o(-6, -15, 3, h(pal.leaf[1])),
      ),
    col = (x, y, H) =>
      p(`M${x - 2.4} ${y}V${y - H}H${x + 2.4}V${y}Z`, '#fff6ea') +
      p(`M${x} ${y}V${y - H}H${x + 2.4}V${y}Z`, '#d3c5a6') +
      p(`M${x - 3.6} ${y - H - 2}H${x + 3.6}V${y - H}H${x - 3.6}Z`, '#f0c36a');
  const top = [
    tree(42, 45, 1.05) + col(66, 46, 14) + col(76, 47, 18) + tree(90, 47, 0.7),
    col(40, 46, 20) +
      col(50, 46, 24) +
      col(60, 46, 24) +
      col(70, 46, 20) +
      p('M35 24L55 12L75 24Z', '#fff6ea') +
      p('M55 12L75 24H55Z', '#d3c5a6') +
      tree(90, 48, 0.9) +
      tree(27, 48, 0.6),
    tree(28, 47, 0.8) +
      p('M50 47L54 16L60 6L66 16L70 47Z', '#fff6ea') +
      p('M60 6L66 16L70 47H60Z', '#d3c5a6') +
      p('M60 -2L63 6L60 10L57 6Z', '#f0c36a') +
      o(60, 24, 4, '#ff7a5c') +
      col(82, 47, 14) +
      tree(95, 48, 0.75),
  ][kind % 3];
  return `<svg viewBox="0 0 120 104" aria-hidden="true"><defs>${lin(id + 'r', [h(pal.rock[1]), h(pal.rock[0]), '#24222c'])}${lin(id + 'g', [h(pal.grass[1]), h(pal.grass[0])])}${rad(id + 's', [h(pal.sky[1]), h(pal.sky[0]) + '99', h(pal.sky[0]) + '00'], 'cx=".5" cy=".5" r=".5"')}</defs>
<ellipse cx="60" cy="46" rx="60" ry="50" fill="url(#${id}s)"/>${p('M10 48H110L94 62L88 74L74 80L66 99L56 86L44 80L36 68L20 62Z', `url(#${id}r)`)}${p('M60 50H110L94 62L88 74L74 80L66 99Z', '#1a1920', 'opacity=".28"')}<ellipse cx="60" cy="48" rx="51" ry="9" fill="url(#${id}g)"/>${p('M34 49Q56 43 88 50Q62 55 34 49Z', h(pal.path))}${top}${p('M2 70Q4 63 12 66Q18 59 26 66Q34 65 33 72H4Z', '#6d6672', 'opacity=".9"')}${p('M84 86Q86 79 93 82Q100 76 107 82Q116 82 114 89H86Z', '#57515e', 'opacity=".75"')}</svg>`;
}

export const speaker = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 12H10L17 6V26L10 20H5Z" fill="currentColor"/><path class="on" d="M21 11.500Q24 16 21 20.500M24.500 8.500Q29.500 16 24.500 23.500" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/><path class="no" d="M21.500 12.500L28.500 19.500M28.500 12.500L21.500 19.500" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/></svg>`;
