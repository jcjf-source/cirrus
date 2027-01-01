// The player's own camera: how far it leans over the fight and how close it
// stands. Each realm still chooses the resting angle. This belongs to the
// device, like the controls, and never travels with a hero.
export const VIEW_KEY = 'cirrus.camera.v1';
export const OVERHEAD = 1.45; // radians. Straight down would lose which way is north
export const NEAR = 0.8, FAR = 1.3;
const limit = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const number = (v, lo, hi, rest) => typeof v === 'number' && Number.isFinite(v) ? limit(v, lo, hi) : rest;

// tilt: 0 the realm's own angle, 1 overhead. zoom: a factor on the distance.
export const restingView = () => ({ tilt: 0, zoom: 1 });
export const isResting = v => v.tilt === 0 && v.zoom === 1;
export const tidyView = v => ({ tilt: number(v?.tilt, 0, 1, 0), zoom: number(v?.zoom, NEAR, FAR, 1) });
export const tiltBy = (v, d) => tidyView({ ...v, tilt: v.tilt + d });
export const zoomBy = (v, k) => tidyView({ ...v, zoom: v.zoom * k });
export const leaning = (pitch, tilt) => pitch + (OVERHEAD - pitch) * tilt;

// The resting view stands a little further back than the realms were framed
// for, so that tall landmarks fit. Thumbs cover part of a touchscreen, so it
// goes further there, except on a short one, where everyone is small already.
export function roomier(touch, height) {
  return touch ? 1.05 + 0.07 * limit((height - 420) / 200, 0, 1) : 1.08;
}

export function readView(storage) {
  try {
    const raw = (storage || globalThis.localStorage).getItem(VIEW_KEY);
    return tidyView(raw && JSON.parse(raw));
  } catch { return restingView(); }
}
export function saveView(view, storage) {
  try { (storage || globalThis.localStorage).setItem(VIEW_KEY, JSON.stringify(tidyView(view))); }
  catch { /* It still holds until the page closes. */ }
}

// Two fingers on the island: slide both up or down to tilt, spread or pinch to
// zoom. One finger walks, so a second that lands late, or after the first has
// set off, is a stray thumb and must not stop the hero in a fight.
const TOGETHER = 220, STILL = 16, SLACK = 12;
export function twoFingers() {
  let first = null, second = null, from = null, tilting = false, zooming = false;
  const read = () => ({ y: (first.y + second.y) / 2, gap: Math.max(40, Math.hypot(first.x - second.x, first.y - second.y)) });
  return {
    get active() { return !!second; },
    // true when this finger makes the pair
    down(id, x, y, time) {
      if (second) return false;
      if (first && time - first.time <= TOGETHER && Math.hypot(first.x - first.x0, first.y - first.y0) <= STILL) {
        second = { id, x, y };
        from = read();
        tilting = zooming = false;
        return true;
      }
      if (!first) first = { id, x, y, x0: x, y0: y, time };
      return false;
    },
    // what the pair did since the last move: { tilt in pixels, zoom as a factor }
    move(id, x, y) {
      const finger = first?.id === id ? first : second?.id === id ? second : null;
      if (!finger) return null;
      finger.x = x;
      finger.y = y;
      if (!second) return null;
      const now = read();
      // Each starts on its own, so a tilt does not wander in and out.
      if (!tilting && Math.abs(now.y - from.y) > SLACK) { tilting = true; from.y = now.y; }
      if (!zooming && Math.abs(now.gap - from.gap) > SLACK * 2) { zooming = true; from.gap = now.gap; }
      const change = { tilt: tilting ? now.y - from.y : 0, zoom: zooming ? from.gap / now.gap : 1 };
      if (tilting) from.y = now.y;
      if (zooming) from.gap = now.gap;
      return change;
    },
    // Lifting either finger ends the gesture. The other has to come up
    // before it can steer, or the hero would bolt from where it rests.
    up(id) {
      if (first?.id !== id && second?.id !== id) return;
      first = second = null;
    },
    drop() { first = second = null; },
  };
}
