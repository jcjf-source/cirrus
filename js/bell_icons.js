// Brass, bone and garnet. Keep the same mask silhouette on the HUD, the
// seals in the book and the spending skills, even at phone sizes.
const head = 'M0 -28Q-26 -28 -23 -6Q-20 19 0 29Q20 19 23 -6Q26 -28 0 -28Z';
const eyes = 'M-20 -9L-3 -3L-10 1L-18 -2ZM20 -9L3 -3L10 1L18 -2ZM0 -25L4 -19L0 -12L-4 -19ZM0 -4L-4 10H2ZM-7 18Q0 9 7 18L0 16Z';
export const maskGlyph = `<svg viewBox="-26 -32 52 64" aria-hidden="true"><path fill="currentColor" stroke="currentColor" stroke-width="2" d="${head}"/><path fill="#200f1c" d="${eyes}"/><path class="cut" d="M-15 21L14 -23" stroke="#310e16" stroke-width="6"/></svg>`;
const mask = (x, y, s, tilt = 0) => `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${s})"><path d="${head}" stroke="#55241e" stroke-width="2" fill="url(#ivory)"/><path d="${eyes}" stroke="none" fill="#2b111b"/></g>`;
const bells = `<g stroke="url(#g)" stroke-width="4">
  <circle cx="50" cy="22" r="6"/><path fill="#451c25" d="M19 72C34 63 22 30 50 29C78 30 66 63 81 72Z"/>
  <path d="M32 47H68M29 61H71M40 61Q42 45 50 39Q58 45 60 61"/>
  <path d="M50 47L56 58L50 67L44 58Z" stroke="none" fill="#fff6ce"/>
  <circle cx="50" cy="79" r="6" stroke="#ffbc61" fill="#fff2ac"/>
</g>`;
const designs = {
  attack: ['#933c38', `<path d="M17 61Q17 76 39 85M12 46Q6 69 22 78M59 14L46 22" stroke-width="3"/><g transform="rotate(-30 50 51)">${bells}</g>`],
  rites: ['#a32e2b', `<path fill="url(#g)" stroke="none" d="M50 5L58 34L86 19L69 42L96 50L66 57L83 82L56 67L50 95L44 68L17 82L32 57L4 50L32 42L15 19L42 34Z"/>${mask(50,49,1.04)}`],
  pallbearer: ['#36476e', `<path d="M13 69Q23 49 31 29Q47 0 68 27L89 68L66 55L58 74L46 56L32 71L27 58Z" fill="#140f25" stroke="url(#g)"/>${mask(49,38,.6)}<path stroke="#fff7de" stroke-width="5" d="M19 80Q47 73 78 49M53 59L65 73"/>`],
  absolution: ['#24796a', `<path d="M15 43L29 68L50 83L71 68L85 43Q72 47 62 59M38 59Q28 47 15 43" stroke="url(#g)"/><path d="M43 14H57V32H73V45H57V65L50 72L43 65V45H27V32H43Z" fill="url(#ivory)" stroke="none"/>`],
  witness: ['#73458a', `<path d="M9 48Q50 -1 91 48Q50 94 9 48ZM50 26V10M29 31L20 20M71 31L80 20" stroke="url(#g)"/>${mask(50,47,.65)}<path d="M50 72L55 81L50 90L45 81Z" stroke="none" fill="#ff9b87"/>`],
  tithe: ['#9c1329', `<path d="M50 9C44 28 25 42 27 57A23 23 0 0 0 73 57C75 42 56 28 50 9Z" fill="#bc1730" stroke="url(#g)"/>${mask(50,54,.65)}<path d="M15 52Q14 78 45 87M85 52Q86 78 55 87"/>`],
  vespers: ['#7e542a', `<path stroke-width="3" d="M32 19Q15 32 21 54M68 19Q85 32 79 54M20 21Q6 35 12 57M80 21Q94 35 88 57"/>${bells}`],
};
const forms = {
  knell: 'M27 58Q41 50 33 36Q50 12 67 36Q59 50 73 58ZM47 67H53M18 38Q8 70 35 77M82 38Q92 70 65 77',
  solace: 'M50 13L61 43L50 82L39 43ZM17 49H31M69 49H83M22 28L32 36M78 28L68 36',
  ashes: 'M48 17Q53 38 30 49L29 37Q7 80 51 81Q90 74 71 34L61 52Q64 34 48 17ZM48 77Q36 71 52 56L59 71',
  bier: 'M19 40H81V61H19ZM27 61V74M73 61V74M39 60V40M61 60V40M50 16V39M39 26H61',
  twins: 'M18 34Q33 16 48 34L45 56L33 70L21 56ZM52 34Q67 16 82 34L79 56L67 70L55 56ZM26 44L32 48M74 44L68 48',
  widows: 'M49 14C48 35 20 43 36 60Q51 73 65 55Q72 42 49 14ZM16 42L22 54M84 42L78 54M26 73Q48 87 74 73',
  mercy: 'M50 77Q3 45 24 27Q36 17 50 35Q64 17 76 27Q97 45 50 77ZM37 47H63M50 37V58',
  refuge: 'M20 28L50 17L80 28Q78 63 50 82Q22 63 20 28ZM37 44H63M50 31V63',
  pilgrim: 'M23 65L46 43L23 22M49 77L76 50L49 23M24 79H37',
  perjury: 'M13 48Q50 14 87 48Q50 82 13 48ZM27 79L71 21M50 36A12 12 0 1 1 49 36',
  accuser: 'M21 66L33 28M44 74L56 20M67 66L79 28M20 47H80',
  recant: 'M22 41Q43 10 69 34Q92 59 60 75Q37 83 30 57M17 24L20 44L39 41M44 54L29 54L20 67',
  martyrs: 'M50 16L22 68H78ZM37 52H63M50 37V74M15 35L25 42M85 35L75 42',
  votive: 'M38 44H62V78H38ZM26 79H74M50 35C30 30 51 24 52 12Q70 35 50 35ZM40 57L50 63L60 50',
  dispense: 'M24 31Q4 73 50 79Q88 77 80 36L67 22M19 48L24 27L42 37M48 26V54L65 60',
  matins: 'M17 64H83M28 64A22 22 0 0 1 72 64M50 18V32M21 32L31 42M79 32L69 42M33 76H67',
  requiem: 'M19 37V63M40 25V75M60 25V75M81 37V63M13 49H87',
  silence: 'M25 67C41 59 26 29 50 29Q71 28 70 54L78 67ZM45 76H55M50 21V29M22 76L77 21',
};
const cache = new Map();
const metals = ['#933c38','#42516e','#3a6152','#753038','#68522d','#563b76','#98292f'];
export function bellIcon(id, base = 0) {
  const key = id + base;
  if (cache.has(key)) return cache.get(key);
  const form = forms[id];
  const [hue, shape] = designs[id] || designs.attack;
  const color = form ? '#5c3744' : id === 'attack' ? metals[base] || hue : hue;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="192" height="192">
    <defs>
      <radialGradient id="bg"><stop stop-color="${color}"/><stop offset="1" stop-color="#180f1c"/></radialGradient>
      <linearGradient id="g" x2=".4" y2="1"><stop stop-color="#ffefbf"/><stop offset=".55" stop-color="#f8cb79"/><stop offset="1" stop-color="#b16a3b"/></linearGradient>
      <linearGradient id="ivory" x2=".3" y2="1"><stop stop-color="#fff"/><stop offset=".5" stop-color="#fff5df"/><stop offset="1" stop-color="#d49a86"/></linearGradient>
    </defs>
    <circle cx="50" cy="50" r="48" fill="url(#bg)" stroke="url(#g)" stroke-width="3"/>
    <g fill="none" stroke="#fff1cf" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="50" cy="50" r="43" stroke-width="1.5" stroke-dasharray="1 5" opacity=".7"/>
      ${form ? `<path stroke="url(#g)" stroke-width="5" d="${form}"/>` : shape}
    </g></svg>`;
  const icon = `<img alt="" class="${form ? 'form-art' : ''}" draggable="false" src="data:image/svg+xml,${encodeURIComponent(svg)}">`;
  cache.set(key, icon);
  return icon;
}
