// The player of the playtest lab. It presses the same inputs as a person: move, attack, skills, dodge and flask.
// The order in which each path uses its skills follows the reference rotations of tools/path-benchmark.mjs.
// Import tools/headless.mjs before this file.
import { rollDirection } from '../pressure-playtest.mjs';
import { gap } from '../../js/arrow_paths.js';

const { hypot, sin, cos, atan2, PI } = Math;
const SIGHT = 13; // how far away a foe is worth going for, in metres
const ready = (g, id) => !g.can(id);

/* ---------- which skill next ---------- */
function archer(g, path) {
  const { p, quiver: q } = g, count = q.pins.filter(k => k.type === 'normal').length;
  if (ready(g, 'roar')) return 'roar';
  if (ready(g, 'night') && p.um >= 70) return 'night';
  if (q.pins.some(k => k.type === 'royal' && !k.locked) && ready(g, 'fissure')) return 'fissure';
  if (path === 'marksman') {
    if (g.st.loneArrow && count && p.combo === 2 && ready(g, 'fissure')) return 'fissure';
    if ((q.mastery?.mark || (count >= 1 && p.combo === 0)) && ready(g, 'fissure')) return 'fissure';
    return 'attack';
  }
  if (path === 'falconer' && q.mastery?.plumes === 3 && ready(g, 'leap')) return 'leap';
  if (count >= 3 && ready(g, 'fissure')) return 'fissure';
  if (ready(g, 'whirl') && p.um >= g.costOf('whirl') + 10) return 'whirl';
  if (path === 'gaoler' && ready(g, 'chain')) return 'chain';
  return 'attack';
}

function keeper(g, path) {
  const { bell, p, st } = g;
  if (p.hp < 0.45 * st.life && ready(g, 'leap')) return 'leap';
  if (path === 'inquisitor' && !bell.witness && ready(g, 'chain')) return 'chain';
  if (bell.count < 2 && ready(g, 'roar')) return 'roar';
  if (bell.count === 0 && ready(g, 'night')) return 'night';
  if (path === 'cantor' && bell.rope?.until > g.time && ready(g, 'whirl')) return 'whirl';
  if (path === 'inquisitor' && bell.curse?.proofs >= 2) return 'attack';
  if (path === 'martyr' && bell.vow?.relic) return 'attack';
  if ((bell.count >= 3 || (path === 'martyr' && bell.red)) && ready(g, 'fissure')) return 'fissure';
  if (path !== 'cantor' && ready(g, 'whirl')) return 'whirl';
  if (ready(g, 'chain')) return 'chain';
  return 'attack';
}

function fighter(g, path, foe, reach, bot) {
  const { p } = g, a = p.arena;
  if (ready(g, 'roar')) return 'roar';
  if (ready(g, 'night') && reach < 4) return 'night';
  if (reach > 3.5) {
    if (ready(g, 'leap') && reach < 9) return 'leap';
    if (reach < 6 && ready(g, 'chain')) return 'chain';
    if (path !== 'castellan' && reach < 8 && ready(g, 'fissure')) return 'fissure';
    return;
  }
  if (path === 'revenant' && a) {
    const shades = a.shades?.length || 0, more = !shades || (a.rank >= 4 && shades < 2);
    if (more && ready(g, 'leap')) return 'leap';
    // Keep the last charge for a warning
    if (more && p.dodges > 1 && bot.time >= bot.nextRoll) {
      bot.nextRoll = bot.time + 3;
      return 'dodge';
    }
    if (shades && ready(g, 'fissure')) return 'fissure';
    return 'attack';
  }
  if (path === 'bloodletter' && a) {
    if (a.cuts?.get(foe)?.n >= 3) {
      if (ready(g, 'chain')) return 'chain';
      if (ready(g, 'whirl')) return 'whirl';
    }
    if (p.combo === 2 && p.comboT > 0) return 'attack';
    if (ready(g, 'fissure') && p.um >= 45 && a.rank >= 4) return 'fissure';
    return 'attack';
  }
  if (a?.seals || (p.combo === 2 && p.comboT > 0)) return 'attack';
  if (p.dodges && ready(g, 'fissure')) return 'fissure';
  return 'attack';
}

/* ---------- the player ---------- */
export class Bot {
  // skill: { dodge, perfect, reaction, drink }. rng keeps its choices apart from the luck of the game.
  constructor(g, path, skill, rng) {
    Object.assign(this, { g, path, skill, rng, time: 0, nextRoll: 0, freeAt: null, third: null, release: 'quick',
      marks: new Map(), ignored: new Map(), dealt: 0, hitAt: 0, engaged: false, home: false, homeT: 0, nudgeT: 0, nudge: 0, slowT: 0, was: null });
    const { fx } = g, { decal } = fx, bot = this;
    fx.decal = function (kind, x, z, shape = {}) {
      const mark = decal.call(this, kind, x, z, shape);
      // Red marks that are still filling are warnings. Each one is noticed or missed once
      if (!shape.solid && (shape.c == null || shape.c === 0xf0302e) && rng() < skill.dodge) bot.marks.set(mark, { kind, shape });
      return mark;
    };
  }
  // After getting up again
  reset() {
    this.marks.clear();
    this.ignored.clear();
    Object.assign(this, { freeAt: null, third: null, engaged: false, home: false, dealt: 0, hitAt: this.time, was: null, slowT: 0 });
  }

  // One frame. Says what it is busy with: 'fight', 'walk' or 'wait'
  drive(dt) {
    const { g } = this, { p, in: input } = g;
    this.time += dt;
    Object.assign(input, { touch: false, attack: false, whirl: false, mx: 0, my: 0, ground: null });
    if (p.dead || g.cine) return 'wait';
    if (p.hp < g.st.life * this.skill.drink && p.flasks && !(p.drink > 0)) g.flask();
    const foe = this.foe();
    if (foe) {
      this.fight(foe);
      return 'fight';
    }
    if (!this.dodge(null)) this.walk(dt);
    return 'walk';
  }

  foe() {
    const { g, time } = this;
    if (g.bossDead) return null; // the way out is open
    if (g.boss) return g.target(60);
    const e = g.target(SIGHT, g.foes.filter(f => !f.dead && !(this.ignored.get(f) > time)));
    const dealt = g.report?.damage || 0;
    if (!e) this.engaged = false;
    else if (!this.engaged || dealt !== this.dealt) Object.assign(this, { engaged: true, dealt, hitAt: time });
    else if (time - this.hitAt > 10) {
      // It cannot be reached or hurt from here. Leave it for now
      this.ignored.set(e, time + 12);
      this.hitAt = time - 7;
      return null;
    }
    return e;
  }

  /* ---------- fighting ---------- */
  fight(e) {
    const { g, path, skill } = this, { p, in: input, quiver: q, bell } = g;
    const d = gap(p, e) || 0.01, desired = q ? (path === 'marksman' ? 9 : 5) : 1.45 + e.r;
    const move = d > desired + 0.1 ? 1 : q && d < desired - 1.2 ? -1 : 0;
    input.ground = { x: e.x, z: e.z };
    if (move > 0) this.head(e, d < 3);
    else if (move < 0) {
      input.mx = (p.x - e.x) / d;
      input.my = (p.z - e.z) / d;
    }
    if (this.dodge(e)) return;
    const a = p.act;
    if (a) {
      if (a.id === 'attack' && a.n === 2 && !a.up) {
        if (a !== this.third) {
          this.third = a;
          this.release = this.rng() < skill.perfect ? 'perfect' : this.rng() < 0.5 ? 'hold' : 'quick';
        }
        input.attack = this.release === 'hold' || (this.release === 'perfect' && !a.lit);
      }
      if (!q && !bell && a.id === 'whirl') {
        input.whirl = a.n < 4;
        return;
      }
      if (a.id === 'leap' || a.id === 'execute' || (a.id === 'night' && bell)) return;
      if (a.id === 'dodge' ? a.t < a.dur * 0.6 : !a.fired) return;
    }
    if (p.buf || p.rollBuffer || d > (q ? 13 : (bell ? 11 : 9) + e.r)) return;
    // Nobody presses the next button in the very frame it becomes possible
    this.freeAt ??= this.time + skill.reaction * (0.5 + this.rng());
    if (this.time < this.freeAt) return;
    const id = q ? archer(g, path) : bell ? keeper(g, path) : fighter(g, path, e, d - e.r, this);
    if (!id || (!q && id === 'attack' && d > e.r + 3.5)) return;
    if (bell && d > e.r + 3.5 && (id === 'night' || (id === 'whirl' && g.st.bellGrave))) return;
    if (id === 'dodge') {
      input.mx = (e.x - p.x) / d;
      input.my = (e.z - p.z) / d;
    }
    if (!q && !bell && id === 'whirl') input.whirl = true;
    g.press(id);
    this.freeAt = null;
  }

  // Rolls out of a warning just before it lands
  dodge(e) {
    const { g } = this, { p, in: input } = g;
    for (const mark of this.marks.keys()) if (mark.dead) this.marks.delete(mark);
    if (p.dodges < 1 || p.inv > 0.16 || p.act?.id === 'leap' || p.rollBuffer > 0) return false;
    for (const [mark, { kind, shape }] of this.marks) {
      const at = mark.mesh?.position;
      if (!at) continue;
      // Through whoever swings, but out of the middle of a blast on the ground
      const blast = kind !== 'line' && !shape.half && !shape.inner && !g.boss && hypot(p.x - at.x, p.z - at.z) > 0.2;
      const towards = blast ? { x: 2 * p.x - at.x, z: 2 * p.z - at.z } : g.boss ?? e ?? { x: at.x, z: at.z };
      const yaw = rollDirection(p, towards, mark, kind, shape);
      if (yaw === undefined) continue;
      const turn = this.room(yaw);
      input.mx = sin(turn);
      input.my = cos(turn);
      g.press('dodge');
      this.marks.delete(mark);
      return true;
    }
    return false;
  }
  // The direction closest to the one wanted that does not end in a wall
  room(yaw) {
    const { paths, p } = this.g;
    if (!paths) return yaw;
    let best = yaw, most = -1;
    for (const turn of [0, PI / 2, -PI / 2, PI]) {
      const q = paths.reach(p.x, p.z, p.x + sin(yaw + turn) * 4, p.z + cos(yaw + turn) * 4), far = hypot(q.x - p.x, q.z - p.z);
      if (far > 2.8) return yaw + turn;
      if (far > most) (most = far), (best = yaw + turn);
    }
    return best;
  }

  /* ---------- finding the way ---------- */
  // Pushes the stick towards a place, round the walls of a planned level
  head(to, straight = false) {
    const { g } = this, { p, in: input } = g;
    const s = g.paths && !straight && !g.paths.clear(p.x, p.z, to.x, to.z) ? g.towards(to).step(p.x, p.z) ?? to : to;
    const x = s.x - p.x, z = s.z - p.z, l = hypot(x, z);
    if (l < 0.3) return;
    input.mx = x / l;
    input.my = z / l;
  }

  goal() {
    const { g } = this;
    if (!g.paths) return g.guide();
    if (g.bossDead) return { x: g.out.x, z: g.out.y };
    return (g.objective && g.errand()) || g.ahead;
  }

  walk(dt) {
    const { g } = this, { p, in: input } = g, o = g.objective;
    if (this.nudgeT > 0) {
      this.nudgeT -= dt;
      input.mx = sin(this.nudge);
      input.my = cos(this.nudge);
      return;
    }
    if (o?.order && o.plots && !g.bossDead) return this.keys(o, dt);
    const to = this.goal();
    if (!to) return;
    // Bells and projectors have to be struck
    if (!g.bossDead && o?.strikeTargets?.includes(to) && gap(p, to) < to.r + 1.7) {
      input.ground = { x: to.x, z: to.z };
      if (!to.rest && !to.done && (!to.aim || to.aim.aligned) && !p.act && !p.buf) g.press('attack');
      return;
    }
    this.head(to);
    this.unstick(dt, to);
  }

  // The Silent Keys: watch from the middle, then walk to each key and back
  keys(o, dt) {
    const { g } = this, { p } = g;
    if (o.plots.some(q => gap(p, q) < q.radius)) this.home = true;
    if (o.show !== null || this.home) {
      this.homeT += dt;
      if (gap(p, o.B) > 0.6) this.head(o.B);
      if (gap(p, o.B) < 0.8 || this.homeT > 2.5) (this.home = false), (this.homeT = 0);
      return;
    }
    const q = o.plots[o.order[o.solved]];
    if (q) this.head(q);
  }

  // Walking without getting anywhere: try a step to one side
  unstick(dt, to) {
    const { p } = this.g;
    if (!this.was || hypot(p.x - this.was.x, p.z - this.was.z) > 0.5 || gap(p, to) < 2.7) {
      this.was = { x: p.x, z: p.z };
      this.slowT = 0;
    } else if ((this.slowT += dt) > 2.5) {
      this.slowT = 0;
      this.nudgeT = 0.7;
      this.nudge = atan2(to.x - p.x, to.z - p.z) + (this.rng() < 0.5 ? 1 : -1) * (PI / 2 + this.rng());
    }
  }
}
