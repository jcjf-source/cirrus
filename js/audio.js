// All sound is synthesised, so there is nothing to download.
let ac, master, music, on = true, noiseBuf, timer, mood = 0;
export function start() {
  if (ac) { ac.resume?.(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  const cp = ac.createDynamicsCompressor(); master = ac.createGain(); master.gain.value = on ? .5 : 0; master.connect(cp); cp.connect(ac.destination); music = ac.createGain(); music.gain.value = .32; const d = ac.createDelay(1), f = ac.createGain(); d.delayTime.value = .42; f.gain.value = .38; music.connect(master); music.connect(d); d.connect(f); f.connect(d); d.connect(master);
  noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const b = noiseBuf.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1; tune();
}
export const setOn = v => { on = v; if (master) master.gain.value = v ? .5 : 0; };
export const setMood = m => { mood = m; };
export const pause = p => { if (ac) p ? ac.suspend() : ac.resume(); };
function tone(f, t0, d, type = 'sine', v = .2, f2, out = master) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0; o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.02, d * .2)); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .02); }
function hiss(t0, d, f1, f2, v = .3, q = 1, type = 'bandpass') { const s = ac.createBufferSource(), g = ac.createGain(), b = ac.createBiquadFilter(), t = ac.currentTime + t0; s.buffer = noiseBuf; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f1, t); b.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .25); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b); b.connect(g); g.connect(master); s.start(t, Math.random() * .4, d + .05); }
const last = {}; const P = [0, 2, 4, 7, 9];
const FX = {
  swing: k => { hiss(0, .2, 500, 1900 + k * 300, .3, 1.4); tone(120, 0, .14, 'sine', .12, 70); }, heavy: () => { hiss(0, .3, 300, 1500, .4, 1.1); },
  hit: () => { tone(170, 0, .12, 'triangle', .34, 55); hiss(0, .07, 2600, 900, .28, .7); tone(1700 + Math.random() * 500, 0, .09, 'sine', .05); },
  crit: () => { tone(210, 0, .2, 'triangle', .42, 45); hiss(0, .14, 3500, 500, .38, .6); tone(2300, 0, .2, 'sine', .07); },
  boom: () => { tone(110, 0, .5, 'sine', .6, 30); hiss(0, .45, 900, 90, .5, .5, 'lowpass'); }, big: () => { tone(80, 0, 1.2, 'sine', .8, 24); hiss(0, 1, 1400, 60, .7, .4, 'lowpass'); tone(55, 0, 1.4, 'sawtooth', .12, 30); },
  chain: () => { for (let i = 0; i < 7; i++) hiss(i * .03, .05, 3500 + i * 200, 2200, .2, 5); hiss(0, .25, 700, 2300, .2, 1); }, roar: () => { tone(95, 0, .8, 'sawtooth', .28, 62); tone(143, 0, .7, 'sawtooth', .16, 88); hiss(0, .8, 500, 250, .4, .8); },
  dodge: () => hiss(0, .22, 700, 250, .28, .8), hurt: () => { tone(230, 0, .18, 'sawtooth', .16, 85); hiss(0, .12, 700, 200, .3, .7); }, warn: () => tone(740, 0, .16, 'triangle', .07, 990),
  shatter: () => { for (let i = 0; i < 4; i++) tone(1500 + Math.random() * 2600, i * .022, .16, 'sine', .055); hiss(0, .16, 5200, 2600, .16, .8); }, bolt: () => tone(900, 0, .16, 'triangle', .07, 420), coin: () => tone(1400 + Math.random() * 300, 0, .07, 'sine', .05),
  drink: () => { for (let i = 0; i < 3; i++) tone(300 + i * 110, i * .07, .1, 'sine', .14, 420 + i * 110); }, level: () => { [0, 4, 7, 12, 16].forEach((n, i) => tone(294 * 2 ** (n / 12), i * .08, .7, 'triangle', .16)); }, ui: () => tone(620, 0, .05, 'triangle', .08, 760), deny: () => tone(170, 0, .09, 'square', .035, 140),
  loot: r => { const n = [[0], [0, 4], [0, 4, 7], [0, 7, 12, 16, 19]][r]; n.forEach((k, i) => tone(523 * 2 ** (k / 12), i * .07, .3 + r * .25, r > 2 ? 'triangle' : 'sine', .08 + r * .035)); },
  choir: () => { for (const n of [0, 4, 7, 11]) for (const d of [-3, 3]) tone(330 * 2 ** (n / 12) + d, 0, 2.4, 'triangle', .05); }, death: () => { [7, 3, 0, -5].forEach((n, i) => tone(220 * 2 ** (n / 12), i * .2, .9, 'triangle', .16)); },
};
export function sfx(n, a = 0) { if (!ac || !on || ac.state !== 'running') return; const t = ac.currentTime, g = { hit: .045, crit: .06, shatter: .05, bolt: .05, coin: .04, warn: .08, hurt: .1 }[n] || .02; if (t - (last[n] || -1) < g) return; last[n] = t; FX[n]?.(a); }
function tune() { // a slow plucked line over soft fifths; quicker and lower when the boss is up
  let i = 0, deg = 7; const step = () => { if (ac.state === 'running' && on && !document.hidden) { const root = mood ? 196 : 293.66, bar = i % 16, ch = [0, -3, -5, mood ? 1 : 2][(i >> 4) % 4]; if (bar === 0) for (const k of [0, 7, 12]) tone(root / 2 * 2 ** ((ch + k) / 12), 0, 4.4, 'triangle', .07, 0, music); if (mood && bar % 4 === 0) tone(62, 0, .3, 'sine', .4, 38, music); if (Math.random() < (mood ? .7 : bar % 2 ? .22 : .62)) { deg = Math.max(2, Math.min(13, deg + (Math.random() * 5 | 0) - 2)); const n = P[deg % 5] + 12 * (deg / 5 | 0); tone(root * 2 ** ((n + ch * 0) / 12), 0, 1.1, 'triangle', .13, 0, music); } i++; } timer = setTimeout(step, mood ? 170 : 270); }; step();
}
