import { arcPins, between, flight, point } from './arrow_paths.js';
import { anchored, CAGE_TIME, clamp01, CRUSH, smooth } from './chain_rules.js';
import { sfx } from './audio.js';

const GOLD = 0xffce6d, TAU = Math.PI * 2;

export function royalCast(q, a, mod) {
  const { g } = q, at = g.world.clampPos(point(a.aim.aim), .3, false);
  const storm = mod === 'greathunt', cage = mod === 'maiden';
  const r = (storm ? 5.7 : 4.5) * Math.sqrt(1 + g.st.area);
  const n = storm ? 24 : cage ? 8 : mod === 'coronet' ? 10 : 7;
  const angle = mod === 'ring' || cage ? TAU : mod === 'coronet' ? 2.6 : 1.88;
  for (const pin of [...q.pins]) if (pin.type === 'royal') q.remove(pin);
  const points = storm
    ? [1, .72, .42].flatMap((k, i) => arcPins(g.world, at, a.yaw + i * .21, 8, r * k, 3.7 - i * .52))
    : arcPins(g.world, at, a.yaw, n, r * (cage ? 1 : .74), angle);
  const pins = points.map((end, i) => {
    const delay = storm ? .32 + (i % 8) * .027 + Math.floor(i / 8) * .044 : Math.abs(i - (n - 1) / 2) * .025;
    if (storm) q.flights.push(flight(g.p, end, { time: .32, delay: delay - .32, rising: true, order: i, mult: 0 }));
    const shot = flight(end, end, { time: .31, delay, mult: 0, falling: true, storm });
    const pin = shot.pin = q.plant(end, 'royal', delay + .31);
    Object.assign(pin, { debt: a.debt, mod, locked: cage, order: i });
    q.flights.push(shot);
    return pin;
  });
  const crown = q.crown = { at, r, mod, debt: a.debt, pins, lands: g.time + (storm ? .74 : cage ? .41 : .36) };
  g.fx.ring(at.x, at.z, r, GOLD, storm ? .77 : .48);
  if (a.kingsToll) crown.toll = crown.lands + 1;
  if (mod === 'command' || storm) crown.call = crown.lands + 1.2;
  if (cage) {
    crown.starts = points;
    crown.crush = crown.lands + CAGE_TIME;
  }
}

// The same shrinking polygon draws the chain and drives the point positions.
// Lock those points until the crush. Ordinary arrows remain callable.
export function tightenCage(q, crown) {
  const { pins, at, r, starts } = crown, { g } = q;
  const progress = clamp01((g.time - crown.lands) / CAGE_TIME);
  const k = smooth(progress) * .72;
  for (const [i, pin] of pins.entries()) {
    Object.assign(pin, between(starts[i], at, k));
    g.world.clampPos(pin, .09, false);
  }
  if (!crown.closed) {
    crown.closed = true;
    g.near(at.x, at.z, r, e => {
      if (!anchored(e)) q.chains.pull(e, at, r, .35, 3);
    });
    sfx('iron', 2);
  }
  if (progress < 1) return;
  crown.crush = 0;
  for (const pin of pins) pin.locked = false;
  const radius = r * .49;
  g.fx.ring(at.x, at.z, radius, GOLD, .32);
  g.fx.sparks(at.x, .76, at.z, 16, [0xffc760, 0xfffae3], 10);
  g.near(at.x, at.z, radius, e => g.hit(e, CRUSH, {
    src: 'night', credit: 'maiden', arrow: true, knock: 0, guard: 3, debt: crown.debt, proc: true,
  }));
  q.strikeScenery(g, at.x, at.z, radius);
  g.shake(.28);
  sfx('iron', 6);
}
