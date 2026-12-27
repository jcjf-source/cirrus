// What those who wait in the Painted Orchards have in common (js/boss_widow.js, js/boss_pippin.js, js/trellis.js): what they are made of, their bones,
// arms that find their own way to a place, and threads. Sculpted by tools/orchard.mjs. How a fight tells them what to act is in js/shelfcues.js.
import { T, angDiff, clamp, damp, pbr } from './gfx.js';
import { standIn } from './standin.js';
import { sheet } from './painted.js';
import { STUFF, rigOf } from './orchardrig.js';

export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const { sin, cos, max, min, abs, sqrt } = Math;
const skinOf = (who) => `art/boss/${rigOf(who).sheet ?? who}.webp`;
export const painted = (who) => sheet(skinOf(who));

// The attribute `paint`: a place on the sheet, how much it says (0 nothing; a third, what faces us is painted there; two thirds, and what faces
// away as well; 1, everything), and what stuff it is (js/orchardrig.js). What is not painted is cut from the yard, from three sides at once
export function dress(mat, who) {
  const rig = rigOf(who),
    all = STUFF(who).map((n) => rig.stuff[n]),
    n = all.length,
    { size } = rig.maps,
    lift = (rig.lift ?? 0).toFixed(2), // how much of itself it shows where no light falls
    base = mat.onBeforeCompile,
    u = mat.userData.u;
  u.uRim.value.multiplyScalar(0.4); // most of it is black
  Object.assign(u, {
    uArt: { value: sheet.now(skinOf(who)) },
    uTile: { value: all.map((s) => new T.Vector4(...rig.maps[s.tile].slice(0, 4).map((v) => v / size))) },
    uShine: { value: all.map((s) => new T.Vector4(s.metal, s.rough, s.cut, s.hot)) },
    uYard: { value: all.map((s) => new T.Vector2(1 / s.yard, s.dim)) },
    uHeat: { value: 1 }, // the light in whatever has any
    uGone: { value: 0 }, // 1, and there is no light left in any of it
  });
  mat.onBeforeCompile = (s) => {
    base(s);
    s.vertexShader =
      `attribute vec4 paint; uniform vec4 uTile[${n}], uShine[${n}]; uniform vec2 uYard[${n}]; varying vec4 vTile, vShine; varying vec3 vPaint, vB, vBn; varying float vDim;\n` +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n{ int c=int(paint.w*15.+.5); vTile=uTile[c]; vShine=uShine[c]; vPaint=paint.xyz; vB=position*uYard[c].x; vDim=uYard[c].y; vBn=normal; }');
    s.fragmentShader =
      `varying vec4 vTile, vShine; varying vec3 vPaint, vB, vBn; varying float vDim; uniform sampler2D uArt; uniform float uHeat, uGone;
      vec3 yard(vec2 q){ vec2 f=clamp(fract(q),.006,.994); return textureGrad(uArt,vTile.xy+f*vTile.zw,dFdx(q)*vTile.zw,dFdy(q)*vTile.zw).rgb; }\n` +
      s.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          `float gilt=0., dull=0.; vec3 skin;
          { vec4 A=texture2D(uArt,vPaint.xy); if(vPaint.z>.9){ if(vShine.z>.5&&A.a<.5) discard; skin=A.rgb; }
            else { vec3 n=normalize(vBn), w=pow(abs(n),vec3(4.)); w/=w.x+w.y+w.z; vec3 q=vec3(vB.x,-vB.y,vB.z);
              skin=yard(q.xy)*w.z+yard(q.zy+.37)*w.x+yard(q.xz+.61)*w.y;
              if(vPaint.z>.08) skin=mix(skin,A.rgb,vPaint.z>.5?smoothstep(.4,.68,abs(n.z)):smoothstep(.12,.45,n.z)*smoothstep(.08,.33,vPaint.z)); }
            skin*=vDim;
            float high=dot(skin,vec3(.3,.59,.11)), warm=(skin.r-skin.b)/max(skin.r,.001);
            gilt=smoothstep(.55,.76,warm)*smoothstep(.05,.16,high);
            dull=max(vShine.y,1.-smoothstep(.02,.13,high)); diffuseColor.rgb=skin; }
          #include <roughnessmap_fragment>`,
        )
        .replace(
          '#include <lights_physical_fragment>',
          `diffuseColor.rgb=skin*mix(1.28,1.6,max(gilt,vShine.x)); metalnessFactor=max(mix(.06,.66,gilt)*(1.-dull),vShine.x); roughnessFactor=mix(mix(.4,.36,gilt),.84,dull)+.1*gP; if(vShine.x>.01) roughnessFactor=vShine.y+.08*gP;
          #include <lights_physical_fragment>`,
        )
        .replace('#include <opaque_fragment>', `outgoingLight+=skin*(skin*.28+${lift})*(1.-vShine.x); outgoingLight*=1.-.7*uGone; outgoingLight+=skin*vShine.w*uHeat*3.;\n#include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'orchard' + n + '_' + lift;
  return u;
}

// their bones, hung from one another, and their shape on them. rest: how each stood when it was painted; at: where
export function skeleton(M, who, geo) {
  const rig = rigOf(who),
    J = {},
    m4 = new T.Matrix4(),
    all = Object.keys(rig.BONES).map((n, i) => {
      const f = rig.FRAMES[i],
        b = (J[n] = new T.Bone()),
        w = m4.makeBasis(V(...f.x), V(...f.y), V(...f.z)).setPosition(...f.o).clone(),
        up = rig.up[n];
      b.name = n;
      b.inv = w.clone().invert();
      (up ? J[up] : M.body).add(b);
      if (up) w.premultiply(J[up].inv);
      w.decompose(b.position, b.quaternion, b.scale);
      b.rest = b.quaternion.clone();
      b.at = b.position.clone();
      b.long = f.l;
      return b;
    }),
    mesh = new T.SkinnedMesh(geo, M.mat),
    sk = new T.Skeleton(all, all.map((b) => b.inv));
  mesh.bind(sk, new T.Matrix4());
  mesh.boundingSphere = new T.Sphere(V(0, 1.4, 0), 9);
  M.body.add(mesh);
  standIn(mesh);
  const drop = M.drop;
  M.drop = () => (drop?.(), sk.dispose());
  return J;
}
const q = new T.Quaternion(), q2 = new T.Quaternion(), e = new T.Euler();
// turns a bone from where it was painted
export const turn = (b, x, y = 0, z = 0) => b.quaternion.copy(b.rest).multiply(q.setFromEuler(e.set(x, y, z, 'YXZ')));

// Two bones from a shoulder to `to`, both in the space of what the shoulder hangs from, the elbow towards pole. Neither twists more than it must
const D = V(), E = V(), P = V(), Y = V(), F = V();
export function reach(a, b, to, pole) {
  const la = a.long, lb = b.long;
  D.subVectors(to, a.position);
  const l = clamp(D.length(), abs(la - lb) + 0.02, (la + lb) * 0.998);
  D.normalize();
  const x = (la * la - lb * lb + l * l) / (2 * l), h = sqrt(max(0, la * la - x * x));
  P.copy(pole).addScaledVector(D, -pole.dot(D)).normalize();
  E.copy(D).multiplyScalar(x).addScaledVector(P, h); // the elbow, from the shoulder
  F.copy(D).multiplyScalar(l).sub(E).normalize();
  Y.set(0, 1, 0).applyQuaternion(a.rest);
  a.quaternion.setFromUnitVectors(Y, E.normalize()).multiply(a.rest);
  // and below it, as it was painted, turned as little as will do
  q.copy(a.quaternion).multiply(b.rest);
  Y.set(0, 1, 0).applyQuaternion(q);
  q2.setFromUnitVectors(Y, F).multiply(q);
  b.quaternion.copy(a.quaternion).invert().multiply(q2);
}

// how it is carried about: how fast it goes, forward and to its side, and when a blow is let go by M.atk
export class Feel {
  constructor(M) {
    Object.assign(this, { M, x: 0, y: 0, z: 0, yaw: 0, fore: 0, side: 0, rise: 0, turn: 0, since: 9, was: 0, hot: false, on: false, wind: 0, hit: 0 });
  }
  update(dt) {
    const { root, atk: a } = this.M, yaw = root.rotation.y, k = root.scale.y || 1;
    if (dt > 1e-4) {
      const vx = (root.position.x - this.x) / dt / k, vz = (root.position.z - this.z) / dt / k, vy = (root.position.y - this.y) / dt / k,
        ok = this.on && vx * vx + vz * vz + vy * vy < 900;
      this.fore = damp(this.fore, ok ? vx * sin(yaw) + vz * cos(yaw) : 0, 9, dt);
      this.side = damp(this.side, ok ? vx * cos(yaw) - vz * sin(yaw) : 0, 9, dt);
      this.rise = damp(this.rise, ok ? vy : 0, 9, dt);
      this.turn = damp(this.turn, ok ? clamp(angDiff(this.yaw, yaw) / dt, -8, 8) : 0, 9, dt);
      this.on = true;
    }
    this.x = root.position.x;
    this.y = root.position.y;
    this.z = root.position.z;
    this.yaw = yaw;
    if (a > 0.9 || (a > 0 && a < this.was && this.was > 0.82)) {
      if (!this.hot) this.since = 0;
      this.hot = true;
    } else this.since += dt;
    if (a < 0.3) this.hot = false;
    this.was = a;
    const go = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    this.wind = this.since < 0.5 ? 0 : go(0, 0.7, a); // drawn back, 0 to 1
    this.hit = this.since < 0.6 ? (1 - go(0.25, 0.6, this.since)) * go(0, 0.09, this.since) : 0; // let go
  }
}

// Cloth that hangs from a bone: a row of bones, each hung from the last, that falls, swings and lies down on the floor by itself, and would
// rather be the shape it was painted in. end: where the last of them ends, in the space of the model. by: the bone it keeps its shape by, if that is not
// the one it hangs from
const QP = new T.Quaternion(), QW = new T.Quaternion(), QL = new T.Quaternion(), PM = new T.Vector3(), A = V(), B = V();
export class Hung {
  constructor(J, names, end, by) {
    this.b = names.map((n) => J[n]);
    this.up = this.b[0].parent;
    const I = this.up.inv ?? new T.Matrix4(), at = (m) => V().setFromMatrixPosition(m).applyMatrix4(I);
    this.r = [...this.b.map((b) => at(b.inv.clone().invert())), end.clone().applyMatrix4(I)]; // where each stood
    this.by = by;
    this.f = by && this.r.map((p) => p.clone().applyMatrix4(this.up.inv.clone().invert()).applyMatrix4(by.inv));
    this.q = this.b.map((b) => new T.Quaternion().setFromRotationMatrix(I.clone().multiply(b.inv.clone().invert()))); // and which way it was turned
    this.l = this.r.slice(1).map((p, i) => p.distanceTo(this.r[i]));
    this.x = this.r.map((p) => p.clone());
    this.o = this.r.map((p) => p.clone());
    this.on = false;
  }
  // stiff(i): how much it wants its shape back; shape(i, v): where it should be, if not where it was painted; keep(p): moves a place out of her body
  step(dt, k, floor, stiff, shape, keep) {
    const { x, o, r, l } = this, n = r.length;
    this.up.updateWorldMatrix(true, false);
    this.by?.updateWorldMatrix(true, false);
    const m = this.up.matrixWorld, want = (i) => { const g = i && this.f; A.copy((g || r)[i]); shape?.(i, A); return A.applyMatrix4(g ? this.by.matrixWorld : m); };
    want(0);
    if (!this.on || A.distanceToSquared(x[0]) > (2 * k) ** 2) { // it was not there a moment ago
      for (let i = 0; i < n; i++) (x[i].copy(want(i)), o[i].copy(x[i]));
      this.on = true;
    }
    const N = max(1, Math.ceil(dt / 0.012)), h = min(dt, 0.05) / N;
    B.copy(x[0]);
    for (let s = 1; s <= N && h > 0; s++) {
      x[0].copy(B).lerp(want(0), s / N);
      const drag = Math.exp(-1.7 * h);
      for (let i = 1; i < n; i++) {
        const p = x[i], q = o[i], vx = (p.x - q.x) * drag, vy = (p.y - q.y) * Math.exp(-(p.y < q.y ? 2.4 : 1.2) * h), vz = (p.z - q.z) * drag;
        q.copy(p);
        p.x += vx;
        p.y += vy - 7.5 * k * h * h;
        p.z += vz;
        p.lerp(want(i), 1 - Math.exp(-stiff(i) * h));
        keep?.(p);
      }
      for (let i = 1; i < n; i++) {
        A.subVectors(x[i], x[i - 1]);
        x[i].copy(x[i - 1]).addScaledVector(A, (l[i - 1] * k) / (A.length() || 1));
        if (x[i].y < floor) {
          // it lies on the floor, as far out as it is long
          const y = min(l[i - 1] * k * 0.999, max(0, x[i - 1].y - floor)), w = sqrt((l[i - 1] * k) ** 2 - y * y), f = Math.hypot(A.x, A.z) || 1;
          x[i].set(x[i - 1].x + (A.x / f) * w, x[i - 1].y - y, x[i - 1].z + (A.z / f) * w);
          o[i].lerp(x[i], 0.4); // and does not slide far
        }
      }
    }
    m.decompose(PM, QP, A);
    QL.copy(QP);
    for (let i = 0; i < n - 1; i++) {
      A.subVectors(r[i + 1], r[i]).normalize().applyQuaternion(QP);
      B.subVectors(x[i + 1], x[i]).normalize();
      QW.setFromUnitVectors(A, B).multiply(QP);
      QW.multiply(this.q[i]);
      this.b[i].quaternion.copy(QL).invert().multiply(QW);
      QL.copy(QW);
    }
  }
}

// Golden threads: n of them, seg pieces long, written afresh every frame. set(i, f): f(t, v) puts the place t along it (0 to 1) into v, in the
// space of whatever the mesh hangs from; null, and it is not there
export class Threads {
  constructor(n, seg = 14, r = 0.006) {
    Object.assign(this, { n, seg, r });
    const S = 4, N = n * (seg + 1) * S, g = (this.geo = new T.BufferGeometry()), I = [], C = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) C.set([0.42, 0.27, 0.09], i * 3);
    for (let k = 0; k < n; k++) for (let i = 0; i < seg; i++) for (let j = 0; j < S; j++) {
      const a = (k * (seg + 1) + i) * S + j, b = (k * (seg + 1) + i) * S + ((j + 1) % S);
      I.push(a, b, a + S, b, b + S, a + S);
    }
    g.setAttribute('position', (this.p = new T.BufferAttribute(new Float32Array(N * 3), 3).setUsage(T.DynamicDrawUsage)));
    g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N * 3), 3));
    g.setAttribute('color', new T.BufferAttribute(C, 3));
    g.setIndex(I);
    g.boundingSphere = new T.Sphere(V(0, 1.5, 0), 30);
    this.pts = Array.from({ length: seg + 1 }, () => V());
  }
  set(i, f, r = this.r) {
    const { p, seg, pts } = this, S = 4, o = i * (seg + 1) * S;
    if (!f) {
      for (let k = 0; k < (seg + 1) * S; k++) p.setXYZ(o + k, 0, 1.4, 0);
      return;
    }
    for (let k = 0; k <= seg; k++) f(k / seg, pts[k]);
    for (let k = 0; k <= seg; k++) {
      D.subVectors(pts[min(seg, k + 1)], pts[max(0, k - 1)]).normalize();
      P.set(abs(D.y) > 0.9 ? 1 : 0, abs(D.y) > 0.9 ? 0 : 1, 0).cross(D).normalize();
      E.crossVectors(D, P);
      for (let j = 0; j < S; j++) {
        const a = (j * Math.PI) / 2, x = cos(a) * r, y = sin(a) * r;
        p.setXYZ(o + k * S + j, pts[k].x + P.x * x + E.x * y, pts[k].y + P.y * x + E.y * y, pts[k].z + P.z * x + E.z * y);
      }
    }
  }
  done() {
    this.p.needsUpdate = true;
  }
}

// Blossom petals, torn off and let fall. They live in the world, whatever the mesh hangs from. burst(p, n, { v, wide, floor }): n of them from the
// place p, thrown with v and any way besides
const PINK = [0xf2bcc4, 0xe89aac, 0xd98096, 0xf7d6d6].map((c) => new T.Color(c)), M4 = new T.Matrix4(), SC = V();
export class Petals {
  constructor(parent, n = 48) {
    const g = new T.PlaneGeometry(1, 1.35, 2, 2), P = g.attributes.position, white = new Float32Array(P.count * 3).fill(1);
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i) / 1.35;
      P.setXYZ(i, x * (y > 0.4 ? 0.66 : y < -0.4 ? 0.3 : 1), y * 1.35 - (abs(x) < 0.1 && y > 0.4 ? 0.12 : 0), 0.35 * (x * x + y * y));
    }
    g.computeVertexNormals();
    g.setAttribute('color', new T.BufferAttribute(white, 3));
    this.mat = pbr({ side: T.DoubleSide, roughness: 0.8 }, 'figure');
    this.mesh = new T.InstancedMesh(g, this.mat, n);
    this.mesh.frustumCulled = false;
    this.mesh.matrixAutoUpdate = false;
    this.mesh.visible = false;
    parent.add(this.mesh);
    this.all = Array.from({ length: n }, (_, i) => (this.mesh.setColorAt(i, PINK[i % 4]), { p: V(), v: V(), t: 9, life: 0, o: Math.random() * 6, s: 1, floor: 0 }));
    this.next = 0;
  }
  burst(p, n, { v = [0, 1.4, 0], wide = 1.6, floor = 0, k = 1 } = {}) {
    for (let i = 0; i < n; i++) {
      const q = this.all[this.next++ % this.all.length], r = () => (Math.random() - 0.5) * wide;
      q.p.copy(p).add(D.set(r(), r(), r()).multiplyScalar(0.25 * k));
      q.v.set(v[0] + r(), v[1] + r(), v[2] + r()).multiplyScalar(k);
      Object.assign(q, { t: 0, life: 2.6 + Math.random() * 2.4, s: (0.05 + Math.random() * 0.045) * k, floor: floor + 0.015 * k, k });
    }
  }
  update(t, dt) {
    let some = false;
    this.all.forEach((q, i) => {
      if ((q.t += dt) >= q.life) return void this.mesh.setMatrixAt(i, M4.makeScale(0, 0, 0));
      some = true;
      const lies = q.p.y <= q.floor;
      if (lies) (q.p.setY(q.floor), q.v.set(0, 0, 0));
      else {
        const f = Math.exp(-2.2 * dt), w = t * 2.3 + q.o;
        q.v.multiplyScalar(f);
        q.v.x += sin(w) * 1.3 * q.k * dt;
        q.v.z += cos(w * 0.8) * 1.3 * q.k * dt;
        q.v.y -= 1.9 * q.k * dt;
        q.p.addScaledVector(q.v, dt);
        q.spin = q.t * 3 + q.o;
      }
      const a = q.spin ?? 0;
      QP.setFromEuler(e.set(lies ? -1.5 : a, q.o * 3, lies ? 0 : a * 0.7));
      this.mesh.setMatrixAt(i, M4.compose(q.p, QP, SC.setScalar(q.s * clamp((q.life - q.t) * 2, 0, 1))));
    });
    this.mesh.visible = some;
    if (!some) return;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.parent.updateWorldMatrix(true, false);
    this.mesh.matrix.copy(this.mesh.parent.matrixWorld).invert();
    this.mesh.matrixWorldNeedsUpdate = true;
  }
  free() {
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    this.mesh.dispose();
    this.mat.dispose();
  }
}
