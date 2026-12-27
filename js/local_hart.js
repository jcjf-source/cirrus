// The Dawnhart: how he goes about it. His shape is made in tools/hart_painted.mjs, his bones are in js/localrig.js, and what they hang from is js/creature.js.
// He keeps the ways he had in js/hart.js, move for move and second for second. He reads M.atk: he tosses his head, scrapes the ground, and puts his antlers
// down; then whoever has him moves him, and he gallops as fast as he is really carried.
import { GLOW, clamp, damp, lerp } from './gfx.js';
import { smooth } from './limbs.js';
import { rigOf } from './localrig.js';

const { sin, cos, atan2, acos, hypot, max, abs, PI, floor } = Math, TAU = PI * 2;
/* ---------- his legs are solved in the plane of his side ---------- */
// the angle of a bone that points from one place to another, from straight down
const lean = (y, z) => atan2(-z, -y);
let G;
function measured() {
  const rig = rigOf('hart'), at = (n) => rig.FRAMES[rig.BONES[n]].o, from = (a, b) => [at(b)[1] - at(a)[1], at(b)[2] - at(a)[2]], seg = (a, b) => { const [y, z] = from(a, b); return [hypot(y, z), lean(y, z)]; };
  return {
    hip: at('hips'), loin: from('hips', 'loin')[1], chest: from('loin', 'chest')[1],
    fore: { top: from('chest', 'sfR'), foot: at('ffR').slice(1), L: [seg('sfR', 'kfR'), seg('kfR', 'ffR')] },
    hind: { top: from('hips', 'shR'), foot: at('fhR').slice(1), L: [seg('shR', 'khR'), seg('khR', 'chR')], cannon: from('chR', 'fhR') },
  };
}
const bent = [0, 0];
// two bones from a joint to a place; the joint between them always points forwards
function reachFor(y, z, [[l1, r1], [l2, r2]]) {
  const d = clamp(hypot(y, z), 0.1, (l1 + l2) * 0.9985), up = lean(y, z) - acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = d / (hypot(y, z) || 1);
  bent[0] = up - r1;
  bent[1] = lean(y * k + l1 * cos(up), z * k + l1 * sin(up)) - r2;
}
// where a hoof is in its stride: on the ground sliding back, or swinging forward through the air
const st = { z: 0, y: 0, fold: 0, push: 0 };
function stride(p, duty, reach, lift) {
  p -= floor(p);
  if (p < duty) {
    const s = p / duty;
    Object.assign(st, { z: reach * (1 - 2 * s), y: 0, fold: 0, push: s });
  } else {
    const s = (p - duty) / (1 - duty);
    Object.assign(st, { z: reach * (2 * smooth(0, 1, s) - 1), y: lift * sin(PI * s), fold: sin(PI * s ** 0.7), push: 1 - s });
  }
}
// right fore, left fore, right hind, left hind
const WALK = [0.25, 0.75, 0.5, 0], RUN = [0.5, 0.62, 0, 0.11], NECK = ['n1', 'n2', 'n3'], HANGS = ['bR', 'rR', 'cR', 'bL', 'sL', 'oL', 'cL'], SIDE = ['R', 'L'];

export default {
  // a tenth larger than he was sculpted, or he would look small beside what he was: his antlers lie back now
  size: 1.1, h: 3, reach: 4, look: { trim: 0xc0923e, vein: 0, hone: 0.42 },
  start(h) {
    G ??= measured();
    h.gait = { ph: 0, v: 0, g: 0, acc: 0, x: null, z: 0 };
  },
  move(h, t, dt, atk, mv) {
    const { j: J, gait: W, root } = h, S = (root.scale.x || 1) * h.k.size;
    // he paces his legs by the ground he really covers, so hooves do not skate
    let now = 0;
    if (dt > 0 && W.x !== null) {
      const X = root.position.x - W.x, Z = root.position.z - W.z;
      if (X * X + Z * Z < 4) now = (X * sin(root.rotation.y) + Z * cos(root.rotation.y)) / dt / S;
    }
    W.x = root.position.x;
    W.z = root.position.z;
    if (abs(now) < mv) now = mv; // walking on the spot against an edge
    const v0 = W.v, v = (W.v = damp(v0, clamp(now, -5, 26), 14, dt));
    if (dt > 0) W.acc = damp(W.acc, clamp((v - v0) / dt, -60, 60), 9, dt);
    const g = (W.g = damp(W.g, smooth(5, 11, v), 10, dt)), acc = W.acc, go = smooth(0.1, 1.2, abs(v)), w = atk * (1 - g), breath = sin(t * 1.9);
    W.ph += (v / lerp(1.75, 5.6, g)) * dt;
    W.ph -= floor(W.ph);

    /* ---------- his trunk gathers and stretches in the gallop, crouches back before a charge, pitches when he stops short ---------- */
    const ph = W.ph, a = ph * TAU, gather = cos(a - 5.8) * g, load = smooth(0.25, 0.75, w), leap = smooth(0.82, 0.98, w),
      pitch = -sin(a + 0.1) * 0.13 * g + load * 0.16 - leap * 0.1 - clamp(acc * 0.006, -0.25, 0.25) + sin(a * 2) * 0.015 * go * (1 - g),
      rp = pitch - gather * 0.24, rm = gather * 0.22 + breath * 0.008, rc = gather * 0.2 + load * 0.05, roll = sin(a) * 0.035 * go * (1 - g),
      hy = G.hip[1] - 0.012 + g * (0.06 + 0.1 * cos(2 * a - 5.3)) - load * 0.1 + (sin(a * 2 + 0.6) * 0.022 - 0.03) * go * (1 - g), hz = G.hip[2] - load * 0.26 + leap * 0.34;
    J.hips.position.set(0, hy, hz);
    J.hips.rotation.set(rp, 0, roll);
    J.loin.rotation.x = rm;
    J.chest.rotation.set(rc, 0, -roll * 1.6);
    J.tail.rotation.set(0.05 + g * 0.9 + sin(a * 2 - 1) * 0.16 * go + max(0, sin(t * 2.3)) ** 12 * sin(t * 30) * 0.3, 0, sin(a) * 0.1 * go);

    /* ---------- his legs ---------- */
    const m = rp + rm, cz = m + rc, cy0 = hy - G.loin * sin(rp) - G.chest * sin(m), cz0 = hz + G.loin * cos(rp) + G.chest * cos(m), duty = lerp(0.62, 0.24, g), reach = lerp(0.52, 0.78, g) * go;
    for (let i = 0; i < 2; i++) {
      const F = G.fore, n = SIDE[i];
      stride(ph + 1 - lerp(WALK[i], RUN[i], g), duty, reach, lerp(0.16, 0.42, g) * go);
      let fz = F.foot[1] + st.z + 0.18 * g, fy = F.foot[0] + st.y, fold = st.fold * go;
      if (!i && load > 0) { // the scrape: lift, reach, rake
        const q = clamp((w - 0.34) / 0.56, 0, 1) * 2, s = q % 1, on = smooth(0, 0.1, q) * (1 - smooth(1.9, 2, q)), up = s < 0.45 ? s / 0.45 : 1 - (s - 0.45) / 0.55, k = s < 0.45 ? sin((s / 0.45) * PI) : 0;
        fz += on * lerp(-0.42, 0.34, smooth(0, 1, up));
        fy += on * k * 0.36;
        fold += on * (s < 0.45 ? k : 0.25);
      }
      // the blade of his shoulder goes some of the way with it
      const slide = clamp(0.14 * (fz - F.foot[1]), -0.1, 0.1), ty = F.top[0], tz = F.top[1] + slide, sy = cy0 + ty * cos(cz) - tz * sin(cz), sz = cz0 + ty * sin(cz) + tz * cos(cz);
      reachFor(fy - sy, fz - sz, F.L);
      J['sf' + n].position.z = h.rest['sf' + n].z + slide;
      J['sf' + n].rotation.x = bent[0] - cz;
      J['kf' + n].rotation.x = bent[1] - bent[0];
      J['ff' + n].rotation.x = fold * 1.1 - bent[1];
    }
    for (let i = 0; i < 2; i++) {
      const F = G.hind, n = SIDE[i];
      stride(ph + 1 - lerp(WALK[i + 2], RUN[i + 2], g), duty, reach * 1.05, lerp(0.14, 0.34, g) * go);
      const tilt = (lerp(-0.22, 0.5, st.push) + st.fold * 0.55) * go * lerp(0.7, 1.1, g) + load * 0.12, c = cos(tilt), s = sin(tilt), [cy, cx] = F.cannon,
        sy = hy + F.top[0] * cos(rp) - F.top[1] * sin(rp), sz = hz + F.top[0] * sin(rp) + F.top[1] * cos(rp);
      reachFor(F.foot[0] + st.y - (cy * c - cx * s) - sy, F.foot[1] + st.z + 0.16 * g - (cy * s + cx * c) - sz, F.L);
      J['sh' + n].rotation.x = bent[0] - rp;
      J['kh' + n].rotation.x = bent[1] - bent[0];
      J['ch' + n].rotation.x = tilt - bent[1];
      J['fh' + n].rotation.x = st.fold * go * 0.9 - tilt;
    }

    /* ---------- his neck and head: a toss, then the antlers come down and stay down ---------- */
    const toss = sin(PI * clamp(w / 0.32, 0, 1)) * 0.2, low = max(smooth(0.22, 0.62, w), g * 0.86), nod = sin(a * 2 + 1) * 0.045 * go * (1 - g) + sin(a - 0.6) * 0.09 * g, calm = (1 - low) * (1 - go * 0.75), look = sin(t * 0.43) * sin(t * 0.17 + 1) * calm;
    // now and then his neck finds an angle it should not have, one joint at a time
    const c = (t * 0.17) % 1, wrong = (i) => calm * smooth(0.02 + i * 0.022, 0.03 + i * 0.022, c) * (1 - smooth(0.2 + i * 0.008, 0.212 + i * 0.008, c));
    J.n1.rotation.x = -cz * 0.7 + low * 0.6 - toss + nod;
    J.n2.rotation.x = low * 0.46 - toss * 0.7 + breath * 0.012;
    J.n3.rotation.x = low * 0.24 - toss * 0.2 + nod;
    J.head.rotation.x = low * 0.3 - toss * 0.8 - nod + breath * 0.02;
    NECK.forEach((n, i) => {
      const q = wrong(i);
      J[n].rotation.y = look * 0.34 + q * [0.2, 0.1, 0.2][i];
      J[n].rotation.z = q * [0.26, -0.36, 0.3][i];
    });
    J.head.rotation.y = look * 0.4;
    J.head.rotation.z = wrong(4) * 0.42 + sin(t * 31) * 0.02 * w;
    SIDE.forEach((n, i) => {
      const s = i * 2 - 1, flick = max(0, sin(t * 1.1 + s * 1.7)) ** 26 * sin(t * 26);
      J['ear' + n].rotation.set(0.1 * flick, s * (0.3 * low + 0.3 * flick), s * (-0.3 * low + 0.05 * sin(a * 2) * go));
    });

    /* ---------- bells and chains hang straight down, more or less, however he holds his head ---------- */
    let tip = cz;
    for (const n of NECK) tip += J[n].rotation.x;
    tip += J.head.rotation.x;
    HANGS.forEach((n, i) => J[n].rotation.set(clamp(-tip * 0.95 - acc * 0.012, -1.7, 1.5) + sin(t * 2.1 + i) * 0.05 + sin(a * 2 - 1 + i) * 0.14 * go, 0, sin(t * 1.7 + i * 2) * 0.06 - J.head.rotation.z * 0.8));
    // a chain slung from before to behind draws straight as he lowers it
    J.wR.scale.y = J.wL.scale.y = max(0.12, cos(tip));
    // and against his sides no further in than they are
    for (const [n, k, on] of [['m', 1, m], ['cn', 0.8, rp], ['ln', 0.7, cz]]) SIDE.forEach((e, i) => {
      const s = i * 2 - 1;
      J[n + e].rotation.set(-on + clamp(-acc * 0.01, -0.4, 0.4) + k * (sin(a * 2 - 1 + i) * lerp(0.1, 0.3, g) * go + 0.02 * sin(t * 1.9 + i)), 0, s * (0.04 + k * 0.14 * go * (1 + sin(a + i * PI)) * lerp(0.4, 1, g)));
    });

    // his seams burn as he gathers himself
    h.glow.color.setScalar(GLOW * (0.72 + 0.08 * breath + atk * 0.6));
  },
};
