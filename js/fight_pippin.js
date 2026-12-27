// Pippin lives in the seed. The split husk is only vulnerable when somebody
// has caught him. The same world point drives his seed bone and every bounce.
import { T, clamp, lerp } from './gfx.js';
import { sfx } from './audio.js';
import { direction, distance, point } from './court_moves.js';
import { ease, GOLD } from './court_stage.js';
import { PETAL } from './fx.js';
import { EARTH } from './fxblows.js';
import { land } from './ruler_fx.js';
import { seedRoute } from './court_rules.js';

const CATCH = 2;
const palm = new T.Vector3();

// The rig provides the jump arc. Move the feet along the floor only while
// airborne and keep body collision from sliding a player out of the mark.
function leap(m, high) {
  const { e, g, origin } = m;
  const hit = high ? 1.22 : 0.86, end = hit + (high ? 0.72 : 0.42);
  const to = g.world.clampPos(point(m.p), e.r);
  m.wind(high ? 'slam' : 'hop', hit, end, 'slam');
  m.during(hit, (u) => {
    if (u < 0.34) return;
    e.airborne = true;
    const k = ease((u - 0.34) / 0.66);
    e.x = lerp(origin.x, to.x, k);
    e.z = lerp(origin.z, to.z, k);
  });
  m.pulse(to, high ? 4.2 : 2.8, hit, high ? 1.2 : 1, () => {
    e.airborne = false;
    if (high) g.shake(0.6);
    sfx('land');
  });
  m.end(end, 0.5);
}

function prayer(m) {
  const { e, g } = m;
  m.wind('pray', 1.16, 1.8);
  m.mark('cone', e.x, e.z, { yaw: m.yaw, r: 10, half: 0.86, dur: 1.16 });
  m.at(1.16, () => {
    e.m.hands[4].getWorldPosition(palm);
    g.fx.sparks(palm.x, palm.y, palm.z, 24, [GOLD, 0xffdfe6], 8);
    g.fx.arc(e.x, 0.25, e.z, m.yaw, 10, 1.75, 1, 0x3a1024, 0xffb9c8, { dur: 0.42, inner: 0.08 });
    g.fx.gust(e.x, e.z, m.yaw, 10, 1.72, 0x7a2f48, 0xffdccb, { layers: 3, inner: 0.3, dur: 0.6 });
    for (const [r, h] of [[4, 1.3], [7, 1.7], [9.4, 1.4]]) m.at(1.16 + r * 0.012, () => g.fx.rise(e, m.yaw, r, 0.8, h, 0x5e3a22, 0xffb9c8, 2, 1, 0.42, 0.7));
    g.fx.strew(PETAL, 44, (k) => {
      const a = m.yaw + (k - 0.5) * 1.7;
      return [e.x + Math.sin(a) * 2.6, e.z + Math.cos(a) * 2.6, Math.sin(a), Math.cos(a)];
    }, 1.2, [0xff9fb8, 0xffd3df, 0xe8638b], 2, { push: 19, g: 1.4, drag: 1.7 });
    m.volley(e, m.two ? 8 : 6, m.yaw, 1.72, 8);
  });
  m.end(1.8);
}
function scatter(m) {
  m.wind('scatter', 1.02, 1.82);
  // he shakes, and the bed he grew in comes up round him
  m.at(1.02, () => {
    const { g, e } = m;
    m.volley(e, 12);
    g.fx.blast(e.x, e.z, 4.6, 0x3a2010, 0xffd9a0);
    g.fx.crest(e.x, e.z, 1.8, 4.2, 2.1, 0x4a2a16, 0xffdca0, { of: 2, dur: 0.5, lean: 0.7 });
    g.fx.heave(e.x, e.z, 3.2, 8, EARTH);
    g.fx.scatter(PETAL, e.x, 2.4, e.z, 20, [0xff9fb8, 0x9fbf66, 0xe8638b], 8, { r: 1.2, g: 2 });
  });
  if (m.two) m.at(1.49, () => m.volley(m.e, 12, m.yaw + Math.PI / 12));
  m.end(1.82);
}

function regrow(m, fresh) {
  const { e, g } = m, duration = 1.6;
  e.immune = true;
  e.notice = fresh ? 'New roots' : 'Regrowing';
  m.cue('regrow', duration);
  if (fresh) {
    // The old shell is underground before the new one takes its place.
    e.x = e.m.seedAt.x;
    e.z = e.m.seedAt.z;
    m.during(duration * 0.54, (u) => { e.buried = 1 - ease(u); });
  }
  m.at(duration * 0.42, () => {
    e.m.seedAt = null; // the rig has returned the seed to its socket
    if (!fresh) return;
    const before = e.hp;
    e.hp = Math.min(e.max, before + e.max * 0.04);
    if (e.hp > before) g.num(e, '+' + Math.round(e.hp - before), 'heal');
    land(g, e, e.x, e.z, 3.4);
  });
  m.at(duration * 0.6, () => {
    e.immune = false;
    e.airborne = false;
  });
  m.end(duration, 0.45);
}

// The rig reads seedAt during updateFoes. Turn callbacks run afterwards,
// so compute the position before posing the seed and resolve contact after.
function moveSeed(m, seconds, place, finish) {
  const { e, g } = m, start = g.time, duration = seconds * m.q;
  e.placeSeed = () => place(clamp((g.time - start) / duration, 0, 1));
  m.at(seconds, () => {
    e.placeSeed = null;
    place(1);
    finish();
  });
}

function caught(m) {
  const { e, g, p } = m, open = 3.6;
  e.immune = false;
  e.notice = 'Strike the husk';
  m.cue('grounded', open);
  m.exposed(open * m.q);
  g.fx.ring(p.x, p.z, CATCH, GOLD);
  sfx('ready');
  const start = e.m.seedAt.clone();
  moveSeed(m, open, (u) => {
    const k = ease(Math.min(1, u * 12));
    e.m.seedAt.set(lerp(start.x, p.x, k), lerp(start.y, 2.9 + 0.08 * Math.sin(g.time * 6), k), lerp(start.z, p.z, k));
  }, () => regrow(m, false));
}

function bounce(m, i) {
  const { e, p, g } = m, path = e.bounces, to = path[i];
  const seed = e.m.seedAt, from = seed.clone(), height = e.m.seedR * e.size;
  const duration = i ? 1.04 : 1.48;
  e.landing = to;
  e.notice = 'Catch ' + (i + 1) + ' / ' + path.length;
  // a gold seal that tightens as it comes down: stand here
  const mark = m.mark('circle', to.x, to.z, { r: CATCH, dur: duration, c: GOLD });
  const seal = g.fx.seal(to.x, to.z, CATCH * 0.94, mark.dur, GOLD);
  seal.elapsed = mark.elapsed;
  e.marks.push(seal);
  moveSeed(m, duration, (u) => {
    seed.set(lerp(from.x, to.x, u), lerp(from.y, height, u) + 4 * u * (1 - u) * (i ? 2.9 : 3.6), lerp(from.z, to.z, u));
  }, () => {
    e.landing = null;
    g.fx.sparks(to.x, 0.45, to.z, 12, [GOLD, 0xffeed8], 6);
    g.fx.blast(to.x, to.z, 2.2, 0x5a3a20, 0xffe2a0, 0.45);
    g.fx.heave(to.x, to.z, 1.7, 5, EARTH);
    // The visible seed squashes on landing. Test its unsquashed world point.
    if (!p.dead && distance(p, seed) <= CATCH) return caught(m);
    sfx('land', 0.65, g.pan(to.x));
    if (i + 1 < path.length) {
      // The missed bounce scatters thorns away from the next landing.
      m.volley(to, m.two ? 7 : 5, direction(to, path[i + 1]) + Math.PI, Math.PI * 1.44, 6);
      return bounce(m, i + 1);
    }
    e.notice = 'Seed planted';
    e.airborne = true;
    m.during(0.65, (v) => {
      e.buried = ease(v);
      if (v === 1) regrow(m, true);
    });
  });
}

function split(m) {
  const { e, g } = m;
  e.notice = 'Watch the seed';
  m.wind('split', 1.12, 1.82);
  m.pulse(e, 3.2, 1.12, 1, () => {
    e.immune = true;
    g.fx.sparks(e.x, 2, e.z, 24, [GOLD, 0xffdfe6], 8);
    e.m.seedAt = e.m.seed.getWorldPosition(new T.Vector3());
    e.bounces = seedRoute(e.B, e, m.target, m.two, e.side);
    e.side *= -1;
    bounce(m, 0);
  });
  m.at(1.82, () => m.cue('empty', 1.1));
  // The catch or the last missed bounce schedules the end of this turn.
  e.next = Infinity;
}

export const pippin = {
  intro: 1.55, death: 1.95, stationary: true,
  start(g, e) {
    e.side = 1;
    e.d.zoom = 1.22;
    e.m.tall = 1.45;
    e.r = 1.72;
  },
  status: () => 'In the husk',
  focus: (e) => e.landing,
  turn(m, n) {
    const moves = m.two ? [scatter, split, prayer, leap, scatter, split] : [leap, prayer, split, scatter];
    const move = moves[n % moves.length];
    if (move === leap) return leap(m, m.two || n > 0);
    if (m.two && move === prayer) {
      m.cue('laugh', 0.72);
      m.at(0.72, () => { m.yaw = m.e.face = direction(m.e, m.p); prayer(m); });
      m.e.next = Infinity; // the prayer schedules its own recovery
    } else move(m);
  },
  outro(g, e) {
    e.placeSeed = e.landing = e.m.seedAt = null;
    e.buried = 0;
  },
  animate(e, { move, progress: u }) {
    e.placeSeed?.();
    // Pull back during the crouch so the high jump clears the nameplate.
    const lift = move === 'slam' ? ease(clamp(u / 0.2, 0, 1)) * (1 - ease(clamp((u - 0.48) / 0.45, 0, 1))) : 0;
    const split = move === 'split' || move === 'empty';
    e.d.zoom = 1.22 + 0.32 * lift + (split ? 0.24 : 0);
    e.m.tall = 1.45 + lift;
    if (e.buried) e.m.root.position.y -= e.m.h * e.size * 1.25 * e.buried;
  },
};
