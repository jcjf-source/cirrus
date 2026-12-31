// What the Spindle builds in its own way out of the approved grey level (greybox/spindle.js). The rest is built as in the Vigil: see survey() there.
import { islet } from '../ruins.js';
import { column, farNave, farTower, masonry, post, ruinFront, turn } from '../vigil/masonry.js';
import { sizeOf } from '../vigil/layout.js';
import { chandelier } from '../vigil/props.js';
import { SETS as MACHINES, bobbinRack, debtScale, ember, shuttleReel, tensionDrum, toFloor, wick, wickAnchor } from './machines.js';
import { altar, canopy, dressed, fireBowl, greatWheel, links, seal, track, yardFloor, yardRing } from './works.js';

const { sin, cos, PI, abs, hypot, max, round, sign } = Math, far = (p) => `far ${round(p.x)} ${round(p.y)}`, H = PI / 2;
const centre = (p) => sizeOf(p.boxes[0]);

export const more = (plan) => ({
  sets: MACHINES,
  hand: {
    'bobbin rack': (q, p) => { const X = p.boxes.map(sizeOf), x = (X[0].x + X[1].x) / 2, z = (X[0].z + X[1].z) / 2, F = q.M.child([x, X[0].y, z], H); F.yaw = H; bobbinRack(q, F, { w: 2.85, d: 1.3 }); },
    'reel plinth': (q, p) => { const o = centre(p); shuttleReel(q, o.x, o.z, o.y, 0, { w: 2, d: 1.7 }); },
    altar: (q, p) => { const o = centre(p); altar(q, o.x, o.z, o.y, 4, 1.8); canopy(q, o.x, o.z, o.y, 6.2, 4.2); }, candle() {},
    'scale post': (q, p) => { const o = centre(p); debtScale(q, o.x, o.z, o.y, turn(30)); },
    pier: (q, p) => { const o = centre(p); masonry(q, o.x, o.y + 4.2, o.z, o.w, 1.8, o.d, o.yaw, 0.44, { row: 0.6, long: 0.8 }); q.S.post(o.x, o.z, { y: o.y + 6, h: 1.4, w: 1.05, yaw: o.yaw, tone: 0.58 }); },
    'arcade pier': (q, p) => { const o = centre(p), luck = abs(sin(o.x * 7.1 + o.z * 3.3)); column(q, o.x, o.z, o.y + 6, 1, luck < 0.3 ? 2.6 : 5, o.yaw, { snapped: luck < 0.3, wax: 0.6 }); },
    post: (q, p) => { const o = centre(p); post(q, o.x, o.z, o.y + 1, max(1, o.h - 1), 0.62, o.yaw, { candles: 3, k: 1.1 }); },
    'chain post': (q, p) => { const o = centre(p); post(q, o.x, o.z, o.y + 1.5, o.h - 1.5, 0.66, o.yaw, { candles: 3, k: 1.1 }); },
  },
  kit(k) {
    const { later } = plan, keeps = [], down = (top) => (top < 0 ? -36 : -24), seed = (p) => round(abs(p.x + p.y)) + 10; // how each of these churches has fallen: every rib still has a wall to stand on
    // a chain is made fast to the face of a tower, not to the middle of it
    const face = (a, b) => { const o = keeps.find((t) => hypot(t.x - a[0], t.y - a[2]) < 3); if (!o) return [a]; const d = [b[0] - a[0], b[2] - a[2]], c = cos(o.yaw), s = sin(o.yaw), u = d[0] * c - d[1] * s, v = d[0] * s + d[1] * c, onU = abs(u) > abs(v), r = o.w / 2 + 0.7, U = onU ? sign(u) * r : (u / abs(v)) * r, V = onU ? (v / abs(u)) * r : sign(v) * r; return [[o.x + c * U + s * V, a[1], o.y - s * U + c * V], o.yaw]; };
    return {
      keep: (p, w, top, { angle = 0 } = {}) => { keeps.push({ ...p, w, yaw: turn(angle) }); later(p, (q) => { farTower(q, p.x, p.y, down(top), top, w, turn(angle), round(abs(p.x + p.y))); if (w <= 20 && top > 0) dressed(q, p.x, p.y, w, turn(angle), top, p.y > 60 ? 8 : 3); }, far(p)); },
      nave: (p, w, L, top, { angle = 0 } = {}) => later(p, (q) => farNave(q, p.x, p.y, top < 0 ? -38 : -20, top, w, L, turn(angle), seed(p)), far(p)),
      facade: (p, w, h, y, angle = 0) => later(p, (q) => ruinFront(q, p.x, p.y, y, w, h - (h > 30 ? 0.8 : 0), angle ? H : 0, k.chance(p.x, p.y) < 0.5 ? -1 : 1), far(p)),
      mill: (p, y, r, angle = 0) => later(p, (q) => greatWheel(q, p.x, p.y, y, r, turn(angle)), 'wheel ' + far(p)),
      islet: (p, y, r, h) => later(p, (q) => islet(q.c, q.S, p.x, y, p.y, Math.atan2(-p.x, 20 - p.y) * 0.5, { w: r * 0.75, h, seed: round(abs(p.x + p.y)) % 7, tone: 0.4 }), far(p)),
      chain: (a, b, sag) => { const [A, ya] = face(a, b), [B, yb] = face(b, a); later({ x: (a[0] + b[0]) / 2, y: (a[2] + b[2]) / 2 }, (q) => { q.S.part('adrift', () => { for (const [e, yaw] of [[A, ya], [B, yb]]) q.S.block(...e, 1.5, 1.7, 1.5, yaw ?? 0, 0.4, { b: 0.14 }); }); links(q.S, A, B, sag, 0.85, [0.15, 0.14, 0.15]); }, 'chain ' + far({ x: a[0], y: b[2] })); },
      line: (a, b, w, y) => { const m = k.mix(a, b, 0.5), L = hypot(b.x - a.x, b.y - a.y); later(m, (q) => {
        if (w > 0.85) track(q, [a.x, a.y], [b.x, b.y], y, w); else if (w === 0.35 && L > 30) return; else wick(q, [a.x, y + 0.1, a.y], [b.x, y + 0.1, b.y], w >= 0.7 ? 0.15 : 0.1, { burn: w >= 0.7 ? 0.62 : 0.45, light: w >= 0.7 ? 0.8 : 0.45 });
      }); },
      band: (p, r, w, y) => later(p, (q) => { yardFloor(q, p.x, p.y, y - 0.03, 20); yardRing(q, p.x, p.y, y, r); }),
      rose: (p, r, y) => later(p, (q) => seal(q, p.x, p.y, y, r)),
      bowl: (p, y, o) => later(p, (q) => fireBowl(q, p.x, p.y, y, o)),
      chandelier: (p, y, d, top) => later(p, (q) => chandelier(q, p.x, p.y, y, d, top)),
      spool: (p, y, { h, len, angle, gear }) => later(p, (q) => {
        if (!gear) return; const yaw = turn(angle), { front } = tensionDrum(q, p.x, p.y, y, yaw, { h, len: len * 0.98, wide: 5.2 });
        // the end of its wick comes off the front of the drum, down to the floor
        const room = q.c.lay.shapeOf(p.x, p.y); if (!room || q.S.fit) return; const n = [sin(yaw), cos(yaw)], s = (room.x - p.x) * n[0] + (room.z - p.y) * n[1] < 0 ? -1 : 1, f = [p.x + (front[0] - p.x) * s, p.y + (front[1] - p.y) * s], P = [[0.02, h * 0.5], [0.06, h * 0.3], [0.22, 0.9], [0.5, 0.28], [0.95, 0.1]].map(([d, Y]) => [f[0] + n[0] * s * d, y + Y, f[1] + n[1] * s * d]); ember(q, P, 0.12, [1.3, 0.17, 0.05]);
      }),
      anchor: (p, y, angle = 0) => later(p, (q) => toFloor(q, wickAnchor(q, p.x, p.y, y, turn(angle)))),
      pans() {},
    };
  },
});
