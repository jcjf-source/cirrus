// Evensong, the Voice of All: three cracked porcelain faces over a gown in rags, four black wings and one raised hand, after
// concept-art/bosses/evensong_option_b_shattered_unison.jpg (tools/boss_choir.mjs), and five hundred cherubs who make up the rest of her.
// The faces go where they like. The flock is a cloud of points on springs that is given one shape after another: a body, a hand, a wall.
// The fight keeps time. Every move starts on a beat and every blow lands on one.
import { T, Geo, TAU, clamp, lerp, damp, angDiff, rand, pick, sph, cyl, pbr } from './gfx.js';
import { unpack } from './mesh.js';
import { standIn } from './standin.js';
import { leaping } from './combat_timing.js';
import { PAINT, PORCELAIN, sheet } from './painted.js';
import { DANGER } from './fx.js';
import { markedLane } from './marked_lane.js';
import { shatterGeo } from './foes.js';
import { sfx, setMood, beat as heard } from './audio.js';
import big from './mesh/boss_choir.js';
import small from './mesh/boss_choir_s.js';

const { sin, cos, sqrt, abs, min, max, hypot, atan2, PI } = Math;
const smooth = (k) => ((k = clamp(k, 0, 1)), k * k * (3 - 2 * k)),
  GOLDEN = 2.39996,
  N = 520, // bodies in the flock
  FINE = 4, // one in so many is finely made, and keeps to the front
  FEW = N / FINE / 2, // there are two sorts of those
  VOICES = [0xa8d8c0, 0xf0a09a, 0xffc860]; // jade, rose, gold: the calm voice, the laughing one, the weeping one

/* ------------------------------ the flock ------------------------------ */
// One body, as sculpted, and a much plainer version of itself that only casts the shadow.
function bodyGeo(src) {
  const g = unpack(src),
    P = [...g.attributes.position.array],
    M = [...g.attributes.normal.array],
    C = [...g.attributes.color.array],
    I = [...g.index.array],
    W = [],
    vert = (x, y, z) => {
      P.push(x, y, z);
      M.push(0, 1, 0);
      C.push(1, 1, 1);
      W.push(0);
      return W.length - 1;
    };
  // how far out on a wing each point lies: right is positive
  for (let i = 0; i < P.length; i += 3) W.push(P[i + 2] < -0.055 && P[i + 1] > 0.02 ? Math.sign(P[i]) * max(0, abs(P[i]) - 0.05) * 2.4 : 0);
  const full = I.length,
    k = [0, 1, 2, 3].map((i) => vert(sin((i * PI) / 2) * 0.2, -0.36, cos((i * PI) / 2) * 0.2)),
    top = vert(0, 0.36, 0);
  for (let i = 0; i < 4; i++) I.push(k[i], k[(i + 1) % 4], top);
  const o = new T.BufferGeometry();
  o.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  o.setAttribute('normal', new T.Float32BufferAttribute(M, 3));
  o.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  o.setAttribute('wing', new T.Float32BufferAttribute(W, 1));
  o.setIndex(I);
  o.setDrawRange(0, full);
  return { geo: o, full, plain: I.length - full };
}
function bodyMat() {
  const m = pbr({ side: T.DoubleSide }, 'figure'),
    u = (m.userData.u = { uT: { value: 0 }, uHot: { value: 0 }, uDim: { value: 1 } });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader =
      'attribute float wing; uniform float uT;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n { float f=sin(uT*17.+float(gl_InstanceID)*2.4); transformed.y+=abs(wing)*(.05+f*.17); transformed.x-=wing*abs(f)*.06; }',
      );
    // coral when it is about to hurt
    s.fragmentShader =
      'uniform float uHot, uDim;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `outgoingLight=outgoingLight*uDim+vec3(.035,.03,.025); outgoingLight=mix(outgoingLight,vec3(1.35,.22,.3),uHot*.6);\n#include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => 'choir-flock';
  return m;
}

const TINT = [
  [0.78, 1.12, 0.96],
  [1.12, 0.8, 0.76],
  [1.18, 0.98, 0.6],
];
const f32 = () => new Float32Array(N);
class Flock {
  constructor(M) {
    this.M = M;
    // the finely made, in two poses, and the rest, each drawn at once. slot: where a body is kept, and by which of the three
    this.mesh = new T.Group();
    this.mesh.matrixAutoUpdate = this.mesh.matrixWorldAutoUpdate = false; // it lives in the world, not on the boss
    this.sorts = [small.near, small.still, small.far].map((src, k) => {
      const { geo, full, plain } = bodyGeo(src),
        m = new T.InstancedMesh(geo, bodyMat(), k > 1 ? N - FEW * 2 : FEW);
      m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      m.frustumCulled = false;
      m.castShadow = true;
      m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false;
      m.onBeforeShadow = () => geo.setDrawRange(full, plain);
      m.onAfterShadow = () => geo.setDrawRange(0, full);
      this.mesh.add(m);
      return m;
    });
    this.slot = Array.from({ length: N }, (_, i) => (i % FINE ? [2, i - Math.floor(i / FINE) - 1] : [(i / FINE) & 1, i >> 3]));
    this.u = this.sorts.map((m) => m.material.userData.u);
    for (const k of ['x', 'y', 'z', 'vx', 'vy', 'vz', 'ux', 'uy', 'uz', 'X', 'Y', 'Z', 'px', 'py', 'pz', 'a', 'b', 'c', 's', 'tm']) this[k] = f32();
    this.st = new Uint8Array(N); // 0 flying, 1 falling, 2 lying on the floor, 3 gone
    for (let i = 0; i < N; i++) {
      this.a[i] = Math.random();
      this.b[i] = Math.random();
      this.c[i] = Math.random();
      this.uy[i] = this.s[i] = 1;
      const [k, j] = this.slot[i];
      this.sorts[k].instanceMatrix.array.fill(1, j * 16 + 15, j * 16 + 16);
    }
    this.paint();
    this.size = this.big = GOWN.size;
    this.since = 9;
    this.hot = 0;
    this.pulse = 0;
    this.form([{ form: 'gown' }], GOWN);
    this.fill(0);
    this.snap();
  }
  // take a new shape. parts: { form, ...where and how }, bodies are dealt out among them in turn.
  // lead: 1 if they must keep up with a shape that moves. size: of each body.
  // k: how hard they pull, wob: how much they stray, spread: seconds between the first to leave and the last
  form(parts, { k = 60, wob = 1, spread = 0.35, hot = 0, face = null, lead = 0, size = 0.86 } = {}) {
    this.parts = parts;
    this.k = k;
    this.wob = wob;
    this.spread = spread;
    this.hot = hot;
    this.face = face;
    this.lead = lead;
    this.lean = parts[0].form === 'gown' ? 1.3 : 0.4; // upright, more or less
    this.big = size;
    this.since = 0;
    return parts;
  }
  snap() {
    for (let i = 0; i < N; i++) {
      this.x[i] = this.X[i];
      this.y[i] = this.Y[i];
      this.z[i] = this.Z[i];
      this.vx[i] = this.vy[i] = this.vz[i] = 0;
    }
  }
  fill(t) {
    const n = this.parts.length;
    this.parts.forEach((f, p) => SHAPES[f.form](this, f, p, n, (N / n) | 0, t));
    // whatever the others are up to, one in eight stays with her, so that she is never quite bare
    const M = this.M,
      form = this.parts[0].form;
    this.stay = form !== 'gown' && form !== 'cloud' && form !== 'crown' && !M.dive && !M.away && M.by > -3;
    if (this.stay) SHAPES.gown(this, null, 4, 8, FEW, t);
  }
  paint(two) {
    for (let i = 0; i < N; i++) {
      const [k, j] = this.slot[i];
      this.sorts[k].setColorAt(j, two ? C.setRGB(...TINT[i % 3]) : C.setRGB(1.04, 0.95, 0.76).multiplyScalar(k > 1 ? 0.6 + 0.6 * this.c[i] : 0.16 + 1.25 * smooth(this.c[i] * 1.35) ** 1.4));
    }
    for (const m of this.sorts) m.instanceColor.needsUpdate = true;
  }
  // a blow parts them
  push(x, y, z, r, v) {
    for (let i = 0; i < N; i++) {
      const dx = this.x[i] - x,
        dy = this.y[i] - y,
        dz = this.z[i] - z,
        d = hypot(dx, dy, dz);
      if (d > r || this.st[i]) continue;
      const q = (v * (1 - d / r) * (0.6 + this.a[i])) / (d + 0.2);
      this.vx[i] += dx * q;
      this.vy[i] += abs(dy) * q + v * 0.12;
      this.vz[i] += dz * q;
    }
  }
  // n of them, the nearest, are not getting up
  lose(n, x, z, v = 4) {
    const L = [];
    for (let i = 0; i < N; i++) if (!this.st[i]) L.push([hypot(this.x[i] - x, this.z[i] - z) + this.a[i] * 2, i]);
    L.sort((p, q) => p[0] - q[0]);
    for (const [, i] of L.slice(0, n)) this.drop(i, v);
  }
  drop(i, v = 3) {
    const a = rand(TAU);
    this.st[i] = 1;
    this.tm[i] = 1.2 + this.b[i] * 1.2;
    this.vx[i] = this.vx[i] * 0.4 + sin(a) * v * this.a[i];
    this.vz[i] = this.vz[i] * 0.4 + cos(a) * v * this.a[i];
    this.vy[i] = 1 + this.c[i] * v;
  }
  alive() {
    let n = 0;
    for (let i = 0; i < N; i++) if (this.st[i] < 1) n++;
    return n;
  }
  update(t, dt) {
    if (this.M.frozen) return;
    for (const f of this.parts) if (f.to) for (const k in f.to) f[k] = damp(f[k], f.to[k], f.rate ?? 6, dt);
    this.since += dt;
    this.u.forEach((u, k) => {
      u.uT.value = t % 1000;
      u.uHot.value = damp(u.uHot.value, k === 1 && this.stay ? 0 : this.hot, 9, dt);
    });
    // while they are her body, those behind stay in the dark
    this.u[2].uDim.value = damp(this.u[2].uDim.value, this.parts[0].form === 'gown' ? 0.13 : 0.75, 4, dt);
    this.pulse = damp(this.pulse, 0, 7, dt);
    this.size = damp(this.size, this.big, 5, dt);
    const { X, Y, Z, px, py, pz } = this;
    px.set(X);
    py.set(Y);
    pz.set(Z);
    this.fill(t);
    // how fast each place in the shape is moving, for shapes that have to be where the floor says they are
    const w = this.lead && dt > 0 && this.since > 0.1 ? this.lead / dt : 0;
    for (let i = 0; i < N; i++) {
      px[i] = clamp((X[i] - px[i]) * w, -24, 24);
      py[i] = clamp((Y[i] - py[i]) * w, -24, 24);
      pz[i] = clamp((Z[i] - pz[i]) * w, -24, 24);
    }
    if (dt > 0) for (let n = Math.ceil(dt / 0.021), j = 0; j < n; j++) this.fly(t, dt / n);
    this.write();
  }
  fly(t, dt) {
    const { x, y, z, vx, vy, vz, ux, uy, uz, X, Y, Z, px, py, pz, a, b, st, s, tm } = this,
      eu = 1 - Math.exp(-9 * dt);
    for (let i = 0; i < N; i++) {
      if (st[i] > 2) continue;
      if (st[i]) {
        if (st[i] === 1) {
          vy[i] -= 13 * dt;
          if ((y[i] += vy[i] * dt) < 0.16) {
            y[i] = 0.16;
            st[i] = 2;
            vx[i] *= 0.3;
            vz[i] *= 0.3;
          }
        } else {
          const q = Math.exp(-5 * dt);
          vx[i] *= q;
          vz[i] *= q;
          if ((tm[i] -= dt) < 0 && !this.keep) {
            s[i] = max(0, s[i] - dt * 2.5);
            if (!s[i]) st[i] = 3;
          }
        }
        x[i] += vx[i] * dt;
        z[i] += vz[i] * dt;
        if (this.clear) {
          // leave a bare patch round the last of them
          const dx = x[i] - this.clear.x,
            dz = z[i] - this.clear.z,
            d = hypot(dx, dz) || 1,
            out = max(0, 1.5 + b[i] * 0.8 - d) * min(1, dt * 7);
          x[i] += (dx / d) * out;
          z[i] += (dz / d) * out;
        }
        // keel over
        const w = a[i] * TAU;
        ux[i] += (sin(w) - ux[i]) * eu * 0.6;
        uz[i] += (cos(w) - uz[i]) * eu * 0.6;
        uy[i] += (0.05 - uy[i]) * eu * 0.6;
        continue;
      }
      const go = smooth((this.since - a[i] * this.spread) / 0.35),
        k = this.k * (0.08 + 0.92 * go) * (0.7 + b[i] * 0.6),
        c = 1.7 * sqrt(k),
        w = this.wob * (1 + 5 * (1 - go)),
        // eddies: neighbours feel nearly the same wind, which is what makes it look like starlings
        ex = sin(y[i] * 1.1 + t * 2.3 + z[i] * 0.7) + 0.6 * sin(t * 5.1 + a[i] * 9),
        ey = sin(x[i] * 0.9 - t * 1.9 + z[i] * 0.8) + 0.6 * sin(t * 4.3 + b[i] * 9),
        ez = sin(x[i] * 0.8 + t * 2.1 + y[i] * 0.9) + 0.6 * sin(t * 4.7 + a[i] * 5),
        q = 1 / (1 + c * dt);
      vx[i] = (vx[i] + ((X[i] - x[i]) * k + px[i] * c + ex * w * 6) * dt) * q;
      vy[i] = (vy[i] + ((Y[i] - y[i]) * k + py[i] * c + ey * w * 6) * dt) * q;
      vz[i] = (vz[i] + ((Z[i] - z[i]) * k + pz[i] * c + ez * w * 6) * dt) * q;
      x[i] += vx[i] * dt;
      y[i] += vy[i] * dt;
      z[i] += vz[i] * dt;
      if (y[i] < 0.3) y[i] = 0.3;
      // upright when still, head first when it hurries
      ux[i] += (vx[i] * 0.22 + (b[i] - 0.5) * this.lean - ux[i]) * eu;
      uy[i] += (1 + vy[i] * 0.1 - uy[i]) * eu;
      uz[i] += (vz[i] * 0.22 - uz[i]) * eu;
    }
  }
  write() {
    const { x, y, z, ux, uy, uz, a, s } = this,
      Q = this.sorts.map((m) => m.instanceMatrix.array),
      face = this.face ?? this.M.yaw,
      S = this.size * (1 + this.pulse * 0.16);
    for (let i = 0; i < N; i++) {
      const [k, j] = this.slot[i],
        E = Q[k],
        o = j * 16,
        l = 1 / (hypot(ux[i], uy[i], uz[i]) || 1),
        Ux = ux[i] * l,
        Uy = uy[i] * l,
        Uz = uz[i] * l,
        w = face + (a[i] - 0.5) * 1.5;
      let fx = sin(w),
        fz = cos(w);
      const dt = fx * Ux + fz * Uz,
        fy = -Uy * dt;
      fx -= Ux * dt;
      fz -= Uz * dt;
      const m = (k === 1 && this.stay ? GOWN.size : S) * s[i] * (0.82 + 0.36 * this.b[i]),
        h = m / (hypot(fx, fy, fz) || 1);
      E[o + 4] = Ux * m;
      E[o + 5] = Uy * m;
      E[o + 6] = Uz * m;
      E[o + 8] = fx * h;
      E[o + 9] = fy * h;
      E[o + 10] = fz * h;
      E[o] = Uy * fz * h - Uz * fy * h;
      E[o + 1] = Uz * fx * h - Ux * fz * h;
      E[o + 2] = Ux * fy * h - Uy * fx * h;
      E[o + 12] = x[i];
      E[o + 13] = y[i];
      E[o + 14] = z[i];
    }
    for (const m of this.sorts) m.instanceMatrix.needsUpdate = true;
  }
  free() {
    for (const m of this.sorts) {
      m.material.dispose();
      m.geometry.dispose();
      m.dispose();
    }
  }
}

/* ------------------------------ what it can be ------------------------------ */
// each fills S.X, S.Y, S.Z (world) for its share: bodies p, p + n, p + 2n... count of them
const put = (S, i, f, sn, cs, x, y, z) => {
  S.X[i] = f.x + x * cs + z * sn;
  S.Y[i] = (f.y || 0) + y;
  S.Z[i] = f.z - x * sn + z * cs;
};
const FINGER = [
  [-0.98, 0.95, 1.75, 0.3],
  [-0.34, 1.15, 2.15, 0.32],
  [0.33, 1.12, 2.05, 0.32],
  [0.95, 0.9, 1.55, 0.28],
];
const GOWN = { k: 42, wob: 0.55, spread: 0.6, size: 0.57 }, // how they fly when they are her body
  // half her width at every height, as in tools/boss_choir.mjs
  GIRTH = [[0.2, 2.25], [0.8, 1.8], [1.5, 1.25], [2.1, 0.84], [2.5, 0.63], [2.8, 0.66], [3.2, 0.86], [3.7, 1.02], [4.1, 0.95], [4.35, 0.6], [4.6, 0.35]], // prettier-ignore
  girth = (y) => {
    let i = 1;
    while (i < GIRTH.length - 1 && GIRTH[i][0] < y) i++;
    const [a, b] = [GIRTH[i - 1], GIRTH[i]];
    return lerp(a[1], b[1], clamp((y - a[0]) / (b[0] - a[0]), 0, 1));
  };
const SHAPES = {
  // her body: thick over the breast, thinner down the gown, and a few who have let go. slump: 0 proud, 1 in a heap
  gown(S, f, p, n, cnt, t) {
    const M = S.M,
      A = M.at,
      sl = M.slump,
      sn = sin(M.yaw),
      cs = cos(M.yaw);
    for (let i = p, j = 0; i < N; i += n, j++) {
      const a = S.a[i],
        b = S.b[i],
        c = S.c[i],
        fine = i % FINE === 0,
        loose = (j * 0.7548) % 1 < (fine ? 0.13 : 0.2),
        // spread evenly over the front of her, or, for the rest, all the way round
        q = (((j * 0.618034) % 1) + 0.03 * sin(t * 0.7 + a * 9) - 0.5) * (fine ? 2.7 : TAU),
        u = (j * 0.569840 + 0.013 * a) % 1; // prettier-ignore
      let y = fine ? 4.28 - 3.15 * u ** 1.3 : 4.5 - 3.3 * u ** 1.2,
        w = q,
        r = fine ? 1.04 + 0.2 * c : 0.8 + 0.18 * c;
      if (loose) {
        y = 0.9 + 2.5 * u;
        r += 0.35 + 0.8 * b;
        if (!fine && cos(w) > 0) w = PI - w; // the plain ones stay behind her
      }
      // the leg she shows is kept clear
      if (y < 2.1 && cos(w - 0.42) > 0.8) w += w > 0.42 ? 0.6 : -0.6;
      y += 0.09 * sin(t * 1.1 + b * 9) + 0.03 * sin(t * 2.7 + a * 9);
      const g = girth(y),
        x = sin(w) * g * r * (1 + sl * 0.5),
        z = cos(w) * (0.2 + g * 0.5) * r * (1 + sl * 0.5);
      y = max(0.35, lerp(y + M.by, 0.35 + (y - 0.9) * 0.42, sl));
      S.X[i] = A.x + x * cs + z * sn;
      S.Y[i] = A.y + y;
      S.Z[i] = A.z - x * sn + z * cs;
    }
  },
  // a hand the size of a cart. Palm at x y z; pitch PI/2 lays it palm down with the fingers along yaw; roll turns it on its edge
  hand(S, f, p, n, cnt) {
    const { yaw, pitch, roll = 0, curl, s, flip = 1, splay = 0.2 } = f,
      A = S.M.at,
      cy = cos(yaw),
      sy = sin(yaw),
      cp = cos(pitch),
      sp = sin(pitch),
      cr = cos(roll),
      sr = sin(roll);
    for (let i = p, j = 0; i < N; i += n, j++) {
      const u = j / cnt,
        g = j * GOLDEN;
      let x, y, z;
      if (u < 0.16) {
        // the sleeve, streaming out from under the masks
        const l = u / 0.16,
          q = 1 - l,
          r = 0.35 + 0.35 * q,
          wx = f.x - sy * sp * 1.5 * s,
          wy = f.y - cp * 1.3 * s,
          wz = f.z - cy * sp * 1.5 * s;
        S.X[i] = lerp(wx, A.x, l) + sin(g) * r;
        S.Y[i] = max(0.35, lerp(wy, 2.4, l) + sin(l * PI) * 0.8 + cos(g) * r);
        S.Z[i] = lerp(wz, A.z, l) + sin(g + 2) * r;
        continue;
      }
      if (u < 0.48) {
        const q = (u - 0.16) / 0.32,
          h = 1 - 2 * q,
          r = sqrt(1 - h * h);
        x = 1.32 * r * sin(g) * (1 + 0.12 * h);
        y = 1.3 * h - 0.05;
        z = 0.44 * r * cos(g);
      } else {
        const k = min(4, ((u - 0.48) / 0.104) | 0),
          l = (((u - 0.48) / 0.104) % 1) + S.a[i] * 0.04,
          thumb = k === 4,
          F = FINGER[k] || [1.0, -0.5, 1.75, 0.33],
          L = l * F[2],
          r = F[3] * (1 - l * 0.35),
          c = max(0.001, curl * (thumb ? 0.35 : 0.62)),
          Y = sin(c * L) / c,
          Z1 = (1 - cos(c * L)) / c,
          tl = c * L,
          ox = sin(g) * r,
          oz = cos(g) * r;
        const X1 = ox,
          Y1 = Y - sin(tl) * oz;
        z = Z1 + cos(tl) * oz;
        if (thumb) {
          x = F[0] + X1 * 0.7 + Y1 * 0.72;
          y = F[1] + Y1 * 0.7 - X1 * 0.7;
        } else {
          x = F[0] + X1 + F[0] * L * splay;
          y = F[1] + Y1;
        }
      }
      x *= s * flip;
      y *= s;
      z *= s;
      // turn about the fingers, lay it down, point it
      const x1 = x * cr + z * sr,
        z1 = -x * sr + z * cr,
        y2 = y * cp - z1 * sp,
        z2 = y * sp + z1 * cp;
      S.X[i] = f.x + x1 * cy + z2 * sy;
      S.Y[i] = max(0.3, f.y + y2);
      S.Z[i] = f.z - x1 * sy + z2 * cy;
    }
  },
  // a hoop on the floor with ways through it. gaps: directions, half: how wide
  ring(S, f, p, n, cnt, t) {
    const G = f.gaps,
      arc = TAU / G.length - f.half * 2;
    for (let i = p, j = 0; i < N; i += n, j++) {
      const k = j % G.length,
        q = ((j / G.length) | 0) / (cnt / G.length),
        row = j % 3,
        w = G[k] + f.half + 0.035 + q * (arc - 0.07),
        r = max(0.3, f.r + (row - 1) * 0.16 + 0.18 * sin(q * 40 + t * 7));
      S.X[i] = f.x + sin(w) * r;
      S.Y[i] = 0.45 + row * 0.42 + 0.22 * sin(q * 50 - t * 9) + (f.lift || 0);
      S.Z[i] = f.z + cos(w) * r;
    }
  },
  // from one side of the floor to the other, with a door in it
  wall(S, f, p, n, cnt, t) {
    const hw = sqrt(max(4, f.R * f.R - (f.z - f.bz) ** 2)),
      lo = f.bx - hw,
      hi = f.bx + hw,
      a = f.hole - f.half,
      b = f.hole + f.half,
      L = max(0, a - lo),
      K = max(0, hi - b),
      cut = L / (L + K);
    for (let i = p, j = 0; i < N; i += n, j++) {
      const u = (j * 0.61803) % 1,
        v = S.b[i];
      let x, y;
      if (j % 7 === 0) {
        const w = S.a[i] * PI;
        x = f.hole + cos(w) * (f.half + 0.15);
        y = 0.4 + sin(w) * 2.9;
      } else {
        x = u < cut ? lo + (u / cut) * L : b + ((u - cut) / (1 - cut)) * K;
        y = 0.35 + v * (2.5 + 0.5 * sin(x * 1.3 + t * 3));
      }
      S.X[i] = x;
      S.Y[i] = y;
      S.Z[i] = f.z + (S.c[i] - 0.5) * 0.8 + 0.25 * sin(x * 0.9 - t * 4);
    }
  },
  // three arms turning into the middle, and lips round the hole at r = lip
  maw(S, f, p, n, cnt, t) {
    for (let i = p, j = 0; i < N; i += n, j++) {
      const u = j / cnt;
      if (u < 0.34) {
        const w = j * GOLDEN - t * 0.6,
          k = j % 3,
          r = f.lip + (k - 1) * 0.34 + 0.12 * sin(w * 6 + t * 5);
        S.X[i] = f.x + sin(w) * r;
        S.Y[i] = 0.4 + (k === 1 ? 0.55 : 0.1) + 0.25 * abs(sin(w * 6 + t * 5)) + (3.4 - min(3.4, f.lip)) * 0.55;
        S.Z[i] = f.z + cos(w) * r;
      } else {
        const q = (u - 0.34) / 0.66,
          l = 1 - ((q * 5.7 + S.a[i] * 0.3 + t * 0.21) % 1),
          r = lerp(f.lip + 0.5, 11.5, l ** 0.9),
          w = (j % 4) * (TAU / 4) + r * 0.36 - t * 1.5 + S.b[i] * 0.22;
        S.X[i] = f.x + sin(w) * r;
        S.Y[i] = 0.4 + l * 1.3 + S.c[i] * 0.7;
        S.Z[i] = f.z + cos(w) * r;
      }
    }
  },
  // hung along the path its head has taken. path: x, y, z every STEP metres, newest at `n`
  serpent(S, f, p, n, cnt, t) {
    const { path } = f;
    for (let i = p, j = 0; i < N; i += n, j++) {
      const u = j / cnt,
        l = (u * SPINE) / STEP,
        k = f.n - (l | 0),
        o = max(0, k) * 3,
        q = max(0, k - 1) * 3,
        m = l % 1,
        crest = j % 6 === 0,
        r = (0.82 * sin(min(1, u * 5 + 0.35) * 1.571) * (1 - u) ** 0.6 + 0.08) * (crest ? 1.75 : 1),
        w = crest ? 0 : j * GOLDEN + t * 2;
      const dx = path[o] - path[q],
        dz = path[o + 2] - path[q + 2],
        d = hypot(dx, dz) || 1,
        side = sin(w) * r;
      S.X[i] = lerp(path[o], path[q], m) + (dz / d) * side;
      S.Y[i] = max(0.35, lerp(path[o + 1], path[q + 1], m) + cos(w) * r + 0.35 * sin(u * 16 - t * 6) * u);
      S.Z[i] = lerp(path[o + 2], path[q + 2], m) - (dx / d) * side;
    }
  },
  // a wreath round one mask that can be thrown down a line and called back. fire: 0 wreath, 1 lance
  voice(S, f, p, n, cnt, t) {
    const Q = S.M.face[f.i],
      sn = sin(f.yaw),
      cs = cos(f.yaw);
    for (let i = p, j = 0; i < N; i += n, j++) {
      const w = j * GOLDEN + t * 1.4;
      if (f.fire > 0.5) {
        const l = 0.6 + (j / cnt) * f.len,
          r = 0.25 + S.a[i] * 0.6;
        put(S, i, f, sn, cs, sin(w + l) * r, 0.95 + cos(w + l) * r * 0.8, l);
      } else {
        const r = Q.s * (0.85 + (j % 3) * 0.2 + 0.08 * sin(w * 5));
        S.X[i] = Q.x + sin(w) * r * cos(Q.yaw) - sin(Q.yaw) * 0.35;
        S.Y[i] = max(0.4, Q.y + cos(w) * r);
        S.Z[i] = Q.z - sin(w) * r * sin(Q.yaw) - cos(Q.yaw) * 0.35;
      }
    }
  },
  // lines of music on the floor, running
  staff(S, f, p, n, cnt, t) {
    const L = f.lines;
    for (let i = p, j = 0; i < N; i += n, j++) {
      const x = L[j % L.length],
        hz = sqrt(max(0, f.R * f.R - (x - f.x) ** 2)),
        // there and back, so nobody has to jump from one end to the other
        q = abs((((j / cnt) * 3.1 + S.a[i] * 0.3 + t * 0.05) % 2) - 1);
      S.X[i] = x + 0.08 * sin(q * 30 + t * 4);
      S.Y[i] = 0.4 + 0.12 * sin(q * 44 - t * 8);
      S.Z[i] = f.z + (q * 2 - 1) * hz;
    }
  },
  // a mouth, standing up. open: 0 shut, 1 as wide as it goes
  mouth(S, f, p, n, cnt, t) {
    const sn = sin(f.yaw || 0),
      cs = cos(f.yaw || 0);
    for (let i = p, j = 0; i < N; i += n, j++) {
      const w = j * GOLDEN,
        k = (j % 4) / 3 - 0.5,
        up = cos(w) > 0,
        bow = up ? 0.35 * Math.exp(-((sin(w) * 5) ** 2)) : 0,
        r = 1 + k * 0.32 * (1 - abs(sin(w)) ** 6),
        q = 0.12 + f.open * 0.88 + 0.05 * sin(t * 9);
      put(S, i, f, sn, cs, sin(w) * r * f.s * 1.25, f.s * (cos(w) * r * q - bow * 0.5), cos(k * 3) * 0.7 - 0.02 * f.s);
    }
  },
  // a crown: a band and eight points
  crown(S, f, p, n, cnt, t) {
    for (let i = p, j = 0; i < N; i += n, j++) {
      const w = j * GOLDEN + t * 0.4,
        tooth = 1 - abs(((((w - t * 0.4) * 8) / TAU) % 1) - 0.5) * 2,
        h = S.b[i] * (0.5 + tooth * tooth * 2.1),
        r = f.s * (1 + h * 0.12);
      S.X[i] = f.x + sin(w) * r;
      S.Y[i] = f.y + h * f.s * 0.42;
      S.Z[i] = f.z + cos(w) * r;
    }
  },
  // evening starlings
  cloud(S, f, p, n, cnt, t) {
    for (let i = p, j = 0; i < N; i += n, j++) {
      const w = j * GOLDEN + t * 0.9,
        h = (j / cnt) * 2 - 1,
        q = sqrt(1 - h * h) * (0.55 + 0.45 * S.a[i]),
        s = f.s * (1 + 0.35 * sin(h * 3 + t * 1.7));
      S.X[i] = f.x + sin(w) * q * s * 1.5 + 2.2 * sin(t * 1.1 + h * 2.4);
      S.Y[i] = f.y + h * s * 0.75 + 1.1 * sin(t * 1.4 + sin(w) * 1.6);
      S.Z[i] = f.z + cos(w) * q * s + 1.6 * cos(t * 0.9 + h * 2);
    }
  },
};
const STEP = 0.4, // metres between points of the serpent's path
  SPINE = 13; // and how long it is

/* ------------------------------ her ------------------------------ */
// parent, and where it sits in the sculpture, which stands as she was painted. Left and right are the viewer's
const HEADS = [
    [0, 5.25, 0],
    [-1.337, 4.804, 0.12],
    [1.331, 4.813, 0.12],
  ],
  on = (i, x, y, z) => [HEADS[i][0] + x, HEADS[i][1] + y, HEADS[i][2] + z],
  WING = [
    [0.45, 3.72, -0.42, 0.95],
    [0.4, 2.62, -0.4, 0.9],
  ],
  FEET = [
    [0, 4.05, 0.05],
    [-0.62, 3.95, 0.05],
    [0.66, 3.95, 0.05],
  ],
  pair = (up, x, y, z) => [
    [up, x, y, z],
    [up < 3 ? up : up + 1, -x, y, z],
  ],
  BONES = [
    [-1, 0, 0, 0],
    [0, 0, 2.6, 0], // 1 chest
    [0, 0, 2.4, 0], // 2 hem
    ...WING.flatMap(([x, y, z]) => pair(1, x, y, z)), // 3-6: upper pair, lower pair
    ...WING.flatMap(([x, y, z, s], i) => pair(3 + i * 2, x + 1.1 * s, y + 0.42 * s, z)), // 7-10: from the wrist on
    [1, -0.98, 3.02, 0.4], // 11 forearm
    [11, -1.54, 3.4, 0.42], // 12 hand
    [12, -1.92, 3.73, 0.52], // 13 fingers
    [-1, ...HEADS[0]], // 14 the calm face
    [14, ...on(0, 0, -0.02, 0)], // 15 its jaw
    [14, ...on(0, 0, 0.47, 0.25)], // 16-19 shards
    [14, ...on(0, -0.3, 0.25, 0.25)],
    [14, ...on(0, -0.3, -0.2, 0.25)],
    [14, ...on(0, 0.3, 0.02, 0.25)],
    [-1, ...HEADS[1]], // 20 laughing
    [20, ...on(1, 0, 0, 0)],
    [-1, ...HEADS[2]], // 22 weeping
    [22, ...on(2, 0, 0, 0)],
    [22, ...on(2, -0.15, -0.45, 0.1)], // 24 the wax that runs from its hood
    ...FEET.map((f) => [-1, ...f]), // 25-27 where the three necks begin
  ];
const FACE = [14, 20, 22],
  JAW = [15, 21, 23],
  NECK = [25, 26, 27],
  WIDE = [0.3, 0.16, 0.2], // how far each jaw swings. Two of them were painted with their mouths open already
  BIG = 1.55; // how large a face looks once it has left her

// each face: out to the viewer's right, up, forward, pitch (negative looks up), yaw, roll, jaw.
// up: how high the rest of her stands. lean, arm (lift, wrist, fingers), w: for each pair of wings, lift, reach forward, bend
const POSES = {
  rest: {},
  raise: {
    f: [[0, 5.55, 0, -0.4, 0, 0, 0.6], [-1.45, 5.15, 0.05, -0.38, -0.3, 0.32, 0.5], [1.45, 5.15, 0.05, -0.38, 0.24, -0.3, 0.5]],
    up: 0.35, lean: -0.1, arm: [0.42, 0.1, -0.2], w: [[0.75, -0.2, 0.05], [0.12, -0.15, 0]],
  },
  press: {
    f: [[0, 4.75, 0.75, 0.02, 0, 0, 1], [-1.3, 4.35, 0.7, 0, -0.15, 0.2, 1], [1.3, 4.35, 0.7, 0, 0.1, -0.18, 1]],
    lean: 0.22, arm: [-0.5, -0.3, 0.3], w: [[0.2, 0.5, 0.2], [-0.45, 0.4, 0.2]], k: 18,
  },
  sing: {
    f: [[0, 5.7, 0, -0.6, 0, 0, 1], [-1.4, 5.2, 0, -0.55, -0.28, 0.3, 1], [1.4, 5.2, 0, -0.55, 0.22, -0.28, 1]],
    up: 0.4, lean: -0.14, arm: [0.5, 0.15, -0.25], w: [[0.85, -0.25, 0], [0.2, -0.25, -0.05]],
  },
  hush: {
    f: [[0, 4.95, 0.25, -0.02, 0, 0, 0], [-1.12, 4.55, 0.3, 0, -0.05, 0.12, 0], [1.12, 4.55, 0.3, 0, 0.05, -0.12, 0]],
    lean: 0.1, arm: [-0.25, -0.2, 0.5], w: [[0.35, 0.75, 0.5], [-0.3, 0.7, 0.5]],
  },
  tired: {
    f: [[0.05, 3.6, 0.9, -0.2, 0, 0.14, 0.55], [-1.25, 3.0, 0.9, -0.15, -0.3, 0.45, 0.45], [1.3, 3.05, 0.9, -0.15, 0.3, -0.4, 0.45]],
    up: -1.3, lean: 0.28, slump: 0.3, arm: [-0.7, -0.4, 0.4], w: [[-0.05, 0.3, 0.35], [-0.35, 0.3, 0.3]], k: 4,
  },
  // on the floor, face up: this is when to hit
  spent: {
    f: [[0.1, 1.25, 1.9, -0.6, 0.1, 0.22, 0.8], [-1.5, 0.95, 1.45, -0.7, -0.4, 0.55, 0.7], [1.55, 0.95, 1.4, -0.7, 0.4, -0.5, 0.7]],
    up: -2.6, lean: 0.42, slump: 1, arm: [-0.9, -0.5, 0.5], w: [[-0.35, 0.35, 0.45], [0.05, 0.3, 0.3]], k: 7,
  },
  // the middle one on its back with its mouth to the sky, and the rest of her gone under
  drain: {
    f: [[0, 0.75, 0, -1.45, 0, 0, 1], [-3.5, 3.1, -2.4, -0.3, 0.25, 0.15, 0.8], [3.5, 3.1, -2.4, -0.3, -0.25, -0.15, 0.8]],
    s: [2, 1.4, 1.4], up: -8, k: 5,
  },
  clutch: {
    f: [[0, 4.95, 0.35, 0.1, 0, 0.08, 0.3], [-0.98, 4.6, 0.4, 0.12, 0.2, -0.05, 0.2], [0.98, 4.6, 0.4, 0.12, -0.2, 0.05, 0.2]],
    lean: 0.2, shiver: 1, arm: [0.35, 0.5, 0.7], w: [[0.3, 1.0, 0.8], [-0.2, 0.95, 0.8]], k: 8,
  },
  apart: {
    f: [[0, 5.75, 0, -0.45, 0, 0, 1.2], [-2.3, 5.2, 0.3, -0.35, -0.35, 0.45, 1], [2.3, 5.2, 0.3, -0.35, 0.3, -0.45, 1]],
    up: 0.4, lean: -0.2, arm: [0.6, 0.2, -0.3], w: [[0.95, -0.4, -0.1], [0.3, -0.4, -0.1]], k: 12,
  },
}; // prettier-ignore
const REST = {
  // as painted, but for looking up a little: she is seen from above
  f: [[0, 5.25, 0, -0.2, 0, 0, 0], [-1.337, 4.804, 0.12, -0.18, -0.245, 0.235, 0], [1.331, 4.813, 0.12, -0.18, 0.18, -0.19, 0]],
  s: [1, 1, 1], up: 0, lean: 0, slump: 0, shiver: 0, arm: [0, 0, 0], w: [[0.62, 0.05, 0.05], [0.12, 0.08, 0.1]], k: 6,
}; // prettier-ignore
for (const k in POSES) POSES[k] = { ...REST, ...POSES[k] };
const C = new T.Color(),
  V = new T.Vector3(),
  U = new T.Vector3();

let lamps;
function lampGeo() {
  // the three halos, what burns behind the calm face, and what looks out of all six eyes in the end. Built once, kept
  const halo = (r) => new Geo().add(new T.TorusGeometry(r, 0.009, 6, 56).rotateX(-PI / 2), [0xc88a34, 0xffd27a]).build(),
    ember = new Geo().add(sph(0.3, 12), [0x3a0a02, 0xe0651c], { s: [1, 1.4, 0.6] }),
    eye = (r) => new Geo().add(sph(r, 9), [0xc8501a, 0xffc060], { s: [1, 0.62, 0.5] }).build();
  lamps = { halos: [0.47, 0.4, 0.41].map(halo), ember: ember.build(), eye: eye(0.05) };
  for (const g of [...lamps.halos, lamps.ember, lamps.eye]) g.userData.keep = 1;
}
// over each head: where, and how it is tipped
const HALO = [
    [0, 0.865, -0.02, 0.46, 0],
    [0.1, 0.75, -0.05, 0.55, -0.03],
    [-0.12, 0.76, -0.05, 0.5, 0.03],
  ],
  EYES = [[[-0.2, 0.075, 0.26], [0.2, 0.075, 0.26]], [[-0.17, 0.1, 0.26], [0.18, 0.12, 0.25]], [[-0.17, 0.125, 0.24], [0.17, 0.115, 0.24]]]; // prettier-ignore

const SKIN = 'art/boss/evensong.webp';
export const painted = () => Promise.all([sheet(SKIN), sheet(PORCELAIN, 1)]);
// lays the painting on, and lets its gold burn brighter as she comes apart
function skinned(mat) {
  const u = mat.userData.u,
    base = mat.onBeforeCompile;
  Object.assign(u, { uArt: { value: sheet.now(SKIN) }, uWeb: { value: sheet.now(PORCELAIN) }, uGild: { value: 0 } });
  mat.onBeforeCompile = (s) => {
    base(s);
    s.vertexShader = PAINT.vs + s.vertexShader.replace('#include <begin_vertex>', PAINT.vsMain);
    s.fragmentShader =
      PAINT.fs +
      'uniform float uGild;\n' +
      s.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          `${PAINT.lay}
          // rose hair is not gold, and wax shines less than leaf
          { float rose=smoothstep(.62,.5,diffuseColor.g/max(diffuseColor.r,.001)); plate*=(1.-rose*step(.01,laid))*(vB.x>.55&&vB.y>3.6?.3:1.); br*=1.-rose*step(.01,laid); }
          #include <roughnessmap_fragment>
          gH+=vec2(dFdx(high),dFdy(high))*laid*.02;`,
        )
        .replace(
          'outgoingLight=mix(outgoingLight,FLASH,uFlash);',
          `outgoingLight+=vec3(1.5,.55,.1)*br*plate*uGild*smoothstep(.12,.4,high)*laid;
          outgoingLight=mix(outgoingLight,FLASH,uFlash);`,
        );
  };
  mat.customProgramCacheKey = () => 'choir';
  return u;
}

export function choirModel({ M, body, add, lit }) {
  if (!lamps) lampGeo();
  const gild = skinned(M.mat).uGild;
  // everything here lives in the world rather than on the boss, because the faces go their own ways
  const world = new T.Group();
  world.matrixAutoUpdate = world.matrixWorldAutoUpdate = false;
  body.add(world);
  const bones = BONES.map(([up, x, y, z]) => {
    const b = new T.Bone(),
      p = up < 0 ? [0, 0, 0] : BONES[up].slice(1);
    b.position.set(x - p[0], y - p[1], z - p[2]);
    b.userData.p = b.position.clone();
    return b;
  });
  BONES.forEach(([up], i) => (up < 0 ? world : bones[up]).add(bones[i]));
  world.updateMatrixWorld(true);
  for (const b of bones) b.updateMatrixWorld(true);
  const skel = new T.Skeleton(bones),
    faces = new T.SkinnedMesh(unpack(big.faces), M.mat),
    figure = new T.SkinnedMesh(unpack(big.figure), M.mat);
  for (const m of [faces, figure]) {
    m.frustumCulled = false;
    world.add(m);
    m.bind(skel, faces.matrixWorld);
    standIn(m);
  }
  const crowns = FACE.map((b, i) => {
      const m = lit(lamps.halos[i], bones[b]);
      m.position.set(HALO[i][0], HALO[i][1], HALO[i][2]);
      return m;
    }),
    // so that all three can be put out at once
    halos = { set visible(v) { for (const m of crowns) m.visible = v; } }, // prettier-ignore
    ember = lit(lamps.ember, bones[FACE[0]]),
    lights = EYES.flatMap((E, i) =>
      E.map((p) => {
        const m = lit(lamps.eye, bones[FACE[i]]);
        m.position.set(...p);
        return m;
      }),
    ),
    eyes = { set visible(v) { for (const m of lights) m.visible = v; } }, // prettier-ignore
    kid = new T.Group(),
    kidBody = add(unpack(small.kid), kid),
    kidHead = add(unpack(small.head), kid);
  world.add(kid);
  const showKid = (v) => kid.traverse((m) => (m.visible = v));
  eyes.visible = ember.visible = false;
  ember.position.z = 0.06;
  showKid(false);

  M.h = 5.4;
  M.at = { x: 0, y: 0, z: 0 }; // where she stands
  M.yaw = M.aim = 0; // which way the faces look. They never turn their backs on whoever is watching
  M.slump = 0;
  M.by = 0; // how high her body stands, over or under where it was painted
  M.away = 0; // metres above the floor, while she has yet to come down
  M.dive = null; // { yaw }: laid flat, head first
  M.crack = 0; // 0 whole, 1 in pieces
  M.apart = 0; // how far the outer voices have drifted
  M.open = 0; // something looks out
  M.beat = 0; // jumps to 1 on every beat
  M.station = [null, null, null]; // a face sent somewhere of its own: { x, y, z, pitch, yaw, roll, jaw, s, k }
  M.gone = [0, 0, 0];
  M.kid = 0;
  M.face = FACE.map((_, i) => ({ x: 0, y: 3, z: 0, pitch: 0, yaw: 0, roll: 0, jaw: 0, jx: 0, jy: 0, jz: 0, s: 1, i }));
  M.name = 'rest';
  M.pose = (name) => {
    const same = name === M.name;
    M.name = name;
    if (name === 'rest' || name === 'spent') {
      M.station.fill(null);
      M.dive = null;
      if (!same || M.flock.parts[0].form !== 'gown') M.flock.form([{ form: 'gown' }], name === 'spent' ? { ...GOWN, k: 34, spread: 0.2 } : GOWN);
    }
  };
  const flock = (M.flock = new Flock(M));
  world.add(flock.mesh);
  // everything about her body that eases from one pose to the next
  const cur = { up: 0, lean: 0, flat: 0, head: 0, arm: [0, 0, 0], w: REST.w.map((q) => [...q]) };

  let crack = 0;
  M.strike = (x, z, v) => {
    // a blow rocks the nearest mask
    let b = null,
      bd = 1e9;
    for (const q of M.face) {
      const d = hypot(q.x - x, q.z - z);
      if (d < bd && !M.gone[q.i]) {
        bd = d;
        b = q;
      }
    }
    if (!b) return;
    const l = bd || 1;
    b.jx += ((b.x - x) / l) * v;
    b.jz += ((b.z - z) / l) * v;
    b.jy += v * 0.6;
  };
  M.settle = () => {
    // jump straight to where everything is meant to be
    M.snap = 1;
    M.update(0, 0, 0);
    M.snap = 0;
  };
  M.update = (t, dt) => {
    const R = M.root.position,
      A = M.at,
      P = POSES[M.name] || POSES.rest,
      snap = M.snap,
      ease = (k) => (snap ? 1 : 1 - Math.exp(-k * dt));
    A.x = R.x;
    A.y = R.y;
    A.z = R.z;
    M.yaw = M.yaw + angDiff(M.yaw, M.aim) * ease(4);
    M.slump += (P.slump - M.slump) * ease(5);
    M.beat = damp(M.beat, 0, 6, dt);
    crack += (M.crack - crack) * ease(5);
    gild.value = damp(gild.value, M.open ? 0.75 : 0, 2, dt);

    /* her body */
    const kb = ease(min(P.k, 9)),
      breath = sin(t * 1.3),
      sh = P.shiver * 0.02 * sin(t * 57),
      [root, chest, hem] = bones;
    cur.up += (P.up - cur.up) * kb;
    cur.lean += (P.lean - cur.lean) * kb;
    cur.flat += ((M.dive ? 1 : 0) - cur.flat) * ease(7);
    if (M.dive) cur.head = cur.flat < 0.3 ? M.dive.yaw : cur.head + angDiff(cur.head, M.dive.yaw) * ease(9);
    for (let i = 0; i < 3; i++) cur.arm[i] += (P.arm[i] - cur.arm[i]) * kb;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) cur.w[i][j] += (P.w[i][j] - cur.w[i][j]) * kb;
    M.by = cur.up + 0.07 * breath + M.away;
    const fl = cur.flat,
      yaw = M.yaw + angDiff(M.yaw, cur.head) * fl;
    // laid flat she goes head first, and her faces are a little ahead of her
    root.position.set(A.x - sin(yaw) * 5 * fl, A.y + lerp(M.by, 1.7, fl), A.z - cos(yaw) * 5 * fl);
    root.rotation.set(1.42 * fl, yaw, 0, 'YXZ');
    chest.rotation.set(cur.lean + 0.02 * breath + sh, 0, sh);
    hem.rotation.set(-cur.lean * 0.3 + 0.035 * sin(t * 1.1 - 1), 0, 0.03 * sin(t * 0.8));
    for (let i = 0; i < 4; i++) {
      const n = i >> 1,
        s = i & 1 ? -1 : 1,
        [lift, reach, bend] = cur.w[n],
        rate = 1.5 + fl * 5,
        beat = sin(t * rate - n * 0.6) * (0.07 + 0.28 * fl) + sh;
      bones[3 + i].rotation.set(0, -s * (reach + beat * 0.7 - 0.5 * fl), s * (lift + beat - 0.3 * fl));
      bones[7 + i].rotation.set(0, -s * (bend - beat * 1.1), s * (sin(t * rate - n * 0.6 - 0.9) * (0.06 + 0.2 * fl) - (n ? 0.32 : 0)));
    }
    bones[11].rotation.set(0.05 * sin(t * 0.9), 0, -cur.arm[0] + 0.05 * sin(t * 1.2));
    bones[12].rotation.set(cur.arm[1] * 0.4, 0, -cur.arm[1] + 0.06 * sin(t * 1.2 - 0.7));
    bones[13].rotation.set(cur.arm[2] * 1.1 + 0.07 * sin(t * 1.6), 0, -cur.arm[2] * 0.4);
    root.updateMatrixWorld(true);

    /* her faces */
    const sn = sin(M.yaw),
      cs = cos(M.yaw);
    for (let i = 0; i < 3; i++) {
      const q = M.face[i],
        S = M.station[i],
        W = P.f[i],
        m = [0, -1, 1][i],
        far = i ? M.apart : 0,
        late = i * 1.3 + M.apart * i * 0.8, // once they come apart they no longer breathe together
        shake = P.shiver * 0.05;
      let x, y, z, pitch, yaw, roll, jaw, k, s;
      if (S) ({ x, y, z, pitch = -0.3, yaw = 0, roll = 0, jaw = 0, k = 7, s = BIG } = S);
      else {
        const ox = W[0] + m * far * 0.9,
          oz = W[2] + far * 0.4;
        x = A.x + ox * cs + oz * sn;
        z = A.z - ox * sn + oz * cs;
        y = A.y + W[1] + (1 - M.slump) * 0.08 * sin(t * 1.3 + late * 0.6) + far * (i === 1 ? 0.35 : -0.2);
        pitch = W[3];
        yaw = M.yaw + W[4];
        roll = W[5] + 0.03 * sin(t * 1.1 + late);
        jaw = W[6];
        k = P.k;
        s = P.s[i];
      }
      const e = ease(k);
      q.x += (x - q.x) * e;
      q.y += (y - q.y) * e;
      q.z += (z - q.z) * e;
      q.pitch += (pitch - q.pitch) * e;
      q.yaw += angDiff(q.yaw, yaw) * e;
      q.roll += (roll - q.roll) * e;
      q.s += (s - q.s) * e;
      q.jaw += (jaw - q.jaw) * ease(max(k, 11));
      const d = Math.exp(-7 * dt);
      q.jx *= d;
      q.jy *= d;
      q.jz *= d;
      const b = bones[FACE[i]],
        j = bones[JAW[i]],
        op = clamp(q.jaw + M.beat * 0.22, 0, 1.3),
        size = max(0.0001, q.s * (1 - M.gone[i]));
      b.position.set(q.x + q.jx + shake * sin(t * 61 + i), max(0.5, q.y + q.jy + shake * sin(t * 53 + i * 2)), q.z + q.jz);
      b.rotation.set(q.pitch - q.jy * 0.35, q.yaw + q.jx * 0.3, q.roll + shake * sin(t * 47), 'YXZ');
      b.scale.setScalar(size);
      j.position.copy(j.userData.p);
      j.position.y -= op * 0.05;
      j.rotation.x = op * WIDE[i]; // hinged at the ears, as these masks are
      const h = HALO[i];
      crowns[i].rotation.set(h[3] + 0.04 * sin(t * 1.1 + i * 2), 0, h[4] + 0.04 * sin(t * 0.9 + i));
      crowns[i].position.y = h[1] + 0.025 * sin(t * 1.7 + i);
      // its neck comes out of her breast. When it has gone too far for that, only a stump goes with it
      const f = bones[NECK[i]],
        [fx, fy, fz] = FEET[i];
      chest.localToWorld(V.set(fx, fy - 2.6, fz));
      b.updateMatrixWorld(true);
      b.localToWorld(U.set(0, -0.75, -0.12));
      const tie = 1 - smooth((V.distanceTo(b.position) - 1.5 * q.s) / 0.8);
      f.position.lerpVectors(U, V, tie);
      f.rotation.set(0, lerp(q.yaw, M.yaw, tie), 0);
      f.scale.setScalar(max(0.0001, lerp(0.3 * q.s, 1, tie) * (1 - M.gone[i])));
    }
    bones[24].rotation.set(0.05 * sin(t * 1.2), 0, 0.05 * sin(t * 0.9 + 1));
    // the shards of the calm face, light between them
    for (let i = 16; i < 20; i++) {
      const b = bones[i],
        p = b.userData.p,
        l = hypot(p.x, p.y) || 1,
        w = crack * (1 + 0.12 * sin(t * 1.7 + i * 2));
      b.position.set(p.x + (p.x / l) * w * 0.055, p.y + (p.y / l) * w * 0.055, p.z + w * (0.03 + 0.025 * (i % 2)));
      b.rotation.set(-p.y * w * 0.16, p.x * w * 0.2, sin(i * 5) * w * 0.07);
    }
    ember.visible = crack > 0.15 && !M.gone[0];
    ember.scale.setScalar(clamp(crack * 1.6, 0.01, 1));
    for (const [i, m] of lights.entries()) {
      m.visible = !!M.open && !M.gone[i >> 1];
      m.scale.y = sin(t * 0.8 + (i >> 1)) > 0.985 ? 0.1 : 1;
    }
    if (M.kid) {
      const h = 1.12 + 0.02 * sin(t * 3);
      kid.position.set(M.at.x, M.kid.y || 0, M.at.z);
      kid.rotation.y = M.kid.yaw || 0;
      kidHead.position.y = h - (M.kid.bow || 0) * 0.08;
      kidHead.position.z = (M.kid.bow || 0) * 0.08;
      kidHead.rotation.set((M.kid.bow || 0) * 0.75 - 0.18, 0, 0.12 * sin(t * 1.4));
      kidBody.scale.y = 1 + 0.02 * sin(t * 3);
    }
    flock.update(t, dt);
  };
  M.hideMasks = () => (faces.visible = figure.visible = halos.visible = ember.visible = eyes.visible = false);
  M.showKid = () => {
    M.kid = { yaw: 0, bow: 0 };
    showKid(true);
  };
  M.drop = () => {
    flock.free();
    skel.dispose();
  };
  // what shatters is the middle mask alone, as it was at the end
  M.bake = () => {
    M.gone = [0, 1, 1];
    M.crack = M.open = 1;
    M.name = 'last';
    M.station = [{ x: 0, y: 2.1, z: 0, pitch: -0.25, jaw: 1, s: BIG }, { x: 0, y: 2.1, z: 0 }, { x: 0, y: 2.1, z: 0 }]; // prettier-ignore
    M.settle();
    flock.mesh.visible = figure.visible = halos.visible = ember.visible = eyes.visible = false;
    showKid(false);
    M.root.updateMatrixWorld(true);
    skel.update();
    return new Map(
      [faces].map((m) => {
        const g = m.geometry.clone(),
          P = g.attributes.position;
        for (let i = 0; i < P.count; i++) {
          m.applyBoneTransform(i, V.fromBufferAttribute(P, i));
          P.setXYZ(i, V.x, V.y, V.z);
        }
        const o = g.toNonIndexed();
        g.dispose();
        o.computeVertexNormals();
        return [m, o];
      }),
    );
  };
  M.settle();
}

/* ------------------------------ the fight ------------------------------ */
const BEAT = [60 / 100, 60 / 108], // the tempo of the hymn, before and after
  SEQ = [
    ['hand', 'round', 'stave', 'serpent', 'wall', 'maw'],
    ['canon', 'hand', 'wall', 'serpent', 'stave', 'maw', 'round'],
  ],
  GAP = 0x5a35d0; // the colour of a way through
const beat = (e) => BEAT[e.phase - 1];
// True on every beat. She keeps the time of the music when there is any to hear, and her own when there is not
function ticks(e, dt, b) {
  const h = heard();
  if (h && abs(h.bpm * b - 60) < 1.5) {
    const was = e.clock;
    e.clock = h.phase * b;
    // round the corner, and not a second time for the same one
    e.since += dt;
    if (e.clock > was - b * 0.4 || e.since < b * 0.4) return false;
    e.since = 0;
    return true;
  }
  e.since = 9;
  e.clock += dt * e.sp;
  if (e.clock < b) return false;
  e.clock %= b;
  return true;
}

// a shape the player can cut: a stand-in foe where part of the flock lies. What it loses, she loses
function limb(g, e, x, z, r, pool, snap) {
  const root = new T.Group(),
    u = { uFlash: { value: 0 }, uFlashC: { value: new T.Color(0xffffff) }, uRim: { value: new T.Color(0) } },
    f = { ...e, limb: snap, x, z, r, hp: pool, max: pool, last: pool, phaseFloor: 0, marks: [], y: 0, vx: 0, vz: 0, vuln: 0, bleed: 0, shield: 0, jolt: 0, fix: true, immune: false }; // prettier-ignore
  f.m = { root, h: 1.8, mat: { userData: { u } }, update() {}, pose() {}, free: () => root.removeFromParent() };
  g.foes.push(f);
  e.limbs.push(f);
  return f;
}
function dropLimbs(g, e) {
  for (const f of e.limbs) f.dead = true;
  if (e.limbs.length) g.foes = g.foes.filter((f) => !e.limbs.includes(f));
  e.limbs = [];
}
// everything she was in the middle of, forgotten
function hush(g, e) {
  g.bossDrop(e);
  dropLimbs(g, e);
  e.m.station.fill(null);
  e.m.dive = null;
}

function start(g, B) {
  const e = g.bossEnter(B, 4.5, B.x, B.z - 4),
    M = e.m,
    F = M.flock;
  shatterGeo('boss:choir'); // cut now, under the film, rather than in the middle of her death
  Object.assign(e, { last: e.hp, clock: 0, since: 9, n: 0, limbs: [], said: 0, timed: true, phaseFloor: e.max / 2 });
  sfx('choir');
  M.name = 'sing';
  M.root.position.set(e.x, 0, e.z);
  M.gone = [1, 1, 1];
  M.away = 16; // out of sight, for now
  M.settle();
  // starlings over an empty floor; then a crown; then faces, one voice at a time
  const cloud = { form: 'cloud', x: B.x + 7, y: 9, z: B.z - 13, s: 4.2 };
  F.form([cloud], { k: 14, wob: 2 });
  F.fill(g.time);
  F.snap();
  cloud.to = { x: e.x, y: 5.5, z: e.z };
  cloud.rate = 1.9;
  const q = g.cam.aspect < 1 ? 1.3 : 1,
    at = (t, f) => g.after(t, () => g.boss === e && !e.dead && f());
  g.film(
    5,
    (k) => {
      const u = smooth(k / 0.85);
      return [
        e.x + lerp(-3.6, 1.4, u) * q,
        lerp(0.9, 3.4, u),
        e.z + lerp(9.5, 13, u) * q,
        e.x + lerp(1.2, 0, u),
        lerp(6.8, 3.5, smooth(k / 0.7)),
        e.z,
      ];
    },
    0.5,
    0.8,
  );
  g.cine.lock = true;
  at(1.35, () => F.form([{ form: 'crown', x: e.x, y: 5.4, z: e.z, s: 2.6, to: { y: 6.6 }, rate: 2 }], { k: 40, spread: 0.7 }));
  [0, 1, 2].forEach((i) =>
    at(2.0 + i * BEAT[0] * 0.8, () => {
      const Q = M.face[i];
      Q.y = 8;
      M.gone[i] = 0;
      Q.jaw = 1.3;
      F.pulse = 1;
      g.fx.burst(Q.x, 5.6, Q.z + 1, 10, [VOICES[i], 0xffffff], 5);
      g.fx.ring(e.x, e.z, 4 + i * 2.6, VOICES[i], 0.7);
      g.shake(0.25 + i * 0.12);
      sfx('chorus_hit', 0.5 + i * 0.2);
    }),
  );
  at(2.75, () => F.form([{ form: 'gown' }], { ...GOWN, k: 60, spread: 0.3 }));
  // and all this time the rest of her has been on its way down
  at(1.9, () => {
    let t = 0;
    g.tasks.push((dt) => {
      t += dt;
      M.away = 16 * (1 - smooth(t / 1.55)) ** 1.5;
      return t < 1.55;
    });
  });
  at(2.35, () => g.ui.say('Come in, come in. There is always room for one more voice.'));
  at(3.45, () => {
    M.away = 0;
    M.pose('rest');
    g.fx.dust(e.x, e.z, 18, 4, 0xfff0e8);
    g.post.wave(e.x, 1, e.z, 1.4, g.cam);
    g.shake(0.45);
    sfx('land');
  });
  at(4.4, () => (e.immune = false));
}

function think(g, e, dt, d, ang, go) {
  if (e.limb) return;
  const p = g.p,
    M = e.m,
    F = M.flock,
    b = beat(e);
  if (p.dead) return;
  // the look of her follows you only as far as a face can turn and still be seen
  M.aim = clamp(angDiff(0, e.fix ? e.face : ang), -0.95, 0.95);
  // what was done to the parts of her that lay about
  for (const f of e.limbs)
    if (f.hp < f.last && !e.immune) {
      const v = f.last - max(0, f.hp);
      f.last = max(0, f.hp);
      e.hp = max(e.phaseFloor, e.hp - v);
      F.push(f.x + (p.x - f.x) * 0.3, 0.6, f.z + (p.z - f.z) * 0.3, 2, 8);
    }
  if (e.hp <= 0) return g.slay(e);
  if (e.hp < e.last - 0.5) {
    const v = clamp(((e.last - e.hp) / e.max) * 40, 0.15, 0.9);
    M.strike(p.x, p.z, v * 0.5);
    F.push(e.x + (p.x - e.x) * 0.5, 1, e.z + (p.z - e.z) * 0.5, 2.1, 9);
    F.pulse = 1;
  }
  e.last = e.hp;
  const f = e.hp / e.max;
  M.crack = e.phase > 1 ? 0.62 + (0.5 - f) * 0.8 : (1 - f) * 0.2;
  // fewer and fewer of them
  if (F.alive() > N * lerp(0.6, 1, f)) F.lose(3, p.x, p.z);
  if (e.immune) return;
  if (!e.fix && d > 5) go(ang, e.d.spd * e.sp * (e.phase > 1 ? 1.2 : 1));
  if (e.phase === 1 && f <= 0.5) return divide(g, e);
  e.next -= dt;
  if (!ticks(e, dt, b)) return;
  e.n++;
  M.beat = 1;
  F.pulse = max(F.pulse, 0.5);
  if (e.next > 0) return;
  // on the beat
  const seq = SEQ[e.phase - 1];
  MOVES[seq[e.i++ % seq.length]](g, e, { ...g.bossTurn(e), b });
}

// a limb of the flock is cut through: they scatter, and the faces come down
function broken(g, e, f) {
  if (g.boss !== e || e.dead) return;
  e.hp = max(e.phaseFloor, e.hp - max(0, f.last));
  e.last = e.hp;
  const M = e.m;
  hush(g, e);
  if (e.hp <= 0) return g.slay(e);
  e.fix = true;
  e.vuln = 2.8;
  e.next = 3.5;
  M.pose('spent');
  M.flock.push(f.x, 0.4, f.z, 5, 22);
  M.flock.lose(24, f.x, f.z, 8);
  for (const q of M.face) q.jaw = 1.3;
  g.num(f, 'Scattered', 'crit');
  if (!e.said++) g.ui.say('Oh! Oh, we have lost our place…');
  sfx('shatter');
  sfx('finish');
  g.freeze = 0.12;
  g.shake(0.7);
  g.post.kick = 0.8;
  g.post.wave(f.x, 1, f.z, 1.6, g.cam);
  g.fx.shards(f.x, 1, f.z, 22, [0xffffff, 0xffb3a4, 0xffd98a], 9);
  g.fx.ring(f.x, f.z, 6, 0x9a6bff, 0.6);
  const id = e.turnId;
  g.after(2.9, () => {
    if (g.boss !== e || e.turnId !== id) return;
    e.fix = false;
    M.pose('rest');
  });
}

/* ---------- tools of her own ---------- */
// slides her somewhere
function glide(g, e, c, x, z, t) {
  const x0 = e.x,
    z0 = e.z;
  let k = 0;
  g.tasks.push((s) => {
    if (!c.live()) return false;
    k = min(1, k + s / (t * c.q));
    e.x = lerp(x0, x, smooth(k));
    e.z = lerp(z0, z, smooth(k));
    return k < 1;
  });
}
// f(seconds since it began) every frame for dur seconds, in her time
function during(g, c, dur, f) {
  let t = 0;
  g.tasks.push((s) => {
    if (!c.live()) return false;
    t += s / c.q;
    return f(min(t, dur), s) !== false && t < dur;
  });
}
const thump = (g, x, z, r, v = 0.6) => {
  g.shake(v);
  g.fx.ring(x, z, r * 1.15, DANGER, 0.35);
  g.fx.dust(x, z, 14, r * 0.8, 0xfff0e8);
  sfx('boom');
  sfx('heavy');
};

/* ---------- moves ---------- */
const MOVES = {
  // the flock is a hand. It slaps the beat out on the floor, sweeps, and then it lies there, being tired
  hand(g, e, c) {
    const { at, end, pose, mark, p, dm, two, b } = c,
      M = e.m,
      n = two ? 2 : 1,
      s = two ? 1.05 : 1.35,
      R = two ? 2.7 : 3.2,
      hits = two ? 4 : 2,
      up = PI / 2,
      H = Array.from({ length: n }, (_, k) => ({
        form: 'hand',
        x: e.x + (k ? 3 : -3) * (n - 1),
        y: 6.4,
        z: e.z + 0.5,
        yaw: 0,
        pitch: 0.2,
        roll: 0,
        curl: 0.15,
        s,
        flip: k ? -1 : 1,
        rate: 7,
        to: {},
      }));
    e.fix = true;
    e.face = atan2(p.x - e.x, p.z - e.z);
    M.flock.form(H, { k: 150, wob: 0.35, spread: 0.3, lead: 0.7, size: two ? 0.7 : 0.78 });
    pose('raise');
    sfx('choir');
    const T0 = b,
      gap = two ? 1 : 2; // beats between one slap and the next
    for (let k = 0; k < hits; k++) {
      const h = H[k % n],
        t0 = T0 + k * gap * b;
      at(t0, () => {
        const x = p.x + g.in.mx * 0.8,
          z = p.z + g.in.my * 0.8,
          f = (e.face = atan2(x - e.x, z - e.z));
        mark('circle', x, z, { r: R, dur: 2 * b, attack: 'palm' });
        sfx('warn', 2 * b * c.q);
        h.rate = 8;
        h.to = { x: x - sin(f) * 0.9 * s, y: 4.6, z: z - cos(f) * 0.9 * s, yaw: h.yaw + angDiff(h.yaw, f), pitch: 1.2, roll: 0, curl: -0.16 };
        at(2 * b - 0.2, () => {
          M.flock.hot = 1;
          M.flock.k = 700;
          h.rate = 32;
          h.to = { ...h.to, y: 0.45, pitch: up, curl: 0.05 };
          pose('press');
        });
        at(2 * b, () => {
          thump(g, x, z, R);
          g.fx.crack(x, z, R * 0.9, 1.6, 0, 0xffa070);
          g.post.wave(x, 0.5, z, 0.9, g.cam);
          g.blow(e, (X, Z) => hypot(X - x, Z - z) < R, dm * 1.25, 'boss', 'palm');
        });
        if (k < hits - n)
          at(2 * b + 0.22, () => {
            h.rate = 9;
            h.to = { ...h.to, y: 4.6, pitch: 1.15, curl: 0.2 };
            M.flock.k = 150;
            if (!two) {
              M.flock.hot = 0;
              pose('raise');
            }
          });
      });
    }
    // then the edge of the hand, right across. With two hands they come together instead
    const t1 = T0 + (hits - 1) * gap * b + 2.5 * b;
    let end1 = t1 + 2.5 * b;
    if (!two) {
      at(t1, () => {
        const f = (e.face = atan2(p.x - e.x, p.z - e.z)),
          h = H[0],
          half = 1.05,
          r = 10,
          dir = Math.random() < 0.5 ? 1 : -1,
          L = 6.4;
        const set = (a, y, rate) => {
          h.rate = rate;
          h.to = { x: e.x + sin(a) * L, y, z: e.z + cos(a) * L, yaw: h.yaw + angDiff(h.yaw, a), pitch: up, roll: dir * 1.45, curl: 0.15 };
        };
        M.flock.hot = 0;
        pose('raise');
        set(f - dir * (half + 0.35), 1.8, 8);
        const x = e.x, z = e.z;
        mark('cone', x, z, { r, half, yaw: f, dur: 2 * b, attack: 'handSweep' });
        sfx('warn', 2 * b * c.q);
        at(2 * b - 0.14, () => {
          M.flock.hot = 1;
          M.flock.k = 420;
          pose('press');
          during(g, c, 0.3, (t) => {
            const a = lerp(f - dir * (half + 0.3), f + dir * half, t / 0.3);
            set(a, 1.3, 40);
          });
        });
        at(2 * b, () => {
          g.fx.slash(e.x, 1, e.z, f, r, half * 2.1, dir, { c: 0xff6a5a, c2: 0xfff0e0, dur: 0.32 });
          sfx('heavy');
          g.shake(0.5);
          g.blow(e, (X, Z) => hypot(X - x, Z - z) < r && abs(angDiff(f, atan2(X - x, Z - z))) < half, dm * 1.2, 'boss', 'handSweep');
        });
      });
    } else {
      at(t1, () => {
        const x = p.x,
          z = p.z,
          f = (e.face = atan2(x - e.x, z - e.z)),
          a = f + PI / 2,
          len = 9;
        const clap = markedLane(mark, x - sin(a) * (len / 2), z - cos(a) * (len / 2), { len, w: 3.4, yaw: a, dur: 2 * b, attack: 'clap' });
        sfx('warn', 2 * b * c.q);
        pose('raise');
        M.flock.hot = 0;
        H.forEach((h, i) => {
          const s1 = i ? 1 : -1;
          h.rate = 8;
          h.to = {
            x: x + sin(a) * s1 * 5.4,
            y: 2.2,
            z: z + cos(a) * s1 * 5.4,
            yaw: h.yaw + angDiff(h.yaw, f),
            pitch: 0.5,
            roll: -s1 * 1.5,
            curl: 0.05,
          };
          at(2 * b - 0.13, () => {
            M.flock.hot = 1;
            M.flock.k = 420;
            h.rate = 28;
            h.to = { ...h.to, x: x + sin(a) * s1 * 0.5, z: z + cos(a) * s1 * 0.5, y: 1.4 };
            pose('press');
          });
        });
        at(2 * b, () => {
          thump(g, x, z, 2.6, 0.8);
          sfx('chorus_hit');
          g.fx.sparks(x, 1.5, z, 24, [0xffc45a, 0xffffff], 16);
          g.blow(e, clap, dm * 1.3, 'boss', 'clap');
        });
      });
    }
    // spent on the floor, palm down. Cut it up
    const lie = two ? 2.3 : 2.6;
    at(end1, () => {
      M.flock.hot = 0;
      M.flock.k = 110;
      pose('tired');
      H.forEach((h) => {
        // back to where it can be got at, on the near side of her
        const a = two ? 0 : angDiff(e.face, atan2(h.x - e.x, h.z - e.z)) * 0.4 + e.face,
          x = clamp(two ? h.x : e.x + sin(a) * 4.9, c.B.x - 11, c.B.x + 11),
          z = clamp(two ? h.z : e.z + cos(a) * 4.9, c.B.z - 11, c.B.z + 11);
        h.rate = 6;
        h.to = { x, z, y: 0.5, pitch: up, roll: 0, curl: 0.42, yaw: two ? h.yaw : a };
        at(0.25, () => {
          const f = limb(g, e, x, z, 1.7 * s, e.baseLife * (two ? 0.05 : 0.065), (q) => broken(g, e, q));
          g.fx.ring(x, z, 3, 0x9a6bff, 0.5);
          at(lie - 0.3, () => {
            f.dead = true;
            g.foes = g.foes.filter((o) => o !== f);
            e.limbs = e.limbs.filter((o) => o !== f);
          });
        });
      });
      g.tip('hand', 'The hand is made of them. Cut it apart while it lies there');
    });
    end(end1 + lie);
  },

  // rings that close in on her from the edge of the floor, each with two ways out
  round(g, e, c) {
    const { at, end, pose, mark, home, p, B, dm, two, b } = c,
      M = e.m,
      n = two ? 4 : 3,
      half = 0.44,
      R0 = B.r - 0.4,
      v = two ? 10.5 : 9.5,
      dir = Math.random() < 0.5 ? 1 : -1,
      every = 2.5 * b;
    e.fix = true;
    home(1.2);
    pose('sing');
    sfx('choir');
    const parts = [0, 1].map(() => ({ form: 'ring', x: B.x, y: 0, z: B.z, r: R0, gaps: [0, PI], half, rate: 99, lift: 0.3 }));
    M.flock.form(parts, { k: 150, wob: 0.25, spread: 0.6, lead: 1 });
    let gap = 0;
    for (let k = 0; k < n; k++)
      at(b + k * every, () => {
        const F = parts[k % 2],
          out = two && k % 2; // the second voice sings it backwards
        gap = k ? gap + dir * (two ? 0.62 : 0.72) : atan2(p.x - B.x, p.z - B.z) + dir * 0.7;
        const G = [gap, gap + PI];
        F.gaps = G;
        F.r = out ? 1.6 : R0;
        F.lift = 0.3;
        const side = PI / 2 - half;
        for (const a of [gap + PI / 2, gap - PI / 2]) mark('cone', B.x, B.z, { r: B.r, half: side, yaw: a, dur: 2 * b, a: 0.62, attack: 'refrain' });
        for (const a of G) mark('cone', B.x, B.z, { r: B.r, half, yaw: a, dur: 2 * b + (R0 - 1.5) / v, c: GAP, solid: 1, a: 0.5 });
        sfx('warn', 2 * b * c.q);
        at(2 * b, () => {
          M.flock.hot = 1;
          M.beat = 1.6;
          F.lift = 0;
          sfx('boom', 0.6);
          sfx('chorus_hit', 0.7);
          g.shake(0.25);
          const dur = (R0 - 1.4) / v,
            foot = new T.Mesh(
              new T.RingGeometry(0.94, 1, 40, 1, 0, PI - half * 2).rotateX(-PI / 2),
              new T.MeshBasicMaterial({ color: DANGER, transparent: true, opacity: 0.85, depthWrite: false, side: T.DoubleSide }),
            ),
            foot2 = new T.Mesh(foot.geometry, foot.material);
          foot2.rotation.y = PI;
          foot.add(foot2);
          foot.rotation.y = gap + half - PI / 2; // the ring counts from +x, she counts from +z
          let done = false;
          e.marks.push(
            g.fx.add(foot, dur * c.q, (u) => {
              const r = (F.r = out ? lerp(1.4, R0, u) : lerp(R0, 1.4, u)),
                dx = p.x - B.x,
                dz = p.z - B.z;
              foot.position.set(B.x, 0.12, B.z);
              foot.scale.set(r, 1, r);
              const way = min(...G.map((a) => abs(angDiff(a, atan2(dx, dz)))));
              if (!done && u > 0 && abs(hypot(dx, dz) - r) < 0.5 && way > half + 0.02 && g.hero.lift < 1) done = g.bossHit(dm, B, 'refrain');
            }),
          );
        });
      });
    end(b + (n - 1) * every + 2 * b + (R0 - 1.4) / v + 0.1, 1.35);
  },

  // the floor is ruled like paper and the notes come down it
  stave(g, e, c) {
    const { at, end, pose, mark, p, B, dm, two, b, q } = c,
      M = e.m,
      w = 3,
      lanes = [-4, -3, -2, -1, 0, 1, 2, 3, 4],
      rows = two ? 8 : 6,
      every = (two ? 1.5 : 2) * b,
      v = two ? 11.5 : 10,
      long = (x) => sqrt(max(0, B.r * B.r - x * x)),
      T0 = 1.5 * b;
    e.fix = true;
    e.face = 0;
    glide(g, e, c, B.x, B.z - 9, 1.2);
    pose('sing');
    sfx('choir');
    g.ui.toast('Mind the gaps in the music', 2200);
    M.flock.form(
      [{ form: 'staff', x: B.x, z: B.z, R: B.r - 0.3, lines: [-4.5, -3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5, 4.5].map((l) => B.x + l * w) }],
      {
        k: 46,
        wob: 0.3,
        spread: 0.6,
        face: 0,
      },
    );
    // the way through moves one or two lanes at a time. It is two lanes wide
    let open = clamp(Math.floor((p.x - B.x) / w), -3, 2);
    const L = [];
    for (let k = 0; k < rows; k++) {
      let s = pick(two ? [-2, -1, 1, 2] : [-1, 1, 2, -2]);
      if (abs(open + s + 0.5) > 3) s = -s;
      open = clamp(open + s, -3, 2);
      const gap = open,
        south = two && k % 4 === 3, // now and then one comes back up
        t0 = T0 + k * every;
      for (const l of lanes)
        if (l !== gap && l !== gap + 1)
          L.push({ x: B.x + l * w, z0: B.z + (south ? 1 : -1) * long(l * w), t: t0 + 2 * b, d: south ? -1 : 1, len: 2 * long(l * w) });
      at(t0, () => {
        for (const l of lanes)
          if (l !== gap && l !== gap + 1)
            mark('line', B.x + l * w, B.z + (south ? 1 : -1) * long(l * w), {
              len: 2 * long(l * w),
              w: NOTE_WIDTH,
              attack: 'stave',
              yaw: south ? PI : 0,
              dur: 2 * b,
              a: 0.55,
            });
        M.beat = 1.5;
        if (k % 2 === 0) sfx('warn', 2 * b * c.q);
      });
      at(t0 + 2 * b, () => {
        M.beat = 1.6;
        sfx('chorus_hit', 0.55);
        sfx('boom', 0.3);
      });
    }
    at(0, () => notes(g, e, L, v, dm * 0.85, q));
    end(T0 + (rows - 1) * every + 2 * b + (B.r * 2) / v - 0.8, 1.3);
  },

  // the flock is a serpent and she is its face. The path is drawn one stroke ahead of her
  serpent(g, e, c) {
    const { at, end, pose, mark, p, B, dm, two, b } = c,
      M = e.m,
      legs = two ? 6 : 4,
      W = 2.5,
      path = new Float32Array(3000),
      F = { form: 'serpent', path, n: 0 };
    e.fix = true;
    pose('hush');
    sfx('choir');
    // behind her at first, coiled upwards
    for (let i = 0; i <= 60; i++) {
      const l = (60 - i) * STEP;
      path.set([e.x - sin(l * 0.6) * 2.2, 2.2 + l * 0.22, e.z - 1.2 - cos(l * 0.6) * 1.6], i * 3);
    }
    F.n = 60;
    M.flock.form([F], { k: 150, wob: 0.5, spread: 0.5 });
    const T0 = 0.6 * b,
      P = [[e.x, e.z]];
    let hx = e.x,
      hz = e.z,
      done = -1;
    const lay = (x, y, z) => {
      // drop points along the way she has come
      let o = F.n * 3,
        d = hypot(x - path[o], y - path[o + 1], z - path[o + 2]);
      while (d >= STEP && F.n < 990) {
        const k = STEP / d;
        path.set([lerp(path[o], x, k), lerp(path[o + 1], y, k), lerp(path[o + 2], z, k)], o + 3);
        F.n++;
        o += 3;
        d = hypot(x - path[o], y - path[o + 1], z - path[o + 2]);
      }
    };
    for (let k = 0; k < legs; k++)
      at(T0 + k * b, () => {
        const [x, z] = P[k];
        let a = atan2(p.x - x, p.z - z),
          len = clamp(hypot(p.x - x, p.z - z) + 3.6, 7, 13);
        // stay on the floor
        while (len > 4 && hypot(x + sin(a) * len - B.x, z + cos(a) * len - B.z) > B.r - 1.6) len -= 0.4;
        if (len < 5) {
          a = atan2(B.x - x, B.z - z) + rand(-0.4, 0.4);
          len = 9;
        }
        P.push([x + sin(a) * len, z + cos(a) * len]);
        const lane = markedLane(mark, x, z, { len, w: W, yaw: a, dur: 2 * b, a: 0.9, attack: 'serpent' });
        sfx('warn', 2 * b * c.q);
        at(2 * b, () => {
          M.flock.hot = 1;
          M.beat = 1.5;
          sfx('heavy');
          g.shake(0.3);
          e.face = a;
          during(g, c, b * 0.82, (t) => {
            const u = t / (b * 0.82),
              nx = lerp(x, P[k + 1][0], u),
              nz = lerp(z, P[k + 1][1], u),
              y = 1.15 + 0.9 * sin(u * PI);
            // the whole sweep since the last frame
            const dx = nx - hx,
              dz = nz - hz,
              l2 = dx * dx + dz * dz || 1,
              s = clamp(((p.x - hx) * dx + (p.z - hz) * dz) / l2, 0, 1);
            if (done < k && g.hero.lift < 1 && lane(p.x, p.z) && hypot(p.x - hx - dx * s, p.z - hz - dz * s) < W / 2) {
              done = k;
              g.bossHit(dm * 1.1, { x: hx, z: hz }, 'serpent');
            }
            hx = e.x = nx;
            hz = e.z = nz;
            lay(nx, y, nz);
            // she comes behind her faces, laid flat, and drags the rest of them after her
            const sn = sin(a),
              cs = cos(a);
            M.dive = { yaw: a };
            [[0, 0.6, 0.45], [-1.25, -0.35, 0.15], [1.25, -0.35, 0.15]].forEach(([side, on, up], i) => (M.station[i] = { x: nx + side * cs + on * sn, y: y + up, z: nz - side * sn + on * cs, pitch: -0.35, yaw: a, roll: side * -0.2 + 0.2 * sin(u * 6 + i), jaw: i ? 0.7 : 1, k: 30, s: 1.15 })); // prettier-ignore
          });
        });
      });
    at(T0 + (legs + 2) * b, () => (M.flock.hot = 0));
    end(T0 + (legs + 2) * b, 1.4);
  },

  // a wall of them, with a door
  wall(g, e, c) {
    const { at, end, pose, mark, p, B, dm, two, b } = c,
      M = e.m,
      half = 1.75,
      v = two ? 8.2 : 9,
      R = B.r - 0.2,
      Z0 = R - 1.6,
      n = 2,
      T0 = 0.5 * b,
      travel = (Z0 * 2) / v,
      // one after the other at first. Later the second is already on its way
      every = two ? 2 * b + 0.6 : 2 * b + travel * 0.72;
    e.fix = true;
    glide(g, e, c, B.x, B.z, 1);
    pose('hush');
    sfx('choir');
    const parts = [1, -1].map((s) => ({ form: 'wall', bx: B.x, bz: B.z, R, z: B.z - s * Z0, hole: B.x, half }));
    M.flock.form(two ? parts : [parts[0]], { k: 110, wob: 0.5, spread: 0.6, face: 0, lead: 1 });
    let hole = clamp(p.x - B.x, -6, 6);
    for (let k = 0; k < n; k++) {
      const F = parts[k],
        s = k ? -1 : 1;
      at(T0 + k * every, () => {
        let to = hole + pick([-1, 1]) * rand(3.2, 4.6);
        if (abs(to) > 7) to = hole - (to - hole);
        hole = to;
        F.hole = B.x + hole;
        F.z = B.z - s * Z0;
        if (!two && k) M.flock.form([F], { k: 110, wob: 0.5, spread: 0.45, face: 0, lead: 1 });
        const l = sqrt(B.r * B.r - hole * hole);
        mark('circle', B.x, B.z, { r: B.r, dur: 2 * b, a: 0.6, attack: 'wall' });
        mark('line', F.hole, B.z - s * l, { len: 2 * l, w: half * 2, yaw: s > 0 ? 0 : PI, dur: 2 * b + travel, c: GAP, solid: 1, a: 0.62 });
        sfx('warn', 2 * b * c.q);
        // a red foot under each half of it
        for (const side of [-1, 1]) {
          const o = { len: 1, w: 1, yaw: (side * PI) / 2, dur: (2 * b + travel) * c.q, solid: 1, track: (m) => {
            m.position.set(F.hole + side * half, 0.07, F.z);
            o.len = max(0.01, sqrt(max(0, R * R - (F.z - B.z) ** 2)) - side * (F.hole - B.x) - half);
          } }; // prettier-ignore
          e.marks.push(g.fx.decal('line', 0, 0, o));
        }
        at(2 * b, () => {
          M.flock.hot = 1;
          M.beat = 1.6;
          M.name = 'sing';
          sfx('boom', 0.7);
          sfx('chorus_hit');
          g.shake(0.35);
          let done = false;
          during(g, c, travel, (t) => {
            const z = B.z - s * Z0 + s * v * t;
            F.z = z;
            if (!done && abs(p.z - z) < 0.55 && abs(p.x - F.hole) > half + 0.05 && g.hero.lift < 1) {
              done = true;
              g.bossHit(dm * 1.15, { x: p.x, z: z - s }, 'wall');
            }
          });
        });
      });
    }
    const T1 = T0 + (n - 1) * every + 2 * b + travel;
    at(T1, () => (M.flock.hot = 0));
    end(T1, 1.35);
  },

  // she lies down with her mouth to the sky and breathes in
  maw(g, e, c) {
    const { at, end, pose, mark, home, p, B, dm, two, b } = c,
      M = e.m,
      R = 3.7,
      bites = two ? 4 : 3,
      T0 = 2 * b,
      every = 3 * b,
      F = { form: 'maw', x: B.x, y: 0, z: B.z, lip: 5.2, rate: 5, to: { lip: R } };
    e.fix = true;
    home(1);
    pose('hush');
    sfx('choir');
    g.ui.say(two ? 'Breathe in. Breathe in. Breathe IN.' : 'And everybody breathe in…');
    at(b * 0.5, () => {
      pose('drain');
      M.flock.form([F], { k: 60, wob: 0.8, spread: 0.7, size: 0.8 });
    });
    const T1 = T0 + bites * every;
    // the pull: always a little less than a walk, more between the bites
    at(T0 - b, () =>
      during(g, c, T1 - T0 + b, (t, s) => {
        const dx = B.x - p.x,
          dz = B.z - p.z,
          l = hypot(dx, dz) || 1;
        if (p.act?.id !== 'dodge' && !leaping(p) && l > 1.5) {
          const v = min(1, t * 1.5) * (two ? 3.4 : 2.9) * s;
          p.x += (dx / l) * v - (dz / l) * v * 0.35;
          p.z += (dz / l) * v + (dx / l) * v * 0.35;
        }
        if (Math.random() < s * 40) {
          const a = rand(TAU),
            r = rand(5, 14);
          g.fx.mote(B.x + sin(a) * r, 0.3, B.z + cos(a) * r, { vx: -sin(a) * 9, vz: -cos(a) * 9, c: 0xffe6d8, s: 0.35, l: 0.6, drag: 0.4 });
        }
      }),
    );
    for (let k = 0; k < bites; k++) {
      const t0 = T0 + k * every;
      // Hold for a third beat on the final, lethal breath. Its bolts
      // keep their own identity, including while another bite is marked.
      const last = k === bites - 1, lead = (last ? 3 : 2) * b;
      const attack = last ? 'lastBite' : 'bite';
      at(t0, () => {
        mark('circle', B.x, B.z, { r: R, dur: lead, attack });
        g.bossHum(e, 'court', lead * c.q);
        F.to = { lip: R + 0.3 };
        F.rate = 6;
      });
      at(t0 + lead - 0.12, () => {
        M.flock.hot = 1;
        M.flock.k = 300;
        F.to = { lip: 0.9 };
        F.rate = 26;
      });
      at(t0 + lead, () => {
        M.face[0].jaw = 0;
        thump(g, B.x, B.z, R, 0.65);
        sfx('chorus_hit');
        g.blow(e, (x, z) => hypot(x - B.x, z - B.z) < R, dm * 1.35, 'boss', attack);
        if (!c.live()) return;
        // what she breathes back out
        const m = two ? 14 : 10,
          a = rand(TAU);
        for (let j = 0; j < m; j++)
          g.shoot(B.x + sin(a + (j / m) * TAU) * 3, B.z + cos(a + (j / m) * TAU) * 3, a + (j / m) * TAU, 5.4, dm * 0.5, 0.34,
            { curl: 0.35, telegraph: 'boss', move: 'exhale' });
        sfx('bolt');
      });
      at(t0 + lead + 0.25, () => {
        M.flock.hot = 0;
        M.flock.k = 70;
        F.to = { lip: R + 0.6 };
        F.rate = 5;
      });
    }
    end(T1 + b - 0.3, 1.5);
  },

  // the same line of music from three places, one voice after another
  canon(g, e, c) {
    const { at, end, pose, mark, p, B, dm, b } = c,
      M = e.m,
      w = 2.5,
      n = 9,
      T0 = 2 * b,
      S = [[0, -8.6], [-5.6, -6.6], [5.6, -6.6]]; // prettier-ignore
    e.fix = true;
    e.face = 0;
    pose('hush');
    sfx('choir');
    if (!e.canon) g.ui.say('From the top. One after another, please.');
    e.canon = 1;
    glide(g, e, c, B.x, B.z - 8.6, 1.1);
    const F = S.map(([x, z], i) => ({ form: 'voice', i, x: B.x + x, y: 0, z: B.z + z, yaw: 0, fire: 0, len: 20 })),
      stand = (i, o) => (M.station[i] = { x: B.x + S[i][0], y: i ? 3 : 5.1, z: B.z + S[i][1], pitch: -0.4, yaw: F[i].yaw, jaw: 0, k: 6, s: i ? BIG : 1, ...o });
    M.flock.form(F, { k: 70, wob: 0.6, spread: 0.6 });
    S.forEach((_, i) => stand(i));
    for (let k = 0; k < n; k++) {
      const i = k % 3,
        f = F[i];
      at(T0 + k * b, () => {
        const turn = [0, 0.2, -0.2][(k / 3) | 0] * (i === 1 ? -1 : 1),
          x = p.x + g.in.mx * 1.2,
          z = p.z + g.in.my * 1.2,
          a = atan2(x - f.x, z - f.z) + turn,
          // out to the edge of the floor and no further
          dx = f.x - B.x,
          dz = f.z - B.z,
          pr = dx * sin(a) + dz * cos(a),
          len = -pr + sqrt(max(0, pr * pr - (dx * dx + dz * dz) + B.r * B.r));
        f.yaw = a;
        f.len = len;
        stand(i, { yaw: a, jaw: 0.35 });
        const beam = markedLane(mark, f.x, f.z, { len, w, yaw: a, dur: 2 * b, attack: 'canon' });
        if (k % 2 === 0) sfx('warn', 2 * b * c.q);
        at(2 * b - 0.1, () => {
          f.fire = 1;
          M.flock.k = 260;
        });
        at(2 * b, () => {
          stand(i, { yaw: a, jaw: 1.2, pitch: -0.25 });
          M.face[i].jaw = 1.3;
          const core = new T.Mesh(
            new T.BoxGeometry(1, 1, 1).translate(0, 0, 0.5),
            new T.MeshBasicMaterial({ color: new T.Color(VOICES[i]).multiplyScalar(1.7) }),
          );
          e.marks.push(
            g.fx.add(core, 0.3, (u) => {
              core.position.set(f.x, 1.1, f.z);
              core.rotation.y = a;
              core.scale.set(0.75 * (1 - u * u), 0.6 * (1 - u * u), len);
            }),
          );
          g.fx.ring(f.x, f.z, 3, VOICES[i], 0.4);
          sfx('boom', 0.6);
          sfx('chorus_hit', 0.7);
          g.shake(0.3);
          g.blow(e, beam, dm, 'boss', 'canon');
        });
        at(2 * b + 0.32, () => (f.fire = 0));
      });
    }
    const T1 = T0 + (n + 1) * b + 0.4;
    // out of breath, they drop where they can be reached
    at(T1 - 0.2, () => glide(g, e, c, B.x, B.z - 5, 0.6));
    end(T1 + 0.3, 1.4);
  },
};

// the notes themselves: turned porcelain rollers with a stem and a flag, as wide as the lane they come down
const NOTE_WIDTH = 2.84;
let noteGeos;
const O = new T.Object3D();
function notes(g, e, L, v, dmg, q) {
  if (!noteGeos) {
    const body = new Geo(),
      hot = new Geo();
    body
      .add(cyl(0.62, 0.62, 1.5, 12), [0xffe3d8, 0xffffff], { r: [0, 0, PI / 2] })
      .add(cyl(0.3, 0.6, 0.42, 12), 0xf2b24a, { p: [0.95, 0, 0], r: [0, 0, -PI / 2] })
      .add(cyl(0.6, 0.3, 0.42, 12), 0xf2b24a, { p: [-0.95, 0, 0], r: [0, 0, -PI / 2] });
    for (let i = 0; i < 6; i++)
      body.add(cyl(0.09, 0.09, 1.46, 4), 0xd8344a, { p: [0, sin((i * PI) / 3) * 0.61, cos((i * PI) / 3) * 0.61], r: [0, 0, PI / 2] });
    hot.add(new T.RingGeometry(0.8, 1.25, 20).rotateX(-PI / 2), 0xffffff, { s: [1.05, 1, 0.8] });
    noteGeos = [body.build(), hot.build()];
    for (const o of noteGeos) o.userData.keep = 1;
  }
  const p = g.p,
    B = e.B,
    A = new T.InstancedMesh(noteGeos[0], pbr({}, 'metal'), L.length),
    H = new T.InstancedMesh(noteGeos[1], new T.MeshBasicMaterial({ color: DANGER, transparent: true, opacity: 0.85, depthWrite: false }), L.length),
    dur = max(...L.map((n) => n.t + n.len / v));
  A.add(H);
  A.castShadow = true;
  A.frustumCulled = H.frustumCulled = false;
  const it = g.fx.add(A, dur * q, (k) => {
    const t = k * dur;
    let c = 0;
    for (const n of L) {
      const s = t - n.t;
      if (s <= -0.5 || n.gone || s > n.len / v) continue;
      const z = n.z0 + n.d * v * max(0, s),
        m = clamp((s + 0.5) * 3, 0, 1) * clamp((n.len / v - s) * 8, 0, 1);
      O.position.set(n.x, 0.64 * m + (s < 0 ? 0.4 * sin((s + 0.5) * TAU) : 0), z);
      O.rotation.set((n.d * v * max(0, s)) / 0.62, 0, 0);
      O.scale.setScalar(max(0.001, m));
      O.updateMatrix();
      A.setMatrixAt(c, O.matrix);
      O.position.y = 0.08;
      O.rotation.x = 0;
      O.updateMatrix();
      H.setMatrixAt(c++, O.matrix);
      if (s > 0 && abs(p.z - z) < 0.85 && abs(p.x - n.x) < NOTE_WIDTH / 2 && g.hero.lift < 1 && !p.dead && g.bossHit(dmg, { x: n.x, z: z - n.d }, 'stave')) {
        n.gone = true;
        g.fx.shards(n.x, 0.6, z, 8, [0xffffff, 0xd8344a, 0xf2b24a], 6);
      }
    }
    A.count = H.count = c;
    A.instanceMatrix.needsUpdate = H.instanceMatrix.needsUpdate = true;
  });
  e.marks.push(it);
  return B && it;
}

/* ---------- harmony comes apart ---------- */
function divide(g, e) {
  const M = e.m,
    F = M.flock;
  hush(g, e);
  Object.assign(e, { phase: 2, phaseFloor: 0, immune: true, fix: true, next: 0.4, i: 0, vuln: 0, clock: 0 });
  g.bolts = [];
  e.face = 0;
  const q = g.cam.aspect < 1 ? 1.35 : 1,
    at = (t, f) => g.after(t, () => g.boss === e && !e.dead && f());
  g.film(
    4.3,
    (k) => {
      const u = smooth((k - 0.34) / 0.5);
      return [e.x + lerp(1.5, -1.2, k) * q, lerp(4.8, 3.2, u), e.z + lerp(7.5, 14.5, u) * q, e.x, lerp(4.7, 3.9, u), e.z];
    },
    0.3,
    0.7,
  );
  g.cine.lock = true;
  M.pose('clutch');
  F.form([{ form: 'crown', x: e.x, y: 0.4, z: e.z, s: 3.6, to: { s: 2.9 }, rate: 2 }], { k: 40 });
  g.ui.say('One of us is flat.');
  sfx('shatter');
  g.shake(0.5);
  g.freeze = 0.12;
  for (let k = 0; k < 4; k++)
    at(0.35 + k * 0.26, () => {
      M.crack = 0.2 + k * 0.1;
      M.face[k % 3].jx += k % 2 ? 0.3 : -0.3;
      g.fx.shards(e.x, 4.9, e.z + 1, 5, [0xffffff, 0xffe9e0], 3);
      g.shake(0.25);
      sfx('hit', 0.6);
    });
  at(1.5, () => {
    // three voices, three flocks
    setMood(2, { phase: 2 });
    M.open = 1;
    M.crack = 0.75;
    M.apart = 0.55;
    M.pose('apart');
    F.paint(true);
    F.form([0, 1, 2].map((i) => ({ form: 'voice', i, x: 0, y: 0, z: 0, yaw: 0, fire: 0, len: 1 })), { k: 50, wob: 1.4, spread: 0.2 }); // prettier-ignore
    F.push(e.x, 2.5, e.z, 8, 26);
    g.ui.say('WHICH ONE OF US IS FLAT?');
    sfx('shatter');
    sfx('big');
    g.freeze = 0.14;
    g.shake(1.1);
    g.post.kick = 1;
    g.post.wash = 0.35;
    g.post.wave(e.x, 3, e.z, 2.4, g.cam);
    g.fx.shards(e.x, 4.9, e.z, 40, [0xffffff, 0xffd98a, 0xffe9e0], 9);
    [0, 1, 2].forEach((i) => at(i * 0.22, () => {
      g.fx.ring(e.x, e.z, 7 + i * 3, VOICES[i], 0.8);
      M.face[i].jaw = 1.3;
    })); // prettier-ignore
    g.fx.crack(e.x, e.z, 4.5, 30);
  });
  at(3.3, () => {
    e.immune = e.fix = false;
    M.pose('rest');
  });
}

/* ---------- the end of the song ---------- */
function die(g, e) {
  if (e.limb) {
    // not her: a part of the flock, cut through (or swept away with her)
    g.foes = g.foes.filter((f) => f !== e);
    if (e.hp <= 0 && g.boss) e.limb(e);
    return;
  }
  const M = e.m,
    F = M.flock;
  dropLimbs(g, e);
  g.bossFell(e);
  g.slow = 0.55;
  g.freeze = 0.22;
  g.post.kick = 1;
  g.post.wash = 0.4;
  g.buzz(120);
  setMood(0);
  sfx('big');
  sfx('shatter');
  const END = 4.1, // on the slowed clock: about seven and a half seconds
    q = g.cam.aspect < 1 ? 1.35 : 1,
    s = 0.35;
  g.film(
    8.2,
    (k) => {
      // from all of her, down to all that is left
      const u = smooth((k - 0.3) / 0.32),
        r = lerp(12, 3.4, u) * q,
        a = s - k * 0.5,
        out = smooth((k - 0.88) / 0.12) * 4;
      return [e.x + sin(a) * (r + out), lerp(4.4, 2.3, u) + out * 0.7, e.z + cos(a) * (r + out), e.x, lerp(3.7, 0.9, u), e.z];
    },
    0.3,
    0.9,
  );
  g.cine.lock = true;
  g.shake(1.1);
  M.station.fill(null);
  M.open = 1;
  M.crack = 1;
  M.apart = max(M.apart, 0.3);
  M.name = 'clutch';
  M.aim = 0;
  e.kx = e.kz = e.sqv = 0;
  // the flock forgets how to fly
  F.keep = true;
  F.clear = { x: e.x, z: e.z };
  F.hot = 0;
  F.push(e.x, 2, e.z, 9, 16);
  for (let i = 0; i < N; i++) if (!F.st[i]) g.after(0.15 + F.b[i] * 1.3, () => F.st[i] || F.drop(i, 5));
  let t = 0;
  g.tasks.push((dt) => {
    if (t >= END) return false;
    t += dt;
    M.root.position.set(e.x, 0, e.z);
    M.root.rotation.set(0, 0, 0);
    M.root.scale.setScalar(1);
    M.mat.userData.u.uFlash.value = 0;
    M.update(g.time + e.ph, dt, 0);
    return true;
  });
  const crash = (i) => {
    const Q = M.face[i];
    M.gone[i] = 1;
    g.fx.shards(Q.x, max(0.8, Q.y), Q.z, 26, [0xffffff, VOICES[i], 0xffd98a], 7);
    g.fx.ring(Q.x, Q.z, 3, VOICES[i], 0.4);
    g.fx.dust(Q.x, Q.z, 8, 1.6);
    g.shake(0.5);
    sfx('shatter');
    sfx('hit', 0.8);
  };
  // one voice stops, then another
  for (const [i, k] of [
    [1, 0.35],
    [2, 0.8],
  ]) {
    g.after(k, () => {
      const Q = M.face[i];
      M.station[i] = { x: Q.x, y: 0.5, z: Q.z + 0.4, pitch: 0.6, yaw: Q.yaw, roll: 1.2, jaw: 0, k: 9 };
    });
    g.after(k + 0.3, () => crash(i));
  }
  // her body goes down under the last of them
  g.after(1.0, () => (M.name = 'spent'));
  g.after(1.25, () => {
    const Q = M.face[0];
    M.station[0] = { x: e.x, y: 2.1, z: e.z, pitch: -0.25, yaw: 0, roll: 0, jaw: 1.2, k: 9 };
    Q.jaw = 1.2;
    sfx('choir');
  });
  g.after(1.75, () => {
    g.freeze = 0.1;
    g.fx.shatter('boss:choir', M.root, 0, 0, 1.25);
    M.hideMasks();
    M.gone = [1, 1, 1];
    M.showKid();
    g.fx.sparks(e.x, 2, e.z, 40, [0xffc45a, 0xfff0c0, 0x9fe6cd], 18);
    g.post.wave(e.x, 2, e.z, 1.8, g.cam);
    g.post.wash = 0.4;
    g.shake(0.8);
    sfx('shatter');
    sfx('big');
  });
  // behind all of it, one of them, still singing
  for (let k = 0; k < 3; k++) g.after(2.15 + k * 0.32, () => {
    g.fx.ring(e.x, e.z, 1.6 + k * 0.7, 0x9fe6cd, 0.5);
    sfx('ready');
  }); // prettier-ignore
  g.after(2.75, () => g.ui.say('…Was I in tune?'));
  g.after(3.3, () => {
    let k = 0;
    g.tasks.push((dt) => {
      if (M.kid) M.kid.bow = smooth((k += dt * 2.2));
      return k < 1;
    });
  });
  g.after(END, () => {
    g.slow = 1;
    g.fx.burst(e.x, 1, e.z, 26, [0x9fe6cd, 0xffffff, 0x2a0f66], 5);
    g.fx.beam(e.x, e.z, 1.6, 0x6b2468, 1.2, 22);
    g.fx.ring(e.x, e.z, 12, 0x6b2468, 1);
    g.fx.shards(e.x, 1, e.z, 14, [0xffffff, 0x9fe6cd], 5);
    g.post.wave(e.x, 1, e.z, 1.6, g.cam);
    g.shake(0.5);
    g.bossSpoils(e);
  });
}

export const choir = {
  name: 'Evensong, the Voice of All',
  title: 'the Voice of All',
  hp: 9400,
  spd: 3,
  r: 1.7,
  dmg: 45,
  xp: 280,
  model: choirModel,
  start,
  think,
  die,
};
