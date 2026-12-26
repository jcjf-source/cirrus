// The Grafting Hart of the Painted Orchards: how he goes about it. His shape is made in tools/graft.mjs, his bones are in js/localrig.js, and what they
// hang from is js/creature.js. He reads M.atk and M.move, as everybody does:
//   'blow'    he puts his antlers down to whatever lies before him and rakes it up
//   'slam'    he carries it round with him, all the way: a leap, and a whole turn in the air
//   'charge'  he scrapes the ground, and throws up whatever stands before him
// M.graftAt(v): where in the world the hollow between his antlers is, for whatever he has caught there. M.host.j.cradle is a bone to hang it from.
// M.feast (0 to 1): how brightly his fruit burns, over and above
import { T, GLOW, clamp, damp, lerp } from './gfx.js';
import { smooth, spring } from './limbs.js';
import { rigOf } from './localrig.js';

const { sin, cos, atan2, acos, hypot, max, abs, PI, floor } = Math, TAU = PI * 2;
/* ---------- his legs are solved in the plane of his side ---------- */
// the angle of a bone that points from one place to another, from straight down
const lean = (y, z) => atan2(-z, -y);
let G;
function measured() {
  const rig = rigOf('graft'), at = (n) => rig.FRAMES[rig.BONES[n]].o, seg = (a, b) => { const p = at(a), q = at(b), y = q[1] - p[1], z = q[2] - p[2]; return [hypot(y, z), lean(y, z)]; }, from = (a, b) => [at(b)[1] - at(a)[1], at(b)[2] - at(a)[2]];
  return {
    hip: at('hips'), loin: from('hips', 'loin')[1], chest: from('loin', 'chest')[1],
    fore: { bones: ['sf', 'kf', 'ff'], top: from('chest', 'sfR'), foot: at('ffR').slice(1), L: [seg('sfR', 'kfR'), seg('kfR', 'ffR')] },
    hind: { bones: ['sh', 'kh', 'ch', 'fh'], top: from('hips', 'shR'), foot: at('fhR').slice(1), L: [seg('shR', 'khR'), seg('khR', 'chR')], cannon: from('chR', 'fhR') },
  };
}
const bent = [0, 0];
// two bones from a joint to a place; the joint between them always points forwards
function reachFor(y, z, [[l1, r1], [l2, r2]]) {
  const d = clamp(hypot(y, z), 0.1, (l1 + l2) * 0.9995), up = lean(y, z) - acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = d / (hypot(y, z) || 1);
  bent[0] = up - r1;
  bent[1] = lean(y * k + l1 * cos(up), z * k + l1 * sin(up)) - r2;
}
// where a hoof is in its stride: on the ground, going back as fast as he goes forward, or swinging through the air
const st = { z: 0, y: 0, fold: 0, push: 0 };
function stride(p, duty, reach, lift) {
  p -= floor(p);
  if (p < duty) {
    const s = p / duty;
    Object.assign(st, { z: reach * (1 - 2 * s), y: 0, fold: 0, push: s });
  } else {
    const s = (p - duty) / (1 - duty);
    Object.assign(st, { z: reach * (2 * smooth(0, 1, s) - 1), y: lift * sin(PI * s) ** 1.2, fold: sin(PI * s ** 0.7), push: 1 - s });
  }
}
// right fore, left fore, right hind, left hind: at a walk one after another, at a trot by twos
const WALK = [0.25, 0.75, 0.5, 0], TROT = [0, 0.5, 0.5, 0], HANGS = ['a1', 'a2', 'a3', 'a4', 'd1', 'd2', 'd3', 'd4'];

/* ---------- poses ---------- */
// neck: how far it is bowed; nod: his head by itself; turn, tip: to his left; low: how far he crouches; z: how far he leans ahead of his feet;
// pitch: the slope of his back; twist: his whole trunk turned; jaw: how far it is open, past how he was painted
const REST = { neck: 0, nod: 0, turn: 0, tip: 0, low: 0, z: 0, pitch: 0, twist: 0, jaw: -0.13 }, KEYS = Object.keys(REST);
const FED = { neck: 1.12, nod: -0.05, low: 0.2, z: 0.2, pitch: 0.14, jaw: 0.1 }, CARRY = { neck: -0.16, nod: 0.12, turn: -0.62, tip: 0.12, low: 0.16, z: -0.12, twist: -0.3, jaw: 0.12 },
  SWEEP = { neck: 0.62, nod: 0.1, turn: 0.42, tip: -0.16, low: 0.06, pitch: 0.06, jaw: 0.26 }, LANDED = { neck: 0.3, turn: 0.2, low: 0.2, pitch: 0.05, jaw: 0.2 },
  LEVEL = { neck: 0.92, nod: 0.1, low: 0.2, z: -0.28, pitch: 0.12, jaw: 0 }, THROWN = { neck: -0.42, nod: -0.32, low: 0.12, z: 0.34, pitch: -0.14, jaw: 0.3 }, JERK = { neck: -0.3, nod: -0.2, tip: 0.2, low: 0.06, z: -0.1, jaw: 0.3 };
const SPIN = 0.52;

export default {
  size: 1, h: 3, reach: 4.4, look: { trim: 0xb98f45, vein: 0, hone: 0.5 },
  start(h) {
    G ??= measured();
    const M = h.M;
    h.p = { ...REST };
    h.v = Object.fromEntries(KEYS.map((k) => [k, { x: REST[k], v: 0 }]));
    h.gait = { v: 0, ph: Math.random(), acc: 0, x: null, z: 0 };
    h.sway = { x: { x: 0, v: 0 }, z: { x: 0, v: 0 } };
    h.did = M.move;
    M.feast = 0;
    M.graftAt = (v = new T.Vector3()) => (M.root.updateWorldMatrix(true, true), h.j.cradle.getWorldPosition(v));
  },
  move(h, t, dt, a, mv) {
    const { M, j: J, p, v: V, gait: W, root } = h, S = root.scale.x || 1;
    // another blow has begun: the last one is no longer his concern
    if (M.move !== h.did) {
      h.did = M.move;
      if (a < 0.9) h.since = 9;
    }
    const since = h.since, move = M.move;

    /* ---------- the ground he covers ---------- */
    let now = 0;
    if (dt > 0 && W.x !== null) {
      const X = root.position.x - W.x, Z = root.position.z - W.z;
      if (X * X + Z * Z < 4) now = (X * sin(root.rotation.y) + Z * cos(root.rotation.y)) / dt / S;
    }
    W.x = root.position.x;
    W.z = root.position.z;
    if (abs(now) < mv * 0.6) now = mv * 0.6; // he walks on the spot against an edge
    const v0 = W.v;
    W.v = damp(W.v, clamp(now, -5, 16), 22, dt);
    if (dt > 0) W.acc = damp(W.acc, clamp((W.v - v0) / dt, -40, 40), 9, dt);
    const go = smooth(0.08, 0.7, abs(W.v)), trot = smooth(1.5, 2.8, abs(W.v)), fast = smooth(4, 8, abs(W.v)),
      long = lerp(lerp(1.42, 2.1, trot), 3.6, fast), duty = lerp(lerp(0.63, 0.43, trot), 0.26, fast);
    W.ph += (W.v / long) * dt;
    W.ph -= floor(W.ph);
    const ph = W.ph * TAU, breath = sin(t * 1.9 + h.seed);

    /* ---------- what he is doing ---------- */
    Object.assign(p, REST);
    const to = (q, k) => { for (const c in q) p[c] = lerp(p[c], q[c], k); };
    p.neck = 0.16 * go;
    let pull = 7, spin = 0, hop = 0, rake = 0, scrape = 0;
    if (a > 0 && a < 0.9 && since > 0.5) {
      pull = 13;
      if (move === 'blow') {
        to(FED, smooth(0.02, 0.5, a));
        rake = smooth(0.5, 0.62, a);
        p.turn += 0.3 * sin((a - 0.5) * 21) * rake;
        p.tip += 0.24 * cos((a - 0.5) * 21) * rake;
        p.neck += 0.1 * sin((a - 0.5) * 42) * rake;
      } else if (move === 'slam') {
        to(CARRY, smooth(0, 0.62, a));
        p.low += 0.08 * smooth(0.6, 0.9, a);
        p.twist -= 0.18 * smooth(0.6, 0.9, a);
      } else {
        to(LEVEL, smooth(0.02, 0.45, a));
        scrape = smooth(0.18, 0.28, a) * (1 - smooth(0.84, 0.9, a));
      }
    } else if (since < 1) {
      if (move === 'slam') {
        const u = clamp(since / SPIN, 0, 1);
        spin = TAU * (u < 0.5 ? 1.6 * u * u + 0.2 * u : 1 - (1 - u) ** 2 * 1.6 - 0.2 * (1 - u));
        hop = 0.42 * sin(PI * u) ** 0.8;
        to(u < 1 ? SWEEP : LANDED, 1 - smooth(0.7, 1, since));
        pull = 34;
      } else if (move === 'blow') to(JERK, 1 - smooth(0.2, 0.6, since)), (pull = 24);
      else to(THROWN, 1 - smooth(0.3, 0.8, since)), (pull = since < 0.3 ? 38 : 12);
    }
    for (const c of KEYS) {
      if (dt > 0) V[c].x = damp(V[c].x, p[c], pull, dt);
      p[c] = V[c].x;
    }
    const air = smooth(0, 0.16, hop);

    /* ---------- his back ---------- */
    const bob = go * lerp(0.016, 0.04, trot) * (sin(ph * 2 + 0.6) - 0.4),
      rp = p.pitch * 0.6 - clamp(W.acc * 0.004, -0.1, 0.1) + 0.016 * sin(ph * 2) * go - 0.1 * air, rm = p.pitch * 0.25 + 0.008 * breath, rc = p.pitch * 0.15 + 0.004 * breath,
      low = p.low + 0.095 * go, hy = G.hip[1] - low + bob + hop, hz = G.hip[2] + p.z, roll = 0.03 * sin(ph) * go;
    const H = J.hips;
    // when he leaps round it is about the middle of him
    H.position.set(hz * sin(spin), hy, hz * cos(spin));
    H.rotation.set(rp, spin + p.twist * 0.35, roll);
    J.loin.rotation.set(rm, p.twist * 0.3 + 0.03 * sin(ph) * go, -roll * 0.7);
    J.chest.rotation.set(rc, p.twist * 0.35, -roll * 0.9);
    J.tail.rotation.set(-0.12 - 0.5 * air - 0.2 * go * trot + 0.14 * sin(ph * 2 - 1) * go + max(0, sin(t * 2.3 + h.seed)) ** 12 * sin(t * 30) * 0.35, 0, 0.1 * sin(t * 1.3) + 0.16 * sin(ph) * go);

    /* ---------- his legs ---------- */
    const m = rp + rm, cz = m + rc, cy0 = hy - G.loin * sin(rp) - G.chest * sin(m), cz0 = hz + G.loin * cos(rp) + G.chest * cos(m), reach = (duty * long) / 2;
    for (let i = 0; i < 4; i++) {
      const fore = i < 2, F = fore ? G.fore : G.hind, n = i % 2 ? 'L' : 'R', s = i % 2 ? 1 : -1;
      stride(W.ph + 1 - lerp(WALK[i], TROT[i], trot), duty, reach * go, lerp(lerp(0.13, 0.24, trot), 0.36, fast) * go);
      let fy = F.foot[0] + st.y, fz = F.foot[1] + st.z, fold = st.fold * go;
      if (hop > 0) {
        fy += hop + (fore ? 0.26 : 0.14) * air;
        fz += (fore ? 0.16 : -0.12) * air;
        fold += (fore ? 1.1 : 0.6) * air;
      }
      if (!i && scrape > 0) { // he lifts it, reaches, and rakes the earth back
        const q = clamp((a - 0.2) / 0.66, 0, 1) * 2.98, e = q % 1, up = e < 0.45 ? e / 0.45 : 1 - (e - 0.45) / 0.55;
        fz += scrape * lerp(-0.3, 0.3, smooth(0, 1, up));
        fy += scrape * (e < 0.45 ? sin((e / 0.45) * PI) * 0.3 : 0);
        fold += scrape * (e < 0.45 ? sin((e / 0.45) * PI) : 0.12);
      }
      if (fore) {
        // the blade of his shoulder goes some of the way with it
        const slide = clamp(0.16 * (fz - F.foot[1]), -0.1, 0.1), ty = F.top[0], tz = F.top[1] + slide, sy = cy0 + ty * cos(cz) - tz * sin(cz), sz = cz0 + ty * sin(cz) + tz * cos(cz);
        reachFor(fy - sy, fz - sz, F.L);
        J['sf' + n].position.z = h.rest['sf' + n].z + slide;
        J['sf' + n].rotation.x = bent[0] - cz;
        J['kf' + n].rotation.x = bent[1] - bent[0];
        J['ff' + n].rotation.x = fold - bent[1];
      } else {
        const tilt = (lerp(-0.2, 0.42, st.push) + st.fold * 0.5) * go * lerp(0.7, 1, trot) + low * 0.5 + 0.7 * air, c = cos(tilt), q = sin(tilt), [cy, cx] = F.cannon,
          sy = hy + F.top[0] * cos(rp) - F.top[1] * sin(rp), sz = hz + F.top[0] * sin(rp) + F.top[1] * cos(rp);
        reachFor(fy - (cy * c - cx * q) - sy, fz - (cy * q + cx * c) - sz, F.L);
        J['sh' + n].rotation.x = bent[0] - rp;
        J['kh' + n].rotation.x = bent[1] - bent[0];
        J['ch' + n].rotation.x = tilt - bent[1];
        J['fh' + n].rotation.x = fold - tilt;
      }
      // whichever way his trunk is turned over them, his feet stay where they were
      J[(fore ? 'sf' : 'sh') + n].rotation.z = -roll * (fore ? -0.6 : 1) + 0.02 * s * low;
      J[(fore ? 'sf' : 'sh') + n].rotation.y = fore ? -p.twist * 0.8 : -p.twist * 0.35;
    }

    /* ---------- his neck, and what he carries on it ---------- */
    const idle = h.calm * (1 - go), look = sin(t * 0.43 + h.seed) * sin(t * 0.17 + 1) * idle, nod = 0.05 * sin(ph * 2 + 1) * go, still = -cz * 0.7;
    let tip = cz;
    for (const [n, k, y] of [['n1', 0.44, 0.3], ['n2', 0.3, 0.25], ['n3', 0.18, 0.2], ['head', 0.08, 0.25]]) {
      const r = J[n].rotation;
      r.x = p.neck * k + (n === 'n1' ? still + nod : 0) + (n === 'head' ? p.nod - nod * 0.8 + 0.03 * breath * h.calm + 0.1 * abs(look) : 0.008 * breath);
      r.y = (p.turn + 0.7 * look) * y;
      r.z = p.tip * y;
      tip += r.x;
    }
    const roar = since < 0.6 ? 0.1 * sin(t * 40) * (1 - since / 0.6) : 0;
    J.jaw.rotation.x = p.jaw + 0.03 * breath + roar + 0.12 * rake * sin(t * 17);
    for (const [n, s] of [['earR', -1], ['earL', 1]]) {
      const flick = max(0, sin(t * 1.1 + s * 1.7 + h.seed)) ** 26 * sin(t * 26);
      J[n].rotation.set(0.1 * flick, s * (0.12 * a + 0.35 * air + 0.3 * flick + 0.1 * look), s * (-0.35 * smooth(0.2, 0.7, a) - 0.4 * air + 0.05 * sin(ph * 2) * go));
    }
    // it all hangs straight down, and is late
    spring(h.sway.x, clamp(-W.acc * 0.02 - 0.12 * sin(ph * 2) * go, -0.5, 0.5), 60, 4, dt);
    spring(h.sway.z, clamp(-h.at.turn * 0.08 - p.turn * 0.2 + (spin && spin < TAU ? 0.9 : 0) + 0.08 * sin(ph) * go, -1, 1), 48, 3.4, dt);
    HANGS.forEach((n, i) => {
      const k = i > 3 ? 0.6 : 1;
      J[n].rotation.set(clamp(-tip, -1.5, 1.5) + k * (h.sway.x.x + 0.05 * sin(t * 2.1 + i * 1.3)), 0, k * (h.sway.z.x + 0.05 * sin(t * 1.7 + i * 2)) - p.tip);
    });
    J.mane.rotation.set(clamp(-0.55 * (tip - cz) + 0.6 * h.sway.x.x, -0.7, 0.4) + 0.02 * sin(t * 1.6), 0, 0.3 * h.sway.z.x + 0.03 * sin(t * 1.2));
    h.glow.color.setScalar(GLOW * (0.4 + 0.03 * breath + 0.22 * a + 0.3 * clamp(M.feast || 0, 0, 1) + (since < 0.35 ? 0.3 * (1 - since / 0.35) : 0)));
  },
};
