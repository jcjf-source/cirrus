// Menus, exploration, ordinary combat and the rotating boss recordings.
// The written score can fill in for any of them.
import { ac, tapeIn } from './synth.js';
import { musicRotation } from './endings.js';

const TRACKS = {
  // gain: brings the recording level with the written score. key: half steps above D, for chimes that sound along with it
  ash: { url: 'music/cathedral-of-ash.mp3', gain: 0.65, key: 4 },
  crown: { url: 'music/crown.mp3', gain: 1, key: 2 },
  steel: { url: 'music/steel.mp3', gain: 1.18, key: 0 },
  organist1: { url: 'music/organists-boss-1.mp3', gain: 0.9, key: -2 },
  organist2: { url: 'music/organists-boss-2.mp3', gain: 1.12, key: -2 },
  glass: { url: 'music/glass-cathedral.mp3', gain: 0.89, key: -2 },
};
const bossTracks = ['organist1', 'organist2', 'glass'];
const nextBoss = musicRotation(bossTracks);
const S = {
  asked: false, alone: false, born: 0, hot: 0, rest: 0, ruler: false,
  encounter: null, theme: null, now: null, want: null,
};

const trackURL = x => import.meta.resolve?.('../' + x.url) ?? new URL('../' + x.url, import.meta.url);
function player(x, url) {
  const el = new Audio();
  el.loop = true;
  el.preload = 'auto';
  el.onerror = () => { x.lost = true; };
  el.src = url;
  x.el = el;
}
// Start the title directly so the first tap can unlock it even while
// the file is arriving. The two gameplay tracks buffer in the background.
// alone: Explore and the Sandbox play the title's theme and no other, and
// nothing stands in for that one while it is on its way.
export async function fetchTracks(alone = false) {
  if (S.asked) return;
  S.asked = true;
  S.alone = alone;
  S.born = performance.now();
  if (navigator.connection?.saveData) {
    for (const x of Object.values(TRACKS)) x.lost = true;
    return;
  }
  player(TRACKS.ash, trackURL(TRACKS.ash));
  if (alone) return;
  for (const x of [TRACKS.crown, TRACKS.steel]) {
    for (let go = 0; go < 3 && !x.el; go++)
      try {
        const r = await fetch(trackURL(x));
        if (!r.ok) throw new Error(r.status);
        player(x, URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'audio/mpeg' })));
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
    if (!x.el || x.lost || x.free || !ac) continue;
    wire(x);
    x.el
      .play()
      .then(() => {
        x.free = true;
        x.blocked = false;
        if (S.now !== k && S.want !== k) x.el.pause();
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
function wanted(m, t, browsing) {
  if (S.alone) return 'ash';
  // Both a mission and a boss can end while the fight loop is still hot.
  if (t < m.victoryUntil) {
    S.ruler = false;
    S.hot = S.rest = 0;
    return '';
  }
  if (m.mood === 2) {
    S.hot = 0;
    if (!S.ruler || S.encounter !== m.encounter || TRACKS[S.theme]?.lost) {
      S.ruler = true;
      S.encounter = m.encounter;
      S.theme = nextBoss(name => !TRACKS[name].lost);
      const x = TRACKS[S.theme];
      if (x?.el) {
        x.el.currentTime = 0;
        x.again = 0;
      }
    }
    return S.theme;
  }
  if (S.ruler) {
    // the ruler is out, or you are: a moment of quiet, for what is played over it
    S.ruler = false;
    S.rest = t + 6;
  }
  if (m.mood === 1 || m.tideTo > 0) S.hot = t + 6;
  if (m.mood === 3) S.hot = S.rest = 0;
  if (t < S.hot) return 'steel';
  if (t < S.rest) return '';
  // Browsing the chart never replaces a battle, a boss or a victory.
  if ((m.mood === 3 || browsing) && !TRACKS.ash.lost) return 'ash';
  return 'crown';
}
export const needsGesture = () => !!TRACKS[S.want]?.blocked;
// Called many times a second. True while a recording has the floor and the score should keep still
export function roll(m, browsing = false) {
  const t = ac.currentTime,
    k = wanted(m, t, browsing);
  S.want = k;
  let on = k;
  if (k) {
    const x = TRACKS[k];
    // Stream only the selected boss track. Keep it for later rematches.
    if (S.ruler && S.asked && !x.el && !x.lost) player(x, trackURL(x));
    if (x.el && !x.lost) {
      wire(x);
      if (x.el.paused && !x.blocked && t >= (x.again || 0)) {
        x.again = t + 1;
        x.el.play().then(
          () => { x.free = true; x.blocked = false; },
          error => { if (error.name === 'NotAllowedError') { x.blocked = true; x.free = false; } },
        );
      }
    }
    // whatever was playing goes on until this one can take over
    if (!ready(x)) on = !x.lost && !x.blocked && S.now && TRACKS[S.now].to && ready(TRACKS[S.now]) ? S.now : null;
    // the very first notes are worth a short wait
    if (!on && m.mood === 3 && !x.lost && performance.now() - S.born < 9000) on = '';
    if (!on && S.alone) on = '';
  }
  S.now = on;
  for (const n in TRACKS) {
    const x = TRACKS[n];
    if (!x.out) continue;
    if (n === on) fade(x, 1, t, n === 'steel' || S.ruler ? 0.22 : 0.9);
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
export const _tracks = { S, TRACKS, wanted, bossTracks };
