import { T } from './gfx.js';
import { sfx } from './audio.js';
import { DUST } from './fx.js';
import { between, direction, distance, offset, point } from './court_moves.js';
import { cue, ease, effect, GOLD } from './court_stage.js';
import { toRim } from './court_rules.js';
import { land, wake } from './ruler_fx.js';

// A flight of three treads across the way he faces: marble, broken along the joints, a gilt nosing on every edge. Made once.
let flight = null;
function stair() {
  if (flight) return flight;
  const P = [], N = [], C = [], I = [],
    marble = [new T.Color(0xf0e6d6), new T.Color(0xd9ccb8), new T.Color(0xe6dac6)], gilt = new T.Color(0xf0b040), dark = new T.Color(0xb59f80);
  const slab = (x, y, z, w, h, d, top, side) => {
    const g = new T.BoxGeometry(w, h, d), o = P.length / 3, n = g.attributes.normal, p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      P.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z);
      N.push(n.getX(i), n.getY(i), n.getZ(i));
      const c = n.getY(i) > 0.5 ? top : side;
      C.push(c.r, c.g, c.b);
    }
    for (const i of g.index.array) I.push(i + o);
    g.dispose();
  };
  for (let i = 0; i < 6; i++) {
    const w = 11 / 6, x = (i - 2.5) * w, jut = 0.1 * Math.sin(i * 2.7);
    for (let k = 0; k < 3; k++) {
      const h = 0.42 + k * 0.26 + jut, z = -0.94 + k * 0.93;
      slab(x, h / 2 - 0.3, z, w - 0.05, h + 0.6, 0.91, marble[(i + k) % 3], dark);
      slab(x, h - 0.02, z - 0.45, w - 0.05, 0.08, 0.07, gilt, gilt);
    }
  }
  flight = new T.BufferGeometry();
  for (const [k, l] of [['position', P], ['normal', N], ['color', C]]) flight.setAttribute(k, new T.Float32BufferAttribute(l, 3));
  flight.setIndex(I);
  flight.userData.keep = 1;
  return flight;
}
let step = null;
const marbled = () => step ??= Object.assign(new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.12, roughness: 0.5 }), { userData: { keep: 1 } });

function stop(m, hit) {
  const { g, e, q } = m;
  land(g, e, e.x, e.z, 4);
  g.shake(0.5);
  if (hit) {
    m.cue('skid', 0.65, 'charge');
    m.end(0.65);
    return;
  }
  // The miss is the player's opening, including the whole fall and recovery.
  e.notice = 'Off balance';
  m.cue('teeter', 0.34, 'charge');
  m.exposed(2.9 * q);
  const rim = point(e);
  m.at(0.34, () => {
    m.cue('fall', 0.36);
    // His feet go over the edge first. Bring his centre back onto the
    // landing with the fall, keeping the chest in reach of melee attacks.
    m.during(0.36, (u) => {
      const p = offset(rim, e.face, -1.6 * ease(u));
      e.x = p.x;
      e.z = p.z;
    });
  });
  m.at(0.7, () => {
    e.notice = 'Exposed';
    m.cue('down', 1.6);
    g.fx.dust(e.x, e.z, 26, 3.5);
    g.shake(0.75);
    sfx('land');
  });
  m.at(2.3, () => { e.notice = 'Rising'; m.cue('rise', 0.6); });
  m.end(2.9, 0.4);
}

function rush(m) {
  const { e, g, B, origin, yaw } = m;
  const end = toRim(B, origin, yaw, e.r + 0.2);
  const width = 4.4, length = distance(origin, end);
  m.cue('brace', 1.25, 'charge', true);
  m.warn(1.25);
  m.mark('line', origin.x, origin.z, { yaw, len: length, w: width, dur: 1.25 });
  e.next = 3 * m.q; // stop() takes over on reaching the rim
  m.at(1.25, () => {
    m.cue('rush', 0.52, 'charge');
    m.strike();
    sfx('heavy');
    let hit = false, touched = false;
    m.during(0.52, (u, dt) => {
      const prev = point(e);
      e.x = origin.x + (end.x - origin.x) * u;
      e.z = origin.z + (end.z - origin.z) * u;
      wake(g, e, yaw, dt, 1.5);
      const bow = offset(e, yaw, e.r + 0.6);
      g.fx.sparks(bow.x, 0.25, bow.z, 2, [GOLD, 0xfff1d6], 12, -Math.sin(yaw), -Math.cos(yaw), 1.4);
      // Test the entire distance travelled this frame, even on slow devices.
      if (!touched) {
        // The shield arrives before Pascal's centre. At high frame rates
        // body separation would otherwise push the player ahead of every hit.
        const shield = offset(origin, yaw, Math.min(length, u * length + e.r + 0.35));
        const inside = (x, z) => between({ x, z }, prev, shield, width / 2);
        touched = inside(g.p.x, g.p.z);
        hit = g.blow(e, inside, e.dmg * 1.2, 'boss', 'brace') || (touched && g.practice?.safe && !(g.p.inv > 0));
      }
      if (hit || u === 1) {
        stop(m, hit);
        return false;
      }
    });
  });
}

// Let every step rise from its own floor marker. The long edge is across
// the shield's aim. The line is the entire damage area, including its ends.
function steps(m) {
  const { g, e, yaw } = m;
  m.wind('steps', 1.05, 1.78, 'charge');
  e.notice = 'Climb the steps';
  for (let i = 0; i < 5; i++) m.at(i * 0.28, () => {
    const pos = offset(e, yaw, 1.5 + i * 2.9), across = yaw + Math.PI / 2;
    m.line(offset(pos, across, -5.5), offset(pos, across, 5.5), 2.9, 1.05, 1, () => {
      const stone = new T.Mesh(stair(), marbled());
      stone.castShadow = stone.receiveShadow = true;
      stone.rotation.y = yaw;
      const lip = offset(pos, yaw, 1.5), ends = [offset(lip, across, -5.2), offset(lip, across, 5.2)];
      g.fx.strew(DUST, 12, (k) => [ends[0].x + (ends[1].x - ends[0].x) * k, ends[0].z + (ends[1].z - ends[0].z) * k, Math.sin(yaw), Math.cos(yaw)], 0.3, [0xd9cdc0], 1.6, { push: 4, g: 0, s0: 1.4, s1: 2.6, l0: 0.45, l1: 0.9 });
      g.fx.shards(pos.x, 0.6, pos.z, 6, [0xe6dac6, 0xa8977f, GOLD], 7);
      g.fx.crack(lip.x, lip.z, 2.6, 1.3, 0.4, 0xffce86);
      // up like a piano key, a breath at the top, then back into the floor
      effect(m, stone, 0.72, (u) => {
        const up = u < 0.16 ? 1 - (1 - u / 0.16) ** 3 * 1 : 1 - ease(Math.max(0, (u - 0.45) / 0.55));
        stone.position.set(pos.x, -1.5 + 1.5 * up, pos.z);
      });
      if (!i) { g.shake(0.6); sfx('land'); }
    });
  });
  m.end(2.68);
}

function slam(m) {
  const { e, p, two } = m;
  const strike = (delay) => {
    const yaw = e.face = direction(e, p);
    m.wind('slam', delay, delay + (two ? 0.36 : 0.5), 'slam');
    m.pulse(offset(e, yaw, Math.min(4, distance(e, p))), 3.65, delay, 1.2, () => m.g.shake(0.5));
  };
  strike(1.08);
  if (two) m.at(1.44, () => strike(0.88));
  m.end(two ? 2.82 : 1.58);
}

function swing(m) {
  const { e, yaw, p } = m;
  m.wind('swing', 0.87, 1.18);
  m.fan(e, yaw, 6.4, 1.55, 0.87);
  m.at(1.18, () => {
    e.face = direction(e, p);
    m.wind('swing', 0.78, 1.2);
    m.fan(e, e.face, 6.4, 1.7, 0.78, null, -1);
  });
  m.end(2.38);
}

export const pascal = {
  start(g, e) {
    e.defend = () => e.phase === 1 ? 0.48 : 1;
  },
  change(g, e) {
    e.fix = true;
    e.notice = 'Shield broken';
    cue(e, 'break', e.next, 'charge');
    g.after(0.38 * e.next, () => {
      if (g.boss !== e) return;
      g.fx.shards(e.x, 2.3, e.z, 26, [GOLD, 0xffdfb3, 0x6b5a48], 10);
      g.fx.sparks(e.x, 2.3, e.z, 30, [GOLD, 0xfff1d6], 15);
      g.fx.flash(1, e.x, 2.4, e.z, 0.4, 3, 3, 0.3, 0x5a3408, 0xffe6ae);
      sfx('shatter');
    });
  },
  turn(m, n) {
    const moves = m.two ? [slam, swing] : [rush, slam, steps];
    m.e.notice = '';
    moves[n % moves.length](m);
  },
  animate(e, { move, progress: u, phase }) {
    if (e.rigged) return;
    const root = e.m.root;
    let angle = 0;
    switch (move) {
      case 'brace': angle = 0.12 * ease(u); break;
      case 'rush': angle = 0.17; break;
      case 'skid': angle = -0.3 * Math.sin(Math.PI * u); break;
      case 'teeter': angle = 0.22 * Math.sin(1.5 * Math.PI * u); break;
      case 'fall': angle = -0.22 - 1.28 * ease(u); break;
      case 'down': angle = -1.5; break;
      case 'rise': angle = -1.5 + 1.5 * ease(u); break;
      case 'break': angle = -0.28 * Math.sin(Math.PI * u); break;
      case 'death': angle = -0.9 * ease(u); break;
    }
    if (angle) {
      root.rotation.x = angle;
      root.position.y += 0.78 * Math.max(0, -Math.sin(angle));
    }
    // Older painted rigs have a shield joint but no break clip.
    if (phase === 2 && move !== 'break') e.m.host?.j.shield?.scale.setScalar(0.0001);
  },
};
