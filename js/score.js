// The music. One theme, written in the 12/8 of Korean folk drumming, carries the whole game:
// the islands play it in gutgeori (slow, swaying), a fight doubles the time into jajinmori on the same beat,
// the Kindly Light answers with a lullaby in the limping ten of eotmori, and once she breaks, both tunes meet.
// The other bosses have pieces of their own in bossmusic.js; players.js is how every line and chord is played.
import { ac, G, note, drum, sample, hushStings, duck } from './synth.js';
import { tune, find, sing, chord, bass, at, r, jig } from './players.js';
import { PIECES } from './bossmusic.js';
import { trackKey } from './tracks.js';
import { ENDINGS, endingRotation } from './endings.js';

/* ---------- the tunes: note:length in eighths, | between bars, - is silence ---------- */
const T = {
  theme: tune(
    'A4:3 D5:4 E5:2 F#5:3 | E5:2 D5:1 B4:9 | B4:3 D5:4 E5:2 A5:3 | F#5:2 E5:10 | A5:3 B5:2 A5:1 F#5:3 E5:2 D5:1 | E5:3 F#5:2 E5:1 B4:6 | A4:3 D5:2 E5:1 F#5:4 E5:2 | D5:12',
  ),
  again: tune(
    'A4:2 B4:1 D5:4 E5:2 F#5:3 | E5:2 D5:1 B4:6 D5:2 E5:1 | F#5:2 A5:1 B5:6 A5:2 F#5:1 | E5:9 F#5:2 A5:1 | B5:3 D6:3 B5:2 A5:1 F#5:3 | A5:2 F#5:1 E5:6 D5:3 | B4:2 D5:1 E5:3 F#5:2 E5:1 D5:2 B4:1 | D5:12',
  ),
  far: tune(
    'B5:5 A5:1 F#5:3 A5:3 | E5:8 D5:1 E5:1 F#5:2 | A5:5 G5:1 E5:3 G5:3 | D5:9 -:3 | B4:2 D5:1 E5:3 D5:2 E5:1 F#5:3 | E5:2 F#5:1 A5:3 F#5:2 A5:1 B5:3 | D6:6 B5:3 A5:3 | A5:12',
  ),
  solo: tune(
    'D4:2 A4:1 D5:3 C5:2 A4:1 G4:3 | A4:9 -:3 | F4:2 G4:1 A4:3 C5:2 D5:1 F5:3 | D5:9 -:3 | G5:3 F5:2 D5:1 C5:3 D5:3 | A4:6 C5:3 A4:3 | G4:2 A4:1 C5:3 D5:2 E5:1 G5:3 | A5:12',
  ),
  open: tune('A4:6 D5:6 | E5:3 F#5:9 | -:3 A5:6 B5:2 A5:1 | F#5:2 E5:10'),
  close: tune('A4:3 D5:9 | -:12 | A4:3 D5:4 E5:5 | -:12 | F#5:2 E5:1 B4:9 | -:12 | A4:6 E5:6 | D5:12'),
  under: tune('F#4:12 | G4:9 A4:3 | B4:12 | D5:6 A4:6 | D5:9 A4:3 | B4:6 G4:6 | F#4:6 A4:6 | F#4:12'),
  lull: tune(
    'A5:3 D5:2 F5:3 E5:2 | D5:8 C#5:2 | D5:3 F5:2 A5:3 Bb5:2 | A5:10 | D6:3 C6:2 Bb5:3 A5:2 | G5:3 Bb5:2 A5:5 | F5:3 G5:2 E5:3 C#5:2 | D5:10',
  ),
  fury: tune(
    'D5:1 E5:1 F5:1 A5:2 D6:3 C6:2 | Bb5:3 A5:2 F5:3 G5:2 | E5:1 F5:1 G5:1 Bb5:2 A5:3 G5:2 | C#5:3 E5:2 A5:5 | Bb5:3 D6:2 F6:3 E6:2 | D6:3 A5:2 F5:3 E5:2 | G5:3 F5:2 E5:3 C#5:2 | D5:5 A5:5',
  ),
};
// bass note, then four voices
const C = {
  D: [38, 57, 62, 66, 69],
  G: [43, 59, 62, 67, 69],
  Em: [40, 59, 62, 64, 67],
  As: [45, 57, 62, 64, 69],
  A: [45, 57, 61, 64, 69],
  Bm: [35, 59, 62, 66, 69],
  C9: [36, 60, 62, 64, 67],
  Fm: [42, 57, 61, 64, 66],
  Dm: [38, 57, 62, 65, 69],
  Am: [45, 57, 60, 64, 67],
  F: [41, 57, 60, 65, 69],
  Bb: [46, 58, 62, 65, 69],
  C: [36, 55, 60, 64, 67],
  Gm: [43, 58, 62, 67, 70],
  A7: [45, 57, 61, 64, 67],
};
const chords = (s) => s.split(' ').map((k) => C[k]);
const CH = {
  open: chords('D D G As'),
  theme: chords('D G Em As Bm G A D'),
  again: chords('Bm G Em C9 G Em As D'),
  far: chords('G A C9 G Em Bm G As'),
  solo: chords('Dm Am F Dm Bb F C As'),
  close: chords('D G D G Em C9 As D'),
  // the same bars when the blades are out
  openF: chords('Bm Bm G Em'),
  themeF: chords('Bm G Em Fm Bm G Em Bm'),
  againF: chords('Bm G Em Fm G Em Fm Bm'),
  farF: chords('G Fm C9 G Em Bm G Fm'),
  closeF: chords('Bm G Bm G Em C9 Fm Bm'),
  lull: chords('Dm Dm Bb F Bb Gm A7 Dm'),
  fury: chords('Dm Bb A7 A Bb Dm A7 Dm'),
  hero: chords('Dm Bb Gm Am Dm Bb Gm Dm'),
};
/* ---------- which section follows which ---------- */
const ISLE = [
    ['open', 4],
    ['theme', 8],
    ['again', 8],
    ['far', 8],
    ['solo', 8],
    ['theme', 8, 1],
    ['close', 8],
  ],
  TITLE = [
    ['open', 4],
    ['theme', 8, 1],
    ['far', 8],
    ['theme', 8, 1],
    ['solo', 8],
  ],
  BOSS = [
    ['in', 4],
    ['lull', 8],
    ['fury', 8],
    ['lull', 8, 1],
    ['drums', 8],
    ['fury', 8, 1],
  ],
  RUSH = [
    ['in', 2],
    ['fury', 8],
    ['hero', 8],
    ['lull', 8, 1],
    ['fury', 8, 1],
    ['hero', 8, 1],
    ['drums', 4],
  ];
// each sky has its own key, pace and soloists
const PALS = {
  halcyon: { key: 0, pace: 0.97, lead: ['fiddle', 'flute'], bird: 0.6, choir: 1 },
  dawn: { key: 0, pace: 1, lead: ['flute', 'fiddle'], bird: 1 },
  porcelain: { key: 0, pace: 1, lead: ['flute', 'fiddle'], bird: 1 },
  noon: { key: 2, pace: 1.06, lead: ['silk', 'flute'], bird: 1.3 },
  amber: { key: -3, pace: 0.95, lead: ['fiddle', 'silk'], bird: 0.5 },
  cloister: { key: -3, pace: 0.9, lead: ['silk', 'flute'], bird: 0.1, choir: 1 },
  reliquary: { key: -2, pace: 0.9, lead: ['flute', 'silk'], bird: 0.1, choir: 1 },
  lilac: { key: -2, pace: 0.92, lead: ['flute', 'silk'], bird: 0.35, choir: 1 },
};

/* ---------- state ---------- */
const S = {
  mood: 3,
  encounter: 0,
  phase: 1,
  pal: PALS.dawn,
  song: '',
  bar: 0,
  tick: 0,
  next: -1,
  heat: 0,
  calm: 0,
  rest: 0,
  victoryUntil: 0,
  amb: null,
  puff: 0,
  bird: 4,
  stale: false,
  boss: 'aurelienne',
  tide: 0,
  tideTo: 0,
  told: false,
  crest: false,
};
const HERS = 'aurelienne',
  // the piece being played, if it is one of those in bossmusic.js
  piece = () => PIECES[S.song.split(':')[0]],
  second = () => (S.song.endsWith(':2') ? 1 : 0);
export const key = () => {
  if (ac && ac.currentTime < S.victoryUntil) return 2; // chimes over the organ in E minor
  return S.song === 'taped' ? (trackKey() ?? 0) : S.song === 'rush' ? 2 : S.song === 'boss' ? 0 : piece() ? piece().home[second()] : S.pal.key;
};
export const isBoss = () => S.mood === 2;
export const who = () => S.boss;
// 0 islands, 1 a fight, 2 a boss, 3 the title.
// o.pal: the sky. o.boss: whose theme. o.phase: 2 for its second form.
// o.tide, 0 to 1: how high a wave of enemies stands. It stays as set until changed, or until the fight is over; let it fall to 0 and it breaks. Below 0: gone, without the flourish
export function setMood(m, o) {
  if (S.victoryUntil && (o?.pal || m === 2 || m === 3)) endVictory();
  if (o?.pal) {
    S.pal = PALS[o.pal] || PALS.dawn;
    S.stale = true;
  }
  if (m === 2) {
    // A retry can enter the same arena between two ticks of the audio clock.
    // Phase changes keep the encounter and its recording.
    if (o?.boss || S.mood !== 2) {
      S.encounter++;
      S.boss = Object.hasOwn(PIECES, o?.boss) ? o.boss : HERS;
    }
    S.phase = o?.phase || (S.mood === 2 && !o?.boss ? S.phase : 1);
    S.tideTo = S.tide = 0;
    S.crest = false;
  } else if (o?.tide < 0) {
    S.tideTo = S.tide = 0;
    S.crest = false;
  } else if (o?.tide >= 0) {
    S.tideTo = Math.min(1, o.tide);
    S.told = true;
  }
  S.mood = m;
}
// slow swaying time: deong, gideok, kung, and the stick's quiet roll
function gutgeori(i, t, v) {
  const g = G.isle;
  if (i === 0) {
    drum('gung', t, v, { g });
    drum('chae', t, v * 0.5, { g, pan: 0.25 });
  }
  if (i === 6 || i === 12 || i === 18) drum('gung', t, v * 0.7, { g });
  if (i === 4 || i === 16) {
    drum('chae', t - 0.045, v * 0.25, { g, pan: 0.25 });
    drum('chae', t, v * 0.55, { g, pan: 0.25 });
  }
  if ((i > 7 && i < 12) || i > 19) drum('chae', t, v * (0.12 + ((i % 4) + 1) * 0.045), { g, pan: 0.25 });
}
// the same bar at double time. Twelve quick steps
function jajinmori(i, t, v, bar) {
  const g = G.fight;
  if (i === 0 || i === 3 || i === 6 || i === 9) drum('gung', t, v * (i ? 0.75 : 1), { g });
  if (i === 0 || i === 3 || i === 8 || i === 10) drum('chae', t, v * (i === 8 ? 0.8 : 0.5), { g, pan: 0.3 });
  if (i === 0 || i === 6 || (i === 5 && bar % 2)) drum('taiko', t, v * (i ? 0.7 : 1.05), { g });
  if (bar % 4 === 3 && i > 5) drum('taikoHi', t, v * (0.3 + (i - 5) * 0.08), { g, pan: (i - 8) * 0.12 });
  else if (i === 4 || i === 10) drum('taikoHi', t, v * 0.36, { g, pan: -0.3 });
  drum('shake', t, v * (i % 3 ? 0.09 : 0.18), { g, pan: 0.4 });
}
const RUN = [
  [1, 0, 3, 4, 0, 3, 2, 0, 3, 4, 3, 2],
  [1, 0, 2, 3, 0, 4, 3, 0, 2, 1, 2, 3],
  [2, 3, 4, 0, 3, 2, 1, 0, 2, 3, 0, 4],
];

function isle(F, t, step) {
  const { name, full, b, len, turn } = find(F, S.bar),
    i = S.tick,
    k = S.pal.key,
    hot = S.heat > 0.5,
    cool = 1 - S.heat * 0.75,
    ch = ((hot && CH[name + 'F']) || CH[name])[b],
    bar = step * 24,
    L = S.pal.lead,
    a = L[turn % 2],
    z = L[1 - (turn % 2)];
  if (i === 0) {
    const big = full || name === 'far',
      d = bar * 1.04;
    chord(ch, t, d, (big ? 0.14 : 0.1) * (name === 'solo' ? 0.6 : 1), k, { top: hot ? 2 : 4 });
    bass(ch, t, d, big ? 0.17 : 0.12, k);
    if (big || S.pal.choir || (name === 'open' && b === 2)) chord(ch, t, d, full ? 0.1 : 0.065, k, { inst: 'choir', a: 0.9, top: 3 });
    if (full && b % 4 === 0) {
      drum('brass', t, 0.07, { g: G.isle, far: true });
      drum('taiko', t, 0.34, { g: G.isle, far: true });
    }
    if (name === 'solo' && b === 0) drum('gong', t, 0.16, { g: G.isle, far: true });
    if ((full || name === 'far') && b === len - 1) drum('riser', t + bar - 1.6, 0.05, { g: G.isle });
  }
  // the zither rolls through the chord underneath
  const roll = a === 'silk' && name === 'theme' ? [0, 12] : (b + turn) % 2 ? [0, 4, 6, 10, 12, 18, 22] : [0, 6, 8, 12, 16, 18];
  if (!hot && name !== 'solo' && roll.includes(i) && r() < 0.94) {
    const j = roll.indexOf(i);
    note('silk', (j ? ch[1 + ((j * 2 + b) % 4)] : ch[0] + 12) + k, t + jig(), 2.2, j ? 0.2 : 0.3, {
      g: G.isle,
      rel: 0.3,
      pan: -0.25,
      deep: j ? 0 : 0.2,
    });
  }
  if (name === 'open' ? b > 1 : name !== 'solo' && name !== 'close') gutgeori(i, t, (full ? 0.34 : name === 'theme' ? 0.17 : 0.25) * cool);
  if (name === 'solo' && (i === 0 || i === 18) && b % 2 === 0) drum('gung', t, 0.2 * cool, { g: G.isle });
  if (i % 2 === 0) {
    const p = i / 2,
      tn = T[name],
      e = at(tn, b, p),
      li = tn[b].indexOf(e),
      pv = li > 0 ? tn[b][li - 1] : null,
      u = e && step * 2;
    if (e) {
      if (name === 'solo') {
        sing('silk', e, t, u, 0.2, k);
        if (turn % 2) sing('flute', e, t, u, 0.07, k + 12);
      } else if (full) {
        sing('fiddle', e, t, u, 0.2, k, G.isle, pv);
        sing('flute', e, t, u, 0.16, k + (e.m > 81 ? 0 : 12), G.isle, pv);
      } else
        sing(
          name === 'again' ? z : a,
          e,
          t,
          u,
          name === 'open' || name === 'close' ? 0.17 : 0.24,
          k + (name === 'far' && a === 'fiddle' ? -12 : 0),
          G.isle,
          pv,
        );
      if (hot && name !== 'open') sing('fiddle', e, t, u, 0.2, k - (e.m > 78 ? 12 : 0), G.fight, pv);
      if ((name === 'far' || name === 'close') && e.l > 5) note('bell', e.m + k + 12, t, 1.5, 0.04, { g: G.isle, far: true });
    }
    const c = (name === 'again' || full) && !hot && at(T.under, b, p);
    if (c) sing(full ? 'choir' : 'fiddle', c, t, u || step * 2, 0.09, k);
  }
  if (S.tide > 0.02 && S.heat > 0.02) tide(i, t, step, ch, k, i % 2 ? null : at(T[name], b, i / 2), step * 2);
  if (S.heat > 0.02) {
    const q = i % 12,
      h = S.bar * 2 + (i > 11 ? 1 : 0),
      n = RUN[(h >> 1) % 3][q];
    jajinmori(q, t, 0.62, h);
    // a high tide drowns the zither
    if (n && (S.tide < 0.5 || q % 3 === 0))
      note('silk', ch[n] + k + (h % 4 === 3 && q > 8 ? 12 : 0), t, 1.1, q % 3 ? 0.36 : 0.52, { g: G.fight, rel: 0.12, pan: -0.3 });
    // low bows, biting on the beat
    if (![1, 4, 7].includes(q)) {
      const m = ch[0] + k + (q === 5 || q === 11 ? 19 : 12);
      note('str', m, t, 0.13, q % 3 ? 0.42 : 0.68, { g: G.fight, a: 0.01, rel: 0.04, pan: 0.15 });
      if (q % 3 === 0) note('str', m - 12, t, 0.2, 0.5, { g: G.fight, a: 0.01, rel: 0.05, pan: 0.15 });
    }
    if (i === 0) chord(ch, t, bar * 0.96, 0.11, k, { g: G.fight, inst: b % 4 < 2 ? 'str' : 'choir', a: 0.05 });
    if (i === 0 && b % 4 === 0) drum('brass', t, 0.09, { g: G.fight, far: true });
  }
}

/* ---------- the tide: hundreds at once ---------- */
// lies on top of the fight music, twelve quick steps to a bar like it, and thickens as the wave rises
function tide(i, t, step, ch, k, e, u) {
  const g = G.fight,
    v = S.tide,
    q = i % 12;
  if (q === 0 || q === 6 || (v > 0.6 && (q === 3 || q === 9))) drum('daegu', t, (q % 6 ? 0.34 : 0.6) * (0.4 + 0.6 * v), { g });
  if ('x.xx.xx.xx.x'[q] === 'x') drum('taikoHi', t, (q % 3 ? 0.3 : 0.44) * v, { g, pan: q % 2 ? 0.4 : -0.4 });
  if (v > 0.75) drum('chae', t + step / 2, 0.16 * v, { g, pan: 0.3 });
  if (i === 0 || i === 12) {
    // a breath of voices to every bar, each drawn deeper than the last
    chord(ch, t, step * 11.5, 0.2 * v, k, { g, inst: v > 0.5 && i ? 'kids' : 'choir', a: 0.35, top: v > 0.5 ? 4 : 3, swell: 2.2 });
    if (v > 0.8 && i) drum('riser', t, 0.05, { g });
  }
  if (e && v > 0.35) sing('horn', e, t, u, 0.36 * v, k - (e.m > 74 ? 12 : 0), g);
}
// and when it breaks, the sky opens over one long D
function breaks(t) {
  const g = G.sting,
    k = S.pal.key;
  drum('daegu', t, 0.9, { g, far: true });
  drum('gong', t, 0.3, { g, far: true });
  drum('brass', t, 0.2, { g, far: true });
  let pv = null;
  for (const [m, s, d] of [
    [69, 0, 0.4],
    [74, 0.42, 0.5],
    [76, 0.94, 0.26],
    [78, 1.22, 1.7],
  ]) {
    sing('horn', { m, l: 1, p: 1 }, t + s, d, 0.36, k, g, pv);
    sing('fiddle', { m, l: 1, p: 1 }, t + s, d, 0.22, k + 12, g, pv);
    pv = { m };
  }
  chord(C.D, t, 2.9, 0.15, k, { g, inst: 'choir', a: 0.05 });
}

// ten steps, felt as 3+2+3+2, or the same music straightened out to 3+3+3+3
const BEAT = [0, 3, 5, 8],
  stretch = (p) => p + (p >= 5 ? 1 : 0),
  span = (e) => stretch(Math.min(9, e.p + e.l - 1)) - stretch(e.p) + (e.p + e.l === 5 || e.p + e.l === 10 ? 2 : 1);
function boss(F, t, step, rush) {
  const { name, full, b, len, turn } = find(F, S.bar),
    i = S.tick,
    n = rush ? 12 : 10,
    k = rush ? 2 : 0,
    g = G.boss,
    bar = step * n,
    ch = (CH[name] || CH.lull)[(name === 'drums' ? b >> 1 : b) % 8],
    beat = rush ? i % 3 === 0 : BEAT.includes(i),
    loud = rush ? 1 : name === 'lull' && !full ? 0.72 : name === 'in' ? 0.5 : 0.92;
  if (i === 0) {
    chord(ch, t, bar * 1.03, 0.14, k, { g, a: 0.15 });
    bass(ch, t, bar, 0.22, k, g);
    if (name !== 'hero') chord(ch, t, bar * 1.02, name === 'in' || name === 'drums' ? 0.17 : 0.1, k, { g, inst: 'choir', a: 0.12, top: 3 });
    if (b === 0) {
      drum('gong', t, 0.34, { g, far: true });
      drum('brass', t, 0.12, { g, far: true });
    }
    if (b === len - 1) drum('riser', t + Math.max(0, bar - 1.6), 0.09, { g });
  }
  // drums: her limp, then the stampede
  if (name !== 'in' || rush || b > 1) {
    if (rush) {
      if (beat || i === 5 || i === 11) drum('taiko', t, 0.62 * (i ? 0.72 : 1) * loud, { g });
      if (i % 3 === 2 || i === 4) drum('chae', t, 0.38, { g, pan: 0.3 });
      if (i === 3 || i === 9) drum('taikoHi', t, 0.5, { g, pan: -0.3 });
    } else {
      if (i === 0 || i === 3 || i === 8) drum('taiko', t, (i ? 0.46 : 0.66) * loud, { g });
      if (i === 0 || i === 5 || i === 8) drum('gung', t, 0.42 * loud, { g });
      if (i === 2 || i === 5 || i === 7) drum('chae', t, 0.4 * loud, { g, pan: 0.3 });
      if (name === 'drums' && [3, 4, 6, 9].includes(i)) drum('taikoHi', t, 0.42, { g, pan: i > 5 ? 0.4 : -0.4 });
    }
    if (b % 4 === 3 && i > n - 5) drum('taikoHi', t, 0.3 + (i - n + 5) * 0.08, { g });
    drum('shake', t, beat ? 0.16 : 0.08, { g, pan: 0.4 });
    // bows and zither underneath
    note('str', ch[0] + 12 + k + (beat ? 0 : i % 2 ? 7 : 12), t, 0.1, (beat ? 0.6 : 0.36) * loud, { g, a: 0.01, rel: 0.04, pan: 0.2 });
    if (beat || (i + b) % 3 !== 1) note('silk', ch[1 + ((i * 2 + b) % 4)] + k, t, 1, (beat ? 0.46 : 0.3) * loud, { g, rel: 0.12, pan: -0.3 });
  }
  if (name === 'in') {
    const m = [81, 0, 74, 0, 77, 0, 76][(b * 2 + (i > 4 ? 1 : 0)) % 7];
    if ((i === 0 || i === 5) && m) note('bell', m + k, t, 1.6, 0.16, { g, far: true });
    return;
  }
  if (name === 'drums') return;
  const tn = name === 'hero' ? T.theme : T[name];
  for (const e of tn[b % tn.length]) {
    if ((rush && name !== 'hero' ? stretch(e.p) : e.p) !== i) continue;
    const q = rush && name !== 'hero' ? { ...e, p: i, l: span(e) } : e,
      pv = tn[b % tn.length][tn[b % tn.length].indexOf(e) - 1];
    if (name === 'hero') {
      sing('fiddle', q, t, step, 0.32, k + 3, g, pv);
      sing('flute', q, t, step, 0.2, k + 15 - (q.m > 78 ? 12 : 0), g, pv);
      if (full) sing('silk', q, t, step, 0.2, k + 3, g);
    } else if (name === 'lull') {
      note('choir', q.m + k, t, q.l * step, 0.36, { g, far: true, a: 0.07, rel: 0.14, deep: 0.16, from: pv ? 0.3 : -0.5 });
      note('bell', q.m + k, t, 1.2, 0.11, { g, far: true });
      if (full) sing('fiddle', q, t, step, 0.26, k - 12, g, pv);
    } else {
      sing('fiddle', q, t, step, 0.36, k, g, pv);
      if (full || turn) sing('flute', q, t, step, 0.17, k + (q.m > 81 ? 0 : 12), g, pv);
    }
  }
}

/* ---------- air: wind, birds ---------- */
function outdoors(t) {
  if (S.amb !== ac) {
    S.amb = drum('wind', t, 1, { g: G.amb, rate: 1 }) ? ac : null;
    S.puff = t;
    S.bird = t + 3;
  }
  if (S.amb && t >= S.puff) {
    const v = 0.05 + r() * 0.1;
    G.amb.out.gain.setTargetAtTime(S.mood ? v * 0.6 : v, t, 1.6);
    S.puff = t + 2 + r() * 4;
  }
  if (t >= S.bird) {
    if (!S.mood) {
      const p = r() * 1.6 - 0.8,
        n = (r() * 3) | 0;
      for (let i = 0; i <= r() * 2; i++)
        drum('bird' + n, t + i * (0.7 + r() * 0.5), 0.025 + r() * 0.03, { g: G.birds, far: true, pan: p, rate: 0.9 + r() * 0.3 });
    }
    S.bird = t + (4 + r() * 9) / S.pal.bird;
  }
}

/* ---------- the conductor ---------- */
const isBossSong = (s) => s && s !== 'taped' && s !== 'isle' && s !== 'title' && s !== 'rest';
function enter(song, t) {
  const from = S.song,
    ours = isBossSong(song);
  S.song = song;
  S.bar = S.tick = 0;
  if (song === 'rest') return;
  if (!(ours && isBossSong(from))) {
    G.isle.fade(song === 'isle' || song === 'title' ? 1 : 0, t, 0.15);
    G.boss.fade(ours ? 1 : 0, t, 0.12);
  }
  if (ours) {
    G.fight.fade(0, t, 0.1);
    S.heat = 0;
  }
}
// a recording has the floor: only the wind and the birds are still ours
export function listen(until) {
  if (S.song !== 'taped') {
    for (const g of [G.isle, G.fight, G.boss]) g.fade(0, S.next, 0.15);
    Object.assign(S, { song: 'taped', heat: 0, bar: 0, tick: 0, rest: 0 });
  }
  while (S.next < until) {
    outdoors(S.next);
    if (S.told) S.calm = S.next + 3;
    S.told = false;
    if (S.next > S.calm) S.tideTo = 0;
    S.next += 0.17;
  }
}
export const state = () => S;
export function score(until) {
  while (S.next < until) {
    const t = S.next,
      beat = S.tick % (piece()?.steps === 16 ? 4 : 3) === 0,
      want =
        S.mood === 2
          ? S.boss === HERS
            ? S.phase === 2
              ? 'rush'
              : 'boss'
            : S.boss + ':' + (S.phase === 2 ? 2 : 1)
          : S.mood === 3
            ? 'title'
            : 'isle',
      wasBoss = isBossSong(S.song);
    outdoors(t);
    if (S.stale && S.song !== 'rest') {
      S.stale = false;
      if (S.song) enter('isle', t);
    } else if (want !== S.song && beat) {
      if (S.song === 'rest') {
        if (t > S.rest || S.mood === 2) enter(want, t);
      } else if (wasBoss && S.mood !== 2) {
        // she is gone, or you are: let the sky be quiet for a moment
        G.boss.fade(0, t, 0.25);
        S.rest = Math.max(S.rest, t + 3.5);
        enter('rest', t);
      } else enter(want, t);
    }
    const isleLike = S.song === 'isle' || S.song === 'title',
      own = piece(),
      ph = second(),
      step = own
        ? own.pace[ph]
        : S.song === 'boss'
          ? 0.182
          : S.song === 'rush'
            ? 0.146
            : (60 / 116 / 3 / S.pal.pace) * (S.song === 'title' ? 1.12 : 1);
    if (S.mood === 1 || S.told) S.calm = t + 3;
    S.told = false;
    if (t > S.calm) S.tideTo = 0;
    if (isleLike && beat) {
      S.tide += Math.max(-0.4, Math.min(0.12, S.tideTo - S.tide));
      if (S.tide > 0.5) S.crest = true;
      else if (S.crest && S.tideTo < 0.12) {
        S.crest = false;
        S.tide = 0;
        breaks(t);
      }
    }
    if (isleLike && beat) {
      const to = S.mood === 1 || S.tideTo > 0 || (S.heat > 0 && t < S.calm) ? 1 : 0,
        was = S.heat;
      S.heat = Math.max(0, Math.min(1, S.heat + (to ? 0.5 : -0.17)));
      if (S.heat !== was) G.fight.fade(S.heat, t, to ? 0.06 : 0.3);
      if (to && !was) {
        drum('taiko', t, 0.7, { g: G.sting, far: true });
        drum('chae', t, 0.4, { g: G.sting });
      }
    }
    if (isleLike) isle(S.song === 'title' ? TITLE : ISLE, t, step);
    else if (S.song === 'boss') boss(BOSS, t, step, false);
    else if (S.song === 'rush') boss(RUSH, t, step, true);
    else if (own) {
      const f = find(own.form[ph], S.bar);
      own.play(Object.assign(f, { t, step, i: S.tick, bar: step * own.steps, k: own.key[ph], rush: ph === 1 }));
    }
    const beats = own ? own.beat : isleLike ? 6 : S.song === 'boss' ? 5 : 3;
    if (S.song !== 'rest' && S.tick % beats === 0) mark(t, step * beats, S.tick / beats);
    S.next += step;
    if (++S.tick >= (own ? own.steps : isleLike ? 24 : S.song === 'boss' ? 10 : 12)) {
      S.tick = 0;
      S.bar++;
    }
  }
}
// the last few beats written down, so the game can ask where in the beat the listener is now
const BEATS = Array.from({ length: 4 }, () => ({ t: -9, len: 1, n: 0 })),
  NOW = { bpm: 0, phase: 0, beat: 0 };
let wrote = 0;
function mark(t, len, n) {
  Object.assign(BEATS[wrote++ % 4], { t, len, n });
}
// { bpm, phase: 0..1 through the beat, beat: which one in the bar, from 0 }, or null when no music can be heard. One object, reused
export function beatAt(t) {
  let q = null;
  for (const b of BEATS) if (b.t <= t && (!q || b.t > q.t)) q = b;
  if (!q || t > q.t + q.len * 1.5) return null;
  NOW.bpm = 60 / q.len;
  NOW.phase = Math.min(0.9999, (t - q.t) / q.len);
  NOW.beat = q.n;
  return NOW;
}
// after a stall, carry on from now instead of rushing to catch up
export const resume = (t) => {
  if (S.next < t) S.next = t + 0.06;
};
export function seek(m, heat = 0, bar = 0, o = {}) {
  if (S.victoryUntil) endVictory();
  for (const b of BEATS) b.t = -9;
  Object.assign(S, {
    mood: Math.min(m, 2),
    phase: m === 4 ? 2 : 1,
    song: '',
    bar: 0,
    tick: 0,
    next: 0.05,
    heat: heat ? 1 : 0,
    calm: heat ? 1e9 : 0,
    rest: 0,
    stale: false,
    boss: o.boss || HERS,
    tide: o.tide || 0,
    tideTo: o.tide || 0,
    told: false,
    crest: false,
  });
  if (m === 3) S.mood = 3;
  enter(m === 3 ? 'title' : o.boss ? o.boss + (m === 4 ? ':2' : ':1') : m === 4 ? 'rush' : m === 2 ? 'boss' : 'isle', 0);
  S.bar = bar;
  G.fight.fade(S.heat, 0, 0.001);
}

/* ---------- short pieces ---------- */
const now = () => ac.currentTime + 0.02;
export function levelUp() {
  if (ac.currentTime < S.victoryUntil) return;
  const t = now(),
    k = key() + (isBoss() || S.song === 'taped' ? 3 : 0), // over a minor piece, its brighter relative
    g = G.sting;
  duck(0.35, 1.3, 0.5);
  [57, 62, 64, 66, 69, 74].forEach((m, i) => note('silk', m + k, t + i * 0.045, 1.6, 0.34, { g, rel: 0.3, pan: -0.4 + i * 0.16 }));
  [69, 74, 76, 78].forEach((m, i) => {
    const s = t + 0.3 + [0, 0.17, 0.34, 0.5][i],
      d = i === 3 ? 1.1 : 0.18;
    note('flute', m + k + 12, s, d, 0.2, { g, far: true, a: 0.02, rel: 0.1, deep: i === 3 ? 0.25 : 0 });
    note('bell', m + k + 12, s, 1.5, 0.2, { g, far: true });
  });
  chord([0, 62, 66, 69, 74], t + 0.8, 1.2, 0.16, k, { g, a: 0.08 });
  drum('taiko', t, 0.4, { g });
  drum('taiko', t + 0.8, 0.7, { g, far: true });
}
export function farewell() {
  const t = now(),
    k = key(),
    g = G.sting;
  drum('gong', t, 0.5, { g, far: true });
  drum('taiko', t, 0.6, { g, far: true });
  let m0 = null;
  [
    [81, 0.25, 0.5],
    [77, 0.75, 0.4],
    [76, 1.15, 0.45],
    [74, 1.6, 0.5],
    [69, 2.1, 1.8],
  ].forEach(([m, s, d]) => {
    sing('fiddle', { m, l: 1, p: 1 }, t + s, d, 0.42, k - 12, g, m0);
    m0 = { m };
  });
  chord(C.Dm, t + 0.2, 1.8, 0.12, k, { g });
  chord([0, 53, 57, 62, 65], t + 2.1, 2, 0.13, k, { g, inst: 'choir' });
}
// A new voyage can begin while the last chord is still ringing.
function endVictory() {
  if (ac.currentTime < S.victoryUntil + 2.5) hushStings();
  S.victoryUntil = 0;
}
const nextEnding = endingRotation();
export function victory() {
  const t = now() + 0.24, g = G.sting;
  const name = nextEnding(), { rest, chords } = ENDINGS[name];
  hushStings();
  S.victoryUntil = t + rest;
  if (sample(name, t, 0.65, { g })) return;

  // A failed or late download uses the chosen ending's own pipe part.
  chords.forEach(([start, hold, notes], chord) => {
    notes.forEach((m, i) => note('pipe', m, t + start, hold, i < 2 ? 0.31 : 0.22, {
      g, far: true, a: 0.085, rel: chord === chords.length - 1 ? 0.68 : 0.31, pan: (i % 3 - 1) * 0.36,
    }));
  });
}
