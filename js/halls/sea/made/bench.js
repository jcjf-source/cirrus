// The grey Blocks of a level, made of something. Every solid the plan of a room asks for is cut with worn edges, given the grain of
// what it is made of, and laid into one mesh for each material. The finer things (made/*.js) are drawn with the tools at the end.
import { T, TAU } from '../../../gfx.js';
import { Blocks, at, angle, len, lerp, polar } from '../../cathedral/blocks.js';
import { finishMesh } from '../../pack.js';
import { coat, material } from './materials.js';
import { EMBER } from '../../../firelight.js';

const { abs, max, min, hypot, floor, ceil, sin, cos, sqrt, round, PI } = Math;
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// always the same number for the same place
export const pick = (x, y = 0, z = 0) => { const a = sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return a - floor(a); };

const BEVEL = { wood: 0.022, stone: 0.045, chalk: 0.05, iron: 0.02, brass: 0.018, nacre: 0.03, ember: 0.02 };
const WORN = { wood: 1.28, stone: 1.3, chalk: 1.12, iron: 1.45, brass: 1.35 };

class Lot {
  n = 0; m = 0; size = 512; P = new Float32Array(1536); N = new Float32Array(1536); C = new Float32Array(1536); U = new Float32Array(1024); I = new Uint32Array(3072);
  v(p, n, c, k, u, v) {
    if (this.n === this.size) { this.size *= 2; for (const [key, w] of [['P', 3], ['N', 3], ['C', 3], ['U', 2]]) { const a = new Float32Array(this.size * w); a.set(this[key]); this[key] = a; } }
    const i = this.n++, j = i * 3; this.P[j] = p[0]; this.P[j + 1] = p[1]; this.P[j + 2] = p[2]; this.N[j] = n[0]; this.N[j + 1] = n[1]; this.N[j + 2] = n[2]; this.C[j] = c[0] * k; this.C[j + 1] = c[1] * k; this.C[j + 2] = c[2] * k; this.U[i * 2] = u; this.U[i * 2 + 1] = v; return i;
  }
  t(a, b, c) { if (this.m + 3 > this.I.length) { const q = new Uint32Array(this.I.length * 2); q.set(this.I); this.I = q; } this.I[this.m++] = a; this.I[this.m++] = b; this.I[this.m++] = c; }
  // A long board can't follow the ground with a corner at each end only. Every side longer than l, where the ground R is not level, gets a point in its middle
  split(l, R, quarters = 4) {
    const half = new Map(), out = [], bent = new Map(), H = (i) => { let h = bent.get(i); if (h === undefined) bent.set(i, (h = R(this.P[i * 3], this.P[i * 3 + 2]))); return h; };
    const F = this.foot, salt = this.salt;
    const far = (a, b) => {
      if (F && (F[a] >= 0 || F[b] >= 0)) return 0;
      const { P } = this, x = P[a*3], z = P[a*3+2];
      const u = P[b*3]-x, v = P[b*3+2]-z, d = hypot(u,v), chip = salt?.[a];
      if (d <= (chip ? .6 : l)) return 0;
      const p = H(a), q = H(b), off = t => abs(R(x+u*t,z+v*t)-p-(q-p)*t) > .022;
      return off(.5) || (d > (chip ? 1.2 : quarters) && (off(.25) || off(.75)))
        || (d > 12 && (off(.12) || off(.38) || off(.62) || off(.88))) ? d : 0;
    };
    const mid = (a, b) => {
      const key = a < b ? a*4194304+b : b*4194304+a;
      let m = half.get(key);
      if (m === undefined) {
        const { P,N,C,U } = this, e = (A,w) => Array.from({length:w},(_,i)=>(A[a*w+i]+A[b*w+i])/2);
        const [u,v] = e(U,2);
        m = this.v(e(P,3),unit(e(N,3)),e(C,3),1,u,v);
        if (salt?.[a]) salt[m] = true;
        half.set(key,m);
      }
      return m;
    };
    // Always halve the longest edge when any of the three needs
    // refinement. Splitting only the bent edge can leave a sliver
    // the width of a deck. On a crowned deck that sliver cuts back
    // through the planks, even after many rounds of subdivision.
    const span=(a,b)=>{
      const x=this.P[a*3]-this.P[b*3], z=this.P[a*3+2]-this.P[b*3+2];
      return x*x+z*z;
    };
    const cut=(a,b,c,depth)=>{
      if(depth>=15||!(far(a,b)||far(b,c)||far(c,a))) {
        out.push(a,b,c);
        return;
      }
      const x=span(a,b),y=span(b,c),z=span(c,a);
      if(y>x&&y>=z) [a,b,c]=[b,c,a];
      else if(z>x&&z>y) [a,b,c]=[c,a,b];
      const q=mid(a,b);
      cut(a,q,c,depth+1);
      cut(q,b,c,depth+1);
    };
    for (let i = 0; i < this.m; i += 3) cut(this.I[i], this.I[i + 1], this.I[i + 2], 0); if (out.length > this.m) { this.I = Uint32Array.from(out); this.m = out.length; }
  }
  geometry() { const g = new T.BufferGeometry(), n = this.n; for (const [key, a, w] of [['position', this.P, 3], ['normal', this.N, 3], ['color', this.C, 3], ['uv', this.U, 2]]) g.setAttribute(key, new T.BufferAttribute(a.slice(0, n * w), w)); g.setIndex(new T.BufferAttribute(n < 65535 ? Uint16Array.from(this.I.subarray(0, this.m)) : this.I.slice(0, this.m), 1)); return g; }
}

// Another realm can sit at this bench with materials of its own: coat says what a colour is made of, upright which of them are laid in courses
export class Finished extends Blocks {
  coat = coat; material = material; bevel = BEVEL; worn = WORN; upright = null;
  finished = true; muted = false; still = false; lots = new Map(); seed = 1;
  grain() {} // how the grain lies on a face, for a realm that says so itself (ivory/made/bench.js)
  heavy = []; level = false; // level: what is made here stands as it is, and does not follow the rise of the ground
  constructor(c, part, y) { super(c, part, y); this.fit = undefined; this.from = [c.w.lamps?.length ?? 0, c.w.halos?.length ?? 0, c.fires?.length ?? 0]; }
  lot(mat) { const key = this.layer + '|' + mat; let l = this.lots.get(key); if (!l) this.lots.set(key, (l = new Lot())); return l; }
  // The same bench, but all that is made on it comes out turned, stretched and shifted about a point
  warp({ o, scale = [1, 1, 1], a = 0, turn = 0, roll = 0, pitch = 0 }) {
    const k = this, b = Object.create(k), S = new T.Matrix4().makeScale(...scale), A = new T.Matrix4().makeRotationY(-a), M = new T.Matrix4().makeTranslation(...o).multiply(new T.Matrix4().makeRotationY(-turn)).multiply(A).multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(roll, 0, pitch))).multiply(S).multiply(A.clone().invert()).multiply(new T.Matrix4().makeTranslation(-o[0], 0, -o[2])), N = new T.Matrix3().getNormalMatrix(M), q = new T.Vector3();
    b.lot = (mat) => { const l = k.lot(mat); return { v: (p, n, c, t, u, v) => { const P = q.set(...p).applyMatrix4(M).toArray(); return l.v(P, q.set(...n).applyMatrix3(N).normalize().toArray(), c, t, u, v); }, t: (x, y, z) => l.t(x, y, z) }; };
    b.moved = (p) => q.set(...p).applyMatrix4(M).toArray(); return b;
  }
  // from here until what it hands back is called, all that is made is one thing with its foot at p
  stand(p) { const from = new Map([...this.lots].map(([key, l]) => [key, l.n])); return () => { for (const [key, l] of this.lots) { const n = from.get(key) ?? 0; if (l.n > n) (l.feet ??= []).push([n, l.n, p]); } }; }
  // everything goes up with the ground under it. What reaches down below the floor keeps its foot where it is
  bend() {
    const R = !this.level && this.c.relief?.of(this.part);
    this.settleSalt?.(R);
    if (!R) return;
    const { w, fires } = this.c, base = this.y, road = !!this.part.A, up = (y) => max(0, min(1, (y - base + 2) / 1.2)), g = 0.4;
    for (const [key, lot] of this.lots) if (!key.startsWith('surrounds') && !key.endsWith('|crust')) { const F = lot.feet && (lot.foot = new Float32Array(lot.n).fill(-1)); for (const [a, b, p] of lot.feet ?? []) F.fill(max(0, R(p[0], p[1])), a, b); lot.split(1.5, R); }
    for (const [key, { P, N, n, salt, foot: F }] of this.lots) if (!key.startsWith('surrounds')) for (let i=0; i<n*3; i+=3) {
      if (F?.[i/3] >= 0) { P[i+1] += F[i/3]*up(P[i+1]); continue; }
      const x=P[i], y=P[i+1], z=P[i+2], f=up(y)*(road ? 1 : max(0,min(1,(3.6-y+base)/1.8)));
      if (!f) continue;
      const h=R(x,z), east=R(x+g,z), west=R(x-g,z), south=R(x,z+g), north=R(x,z-g);
      const a=((east-west)/(2*g))*f, b=((south-north)/(2*g))*f;
      P[i+1]=y+h*f;
      // On a steep step, bed loose salt into the riser. The leg of
      // someone standing just downhill can brush the edge of a plate.
      if (salt?.[i/3] && h>.24) {
        const t=g*Math.SQRT1_2;
        const foot=min(west,east,north,south,
          R(x-t,z-t),R(x+t,z-t),R(x-t,z+t),R(x+t,z+t));
        const room=.42+foot-h, lift=max(.12,min(1,room/.18));
        const sink=min(.075,max(0,.18*lift-room));
        P[i+1]=base+h+(y>base ? (y-base)*lift : y-base)-sink;
      }
      if (a || b) { const u = N[i] - a * N[i + 1], v = N[i + 1], s = N[i + 2] - b * N[i + 1], l = hypot(u, v, s) || 1; N[i] = u / l; N[i + 1] = v / l; N[i + 2] = s / l; }
    }
    [w.lamps, w.halos, fires].forEach((A, i) => { for (const q of A?.slice(this.from[i]) ?? []) q[1] += R(q[0], q[2]) * up(q[1]) * (road ? 1 : max(0.35, min(1, (5.5 - q[1] + base) / 2))); });
  }
  // Keep the authored shoals clear when the next layer of wrecks,
  // beacons and tide debris is laid out. Follow the finished silhouette
  // (including leaning masts), rather than the unturned plan footprint.
  reserveShoals(from) {
    const used=this.c.taken??=[], rows=new Map(), size=4;
    for(const lot of this.lots.values()) {
      const {P,n}=lot, first=from?.get(lot)??0;
      for(let i=3*first;i<3*n;i+=3) {
        if(P[i+1]<this.c.water-.42)continue;
        const x=round(P[i]/size), z=round(P[i+2]/size);
        if(!rows.has(x))rows.set(x,new Set());
        rows.get(x).add(z);
      }
    }
    for(const [x,row] of rows)for(const z of row)used.push([x*size,z*size,size*Math.SQRT1_2+.25]);
  }
  flush() {
    const { c } = this; this.bend();
    for (const [key, lot] of this.lots) {
      if (!lot.m) continue; const [layer, mat] = key.split('|'), mesh = new T.Mesh(lot.geometry(), this.material(mat));
      mesh.name = this.part.id + ' / ' + layer + ' / ' + mat;
      Object.assign(mesh.userData, { part: this.part.id, layer });
      const detail=['ember','crust','spray','froth','fall','stain','wave','sluice'].includes(mat);
      const thin=(mat==='cloth'||(layer==='deck'&&mat!=='timber'&&mat!=='plank'))&&this.part.b!==undefined;
      mesh.castShadow=layer!=='surrounds'&&!thin&&!detail;
      mesh.receiveShadow=layer!=='surrounds';
      c.w.g.add(mesh);
      if(layer==='panel')c.panel.parts.push(mesh);
      else if(!detail||mat==='crust')finishMesh(c.lod??c,mesh);
    }
    this.lots.clear();
  }
  stop(P) {
    if (this.still) return;
    super.stop(P);
    const x = P.reduce((s, p) => s + p[0], 0) / P.length,
      z = P.reduce((s, p) => s + p[1], 0) / P.length,
      r = max(...P.map((p) => hypot(p[0] - x, p[1] - z)));
    // Small fixtures displace debris, but a single spindle or bollard
    // should not level a whole bank of salt.
    if (r <= 1.9 && this.c.lay?.port) (this.fittings ??= []).push([x, z, r]);
    if (r > 1.9) { if (r < 5) this.heavy.push([x, z, r]); else for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], n = ceil(hypot(a[0] - b[0], a[1] - b[1]) / 2.5); for (let j = 0; j < n; j++) this.heavy.push([a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n, 1.4]); } }
  }
  record() {}
  footing(p, w, d, h, a = 0) { if (this.y + h > 0) void 0; void p; void w; void d; void a; } // what holds a thing up under the floor is not seen
  v(p, y) { return [p[0], this.y + y, p[1]]; }
  // every solid of the grey model comes through here
  shell(low, high, color, o) { if (!this.muted) this.prism(low, high, this.coat(color), o); }
  slab(P, y, h, color, top) { if (!this.muted) super.slab(P, y, h, color, top); }
  box(p, w, d, y, h, color, a, what) { if (!this.muted) super.box(p, w, d, y, h, color, a, what); }
  rake(...a) { if (!this.muted) super.rake(...a); }
  section(...a) { if (!this.muted) super.section(...a); }
  drum(p, r, y, h, color, n = 12, r2 = r, a = 0) {
    if (this.muted) return; const R = max(r, r2); if (n <= 8 && R > 0.75 && !['rope', 'nacre'].includes(this.coat(color)[0])) return super.drum(p, r, y, h, color, n, r2, a);
    const b = min(0.03, h * 0.25, R * 0.3), c = this.coat(color); if (c[0] === 'ember' && c[1][0] > 2) this.burn(this.v(p, y + h / 2), min(1.6, 0.7 + R)); this.lathe(p, y, [[0, 0], [max(0.001, r - b), 0], [r, b], [r2, h - b], [max(0.001, r2 - b), h], [0, h]], c, { n: round(min(40, max(n, 9 + R * 9))), a });
  }
  // whatever is painted as a flame gives light
  burn(p, strength) { const [x, y, z] = this.moved?.(p) ?? p, { w, fires } = this.c; fires.push([x, y, z, 0.62 * strength, 7]); if (this.layer !== 'surrounds') { w.lamps?.push([x, y, z, strength, this.y, EMBER, 10]); w.halos?.push([x, y, z, 1.5 * sqrt(strength), 0xffa54a]); } }
  ring(p, r, w, y, h, color, start = 0, end = 360, n = ceil(((end - start) * r) / 110)) {
    if (this.muted) return; const c = this.coat(color), N = max(3, n, ceil(((end - start) / 360) * (14 + r * 5))), b = min(0.03, h * 0.3, w * 0.25), rows = [], ends = end - start < 359.9, prof = [[r - w, 0], [r - w, h - b], [r - w + b, h], [r - b, h], [r, h - b], [r, 0]];
    for (let i = 0; i <= N; i++) { const a = start + ((end - start) * i) / N; rows.push(prof.map(([R, Y]) => this.v(polar(p, R, a), y + Y))); }
    for (let j = 0; j < prof.length - 1; j++) this.sheet(rows.map((q) => [q[j], q[j + 1]]), c, { along: true });
    if (ends) for (const q of [rows[0], rows.at(-1).slice().reverse()]) this.polygon(q, c);
  }

  /* ---------- the tools ---------- */
  // A convex prism between two loops, `low` seen from below. Its edges are worn, and wood runs with its grain along the longest of them
  prism(low, high, [mat, ink], { b: B, tone, uv } = {}) {
    const n = low.length, L = this.lot(mat), k0 = tone ?? 1 + 0.2 * (pick(low[0][0], low[0][1], low[0][2] + this.seed) - 0.5);
    let long = 0, G = [1, 0, 0], short = Infinity;
    const edge = (p, q) => { const d = sub(q, p), l = hypot(...d); if (l > long) { long = l; G = d; } if (l > 1e-4 && l < short) short = l; };
    for (let i = 0; i < n; i++) { edge(low[i], low[(i + 1) % n]); edge(low[i], high[i]); if (high[i] !== low[i]) edge(high[i], high[(i + 1) % n]); }
    G = unit(G); const b = min(B ?? this.bevel[mat] ?? 0.02, short * 0.3), off = [pick(low[0][0], long) * 7, pick(low[0][2], long, 3) * 7], worn = this.worn[mat] ?? 1.1, flat = mat === 'crust', courses = this.upright?.has(mat);
    const faces = [low.map((p, i) => [i, p]), high.map((p, i) => [n + i, p]).reverse()]; for (let i = 0; i < n; i++) { const j = (i + 1) % n; faces.push([[i, low[i]], [n + i, high[i]], [n + j, high[j]], [j, low[j]]]); }
    const mid = [0, 0, 0]; for (const p of low) { mid[0] += p[0] / n / 2; mid[1] += p[1] / n / 2; mid[2] += p[2] / n / 2; } for (const p of high) { mid[0] += p[0] / n / 2; mid[1] += p[1] / n / 2; mid[2] += p[2] / n / 2; }
    const normal = (F) => { const s = [0, 0, 0]; for (let i = 0; i < F.length; i++) { const p = F[i], q = F[(i + 1) % F.length]; s[0] += (p[1] - q[1]) * (p[2] + q[2]); s[1] += (p[2] - q[2]) * (p[0] + q[0]); s[2] += (p[0] - q[0]) * (p[1] + q[1]); } return s; };
    const project = (N) => { const g = this.grain(mat, N, low[0]); if (g) return g; if (courses) { if (abs(N[1]) > 0.75) return (p) => [p[0], -p[2]]; const u = unit([N[2], 0, -N[0]]); return (p) => [dot(p, u), p[1]]; } if (flat || uv) return (p) => [p[0], -p[2]]; let u = G; if (abs(dot(N, G)) > 0.8) u = unit(cross(N, abs(N[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0])); else u = unit(add(G, N, -dot(N, G))); const v = cross(N, u); return (p) => [dot(p, u) + off[0], dot(p, v) + off[1]]; };
    const put = (P, N, k) => { const f = project(N), id = P.map((p) => L.v(p, N, ink, k, ...f(p))); for (let j = 2; j < id.length; j++) L.t(id[0], id[j - 1], id[j]); };
    const smooth = n >= 9, made = faces.map((F) => {
      let N = normal(F.map((q) => q[1])); const s = hypot(...N); if (s < 1e-7) return null; N = [N[0] / s, N[1] / s, N[2] / s]; if (dot(N, sub(F[0][1], mid)) < 0) { N = [-N[0], -N[1], -N[2]]; F.reverse(); }
      const m = F.length, inner = new Map(); for (let i = 0; i < m; i++) { const [id, p] = F[i], u = sub(F[(i + m - 1) % m][1], p), v = sub(F[(i + 1) % m][1], p), lu = hypot(...u), lv = hypot(...v); if (lu < 1e-4 || lv < 1e-4) { inner.set(id, p); continue; } const U = [u[0] / lu, u[1] / lu, u[2] / lu], V = [v[0] / lv, v[1] / lv, v[2] / lv], sn = max(0.4, hypot(...cross(U, V))), q = b / sn; inner.set(id, [p[0] + (U[0] + V[0]) * q, p[1] + (U[1] + V[1]) * q, p[2] + (U[2] + V[2]) * q]); }
      return { N, F, inner };
    });
    if (b < 0.004 || long < 0.12) { for (const f of made) if (f) put(f.F.map((q) => q[1]), f.N, k0); return; }
    if (smooth) { // many sides: they are one round surface, and only its two rims are worn
      const side = made.slice(2), ends = made.slice(0, 2), V = low.map((p, i) => { const N = unit(add(side[i]?.N ?? [0, 0, 0], side[(i + n - 1) % n]?.N ?? [0, 0, 0])); return N; }), cap = (f, loop, other, s) => { if (!f) return; const c = [0, 0, 0]; for (const p of loop) for (let q = 0; q < 3; q++) c[q] += p[q] / n; const P = loop.map((p) => { const d = sub(c, p), l = hypot(...d) || 1; return add(p, d, min(0.4, b / l)); }), rim = loop.map((p, i) => { const d = sub(other[i], p), l = hypot(...d) || 1; return add(p, d, min(0.4, b / l)); }); put(s ? P.slice().reverse() : P, f.N, k0); for (let i = 0; i < n; i++) { const j = (i + 1) % n, N = unit(add(f.N, V[i])), q = [P[i], P[j], rim[j], rim[i]]; if (dot(normal(q), N) < 0) q.reverse(); put(q, N, k0 * worn); } return rim; };
      const A = cap(ends[0], low, high, 0) ?? low, Z = cap(ends[1], high, low, 1) ?? high; let run = 0; const ids = []; for (let i = 0; i <= n; i++) { const j = i % n; ids.push([L.v(A[j], V[j], ink, k0, off[0], off[1] + run), L.v(Z[j], V[j], ink, k0, off[0] + hypot(...sub(Z[j], A[j])), off[1] + run)]); run += hypot(...sub(low[(j + 1) % n], low[j])); }
      const turn = dot(normal([A[0], Z[0], Z[1], A[1]]), V[0]) > 0; for (let i = 0; i < n; i++) { const [a, z] = ids[i], [q, r] = ids[i + 1]; if (turn) { L.t(a, z, r); L.t(a, r, q); } else { L.t(a, r, z); L.t(a, q, r); } } return;
    }
    const by = new Map(), corner = new Map(); for (const f of made) { if (!f) continue; const { N, F, inner } = f, m = F.length; put(F.map((q) => inner.get(q[0])), N, k0); for (let i = 0; i < m; i++) { const a = F[i][0], z = F[(i + 1) % m][0], key = min(a, z) + '/' + max(a, z); if (by.has(key)) { const [N2, a2, z2] = by.get(key), M = unit(add(N, N2)); if (dot(N, N2) < 0.995) { const q = a < z ? [a2, z2, inner.get(z), inner.get(a)] : [z2, a2, inner.get(z), inner.get(a)]; const qn = normal(q); if (dot(qn, M) < 0) q.reverse(); put(q, M, k0 * worn); } } else by.set(key, a < z ? [N, inner.get(a), inner.get(z)] : [N, inner.get(z), inner.get(a)]); (corner.get(a) ?? corner.set(a, []).get(a)).push([inner.get(a), N]); } }
    for (const q of corner.values()) if (q.length === 3) { const P = q.map((r) => r[0]), M = unit(add(add(q[0][1], q[1][1]), q[2][1])); if (dot(normal(P), M) < 0) P.reverse(); put(P, M, k0 * worn); }
  }
  polygon(P, [mat, ink], k = 1) { const L = this.lot(mat), s = [0, 0, 0]; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s[0] += (p[1] - q[1]) * (p[2] + q[2]); s[1] += (p[2] - q[2]) * (p[0] + q[0]); s[2] += (p[0] - q[0]) * (p[1] + q[1]); } const N = unit(s), u = unit(cross(N, abs(N[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0])), v = cross(N, u), id = P.map((p) => L.v(p, N, ink, k, dot(p, u), dot(p, v))); for (let j = 2; j < id.length; j++) L.t(id[0], id[j - 1], id[j]); }
  // A smooth surface through a net of points, rows[i][j]. around: the last point of a row joins the first. along: the grain runs down the rows
  sheet(rows, [mat, ink], { around = false, along = false, tone, uv, both = false, flip = false, tint } = {}) {
    if (both) { this.sheet(rows, [mat, ink], { around, along, tone, uv, flip: !flip, tint }); }
    const L = this.lot(mat), n = rows.length, m = rows[0].length, W = around ? m + 1 : m, g = (i, j) => rows[i][around ? ((j % m) + m) % m : min(m - 1, max(0, j))], o = [pick(rows[0][0][0], rows[0][0][2]) * 7, pick(rows[0][0][1], rows[0][0][0]) * 7], ids = [], S = new Float32Array(W), down = new Float32Array(W);
    for (let i = 0; i < n; i++) {
      if (i) for (let j = 0; j < W; j++) down[j] += hypot(...sub(g(i, j), g(i - 1, j)));
      S[0] = 0; for (let j = 1; j < W; j++) S[j] = S[j - 1] + hypot(...sub(g(i, j), g(i, j - 1)));
      for (let j = 0; j < W; j++) { let du = sub(g(i, j + 1), g(i, j - 1)), dv = sub(g(min(n - 1, i + 1), j), g(max(0, i - 1), j)); if (dot(dv, dv) < 1e-10) dv = sub(g(min(n - 1, i + 2), j), g(max(0, i - 2), j)); if (dot(du, du) < 1e-10) { const h = i ? i - 1 : i + 1; du = sub(g(h, j + 1), g(h, j - 1)); } let N = unit(cross(dv, du)); if (flip) N = [-N[0], -N[1], -N[2]]; const p = g(i, j), t = tone?.(i / (n - 1), j / (W - 1), p) ?? 1, [u, v] = uv ? uv(i, j, p) : along ? [down[j] + o[0], S[j] + o[1]] : [S[j] + o[0], down[j] + o[1]]; ids.push(L.v(p, N, tint?.(i / (n - 1), j / (W - 1), p) ?? ink, t, u, v)); }
    }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < W - 1; j++) { const a = ids[i * W + j], b = ids[i * W + j + 1], c = ids[(i + 1) * W + j + 1], d = ids[(i + 1) * W + j]; if (flip) { L.t(a, c, d); L.t(a, b, c); } else { L.t(a, d, c); L.t(a, c, b); } }
  }
  // Something turned: profile [radius, height] from the foot up, round a line that stands at p
  lathe(p, y, profile, c, { n = 16, a = 0, tone, flute = 0, lobes = 0, ax } = {}) {
    // each stretch between two sharp corners is smooth in itself
    let run = [profile[0]]; const runs = []; for (let i = 1; i < profile.length; i++) { run.push(profile[i]); const q = profile[i + 1]; if (q) { const [r0, h0] = profile[i - 1], [r1, h1] = profile[i], u = [r1 - r0, h1 - h0], v = [q[0] - r1, q[1] - h1], s = (u[0] * v[0] + u[1] * v[1]) / ((hypot(...u) || 1) * (hypot(...v) || 1)); if (s < 0.82) { runs.push(run); run = [profile[i]]; } } } runs.push(run);
    const o = ax ? ax.o : null, H = profile.at(-1)[1] || 1; for (const q of runs) if (q.length > 1) this.sheet(q.map(([r, h]) => Array.from({ length: n }, (_, j) => { const t = a + (j / n) * TAU, R = r * (flute ? 1 - flute * abs(sin((t * lobes) / 2)) : 1); if (!ax) { const [x, z] = at(p, t, R); return this.v([x, z], y + h); } return [0, 1, 2].map((e) => o[e] + ax.d[e] * h + (ax.u[e] * cos(t) + ax.v[e] * sin(t)) * R); })), c, { around: true, along: true, flip: false, tone: tone && ((u, v, P) => tone((P[1] - this.y - y) / H, v)) });
  }
  // the same, lying along the line from A to B: profile [radius, how far along, 0 to 1]
  spindle(A, B, profile, c, o = {}) { const D = sub(B, A), l = hypot(...D), d = unit(D), u = unit(cross(d, abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), v = cross(d, u); this.lathe([0, 0], 0, profile.map(([r, t]) => [r, t * l]), c, { n: 12, ...o, ax: { o: A, d, u: v, v: u } }); }
  // A round (or oval) bar bent through points. r: number or (t) => radius; wide: how much broader than it is thick
  tube(P, r, c, { n = 7, closed = false, wide = 1, up, face, cap = true, tone } = {}) {
    const m = P.length, R = typeof r === 'function' ? r : () => r; let side; const rows = [];
    for (let i = 0; i < m; i++) { const p = P[i], q = closed ? P[(i + 1) % m] : P[min(m - 1, i + 1)], o = closed ? P[(i + m - 1) % m] : P[max(0, i - 1)], d = unit(sub(q, o)); if (face) side = face; else if (up) side = unit(cross(up, d)); else { side ??= abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; side = unit(add(side, d, -dot(side, d))); } const w = cross(d, side), k = R(i / (m - 1 || 1)); rows.push(Array.from({ length: n }, (_, j) => { const t = (j / n) * TAU, a = cos(t) * k * wide, b = sin(t) * k; return [p[0] + side[0] * a + w[0] * b, p[1] + side[1] * a + w[1] * b, p[2] + side[2] * a + w[2] * b]; })); }
    if (closed) rows.push(rows[0]);
    // Around the tube the tangent is d × side. The sheet takes
    // d × tangent, so reverse it to expose the outside of the tube.
    this.sheet(rows, c, { around: true, along: true, tone, flip: true });
    if (cap && !closed) { if (R(0) > 0.012) this.polygon(rows[0].slice().reverse(), c); if (R(1) > 0.012) this.polygon(rows.at(-1), c); }
  }
  // A beam with a rectangular cut, bent through points: ribs, rails, knees. up: which way its height lies
  beam(P, w, h, c, { up = [0, 1, 0], taper = () => 1, tone } = {}) {
    const m = P.length, b = min(0.03, min(w, h) * 0.2), K = [[-w / 2 + b, h / 2], [w / 2 - b, h / 2], [w / 2, h / 2 - b], [w / 2, -h / 2 + b], [w / 2 - b, -h / 2], [-w / 2 + b, -h / 2], [-w / 2, -h / 2 + b], [-w / 2, h / 2 - b]], rows = P.map((p, i) => { const d = unit(sub(P[min(m - 1, i + 1)], P[max(0, i - 1)])), s = unit(cross(d, up)), u = cross(s, d), k = taper(i / (m - 1)); return K.map(([x, y]) => [0, 1, 2].map((q) => p[q] + (s[q] * x + u[q] * y) * k)); });
    for (let j = 0; j < 8; j++) this.sheet(rows.map((r) => [r[j], r[(j + 1) % 8]]), c, { along: true, tone: j % 2 ? (...a) => (tone?.(...a) ?? 1) * 1.2 : tone, flip: true });
    this.polygon(rows[0], c); this.polygon(rows.at(-1).slice().reverse(), c);
  }
  // Rock, coral, a heap of salt: a ball broken along planes. flat: how much of its top is cut level
  lump(o, [rx, ry, rz], seed, [mat, ink], { detail = 5, a = 0, flat = 0.8, rough = 0.05, base = -0.5, fit } = {}) {
    const L = this.lot(mat), g = ball(detail), P = g.attributes.position, F = [[0, 1, 0, flat]]; for (let i = 0; i < 18; i++) { const t = pick(seed, i) * TAU, y = -0.9 + 1.55 * pick(i, seed, 2), k = sqrt(1 - y * y); F.push([cos(t) * k, y, sin(t) * k, 0.66 + 0.34 * pick(seed, i, 5)]); }
    const ca = cos(a), sa = sin(a), V = [], w = []; for (let i = 0; i < P.count; i++) { const d = [P.getX(i), P.getY(i), P.getZ(i)]; let r = 1.2, nx = 1.2; for (const [x, y, z, h] of F) { const q = x * d[0] + y * d[1] + z * d[2]; if (q > 0.01) { const l = h / q; if (l < r) { nx = r; r = l; } else nx = min(nx, l); } } w.push(1 + 0.35 * (nx - r < 0.05 ? 1 - (nx - r) / 0.05 : 0) * max(0, 0.4 + d[1])); r *= 1 + rough * (floor(3 * sin(d[1] * 7 + d[0] * 2.4 + seed)) * 0.22 + sin(d[0] * 9 + seed) * sin(d[2] * 8 + seed * 2) + 0.6 * sin(d[1] * 17 + d[0] * 6)); const x = d[0] * r * rx, z = d[2] * r * rz; V.push([o[0] + x * ca - z * sa, o[1] + max(base, d[1] * r) * ry, o[2] + x * sa + z * ca]); }
    if (fit) fit(V);
    // worn stone: the planes of the break still show, but every edge between them is rounded
    const I = g.index.array, key = (i) => `${P.getX(i).toFixed(4)},${P.getY(i).toFixed(4)},${P.getZ(i).toFixed(4)}`, soft = new Map(); if (detail > 2) for (let i = 0; i < I.length; i += 3) { const f = cross(sub(V[I[i + 1]], V[I[i]]), sub(V[I[i + 2]], V[I[i]])); for (let q = 0; q < 3; q++) { const h = key(I[i + q]), s = soft.get(h); if (s) for (let e = 0; e < 3; e++) s[e] += f[e]; else soft.set(h, [...f]); } }
    for (const [h, s] of soft) soft.set(h, unit(s));
    for (let i = 0; i < I.length; i += 3) { const A = V[I[i]], B = V[I[i + 1]], C = V[I[i + 2]], N = unit(cross(sub(B, A), sub(C, A))); if (A[1] <= o[1] + base * ry + 1e-4 && B[1] <= o[1] + base * ry + 1e-4 && C[1] <= o[1] + base * ry + 1e-4) continue; const e = abs(N[1]) > 0.6 ? (p) => [p[0], p[2]] : abs(N[0]) > abs(N[2]) ? (p) => [p[2], p[1]] : (p) => [p[0], p[1]]; const id = [0, 1, 2].map((q) => { const p = V[I[i + q]]; const s = soft.get(key(I[i + q])); return L.v(p, s ? unit([0, 1, 2].map((v) => N[v] * 0.5 + s[v] * 0.5)) : N, ink, w[I[i + q]] * (0.72 + 0.28 * min(1, max(0, (p[1] - o[1]) / (ry * 0.5) + 0.4))), ...e(p)); }); L.t(...id); }
  }
  // one iron link: its middle, the way it points, the way its flat side faces, half its length, half its width and how thick the bar is
  link(m, d, f, l, w, r, c, n = 7) { const s = unit(cross(f, d)), N = 18, P = []; const e = l - w; for (let i = 0; i < N; i++) { const t = (i / N) * TAU, u = cos(t) * w + (cos(t) >= 0 ? e : -e), v = sin(t) * w; P.push([0, 1, 2].map((q) => m[q] + d[q] * u + s[q] * v)); } this.tube(P, r, c, { n, closed: true }); }
}
const balls = {}; function ball(detail) { if (balls[detail]) return balls[detail]; const g = new T.IcosahedronGeometry(1, detail); g.deleteAttribute('normal'); g.deleteAttribute('uv'); const P = g.attributes.position, seen = new Map(), V = [], I = []; for (let i = 0; i < P.count; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map((v) => v.toFixed(4)).join(); if (!seen.has(k)) { seen.set(k, V.length / 3); V.push(P.getX(i), P.getY(i), P.getZ(i)); } I.push(seen.get(k)); } g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setIndex(I); return (balls[detail] = g); }
export { at, angle, len, lerp, polar };
void PI; void max;
