// Small in-engine line glyphs. Keep the medal readable when a control is
// 38 CSS pixels across and only a third of the icon is under a thumb.
import { HUNT_ART } from './icon_index.js';
const designs = {
  harpoon: '<g transform="rotate(37 50 50)"><path fill="url(#g)" stroke="none" d="M50 8L28 47L46 37V68H54V37L72 47ZM32 48L50 56L68 48L50 65Z"/><path d="M50 63C29 72 70 86 50 93M40 72L59 80M39 81L53 89"/></g>',
  dragnet: '<path d="M14 39L50 84L86 39M23 46Q50 28 77 46M35 63Q50 51 65 63M50 84V18M32 40L40 70M68 40L60 70"/><path fill="url(#g)" stroke="none" d="M50 9L39 32L50 27L61 32ZM12 28L16 54L30 45ZM88 28L84 54L70 45Z"/>',
  gallows: '<path stroke="url(#g)" d="M28 75V29H77M29 45L45 30M18 76H42" stroke-width="7"/><path d="M64 30V58M57 37H71M57 46H71M64 56C21 91 107 91 64 56Z"/>',
  reaper: '<path d="M24 27C-15 95 108 94 80 34Q62 8 39 37Q29 52 50 53" stroke-dasharray="6 6"/><path fill="url(#g)" stroke="none" d="M54 54L86 28L65 34L79 13Q24 12 54 54Z"/><circle cx="51" cy="53" r="6"/>',
  grapnel: '<g transform="rotate(38 50 50)"><path d="M50 89V52M42 62L58 68M42 73L58 80"/><path stroke="url(#g)" d="M50 55V17M23 37Q50 77 77 37M23 49V31L35 38M77 49V31L65 38M40 28L50 14L60 28" stroke-width="6"/></g>',
  maiden: '<path stroke="url(#g)" d="M50 14L23 37L29 76L50 86L71 76L77 37ZM50 15V84"/><path fill="#c8ffed" stroke="none" d="M20 37L43 46L24 51ZM23 54L44 61L26 68ZM80 37L57 46L76 51ZM77 54L56 61L74 68Z"/>',
  lostfalcon: '<path fill="url(#g)" stroke="none" d="M51 46Q29 20 12 23L27 42L18 41L32 53L22 52L45 65L38 83L61 78L56 61L82 43L72 43L90 26L65 34L71 22Z"/><path d="M47 52L55 44L64 47M29 23L43 30M20 63L34 70"/>',
  greathunt: '<g transform="rotate(207 50 50)"><use href="#a" x="50" y="50"/><use href="#a" x="29" y="58"/><use href="#a" x="71" y="58"/></g><path d="M17 60L36 23M64 79L82 44" stroke-dasharray="3 7"/>',
  bowshot: '<g transform="rotate(40 50 50)"><path d="M9 50Q50 -16 91 50L50 73Z" stroke-width="2.5"/><path d="M9 50Q50 -16 91 50" stroke="url(#g)" stroke-width="7"/><use href="#a" x="50" y="49"/></g>',
  recall: '<path d="M14 23Q22 43 44 58M86 23Q78 43 56 58M50 12V51"/><path d="M43 45L50 54L57 45M31 55L44 58L42 46M69 55L56 58L58 46"/><path fill="url(#g)" stroke="none" d="M16 51L41 67H58L74 59L53 87H38L28 70Z"/>',
  volley: [-36,0,36].map(a => `<use href="#a" x="50" y="49" transform="rotate(${a} 50 78)"/>`).join(''),
  phantom: '<path d="M11 37L44 26M9 53L40 44M16 68L41 60" opacity=".7"/><path d="M26 25L60 38L85 19L75 51L63 56L55 85L45 57L34 53Z" fill="url(#g)" stroke="none"/><path d="M39 39L52 46L52 51L41 48ZM77 37L61 47L61 51L73 48Z" fill="#092326" stroke="none"/>',
  snare: '<g transform="rotate(-38 50 50)"><use href="#a" x="50" y="49"/></g><g transform="rotate(38 50 50)"><use href="#a" x="50" y="49"/></g><path stroke="#ff967c" d="M18 53C-7 31 97 34 81 53S31 45 30 67L22 77"/>',
  deadeye: '<circle cx="59" cy="50" r="24"/><path d="M60 15V23M60 77V85M88 50H94"/><g transform="rotate(90 50 50)"><use href="#a" x="50" y="49"/></g>',
  royal: '<path stroke="url(#g)" stroke-width="6" d="M21 37L32 70Q50 77 68 70L79 37L62 51L50 24L38 51Z"/><circle cx="50" cy="56" r="5" fill="#fff"/><path d="M17 24L12 17M50 9V15M83 24L88 17"/>',
};
// Form seals sit beside the effect text. A small shape in the middle of
// each can still be read when the book collapses to its phone layout.
const seals = {
  plume: ['#286751','M22 80Q42 47 71 25M31 65Q25 18 84 13L77 37L57 44H73L62 59L45 62L54 66L32 72'],
  quarry: ['#18615b','M49 28A23 23 0 1 0 51 28ZM15 50H37M63 50H85M50 15V37M50 63V85M50 49V51'],
  barbs: ['#752f32','M19 79L59 39M38 40L81 19L60 62L59 39ZM25 56L47 51L44 74'],
  flock: ['#2e4767','M13 32L24 42L39 35M61 35L76 42L87 32M33 19L50 27L67 19M31 60L50 78L69 60M40 47L50 53L60 47'],
  pinion: ['#2e5767','M29 77L31 36L24 46M50 82V18L41 30M50 18L59 30M71 77L69 36L76 46'],
  repel: ['#404e57','M18 26L50 37L82 26L71 50L50 59L29 50ZM33 68L50 77L67 68M33 22L50 14L67 22'],
  twice: ['#4e3b74','M17 24L50 46L83 24L50 61ZM23 59L50 78L77 59'],
  hunt: ['#8f3432','M34 26Q34 48 19 57A17 17 0 1 0 47 57Q36 44 34 26ZM69 15Q69 31 59 39A12 12 0 1 0 79 39Z'],
  parting: ['#29676a','M18 76L54 25L37 31M54 25L53 41M45 76L81 25L64 31M81 25L80 41'],
  net: ['#386858','M22 23Q50 35 78 23Q66 50 78 77Q50 65 22 77Q34 50 22 23ZM22 23L78 77M22 77L78 23M28 50H72M50 28V72'],
  cut: ['#803c31','M14 49L86 51M39 31L26 68M57 31L44 68M75 31L62 68'],
  bells: ['#744423','M22 65Q33 59 32 42A18 18 0 0 1 68 42Q67 59 78 65ZM43 74Q50 86 57 74M50 23V15M21 27L14 42M79 27L86 42'],
  blood: ['#782d35','M50 15C46 27 25 46 25 59A25 25 0 0 0 75 59C75 46 54 27 50 15ZM50 44V68M38 56H62'],
  dread: ['#5b3353','M13 50Q50 7 87 50Q50 93 13 50ZM49 37A13 13 0 1 0 51 37ZM50 15V21M50 79V85'],
  encore: ['#295854','M28 63A25 25 0 1 1 51 76M16 58L31 67L38 51M44 49L51 56L62 43'],
  coronet: ['#78562f','M19 34L37 50L50 20L63 50L81 34L69 69H31ZM34 79H66M50 52V58'],
  ring: ['#6d4829','M36 36L18 18M16 36H36V16M64 36L82 18M84 36H64V16M36 64L18 82M16 64H36V84M64 64L82 82M84 64H64V84M50 49V51'],
  command: ['#674766','M29 18H71M29 82H71M34 21C34 51 66 51 66 79M66 21C66 51 34 51 34 79M36 32H64M42 70H58'],
};
const cache = new Map();
export function huntForm(id) {
  if (Object.hasOwn(designs, id)) return huntIcon(id).replace('<img ', '<img class="form-art" ');
  const seal = seals[id];
  if (!seal) return '';
  if (!cache.has(id)) {
    const [metal, d] = seal;
    const path = `<svg xmlns="http://www.w3.org/2000/svg" width="88" height="88" viewBox="0 0 100 100">
      <defs>
        <radialGradient id="bg"><stop stop-color="${metal}"/><stop offset="1" stop-color="#0e0c10"/></radialGradient>
        <linearGradient id="gold" x2=".3" y2="1"><stop stop-color="#fffcec"/><stop offset=".58" stop-color="#ffe6aa"/><stop offset="1" stop-color="#d98f49"/></linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#bg)"/>
      <path d="M5 31V5H31M69 5H95V31M95 69V95H69M31 95H5V69" stroke="#a5773d" stroke-width="2" fill="none"/>
      <path d="${d}" stroke="url(#gold)" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
    cache.set(id, `<img alt="" class="form-art" draggable="false" src="data:image/svg+xml,${encodeURIComponent(path)}">`);
  }
  return cache.get(id);
}
export function huntIcon(name, base = 0) {
  if (!base && HUNT_ART.has(name)) return `<img alt="" draggable="false" src="art/ui/hunt-${name}.webp">`;
  const key = name + base;
  if (!cache.has(key)) {
    const tones = { harpoon: '#9b4936', reaper: '#277c71', lostfalcon: '#377295', grapnel: '#3b6693',
      gallows: '#783744', maiden: '#8c3531', greathunt: '#996126', dragnet: '#226357' };
    const hue = tones[name] || ['#2d7765','#615287','#8e3d45','#a06028','#434e7c','#27527c','#762b54'][base] || '#2d7765';
    const path = `<svg xmlns="http://www.w3.org/2000/svg" width="194" height="194" viewBox="0 0 100 100">
      <defs>
        <radialGradient id="bg"><stop stop-color="${hue}"/><stop offset="1" stop-color="#071317"/></radialGradient>
        <linearGradient id="g" x2=".6" y2="1"><stop stop-color="#fffcec"/><stop offset=".45" stop-color="#ffde90"/><stop offset="1" stop-color="#ad6734"/></linearGradient>
        <g id="a"><path d="M0 -24V28" stroke="#ffffe3" stroke-width="3"/><path fill="url(#g)" d="M0 -41L-9 -17L0 -21L9 -17ZM0 25L-7 15V28L0 36L7 28V15Z" stroke="none"/></g>
      </defs>
      <circle cx="50" cy="50" r="48" fill="url(#bg)" stroke="url(#g)" stroke-width="3"/>
      <circle cx="50" cy="50" r="43" stroke="#ffe7a4" stroke-width=".9" stroke-dasharray="1 4" fill="none"/>
      <g stroke="#baffeb" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round">${designs[name]}</g></svg>`;
    cache.set(key, `<img alt="" draggable="false" src="data:image/svg+xml,${encodeURIComponent(path)}">`);
  }
  return cache.get(key);
}
