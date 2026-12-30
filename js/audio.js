// Sound, as the rest of the game sees it. Footfalls and blade swishes share the
// same mixer as the synthesised effects. The score can stand in for the music tracks.
import { ac, G, boot as openDesk, prepare, loadBank, play, note, volume, duck, dull, levels } from './synth.js';
import { BOOTS, TAKES, bootNames } from './footsteps.js';
import { ISLAND_CUES } from './ambience.js';
import { HUNT_AUDIO } from './icon_index.js';
import { ENDINGS } from './endings.js';
import { roll, unlock, halt, fetchTracks, needsGesture } from './tracks.js';
import { score, listen, state, seek, setMood, resume, key, isBoss, who, beatAt, levelUp, farewell, victory } from './score.js';

export { setMood, score };
// what the player has set, 0 to 100, kept apart from the save so that starting over does not touch it. 70 is as it was mixed
const KEEP = 'cirrus.sound',
  SET = { on: true, all: 25, music: 50, fx: 25 },
  bend = (v, full) => (v / full) ** 2; // ears hear loudness in ratios
try {
  const s = JSON.parse(globalThis.window?.localStorage.getItem(KEEP) ?? null);
  for (const k in SET) if (typeof s?.[k] === typeof SET[k]) SET[k] = k === 'on' ? s.on : Math.max(0, Math.min(100, s[k]));
} catch {
  /* nothing kept, or nothing that can be read */
}
const loud = () => (SET.on ? bend(SET.all, 100) : 0);
let on = loud() > 0;
export const isOn = () => SET.on;
export const mix = () => ({ ...SET });
export function setMix(o) {
  Object.assign(SET, o);
  on = loud() > 0;
  volume(loud());
  levels({ music: bend(SET.music, 70), fx: bend(SET.fx, 70) });
  if (!on || !SET.music) halt();
  try {
    localStorage.setItem(KEEP, JSON.stringify(SET));
  } catch {
    /* private mode: it lasts as long as the page does */
  }
}
export const setOn = (v) => setMix({ on: !!v });
// In file order, one half-second per gesture. Gain belongs to the cue,
// so browsing a full bag stays quieter than opening the chest.
export const MENU_BANKS = {
  armoury: { inspect: 0.95, lock: 0.94, unlock: 1.08, hold: 0.86, claim: 0.94, page: 0.72 },
  charts: { destination: 1.08, carry: 0.96, relight: 0.8, star: 1, socket: 0.98, unsocket: 1.1 },
  craft: { focusstar: 1.08, refundstars: 1, shape: 0.78, unshape: 1, savebuild: 0.83, wearbuild: 1 },
  workshop: { pickup: 0.76, prize: 0.92, salvage: 1.1, remember: 1.04, graft: 0.89, imprint: 0.9 },
};
export const VICTORY_CUES = {
  guardbreak: 1.16, execution: 1.05, laurel: 1.04, setdrop: 1.08, mythdrop: 0.96, medal: 1.05,
};
// The champion's blade has its own bank. Enemies keep their familiar tells.
export const GREATSWORD = ['cut0', 'cut1', 'cut2', 'spin0', 'spin1', 'bite0', 'bite1', 'slice'];
export const HURT = ['hurt0', 'hurt1', 'hurt2'];
export const hitSound = (crit, o, bell) => crit ? 'crit' : o.arrow || bell ? 'hit' : o.sw ? 'hit_blade' : o.src === 'whirl' ? 'hit_spin' : 'hit';
let swordReady = false, bite = 0, wound = 0;
export const CHAMPION_CUES = { fuse: 0.92, volley: 0.96, crystal: 0.72, seal: 0.78 };
export const RITUAL_CUES = { flint: 0.92, kindle: 1.06, snuff: 0.88, bronze: 1.1, pendulum: 1.05, latch: 0.97 };
export const NIGHT_CUES = {
  fireTrail: 0.9, meltWax: 1.08, ironCap: 1.12, paperGale: 1.07,
  batonSnap: 0.92, clapperHit: 1.1, paneBreak: 0.86, shutterStop: 1,
};
export const landingSound = it => it.rarity === 3 ? 'mythdrop' : it.set ? 'setdrop' : it.champion ? 'laurel' : 'loot';
const recorded = new Set();
// Keep the synthesised effects until each recording is ready, including
// when audio is offline. The import map supplies the versioned asset URL.
function bank(path, names, seconds) {
  const url = import.meta.resolve?.(path) ?? new URL(path, import.meta.url);
  return loadBank(url, names, seconds).catch(() => false);
}
// A destination can be chosen before the player's first audio gesture.
// Only request its effects then, or on arrival if the mixer is ready.
const visits = new Set();
function onVisit(path, cues, duration) {
  const names = Object.keys(cues);
  let loading;
  return function request() {
    visits.add(request);
    if (!ac || ac.startRendering || loading) return;
    loading = bank(path, names, duration).then(ok => {
      if (ok) for (const name of names) recorded.add(name);
      else loading = null;
    });
  };
}
export const loadRituals = onVisit('../sfx/rituals.wav', RITUAL_CUES, 0.5);
export const loadNightCourts = onVisit('../sfx/night-courts.wav', NIGHT_CUES, 0.75);
const huntCues = {
  huntsman: { bow0:.8, bow1:.8, bow2:.94, bow3:.86, bow4:.88, bow5:.8, bow6:.83, bow7:.9 },
  'iron-hunt': { iron0:.47, iron1:.52, iron2:.64, iron3:.71, iron4:.8, iron5:.75, iron6:.84, iron7:.65 },
};
const bowVisits = [...HUNT_AUDIO].map(file => onVisit('../sfx/' + file + '.wav', huntCues[file], .75));
export const loadHuntSounds = () => { for (const load of bowVisits) load(); };
export const boot = (ctx) => {
  levels({ music: bend(SET.music, 70), fx: bend(SET.fx, 70) });
  openDesk(ctx, loud());
  if (!ctx.startRendering) {
    for (const request of visits) request();
    bank('../sfx/boots.wav', bootNames, 0.25).then(ok => { bootsReady = ok; });
    bank('../sfx/blades.wav', ['swing0', 'swing1', 'swing2', 'whirl0', 'whirl1'], 0.5);
    bank('../sfx/greatsword.wav', GREATSWORD, 0.5).then(ok => { swordReady = ok; });
    bank('../sfx/wounds.wav', [...HURT, 'heart'], 0.5);
    bank('../sfx/thunder.wav', 'thunder');
    const effects = { ...MENU_BANKS, victory: VICTORY_CUES, champions: CHAMPION_CUES, islands: ISLAND_CUES };
    for (const [file, cues] of Object.entries(effects)) {
      const names = Object.keys(cues);
      bank('../sfx/' + file + '.wav', names, file === 'islands' ? 2 : 0.5).then(ok => {
        if (ok) for (const name of names) recorded.add(name);
      });
    }
    for (const name of Object.keys(ENDINGS)) bank('../music/' + name + '.mp3', name);
  }
};
export const pause = (p) => {
  if (ac?.suspend) p ? ac.suspend() : ac.resume();
  if (p) halt();
};
let browsing = () => false;
export function titleMusic(inMenu) {
  browsing = inMenu;
  fetchTracks();
  if (!ac && on && SET.music && !document.hidden) start();
}
export const themeAlone = () => fetchTracks(true);
export const needsMusicTap = () => !!(on && SET.music && (!ac || ac.state !== 'running' || needsGesture()));
export function start() {
  if (ac) {
    if (ac.state !== 'running' && !document.hidden) ac.resume?.();
    if (on && SET.music) unlock();
    return;
  }
  try {
    boot(new (window.AudioContext || window.webkitAudioContext)());
  } catch {
    return;
  }
  const run = () => {
    setTimeout(run, 70);
    if (ac.state === 'running' && !document.hidden && on) {
      resume(ac.currentTime);
      const t = ac.currentTime + 0.26;
      if (!SET.music || roll(state(), browsing())) listen(t);
      else score(t);
    }
  };
  run();
}
// where in the beat the listener is now: { bpm, phase 0..1, beat in the bar }, or null when nothing can be heard. Reused, so do not keep it.
// The time sound takes to leave a phone is allowed for
export const beat = () => (ac && on && ac.state === 'running' ? beatAt(ac.currentTime - (ac.outputLatency || ac.baseLatency || 0)) : null);
if (typeof document !== 'undefined') {
  prepare();
  // If autoplay is blocked, the first gesture unlocks the same mixer.
  for (const n of ['pointerup', 'touchend', 'keydown']) addEventListener(n, start, { capture: true, passive: true });
}

/* ---------- effects ---------- */
let pan = 0;
const r = Math.random,
  any = (n, k) => n + ((r() * k) | 0),
  jit = (k = 0.06) => 1 + (r() * 2 - 1) * k,
  s = (name, v, o) => play(name, { v, pan, ...o }),
  semi = (n) => 2 ** (n / 12),
  // a chime in the key of whatever is playing; 0 is D
  chime = (n, v, t = 0, o) => s('bell', v, { t, rate: semi(n + key()), far: true, ...o });
const TELL = {
    pascal: 'warn_hart', doves: 'warn_wisp', guest: 'warn_boss', parasol: 'warn_choir',
    widow: 'warn_choir', pippin: 'warn_candle', gleaner: 'warn_votary', banquet: 'warn_boss',
    stag: 'warn_hart', lamp: 'warn_candle', choir: 'warn_choir', duel: 'warn_votary' },
  VOICE = { stag: 0.72, lamp: 1.18, choir: 1.55, duel: 0.8, dragon: 0.56 },
  MARKS = [10, 25, 50, 100, 200];
const FX = {
  // One toll per release, independent of how many enemies it touches.
  bellchain: k => s('bellChain', k === 2 ? .58 : .44, { rate: (k === 2 ? .91 : 1.04) * jit(.047), p: 2 }),
  peal: rate => s('funeralBell', rate > 1.3 ? .18 : .35, { rate, far: true, p: 2 }),
  soulbound: i => s('bell', .29, { rate: 1.07 + i * .185, t: .054, p: 2 }),
  // Layer short, pitched chain samples under the bow. One cue per cast
  // keeps a shower of twenty-four points from burying an enemy tell.
  iron: k => {
    const cue = 'iron' + k;
    if (recorded.has(cue)) return s(cue,huntCues['iron-hunt'][cue],{ rate: jit(.035), p: 2 });
    if (k === 7) {
      s('dodge', .36, { rate: 1.66 * jit(), p: 2 });
      return s('swing1', .22, { rate: 1.3, t: .16 });
    }
    if (k === 6) {
      s('crack', .47, { rate: .74, p: 3 });
      s('clang1', .3, { rate: .81, t: .04 });
    } else if (k === 4 || k === 5) {
      s('swing2', .39, { rate: k === 4 ? .88 : 1.19, p: 3 });
      s('chain', .2, { rate: 1.43, t: .16 });
    } else if (k === 2) {
      return s('clang0', .22, { rate: 1.31 * jit(), p: 2 });
    }
    const speed = [1.46, .93, 1, 1.16, .82, 1.37, .72][k];
    return s('chain', k === 0 ? .19 : k === 1 ? .34 : .44, { rate: speed * jit(.045), p: 2 });
  },
  // Reuse the current effects bank when the dedicated takes aren't loaded.
  bow: k => {
    const cue = 'bow' + k;
    if (recorded.has(cue)) return s(cue,huntCues.huntsman[cue],{ rate: jit(.026), p: 3 });
    if (k === 5) return FX.dodge();
    if (k === 6) return FX.chain();
    if (k === 3) {
      s('dodge', .41, { rate: 1.48 * jit(.035), p: 3 });
      return s('tick', .31, { rate: .68, t: .15 });
    }
    const power = k === 2 || k === 7;
    s('crack', power ? .56 : .4, { rate: (power ? .86 : 1.28 + k * .035) * jit(.055), p: 3 });
    s('swing0', .23, { rate: 1.68 * jit(), t: .015 });
    if (k >= 4) for (const t of [.045,.095]) s('crack', .24, { rate: 1.35 * jit(), t });
  },
  /* the sword */
  greatsword: (k) => {
    if (!swordReady) return k === 2 ? FX.heavy() : FX.swing(k);
    return s(GREATSWORD[k], k === 2 ? 0.58 : 0.5, { rate: jit(0.026), p: 3 });
  },
  greatspin: (k) => {
    if (!swordReady) return FX.whirl(k);
    const side = k % 2;
    return s(GREATSWORD[3 + side], 0.38, { rate: jit(0.04), pan: side ? 0.1 : -0.1, p: 2 });
  },
  swing: (k) => s('swing' + ((k % 3) | 0), 0.34, { rate: jit(0.05), p: 2 }),
  heavy: () => s('swing2', 0.55, { rate: 0.8 * jit(0.04), p: 2 }),
  guardbreak: () => {
    FX.shatter();
    FX.heavy();
  },
  execution: () => {
    FX.boom(1);
    FX.crit();
  },
  thunder: (power) => {
    const rate = (1 - 0.08 * power) * jit(0.02);
    duck(0.66 - 0.2 * power, 0.1, 0.22);
    return s('thunder', 0.74 + 0.22 * power, { rate, p: 5 });
  },
  whirl: (k) => s('whirl' + ((k % 2) | 0), 0.42, { rate: jit(0.05) * (1 + Math.min(k, 8) * 0.015), p: 2 }),
  hit_blade: (v) => {
    if (!swordReady) return FX.hit(v);
    const heavy = v > 1.1;
    duck(heavy ? 0.55 : 0.78, 0.05, 0.16);
    return s('bite' + (bite++ % 2), heavy ? 0.83 : 0.79, { rate: (heavy ? 0.84 : 1) * jit(0.045), p: 2 });
  },
  hit_spin: (v) => {
    if (!swordReady) return FX.hit(v);
    duck(0.78, 0.05, 0.16);
    return s('slice', 0.53, { rate: jit(0.075), p: 2 });
  },
  hit: (v) => {
    const w = Math.min(1.5, v);
    s(any('hit', 3), 0.85 + 0.5 * w, { rate: (1.12 - w * 0.14) * jit(), p: 2 });
    s('crack', 0.2 + 0.3 * w, { rate: jit(0.14) });
    if (w > 0.8) s('steel', 0.07 + 0.07 * w, { rate: jit(0.12), far: true });
    duck(w > 1.3 ? 0.55 : 0.78, 0.05, 0.16);
  },
  crit: () => {
    s('crit', 0.95, { rate: jit(0.04), p: 4 });
    s('steel', 0.16, { rate: 1.2 * jit(0.05), far: true });
    chime(-5, 0.09);
    duck(0.45, 0.08, 0.2);
  },
  /* skills */
  boom: (v) => {
    s(any('boom', 2), 0.45 + 0.75 * Math.min(1, v), { rate: jit(0.05) * (1.1 - 0.15 * v), far: v > 0.8, p: 3 });
    duck(1 - 0.5 * Math.min(1, v), 0.1, 0.22);
  },
  fissure: () => {
    s('fissure', 0.95, { rate: jit(0.04), far: true, p: 4 });
    duck(0.45, 0.25);
  },
  big: () => {
    s('big', 1.1, { rate: jit(0.03), far: true, p: 6 });
    duck(0.16, 0.45, 0.45);
  },
  leap: () => s('leap', 0.7, { p: 3 }),
  chain: () => s('chain', 0.85, { rate: jit(0.04), p: 3 }),
  roar: () => {
    s('roar', 0.5, { rate: jit(0.03), far: true, p: 5 });
    duck(0.25, 0.7, 0.4);
  },
  night: () => {
    s('night', 0.7, { far: true, p: 5 });
    duck(0.3, 0.8, 0.3);
  },
  dodge: () => s('dodge', 0.6, { rate: jit(0.05), p: 3 }),
  land: () => {
    s('land', 1, { far: true, p: 6 });
    duck(0.35, 0.2, 0.4);
  },
  finish: () => {
    s('finish', 0.85, { far: true, p: 5 });
    duck(0.3, 0.4, 0.4);
  },
  /* you */
  hurt: (lifeLost) => {
    // A blow worth half a life gets the full weight, even with gear upgrades.
    const weight = Math.min(1, 2 * lifeLost);
    s(HURT[wound++ % HURT.length], 0.87 + 0.36 * weight, { rate: (1.04 - 0.15 * weight) * jit(0.03), p: 5 });
    duck(0.45, 0.1, 0.25);
  },
  heart: () => {
    // Crossing the low-health threshold can also start a pulse on the hit frame.
    const t = Math.max(0, (last.hurt ?? -1) + 0.12 - ac.currentTime);
    s('heart', 0.86, { t, p: 5 });
    dull(1300, 0.7);
  },
  drink: () => {
    s('drink', 0.38, { p: 3 });
    for (let i = 0; i < 3; i++) chime([-12, -5, 0][i], 0.09, 0.36 + i * 0.07);
  },
  death: () => {
    dull(350, 2.6, 0.9);
    duck(0.25, 2.4, 0.8);
    farewell();
  },
  level: levelUp,
  victory,
  ready: () => chime(0, 0.1, 0, { far: false }),
  /* the creatures of light. A tell is stretched so its glint always lands a fifth to a third of a second before the blow */
  warn: (a) => s(isBoss() ? TELL[who()] || 'warn_boss' : 'warn_votary', 0.75, { rate: tell(a), p: 4 }),
  alert: () => s('voice_wisp', 0.2, { rate: jit(), far: true }),
  shatter: () => s('shat1', 0.6, { rate: jit(0.1), p: 2 }),
  shatter_wisp: () => s('shat0', 0.6, { rate: jit(0.12) }),
  shatter_choir: () => s('shat1', 0.62, { rate: 1.12 * jit(), p: 2 }),
  shatter_votary: () => s('shat2', 0.72, { rate: jit(), p: 2 }),
  shatter_hart: () => s('shat3', 0.8, { rate: jit(), far: true, p: 3 }),
  shatter_candle: () => {
    s('shat2', 0.62, { rate: 0.88 * jit(), far: true, p: 3 });
    chime(-23, 0.12);
  },
  shatter_weaver: () => s('shat1', 0.7, { rate: 0.94 * jit(), p: 2 }),
  shatter_sentinel: () => s('shat3', 0.85, { rate: 0.86 * jit(), far: true, p: 3 }),
  shatter_solarius: () => {
    s('shat3', 0.85, { rate: 0.95 * jit(), far: true, p: 3 });
    chime(-12, 0.14, 0.05);
  },
  shatter_seraph: () => {
    s('shat0', 0.6, { rate: 0.8 * jit(), p: 2 });
    s('shat1', 0.75, { t: 0.05, rate: 1.1 * jit(), far: true, p: 3 });
  },
  shatter_bellbearer: () => {
    s('shat3', 0.95, { rate: 0.82 * jit(), far: true, p: 4 });
    chime(-24, 0.4, 0.04);
    chime(-17, 0.2, 0.09);
  },
  // a bell with a crack in it
  toll: () => {
    chime(-24, 0.6);
    chime(-17.4, 0.26, 0.01);
    chime(-12, 0.2, 0.02);
  },
  shatter_elite: () => {
    s('shat3', 0.95, { rate: 0.8 * jit(), far: true, p: 5 });
    s('shat1', 0.5, { t: 0.09, rate: 0.9 });
  },
  bolt: () => s('bolt', 0.8, { rate: jit(0.1) }),
  choir: () => {
    [0, 3, 7, 12].forEach((n, i) =>
      note('choir', 62 + key() + n, ac.currentTime + i * 0.06, 2.3, 0.3, {
        g: G.sting,
        far: true,
        a: 0.5,
        rel: 0.4,
        pan: (i - 1.5) * 0.3,
        swell: 1.4,
      }),
    );
    duck(0.6, 1.2, 0.5);
  },
  say: () => s(any('voice_boss', 2), 0.42, { rate: (VOICE[isBoss() && who()] || semi(key())) * jit(0.03), far: true, p: 5 }),
  /* the bosses */
  // The cue clock already accounts for Tailwind and phase speed. The peak
  // in the baked attack tell is exactly one second into the source.
  court: (seconds) => s(TELL[who()] || 'warn_boss', 0.74, { rate: 1 / Math.max(0.08, seconds), p: 4 }),
  ribs: (v) => {
    for (let i = 0; i < 4; i++) s('tick', v * 0.44, { t: i * 0.092, rate: 0.66 + i * 0.08, p: 2 });
    s('chain', v * 0.36, { rate: 1.46, p: 3 });
  },
  wedge: (v) => {
    s('stomp', v * 0.82, { rate: 0.73, p: 4 });
    s('clap', v * 0.51, { rate: 0.64, p: 3 });
    s('crack', v * 0.86, { rate: 1.36, t: 0.07, p: 3 });
  },
  rustle: (v) => {
    s('dodge', v * 0.36, { rate: 0.71, p: 2 });
    s('swing1', v * 0.24, { rate: 1.29, t: 0.09, p: 2 });
    s(any('bird', 3), v * 0.35, { rate: jit(0.12), far: true, p: 2 });
  },
  spill: (v) => {
    s('cascade0', v * 0.51, { rate: 1.19, far: true, p: 3 });
    s('wax', v * 0.43, { rate: 0.73, p: 2 });
  },
  snap: (v) => {
    s('chain', v * 0.71, { rate: 1.2, p: 3 });
    s('crack', v * 0.53, { t: 0.03, rate: 0.83, p: 3 });
  },
  hoof: (v) => {
    s('hoof', 1.1 * v, { rate: 0.86 * jit(), far: true, p: 3 });
    s('land', 0.25 * v, { rate: 1.3 * jit(), p: 2 });
  },
  stampede: () => {
    duck(0.5, 1.8, 0.6);
    return s('stampede', 0.95, { rate: jit(0.03), far: true, p: 5 });
  },
  lampout: () => {
    duck(0.35, 0.5, 0.5);
    s('lampout', 0.7, { rate: jit(0.05), far: true, p: 4 });
  },
  lampon: () => s('lampon', 0.6, { rate: jit(0.05), far: true, p: 3 }),
  wax: (v) => s('wax', 0.75 * v, { rate: jit(0.14), p: 2 }),
  clang: (v) => {
    s(any('clang', 2), 1.15 * v, { rate: jit(0.06), far: true, p: 4 });
    s('crack', 0.35 * v, { rate: jit(0.1) });
    duck(0.55, 0.06, 0.2);
  },
  parry: () => {
    s('parry', 1.05, { rate: jit(0.03), far: true, p: 5 });
    chime(12, 0.12, 0.03);
    duck(0.25, 0.25, 0.35);
  },
  sheath: () => s('sheath', 0.7, { far: true, p: 4 }),
  roar_dragon: () => {
    duck(0.18, 1.3, 0.5);
    return s('roar_dragon', 0.46, { rate: jit(0.03), far: true, p: 6 });
  },
  breath: () => {
    duck(0.5, 1.6, 0.6);
    return s('breath', 0.75, { rate: jit(0.04), far: true, p: 5 });
  },
  coil: () => s('coil', 0.6, { rate: jit(0.08), far: true, p: 3 }),
  // every mouth at once, on the chord of the moment
  chorus_hit: (v) => {
    const t = ac.currentTime,
      k = key();
    [62, 65, 69, 74, 77].forEach((m, i) =>
      note(i > 2 ? 'kids' : 'choir', m + k, t, 0.42, 0.34 * v, {
        g: G.sting,
        far: true,
        a: 0.015,
        rel: 0.16,
        swell: 0.6,
        pan: (i - 2) * 0.3,
        from: 0.6,
      }),
    );
    s('clap', 0.5 * v, { far: true, p: 3 });
    s('stomp', 0.7 * v, { p: 4 });
    duck(0.45, 0.15, 0.3);
  },
  /* the tide */
  tide: () => {
    // a conch, from somewhere under the island
    const t = ac.currentTime,
      k = key(),
      g = G.sting;
    duck(0.3, 2.2, 0.8);
    s('daegu', 0.7, { far: true, p: 5 });
    s('daegu', 0.45, { t: 0.5, rate: 0.95, far: true, p: 5 });
    [57, 62, 69, 62.12].forEach((m, i) =>
      note('horn', m + k, t + i * 0.03, 2.5, [0.34, 0.26, 0.3, 0.2][i], {
        g,
        far: true,
        a: 0.5,
        rel: 0.4,
        swell: 1.7,
        from: -3,
        deep: 0.12,
        pan: (i - 1.5) * 0.4,
      }),
    );
    note('horn', 74 + k, t + 1.5, 1.3, 0.3, { g, far: true, a: 0.1, rel: 0.4, swell: 1.6, from: -7 });
  },
  tide_break: () => {
    duck(0.3, 0.6, 0.5);
    s('cascade1', 0.8, { far: true, p: 5 });
    s('daegu', 0.9, { far: true, p: 5 });
    [-12, -5, 0, 4, 7, 12].forEach((n, i) => chime(n, 0.14, 0.12 + i * 0.07, { p: 3 }));
  },
  // a streak of kills climbs the scale the island is in. a: how many so far
  streak: (n) => {
    if (n < 4) return;
    const q = Math.min(14, Math.floor(4.2 * Math.log2(n / 3)));
    chime([0, 2, 4, 7, 9][q % 5] + 12 * ((q / 5) | 0) - 12, 0.07 + q * 0.005, 0, { p: 0 });
    if (!MARKS.includes(n)) return;
    const j = MARKS.indexOf(n);
    for (let i = 0; i <= 2 + j; i++) chime([0, 4, 7, 12, 14, 16, 19][i], 0.1 + j * 0.015, 0.05 + i * 0.045, { p: 3 });
    note('silk', 62 + key(), ac.currentTime, 1.4, 0.3 + j * 0.05, { g: G.sting, from: -2 });
  },
  /* spoils */
  coin: () => s('coin', 0.3, { rate: semi([0, 2, 4, 7, 9][(r() * 5) | 0] + key()) }),
  loot: (rank) => {
    rank = Math.max(0, Math.min(3, rank | 0));
    // Keep the drop audible without playing a second tune over the organ.
    if (ac.currentTime < state().victoryUntil) {
      chime([-12, -5, 0, 7][rank], 0.09 + 0.025 * rank, 0, { p: 2 + rank });
      if (rank === 3) s('land', 0.55, { rate: 0.9, far: true, p: 6 });
      return;
    }
    const V = [0.16, 0.19, 0.24, 0.3][rank];
    [[-12], [-12, -5], [-12, -8, -5, 0], [-12, -10, -8, -5, -3, 0, 2, 4, 7, 12]][rank].forEach((n, i) =>
      chime(n, V, i * (rank > 2 ? 0.055 : 0.08), { p: 2 + rank }),
    );
    if (rank === 2) note('silk', 62 + key(), ac.currentTime, 1.6, 0.4, { g: G.sting, from: -2 });
    if (rank < 3) return;
    // a mythic falls: the world holds its breath, then opens
    const t = ac.currentTime,
      g = G.sting,
      k = key();
    duck(0.12, 1.7, 0.7);
    s('land', 0.7, { rate: 0.9, far: true, p: 6 });
    [62, 69, 74, 78].forEach((m, i) => {
      note('choir', m + k, t + 0.1, 2.4, 0.24, { g, far: true, a: 0.35, rel: 0.5, swell: 1.5, pan: (i - 1.5) * 0.4 });
      note('str', m + k, t + 0.1, 2.4, 0.18, { g, far: true, a: 0.3, rel: 0.5, swell: 1.5 });
    });
    [69, 74, 76, 78].forEach((m, i) =>
      note('flute', m + k + 12, t + 0.62 + [0, 0.2, 0.4, 0.55][i], i === 3 ? 1.5 : 0.2, 0.2, { g, far: true, a: 0.02, deep: i === 3 ? 0.3 : 0 }),
    );
    chime(24, 0.16, 1.17);
    chime(12, 0.2, 1.17);
  },
  equip: () => s('equip', 0.6, { p: 3 }),
  forge: () => {
    s('forge', 0.75, { p: 3 });
    chime(0, 0.1, 0.2);
  },
  /* menus */
  ui: () => s('ui', 0.9, { rate: semi([0, 2, 4][(r() * 3) | 0] + key()) }),
  deny: () => s('deny', 0.5),
  close: () => s('ui', 0.8, { rate: semi(key() - 5) }),
};
const fallback = { wearbuild: FX.equip, salvage: FX.shatter, remember: FX.shatter, graft: FX.forge, imprint: FX.forge };
for (const cues of Object.values(MENU_BANKS)) {
  for (const [name, gain] of Object.entries(cues)) {
    FX[name] = () => recorded.has(name) ? s(name, gain, { p: 2 }) : (fallback[name] || FX.ui)();
  }
}
for (const [name, gain] of Object.entries(VICTORY_CUES)) {
  const backup = FX[name] || (name === 'medal' ? FX.prize : FX.loot);
  FX[name] = rank => {
    if (!recorded.has(name)) return backup(rank);
    if (name === 'execution') duck(0.45, 0.1, 0.22);
    // Keep the familiar swell and the shorter court ending for a mythic.
    if (name === 'mythdrop') FX.loot(3);
    return s(name, gain, { p: name === 'execution' ? 5 : 4 });
  };
}
// If these recordings are late, the old projectile sound and the timed
// floor marks still work. A missing shield cue should stay quiet.
for (const [name, gain] of Object.entries(CHAMPION_CUES)) {
  FX[name] = () => {
    if (recorded.has(name)) return s(name, gain, { p: name === 'fuse' ? 5 : 3 });
    if (name === 'volley') FX.bolt();
  };
}
const gestures = { flint: FX.snap, kindle: FX.spill, snuff: FX.spill, bronze: FX.forge, pendulum: FX.heavy, latch: FX.snap };
for (const [name, gain] of Object.entries(RITUAL_CUES)) {
  FX[name] = () => recorded.has(name) ? s(name, gain, { p: 3 }) : gestures[name](0.68);
}
// Each court also has its timed wind-up, even when a recording is late.
for (const [name, gain] of Object.entries(NIGHT_CUES)) {
  FX[name] = (strength) => recorded.has(name) ? s(name, gain * strength, { p: 4 }) : undefined;
}
export function islandSound(name, pan, rate) {
  if (!ac || !on || !SET.fx || ac.state !== 'running' || !recorded.has(name)) return;
  return play(name, { v: ISLAND_CUES[name], pan, rate, p: 0 });
}
for (const k of ['wisp', 'choir', 'votary', 'hart', 'candle']) {
  FX['warn_' + k] = (a) => s('warn_' + k, { wisp: 0.6, choir: 0.6, votary: 0.7, hart: 0.75, candle: 0.55 }[k], { rate: tell(a), p: 4 });
  FX['alert_' + k] = () => s('voice_' + k, k === 'hart' ? 0.13 : 0.2, { rate: jit(0.08), far: true, p: 2 });
}
// the tall ones borrow a voice, and speak lower
for (const [k, like, v, r] of [
  ['weaver', 'choir', 0.55, 0.8],
  ['sentinel', 'hart', 0.75, 0.72],
  ['solarius', 'votary', 0.8, 0.78],
  ['seraph', 'choir', 0.6, 0.66],
  ['bellbearer', 'candle', 0.8, 0.62],
]) {
  FX['warn_' + k] = (a) => s('warn_' + like, v, { rate: tell(a), p: 4 });
  FX['alert_' + k] = () => s('voice_' + like, 0.2, { rate: r * jit(0.05), far: true, p: 2 });
}
// tells are baked to strike at one second, so the wind-up time in seconds sets the speed. 1 is also the default
const tell = (a) => 1 / Math.max(0.4, Math.min(1.6, a));

// the shortest gap between two of the same sound; anything closer is one sound to the ear
const GAP = {
    iron: .06,
    guardbreak: 0.09,
    execution: 0.12,
    volley: 0.09,
    fuse: 0.14,
    crystal: 0.14,
    seal: 0.14,
    laurel: 0.24,
    setdrop: 0.24,
    mythdrop: 0.35,
    medal: 0.18,
    pickup: 0.12,
    prize: 0.16,
    inspect: 0.08,
    destination: 0.065,
    focusstar: 0.09,
    hit: 0.05,
    crit: 0.07,
    shatter: 0.05,
    bolt: 0.06,
    coin: 0.045,
    warn: 0.09,
    alert: 0.35,
    hurt: 0.1,
    boom: 0.07,
    big: 0.12,
    hoof: 0.05,
    clang: 0.06,
    chorus: 0.1,
    wax: 0.06,
    stampede: 0.5,
    breath: 0.3,
    roar: 0.2,
    tide: 1,
    streak: 0.05,
    say: 2,
    ready: 0.1,
  },
  last = {};
/* ---------- crowds ---------- */
// the first few of a burst are heard one by one; past that they become a single sound that is made of many
const crowd = (few, sound, gap) => ({ n: 0, t: -9, next: 0, few, sound, gap }),
  MANY = {
    shatter: crowd(3, (n) => s(n > 9 ? 'cascade1' : 'cascade0', Math.min(0.95, 0.36 + n * 0.05), { rate: jit(0.08), far: true, p: 4 }), 0.42),
    hit: crowd(4, (n) => s('mow', Math.min(0.9, 0.4 + n * 0.04), { rate: jit(0.1), p: 3 }), 0.16),
  };
// true when the crowd has taken this one
function crowded(c, t) {
  c.n = c.n * Math.exp((c.t - t) * 6) + 1;
  c.t = t;
  if (c.n <= c.few) return false;
  if (t >= c.next) {
    c.next = t + c.gap;
    c.sound(c.n);
  }
  return true;
}
let streak = 0,
  fell = -9,
  rung = -9;
function kill(t) {
  streak = t - fell < 1.05 ? streak + 1 : 1;
  fell = t;
  if (t - rung < 0.085 && !MARKS.includes(streak)) return;
  rung = t;
  FX.streak(streak);
}
export const _crowd = () => {
  for (const c of [MANY.shatter, MANY.hit]) Object.assign(c, { n: 0, t: -9, next: 0 });
  streak = 0;
};
const has = (n) => Object.hasOwn(FX, n) && FX[n];
// play an effect by name. a: strength, swing number, rarity or wind-up seconds; p: left to right, -1..1. Returns a way to stop it.
// A name nobody has written a sound for is silence, not an error
export function sfx(n, a = 1, p = 0) {
  if (!ac || !on || ac.state !== 'running') return;
  n = String(n);
  const t = ac.currentTime,
    kin = n.split('_')[0],
    f = has(n) || has(kin);
  if (!f) return;
  if (!Number.isFinite(a)) a = 1;
  pan = Number.isFinite(p) ? Math.max(-1, Math.min(1, p)) : 0;
  if (kin === 'shatter' && n !== 'shatter') {
    kill(t);
    if (n !== 'shatter_elite' && crowded(MANY.shatter, t)) return;
  }
  // Sword and spell contacts share the crowd limit and minimum interval.
  if (kin === 'hit') {
    if (crowded(MANY.hit, t)) return;
    n = 'hit';
  }
  // Let the clasp of a valuable find carry over a pile of lesser items.
  if (n === 'pickup' || n === 'prize' || n === 'loot') {
    // A champion's second item and immediate pickups share the first
    // moment. Leave the prize audible before the usual sounds return.
    if (t - Math.max(last.laurel ?? -1, last.setdrop ?? -1, last.mythdrop ?? -1, last.medal ?? -1) < 0.25) return;
    if (n === 'pickup' && t - (last.prize ?? -1) < 0.2) return;
  }
  if (t - (last[n] ?? -1) < (GAP[n] || GAP[kin] || 0.02)) return;
  last[n] = t;
  return f(a);
}
// Do not repeat the last take on a surface, even when crossing back onto it.
let bootsReady = false;
const lastStep = {};
export function step(kind = 'grass', v = 1, pan = 0) {
  if (!ac || !on || !SET.fx || ac.state !== 'running') return;
  const n = bootsReady ? TAKES : 2;
  const last = lastStep[kind];
  const i = last === undefined ? Math.floor(r() * n) : (last + 1 + Math.floor(r() * (n - 1))) % n;
  lastStep[kind] = i;
  const fallback = kind === 'marble' ? 'stone' : kind === 'water' ? 'grass' : kind;
  const name = (bootsReady ? 'boot_' + kind : 'step_' + fallback) + i;
  play(name, { v: BOOTS[kind] * v * jit(0.085), rate: jit(0.045), pan, p: 0 });
}

/* ---------- for measuring offline ---------- */
export const _test = (n, t, a = 1) => {
  pan = 0;
  FX[n](a);
};
export const _seek = seek;
export { _seats } from './synth.js';
