// Sound, as the rest of the game sees it. Everything is synthesised, so there is nothing to download.
// js/bake.js renders the raw sounds, js/synth.js plays and mixes them, js/score.js is the music; the effects are below.
import { ac, G, boot as openDesk, prepare, play, note, volume, duck, dull } from './synth.js';
import { score, seek, setMood, resume, key, isBoss, levelUp, farewell, victory } from './score.js';

export { setMood, score };
let on = true;
export const isOn = () => on;
export const setOn = (v) => {
  on = v;
  volume(v ? 1 : 0);
};
export const boot = (ctx) => openDesk(ctx, on);
export const pause = (p) => {
  if (ac?.suspend) p ? ac.suspend() : ac.resume();
};
export function start() {
  if (ac) {
    if (ac.state !== 'running' && !document.hidden) ac.resume?.();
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
      score(ac.currentTime + 0.26);
    }
  };
  run();
}
if (typeof document !== 'undefined') {
  prepare();
  // browsers only allow sound after a real touch or key, and phones count the release, not the press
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
const FX = {
  /* the sword */
  swing: (k) => s('swing' + ((k % 3) | 0), 0.34, { rate: jit(0.05), p: 2 }),
  heavy: () => s('swing2', 0.55, { rate: 0.8 * jit(0.04), p: 2 }),
  whirl: (k) => s('whirl' + ((k % 2) | 0), 0.42, { rate: jit(0.05) * (1 + Math.min(k, 8) * 0.015), p: 2 }),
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
  hurt: () => {
    s('hurt', 1.1, { rate: jit(0.05), p: 5 });
    duck(0.45, 0.1, 0.25);
  },
  heart: () => {
    s('heart', 0.9, { p: 5 });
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
  warn: (a) => s(isBoss() ? 'warn_boss' : 'warn_votary', 0.75, { rate: tell(a), p: 4 }),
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
  say: () => s(any('voice_boss', 2), 0.42, { rate: semi(key()) * jit(0.03), far: true, p: 5 }),
  /* spoils */
  coin: () => s('coin', 0.3, { rate: semi([0, 2, 4, 7, 9][(r() * 5) | 0] + key()) }),
  loot: (rank) => {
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
for (const k of ['wisp', 'choir', 'votary', 'hart', 'candle']) {
  FX['warn_' + k] = (a) => s('warn_' + k, { wisp: 0.6, choir: 0.6, votary: 0.7, hart: 0.75, candle: 0.55 }[k], { rate: tell(a), p: 4 });
  FX['alert_' + k] = () => s('voice_' + k, k === 'hart' ? 0.13 : 0.2, { rate: jit(0.08), far: true, p: 2 });
}
// tells are baked to strike at one second, so the wind-up time in seconds sets the speed. 1 is also the default
const tell = (a) => 1 / Math.max(0.4, Math.min(1.6, a));

// the shortest gap between two of the same sound; anything closer is one sound to the ear
const GAP = {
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
    say: 2,
    ready: 0.1,
  },
  last = {};
// play an effect by name. a: strength, swing number, rarity or wind-up seconds; p: left to right, -1..1. Returns a way to stop it
export function sfx(n, a = 1, p = 0) {
  if (!ac || !on || ac.state !== 'running') return;
  const t = ac.currentTime,
    kin = n.split('_')[0];
  if (t - (last[n] ?? -1) < (GAP[kin] || 0.02)) return;
  last[n] = t;
  pan = p;
  return (FX[n] || FX[kin])?.(a);
}
// a footfall. kind: 'grass', 'stone' or 'wood'; v: how hard, 0..1
export function step(kind = 'grass', v = 1, p = 0) {
  if (!ac || !on || ac.state !== 'running') return;
  pan = p;
  s(any('step_' + kind, 2), { grass: 0.15, stone: 0.17, wood: 0.17 }[kind] * v * jit(0.2), { rate: jit(0.1), p: 0 });
}

/* ---------- for measuring offline ---------- */
export const _test = (n, t, a = 1) => {
  pan = 0;
  FX[n](a);
};
export const _seek = seek;
