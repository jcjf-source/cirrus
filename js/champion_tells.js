// The plate follows the existing ability clock, including hit stop.
// There is no separate animation timer that can get ahead of the volley.
export const TELL_SECONDS = 1;
export const BOLT_COUNT = 10;
export const boltAngle = i => (i / BOLT_COUNT) * (Math.PI * 2);
const canRenew = e => !(e.shield >= e.max * 0.22);
const rays = Array.from({ length: BOLT_COUNT }, (_, i) => {
  const a = boltAngle(i);
  return [a, Math.sin(a), Math.cos(a)];
});

// A broken guard pauses both abilities. If the break interrupted the
// final wind-up, give the hero a fresh second to respond on recovery.
export function advanceChampionTrait(e, dt) {
  const fire = e.elite.id === 'blaze';
  if (!fire && e.elite.id !== 'aegis') return '';
  const timer = fire ? 'nova' : 'wardT';
  if (e.broke > 0) {
    if (e[timer] < TELL_SECONDS) e[timer] = TELL_SECONDS;
    return '';
  }
  const before = e[timer] ?? (fire ? 3 : 2);
  const left = e[timer] = before - dt;
  if (left < 0) {
    e[timer] = fire ? 4.5 : 8;
    if (fire) return 'volley';
    if (!canRenew(e)) return '';
    e.shield = e.max * 0.22;
    return 'seal';
  }
  if (before >= TELL_SECONDS && left < TELL_SECONDS) return fire ? 'fuse' : canRenew(e) ? 'crystal' : '';
  return '';
}

export function championTell(e) {
  if (!e.elite || e.dead || e.broke > 0 || e.enter || e.st === 'idle' || e.st === 'march') return '';
  if (e.elite.id === 'blaze' && e.nova >= 0 && e.nova <= TELL_SECONDS) return 'blaze';
  if (e.elite.id === 'aegis' && e.wardT >= 0 && e.wardT <= TELL_SECONDS && canRenew(e)) return 'aegis';
  return '';
}

// Use the same rays as the projectiles. Keep the centre clear so the
// champion's melee mark remains visible. Never take a slot from another
// attack or imply a safe gap by drawing only part of a volley.
export function volleyGuides(batch, e, colour) {
  if (batch.n - batch.i < BOLT_COUNT || championTell(e) !== 'blaze') return;
  const fill = 1 - e.nova / TELL_SECONDS;
  const start = Math.max(1.2, e.r);
  for (const [a, dx, dz] of rays) {
    batch.add(true, e.x + dx * start, e.z + dz * start, a, 0.065,
      0.32, 4.6 - start, 4, fill, colour, 0.5 + 0.32 * fill, 1);
  }
}

// Leave the name, life and guard readable. A continuous sweep around
// the existing icon reaches twelve o'clock when the ability fires.
export function drawChampionTell(c, e, left, top, width, height) {
  const fire = e.elite.id === 'blaze';
  const fraction = 1 - (fire ? e.nova : e.wardT) / TELL_SECONDS;
  const x = left + width * 0.8875, y = top + height * 0.5;
  const r = Math.min(width * 0.067, height * 0.33);
  const a = -Math.PI / 2;
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, 2 * Math.PI);
  c.strokeStyle = '#170912ee';
  c.lineWidth = 4;
  c.stroke();
  c.beginPath();
  c.arc(x, y, r, a, a + 2 * Math.PI * fraction);
  c.lineWidth = 2.5;
  c.strokeStyle = fire ? '#ff9770' : '#a9eaff';
  c.stroke();
  c.restore();
}
