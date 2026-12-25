// A theme for everyone who rules an island. Each has its own metre, mode, pace and lead, and each is cut from the first
// four notes of the island theme (fifth, root, second, third), so the whole game sounds like one score.
//   stag    nine steps at a gallop; hunting horns in F, whose eleventh overtone is truly, historically, sour
//   lamp    seven steps of a clock with a limp; music box and glass in the Phrygian of E
//   choir   a strict four at 100: a round for children over a ground that only ever goes down
//   duel    3+3+2; the fiddle and the zither answer each other blow for blow in the sad mode of the south
//   dragon  five great beats of three; brass in the dark, and a shawm playing the court music of the sun inside
// Aurelienne's own piece is in score.js.
import { G, note, drum } from './synth.js';
import { tune, sing, chord, bass, at } from './players.js';

/* ---------- harmony: a bass note, then four voices ---------- */
const H = {
  F: [41, 57, 60, 65, 69],
  Fm: [41, 56, 60, 65, 68],
  Eb: [39, 58, 63, 67, 70],
  Bb: [46, 58, 62, 65, 70],
  C: [36, 55, 60, 64, 67],
  Cm: [36, 55, 60, 63, 67],
  Db: [37, 56, 61, 65, 68],
  Ab: [44, 56, 60, 63, 68],
  Bbm: [46, 58, 61, 65, 70],
  Dm: [38, 57, 62, 65, 69],
  D: [38, 57, 62, 66, 69],
  Gm: [43, 58, 62, 67, 70],
  G: [43, 59, 62, 67, 71],
  Am: [45, 57, 60, 64, 69],
  Em: [40, 59, 64, 67, 71],
  E: [40, 59, 64, 68, 71],
  Eo: [40, 58, 64, 67, 70],
  Bo: [47, 59, 62, 65, 71],
  B: [35, 59, 63, 66, 71],
};
const chords = (s) => s.split(' ').map((k) => H[k]);

/* ---------- the bench each piece is played from ---------- */
// c: { t, step, i (step in the bar), b (bar in the section), bar (its seconds), name, full, len, turn, k (key), rush }
const g = () => G.boss,
  HIT = { X: 1, x: 0.65, o: 0.36 };
// a drum written out: X loud, x middling, o soft
const beat = (c, s, name, v, pan = 0, o) => {
  const h = HIT[s[c.i]];
  if (h) drum(name, c.t, v * h, { g: g(), pan, ...o });
};
const line = (c, T, inst, v, k = 0, sour) => {
  const B = T[c.b % T.length],
    e = B.find((x) => x.p === c.i);
  if (!e) return;
  const j = B.indexOf(e);
  // the natural horn cannot play this note in tune, and here nobody has corrected it
  const q = sour && e.m % 12 === sour ? { ...e, m: e.m - 0.42 } : e;
  sing(inst, q, c.t, c.step, v, c.k + k, g(), j ? B[j - 1] : null);
  return e;
};
const box = (c, m, v, d = 1.6) => note('bell', m + c.k, c.t, d, v, { g: g(), far: true });
const pluck = (c, m, v, pan = -0.3) => note('silk', m + c.k, c.t, c.rush ? 0.55 : 0.9, v, { g: g(), rel: 0.12, pan });
const bow = (c, m, v, d = 0.1) => note('str', m + c.k, c.t, d, v, { g: g(), a: 0.01, rel: 0.04, pan: 0.2 });
const open = (c, big = 0.3) => {
  if (c.i || c.b) return;
  drum('gong', c.t, big, { g: g(), far: true });
  drum('brass', c.t, 0.12, { g: g(), far: true });
};
const lift = (c) => {
  if (!c.i && c.b === c.len - 1) drum('riser', c.t + Math.max(0, c.bar - 1.6), 0.09, { g: g() });
};
const pad = (c, ch, v, o) => {
  if (!c.i) chord(ch, c.t, c.bar * 1.03, v, c.k, { g: g(), a: 0.15, ...o });
};
const low = (c, ch, v) => {
  if (!c.i) bass(ch, c.t, c.bar, v, c.k, g());
};
const fill = (c, from, v = 0.3) => {
  if (c.b % 4 === 3 && c.i >= from) drum('taikoHi', c.t, v + (c.i - from) * 0.07, { g: g(), pan: c.i % 2 ? 0.3 : -0.3 });
};

/* ---------- the stag ---------- */
const STAG = {
  call: tune('C4:3 F4:4 G4:2 | A4:5 G4:1 F4:3 | C4:3 G4:4 A4:2 | B4:6 A4:3 | C5:3 A4:2 F4:1 A4:3 | G4:4 F4:2 Eb4:3 | D4:3 Eb4:2 F4:1 G4:3 | C5:9'),
  second: tune('F3:3 A3:4 C4:2 | F4:5 C4:1 A3:3 | F3:3 C4:4 F4:2 | D4:6 F4:3 | A4:3 F4:2 A3:1 F4:3 | C4:4 Bb3:2 G3:3 | F3:3 G3:2 A3:1 C4:3 | G4:9'),
  dance: tune(
    'D5:2 F5:1 A5:3 G5:3 | F5:2 G5:1 E5:3 C5:3 | D5:2 Eb5:1 F5:3 Bb5:3 | A5:9 | C6:2 Bb5:1 A5:3 F5:3 | G5:2 A5:1 Bb5:3 G5:3 | F5:2 Eb5:1 D5:3 F5:3 | C5:3 E5:3 G5:3',
  ),
  hunt: tune(
    'C5:2 F5:2 G5:2 Ab5:3 | G5:2 F5:2 Eb5:2 F5:3 | C5:2 G5:2 Ab5:2 Bb5:3 | C6:4 Ab5:2 Eb5:3 | Db6:2 C6:2 Ab5:2 F5:3 | Eb5:2 F5:2 Ab5:2 G5:3 | F5:2 Eb5:2 Db5:2 E5:3 | F5:6 C5:3',
  ),
};
const STAGH = {
  in: chords('F F Eb C'),
  call: chords('F F Cm G F Eb Bb C'),
  dance: chords('Dm C Bb F F Gm Bb C'),
  hunt: chords('Fm Eb Cm Ab Db Eb C Fm'),
  gallop: chords('F F Eb Eb Db Db C C'),
};
function stag(c) {
  const { name, b, i, full, rush } = c,
    ch = STAGH[name][b % STAGH[name].length],
    soft = name === 'dance' && !full;
  open(c);
  lift(c);
  pad(c, ch, soft ? 0.12 : 0.15);
  low(c, ch, 0.17);
  if (name === 'in') {
    // far away, and coming
    beat(c, 'X.xx.xx.x', 'hoof', 0.1 + b * 0.09, b % 2 ? 0.3 : -0.3);
    if (b > 1) beat(c, 'X.....x..', 'taiko', 0.5);
    line(c, STAG.call, 'horn', 0.3, 0, 11);
    return;
  }
  if (rush) {
    beat(c, 'X.x.X.X.x', 'taiko', 0.52);
    beat(c, '..x...x.x', 'chae', 0.42, 0.3);
    beat(c, 'x.o.x.Xoo', 'hoof', 0.36, -0.3);
    beat(c, 'x.x.x.x.x', 'shake', 0.18, 0.4);
    fill(c, 6);
    if (i !== 1 && i !== 3 && i !== 5) bow(c, ch[0] + (i === 8 ? 19 : 24), i ? 0.3 : 0.46);
    if (i % 2 === 0) pluck(c, ch[1 + ((i + b) % 4)] + 12, 0.32);
  } else {
    // long, short, short: the gallop
    beat(c, soft ? 'X.....o..' : 'X..x..x..', 'taiko', soft ? 0.36 : 0.56);
    beat(c, 'X.xx.xx.x', 'hoof', soft ? 0.16 : 0.34, i % 2 ? 0.3 : -0.3);
    beat(c, '..x..x.xx', 'chae', soft ? 0.16 : 0.32, 0.3);
    if (!soft) fill(c, 5);
    if (i % 3 !== 1) bow(c, ch[0] + (i % 3 ? 19 : 24), (i % 3 ? 0.26 : 0.42) * (soft ? 0.6 : 1));
    if (soft && i % 3 === 0) pluck(c, ch[2 + i / 3], 0.3);
  }
  if (name === 'call') {
    line(c, STAG.call, 'horn', 0.44, 0, 11);
    line(c, STAG.second, 'horn', 0.27, 0, 11);
    if (full) line(c, STAG.call, 'fiddle', 0.24, 12, 11);
  } else if (name === 'dance') {
    line(c, STAG.dance, full ? 'fiddle' : 'flute', 0.3);
    if (full) line(c, STAG.dance, 'silk', 0.16);
    // the horns will not leave the dance alone
    if (b % 4 === 3 && i === 0) note('horn', 70.58 + c.k, c.t + 0.1, c.bar * 0.8, 0.2, { g: g(), far: true, a: 0.3, rel: 0.2, from: -1 });
  } else if (name === 'hunt') {
    line(c, STAG.hunt, 'horn', 0.4, -12);
    line(c, STAG.hunt, 'fiddle', 0.3, 0);
    if (full) line(c, STAG.hunt, 'reed', 0.16, 0);
  } else {
    // nothing but legs, and one horn blown until it cracks
    beat(c, 'X.xXxxXxx', 'taikoHi', 0.36, i % 2 ? 0.35 : -0.35);
    if (i === 0 && b % 2 === 0)
      note('horn', (b % 4 ? 70.58 : 72) + c.k, c.t, c.bar * 1.8, 0.4, { g: g(), far: true, a: 0.12, rel: 0.2, swell: 1.6, from: -4, deep: 0.3 });
  }
}

/* ---------- the lamplighter ---------- */
const LAMP = {
  box: tune('B5:2 E6:5 | -:2 F6:2 G6:3 | -:7 | F6:2 E6:5 | B5:2 F6:5 | -:2 E6:2 C6:3 | -:7 | B5:2 A#5:2 B5:3'),
  hum: tune('G5:7 | E5:7 | F5:4 A5:3 | E5:7 | D5:7 | C5:4 E5:3 | F5:7 | E5:7'),
  chase: tune('B4:2 E5:2 F5:3 | G5:4 F5:3 | E5:1 F5:1 G5:2 Bb5:3 | A5:4 G#5:3 | B5:2 C6:2 B5:3 | G5:2 F5:2 D5:3 | E5:1 D5:1 C5:2 Bb4:3 | B4:7'),
};
const LAMPH = {
  in: chords('Em Em'),
  box: chords('Em Em F Am Bo Am F Em'),
  hush: chords('Em F'),
  rush: chords('Eo Eo F Eo'),
  chase: chords('Em Em Eo Am Em Bo C B'),
  dark: chords('Em F Eo B'),
};
// whole and half steps by turns: a staircase with no landing
const STAIR = [0, 1, 3, 4, 6, 7, 9, 10, 12, 13, 15, 16, 18, 19];
function lamp(c) {
  const { name, b, i, full, rush, t, step } = c,
    ch = LAMPH[name][b % LAMPH[name].length],
    wild = name === 'rush' || (rush && name !== 'dark');
  // the clock never stops, but it does favour one leg
  beat(c, 'X.o.x..', 'tick', wild ? 0.34 : 0.3, 0.3);
  beat(c, '....X..', 'tock', 0.4, -0.3);
  if (name === 'rush') {
    if (!i && !b) drum('brass', t, 0.16, { g: g(), far: true });
    lift(c);
    pad(c, ch, 0.15, { a: 0.02, swell: 1.7 });
    for (let h = 0; h < 2; h++) {
      const j = i * 2 + h,
        s = t + (h * step) / 2,
        m = 64 + STAIR[b % 2 ? 13 - j : j] + (b > 1 ? 3 : 0) + c.k;
      note('silk', m, s, 0.5, 0.3 + b * 0.05, { g: g(), rel: 0.06, pan: h ? 0.3 : -0.3 });
      note('str', m, s, step * 0.35, 0.26 + b * 0.05, { g: g(), a: 0.008, rel: 0.03 });
      if (b === 3 || h === 0) drum('taikoHi', s, 0.2 + j * 0.02, { g: g(), pan: h ? 0.3 : -0.3 });
    }
    beat(c, 'X.x.X.x', 'taiko', 0.6);
    return;
  }
  if (name === 'chase') {
    open(c, 0.26);
    pad(c, ch, 0.12);
    low(c, ch, 0.15);
    beat(c, 'X...x..', 'taiko', 0.6);
    beat(c, '..x..xo', 'taikoHi', 0.4, -0.3);
    beat(c, 'x.x.x.x', 'chae', 0.26, 0.3);
    fill(c, 4);
    bow(c, ch[0] + (i === 2 || i === 5 ? 31 : 24), i === 0 || i === 4 ? 0.36 : 0.2);
    line(c, LAMP.chase, 'fiddle', 0.36);
    line(c, LAMP.chase, 'glass', 0.24, 12);
    if (full && i % 2 === 0) box(c, ch[1 + ((i / 2 + b) % 4)] + 24, 0.12, 1);
    return;
  }
  if (name === 'dark') {
    // every light out. Footsteps, a hum, and the clock
    if (!i) note('str', 40 + c.k, t, c.bar * 1.05, 0.2, { g: g(), a: 0.3, rel: 0.4 });
    beat(c, 'X......', 'taiko', 0.5);
    beat(c, '...o...', 'taiko', 0.5);
    line(c, LAMP.hum, 'glass', 0.34);
    if (b % 2 && i === 4) box(c, 83 + (b % 4 === 1 ? 5 : 6), 0.24);
    if (b === c.len - 1 && i > 2) drum('taikoHi', t, 0.2 + i * 0.06, { g: g() });
    return;
  }
  if (!i && !b) drum('gong', t, 0.2, { g: g(), far: true });
  if (name === 'in') {
    if (i === 0 || i === 4) box(c, [83, 88, 89, 91, 83, 89, 88, 88][(b * 2 + (i ? 1 : 0)) % 8], 0.2);
    return;
  }
  pad(c, ch, name === 'hush' ? 0.05 : 0.085, { a: 0.8, top: 3 });
  if (!i) note('str', ch[0] + 12 + c.k, t, c.bar * 0.9, 0.14, { g: g(), a: 0.4, rel: 0.4 });
  if (!i && b % 2 === 0) drum('taiko', t, name === 'hush' ? 0.2 : 0.36, { g: g(), far: true });
  if (name === 'hush') {
    if (i === 2) box(c, b % 2 ? 89 : 88, 0.16);
    return;
  }
  const e = at(LAMP.box, b, i);
  if (e) {
    box(c, e.m, 0.27, 2);
    box(c, e.m - 12, 0.12, 2);
  }
  if (full) {
    line(c, LAMP.hum, 'glass', 0.3);
    if (i % 2 === 0) pluck(c, ch[1 + ((i / 2 + b) % 4)], 0.2);
  }
}

/* ---------- the choir ---------- */
// a round: four tunes over the same four falling bars, so any of them may be sung against any other
const ROUND = [
  'D5:4 G5:4 A5:4 Bb5:4 | A5:4 F5:4 C5:4 F5:4 | G5:6 F5:2 Eb5:4 G5:4 | F#5:8 D5:8',
  'Bb5:2 A5:2 G5:4 D5:8 | C6:2 Bb5:2 A5:4 F5:8 | Bb5:2 C6:2 Bb5:2 A5:2 G5:8 | A5:6 F#5:2 A5:8',
  'G5:4 D6:12 | C6:12 A5:4 | Bb5:8 Eb6:8 | D6:12 C6:4',
  'D5:1 -:3 D5:1 -:1 D5:1 -:1 G5:1 -:3 D5:1 -:3 | C5:1 -:3 C5:1 -:1 C5:1 -:1 F5:1 -:3 C5:1 -:3 | Eb5:1 -:3 Eb5:1 -:1 Eb5:1 -:1 G5:1 -:3 Eb5:1 -:3 | D5:1 -:3 D5:1 -:1 D5:1 -:1 F#5:1 -:3 A5:1 -:3',
].map(tune);
const CHANT = [
  'D5:2 D5:2 G5:2 A5:2 Bb5:4 G5:4 | A5:2 A5:2 F5:2 C5:2 F#5:4 D5:4 | D5:2 G5:2 A5:2 Bb5:2 C6:4 Eb6:4 | D6:6 C6:2 A5:4 F#5:4',
  'Bb5:8 Eb6:8 | C6:8 A5:8 | D6:8 C6:4 G5:4 | F#5:8 D6:8',
  'D4:8 G4:8 | A4:8 A4:8 | Bb4:8 C5:8 | D4:16',
].map(tune);
const GROUND = chords('Gm F Eb D'),
  CHANTH = chords('Gm Eb F D Gm Cm D D');
function choir(c) {
  const { name, b, i, full, rush } = c,
    half = name === 'chant',
    ch = half ? CHANTH[((b % 4) * 2 + (i > 7 ? 1 : 0)) % 8] : GROUND[b % 4],
    solo = name === 'in';
  open(c, 0.24);
  // the beat, in hands and feet. It is never late
  if (i % 4 === 0) {
    drum('stomp', c.t, i ? 0.42 : 0.62, { g: g(), rate: 1 });
    drum('tick', c.t, 0.14, { g: g(), pan: 0.3, rate: 1 });
    if (i % 8 === 4) drum('clap', c.t, solo ? 0.3 : 0.44, { g: g(), pan: -0.15, rate: 1 });
  }
  if (solo) {
    line(c, ROUND[0], 'kids', 0.34);
    if (!i) note('str', 43 + 12 + c.k, c.t, c.bar, 0.06, { g: g(), a: 0.5, rel: 0.4 });
    return;
  }
  if (half ? i % 8 === 0 : i === 0) {
    const d = c.bar * (half ? 0.5 : 1);
    bass(ch, c.t, d, 0.17, c.k, g());
    chord(ch, c.t, d * 1.02, 0.1, c.k, { g: g(), a: 0.1 });
    if (full || half) chord(ch, c.t, d * 1.02, 0.1, c.k, { g: g(), inst: 'choir', a: 0.1, top: 3 });
  }
  // stern quavers underneath
  if (i % 2 === 0) bow(c, ch[0] + (i % 4 ? 24 : 12) + (i === 14 ? 7 : 0), i % 4 ? 0.22 : 0.4);
  if (full || half) {
    beat(c, 'X.....x.X.......', 'taiko', 0.5);
    beat(c, rush ? '..xx..x...xx.xxx' : '......x.......xx', 'taikoHi', 0.32, 0.3);
    if (i % 4 !== 0 && i % 2 === 0) drum('shake', c.t, 0.14, { g: g(), pan: 0.4 });
  }
  if (name === 'round') {
    // one voice more every four bars, each singing what the last has just sung
    const n = Math.min(3, b >> 2);
    for (let j = 0; j <= n; j++) line(c, ROUND[((b >> 2) - j) % 4], j === 1 ? 'choir' : 'kids', [0.36, 0.34, 0.24, 0.22][j], 0);
  } else if (name === 'tutti') {
    line(c, ROUND[0], 'choir', 0.42);
    line(c, ROUND[2], 'kids', 0.28);
    line(c, ROUND[1], 'kids', 0.22);
    line(c, ROUND[0], 'horn', 0.22, -12);
  } else if (name === 'march') {
    line(c, ROUND[3], 'kids', 0.4);
    line(c, ROUND[3], 'choir', 0.3, -12);
    if (full) line(c, ROUND[0], 'fiddle', 0.28);
  } else {
    line(c, CHANT[0], 'kids', 0.4);
    line(c, CHANT[2], 'horn', 0.3);
    line(c, CHANT[2], 'choir', 0.3);
    if (full) line(c, CHANT[1], 'kids', 0.24);
  }
}

/* ---------- the gladiator ---------- */
const DUEL = {
  call: tune('E5:3 A5:3 B5:2 | C6:4 B5:1 A5:3 | E5:3 A5:2 G5:1 E5:2 | A5:8 | C6:3 D6:3 E6:2 | D6:2 C6:1 B5:3 A5:2 | G5:3 E5:3 D5:2 | E5:8'),
  reply: tune(
    'A4:1 C5:1 D5:1 E5:3 D5:2 | E5:1 D5:1 C5:1 A4:3 G4:2 | A4:1 C5:1 D5:1 E5:1 G5:2 E5:2 | A5:3 G5:1 E5:4 | C6:1 A5:1 G5:1 E5:1 D5:1 C5:1 D5:2 | E5:3 D5:1 C5:1 A4:3 | D5:1 E5:1 D5:1 C5:3 B4:2 | A4:8',
  ),
  grief: tune('A5:8 | C6:3 B5:5 | A5:3 E5:5 | G5:8 | F5:3 E5:5 | D5:3 A5:5 | G#5:8 | E5:8'),
};
const DUELH = {
  in: chords('Am Am F E'),
  call: chords('Am Am Em Am C G Em Em'),
  reply: chords('Am Am C Am C Am G Am'),
  grief: chords('Am Em F C Dm Dm E E'),
  clash: chords('Am G F E'),
};
function duel(c) {
  const { name, b, i, full, rush, t } = c,
    ch = DUELH[name][b % DUELH[name].length],
    sad = name === 'grief',
    on = rush ? i % 2 === 0 : i === 0 || i === 3 || i === 6;
  open(c, 0.26);
  lift(c);
  pad(c, ch, sad ? 0.15 : 0.1);
  low(c, ch, sad ? 0.17 : 0.12);
  // the hourglass drum: low hand, then the stick
  if (name === 'in') {
    // two of them, walking round each other
    if (b > 1) beat(c, 'X..x..x.', 'gung', 0.4);
    if (i === 0) drum('steel', t, 0.1, { g: g(), far: true, pan: b % 2 ? 0.4 : -0.4, rate: b % 2 ? 1.12 : 1 });
    line(c, DUEL.call, b % 2 ? 'silk' : 'fiddle', b % 2 ? 0.24 : 0.38);
    return;
  }
  if (sad && !rush) {
    beat(c, 'X.....o.', 'gung', 0.4);
    beat(c, '...x...o', 'chae', 0.26, 0.3);
  } else {
    beat(c, rush ? 'X...x...' : 'X..x....', 'taiko', 0.52);
    beat(c, rush ? 'X.x.X.xx' : 'X..X..x.', 'gung', 0.4, -0.15);
    beat(c, rush ? 'xoXoxoXx' : 'x.xo.xXx', 'chae', 0.44, 0.3);
    fill(c, 4);
    if (rush) beat(c, '...x...x', 'shake', 0.18, 0.4);
    if (on) bow(c, ch[0] + (i ? 24 : 12), i ? 0.3 : 0.46);
  }
  if (name === 'call') {
    line(c, DUEL.call, 'fiddle', 0.42);
    if (full) line(c, DUEL.call, 'silk', 0.2);
    if (full && rush) line(c, DUEL.call, 'flute', 0.18, 12);
    else if (!full && !on) pluck(c, ch[1 + ((i + b) % 4)], 0.3);
  } else if (name === 'reply') {
    line(c, DUEL.reply, 'silk', 0.24);
    if (full) line(c, DUEL.reply, 'fiddle', 0.32);
    else if (i === 0 && b % 4 === 3) sing('fiddle', { m: 81, l: 8, p: 1 }, t, c.step, 0.2, c.k, g());
  } else if (sad) {
    line(c, DUEL.grief, 'fiddle', 0.44, rush ? 0 : -12);
    if (full || rush) line(c, DUEL.grief, 'flute', 0.18, rush ? 12 : 0);
    // the zither rolls, as if it had never been a fight
    if (rush || i % 2 === 0) pluck(c, ch[1 + ((i + (b % 2) * 2) % 4)] + (i > 4 ? 12 : 0), rush ? 0.3 : 0.26);
  } else {
    // stroke and answer, one bar each, closer and closer
    const mine = b < 4 ? b % 2 === 0 : i < 4;
    if (on || b > 5) {
      const m = ch[4] + [0, 3, 5, 7, 5, 3, 7, 12][i];
      if (mine) note('fiddle', m + c.k, t, c.step * 1.4, 0.42, { g: g(), far: true, a: 0.015, rel: 0.05, from: 1 });
      else pluck(c, m, 0.6, 0.3);
      drum('steel', t, 0.09, { g: g(), pan: mine ? -0.4 : 0.4, rate: (mine ? 1 : 1.12) * 1.3 });
    }
  }
}

/* ---------- the dragon ---------- */
const DRAGON = {
  coil: tune(
    'G3:3 C4:6 Db4:3 Eb4:3 | Db4:6 C4:9 | G3:3 C4:3 Eb4:3 F4:6 | G4:9 Ab4:3 G4:3 | Bb4:6 Ab4:3 G4:6 | F4:3 Eb4:3 Db4:9 | C4:3 Db4:3 Eb4:3 Db4:6 | C4:15',
  ),
  court: tune(
    'G5:5 A5:1 C6:6 D6:3 | E6:3 D6:3 C6:3 A5:6 | C6:3 D6:2 C6:1 A5:3 G5:6 | E5:3 G5:12 | C6:3 E6:6 D6:2 C6:1 D6:3 | G6:6 E6:3 D6:6 | E6:3 D6:3 C6:3 A5:3 D6:3 | C6:15',
  ),
  sun: tune(
    'G5:3 C6:4 D6:2 E6:6 | D6:2 C6:1 A5:12 | A5:3 C6:4 D6:2 G6:6 | E6:2 D6:13 | G6:3 A6:2 G6:1 E6:3 D6:6 | D6:3 E6:2 D6:1 A5:9 | G5:3 C6:2 D6:1 E6:4 D6:5 | C6:15',
  ),
};
const DRAGONH = {
  in: chords('Cm Db Cm Db'),
  coil: chords('Cm Fm Cm Cm Eb Bbm Db Cm'),
  court: chords('C Am F C C G F C'),
  sun: chords('C F Am G C Dm C C'),
  maw: chords('Cm Db Bbm C'),
};
function dragon(c) {
  const { name, b, i, full, rush, t } = c,
    ch = DRAGONH[name][b % DRAGONH[name].length],
    court = name === 'court';
  open(c, 0.4);
  lift(c);
  pad(c, ch, 0.16);
  low(c, ch, 0.12);
  // the great drum: few blows, each one a decision
  if (rush) {
    beat(c, 'X..x..X..X..x..', 'daegu', 0.6);
    beat(c, '..x..x..xX.x.xx', 'taikoHi', 0.36, i % 2 ? 0.35 : -0.35);
    beat(c, 'x..x..x..x..x..', 'chae', 0.4, 0.3);
    if (b % 2 === 0 && !i) drum('gong', t, 0.16, { g: g(), far: true, rate: 1.2 });
  } else {
    beat(c, court ? 'X.....x........' : 'X.....X..x.....', 'daegu', name === 'in' ? 0.45 : 0.62);
    if (name !== 'in') beat(c, court ? '...x.....x.xx..' : '...x.x......x.x', 'taikoHi', 0.34, 0.3);
    beat(c, court ? 'x..x..x..x.ox..' : '............x..', 'chae', 0.32, 0.3);
  }
  if (name !== 'in') fill(c, 11, 0.22);
  // low strings that never stop turning over
  if (rush || i % 3 !== 1) bow(c, ch[0] + [12, 24, 31][i % 3], i % 3 ? 0.3 : 0.42);
  if (name === 'in') {
    if (!i && b % 2 === 0) note('horn', 48 + c.k, t, c.bar * 1.7, 0.42, { g: g(), far: true, a: 0.9, rel: 0.4, swell: 2.2, from: -2 });
    if (!i && b % 2) note('horn', 49 + c.k, t, c.bar * 0.8, 0.36, { g: g(), far: true, a: 0.6, rel: 0.4, swell: 2.2 });
    return;
  }
  if (name === 'coil') {
    line(c, DRAGON.coil, 'horn', 0.5);
    line(c, DRAGON.coil, 'horn', 0.24, 12);
    if (full) line(c, DRAGON.coil, 'reed', 0.2, 12);
    if (!i) chord(ch, t, c.bar, 0.09, c.k, { g: g(), inst: 'choir', a: 0.2, top: 3 });
  } else if (court || name === 'sun') {
    line(c, DRAGON[name], 'reed', full ? 0.32 : 0.28);
    if (court) {
      line(c, DRAGON.court, 'flute', 0.14);
      if (i % 3 === 0) pluck(c, ch[1 + ((i / 3 + b) % 4)], 0.3);
    } else {
      line(c, DRAGON.sun, 'horn', 0.34, -12);
      if (!i) chord(ch, t, c.bar, 0.13, c.k, { g: g(), inst: 'choir', a: 0.1 });
      if (full) line(c, DRAGON.sun, 'fiddle', 0.26, 0);
    }
  } else {
    // the mouth opens: brass that swells until it burns
    beat(c, 'X..X..X..X.XX.X', 'taiko', 0.36, -0.3);
    if (!i || i === 9) {
      const d = c.step * (i ? 6 : 9);
      for (const [n, v] of [
        [1, 0.3],
        [2, 0.26],
        [3, 0.26],
      ])
        note('horn', ch[n] + c.k, t, d, v, { g: g(), far: true, a: 0.2, rel: 0.08, swell: 2.4, pan: (n - 2) * 0.4, from: -0.5 });
      if (i) drum('brass', t + d * 0.94, 0.1, { g: g(), far: true });
    }
    if (!i) chord(ch, t, c.bar, 0.12, c.k, { g: g(), inst: 'choir', a: 0.4, swell: 2 });
  }
}

/* ---------- the programme ---------- */
// steps in a bar, steps in a beat, seconds a step, key against the written one, and the form, each as [first half, second half].
// home: where chimes sound in tune with it, in half steps above D minor
export const PIECES = {
  stag: {
    play: stag,
    steps: 9,
    beat: 3,
    pace: [0.172, 0.142],
    key: [0, 0],
    home: [0, 3],
    form: [
      [
        ['in', 4],
        ['call', 8],
        ['dance', 8],
        ['call', 8, 1],
        ['gallop', 4],
        ['dance', 8, 1],
      ],
      [
        ['gallop', 2],
        ['hunt', 8],
        ['call', 8, 1],
        ['hunt', 8, 1],
        ['gallop', 8],
      ],
    ],
  },
  lamp: {
    play: lamp,
    steps: 7,
    beat: 7,
    pace: [0.2, 0.148],
    key: [0, 0],
    home: [-5, -5],
    form: [
      [
        ['in', 4],
        ['box', 8],
        ['rush', 4],
        ['hush', 2],
        ['box', 8, 1],
        ['rush', 4],
        ['hush', 2],
      ],
      [
        ['rush', 2],
        ['chase', 8],
        ['dark', 8],
        ['rush', 4],
        ['chase', 8, 1],
      ],
    ],
  },
  choir: {
    play: choir,
    steps: 16,
    beat: 4,
    pace: [0.15, 60 / 108 / 4],
    key: [0, 2],
    home: [5, -5],
    form: [
      [
        ['in', 4],
        ['round', 16],
        ['tutti', 8, 1],
        ['march', 4],
      ],
      [
        ['chant', 8],
        ['march', 4, 1],
        ['chant', 8, 1],
        ['tutti', 8, 1],
      ],
    ],
  },
  duel: {
    play: duel,
    steps: 8,
    beat: 8,
    pace: [0.128, 0.11],
    key: [0, 2],
    home: [-5, -3],
    form: [
      [
        ['in', 4],
        ['call', 8],
        ['reply', 8],
        ['call', 8, 1],
        ['clash', 8],
        ['grief', 8],
        ['reply', 8, 1],
      ],
      [
        ['clash', 4],
        ['call', 8, 1],
        ['reply', 8, 1],
        ['grief', 8],
        ['clash', 8],
      ],
    ],
  },
  dragon: {
    play: dragon,
    steps: 15,
    beat: 3,
    pace: [0.172, 0.132],
    key: [0, 0],
    home: [3, -5],
    form: [
      [
        ['in', 4],
        ['coil', 8],
        ['court', 8],
        ['coil', 8, 1],
        ['maw', 4],
      ],
      [
        ['maw', 2],
        ['sun', 8],
        ['maw', 4],
        ['coil', 8, 1],
        ['sun', 8, 1],
      ],
    ],
  },
};
export const _tunes = { STAG, STAGH, LAMP, LAMPH, ROUND, GROUND, CHANT, CHANTH, DUEL, DUELH, DRAGON, DRAGONH };
