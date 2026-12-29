// The shadows far off. The sun never moves over a level, so what everything still throws on the ground can be drawn once, when the
// level opens, for all of it at a time. The sharp picture (shadow.js) hangs only over the ground near the hero; where it ends this
// one takes over, a little coarser, so that no shadow comes out of nothing as he walks. Both look along the same light and differ
// only in where they lie and how they are turned: a place in the one is found from its place in the other (gfx.js), without a
// matrix of its own at every point.
import { T, FARSHADE } from './gfx.js';
import { height } from './lift.js';

const ROUND = 13, // metres past the edge of each island
  WALL = 20, // how high a wall or a column still has shadows of its own
  HANG = 9, // and how far below the ground its underside is seen
  TALL = 40, // how far towards the sun something may stand and still throw its shadow here
  DEEP = 5, // and a little room on the other side
  LONG = 4096, // points along a side, at most
  TURNS = 48;

const v = new T.Vector3(), o = new T.Vector3(), nx = new T.Vector3(), ny = new T.Vector3(), M = new T.Matrix4();

// two directions across the light, turned by roll
export function across(L, roll, X, Y) {
  v.set(0, 1, 0).cross(L).normalize();
  o.copy(L).cross(v);
  X.copy(v).multiplyScalar(Math.cos(roll)).addScaledVector(o, Math.sin(roll));
  Y.copy(L).cross(X);
}

// The smallest box round the whole level as the sun sees it, and the size of one point in it.
export function frame(places, L, points, built = false) {
  const P = [], X = new T.Vector3(), Y = new T.Vector3();
  for (const p of places)
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, r = (p.bound ?? p.r) + ROUND, x = p.x + r * Math.cos(a), z = p.z + r * Math.sin(a);
      const y = built ? (p.y ?? 0) : height(x, z);
      P.push(new T.Vector3(x, y - HANG, z), new T.Vector3(x, y + WALL, z));
    }
  const span = d => P.reduce(([a, b], p) => [Math.min(a, p.dot(d)), Math.max(b, p.dot(d))], [Infinity, -Infinity]);
  let best = null;
  for (let i = 0; i < TURNS; i++) {
    const roll = i * Math.PI / TURNS;
    across(L, roll, X, Y);
    const [a0, a1] = span(X), [b0, b1] = span(Y), w = a1 - a0, h = b1 - b0;
    if (!best || w * h < best.w * best.h) best = { roll, w, h, x: (a0 + a1) / 2, y: (b0 + b1) / 2 };
  }
  const t = Math.max(Math.sqrt(best.w * best.h / points), Math.max(best.w, best.h) / LONG), [z0, z1] = span(L);
  return { ...best, t, dir: L.clone(), top: z1 + TALL, deep: z1 - z0 + TALL + DEEP, across: Math.ceil(best.w / t), up: Math.ceil(best.h / t) };
}

export class FarShade {
  constructor(sun, plate, free) {
    Object.assign(this, { sun, plate, free });
    this.camera = new T.OrthographicCamera();
    this.camera.matrixAutoUpdate = this.camera.matrixWorldAutoUpdate = false;
    this.frustum = new T.Frustum();
    this.X = new T.Vector3();
    this.Y = new T.Vector3();
    this.due = false;
  }
  // world: a level whose shadows are kept whole, or nothing
  open(world) {
    this.dispose();
    this.world = world;
    this.due = !!world;
    this.set = false;
  }
  dispose() {
    this.free(this.map);
    this.map = this.box = null;
    this.drawn = false;
  }
  // everything that stands in the level has been put out for this frame, seen or not
  ready() {
    this.set = this.due;
  }
  bake(pass, L, high) {
    if (!this.due || !this.set) return;
    this.due = this.set = false;
    this.dispose();
    const sh = this.sun.shadow, n = sh.mapSize.x, F = (this.box = frame(this.world.lay.P, L, n * n, !!this.world.lay.ground)), c = this.camera;
    this.map = this.plate(F.across, F.up);
    across(L, F.roll, this.X, this.Y);
    c.right = -(c.left = -F.across * F.t / 2);
    c.top = -(c.bottom = -F.up * F.t / 2);
    c.near = 0;
    c.far = F.deep;
    c.updateProjectionMatrix();
    c.matrixWorld.makeBasis(this.X, this.Y, L);
    v.set(0, -high, 0).addScaledVector(this.X, F.x).addScaledVector(this.Y, F.y).addScaledVector(L, F.top);
    c.matrixWorld.setPosition(v);
    c.position.copy(v);
    c.matrixWorldInverse.copy(c.matrixWorld).invert();
    this.frustum.setFromProjectionMatrix(M.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse));
    const was = [sh.camera, sh._frustum, sh.mapSize.x, sh.mapSize.y];
    sh.camera = c;
    sh._frustum = this.frustum;
    sh.mapSize.set(F.across, F.up);
    try {
      pass(this.map, [this.world.g]);
      this.drawn = true;
    } finally {
      [sh.camera, sh._frustum] = was;
      sh.mapSize.set(was[2], was[3]);
    }
  }
  // from a place in the near picture to the same place in this one. near: { box, w, h, top, deep }
  fit(near, L, soft) {
    const F = this.box, B = near?.box, f = FARSHADE.fit;
    f[3] = 0;
    if (!this.drawn || !B || F.dir.dot(L) < 0.999999) return false;
    across(L, B.roll, nx, ny);
    const W = B.t * near.w, H = B.t * near.h, w = F.across * F.t, h = F.up * F.t;
    [[this.X, F.x, w], [this.Y, F.y, h]].forEach(([d, at, size], i) => {
      const a = nx.dot(d), b = ny.dot(d);
      f[i * 4] = W * a / size;
      f[i * 4 + 1] = H * b / size;
      f[i * 4 + 2] = ((B.x - W / 2) * a + (B.y - H / 2) * b - at) / size + 0.5;
    });
    f[8] = near.deep / F.deep;
    f[9] = (F.top - near.top - 1.1 * F.t) / F.deep; // a coarser point needs a little more room before its shadow starts
    f[10] = soft / w;
    f[11] = soft / h;
    f[3] = 1;
    return true;
  }
}
