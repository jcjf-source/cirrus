// Painted SVG art: skill medallions, item pictures per slot and base, menu glyphs, omen seals and island vignettes.
// Everything sits on a 64 x 64 field and shares one set of gradients, added to the page once by addPaint().
const stops = (a) => a.map((c, i) => `<stop offset="${(i / (a.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join('');
const lin = (id, a, v = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}" ${v}>${stops(a)}</linearGradient>`;
const rad = (id, a, v = 'cx=".5" cy=".38" r=".68"') => `<radialGradient id="${id}" ${v}>${stops(a)}</radialGradient>`;
const DIAG = 'x1="0" y1="0" x2="1" y2="1"';
export function addPaint() {
  const s = document.createElement('div');
  s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = `<svg width="0" height="0"><defs>${
    lin('pGold', ['#fff3c4', '#eebf63', '#9a6426']) +
    lin('pGoldD', ['#d9a24e', '#6d4219'], DIAG) +
    lin('pEdge', ['#ffffff', '#cdbcff', '#7f66d6'], DIAG) +
    lin('pSteel', ['#8d7bd2', '#4b3a8c', '#241852'], DIAG) +
    lin('pDark', ['#4a3988', '#1c1240'], DIAG) +
    lin('pLeather', ['#b4607a', '#54243f'], DIAG) +
    lin('pCloth', ['#7a4fd0', '#2c1766'], DIAG) +
    lin('pPearl', ['#ffd9ef', '#fff7e0', '#bff3ea', '#cbbcff'], DIAG) +
    lin('pRose', ['#ff9fb8', '#d8335f', '#7c1238']) +
    lin('pIce', ['#ffffff', '#9fe8ff', '#3b8fe0'], DIAG) +
    lin('pFire', ['#fff3c0', '#ffb347', '#e0472f']) +
    rad('bAttack', ['#b48cff', '#6236c4', '#1d0d49']) +
    rad('bFissure', ['#e46bd0', '#7a2390', '#24083c'], 'cx=".5" cy=".7" r=".8"') +
    rad('bWhirl', ['#a6f3ff', '#2d86c9', '#0d2358'], 'cx=".5" cy=".5" r=".62"') +
    rad('bLeap', ['#ffd487', '#c0633a', '#38123c'], 'cx=".62" cy=".32" r=".8"') +
    rad('bChain', ['#8ff0d2', '#1f8a86', '#0b2b3f']) +
    rad('bRoar', ['#ff9d86', '#c22b4a', '#3a0a2c'], 'cx=".34" cy=".55" r=".8"') +
    rad('bNight', ['#7fa0ff', '#2b2f9a', '#0b0a33'], 'cx=".5" cy=".9" r=".95"') +
    rad('bDodge', ['#efe2ff', '#8a78c8', '#2b1f58'], 'cx=".3" cy=".5" r=".8"') +
    rad('bFlask', ['#5a3b8e', '#2c1a56', '#150a30']) +
    rad('pMoon', ['#2a1656', '#10062a'])
  }</defs></svg>`;
  document.body.append(s);
}
const G = 'url(#pGold)',
  GD = 'url(#pGoldD)',
  E = 'url(#pEdge)',
  S = 'url(#pSteel)',
  K = 'url(#pDark)',
  L = 'url(#pLeather)',
  C = 'url(#pCloth)';
const p = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`,
  ln = (d, c, w = 2, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`,
  o = (x, y, r, f, z = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${z}/>`,
  g = (t, s) => `<g transform="${t}">${s}</g>`,
  mir = (s) => s + g('matrix(-1 0 0 1 64 0)', s),
  // four-pointed glint
  star = (x, y, r, f = '#fff') =>
    p(`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`, f),
  gem = (x, y, r, w = 0.8) =>
    `<path d="M${x} ${y - r}L${x + r * w} ${y}L${x} ${y + r}L${x - r * w} ${y}Z" fill="currentColor"/>` +
    p(`M${x} ${y - r}L${x + r * w} ${y}H${x - r * w}Z`, '#fff', 'opacity=".55"');
// the big sword, point up, centred on 0,0, 60 units tall
const sword =
  p('M-1 -33L-7 -24L-5.500 14H0V-31Z', K) +
  p('M-1 -33L7 -25L5.500 14H0V-31Z', E) +
  p('M-1.200 -24H1.200V12H-1.200Z', '#1a0f3c') +
  p('M-13 11Q-6 16 0 13Q6 16 13 11L12 18Q5 20 0 18Q-5 20 -12 18Z', G) +
  p('M-1.900 18H1.900V28H-1.900Z', L) +
  o(0, 30, 3, G);

const disc = (bg, s) => `<circle cx="32" cy="32" r="32" fill="url(#${bg})"/>${s}`;
const SKILL = {
  attack: disc(
    'bAttack',
    p('M5 47C8 22 28 6 56 9C36 13 20 26 15 51Z', '#e8dbff', 'opacity=".9"') +
      p('M5 47C8 22 28 6 56 9C34 11 17 24 11 50Z', '#fff') +
      g('translate(35 34) rotate(42) scale(.98)', sword) +
      star(53, 13, 7),
  ),
  fissure: disc(
    'bFissure',
    p('M0 45Q14 39 24 44L32 40L41 44Q52 39 64 45V64H0Z', '#17062a') +
      p('M32 41L36 48L31 53L38 64H22L27 54L22 48Z', 'url(#pFire)') +
      ln('M36 48L47 51L53 58M23 48L13 51L8 58', '#ffb84f', 2.4) +
      p('M12 40L15 30L20 41ZM44 41L50 28L53 40Z', '#3c1454') +
      p('M15 30L20 41L16 40ZM50 28L53 40L49 40Z', '#b04ac0') +
      g('translate(32 20) rotate(180) scale(.72)', sword) +
      star(32, 42, 8, '#fff4c8'),
  ),
  whirl: disc(
    'bWhirl',
    [0, 120, 240]
      .map((a) =>
        g(
          `rotate(${a} 32 32)`,
          p('M32 4A28 28 0 0160 34A31 31 0 0040 14Q35 11 27 12Z', '#fff') +
            p('M32 4A28 28 0 0160 34A29 29 0 0036 9Z', '#8be4ff') +
            p('M32 18A14 14 0 0146 34A17 17 0 0034 24L27 24Z', '#dff8ff', 'opacity=".75"'),
        ),
      )
      .join('') +
      o(32, 32, 6.5, '#0d2358') +
      o(32, 32, 3, '#fff'),
  ),
  leap: disc(
    'bLeap',
    o(42, 20, 14.5, '#fff0c0') +
      o(42, 20, 12, '#240a35') +
      ln('M9 58C5 34 13 17 30 15', '#ffe2a4', 3, 'opacity=".75" stroke-dasharray="1 6"') +
      g('translate(33 33) rotate(152) scale(.8)', sword) +
      p('M10 56Q22 47 32 52Q43 47 56 56Q46 64 32 64Q18 64 10 56Z', '#240a35') +
      p('M16 54L12 44L22 51ZM48 54L53 43L42 51Z', '#ffcf7c'),
  ),
  chain: disc(
    'bChain',
    [
      [12, 13, 42],
      [21, 22, 48],
      [30.5, 30, 40],
    ]
      .map(([x, y, a]) =>
        g(
          `rotate(${a} ${x} ${y})`,
          `<rect x="${x - 7}" y="${y - 4}" width="14" height="8" rx="4" fill="none" stroke="#0a2230" stroke-width="5.500"/><rect x="${x - 7}" y="${y - 4}" width="14" height="8" rx="4" fill="none" stroke="#e6fff5" stroke-width="2.800"/>`,
        ),
      )
      .join('') +
      p(
        'M33 30L42 34C52 38 58 47 51 55C44 62 31 58 28 46L22 48L28 34L38 43L33 45C36 52 43 54 46 50C49 45 43 40 36 38Z',
        '#0a2230',
        'stroke="#0a2230" stroke-width="3" stroke-linejoin="round"',
      ) +
      p('M33 30L42 34C52 38 58 47 51 55C44 62 31 58 28 46L22 48L28 34L38 43L33 45C36 52 43 54 46 50C49 45 43 40 36 38Z', E),
  ),
  roar: disc(
    'bRoar',
    ln('M43 22Q50 32 43 43M49 16Q60 32 49 49', '#ffe3b8', 3.4) +
      ln('M37 27Q41 32 37 38', '#fff', 3) +
      p('M8 20C4 13 5 8 9 4C9 11 14 14 20 15L30 18L34 27L28 29L35 32L26 35L33 41L26 49H18L16 58H4Q9 46 6 36Q3 27 8 20Z', '#2a0620') +
      p('M9 4C9 11 14 14 20 15L30 18L34 27L28 28L22 22L12 21Q8 14 9 4Z', G) +
      p('M18 24L27 25L21 28Z', '#ffdf8a'),
  ),
  night: disc(
    'bNight',
    star(12, 20, 5) +
      star(52, 15, 4) +
      star(49, 34, 3) +
      o(16, 36, 1.2, '#fff') +
      p('M22 0H42L37 52H27Z', '#8fb0ff', 'opacity=".45"') +
      g('translate(32 25) rotate(180) scale(1.02)', sword) +
      p('M4 54Q18 48 32 54Q46 48 60 54L54 60Q32 68 10 60Z', '#080626') +
      `<ellipse cx="32" cy="55" rx="17" ry="4" fill="none" stroke="#ffe39c" stroke-width="2.200"/>` +
      star(32, 55, 9, '#fff6d6'),
  ),
  dodge: disc(
    'bDodge',
    [
      [-17, 0.25, '#3b2a78'],
      [-8, 0.55, '#34226e'],
      [0, 1, '#180d38'],
    ]
      .map(
        ([x, a, c]) =>
          `<g transform="translate(${x} 0)" opacity="${a}">${p('M58 12C44 9 32 17 31 30C30 41 22 48 9 52C25 57 45 53 52 41C57 32 54 25 47 23C50 18 53 15 58 12Z', c)}${a === 1 ? p('M58 12C47 14 42 19 43 25L47 23C50 18 53 15 58 12Z', '#ff9dbb') + p('M31 30C30 41 22 48 9 52C24 53 36 47 38 33Z', '#6a48c4') + p('M44 29L51 30L46 33Z', '#fff3c4') : ''}</g>`,
      )
      .join('') + ln('M4 20H20M2 31H14M7 42H15', '#fff', 2.6),
  ),
  flask: disc(
    'bFlask',
    p('M26 12H38V24L49 43Q53 55 41 56H23Q11 55 15 43L26 24Z', '#d8ccff', 'opacity=".35"') +
      p('M20 37H44L47.500 44Q50 53 41 54H23Q14 53 16.500 44Z', 'url(#pRose)') +
      p('M20 37Q26 33 32 37T44 37L45 39Q38 43 32 39T19 39Z', '#ffc2d2') +
      ln('M26 12V24L15 43Q11 55 23 56H41Q53 55 49 43L38 24V12', '#efe7ff', 2.4) +
      p('M23 8Q32 5 41 8V14Q32 16 23 14Z', G) +
      o(27, 47, 2, '#ffd3de') +
      o(35, 44, 1.5, '#ffd3de') +
      ln('M20 45Q19 49 22 51', '#fff', 2),
  ),
};

/* ---------- items: [slot][base], currentColor is the rarity ---------- */
const ART = {
  helm: [
    // horned circlet
    mir(p('M22 33C10 34 4 24 7 8C11 19 18 22 27 24Z', GD) + p('M7 8C11 19 18 22 27 24L24 28C15 27 9 20 7 8Z', G)) +
      p('M13 33Q32 20 51 33L49 46Q32 36 15 46Z', K) +
      p('M13 33Q32 20 51 33L50.500 37Q32 25 13.500 37Z', G) +
      p('M27 27L32 14L37 27L32 40Z', G) +
      gem(32, 28, 8) +
      mir(p('M16 47L20 45L21 56L17 52Z', GD)),
    // closed visor
    p('M32 6Q52 8 52 30V46L40 58H24L12 46V30Q12 8 32 6Z', S) +
      p('M32 6Q52 8 52 30V46L40 58H32Z', '#160c36', 'opacity=".45"') +
      p('M29 5H35L36 26H28Z', G) +
      p('M13 29L32 35L51 29V36L36 41L34 55H30L28 41L13 36Z', '#0d0625') +
      `<path d="M16 32L28 36V38L16 35ZM48 32L36 36V38L48 35Z" fill="currentColor"/>` +
      ln('M12 30L32 36L52 30', G, 2) +
      mir(ln('M18 44L25 47M19 49L25 51', '#0d0625', 1.8)) +
      p('M32 6Q20 8 17 22Q24 10 32 10Z', '#fff', 'opacity=".35"'),
    // iron laurel
    mir(
      [
        [30, 54, -80],
        [21, 50, -52],
        [14, 42, -28],
        [11, 32, -8],
        [13, 22, 14],
        [19, 13, 34],
      ]
        .map(([x, y, a]) => g(`translate(${x} ${y}) rotate(${a})`, p('M0 7Q-7 0 0 -10Q7 0 0 7Z', S) + p('M0 7Q7 0 0 -10Z', G)))
        .join(''),
    ) +
      gem(32, 53, 6) +
      star(32, 28, 6, '#ffffff55'),
  ],
  chest: [
    // pit harness
    p('M20 10L32 16L44 10L50 22L46 56H18L14 22Z', L) +
      p('M32 16L44 10L50 22L46 56H32Z', '#2b0f26', 'opacity=".45"') +
      ln('M18 14L43 52M46 14L21 52', '#1c0c22', 7) +
      ln('M18 14L43 52M46 14L21 52', '#d98b6c', 3.6) +
      o(32, 34, 10, G) +
      o(32, 34, 7, '#1c0c22') +
      gem(32, 34, 6, 1) +
      p('M17 48H47L46 56H18Z', G) +
      mir(p('M14 10L24 7L22 18L10 22Z', S)),
    // raven cuirass
    mir(p('M20 12L4 13L9 19L3 22L10 26L6 31L18 29Z', K) + p('M20 12L4 13L10 17L6 21L18 22Z', S)) +
      p('M18 13Q32 21 46 13L49 32Q48 48 32 58Q16 48 15 32Z', S) +
      p('M32 17Q40 17 46 13L49 32Q48 48 32 58Z', '#150a34', 'opacity=".5"') +
      p('M32 24L36 31L48 28Q44 38 35 39L32 50L29 39Q20 38 16 28L28 31Z', G) +
      gem(32, 34, 5) +
      ln('M18 13Q32 21 46 13', G, 2.6),
    // nightweave
    p('M20 14Q32 20 44 14L49 27L45 38L53 59Q32 64 11 59L19 38L15 27Z', C) +
      p('M32 17Q38 17 44 14L49 27L45 38L53 59Q43 62 32 62Z', '#120730', 'opacity=".45"') +
      mir(p('M22 12L3 7L8 22L18 28Z', K) + p('M22 12L3 7L9 13L17 20Z', G)) +
      p('M25 16L32 19L39 16L35 36H29Z', K) +
      p('M36 20A6.500 6.500 0 1036 31A5.500 5.500 0 0136 20Z', 'currentColor') +
      p('M18 36H46L47 43H17Z', G) +
      gem(32, 39.5, 6, 1.1) +
      star(22, 51, 4, '#ffe6a8') +
      star(42, 53, 4, '#ffe6a8') +
      star(32, 55, 2.5),
  ],
  gloves: [
    // grip wraps
    p('M16 26Q14 14 22 13Q24 9 30 11Q35 7 39 11Q46 10 47 17Q53 20 50 30L46 41V57H20V42Z', L) +
      p('M36 10Q46 10 47 17Q53 20 50 30L46 41V57H34Z', '#2b0f26', 'opacity=".45"') +
      ln('M16 25Q32 32 51 24M18 33Q32 40 49 32M20 43Q32 48 46 42M20 51Q32 56 46 50', '#f0c0a0', 3.4) +
      ln('M23 14V22M31 12V23M39 12V22', '#3b1430', 2) +
      o(48, 46, 3.5, G) +
      ln('M48 46L55 56', '#f0c0a0', 3) +
      gem(33, 30, 5),
    // iron fist
    p('M12 24L20 12H44L53 24L50 40L43 45V58H20V45L13 38Z', S) +
      p('M34 12H44L53 24L50 40L43 45V58H34Z', '#150a34', 'opacity=".5"') +
      [15, 24.5, 34, 43.5].map((x) => p(`M${x} 22L${x + 4} 16L${x + 8} 22L${x + 4} 30Z`, G)).join('') +
      p('M13 33H50L49 40H14Z', K) +
      ln('M21 33V39M30 33V39M40 33V39', '#0d0625', 2) +
      p('M17 45H46L48 52H15Z', G) +
      gem(31.5, 48, 5, 1.2),
    // clawed gauntlet
    p('M24 58L22 42L9 33L7 21L17 29L18 8L25 28L30 3L34 27L43 7L42 30L54 18L48 37L43 45L42 58Z', S) +
      p('M34 27L43 7L42 30L54 18L48 37L43 45L42 58H33Z', '#150a34', 'opacity=".45"') +
      p('M18 8L25 28L21 27ZM30 3L34 27L29 26ZM43 7L42 30L38 28ZM54 18L48 37L44 33ZM7 21L17 29L12 32Z', G) +
      p('M20 48H46L48 58H18Z', C) +
      ln('M20 48H46', G, 3) +
      gem(33, 38, 7),
  ],
  boots: [
    // sand treads
    p('M22 6H40L39 34Q41 42 55 46Q60 50 57 55H16L20 36Z', L) +
      p('M32 6H40L39 34Q41 42 55 46Q60 50 57 55H34Z', '#2b0f26', 'opacity=".4"') +
      ln('M22 14L40 20M40 13L21 22M21 28L40 32M39 26L20 36M24 46L42 40', '#f0c0a0', 3) +
      p('M14 54H58L56 60H15Z', GD) +
      gem(31, 41, 5),
    // cloudstep
    p('M24 6H42L40 32Q43 41 55 45Q60 50 56 56H18L22 34Z', C) +
      p('M34 6H42L40 32Q43 41 55 45Q60 50 56 56H36Z', '#120730', 'opacity=".4"') +
      p('M22 7H43L42 14H23Z', G) +
      p('M27 40C14 42 5 34 4 20C9 24 12 25 15 24C12 21 11 17 12 12C17 21 26 25 31 32Z', 'url(#pPearl)') +
      ln('M9 27Q18 34 27 34', '#8f7be0', 1.6) +
      p('M12 58Q12 52 18 53Q22 49 27 53Q33 49 38 53Q44 50 48 54Q57 51 58 58Z', '#fff') +
      gem(34, 24, 5),
    // greaves
    p('M22 14L31 4L42 14L40 34Q43 42 56 47L59 57H16L20 38Z', S) +
      p('M32 5L42 14L40 34Q43 42 56 47L59 57H34Z', '#150a34', 'opacity=".45"') +
      p('M18 18L31 6L44 18L31 29Z', G) +
      gem(31, 17.5, 7, 0.9) +
      ln('M22 33L40 33M21 40L42 40M24 47L48 46', '#0d0625', 2.2) +
      p('M15 55H59L58 60H14Z', G),
  ],
  amulet: [
    // black pearl
    ln('M10 5C10 24 20 32 32 34C44 32 54 24 54 5', '#6d4219', 4, 'stroke-dasharray=".1 5"') +
      ln('M10 5C10 24 20 32 32 34C44 32 54 24 54 5', '#ffe09a', 2.6, 'stroke-dasharray=".1 5"') +
      p('M24 32Q32 26 40 32L36 37H28Z', G) +
      o(32, 46, 13, '#0d0625') +
      o(32, 46, 12, 'url(#pMoon)') +
      `<path d="M21 49A12 12 0 0043 49A13 13 0 0121 49Z" fill="currentColor"/>` +
      o(27.5, 41, 3.4, '#fff', 'opacity=".9"'),
    // moon locket
    ln('M10 5C10 20 20 26 32 28C44 26 54 20 54 5', G, 2.4) +
      o(32, 43, 17, GD) +
      o(32, 43, 14.5, '#1a0f3c') +
      p('M38 31A13 13 0 1042 51A11 11 0 0138 31Z', G) +
      star(39, 41, 6, 'currentColor') +
      p('M28 23H36L34 29H30Z', G),
    // broken halo
    ln('M8 5C10 16 20 22 32 24C44 22 54 16 56 5', '#b9a5ff', 2) +
      [0, 40, 80, 120, 200, 240, 280, 320].map((a) => g(`rotate(${a} 32 42)`, p('M30.500 26L32 17L33.500 26Z', G))).join('') +
      `<path d="M40 53.500A14 14 0 1142.500 32" fill="none" stroke="url(#pGold)" stroke-width="5" stroke-linecap="butt"/>` +
      p('M45 34L50 37L46 42L49 46L44 50L42 46L44 42L41 38Z', '#f4cf7c') +
      gem(31, 42, 8),
  ],
  ring: [
    // onyx band
    `<ellipse cx="32" cy="42" rx="18" ry="17" fill="none" stroke="#5a3314" stroke-width="8"/><ellipse cx="32" cy="41" rx="18" ry="17" fill="none" stroke="url(#pGold)" stroke-width="6"/>` +
      p('M19 10H45L49 19L32 33L15 19Z', '#0d0625') +
      p('M22 13H42L45 19L32 29L19 19Z', K) +
      p('M22 13H42L38 18H26Z', '#cbb8ff') +
      `<path d="M26 18H38L32 28Z" fill="currentColor"/>`,
    // oath ring
    `<ellipse cx="25" cy="37" rx="16" ry="19" fill="none" stroke="url(#pSteel)" stroke-width="6"/><ellipse cx="39" cy="37" rx="16" ry="19" fill="none" stroke="url(#pGold)" stroke-width="6"/><path d="M39 25A16 19 0 0137 46" fill="none" stroke="url(#pSteel)" stroke-width="6"/>` +
      p('M22 8L32 14L42 8L39 21L32 26L25 21Z', G) +
      gem(32, 16, 7),
    // signet of dusk
    `<ellipse cx="32" cy="45" rx="17" ry="14" fill="none" stroke="#5a3314" stroke-width="8"/><ellipse cx="32" cy="44" rx="17" ry="14" fill="none" stroke="url(#pGold)" stroke-width="6"/>` +
      `<ellipse cx="32" cy="21" rx="21" ry="16" fill="url(#pGoldD)"/><ellipse cx="32" cy="20" rx="18" ry="13.500" fill="#1a0f3c"/>` +
      `<circle cx="32" cy="20" r="9" fill="currentColor"/>` +
      o(34.5, 18.5, 7.4, '#0d0625') +
      star(19, 19, 3.5) +
      star(46, 24, 3),
  ],
  sword: [g('translate(32 32) rotate(42) scale(.95)', sword)],
};

/* ---------- menu glyphs ---------- */
const GLYPH = {
  gear:
    p('M24 16Q24 7 32 7T40 16', 'none', 'stroke="#e8bd6a" stroke-width="4"') +
    p('M14 18Q32 12 50 18L55 48Q55 57 46 57H18Q9 57 9 48Z', L) +
    p('M11 30Q32 42 53 30L50 18Q32 12 14 18Z', C) +
    ln('M11 30Q32 42 53 30', G, 3) +
    p('M27 32H37V45L32 49L27 45Z', G) +
    o(32, 39, 2.6, '#2b0f26'),
  stars:
    ln('M12 46L25 34L39 40L52 15', '#b9a5ff', 2.4) +
    star(25, 34, 9, G) +
    star(52, 15, 11, G) +
    star(12, 46, 8, '#fff') +
    star(39, 40, 8, '#ff9dbb') +
    star(20, 13, 5, '#cbb8ff'),
  arts:
    p('M8 13Q21 8 32 15Q43 8 56 13V52Q43 47 32 54Q21 47 8 52Z', GD) +
    p('M11 13Q22 10 31 17V50Q21 45 11 48Z', '#f8ecd8') +
    p('M53 13Q42 10 33 17V50Q43 45 53 48Z', '#dcc6e6') +
    g('translate(32 34) scale(.72)', sword),
  menu:
    [0, 45, 90, 135, 180, 225, 270, 315].map((a) => g(`rotate(${a} 32 32)`, p('M27 13L29 5H35L37 13Z', G))).join('') +
    `<circle cx="32" cy="32" r="16" fill="none" stroke="url(#pGold)" stroke-width="8"/>` +
    o(32, 32, 6, '#ff9dbb'),
  shard:
    p('M32 4L48 26L32 60L16 26Z', C) + p('M32 4L48 26L32 32Z', '#d9c8ff') + p('M32 4L16 26L32 32Z', '#9a6bff') + p('M32 32L48 26L32 60Z', '#5a2fc0'),
  dps: g('translate(32 32) rotate(42) scale(.95)', sword),
  life:
    p('M32 57C8 40 4 26 10 16C16 7 28 9 32 19C36 9 48 7 54 16C60 26 56 40 32 57Z', 'url(#pRose)') +
    p('M14 19Q18 12 25 16Q17 18 16 27Q13 24 14 19Z', '#ffd3de'),
  arm:
    p('M32 5L54 13V31Q53 48 32 59Q11 48 10 31V13Z', G) +
    p('M32 11L48 17V31Q47 43 32 52Q17 43 16 31V17Z', S) +
    p('M32 11L48 17V31Q47 43 32 52Z', '#150a34', 'opacity=".5"'),
};

/* ---------- omens ---------- */
const OMEN = {
  swift: ln('M8 24H40Q50 24 50 16T41 10M8 34H52M8 44H36Q44 44 44 51T36 56', '#fff2d2', 4.5),
  horde: [
    [18, 26],
    [46, 26],
    [32, 20],
  ]
    .map(
      ([x, y]) =>
        o(x, y, 7, '#fff2d2') +
        p(`M${x - 11} ${y + 27}Q${x - 10} ${y + 9} ${x} ${y + 9}T${x + 11} ${y + 27}Z`, '#e8bd6a', 'stroke="#1d1038" stroke-width="1.500"'),
    )
    .join(''),
  tough:
    p('M32 7L53 14V31Q52 47 32 58Q12 47 11 31V14Z', G) +
    p('M32 7L53 14V31Q52 47 32 58Z', '#6d4219', 'opacity=".5"') +
    ln('M20 26L32 32L44 26M20 36L32 42L44 36', '#fff2d2', 3),
  elite: p('M8 48L6 18L20 30L32 10L44 30L58 18L56 48Z', G) + p('M8 50H56V57H8Z', GD) + gem(32, 36, 7),
  glare:
    [0, 45, 90, 135, 180, 225, 270, 315].map((a) => g(`rotate(${a} 32 32)`, p('M28 17L32 3L36 17Z', G))).join('') +
    o(32, 32, 12, '#fff2d2') +
    o(32, 32, 5, '#e0472f'),
  mend:
    p('M27 26H37V56H27Z', '#fff2d2') +
    p('M32 5Q42 17 32 24Q22 17 32 5Z', 'url(#pFire)') +
    p('M18 54H46V59H18Z', G) +
    ln('M12 34V44M7 39H17M52 34V44M47 39H57', '#8ff0b8', 3),
  splinter:
    [0, 60, 120, 180, 240, 300].map((a) => g(`rotate(${a + 15} 32 32)`, p('M28 25L33 4L37 22Z', '#fff2d2'))).join('') + o(32, 32, 7, '#ff7a5c'),
  verse:
    ln('M24 46V14L48 8V40', G, 4) +
    `<ellipse cx="18" cy="47" rx="8" ry="6" fill="#fff2d2"/><ellipse cx="42" cy="41" rx="8" ry="6" fill="#fff2d2"/>` +
    ln('M24 23L48 17', G, 4),
  ash:
    [
      [17, 20],
      [44, 12],
      [33, 34],
    ]
      .map(([x, y]) => p(`M${x} ${y - 9}Q${x + 9} ${y + 3} ${x} ${y + 10}Q${x - 9} ${y + 3} ${x} ${y - 9}Z`, 'url(#pFire)'))
      .join('') + `<ellipse cx="32" cy="54" rx="22" ry="5" fill="none" stroke="#ff7a5c" stroke-width="3"/>`,
  dry:
    p('M26 8H38V22L48 42Q52 55 40 56H24Q12 55 16 42L26 22Z', 'none', 'stroke="#fff2d2" stroke-width="3.500" stroke-linejoin="round"') +
    p('M19 47H45Q46 53 40 53H24Q18 53 19 47Z', 'url(#pRose)') +
    ln('M10 56L54 10', G, 4),
  thin: o(32, 32, 22, 'none', 'stroke="#b9a5ff" stroke-width="3" stroke-dasharray="3 6"') + p('M38 14A19 19 0 1050 42A17 17 0 0138 14Z', '#b9a5ff'),
  breath:
    ln('M8 22H34Q43 22 43 15T35 9M8 34H26', '#fff2d2', 4) +
    o(44, 44, 13, 'none', 'stroke="#e8bd6a" stroke-width="4"') +
    ln('M44 37V44L49 47', '#fff2d2', 3),
  other: star(32, 32, 26, G) + o(32, 32, 5, '#1d1038'),
};
const wrap = (s, c = '') => `<svg viewBox="0 0 64 64" class="${c}" aria-hidden="true">${s}</svg>`;
export const skillArt = (id) => wrap(SKILL[id] || disc('bAttack', star(32, 32, 18)), 'disc');
export const glyph = (id) => wrap(GLYPH[id]);
export const omenArt = (id) => wrap(OMEN[id] || OMEN.other);
export const itemArt = (slot, base = 0) => {
  const a = ART[slot];
  return wrap(a ? a[base % a.length] : OMEN.other);
};

// a floating island in the colours of its own sky
export function isleArt(pal, kind) {
  const h = (n) => '#' + n.toString(16).padStart(6, '0'),
    id = 'i' + kind,
    tree = (x, y, s) =>
      g(
        `translate(${x} ${y}) scale(${s})`,
        p('M-1.500 0L-1 -10H1L1.500 0Z', '#4a2f5c') +
          o(-5, -13, 6, h(pal.leaf[0])) +
          o(5, -13, 6, h(pal.leaf[0])) +
          o(0, -18, 8, h(pal.leaf[0])) +
          o(-2, -20, 5, h(pal.leaf[1])) +
          o(-6, -15, 3, h(pal.leaf[1])),
      ),
    col = (x, y, H) =>
      p(`M${x - 2.4} ${y}V${y - H}H${x + 2.4}V${y}Z`, '#fff6ea') +
      p(`M${x} ${y}V${y - H}H${x + 2.4}V${y}Z`, '#d9bcd2') +
      p(`M${x - 3.6} ${y - H - 2}H${x + 3.6}V${y - H}H${x - 3.6}Z`, '#f0c36a');
  const top = [
    tree(42, 45, 1.05) + col(66, 46, 14) + col(76, 47, 18) + tree(90, 47, 0.7),
    col(40, 46, 20) +
      col(50, 46, 24) +
      col(60, 46, 24) +
      col(70, 46, 20) +
      p('M35 24L55 12L75 24Z', '#fff6ea') +
      p('M55 12L75 24H55Z', '#d9bcd2') +
      tree(90, 48, 0.9) +
      tree(27, 48, 0.6),
    tree(28, 47, 0.8) +
      p('M50 47L54 16L60 6L66 16L70 47Z', '#fff6ea') +
      p('M60 6L66 16L70 47H60Z', '#d9bcd2') +
      p('M60 -2L63 6L60 10L57 6Z', '#f0c36a') +
      o(60, 24, 4, '#ff7a5c') +
      col(82, 47, 14) +
      tree(95, 48, 0.75),
  ][kind % 3];
  return `<svg viewBox="0 0 120 104" aria-hidden="true"><defs>${lin(id + 'r', [h(pal.rock[1]), h(pal.rock[0]), '#2a1a50'])}${lin(id + 'g', [h(pal.grass[1]), h(pal.grass[0])])}${rad(id + 's', [h(pal.sky[1]), h(pal.sky[0]) + '99', h(pal.sky[0]) + '00'], 'cx=".5" cy=".5" r=".5"')}</defs>
<ellipse cx="60" cy="46" rx="60" ry="50" fill="url(#${id}s)"/>${p('M10 48H110L94 62L88 74L74 80L66 99L56 86L44 80L36 68L20 62Z', `url(#${id}r)`)}${p('M60 50H110L94 62L88 74L74 80L66 99Z', '#1b0f3e', 'opacity=".28"')}<ellipse cx="60" cy="48" rx="51" ry="9" fill="url(#${id}g)"/>${p('M34 49Q56 43 88 50Q62 55 34 49Z', h(pal.path))}${top}${p('M2 70Q4 63 12 66Q18 59 26 66Q34 65 33 72H4Z', '#fff', 'opacity=".9"')}${p('M84 86Q86 79 93 82Q100 76 107 82Q116 82 114 89H86Z', '#fff', 'opacity=".75"')}</svg>`;
}

/* ---------- the name, cut around a hanging sword ---------- */
// letter outlines traced from Gowun Batang Bold (SIL Open Font License)
const LET = {
  C: 'M392 65Q323 65 260 90Q197 114 148 160Q98 207 69 273Q40 339 40 421Q40 502 67 570Q94 639 144 690Q195 740 262 768Q330 795 411 795Q462 795 506 784Q549 773 592 751H621Q633 751 634 740L646 575Q638 572 628 570Q617 569 612 569Q602 569 598 580L581 631Q570 665 540 688Q510 712 470 724Q431 736 390 736Q316 736 259 700Q202 664 170 598Q139 531 140 440Q141 344 178 276Q215 207 276 170Q336 134 408 134Q464 134 524 156Q584 177 636 224L670 175Q606 116 534 90Q462 65 392 65Z',
  R: 'M35 80Q25 80 25 90Q25 94 28 106Q30 118 34 125Q71 127 86 146Q100 164 100 205V660Q100 694 96 708Q92 722 78 726Q65 729 36 729Q36 742 38 754Q40 765 41 770Q44 780 52 780H294Q413 780 479 734Q545 687 545 601Q545 529 502 479Q458 429 389 402Q446 315 483 261Q520 207 546 178Q572 150 594 140Q615 130 640 130Q642 118 638 102Q635 87 630 80Q595 66 558 66Q526 66 503 82Q480 98 447 146L300 380Q264 375 227 375Q212 375 197 376V205Q197 161 201 148Q205 135 220 133Q228 132 242 132Q255 131 265 131Q265 104 261 90Q258 80 250 80ZM197 439Q234 432 268 432Q360 432 402 472Q445 512 445 591Q445 658 403 694Q361 729 283 729Q248 729 223 724Q207 720 202 704Q197 688 197 660Z',
  U: 'M20 729Q20 742 22 754Q24 765 25 770Q28 780 36 780H249Q259 780 259 770Q259 766 256 754Q254 742 250 735Q210 734 196 718Q181 701 181 660V330Q181 233 230 179Q278 125 363 125Q461 125 512 180Q564 234 564 330V660Q564 692 558 706Q553 720 536 724Q520 728 487 729Q487 742 489 754Q491 765 492 770Q495 780 503 780H690Q700 780 700 770Q700 766 698 754Q695 742 691 735Q654 734 640 718Q625 701 625 659V330Q625 252 594 192Q563 132 502 98Q441 65 352 65Q225 65 154 130Q84 194 84 330V660Q84 693 80 707Q76 721 62 724Q49 728 20 729Z',
  S: 'M264 65Q218 65 172 77Q126 89 90 107Q54 125 38 144L30 304Q38 306 51 308Q64 309 70 309Q79 309 82 305Q86 301 87 294L108 198Q139 165 184 144Q228 123 274 123Q339 123 376 158Q413 193 413 253Q413 305 386 336Q359 368 318 388Q277 408 233 424Q133 461 91 506Q49 551 50 615Q51 676 84 716Q117 756 170 776Q223 795 283 795Q362 795 432 760L461 758Q471 757 473 746L477 603Q469 601 458 600Q448 598 443 598Q432 598 429 610L408 678Q393 707 360 726Q327 745 277 745Q243 745 212 734Q180 724 160 702Q141 680 140 643Q140 603 160 576Q180 549 213 531Q246 513 282 499Q322 484 362 464Q402 445 436 419Q469 393 490 358Q510 322 510 274Q510 210 478 163Q445 116 389 90Q333 65 264 65Z',
};
export function logo() {
  const S0 = 0.1,
    at = (x, y, d, s = S0) => `<path transform="translate(${x} ${y}) scale(${s} ${-s})" d="${d}"/>`,
    word = `${at(-7, 118, LET.C, 0.114)}${at(107, 114, LET.R)}${at(168, 114, LET.R)}${at(230, 114, LET.U)}${at(301, 114, LET.S)}`,
    curl = (t) =>
      `<g transform="${t}"><path d="M0 0H46C58 0 62 -14 52 -19C44 -23 35 -16 39 -9C41 -5 47 -6 47 -10M18 0C8 -2 8 -16 18 -17C25 -18 29 -11 25 -8M30 0H72" /></g>`;
  return `<svg viewBox="-8 -12 368 228" role="img" aria-label="Cirrus"><defs>${lin('lInk', ['#4a2f94', '#24124f', '#12072c'], 'gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="860"')}${lin('lGild', ['#ffeebd', '#e2ab55', '#a4702f'], 'gradientUnits="userSpaceOnUse" x1="0" y1="800" x2="0" y2="60"')}${lin('lBlade', ['#efe6ff', '#a98cf5', '#5b3bc0'], 'gradientUnits="userSpaceOnUse" x1="0" y1="50" x2="0" y2="205"')}${lin('lDark', ['#3b2680', '#170a38'], 'gradientUnits="userSpaceOnUse" x1="0" y1="50" x2="0" y2="205"')}${rad('lSun', ['#fff6d800', '#fff6d800', '#fff3c4', '#ffdf9a88', '#ffdf9a00'], 'cx=".5" cy=".5" r=".5"')}</defs>
<g class="sun"><circle cx="91" cy="34" r="72" fill="url(#lSun)"/><circle cx="91" cy="34" r="35" fill="#160a33"/><circle cx="91" cy="34" r="35.500" fill="none" stroke="#fff0c6" stroke-width="2"/></g>
<g class="curls" fill="none" stroke-linecap="round">${curl('translate(268 142)')}${curl('translate(176 146) scale(.8)')}</g>
<g fill="none" stroke="#fff6dc" stroke-width="62" stroke-linejoin="round" class="gild">${word}</g><g fill="none" stroke="url(#lGild)" stroke-width="30" stroke-linejoin="round">${word}</g><g fill="url(#lInk)">${word}</g>
<g class="blade"><g transform="translate(3 0)"><path d="M88 212L74 192L77 56H88Z" fill="url(#lDark)"/><path d="M88 212L102 192L99 56H88Z" fill="url(#lBlade)"/><path d="M85.500 60H90.500V176L88 184L85.500 176Z" fill="#12072c"/><path d="M62 47Q75 41 88 46Q101 41 114 47L116 58Q100 53 88 58Q76 53 60 58Z" fill="url(#pGold)"/><path d="M85 14H91V45H85Z" fill="#8c3a60"/><path d="M85 19L91 23M85 26L91 30M85 33L91 37" stroke="#e59ab4" stroke-width="1.500"/><path d="M88 3L94 10L88 17L82 10Z" fill="url(#pGold)"/><path d="M88 46L92 51L88 57L84 51Z" fill="#cbb3ff"/><path class="gl" d="M99 58L102 192L99.500 195L97 58Z" fill="#fff"/></g></g></svg>`;
}
