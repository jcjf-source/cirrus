// How the locals of the Choir Stair fight (js/stairway.js has the rules). All of it is counted where it can be seen: fingers, a sheet that
// lights up, a bell on its way round and feet that are planted or are not.
// e.deed: what somebody is in the middle of, apart from their wind-up
import { angDiff, clamp } from './gfx.js';
import { sfx } from './audio.js';
import { DANGER } from './fx.js';
import { championReach } from './champions.js';
import { dashHit, follow } from './attack_shapes.js';
import { groundBand } from './orchard_props.js';
import { RING1, BELL, ROW, SHELTER, fingers, under, noted, swing, fronted, sheltered } from './stairway.js';

const { sin, cos, hypot, PI, atan2, max, abs, random } = Math;
const GOLD = 0xffd070, PALE = 0xfff0c8, INK = 0x9a6bff;
const gap = (a, b) => hypot(a.x - b.x, a.z - b.z);
const rest = (g, e, t, cd) => { e.m.atk = 1; g.land(e, t); e.cd = cd; e.deed = null; };
// they keep a good way off, and go round
const hover = (e, d, ang, go, speed, near, far) => {
  if (d > far) go(ang, speed);
  else if (d < near) go(ang + PI, speed * 0.85);
  else go(ang + (PI / 2) * (e.ph > 4.5 ? 1 : -1), speed * 0.4);
};
const singers = (g, e) => g.foes.filter((f) => f.kind === 'choir' && f.pack === e.pack && !f.dead && !f.enter && !(f.stun > 0) && gap(f, e) < 14);

function prefect(g, e, dt, d, ang, go, speed) {
  const reach = 3.4 * championReach(e);
  if (e.st === 'chase') {
    if (d < reach - 0.6 && e.cd <= 0 && g.may(e, 'melee')) {
      e.face = ang;
      e.m.move = 'blow';
      e.deed = { move: 'fork' };
      return g.wind(e, 0.8, 'cone', { r: reach, half: 0.7, yaw: ang, track: follow(e) });
    }
    hover(e, d, ang, go, speed, 5, 9);
    if (d < 12 && e.cd <= 0 && g.may(e, 'shot', 0.5)) {
      e.face = ang;
      e.m.move = 'count';
      e.m.count = 0;
      e.deed = { move: 'count', n: 0 };
      g.wind(e, 2.1);
      g.tip('prefect', 'The choir comes in on the third finger. Stagger the Prefect before then, or be somewhere else.');
    }
    return;
  }
  const c = e.deed;
  if (!c) return;
  if (c.move === 'fork') {
    if (e.w > 0) return;
    g.blow(e, (x, z) => under('cone', { x: e.x, z: e.z, r: reach, half: 0.7, yaw: e.face }, x, z), e.dmg, undefined, 'fork');
    g.fx.slash(e.x, 1, e.z, e.face, reach, 1.4, 1, { c: 0xff684e, c2: GOLD });
    sfx('swing', 1, g.pan(e.x));
    return rest(g, e, 0.9, 1.6);
  }
  e.face += angDiff(e.face, ang) * dt * 4;
  const n = fingers(1 - e.w / e.w0);
  if (n > c.n) {
    c.n = e.m.count = n;
    // everybody can see it, and everybody is ready
    g.fx.ring(e.x, e.z, 1 + n * 0.7, n === 3 ? DANGER : GOLD, 0.4);
    for (const f of singers(g, e)) g.fx.ring(f.x, f.z, 0.6 + n * 0.3, n === 3 ? DANGER : GOLD, 0.45);
    sfx('ready', 0.35 + n * 0.12, g.pan(e.x));
  }
  if (e.w > 0) return;
  const choir = singers(g, e);
  for (const f of choir) {
    const a = atan2(g.p.x - f.x, g.p.z - f.z);
    if (f.st === 'wind') g.cancel(f);
    f.face = a;
    f.m.atk = 1;
    for (const k of [-0.2, 0, 0.2]) g.shoot(f.x, f.z, a + k, 7.4, f.dmg, 0.28, { telegraph: 'enemy', shooter: f.kind, champion: f.elite?.id, move: 'count' });
    g.land(f, 0.5);
    f.cd = 2;
  }
  if (!choir.length) for (const k of [-0.3, 0, 0.3]) g.shoot(e.x, e.z, ang + k, 7, e.dmg * 0.7, 0.28, { telegraph: 'enemy', shooter: e.kind, champion: e.elite?.id, move: 'count' });
  sfx(choir.length ? 'choir' : 'bolt', 1, g.pan(e.x));
  rest(g, e, 1.1, 2.6);
}

// js/ai.js tells it of every mark that is put on the ground
export function overhear(g, e, kind, o) {
  const n = noted(e, kind, o);
  if (n) (g.world.heard ??= new Map()).set(e.pack, Object.assign(n, { at: g.time, end: g.time + e.w }));
}
function page(g, e, dt, d, ang, go, speed) {
  if (e.st === 'chase') {
    hover(e, d, ang, go, speed, 5.5, 9);
    const n = g.world.heard?.get(e.pack), fresh = n && n !== e.heard && g.time > n.end && g.time - n.at < 9;
    if (e.cd > 0 || d > 13 || (!fresh && e.cd > -2.5) || !g.may(e, 'shot', 0.35)) return;
    // with nobody to copy, it has a line of its own
    const c = fresh ? n : { kind: 'circle', dmg: e.dmg, o: { x: g.p.x, z: g.p.z, r: 2.4, yaw: 0, half: PI } };
    e.heard = n;
    e.face = atan2(c.o.x - e.x, c.o.z - e.z);
    e.m.move = 'blow';
    e.deed = { move: 'echo', ...c, dmg: max(e.dmg, c.dmg * 0.8) };
    g.wind(e, 1.5);
    // one flash: this is where, and this is how large
    const { x, z, ...shape } = c.o;
    g.fx.decal(c.kind, x, z, { ...shape, dur: 0.3, c: PALE, solid: true, fade: true });
    g.tip('page', 'The Page repeats an ally’s last blow in the same place. Step into it as the first one ends, and out again.');
    return;
  }
  const c = e.deed;
  e.m.flash = c && 1 - e.w / e.w0 < 0.2 ? 1 : 0;
  if (!c) return;
  if (!e.tele && 1 - e.w / e.w0 > 0.28) { const { x, z, ...shape } = c.o; e.tele = g.fx.decal(c.kind, x, z, { ...shape, dur: e.w }); }
  if (e.w > 0) return;
  const { x, z, r, len, yaw, half } = c.o;
  g.blow(e, (a, b) => under(c.kind, c.o, a, b), c.dmg, undefined, 'pageEcho');
  if (c.kind === 'line') for (let u = 0.5; u < len; u += 0.8) g.fx.sparks(x + sin(yaw) * u, 0.5, z + cos(yaw) * u, 3, [INK, PALE], 6);
  else if (c.kind === 'cone') g.fx.slash(x, 0.9, z, yaw, r, half * 2, 1, { c: INK, c2: PALE });
  else g.fx.ring(x, z, r, INK, 0.4);
  sfx('swing', 0.9, g.pan(x));
  rest(g, e, 0.8, 2.4);
}

const BIG = (f) => !f.dead && !f.enter && !f.horde && !(f.born > 0) && f.kind !== 'boss' && f.kind !== 'imp' && f.r >= 0.7;
function imp(g, e, dt, d, ang, go, speed) {
  const scale = championReach(e);
  if (e.st === 'chase') {
    if (d > 4.4) return go(ang + 0.3 * sin(g.time * 2 + e.ph), speed);
    if (e.cd > 0 || !g.may(e, 'melee', 0.3)) return void (d < 3 ? go(ang + PI, speed * 0.7) : go(ang + PI / 2, speed * 0.4));
    e.m.move = 'whirl';
    const side = e.ph > 4.5 ? 1 : -1;
    // it starts on the far side of the Imp from you
    e.deed = { move: 'whirl', side, spin: ang + PI, ring: swing(0) * scale, band: groundBand(1.012, 0.988, DANGER, 0.7), next: 0 };
    g.wind(e, 4.2);
    e.m.whirl = 1;
    e.tele = g.fx.add(e.deed.band, e.w + 0.1, (t, m) => { m.position.set(e.x, 0.1, e.z); m.scale.setScalar(e.deed?.ring ?? 1); });
    g.tip('imp', 'Get inside the swing. The bell only goes further out, and it will hit anything large that is in the way.');
    return;
  }
  const c = e.deed;
  if (!c) return;
  const t = 1 - e.w / e.w0, was = c.spin;
  c.ring = swing(clamp(t, 0, 1)) * scale;
  c.spin += c.side * dt * (3.2 + 2.2 * t);
  e.face += angDiff(e.face, c.spin + PI) * dt * 5;
  Object.assign(e.m, { spin: c.spin, ring: c.ring });
  // where the bell goes in this frame, in steps no longer than the bell
  const n = Math.max(1, Math.ceil((abs(c.spin - was) * c.ring) / BELL));
  c.next -= dt;
  for (let i = 1; i <= n; i++) {
    const a = was + ((c.spin - was) * i) / n, x = e.x + sin(a) * c.ring, z = e.z + cos(a) * c.ring;
    if (c.next <= 0 && g.blow(e, (px, pz) => hypot(px - x, pz - z) < BELL + 0.35, e.dmg, undefined, 'bellSpin')) {
      c.next = 0.9;
      g.p.vx += sin(a) * 8;
      g.p.vz += cos(a) * 8;
    }
    const f = g.foes.find((o) => BIG(o) && hypot(o.x - x, o.z - z) < o.r + BELL * 0.7);
    if (!f) continue;
    // whatever it meets, it knocks over, and there goes the Imp's balance too
    g.fx.shards(x, 1.1, z, 14, [GOLD, PALE], 8);
    g.fx.ring(x, z, 2.4, GOLD, 0.35);
    g.shake(0.35);
    sfx('shatter', 0.9, g.pan(x));
    f.stun = f.vuln = f.kind === 'stall' ? 3 : 1.8;
    g.cancel(f);
    g.harm(f, e.dmg * 2.2);
    if (!f.dead) g.num(f, f.kind === 'stall' ? 'Toppled' : 'Struck', 'crit');
    e.m.whirl = 0;
    rest(g, e, 1.6, 2.6);
    e.vuln = 1.6;
    return;
  }
  if (random() < dt * 30) g.fx.mote(e.x + sin(c.spin) * c.ring, 1.1, e.z + cos(c.spin) * c.ring, { c: GOLD, s: 0.5, l: 0.3 });
  if (e.w > 0) return;
  e.m.whirl = 0;
  g.fx.ring(e.x, e.z, RING1 * scale, DANGER, 0.3);
  rest(g, e, 1.7, 2.4); // giddy
  e.vuln = 1.2;
}

function stall(g, e, dt, d, ang, go, speed) {
  const reach = 4.6 * championReach(e), stride = 6.5;
  if (!e.ward) {
    e.fix = true;
    // carved oak in front, and nothing behind. Its legs are bare while it is on its way
    e.ward = (mult, o) => {
      if (e.stun > 0 || e.broke > 0 || o.dot) return mult;
      if (e.bare) return mult * 1.5;
      const from = o.launch || g.p;
      if (!fronted(e, from.x, from.z)) return mult;
      if (g.time - (e.told ?? -9) > 1.2) { e.told = g.time; g.num(e, 'Guarded', 'dot'); }
      return mult * 0.3;
    };
  }
  const M = e.m;
  M.lame = 0;
  M.plant = e.bare ? 0 : 1;
  for (const f of g.foes) {
    if (f.kind !== 'choir' || f.pack !== e.pack || f.dead) continue;
    // whoever sings behind it cannot be got at over the top
    f.ward ??= (mult, o) => (!o.dot && e.st !== 'idle' && !e.dead && !(e.stun > 0) && sheltered(e, f, o.launch || g.p) ? mult * 0.35 : mult);
    if (f.st !== 'chase' || e.stun > 0 || gap(f, e) > 12) continue;
    const s = f.ph > 6 ? 1.4 : f.ph > 3 ? 0 : -1.4, x = e.x - sin(e.face) * 3 + cos(e.face) * s, z = e.z - cos(e.face) * 3 - sin(e.face) * s, l = hypot(x - f.x, z - f.z);
    if (l > 0.4) { f.x += ((x - f.x) / l) * 3 * dt; f.z += ((z - f.z) / l) * 3 * dt; }
  }
  M.sing = singers(g, e).some((f) => f.st === 'wind') ? 1 : 0;
  if (e.st === 'chase') {
    e.bare = false;
    e.sat = (e.sat ?? 1.2) - dt;
    // it turns as a pew would
    e.face += clamp(angDiff(e.face, ang), -1.1 * dt, 1.1 * dt);
    const ahead = abs(angDiff(e.face, ang));
    if (d > 12) { M.plant = 0; e.bare = true; return go(e.face, speed); }
    if (d < reach - 0.4 && ahead < 0.8 && e.cd <= 0 && g.may(e, 'melee')) {
      M.move = 'blow';
      e.deed = { move: 'stamp' };
      g.wind(e, 1.15, 'cone', { r: reach, half: 0.8, yaw: e.face, track: follow(e) });
    } else if (e.sat <= 0 && d > 3 && ahead < 0.4 && g.may(e, 'rush', 0.4)) {
      M.move = 'step';
      e.deed = { move: 'step' };
      g.windRush(e, 0.9, ROW, stride);
      g.tip('stall', g.quiver ? 'Shoot through the Stall. Recall from behind its guard.' :
        'The Stall turns every blow from the front. Go round it, or strike its legs while it steps.');
    }
    return;
  }
  const c = e.deed;
  if (!c) return e.st === 'charge' ? g.land(e, 0.4) : undefined;
  if (c.move === 'stamp') {
    if (e.w > 0) return;
    g.blow(e, (x, z) => under('cone', { x: e.x, z: e.z, r: reach, half: 0.8, yaw: e.face }, x, z), e.dmg, undefined, 'stamp');
    g.fx.ring(e.x + sin(e.face) * 1.6, e.z + cos(e.face) * 1.6, reach - 1.6, DANGER, 0.35);
    g.fx.dust(e.x + sin(e.face) * 1.8, e.z + cos(e.face) * 1.8, 10, 1.6);
    g.shake(0.4);
    sfx('heavy', 1, g.pan(e.x));
    return rest(g, e, 1.1, 2.6);
  }
  M.plant = 0;
  e.bare = true;
  if (e.st === 'wind') {
    if (e.w > 0) return;
    g.away(e);
  }
  const v = stride * dt;
  e.run += v;
  e.x += sin(e.face) * v;
  e.z += cos(e.face) * v;
  g.world.clampPos(e, e.r);
  if (!e.hitP && g.blow(e, (x, z) => dashHit(e, x, z), e.dmg, undefined, 'step')) {
    e.hitP = true;
    g.p.vx += sin(e.face) * 9;
    g.p.vz += cos(e.face) * 9;
  }
  if (e.run < ROW) return;
  g.fx.dust(e.x, e.z, 8, 1.5);
  g.shake(0.2);
  sfx('heavy', 0.6, g.pan(e.x));
  rest(g, e, 0.9, 1.1);
  e.sat = 2.4;
}

// Interrupted (js/combat.js): the count is lost, the sheet goes dark, the bell drops and the legs give
export function cancelStair(g, e) {
  const c = e.deed, M = e.m, struck = e.stun > 0 || e.broke > 0;
  e.deed = null;
  M.whirl = M.flash = 0;
  if (e.kind === 'stall') { e.bare = false; M.lame = struck && !e.dead ? 1 : 0; M.plant = M.sing = 0; }
  if (c?.move === 'count' && struck) {
    M.count = 0;
    // they were all looking at that hand
    for (const f of singers(g, e)) { f.cd = max(f.cd, 2.4); g.num(f, 'Lost count', 'dot'); }
  }
}
export const stairAI = { prefect, page, imp, stall };
