// A ruler's signature move alternates with a short attack from its borrowed weapon.
// Keep all arena coordinates relative to B. Only a turn owns its delayed attacks.
import { distance, direction, offset, point, between } from './court_moves.js';
import { gather } from './flock.js';
import { guarding, guardCount } from './shelf.js';

const { PI, sin, cos } = Math;
const right = PI / 2;
const gap = (m) => Math.max(-2, Math.min(2, Math.round((m.p.x - m.B.x) / 5)));
const closeTo = (m, radius = 6) => offset(m.B, direction(m.B, m.p), radius);
function rain(m, points, r, beat) {
  points.forEach((q, i) => m.at(i * beat, () => m.pulse(q, r, 0.88, 0.85)));
  m.end(1 + points.length * beat);
}
function circle(m, r, n, step = 0, centre = m.B) {
  return Array.from({ length: n }, (_, i) => offset(centre, step + i * 2 * PI / n, r));
}
function sweep(m, n, step, size = 3, speed = 0.25, delay = 0) {
  const start = direction(m.B, m.p) - (n - 1) * step / 2;
  for (let i = 0; i < n; i++) m.at(delay + i * speed, () => {
    const a = start + step * i;
    m.line(offset(m.B, a, -16), offset(m.B, a, 16), size, 0.97);
  });
  m.end(delay + 1.1 + n * speed);
}
function shield(m, kind, count, r, factor = 0.25) {
  const standing = m.guards(kind, count, r);
  m.e.defend = () => standing() ? factor : 1;
  return standing;
}
function intercept(m, miss, at = closeTo(m), delay = 1.9) {
  m.offering(at, delay, () => m.exposed(), miss);
  m.end(delay + 1.5);
}
function bait(m, start, end, width) {
  m.line(start, end, width, 1.35, 1.2, () => {
    if (between(m.e, start, end, width / 2 + m.e.r)) m.exposed(2.6);
  });
  m.end(1.6, 1.4);
}
function lure(m, r, duration) {
  const target = point(m.p);
  m.mark('circle', target.x, target.z, { r, c: 0xc4823c, dur: duration, solid: 1, a: 0.65 });
  m.e.defend = () => distance(m.e, target) < r ? 1.65 : 0.22;
  m.e.fix = false;
  m.at(duration, () => { m.e.defend = null; });
}
function seeds(m, n, hp) {
  for (const q of circle(m, 6, n, m.yaw)) {
    m.offering(q, 2.8, () => m.exposed(1), () => {
      m.e.hp = Math.min(m.e.max, m.e.hp + m.e.max * hp);
      m.volley(q, 9, m.yaw, PI * 2, 6);
    });
  }
  m.end(3.2);
}
function chase(m, start, end, n) {
  rain(m, Array.from({ length: n }, (_, i) => ({
    x: start.x + (end.x - start.x) * i / (n - 1),
    z: start.z + (end.z - start.z) * i / (n - 1),
  })), 2.5, 0.28);
}

export const patterns = {
  // The Halcyon Shelf
  pascal(m) {
    m.e.defend = () => 0.48;
    // Project along the actual aim ray. Clamping a distant point to the
    // circle would pull off-centre charges sideways, away from their warning.
    const dx = m.e.x - m.B.x, dz = m.e.z - m.B.z, r = m.B.r - m.e.r - 0.2;
    const along = dx * sin(m.yaw) + dz * cos(m.yaw);
    const len = Math.sqrt(Math.max(0, along ** 2 + r ** 2 - dx ** 2 - dz ** 2)) - along;
    m.rush(offset(m.e, m.yaw, Math.max(0.1, len)), 1.25, 4.4);
    if (m.two) m.at(1.88, () => {
      if (m.e.vuln <= 0) m.volley(m.e, 11, m.yaw, PI, 6);
    });
    m.end(2.9, 1.2);
  },
  doves(m) {
    // Only restore the flock once per phase. A scattered bird has to fly
    // back into formation before it protects the crowned ninth again.
    const { e, g } = m;
    if (e.called !== e.phase) {
      e.called = e.phase;
      m.guards('wisp', 8, 4.2, e);
      gather(g, e, g.foes.filter((f) => f.pack === 'boss' && f.kind === 'wisp' && !f.dead));
      e.defend = () => 1 - 0.1 * guardCount(e);
    }
    for (const f of e.flock) {
      if (f.dead) continue;
      const mark = m.mark('circle', f.x, f.z, { r: 1, dur: 1.22, track(q) {
        if (f.dead) g.fx.kill(mark);
        else q.position.set(f.x, 0.06, f.z);
      } });
      m.at(1.22, () => {
        if (guarding(f, e)) m.volley(f, m.two ? 3 : 1, direction(f, m.p), 0.55, 5);
      });
    }
    m.at(1.55, () => m.volley(m.e, 9, direction(m.e, m.p), PI, 8));
    m.end(2);
  },
  parasol(m) {
    m.shelter(closeTo(m, 7), m.two ? 3.2 : 4.4, 1.95, true, 5);
    m.end(3.2);
  },
  guest(m) {
    // Three recorded actions. A roll leaves a line, a cast a blast, a swing a fan.
    const actions = m.e.actions.length ? m.e.actions.slice(-3) : m.e.path.slice(-3);
    actions.forEach((q, i) => m.at(0.78 * i, () => {
      if (q.id === 'dodge' || q.id === 'leap') m.line(q, offset(q, q.face, 9), 3, 0.8);
      else if (q.id === 'attack') {
        m.mark('cone', q.x, q.z, { r: 5.5, half: PI * 0.4, yaw: q.face, dur: 0.68 });
        m.at(0.68, () => m.volley(q, 5, q.face, PI * 0.8, 6));
      } else m.pulse(q, 3.3, 0.85);
    }));
    m.end(2.85);
  },

  // The Painted Orchards
  widow(m) {
    const alive = shield(m, 'weaver', 2, 7);
    m.at(1.15, () => {
      if (!alive()) return m.exposed();
      for (const f of m.g.foes) if (!f.dead && f.pack === 'boss' && f !== m.e) m.line(f, m.target, 3.5, 1.05);
    });
    m.end(2.45);
  },
  pippin(m) {
    const q = closeTo(m, 7);
    m.pulse(m.target, 2.8, 0.85);
    m.at(0.9, () => m.offering(q, 2, () => m.exposed(), () => {
      m.e.hp = Math.min(m.e.max, m.e.hp + m.e.max * 0.04);
      m.guards('hart', m.two ? 2 : 1);
    }));
    m.end(3.2);
  },
  gleaner(m) { seeds(m, m.two ? 3 : 2, 0); },
  banquet(m) {
    const q = { x: m.B.x, z: m.p.z };
    for (let i = 0; i < (m.two ? 3 : 2); i++) m.at(i * 0.8, () => {
      const row = { x: q.x, z: i ? m.p.z : q.z };
      m.line(offset(row, right, -16), offset(row, right, 16), 5.75, 1.05, 1.2);
    });
    m.end(3.1);
  },

  // The Thousand Lamps
  wick(m) { rain(m, m.e.path.slice(m.two ? -8 : -5), 2.8, 0.22); },
  bailiff(m) {
    lure(m, 4.2, 3.6);
    m.pulse(m.target, 3.7, 1.15);
    m.end(3.85);
  },
  snuffer(m) {
    const q = closeTo(m, 5);
    m.offering(q, 1.7, () => {
      m.exposed();
      m.offering(m.B, 1.5, () => m.exposed(2.7), () => m.pulse(m.p, 3));
    }, () => m.pulse(m.p, 5, 1.15));
    m.end(4.45);
  },
  uncounted(m) {
    const q = offset(m.e, m.yaw, 2.5);
    m.mark('circle', q.x, q.z, { r: 3.7, dur: 3.4, c: 0xffcf65, solid: 1 });
    m.e.defend = () => distance(q, m.p) < 3.7 ? 1.6 : 0.2;
    m.at(1.7, () => m.pulse(q, 2.4, 1.35));
    m.at(3.4, () => { m.e.defend = null; });
    m.end(3.55);
  },

  // The Choir Stair
  precentor(m) {
    const before = m.e.hp;
    m.mark('circle', m.e.x, m.e.z, { r: 4, dur: 1.8, c: 0xffc859 });
    m.at(1.8, () => {
      if (before - m.e.hp > 0.025 * m.e.max) return m.exposed(2.5);
      m.guards('choir', 3);
      m.volley(m.e, 12);
    });
    m.end(2.35);
  },
  clapper(m) {
    const source = offset(m.B, direction(m.B, m.e), -13);
    bait(m, source, offset(source, direction(source, m.target), 30), 4);
  },
  soloist(m) {
    const q = closeTo(m, 6);
    m.shelter(q, 3.25, 2.1);
    for (const a of [2.1, -2.1]) {
      const f = offset(m.B, direction(m.B, q) + a, 6);
      m.mark('circle', f.x, f.z, { r: 3.25, dur: 2.1, c: 0xffc859 });
      m.at(2.15, () => m.volley(f, 5, direction(f, q), 1.2));
    }
    m.end(2.5);
  },
  rest(m) {
    const n = Math.min(8, 1 + m.e.strikes);
    m.e.strikes = 0;
    for (let i = 0; i < n; i++) m.at(i * 0.32, () => m.pulse(m.p, 2.2, 0.86, 0.7));
    m.end(1.2 + 0.32 * n);
  },

  // The Silent Sea
  anchorite(m) {
    const post = offset(m.e, m.yaw, 4);
    m.mark('circle', post.x, post.z, { r: 1.7, c: 0xffcc76, dur: 2 });
    m.at(1.85, () => {
      if (between(post, m.e, m.p, 1.7)) m.exposed(2);
      else m.line(m.e, m.p, 4, 0.85, 1.35);
    });
    m.end(2.95);
  },
  pearls(m) {
    const chain = circle(m, 6, 4, direction(m.B, m.p));
    intercept(m, () => chain.forEach((q, i) => m.at(0.28 * i, () => m.volley(q, 6))), chain[0]);
  },
  undertow(m) {
    const dir = m.e.cycle % 2 ? 1 : -1;
    m.during(2.1, (_, dt) => { m.p.vx += dir * 34 * dt; });
    m.lanes(Math.min(2, Math.max(-2, gap(m) + dir)), 0, 1.8);
    m.end(2.2);
  },
  lighthouse(m) { sweep(m, m.two ? 10 : 7, PI / 8, 2.8, 0.39); },
  vesper(m) {
    const safe = gap(m);
    m.lanes(safe, 0, 1.25);
    m.at(1.4, () => m.lanes(0, right, 1.65));
    if (m.two) m.at(3.1, () => m.lanes(-safe, 0, 2.1));
    m.end(m.two ? 5.4 : 3.3, 1.3);
  },

  // The Court of Hours
  borrower(m) {
    m.e.steal = true;
    m.pulse(m.target, 4.5, 0.9);
    m.at(1.5, () => m.line(m.e, offset(m.e, direction(m.e, m.p), 16), 3, 0.9));
    m.end(2.6);
  },
  twins(m) {
    for (const sign of [-1, 1]) {
      const pivot = offset(m.B, sign * right, 8);
      for (let i = 0; i < 5; i++) m.at(i * 0.4, () =>
        m.line(pivot, offset(pivot, -sign * (0.7 + i * 0.45), 18), 2.6, 0.95));
    }
    m.end(2.9);
  },
  courier(m) {
    const q = m.e.path[0];
    intercept(m, () => { m.pulse(q, 4); m.pulse(m.p, 4, 1.35); }, closeTo(m, 8));
  },
  yesterday(m) {
    const old = m.e.path[0];
    m.rush(old);
    m.at(1.65, () => m.rush(m.target, 0.87));
    m.end(3.25);
  },
  meridian(m) {
    const last = m.e.path.slice(-4);
    for (let i = 0; i < 8; i++) m.at(i * 0.44, () => {
      m.line(m.B, offset(m.B, i * PI / 4, 16), 3.6, 0.95);
      if (i >= 4 && last[i - 4]) m.pulse(last[i - 4], 2.5);
    });
    m.end(4.6);
  },

  // The Ivory Throne
  standard(m) {
    const count = shield(m, 'votary', 3, 7, 0.6);
    m.at(1.9, () => {
      if (count()) m.lanes(3 - count(), 0, 1.75);
      else m.exposed();
    });
    m.end(3.9);
  },
  measure(m) {
    const q = offset(m.e, m.yaw, distance(m.p, m.e));
    m.line(offset(q, m.yaw + right, -14), offset(q, m.yaw + right, 14), 3.5, 0.88);
    m.line(m.e, offset(m.e, m.yaw, 24), 2.6, 1.35, 1.4);
    m.end(1.65);
  },
  juror(m) {
    const q = closeTo(m, 6);
    m.offering(q, 1.75, () => m.pulse(q, 4, 1.2), () => m.lanes(0, right, 1.5), 3);
    m.end(3.6);
  },
  armour(m) {
    const alive = shield(m, 'solarius', 1, 6);
    m.at(2.2, () => {
      if (alive()) m.rush(m.target);
      else m.exposed(2.1);
    });
    m.end(4);
  },

  // The Foundry of Wings
  riveter(m) {
    const rivet = closeTo(m, 4);
    m.mark('circle', rivet.x, rivet.z, { r: 1.4, dur: 2.4, c: 0xffc859 });
    m.at(1.1, () => {
      const hit = point(m.p);
      m.pulse(hit, 3.6, 1.1, 1.2, () => { if (distance(rivet, hit) < 3.6) m.exposed(); });
    });
    m.end(2.55);
  },
  quench(m) {
    const vent = offset(m.B, m.e.cycle % 2 ? right : -right, 5);
    m.pulse(offset(m.B, direction(vent, m.B), 5), 5.5, 1.2);
    intercept(m, () => { m.e.shield = 0.05 * m.e.max; }, vent, 2.4);
  },
  flight(m) {
    m.rush(offset(m.e, m.yaw, 25), 1, 5);
    m.at(1.55, () => m.pulse(m.e, 4, 1));
    m.end(2.75);
  },
  feather(m) {
    const count = 3 + Math.min(15, m.e.strikes);
    m.e.strikes = 0;
    m.at(0.85, () => m.volley(m.e, count, m.yaw, PI, 8, 0.25));
    m.at(1.65, () => m.volley(m.e, count, m.yaw, PI, 8, -0.25));
    m.end(2);
  },
  oria(m) {
    const wings = shield(m, 'seraph', 2, 8, 0.55);
    for (let i = 0; i < 3; i++) m.at(1.3 * i, () => {
      if (!wings()) return m.exposed();
      for (const f of m.g.foes) if (!f.dead && f.pack === 'boss' && f !== m.e) {
        m.line(f, offset(f, direction(f, m.p), 24), 3.2, 1.1);
      }
    });
    m.end(4.1);
  },

  // The Archive of Names
  index(m) {
    for (let i = 0; i < 3; i++) m.at(i * 1.35, () => m.lanes(i - 1, 0, 1.25));
    m.end(4.4);
  },
  binder(m) {
    const alive = shield(m, 'choir', 2, 4);
    m.at(2.4, () => {
      if (alive() === 2) m.e.shield = m.e.max * 0.04;
      else m.exposed(2);
    });
    m.end(3.1);
  },
  errata(m) {
    const q = closeTo(m);
    m.shelter(q, 4);
    m.at(2, () => m.pulse(q, 5, 1.2));
    m.at(3.25, () => m.pulse(q, 6, 1));
    m.end(4.6);
  },
  unwritten(m) {
    lure(m, 3.8, 4.5);
    m.at(1.8, () => m.volley(m.e, 14));
    m.at(2.7, () => m.volley(m.e, 12, right));
    m.end(4.65);
  },
  redactor(m) {
    // Never take away basic attacks or dodge. A page also returns on its own.
    m.e.sealed = ['fissure', 'whirl', 'leap'][m.e.cycle % Math.min(3, m.g.s.lvl + 1)];
    m.g.ui.toast('A skill is sealed. Reach the gold page.');
    m.offering(closeTo(m, 5), 3, () => { m.e.sealed = null; m.exposed(); });
    m.at(1.5, () => m.pulse(m.p, 3.4, 1));
    m.end(3.4);
  },

  // The Winter Basilica
  sexton(m) {
    const steps = circle(m, 4, 6, m.yaw, m.target);
    rain(m, [...steps, m.target], 2.9, 0.33);
  },
  bear(m) {
    m.pulse(offset(m.e, m.yaw, 3), 4.7, 1.45, 1.45, (hit) => {
      if (!hit) m.exposed(2.4);
    });
    m.end(2.8);
  },
  skater(m) {
    m.rush(offset(m.e, m.yaw, 30), 0.88, 3, false);
    m.at(1.53, () => m.rush(offset(m.e, direction(m.e, m.p), 30), 0.88, 3));
    m.end(3.2);
  },
  stranger(m) {
    m.shelter(m.B, Math.max(3, 11 - m.e.cycle), 2.3);
    m.at(2.4, () => m.volley(m.B, 10, m.yaw, 2 * PI, 5));
    m.end(2.8);
  },
  yselle(m) {
    m.lanes(gap(m), 0, 1.25, 0.18);
    m.at(2.6, () => {
      m.guards(m.p.x < m.B.x ? 'hart' : 'sentinel', 2);
      m.pulse(m.p, 3.5, 1);
    });
    m.end(3.9);
  },

  // The Garden of Eclipses
  heliotrope(m) {
    const root = offset(m.B, direction(m.B, m.e), 2);
    m.mark('circle', root.x, root.z, { r: 2, dur: 2.6, c: 0xffc859 });
    m.at(1.2, () => {
      const stop = offset(m.e, direction(m.e, m.p), 30);
      m.line(m.e, stop, 3.3, 1.25, 1, () => {
        if (between(root, m.origin, stop, 2)) m.exposed();
      });
    });
    m.end(2.8);
  },
  grafter(m) {
    const alive = shield(m, 'hart', 2, 5, 0.7);
    m.at(2, () => { if (alive()) m.guards('weaver', alive() + 1); });
    m.at(2.7, () => m.pulse(m.e, 3 + alive(), 1.15));
    m.end(4.2);
  },
  umbel(m) {
    m.shelter(closeTo(m), 4.2, 2, true);
    m.at(2.45, () => m.volley(m.e, 8, direction(m.e, m.p), PI));
    m.end(3.3);
  },
  root(m) { chase(m, offset(m.B, direction(m.B, m.p), 14), m.B, 7); },
  gardeners(m) {
    const a = m.e.cycle % 2 ? 1 : -1;
    m.shelter(offset(m.B, right, 4 * a), 4, 2.25);
    m.at(2.35, () => m.shelter(offset(m.B, right, -4 * a), 4, 1.95, m.two));
    m.end(5.5);
  },

  // The Unsetting
  horizon(m) { m.lanes(m.e.cycle % 2 ? -1 : 1, 0, 1.65, 0.17); m.end(3); },
  herald(m) { seeds(m, 1, 0.055); },
  minute(m) {
    intercept(m, () => {
      for (let i = 0; i < 4; i++) m.at(i * 0.27, () => m.volley(m.e, 9, m.yaw + i * 0.2, PI * 2, 6 + i));
    });
  },
  evening(m) {
    m.shelter(closeTo(m), 3.6, 2.2, false, 6);
    m.at(2.35, () => m.shelter(closeTo(m), 3.6, 1.95, false, -6));
    m.end(4.6);
  },

  // The Beyond
  collector(m) {
    const sockets = shield(m, 'candle', 3, 7, 0.7);
    for (let i = 0; i < 3; i++) m.at(i * 1.2, () => {
      if (!sockets()) return m.exposed();
      m.volley(m.B, sockets() * 4, i, PI * 2, 6, 0.3);
      m.pulse(m.p, 3, 1.1);
    });
    m.end(4.1);
  },
  shipbreaker(m) {
    const ropes = shield(m, 'votary', 2, 8, 0.8);
    for (let i = 0; i < 3; i++) m.at(0.95 * i, () => {
      if (!ropes()) return m.exposed();
      for (const sign of [-1, 1].slice(0, ropes())) {
        const at = offset(m.B, right, sign * 14);
        m.line(at, offset(at, direction(at, m.p), 30), 3, 1.2);
      }
    });
    m.end(3.5);
  },
  below(m) {
    for (const [i, q] of circle(m, 5, 3, direction(m.B, m.p)).entries()) m.at(i * 1.3, () =>
      m.offering(q, 1.65, () => m.exposed(), () => m.pulse(q, 6.5, 0.92)));
    m.end(5.6);
  },
  seat(m) {
    for (const [i, q] of circle(m, 5, 3, direction(m.B, m.p)).entries()) {
      m.at(i * 1.9, () => m.shelter(q, 3.8, 1.85));
    }
    m.end(6);
  },
  cartographer(m) {
    m.lanes(0, PI / 4, 1.8);
    m.lanes(0, -PI / 4, 1.8);
    sweep(m, 5, PI / 6, 3, 0.4, 1.85);
  },
  nightfall(m) {
    const shadow = closeTo(m, 5);
    m.pulse(shadow, 4.6, 1.15);
    m.at(1.25, () => m.shelter(shadow, 3.3, 1.65));
    m.at(3.05, () => m.volley(shadow, 14, 0, PI * 2, 6, 0.3));
    m.at(3.9, () => m.pulse(m.p, 3.5, 1.15));
    m.end(5.5);
  },
};
