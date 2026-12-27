// Haemuri, the Almost Dragon. A serpent has to wait a thousand years and be given a sun. He waited nine hundred and took one.
// He is longer than the floor is wide, so the fight is about where the rest of him is: he leaves over one side and comes back over another,
// lies down across you, coils round you, hides you from himself. Whatever part of him you can reach is the part you hit.
import { T, Geo, TAU, clamp, lerp, damp, angDiff, rand, pick, box, pbr } from './gfx.js';
import { DANGER, FLAME, PUFF } from './fx.js';
import { sfx, setMood } from './audio.js';
import { markedLane } from './marked_lane.js';
import { dragonModel, LONG, STEP, NECK, G, girth } from './dragonrig.js';

export { dragonModel };
const PI = Math.PI,
  SAFE = 0x5a35d0,
  SUN = [0xffa040, 0xffd070, 0xfff0c0],
  CHIPS = [0xffffff, 0x8fd0b4, 0xf0b03e],
  O = new T.Object3D(),
  V0 = new T.Vector3(),
  V1 = new T.Vector3(),
  smooth = (k) => ((k = clamp(k, 0, 1)), k * k * (3 - 2 * k));
const SEQ = [
  ['bite', 'wall', 'scales', 'bite', 'tail', 'breath', 'shadow'],
  ['claws', 'wall', 'breath', 'bite', 'shadow', 'claws', 'scales', 'tail'],
];

/* ---------- getting about ---------- */
// the columns stand every twenty degrees; he always passes between them. k counts those gaps, 9 is due north
const gate = (B, k, r, y) => [B.x + Math.sin((k * PI) / 9) * r, y, B.z + Math.cos((k * PI) / 9) * r];
// over the rim, down into the cloud, round the island and up through another gap
function travel(g, e, k, inside, pace) {
  const M = e.m,
    B = e.B,
    h = M.at(0, V0),
    pts = [];
  M.settle();
  e.mode = 'track';
  const x = h.x - B.x,
    z = h.z - B.z,
    r = Math.hypot(x, z);
  let out = Math.round((Math.atan2(x, z) / PI) * 9);
  if (r < 18.5 && h.y > -2) {
    // leave by the nearest side that is not the one he wants to come in by
    let best = 1e9;
    for (let i = 0; i < 18; i++) {
      const q = gate(B, i, 16, 0),
        d = Math.hypot(q[0] - h.x, q[2] - h.z),
        turn = Math.abs(angDiff(Math.atan2(M.dir.x, M.dir.z), Math.atan2(q[0] - h.x, q[2] - h.z)));
      if (i === 9 || i === 0 || Math.abs(((i - k + 27) % 18) - 9) < 2) continue;
      if (d + turn * 7 < best) {
        best = d + turn * 7;
        out = i;
      }
    }
    const q = gate(B, out, 12, 0),
      s = Math.min(3.5, h.y);
    if (best > 9)
      pts.push([lerp(h.x, q[0], 0.35) + M.dir.x * 3, Math.max(0.3, s * 0.8), lerp(h.z, q[2], 0.35) + M.dir.z * 3], [lerp(h.x, q[0], 0.8), Math.max(0.2, s * 0.4), lerp(h.z, q[2], 0.8)]); // prettier-ignore
    pts.push(gate(B, out, 17.5, 0.8), gate(B, out, 21.5, -2));
  }
  let turn = ((k - out + 45) % 18) - 9;
  if (Math.abs(turn) < 1) turn = 2;
  const n = Math.max(1, Math.round(Math.abs(turn) / 2));
  for (let i = 0; i < n; i++) pts.push(gate(B, out + (turn * (i + 0.6)) / n, 23.5, -7.5));
  pts.push(gate(B, k, 21.5, -2.4), gate(B, k, 17.6, 0.5), ...inside);
  return M.go(pts, pace * e.sp);
}
// come up in front of you, ready to strike, unless he already is
function face(g, e, c, then) {
  const M = e.m,
    p = g.p,
    B = e.B,
    a = M.at(NECK, V1),
    d = Math.hypot(a.x - p.x, a.z - p.z);
  if (e.mode === 'stalk' && d > 6 && d < 15.5 && a.z < p.z + 1) return then();
  let k = 9,
    best = 1e9;
  for (const q of [5, 6, 7, 8, 10, 11, 12, 13]) {
    const s = gate(B, q, 14.5, 0),
      dx = p.x - s[0],
      dz = p.z - s[2],
      l = Math.hypot(dx, dz),
      v = Math.abs(dx) * 0.8 + Math.max(0, 6 - dz) * 1.5 + Math.abs(l - 12) * 0.4 + (q === e.k ? 3 : 0) + rand(2);
    if (v < best) {
      best = v;
      k = q;
    }
  }
  e.k = k;
  const s = gate(B, k, 14.5, 0.05),
    l = Math.hypot(p.x - s[0], p.z - s[2]) || 1,
    m = clamp(l - 10.5, 0, 13),
    ux = (p.x - s[0]) / l,
    uz = (p.z - s[2]) / l,
    on = (r) => [s[0] + ux * r, 0.05, s[2] + uz * r];
  travel(g, e, k, m > 3 ? [s, on(m), on(m + 8), on(m + NECK)] : [s, on(m + 8), on(m + NECK)], 40);
  c.until(
    () => M.left() < NECK + 2,
    () => {
      e.mode = 'stalk';
      c.until(() => M.left() < 1.2 && M.neck > 0.85, then);
    },
  );
}

/* ---------- which part of him you can reach, and what he does to those he touches ---------- */
const hot = { from: 0, to: 0, dmg: 0, rim: 0 };
function touch(g, e, dt) {
  const M = e.m,
    P = M.P,
    p = g.p,
    B = e.B;
  let best = 1e9,
    bx = 0,
    bz = 0,
    br = 1.5,
    sd = 1e9,
    sx = 0,
    sz = 0,
    sg = 1,
    ss = 0;
  for (let i = 0; i < G.length - 1; i++) {
    const a = i * 3,
      low = P[a + 1] - G[i] * 0.92,
      l2 = P[a + 4] - G[i + 1] * 0.92;
    if (Math.min(low, l2) > 1.7 || Math.max(low, l2) < -1.5) continue;
    const ex = P[a + 3] - P[a],
      ez = P[a + 5] - P[a + 2],
      k = clamp(((p.x - P[a]) * ex + (p.z - P[a + 2]) * ez) / (ex * ex + ez * ez || 1), 0, 1),
      x = P[a] + ex * k,
      z = P[a + 2] + ez * k,
      y = lerp(low, l2, k);
    if (Math.hypot(x - B.x, z - B.z) > B.r + 0.6 || y > 1.7 || y < -1.2) continue;
    const w = lerp(G[i], G[i + 1], k),
      d = Math.hypot(x - p.x, z - p.z) - w;
    if (d < best) {
      best = d;
      bx = x;
      bz = z;
      br = w + 0.35;
    }
    if (y < 1.15 && y > -0.8 && d < sd) {
      sd = d;
      sx = x;
      sz = z;
      sg = w;
      ss = (i + k) * STEP;
    }
  }
  // the head counts double, and so does a hand that is holding on
  const h = M.head,
    hd = Math.hypot(h.x + M.dir.x * 1.6 - p.x, h.z + M.dir.z * 1.6 - p.z) - 1.4;
  if (h.y < 2.6 && h.y > -0.5 && hd - 2 < best) {
    best = hd;
    bx = h.x + M.dir.x * 1.6;
    bz = h.z + M.dir.z * 1.6;
    br = 1.7;
  }
  for (let i = 0; i < 2; i++) {
    const L = M.claws[i],
      d = Math.hypot(L.p.x - p.x, L.p.z - p.z) - 1.2;
    if (M.legW > 0.6 && L.on && L.p.y < 1 && d - 0.5 < best) {
      best = d;
      bx = L.p.x;
      bz = L.p.z;
      br = 1.5;
    }
  }
  e.out = best > 1e8 || e.away;
  if (e.out) {
    e.born = 0.5; // nothing of him to aim at
    e.x = damp(e.x, p.x, 3, dt);
    e.z = damp(e.z, Math.max(B.z - 12, p.z - 6), 3, dt);
  } else {
    e.born = 0;
    e.x = bx;
    e.z = bz;
    e.r = br;
  }
  e.immune = e.out || e.film;
  e.y = 0.9; // the game's own push-back is for round things: his is below
  e.vx = e.vz = e.vy = 0;
  // he is solid. A roll or a leap takes you over him
  e.pass = Math.max(0, (e.pass || 0) - dt);
  if (p.dead) return;
  const act = p.act?.id,
    over = act === 'dodge' || act === 'leap' || g.hero.lift > 0.9,
    m = 0.42,
    burn = hot.dmg > 0 && ss >= hot.from && ss <= hot.to && Math.hypot(p.x - B.x, p.z - B.z) > hot.rim;
  if (sd < m + 0.3 && burn && !(act === 'leap' || g.hero.lift > 0.9) && !(e.pass > 0)) {
    if (g.hurt(hot.dmg, { x: sx, z: sz })) {
      e.pass = 1;
      p.inv = Math.max(p.inv, 0.7);
      g.fx.burst(p.x, 1, p.z, 10, [DANGER, 0xffffff], 7);
    }
  }
  if (over || e.pass > 0) return;
  const hx = p.x - h.x - M.dir.x * 1.5,
    hz = p.z - h.z - M.dir.z * 1.5,
    hl = Math.hypot(hx, hz) || 0.001;
  if (e.mode === 'low' && h.y < 1.6 && hl < 1.6) {
    p.x += (hx / hl) * Math.min(1.6 - hl, 8 * dt);
    p.z += (hz / hl) * Math.min(1.6 - hl, 8 * dt);
  }
  if (sd >= m) return;
  let dx = p.x - sx,
    dz = p.z - sz;
  let l = Math.hypot(dx, dz);
  if (l < 0.08) {
    // dead centre: any side will do
    dx = M.dir.z || 1;
    dz = -M.dir.x;
    l = Math.hypot(dx, dz) || 1;
  }
  const push = Math.min(sg + m - l, 14 * dt + 0.02);
  dx /= l;
  dz /= l;
  p.x += dx * push;
  p.z += dz * push;
  const x = p.x,
    z = p.z;
  g.world.clampPos(p, 0.5);
  if (Math.hypot(p.x - x, p.z - z) > push * 0.6) e.pinned = (e.pinned || 0) + dt;
  else e.pinned = 0;
  if (e.pinned > 0.25) e.pass = 0.8; // squeezed against the rim: let him slide over you
}

/* ---------- the head's own business ---------- */
function lead(g, e, dt) {
  const M = e.m,
    p = g.p,
    t = g.time;
  if (e.mode === 'track') {
    M.neckTo = 0;
    return;
  }
  M.neckTo = 1;
  if (e.mode === 'stalk') {
    const a = M.at(NECK, V1),
      dx = p.x - a.x,
      dz = p.z - a.z,
      d = Math.hypot(dx, dz) || 1,
      r = clamp(d - 5, 2.5, 9),
      w = Math.sin(t * 0.9) * 1.3;
    M.hx = a.x + (dx / d) * r - (dz / d) * w;
    M.hz = a.z + (dz / d) * r + (dx / d) * w;
    M.hy = 4.7 + Math.sin(t * 1.7) * 0.35;
    M.hk = 5;
    M.fk = 6;
    M.jawTo = 0.12 + 0.1 * Math.sin(t * 2.3);
  }
  if (e.mode === 'stalk' || e.mode === 'aim') {
    M.fx = p.x - M.head.x;
    M.fy = 1.2 - M.head.y;
    M.fz = p.z - M.head.z;
    M.roll = damp(M.roll, Math.sin(t * 0.8) * 0.16, 3, dt);
  } else M.roll = damp(M.roll, 0, 4, dt);
}
// he lets his head fall where it is: come and get it
function sag(e, x, z) {
  const M = e.m;
  e.mode = 'low';
  M.hx = x ?? M.head.x;
  M.hz = z ?? M.head.z;
  M.hy = 0.75;
  M.hk = 6.5;
  M.fk = 5;
  const l = Math.hypot(M.dir.x, M.dir.z) || 1;
  M.fx = M.dir.x / l;
  M.fz = M.dir.z / l;
  M.fy = 0.02;
  M.jawTo = 0.35;
  M.glow = 0.5;
}
function drop(g, e) {
  g.bossDrop(e);
  const M = e.m;
  hot.dmg = 0;
  e.away = false;
  M.claws[0].on = M.claws[1].on = 0;
  M.crack = e.phase > 1 ? 0.35 : 0;
  M.glow = 1;
  M.sunTo = 6;
  M.sunK = 1.5;
}
// everything a move is written with
function turn(g, e) {
  const c = g.bossTurn(e),
    M = e.m;
  c.until = (when, fn) => g.tasks.push(() => (c.live() ? (when() ? (fn(), false) : true) : false));
  c.each = (dur, fn) => {
    // every frame for a while, k from 0 to 1
    let t = 0;
    g.tasks.push((s) => {
      if (!c.live()) return false;
      t += s / c.q;
      return fn(Math.min(1, t / dur), s) !== false && t < dur;
    });
  };
  c.rest = (open, how) => {
    // the honest part: he is spent, and says so
    how ? how() : sag(e);
    e.next = (open + 0.1) * c.q;
    c.at(open, () => {
      M.glow = 1;
      M.jawTo = 0.1;
      M.claws[0].on = M.claws[1].on = 0;
      if (e.mode === 'low') e.mode = 'stalk';
    });
  };
  e.next = 60;
  return c;
}
// a bar of sunlight from one place to another
function ray(g, a, b, w, dur) {
  const m = new T.Mesh(box(1, 1, 1).translate(0, 0, 0.5), new T.MeshBasicMaterial({ color: new T.Color(0xffd070).multiplyScalar(1.9) }));
  m.position.set(...a);
  m.lookAt(...b);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  return g.fx.add(m, dur, (k) => m.scale.set(w * (1 - k * k) + 0.02, w * (1 - k * k) + 0.02, l));
}

/* ---------- moves ---------- */
const MOVES = {
  // draws back like a bow, and the whole front of him goes down one line
  bite(g, e, c) {
    const M = e.m,
      p = g.p,
      n = c.two ? 3 : 2,
      beat = c.two ? 1.42 : 1.6,
      warn = c.two ? 0.88 : 1;
    face(g, e, c, () => {
      for (let k = 0; k < n; k++)
        c.at(k * beat, () => {
          const f = Math.atan2(p.x - M.head.x, p.z - M.head.z),
            x = M.head.x + Math.sin(f) * 0.5,
            z = M.head.z + Math.cos(f) * 0.5,
            a = M.at(NECK, V1),
            len = clamp(Math.hypot(p.x - x, p.z - z) + 5.5, 8, 13.5);
          e.mode = 'aim';
          M.hk = 7;
          M.hx = x - Math.sin(f) * 2.4;
          M.hz = z - Math.cos(f) * 2.4;
          M.hy = 6;
          M.jawTo = 0.9;
          M.sunTo = 3;
          const bite = markedLane(c.mark, x, z, { len, w: 3.4, yaw: f, dur: warn });
          sfx('warn', warn);
          c.at(warn - 0.13, () => {
            // as far as his neck will go
            const tx = x + Math.sin(f) * (len - 3.4),
              tz = z + Math.cos(f) * (len - 3.4),
              d = Math.hypot(tx - a.x, tz - a.z),
              q = Math.min(1, 20 / d);
            e.mode = 'bite';
            M.hk = 24;
            M.hx = lerp(a.x, tx, q);
            M.hz = lerp(a.z, tz, q);
            M.hy = 0.9;
            M.fx = Math.sin(f);
            M.fz = Math.cos(f);
            M.fy = -0.06;
            M.fk = 26;
            sfx('heavy');
          });
          c.at(warn, () => {
            M.jawTo = 0;
            M.sunTo = 6;
            g.blow(e, (X, Z) => g.hero.lift < 1.2 && bite(X, Z), c.dm * 1.15);
            g.shake(0.5);
            g.fx.dust(M.hx, M.hz, 12, 2.6);
            g.fx.shards(M.hx + Math.sin(f) * 3, 0.6, M.hz + Math.cos(f) * 3, 7, CHIPS, 6);
            g.fx.crack(M.hx + Math.sin(f) * 2.5, M.hz + Math.cos(f) * 2.5, 2.2, 1.3, 0, 0xffa040);
            sfx('boom');
          });
          if (k < n - 1)
            c.at(warn + 0.28, () => {
              e.mode = 'stalk';
              M.fk = 7;
            });
        });
      c.at((n - 1) * beat + warn + 0.12, () => c.rest(1.35));
    });
  },
  // the far side of him comes across the floor like a tide. Two places where he arches his back
  wall(g, e, c) {
    const M = e.m,
      p = g.p,
      B = e.B,
      dir = Math.random() < 0.5 ? 1 : -1,
      way = p.z - B.z < -5 ? -1 : 1, // which way it rolls: towards you
      z0 = -8.75 * way,
      k0 = way > 0 ? 9 + 3 * dir : dir > 0 ? 3 : 15,
      k1 = way > 0 ? 9 - 3 * dir : dir > 0 ? 15 : 3,
      s0 = gate(B, k0, 15.5, 0.05),
      s1 = gate(B, k1, 15.5, 0.05),
      X = (x) => B.x + x,
      pace = 42,
      warn = 0.85;
    travel(
      g,
      e,
      k0,
      [s0, [lerp(s0[0], s1[0], 0.33), 0.05, s0[2]], [lerp(s0[0], s1[0], 0.66), 0.05, s0[2]], s1, gate(B, k1, 19, 0), gate(B, k1, 23, -5), gate(B, k1 + (k1 > 9 ? -1 : 1) * 1.5 * way, 26, -16), gate(B, k1 + (k1 > 9 ? -1 : 1) * 3.4 * way, 26, -20)], // prettier-ignore
      pace,
    );
    let lane;
    // The crossing and dive take about 72 m of track. Lead the head by
    // one full warning, even if it approaches from a nearby gate.
    c.until(
      () => M.left() < 74 + pace * warn,
      () => {
        const f = Math.atan2(s1[0] - s0[0], 0);
        const crossing = markedLane(c.mark, s0[0], s0[2], { len: 31, w: 3.4, yaw: f, dur: warn });
        c.at(warn, () => (lane = crossing));
        sfx('warn', warn);
      },
    );
    let hurt = false;
    c.until(
      () => {
        // the head comes through first
        const h = M.head;
        if (!hurt && lane?.(p.x, p.z) && Math.abs(h.z - s0[2]) < 1.5 && h.y > -1 && Math.abs(h.x - p.x) < 3 && g.hero.lift < 1.2) {
          hurt = true;
          g.bossHit(c.dm, { x: h.x, z: h.z });
        }
        return M.left() < 14;
      },
      () => {
        const px = clamp(p.x - B.x, -8, 8),
          off = rand(3.6, 5) * (px > 3 ? -1 : px < -3 ? 1 : pick([-1, 1])),
          arch = [px + off, px + off + (off > 0 ? 1 : -1) * (px + off > 0 === off > 0 ? -13 : 9)].map((x) => clamp(x, -9.5, 9.5)),
          far = 17.5 * way,
          t0 = 0.95,
          T0 = c.two ? 3.1 : 3.7;
        let up = 0,
          roll = 0;
        M.warp = (q) => {
          const x = q.x - B.x;
          if (Math.abs(x) > 15.2 || q.y < -1) return;
          let y = 0;
          for (const a of arch) {
            const w = Math.abs(x - a) / 4.4;
            if (w < 1) y = Math.max(y, 4 * Math.cos((w * PI) / 2) ** 2);
          }
          q.y += y * up;
          q.z += far * roll * (1 - (x / 15.2) ** 6);
        };
        c.each(0.5, (k) => (up = smooth(k)));
        c.mark('line', B.x, B.z + z0 + 1.2 * way, { len: 17.6, w: 25, yaw: way > 0 ? 0 : PI, dur: t0 + 0.05, a: 0.85 });
        for (const a of arch) c.mark('line', X(a), B.z + z0 + 1.2 * way, { len: 18, w: 4.3, yaw: way > 0 ? 0 : PI, dur: t0 + T0, c: SAFE, solid: 1, a: 0.6 }); // prettier-ignore
        sfx('warn', t0);
        c.at(t0, () => {
          hot.from = 0;
          hot.to = LONG;
          hot.rim = 0;
          hot.dmg = c.dm * 1.05;
          sfx('heavy');
          sfx('coil');
          M.pace = 9;
          c.each(T0, (k, s) => {
            roll = k < 0.12 ? (k * k) / 0.24 : k > 0.9 ? 1 - ((1 - k) * (1 - k)) / 0.2 : k - 0.06;
            roll = clamp(roll / 0.95, 0, 1);
            g.shake(0.16);
            if (Math.random() < s * 40) {
              const x = clamp(p.x + rand(-9, 9), B.x - 12, B.x + 12);
              g.fx.mote(x, 0.3, B.z + z0 + far * roll + 1.6 * way, { c: 0xf4e6d8, vz: 3 * way, vy: 1.2, s: 1.3, l: 0.5, k: PUFF, al: 0.6 });
            }
          });
        });
        c.at(t0 + T0, () => {
          hot.dmg = 0;
          c.each(0.5, (k) => (up = 1 - smooth(k)));
          c.rest(1.5, () => (M.glow = 0.5));
          g.shake(0.4);
        });
      },
    );
  },
  // he winds himself up in the middle, and the end of him goes round the rim like the hand of a clock
  tail(g, e, c) {
    const M = e.m,
      B = e.B,
      dir = Math.random() < 0.5 ? 1 : -1,
      k0 = 9 - dir * pick([1, 2]),
      a0 = (k0 * PI) / 9,
      turns = 2.35,
      pts = [gate(B, k0, 14, 0.05), gate(B, k0, 8.5, 0.05)];
    // two rounds of coil, one on top of the other
    for (let i = 1; i <= 24; i++) {
      const u = i / 24,
        a = a0 + dir * (0.5 + u * turns * TAU),
        lap = (u * turns) | 0,
        r = lerp(4.9, 3.7, u);
      pts.push([B.x + Math.sin(a) * r, 0.05 + 2.05 * smooth((u * turns - 0.75) * 1.6) + (lap > 1 ? 0.5 : 0), B.z + Math.cos(a) * r]);
    }
    travel(g, e, k0, pts, 44);
    c.until(
      () => M.left() < 64,
      () => {
        c.mark('circle', B.x, B.z, { r: 6.2, dur: 1 });
        sfx('warn', 1);
        c.at(1, () => g.blow(e, (x, z) => Math.hypot(x - B.x, z - B.z) < 5.6 && g.hero.lift < 1.2, c.dm * 0.7));
      },
    );
    c.until(
      () => M.left() < NECK - 1,
      () => {
        e.mode = 'stalk';
        // where the hand of the clock points now
        const end = M.at(LONG - 4, V0),
          s0 = Math.atan2(end.x - B.x, end.z - B.z),
          t0 = 1.15,
          laps = c.two ? 2 : 1.25,
          w = c.two ? 2.5 : 2.15,
          T0 = (laps * TAU) / w;
        let th = 0;
        const spin = -dir;
        c.mark('circle', B.x, B.z, { r: B.r, dur: t0, a: 0.85 });
        c.mark('circle', B.x, B.z, { r: 6.9, dur: t0 + T0, c: SAFE, solid: 1, a: 0.55 });
        c.mark('cone', B.x, B.z, { r: B.r, half: 0.42, yaw: s0, dur: t0 + T0, solid: 1, a: 0.75, track: (m) => (m.rotation.y = s0 + spin * (th + 0.42)) }); // prettier-ignore
        sfx('warn', t0);
        M.warp = (q, s) => {
          if (s < LONG - 24) return;
          // only the loose end turns; the coil under it takes up the twist
          const k = smooth((s - LONG + 24) / 11),
            x = q.x - B.x,
            z = q.z - B.z,
            r = Math.hypot(x, z),
            full = s > LONG - 13,
            a = full ? s0 + spin * th : Math.atan2(x, z) + spin * th * 0,
            R = full ? 5.4 + (s - LONG + 13) * 0.84 : r;
          if (full) {
            const A = Math.sin(a),
              C = Math.cos(a),
              lag = -spin * (s - LONG + 13) * 0.05 * Math.min(1, th * 2);
            q.x = lerp(q.x, B.x + A * R + C * lag * 3, e.arm);
            q.z = lerp(q.z, B.z + C * R - A * lag * 3, e.arm);
            q.y = lerp(q.y, 0.1, e.arm);
          } else q.y += 2.2 * k * e.arm;
        };
        e.arm = 0;
        c.each(0.7, (k) => (e.arm = smooth(k)));
        c.at(t0, () => {
          hot.from = LONG - 12.5;
          hot.to = LONG;
          hot.rim = 6.4;
          hot.dmg = c.dm;
          sfx('heavy');
          sfx('coil');
          c.each(T0, (k, s) => {
            th += w * s * Math.min(1, k * 8) * Math.min(1, (1 - k) * 8 + 0.15);
            const q = M.at(LONG - 2, V0);
            if (Math.random() < 0.7) g.fx.mote(q.x, 0.4, q.z, { c: 0xffe9d0, s: 1.4, l: 0.45, k: PUFF, al: 0.6, vy: 1 });
          });
        });
        c.at(t0 + T0, () => {
          hot.dmg = 0;
          const p = g.p,
            f = Math.atan2(p.x - B.x, p.z - B.z);
          c.rest(1.4, () => {
            sag(e, B.x + Math.sin(f) * 6, B.z + Math.cos(f) * 6);
            M.fx = Math.sin(f);
            M.fz = Math.cos(f);
          });
        });
      },
    );
  },
  // the sun comes up his throat. The only shade on the island is him
  breath(g, e, c) {
    const M = e.m,
      p = g.p,
      B = e.B,
      s = p.x < B.x ? -1 : 1, // his body lies on your side, his head goes up on the other
      k0 = s < 0 ? 13 : 5,
      zc = 1.6,
      x = (v) => B.x - s * v,
      way = [[x(-15.4), 0.05, B.z + 1.8], [x(-9), 0.05, B.z + zc], [x(0), 0.05, B.z + zc], [x(6), 0.05, B.z + zc - 0.4], [x(10), 0.05, B.z - 2.4], [x(9), 0.05, B.z - 7.2], [x(3), 0.05, B.z - 9], [x(-2), 0.05, B.z - 9]]; // prettier-ignore
    travel(g, e, k0, way, 42);
    c.until(
      () => M.left() < NECK,
      () => {
        e.mode = 'aim';
        M.hx = B.x;
        M.hz = B.z - 6.2;
        M.hy = 6.2;
        M.hk = 5;
        M.fk = 5;
        M.sunTo = -0.5;
        M.sunK = 1.7;
        M.glow = 1.6;
        const t0 = 1.75,
          T0 = 2.3,
          n = c.two ? 2 : 1,
          half = 0.3,
          wide = 1.15,
          ox = B.x,
          oz = B.z - 6.6;
        c.mark('cone', ox, oz, { r: 30, half: wide + half, yaw: 0, dur: t0, a: 0.8 });
        // The marked strip stays safe as the rig turns. His body can shelter you elsewhere too.
        const shelter = markedLane(c.mark, x(-13), B.z + zc + 2.95, { len: 18, w: 3.1, yaw: Math.atan2(-s, 0), dur: t0 + n * (T0 + 0.35), c: SAFE, solid: 1, a: 0.7 }); // prettier-ignore
        g.ui.toast('Put him between you and the sun', 2600);
        sfx('warn', 1.6);
        sfx('choir');
        c.at(t0 - 0.35, () => (M.jawTo = 1));
        for (let r = 0; r < n; r++)
          c.at(t0 + r * (T0 + 0.35), () => {
            const flip = r % 2 ? -1 : 1,
              cone = (r0, r1, mat) => new T.Mesh(new T.CylinderGeometry(r0, r1, 1, 16, 1, true).translate(0, -0.5, 0).rotateX(-PI / 2), mat),
              glow = cone(0.05, 1, g.fx.beamMat(0xff6a20, 0.8)),
              core = cone(0.08, 0.3, new T.MeshBasicMaterial({ color: new T.Color(0xffc060).multiplyScalar(1.9) }));
            let yaw = 0,
              tick = 0;
            const reach = 15;
            glow.add(core);
            e.mode = 'fire';
            g.bossHum(e, 'breath');
            e.marks.push(
              g.fx.add(glow, T0 * c.q, (k) => {
                const m = M.mouth(V0);
                glow.position.copy(m);
                glow.lookAt(ox + Math.sin(yaw) * reach, 0, oz + Math.cos(yaw) * reach);
                const w = reach * half * Math.min(1, k * 9) * Math.min(1, (1 - k) * 9);
                glow.scale.set(w * (1 + 0.06 * Math.sin(k * 160)) + 0.01, w * 0.6 + 0.01, Math.hypot(reach - 2, m.y));
              }),
              g.fx.decal('cone', ox, oz, { r: 30, half, yaw: 0, dur: T0 * c.q, solid: 1, track: (m) => (m.rotation.y = yaw) }),
            );
            c.each(T0, (k, dt) => {
              yaw = flip * lerp(-wide, wide, k);
              M.fx = Math.sin(yaw);
              M.fz = Math.cos(yaw);
              M.fy = -0.42;
              M.fk = 14;
              M.jawTo = 1;
              g.shake(0.2);
              tick -= dt;
              for (let i = 0; i < 4; i++) {
                const d = rand(5, 21),
                  a = yaw + rand(-half, half);
                g.fx.mote(ox + Math.sin(a) * d, 0.3, oz + Math.cos(a) * d, { c: pick(SUN), vy: rand(2, 5), s: rand(0.8, 2.2), l: 0.5, k: FLAME, vx: Math.sin(yaw) * 5, vz: Math.cos(yaw) * 5 }); // prettier-ignore
              }
              const a = Math.atan2(p.x - ox, p.z - oz);
              if (tick <= 0 && Math.abs(angDiff(yaw, a)) < half && !shelter(p.x, p.z) && !shaded(M, p) && g.bossHit(c.dm * 0.75, { x: ox, z: oz })) tick = 0.35;
            });
          });
        c.at(t0 + n * (T0 + 0.35) - 0.25, () => {
          M.sunTo = 6;
          c.rest(1.5, () => {
            sag(e, B.x + clamp(p.x - B.x, -4, 4) * 0.5, B.z - 3);
            M.fx = 0;
            M.fz = 1;
          });
        });
      },
    );
  },
  // loose scales come down and stand on their points. He looks into one of them
  scales(g, e, c) {
    const M = e.m,
      p = g.p,
      B = e.B,
      n = c.two ? 7 : 5,
      shots = c.two ? 3 : 2,
      impact = 1.5,
      S = [];
    face(g, e, c, () => {
      const a0 = rand(TAU);
      e.mode = 'aim';
      M.hy = 6.4;
      M.hk = 4;
      for (let i = 0; i < n; i++) {
        const a = a0 + (i / n) * TAU,
          r = i % 2 ? rand(6, 7.5) : rand(3, 4.4),
          q = { x: p.x + Math.sin(a) * r, z: p.z + Math.cos(a) * r, y: 16, on: 0, t: 0.35 + i * 0.12, yaw: rand(TAU), up: 1 };
        const d = Math.hypot(q.x - B.x, q.z - B.z);
        if (d > 14.5) {
          q.x = B.x + ((q.x - B.x) / d) * 14.5;
          q.z = B.z + ((q.z - B.z) / d) * 14.5;
        }
        S.push(q);
        c.at(q.t, () => c.mark('circle', q.x, q.z, { r: impact, dur: 0.95 }));
        c.at(q.t + 0.95, () => {
          q.on = 1;
          g.fx.dust(q.x, q.z, 7, 1.4);
          g.shake(0.22);
          sfx('land');
          g.blow(e, (x, z) => Math.hypot(x - q.x, z - q.z) < impact && g.hero.lift < 1.5, c.dm * 0.7);
        });
      }
      c.each(0.9, (k) => (M.roll = Math.sin(k * 26) * 0.35));
      sfx('shatter');
      const t0 = 0.35 + n * 0.12 + 1.05,
        beat = 1.55,
        life = t0 + shots * beat + 0.2,
        im = new T.InstancedMesh(scaleGeo(), pbr({}, 'metal'), n);
      im.frustumCulled = false;
      im.castShadow = true;
      let clock = 0,
        was = p.act;
      e.marks.push(
        g.fx.add(im, life * c.q + 0.3, (k) => {
          clock = k * (life + 0.3 / c.q);
          // your sword breaks them, and light has nowhere to go from a broken mirror
          const a = p.act;
          if (a && a.fired && a !== was && /attack|leap|whirl|night|fissure/.test(a.id)) {
            if (a.id !== 'whirl') was = a;
            for (const q of S)
              if (q.on && Math.hypot(q.x - p.x, q.z - p.z) < 3.3) {
                q.on = 0;
                g.fx.shards(q.x, 1.2, q.z, 12, CHIPS, 7);
                sfx('shatter');
              }
          }
          S.forEach((q, i) => {
            const f = clamp((clock - q.t - 0.6) / 0.35, 0, 1),
              gone = clock > q.t + 0.95 && !q.on;
            O.position.set(q.x, gone ? -9 : lerp(15, 0, f * f), q.z);
            O.rotation.set(0, q.yaw + (1 - f) * 9, 0);
            O.scale.setScalar(clock < q.t + 0.5 || gone ? 0 : 1);
            O.updateMatrix();
            im.setMatrixAt(i, O.matrix);
          });
          im.instanceMatrix.needsUpdate = true;
        }),
      );
      for (let r = 0; r < shots; r++)
        c.at(t0 + r * beat, () => {
          const L = S.filter((q) => q.on);
          if (!L.length) return;
          // head, a mirror, the next, and on past you
          const path = [{ x: M.head.x + M.dir.x * 2, z: M.head.z + M.dir.z * 2 }];
          let at = path[0];
          const left = L.slice();
          for (let i = 0; i < (c.two ? 5 : 4) && left.length; i++) {
            left.sort((a, b) => score(a, at, p) - score(b, at, p));
            at = left.shift();
            path.push(at);
          }
          if (path.length > 2) {
            const a = path[path.length - 1],
              f = Math.atan2(p.x - a.x, p.z - a.z);
            path.push({ x: a.x + Math.sin(f) * 12, z: a.z + Math.cos(f) * 12 });
          }
          const t = 1.05, beams = [];
          M.jawTo = 0.7;
          M.sunTo = 1;
          M.glow = 1.3;
          for (let i = 0; i < path.length - 1; i++) {
            const a = path[i],
              b = path[i + 1];
            if (i) a.yaw = Math.atan2(b.x - a.x, b.z - a.z);
            beams.push(markedLane(c.mark, a.x, a.z, { len: Math.hypot(b.x - a.x, b.z - a.z), w: 1.5, yaw: Math.atan2(b.x - a.x, b.z - a.z), dur: t }));
          }
          sfx('warn', t);
          c.at(t, () => {
            let hit = false;
            M.sunTo = 6;
            sfx('bolt');
            sfx('chain');
            for (let i = 0; i < path.length - 1; i++) {
              const a = path[i],
                b = path[i + 1];
              if (i && !a.on) break; // broken in time
              ray(g, i ? [a.x, 1.3, a.z] : M.mouth(V0).toArray(), [b.x, 1.3, b.z], 0.36, 0.4);
              g.fx.sparks(b.x, 1.3, b.z, 6, SUN, 12);
              hit ||= beams[i](p.x, p.z);
            }
            g.shake(0.3);
            if (hit && g.hero.lift < 1.6) g.bossHit(c.dm * 0.9);
          });
        });
      c.at(life, () => {
        for (const q of S)
          if (q.on) {
            q.on = 0;
            g.fx.shards(q.x, 1.2, q.z, 8, CHIPS, 5);
          }
        sfx('shatter');
        c.rest(1.25);
      });
    });
  },
  // straight up and out of sight. Only his shadow stays, and it is looking for you
  shadow(g, e, c) {
    const M = e.m,
      p = g.p,
      B = e.B,
      n = c.two ? 2 : 1,
      h = M.at(0, V0),
      x = clamp(h.x, B.x - 9, B.x + 9),
      z = Math.min(h.z, B.z + 4);
    M.settle();
    e.mode = 'track';
    M.go([[x + 1, Math.max(3, h.y + 2), z - 2], [x, 14, z - 6], [x - 4, 30, z - 9], [x, 60, z - 12], [x, 130, z - 12]], 52); // prettier-ignore
    sfx('heavy');
    sfx('choir');
    const dark = new T.Mesh(
        shadeGeo(),
        new T.MeshBasicMaterial({ color: 0x24104e, transparent: true, opacity: 0.5, depthWrite: false, side: T.DoubleSide }),
      ),
      D = dark.geometry.attributes.position;
    dark.frustumCulled = false;
    dark.renderOrder = 2;
    c.until(
      () => M.at(LONG).y > 22,
      () => {
        e.away = true;
        let a = rand(TAU),
          cx = B.x,
          cz = B.z,
          lock = null,
          fade = 0;
        const circle = c.two ? 1.7 : 2.3;
        e.marks.push(
          g.fx.add(dark, 60, () => {
            // his outline, drawn as one strip: snout, horns, and the rest of him
            for (let i = 0; i < SHADE; i++) {
              const s = i * 0.8 - 3,
                w = (s < 0 ? [0.35, 0.8, 1.0, 1.9][i] : girth(s * 1.6) * 0.95) * smooth(fade),
                q = a - s * 0.13,
                r = 7.2 + Math.sin(s * 0.35 + a) * 1.1;
              let x, z, nx, nz;
              if (lock) {
                const v = 11 - s * 0.72;
                nx = Math.cos(lock.f);
                nz = -Math.sin(lock.f);
                x = lock.x + Math.sin(lock.f) * v;
                z = lock.z + Math.cos(lock.f) * v;
              } else {
                nx = Math.sin(q);
                nz = Math.cos(q);
                x = cx + nx * r;
                z = cz + nz * r;
              }
              const W = Math.hypot(x - B.x, z - B.z) > B.r - 0.3 ? 0 : w;
              D.setXYZ(i * 2, x + nx * W, 0.05, z + nz * W);
              D.setXYZ(i * 2 + 1, x - nx * W, 0.05, z - nz * W);
            }
            D.needsUpdate = true;
          }),
        );
        const fall = (r) => {
          lock = null;
          c.each(circle, (k, s) => {
            fade = Math.min(1, fade + s * 3);
            a += s * 2.6;
            cx = damp(cx, p.x, 1.8, s);
            cz = damp(cz, p.z, 1.8, s);
          });
          if (c.two)
            for (let i = 0; i < 4; i++)
              c.at(0.2 + i * 0.35, () => {
                const X = p.x + rand(-2, 2),
                  Z = p.z + rand(-2, 2),
                  radius = 1.4;
                c.mark('circle', X, Z, { r: radius, dur: 0.9 });
                c.at(0.9, () => {
                  ray(g, [X, 15, Z], [X, 0, Z], 0.5, 0.25);
                  g.fx.burst(X, 0.4, Z, 7, SUN, 6);
                  g.blow(e, (u, v) => Math.hypot(u - X, v - Z) < radius, c.dm * 0.5);
                });
              });
          c.at(circle, () => {
            const t = c.two ? 1.05 : 1.2,
              w = 4.2,
              f = (r ? PI / 2 : 0) + rand(-0.45, 0.45) + (r ? pick([-0.4, 0.4]) : 0),
              // the line runs through you, wall to wall
              ux = Math.sin(f),
              uz = Math.cos(f),
              al = (p.x - B.x) * ux + (p.z - B.z) * uz,
              ox = p.x - ux * al,
              oz = p.z - uz * al,
              hw = Math.sqrt(Math.max(9, B.r * B.r - (ox - B.x) ** 2 - (oz - B.z) ** 2)),
              s = uz < 0 && !r ? -1 : 1, // his head comes down on the near side
              F = s > 0 ? f : f + PI;
            lock = { x: ox, z: oz, f: F };
            const shadow = markedLane(c.mark, ox - ux * hw, oz - uz * hw, { len: hw * 2, w, yaw: f, dur: t });
            sfx('warn', t);
            const vx = Math.sin(F),
              vz = Math.cos(F),
              at = (d, y) => [ox + vx * d, y, oz + vz * d];
            let y = 34;
            c.at(t - 0.42, () => {
              M.lay([at(-hw - 48, -34), at(-hw - 24, -20), at(-hw - 9, -4), at(-hw - 1, 0.1), at(-hw * 0.5, 0.05), at(0, 0.05), at(hw - 6.5, 0.05)]);
              M.warp = (q, S) => {
                q.y += y * (1 + 0.012 * S);
              };
              M.snap();
              c.each(0.42, (k) => {
                y = 34 * (1 - k * k);
              });
            });
            c.at(t, () => {
              y = 0;
              fade = 0;
              e.away = false;
              sfx('big');
              sfx('boom');
              g.shake(1);
              g.post.kick = Math.max(g.post.kick, 0.6);
              g.post.wave(p.x, 0, p.z, 1.8, g.cam);
              for (let i = -3; i <= 3; i++) {
                const d = (i / 3.4) * hw;
                g.fx.dust(ox + ux * d, oz + uz * d, 8, 3);
                g.fx.shards(ox + ux * d, 0.5, oz + uz * d, 4, CHIPS, 6);
              }
              g.blow(e, shadow, c.dm * 1.6);
              if (c.two)
                for (const q of [-1, 1])
                  for (let i = -3; i <= 3; i++) {
                    const d = i * 4 + q;
                    if (Math.abs(d) < hw) g.shoot(ox + ux * d + uz * q * 2, oz + uz * d - ux * q * 2, f + (q * PI) / 2, 6.5, c.dm * 0.5, 0.3);
                  }
              if (r < n - 1) {
                c.at(1.1, () => {
                  M.settle();
                  const k = M.at(0, V0);
                  M.go([[k.x + vx * 3, 2, k.z + vz * 3], [k.x + vx * 6, 12, k.z + vz * 7], [k.x, 40, k.z], [k.x, 130, k.z]], 60); // prettier-ignore
                  c.until(
                    () => M.at(LONG).y > 22,
                    () => {
                      e.away = true;
                      fall(r + 1);
                    },
                  );
                });
              } else
                c.rest(1.7, () => {
                  M.settle();
                  e.mode = 'track';
                  M.glow = 0.5;
                  M.jawTo = 0.4;
                });
            });
          });
        };
        fall(0);
      },
    );
  },
  // hands, at last. He is still getting used to them
  claws(g, e, c) {
    const M = e.m,
      p = g.p,
      n = 5,
      beat = 0.62,
      warn = 0.92;
    face(g, e, c, () => {
      for (let k = 0; k < n; k++)
        c.at(k * beat, () => {
          const i = k % 2,
            L = M.claws[i],
            last = k === n - 1,
            r = last ? 3.7 : 2.7,
            x = p.x + g.in.mx * 1.4 + (k % 2 ? rand(-1, 1) : 0),
            z = p.z + g.in.my * 1.4 + (k % 2 ? rand(-1, 1) : 0),
            t = last ? warn + 0.2 : warn;
          c.mark('circle', x, z, { r, dur: t });
          if (k % 2 === 0) sfx('warn', t);
          L.on = 1;
          L.x = lerp(M.head.x, x, 0.6);
          L.z = lerp(M.head.z, z, 0.6);
          L.y = 7.5;
          if (last) {
            const R = M.claws[1 - i];
            c.at(0.2, () => {
              R.on = 1;
              R.x = x - 1.5;
              R.z = z;
              R.y = 8;
            });
          }
          c.at(t - 0.12, () => {
            L.x = x;
            L.z = z;
            L.y = 0.35;
            if (last) Object.assign(M.claws[1 - i], { x: x + (i ? -1.9 : 1.9), z: z - 0.6, y: 0.35 });
            if (last) L.x += i ? 1.2 : -1.2;
          });
          c.at(t, () => {
            g.blow(e, (X, Z) => Math.hypot(X - x, Z - z) < r && g.hero.lift < 1.2, c.dm * (last ? 1.2 : 0.85));
            g.fx.crack(x, z, r, 1.6, 0, 0xffa040);
            g.fx.dust(x, z, 9, r * 0.8);
            g.fx.burst(x, 0.4, z, 8, SUN, 7);
            g.shake(last ? 0.7 : 0.35);
            sfx(last ? 'big' : 'boom');
          });
          if (!last) c.at(t + 0.35, () => (L.on = 0));
        });
      c.at((n - 1) * beat + warn + 0.45, () => c.rest(1.45, () => sag(e, lerp(M.head.x, p.x, 0.3), lerp(M.head.z, p.z, 0.3))));
    });
  },
  // all the way round you, and then less and less of the way round you
  coil(g, e, c) {
    const M = e.m,
      B = e.B,
      dir = Math.random() < 0.5 ? 1 : -1,
      k0 = 9 - dir * 2,
      a0 = (k0 * PI) / 9,
      R0 = 12.4,
      R1 = 4.3,
      full = (e.shield = e.baseLife * 0.05),
      T0 = 6.4,
      pts = [gate(B, k0, 14.6, 0.05)],
      seg = 20,
      aim = a0 + dir * (0.35 + (LONG + 1) / R0);
    for (let i = 1; i <= seg; i++) {
      const a = a0 + (dir * (0.35 + (LONG + 1) / R0) * i) / seg;
      pts.push([B.x + Math.sin(a) * R0, 0.05, B.z + Math.cos(a) * R0]);
    }
    e.shield = 0;
    travel(g, e, k0, pts, 50);
    g.ui.say('Stay. It is warm in the middle.');
    c.until(
      () => M.left() < 14,
      () => {
        let k = 0,
          left = 8,
          creak = 1.1,
          squeeze = false;
        e.shield = full;
        g.ui.toast('Break the coil, or roll over it', 2800);
        sfx('coil');
        M.shape = (s0, o) => {
          const s = s0 + M.left(),
            r = lerp(R0, R1, k),
            q = s / (r + (s / LONG) * 1.2),
            a = aim - dir * q;
          const rr = r + (2.35 * q) / TAU;
          // the head is carried high, over the rest
          const up = smooth(1 - s / 13);
          return o.set(B.x + Math.sin(a) * (rr - up * 0.6), 0.05 + up * 4.2, B.z + Math.cos(a) * (rr - up * 0.6));
        };
        M.shapeTo = 1;
        M.shapeK = 5;
        e.mode = 'track';
        c.each(T0 + 0.4, (u, dt) => {
          const t = u * (T0 + 0.4);
          k = smooth(clamp((t - 0.6) / (T0 - 1.4), 0, 1)) * 0.92 + (t > T0 - 0.15 ? 0.08 : 0);
          M.crack = 1 - e.shield / full + (e.phase > 1 ? 0.3 : 0);
          const on = Math.ceil((e.shield / full) * 8);
          while (left > on) {
            left--;
            g.fx.shards(e.x, 1.2, e.z, 9, CHIPS, 7);
            sfx('chain');
          }
          if ((creak -= dt) < 0) {
            creak = 1.1;
            sfx('coil', 1, rand(-0.5, 0.5));
          }
          if (Math.random() < dt * 30) {
            const q = M.at(rand(LONG * 0.6), V0);
            g.fx.mote(q.x, 0.3, q.z, { c: 0xf4e6d8, s: 1, l: 0.5, k: PUFF, al: 0.5, vy: 0.8 });
          }
          if (e.shield <= 0 && !squeeze) {
            // it lets go
            c.live() && (e.turnId++, drop(g, e));
            loosen(g, e);
            return false;
          }
          if (t > T0 - 1.25 && !squeeze) {
            squeeze = true;
            c.mark('circle', B.x, B.z, { r: R1 + 1.2, dur: 1.25 });
            sfx('warn', 1.25);
          }
        });
        c.at(T0, () => {
          e.shield = 0;
          g.fx.ring(B.x, B.z, R1 + 1.4, DANGER, 0.4);
          g.fx.shards(B.x, 1, B.z, 18, CHIPS, 8);
          g.shake(1);
          sfx('big');
          g.blow(e, (x, z) => Math.hypot(x - B.x, z - B.z) < R1 + 1.1, c.dm * 1.7);
          c.at(0.45, () => c.rest(1.4, () => (M.glow = 0.5)));
        });
      },
    );
  },
};
// whoever is nearest the light and nearest you is the next mirror
const score = (q, at, p) => Math.hypot(q.x - at.x, q.z - at.z) * 0.6 + Math.abs(Math.hypot(q.x - p.x, q.z - p.z) - 4) + (q.r ??= rand(3));
const SHADE = 58;
function shadeGeo() {
  const g = new T.BufferGeometry(),
    I = [];
  for (let i = 0; i < SHADE - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(SHADE * 6), 3).setUsage(T.DynamicDrawUsage));
  g.setIndex(I);
  return g;
}
let kite;
function scaleGeo() {
  if (kite) return kite;
  const s = new T.Shape(),
    g = new Geo();
  s.moveTo(0, -0.2);
  s.lineTo(0.62, 0.7);
  s.quadraticCurveTo(1.05, 1.35, 0.8, 2.05);
  s.quadraticCurveTo(0.55, 2.6, 0, 3.3);
  s.quadraticCurveTo(-0.55, 2.6, -0.8, 2.05);
  s.quadraticCurveTo(-1.05, 1.35, -0.62, 0.7);
  s.lineTo(0, -0.2);
  const cut = (k, d, z) => new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -d / 2 + z).scale(k, k, 1);
  g.add(cut(1, 0.16, 0), [0xb5762a, 0xf6c765]);
  g.add(cut(0.86, 0.24, 0), [0x3f9f8a, 0xe9fff4], { p: [0, 0.2, 0] });
  g.add(cut(0.5, 0.3, 0), [0xffffff, 0xffffff], { p: [0, 0.75, 0] });
  kite = g.build();
  kite.userData.keep = 1;
  return kite;
}
// is some part of him between you and his mouth?
function shaded(M, p) {
  const m = M.mouth(V1);
  for (let k = 0.35; k < 0.97; k += 0.045) {
    const x = lerp(m.x, p.x, k),
      y = lerp(m.y, 0.9, k),
      z = lerp(m.z, p.z, k);
    for (let i = 12; i < G.length; i++) {
      const a = i * 3;
      if ((M.P[a] - x) ** 2 + ((M.P[a + 1] - y) * 0.9) ** 2 + (M.P[a + 2] - z) ** 2 < (G[i] + 0.12) ** 2) return true;
    }
  }
  return false;
}
function loosen(g, e) {
  const M = e.m;
  e.vuln = 3;
  e.next = 3.3;
  g.ui.say('Ah. You bite as well.');
  sfx('shatter');
  sfx('finish');
  g.freeze = 0.12;
  g.shake(0.7);
  g.post.kick = 0.8;
  g.post.wave(e.x, 1.5, e.z, 1.8, g.cam);
  g.fx.shards(e.x, 1.4, e.z, 26, CHIPS, 9);
  g.fx.ring(e.x, e.z, 6, 0x9a6bff, 0.6);
  M.struck(e.x, e.z, 3);
  M.settle();
  M.shape = null;
  M.crack = e.phase > 1 ? 0.35 : 0.1;
  M.glow = 0.4;
  M.jawTo = 0.5;
  e.mode = 'track';
}

/* ---------- the fight ---------- */
export function dragonStart(g, B) {
  const e = g.bossEnter(B, 0.5, B.x, B.z - 6),
    M = e.m,
    q = g.cam.aspect < 1 ? 1 : 0;
  hot.dmg = 0;
  e.mode = 'track';
  e.film = e.fix = true;
  e.desc = 0;
  e.at = { x: B.x, y: -6, z: B.z - 22 };
  M.onPose = () => {};
  const P = (x, y, z) => [B.x + x, y, B.z + z];
  M.lay([P(30, -60, -40), P(24, -44, -34), P(16, -26, -28)]);
  M.v = 26;
  M.go([P(12, -8, -25), P(9, 5, -23), P(2, 13, -22), P(-6, 13.5, -21.5), P(-13, 8, -20), P(-19, 0.5, -15.5), gate(B, 12, 17.6, 0.4), P(-10, 0.1, -5), P(-4.5, 0.1, -7.2), P(3, 0.1, -8.5), P(8, 0.1, -4), P(2.5, 0.1, -0.5), P(-3, 0.1, 0)], 33); // prettier-ignore
  sfx('choir');
  sfx('heavy');
  const eye = e.at;
  g.film(
    5.6,
    (k) => {
      // from low on the floor, following the head over the arches and down
      const u = smooth((k - 0.55) / 0.35);
      return [
        B.x + lerp(2.5, q ? 1.2 : -3.4, u),
        lerp(1.4, 2.6, u),
        B.z + lerp(q ? 9.5 : 6, q ? 8.4 : 6.2, u),
        lerp(eye.x, B.x + (q ? 0.2 : 1.5), u * 0.6),
        eye.y,
        eye.z,
      ];
    },
    0.45,
    0.8,
  );
  g.cine.lock = true;
  const id = e.turnId,
    at = (t, f) => g.after(t, () => g.boss === e && e.turnId === id && f());
  at(0.5, () => g.ui.say('Nine hundred years I waited for a sun. Then I stopped waiting.'));
  for (const t of [1.2, 2.2, 2.9]) at(t, () => g.shake(0.35));
  g.tasks.push((dt) => {
    if (g.boss !== e || !e.film) return false;
    eye.x = damp(eye.x, clamp(M.head.x, B.x - 9, B.x + 9), 6, dt);
    eye.y = damp(eye.y, Math.max(0.5, M.head.y + 0.3), 6, dt);
    eye.z = damp(eye.z, M.head.z, 6, dt);
    if (M.left() > NECK + 2 || e.mode === 'hold') return true;
    e.mode = 'hold';
    M.hx = B.x - 0.4;
    M.hy = 4.6;
    M.hz = B.z - 1.8;
    M.hk = 4.5;
    M.fk = 5;
    M.fx = 0.1;
    M.fy = -0.2;
    M.fz = 1;
  });
  at(4.2, () => {
    M.jawTo = 0.95;
    M.sunTo = 1.5;
    M.glow = 1.5;
    g.shake(0.7);
    g.bossHum(e, 'roar_dragon');
    g.post.wave(M.head.x, 4, M.head.z, 1.8, g.cam);
    g.fx.ring(B.x, B.z - 3, 9, 0xffd98a, 0.8);
  });
  at(5.1, () => {
    M.jawTo = 0.1;
    M.sunTo = 6;
    M.glow = 1;
    e.film = e.fix = false;
    e.mode = 'stalk';
  });
}

export function dragonThink(g, e, dt) {
  const M = e.m,
    p = g.p;
  if (e.flash > 0.98 && !(e.shook > g.time)) {
    e.shook = g.time + 0.12;
    M.struck(e.x, e.z, 0.35);
  }
  if (!M.claws.some((L) => L.on) || e.phase > 1) lead(g, e, dt);
  touch(g, e, dt);
  // the sun shines through him, and sheds
  const s = M.at(clamp(M.sunTo, 0, LONG), V0);
  if (Math.random() < dt * 9)
    g.fx.mote(s.x + rand(-1, 1), s.y + rand(-0.4, 1.4), s.z + rand(-1, 1), { c: pick(SUN), vy: rand(0.8, 2.2), s: rand(0.18, 0.4), l: 0.9, drag: 1 });
  if (M.v > 20 && Math.random() < dt * 40) {
    // cloud torn up where he goes over the rim
    const i = (rand(G.length) | 0) * 3;
    if (M.P[i + 1] > -6 && M.P[i + 1] < 1.5) g.fx.mote(M.P[i], M.P[i + 1], M.P[i + 2], { c: 0xffffff, vy: 1.5, s: 1.8, l: 0.7, k: PUFF, al: 0.5 });
  }
  if (e.film) return;
  e.next -= dt;
  const f = e.hp / e.max;
  if (e.phase === 1 && f < 0.5 && !p.dead) return burnThrough(g, e);
  if (p.dead) {
    if (e.next < 50 && e.mode === 'track' && M.left() < 1) e.mode = 'stalk';
    return;
  }
  if (e.next > 0) return;
  hot.dmg = 0;
  e.away = false;
  const c = turn(g, e);
  if ((e.prayed < 1 && f < 0.76) || (e.prayed < 2 && f < 0.25)) {
    e.prayed += f < 0.5 ? 2 : 1;
    return MOVES.coil(g, e, c);
  }
  const L = SEQ[e.phase - 1];
  MOVES[e.force || L[e.i++ % L.length]](g, e, c); // force: for trying one move at a time
}

/* ---------- the sun gets out ---------- */
function burnThrough(g, e) {
  const M = e.m,
    B = e.B;
  drop(g, e);
  g.bolts = [];
  e.phase = 2;
  e.prayed = Math.max(1, e.prayed);
  e.film = e.immune = e.fix = true;
  e.next = 0.2;
  e.i = 0;
  e.vuln = 0;
  e.shield = 0;
  const id = e.turnId,
    q = g.cam.aspect < 1 ? 1 : 0,
    at = (t, f) => g.after(t, () => g.boss === e && !e.dead && e.turnId === id && f()),
    CUT = 1.35,
    zc = B.z - 22.5;
  M.settle();
  e.mode = 'hold';
  // first his throat, close; he cannot keep it down
  const h = M.at(0, new T.Vector3()),
    a = Math.atan2(g.p.x - h.x, g.p.z - h.z) || 0,
    X = clamp(h.x, B.x - 9, B.x + 9),
    Z = clamp(h.z, B.z - 9, B.z + 5);
  Object.assign(M, { hx: X, hy: 5.2, hz: Z, hk: 6, fx: Math.sin(a), fz: Math.cos(a), fy: 0.35, fk: 8, jawTo: 0.8, sunTo: 3.5, glow: 2, crack: 1 });
  let lift = -52;
  g.film(
    6.1,
    (k) => {
      const t = k * 6.1;
      if (t < CUT) {
        const r = q ? 9.5 : 8;
        return [X + Math.sin(a + 0.9) * r, 3.2, Z + Math.cos(a + 0.9) * r, M.head.x, M.head.y - 0.6, M.head.z];
      }
      const u = smooth((t - CUT) / 2.2);
      return [B.x + lerp(5, -2.5, u), lerp(1.2, 3.4, u), B.z + (q ? lerp(4, -3, u) : lerp(2, -3, u)), B.x, lerp(4, q ? 14.5 : 14, u), zc + 4];
    },
    0.3,
    0.9,
  );
  g.cine.lock = true;
  sfx('shatter');
  g.shake(0.5);
  g.freeze = 0.1;
  for (let k = 0; k < 5; k++)
    at(0.2 + k * 0.22, () => {
      const s = M.at(rand(12), V0);
      g.fx.shards(s.x, s.y, s.z, 8, CHIPS, 5);
      g.fx.sparks(s.x, s.y, s.z, 8, SUN, 14);
      g.shake(0.3);
      sfx('hit', 0.6);
    });
  at(CUT, () => {
    // he has gone up behind the window, out of the cloud
    g.post.wash = 0.9;
    M.shape = (s, o) => M.ascend(B.x, zc, lift)(s, o);
    M.shapeW = M.shapeTo = 1;
    M.neck = M.neckTo = 0;
    e.mode = 'track';
    M.snap();
    M.jawTo = 0.2;
    sfx('heavy');
    sfx('choir');
    setMood(2, { phase: 2 });
  });
  let t = 0;
  g.tasks.push((s) => {
    if (g.boss !== e || e.turnId !== id) return false;
    t += s;
    lift = lerp(-52, 7, 1 - (1 - clamp((t - CUT) / 1.7, 0, 1)) ** 2);
    if (t > CUT + 1.6) lift += (t - CUT - 1.6) * 0.7;
    return t < 5.25;
  });
  at(CUT + 1.55, () => {
    M.hornTo = M.legTo = M.heatTo = 1;
    M.jawTo = 1;
    M.glow = 2.2;
    M.crack = 0.6;
    g.post.wash = 0.45;
    g.post.kick = 1;
    g.shake(1.1);
    g.freeze = 0.12;
    g.buzz(90);
    g.bossHum(e, 'roar_dragon');
    sfx('shatter');
    const h = M.head;
    g.post.wave(h.x, h.y, h.z, 2.6, g.cam);
    g.fx.sparks(h.x, h.y - 2, h.z, 50, SUN, 26);
    g.fx.shards(h.x, h.y - 3, h.z, 40, CHIPS, 9);
    g.fx.ring(B.x, B.z, B.r, 0xffb060, 1);
  });
  at(CUT + 2.1, () => g.ui.say('Look at me. LOOK. This is what I was promised.'));
  at(5.3, () => {
    M.settle();
    e.mode = 'track';
    M.jawTo = 0.1;
    M.glow = 1;
    M.crack = 0.35;
    M.sunTo = 6;
    M.go([[B.x - 4, 12, zc - 3], [B.x - 9, 4, zc - 2], gate(B, 11, 23, -5)], 40); // prettier-ignore
  });
  at(5.9, () => {
    e.film = e.fix = e.immune = false;
  });
}

/* ---------- the end of him ---------- */
export function dragonDie(g, e) {
  const M = e.m,
    B = e.B;
  hot.dmg = 0;
  g.bossFell(e);
  e.film = true;
  g.slow = 1;
  g.freeze = 0.22;
  g.post.kick = 1;
  g.post.wash = 0.4;
  g.buzz(120);
  const q = g.cam.aspect < 1 ? 1 : 0,
    CUT = 1.25,
    UPT = CUT + 1.5,
    END = 4.5,
    LAST = 8.3,
    cx = B.x,
    cz = B.z - 5,
    h = M.at(0, new T.Vector3()),
    a = Math.atan2(g.p.x - h.x, g.p.z - h.z) || 0,
    X = clamp(h.x, B.x - 9, B.x + 9),
    Z = clamp(h.z, B.z - 9, B.z + 5);
  let lift = -44,
    t = 0,
    worm = null;
  M.claws[0].on = M.claws[1].on = 0;
  M.settle();
  Object.assign(M, { neckTo: 1, hx: X, hy: 4.6, hz: Z, hk: 5, fx: Math.sin(a), fz: Math.cos(a), fy: 0.5, fk: 8, jawTo: 1, glow: 2, crack: 1 });
  g.film(
    LAST + 0.7,
    (k) => {
      const t = k * (LAST + 0.7);
      if (t < CUT) {
        const r = q ? 9.5 : 8;
        return [X + Math.sin(a - 0.8) * r, 2.6, Z + Math.cos(a - 0.8) * r, M.head.x, M.head.y - 0.6, M.head.z];
      }
      const u = smooth((t - CUT) / 1.7),
        v = smooth((t - END - 0.35) / 1.5);
      // up with him, and then down to what is left
      return [
        cx + lerp(lerp(5, 2.5, u), 1.1, v),
        lerp(lerp(1.3, 2.2, u), 1.5, v),
        lerp(cz + (q ? 17 : 14), cz + 4.6, v),
        cx,
        lerp(lerp(2, q ? 9.6 : 8.6, u), 0.25, v),
        cz + v * 0.6,
      ];
    },
    0.25,
    0.8,
  );
  g.cine.lock = true;
  sfx('big');
  sfx('shatter');
  setMood(0);
  g.shake(1.1);
  g.fx.shards(e.x, 2, e.z, 40, CHIPS, 9);
  g.tasks.push((dt) => {
    if (t >= END) return false;
    t += dt;
    M.root.position.set(cx, 0, cz);
    M.root.rotation.set(0, 0, 0);
    M.root.scale.setScalar(1);
    lift = -44 * (1 - clamp((t - CUT) / 1.5, 0, 1)) ** 2;
    // the light goes out of him from the tail up, and then all at once
    const w = clamp((t - END + 0.35) / 0.35, 0, 1),
      u = M.mat.userData.u;
    u.uFlashC.value.set(0xffe2b0).multiplyScalar(1.8);
    u.uFlash.value = w * w * 0.9;
    if (t > UPT + 0.7) {
      M.glow = damp(M.glow, 0.1, 2, dt);
      M.heatTo = 0.25;
      M.still = 1;
    }
    M.update(g.time + e.ph, dt, 0);
    if (Math.random() < 0.6 && t > CUT)
      g.fx.mote(cx + rand(-4, 4), rand(1, 14), cz + rand(-3, 4), { c: pick(SUN), vy: rand(1, 4), s: rand(0.15, 0.4), l: 1, drag: 1 });
    return true;
  });
  g.after(CUT, () => {
    g.post.wash = 0.9;
    M.shape = (s, o) => M.ascend(cx, cz, lift)(s, o);
    M.shapeW = M.shapeTo = 1;
    M.neck = M.neckTo = 0;
    M.hornTo = M.legTo = M.heatTo = 1;
    M.horn = M.legW = M.heat = 1;
    M.jawTo = 0.15;
    M.snap();
    g.shake(1);
    g.fx.crack(cx, cz, 6.5, 3.2, 0, 0xffa040);
    g.fx.dust(cx, cz, 20, 5);
    g.fx.shards(cx, 0.5, cz, 24, CHIPS, 9);
    sfx('heavy');
    sfx('choir');
  });
  g.after(UPT, () => {
    g.fx.ring(cx, cz, 12, 0xffd98a, 0.8);
    g.fx.beam(cx, cz, 2.4, 0xffd98a, 1.6, 30);
    g.post.wave(M.head.x, M.head.y, M.head.z, 2, g.cam);
    sfx('big');
    g.ui.say('There. You see? I only needed… a little…');
  });
  for (const k of [UPT + 0.9, UPT + 1.25, UPT + 1.5])
    g.after(k, () => {
      const s = M.at(rand(16), V0);
      g.fx.shards(s.x, s.y, s.z, 12, CHIPS, 5);
      g.shake(0.4);
      sfx('hit', 0.8);
    });
  g.after(END, () => {
    g.freeze = 0.1;
    g.fx.shatter('boss:dragon', M.root, 0, 0, 1.7);
    M.root.visible = false;
    g.fx.sparks(cx, 11, cz, 70, SUN, 26);
    g.fx.sparks(cx, 4, cz, 40, SUN, 20);
    g.post.wave(cx, 9, cz, 2.6, g.cam);
    g.post.wash = 0.5;
    g.post.kick = 1;
    g.shake(1.1);
    g.buzz(120);
    g.fx.ring(cx, cz, 14, 0x6b2468, 1);
    sfx('shatter');
    sfx('big');
    worm = smallSnake(g, cx, cz + 0.8, LAST - END + 0.6);
    void worm;
  });
  g.after(END + 2, () => g.ui.say('Oh. It is so quiet, being small.'));
  g.after(LAST, () => {
    e.x = cx;
    e.z = cz + 3;
    g.bossSpoils(e);
  });
}
// what was inside: somebody very small and brown, who looks at you, and goes home
function smallSnake(g, x, z, dur) {
  const n = 46,
    geo = new T.SphereGeometry(1, 8, 6),
    m = new T.InstancedMesh(geo, pbr({ vertexColors: false }), n),
    c = new T.Color();
  m.frustumCulled = false;
  m.castShadow = true;
  for (let i = 0; i < n; i++) m.setColorAt(i, c.set(i % 8 > 4 ? 0x2c1c14 : i < 3 ? 0x8a6238 : 0x6b4a2c));
  return g.fx.add(m, dur, (k) => {
    const t = k * dur,
      on = smooth((t - 0.5) / 0.5), // the dust clears first
      go = Math.max(0, t - 2.5) ** 1.6 * 1.7,
      up = smooth((t - 1.2) / 0.5) * smooth((2.55 - t) / 0.3);
    for (let i = 0; i < n; i++) {
      const s = i * 0.055 - go,
        coil = smooth(1 - go * 0.8),
        a = i * 0.19 + 0.6,
        r = 0.2 + i * 0.0085,
        lx = -s * 0.9 - 0.3,
        lz = Math.sin(s * 3.4) * 0.2;
      O.position.set(x + lerp(lx, Math.sin(a) * r, coil), 0.08 + (i < 12 ? up * (12 - i) * 0.036 : 0), z + lerp(lz, Math.cos(a) * r, coil));
      O.rotation.set(0, 0, 0);
      O.scale.setScalar(on * (i < 3 ? 0.1 : 0.085 * (1 - (i / n) ** 3)));
      O.updateMatrix();
      m.setMatrixAt(i, O.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
}
