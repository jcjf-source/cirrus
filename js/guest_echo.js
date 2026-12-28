// The Guest's doubles are real copies of the equipped hero, animated
// with the same clips. They never become foes and never call player skills.
import { T, clamp } from './gfx.js';
import { Hero } from './hero.js';
import { heroLook, swordLook } from './items.js';
import { sfx } from './audio.js';
import { DROP } from './fx.js';
import { direction, offset } from './court_moves.js';
import { echoShape, inFan } from './court_rules.js';
import { inLane } from './shelf.js';
import { WATER, ease } from './court_stage.js';

export function releaseDoubles(g) {
  for (const h of g.doubles ?? []) h.root.removeFromParent();
}

export function double(g, index) {
  // Keep two overlapping echoes or three riddle reflections just as we
  // keep the Armoury's mannequin, removing both from the scene between casts.
  g.doubles ??= [];
  if (!g.doubles[index]) {
    const h = new Hero(new T.Group(), false, g.s.job);
    h.chrome = new T.MeshStandardMaterial({
      color: 0xcce8ff, emissive: 0x233d65, metalness: 0.86, roughness: 0.18, side: T.DoubleSide,
    });
    h.skins.body.material = h.chrome;
    h.sil.visible = h.bladeSil.visible = false;
    h.cape.m.removeFromParent();
    g.doubles[index] = h;
  }
  const h = g.doubles[index], gear = g.s.gear;
  h.wear(heroLook(gear));
  h.cape.m.visible = false;
  h.setSword(swordLook(gear.sword), gear.sword.rarity);
  h.sword.children[0].material = h.chrome;
  h.stop();
  h.tumble = h.spin = h.lift = h.over.x = h.over.v = 0;
  g.scene.add(h.root);
  return h;
}

function perform(m, a, index) {
  const { g } = m, h = double(g, index % 2);
  h.yaw.x = h.face = h.lastFace = a.face;
  h.yaw.v = 0;
  h.px = a.x;
  h.pz = a.z;
  h.root.position.set(a.x, -2.5, a.z);
  const travel = !a.bell && (a.id === 'dodge' || a.id === 'leap' || (a.id === 'whirl' && !a.bow));
  const start = a.id === 'leap' ? 0.44 : a.id === 'dodge' ? 0.56 : a.id === 'whirl' ? 0.42 : 0.68;
  const duration = a.id === 'dodge' ? 0.44 : a.id === 'leap' ? 0.78 : a.id === 'whirl' ? 1.1 : 0.7;
  let played = false;
  m.e.marks.push(g.fx.splat(a.x, a.z, 1.75, 0x3f86ab, 0xe9faff, 1.68 * m.q));
  m.during(1.68, (u, dt) => {
    const time = u * 1.68;
    if (!played && time >= start) {
      played = true;
      if (a.bow) h.drawBow({ id:a.id, at:(1-start)/duration, dur:duration, t:0, fired:false });
      else h.play(a.clip, duration * m.q);
    }
    if (a.bow && h.bowAction) {
      h.bowAction.t = time - start;
      h.bowAction.fired = time >= 1;
    }
    const v = clamp((time - start) / (1 - start), 0, 1);
    if (travel) {
      h.root.position.x = a.x + (a.to.x - a.x) * v;
      h.root.position.z = a.z + (a.to.z - a.z) * v;
    }
    h.root.position.y = -2.65 * (1 - ease(clamp(time / 0.52, 0, 1)) + ease(clamp((time - 1.24) / 0.44, 0, 1)));
    if (a.id === 'leap' && !a.bow && !a.bell) h.lift = 3.3 * Math.sin(Math.PI * v);
    if (a.id === 'dodge') h.tumble = ease(v) * 2 * Math.PI;
    if (a.id === 'whirl' && !a.bow && !a.bell) h.spin = Math.max(0, time - start) * 17;
    h.update(dt, g.time, 0);
    if (u === 1) h.root.removeFromParent();
  });
}

export function echo(m, a, index, result) {
  const { g, e, p } = m;
  perform(m, a, index);
  const shape = echoShape(a);
  if (!shape) {
    g.fx.ring(a.x, a.z, 1.5, WATER, 0.5);
    return;
  }
  const { kind, at, ...size } = shape;
  if (kind === 'arrows') {
    for (const {x,z,len,w,yaw} of shape.lanes) m.mark('line', x, z, { len, w, yaw, dur: 1 });
    m.at(1, () => {
      for (const {x,z,len,w,yaw} of shape.lanes)
        g.fx.lance(x, z, yaw, len, w, 0x2f6f96, 0xeafaff, { dur: .38, y: 1.1 });
      sfx('bow', a.id === 'fissure' ? 3 : 0, g.pan(a.x));
      result(g.blow(a, (x,z) => shape.lanes.some(l => inLane(l,x,z)), e.dmg, 'boss', 'echo-' +
        (a.id === 'attack' && a.n === 2 ? 'heavy' : a.id)));
    });
    return;
  }
  m.mark(kind, at.x, at.z, { ...size, dur: 1 });
  m.at(1, () => {
    let inside;
    if (kind === 'cone') {
      inside = (x, z) => inFan(at, size.yaw, size.r, size.half, x, z);
      g.fx.arc(at.x, 1, at.z, size.yaw, size.r, size.half * 2, a.n ? 1 : -1, 0x2a688e, 0xeafaff);
    } else if (kind === 'line') {
      const lane = { ...size, x: at.x, z: at.z };
      inside = (x, z) => inLane(lane, x, z);
      for (let i = 1; i < size.len; i++) {
        const pos = offset(at, size.yaw, i);
        if (i % 2) g.fx.scatter(DROP, pos.x, 0.4, pos.z, 2, [WATER, 0xffffff], 5, { up: 1.4, g: 13, s0: 0.14, s1: 0.3 });
      }
      g.fx.lance(at.x, at.z, size.yaw, size.len, size.w ?? 2, 0x2f6f96, 0xeafaff, { dur: 0.45, y: 0.7 });
      g.fx.ridge(at.x, at.z, size.yaw, size.len, size.w ?? 2, { n: 6, s: 0.55 });
    } else {
      inside = (x, z) => Math.hypot(x - at.x, z - at.z) <= size.r;
      g.fx.crest(at.x, at.z, size.r * 0.3, size.r * 0.96, a.id === 'night' ? 3 : 1.7, 0x2f6f96, 0xe2f7ff, { of: 0, lean: 0.4 });
      g.fx.blast(at.x, at.z, size.r * 1.2, 0x255a7c, 0xd6f3ff);
      g.fx.ring(at.x, at.z, size.r, 0xbfeeff, 0.3);
      if (a.id === 'night') g.fx.beam(at.x, at.z, 0.7, WATER, 0.35, 10);
      if (a.id === 'whirl') g.fx.arc(at.x, 1.1, at.z, a.face, size.r, Math.PI * 2, 1, 0x2a688e, 0xeafaff);
    }
    sfx(kind === 'circle' ? 'boom' : 'swing', 0.7, g.pan(at.x));
    const hit = g.blow(at, inside, e.dmg, 'boss', 'echo-' + (a.id === 'attack' && a.n === 2 ? 'heavy' : a.id));
    if (a.id === 'chain') g.fx.chainTo(at, p.x, p.z);
    if (hit && (a.id === 'chain' || a.id === 'roar')) {
      const yaw = direction(at, p), impulse = a.id === 'chain' ? -24 : 24;
      p.vx += Math.sin(yaw) * impulse;
      p.vz += Math.cos(yaw) * impulse;
    }
    result(hit);
  });
}
