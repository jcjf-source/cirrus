// Four different uses for the same flame. All marked positions are
// settled on the encounter clock, including the last step of a fuse.
import { sfx } from './audio.js';
import { FLAME } from './fx.js';
import { direction, distance, point, offset } from './court_moves.js';
import { GOLD, ease } from './court_stage.js';
import { toRim } from './court_rules.js';
import { duel, sign, room, stagger, sound, token, track, cross, burst, BLUE, FIRE } from './night_duels.js';
import { lightPool, sidestep, waxPool } from './night_duel_rules.js';

const { PI } = Math;

function wickLight(m, q, height, seconds) {
  let next = 0;
  m.during(seconds, () => {
    if (m.e.duel?.focus !== q) return false;
    if (m.g.time < next) return;
    next = m.g.time + 0.045;
    m.g.fx.mote(q.x, height, q.z, {
      k: FLAME, c: GOLD, s: 0.56, l: 0.33, vy: 2.1, vx: 0.16 * Math.sin(m.g.time * 15),
    });
  });
}

// Sister Wick lays the fire where the player's feet actually were.
// The next mark samples movement after the previous warning appeared.
function trail(m) {
  const count = m.two ? 7 : 5, spacing = 0.43, lead = 1.13;
  const end = (count - 1) * spacing + lead + 0.3;
  m.wind('kindling', lead, end);
  const mark = i => {
    const q = point(m.p);
    m.e.notice = `Keep moving · ${i + 1}/${count}`;
    m.pulse(q, 2.48, lead, 0.78, () => burst(m, q, 2.48, FIRE));
    if (!i || i === 4) sound(m, 'fireTrail', q, i ? 0.64 : 1);
  };
  mark(0);
  for (let i = 1; i < count; i++) m.at(i * spacing, () => mark(i));
  m.end(end, 0.95);
}

function braids(m) {
  const beat = 1.05, end = m.two ? 2.78 : 1.65;
  m.wind('braids', beat, 1.55);
  m.fan(m.e, m.yaw, 7.5, 1.41, beat);
  if (m.two) m.at(1.33, () => {
    const a = m.e.face = direction(m.e, m.p);
    m.wind('braids', 0.95, 1.4);
    m.fan(m.e, a, 8, 1.41, 0.95, null, -1);
  });
  m.end(end, 0.58);
}

function pyre(m) {
  const { g, target } = m;
  const r = m.two ? 7 : 6.1;
  m.wind('pyre', 1.96, 2.74, 'charge');
  token(m, 'lampBraids', target, 0.57, 1.96);
  m.pulse(target, r, 1.96, 1.3, () => {
    g.fx.blast(target.x, target.z, r, 0x49220f, FIRE);
    g.shake(0.53);
    burst(m, target, r, FIRE, 'fireTrail');
  });
  m.end(2.74, 0.72);
}

function scatter(m) {
  m.wind('sparks', 0.95, 1.7);
  m.at(0.95, () => m.volley(m.e, m.two ? 9 : 7, m.yaw, 2.35, 8, 0.11));
  if (m.two) m.at(1.51, () => m.volley(m.e, 6, m.yaw, 2.6, 7, -0.18));
  m.end(1.94, 0.54);
}

export const wick = duel({ turns: [
  [trail, braids, pyre, scatter],
  [pyre, trail, scatter, braids, trail],
] });

// The Bailiff is armoured between charges. A molten pool forms to the
// side. Its centre and the final charge must meet, even on the rim.
function tax(m, state) {
  const { e, g } = m;
  const pool = state.pool = waxPool(m.B, m.p, e, state.side);
  const aim = m.two ? 1.92 : 2.35, lock = 1.08, r = 2.24;
  state.focus = pool;
  m.cue('melt', aim, 'charge', true);
  e.notice = 'Aim through the wax';
  track(m, e, aim, 1.24);
  sign(m, pool, r, aim + lock + 0.53, 0xffa348);
  token(m, 'lampCasting', pool, 0.82, aim + lock + 0.53);
  m.during(aim, () => {
    e.face = direction(e, m.p);
    if (g.time >= (state.next ?? 0)) {
      state.next = g.time + 0.18;
      g.fx.ring(pool.x, pool.z, r, FIRE, 0.7);
    }
  });
  m.at(aim, () => {
    e.notice = '';
    m.wind('bailiffRush', lock, lock + 0.78, 'charge');
    const end = state.stop = toRim(m.B, e, direction(e, m.p), e.r + 0.4);
    m.at(lock + 0.54, () => { state.focus = null; });
    m.rush(end, lock, 4.2, false);
    m.at(lock, () => {
      // Run just after the movement task, including the last frame.
      m.during(0.54, () => {
        if (distance(e, pool) > r) return;
        burst(m, e, 4.2, FIRE, 'meltWax');
        stagger(m, 3.45);
        return false;
      });
    });
  });
  m.end(aim + lock + 0.97, 0.64);
}

function irons(m) {
  const { e } = m;
  m.wind('irons', 1.1, 1.5);
  cross(m, m.yaw, 4.5, 1.1);
  m.at(1.3, () => {
    e.face = direction(e, m.p);
    m.wind('irons', 1, 1.45);
    cross(m, m.yaw + PI / 2, 4.5, 1, 1, point(m.p));
  });
  m.end(2.8, 0.67);
}

function press(m) {
  const q = offset(m.e, m.yaw, 3.3);
  m.wind('waxPress', 1.73, 2.38, 'slam');
  m.pulse(q, m.two ? 6.8 : 5.9, 1.73, 1.3, () => {
    burst(m, q, 6.8, FIRE);
    m.g.shake(0.54);
  });
  m.end(2.38, 0.62);
}

export const bailiff = duel({
  start(g, e) {
    const ward = e.ward;
    e.ward = (mult, o) => ward(mult, o) * (e.vuln > 0 ? 1 : 0.54);
  },
  status: e => e.vuln > 0 ? 'Exposed' : 'Wax armour',
  turns: [[tax, press, irons], [tax, irons, press, tax, press]],
});

// Catching a flame cancels the whole-room hit. In the second phase the
// second flame only appears when the first is safe, with its own clock.
function lastLight(m, state) {
  const { e, g } = m;
  function rescue(n) {
    const q = state.flame = sidestep(m.B, m.p, e, 6.3, 2.3, n ? -state.side : state.side);
    state.focus = q;
    const delay = m.two ? 2.24 : 2.68;
    e.notice = m.two ? 'Catch flame ' + (n + 1) + '/2' : 'Catch the flame';
    m.wind('lastLight', delay, delay + 0.61, 'slam');
    const danger = room(m, delay);
    const cradle = token(m, 'lampCradle', q, 1.48, delay);
    wickLight(m, q, 0.92, delay);
    e.next = (delay + 1.37) * m.q;
    m.offering(q, delay, () => {
      g.fx.kill(danger);
      if (cradle) g.fx.kill(cradle);
      burst(m, q, 3.8, GOLD);
      if (m.two && !n) return rescue(1);
      stagger(m, 2.74);
    }, () => {
      state.focus = null;
      e.notice = '';
      m.strike();
      burst(m, q, 4.6, FIRE, 'ironCap');
      g.fx.blast(e.x, e.z, m.B.r, 0x36190d, FIRE);
      m.impact(() => true, 1.3, 'lastLight');
      if (m.live()) m.end(0.65, 0.72);
    }, 2.1);
  }
  rescue(0);
}

function hood(m) {
  const { e, target } = m;
  const t = 1.18;
  m.wind('hood', t, 1.8, 'slam');
  token(m, 'lampHood', target, 0.78, t + 0.18, (group, body, u) => {
    group.rotation.y = e.face;
    group.position.y = 3.4 * (1 - ease(Math.min(1, u * (t + 0.18) / t)));
  });
  m.pulse(target, 3.85, t, 1.06, () => sound(m, 'ironCap', target));
  if (m.two) m.at(1.52, () => {
    m.wind('hood', 1, 1.52, 'slam');
    const q = point(m.p);
    m.pulse(q, 3.85, 1, 1.06, () => sound(m, 'ironCap', q));
  });
  m.end(m.two ? 3.1 : 1.86, 0.56);
}

function shears(m) {
  m.wind('shears', 1.14, 1.77);
  for (const sign of [-1, 1]) cross(m, m.yaw + sign * 0.68, 3.33, 1.14);
  m.end(1.82, 0.62);
}

export const snuffer = duel({ turns: [[lastLight, hood, shears], [hood, lastLight, shears, lastLight]] });

// The Uncounted Soul has a strong outside guard. The bright pool is an
// opportunity to attack, then becomes the exact danger disc.
function borrowed(m, state) {
  const { e, g } = m;
  const q = state.pool = lightPool(m.B, m.p, e, state.side);
  const hold = (m.two ? 3.6 : 4.1) + Math.max(0, distance(q, m.p) - 9) / 6, r = 3.18;
  state.focus = q;
  m.cue('light', hold, 'blow', false);
  sign(m, q, r, hold);
  token(m, 'lampLantern', q, 1.1, hold);
  wickLight(m, q, 0.36, hold);
  e.defend = () => distance(m.p, q) <= r ? 1.72 : 0.22;
  sound(m, 'paperGale', q);
  m.during(hold, u => {
    if (u === 1) return;
    e.notice = distance(m.p, q) <= r ? 'Strike now' : 'Fight in light';
  });
  m.at(hold, () => {
    e.defend = null;
    e.notice = 'Leave the light';
    m.wind('blackout', 1.58, 2.3, 'slam');
    m.pulse(q, r, 1.58, 1.35, () => {
      e.notice = '';
      state.focus = null;
      g.fx.blast(q.x, q.z, r, 0x200d42, BLUE);
      burst(m, q, r, BLUE, 'paperGale');
    });
  });
  m.end(hold + 2.33, 0.72);
}

function paperCut(m) {
  const end = toRim(m.B, m.origin, m.yaw, m.e.r + 0.5);
  m.wind('paperCut', 1.04, 1.88, 'charge');
  m.rush(end, 1.04, 3.66, false);
  m.end(2.05, 0.62);
}

function shroud(m) {
  const key = m.target;
  m.wind('shroud', 1.17, 1.86);
  m.mark('circle', key.x, key.z, { r: 10.8, inner: 3.3, dur: 1.17 });
  m.at(1.17, () => {
    m.strike();
    burst(m, key, 10.8, BLUE);
    sfx('swing', 0.6);
    m.impact((x, z) => {
      const d = Math.hypot(x - key.x, z - key.z);
      return d >= 3.3 && d <= 10.8;
    }, 1, 'shroud');
  });
  if (m.two) m.at(1.34, () => {
    m.wind('shroudCore', 1.03, 1.44);
    m.pulse(key, 3.3, 1.03, 1);
  });
  m.end(m.two ? 2.85 : 1.9, 0.58);
}

export const uncounted = duel({ turns: [[borrowed, paperCut, shroud], [borrowed, shroud, paperCut, shroud]] });
