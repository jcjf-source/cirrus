import { T } from './gfx.js';
import { sfx } from './audio.js';
import { between, direction, distance, offset, point } from './court_moves.js';
import { cue, ease, effect, GOLD } from './court_stage.js';
import { toRim } from './court_rules.js';

function stop(m, hit) {
  const { g, e, q } = m;
  g.fx.dust(e.x, e.z, 18, 2.6);
  g.fx.ring(e.x, e.z, 4.4, GOLD);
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
    m.during(0.52, (u) => {
      const prev = point(e);
      e.x = origin.x + (end.x - origin.x) * u;
      e.z = origin.z + (end.z - origin.z) * u;
      // Test the entire distance travelled this frame, even on slow devices.
      if (!touched) {
        // The shield arrives before Pascal's centre. At high frame rates
        // body separation would otherwise push the player ahead of every hit.
        const shield = offset(origin, yaw, Math.min(length, u * length + e.r + 0.35));
        const inside = (x, z) => between({ x, z }, prev, shield, width / 2);
        touched = inside(g.p.x, g.p.z);
        hit = g.blow(e, inside, e.dmg * 1.2) || (touched && g.practice?.safe && !(g.p.inv > 0));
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
      const stone = new T.Mesh(new T.BoxGeometry(11, 0.68, 2.8),
        new T.MeshStandardMaterial({ color: 0x9d7955, metalness: 0.26, roughness: 0.65 }));
      stone.rotation.y = yaw;
      effect(m, stone, 0.45, (u) => {
        stone.position.set(pos.x, -0.35 + 0.64 * Math.sin(Math.PI * Math.sqrt(u)), pos.z);
      });
      g.fx.dust(pos.x, pos.z, 10, 2.3);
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
    m.pulse(offset(e, yaw, Math.min(4, distance(e, p))), 3.65, delay, 1.2);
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
      g.fx.burst(e.x, 2.3, e.z, 42, [GOLD, 0xffdfb3, 0x534558], 9);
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
