import { T, clamp } from './gfx.js';
import { sfx } from './audio.js';
import { BITE, PEAR_RADIUS, HOOK, REACH, gap, hedgePlan, meal, nearest, graftHit, segmentGap } from './orchard.js';
import { grove, dropFruit, pickFruit, plantHedge, removeHedge } from './harvest.js';
import { pear, bramble, mouth, poseBite, graftRing, HONEY, BLOOM, LEAF } from './orchard_props.js';
import { inLane } from './shelf.js';
import { follow } from './attack_shapes.js';

const { sin, cos, PI, atan2 } = Math;
const aim = (a, b) => atan2(b.x - a.x, b.z - a.z);
const point = (p) => ({ x: p.x, z: p.z });
const open = (x) => !x.gone && !x.fx.dead;

function recover(g, e, delay, cd) {
  g.fx.kill(e.crop?.fx);
  e.crop = null;
  e.m.atk = 1;
  g.land(e, delay);
  e.cd = cd;
}

// The pear and its shadow move together until the Cherub lets go. Nothing
// can redirect either of them once the last part of the warning begins.
function cherub(g, e, dt, d, ang, go, speed) {
  if (e.st === 'chase') {
    if (d > 10) return go(ang, speed);
    if (e.cd > 0 || !g.may(e, 'shot', 0.32)) {
      if (d < 5) go(ang + PI, speed * 0.72);
      else go(ang + PI / 2, speed * 0.4);
      return;
    }
    e.face = ang;
    e.m.move = 'blow';
    const c = e.crop = { move: 'drop', at: point(g.p) };
    g.wind(e, 1.65);
    const fruit = e.m.throwPear?.() ?? pear('thorn');
    const from = e.m.pearAt?.(new T.Vector3()) ?? new T.Vector3(e.x, 2.7, e.z);
    const tilt = e.m.host?.j.pear?.getWorldQuaternion(new T.Quaternion());
    c.fx = g.fx.add(fruit, e.w + 0.1, () => {
      const t = clamp(1 - e.w / e.w0, 0, 1), fly = Math.min(1, t / 0.58);
      const y = from.y + (5.2 - from.y) * sin(fly * PI / 2) - 5.2 * (Math.max(0, t - 0.58) / 0.42) ** 2;
      fruit.position.set(from.x + (c.at.x - from.x) * fly, y, from.z + (c.at.z - from.z) * fly);
      fruit.rotation.set(0, t * PI * 2, 0);
      if (tilt) fruit.quaternion.slerp(tilt, 1 - fly);
    });
    e.tele = g.fx.decal('circle', c.at.x, c.at.z, { dur: e.w, r: PEAR_RADIUS, track: (m) => m.position.set(c.at.x, 0.08, c.at.z) });
    g.tip('cherub', 'Lead the pear over a foe. Move when its shadow stops. Collect the gold fruit for Umbra.');
    return;
  }
  const c = e.crop;
  if (!c) return;
  if (e.w > 0.42 * e.w0) Object.assign(c.at, point(g.p));
  else if (!c.locked) {
    c.locked = true;
    g.fx.ring(c.at.x, c.at.z, PEAR_RADIUS, HONEY, 0.22);
    sfx('ready', 0.42, g.pan(c.at.x));
  }
  if (e.w > 0) return;
  const q = c.at;
  recover(g, e, 0.85, 3.2);
  g.blow(e, (x, z) => Math.hypot(x - q.x, z - q.z) <= PEAR_RADIUS, e.dmg, 'enemy', 'fruit');
  g.fx.shards(q.x, 0.58, q.z, 20, [BLOOM, LEAF, HONEY], 7);
  g.fx.ring(q.x, q.z, PEAR_RADIUS, BLOOM, 0.31);
  sfx('boom', 0.72, g.pan(q.x));
  // An aimed bomb can break the Gardener's channel or stagger the Hart.
  for (const f of [...g.foes]) {
    if (f === e || f.dead || f.enter || f.horde || f.kind === 'boss' || f.born > 0 || gap(q, f) > PEAR_RADIUS) continue;
    g.harm(f, e.dmg * 2);
    if (!f.dead && f.kind !== 'maw') {
      g.cancel(f);
      f.stun = Math.max(f.stun, 0.85);
    }
  }
  dropFruit(g, q);
}

function gardener(g, e, dt, d, ang, go, speed) {
  if (e.st === 'chase') {
    if (d > 10) return go(ang, speed);
    if (e.cd > 0 || !g.may(e, 'shot', 0.4)) {
      if (d < 4) go(ang + PI, speed);
      else go(ang + PI / 2, speed * 0.38);
      return;
    }
    const w = g.world, p = g.p, B = w.lay.P[w.platformAt(p.x, p.z)];
    const plan = d >= 4 && !e.hedge && hedgePlan(e, p, B, w.solids);
    e.face = ang;
    if (plan && segmentGap(plan.lane, e) > 1.1) {
      e.crop = { move: 'plant' };
      e.m.move = 'halo';
      g.wind(e, 1.55);
      plantHedge(g, e, plan);
      const q = plan.lane;
      e.tele = g.fx.decal('line', q.x, q.z, { ...q, dur: e.w });
      g.tip('gardener', 'Cut a gold stake or drive the Gardener into the hedge.');
    } else {
      e.crop = { move: 'thorn' };
      e.m.move = 'blow';
      g.wind(e, 0.9, 'cone', { r: 11, half: 0.36, yaw: ang, track: follow(e) });
    }
    return;
  }
  if (e.w > 0 || !e.crop) return;
  if (e.crop.move === 'plant') {
    if (e.hedge) {
      e.hedge.live = true;
      for (const q of e.hedge.ends) g.fx.sparks(q.x, 1.3, q.z, 12, [BLOOM, HONEY], 5);
      sfx('heavy', 0.7, g.pan(e.hedge.x));
    }
    recover(g, e, 0.65, 2.9);
  } else {
    for (const dir of [-0.3, 0, 0.3]) g.shoot(e.x, e.z, e.face + dir, 9, e.dmg * 0.75, 0.28, { telegraph: 'enemy', shooter: e.kind, champion: e.elite?.id, move: 'thorn' });
    sfx('bolt', 0.7, g.pan(e.x));
    recover(g, e, 0.72, 2.15);
  }
}

function maw(g, e, dt, d, ang, go, speed) {
  if (e.st === 'chase') {
    const food = nearest(grove(g).fruit, e, 7.2, open);
    if (!food && d > 6.7) return go(ang, speed);
    if (e.cd > 0 || !g.may(e, 'melee', 0.42)) return;
    const at = point(food || g.p);
    e.face = aim(e, at);
    e.m.move = 'slam';
    g.wind(e, 1.25);
    const jaw = mouth(), c = e.crop = { move: 'bite', at };
    jaw.position.set(at.x, 0, at.z);
    const duration = e.w + 0.25, impact = e.w / duration;
    c.fx = g.fx.add(jaw, duration, (u) => poseBite(jaw, u, impact));
    e.tele = g.fx.decal('circle', at.x, at.z, { r: BITE, dur: e.w });
    g.tip('maw', 'When the petals draw together, lure a foe into the bite. A fed Maw stops to chew.');
    return;
  }
  if (!e.crop || e.w > 0) return;
  const q = e.crop.at, food = meal(e, q, grove(g).fruit.filter(open), g.foes);
  // Only an interrupted bite disappears immediately. Once it lands the
  // teeth have a quarter second to retract, even if the Maw starts chewing.
  e.crop.fx = null;
  recover(g, e, food ? 3.4 : 0.95, food ? 4 : 2.6);
  g.fx.ring(q.x, q.z, BITE, food ? HONEY : BLOOM, 0.38);
  g.fx.shards(q.x, 0.4, q.z, 20, [0xffefcb, 0x9b2946, BLOOM], 7);
  sfx('heavy', 1, g.pan(q.x));
  if (!food) {
    g.blow(e, (x, z) => Math.hypot(x - q.x, z - q.z) <= BITE, e.dmg, 'enemy', 'bite');
    g.shake(0.35);
    return;
  }
  if (food.fruit) pickFruit(g, food, e);
  else g.harm(food, Math.ceil(food.hp + food.shield + 1));
  e.vuln = e.chew = 3.4;
  g.num(e, 'Chewing', 'crit');
}

// A Hart can hook a ripe pear or tear a whole span from its stakes. The
// resource stays in play until it finishes feeding, so a theft interrupts it.
function graft(g, e, dt, d, ang, go, speed) {
  if (e.st === 'chase') {
    const { fruit, hedges } = grove(g);
    const food = nearest(fruit, e, 10, open) || nearest(hedges, e, 10, (h) => open(h) && h.live);
    if (food && e.cd <= 0) {
      const yaw = aim(e, food);
      if (gap(e, food) > 2.15) return go(yaw, speed);
      if (!g.may(e, 'rush', 0.3)) return;
      e.face = yaw;
      e.m.move = 'blow';
      e.crop = { move: 'feed', food };
      g.wind(e, 1.2);
      e.tele = g.fx.decal('circle', food.x, food.z, { r: 1.3, c: HONEY, dur: e.w });
      g.tip('graft', 'Steal the graft before the Hart feeds. If it takes hold, step inside its swing.');
    } else if (d > 6) go(ang, speed);
    else if (e.cd <= 0 && g.may(e, 'melee')) {
      e.face = ang;
      e.m.move = 'charge';
      const lane = { ...point(e), yaw: ang, len: 7, w: 2.7 };
      e.crop = { move: 'toss', lane };
      g.wind(e, 1.03, 'line', lane);
    }
    return;
  }
  const c = e.crop;
  if (!c) return;
  if (c.move === 'feed' && !open(c.food)) {
    recover(g, e, 1.6, 2);
    e.vuln = 1.6;
    g.num(e, 'Graft broken', 'crit');
    return;
  }
  if (e.w > 0) return;
  if (c.move === 'feed') {
    const f = c.food;
    if (f.fruit) pickFruit(g, f, e);
    else removeHedge(g, f, true);
    g.fx.kill(e.tele);
    e.m.move = 'slam';
    e.m.atk = 0;
    g.wind(e, 1.07);
    e.tele = graftRing(g, e);
    const trophy = f.fruit ? pear(f.skin) : bramble();
    if (!f.fruit) {
      trophy.rotation.y = PI / 2;
      trophy.scale.set(0.85, 0.86, 4);
    }
    const limb = new T.Group();
    limb.add(trophy);
    if (!f.fruit) trophy.position.x = -2;
    e.crop = { move: 'swing', fx: g.fx.add(limb, e.w + 0.1, () => {
      if (e.m.graftAt) {
        e.m.graftAt(limb.position);
        e.m.host.j.cradle.getWorldQuaternion(limb.quaternion);
      } else {
        limb.position.set(e.x + sin(e.face) * 1.12, e.m.h * e.size, e.z + cos(e.face) * 1.12);
        limb.rotation.y = e.face - 1 + 1.5 * e.m.atk;
      }
    }) };
    return;
  }
  if (c.move === 'swing') {
    g.blow(e, (x, z) => graftHit(Math.hypot(x - e.x, z - e.z)), e.dmg, 'enemy', 'graftSwing');
    g.fx.slash(e.x, 1.1, e.z, e.face, REACH, PI * 2, 1, { c: BLOOM, c2: HONEY });
    g.fx.ring(e.x, e.z, HOOK, HONEY);
    g.fx.shards(e.x, 1.8, e.z, 16, [BLOOM, LEAF], 9);
  } else {
    g.blow(e, (x, z) => inLane(c.lane, x, z), e.dmg, 'enemy', 'graftCharge');
    g.fx.slash(e.x, 0.85, e.z, e.face, 3, 1.4, 1, { c: BLOOM, c2: HONEY });
  }
  sfx('swing', 1, g.pan(e.x));
  recover(g, e, 1, 2.65);
}

export const orchardAI = { cherub, gardener, maw, graft };

export function poseOrchard(e) {
  const m = e.m, move = e.crop?.move;
  if (m.pearAt) m.pear = move === 'drop' ? false : e.st === 'rest' ? undefined : true;
  if (m.graftAt) m.feast = move === 'swing' ? 1 : 0;
  // An authored rig can read the same cue without changing attack timing.
  m.court ??= {};
  m.court.move = move ?? (e.chew > 0 ? 'chew' : 'idle');
  m.court.progress = move ? 0.6 * clamp(1 - e.w / e.w0, 0, 1) : e.chew > 0 ? 1 - e.chew / 3.4 : 0;
  if (e.kind === 'maw') {
    if (e.st === 'rest') e.chew = Math.min(e.chew || 0, Math.max(0, e.t));
    else e.chew = 0;
    if (!e.y && !m.host) m.root.position.y -= m.h * e.size * (e.chew ? 0.16 : 0.48);
  }
}
