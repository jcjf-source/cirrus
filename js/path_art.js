// Heraldry is drawn at the size of the large seal, then shared by the
// character register, talent panel, skill book, combat bar and report.
const metal = {
  castellan: ['#c49944', '#ffe6a5'], bloodletter: ['#ae3436', '#ff9479'], revenant: ['#7855a7', '#d4b9ff'],
  gaoler: ['#278171', '#96efdb'], marksman: ['#ac692c', '#ffd893'], falconer: ['#396da0', '#99d9ff'],
  cantor: ['#406e89', '#a7e6ff'], martyr: ['#9d314a', '#ffa7ae'], inquisitor: ['#896aa0', '#e3c7ff'],
};
const emblem = {
  castellan: ['M28 28h9v10h9V26h8v12h9V28h9v21l-6 5v15L50 82 34 69V54l-6-5Z',
    'M39 48h22m-18 23V59l7-6 7 6v12M50 15v5M18 42l5 5m59-5-5 5'],
  bloodletter: ['M50 15Q47 33 33 50Q18 74 50 83Q82 74 67 50Q53 33 50 15Z',
    'M50 40v31M39 55l11 11 11-11M24 24l10 16M76 24 66 40M16 56l8 16M84 56l-8 16'],
  revenant: ['M24 76Q22 29 50 15Q78 29 76 76L63 66 60 81 50 70 40 81 37 66Z',
    'M34 57Q33 41 50 28Q67 41 66 57M41 48l5 3m13-3-5 3M50 58v5M18 45l2-8m62 8-2-8'],
  gaoler: ['M27 24L41 17 56 32 43 49 28 42ZM73 76L59 83 44 68 57 51 72 58Z',
    'M39 36L61 64M18 53l14 14m-14 0 14-14M67 32h14M74 25v14M33 29l6-3m28 45-6 3'],
  marksman: ['M50 25Q72 26 75 50Q72 74 50 75Q28 74 25 50Q28 26 50 25ZM50 36 61 50 50 64 39 50Z',
    'M50 14v17m0 38v17M14 50h17m38 0h17M26 26l9 9m30 30 9 9M26 74l9-9m30-30 9-9M50 48v4'],
  falconer: ['M50 79 39 59 24 52 14 30 38 39 43 29 53 26 66 36 53 39 57 47 86 30 76 52 61 59Z',
    'M50 75V55m-7-3L25 42m32 13 17-12M49 32h2M38 66l-9 7m33-7 9 7'],
  cantor: ['M50 17Q67 21 67 47L75 60H25L33 47Q33 21 50 17ZM41 66Q50 83 59 66Z',
    'M40 46l10-17 10 17M39 53h22M25 23l-5 15m55-15 5 15M20 67l13 10m47-10-13 10'],
  martyr: ['M50 83Q8 49 28 32Q40 22 50 38Q60 22 72 32Q92 49 50 83Z',
    'M50 20v46m-9-20h18M35 52l-8 10m38-10 8 10M37 14l3 6m23-6-3 6'],
  inquisitor: ['M15 43 50 22 85 43 50 64ZM50 31a12 12 0 1 0 .1 0',
    'M50 38v10M50 14v5M28 20l5 6m39-6-5 6M39 66l11 14 11-14M23 58l6 5m48-5-6 5'],
};
const skills = {
  // The six crowns of each class. Each sigil depicts what the cast does.
  ram: ['castellan','M22 42H63L72 50 63 58H22ZM31 41V29h23v12M32 59v8m19-8v8M25 75h32M74 29l-7 8m8 34-8-8M82 50h-4'],
  flywheel: ['bloodletter','M50 22a28 28 0 1 0 .1 0M45 44l9-3 5 10-9 8-9-8ZM48 41Q64 37 65 22M58 54Q69 60 79 52M47 57Q34 71 42 79M41 45Q24 45 22 34'],
  lastHook: ['bloodletter','M42 18 58 18V33L50 41 42 33ZM50 34V63Q51 80 68 69L73 53 62 59M28 40V65l-5-8m5 8 5-8'],
  warChoir: ['castellan','M24 51H36L63 32V68L36 57H24ZM39 60l5 14H33l-5-13M69 40q9 10 0 20M75 31q15 19 0 38'],
  narrowGate: ['revenant','M24 67V35L37 23v49M76 67V35L63 23v49M50 24v53m-7-9 7 10 7-10M42 40h16M22 75h15m26 0h15'],
  judgement: ['revenant','M29 32l4 15h34l5-15-15 7-7-16-8 16ZM50 52v30m-9-10 9 10 9-10M35 59h30M22 49l-5 6m61-6 5 6'],
  loneArrow: ['marksman','M31 34Q15 52 50 75Q85 51 69 34Q57 24 50 39Q43 24 31 34ZM25 72 77 20m-13 3 13-3-4 13M25 59v13h13'],
  splitSky: ['falconer','M22 29 76 71M23 71 77 29M63 27l14 2-4 14m-10 30 13-2-3-14M50 17v18m0 30v18'],
  turnstile: ['gaoler','M23 27v46M77 27v46M19 50h62M40 36 50 50 40 64m20-28L50 50l10 14M32 30h7m22 40h7'],
  goldenHour: ['marksman','M19 62H81M26 70H74M33 61a17 17 0 0 1 34 0M50 17v17M23 30l10 11M77 30 67 41M50 57l10-10M20 46l5 3m55-3-5 3'],
  lastFlight: ['falconer','M24 35L50 69 76 35M50 22v48m-8-11 8 11 8-11M27 26l-5 4-1 9m59 0-1-9-5-4M31 73l19 7 19-7'],
  kingsToll: ['marksman','M24 33l4 13h44l4-13-16 6-10-16-10 16ZM33 52V70l-6-7m6 7 6-7M50 52v27l-6-7m6 7 6-7M67 52V70l-6-7m6 7 6-7'],
  bellRope: ['cantor','M21 47q6-8 6-15a11 11 0 0 1 22 0q0 7 6 15ZM35 49q0 34 23 28t11-25q-9-5-11 5t14 3M32 55h12'],
  bellGrave: ['cantor','M29 70V38a21 21 0 0 1 42 0v32M20 71h60M44 39h12M50 33v18m-15 8h30M28 78h44'],
  bellOath: ['inquisitor','M50 19v61M30 74h40M20 34h60M30 35 20 55h20ZM70 35 60 55h20ZM22 55q8 10 16 0m24 0q8 10 16 0M44 25l6-7 6 7'],
  bellWine: ['martyr','M24 43H76Q73 64 50 64Q27 64 24 43ZM50 65v12M36 78h28M50 16l-7 13q7 14 14 0ZM27 22l-3 8m49-8 3 8'],
  bellGrace: ['cantor','M31 23H69M31 77H69M35 24Q35 42 50 50Q65 42 65 24M35 76Q35 58 50 50Q65 58 65 76M44 67h12M23 46l6 6m-6 0 6-6m42 0 6 6m-6 0 6-6'],
  bellOffice: ['inquisitor','M18 36l18-6 14 10 14-10 18 6v32l-19-5-13 10-13-10-19 5ZM50 41V72M27 43l7-2 8 6m16 0 8-6 7 2M50 17v11M38 23h24'],
  rampart: ['castellan','M22 67V33h9v10h12V30h14v13h12V33h9v34H60V56l-10-6-10 6v11ZM28 75h44'],
  palecutter: ['revenant','M66 20Q36 50 66 80Q19 72 24 43Q30 23 66 20ZM68 36l11 14-11 14'],
  wheel: ['bloodletter','M50 22a28 28 0 1 0 .1 0M50 37a13 13 0 1 0 .1 0M22 33l56 34M22 67l56-34M50 16v68'],
  passage: ['revenant','M30 75V34L50 20 70 34V75M40 70V39L50 32 60 39V54M19 64h60L66 51m13 13L66 77'],
  irontree: ['bloodletter','M50 79V19l-6 8m6-8 6 8M50 54 26 43V30l-6 6M50 54 74 43V30l6 6M32 77l18-10 18 10M35 36l15 8 15-8'],
  standard: ['castellan','M32 80V19M32 25Q46 18 60 28L78 25 66 41 75 55Q62 61 49 53L32 54M24 80h17M49 33v12m-6-6h12'],
  crossroads: ['castellan','M50 17V82M17 50H83M28 39v22M72 39v22M39 28h22M39 72h22M50 38l12 12-12 12-12-12Z'],
  retinue: ['revenant','M50 18V77l-6-8m6 8 6-8M38 29h24M29 28v37m-8-27h16M71 28v37m-8-27h16M25 72l4 5 4-5m34 0 4 5 4-5'],
  passing: ['cantor','M28 51Q42 48 42 30Q50 15 58 30Q58 48 72 51ZM42 57h16M50 69v14M38 65l-10 9m34-9 10 9M22 30l7 6m49-6-7 6'],
  ossuary: ['inquisitor','M29 54Q17 25 50 22Q83 25 71 54L61 62V75H39V62ZM36 45l7 3m21-3-7 3M50 52v6M46 68v6m8-6v6'],
  cortege: ['cantor','M23 56h54L62 66H38ZM29 53V35l7-5 7 5v18m0 0V26l7-5 7 5v27m0 0V35l7-5 7 5v18M33 75h34'],
  watchman: ['inquisitor','M50 19 70 33V66L50 80 30 66V33ZM38 45q12-17 24 0-12 17-24 0ZM50 40v10m0 9v9M20 34v32m60-32v32'],
  hospice: ['cantor','M23 75V42L50 19 77 42V75ZM50 38v24M38 50h24M16 48l34-29 34 29'],
  summons: ['inquisitor','M50 34 65 50 50 66 35 50ZM15 50h14l-7-8m7 8-7 8m63-8H71l7-8m-7 8 7 8M50 15v12m0 46v12M50 46v8'],
  redmass: ['martyr','M25 40H75Q70 60 50 60Q30 60 25 40ZM50 61v15M37 78h26M50 15l-8 14 8 6 8-6ZM22 28l7 6m49-6-7 6'],
  pilgrimage: ['martyr','M35 81Q65 56 46 49Q34 42 50 30M22 72Q46 55 34 49M65 78Q84 52 60 43M50 15v15m-8-8h16M22 44l6-16m50 16-6-16'],
};
const cache = new Map();
const rays = Array.from({length: 24}, (_, i) =>
  `<path d="M50 6v${i % 3 ? 3 : 7}" transform="rotate(${i * 15} 50 50)"/>`).join('');
export function sealSource(id) {
  if (cache.has(id)) return cache.get(id);
  const school = skills[id]?.[0] || id;
  const [base, light] = metal[school];
  const [shape, lines] = emblem[id] || ['', skills[id][1]];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200">
    <defs>
      <radialGradient id="body" cx=".4" cy=".38" r=".58"><stop stop-color="${base}"/><stop offset=".7" stop-color="#1a1420"/><stop offset="1" stop-color="#06070c"/></radialGradient>
      <linearGradient id="gold" x1=".18" y1="0" x2=".7" y2="1"><stop stop-color="#ffefb7"/><stop offset=".36" stop-color="#bc8b46"/><stop offset=".63" stop-color="#ffdea0"/><stop offset="1" stop-color="#75462f"/></linearGradient>
    </defs>
    <circle cx="50" cy="50" r="48" fill="url(#body)" stroke="url(#gold)" stroke-width="2"/>
    <g fill="none" stroke="url(#gold)"><circle cx="50" cy="50" r="43.5"/><circle cx="50" cy="50" r="46" stroke-width=".6"/></g>
    <g stroke="${light}" stroke-width="1.35" opacity=".72">${rays}</g>
    <g stroke-linejoin="round" stroke-linecap="round">
      ${shape ? `<path d="${shape}" fill="#171119" fill-rule="evenodd" stroke="url(#gold)" stroke-width="4"/>` : ''}
      <path d="${lines}" stroke="#110c10" stroke-width="7" fill="none"/>
      <path d="${lines}" stroke="${light}" stroke-width="${shape ? 3.4 : 4.6}" fill="none"/>
      <path d="M50 3l4 6-4 6-4-6ZM50 85l4 6-4 6-4-6Z" fill="url(#gold)"/>
    </g></svg>`;
  const src = 'data:image/svg+xml,' + encodeURIComponent(svg);
  cache.set(id, src);
  return src;
}
export const seal = (id, cls = '') => `<img draggable="false" class="${cls}" src="${sealSource(id)}" alt="">`;
export const pathColor = id => metal[id][1];
