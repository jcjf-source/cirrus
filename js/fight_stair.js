// Four ways to break a performance. The player can interrupt it, aim it
// back at the bell, take cover from it or let the answer fall silent.
import { between, direction, distance, offset, point } from './court_moves.js';
import { ease, GOLD } from './court_stage.js';
import { duel, sign, room, stagger, sound, token, track, cross, burst, BLUE, VIOLET } from './night_duels.js';
import { bellSetup, panes, hear, inCourt } from './night_duel_rules.js';

const { PI } = Math;

function downbeat(m, state) {
  const { e, g } = m;
  // Allow a full sword combination and the walk back from a distant rim.
  const delay = (m.two ? 2.86 : 3.24) + Math.max(0, distance(e, m.p) - 7) / 6;
  m.wind('downbeat', delay, delay + 0.77);
  room(m, delay);
  sign(m, e, 3.8, delay, GOLD);
  const stand = inCourt(m.B, offset(e, m.yaw + PI / 2, 3.4), 1.2);
  token(m, 'stairBeat', stand, 0.86, delay, (group, body, t) => {
    body.getObjectByName('needle').rotation.z = 0.36 * Math.cos(t * PI * 3);
  });
  state.focus = point(e);
  state.interrupt = () => {
    burst(m, e, 5, GOLD, 'batonSnap');
    stagger(m, 3.2);
  };
  e.notice = g.quiver ? 'Land third shot' : 'Land third swing';
  for (let i = 0; i < 3; i++) m.at(delay * i / 3, () => {
    g.num(e, String(3 - i), 'crit');
    g.fx.ring(e.x, e.z, 3.8, GOLD, 0.6);
  });
  m.at(delay, () => {
    state.interrupt = state.focus = null;
    e.notice = '';
    m.strike();
    burst(m, e, m.B.r, BLUE, 'batonSnap');
    g.fx.blast(e.x, e.z, m.B.r, 0x292147, BLUE);
    g.shake(0.48);
    m.impact(() => true, 1.22, 'downbeat');
  });
  m.end(delay + 0.78, 0.62);
}

function baton(m) {
  const { e } = m;
  const swing = dir => {
    const yaw = e.face = direction(e, m.p);
    m.wind('baton', 0.98, 1.46);
    m.fan(e, yaw, 7.5, 1.33, 0.98, () => sound(m, 'batonSnap', e, 0.64), dir);
  };
  swing(1);
  if (m.two) m.at(1.24, () => swing(-1));
  m.end(m.two ? 2.84 : 1.56, 0.55);
}

function staves(m) {
  const axis = m.yaw + PI / 2;
  m.wind('staves', 1.23, 1.74);
  for (const n of [-2, -1, 0, 1, 2]) cross(m, m.yaw, 3.45, 1.23, 1, offset(m.target, axis, n * 6.6));
  if (m.two) m.at(1.46, () => {
    m.wind('staves', 1.09, 1.55);
    for (const n of [-1, 0, 1]) cross(m, axis, 3.45, 1.09, 1, offset(m.p, m.yaw, n * 6.6));
  });
  m.end(m.two ? 3.16 : 1.82, 0.7);
}

export const precentor = duel({
  start(g, e) {
    const ward = e.ward;
    e.ward = (mult, hit) => {
      if (hit.sw > 1.5 && !hit.dot && !hit.proc) e.duel?.interrupt?.();
      return ward(mult, hit);
    };
  },
  turns: [[downbeat, staves, baton], [baton, downbeat, staves, downbeat]],
});

// The projectile is aimed at the player. Only the part of the line up
// to the bell can deal damage when the shot has been lined up correctly.
function returnStroke(m, state) {
  const { e, g } = m;
  const setup = bellSetup(m.B, m.p, e, state.side);
  if (!setup) return hammer(m);
  const { source, behind } = setup;
  const adjust = (m.two ? 2.28 : 2.62) + Math.max(0, distance(behind, m.p) - 8) / 6;
  const delay = 1.12, width = 3.66;
  Object.assign(state, { source, behind, focus: source });
  m.cue('aimBell', adjust, 'slam', true);
  track(m, source, adjust, 1.15);
  sign(m, behind, 1.93, adjust, GOLD);
  token(m, 'stairTongue', source, 1.36, adjust + delay, (group, body, t) => {
    const u = ease(Math.min(1, Math.max(0, 1 - (1 - t) * (adjust + delay) / 0.34)));
    const dest = state.stop || m.p;
    group.rotation.y = direction(source, dest) - PI / 2;
    group.position.set(source.x + u * (dest.x - source.x), 1.35 + 0.6 * Math.sin(u * PI), source.z + u * (dest.z - source.z));
  });
  e.notice = 'Get behind bell';
  m.during(adjust, () => {
    e.face = direction(e, source);
    e.notice = between(e, source, m.p, e.r + 0.48) ? 'Hold still' : 'Get behind bell';
  });
  m.at(adjust, () => {
    const blocked = between(e, source, m.p, e.r + 0.48);
    const stop = state.stop = blocked ? point(e) : offset(source, direction(source, m.p), m.B.r * 2);
    m.wind('bellTongue', delay, delay + 0.73, 'slam');
    e.notice = blocked ? 'Bell in the way' : 'Leave the lane';
    m.line(source, stop, width, delay, 1.17, () => {
      e.notice = '';
      state.focus = null;
      burst(m, blocked ? e : m.target, 5, GOLD, 'clapperHit');
      g.shake(0.41);
      if (blocked) stagger(m, 3.42);
    });
  });
  m.end(adjust + delay + 0.76, 0.61);
}

function hammer(m) {
  const q = m.target;
  m.wind('toll', 1.85, 2.66, 'slam');
  m.pulse(q, m.two ? 7.1 : 6.3, 1.85, 1.28, () => {
    burst(m, q, 6.3, GOLD, 'clapperHit');
    m.g.shake(0.61);
  });
  m.end(2.7, 0.7);
}

function peal(m) {
  const q = m.origin;
  m.wind('peal', 1.16, 1.72);
  m.pulse(q, 5, 1.16, 1.02);
  m.at(1.26, () => {
    const r = m.two ? 14 : 11;
    m.wind('afterPeal', 1.24, 1.73);
    m.mark('circle', q.x, q.z, { inner: 5, r, dur: 1.24 });
    m.at(1.24, () => {
      m.strike();
      burst(m, q, r, BLUE, 'clapperHit');
      m.impact((x, z) => {
        const d = Math.hypot(x - q.x, z - q.z);
        return d >= 5 && d <= r;
      }, 1, 'afterPeal');
    });
  });
  m.end(3.15, 0.51);
}

export const clapper = duel({ turns: [[returnStroke, hammer, peal], [hammer, returnStroke, peal, returnStroke]] });

// The floor colour stays readable even if projected shadows are disabled
// or the painted pane has not arrived. Only the real pane casts a shadow.
function shatter(m, state) {
  const { g, e } = m;
  const [q, ...echoes] = panes(m.B, m.p, e, state.side);
  state.focus = state.shade = q;
  state.echoes = echoes;
  const r = 2.84, delay = m.two ? 2.37 : 2.86;
  m.wind('shatter', delay, delay + 0.72);
  e.notice = 'Find the shadow';
  room(m, delay);
  for (const spot of [q, ...echoes]) {
    const safe = spot === q;
    const at = offset(spot, PI, 1.95);
    token(m, 'stairMirror', at, 1.19, delay, (group, body, t) => {
      if (!safe && !t) body.traverse(o => { o.castShadow = false; });
      body.getObjectByName('pane').rotation.y = 0.45 * Math.sin(t * 2 * PI);
    });
    if (safe) sign(m, spot, r, delay, 0x442088);
    else m.mark('circle', spot.x, spot.z, { r, c: BLUE, a: 0.48, dur: delay });
  }
  m.at(delay, () => {
    e.notice = '';
    state.focus = null;
    m.strike();
    sound(m, 'paneBreak', q);
    for (const spot of [q, ...echoes]) {
      g.fx.shards(spot.x, 1.3, spot.z, 16, [BLUE, VIOLET, 0xf6eaff], 7);
      burst(m, spot, r, BLUE);
    }
    if (distance(q, m.p) <= r) stagger(m, 2.76);
    else m.impact(() => true, 1.3, 'shatter');
  });
  m.end(delay + 0.76, 0.66);
}

function shards(m) {
  m.wind('glassFan', 1.03, 1.55);
  m.at(1.03, () => m.volley(m.e, m.two ? 10 : 7, m.yaw, 2.64, 8.2));
  if (m.two) m.at(1.48, () => m.volley(m.e, 7, m.yaw, 2.6, 7.8));
  m.end(m.two ? 2.08 : 1.61, 0.62);
}

function facets(m) {
  const a = m.yaw + 0.57;
  m.wind('facets', 1.13, 1.75);
  cross(m, a, 4.2, 1.13);
  m.at(1.24, () => {
    m.wind('facets', 1, 1.53);
    cross(m, a - PI / 2, 4.2, 1, 1, point(m.p));
  });
  m.end(2.94, 0.65);
}

export const soloist = duel({ turns: [[shatter, shards, facets], [facets, shatter, shards, shatter]] });

// Count deliberate actions only. Effects, retaliation, damage over time,
// movement, rolls and the swing already in flight cost no extra replies.
function listen(m, state) {
  const { p, e } = m;
  const wait = m.two ? 2.92 : 2.68;
  const spacing = 0.41, lead = 1.09;
  state.count = 0;
  state.action = p.act;
  state.nextWhirl = 0.65;
  e.notice = 'Hold your attack';
  m.cue('listen', wait, 'blow', true);
  e.next = (wait + 6 * spacing + lead + 1) * m.q;
  m.mark('circle', e.x, e.z, { r: 4.2, c: BLUE, dur: wait, solid: 1 });
  m.during(wait, u => {
    const n = hear(state, p.act, u * wait);
    if (n) e.notice = n === 1 ? '1 reply' : n + ' replies';
  });
  m.at(wait, () => {
    const n = state.count;
    if (!n) {
      burst(m, e, 3.7, BLUE, 'shutterStop');
      return stagger(m, 2.89);
    }
    const end = (n - 1) * spacing + lead + 0.62;
    m.wind('reply', lead, end);
    const answer = i => {
      const q = point(p);
      e.notice = 'Reply ' + (i + 1) + '/' + n;
      m.pulse(q, m.two ? 3.14 : 2.81, lead, 0.94, () => {
        if (!i || i === n - 1) sound(m, 'shutterStop', q, 0.8);
      });
    };
    answer(0);
    for (let i = 1; i < n; i++) m.at(i * spacing, () => answer(i));
    m.end(end, 0.59);
  });
}

function shutters(m, state) {
  const axis = m.yaw + PI / 2;
  const width = 2 * m.B.r;
  const aisle = inCourt(m.B, offset(m.target, axis, state.side * 4.2), 2.4);
  m.wind('shutters', 2, 2.76, 'slam');
  // The two sides slam shut, leaving a single, visible central aisle.
  for (const side of [-1, 1]) {
    const centre = offset(aisle, axis, side * (width / 2 + 2.28));
    cross(m, m.yaw, width, 2, 1.29, centre);
  }
  m.at(2, () => {
    burst(m, m.e, 4.3, BLUE, 'shutterStop');
    m.g.shake(0.51);
  });
  m.end(2.8, 0.61);
}

function hush(m) {
  m.wind('hush', 1.17, 1.86);
  m.fan(m.e, m.yaw, 8.4, 1.72, 1.17);
  if (m.two) m.at(1.37, () => {
    const q = point(m.p);
    m.wind('quiet', 1.03, 1.67);
    m.pulse(q, 3.93, 1.03);
  });
  m.end(m.two ? 3.12 : 1.92, 0.68);
}

export const rest = duel({ turns: [[listen, hush, shutters], [shutters, hush, listen, hush, listen]] });
