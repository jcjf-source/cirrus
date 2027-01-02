// The ground of the Silent Sea: pans of cracked salt that slope into the water, decks of separate planks and wet flagstones.
import { T, TAU } from '../../../gfx.js';
import { angle, at, len, lerp } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { pick } from './bench.js';
import { INK } from './materials.js';
import { shell } from './parts.js';

const { sin, cos, max, min, abs, ceil, floor, hypot, round, sqrt } = Math;
export const step = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const val = (x, z, s) => { const i = floor(x), j = floor(z), u = x - i, v = z - j, e = u * u * (3 - 2 * u), f = v * v * (3 - 2 * v), h = (a, b) => pick(a, b, s); return (h(i, j) * (1 - e) + h(i + 1, j) * e) * (1 - f) + (h(i, j + 1) * (1 - e) + h(i + 1, j + 1) * e) * f; };
export const drift = (x, z, s = 0) => val(x, z, s) * 0.62 + val(x * 2.3 + 7, z * 2.3, s + 1) * 0.38;
const blend = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/* ---------- salt ---------- */
const DAMP = [0.47, 0.41, 0.33], WET = [0.2, 0.185, 0.155], BED = [0.085, 0.105, 0.17];
const pan = (x, z) => { const a = drift(x * 0.085, z * 0.085, 3), b = drift(x * 0.3, z * 0.3, 9), k = 0.86 + 0.24 * drift(x * 0.05, z * 0.05, 21); return blend(INK.salt, DAMP, 0.7 * step(0.55, 0.8, a) + 0.2 * step(0.55, 0.8, b)).map((v) => v * k); };
const clip = (P, u, v, t) => { const Q = []; if (P.length < 3) return Q; let a = P.at(-1), A = a[0] * u + a[1] * v - t; for (const b of P) { const B = b[0] * u + b[1] * v - t; if ((A > 0) !== (B > 0)) Q.push(lerp(a, b, A / (A - B))); if (B <= 0) Q.push(b); a = b; A = B; } return Q.filter((p, i) => len(p, Q[(i + 1) % Q.length]) > 1e-4); };
const range = (P, d) => [min(...P.map((p) => p[d])), max(...P.map((p) => p[d]))];

function crust(k, P, y, road) {
  const L = k.lot('crust');
  const [x0,x1] = range(P,0), [z0,z1] = range(P,1), N = [0,1,0];
  // The full relief is known only after the heavy fittings and pools
  // have found their places. Share every other corner of the walk's
  // grid, filling in the rest only where the salt bends.
  const cell = !road && k.c.relief?.cell;
  // A diagonal across two cells can meet the surface in the middle
  // and still miss the corners on either side. Test both quarters.
  if (cell) k.settleSalt = R => { if (R) L.split(cell+.001,R,cell*1.5); };
  const g = cell ? 2*cell : 1.1, ox = cell ? x0 : 0, oz = cell ? z0 : 0, corners = new Map();
  const vertex = ([u,v]) => {
    const x = road ? round(u*512)/512 : Math.fround(u), z = road ? round(v*512)/512 : Math.fround(v);
    let column = corners.get(x);
    if (!column) corners.set(x,column = new Map());
    let id = column.get(z);
    if (id === undefined) {
      const h = road && k.c.lay.shapeOf(x,z)?.outline ? y-.11 : y;
      column.set(z,id = L.v([x,h,z],N,pan(x,z),1,x,-z));
    }
    return id;
  };
  for (let i=floor((x0-ox)/g); ox+i*g<x1; i++) {
    const row = clip(clip(P,1,0,ox+(i+1)*g),-1,0,-ox-i*g);
    if (row.length<3) continue;
    for (let j=floor((z0-oz)/g); oz+j*g<z1; j++) {
      const Q = clip(clip(row,0,1,oz+(j+1)*g),0,-1,-oz-j*g);
      if (Q.length<3) continue;
      const id = Q.map(vertex);
      let s = 0;
      for (let q=0; q<Q.length; q++) {
        const a=Q[q], b=Q[(q+1)%Q.length];
        s += a[0]*b[1]-b[0]*a[1];
      }
      for (let q=2; q<id.length; q++)
        s>0 ? L.t(id[0],id[q],id[q-1]) : L.t(id[0],id[q-1],id[q]);
    }
  }
}
WORKS.salt = (k, P, y = 0) => crust(k, P, k.y + y, y < 0); // the tongue of a road goes on under the floor it comes to

// The way down from a pan to the sea. line: points with the way out at each of them [x, z, nx, nz, height]
function shore(k, line, closed, { cliff = 'chalk', rocky = 0 } = {}) {
  const lay = k.c.lay, water = k.c.water, n = line.length, wet = [], rows = [], faces = [], ink = [];
  const under = (x, z, y) => { const o = lay.shapeOf(x, z); return o ? min(y, lay.ground(x, z) - 0.16) : y; };
  for (let i = 0; i < n; i++) {
    const [x, z, nx, nz, y] = line[i], a = drift(x * 0.13, z * 0.13, 5), b = drift(x * 0.45, z * 0.45, 8), c = pick(x, z), put = (d, h) => { const X = x + nx * d, Z = z + nz * d; return [X, under(X, Z, h), Z]; };
    const low = y < 0.7, out = (low ? 1.5 : 2.2) + 3.3 * a * (low ? 1 : 0.6) + b * 0.8, lip = 0.05 + 0.13 * b;
    const row = low ? [[-0.05, y - 0.004], [0.12, y + lip * 0.6], [0.34 + 0.2 * b, y + lip], [0.62 + 0.35 * b, y + lip * 0.3], [0.8 + 0.45 * b, y - 0.1 - 0.05 * c], [out * 0.62 + 0.4, max(water + 0.06, y - 0.2)], [out + 0.5, water + 0.02], [out + 1.7, water - 0.24], [out + 4.4, -1.7]]
      : [[-0.05, y - 0.004], [0.16, y + lip], [0.42 + 0.2 * b, y + lip * 0.7], [0.6 + 0.3 * b, y - 0.22]];
    rows.push(row.map(([d, h]) => put(d, h)));
    if (!low) { const S = [0.6 + 0.3 * b, 0.95 + 0.5 * c, 0.75 + 0.5 * a, 1.35 + 0.8 * b, 1.2 + 0.9 * a, 1.9 + 1.1 * c, out + 0.4, out + 2.8], H = [y - 0.22, y * 0.84, y * 0.66, y * 0.56, y * 0.36, 0.5 + 0.7 * b, water - 0.1, -1.8]; faces.push(S.map((d, q) => put(d, min(y - 0.22, H[q])))); }
    ink.push([pan(x, z), a]); const w = out + 0.55; wet.push([x + nx * w, z + nz * w]);
  }
  if (closed) { rows.push(rows[0]); ink.push(ink[0]); if (faces.length) faces.push(faces[0]); }
  // each point has a colour of its own: white on the rim, brown where the tide has been, blue under it
  const L = k.lot('crust'), m = rows[0].length, ids = rows.map((r, i) => r.map((p, j) => { const q = rows[max(0, i - 1)][j], s = rows[min(rows.length - 1, i + 1)][j], u = [s[0] - q[0], s[1] - q[1], s[2] - q[2]], c = r[max(0, j - 1)], d = r[min(m - 1, j + 1)], v = [d[0] - c[0], d[1] - c[1], d[2] - c[2]]; let N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = hypot(...N) || 1, f = N[1] < 0 ? -1 : 1; N = N.map((e) => (e / l) * f); if (l < 1e-9) N = [0, 1, 0]; const t = faces.length ? 0 : step(water + 0.32, water + 0.02, p[1]), deep = step(water, water - 0.9, p[1]), col = blend(blend(j < 4 && j > 0 ? INK.chalk : ink[i][0], WET, t), BED, deep); return L.v(p, N, col, 1, p[0], -p[2]); }));
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < m - 1; j++) { const a = ids[i][j], b = ids[i][j + 1], c = ids[i + 1][j + 1], d = ids[i + 1][j], A = rows[i][j], B = rows[i][j + 1], C = rows[i + 1][j + 1], y = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]); if (y > 0) { L.t(a, b, c); L.t(a, c, d); } else { L.t(a, c, b); L.t(a, d, c); } }
  if (faces.length) { const col = rocky ? INK.wall : INK.pale, up = (q) => q[0] ; const d = faces[0], e = faces[1], A = d[1], B = d[3], C = e[1], nx = (B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]), nz = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]), way = nx * line[0][2] + nz * line[0][3]; k.sheet(faces, [cliff, col], { flip: way > 0, tone: (u, v, p) => 0.55 + 0.5 * step(0, 1, (p[1] - water) / max(1, k.y)) + 0.35 * (drift(p[0] * 0.6 + p[1], p[2] * 0.6, 4) - 0.5), uv: (i, j, p) => [p[0] + p[2] * 0.6, p[1] * 1.3] }); void up; }
  k.c.sea?.shore({ x: 0, z: 0 }, wet); return wet;
}
// what the tide leaves along a shore: broken plates of crust, stones and shells
function wrack(k, line, { much = 1 } = {}) {
  const lay = k.c.lay, water = k.c.water; let i = 0;
  for (const [x, z, nx, nz, y] of line) {
    i++; const r = (s) => pick(x + s * 1.7, z, s), put = (d, s) => { const t = (s - 0.5) * 1.6; return [x + nx * d - nz * t, z + nz * d + nx * t]; }, free = (p) => !lay.shapeOf(...p) && !lay.shapeOf(p[0] + 0.5, p[1]) && !lay.shapeOf(p[0] - 0.5, p[1]) && !lay.shapeOf(p[0], p[1] + 0.5) && !lay.shapeOf(p[0], p[1] - 0.5);
    if (y < 0.7) for (let q = 0; q < 3; q++) if (r(q) < 0.62 * much) { const d = 0.35 + 2.5 * r(q + 10) ** 1.6, p = put(d, r(q + 20)); if (!free(p)) continue; const s = 0.28 + 0.62 * r(q + 30), n = 5 + floor(2 * r(q + 31)), a = r(q + 40) * TAU, tilt = 0.32 * (r(q + 50) - 0.4), h = max(water - 0.02, y - 0.02 - step(0.7, 2.6, d) * 0.3), th = 0.07 + 0.09 * r(q + 60), loop = (w, e) => Array.from({ length: n }, (_, j) => { const t = a + (j / n) * TAU, R = s * w * (0.7 + 0.45 * pick(j, q, i)), u = cos(t) * R, v = sin(t) * R; return [p[0] + u, h + e + u * tilt + v * tilt * 0.6, p[1] + v]; }); k.prism(loop(1, -0.03), loop(0.9, th), ['chalk', blend(INK.chalk, DAMP, 0.6 * r(q + 70) * step(0.6, 2.4, d))], { b: 0.018 }); }
    if (r(80) < 0.4 * much) { const d = 0.9 + 3 * r(81), p = put(d, r(82)); if (free(p)) { const s = 0.1 + 0.32 * r(83) ** 2; k.lump([p[0], max(water, y < 0.7 ? -0.2 : water), p[1]], [s, s * 0.7, s * 0.8], i + 3, ['stone', r(84) < 0.5 ? INK.stone : INK.wall], { detail: 2, a: r(85) * 6, flat: 0.9 }); } }
    if (y < 0.7 && r(90) < 0.07 * much) { const p = put(0.8 + 1.2 * r(91), r(92)); if (free(p)) shell(k, p, r(93) * TAU, 0.16 + 0.16 * r(94), -0.02 + y); }
    if (y > 1.2 && r(95) < 0.34 * much) { const p = put(1.8 + 1.6 * r(96), r(97)), s = 0.55 + 1.1 * r(98); if (free(p)) k.lump([p[0], water + 0.05, p[1]], [s, s * (0.7 + 0.6 * r(99)), s * 0.85], i * 3 + 1, ['chalk', r(100) < 0.5 ? INK.pale : INK.sand], { detail: 4, a: r(101) * 6 }); }
  }
}
// points every metre or so along a loop, each with the way out of it
function around(P, y, every = 1.05) {
  const A = P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? 1 : -1, out = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], d = len(p, q), n = max(1, round(d / every)); for (let j = 0; j < n; j++) { const [x, z] = lerp(p, q, j / n); out.push([x, z, (A * (q[1] - p[1])) / d, (-A * (q[0] - p[0])) / d, y]); } });
  const N = out.length, soft = out.map((_, i) => { let u = 0, v = 0; for (let j = -2; j <= 2; j++) { const o = out[(i + j + N) % N]; u += o[2]; v += o[3]; } const l = hypot(u, v) || 1; return [u / l, v / l]; }); return out.map((o, i) => [o[0], o[1], ...soft[i], o[4]]);
}
WORKS.bank = (k, p, P, masonry) => {
  const line = around(P, p.y); if (!masonry) { shore(k, line, true); wrack(k, line); return; }
  // a wall stands here. What it stands on is heaped stone
  const L = around(P, max(0, p.y)), water = k.c.water;
  const storm = k.c.lay.port?.slug === 'high-water';
  k.sheet([...L, L[0]].map(([x,z,nx,nz])=>{
    const b=drift(x*.4,z*.4,8);
    const pt=(d,y)=>[x+nx*d,y,z+nz*d];
    // At sea level the two courses are submerged together. Using the
    // high wall's fixed +0.2 m toe here cuts a trench along the quay.
    if(p.y<.75) return [pt(0,p.y-.12),pt(.51,p.y-.16),pt(1.07+b*.44,p.y-.24-.08*b),
      pt(2.4+b,water-.12),pt(5,-1.8)];
    return [pt(0,p.y-.12),pt(.75,p.y-.5),pt(.9+p.y*.12,.2),
      pt(2.4+b,water-.05),pt(5,-1.8)];
  }), ['stone', INK.wall], {
    flip: facing(L), uv: (i,j,q) => [q[0]+q[2]*.6, q[1]*1.2],
    tone: storm ? (u,v,[x,y,z]) => .29 + .49 * step(.14, 4.2, y) + .19 * drift(x*.7, z*.7, 6) : undefined,
  });
  const lay = k.c.lay, wet = L.map(([x, z, nx, nz]) => [x + nx * 2.5, z + nz * 2.5]); L.forEach(([x, z, nx, nz], i) => { const r = (s) => pick(x + s, z, s), d = 1.1 + 2.1 * r(1), q = [x + nx * d, z + nz * d]; if (r(2) < 0.62 && !lay.shapeOf(...q) && !lay.shapeOf(x + nx * (d + 1), z + nz * (d + 1))) { const s = 0.35 + 0.75 * r(3); k.lump([q[0], water + 0.1, q[1]], [s, s * 0.8, s * 0.8], i, ['stone', r(4) < 0.6 ? INK.stone : INK.wall], { detail: 3, a: r(5) * 6 }); } }); k.c.sea?.shore({ x: 0, z: 0 }, wet);
};
// A row descends from the walk into the water. The normal points
// left of the row sequence, so reverse the faces on the right bank.
const facing = ([a, b]) => (b[0] - a[0]) * a[3] - (b[1] - a[1]) * a[2] > 0;
WORKS.sandEdge = () => {};
WORKS.roadBed = (k, b, pos, l, t, y, h, isPan) => {
  const a = angle(b.A, b.C), H = (u) => y + ((h - y) * (u - l)) / (t - l || 1); if (isPan) {
    const both = [1, -1].map((s) => { const N = max(2, ceil((t - l) / 1.05)); return Array.from({ length: N + 1 }, (_, i) => { const u = l + ((t - l) * i) / N, [x, z] = pos(u, s * b.w), [nx, nz] = at([0, 0], a, 0, s); return [x, z, nx, nz, H(u) - 0.018]; }); });
    const wet = both.map((line) => { const w = shore(k, line, false); wrack(k, line.filter((_, i) => i % 2)); return w; }); k.c.sea?.shore({ x: 0, z: 0 }, [...wet[0], ...wet[1].reverse()]); return;
  }
  // A raised causeway steps out into the water. On its low end the
  // same shoulder must stay below the tread, including the full tongue
  // buried inside the landing. Otherwise it cuts a line across the room.
  const N=max(2,ceil((t-l)/1.6));
  for(const s of [1,-1]) {
    const rows=Array.from({length:N+1},(_,i)=>{
      const u=l+(t-l)*i/N, top=H(u);
      const point=(d,Y)=>{
        const [x,z]=pos(u,s*(b.w+d));
        return [x,Y,z];
      };
      const toe=min(top-.375,max(.1,top*.4));
      const r=drift(u*.4,b.L,s+2);
      return [point(-.1,top-.13),point(.12,top-.3),point(.4,toe),
        point(1.2+r*1.3,-.4),point(3.4,-2)];
    });
    k.sheet(rows,['stone',INK.wall],{
      flip:s>0, uv:(i,j)=>[i*1.6,j*1.2],
      tone:k.c.lay.port?.slug === 'high-water' ? (u,v,p)=>.37+.57*step(.1,5,p[1]) : undefined,
    });
    for(let i=0;i<N*1.4;i++) {
      const u=l+(t-l)*pick(i,b.L,s), d=.9+1.5*pick(i,s,4);
      const [x,z]=pos(u,s*(b.w+d)), r=.35+.6*pick(i,7,s);
      if(!k.c.lay.shapeOf(x,z)) k.lump([x,k.c.water,z],[r,r*.8,r*.85],i+5,
        ['stone',INK.stone],{detail:3,a:i});
    }
  }
  k.c.sea?.shore({ x: 0, z: 0 }, [pos(l, b.w + 1.7), pos(t, b.w + 1.7), pos(t, -b.w - 1.7), pos(l, -b.w - 1.7)]);
};

/* ---------- planks and flags ---------- */
export const plankInk = (s, t) => { const k = 0.68 + 0.17 * s, base = t < 0.1 ? [0.35, 0.28, 0.215] : t > 0.95 ? [0.44, 0.39, 0.33] : [0.42, 0.33, 0.25]; return ['wood', base.map((v, i) => v * k * (i === 2 ? 0.94 + 0.12 * t : 1))]; };
// floors that are not what the plan of the level is drawn in: a pan of salt, black flags the sea comes over, stone under blown salt, a wheel of pale slabs
// where the last of the water went down: salt left in long turning ridges, damp in the hollows between them
WORKS.whirl = (k, p, R) => {
  const n=240, m=64;
  // A spiral in dry salt. A narrow comb of pale froth marks the
  // leading edge. Keep the same low, continuous surface through the
  // eye so the whole warning lane is visible through the middle.
  const form=(r,t)=>{
    const f=r/R, s=4*(t-1.58*Math.log(.095+f))+.44*sin(3*t+r*.3);
    const edge=step(1,.79,f)*step(0,.19,f);
    const ripple=.35*sin(2.2*r+.54*sin(5*t))+.21*sin(9*t+r*1.31);
    const h=.5+.5*cos(s+.43*sin(s)+ripple);
    const bank=step(.64,.94,h)*(1-step(.975,1,h))*(.5+.5*sin(s));
    return [h,edge*(.91+.09*sin(2*t+r*.21)),bank];
  };
  const strips = Array.from({length:m+1}, (_,i)=>Array.from({length:n}, (_,j)=>{
    const t=j/n*TAU, r=R*(.001+.999*i/m), [h,e]=form(r,t);
    return [p[0]+cos(t)*r,k.y+.022+.03*h*e,p[1]+sin(t)*r];
  }));
  k.sheet(strips, ['crust', INK.salt], {
    around:true, flip:true, uv:(i,j,q)=>[q[0],-q[2]],
    tint:(u,v,q)=>{
      const x=q[0]-p[0], z=q[2]-p[1], r=hypot(x,z);
      const [h,e,bank]=form(r,Math.atan2(z,x));
      const silt=e*step(.64,.16,h), wash=e*(step(.48,.94,h)+1.27*bank);
      const streak=.5+.5*sin(5.3*r+drift(x*.32,z*.32,14)*5);
      const pale=1+wash*(.115+.12*streak);
      return pan(q[0],q[2]).map((c,i)=>c*(pale-silt*([.74,.59,.53][i]-.117*streak)));
    }
  });
};
// a wind rose let into the paving: sixteen points, every one half pale and half dark, inside its rings
WORKS.rose = (k, p, R) => {
  const pale = ['chalk', [0.62, 0.57, 0.47]], dark = ['stone', [0.25, 0.24, 0.21]], line = ['stone', [0.1, 0.098, 0.09]], q = (r, t) => at(p, t, r);
  for (const [r, w, c] of [[R * 1.02, 0.34, line], [R * 0.93, 0.12, line], [R * 0.66, 0.16, line], [R * 0.42, 0.2, line], [R * 0.4, 0.07, pale]]) k.ring(p, r, w, 0.012, 0.006, c, 0, 360, 128);
  for (let i = 0; i < 64; i++) { const t = (i / 64) * TAU; k.slab([q(R * 0.935, t - 0.006), q(R * (i % 4 ? 0.975 : 1.01), t - 0.006), q(R * (i % 4 ? 0.975 : 1.01), t + 0.006), q(R * 0.935, t + 0.006)], 0.012, 0.006, line); }
  for (const [m, off, L, half, y] of [[8, 0.5, 0.64, 0.19, 0.004], [4, 0.5, 0.8, 0.3, 0.009], [4, 0, 0.92, 0.34, 0.014]]) for (let i = 0; i < m; i++) { const t = ((i + off) / m) * TAU, i0 = R * (m === 8 ? 0.2 : 0.17), tip = q(R * L, t); for (const e of [-1, 1]) { const s = q(i0, t + e * half), o = q(R * L * 1.03, t), u = q(i0 * 1.12, t + e * half * 1.16); k.slab([p, o, u], y, 0.003, line); k.slab([q(0.1, t), tip, s], y + 0.004, 0.004, e > 0 ? pale : dark); } }
};
// The floor of each fighting deck is a single laid surface. Traffic
// scours the boards on the way to the gallery. The gun beds and the
// strip by the chains remain tarred and take the darkest rain.
function deckInk(part,i,j,top) {
  const ink=plankInk(pick(i,j,7),pick(i,j,8));
  const yard=part.id==='muster-yard';
  if (!yard && part.id!=='quarterdeck') return ink;
  const [a,,b]=top[0], [u,,v]=top[top.length>>1];
  const x=Math.abs((a+u)*.5-part.x), z=(b+v)*.5-part.z;
  const side=step(16,25,x), aft=step(17,25,-z), worn=1-step(5,13,x);
  const grain=drift(x*.16,z*.23,yard?8:9);
  const tone=1+.29*(grain-.5)+.13*worn-.27*side-.16*aft;
  return ['wood',ink[1].map((c,n)=>c*tone*(1+n*(.034*worn+.051*side)))];
}

const WET_STONE = new Set(['high-water', 'behind-the-veil']), FLOOR = { 'capstan-court': 'salt', 'foundation-raft': 'slate', 'lantern-foot': 'rings', 'sighting-table': 'rings', 'warping-ground': 'dusted' };
export const floorOf = (k) => FLOOR[k.part.id] ?? (k.masonry && WET_STONE.has(k.c.lay.port?.slug) ? 'slate' : k.part.surface);
WORKS.floorOf = floorOf;
const inside = (Q, P, A) => { for (let i = 0; i < P.length && Q.length > 2; i++) { const a = P[i], b = P[(i + 1) % P.length], u = (b[1] - a[1]) * A, v = -(b[0] - a[0]) * A; Q = clip(Q, u, v, a[0] * u + a[1] * v); } return Q; };
WORKS.paving = (k, P, wood) => {
  const kind = floorOf(k), A0 = P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? 1 : -1;
  if (kind === 'salt') { crust(k, P, k.y); return; } const mat = kind === 'slate' || kind === 'dusted' ? kind : 'stone'; if (kind === 'slate') wood = false;
  // Keep the buried face of a board or flag at least one distance
  // cell below its surface. Thin faces otherwise collapse beneath the
  // dark bed between the joints, leaving black streaks across a deck.
  const [x0, x1] = range(P, 0), [z0, z1] = range(P, 1), y = k.y, L = k.lot(wood ? 'wood' : mat), S = T.ShapeUtils.triangulateShape(P.map(([x, z]) => new T.Vector2(x, z)), []), id = P.map(([x, z]) => L.v([x, y - .145, z], [0, 1, 0], wood ? [0.012, 0.011, 0.01] : [0.05, 0.055, 0.052], 1, x, z)), A = P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0); for (const [a, b, c] of S) A > 0 ? L.t(id[a], id[c], id[b]) : L.t(id[a], id[b], id[c]);
  if (kind === 'rings') { const o = [k.part.x, k.part.z], R = max(...P.map((p) => len(o, p))); for (let r = 0.4, i = 0; r < R; i++) { const w = i % 3 === 2 ? 0.8 : 2.7, n = max(8, round((r + w / 2) * TAU / (w < 1 ? 1.7 : 3.4))), t0 = (i % 2) * 0.5; for (let j = 0; j < n; j++) { const a = ((j + t0) / n) * TAU + 0.018 / r, b = ((j + 1 + t0) / n) * TAU - 0.018 / r, m = min(9, max(2, ceil((b - a) * 14))), arc = (q) => Array.from({ length: m + 1 }, (_, e) => { const t = a + ((b - a) * e) / m; return [o[0] + cos(t) * q, o[1] + sin(t) * q]; }), Q = inside([...arc(r + 0.02), ...arc(r + w - 0.02).reverse()], P, A0); if (Q.length < 3) continue; const h = y - 0.004 - 0.012 * pick(i, j), c = (w < 1 ? [0.4, 0.35, 0.27] : [0.74, 0.67, 0.55]).map((v) => v * (0.78 + 0.34 * pick(i, j, 7))); if (Q.length > 8) { const T = Q.map(([u, v]) => [u, h, v]); k.polygon(Q.reduce((s, p, i) => { const q = Q[(i + 1) % Q.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? T.reverse() : T, ['chalk', c]); } else k.prism(Q.map(([u, v]) => [u, y - 0.085, v]), Q.map(([u, v]) => [u, h, v]), ['chalk', c], { b: 0.03, tone: 1 }); } r += w; } return; }
  const sett = kind === 'slate'; const lie = wood && x1 - x0 > (z1 - z0) * 1.12, along = lie ? 0 : 1, over = 1 - along, a0 = [x0, z0][over], a1 = [x1, z1][over], b0 = [x0, z0][along], b1 = [x1, z1][along], half = (Q, d, s, t) => (d ? clip(Q, 0, s, s * t) : clip(Q, s, 0, s * t));
  for (let i = 0, x = a0; x < a1; i++) {
    const w = wood ? 0.34 + 0.17 * pick(i, a0) : sett ? 0.95 + 0.75 * pick(i, 3) : 1.25 + 0.55 * pick(i, 3), row = half(half(P, over, 1, x + w - (wood ? 0.022 : 0.03)), over, -1, x); x += w; if (row.length < 3) continue;
    for (let j = 0, z = b0 - (wood ? 6 : 2) * pick(i, 5); z < b1; j++) { const l = wood ? 3.4 + 3.6 * pick(i, j, 1) : sett ? 0.9 + 1.5 * pick(i, j, 1) : 1.3 + 1.5 * pick(i, j, 1), Q = half(half(row, along, 1, z + l - (wood ? 0.02 : 0.03)), along, -1, z); z += l; if (Q.length < 3) continue; const e = (pick(i, j, 2) - 0.5) * (wood ? 0.022 : 0.035), lo = y - 0.209, hi = y - 0.004 + min(0, e) * 0.5, tx = sett ? 0.03 * (pick(i, j, 11) - 0.5) : 0, tz = sett ? 0.03 * (pick(i, j, 12) - 0.5) : 0, c0 = Q[0], skew = sett ? 0.07 : 0, R = skew ? Q.map(([u, v], q) => [u + skew * (pick(i, j, q) - 0.5), v + skew * (pick(j, i, q + 9) - 0.5)]) : Q, base = R.map(([u, v]) => [u, lo, v]), top = R.map(([u, v]) => [u, hi - 0.008 * sett + (u - c0[0]) * tx + (v - c0[1]) * tz, v]); k.prism(base, top, wood ? deckInk(k.part,i,j,top) : sett ? ['slate', [0.21, 0.22, 0.215].map((v, q) => v * (0.84 + 0.34 * pick(i, j, 7)) * (q === 2 ? 0.9 + 0.2 * pick(i, j, 8) : 1))] : [mat, INK.stone.map((v) => v * (0.72 + 0.5 * pick(i, j, 7)))], { b: wood ? 0.012 : 0.03, tone: 1 }); }
  }
};
WORKS.treads = (k, b, pos, l, t, y, h, wood, N, i) => {
  // Dark mortar behind the narrow joints. Its upper face sits below
  // each tread and follows the same rise and later relief as the walk.
  const slope = abs(y - h) > 0.01, per = slope ? 1 : 2, n = N * per;
  if (!wood) k.rake(pos(l), pos(t), b.w * 2 - .08, y - .46, h - .46, .26, ['stone', INK.wall.map(v => v * .38)]);
  for (let j = 0; j < n; j++) {
    const s = l + ((t - l) * j) / n, e = l + ((t - l) * (j + 1)) / n, top = y + ((h - y) * (floor(j / per) + 0.5)) / N - 0.016, r = pick(j, b.L, i);
    if (wood) { const o = slope ? 0 : 0.22 * (r - 0.35), q = slope ? 0 : 0.22 * (pick(j, 3, b.L) - 0.35), sk = slope ? 0 : 0.03 * (pick(j, 9) - 0.5), dip = 0.018 * pick(j, 4), L = [pos(s + 0.012, -b.w - o), pos(e - 0.012 + sk, -b.w - o), pos(e - 0.012 - sk, b.w + q), pos(s + 0.012, b.w + q)]; k.prism(L.map(([x, z]) => [x, k.y + top - 0.13, z]), L.map(([x, z]) => [x, k.y + top - dip, z]), plankInk(pick(j, i, 7), pick(j, i, 8)), { b: 0.014, tone: 1 }); }
    else { const c = slope ? 1 : 2 + floor(b.w / 1.4); for (let q = 0; q < c; q++) { const u = -b.w + ((2 * b.w) * (q + (j % 2 && q ? 0.18 : 0))) / c, v = -b.w + ((2 * b.w) * (q + 1 + (j % 2 && q < c - 1 ? 0.18 : 0))) / c, L = [pos(s + 0.015, u + 0.012), pos(e - 0.015, u + 0.012), pos(e - 0.015, v - 0.012), pos(s + 0.015, v - 0.012)], f = 0.03 * pick(j, q, 4); k.prism(L.map(([x, z]) => [x, k.y + top - 0.3, z]), L.map(([x, z]) => [x, k.y + top - f, z]), ['stone', INK.stone.map((V) => V * (0.75 + 0.5 * pick(j, q, 6)))], { b: 0.035, tone: 1 }); } }
  }
};
export { around, wrack, clip };
void sqrt; void sin;

// a trench that a chain has cut: raked sides, a damp floor and broken plates thrown up along it
WORKS.furrow = (k, p, q, w) => { const a = angle(p, q), L = len(p, q), n = max(6, round(L / 1.1)), P = (u, v, y) => { const [x, z] = at(p, a, u, v); return [x, k.y + y, z]; }, D = [0.3, 0.26, 0.21], rows = Array.from({ length: n + 1 }, (_, i) => { const u = (L * i) / n, f = min(1, min(i, n - i) / 3), W = w * 0.5 * (0.25 + 0.75 * f) * (0.8 + 0.4 * drift(u * 0.4, p[0], 3)); return [-1.55, -1.12, -0.8, -0.3, 0.3, 0.8, 1.12, 1.55].map((e, j) => P(u, e * W, [0.003, 0.085, 0.02, 0.006, 0.006, 0.02, 0.085, 0.003][j] * (0.6 + 0.8 * drift(u * 0.9, j, 6)))); }); k.sheet(rows, ['crust', INK.salt], { uv: (i, j, r) => [r[0], -r[2]], flip: true, tint: (u, v) => blend(INK.salt, D, 0.75 * step(0.42, 0.2, abs(v - 0.5))) }); for (let i = 0; i < n * 1.3; i++) { const u = L * pick(i, w), s = pick(i, L) < 0.5 ? -1 : 1, r = 0.2 + 0.32 * pick(i, 3), c = P(u, s * w * (0.52 + 0.16 * pick(i, 5)), 0); k.lump(c, [r * 1.5, 0.12 + r * 0.35, r], i, ['chalk', INK.salt], { detail: 2, a: i, flat: 0.55 }); } };
