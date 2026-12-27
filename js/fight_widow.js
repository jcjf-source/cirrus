// The Orchard Widow. Her gold knots are scenery with a sword-height target.
// They use the player's ordinary aim assist but never count as enemies.
import { T, clamp, lerp } from './gfx.js';
import { sfx } from './audio.js';
import { direction, distance, offset, point } from './court_moves.js';
import { hitsKnot, toRim } from './court_rules.js';
import { CourtTurn, ease, GOLD, scenery } from './court_stage.js';
import { PETAL } from './fx.js';
import { trellisHalf, trellisYaw } from './arena_plans.js';
import { Trellis, Strand, loadTrellis } from './trellis.js';

const hook = new T.Vector3();
const live = (e) => e.spans.filter((s) => !s.cut);

function arch(g, e, pos, yaw) {
  const frame = new Trellis({ scale: 2.55 });
  frame.root.position.set(pos.x, 0, pos.z);
  frame.root.rotation.y = yaw;
  g.scene.add(frame.root);

  // Suspend a gold knot between the columns at weapon height. A floor ring
  // remains readable from the far side of the arch and on a narrow screen.
  const mark = scenery(g, e, new T.Group());
  mark.position.set(pos.x, 0, pos.z);
  mark.rotation.y = yaw;
  const gold = new T.MeshBasicMaterial({ color: 0xffcc4b, toneMapped: false });
  const silk = new T.MeshBasicMaterial({ color: 0xfff1aa, toneMapped: false });
  const dark = new T.MeshBasicMaterial({ color: 0x572439 });
  const band = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 2.86, 6), gold);
  band.rotation.z = Math.PI / 2;
  band.position.y = 1.18;
  mark.add(band);
  const jewel = new T.Mesh(new T.OctahedronGeometry(0.35), silk);
  jewel.position.y = band.position.y;
  jewel.scale.y = 1.4;
  mark.add(jewel);
  for (const side of [-1, 1]) {
    const loop = new T.Mesh(new T.TorusGeometry(0.4, 0.065, 6, 24), gold);
    loop.position.set(side * 0.48, 1.18, 0);
    loop.scale.y = 0.56;
    loop.rotation.z = side * 0.5;
    mark.add(loop);
  }
  const r = 1.04;
  for (const [lo, hi, y, mat] of [[r - 0.26, r + 0.07, 0.105, dark], [r - 0.18, r, 0.12, gold]]) {
    const rim = new T.Mesh(new T.RingGeometry(lo, hi, 36), mat);
    rim.rotation.x = -Math.PI / 2;
    rim.position.y = y;
    mark.add(rim);
  }
  mark.visible = false;
  return { frame, mark, jewel, knot: { ...pos, r } };
}

function span(g, e, side) {
  const yaw = side * trellisYaw, len = trellisHalf(e.B.r);
  const ends = [-len, len].map((d) => arch(g, e, offset(e.B, yaw + Math.PI / 2, d), yaw));
  const silk = new Strand(ends[0].frame.anchor, ends[1].frame.anchor, { r: 0.035, sag: 0.022 });
  g.scene.add(silk.mesh);
  return { ends, silk, cut: false };
}

function targets(e, enabled) {
  e.aimPoints = enabled ? [] : null;
  for (const s of e.spans) for (const { knot, mark } of s.ends) {
    mark.visible = enabled && !s.cut;
    knot.dead = !mark.visible;
    if (mark.visible) e.aimPoints.push(knot);
  }
}

function hang(e, s, q) {
  e.line = s;
  e.m.strand = s.silk;
  e.along = q;
  e.hanging = e.immune = true;
  s.silk.at(q, hook);
  e.x = hook.x;
  e.z = hook.z;
}

function sever(s, i, source) {
  s.cut = true;
  const { frame, knot } = s.ends[i];
  s.silk.cut(i);
  frame.cut({ dir: [knot.x - source.x, knot.z - source.z] });
  s.ends[1 - i].frame.shake();
}

function drop(g, e) {
  g.bossDrop(e);
  // A cut drops her where she hangs. Give the landing a readable beat
  // and enough reach to punish rushing in before the silk goes slack.
  const m = new CourtTurn(g, e), hit = 1.24, land = 1.58, open = m.two ? 3 : 3.25;
  targets(e, false);
  e.m.strand = e.m.lashAt = e.line = null;
  e.fromY = Math.max(0, e.m.root.position.y);
  e.notice = 'Stand clear';
  m.wind('drop', hit, land, 'slam');
  m.pulse(e, m.two ? 5.4 : 4.6, hit, m.two ? 1.6 : 1.4, () => {
    e.hanging = e.immune = false;
    e.down = true;
    e.notice = 'Exposed';
    g.shake(0.52);
    m.exposed((land - hit + open) * m.q);
    sfx('land');
  });
  m.at(land, () => m.cue('grounded', open));
  e.next = (land + open) * m.q;
}

// In the second phase a surviving strand catches her. Leave the other pair
// of knots live even in mid-transfer so another cut can interrupt the catch.
function catchStrand(g, e, next) {
  g.bossDrop(e);
  const m = new CourtTurn(g, e), { origin } = m;
  e.m.lashAt = null;
  e.line = next;
  e.m.strand = next.silk;
  e.along = 0.5;
  next.silk.strum();
  m.cue('travel', 0.74);
  m.during(0.74, (u) => {
    e.x = lerp(origin.x, e.B.x, ease(u));
    e.z = lerp(origin.z, e.B.z, ease(u));
  });
  m.end(0.74, 0.2);
}

function cut(g, e, x, z, radius, face) {
  if (!e.aimPoints || e.dead) return;
  for (const s of e.spans) {
    if (s.cut) continue;
    const i = s.ends.findIndex(({ knot }) => hitsKnot(knot, x, z, radius, face));
    if (i < 0) continue;
    sever(s, i, { x, z });
    const pos = s.ends[i].knot;
    g.fx.sparks(pos.x, 1.18, pos.z, 20, [GOLD, 0xffc3b1], 9);
    g.fx.scatter(PETAL, pos.x, 1.6, pos.z, 16, [0xff9fb8, 0xffd3df, 0xe8638b], 6, { g: 2 });
    g.fx.flash(1, pos.x, 1.2, pos.z, 0.5, 1.7, 1.7, 0.24, 0x4a2a08, 0xfff0c4);
    g.fx.ring(pos.x, pos.z, 2.2, GOLD);
    sfx('snap', 0.82, g.pan(pos.x));
    const [next] = live(e);
    if (!next) return drop(g, e);
    targets(e, true);
    if (e.line === s) catchStrand(g, e, next);
  }
}

function rise(m) {
  const { g, e, q } = m;
  e.down = false;
  e.hanging = e.immune = true;
  e.notice = 'Reweaving';
  if (m.two && e.spans.length === 1) e.spans.push(span(g, e, -1));
  for (const s of e.spans) {
    s.cut = false;
    for (const end of s.ends) end.frame.mend(0.94 * q);
    s.silk.mend();
  }
  const start = point(e);
  e.line = e.spans[e.round++ % e.spans.length];
  e.along = 0.5;
  e.m.strand = e.line.silk;
  m.cue('rise', 1.72);
  m.during(1.72, (u) => {
    const k = ease(clamp((u - 0.2) / 0.8, 0, 1));
    e.x = lerp(start.x, e.B.x, k);
    e.z = lerp(start.z, e.B.z, k);
  });
  m.at(1.72, () => {
    hang(e, e.line, 0.5);
    targets(e, true);
    e.i = 0;
  });
  m.end(1.72, 0.36);
}

function lash(m) {
  const { g, e, p } = m;
  const aim = (wind) => {
    const yaw = e.face = direction(e, p);
    const reach = Math.max(e.m.lash * e.size, distance(e, p) + 1.2);
    const to = offset(e, yaw, Math.min(reach, distance(e, toRim(e.B, e, yaw, 0.1))));
    e.m.lashAt = new T.Vector3(to.x, 0.08, to.z);
    m.wind('lash', wind, wind + 0.53);
    m.line(e, to, 2.5, wind, 1, () => {
      e.line.silk.strum(0.7);
      g.fx.sparks(to.x, 0.12, to.z, 16, [GOLD, 0xffc3b1], 8);
    });
  };
  aim(1.14);
  if (m.two) m.at(1.67, () => aim(0.85));
  const end = m.two ? 3.05 : 1.67;
  m.at(end, () => { e.m.lashAt = null; });
  m.end(end, 0.56);
}

function travel(m) {
  const { e, g } = m, s = e.line;
  const start = e.along, stop = start < 0.5 ? 0.78 : 0.22;
  m.wind('travel', 1.08, 1.8);
  m.during(1.8, (u) => hang(e, s, lerp(start, stop, ease(u))));
  // The stroke runs along the same span you can cut. A cut during the
  // warning cancels the stroke, even from the far end of the arch.
  const [a, b] = s.ends;
  m.line(a.knot, b.knot, 2.4, 1.08, 1, () => {
    s.silk.strum(2);
    for (const end of s.ends) end.frame.shake(0.8);
    for (let j = 0; j <= 6; j++) {
      const q = j / 6;
      g.fx.sparks(lerp(a.knot.x, b.knot.x, q), 0.15, lerp(a.knot.z, b.knot.z, q), 3, [GOLD, 0xffdea1], 6);
    }
    sfx('heavy');
  });
  m.end(1.8, 0.54);
}

export const widow = {
  load: loadTrellis, stationary: true, idle: 'hang', intro: 1.75, death: 2.3,
  start(g, e) {
    e.d.zoom = 1.28 + clamp(1 - g.cam.aspect, 0, 0.6) * 0.34;
    e.m.tall = 1.6;
    e.round = 1;
    e.spans = [span(g, e, 1)];
    hang(e, e.spans[0], 0.5);
    e.strikeScenery = (x, z, r, face) => cut(g, e, x, z, r, face);
    const free = e.m.free;
    e.m.free = () => {
      for (const s of e.spans) {
        s.silk.free();
        for (const post of s.ends) post.frame.free();
      }
      free();
    };
  },
  ready(g, e) {
    e.immune = true;
    targets(e, true);
  },
  status(e) {
    return e.aimPoints?.length === 4 ? 'Cut both strands' : 'Cut a gold knot';
  },
  change(g, e) {
    rise(new CourtTurn(g, e));
  },
  turn(m, n) {
    if (m.e.down) rise(m);
    else if (n % 2) travel(m);
    else lash(m);
  },
  outro(g, e) {
    targets(e, false);
    e.fromY = Math.max(0, e.m.root.position.y);
    e.m.strand = e.m.lashAt = e.line = null;
    for (const s of e.spans) {
      if (!s.cut) s.silk.cut(0.5);
      for (const { frame } of s.ends) {
        if (frame.state === 'whole') frame.cut();
        frame.clear(1.85);
      }
    }
  },
  animate(e, { move, progress: u }, t, dt) {
    for (const s of e.spans) {
      for (const { frame, jewel } of s.ends) {
        frame.update(t, dt);
        jewel.rotation.y = t * 3;
        jewel.scale.y = 1.4 + 0.2 * Math.sin(t * 6);
      }
      s.silk.bear(e.along, s === e.line ? 0.32 : 0);
      s.silk.update(t, dt, 0, 1.85);
    }
    const root = e.m.root;
    if (move === 'drop' || move === 'death') {
      root.position.y = e.fromY * (1 - Math.min(1, u / 0.6) ** 2);
      return;
    }
    if (!e.line) return;
    const h = e.line.silk.at(e.along, hook).y - e.m.hook.position.y * root.scale.y;
    const lift = move === 'rise' || move === 'enter' ? ease(clamp((u - 0.28) / 0.68, 0, 1)) : 1;
    root.position.y = Math.max(0, h) * lift;
  },
};
