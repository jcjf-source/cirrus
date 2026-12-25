// All sound is synthesised, so there is nothing to download: a plucked zither, pads, drums and choir that follow the fight, and layered impacts in a shared hall.
let ac,
  master,
  sfxBus,
  musBus,
  hall,
  on = true,
  noiseBuf,
  string,
  timer,
  mood = 0,
  lvl = 0,
  step = 0,
  next = 0;
export function boot(ctx) {
  ac = ctx;
  master = ac.createGain();
  master.gain.value = on ? 0.8 : 0;
  const cp = ac.createDynamicsCompressor();
  cp.threshold.value = -14;
  cp.ratio.value = 5;
  cp.attack.value = 0.004;
  cp.release.value = 0.18;
  master.connect(cp);
  cp.connect(ac.destination);
  sfxBus = ac.createGain();
  sfxBus.gain.value = 2.1;
  sfxBus.connect(master);
  musBus = ac.createGain();
  musBus.gain.value = 0.85;
  musBus.connect(master);
  const sr = ac.sampleRate,
    L = (sr * 2.2) | 0,
    ir = ac.createBuffer(2, L, sr);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    let lp = 0;
    for (let i = 0; i < L; i++) {
      const t = i / L;
      lp += (Math.random() * 2 - 1 - lp) * (0.75 - t * 0.6);
      d[i] = lp * Math.pow(1 - t, 3.2) * (i < sr * 0.012 ? i / (sr * 0.012) : 1);
    }
  }
  const cv = ac.createConvolver();
  cv.buffer = ir;
  hall = ac.createGain();
  hall.gain.value = 0.55;
  hall.connect(cv);
  cv.connect(master);
  noiseBuf = ac.createBuffer(1, sr * 2, sr);
  const b = noiseBuf.getChannelData(0);
  for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
  // one Karplus-Strong string at 220 Hz; every plucked note is this, repitched
  const N = Math.round(sr / 220),
    S = ac.createBuffer(1, (sr * 2.4) | 0, sr),
    s = S.getChannelData(0),
    r = new Float32Array(N);
  let q = 0;
  for (let i = 0; i < N; i++) {
    q += (Math.random() * 2 - 1 - q) * 0.62;
    r[i] = q;
  }
  for (let i = 0; i < s.length; i++) {
    const k = i % N,
      v = r[k];
    r[k] = (v * 0.52 + r[(k + 1) % N] * 0.48) * 0.9975;
    s[i] = v * Math.min(1, (s.length - i) / 4000);
  }
  string = S;
}
export function start() {
  if (ac) {
    if (ac.state === 'suspended') ac.resume?.();
    return;
  }
  try {
    boot(new (window.AudioContext || window.webkitAudioContext)());
  } catch {
    return;
  }
  next = ac.currentTime + 0.1;
  const run = () => {
    if (ac.state === 'running' && !document.hidden) {
      if (next < ac.currentTime - 0.3) next = ac.currentTime + 0.05;
      score(ac.currentTime + 0.22);
    }
    timer = setTimeout(run, 60);
  };
  run();
}
export const setOn = (v) => {
  on = v;
  if (master) master.gain.value = v ? 0.8 : 0;
};
export const setMood = (m) => {
  if ((m === 2) !== (mood === 2)) step = 0;
  mood = m;
};
export const pause = (p) => {
  if (ac?.suspend) p ? ac.suspend() : ac.resume();
};
export const isOn = () => on;

/* ---------- voices ---------- */
let dst,
  wet = 0.3,
  panv = 0;
function out(g, w = wet) {
  let n = g;
  if (panv && ac.createStereoPanner) {
    const p = ac.createStereoPanner();
    p.pan.value = panv;
    g.connect(p);
    n = p;
  }
  n.connect(dst || sfxBus);
  if (w) {
    const s = ac.createGain();
    s.gain.value = w;
    n.connect(s);
    s.connect(hall);
  }
}
function env(t, d, v, a = 0.004) {
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + a);
  g.gain.exponentialRampToValueAtTime(0.0004, t + d);
  return g;
}
function tone(f, t0, d, type = 'sine', v = 0.2, f2, a = 0.004, w) {
  const t = (dst ? 0 : ac.currentTime) + t0,
    o = ac.createOscillator(),
    g = env(t, d, v, a);
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d * 0.8);
  o.connect(g);
  out(g, w);
  o.start(t);
  o.stop(t + d + 0.02);
  return o;
}
function hiss(t0, d, f1, f2, v = 0.3, q = 1, type = 'bandpass', a = 0.004, w) {
  const t = (dst ? 0 : ac.currentTime) + t0,
    s = ac.createBufferSource(),
    b = ac.createBiquadFilter(),
    g = env(t, d, v, a);
  s.buffer = noiseBuf;
  b.type = type;
  b.Q.value = q;
  b.frequency.setValueAtTime(f1, t);
  b.frequency.exponentialRampToValueAtTime(f2, t + d);
  s.connect(b);
  b.connect(g);
  out(g, w);
  s.start(t, Math.random() * 1.2, d + 0.05);
}
const bell = (t, f, v, d = 0.5) => {
  for (const [k, a] of [
    [1, 1],
    [2.76, 0.5],
    [5.4, 0.3],
    [8.9, 0.16],
  ])
    tone(f * k, t, d / Math.sqrt(k), 'sine', v * a);
};
const clink = (t, v) => {
  const f = 1500 + Math.random() * 1400;
  for (const k of [1, 1.47, 2.09, 2.9]) tone(f * k, t + Math.random() * 0.012, 0.06 + Math.random() * 0.12, 'sine', (v * 0.5) / k);
};

const last = {};
const FX = {
  swing: (k) => {
    hiss(0, 0.24, 380, 1700 + k * 260, 0.34, 1.6, 'bandpass', 0.07);
    hiss(0.02, 0.2, 1800, 5200, 0.07, 0.7, 'bandpass', 0.08);
    tone(95, 0, 0.2, 'sine', 0.16, 58, 0.05);
  },
  heavy: () => {
    hiss(0, 0.36, 240, 1300, 0.5, 1.3, 'bandpass', 0.13);
    tone(70, 0, 0.34, 'sine', 0.24, 46, 0.1);
  },
  hit: (v) => {
    tone(150, 0, 0.16, 'sine', 0.55 * v, 46);
    hiss(0, 0.035, 5200, 2600, 0.5 * v, 0.6);
    hiss(0, 0.13, 900, 260, 0.42 * v, 0.8);
    clink(0.004, 0.085);
  },
  crit: (v) => {
    tone(190, 0, 0.3, 'sine', 0.75, 38);
    tone(96, 0, 0.3, 'triangle', 0.3, 40);
    hiss(0, 0.05, 7000, 3000, 0.7, 0.5);
    hiss(0, 0.24, 1500, 180, 0.55, 0.7);
    clink(0, 0.12);
    clink(0.03, 0.09);
    bell(0, 1180, 0.05, 0.5);
  },
  boom: (v) => {
    tone(96, 0, 0.7, 'sine', 0.85 * v, 27);
    hiss(0, 0.5, 700, 70, 0.75 * v, 0.5, 'lowpass', 0.004, 0.5);
    hiss(0.03, 0.5, 2600, 500, 0.13 * v, 0.7);
    for (let i = 0; i < 4; i++) hiss(0.08 + Math.random() * 0.3, 0.05, 1400 + Math.random() * 1500, 700, 0.13 * v, 2);
  },
  big: () => {
    tone(66, 0, 1.9, 'sine', 0.62, 22, 0.004, 0.7);
    tone(110, 0, 0.5, 'triangle', 0.45, 34);
    hiss(0, 1.5, 1300, 45, 0.7, 0.4, 'lowpass', 0.004, 0.8);
    hiss(0, 0.09, 6000, 1500, 0.6, 0.5);
    for (let i = 0; i < 9; i++) hiss(0.1 + Math.random() * 0.8, 0.06, 900 + Math.random() * 2000, 500, 0.12, 2);
  },
  chain: () => {
    for (let i = 0; i < 9; i++) {
      clink(i * 0.026, 0.045);
      hiss(i * 0.026, 0.03, 4200, 3000, 0.16, 4);
    }
    hiss(0, 0.3, 600, 2600, 0.24, 1.1, 'bandpass', 0.08);
  },
  roar: () => {
    for (const [f, v] of [
      [82, 0.34],
      [123, 0.22],
      [164, 0.16],
      [246, 0.08],
    ]) {
      const o = tone(f, 0, 1.2, 'sawtooth', v, f * 0.72, 0.09, 0.9);
      if (o.detune) o.detune.value = Math.random() * 18 - 9;
    }
    hiss(0, 1.1, 620, 260, 0.5, 0.9, 'bandpass', 0.1, 0.9);
    for (let i = 0; i < 3; i++) hiss(0.15 + i * 0.12, 0.9, 900, 700, 0.12, 0.6, 'bandpass', 0.2, 1);
  },
  dodge: () => {
    hiss(0, 0.28, 500, 1500, 0.3, 0.9, 'bandpass', 0.06);
    hiss(0.12, 0.18, 900, 250, 0.2, 0.8);
    tone(120, 0.2, 0.12, 'sine', 0.18, 60);
  },
  hurt: () => {
    tone(170, 0, 0.22, 'triangle', 0.45, 62);
    hiss(0, 0.16, 900, 180, 0.5, 0.7);
    tone(311, 0, 0.16, 'sawtooth', 0.07, 150);
  },
  warn: () => {
    tone(880, 0, 0.18, 'triangle', 0.06, 1174);
  },
  shatter: () => {
    for (let i = 0; i < 9; i++) clink(i * 0.018 + Math.random() * 0.05, 0.075);
    hiss(0, 0.28, 7000, 2600, 0.3, 0.7);
    hiss(0, 0.1, 1600, 500, 0.3, 0.8);
    tone(1318, 0, 0.7, 'sine', 0.035, 1300, 0.004, 0.9);
  },
  bolt: () => {
    tone(1100, 0, 0.18, 'triangle', 0.07, 480);
    hiss(0, 0.12, 3000, 900, 0.08, 1.5);
  },
  coin: () => {
    tone(1480 + Math.random() * 380, 0, 0.11, 'sine', 0.07);
  },
  drink: () => {
    for (let i = 0; i < 4; i++) tone(260 + i * 90, i * 0.075, 0.1, 'sine', 0.2, 420 + i * 120);
    bell(0.3, 784, 0.05, 0.7);
  },
  level: () => {
    [0, 4, 7, 12, 16, 19].forEach((n, i) => {
      tone(294 * 2 ** (n / 12), i * 0.07, 1.1, 'triangle', 0.17, 0, 0.004, 0.8);
      bell(i * 0.07, 588 * 2 ** (n / 12), 0.03, 1);
    });
    tone(73, 0, 1.4, 'sine', 0.5, 60);
  },
  ui: () => {
    tone(660, 0, 0.06, 'triangle', 0.1, 840);
    hiss(0, 0.025, 4000, 2500, 0.08, 1);
  },
  deny: () => tone(150, 0, 0.11, 'triangle', 0.2, 110),
  equip: () => {
    clink(0, 0.1);
    clink(0.05, 0.08);
    hiss(0, 0.16, 1500, 4200, 0.2, 1.4, 'bandpass', 0.05);
    tone(120, 0.03, 0.14, 'sine', 0.3, 70);
  },
  loot: (r) => {
    const n = [[0], [0, 7], [0, 4, 9, 12], [0, 7, 12, 16, 19, 24]][r];
    n.forEach((k, i) => {
      bell(i * 0.065, 523 * 2 ** (k / 12), 0.05 + r * 0.02, 0.5 + r * 0.4);
    });
    if (r > 2) {
      tone(65, 0, 1.6, 'sine', 0.5, 62, 0.01, 0.8);
      for (const k of [0, 7, 12]) tone(262 * 2 ** (k / 12), 0, 2.2, 'triangle', 0.08, 0, 0.3, 1);
    }
  },
  choir: () => {
    for (const n of [0, 3, 7, 12]) voice(293 * 2 ** (n / 12), 0, 3, 0.11, 0.5);
  },
  finish: () => {
    tone(52, 0, 1, 'sine', 0.7, 30, 0.004, 0.5);
    hiss(0, 0.9, 5000, 260, 0.2, 0.5, 'bandpass', 0.004, 1);
    bell(0.02, 880, 0.05, 1.4);
  },
  land: () => {
    FX.boom(1);
    hiss(0, 0.7, 500, 120, 0.5, 0.5, 'lowpass');
  },
  heart: () => {
    tone(58, 0, 0.16, 'sine', 0.55, 40, 0.01, 0);
    tone(54, 0.19, 0.18, 'sine', 0.4, 38, 0.01, 0);
  },
  ready: () => bell(0, 1046, 0.022, 0.35),
  death: () => {
    [7, 3, 0, -5].forEach((n, i) => tone(220 * 2 ** (n / 12), i * 0.24, 1.5, 'triangle', 0.2, 0, 0.02, 0.9));
    tone(60, 0, 1.8, 'sine', 0.7, 26);
  },
};
export function sfx(n, a = 1, p = 0) {
  if (!ac || !on || ac.state !== 'running') return;
  const t = ac.currentTime,
    g = { hit: 0.05, crit: 0.07, shatter: 0.06, bolt: 0.05, coin: 0.04, warn: 0.08, hurt: 0.1, boom: 0.06 }[n] || 0.02;
  if (t - (last[n] ?? -1) < g) return;
  last[n] = t;
  dst = null;
  panv = p;
  wet = 0.22;
  FX[n]?.(a);
  panv = 0;
}
export const _test = (n, t, a = 1) => {
  dst = null;
  wet = 0.22;
  FX[n](a);
};

/* ---------- music ---------- */
const HZ = (n) => 440 * 2 ** ((n - 69) / 12);
function pluck(n, t, v, bend = 0) {
  const s = ac.createBufferSource(),
    g = env(t, 2.1, v, 0.002),
    r = HZ(n) / 220;
  s.buffer = string;
  s.playbackRate.setValueAtTime(r * (bend ? 0.944 : 1), t);
  if (bend) s.playbackRate.linearRampToValueAtTime(r, t + 0.09);
  for (let i = 0; i < 5; i++) s.playbackRate.linearRampToValueAtTime(r * (1 + (i % 2 ? -0.005 : 0.005)), t + 0.4 + i * 0.09);
  s.connect(g);
  out(g, 0.45);
  s.start(t);
  s.stop(t + 2.2);
}
function pad(ns, t, d, v, cut) {
  const f = ac.createBiquadFilter(),
    g = ac.createGain();
  f.type = 'lowpass';
  f.frequency.setValueAtTime(cut * 0.6, t);
  f.frequency.linearRampToValueAtTime(cut, t + d * 0.5);
  f.frequency.linearRampToValueAtTime(cut * 0.5, t + d);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + d * 0.35);
  g.gain.linearRampToValueAtTime(0, t + d * 1.15);
  f.connect(g);
  out(g, 0.6);
  for (const n of ns)
    for (const c of [-7, 6]) {
      const o = ac.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = HZ(n);
      o.detune.value = c;
      o.connect(f);
      o.start(t);
      o.stop(t + d * 1.2);
    }
}
function voice(f, t0, d, v, w = 0.8) {
  const t = (dst ? 0 : ac.currentTime) + t0,
    o = ac.createOscillator(),
    vb = ac.createOscillator(),
    vg = ac.createGain(),
    g = ac.createGain();
  o.type = 'sawtooth';
  o.frequency.value = f;
  vb.frequency.value = 5.1;
  vg.gain.value = f * 0.007;
  vb.connect(vg);
  vg.connect(o.frequency);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + d * 0.3);
  g.gain.linearRampToValueAtTime(0, t + d);
  for (const [q, a] of [
    [700, 1],
    [1150, 0.6],
    [2700, 0.22],
  ]) {
    const b = ac.createBiquadFilter(),
      bg = ac.createGain();
    b.type = 'bandpass';
    b.frequency.value = q;
    b.Q.value = 6;
    bg.gain.value = a * 2.2;
    o.connect(b);
    b.connect(bg);
    bg.connect(g);
  }
  out(g, w);
  o.start(t);
  vb.start(t);
  o.stop(t + d + 0.05);
  vb.stop(t + d + 0.05);
}
function flute(n, t, d, v) {
  const o = ac.createOscillator(),
    vb = ac.createOscillator(),
    vg = ac.createGain(),
    g = ac.createGain(),
    f = HZ(n);
  o.type = 'triangle';
  o.frequency.setValueAtTime(f * 0.97, t);
  o.frequency.linearRampToValueAtTime(f, t + 0.1);
  vb.frequency.value = 5.4;
  vg.gain.setValueAtTime(0, t);
  vg.gain.linearRampToValueAtTime(f * 0.009, t + d * 0.6);
  vb.connect(vg);
  vg.connect(o.frequency);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + 0.12);
  g.gain.setValueAtTime(v, t + d * 0.6);
  g.gain.linearRampToValueAtTime(0, t + d);
  o.connect(g);
  out(g, 0.8);
  o.start(t);
  vb.start(t);
  o.stop(t + d + 0.05);
  vb.stop(t + d + 0.05);
  hiss(t, d * 0.8, f * 2, f * 2.2, v * 0.16, 3, 'bandpass', 0.1, 0.5);
}
const taiko = (t, v, hi) => {
  tone(hi ? 150 : 98, t, hi ? 0.3 : 0.55, 'sine', v, hi ? 82 : 42, 0.003, 0.35);
  hiss(t, 0.07, hi ? 1500 : 700, 220, v * 0.5, 0.7, 'bandpass', 0.002, 0.3);
};
const rim = (t, v) => hiss(t, 0.035, 3600, 2400, v, 3, 'bandpass', 0.001, 0.3),
  shake = (t, v) => hiss(t, 0.05, 8500, 7000, v, 1.2, 'bandpass', 0.012, 0.1);
// chords as [root, voicing]; melodies as 'step:note' per bar
const DAY = [
    [38, [62, 66, 69, 76]],
    [35, [59, 62, 66, 73]],
    [43, [59, 62, 67, 69]],
    [45, [57, 62, 64, 69]],
  ],
  NIGHT = [
    [38, [57, 62, 65, 69]],
    [34, [58, 62, 65, 70]],
    [31, [55, 58, 62, 69]],
    [33, [57, 61, 64, 67]],
  ];
const AIR = [
    '0:69 4:74 6:76 8:78',
    '0:76 3:74 8:71',
    '0:71 4:74 6:76 8:81',
    '0:78 6:76',
    '0:81 4:83 6:81 8:78 12:76',
    '0:74 4:76 8:71',
    '0:74 4:78 8:76 12:74',
    '0:69 8:62',
    '0:86 6:83 8:81',
    '0:78 4:81 8:76',
    '0:83 4:81 6:78 8:74',
    '0:76 8:69',
    '0:74 3:76 6:78 8:81 12:83',
    '0:86 8:81',
    '0:78 4:76 8:74 12:71',
    '0:74',
  ].map(parse),
  FURY = [
    '0:74 3:77 6:74 8:81 11:79 14:77',
    '0:77 3:74 6:70 8:74 12:77',
    '0:79 3:77 6:74 8:70 11:74 14:77',
    '0:76 4:73 8:69 12:76',
    '0:86 3:84 6:81 8:82 11:81 14:77',
    '0:82 4:81 8:77 12:74',
    '0:79 2:81 4:82 8:86 12:82',
    '0:81 4:85 8:88',
  ].map(parse);
function parse(s) {
  const m = {};
  for (const q of s.split(' ')) {
    const [a, b] = q.split(':');
    m[a] = +b;
  }
  return m;
}
export function score(until) {
  // schedules sixteenths up to a time; mood 0 explore, 1 fight, 2 boss
  while (next < until) {
    const boss = mood === 2,
      s16 = 60 / (boss ? 138 : 104) / 4,
      t = next,
      i = step % 16,
      bar = step >> 4;
    lvl += ((mood ? 1 : 0) - lvl) * 0.09;
    dst = musBus;
    wet = 0.3;
    panv = 0;
    const f = lvl,
      [root, ch] = (boss ? NIGHT : DAY)[(boss ? bar : bar >> 1) % 4],
      line = (boss ? FURY : AIR)[bar % (boss ? 8 : 16)];
    if (i === 0 && (boss || bar % 2 === 0)) {
      const d = s16 * (boss ? 16 : 32);
      pad(ch, t, d, boss ? 0.05 : 0.042, boss ? 1100 : 850 + f * 500);
      tone(HZ(root), t, d * 0.9, 'triangle', 0.17, 0, 0.05, 0.1);
      if (boss) for (const n of [ch[1], ch[3]]) voice(HZ(n), t, d, 0.06);
    }
    const n = line[i];
    if (n && (f > 0.3 || boss || bar % 8 < 6)) {
      pluck(n, t, boss ? 0.34 : 0.3, i === 0 || i === 8);
      if (boss || f > 0.6) pluck(n - 12, t, 0.16);
      if (!boss && f < 0.4 && i === 0 && bar % 4 === 2) flute(n, t, s16 * 14, 0.075);
    }
    if (!boss && f < 0.5 && i % 4 === 2 && Math.random() < 0.5) pluck(ch[(step >> 2) % 4], t, 0.1);
    if (f > 0.15 && !boss) {
      const v = f * 0.5;
      if (i === 0 || i === 6 || i === 10) taiko(t, v * (i ? 0.75 : 1.1));
      if (i === 4 || i === 12) taiko(t, v * 0.6, 1);
      if (bar % 4 === 3 && i > 11) taiko(t, v * (0.4 + (i - 11) * 0.12), 1);
      if (i % 2 === 0) shake(t, 0.05 * f);
      if ([3, 7, 14].includes(i)) rim(t, 0.1 * f);
      if (i % 2 === 0) pluck(root + (i % 8 === 6 ? 19 : 12), t, 0.13 * f);
    }
    if (boss) {
      if ([0, 3, 6, 8, 11, 14].includes(i)) taiko(t, i % 8 ? 0.46 : 0.72);
      if ([4, 12].includes(i)) {
        taiko(t, 0.5, 1);
        hiss(t, 0.16, 2600, 1300, 0.16, 0.7);
      }
      if (bar % 4 === 3 && i > 9) taiko(t, 0.3 + (i - 9) * 0.06, 1);
      shake(t, i % 4 === 2 ? 0.09 : 0.04);
      pluck(root + [12, 12, 24, 12, 19, 12, 24, 12][i % 8], t, 0.17);
    }
    next += s16;
    step++;
  }
  dst = null;
}
export const _seek = (m, l) => {
  mood = m;
  lvl = l;
  step = 0;
  next = 0.05;
};
