import { T, clamp } from './gfx.js';
import { sfx } from './audio.js';
import { DANGER, DROP } from './fx.js';
import { shed } from './ruler_fx.js';
import { distance, offset, point } from './court_moves.js';
import { aroundBasin, remember, vaultPath } from './court_rules.js';
import { ease, effect, scenery, CourtTurn, WATER } from './court_stage.js';
import { echo, releaseDoubles } from './guest_echo.js';
import { prop, propHere } from './realmprops.js';

const LEVEL = 0.93;
const TAU = Math.PI * 2;
function fountain(g, e) {
  const group = scenery(g, e, new T.Group());
  group.position.set(e.x, 0, e.z);
  const built = propHere('basin');
  function layer(geo, material, height) {
    const part = new T.Mesh(geo, material);
    part.position.y = height;
    part.receiveShadow = true;
    group.add(part);
    return part;
  }
  if (built) {
    group.add(prop('basin'));
  } else {
    const marble = new T.MeshStandardMaterial({ color: 0x425068, roughness: 0.58 });
    const brass = new T.MeshStandardMaterial({ color: 0xe1ae5a, metalness: 0.68, roughness: 0.33 });
    const quicksilver = new T.MeshStandardMaterial({ color: 0x9ee5ff, emissive: 0x19315e, metalness: 0.83, roughness: 0.19 });
    layer(new T.CylinderGeometry(2.68, 3.06, 0.38, 32), marble, 0.16);
    layer(new T.CylinderGeometry(2.72, 2.55, 0.54, 32), marble, 0.61);
    layer(new T.CylinderGeometry(2.69, 2.69, 0.09, 64), quicksilver, LEVEL - 0.045);
    for (const [r, tube, h] of [[2.73, 0.1, 0.34], [2.7, 0.15, 0.95], [2.48, 0.035, 0.96]]) {
      layer(new T.TorusGeometry(r, tube, 8, 64), brass, h).rotation.x = Math.PI / 2;
    }
    const stone = new T.OctahedronGeometry(0.14);
    for (let i = 0; i < 16; i++) {
      const pin = layer(stone, brass, 0.63);
      pin.position.x = 2.68 * Math.sin(TAU * i / 16);
      pin.position.z = 2.68 * Math.cos(TAU * i / 16);
      pin.scale.y = 1.7;
      pin.rotation.y = TAU * i / 16;
    }
  }
  const ripples = [0, 1, 2].map(() => {
    const q = layer(new T.RingGeometry(0.967, 1, 56),
      new T.MeshBasicMaterial({ color: WATER, transparent: true, depthWrite: false }), LEVEL + 0.018);
    q.rotation.x = -Math.PI / 2;
    return q;
  });
  return (time, dt) => {
    ripples.forEach((q, i) => {
      const v = (time * 0.7 + i / ripples.length) % 1;
      q.scale.setScalar(0.86 + (built ? 1.18 : 1.72) * v);
      q.material.opacity = (1 - v) * 0.8;
    });
    if (Math.random() < dt * 22) {
      const at = offset(e.B, Math.random() * TAU, 1.45 + Math.random() * 0.58);
      g.fx.mote(at.x, LEVEL + 0.15, at.z, { c: WATER, s: 0.12, vy: 1.7, g: 5, l: 0.48 });
    }
  };
}

function sweep(m) {
  m.wind('sweep', 1.25, 1.9);
  m.fan(m.e, m.yaw, 7.8, 1.75, 1.25);
  m.end(1.9);
}
function slam(m) {
  m.wind('slam', 1.32, 1.98, 'slam');
  const end = offset(m.e, m.yaw, 9.1);
  m.line(m.e, end, 4, 1.32, 1.2);
  m.at(1.32, () => {
    m.g.fx.crack(end.x, end.z, 4, 1.8, 0.6, 0x0f1d28);
    m.g.shake(0.52);
  });
  m.end(1.98);
}

function slap(m) {
  const { e, g, B } = m;
  m.wind('slap', 1.06, 1.78);
  m.pulse(e, 3.6, 1.06);
  m.at(1.06, () => {
    const reach = B.r + distance(e, B) + 1;
    const radius = (u) => 2.8 + (reach - 2.8) * u;
    // The water is his. The red line at the foot of it is where it hurts.
    const { x, z } = e, seed = Math.random();
    effect(m, null, 1.74, (u) => {
      const r = radius(u), up = Math.min(1, u * 8 + 0.4) * (1.7 - 0.7 * u);
      g.fx.wall(x, z, 0, TAU, r * 0.97, up, u * 0.55, 0x2f6f96, 0xe2f7ff, 1, seed);
      g.fx.wall(x, z, 0, TAU, r, 0.42, u * 0.55, DANGER, 0xffb09a, 1, seed + 0.4);
      for (let i = 0; i < 2; i++) {
        const a = Math.random() * TAU;
        g.fx.mote(x + Math.sin(a) * r, up * 0.8, z + Math.cos(a) * r, { k: DROP, c: i ? 0xffffff : 0x9fdcf5, vx: Math.sin(a) * 5, vz: Math.cos(a) * 5, vy: 2.4, g: 13, s: 0.24, l: 0.6 });
      }
    });
    let last = radius(0);
    m.during(1.74, (u) => {
      const r = radius(u), inside = (x, z) => {
        const d = Math.hypot(e.x - x, e.z - z);
        return d >= last * 0.92 && d <= r;
      };
      const contact = inside(m.p.x, m.p.z);
      g.blow(e, inside, e.dmg, 'boss', 'wave');
      last = r;
      if (contact) return false;
    });
    g.fx.sparks(e.x, 1.15, e.z, 26, [WATER, 0xebfcff], 12);
    g.shake(0.65);
    sfx('big');
  });
  m.end(2.95);
}

function mirror(m) {
  const { e } = m;
  if (!e.actions.length) return slap(m);
  // Copy the sequence before the first puddle. Moves made during the replay
  // feed the next one, never a later double in this one.
  const moves = e.actions.map((a) => ({ ...a, to: point(a.to) }));
  const span = (moves.length - 1) * 1.02 + 1.75;
  let caught = false;
  m.cue('mirror', span);
  e.replay = moves;
  if (e.onFoot) e.fix = false; // keep closing while his doubles attack
  moves.forEach((a, i) => m.at(i * 1.02, () => {
    e.notice = 'Reflection ' + (i + 1) + ' / ' + moves.length;
    echo(m, a, i, (hit) => { if (hit) caught = true; });
  }));
  m.at(span, () => {
    if (caught) return m.end(0.12);
    e.fix = true;
    e.notice = 'Exposed';
    m.cue('slump', 1.6);
    m.exposed(1.6 * m.q);
    m.end(1.6, 0.4);
  });
  e.next = (span + 1) * m.q;
}

function vault(g, e) {
  releaseDoubles(g);
  const m = new CourtTurn(g, e), impact = 1.64;
  e.vuln = e.sag = e.vx = e.vz = 0;
  e.immune = true;
  e.notice = 'Over the rim';
  e.landing = offset(e.B, m.yaw, clamp(distance(e.B, m.p), 5.7, e.B.r - 3.5));
  m.wind('vault', impact, 2.44, 'slam');
  m.at(impact * 0.43, () => {
    g.fx.crest(e.B.x, e.B.z, 1, 2.6, 4.2, 0x2f6f96, 0xe2f7ff, { of: 0, dur: 0.75, lean: 0.15, y: LEVEL - 0.1 });
    g.fx.scatter(DROP, e.B.x, LEVEL + 0.4, e.B.z, 40, [0xbfeeff, 0x7fcbe8, 0xffffff], 10, { r: 2, up: 1.5, g: 14, drag: 0.6, s0: 0.16, s1: 0.4 });
    g.fx.ring(e.B.x, e.B.z, 3, WATER, 0.52, LEVEL + 0.08);
    sfx('heavy');
  });
  // Lock the mark once. Rolling away after he commits should always work.
  m.pulse(e.landing, 3.5, impact, 1, () => {
    e.x = e.landing.x;
    e.z = e.landing.z;
    e.r = e.d.r * 1.5;
    e.onFoot = true;
    e.immune = false;
    e.m.level = 0;
    e.notice = '';
    g.world.solids.push(e.basin);
    shed(g, e, 0.6, 26, 9);
    g.shake(0.7);
    sfx('land');
  });
  m.end(2.44, 1.45);
}

export const guest = {
  intro: 2.55, death: 2.5, settle: 0.95,
  change: vault,
  walk(g, e, go) {
    if (!e.onFoot) return;
    const yaw = aroundBasin(e, g.p, e.basin, e.basin.r + e.r * 0.8);
    go(yaw, e.d.spd * e.sp);
  },
  outro(g, e) {
    if (e.onFoot) g.fx.splat(e.x, e.z, 4.4, 0x3f86ab, 0xe9faff, guest.death + guest.settle + 1.2);
  },
  start(g, e) {
    e.actions = [];
    e.x = e.B.x;
    e.z = e.B.z;
    e.r = 2.9;
    e.size *= 1.5;
    // The camera normally frames a waist-high target in the pool. Back
    // away before the apex, with extra room for a leap across the court.
    e.d = { ...e.d };
    e.frame = (move, u) => {
      const vaulting = move === 'vault';
      const up = vaulting ? ease(Math.min(1, u / 0.17)) : Number(!!e.onFoot);
      const airborne = vaulting ? 1 - ease(clamp((u - 0.44) / 0.5, 0, 1)) : 0;
      const far = Math.max(0, Math.abs(g.p.z - e.m.root.position.z) - 7);
      e.m.tall = up * 1.65;
      e.d.zoom = 1 + up * (0.16 + 0.55 * airborne) + far * 0.065;
    };
    e.phaseFloor = e.max * 0.5;
    e.basin = { ...point(e.B), r: 2.8 };
    // Mirror a right-handed rig in local space so the sword and free hand
    // swap sides without reversing the direction of a marked attack.
    if (!e.m.host?.lefty && !e.m.leftHanded) e.m.body.scale.x *= -1;
    e.m.level = LEVEL;
    e.m.rim = 1.1;
    e.water = fountain(g, e);
    const world = g.world;
    e.cleanup = () => {
      releaseDoubles(g);
      const i = world.solids.indexOf(e.basin);
      if (i === -1) return;
      world.solids.splice(i, 1);
      world.rockN = -1;
      g.rocks = null;
    };
    const free = e.m.free;
    e.m.free = () => { e.cleanup(); free(); };
    e.notice = 'The basin stirs';
    g.after(0.6, () => {
      if (g.boss !== e) return;
      e.m.move = 'slam';
      e.m.atk = 0.74;
      g.fx.ring(e.x, e.z, 2.6, WATER, 1.2, LEVEL + 0.05);
      sfx('spill', 1, g.pan(e.x));
    });
    g.after(1.88, () => {
      if (g.boss !== e) return;
      g.fx.sparks(e.x, LEVEL, e.z, 30, [WATER, 0xffffff], 10);
      e.notice = '';
    });
  },
  update(g, e) {
    if (!e.onFoot) {
      e.x = e.B.x;
      e.z = e.B.z;
    }
    remember(e, g.p.act, g.p, g.hero.face, g.st.area);
  },
  turn(m, n) {
    const order = m.two ? [mirror, slam, mirror, slap, mirror, sweep] : [sweep, mirror, slam, slap, mirror];
    order[n % order.length](m);
  },
  animate(e, { move, progress: u }, t, dt) {
    const root = e.m.root;
    e.water(t, dt);
    if (move === 'vault') {
      const { travel, y } = vaultPath(u, LEVEL - 1.46 * e.size);
      root.position.set(e.B.x + (e.landing.x - e.B.x) * travel, y, e.B.z + (e.landing.z - e.B.z) * travel);
    }
    e.frame(move, u);
    if (e.onFoot || move === 'vault') return;
    let depth = e.rigged ? 1.46 / e.m.h : 0.51;
    if (move === 'enter') depth += 0.68 * (1 - ease(clamp((u - 0.16) / 0.84, 0, 1)));
    if (!e.rigged && move === 'slump') {
      const lean = Math.sin(Math.PI * u) ** 0.55;
      depth += 0.08 * lean;
      root.rotation.x = 0.5 * lean;
    }
    if (!e.rigged && move === 'death') {
      const melt = ease(clamp((u - 0.27) / 0.73, 0, 1));
      root.rotation.x = 0.48 * ease(Math.min(1, u * 3));
      depth += melt * 0.7;
    }
    root.position.y = LEVEL - e.m.h * e.size * depth;
  },
};
