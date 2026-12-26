// The two recorded pieces, and which of them is heard when. The Uncrowned Crown is for the title and the quiet of the islands,
// Ostination of Steel for fights and for whoever rules the island. Until they have arrived, or if they never do, js/score.js plays.
import { ac, tapeIn } from './synth.js';

const TRACKS = {
  // gain: brings the recording level with the written score. key: half steps above D, for chimes that sound along with it
  crown: { url: 'music/crown.mp3', gain: 1, key: 2 },
  steel: { url: 'music/steel.mp3', gain: 1.18, key: 0 },
};
// a ruler who keeps time with a piece of her own, and would be lost without it
const OWN = ['choir'];
const S = { asked: false, born: 0, hot: 0, rest: 0, ruler: false, now: null, before: 0 };

// they are fetched whole, after everything the game itself needs, so that no fight waits for the network
export async function fetchTracks() {
  if (S.asked) return;
  S.asked = true;
  S.born = performance.now();
  // fifteen megabytes is not ours to spend when somebody has asked to save them
  const thrifty = navigator.connection?.saveData;
  for (const k in TRACKS) {
    const x = TRACKS[k];
    for (let go = 0; go < 3 && !x.el && !thrifty; go++)
      try {
        const r = await fetch(new URL('../' + x.url, import.meta.url));
        if (!r.ok) throw new Error(r.status);
        const el = new Audio();
        el.src = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'audio/mpeg' }));
        el.loop = true;
        el.preload = 'auto';
        x.el = el;
      } catch {
        await new Promise((f) => setTimeout(f, 4000 * (go + 1)));
      }
    x.lost = !x.el;
  }
}
// a phone lets a page play each of these only once a finger has started it
export function unlock() {
  for (const k in TRACKS) {
    const x = TRACKS[k];
    if (!x.el || x.free || !ac) continue;
    wire(x);
    x.el
      .play()
      .then(() => {
        x.free = true;
        if (S.now !== k) x.el.pause();
      })
      .catch(() => {});
  }
}
function wire(x) {
  if (x.out) return;
  x.out = ac.createGain();
  x.out.gain.value = 0;
  ac.createMediaElementSource(x.el).connect(x.out);
  x.out.connect(tapeIn());
}
const ready = (x) => x.el && x.out && !x.el.paused && x.el.readyState > 2;
function fade(x, to, t, tc) {
  if (x.to === to) return;
  x.to = to;
  x.out.gain.cancelScheduledValues(t);
  x.out.gain.setTargetAtTime(to * x.gain, t, tc);
  x.quiet = to ? Infinity : t + tc * 6;
}
// which piece belongs to this moment. m: the score's own state
function wanted(m, t) {
  // Both a mission and a boss can end while the fight loop is still hot.
  if (t < m.victoryUntil) {
    S.ruler = false;
    S.hot = S.rest = 0;
    return '';
  }
  if (m.mood === 2) {
    S.hot = 0;
    if (!S.ruler) {
      // an entrance is played from the top
      S.ruler = true;
      if (TRACKS.steel.el && !OWN.includes(m.boss)) TRACKS.steel.el.currentTime = 0;
    }
    return OWN.includes(m.boss) ? null : 'steel';
  }
  if (S.ruler) {
    // the ruler is out, or you are: a moment of quiet, for what is played over it
    S.ruler = false;
    S.rest = t + 6;
  }
  if (m.mood === 1 || m.tideTo > 0) S.hot = t + 6;
  if (m.mood === 3) S.hot = S.rest = 0;
  if (t < S.hot) return 'steel';
  return t < S.rest ? '' : 'crown';
}
// Called many times a second. True while a recording has the floor and the score should keep still
export function roll(m) {
  const t = ac.currentTime,
    k = wanted(m, t);
  let on = k;
  if (k) {
    const x = TRACKS[k];
    if (x.el) {
      wire(x);
      if (x.el.paused && t > (x.again || 0)) {
        x.again = t + 1;
        x.el.play().then(
          () => (x.free = true),
          () => {},
        );
      }
    }
    // whatever was playing goes on until this one can take over
    if (!ready(x)) on = S.now && TRACKS[S.now].to && ready(TRACKS[S.now]) ? S.now : null;
    // the very first notes are worth a short wait
    if (!on && m.mood === 3 && !x.lost && performance.now() - S.born < 9000) on = '';
  }
  S.now = on;
  for (const n in TRACKS) {
    const x = TRACKS[n];
    if (!x.out) continue;
    if (n === on) fade(x, 1, t, n === 'steel' ? 0.22 : 0.9);
    else {
      fade(x, 0, t, t < m.victoryUntil ? 0.1 : S.ruler ? 0.25 : on ? 0.6 : 0.45);
      if (t > x.quiet && !x.el.paused && x.free) x.el.pause();
    }
  }
  return on !== null;
}
export const trackKey = () => (S.now ? TRACKS[S.now].key : null);
// nobody is listening
export function halt() {
  for (const k in TRACKS) TRACKS[k].el?.pause();
}
export const _tracks = { S, TRACKS };
