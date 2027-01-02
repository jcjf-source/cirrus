// The floor of a planned level, for a fight. Every rule of the game has its feet at y = 0. On a level with real storeys that stays so:
// blows, warnings and paths are worked out on the flat plan, and only what is drawn is set on the height of the floor below it.
// Here is that height, sampled fine enough for a warning to follow a stair, and the way round walls for whoever is hunting.
const { floor, hypot, min, max, abs, round } = Math;
export const CELL = 0.5;
const BODY = 0.55, // the widest body that still gets through every door
  NEXT = [[1, 0, 5], [-1, 0, 5], [0, 1, 5], [0, -1, 5], [1, 1, 7], [1, -1, 7], [-1, 1, 7], [-1, -1, 7]];

export class FightFloor {
  // world: what stands on the floor (js/world.js). Without one only the plan counts.
  constructor(lay, world) {
    this.lay = lay;
    this.world = world;
    const b = lay.floor.bounds;
    this.x0 = floor(b.x0) - 4;
    this.z0 = floor(b.y0) - 4;
    this.w = Math.ceil((b.x1 + 4 - this.x0) / CELL);
    this.h = Math.ceil((b.y1 + 4 - this.z0) / CELL);
    this.ready = new Uint8Array(this.w * this.h); // 0 not looked at yet, 1 free, 2 in the way
    this.cell = CELL;
    this.y = this.heights();
    this.o = { x: 0, z: 0 };
  }
  square(x, z) {
    const i = floor((x - this.x0) / CELL), j = floor((z - this.z0) / CELL);
    return i < 0 || j < 0 || i >= this.w || j >= this.h ? -1 : j * this.w + i;
  }
  middle(k) {
    return { x: this.x0 + ((k % this.w) + 0.5) * CELL, z: this.z0 + (floor(k / this.w) + 0.5) * CELL };
  }
  // Roads first and rooms over them, the order in which the level itself looks a place up. Then a little beyond every edge, so nothing dips at a railing.
  heights() {
    const { w, h, x0, z0 } = this, Y = new Float32Array(w * h).fill(NaN), { cells } = this.lay.floor;
    for (const c of [...cells].reverse()) {
      const b = c.box;
      for (let j = max(0, floor((b.y0 - z0) / CELL)); j < min(h, (b.y1 - z0) / CELL + 1); j++)
        for (let i = max(0, floor((b.x0 - x0) / CELL)); i < min(w, (b.x1 - x0) / CELL + 1); i++) {
          const p = { x: x0 + (i + 0.5) * CELL, y: z0 + (j + 0.5) * CELL };
          if (within(c.poly, p)) Y[j * w + i] = this.lay.ground?.(p.x, p.y) ?? c.heightAt(p); // a hall may have steps of its own
        }
    }
    for (let ring = 0; ring < 5; ring++) {
      const was = Y.slice();
      for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
        const k = j * w + i;
        if (was[k] === was[k]) continue;
        for (const [a, b] of NEXT) { const y = was[k + b * w + a]; if (y === y) { Y[k] = y; break; } }
      }
    }
    for (let k = 0; k < Y.length; k++) if (Y[k] !== Y[k]) Y[k] = 0;
    return Y;
  }
  // between four samples, exactly as the shader of the warnings does it
  height(x, z) {
    const { w, h, y } = this, u = (x - this.x0) / CELL - 0.5, v = (z - this.z0) / CELL - 0.5;
    const i = max(0, min(w - 2, floor(u))), j = max(0, min(h - 2, floor(v))), a = max(0, min(1, u - i)), b = max(0, min(1, v - j)), k = j * w + i;
    return (y[k] * (1 - a) + y[k + 1] * a) * (1 - b) + (y[k + w] * (1 - a) + y[k + w + 1] * a) * b;
  }
  // a door has opened, or something has been put down
  changed() {
    this.ready.fill(0);
  }
  free(k) {
    if (k < 0) return false;
    if (this.ready[k]) return this.ready[k] === 1;
    const { x, z } = this.middle(k), o = this.o;
    o.x = x;
    o.z = z;
    let ok = this.lay.shapeOf(x, z) != null;
    if (ok) {
      if (this.world) this.world.clampPos(o, BODY);
      else this.lay.keep(o, BODY);
      ok = abs(o.x - x) + abs(o.z - z) < 0.06;
    }
    this.ready[k] = ok ? 1 : 2;
    return ok;
  }
  // Could somebody walk from a to b in a straight line? The ends may stand right against a wall.
  clear(ax, az, bx, bz, slack = 0.8) {
    const d = hypot(bx - ax, bz - az), n = Math.ceil(d / 0.4);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      if (t * d < slack || (1 - t) * d < slack) continue;
      if (!this.free(this.square(ax + (bx - ax) * t, az + (bz - az) * t))) return false;
    }
    return true;
  }
  // Does a straight walk from a place end in this square, with the walls where they really are?
  walks(x, z, k) {
    const m = this.middle(k), d = hypot(m.x - x, m.z - z), n = Math.ceil(d / 0.25), o = { x, z };
    for (let i = 0; i < n; i++) {
      o.x += (m.x - x) / n;
      o.z += (m.z - z) / n;
      if (this.world) this.world.clampPos(o, BODY);
      else this.lay.keep(o, BODY);
    }
    return hypot(m.x - o.x, m.z - o.z) < 0.4;
  }
  // as far from a towards b as the way is clear
  reach(ax, az, bx, bz) {
    const d = hypot(bx - ax, bz - az), n = Math.ceil(d / 0.4);
    let x = ax, z = az;
    for (let i = 1; i <= n; i++) {
      const t = i / n, X = ax + (bx - ax) * t, Z = az + (bz - az) * t;
      if (t * d > 0.8 && !this.free(this.square(X, Z))) break;
      x = X;
      z = Z;
    }
    return { x, z };
  }
  // Does a shot end here, in a wall or over the drop? Not when it is about to reach whoever leans against that wall.
  stops(b, p) {
    const ok = this.free(this.square(b.x, b.z));
    b.out ||= ok; // it may be let go right beside a wall
    return b.out && !ok && hypot(b.x - p.x, b.z - p.z) > 1.3;
  }
  // the free square nearest to a place, or -1
  foothold(x, z) {
    const k = this.square(x, z);
    if (this.free(k)) return k;
    let best = -1, far = Infinity;
    for (let b = -8; b <= 8; b++) for (let a = -8; a <= 8; a++) {
      const q = this.square(x + a * CELL, z + b * CELL), d = a * a + b * b;
      if (d < far && this.free(q)) (best = q), (far = d);
    }
    return best;
  }
  // How far every place within `reach` metres has to walk to get here. Stops early once it has found `to`.
  field(x, z, reach = 36, to) {
    const F = new Field(this, reach), end = to ? this.foothold(to.x, to.z) : -1, k = this.foothold(x, z);
    F.x = x;
    F.z = z;
    if (k >= 0) F.spread(k, end);
    return F;
  }
}

function within(poly, p) {
  let on = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) on = !on;
  }
  return on;
}

class Field {
  constructor(ground, reach) {
    this.ground = ground;
    this.most = round((reach / CELL) * 5);
    this.cost = new Map();
  }
  // squares in the order of their distance: eight lists are enough, since no step costs more than seven
  spread(start, end) {
    const G = this.ground, C = this.cost, L = Array.from({ length: 8 }, () => []);
    C.set(start, 0);
    L[0].push(start);
    for (let d = 0, idle = 0; d <= this.most && idle < 8; d++) {
      const now = L[d % 8];
      idle = now.length ? 0 : idle + 1;
      L[d % 8] = [];
      for (const k of now) {
        if (C.get(k) !== d) continue;
        if (k === end) return;
        for (const [a, b, c] of NEXT) {
          const q = k + b * G.w + a;
          if (d + c >= (C.get(q) ?? Infinity) || !G.free(q)) continue;
          if (a && b && (!G.free(k + a) || !G.free(k + b * G.w))) continue; // not across a corner
          C.set(q, d + c);
          L[(d + c) % 8].push(q);
        }
      }
    }
  }
  // The square to set out from. Somebody can squeeze into a gap that is too narrow for the squares: then it is the nearest one they can walk to
  from(x, z) {
    const own = this.ground.square(x, z);
    return this.cost.has(own) ? own : this.beside(x, z)?.k ?? -1;
  }
  // that square, and whether they are shut in: thrown into a niche that they can't walk out of
  beside(x, z) {
    const G = this.ground;
    const near = [];
    for (let b = -8; b <= 8; b++) for (let a = -8; a <= 8; a++) {
      const k = G.square(x + a * CELL, z + b * CELL);
      if (this.cost.has(k)) near.push([a * a + b * b, k]);
    }
    near.sort((p, q) => p[0] - q[0]);
    const way = near.slice(0, 40).find(([, k]) => G.walks(x, z, k)), to = way ?? near[0];
    return to ? { k: to[1], shut: !way } : null;
  }
  // metres to walk from a place, or Infinity when there is no way within reach
  far(x, z) {
    const k = this.from(x, z), d = k < 0 ? undefined : this.cost.get(k);
    return d === undefined ? Infinity : (d / 5) * CELL;
  }
  // the neighbouring square that is closest to the goal, or the same one when none is
  next(k) {
    const G = this.ground;
    let to = k, d = this.cost.get(k);
    for (const [a, b] of NEXT) {
      const q = k + b * G.w + a, c = this.cost.get(q);
      if (c < d && (!a || !b || (G.free(k + a) && G.free(k + b * G.w)))) (d = c), (to = q);
    }
    return to;
  }
  // The next place to walk to from here: the furthest one along the way that lies in plain sight
  step(x, z, look = 9) {
    const G = this.ground;
    let k = this.from(x, z), best = null;
    if (k < 0) return null;
    if (k !== G.square(x, z)) {
      const m = G.middle(k);
      if (hypot(m.x - x, m.z - z) > 0.5) {
        // a little further on if you can walk there, or a corner would send you to and fro
        const on = this.next(this.next(k));
        return G.walks(x, z, on) ? G.middle(on) : m;
      }
    }
    for (let n = 0; n < look / CELL; n++) {
      const to = this.next(k);
      if (to === k) break;
      k = to;
      const m = G.middle(k);
      if (best && !G.clear(x, z, m.x, m.z)) break;
      best = m;
    }
    return best ?? { x: this.x, z: this.z };
  }
}
