// How those of the Thousand Lamps and the Choir Stair move (js/boss_lamps.js, js/boss_stair.js). They stand as they were painted, and every pose is
// written as how far it is from that. Their fights tell them M.move and M.atk, as they tell everybody (js/boss_court.js): drawn back as M.atk rises, let go at 1.
import { T, clamp, lerp } from './gfx.js';
import { unpack } from './mesh.js';
import { spring } from './limbs.js';
import { Channels, pitched, rest as still } from './shelfcues.js';
import { rigOf } from './orchardrig.js';
import { BREADTHS } from './nightrigs.js';
import { Feel, Hung, V, dress, painted, reach, skeleton, turn } from './orchardbody.js';
export { painted, turn, V, Feel, dress, skeleton, Hung, reach };

const { sin, cos, max, min, abs, PI } = Math;
export const s0 = (x = 0) => ({ x, v: 0 });

// cr: how far it has sunk. up, out: off the floor, and forward. tip, roll: the whole of it. p, tw, o: its waist pitched, turned, leaning; cp: its back; np, hp, hy, ho: neck
// and head. Every arm: [out from it, up, forward, fingers closed, wrist bent, wrist turned], in metres and radians. ht: the light in it. q: how it shakes
const BODY = { cr: 0, up: 0, out: 0, tip: 0, roll: 0, p: 0, tw: 0, o: 0, cp: 0, np: 0, hp: 0, hy: 0, ho: 0, ht: 1, q: 0 },
  HAND = ['x', 'y', 'z', 'c', 'b', 'w'];
export const poses = (arms, more = {}) => {
  const REST = { ...BODY, ...more };
  for (const id of arms) for (const k of HAND) REST[k + id] = 0;
  // a1: both of the first pair; a1L: only its left
  const P = (o, from = REST) => {
    const out = { ...from };
    for (const [k, v] of Object.entries(o)) {
      const m = /^a(\d)([LR]?)$/.exec(k);
      if (!m) out[k] = v;
      else for (const n of m[2] || 'LR') v.forEach((q, i) => (out[HAND[i] + m[1] + n] = q));
    }
    return out;
  };
  return [REST, P];
};

// Which way of striking it is in, and how far. moves: { blow: [[drawn back, let go], ...], charge, slam }: one after another, so that no two blows running look alike
export class Acts {
  constructor(M, REST, moves) {
    Object.assign(this, { M, REST, moves, feel: new Feel(M), ch: new Channels(REST), n: {}, now: null, on: false, x: { ...REST }, breath: 0 });
  }
  update(dt) {
    const { M, feel, REST, x } = this;
    feel.update(dt);
    const on = feel.wind > 0.001 || feel.since < 0.6;
    if (on && (!this.on || (feel.wind > 0.001 && this.past))) {
      const k = this.moves[M.move] ? M.move : 'blow', all = this.moves[k];
      this.now = all[(this.n[k] = ((this.n[k] ?? -1) + 1) % all.length)];
    }
    this.past = feel.since < 0.6;
    this.on = on;
    this.breath = 1 - max(feel.wind, feel.hit);
    if (on) {
      const [W, H] = this.now;
      for (const c in REST) x[c] = lerp(lerp(REST[c], W[c], feel.wind), H[c], feel.hit);
    } else Object.assign(x, REST);
    return this.ch.go(x, feel.hit > 0 ? 40 : 14, dt);
  }
}

/* A body with a waist and arms. cfg:
     h          how tall it is, which decides how large the fight makes it
     arms       ['1L', '1R', ...]
     moves, REST   as above
     skirt      { end: [out, half width, y, back, front] } the last places of its eight breadths, in the painting's pixels; stiff: how much each joint keeps its shape
     tails      [[first letter, how many, end, stiff, [the bone it keeps its shape by]], ...] rows of bones that hang and stream out behind
     hover      how high it bobs. floor: how near the floor its cloth may come
     live(X)    whatever else it does, every frame, once its bones are posed */
export const figure = (who, cfg) => (mesh) => ({
  model({ M, lit }) {
    const u = dress(M.mat, who), rig = rigOf(who), J = skeleton(M, who, unpack(mesh.main)),
      px = (x, y, z) => V(...rig.at([x, y, z])),
      acts = new Acts(M, cfg.REST, cfg.moves), { feel } = acts,
      where = (b) => V().setFromMatrixPosition(b.inv.clone().invert()),
      arms = cfg.arms.map((id, i) => {
        const [a, b, h] = ['u', 'f', 'h'].map((k) => J[k + id]), S = where(a), E = where(b), W = where(h), up = where(a.parent), l = V().subVectors(W, S).normalize(), pole = V().subVectors(E, S);
        pole.addScaledVector(l, -pole.dot(l)).normalize();
        return { id, a, b, h, i, s: id.endsWith('R') ? -1 : 1, rest: W.sub(up), pole, k: J['k' + id], j: J['j' + id], t: J['t' + id] };
      }),
      hem = cfg.skirt ? Array.from({ length: BREADTHS }, (_, i) => { const a = (i / BREADTHS) * 2 * PI, [x, w, y, b, f] = cfg.skirt.end; return new Hung(J, ['ga' + i, 'gb' + i, 'gc' + i], px(x + w * sin(a), y, (b + f) / 2 + ((f - b) / 2) * cos(a))); }) : [],
      tails = (cfg.tails ?? []).map(([n, count, end, stiff, by]) => ({ stiff, c: new Hung(J, Array.from({ length: count }, (_, i) => n + i), px(...end), by && J[by]) })),
      look = s0(), lean = [s0(), s0()], f = { since: 1, to: 0, lean: 0 }, R = V(),
      X = { M, J, u, rig, acts, feel, lit, px, arms, V };
    M.h = cfg.h;
    if (cfg.tall) M.body.scale.setScalar(cfg.tall);
    const live = cfg.live?.(X), legs = cfg.legs?.(X);
    M.update = (t, dt) => {
      const x = (X.x = acts.update(dt)), k = M.root.scale.y || 1, floor = (M.floor ?? 0) + (cfg.floor ?? 0.04) * k, calm = acts.breath, shake = x.q * 0.012, br = sin(t * 1.3) * (0.4 + 0.6 * calm);
      // it leans into the way it goes
      const fore = spring(lean[0], clamp(feel.fore * 0.07, -0.25, 0.3), 40, 9, dt), side = spring(lean[1], clamp(feel.side * 0.06 + feel.turn * 0.02, -0.22, 0.22), 40, 9, dt);
      M.body.rotation.set(still(x.tip, pitched(M.root)) + fore * (cfg.lean ?? 1), 0, x.roll - side);
      M.body.position.set(shake * sin(t * 61), x.up + (cfg.hover ?? 0) * (0.5 + 0.5 * sin(t * 1.1)), x.out);
      J.hips.position.copy(J.hips.at);
      J.hips.position.y -= x.cr - 0.006 * br;
      turn(J.hips, 0.12 * x.p, 0.2 * x.tw, 0.4 * x.o);
      turn(J.torso, 0.5 * x.p, 0.35 * x.tw, 0.4 * x.o + 0.014 * sin(t * 0.7));
      turn(J.chest, 0.38 * x.p + x.cp + 0.016 * br, 0.45 * x.tw, 0.2 * x.o + shake * sin(t * 53));
      if ((f.since -= dt) < 0) ((f.since = 1.4 + Math.random() * 3), (f.to = (Math.random() - 0.5) * 0.4), (f.lean = (Math.random() - 0.5) * 0.2));
      const l = spring(look, f.to * calm, 60, 13, dt);
      turn(J.neck, x.np + 0.02 * br, l * 0.4 + x.hy * 0.4 - x.tw * 0.3, x.ho * 0.4);
      turn(J.head, x.hp, l * 0.6 + x.hy * 0.6 - x.tw * 0.25, x.ho * 0.6 + f.lean * calm * 0.4 + 3 * shake * sin(t * 47));
      for (const A of arms) {
        const { id, s } = A, w = t * 1.15 + A.i * 1.7;
        R.copy(A.rest);
        R.x += s * (x['x' + id] + 0.014 * sin(w * 0.8) * calm);
        R.y += x['y' + id] + 0.022 * sin(w) * calm;
        R.z += x['z' + id] + 0.018 * cos(w * 0.7) * calm;
        reach(A.a, A.b, R, A.pole);
        const c = x['c' + id] + 0.1 * sin(t * 1.9 + A.i * 2) * calm;
        turn(A.h, -x['b' + id] - 0.1 * sin(w * 1.3 + 1) * calm, s * x['w' + id], 0);
        if (A.k) (turn(A.k, -0.62 * c, 0, 0), turn(A.j, -0.95 * max(-0.35, c), 0, 0), turn(A.t, -0.35 * c, 0, s * 0.5 * c));
      }
      legs?.(t, dt, x);
      for (const c of hem) c.step(dt, k, floor, (i) => cfg.skirt.stiff[i], cfg.skirt.shape);
      for (const { c, stiff } of tails) c.step(dt, k, floor, (i) => stiff[i]);
      u.uHeat.value = x.ht;
      live?.(t, dt, x);
    };
    M.update(0, 0, 0);
  },
});

/* ---------- walking. Bones th*, sh*, ft* (js/nightrigs.js): the feet stand on the floor, and are lifted one after another ---------- */
// ids: which legs, [name, when in the round it steps]. half: how long a step is, lift: how high. tread(): each time one comes down
export function walker(X, ids, { half = 0.32, lift = 0.22, stance = 0.62, wide = 1, tread } = {}) {
  const { J, feel, M } = X, where = (b) => V().setFromMatrixPosition(b.inv.clone().invert()), amp = s0(), G = V(), I = new T.Matrix4(), W = V();
  let go = 0;
  const legs = ids.map(([n, at]) => {
    const a = J['th' + n], b = J['sh' + n], f = J['ft' + n], S = where(a), E = where(b), F = where(f), pole = V().subVectors(E, S), l = V().subVectors(F, S).normalize();
    pole.addScaledVector(l, -pole.dot(l)).normalize();
    return { a, b, f, at, rest: F, pole, y: 0, P: V() };
  });
  return (t, dt, { plant = 0, spread = 0 } = {}) => {
    const v = Math.hypot(feel.fore, feel.side), turning = abs(feel.turn) * 0.35, k = spring(amp, clamp((v + turning) / 0.7, 0, 1) * (1 - plant), 60, 14, dt), dx = v > 0.1 ? feel.side / v : 0, dz = v > 0.1 ? feel.fore / v : 0;
    go += (dt * max(v, turning)) / (2 * half / stance);
    let bob = 0;
    // the hips are posed already: their places are read in the space the feet stand in
    J.hips.updateWorldMatrix(true, false);
    I.copy(M.root.matrixWorld).invert();
    for (const L of legs) {
      const q = (((go + L.at) % 1) + 1) % 1, down = q < stance, z = down ? half * (1 - (2 * q) / stance) : -half * cos(((q - stance) / (1 - stance)) * PI), y = down ? 0 : lift * sin(((q - stance) / (1 - stance)) * PI);
      if (L.up && down && k > 0.4) tread?.(L);
      L.up = !down;
      bob += down ? 0 : sin(((q - stance) / (1 - stance)) * PI);
      G.copy(L.rest);
      G.x *= wide + spread;
      G.x += dx * z * k;
      G.z += dz * z * k;
      G.y += y * k;
      L.f.position.copy(G).applyMatrix4(M.root.matrixWorld).applyMatrix4(W4.copy(M.body.matrixWorld).invert());
      QF.setFromRotationMatrix(M.body.matrixWorld).invert().multiply(QR.setFromRotationMatrix(M.root.matrixWorld));
      L.f.quaternion.copy(QF).multiply(QR.setFromAxisAngle(XA, (down ? 0 : 0.5 * sin(((q - stance) / (1 - stance)) * PI * 1.4)) * k * (dz || 0)));
      const up = L.a.parent;
      up.updateWorldMatrix(true, false);
      W.copy(L.f.position).applyMatrix4(M.body.matrixWorld).applyMatrix4(W4.copy(up.matrixWorld).invert());
      reach(L.a, L.b, W, L.pole);
    }
    return { k, bob, go };
  };
}
const W4 = new T.Matrix4(), QF = new T.Quaternion(), QR = new T.Quaternion(), XA = new T.Vector3(1, 0, 0);

/* ---------- a chain between two places, of real links, that hangs as it likes. stuff: what it is made of ---------- */
export class Links {
  constructor(X, who, stuff, n, r) {
    const g = new T.TorusGeometry(r, r * 0.3, 4, 8), c = g.attributes.position.count, rig = rigOf(who), code = Object.keys(rig.stuff).indexOf(stuff) / 15;
    g.scale(0.82, 1.5, 1);
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(c * 3).fill(0.2), 3));
    const p = new Float32Array(c * 4);
    for (let i = 0; i < c; i++) p[i * 4 + 3] = code;
    g.setAttribute('paint', new T.BufferAttribute(p, 4));
    const m = (this.mesh = new T.InstancedMesh(g, X.M.mat, n));
    Object.assign(this, { n, r, q: new Float32Array(n), seg: r * 2.1, a: V(), b: V(), d: V(), p: V() });
    m.frustumCulled = false;
    m.castShadow = true;
    X.M.root.add(m);
  }
  // a and b in the space of the root; as long as its links are, and what is over hangs down, but not below low
  set(a, b, low = -9, loose = 1) {
    const { n, d, p, mesh } = this, L = this.seg * (n - 1), D = a.distanceTo(b), sag = loose * Math.sqrt(max(0, L * L - D * D) * 0.375), Q = this.q;
    // evenly along it, however steep
    let run = 0;
    const dx2 = (D / 24) ** 2, dy = (b.y - a.y) / 24, S = (this.s ??= new Float32Array(25));
    for (let i = 1; i < 25; i++) S[i] = run += Math.sqrt(max(1e-8, dx2 - dy * dy) + (dy - (sag / 6) * (1 - (2 * i - 1) / 24)) ** 2);
    for (let i = 0, j = 1; i < n; i++) { const w = (run * i) / (n - 1); while (j < 24 && S[j] < w) j++; Q[i] = (j - 1 + clamp((w - S[j - 1]) / (S[j] - S[j - 1]), 0, 1)) / 24; }
    for (let i = 0; i < n; i++) {
      const t = Q[i], at = (q, v) => { v.lerpVectors(a, b, q); v.y = max(low, v.y - sag * 4 * q * (1 - q)); return v; };
      at(min(1, t + 0.02), d).sub(at(max(0, t - 0.02), p)).normalize();
      at(t, p);
      QF.setFromUnitVectors(YA, d).multiply(QR.setFromAxisAngle(YA, i % 2 ? PI / 2 : 0));
      mesh.setMatrixAt(i, W4.compose(p, QF, ONE));
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
}
const YA = new T.Vector3(0, 1, 0), ONE = new T.Vector3(1, 1, 1);
// where a bone is, in the space of the root. off: a place beside it, in its own
export const spot = (M, bone, out, off) => {
  bone.updateWorldMatrix(true, false);
  if (off) out.copy(off).applyMatrix4(bone.matrixWorld);
  else out.setFromMatrixPosition(bone.matrixWorld);
  return out.applyMatrix4(W4.copy(M.root.matrixWorld).invert());
};
