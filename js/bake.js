// Every instrument and impact is rendered here once, as plain arrays, normally in a worker so the game never waits for it.
// Playing a sound is then one buffer and one gain, which is what keeps a crowded fight cheap on a phone.
const HI = 44100,
  LO = 22050,
  TAU = Math.PI * 2;
let seed = 1;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const rr = (a, b) => a + rnd() * (b - a),
  hz = (m) => 440 * 2 ** ((m - 69) / 12);

/* ---------- building blocks: each adds a layer to an array ---------- */
const make = (s, sr = HI) => {
  const d = new Float32Array((s * sr) | 0);
  d.sr = sr;
  return d;
};
// a falling (or rising) tone; harder drive adds the overtones a phone speaker needs to suggest bass
function drop(d, { t = 0, f, to = f, len, v = 1, a = 0.002, k = 9, drive = 0 }) {
  const sr = d.sr,
    i0 = (t * sr) | 0,
    n = Math.min(d.length - i0, (len * sr) | 0);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const s = i / sr,
      e = Math.min(1, s / a) * Math.exp((-6.5 * s) / len) * Math.min(1, (n - i) / 200);
    ph += ((to + (f - to) * Math.exp((-s * k) / len)) / sr) * TAU;
    let y = Math.sin(ph);
    if (drive) y = Math.tanh(y * drive * (0.4 + e)) * 0.8;
    d[i0 + i] += y * e * v;
  }
}
// filtered noise. peak: where in its life it is loudest (0 is an impact, 0.5 a swish)
function air(d, { t = 0, f, to = f, len, v = 1, q = 1, peak = 0, type = 'band', fall = 6.5 }) {
  const sr = d.sr,
    i0 = (t * sr) | 0,
    n = Math.min(d.length - i0, (len * sr) | 0);
  let a = 0,
    b = 0,
    g = 0,
    k = 1 / q,
    h = 0;
  for (let i = 0; i < n; i++) {
    const x = i / n;
    if (i % 16 === 0) {
      g = Math.tan(Math.PI * Math.min(0.45, (f * Math.pow(to / f, x)) / sr));
      h = 1 / (1 + g * (g + k));
    }
    const w = rnd() * 2 - 1,
      v3 = w - b,
      v1 = h * (a + g * v3),
      v2 = b + g * v1;
    a = 2 * v1 - a;
    b = 2 * v2 - b;
    const e = peak
      ? x < peak
        ? (x / peak) ** 2
        : ((1 - x) / (1 - peak)) ** 2
      : Math.min(1, i / (sr * 0.0012)) * Math.exp(-fall * x) * Math.min(1, (n - i) / 200);
    d[i0 + i] += (type === 'low' ? v2 : type === 'high' ? w - k * v1 - v2 : v1 * k) * e * v;
  }
}
// struck, ringing things: a set of [ratio, level, seconds]
function ring(d, f, set, { t = 0, v = 1, wob = 0 } = {}) {
  const sr = d.sr,
    i0 = (t * sr) | 0;
  for (const [r, a, s] of set) {
    const w = (TAU * f * r * (1 + rr(-wob, wob))) / sr;
    if (w > 2.9) continue;
    const c = 2 * Math.cos(w),
      n = Math.min(d.length - i0, (s * sr) | 0),
      dk = Math.exp(-6.5 / (s * sr));
    let y1 = -Math.sin(w),
      y2 = -Math.sin(2 * w),
      e = a * v;
    for (let i = 0; i < n; i++) {
      const y = c * y1 - y2;
      y2 = y1;
      y1 = y;
      e *= dk;
      d[i0 + i] += y * e * Math.min(1, i / 40);
    }
  }
}
// a throat: buzz and breath through moving formants. pitch(x) in Hz over life 0..1; forms are [Hz, level, q] or [Hz, level, q, Hz at the end]
function throat(d, { t = 0, len, pitch, forms, v = 1, breath = 0.2, rough = 0, env }) {
  const sr = d.sr,
    i0 = (t * sr) | 0,
    n = Math.min(d.length - i0, (len * sr) | 0),
    st = forms.map(() => [0, 0, 0, 0]);
  let ph = rnd(),
    ph2 = rnd(),
    f = 0,
    am = 1;
  for (let i = 0; i < n; i++) {
    const x = i / n;
    if (i % 32 === 0) {
      f = pitch(x);
      am = 1 - rough * rnd();
      forms.forEach(([a, , q, b = a], j) => {
        const g = Math.tan((Math.PI * a * Math.pow(b / a, x)) / sr);
        st[j][2] = g;
        st[j][3] = 1 / (1 + g * (g + 1 / q));
      });
    }
    ph += f / sr;
    ph2 += (f * 1.012) / sr;
    const src = ((ph % 1) - (ph2 % 1) * 0.8) * am + (rnd() * 2 - 1) * breath;
    let y = 0;
    for (let j = 0; j < forms.length; j++) {
      const s = st[j],
        v1 = s[3] * (s[0] + s[2] * (src - s[1])),
        v2 = s[1] + s[2] * v1;
      s[0] = 2 * v1 - s[0];
      s[1] = 2 * v2 - s[1];
      y += v1 * forms[j][1];
    }
    d[i0 + i] += y * v * env(x);
  }
}
const hump = (p) => (x) => (x < p ? Math.sin(((x / p) * Math.PI) / 2) : Math.cos((((x - p) / (1 - p)) * Math.PI) / 2)) ** 1.4;
const sat = (d, k) => {
  for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * k);
};
// thin out what a phone cannot play, so the rest can be louder
const lean = (d, k, hz = 190) => {
  const c = 1 - Math.exp((-TAU * hz) / d.sr);
  let a = 0,
    b = 0;
  for (let i = 0; i < d.length; i++) {
    a += c * (d[i] - a);
    b += c * (a - b);
    d[i] -= b * k;
  }
};
function norm(chs, peak = 0.9) {
  let m = 0;
  for (const d of chs) for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i]));
  for (const d of chs) for (let i = 0; i < d.length; i++) d[i] *= peak / (m || 1);
}

/* ---------- endless tones: a spectrum with widened harmonics, turned into a loop with no seam ---------- */
function ifft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let b = n >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j ^= b;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let L = 2; L <= n; L <<= 1) {
    const h = L >> 1,
      c = new Float64Array(h),
      s = new Float64Array(h);
    for (let k = 0; k < h; k++) {
      c[k] = Math.cos((TAU * k) / L);
      s[k] = Math.sin((TAU * k) / L);
    }
    for (let i = 0; i < n; i += L)
      for (let k = 0; k < h; k++) {
        const a = i + k,
          b = a + h,
          x = re[b] * c[k] - im[b] * s[k],
          y = re[b] * s[k] + im[b] * c[k];
        re[b] = re[a] - x;
        im[b] = im[a] - y;
        re[a] += x;
        im[a] += y;
      }
  }
}
// shape(n, Hz) is the level of harmonic n; cents is how wide the ensemble is; hush(Hz) adds a bed of breath
function choirOf(m, { shape, cents, hush, ch = 2, bits = 16, sr = LO }) {
  const N = 1 << bits,
    f0 = m ? hz(m) : 0,
    amp = new Float64Array(N >> 1),
    out = [];
  if (f0)
    for (let n = 1; n * f0 < sr * 0.46; n++) {
      const c = (n * f0 * N) / sr,
        bw = Math.max(0.35, c * (2 ** (cents / 1200) - 1) * 0.5),
        a = shape(n, n * f0) / Math.sqrt(bw);
      for (let k = Math.max(1, Math.floor(c - bw * 3)); k <= Math.min(amp.length - 1, c + bw * 3); k++)
        amp[k] += a * Math.exp(-(((k - c) / bw) ** 2));
    }
  if (hush) for (let k = 1; k < amp.length; k++) amp[k] += hush((k * sr) / N);
  for (let c = 0; c < ch; c++) {
    const re = new Float64Array(N),
      im = new Float64Array(N);
    for (let k = 1; k < amp.length; k++) {
      const p = rnd() * TAU;
      re[k] = amp[k] * Math.cos(p);
      im[k] = amp[k] * Math.sin(p);
    }
    ifft(re, im);
    out.push(Float32Array.from(re));
  }
  // level by loudness, not peak, so every note of an instrument sits alike
  let s = 0;
  for (const d of out) for (let i = 0; i < N; i++) s += d[i] * d[i];
  s = Math.sqrt(s / N / ch);
  for (const d of out) for (let i = 0; i < N; i++) d[i] *= 0.16 / s;
  return { sr, ch: out, loop: true, f: f0 };
}
const bump = (f, c, w) => Math.exp(-(((f - c) / w) ** 2));
const strings = (m) =>
  choirOf(m, {
    cents: 26,
    shape: (n, f) => (1 / n) * (0.5 + bump(f, 320, 160) + 0.9 * bump(f, 850, 450) + 0.7 * bump(f, 2300, 900)) * Math.exp(-f / 7500),
  });
const choir = (m) =>
  choirOf(m, {
    cents: 34,
    shape: (n, f) =>
      n ** -0.35 *
      (1.3 * bump(f, 640, 170) + 0.75 * bump(f, 1080, 200) + 0.3 * bump(f, 2750, 380) + 0.16 * bump(f, 3500, 500) + (n === 1 ? 0.45 : 0.02)),
    hush: (f) => 0.004 * bump(f, 2900, 1500),
  });
const flute = (m) =>
  choirOf(m, {
    ch: 1,
    cents: 1.6,
    shape: (n, f) => [0, 1, 0.42, 0.3, 0.09, 0.07, 0.035][n] || 0.03 * bump(f, 4300, 1400),
    hush: (f) => 0.0062 * (bump(f, hz(m), 260) + 0.75 * bump(f, 2100, 1300) + 0.4 * bump(f, 5200, 2300)),
  });
const fiddle = (m) =>
  choirOf(m, {
    ch: 1,
    cents: 2.4,
    shape: (n, f) => n ** -0.55 * (0.25 + bump(f, 720, 260) + 1.15 * bump(f, 1500, 380) + 0.7 * bump(f, 2900, 600) + 0.2 * bump(f, 4600, 900)),
    hush: (f) => 0.0045 * bump(f, 2600, 1700),
  });
// a silk string: noise going round a loop, plucked near the bridge, with the knock of the wooden body
function silk(m) {
  const d = make(2.6),
    f = hz(m),
    N = Math.round(HI / f + 0.3),
    loop = new Float32Array(N);
  let q = 0,
    mean = 0;
  for (let i = 0; i < N; i++) {
    q += (rnd() * 2 - 1 - q) * 0.7;
    loop[i] = q;
  }
  const cp = loop.slice(),
    off = Math.round(N * 0.13);
  for (let i = 0; i < N; i++) mean += loop[i] = cp[i] - 0.85 * cp[(i + off) % N];
  for (let i = 0; i < N; i++) loop[i] -= mean / N;
  const keep = Math.pow(0.001, 1 / (f * (m > 70 ? 2.1 : 3)));
  for (let i = 0; i < d.length; i++) {
    const k = i % N,
      v = loop[k];
    loop[k] = (v * 0.7 + loop[(k + 1) % N] * 0.3) * keep;
    d[i] = v * Math.min(1, (d.length - i) / 9000);
  }
  norm([d], 0.8);
  drop(d, { f: 420, to: 190, len: 0.09, v: 0.22 });
  air(d, { f: 2600, to: 1400, len: 0.02, v: 0.3, q: 0.7 });
  norm([d]);
  return { sr: HI, ch: [d], f: HI / (N - 0.3) };
}

/* ---------- shared materials ---------- */
const CHINA = [
    [1, 1, 0.17],
    [1.53, 0.75, 0.13],
    [2.24, 0.6, 0.1],
    [3.17, 0.42, 0.07],
    [4.3, 0.26, 0.05],
  ],
  STEEL = [
    [1, 0.5, 1.1],
    [1.008, 0.4, 1],
    [2.32, 0.7, 0.8],
    [2.34, 0.5, 0.7],
    [3.87, 0.6, 0.5],
    [5.13, 0.45, 0.36],
    [6.9, 0.35, 0.26],
    [8.6, 0.2, 0.18],
  ],
  BELL = [
    [1, 1, 1.7],
    [2.005, 0.35, 1.2],
    [2.76, 0.4, 0.8],
    [5.4, 0.22, 0.45],
    [8.9, 0.1, 0.2],
  ],
  SKIN = [
    [1, 1, 0.4],
    [1.59, 0.65, 0.24],
    [2.14, 0.45, 0.17],
    [2.65, 0.32, 0.13],
    [3.6, 0.2, 0.08],
  ];
const chip = (d, t, v, lo = 1500, hi = 3600) => ring(d, rr(lo, hi), CHINA, { t, v: v * rr(0.6, 1), wob: 0.03 });
const rubble = (d, t0, t1, n, v) => {
  for (let i = 0; i < n; i++) {
    const t = t0 + (t1 - t0) * rnd() ** 1.4;
    air(d, { t, f: rr(500, 2200), to: 400, len: rr(0.03, 0.09), v: v * rr(0.4, 1), q: 2.2 });
  }
};
const one =
  (sec, f, { peak = 0.9, drive = 0, sr = HI, thin = 0 } = {}) =>
  () => {
    const d = make(sec, sr);
    f(d);
    if (thin) lean(d, thin);
    if (drive) sat(d, drive);
    norm([d], peak);
    return { sr, ch: [d] };
  };
// two slightly different takes, left and right, for sounds that should be bigger than the screen
const wide =
  (sec, f, { drive = 0, sr = HI, thin = 0 } = {}) =>
  () => {
    const a = make(sec, sr),
      b = make(sec, sr),
      s = seed;
    f(a);
    seed = s + 77;
    f(b);
    for (const d of [a, b]) {
      if (thin) lean(d, thin);
      if (drive) sat(d, drive);
    }
    norm([a, b]);
    return { sr, ch: [a, b] };
  };
const hit = (d) => {
  drop(d, { f: 240, to: 62, len: 0.2, v: 0.8, drive: 1.6 });
  drop(d, { f: 520, to: 170, len: 0.08, v: 0.5 });
  air(d, { f: 3400, to: 1500, len: 0.03, v: 0.8, q: 0.7 });
  air(d, { f: 1300, to: 480, len: 0.2, v: 2.1, q: 0.8 });
  for (let i = 0; i < 3; i++) chip(d, 0.003 + rnd() * 0.03, 0.16);
};
const shatter = (n, spread, lo, hi, body) => (d) => {
  air(d, { f: 5200, to: 2400, len: 0.05, v: 0.9, q: 0.6 });
  air(d, { f: 2600, to: 1500, len: spread * 0.8, v: 0.35, q: 0.7 });
  if (body) {
    drop(d, { f: 300, to: 90, len: 0.22, v: body, drive: 1.5 });
    air(d, { f: 1300, to: 420, len: 0.16, v: body * 0.9, q: 0.8 });
  }
  for (let i = 0; i < n; i++) chip(d, spread * (i / n) ** 1.5 + rnd() * 0.02, 0.5 * (1 - (0.7 * i) / n), lo, hi);
};
const slam = (len, v) => (d) => {
  drop(d, { f: 170, to: 36, len, v: 1, drive: 2.6, k: 12 });
  drop(d, { f: 620, to: 210, len: 0.3, v: 1, drive: 2 });
  air(d, { f: 2400, to: 700, len: 0.07, v: 1, q: 0.6 });
  air(d, { f: 1100, to: 300, len: len * 0.8, v: 1.7, q: 0.6 });
  rubble(d, 0.06, len * 0.8, 10, v);
};
// an enemy gathering itself. Every tell swells for one second and glints at 0.66, so the glint means dodge now
const tell = (f) =>
  one(1.05, (d) => {
    f(d);
    norm([d], 0.55);
    ring(
      d,
      2349,
      BELL.map(([r, a, s]) => [r, a, s * 0.16]),
      { t: 0.66, v: 0.55 },
    );
    air(d, { t: 0.66, f: 6500, to: 4200, len: 0.05, v: 0.3, q: 0.9 });
  });
const swell = (x) => (x < 0.93 ? (x / 0.93) ** 2.2 : (1 - x) / 0.07);

/* ---------- the list, most urgent first ---------- */
const R = {
  // effects
  ui: one(0.12, (d) => {
    ring(d, 1175, [
      [1, 1, 0.08],
      [2.4, 0.4, 0.04],
    ]);
    air(d, { f: 3200, to: 2000, len: 0.012, v: 0.4 });
    drop(d, { f: 420, to: 300, len: 0.05, v: 0.4 });
  }),
  swing0: one(0.42, (d) => swish(d, 0.36, 330, 1500, 0.42)),
  swing1: one(0.42, (d) => swish(d, 0.34, 420, 1900, 0.45)),
  swing2: one(0.52, (d) => swish(d, 0.48, 260, 1300, 0.55)),
  hit0: one(0.3, hit, { drive: 2.2, thin: 0.45 }),
  hit1: one(0.3, hit, { drive: 2.2, thin: 0.45 }),
  hit2: one(0.3, hit, { drive: 2.2, thin: 0.45 }),
  steel: one(1.1, (d) => ring(d, 415, STEEL)),
  crack: one(0.3, (d) => {
    air(d, { f: 4300, to: 1800, len: 0.035, v: 1, q: 0.6 });
    for (let i = 0; i < 6; i++) chip(d, rnd() * 0.05, 0.4, 1300, 3000);
  }),
  crit: wide(
    0.7,
    (d) => {
      drop(d, { f: 330, to: 44, len: 0.42, v: 1, drive: 2.4, k: 11 });
      drop(d, { f: 700, to: 190, len: 0.1, v: 0.7 });
      air(d, { f: 4200, to: 1700, len: 0.05, v: 1.2, q: 0.5 });
      air(d, { f: 1700, to: 260, len: 0.3, v: 1, q: 0.7 });
      for (let i = 0; i < 9; i++) chip(d, 0.02 + rnd() * 0.16, 0.26);
      ring(d, 466, STEEL, { v: 0.16 });
    },
    { drive: 1.9, thin: 0.4 },
  ),
  boom0: one(0.85, slam(0.8, 0.9), { drive: 1.8, thin: 0.6 }),
  boom1: one(0.85, slam(0.7, 1.1), { drive: 1.8, thin: 0.6 }),
  shat0: one(0.35, shatter(8, 0.13, 1700, 3700, 0.15)),
  shat1: one(0.55, shatter(13, 0.26, 1300, 3300, 0.45)),
  shat2: one(0.55, shatter(12, 0.3, 1300, 3300, 0.45)),
  shat3: one(0.85, shatter(20, 0.5, 900, 2700, 0.8)),
  step_grass0: one(0.16, (d) => foot(d, 0)),
  step_grass1: one(0.16, (d) => foot(d, 0)),
  step_stone0: one(0.16, (d) => foot(d, 1)),
  step_stone1: one(0.16, (d) => foot(d, 1)),
  step_wood0: one(0.16, (d) => foot(d, 2)),
  step_wood1: one(0.16, (d) => foot(d, 2)),
  dodge: one(0.45, (d) => {
    air(d, { f: 420, to: 1700, len: 0.26, v: 1, q: 1, peak: 0.4 });
    air(d, { t: 0.02, f: 2500, to: 4200, len: 0.2, v: 0.25, q: 0.8, peak: 0.5 });
    drop(d, { t: 0.24, f: 260, to: 110, len: 0.13, v: 0.55 });
    air(d, { t: 0.24, f: 900, to: 400, len: 0.12, v: 0.5 });
    for (let i = 0; i < 3; i++) ring(d, rr(2600, 4200), CHINA, { t: 0.24 + i * 0.03, v: 0.06 });
  }),
  hurt: one(
    0.4,
    (d) => {
      drop(d, { f: 520, to: 150, len: 0.28, v: 1, drive: 2.4 });
      air(d, { f: 1700, to: 450, len: 0.22, v: 2, q: 0.8 });
      ring(
        d,
        233,
        STEEL.map(([r, a, s]) => [r, a, s * 0.25]),
        { v: 0.4 },
      );
      ring(
        d,
        247,
        STEEL.map(([r, a, s]) => [r, a, s * 0.2]),
        { v: 0.3 },
      );
    },
    { drive: 2, thin: 0.5 },
  ),
  // the wind-ups
  warn_wisp: tell((d) => {
    for (const f of [1240, 1320, 1975])
      throat(d, { len: 1, pitch: (x) => f * (0.7 + 0.6 * x) + Math.sin(x * x * 170) * 60, forms: [[f, 1, 2, f * 1.6]], breath: 0.7, env: swell });
  }),
  warn_choir: tell((d) => {
    for (const f of [392, 466, 587])
      throat(d, {
        len: 1,
        pitch: (x) => f * (1 + 0.06 * x),
        forms: [
          [500, 1, 4, 950],
          [1100, 0.8, 5, 1700],
          [2800, 0.4, 5],
        ],
        breath: 0.35,
        env: swell,
      });
  }),
  warn_votary: tell((d) => {
    air(d, { f: 700, to: 3600, len: 0.95, v: 0.9, q: 7, peak: 0.93 });
    air(d, { f: 1150, to: 5200, len: 0.95, v: 0.6, q: 9, peak: 0.93 });
    ring(d, 330, STEEL, { v: 0.12 });
  }),
  warn_hart: tell((d) => {
    for (const t of [0, 0.2, 0.4, 0.55, 0.66]) {
      drop(d, { t, f: 330, to: 130, len: 0.12, v: 0.45 + t * 0.6, drive: 1.6 });
      air(d, { t, f: 1500, to: 500, len: 0.05, v: 0.5 });
    }
    throat(d, {
      t: 0.05,
      len: 0.9,
      pitch: (x) => 105 + x * 90,
      forms: [
        [420, 1, 2.5, 800],
        [1250, 0.8, 3, 1900],
      ],
      breath: 0.7,
      rough: 0.6,
      env: swell,
    });
  }),
  warn_candle: tell((d) => {
    for (const [f, v] of [
      [587, 1],
      [622, 0.7],
      [1175, 0.5],
      [1760, 0.35],
    ])
      throat(d, { len: 0.98, pitch: () => f, forms: [[f, 1, 8]], breath: 0.1, v, env: swell });
  }),
  warn_boss: tell((d) => {
    for (const f of [147, 220, 311, 440])
      throat(d, {
        len: 1,
        pitch: (x) => f * (1 + 0.03 * x),
        forms: [
          [600, 1, 3, 900],
          [1150, 0.8, 4, 1500],
          [2700, 0.5, 5],
        ],
        breath: 0.25,
        env: swell,
      });
    air(d, { f: 500, to: 3800, len: 0.95, v: 0.25, q: 2, peak: 0.93 });
  }),
  bolt: one(0.26, (d) => {
    ring(
      d,
      1320,
      [
        [1, 1, 0.12],
        [1.5, 0.6, 0.1],
        [2.02, 0.5, 0.09],
      ],
      { wob: 0.01 },
    );
    air(d, { f: 3600, to: 900, len: 0.2, v: 0.7, q: 1.4 });
    drop(d, { f: 1500, to: 500, len: 0.16, v: 0.5 });
  }),
  coin: one(0.35, (d) => {
    ring(d, 1760, [
      [1, 1, 0.25],
      [1.5, 0.5, 0.2],
      [2.67, 0.4, 0.12],
      [4.2, 0.2, 0.06],
    ]);
    ring(
      d,
      2637,
      [
        [1, 0.7, 0.3],
        [2.67, 0.2, 0.1],
      ],
      { t: 0.045 },
    );
  }),
  deny: one(0.18, (d) => {
    drop(d, { f: 330, to: 230, len: 0.08, v: 0.8, drive: 1.4 });
    drop(d, { t: 0.07, f: 260, to: 190, len: 0.1, v: 0.8, drive: 1.4 });
  }),
  heart: one(
    0.5,
    (d) => {
      drop(d, { f: 230, to: 78, len: 0.17, v: 1, drive: 4 });
      drop(d, { t: 0.2, f: 190, to: 66, len: 0.2, v: 0.75, drive: 4 });
    },
    { thin: 0.7 },
  ),
  // the first instruments, so music can begin early
  silk62: () => silk(62),
  silk74: () => silk(74),
  silk50: () => silk(50),
  str55: () => strings(55),
  flute74: () => flute(74),
  gung: one(
    0.6,
    (d) => {
      drop(d, { f: 250, to: 112, len: 0.45, v: 1, drive: 2, k: 14 });
      ring(d, 262, SKIN, { v: 0.6 });
      air(d, { f: 1100, to: 420, len: 0.06, v: 0.9 });
    },
    { thin: 0.6 },
  ),
  chae: one(0.22, (d) => {
    ring(
      d,
      440,
      SKIN.map(([r, a, s]) => [r, a, s * 0.35]),
      { v: 0.5, wob: 0.02 },
    );
    air(d, { f: 3000, to: 1700, len: 0.035, v: 1, q: 1 });
    air(d, { f: 1500, to: 900, len: 0.09, v: 0.45, q: 2 });
  }),
  taiko: one(
    1.1,
    (d) => {
      drop(d, { f: 210, to: 74, len: 0.8, v: 1, drive: 2.4, k: 16 });
      ring(
        d,
        196,
        SKIN.map(([r, a, s]) => [r, a, s * 1.3]),
        { v: 0.6 },
      );
      air(d, { f: 1700, to: 420, len: 0.1, v: 1.3, q: 0.7 });
    },
    { drive: 1.5, thin: 0.66 },
  ),
  taikoHi: one(0.55, (d) => {
    drop(d, { f: 340, to: 165, len: 0.4, v: 1, drive: 1.6, k: 14 });
    ring(d, 310, SKIN, { v: 0.4 });
    air(d, { f: 2100, to: 700, len: 0.05, v: 0.8, q: 0.8 });
  }),
  wind: () =>
    choirOf(0, {
      cents: 0,
      bits: 17,
      hush: (f) => (0.5 * bump(f, 260, 170) + 0.35 * bump(f, 520, 260) + 0.1 * bump(f, 1300, 900) + 0.012 * bump(f, 4200, 2200)) * 0.01,
    }),
  str67: () => strings(67),
  str43: () => strings(43),
  fiddle74: () => fiddle(74),
  choir62: () => choir(62),
  bell: one(1.8, (d) => ring(d, hz(86), BELL)),
  flute85: () => flute(85),
  fiddle62: () => fiddle(62),
  choir50: () => choir(50),
  choir74: () => choir(74),
  rim: one(0.08, (d) => {
    ring(d, 1650, [
      [1, 1, 0.05],
      [1.62, 0.6, 0.04],
    ]);
    air(d, { f: 3400, to: 2400, len: 0.02, v: 0.8 });
  }),
  shake: one(0.09, (d) => air(d, { f: 7200, to: 6200, len: 0.08, v: 1, q: 1.1, peak: 0.25 })),
  brass: wide(1.6, (d) => {
    ring(
      d,
      880,
      [
        [1, 0.6, 0.7],
        [1.47, 0.7, 0.9],
        [2.09, 0.6, 0.8],
        [2.56, 0.5, 0.6],
        [3.4, 0.5, 0.5],
        [4.7, 0.4, 0.4],
        [6.1, 0.3, 0.3],
      ],
      { wob: 0.02 },
    );
    air(d, { f: 6200, to: 5200, len: 1.4, v: 0.7, q: 0.6 });
  }),
  gong: wide(
    3.6,
    (d) => {
      ring(
        d,
        147,
        [
          [1, 1, 3.4],
          [1.01, 0.6, 3],
          [1.52, 0.5, 2.6],
          [2.03, 0.6, 2.2],
          [2.74, 0.4, 1.8],
          [3.37, 0.35, 1.4],
          [4.2, 0.25, 1.1],
          [5.6, 0.18, 0.8],
        ],
        { wob: 0.012 },
      );
      air(d, { f: 900, to: 300, len: 1.2, v: 0.2, q: 0.6 });
    },
    { sr: LO },
  ),
  riser: wide(1.6, (d) => air(d, { f: 700, to: 6500, len: 1.6, v: 1, q: 0.7, peak: 0.96 }), { sr: LO }),
  // the larger, rarer effects
  big: wide(
    2.4,
    (d) => {
      slam(1.5, 0.5)(d);
      drop(d, { f: 98, to: 27, len: 2, v: 0.8, drive: 3, k: 7 });
      air(d, { f: 5200, to: 1500, len: 0.12, v: 1.3, q: 0.5 });
      air(d, { f: 1500, to: 120, len: 1.9, v: 0.9, q: 0.5, type: 'low' });
      air(d, { f: 1700, to: 380, len: 1.2, v: 1.3, q: 0.6 });
      rubble(d, 0.15, 1.4, 26, 0.9);
    },
    { drive: 2.2, thin: 0.68 },
  ),
  chain: one(0.62, (d) => {
    air(d, { f: 600, to: 2600, len: 0.32, v: 0.7, q: 1.1, peak: 0.35 });
    for (let i = 0; i < 13; i++)
      ring(
        d,
        rr(1300, 2900),
        STEEL.map(([r, a, s]) => [r, a, s * 0.09]),
        { t: i * 0.024 + rnd() * 0.008, v: 0.36 },
      );
    drop(d, { t: 0.31, f: 420, to: 120, len: 0.16, v: 0.7, drive: 1.6 });
    ring(
      d,
      620,
      STEEL.map(([r, a, s]) => [r, a, s * 0.28]),
      { t: 0.31, v: 0.6 },
    );
  }),
  roar: wide(
    1.7,
    (d) => {
      const env = (x) => Math.min(1, x / 0.07) * (1 - x) ** 1.1;
      for (const [f, v] of [
        [78, 1],
        [117, 0.7],
        [157, 0.5],
      ])
        throat(d, {
          len: 1.6,
          pitch: (x) => f * (1.12 + 0.5 * Math.sin(Math.min(1, x * 3) * 1.57) - 0.75 * x) + rr(-5, 5),
          forms: [
            [430, 1, 2, 300],
            [980, 1, 3, 700],
            [2300, 0.6, 3, 1700],
          ],
          breath: 0.45,
          rough: 0.55,
          v,
          env,
        });
    },
    { drive: 3 },
  ),
  fissure: wide(
    1,
    (d) => {
      for (let i = 0; i < 8; i++) {
        const t = i * 0.045;
        drop(d, { t, f: 300 - i * 12, to: 70, len: 0.24, v: 0.75 - i * 0.05, drive: 2 });
        air(d, { t, f: 2600 - i * 130, to: 700, len: 0.07, v: 0.8 - i * 0.05, q: 0.8 });
      }
      rubble(d, 0.1, 0.85, 20, 0.6);
      ring(d, 311, STEEL, { t: 0.02, v: 0.12 });
    },
    { drive: 2, thin: 0.6 },
  ),
  leap: one(0.6, (d) => {
    drop(d, { f: 260, to: 100, len: 0.14, v: 0.8, drive: 1.5 });
    air(d, { f: 1200, to: 500, len: 0.07, v: 0.7 });
    air(d, { t: 0.02, f: 320, to: 1900, len: 0.55, v: 1, q: 1.2, peak: 0.35 });
  }),
  whirl0: one(0.4, (d) => swish(d, 0.36, 500, 1250, 0.5)),
  whirl1: one(0.4, (d) => swish(d, 0.36, 620, 1500, 0.5)),
  night: wide(1.3, (d) => {
    for (const f of [73, 110, 155, 233])
      throat(d, {
        len: 1.05,
        pitch: (x) => f * (1.5 - 0.5 * x),
        forms: [
          [380, 1, 3, 700],
          [900, 0.8, 4, 1500],
          [2400, 0.4, 4],
        ],
        breath: 0.3,
        v: 0.8,
        env: swell,
      });
    air(d, { f: 5200, to: 700, len: 1.1, v: 0.8, q: 2.5, peak: 0.88 });
  }),
  drink: one(0.6, (d) => {
    for (let i = 0; i < 4; i++) {
      const t = i * 0.1,
        f = 380 + i * 60;
      throat(d, { t, len: 0.1, pitch: (x) => f * (0.7 + 0.9 * x), forms: [[f * 1.4, 1, 5, f * 2.6]], breath: 0.25, env: hump(0.4) });
    }
  }),
  equip: one(0.7, (d) => {
    drop(d, { f: 360, to: 140, len: 0.1, v: 0.8 });
    ring(
      d,
      520,
      STEEL.map(([r, a, s]) => [r, a, s * 0.5]),
      { v: 0.35 },
    );
    air(d, { t: 0.03, f: 1500, to: 4200, len: 0.24, v: 0.35, q: 1.6, peak: 0.6 });
    ring(
      d,
      780,
      STEEL.map(([r, a, s]) => [r, a, s * 0.4]),
      { t: 0.13, v: 0.4 },
    );
    air(d, { t: 0.13, f: 2600, to: 1500, len: 0.03, v: 0.6 });
  }),
  forge: one(1.2, (d) => {
    for (const [t, v] of [
      [0, 1],
      [0.17, 0.6],
    ]) {
      ring(d, 660, STEEL, { t, v: v * 0.6 });
      drop(d, { t, f: 480, to: 170, len: 0.1, v: v * 0.9, drive: 1.5 });
      air(d, { t, f: 4600, to: 2600, len: 0.05, v });
    }
  }),
  land: wide(
    1.1,
    (d) => {
      slam(0.8, 0.5)(d);
      for (let i = 0; i < 7; i++)
        ring(
          d,
          rr(700, 2100),
          STEEL.map(([r, a, s]) => [r, a, s * 0.14]),
          { t: 0.02 + rnd() * 0.16, v: 0.13 },
        );
    },
    { drive: 2, thin: 0.6 },
  ),
  finish: wide(
    1.6,
    (d) => {
      drop(d, { f: 190, to: 40, len: 1.2, v: 1, drive: 2.4, k: 8 });
      air(d, { f: 3800, to: 500, len: 1.3, v: 0.6, q: 0.7 });
      ring(d, 587, STEEL, { v: 0.25 });
      for (let i = 0; i < 10; i++) chip(d, 0.03 + rnd() * 0.5, 0.12, 2000, 4200);
    },
    { drive: 1.6, thin: 0.6 },
  ),
  // voices: small, sweet and slightly wrong
  voice_wisp: one(0.4, (d) =>
    throat(d, {
      len: 0.36,
      pitch: (x) => 980 + 420 * Math.sin(x * 9),
      forms: [
        [1500, 1, 4, 2400],
        [3300, 0.5, 5],
      ],
      breath: 0.15,
      env: hump(0.3),
    }),
  ),
  voice_choir: one(0.7, (d) => {
    for (const f of [523, 554])
      throat(d, {
        len: 0.66,
        pitch: (x) => f * (x < 0.4 ? 1 : 1.19) + 9 * Math.sin(x * 26),
        forms: [
          [700, 1, 4, 480],
          [1250, 0.8, 5, 2000],
          [2900, 0.4, 5],
        ],
        breath: 0.12,
        env: hump(0.3),
      });
  }),
  voice_votary: one(0.75, (d) =>
    throat(d, {
      len: 0.7,
      pitch: (x) => 175 - 45 * x + 4 * Math.sin(x * 30),
      forms: [
        [560, 1, 4, 380],
        [1050, 0.9, 5, 800],
        [2600, 0.45, 5],
      ],
      breath: 0.25,
      rough: 0.2,
      env: hump(0.25),
    }),
  ),
  voice_hart: one(
    0.9,
    (d) =>
      throat(d, {
        len: 0.85,
        pitch: (x) => 300 + 260 * Math.sin(Math.min(1, x * 1.6) * 2.2) + rr(-14, 14),
        forms: [
          [800, 1, 3, 600],
          [1700, 0.9, 4, 1300],
          [3000, 0.4, 4],
        ],
        breath: 0.35,
        rough: 0.35,
        env: hump(0.3),
      }),
    { drive: 1.4 },
  ),
  voice_candle: one(0.95, (d) => {
    for (const f of [294, 311])
      throat(d, {
        len: 0.9,
        pitch: (x) => f * (1 - 0.12 * x) + 5 * Math.sin(x * 34),
        forms: [
          [420, 1, 5, 330],
          [900, 0.6, 5, 700],
          [2500, 0.35, 5],
        ],
        breath: 0.2,
        env: hump(0.4),
      });
  }),
  // the Kindly Light does not use words, only their shape
  voice_boss0: wide(1.5, (d) =>
    murmur(
      d,
      [0, 3, -2, -5],
      [
        [620, 1100],
        [380, 1900],
        [700, 1200],
        [420, 800],
      ],
    ),
  ),
  voice_boss1: wide(1.5, (d) =>
    murmur(
      d,
      [3, 5, 0, -4],
      [
        [400, 1950],
        [640, 1150],
        [340, 700],
        [620, 1050],
      ],
    ),
  ),
  bird0: one(0.6, (d) =>
    tweet(d, [
      [0, 0.09, 3100, 3900],
      [0.12, 0.08, 3900, 3300],
      [0.23, 0.16, 3500, 4300],
    ]),
  ),
  bird1: one(0.8, (d) =>
    tweet(
      d,
      [0, 1, 2, 3, 4, 5].map((i) => [i * 0.085, 0.05, 4300 - i * 90, 3500 - i * 90]),
    ),
  ),
  bird2: one(1, (d) =>
    tweet(d, [
      [0, 0.3, 2150, 2500],
      [0.38, 0.42, 2500, 1900],
    ]),
  ),
};
function swish(d, len, f, to, peak) {
  air(d, { f, to, len, v: 1, q: 1.5, peak });
  air(d, { t: 0.02, f: f * 4, to: to * 2.6, len: len * 0.8, v: 0.3, q: 0.8, peak });
  throat(d, {
    len,
    pitch: (x) => 88 + 60 * Math.sin(x * 3.1),
    forms: [[f * 0.9, 1, 3, to * 0.5]],
    breath: 0,
    v: 0.5,
    env: (x) => (x < peak ? (x / peak) ** 2 : ((1 - x) / (1 - peak)) ** 2),
  });
}
function foot(d, kind) {
  const f = rr(0.9, 1.1);
  if (kind === 0) {
    drop(d, { f: 210 * f, to: 95, len: 0.08, v: 0.5 });
    air(d, { f: 1400 * f, to: 2600, len: 0.12, v: 0.7, q: 0.8, peak: 0.25 });
    for (let i = 0; i < 4; i++) air(d, { t: rnd() * 0.08, f: rr(2500, 5000), len: 0.012, v: 0.5, q: 1.5 });
  } else if (kind === 1) {
    drop(d, { f: 340 * f, to: 160, len: 0.05, v: 0.7 });
    ring(d, 1150 * f, [
      [1, 0.5, 0.03],
      [1.7, 0.4, 0.025],
    ]);
    air(d, { f: 2600 * f, to: 1300, len: 0.025, v: 1, q: 0.8 });
    air(d, { t: 0.05, f: 1900, to: 1100, len: 0.05, v: 0.3, q: 1 });
  } else {
    ring(d, 255 * f, [
      [1, 1, 0.09],
      [2.3, 0.6, 0.06],
      [3.9, 0.3, 0.04],
    ]);
    air(d, { f: 1500 * f, to: 800, len: 0.03, v: 0.8, q: 0.9 });
  }
}
function murmur(d, notes, vowels) {
  notes.forEach((n, i) => {
    const f = 233 * 2 ** (n / 12),
      [a, b] = vowels[i];
    for (const k of [1, 1.006, 0.5])
      throat(d, {
        t: i * 0.29,
        len: 0.4,
        pitch: (x) => f * k * (1.03 - 0.05 * x),
        forms: [
          [a, 1, 5],
          [b, 0.8, 6],
          [2800, 0.35, 5],
        ],
        breath: 0.3,
        v: k < 1 ? 0.6 : 0.8,
        env: hump(0.35),
      });
  });
}
function tweet(d, notes) {
  for (const [t, len, f, to] of notes) {
    const i0 = (t * HI) | 0,
      n = (len * HI) | 0;
    let p = 0;
    for (let i = 0; i < n && i0 + i < d.length; i++) {
      const x = i / n;
      p += (TAU * (f + (to - f) * x + 90 * Math.sin(x * 40))) / HI;
      d[i0 + i] += Math.sin(p) * Math.sin(Math.PI * x) ** 1.5;
    }
  }
}

export const NAMES = Object.keys(R);
export function bake(name) {
  seed = 7;
  for (let i = 0; i < name.length; i++) seed = (seed * 31 + name.charCodeAt(i)) | 0;
  return R[name]();
}
// open air: no walls close by, so a gap first, then a thin wide wash that loses its brightness with distance, and two far cliffs answering
export function sky(sr) {
  seed = 99;
  const L = (sr * 2.6) | 0,
    pre = (sr * 0.035) | 0,
    out = [];
  for (let c = 0; c < 2; c++) {
    const d = new Float32Array(L);
    let lp = 0,
      hp = 0;
    for (let i = pre; i < L; i++) {
      const t = (i - pre) / (L - pre),
        s = (i - pre) / sr;
      lp += ((rnd() * 2 - 1) * (rnd() < 0.25 + t ? 1 : 0) - lp) * (0.8 * (1 - t) ** 2 + 0.1);
      hp += (lp - hp) * 0.035;
      let e = Math.min(1, s / 0.09) * Math.exp(-4.6 * t) * (1 - t);
      for (const at of c ? [0.23, 0.47] : [0.31, 0.6]) if (s > at) e += 0.5 * Math.exp((at - s) * 16) * (1 - at);
      d[i] = (lp - hp) * e;
    }
    out.push(d);
  }
  let s = 0;
  for (const d of out) for (let i = 0; i < L; i++) s += d[i] * d[i];
  s = Math.sqrt(s / 2);
  for (const d of out) for (let i = 0; i < L; i++) d[i] /= s;
  return out;
}

if (typeof document === 'undefined' && typeof postMessage === 'function')
  onmessage = () => {
    for (const n of NAMES) {
      const b = bake(n);
      postMessage(
        { n, b },
        b.ch.map((c) => c.buffer),
      );
    }
    postMessage({ done: 1 });
  };
