// Practice courts in the Thousand Lamps and Choir Stair. Each move owns
// its warnings and temporary scenery. One phase change retires them all.
import { clamp, T } from './gfx.js';
import { loadNightCourts, sfx } from './audio.js';
import { prop, propHere } from './realmprops.js';
import { cue, effect, ease, GOLD } from './court_stage.js';
import { direction, offset, point } from './court_moves.js';
import { duelFocus } from './night_duel_rules.js';

export const FIRE = 0xff873e, BLUE = 0x94dbff, VIOLET = 0x8556ea;
export const sound = (m, key, at = m.e, strength = 1) => sfx(key, strength, m.g.pan(at.x));

function reset(e) {
  e.duel = null;
  e.notice = '';
  e.defend = null;
  e.airborne = false;
}

export function duel({ turns, change, start, animate, ...options }) {
  return {
    focus: duelFocus,
    start(g, e) {
      loadNightCourts();
      reset(e);
      e.phaseFloor = e.max / 2;
      start?.(g, e);
    },
    change(g, e) {
      reset(e);
      e.vuln = 0;
      cue(e, 'change', 1.06);
      change?.(g, e);
    },
    turn(m, n) {
      const { e } = m;
      reset(e);
      const phase = turns[+m.two];
      const move = phase[n % phase.length];
      e.duel = { side: e.cycle % 2 ? 1 : -1 };
      move(m, e.duel);
    },
    outro(g, e) { reset(e); },
    animate(e, c, t, dt) {
      const root = e.m.root, u = c.progress;
      if (c.move === 'enter') root.position.y -= (1 - ease(u)) * 2.1;
      if (c.move === 'change') root.rotation.x -= 0.19 * Math.sin(Math.PI * u);
      if (c.move === 'stagger') root.rotation.x += 0.27 * Math.sin(Math.PI * u);
      if (c.move === 'death') {
        // Fold into the floor as the painted fragments leave the rig.
        const fall = ease(clamp((u - 0.18) / 0.82, 0, 1));
        root.rotation.x += fall * 0.65;
        root.position.y -= 4.6 * fall;
      }
      animate?.(e, c, t, dt);
    },
    ...options,
  };
}

// Break the actual turn, including the wind-up audio, callbacks and
// damage. Interrupting on the last frame must not leave a ghost attack.
export function stagger(m, duration = 2.7) {
  if (!m.live()) return;
  const { g, e } = m;
  g.bossDrop(e);
  reset(e);
  cue(e, 'stagger', duration);
  e.next = duration;
  m.exposed(duration);
  e.notice = 'Exposed';
}

export function sign(m, q, radius, duration, colour = GOLD) {
  return m.mark('circle', q.x, q.z, { r: radius, c: colour, solid: 1, dur: duration });
}

// Models never participate in collision. The projected footprint and
// all timings survive a missing scenery download.
export function token(m, name, q, scale, seconds, update) {
  if (!propHere(name)) return;
  const group = new T.Group();
  const body = prop(name);
  body.scale.setScalar(scale);
  group.add(body);
  group.position.set(q.x, 0, q.z);
  return effect(m, group, seconds, t => {
    group.position.y = -0.62 * (1 - ease(Math.min(1, t * 8)));
    update?.(group, body, t);
  });
}

export function room(m, delay) {
  return m.mark('circle', m.B.x, m.B.z, { r: m.B.r, a: 0.68, dur: delay });
}

export function burst(m, q, r, colour, soundKey) {
  const { g } = m;
  if (soundKey) sound(m, soundKey, q);
  g.fx.ring(q.x, q.z, r, colour, 0.54, 0.12, 0.24);
  g.fx.sparks(q.x, 0.75, q.z, 20, [colour, 0xffeaaf], 6);
}

// A preview in gold follows the player. The red lane that follows is
// fixed from the instant its wind-up begins.
export function track(m, start, duration, width) {
  const q = point(start);
  m.mark('line', q.x, q.z, { dur: duration, w: width, len: m.B.r * 2, c: GOLD, solid: 1, a: 0.6,
    track: mesh => { mesh.rotation.y = direction(q, m.p); } });
}

export function cross(m, yaw, width, delay, damage = 1, at = m.target) {
  const { B } = m;
  const along = (B.x - at.x) * Math.sin(yaw) + (B.z - at.z) * Math.cos(yaw);
  m.line(offset(at, yaw, along - B.r), offset(at, yaw, along + B.r), width, delay, damage);
}
