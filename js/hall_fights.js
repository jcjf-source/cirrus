// The fights of a level that is made from a plan (js/plan_level.js). Its plan says who stands where, which room is the court and where the
// way out is. Everybody still fights at y = 0; js/fight_floor.js knows the walls and the storeys, and here whatever moves is drawn on them.
// None of this touches a voyage over the islands: every method hands over to the game as it was unless the level has `paths`.
import { NODES, objectiveText } from './atlas.js';
import { BOSSES } from './bosses.js';
import { FightFloor } from './fight_floor.js';
import { LOST_AFTER } from './foe_range.js';
import { rand } from './gfx.js';
import { floorAt, stand } from './lift.js';
import { plannedStage } from './plan_stages.js';
import { hole } from './props.js';
import { stageOf } from './realm_stages.js';
import { chestMesh } from './scenery.js';

const { hypot, atan2, sin, cos, min, max, abs, exp, sqrt, PI } = Math;
const WIDEST = 19, // a court wider than this leaves a boss too much floor to cross
  COURT = new Set(['court', 'tide', 'parade']),
  PACK = 11; // who stands nearer together than this wakes together

// ?play=lamps&stage=vigil opens a planned level with its enemies in it
export function playSite(params) {
  const realm = params.get('play'), slug = params.get('stage'), s = realm && plannedStage(realm, slug) && stageOf(realm, slug);
  return s ? NODES[s.node] : null;
}
export const playUrl = (realm, slug) => '?' + new URLSearchParams({ play: realm, stage: slug });

/* ---------- what the plan says ---------- */
// The room where the level is decided: the one with the boss in it, or the one whose waves are set off by a trigger
export function courtRoom(lay) {
  const { items } = lay.plan, at = (id) => lay.P.findIndex((p) => p.id === id);
  const boss = items.find((i) => i.type === 'boss'), trigger = items.find((i) => i.type === 'trigger');
  const i = boss ? at(boss.parent) : lay.P.findIndex((p) => p.boss);
  if (i >= 0) return i;
  const j = trigger ? at(trigger.parent) : lay.P.findIndex((p) => p.id.replace(/^the-/, '') === lay.planned);
  return j >= 0 ? j : lay.P.reduce((a, p, k) => (p.r > lay.P[a].r ? k : a), 0);
}
// The widest circle of open floor in a room, not far from a place in it
export function openRing(paths, lay, i, from, far = 14) {
  const P = lay.P[i], R = P.bound + 1, n = Math.ceil(R / paths.cell), rim = [], inside = (k) => { const m = paths.middle(k); return lay.room(m.x, m.z) === i && paths.free(k); };
  const k0 = paths.square(P.x, P.z);
  for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
    const k = k0 + b * paths.w + a;
    if (k < 0 || k >= paths.w * paths.h || inside(k)) continue;
    if (inside(k + 1) || inside(k - 1) || inside(k + paths.w) || inside(k - paths.w)) rim.push(paths.middle(k));
  }
  let best = { x: from.x, z: from.z, r: 0 }, score = -Infinity;
  for (let b = -far; b <= far; b++) for (let a = -far; a <= far; a++) {
    const x = from.x + a, z = from.z + b, away = hypot(a, b);
    if (away > far || !inside(paths.square(x, z))) continue;
    let r = WIDEST;
    for (const q of rim) r = min(r, hypot(q.x - x, q.z - z));
    if (r - away * 0.12 > score) (score = r - away * 0.12), (best = { x, z, r });
  }
  return best;
}
// Who waits in the halls: [{ kind, x, z, room, pack }]. What a trigger sends in comes later.
export function posted(lay) {
  const list = [], groups = [];
  for (const q of lay.foes) {
    if (q.trigger) continue;
    const room = lay.P.findIndex((p) => p.id === q.parent), i = room >= 0 ? room : lay.room(q.x, q.y);
    let g = groups.find((k) => k.room === i && k.at.some((a) => hypot(a.x - q.x, a.y - q.y) < PACK));
    if (!g) groups.push((g = { room: i, at: [], id: 'hall' + groups.length }));
    g.at.push(q);
    for (const s of scattered(q)) list.push({ ...s, room: i, pack: g.id });
  }
  return list;
}
function scattered(q) {
  const n = q.count || 1, r = n > 1 ? q.radius || 2 : 0;
  return Array.from({ length: n }, (_, k) => ({ kind: q.enemy, champion: !!q.champion, x: q.x + sin(k * 2.39996) * r * sqrt((k + 0.5) / n), z: q.y + cos(k * 2.39996) * r * sqrt((k + 0.5) / n) }));
}
// The waves of a trigger, in order
export function wavesOf(lay, room) {
  const ids = new Set(lay.plan.items.filter((i) => i.type === 'trigger' && i.parent === lay.P[room].id).map((i) => i.id)), waves = [];
  for (const q of lay.foes) if (ids.has(q.trigger)) (waves[(q.wave || 1) - 1] ??= []).push(...scattered(q));
  return waves.filter(Boolean);
}
const altarOf = (lay, P) => lay.plan.items.find((k) => k.type === 'zone' && /altar/.test(k.id) && k.solid && k.parent === P.id);
const within = (q, p) => { const a = ((q.angle || 0) * PI) / 180, x = p.x - q.x, z = p.z - q.y; return abs(x * cos(a) + z * sin(a)) < q.w / 2 && abs(z * cos(a) - x * sin(a)) < q.h / 2; };

export const HallFights = (Base) =>
  class extends Base {
    populate(lay) {
      const on = !!lay.planned && !this.exploring;
      if (this.paths && !on) hole.value.set(1, 0.88, 0);
      this.paths = on ? new FightFloor(lay, this.world) : null;
      stand(this.paths);
      if (!on) return super.populate(lay);
      const w = this.world, { items } = lay.plan;
      this.enc = {};
      this.parade = this.shrine = this.spoor = null;
      this.packN = 0;
      this.hauled = new Map(); // fields towards places that stay where they are
      this.rooted = new Set(w.g.children); // the level itself. What is added from here on stands at y = 0 and is lifted
      this.doorsLeft = lay.doors().length;
      // the court, as an island of the old kind: a middle and a radius
      const c = (this.bossAt = courtRoom(lay)), P = lay.P[c];
      for (const p of lay.P) delete p.boss;
      const mark = items.find((i) => i.type === 'boss') ?? items.find((i) => i.type === 'zone' && (i.id === 'bowl' || altarOf(lay, P) === i)) ?? { x: P.x, y: P.z };
      const ring = openRing(this.paths, lay, c, { x: mark.x, z: mark.y });
      // with an altar or a screen in its middle there is no open ring, and the room itself is the court
      const B = (lay.P[c] = { ...P, ...(ring.r > 11 ? { ...ring, r: ring.r + 0.3 } : { x: mark.x, z: mark.y, r: P.r }), boss: true, hall: true });
      B.free = (x, z, r = 1) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => this.paths.free(this.paths.square(x + a, z + b)));
      this.courtWaves = wavesOf(lay, c);
      this.wake = items.find((i) => i.type === 'trigger' && i.parent === P.id);
      this.out = items.find((i) => i.type === 'exit') ?? { x: P.x, y: P.z };
      w.callShip = () => { w.shipAt = [this.out.x, 0, this.out.y, 0]; w.ship.visible = false; };
      for (const q of posted(lay)) {
        const e = this.spawn(q.kind, q.x, q.z, q.room, q.pack, q.champion);
        e.home = q.room;
      }
      this.chests = lay.chests.map((q) => {
        let g = w.g.children.find((o) => o.userData.lid && hypot(o.position.x - q.x, o.position.z - q.y) < 1.2);
        if (!g) {
          g = chestMesh(true);
          g.position.set(q.x, 0, q.y);
          w.g.add(g);
          w.solids.push({ x: q.x, z: q.y, r: 0.9 });
        }
        return { x: q.x, z: q.y, g, v: lay.room(q.x, q.y), open: false };
      });
      this.paths.changed();
      // the way to the court and the way out are looked up once, before anybody is playing
      this.towards(B);
      this.towards({ x: this.out.x, z: this.out.y });
    }
    begin() {
      super.begin();
      if (!this.paths) return;
      const { lay } = this.world, p = this.p, at = lay.plan.items.find((i) => i.type === 'start') ?? { x: lay.P[0].x, y: lay.P[0].z };
      this.cine = null;
      this.ui.cine(false);
      Object.assign(p, this.world.clampPos({ x: at.x, z: at.y }), { act: null, inv: 1.5 });
      this.check = { x: p.x, z: p.z };
      this.hero.lift = 0;
      this.hero.root.position.set(p.x, 0, p.z);
      this.hero.face = atan2(...this.heading(p));
      this.look.set(p.x, 0, p.z);
      this.rise = this.footing;
      this.here = this.stood = this.world.platformAt(p.x, p.z);
      this.landing = this.here;
      this.enter(this.here);
    }
    heading(p) {
      const w = this.towards(this.world.lay.P[this.bossAt]).step(p.x, p.z) ?? { x: p.x, z: p.z - 1 };
      return [w.x - p.x, w.z - p.z];
    }

    /* ---------- finding the way ---------- */
    // The field that leads to a place from anywhere in the level
    towards(q) {
      const key = Math.round(q.x / 2) + ',' + Math.round(q.z / 2), M = this.hauled;
      let f = M.get(key);
      if (!f) {
        if (M.size > 12) M.delete([...M.keys()][2]);
        M.set(key, (f = this.paths.field(q.x, q.z, 2000)));
      }
      return f;
    }
    // and the one that leads to you. It is looked up again only once you have moved
    get scent() {
      const p = this.p, f = this.spoor;
      if (!f || (hypot(f.x - p.x, f.z - p.z) > 1.2 && this.time - f.at > 0.2)) {
        this.spoor = this.paths.field(p.x, p.z, 44);
        this.spoor.at = this.time;
      }
      return this.spoor;
    }
    // Null while a foe has a clear way to what it is after; otherwise the next corner to walk to
    track(e, x, z, d, dt) {
      if (e.st === 'idle' && d > 12) return null;
      if ((e.lookT = (e.lookT || 0) - dt) < 0) {
        e.lookT = rand(0.18, 0.3);
        e.way = null;
        if (!this.paths.clear(e.x, e.z, x, z)) {
          const f = x === this.p.x && z === this.p.z ? this.scent : this.towards({ x, z });
          e.way = f.step(e.x, e.z) ?? { x, z, lost: true };
        }
      }
      return e.way;
    }
    lostYou(e, dt) {
      if (!this.paths) return super.lostYou(e, dt);
      if (this.boss || e.st !== 'chase' || e.prey || e.pack === 'court' || e.pack === 'tide' || (!e.way?.lost && e.pd < 24)) {
        e.far = 0;
        return false;
      }
      if ((e.far = (e.far || 0) + dt) < LOST_AFTER) return false;
      e.far = 0;
      return true;
    }
    // you can't single out what stands behind a wall
    target(range = 9, candidates) {
      if (!this.paths || this.boss) return super.target(range, candidates);
      const p = this.p, near = (candidates ?? this.foes).filter((e) => { const d = hypot(e.x - p.x, e.z - p.z); return d < 3 || (d < range + 3 && this.paths.clear(p.x, p.z, e.x, e.z)); });
      return super.target(range, near);
    }
    guide() {
      if (!this.paths) return super.guide();
      const p = this.p;
      if (this.bossDead ? !this.s.finished || this.atShip : this.fighting()) return null;
      if (this.boss) return null;
      const g = this.bossDead ? { x: this.out.x, z: this.out.y } : this.objective ? this.errand() : this.world.lay.P[this.bossAt];
      if (!g) return null;
      if (hypot(g.x - p.x, g.z - p.z) < 30 && this.paths.clear(p.x, p.z, g.x, g.z, 2.2)) return g;
      if ((this.signT = (this.signT || 0) - 1) < 0 || this.sign?.of !== g) {
        this.signT = 8;
        this.sign = { ...(this.towards(g).step(p.x, p.z, 12) ?? g), of: g };
      }
      return this.sign;
    }
    // what is left to do in the court
    errand() {
      if (this.objective.goal || this.objective.key === 'watch') return this.objectiveTarget();
      const p = this.p, near = (a, b) => hypot(a.x - p.x, a.z - p.z) - hypot(b.x - p.x, b.z - p.z);
      return this.foes.filter((e) => !e.dead && COURT.has(e.pack)).sort(near)[0] ?? this.objectiveTarget();
    }
    // Whoever belongs to the fight in the court does not wander off while you stand in it
    updateEncounter(dt) {
      super.updateEncounter(dt);
      if (!this.paths || this.here !== this.bossAt || this.p.dead || (this.callT = (this.callT || 0) - dt) > 0) return;
      this.callT = 1;
      const B = this.world.lay.P[this.bossAt];
      for (const e of this.foes) {
        if (e.dead || e.enter || !(COURT.has(e.pack) || e.plat === -6) || e.st === 'march') continue;
        if (e.st === 'idle') e.st = 'chase';
        if (!e.way?.lost) continue;
        const a = rand(PI * 2), q = this.paths.reach(B.x, B.z, B.x + sin(a) * B.r * 0.7, B.z + cos(a) * B.r * 0.7);
        Object.assign(e, { x: q.x, z: q.z, way: null });
        this.fx.beam(q.x, q.z, 0.8, 0xffe7a8, 0.7);
      }
    }
    around(g, dt) {
      if (!this.paths) return super.around(g, dt);
      const a = atan2(g.x - this.p.x, g.z - this.p.z), was = this.wayA ?? a;
      return (this.wayA = was + atan2(sin(a - was), cos(a - was)) * (1 - exp(-9 * dt)));
    }

    /* ---------- rooms ---------- */
    enter(i) {
      if (!this.paths) return super.enter(i);
      const { p, world: { lay, lay: { P } } } = this;
      if (i < 0 || this.seen[i] || lay.room(p.x, p.z) !== i) return;
      this.seen[i] = 1;
      this.check = { x: p.x, z: p.z }; // whoever falls gets up at the door of the last new room
      const q = P[i];
      if (q.boss) {
        const node = NODES[this.s.node];
        this.ui.banner(...(this.s.boss ? BOSSES[this.bossWho()].lines : [node.name, objectiveText(node)]));
      }
      if (i === this.landing) this.ui.banner(this.s.isle, q.called || 'The landing');
    }
    arriveAtCourt(B) {
      if (this.paths && this.world.platformAt(this.p.x, this.p.z) !== this.bossAt) return;
      super.arriveAtCourt(B);
    }
    updatePlayer(dt) {
      const near = this.paths && this.chests.length && this.chests.reduce((a, c) => (!c.open && (!a || hypot(c.x - this.p.x, c.z - this.p.z) < hypot(a.x - this.p.x, a.z - this.p.z)) ? c : a), null);
      if (this.paths) this.chest = near || null;
      super.updatePlayer(dt);
      if (!this.paths) return;
      const { lay } = this.world, n = lay.doors().length;
      if (n !== this.doorsLeft) {
        // a hidden door has opened
        this.doorsLeft = n;
        this.paths.changed();
        this.hauled.clear();
      }
      if (this.wake && !this.boss && !this.bossDead && !this.objective && !this.p.dead && within(this.wake, this.p)) this.arriveAtCourt(lay.P[this.bossAt]);
      if (this.bossDead && !this.p.dead && (this.outT = (this.outT || 0) - dt) < 0) {
        this.outT = 1.4;
        if (!this.atShip) this.fx.beam(this.out.x, this.out.y, 0.9, 0xffd070, 1.5, 6);
        this.fx.ring(this.out.x, this.out.y, 2.4, 0xffd070, 1.3);
      }
    }
    courtWave() {
      const list = this.paths && this.courtWaves[this.objective.wave];
      if (!list) return super.courtWave();
      this.objective.wave++;
      list.forEach((q, k) => {
        const e = this.spawn(q.kind, q.x, q.z, this.bossAt, 'court', q.champion);
        e.home = this.bossAt;
        if (!e.horde) this.entrance(e, 'beam', 0.2 + k * 0.12);
        else this.come(e, 'pop', this.world.lay.P[this.bossAt], k * 0.05);
        if (e.horde) e.st = 'chase';
      });
    }
    // The altar of the level stands where the plan has it
    raiseAltar(i, lay) {
      super.raiseAltar(i, lay);
      const q = this.paths && altarOf(lay, lay.P[i]);
      if (!q) return;
      const A = this.shrine, s = this.world.solids.findLast((k) => k.x === A.x && k.z === A.z);
      if (s) this.world.solids.splice(this.world.solids.indexOf(s), 1);
      A.x = q.x;
      A.z = q.y;
      A.g.position.set(q.x, 0, q.y);
      A.wide = max(A.wide, q.w / 2);
      for (const m of A.g.children) if (m !== A.gem && m !== A.ring && m !== A.ray) m.visible = false; // the hall has built its own
    }
    // A procession walks the length of the room
    updateParade(dt) {
      const V = this.parade;
      if (this.paths && !V.ends) {
        const P = this.world.lay.P[V.i];
        let best = 0;
        for (let k = 0; k < 24; k++) {
          const a = (k / 24) * PI, q = [1, -1].map((s) => this.paths.reach(P.x, P.z, P.x + sin(a) * s * 24, P.z + cos(a) * s * 24)), l = hypot(q[0].x - q[1].x, q[0].z - q[1].z);
          if (l > best) (best = l), (V.ends = [q[0].x, q[0].z, q[1].x, q[1].z]);
        }
        const [x0, z0, x1, z1] = V.ends, k = 1.6 / best;
        V.ends = [x0 + (x1 - x0) * k, z0 + (z1 - z0) * k, x1 - (x1 - x0) * k, z1 - (z1 - z0) * k];
        // they set out from the end that is further from you
        if (hypot(x0 - this.p.x, z0 - this.p.z) < hypot(x1 - this.p.x, z1 - this.p.z)) V.ends.push(...V.ends.splice(0, 2));
      }
      super.updateParade(dt);
    }
    // what stands at the top of the screen on the way
    hallStatus() {
      const i = this.here < 0 ? this.stood : this.here, q = this.world.lay.P[i];
      return q?.called ? q.called + (this.fighting() ? '' : ' · Follow the gold tip') : '';
    }

    /* ---------- there is no edge to climb over or to be thrown from ---------- */
    entrance(e, how, delay) {
      return super.entrance(e, this.paths ? { rise: 'beam', vault: 'drop' }[how] ?? how : how, delay);
    }
    fell(e, dx, dz) {
      if (!this.paths) return super.fell(e, dx, dz);
      this.slam(e, -dx, -dz, true);
    }
    come(e, how, P, delay = 0) {
      if (!this.paths) return super.come(e, how, P, delay);
      const C = this.world.lock ?? P, q = this.paths.reach(C.x, C.z, e.x, e.z);
      e.x = q.x;
      e.z = q.z;
      this.world.clampPos(e, e.r);
      if (how !== 'sky' && e.kind !== 'fledge') return super.come(e, 'pop', P, delay);
      super.come(e, 'sky', P, delay);
      // out of the air over the same floor
      e.x0 = C.x + (e.x - C.x) * 0.6;
      e.z0 = C.z + (e.z - C.z) * 0.6;
      e.y0 = rand(6, 10);
    }

    /* ---------- the small ones ---------- */
    plot(here) {
      if (!this.paths) return super.plot(here);
      this.way = []; // no islands, and no bridges between them
    }
    drift(e, d, dx, dz, here, t) {
      if (this.paths && !this.boss && !(e.fear > 0)) {
        const prey = e.prey?.on && d > 3.4 ? e.prey : null, way = this.track(e, prey?.x ?? this.p.x, prey?.z ?? this.p.z, d, 0.05);
        e.on = way ? -1 : here;
        if (way) {
          const v = e.d.spd * e.sp * 1.15, X = way.x - e.x, Z = way.z - e.z, l = hypot(X, Z) || 1;
          e.wx = (X / l) * v;
          e.wz = (Z / l) * v;
          if (way.lost && (e.far = (e.far || 0) + 0.05) > LOST_AFTER && e.pack !== 'tide') e.st = 'idle';
          return;
        }
      }
      super.drift(e, d, dx, dz, here, t);
    }
    keep(e, kv) {
      if (!this.paths || this.world.lock) return super.keep(e, kv);
      if (!this.paths.free(this.paths.square(e.x, e.z))) this.world.clampPos(e, e.r);
    }

    /* ---------- the picture ---------- */
    get footing() {
      return this.paths ? this.world.lay.ground(this.p.x, this.p.z) : super.footing;
    }
    film(dur, at, tin, tout) {
      if (!this.paths) return super.film(dur, at, tin, tout);
      super.film(dur, (k) => {
        const a = [...at(k)], y = floorAt(a[3], a[5]);
        a[1] += y;
        a[4] += y;
        return a;
      }, tin, tout);
    }
    view() {
      if (!this.paths || this.mode === 'title') return super.view();
      const { scene, hero, world } = this, moved = [], B = this.boss?.B ?? this.outro?.B;
      const own = this.footing, court = B ? floorAt(B.x, B.z) : own, mine = new Set([hero.root, hero.cape?.m, this.trail.m]);
      const lift = (o, y) => {
        if (!y) return;
        if (o.matrixAutoUpdate) o.position.y += y;
        else {
          o.matrix.elements[13] += y;
          o.matrixWorldNeedsUpdate = true;
        }
        moved.push(o, y);
      };
      // what is laid out in the world itself stays at the origin, and goes up with whoever it belongs to
      for (const o of scene.children)
        if (o !== world.g && !o.isLight && !o.userData.still) lift(o, mine.has(o) ? own : o.position.x || o.position.z ? floorAt(o.position.x, o.position.z) : court);
      for (const o of world.g.children) if (!this.rooted.has(o)) lift(o, floorAt(o.position.x, o.position.z));
      hole.value.set(1, 0.88, this.rise || 0);
      super.view();
      for (let i = 0; i < moved.length; i += 2) {
        const o = moved[i], y = moved[i + 1];
        if (o.matrixAutoUpdate) o.position.y -= y;
        else {
          o.matrix.elements[13] -= y;
          o.matrixWorldNeedsUpdate = true;
        }
      }
      // whoever asks a bone where it is must hear it from the flat plan
      hero.root.updateMatrixWorld(true);
      this.boss?.m.root.updateMatrixWorld(true);
    }
  };
