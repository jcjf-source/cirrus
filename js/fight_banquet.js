// The Guest Beneath the Table. Each raised strip has one place setting
// the player can break. Its missing section stays safe through the bite.
import { T, clamp } from './gfx.js';
import { sfx } from './audio.js';
import { cue, ease, effect, GOLD, WATER } from './court_stage.js';
import { direction, offset, point } from './court_moves.js';
import { strike, sweep } from './ruler_fx.js';
import { hitsKnot } from './court_rules.js';
import { servingRow, swallowed } from './harvest_rules.js';
import { cloche, placeSetting, groundBand, mouth, poseBite, BLOOM } from './orchard_props.js';
import { BITE } from './orchard.js';

const { PI, sin, cos } = Math;
const porcelain = [0xffffe1, GOLD, BLOOM];

function bite(g, e, wedged = false) {
  const mouth = e.m.mouth?.getWorldPosition(new T.Vector3());
  if (!mouth) return;
  g.fx.sparks(mouth.x, mouth.y, mouth.z, wedged ? 18 : 8, wedged ? [WATER, 0xffffff] : porcelain, 5);
}

function lift(m, part, delay) {
  const { yaw, w, len } = part;
  const group = new T.Group(), count = Math.max(1, Math.round(len / 3));
  group.position.set(part.x, 0, part.z);
  group.rotation.y = yaw;
  // Turn alternate tiles end for end and offset only internal seams.
  // The outside teeth and both edges of the safe gap stay on the warning.
  let start = 0;
  for (let i = 0; i < count; i++) {
    const seat = placeSetting(), turn = i % 2;
    const end = i + 1 === count ? len : len * (i + 1 + 0.10 * sin(i * 2.4 + part.x + part.z)) / count;
    seat.position.z = turn ? end : start;
    seat.rotation.y = turn * PI;
    seat.scale.z = end - start;
    group.add(seat);
    start = end;
  }
  const duration = delay + 0.48;
  part.warning = m.mark('line', part.x, part.z, { yaw, w, len, dur: delay });
  part.floor = effect(m, group, duration, (u) => {
    const t = u * duration;
    const rise = clamp(t / delay, 0, 1), bite = clamp((t - delay) / 0.48, 0, 1);
    group.position.y = (rise * rise * 0.48 - 0.07) * (1 - bite) - bite ** 2 * 2.7;
    group.scale.y = 0.16 + 0.84 * rise ** 3 + sin(bite * PI) * 0.35;
    group.scale.x = 1 - 0.86 * sin(bite * PI);
  });
}

function cover(m, row, delay) {
  const { x, z } = row.bell;
  const lid = cloche(), group = new T.Group();
  group.add(lid, groundBand(1.22, 1.09, GOLD));
  group.position.set(x, 0.11, z);
  row.cover = effect(m, group, delay + 0.04, (u) => {
    group.position.y = 0.11 + u ** 2 * 0.42;
    lid.rotation.z = sin(30 * u) * u * 0.14;
  });
}

function splitRow(g, e, x, z, r, face) {
  const row = e.row;
  if (!row || row.open || !hitsKnot(row.bell, x, z, r, face)) return;
  const mid = row.parts[1], at = row.bell;
  row.open = true;
  const broken = g.fx.breakProp(row.cover.mesh, 'cloche');
  g.fx.kill(row.cover);
  g.fx.kill(mid.warning);
  g.fx.kill(mid.floor);
  if (!broken) g.fx.shards(at.x, 1, at.z, 23, porcelain, 8);
  const safe = g.fx.decal('line', mid.x, mid.z, {
    c: WATER, solid: 1, fade: 1, yaw: mid.yaw, len: mid.len, w: mid.w, dur: row.delay,
  });
  row.safe = safe;
  e.marks.push(safe);
  e.notice = 'Stand in blue';
  sfx('shatter', 0.94, g.pan(at.x));
}

function course(m, vertical, last) {
  const { e, g, B, p } = m;
  const delay = m.two ? 1.7 : 1.93;
  const row = e.row = servingRow(B, p, vertical);
  e.face = direction(e, row.bell);
  e.notice = 'Break the lid or run';
  row.delay = delay * m.q;
  m.wind(vertical ? 'column' : 'row', delay, delay + 0.7, 'slam');
  for (const part of row.parts) lift(m, part, delay);
  cover(m, row, delay);
  m.at(delay, () => {
    e.row = null;
    m.strike();
    const win = row.open && !swallowed(row, p.x, p.z) && swallowed(row, p.x, p.z, false);
    g.blow(e, (x, z) => swallowed(row, x, z), e.dmg * 1.25, 'boss', vertical ? 'column' : 'row');
    bite(g, e, win);
    g.fx.kill(row.safe);
    g.fx.kill(row.cover);
    for (const part of row.parts) {
      if (row.open && part === row.parts[1]) continue;
      const { yaw, len, w } = part;
      strike(g, e, part, offset(part, yaw, len), w);
    }
    sfx('wedge', 1, g.pan(row.bell.x));
    g.shake(0.56);
    if (win) {
      // Wedging the jaws cancels the next course, even after half life.
      e.notice = 'Jaws wedged';
      m.exposed(2.65 * m.q);
      m.at(0.34, () => m.cue('choke', 2.31));
      m.end(2.65, 0.45);
    } else if (!last) {
      m.at(0.42, () => course(m, !vertical, true));
    } else m.end(0.66, 0.67);
  });
}

function dine(m) {
  m.e.next = Infinity;
  course(m, m.e.phase === 2 && m.e.vertical, !m.two);
  if (m.two) m.e.vertical = !m.e.vertical;
}

// A course of smaller mouths follows the player's path. Each one stops
// tracking as soon as its teeth break the floor.
function crumbs(m) {
  const { e } = m, n = m.two ? 5 : 3;
  const end = 1.52 + (n - 1) * 0.52, impact = 1.03, duration = 1.34;
  m.wind('crumbs', impact, end);
  for (let i = 0; i < n; i++) m.at(i * 0.52, () => {
    const q = point(m.p), jaw = mouth();
    jaw.position.set(q.x, 0, q.z);
    effect(m, jaw, duration, (u) => poseBite(jaw, u, impact / duration, 1.32));
    e.face = direction(e, q);
    m.pulse(q, BITE, impact, 0.83, () => bite(m.g, e));
  });
  m.end(end, 0.5);
}

function crawl(m) {
  const { e, g } = m;
  m.wind('crawl', 1.08, 1.92, 'charge');
  const to = g.world.clampPos(offset(m.target, m.yaw, 2.5), e.r + 0.5);
  m.rush(to, 1.08, 4.4, false);
  m.at(1.6, () => {
    // the cloth comes over and the plates come with it
    const at = offset(e, e.face, 1.6);
    sweep(g, e, e, e.face, 5, 0.9);
    g.fx.blast(at.x, at.z, 5, 0x6a1230, 0xffe7c2);
    g.fx.gust(at.x, at.z, e.face, 5.5, 2.2, 0xc9a99a, 0xfff6e6);
    g.fx.shards(at.x, 1.2, at.z, 18, porcelain, 10);
    g.shake(0.3);
  });
  m.at(1.78, () => {
    const yaw = e.face = direction(e, m.p);
    m.wind('gnash', 0.92, 1.56, 'slam');
    m.fan(e, yaw, 5.8, 1.31, 0.92, () => bite(g, e));
  });
  m.end(3.4, 0.72);
}

export const banquet = {
  intro: 1.55, death: 1.85,
  start(g, e) {
    e.d.zoom = 1.28;
    e.vertical = true;
    e.strikeScenery = (x, z, r, face) => splitRow(g, e, x, z, r, face);
  },
  status: (e) => e.phase === 1 ? 'First course' : 'Second helpings',
  focus: (e) => e.row?.bell,
  turn(m, n) {
    const moves = m.two ? [dine, crawl, dine, crumbs] : [dine, crumbs, crawl];
    moves[n % moves.length](m);
  },
  change(g, e) {
    cue(e, 'feast', 1.15);
    e.notice = 'Two courses';
    sfx('boom', 0.8, g.pan(e.x));
    g.fx.shards(e.x, 2, e.z, 24, porcelain, 8);
  },
  outro(g, e) {
    e.row = null;
    e.strikeScenery = null;
    g.fx.shards(e.x, 3, e.z, 48, porcelain, 9);
    sfx('shatter', 1, g.pan(e.x));
  },
  animate(e, { move, progress: u }) {
    if (e.rigged) return;
    const root = e.m.root;
    const height = e.m.h * e.size;
    root.position.y -= height * 0.17;
    if (move === 'enter') root.position.y -= height * (1 - ease(u));
    if (move === 'row' || move === 'column') root.scale.y *= 1 + 0.14 * sin(u * PI) - 0.28 * Math.exp(-((u - 0.6) ** 2) * 180);
    if (move === 'choke') root.rotation.z += 0.34 * sin(u * PI) * cos(u * 18);
    if (move === 'death') root.position.y -= height * ease(u);
  },
};
