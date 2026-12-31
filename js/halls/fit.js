// Does it all fit together? While a level is being built for a test, every stone, model, candle and chain is written down here, and faults()
// says what no mason would have left: see docs/BUILDING_LEVELS.md for the rules. The game itself never records anything.
import { contains, polygon } from '../editor/geometry.js';

const { abs, max, min, hypot, floor, round } = Math;
const TOUCH = 0.07; // stones this near to each other touch: joints are a centimetre or two
const CELL = 3;

export const record = () => ({ stones: [], feet: [], hung: [], rests: [], ends: [], decks: [], stands: [], seams: [], circles: [], approaches: [], openings: [] });

// A stone is a box: its middle c, its three axes A (unit, in rows) and half its size along each. more: what it is, and whose
const axis = (m, i) => [m[i * 4], m[i * 4 + 1], m[i * 4 + 2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export function stone(fit, lo, hi, matrix, at, more) {
  const A = [0, 1, 2].map((i) => axis(matrix, i)), h = lo.map((v, i) => (hi[i] - v) / 2), m = lo.map((v, i) => (hi[i] + v) / 2);
  const c = [0, 1, 2].map((k) => at[k] + A[0][k] * m[0] + A[1][k] * m[1] + A[2][k] * m[2]), r = [0, 1, 2].map((k) => abs(A[0][k]) * h[0] + abs(A[1][k]) * h[1] + abs(A[2][k]) * h[2]);
  const s = { c, A, h, r, ...more }; fit.stones.push(s); return s;
}
// How far apart two boxes are along the direction that parts them best. Below 0 they overlap
function apart(a, b) {
  const d = [0, 1, 2].map((k) => b.c[k] - a.c[k]); let most = -Infinity;
  const L = [...a.A, ...b.A]; for (const p of a.A) for (const q of b.A) { const x = cross(p, q), l = hypot(...x); if (l > 1e-3) L.push(x.map((v) => v / l)); }
  for (const n of L) { let g = abs(dot(d, n)); for (let i = 0; i < 3; i++) g -= a.h[i] * abs(dot(a.A[i], n)) + b.h[i] * abs(dot(b.A[i], n)); if (g > most) most = g; }
  return most;
}
// How far a place lies outside a box
function outside(s, p) { const d = [0, 1, 2].map((k) => p[k] - s.c[k]); return hypot(...s.A.map((n, i) => max(0, abs(dot(d, n)) - s.h[i]))); }

function squares(stones) {
  const grid = new Map(), key = (i, j) => i * 8192 + j;
  stones.forEach((s, n) => { for (let i = floor((s.c[0] - s.r[0] - 0.4) / CELL); i <= floor((s.c[0] + s.r[0] + 0.4) / CELL); i++) for (let j = floor((s.c[2] - s.r[2] - 0.4) / CELL); j <= floor((s.c[2] + s.r[2] + 0.4) / CELL); j++) { const k = key(i, j); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(n); } });
  return { grid, at: (x, z) => grid.get(key(floor(x / CELL), floor(z / CELL))) ?? [] };
}
const place = (p) => p.map((v) => +v.toFixed(1));

export function faults(fit, lay) {
  const { stones } = fit, near = squares(stones), out = [], say = (rule, what, p, more = '') => out.push({ rule, what, at: place(p), more });
  const deck = (x, y, z, d = 0.12) => { const s = lay.shapeOf(x, z); return (s && abs(lay.ground(x, z) - y) < d) || fit.decks.some((q) => abs(q.y - y) < d && inside(q.P, x, z)); };
  const touching = (p, reach, but = () => false) => near.at(p[0], p[2]).map((n) => stones[n]).filter((s) => !but(s) && outside(s, p) <= reach);

  // 0. a colour, a place or a size that is not a number is drawn black, or not at all
  for (const s of stones) if (![...s.c, ...s.r, ...[s.tone ?? 0].flat()].every(Number.isFinite)) say('not a number', s.what ?? 'stone', s.c.map((v) => v || 0));

  // Two walls can share a foundation and still leave a slit of sky. Sample
  // the runs a builder marked as closed, including the upper courses.
  for (const { what, a, b } of fit.seams ?? []) {
    const d = a.map((v, i) => b[i] - v), n = Math.max(1, Math.ceil(hypot(...d) / 0.1));
    for (let i = 0; i <= n; i++) {
      const p = a.map((v, j) => v + i / n * d[j]);
      if (!touching(p, TOUCH).length) { say('open seam', what, p); break; }
    }
  }
  // 1. nothing floats: whatever touches belongs together, and every such heap has to reach a floor, or the rock under one
  const root = stones.map((_, i) => i), find = (i) => { while (root[i] !== i) i = root[i] = root[root[i]]; return i; };
  for (const L of near.grid.values()) for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j], p = stones[a], q = stones[b]; if (find(a) === find(b)) continue;
    if (abs(p.c[0] - q.c[0]) > p.r[0] + q.r[0] + TOUCH || abs(p.c[1] - q.c[1]) > p.r[1] + q.r[1] + TOUCH || abs(p.c[2] - q.c[2]) > p.r[2] + q.r[2] + TOUCH) continue;
    if (apart(p, q) <= TOUCH) root[find(a)] = find(b);
  }
  const heaps = new Map(); stones.forEach((s, i) => { const k = find(i); if (!heaps.has(k)) heaps.set(k, []); heaps.get(k).push(s); });
  const onFloor = (s) => { const y = s.c[1] - s.r[1], top = s.c[1] + s.r[1]; return [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]].some(([u, v]) => { const x = s.c[0] + u * s.r[0] * 0.9, z = s.c[2] + v * s.r[2] * 0.9, f = lay.shapeOf(x, z) ? lay.ground(x, z) : undefined; return (f !== undefined && y < f + 0.12 && top > f - 0.12) || fit.decks.some((q) => y < q.y + 0.12 && top > q.y - 0.12 && inside(q.P, x, z)); }); };
  for (const H of heaps.values()) if (!H.some((s) => s.what === 'adrift' || onFloor(s))) { const s = H.reduce((a, b) => (a.c[1] < b.c[1] ? a : b)); say('floats', s.what ?? 'stone', s.c, `${H.length} pieces`); }

  // 2. an arch or a rib comes down on something that carries it. A snapped one is held at its other end, and stops well clear of any wall
  for (const f of fit.feet) {
    const own = (s) => s.of === f.of, carries = f.what === 'rib' ? (s) => /^(pier|corbel|jamb)$/.test(s.what) || /^hall/.test(s.what) : (s) => s.what !== 'rib' && s.what !== 'web', held = touching([f.p[0], f.p[1] - 0.12, f.p[2]], f.reach ?? 0.16, own).some(carries) || deck(...f.p, 0.3);
    if (f.snapped) { if (!held && touching(f.p, 1.2, (s) => own(s) || s.what === 'rib' || s.what === 'web').length) say('stops short', f.what, f.p, 'snapped off right beside something it does not touch'); } else if (!held) say('no footing', f.what, f.p);
  }
  // a wall, a pier and the shafts of a door stand on a floor, or on stones that do
  for (const f of fit.stands) { const p = [f.p[0], f.p[1] - 0.05, f.p[2]]; if (!deck(...f.p, 0.35) && !touching(p, f.r, (s) => s.c[1] - s.r[1] > f.p[1] - 0.04).length) say('stands on nothing', f.what, f.p); }
  // 3. what hangs, hangs from something
  for (const h of fit.hung) if (!touching(h.p, 0.2, (s) => s.of === h.of).length) say('hangs from nothing', h.what, h.p);
  // 4. candles and models stand on something
  for (const r of fit.rests) if (!deck(...r.p, r.reach ?? 0.12) && !touching(r.p, r.reach ?? 0.12, (s) => s.of !== undefined && s.of === r.of).length) say('rests on nothing', r.what, r.p);
  // 5. a balustrade ends at a post, a wall or another balustrade, unless it is broken there
  for (const e of fit.ends) if (!touching(e.p, 0.3, (s) => s.of === e.of).length) say('loose end', e.what, e.p);
  // 6. the hero never walks through anything that reaches from his knees to his head
  // (a model is its box here, which is a little larger than the model; one wider than six metres has a way through it, and needs eyes)
  const seen = new Set(), solidAt = (p) => touching(p, 0, (s) => /^hall/.test(s.what) && (max(s.h[0], s.h[2]) > 3 || outside({ ...s, h: s.h.map((v) => max(0.05, v - 0.3)) }, p) > 0));
  // he goes from the middle of every room to wherever he can get
  const STEP = 0.4, been = new Set(), todo = [], free = (i, j) => { const k = i + ',' + j; if (been.has(k)) return; been.add(k); const x = i * STEP, z = j * STEP; if (!lay.shapeOf(x, z)) return; const o = lay.keep({ x, z }, 0.45); if (hypot(o.x - x, o.z - z) < 0.02) todo.push([i, j]); };
  for (const p of lay.P) { const o = lay.keep({ x: p.x, z: p.z }, 0.45), i = round(o.x / STEP), j = round(o.z / STEP); for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) free(i + a, j + b); }
  while (todo.length) {
    const [i, j] = todo.pop(), x = i * STEP, z = j * STEP; free(i + 1, j); free(i - 1, j); free(i, j + 1); free(i, j - 1);
    const y = lay.ground(x, z) + 0.9; for (const s of solidAt([x, y, z])) { const k = s.of ?? s; if (seen.has(k)) continue; seen.add(k); say('walks through', s.what ?? 'stone', [x, y, z], lay.shapeOf(x, z).id); }
  }
  // 7. from where he sets out he gets to every room, chest, lamp and way out. What lies behind a secret way is left out
  if (lay.B && lay.P.length > 1) {
    const from = lay.plan?.items.find((i) => i.type === 'start') ?? { x: lay.P[0].x, y: lay.P[0].z }, got = new Set(), next = [], can = (i, j) => { const k = i + ',' + j; if (got.has(k)) return; const x = i * STEP, z = j * STEP; if (!lay.shapeOf(x, z)) return; const o = lay.keep({ x, z }, 0.5); if (hypot(o.x - x, o.z - z) < 0.02) { got.add(k); next.push([i, j]); } };
    for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) can(round(from.x / STEP) + a, round(from.y / STEP) + b);
    while (next.length) { const [i, j] = next.pop(); can(i + 1, j); can(i - 1, j); can(i, j + 1); can(i, j - 1); }
    const near_ = (x, z, d) => { const n = Math.ceil(d / STEP); for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) if (hypot(a, b) * STEP <= d && got.has(round(x / STEP) + a + ',' + (round(z / STEP) + b))) return true; return false; };
    const hidden = new Set(lay.P.filter((_, i) => { const L = lay.B.filter((b) => b.a === i || b.b === i); return L.length && L.every((b) => b.way === 'secret'); }).map((p) => p.id)), reached = new Set([...got].map((k) => { const [i, j] = k.split(','); return lay.shapeOf(i * STEP, j * STEP)?.id; }));
    for (const p of lay.P) if (!hidden.has(p.id) && !reached.has(p.id)) say('cut off', p.id, [p.x, p.y, p.z], 'no way to this room');
    for (const q of lay.plan?.items ?? []) if (['treasure', 'exit', 'boss', 'enemy'].includes(q.type) && !hidden.has(q.parent ?? lay.shapeOf(q.x, q.y)?.id) && !near_(q.x, q.y, 2)) say('cut off', q.type, [q.x, 0, q.y], q.name ?? '');
  }
  // A hazard is walkable. Test the whole footprint of a player jumping
  // to the room in Explore, including the edge of a diagonal channel.
  for (const q of lay.plan?.items ?? []) {
    if (q.type !== 'zone' || q.kind !== 'hazard') continue;
    const outline = polygon(q);
    for (const p of lay.P) {
      if (q.parent && q.parent !== p.id) continue;
      const [dx,dz] = p.enter ?? [0, p.boss ? 3.5 : 1.2];
      const {x,z} = lay.keep({ x: p.x + dx, z: p.z + dz }, 0.5);
      if (contains(outline, { x, y: z }, 0.5)) say('unsafe arrival', p.id, [x,lay.ground(x,z),z], q.id);
    }
  }
  // Check the built jambs against the approach, independently of
  // collision. A gate beside a path can leave that path perfectly clear.
  for (const { what, a, b, left, right } of fit.openings ?? []) {
    const dx=b[0]-a[0], dz=b[1]-a[1], length=hypot(dx,dz);
    const ux=right[0]-left[0], uz=right[1]-left[1];
    const x=left[0]+ux/2, z=left[1]+uz/2;
    if (![...a,...b,...left,...right].every(Number.isFinite) || length<TOUCH || hypot(ux,uz)<TOUCH) {
      say('invalid opening',what,[0,0,0],'check the route and both jamb positions');
      continue;
    }
    const t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/(length*length)));
    const offset=hypot(x-a[0]-t*dx,z-a[1]-t*dz);
    const skew=abs(ux*dx+uz*dz)/length;
    if (offset>TOUCH) say('off route',what,[x,lay.ground(x,z),z],offset.toFixed(2)+' m from the approach');
    if (skew>TOUCH) say('skew opening',what,[x,lay.ground(x,z),z],skew.toFixed(2)+' m stagger between jambs');
  }
  // A reachable doorway can have a prop in the track leading to it.
  // Follow the promised route onto the landing in both directions.
  for (const { what, a, b, width = 3 } of fit.approaches) {
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const n = max(1, Math.ceil(hypot(dx,dz) / 0.1));
    for (let i = 0; i <= n; i++) {
      const x = a[0] + dx*i/n, z = a[1] + dz*i/n;
      const q = lay.keep({x,z},width/2);
      if (!lay.shapeOf(x,z) || hypot(q.x-x,q.z-z) > 0.008) {
        say('narrow approach',what,[x,lay.ground(x,z),z],'less than ' + width + ' m clear');
        break;
      }
    }
  }
  // A flood fill can go round an obstacle in an arena. For an explicit
  // fighting circle, test the entire disc including the outermost stride.
  for (const { what, x, z, radius } of fit.circles) {
    const rings = Math.ceil(radius / 0.32);
    scan: for (let i = rings; i >= 0; i--) {
      const r = radius * i / rings, steps = max(1, Math.ceil(r * 2 * Math.PI / 0.24));
      for (let j = 0; j < steps; j++) {
        const a = 2 * Math.PI * j / steps, u = x + Math.cos(a) * r, v = z + Math.sin(a) * r;
        const q = lay.keep({ x: u, z: v }, 0.5);
        if (!lay.shapeOf(u, v) || hypot(q.x - u, q.z - v) > 0.008) {
          say('blocked circle', what, [u, lay.ground(u, v), v], 'inside the ' + (radius * 2) + ' m fighting floor');
          break scan;
        }
      }
    }
  }
  return out;
}
function inside(P, x, z) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if (b > z !== e > z && x < ((d - a) * (z - b)) / (e - b) + a) c = !c; } return c; }
