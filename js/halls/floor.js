// The paving of the painted halls: worn flags of every size laid in courses, and the great rings let into them.
import { T, TAU, rng } from '../gfx.js';
import { paint, stone } from '../terrace_parts.js';
import { candlelit } from '../candle_field.js';

const { sin, cos, max, min, sqrt, floor, hypot } = Math;
export const TILE = 15; // metres that one painting of flags covers, for whoever paints flags of their own
const FINE = 12; // and those below

export const lit = (m, key) => {
  const before = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { before.call(m, s, r); candlelit(s, 1, [1.9, 1.14, 0.52], 0.34); };
  m.customProgramCacheKey = () => key;
  return m;
};
// A floor is never of one tone: over the flags lie fields of ten metres and more, a little darker where it stays damp and paler where it is trodden
const mottled = (m, key) => {
  const before = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { before.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    { vec2 g = vCandle.xz; float much = sin(g.x*.29+1.7*sin(g.y*.17))*sin(g.y*.25+1.3*sin(g.x*.19+2.)) + .45*sin(g.x*.71+g.y*.53+2.*sin(g.y*.37))*sin(g.y*.61-g.x*.33);
      diffuseColor.rgb *= (.95+.2*much) * mix(vec3(.95,.99,1.06), vec3(1.05,1.,.93), .5+.4*much); }`); };
  m.customProgramCacheKey = () => key;
  return m;
};
const grey = (R, k = 1, a = 1, vary = 1) => { const v = R(-7, 7) * vary, h = R(-0.07, 0.07) * vary; return `rgba(${(146 * k * (1 + h) + v) | 0},${(135 * k + v * 0.95) | 0},${(123 * k * (1 - h * 1.3) + v * 0.8) | 0},${a})`; };
// soot and the tread of feet, over whatever is there. Drawn again past every edge, so that the painting repeats without a seam
function wear(c, R, S, n, wrap = true) {
  for (let i = 0; i < n; i++) {
    const x = R(S), y = R(S), r = R(0.03, 0.16) * S, col = R() < 0.62 ? '20,15,12' : '196,174,140', a = col[0] === '2' ? R(0.05, 0.13) : R(0.02, 0.06);
    for (const u of wrap ? [-S, 0, S] : [0]) for (const v of wrap ? [-S, 0, S] : [0]) {
      if (x + u + r < 0 || x + u - r > S || y + v + r < 0 || y + v - r > S) continue;
      const g = c.createRadialGradient(x + u, y + v, 0, x + u, y + v, r);
      g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = g; c.fillRect(x + u - r, y + v - r, 2 * r, 2 * r);
    }
  }
}
const grain = (c, R, S, n) => { for (let i = 0; i < n; i++) { const d = R() < 0.6; c.fillStyle = d ? `rgba(26,20,16,${R(0.05, 0.22)})` : `rgba(205,186,154,${R(0.03, 0.12)})`; const w = R(1, 4); c.fillRect(R(S), R(S), w, R(1, 3)); } };
// a crack wanders from one place to another
const crack = (c, R, x, y, u, v, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(x, y); const n = 5; for (let i = 1; i <= n; i++) { const k = i / n, d = hypot(u - x, v - y) * 0.09 * (i < n); c.lineTo(x + (u - x) * k + R(-d, d), y + (v - y) * k + R(-d, d)); } c.stroke(); };

// One stone, once its colour is on: a hewn, pitted face, bites out of the edge, a lip that takes the light on one side and lies in the dark on the
// other. E: its outline, U: how many units of the canvas a metre is. Whoever paints flags of their own may use it as well
export function worn(c, E, R, U, much = 1) {
  const xs = E.map((p) => p[0]), ys = E.map((p) => p[1]), x0 = min(...xs), y0 = min(...ys), w = max(...xs) - x0, h = max(...ys) - y0, area = (w * h) / (U * U), trace = () => { c.beginPath(); E.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
  const blot = (x, y, r, n, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n; i++) { const a = (i / n) * TAU + R(-0.3, 0.3), q = r * R(0.55, 1.15); c.lineTo(x + cos(a) * q, y + sin(a) * q); } c.closePath(); c.fill(); };
  c.save(); trace(); c.clip();
  for (let i = 0, n = area * 34 * much; i < n; i++) { const d = R() < 0.55; blot(x0 + R(w), y0 + R(h), R(0.02, 0.13) * U, 7, d ? `rgba(24,18,15,${R(0.08, 0.28)})` : `rgba(214,196,166,${R(0.05, 0.18)})`); }
  for (let i = 0, n = area * 22 * much; i < n; i++) { const x = x0 + R(w), y = y0 + R(h), r = R(0.005, 0.018) * U; blot(x + r * 0.5, y + r * 0.6, r * 1.3, 5, 'rgba(216,198,168,.22)'); blot(x, y, r, 5, `rgba(18,13,11,${R(0.3, 0.65)})`); }
  // the light lies across the floor from one side
  for (const wide of [1, 0]) for (let i = 0; i < E.length; i++) {
    const [x, y] = E[i], [u, v] = E[(i + 1) % E.length], l = hypot(u - x, v - y) || 1, k = ((v - y) * 0.6 - (u - x) * 0.8) / l;
    c.lineWidth = (wide ? 0.07 : 0.026) * U; c.strokeStyle = k > 0 ? `rgba(222,204,174,${k * (wide ? 0.1 : 0.34)})` : `rgba(14,10,8,${-k * (wide ? 0.26 : 0.5)})`; c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.stroke();
  }
  for (const [x, y] of E) if (R() < 0.13 * much) { const r = R(0.025, 0.1) * U; blot(x + r * 0.22, y + r * 0.26, r * 1.12, 8, 'rgba(210,190,158,.4)'); blot(x, y, r, 8, 'rgba(26,20,16,.86)'); }
  c.restore();
}

let flags;
export function paving() {
  if (flags) return flags;
  const S = 2048, M = S / FINE, R = rng(9127), c = paint(S);
  c.fillStyle = '#30271e'; c.fillRect(0, 0, S, S);
  // The courses wander a little, and the wander repeats with the painting
  const wob = (y, x) => (sin((x / S) * TAU * 3 + y * 0.031) + 0.7 * sin((x / S) * TAU * 7 + y * 0.017)) * (y % S < 1 || S - y < 1 ? 0 : 0.045 * M);
  // one stone from its corners: worn edges, now and then broken into pieces that have moved apart
  const flag = (P0) => {
    const xs = P0.map((p) => p[0]), x0 = min(...xs), x1 = max(...xs), seed = R(1e6) | 0, tone = R(0.8, 1.06), broken = R();
    for (const u of [0, ...(x1 > S ? [-S] : []), ...(x0 < 0 ? [S] : [])]) {
      const Q = rng(seed); c.save(); c.translate(u, 0);
      let parts = [P0];
      const cutUp = (P) => { // from a place on one side to a place on another
        const n = P.length, i = Q(n) | 0, j = (i + (n < 5 ? 2 : 1 + (Q(n - 2) | 0))) % n, on = (k) => { const a = P[k], b = P[(k + 1) % n], t = Q(0.25, 0.75); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
        if (i === j) return [P]; const p = on(i), q = on(j), A = [p], B = [q];
        for (let k = (i + 1) % n; ; k = (k + 1) % n) { A.push(P[k]); if (k === j) break; } A.push(q);
        for (let k = (j + 1) % n; ; k = (k + 1) % n) { B.push(P[k]); if (k === i) break; } B.push(p);
        return [A, B];
      };
      if (broken < 0.36) parts = parts.flatMap(cutUp); if (broken < 0.15) parts = parts.flatMap(cutUp);
      for (const P of parts) {
        const mx = P.reduce((t, p) => t + p[0], 0) / P.length, my = P.reduce((t, p) => t + p[1], 0) / P.length, small = parts.length > 1, g = small ? Q(0.4, 1.4) : Q(0.7, 1.8), t = tone * (small ? Q(0.93, 1.07) : 1);
        const E = []; P.forEach(([X, Y], i) => { // drawn in from the joint, each side a little uneven, corners worn round
          const [U, V] = P[(i + 1) % P.length], d = hypot(U - X, V - Y), n = max(2, (d / 26) | 0);
          for (let k = 0; k < n; k++) { const f = (k + (k ? Q(-0.25, 0.25) : 0)) / n, px = X + (U - X) * f, py = Y + (V - Y) * f, l = hypot(px - mx, py - my) || 1, pull = g + (k ? Q(0, 1.7) : Q(2, 6)); E.push([px - ((px - mx) / l) * pull, py - ((py - my) / l) * pull]); }
        });
        c.beginPath(); E.forEach(([X, Y], i) => (i ? c.lineTo(X, Y) : c.moveTo(X, Y))); c.closePath(); c.fillStyle = grey(Q, t, 1, 0.4); c.fill(); c.save(); c.clip();
        const a = Q(TAU), r = 0.6 * hypot(x1 - x0, 60), sag = Q(0.06, 0.2), f = c.createLinearGradient(mx - cos(a) * r, my - sin(a) * r, mx + cos(a) * r, my + sin(a) * r);
        f.addColorStop(0, `rgba(214,196,168,${sag * 0.55})`); f.addColorStop(0.5, 'rgba(0,0,0,0)'); f.addColorStop(1, `rgba(14,10,8,${sag})`); c.fillStyle = f; c.fillRect(mx - 3 * r, my - 3 * r, 6 * r, 6 * r);
        c.lineWidth = 9; c.strokeStyle = 'rgba(20,15,12,.28)'; c.stroke(); c.lineWidth = 4; c.strokeStyle = `rgba(206,186,156,${Q(0.05, 0.2)})`; c.stroke(); // a dark hollow along the joint and a worn lip
        worn(c, E, Q, M, 0.3);
        if (!small && Q() < 0.3) { c.strokeStyle = 'rgba(18,13,11,.8)'; const [i, j] = [E[Q(E.length) | 0], E[Q(E.length) | 0]]; crack(c, Q, ...i, ...j, 2.6); }
        c.restore();
      }
      c.restore();
    }
  };
  const rows = []; let y = 0; while (y < S) { let h = (R() < 0.24 ? R(0.38, 0.55) : R() < 0.3 ? R(1.35, 1.75) : R(0.66, 1.15)) * M; if (S - y - h < 0.38 * M) h = S - y; rows.push([y, h]); y += h; }
  for (const [y0, h] of rows) {
    const cuts = []; { let x = 0; const q = h < 0.6 * M ? 0.62 : h > 1.3 * M ? 1.3 : 1; while (x < S) { let w = R(0.7, 1.9) * q * M; if (S - x - w < 0.7 * M) w = S - x; cuts.push([x, w, R(-0.13, 0.13) * M, R(-0.13, 0.13) * M]); x += w; } } const x0 = R(S);
    cuts.forEach(([x, w, t0, b0], i) => { // neighbours share their leaning joint
      const [, , t1, b1] = cuts[(i + 1) % cuts.length], at = (x0 + x) % S, l = at, r = at + w, Y0 = (X) => y0 + wob(y0, X), Y1 = (X) => y0 + h + wob(y0 + h, X);
      const P = [[l + t0, Y0(l + t0)], [r + t1, Y0(r + t1)], [r + b1, Y1(r + b1)], [l + b0, Y1(l + b0)]];
      if (h > 1.0 * M && w < 1.3 * M && R() < 0.45) { const k = R(0.4, 0.6), a = [l + t0 + (b0 - t0) * k, y0 + h * k], b = [r + t1 + (b1 - t1) * k, y0 + h * (k + R(-0.08, 0.08))]; flag([P[0], P[1], b, a]); flag([a, b, P[2], P[3]]); } else flag(P);
    });
  }
  wear(c, R, S, 46); grain(c, R, S, 60000);
  flags = mottled(lit(stone(c, 1.9), 'hall flags'), 'hall flags mottled'); for (const t of [flags.map, flags.normalMap]) t.repeat.setScalar(TILE / FINE); flags.userData.keep = true; flags.roughness = 0.7; flags.color.setRGB(0.92, 0.87, 0.81);
  return flags;
}

// The second pattern: small squared setts, trodden round, in courses that wander. They lie along walls and in the fields between the great flags
const CUBES = 4.5; let cubes;
export function setts() {
  if (cubes) return cubes;
  const S = 1024, M = S / CUBES, R = rng(5113), c = paint(S), n = 12, h = S / n; c.fillStyle = '#211a14'; c.fillRect(0, 0, S, S);
  for (let j = 0; j < n; j++) {
    const cuts = []; let x = 0; while (x < S) { let w = R(0.28, 0.52) * M; if (S - x - w < 0.28 * M) w = S - x; cuts.push([x, w]); x += w; } const x0 = R(S);
    for (const [a, w] of cuts) { const seed = R(1e6) | 0, l = (x0 + a) % S, k = R(0.78, 0.98), lost = R() < 0.003; for (const u of l + w > S ? [0, -S] : [0]) for (const v of j === n - 1 ? [0, -S] : j ? [0] : [0, S]) {
      const Q = rng(seed), wob = (X) => 0.03 * M * sin(((X + x0) / S) * TAU * 2 + j), P = []; c.save(); c.translate(u, v); for (const [px, py] of [[l + 3, 3], [l + w / 2, 1], [l + w - 3, 3], [l + w - 1, h / 2], [l + w - 4, h - 4], [l + w / 2, h - 2], [l + 4, h - 3], [l + 1, h / 2]]) P.push([px + Q(-2, 2), j * h + py + wob(px % S) + Q(-2, 2)]);
      c.beginPath(); P.forEach(([X, Y], i) => (i ? c.lineTo(X, Y) : c.moveTo(X, Y))); c.closePath(); c.fillStyle = lost ? '#1a1510' : grey(Q, k, 1, 0.6); c.fill(); if (!lost) { c.save(); c.clip(); const g = c.createRadialGradient(l + w * 0.45, (j + 0.42) * h, 0, l + w * 0.5, (j + 0.5) * h, 0.62 * w); g.addColorStop(0, 'rgba(216,198,168,.13)'); g.addColorStop(0.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(14,10,8,.42)'); c.fillStyle = g; c.fillRect(l - 4, (j - 0.3) * h, w + 8, h * 1.6); c.restore(); worn(c, P, Q, M, 0.3); } c.restore();
    } }
  }
  wear(c, R, S, 26); grain(c, R, S, 16000);
  cubes = mottled(lit(stone(c, 2.1), 'hall flags'), 'hall flags mottled'); for (const t of [cubes.map, cubes.normalMap]) t.repeat.setScalar(TILE / CUBES); cubes.userData.keep = true; cubes.roughness = 0.74; cubes.color.setRGB(0.84, 0.79, 0.74);
  return cubes;
}

// turn: how far the courses are turned against those of the floor, k: how much smaller the stones are
export function slabs(polys, turn = 0, k = 1) {
  const C = cos(turn) * k, N = sin(turn) * k;
  const pos = [], uv = [], ix = [];
  for (const Q of polys) {
    const n = pos.length / 3; for (const [x, y, z] of Q) { pos.push(x, y, z); uv.push((x * C + z * N) / TILE, (x * N - z * C) / TILE); }
    const flat = Q.map(([x, , z]) => new T.Vector2(x, z));
    for (const [i, j, k] of T.ShapeUtils.triangulateShape(flat, [])) (flat[j].x - flat[i].x) * (flat[k].y - flat[i].y) - (flat[j].y - flat[i].y) * (flat[k].x - flat[i].x) > 0 ? ix.push(n + i, n + k, n + j) : ix.push(n + i, n + j, n + k);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(pos.map(() => 0.96), 3));
  g.setIndex(ix); g.computeVertexNormals();
  return g;
}
