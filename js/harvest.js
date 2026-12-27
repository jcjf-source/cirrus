// Fruit and thorns belong to this one voyage. Neither is a monster or a
// loot roll. Their visuals are owned by FX and leave with the island.
import { T, clamp } from './gfx.js';
import { sfx } from './audio.js';
import { hitsKnot } from './court_rules.js';
import { gap, segmentGap } from './orchard.js';
import { pear, stake, bramble, groundBand, HONEY, BLOOM, LEAF } from './orchard_props.js';

export function grove(g) {
  return g.world.harvests ??= { fruit: [], hedges: [] };
}

export function dropFruit(g, pos, seconds = 9, options = {}) {
  const f = { x: pos.x, z: pos.z, fruit: true, age: 0, ...options };
  const m = new T.Group(), body = pear(f.skin), band = groundBand(1.16, 1.04, f.colour ?? HONEY);
  m.add(body, band);
  m.position.set(f.x, 0, f.z);
  f.fx = g.fx.add(m, seconds, (u) => {
    body.rotation.y = u * 4.7;
    body.position.y = 0.08 + 0.09 * Math.sin(13 * u);
    band.material.opacity = 0.74 + 0.23 * Math.cos((u < 0.72 ? 33 : 92) * u);
    body.scale.setScalar(0.91 + 0.08 * Math.sin(17 * u));
  });
  grove(g).fruit.push(f);
  return f;
}

export function pickFruit(g, f, taker) {
  if (f.gone || f.fx.dead) return false;
  f.gone = true;
  g.fx.kill(f.fx);
  g.fx.sparks(f.x, 0.68, f.z, 14, [f.colour ?? HONEY, 0xfff0c5], 5);
  if (f.picked) f.picked(taker, f);
  else if (taker === g.p) {
    const gain = Math.min(10, 100 - taker.um);
    taker.um += gain;
    g.num(taker, gain > 0 ? '+' + Math.round(gain) + ' Umbra' : 'Harvested', 'heal');
    sfx('ready', 0.65);
  }
  return true;
}

export function plantHedge(g, e, plan) {
  const h = { ...plan, owner: e, age: 0, early: e.w, live: false, next: 0 };
  const root = new T.Group(), vine = bramble();
  root.add(vine);
  vine.position.set(h.lane.x, 0, h.lane.z);
  vine.rotation.y = h.lane.yaw;
  for (const q of h.ends) {
    const end = stake(), band = groundBand(q.r + 0.1, q.r - 0.03, HONEY);
    end.position.set(q.x, 0, q.z);
    end.rotation.y = h.lane.yaw - Math.PI / 2;
    band.position.set(q.x, 0.14, q.z);
    root.add(end, band);
  }
  h.fx = g.fx.add(root, h.early + 6.5, () => {
    const k = h.live ? 1 : clamp(h.age / h.early, 0, 1);
    vine.scale.set(1, h.live ? 1 : 0.24 * k, h.lane.len * Math.max(0.01, k));
    for (let i = 1; i < root.children.length; i += 2) root.children[i].scale.y = Math.min(1, 0.05 + h.age * 6);
  });
  e.hedge = h;
  grove(g).hedges.push(h);
  return h;
}

export function removeHedge(g, h, sound = false) {
  if (!h || h.gone) return;
  h.gone = true;
  g.fx.kill(h.fx);
  if (h.owner.hedge === h) h.owner.hedge = null;
  if (sound) {
    for (const end of h.ends) g.fx.shards(end.x, 1, end.z, 12, [BLOOM, HONEY, LEAF], 7);
    sfx('shatter', 0.7, g.pan(h.x));
  }
}

export function cutHedges(g, x, z, r, face) {
  for (const h of grove(g).hedges) {
    if (h.gone || !h.ends.some((end) => hitsKnot(end, x, z, r, face))) continue;
    const early = !h.live;
    removeHedge(g, h, true);
    if (early) {
      const e = h.owner;
      g.cancel(e);
      e.stun = e.vuln = 1.5;
      g.num(e, 'Severed', 'crit');
    }
  }
}

export function cancelOrchard(g, e) {
  g.fx.kill(e.crop?.fx);
  e.crop = null;
  if (e.hedge && (!e.hedge.live || e.dead || e.st === 'idle')) removeHedge(g, e.hedge);
}

export function tendOrchard(g, dt) {
  const field = grove(g), p = g.p;
  const ended = p.dead || g.bossDead;
  for (const f of field.fruit) {
    if (f.gone) continue;
    if (ended || f.fx.dead || (g.boss && g.boss !== f.boss)) {
      f.gone = true;
      g.fx.kill(f.fx);
      continue;
    }
    f.age += dt;
    if (f.age >= (f.ripe ?? 0.42) && gap(p, f) <= 1.16) pickFruit(g, f, p);
  }
  for (const h of field.hedges) {
    if (h.gone) continue;
    const e = h.owner;
    if (ended || g.boss || h.fx.dead || e.dead || e.st === 'idle') {
      removeHedge(g, h);
      continue;
    }
    h.age += dt;
    if (!h.live) continue;
    // A hedge is hazardous but never a solid wall. A roll can cross it.
    h.next -= dt;
    if (h.next <= 0 && segmentGap(h.lane, p) <= h.lane.w / 2 && !p.dead) {
      g.blow(e, (x, z) => segmentGap(h.lane, { x, z }) <= h.lane.w / 2, e.dmg, 'enemy', 'hedge');
      h.next = 1.15;
      g.fx.sparks(p.x, 0.5, p.z, 8, [BLOOM], 5);
    }
    if (!e.dead && segmentGap(h.lane, e) <= h.lane.w / 2) {
      removeHedge(g, h, true);
      g.cancel(e);
      e.stun = e.vuln = 2.4;
      g.num(e, 'Entangled', 'crit');
      g.harm(e, e.max * 0.32);
    }
  }
  if (field.fruit.some((f) => f.gone)) field.fruit = field.fruit.filter((f) => !f.gone);
  if (field.hedges.some((h) => h.gone)) field.hedges = field.hedges.filter((h) => !h.gone);
}
