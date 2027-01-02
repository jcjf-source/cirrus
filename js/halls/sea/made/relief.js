// The rise and fall of the ground. Everything is laid out on level floors, as the plan has it, and bent just before it is put away: the salt
// lies in mounds and hollows, the ways across climb and drop, and where a way goes over a wreck it climbs to her deck. Along the edge of
// every floor, across the full fight circle, round pools and under anything heavy it stays level. The same field is added to the height of the floor he walks on.
import { pick } from './bench.js';
import { berthOf } from './crossings.js';

const { min, max, hypot, floor, ceil, sin, abs, PI, round } = Math, CELL = 0.6, TIER = 0.8; // the pan has settled in shelves, one a shallow stair above the next
// A sample near the rim blends four corners of the grid. Keep the furthest
// corner level too, including the last step up to a cannon or a vent.
const RIM = CELL * Math.SQRT2 + 0.2;
const step = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const val = (x, z, s) => { const i = floor(x), j = floor(z), u = x - i, v = z - j, e = u * u * (3 - 2 * u), f = v * v * (3 - 2 * v), h = (a, b) => pick(a, b, s); return (h(i, j) * (1 - e) + h(i + 1, j) * e) * (1 - f) + (h(i, j + 1) * (1 - e) + h(i + 1, j + 1) * e) * f; };
const within = (P, x, z) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, d] = P[j]; if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) on = !on; } return on; };
const toEdge = (P, x, z) => { let best = Infinity; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, d] = P[j], u = c - a, v = d - b, t = max(0, min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); best = min(best, hypot(x - a - u * t, z - b - v * t)); } return best; };

// Once the loose boards are down, the last stretch to the coffer should
// be visible from the bridge. Let the salt rise either side of that strip.
// The drawn floor and the player's feet both use the resulting grid.
function vaultPath(lay, part) {
  const chest = lay.plan.items.find(q => q.type === 'treasure' && q.parent === part.id);
  if (!chest) return;
  const b = lay.B.find(q => q.way === 'secret' && lay.P[q.b] === part);
  if (!b) return;
  const dx = b.A[0] + b.s1*b.d[0] - chest.x, dz = b.A[1] + b.s1*b.d[1] - chest.y;
  const length2 = dx*dx + dz*dz || 1;
  return (x, z) => {
    const u = x - chest.x, v = z - chest.y;
    const t = max(0, min(1, (u*dx + v*dz)/length2));
    return .38 * max(0, hypot(u - t*dx, v - t*dz) - 1.5 - RIM);
  };
}

export class Relief {
  cell = CELL; // the mesh follows this same grid where the salt has buckled
  rooms = new Map(); ways = new Map();
  constructor(lay) {
    this.lay = lay;
    for (const b of lay.B) {
      // An unbroken granite wall supports this level crown, unlike
      // the lengths of puckered salt and sagging timber either side.
      if (b.id === 'p-storm-breach') continue;
      const y = b.parts[0][2]; if (b.way === 'secret' || b.parts.some((q) => abs(q[2] - y) > 0.01 || abs(q[3] - y) > 0.01)) continue;
      const q = berthOf(b), L = b.s1 - b.s0; let at;
      if (q) { const m = (q.p[0] - b.A[0]) * b.d[0] + (q.p[1] - b.A[1]) * b.d[1], half = q.kind === 'over' ? q.half + 1.4 : q.to + 0.5, u0 = m - half, u1 = m + half, room = min(u0 - b.s0, b.s1 - u1), H = max(0, min(q.kind === 'over' ? 2.7 : 1.5, room * 0.21)); at = { H, on: (t) => H * step(b.s0 + 0.4, u0, t) * (1 - step(u1, b.s1 - 0.4, t)) }; }
      else if (L > 22) { const n = max(1, round(L / 40)), H = min(2.3, (L / n) * 0.055), s = pick(b.A[0], b.A[1]); at = { H, on: (t) => { const e = (t - b.s0) / L; return e <= 0 || e >= 1 ? 0 : H * (0.72 + 0.28 * sin(e * 5 + s * 9)) * sin(PI * n * e) ** 2; } }; }
      if (at) this.ways.set(b.id, { ...at, b });
    }
  }
  // how high the way stands where the wreck lies on it
  deck(id) { return this.ways.get(id)?.H ?? 0; }
  // heavy: [x, z, radius] of what has to stand level
  shape(part, { high, heavy, clear = 0 }) {
    const P = part.outline, x0 = min(...P.map((p) => p[0])), z0 = min(...P.map((p) => p[1])), nx = ceil((max(...P.map((p) => p[0])) - x0) / CELL) + 2, nz = ceil((max(...P.map((p) => p[1])) - z0) / CELL) + 2, H = new Float32Array(nx * nz), s = pick(part.x, part.z) * 90;
    const path = high > 1.5 && vaultPath(this.lay, part);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const x = x0 + i*CELL, z = z0 + j*CELL;
      if (!within(P, x, z)) continue;
      const e = toEdge(P, x, z);
      if (e < 1) continue;
      let h = high * step(.8, 9, e) * (.12 + step(.3, .84, val(x/19, z/19, s)) * (.8 + .4*val(x/8, z/8, s+3)));
      if (clear) h *= step(clear + RIM, clear + RIM + 6, hypot(x-part.x, z-part.z));
      for (const [a,b,r] of heavy) {
        const d = hypot(x-a, z-b);
        if (d < r+5) h *= step(r+.4, r+5, d);
      }
      if (high > 1.5) {
        const n = h/TIER, u = n-floor(n);
        h = TIER * (floor(n) + .35*u + .65*step(.62, .95, u));
      }
      H[j*nx + i] = path ? min(h, path(x,z)) : h;
    }
    this.rooms.set(part.id, { P, x0, z0, nx, nz, H });
  }
  inRoom({ x0, z0, nx, nz, H }, x, z) { const u = (x - x0) / CELL, v = (z - z0) / CELL, i = floor(u), j = floor(v); if (i < 0 || j < 0 || i >= nx - 1 || j >= nz - 1) return 0; const e = u - i, f = v - j, q = j * nx + i; return (H[q] * (1 - e) + H[q + 1] * e) * (1 - f) + (H[q + nx] * (1 - e) + H[q + nx + 1] * e) * f; }
  onWay({b,on},x,z) {
    const u=x-b.A[0],v=z-b.A[1],side=abs(u*b.d[1]-v*b.d[0])-b.w;
    if(side>6) return 0;
    const t=u*b.d[0]+v*b.d[1];
    let h=on(t);
    // The far corner of a slanting salt causeway meets dry land well
    // before its centre does. Ease that shoulder into the actual edge
    // of the bank, using the same rise under the player as on the mesh.
    if(h>0 && b.surface==='stone' && !b.parts[0][2]){
      const end=t-b.s0 < b.s1-t ? b.a : b.b;
      const room=this.lay.P[end];
      if(hypot(x-room.x,z-room.z)<room.bound+4*h){
        h=min(h,toEdge(room.outline,x,z)*.25);
      }
    }
    return h*(side<1.3 ? 1 : 1-step(1.3,6,side));
  }
  // for something that belongs to the room or the way `part`
  of(part) {
    const room = this.rooms.get(part.id); if (room) return (x, z) => this.inRoom(room, x, z);
    const way = this.ways.get(part.id), ends = part.A ? this.lay.P.filter((_, i) => i === part.a || i === part.b).map((p) => this.rooms.get(p.id)).filter(Boolean) : []; if (!way && !ends.length) return null;
    // Bridge tongues extend underneath the landing to absorb diagonal
    // cuts. Keep that hidden deck flat. Moving it up into the crust
    // lets long planks show through a differently triangulated bank.
    return (x, z) => {
      for (const r of ends) if (within(r.P, x, z)) return 0;
      return way ? this.onWay(way, x, z) : 0;
    };
  }
  at(x, z) { for (const r of this.rooms.values()) if (within(r.P, x, z)) return this.inRoom(r, x, z); for (const w of this.ways.values()) { const { b } = w, u = x - b.A[0], v = z - b.A[1]; if (abs(u * b.d[1] - v * b.d[0]) <= b.w + 0.01) { const t = u * b.d[0] + v * b.d[1]; if (t >= b.s0 && t <= b.s1) return this.onWay(w,x,z); } } return 0; }
  // from now on the floor is as high as it looks
  settle() { const { lay } = this, flat = lay.ground; lay.ground = (x, z) => flat(x, z) + this.at(x, z); }
}
