// How the locals of the Thousand Lamps fight (js/lamplit.js has the rules). Wax lies about until it burns or sets, a wick lies where it was run,
// and a loose flame belongs to whoever is there first. All of it is on the island, in g.world.wax, and leaves with it.
// e.deed: what somebody is in the middle of, apart from their wind-up
import { T, GLOW } from './gfx.js';
import { leaping } from './combat_timing.js';
import { sfx } from './audio.js';
import { FLAME, PUFF } from './fx.js';
import { championReach } from './champions.js';
import { follow } from './attack_shapes.js';
import { POOL } from './fxkit.js';
import { SPILL, SPREAD, WICK, COAT, spill, wading, along, passing, champion, cracks } from './lamplit.js';

const { sin, cos, hypot, PI, atan2, min, max, random } = Math;
const FIRE = 0xff9a3a, TALLOW = 0xe6d8bb, HOT = 0xffd27a;
const gap = (a, b) => hypot(a.x - b.x, a.z - b.z), rnd = (a, b) => a + random() * (b - a);
export const waxOf = (g) => (g.world.wax ??= { pools: [], wicks: [], flames: [], wade: false });

/* ---------- what lies on the floor ---------- */
const keep = (o) => ((o.userData.keep = true), o);
// Wax that has run together: one flat square to each spill, and the shape of it is drawn by the shader. It sets as it spreads, and glows once it is lit
let slab, tallow;
function puddle(blobs) {
  slab ??= keep(new T.PlaneGeometry(1, 1).rotateX(-PI / 2));
  const mid = { x: 0, z: 0 }, b = [0, 1, 2, 3].map((i) => new T.Vector3(blobs[i]?.x ?? 1e4, blobs[i]?.z ?? 1e4, blobs[i]?.r ?? 0.01));
  for (const q of blobs) { mid.x += q.x / blobs.length; mid.z += q.z / blobs.length; }
  const wide = 2 * max(...blobs.map((q) => hypot(q.x - mid.x, q.z - mid.z) + q.r + 0.5));
  tallow ??= {
    vertexShader: 'varying vec2 vP; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `varying vec2 vP; uniform vec3 blobs[4]; uniform float grow, al, lit, now;
      float field(vec2 p){ float s=0.; for(int i=0;i<4;i++) s+=exp(-5.*(length(p-blobs[i].xy)-blobs[i].z*grow)); return log(s)/5.; }
      void main(){
        vec2 q=vP+.07*vec2(sin(vP.y*4.1+vP.x*1.7),sin(vP.x*3.7-vP.y*1.3)); float d=field(q); if(d<0.) discard;
        vec2 g=vec2(field(q+vec2(.05,0.))-d,field(q+vec2(0.,.05))-d)*20.; float edge=1.-smoothstep(0.,.26,d);
        // thick at the rim, where it has begun to set, and smooth inside
        vec3 n=normalize(vec3(-g.x*edge*1.5+.05*sin(vP.x*9.+vP.y*4.),1.,-g.y*edge*1.5+.05*sin(vP.y*8.-vP.x*5.)));
        float shine=pow(max(dot(n,normalize(vec3(-.35,.8,-.5))),0.),26.);
        float swirl=sin(length(vP-blobs[2].xy)*7.+3.*sin(vP.x*1.3+vP.y*2.1));
        vec3 wax=mix(vec3(.24,.18,.1),vec3(.44,.36,.24),smoothstep(0.,.34,d))*(.45+.55*n.y)*(1.+.05*swirl)+vec3(.55,.5,.4)*shine;
        // little tongues of it, nowhere quite the same
        vec2 r=vP*3.1; float f=0., a=.5; for(int i=0;i<4;i++){ r=mat2(.8,.6,-.6,.8)*r*1.7+vec2(now*1.3,-now*.9); f+=a*sin(r.x+1.7*sin(r.y)); a*=.6; }
        wax=mix(wax,mix(vec3(.55,.07,.01),vec3(1.9,.8,.18),smoothstep(-.5,.9,f))*mix(1.5,.75,smoothstep(0.,.5,d)),lit);
        gl_FragColor=vec4(wax,al*smoothstep(0.,.05,d)*mix(.93,.8,lit));
      }`,
    transparent: true, depthWrite: false,
  };
  const m = new T.Mesh(slab, new T.ShaderMaterial({ ...tallow, uniforms: { blobs: { value: b }, grow: { value: 0 }, al: { value: 1 }, lit: { value: 0 }, now: { value: 0 } } }));
  m.position.set(mid.x, 0.055, mid.z);
  m.scale.set(wide, 1, wide);
  m.renderOrder = -1;
  return m;
}
function pour(g, blobs, secs = 8) {
  const p = { blobs, age: 0, secs, lit: 0 }, m = puddle(blobs), u = m.material.uniforms;
  p.fx = g.fx.add(m, secs, (t) => {
    const s = t * secs, k = min(1, s * 3.2);
    u.now.value = s;
    u.grow.value = 0.35 + 0.65 * (1 - (1 - k) ** 3);
    u.al.value = min(1, (secs - s) * 1.4, p.lit > 0 ? p.lit * 2 : 1);
    u.lit.value += ((p.lit > 0 ? 1 : 0) - u.lit.value) * 0.16;
  });
  waxOf(g).pools.push(p);
  return p;
}
const blaze = (g, x, z, r, n) => {
  for (let i = 0; i < n; i++) {
    const a = random() * PI * 2, d = r * Math.sqrt(random());
    g.fx.mote(x + sin(a) * d, 0.15, z + cos(a) * d, { c: random() < 0.6 ? FIRE : HOT, vy: rnd(1.4, 3), s: rnd(0.5, 0.95), l: rnd(0.3, 0.6), k: FLAME, drag: 1 });
  }
};
let bar, flame, string, fire;
function strand() {
  bar ??= keep(new T.PlaneGeometry(0.13, 1).rotateX(-PI / 2).translate(0, 0.07, 0.5));
  string ??= keep(new T.MeshBasicMaterial({ color: 0x1a1210 }));
  return new T.Mesh(bar, string);
}
function lay(g, e) {
  const w = { x0: e.x, z0: e.z, x1: e.x, z1: e.z, e, t: 0, burn: -1, m: strand() };
  w.fx = g.fx.add(w.m, 60, () => {
    const l = hypot(w.x1 - w.x0, w.z1 - w.z0);
    w.m.position.set(w.x0, 0, w.z0);
    w.m.rotation.y = atan2(w.x1 - w.x0, w.z1 - w.z0);
    // it burns from the far end back to where it began
    w.m.scale.set(1, 1, max(0.01, w.burn < 0 ? l : l - w.burn));
  });
  waxOf(g).wicks.push(w);
  return w;
}
export function dropFlame(g, x, z, from) {
  flame ??= keep(new T.LatheGeometry([[0, 0], [0.17, 0.12], [0.2, 0.26], [0.1, 0.52], [0, 0.86]].map(([r, y]) => new T.Vector2(r, y)), 7));
  fire ??= keep(new T.MeshBasicMaterial({ color: new T.Color(1, 0.68, 0.3).multiplyScalar(GLOW * 0.8) }));
  const m = new T.Mesh(flame, fire), f = { x, z, age: 0, gone: false }, secs = 11, s = random() * 9;
  f.fx = g.fx.add(m, secs, (t) => {
    const a = t * secs, k = min(1, a / 0.45), left = min(1, (secs - a) * 0.8);
    m.position.set(from ? from.x + (x - from.x) * k : x, 0.12 + (from ? 1.6 * sin(PI * k) : 0) + 0.05 * sin(a * 3), from ? from.z + (z - from.z) * k : z);
    m.scale.set(0.9 + 0.12 * sin(a * 19 + s), (1 + 0.16 * sin(a * 13 + s)) * max(0.05, left), 0.9 + 0.12 * sin(a * 17));
    if (k === 1) g.fx.marks.add(POOL, x, 0.045, z, s, 0.75, 0.75, a, 0, 0.4, FIRE, 0.4 * left, HOT);
  });
  waxOf(g).flames.push(f);
  return f;
}
const loose = (f) => !f.gone && !f.fx.dead && f.age > 0.45;
function take(g, f) {
  f.gone = true;
  g.fx.kill(f.fx);
  g.fx.sparks(f.x, 0.6, f.z, 12, [FIRE, HOT], 5);
}

// lights whatever of it the fire has come to
export function ignite(g, pool) {
  if (pool.lit > 0) return;
  pool.lit = 2.8;
  pool.beat = 0;
  for (const b of pool.blobs) blaze(g, b.x, b.z, b.r, 9);
  sfx('boom', 0.5, g.pan(pool.blobs[0].x));
}
export function soften(g, e) {
  if (e.kind !== 'waxknight' || e.dead) return;
  if (!(e.soft > 0) && e.shield > 0) {
    g.num(e, 'Softened', 'crit');
    g.tip('softened', 'The wax on the Knight’s shield is soft. One heavy blow will break it.');
  }
  e.soft = 4.5;
}

export function tendWax(g, dt) {
  const W = waxOf(g), p = g.p, over = p.dead || g.boss || g.bossDead, dry = p.act?.id === 'dodge' || leaping(p);
  W.wade = false;
  for (const q of W.pools) {
    if (over || q.fx.dead) { g.fx.kill(q.fx); q.gone = true; continue; }
    if (q.lit > 0) {
      q.lit -= dt;
      for (const b of q.blobs) if (random() < dt * 9 * b.r) blaze(g, b.x, b.z, b.r, 1);
      if ((q.beat -= dt) <= 0) {
        q.beat = 0.55;
        if (wading(q.blobs, p)) g.blow(null, (x, z) => wading(q.blobs, { x, z }), q.dmg ?? 10, 'enemy', 'waxFire');
        // it burns them as gladly as you
        for (const e of [...g.foes]) if (!e.dead && !e.enter && !e.horde && e.kind !== 'boss' && wading(q.blobs, e)) { soften(g, e); if (e.kind !== 'waxknight') g.harm(e, e.max * 0.05); }
      }
      if (q.lit <= 0) { g.fx.kill(q.fx); q.gone = true; }
    } else if (!dry && wading(q.blobs, p)) W.wade = true;
  }
  for (const w of W.wicks) {
    if (over || w.fx.dead) { g.fx.kill(w.fx); w.gone = true; continue; }
    w.t += dt;
    if (w.burn < 0) {
      // nobody is left to light it
      if (w.e.dead || w.e.deed?.wick !== w) { g.fx.kill(w.fx); w.gone = true; }
      continue;
    }
    const L = along(w, w), was = w.burn;
    w.burn = min(L.l, w.burn + 22 * dt);
    const at = (u) => ({ x: w.x1 + ((w.x0 - w.x1) * u) / L.l, z: w.z1 + ((w.z0 - w.z1) * u) / L.l });
    for (let u = was; u < w.burn; u += 0.4) { const q = at(u); blaze(g, q.x, q.z, 0.4, 2); for (const s of W.pools) if (!s.gone && wading(s.blobs, q, 0.3)) ignite(g, s); }
    const caught = (o) => { const a = along(w, o), u = a.l - a.u; return a.d < WICK && u >= was - 0.6 && u <= w.burn + 0.6; };
    if (!w.hit && g.blow(w.e, (x, z) => caught({ x, z }), w.dmg, undefined, 'wick')) w.hit = true;
    for (const e of g.foes) if (e.kind === 'waxknight' && !e.dead && caught(e)) soften(g, e);
    if (w.burn >= L.l) { g.fx.kill(w.fx); w.gone = true; }
  }
  for (const f of W.flames) {
    if (f.gone) continue;
    if (over || f.fx.dead) { f.gone = true; g.fx.kill(f.fx); continue; }
    f.age += dt;
    if (loose(f) && gap(p, f) < 1.1) {
      take(g, f);
      p.sureFrom = '';
      p.sure = true;
      p.sureT = 7;
      g.num(p, 'Kindled', 'heal');
      sfx('ready', 0.8);
    }
  }
  for (const k of ['pools', 'wicks', 'flames']) if (W[k].some((o) => o.gone)) W[k] = W[k].filter((o) => !o.gone);
}

/* ---------- what each of them does ---------- */
const rest = (g, e, t, cd) => { e.m.atk = 1; g.land(e, t); e.cd = cd; e.deed = null; };

function porter(g, e, dt, d, ang, go, speed) {
  const reach = 3 * championReach(e);
  if (e.st === 'chase') {
    if (d > SPILL * 0.78) go(ang, speed);
    else if (e.cd <= 0 && d < reach - 0.7 && random() < 0.5 && g.may(e, 'melee')) {
      e.face = ang;
      e.m.move = 'blow';
      e.deed = { move: 'shove' };
      g.wind(e, 0.85, 'cone', { r: reach, half: 0.7, yaw: ang, track: follow(e) });
    } else if (e.cd <= 0 && g.may(e, 'shot', 0.4)) {
      e.face = ang;
      e.m.move = 'spill';
      e.deed = { move: 'spill' };
      g.wind(e, 1.3, 'cone', { r: SPILL, half: SPREAD, yaw: ang, track: follow(e) });
      g.tip('porter', 'Get behind the vat. Stagger the Porter before it pours and the wax goes over its own head.');
    } else if (d < 3) go(ang + PI, speed * 0.6);
    return;
  }
  if (e.w > 0 || !e.deed) return;
  const far = e.deed.move === 'spill', r = far ? SPILL : reach, half = far ? SPREAD : 0.7;
  g.blow(e, (x, z) => hypot(x - e.x, z - e.z) <= r && Math.abs(((atan2(x - e.x, z - e.z) - e.face + PI * 3) % (PI * 2)) - PI) <= half, e.dmg * (far ? 0.7 : 1), undefined, e.deed.move);
  if (far) {
    pour(g, spill(e.x, e.z, e.face)).dmg = e.dmg * 0.4;
    for (let i = 0; i < 16; i++) { const a = e.face + rnd(-SPREAD, SPREAD), v = rnd(4, 11); g.fx.mote(e.x + sin(a), 1.7, e.z + cos(a), { c: TALLOW, vx: sin(a) * v, vz: cos(a) * v, vy: 1.5, g: 9, s: rnd(0.5, 0.9), l: 0.6, k: PUFF, al: 0.9 }); }
    sfx('heavy', 0.8, g.pan(e.x));
  } else {
    g.fx.slash(e.x, 0.9, e.z, e.face, reach, 1.4, 1, { c: TALLOW, c2: 0xfff6df });
    sfx('swing', 1, g.pan(e.x));
  }
  rest(g, e, far ? 1.5 : 0.9, far ? 3.4 : 1.8);
}

function wickrunner(g, e, dt, d, ang, go, speed) {
  e.m.paying = e.st === 'charge';
  if (e.st === 'chase') {
    if (d > 9) go(ang, speed);
    else if (d < 3.4) go(ang + PI, speed * 0.8);
    else if (e.cd > 0 || !g.may(e, 'rush', 0.3)) go(ang + (PI / 2) * (e.ph > 4.5 ? 1 : -1), speed * 0.5);
    else {
      const run = passing(e, g.p);
      e.face = run.yaw;
      e.m.move = 'blow';
      e.deed = { move: 'run', len: run.len };
      g.wind(e, 0.6, 'line', { len: run.len, w: 0.7, yaw: run.yaw, c: 0xffb060 });
      g.tip('wickrunner', 'The black wick burns from end to end. Step clear of it, or strike the Runner before it finds a light.');
    }
    return;
  }
  const c = e.deed;
  if (!c) return e.st === 'charge' ? g.land(e, 0.3) : undefined;
  if (e.st === 'charge') {
    const v = 14 * dt;
    e.run += v;
    e.x += sin(e.face) * v;
    e.z += cos(e.face) * v;
    // the floor may end before the run does
    const x = e.x, z = e.z;
    g.world.clampPos(e, e.r);
    Object.assign(c.wick, { x1: e.x, z1: e.z });
    if (e.run < c.len && hypot(x - e.x, z - e.z) < 0.02) return;
    c.move = 'spark';
    e.m.move = 'spark';
    e.m.atk = 0;
    e.face = atan2(c.wick.x0 - e.x, c.wick.z0 - e.z);
    const len = hypot(c.wick.x0 - e.x, c.wick.z0 - e.z);
    if (len < 2) return rest(g, e, 0.6, 1.5);
    g.wind(e, 1.05, 'line', { len, w: WICK * 2, yaw: e.face });
    return;
  }
  if (e.w > 0) return;
  if (c.move === 'run') {
    g.away(e);
    c.wick = lay(g, e);
    return;
  }
  Object.assign(c.wick, { burn: 0, dmg: e.dmg });
  sfx('bolt', 0.9, g.pan(e.x));
  // what is left in his hand when it is done
  if (waxOf(g).flames.length < 2) dropFlame(g, c.wick.x0, c.wick.z0);
  rest(g, e, 1, 2.6);
}

function waxknight(g, e, dt, d, ang, go, speed) {
  if (!e.ward) {
    e.shield = max(e.shield, e.max * COAT);
    e.ward = (mult) => {
      if (!(e.shield > 0)) return mult;
      if (!cracks(e.soft, mult)) return e.soft > 0 ? mult * 1.15 : mult * 0.6;
      e.shield = e.soft = 0;
      e.stun = e.vuln = 2.2;
      g.cancel(e);
      e.cd = 2;
      g.num(e, 'Shield broken', 'crit');
      g.fx.shards(e.x, 1.2, e.z, 22, [TALLOW, 0xfff6df, 0x8a5a2a], 8);
      g.shake(0.35);
      sfx('shatter', 1, g.pan(e.x));
      return mult;
    };
  }
  e.soft = max(0, (e.soft || 0) - dt);
  const reach = 4 * championReach(e);
  if (e.st === 'chase') {
    e.bald = e.shield > 0 ? 0 : (e.bald || 0) + dt;
    if (e.bald > 3.5 && e.cd <= 0) {
      e.m.move = 'mend';
      e.deed = { move: 'mend' };
      e.job = null;
      g.wind(e, 1.7);
      g.fx.ring(e.x, e.z, 1.8, TALLOW, e.w);
      g.tip('waxknight', 'The Knight is dipping its shield. Strike hard before the new wax sets.');
    } else if (d > reach * 0.72) go(ang, speed);
    else if (e.cd <= 0 && g.may(e, 'melee')) {
      e.face = ang;
      e.m.move = 'blow';
      e.deed = { move: 'mace' };
      g.wind(e, 1.05, 'cone', { r: reach, half: 0.75, yaw: ang, track: follow(e) });
    }
    return;
  }
  if (!e.deed) return;
  if (e.deed.move === 'mend') {
    if (random() < dt * 22) g.fx.mote(e.x + sin(e.face) * 0.8 + rnd(-0.4, 0.4), rnd(0.3, 1.7), e.z + cos(e.face) * 0.8 + rnd(-0.4, 0.4), { c: TALLOW, vy: -0.8, s: 0.3, l: 0.5 });
    if (e.w > 0) return;
    e.shield = e.max * COAT;
    e.soft = e.bald = 0;
    g.fx.ring(e.x, e.z, 2.4, 0xfff6df, 0.35);
    return rest(g, e, 0.5, 0.9);
  }
  if (e.w > 0) return;
  g.blow(e, (x, z) => hypot(x - e.x, z - e.z) <= reach && Math.abs(((atan2(x - e.x, z - e.z) - e.face + PI * 3) % (PI * 2)) - PI) <= 0.75, e.dmg, undefined, 'mace');
  g.fx.slash(e.x, 1, e.z, e.face, reach, 1.5, 1, { c: 0xff684e, c2: HOT, dur: 0.26 });
  g.shake(0.25);
  sfx('swing', 1, g.pan(e.x));
  rest(g, e, 1.1, 1.9);
}

function lampthief(g, e, dt, d, ang, go, speed) {
  const W = waxOf(g), reach = 2.9 * championReach(e);
  if (e.st === 'chase') {
    const pal = champion(e, g.foes);
    if (e.m.carry) {
      const yaw = pal ? atan2(pal.x - e.x, pal.z - e.z) : ang + PI;
      if (pal && gap(e, pal) > pal.r + 1.5) return go(yaw, speed * 1.15);
      e.face = yaw;
      e.m.move = 'light';
      e.deed = { move: 'light', pal: pal ?? e };
      e.job = null;
      g.wind(e, 0.95);
      return;
    }
    let near = null;
    for (const f of W.flames) if (loose(f) && gap(e, f) < 13 && (!near || gap(e, f) < gap(e, near))) near = f;
    if (near) {
      if (gap(e, near) > 0.9) return go(atan2(near.x - e.x, near.z - e.z), speed);
      take(g, near);
      e.m.carry = true;
      g.tip('lampthief', 'Stop the Thief before it lights a champion’s blade. Walk over a loose flame to make your next strike certain.');
      return;
    }
    // it has more lamps than it can hold on to
    e.spare = (e.spare ?? 1.2) - dt;
    if (e.spare < 0 && W.flames.length < 3) {
      e.spare = 7;
      const a = ang + (e.ph > 4.5 ? 0.8 : -0.8), q = { x: e.x + sin(a) * 4.2, z: e.z + cos(a) * 4.2 };
      g.world.clampPos(q, 1.2);
      dropFlame(g, q.x, q.z, { x: e.x, z: e.z });
      return;
    }
    if (d > reach - 0.6) go(ang, speed * 0.8);
    else if (e.cd <= 0 && g.may(e, 'melee')) {
      e.face = ang;
      e.m.move = 'blow';
      e.deed = { move: 'claws' };
      g.wind(e, 0.72, 'cone', { r: reach, half: 0.7, yaw: ang, track: follow(e) });
    }
    return;
  }
  const c = e.deed;
  if (!c || e.w > 0) return;
  if (c.move === 'light') {
    e.m.carry = false;
    if (!c.pal.dead) {
      c.pal.emp = 9;
      g.num(c.pal, 'Lit', 'crit');
      g.fx.ring(c.pal.x, c.pal.z, 2.2, HOT, 0.4);
      blaze(g, c.pal.x, c.pal.z, 0.6, 10);
      sfx('ready', 0.7, g.pan(e.x));
    }
    return rest(g, e, 0.5, 1.6);
  }
  g.blow(e, (x, z) => hypot(x - e.x, z - e.z) <= reach && Math.abs(((atan2(x - e.x, z - e.z) - e.face + PI * 3) % (PI * 2)) - PI) <= 0.7, e.dmg, undefined, 'claws');
  g.fx.slash(e.x, 0.9, e.z, e.face, reach, 1.4, -1, { c: 0xff684e, c2: HOT, dur: 0.22 });
  sfx('swing', 0.8, g.pan(e.x));
  rest(g, e, 0.7, 1.7);
}

// Interrupted (js/combat.js): the vat goes over the Porter, the wick goes slack and a flame that was being carried falls
export function cancelLamp(g, e) {
  const c = e.deed;
  e.deed = null;
  e.m.paying = false;
  const struck = e.stun > 0 || e.broke > 0;
  if (e.m.carry && (struck || e.dead)) {
    e.m.carry = false;
    dropFlame(g, e.x, e.z);
  }
  if (c?.move === 'spill' && e.st === 'wind' && struck && !e.dead) {
    e.stun = max(e.stun, 2.2);
    e.vuln = 2.2;
    pour(g, [{ x: e.x, z: e.z, r: 1.7 }], 5).dmg = e.dmg * 0.4;
    g.num(e, 'Drenched', 'crit');
    g.fx.dust(e.x, e.z, 9, 1.4, TALLOW);
    sfx('heavy', 0.7, g.pan(e.x));
  }
}
export const lampAI = { porter, wickrunner, waxknight, lampthief };
