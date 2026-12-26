// The sound desk: where baked sounds wait, the voices that play them, the open-air echo and the limiter.
import { bake, NAMES, sky } from './bake.js';

export let ac = null;
let limiterIn, sfxOut, musOut, ambOut, stingOut, tape, hall, duckG, veil;
const store = {},
  voices = [];
const MAX = 22;

/* ---------- baking ---------- */
function keep(n, b) {
  const a = new AudioBuffer({ length: b.ch[0].length, numberOfChannels: b.ch.length, sampleRate: b.sr });
  b.ch.forEach((d, i) => a.copyToChannel(d, i));
  store[n] = { a, f: b.f, loop: b.loop };
}
// Keep a single recording intact (including stereo), or split a mono bank
// into equal slots at the sample rate chosen by the listener's device.
export async function loadBank(url, names, seconds) {
  const response = await fetch(url);
  if (!response.ok) return false;
  const buffer = await ac.decodeAudioData(await response.arrayBuffer());
  if (typeof names === 'string') {
    store[names] = { a: buffer };
    return true;
  }
  if (buffer.numberOfChannels !== 1 || !(seconds > 0) || Math.abs(buffer.duration - names.length * seconds) > 0.001) return false;
  const sr = buffer.sampleRate, data = buffer.getChannelData(0), span = sr * seconds;
  names.forEach((name, i) => keep(name, {
    sr, ch: [data.subarray(Math.round(i * span), Math.round((i + 1) * span))],
  }));
  return true;
}
const bakeHere = (slowly) => {
  const todo = NAMES.filter((n) => !store[n]),
    next = () => {
      const n = todo.shift();
      if (!n) return;
      if (!store[n]) keep(n, bake(n));
      setTimeout(next, 40);
    };
  if (slowly) next();
  else for (const n of todo) keep(n, bake(n));
};
// the echo is made in the worker as well. Until it is there the sky does not answer
let air = null,
  onAir = null;
const worker = () => new Worker(import.meta.resolve?.('./bake.js') ?? new URL('./bake.js', import.meta.url), { type: 'module' });
function echo(cv, sr) {
  const hang = (ch) => {
    const ir = ac.createBuffer(2, ch[0].length, sr);
    ch.forEach((d, i) => ir.copyToChannel(d, i));
    cv.buffer = ir;
  };
  if (air?.sr === sr) return hang(air.ch);
  if (ac.startRendering) return hang(sky(sr));
  const late = () => {
    try {
      const w = worker();
      w.onmessage = ({ data }) => {
        w.terminate();
        hang(data.sky);
      };
      w.onerror = () => hang(sky(sr));
      w.postMessage({ sky: sr, only: 1 });
    } catch {
      hang(sky(sr));
    }
  };
  if (air || !baking) late();
  else onAir = () => (air.sr === sr ? hang(air.ch) : late());
}
let baking = false;
export function prepare() {
  if (baking) return;
  baking = true;
  let done = false;
  const fall = () => {
    if (done) return;
    done = true;
    air ||= { sr: 0 };
    onAir?.();
    bakeHere(true);
  };
  try {
    const w = worker();
    w.onerror = fall;
    w.onmessage = ({ data }) => {
      // A recording might have arrived before its baked fallback.
      if (data.b && !store[data.n]) keep(data.n, data.b);
      if (data.sky) {
        air = { sr: data.sr, ch: data.sky };
        onAir?.();
      }
      if (data.done) {
        done = true;
        w.terminate();
      }
    };
    w.postMessage({ sky: 48000 }); // what nearly every phone runs at
  } catch {
    fall();
  }
}

/* ---------- the desk ---------- */
const gain = (v, to) => {
  const g = ac.createGain();
  g.gain.value = v;
  if (to) g.connect(to);
  return g;
};
// near and far are the same place at two distances: far sends more of itself into the sky
export class Group {
  constructor(v, near = 0.16, far = 0.5, out = musOut, thin = 0) {
    this.v = v;
    this.out = gain(v, out);
    this.wet = gain(v, out.sky);
    let dry = this.out;
    if (thin) {
      // a phone speaker spends its strength on lows nobody hears; hold them back and the tune stands up
      dry = ac.createBiquadFilter();
      dry.type = 'lowshelf';
      dry.frequency.value = 230;
      dry.gain.value = -thin;
      dry.connect(this.out);
    }
    this.near = gain(1, dry);
    this.near.connect(gain(near, this.wet));
    this.far = gain(1, dry);
    this.far.connect(gain(far, this.wet));
    // instruments sit in fixed seats, so a note does not need a panner of its own
    if (ac.createStereoPanner)
      for (const [n, to] of [
        ['near', this.near],
        ['far', this.far],
      ])
        for (const [side, x] of [
          ['L', -0.4],
          ['R', 0.4],
        ]) {
          const q = ac.createStereoPanner();
          q.pan.value = x;
          q.connect(to);
          this[n + side] = q;
        }
  }
  seat(far, pan) {
    const n = far ? 'far' : 'near';
    return this[n + (pan < -0.12 ? 'L' : pan > 0.12 ? 'R' : '')] || this[n];
  }
  fade(k, t, tc = 0.12) {
    for (const g of [this.out, this.wet]) g.gain.setTargetAtTime(this.v * k, t, tc);
  }
}
export const G = {};
export function boot(ctx, on) {
  ac = ctx;
  voices.length = band.length = 0;
  if (ctx.startRendering) bakeHere(false);
  // a fast compressor holds the peaks, then a curve that cannot pass 0.97 catches what slips through
  const cp = ac.createDynamicsCompressor(),
    trim = gain(0.36),
    sh = ac.createWaveShaper(),
    c = new Float32Array(2049);
  for (let i = 0; i < c.length; i++) {
    const x = ((i - 1024) / 1024) * 2.5,
      a = Math.abs(x);
    c[i] = Math.sign(x) * (a < 0.72 ? a : 0.72 + 0.25 * Math.tanh((a - 0.72) / 0.25));
  }
  sh.curve = c;
  cp.threshold.value = -11;
  cp.knee.value = 6;
  cp.ratio.value = 8;
  cp.attack.value = 0.003;
  cp.release.value = 0.14;
  limiterIn = gain(+on, cp);
  cp.connect(trim);
  trim.connect(sh);
  sh.connect(ac.destination);

  const cv = ac.createConvolver();
  cv.normalize = false;
  echo(cv, ac.sampleRate);
  hall = gain(0.8, cv);
  cv.connect(limiterIn);

  duckG = gain(1, limiterIn);
  veil = ac.createBiquadFilter();
  veil.type = 'lowpass';
  veil.frequency.value = 18000;
  veil.Q.value = 0.4;
  veil.connect(duckG);
  // every way out has a level of its own, and a share of the echo that follows it
  buses.length = 0;
  const bus = (kind, v, to) => {
    const g = gain(v, to);
    g.sky = gain(1, hall);
    buses.push({ kind, v, g });
    return g;
  };
  sfxOut = bus('fx', 0.9, limiterIn);
  ambOut = bus('fx', 0.64, veil);
  musOut = bus('music', 0.64, veil);
  stingOut = bus('music', 1, limiterIn);
  tape = gain(1, musOut);
  for (const b of buses) level(b, 0);
  G.fx = new Group(1, 0.1, 0.42, sfxOut, 3.5);
  G.amb = new Group(1, 0, 0.5, ambOut);
  G.birds = new Group(1, 0.2, 0.6, sfxOut);
  G.isle = new Group(1.3);
  G.fight = new Group(0.9, 0.16, 0.5, musOut, 7);
  G.boss = new Group(0.95, 0.16, 0.5, musOut, 7);
  G.sting = new Group(1, 0.2, 0.6, stingOut);
  G.fight.out.gain.value = G.fight.wet.gain.value = 0;
}
// how loud the music and the effects are, each on its own. 1 is as they were mixed
const LEVEL = { music: 1, fx: 1 },
  buses = [];
function level({ kind, v, g }, tc = 0.03) {
  for (const [p, k] of [
    [g.gain, v],
    [g.sky.gain, 1],
  ])
    tc ? p.setTargetAtTime(k * LEVEL[kind], ac.currentTime, tc) : (p.value = k * LEVEL[kind]);
}
export function levels(o) {
  Object.assign(LEVEL, o);
  if (ac) for (const b of buses) level(b);
}
export const tapeIn = () => tape;
export const volume = (v) => limiterIn?.gain.setTargetAtTime(v, ac.currentTime, 0.02);
// the music steps back for a big blow
export function duck(depth, hold = 0.12, back = 0.28) {
  const t = ac.currentTime,
    g = duckG.gain;
  if (depth > g.value + 0.02 && t > 0) return;
  g.cancelScheduledValues(t);
  g.setTargetAtTime(depth, t, 0.012);
  g.setTargetAtTime(1, t + hold, back);
}
// music heard through a wall of blood
export function dull(hz, hold, back = 0.4) {
  const t = ac.currentTime,
    f = veil.frequency;
  f.cancelScheduledValues(t);
  f.setTargetAtTime(hz, t, 0.05);
  f.setTargetAtTime(18000, t + hold, back);
}

/* ---------- voices ---------- */
function start(b, { t, v, rate = 1, pan = 0, g = G.fx, far, curve, dur, a = 0.004, rel = 0.05, swell = 1, offset = 0 }, list) {
  t = Math.max(0, t);
  const s = ac.createBufferSource(),
    e = ac.createGain(),
    to = g.seat(far, g === G.fx ? 0 : pan);
  let n = e;
  s.buffer = b.a;
  s.loop = !!b.loop;
  s.playbackRate.value = curve ? curve[0] : rate;
  if (curve) s.playbackRate.setValueCurveAtTime(curve, t, dur);
  s.connect(e);
  if (pan && g === G.fx && ac.createStereoPanner) {
    n = ac.createStereoPanner();
    n.pan.value = pan;
    e.connect(n);
  }
  n.connect(to);
  let end = t + (b.a.duration - offset) / rate;
  if (dur) {
    a = Math.min(a, dur * 0.6);
    e.gain.setValueAtTime(0, t);
    e.gain.linearRampToValueAtTime(v * (swell > 1 ? 1 / swell : 1), t + a);
    if (swell !== 1) e.gain.linearRampToValueAtTime(v * (swell > 1 ? 1 : swell), t + Math.max(a + 0.01, dur * 0.7));
    e.gain.setTargetAtTime(0, t + Math.max(a + 0.01, dur * (swell === 1 ? 1 : 0.72)), rel);
    end = Math.min(b.loop ? Infinity : end, t + dur + rel * 4);
  } else e.gain.value = v;
  s.start(t, b.loop ? Math.random() * b.a.duration : offset);
  if (dur) s.stop(end);
  s.onended = () => n.disconnect();
  if (!list) return { s, e, end };
  const x = { s, e, end, t, v, g };
  list.push(x);
  return x;
}
// fade to nothing from wherever a sound has got to
const hush = (g, t, tc) => {
  g.cancelAndHoldAtTime ? g.cancelAndHoldAtTime(t) : g.cancelScheduledValues(t);
  g.setTargetAtTime(0, t, tc);
};
// an effect. Returns a way to cut it short. When the desk is full the least important, oldest sound makes room.
const NOTHING = () => {};
export function play(name, o = {}) {
  const b = store[name];
  if (!b) return NOTHING;
  const now = ac.currentTime,
    p = o.p ?? 1;
  let free = 0;
  for (let i = 0; i < voices.length; i++) if (voices[i].end > now) voices[free++] = voices[i];
  voices.length = free;
  const cut = (x, tc) => {
    hush(x.e.gain, ac.currentTime, tc);
    x.s.stop(ac.currentTime + tc * 6);
    x.end = 0;
  };
  if (free >= MAX) {
    let w = voices[0];
    for (const x of voices) if (x.p < w.p) w = x;
    if (w.p > p) return NOTHING;
    cut(w, 0.01);
  }
  const x = start(b, { v: 1, ...o, t: now + (o.t || 0) });
  x.p = p;
  voices.push(x);
  return () => x.end > ac.currentTime && cut(x, 0.03);
}

/* ---------- instruments ---------- */
// the band has a fixed number of chairs too. When all are taken the quietest player gives way
const band = [];
export const SEATS = 44;
export const _seats = { peak: 0, lost: 0 };
function room(t, v, g) {
  const now = ac.currentTime;
  let n = 0,
    busy = 0,
    w = null;
  for (let i = 0; i < band.length; i++) {
    const x = band[i];
    if (x.end <= now || x.end < t - 4) continue;
    band[n++] = x;
    if (x.end <= t || x.t > t + 0.05) continue;
    busy++;
    if (x.g !== G.sting && x.g !== G.birds && x.g !== G.amb && (!w || x.v < w.v)) w = x;
  }
  band.length = n;
  if (busy >= SEATS) {
    _seats.lost++;
    if (!w || (g !== G.sting && w.v > v)) return false;
    hush(w.e.gain, t, 0.02);
    w.s.stop(t + 0.12);
    w.end = t;
  } else _seats.peak = Math.max(_seats.peak, busy + 1);
  return true;
}
const BASES = {
    silk: [50, 62, 74],
    str: [43, 55, 67],
    choir: [50, 62, 74],
    pipe: [40, 64],
    flute: [74, 85],
    fiddle: [62, 74],
    bell: [86],
    horn: [45, 57, 69],
    reed: [74, 86],
    kids: [70, 81],
    glass: [81],
  },
  hz = (m) => 440 * 2 ** ((m - 69) / 12);
// how a note moves in pitch. Plucked strings are pressed after the pluck (nonghyeon); breath and bow slide in, then tremble
function shape(kind, dur, from, deep) {
  const n = Math.max(8, Math.ceil(dur * 44)),
    c = new Float32Array(n),
    w = 5 + Math.random() * 0.7;
  for (let i = 0; i < n; i++) {
    const s = (i / (n - 1)) * dur;
    let k = 0;
    if (kind === 'pluck') {
      if (from) k += from * Math.exp(-s * 26);
      if (deep) k += deep * Math.min(1, Math.max(0, s - 0.16) * 5) * Math.exp(-s * 0.9) * Math.sin((s - 0.16) * w * 6.283);
    } else {
      k = from * Math.exp(-s * 24) + deep * Math.min(1, Math.max(0, s - 0.22) * 2.6) * Math.sin(s * w * 6.283);
    }
    c[i] = 2 ** (k / 12);
  }
  return c;
}
export function note(inst, m, t, dur, v, o = {}) {
  let b = null,
    d = 99;
  for (const q of BASES[inst]) {
    const s = store[inst === 'bell' ? 'bell' : inst + q];
    if (s && Math.abs(m - q) < d) {
      d = Math.abs(m - q);
      b = s;
    }
  }
  if (!b) return;
  const r = hz(m) / (b.f || hz(86));
  let curve = null;
  if (o.from || o.deep) {
    curve = shape(inst === 'silk' ? 'pluck' : 'sung', dur, o.from || 0, o.deep || 0);
    for (let i = 0; i < curve.length; i++) curve[i] *= r;
  }
  if (room(t, v, o.g)) start(b, { t, v, rate: r, dur, ...o, curve }, band);
}
export function sample(name, t, v, o = {}) {
  const b = store[name];
  if (!b || !(v > 0.01) || !room(t, v * 1.6, o.g)) return;
  return start(b, { t, v, ...o }, band);
}
export const drum = (name, t, v, o) => sample(name, t, v, { rate: 0.97 + Math.random() * 0.06, ...o });

// A clear can coincide with a rank up. Release the old phrase, including
// its scheduled notes, without interrupting combat or ambient sounds.
export function hushStings() {
  const t = ac.currentTime;
  for (const x of band) {
    if (x.g !== G.sting || x.end <= t) continue;
    hush(x.e.gain, t, 0.025);
    x.s.stop(t + 0.15);
    x.end = t;
  }
}
