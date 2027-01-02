// What the Spindle builds in its own way out of the approved grey level (greybox/spindle.js). The rest is built as in the Vigil: see survey() there.
import { lampFloor } from '../roundel.js';
import { islet } from '../ruins.js';
import { column, farNave, farTower, masonry, post, ribbed, ruinFront, turn } from '../vigil/masonry.js';
import { bracket, sizeOf } from '../vigil/layout.js';
import { chandelier } from '../vigil/props.js';
import { SETS as MACHINES, bobbinRack, cleat, debtScale, ember, fairlead, shuttleReel, tensionDrum, toFloor, wick, wickAnchor } from './machines.js';
import { altar, canopy, dressed, fireBowl, greatWheel, links, seal, shaftDown, track, yardFloor, yardRing } from './works.js';

const { sin, cos, acos, atan2, PI, abs, hypot, max, round, sign } = Math, far = (p) => `far ${round(p.x)} ${round(p.y)}`, H = PI / 2;
const centre = (p) => sizeOf(p.boxes[0]);

export const more = (plan) => ({
  sets: MACHINES,
  hand: {
    'bobbin rack': (q, p) => { const X = p.boxes.map(sizeOf), x = (X[0].x + X[1].x) / 2, z = (X[0].z + X[1].z) / 2, F = q.M.child([x, X[0].y, z], H); F.yaw = H; bobbinRack(q, F, { w: 2.95, d: 1.3, h: 4.6 }); },
    'reel plinth': (q, p) => { const o = centre(p); shuttleReel(q, o.x, o.z, o.y, 0, { w: 2, d: 1.7 }); },
    altar: (q, p) => { const o = centre(p); altar(q, o.x, o.z, o.y, 4, 1.8); canopy(q, o.x, o.z, o.y, 6.2, 4.2); }, candle() {},
    'scale post': (q, p) => { const o = centre(p); debtScale(q, o.x, o.z, o.y, turn(30)); },
    pier: (q, p) => { const o = centre(p); masonry(q, o.x, o.y + 4.2, o.z, o.w, 1.8, o.d, o.yaw, 0.44, { row: 0.6, long: 0.8 }); q.S.post(o.x, o.z, { y: o.y + 6, h: 1.4, w: 1.05, yaw: o.yaw, tone: 0.58 }); },
    'arcade pier': (q, p) => { const o = centre(p), luck = abs(sin(o.x * 7.1 + o.z * 3.3)); column(q, o.x, o.z, o.y + 6, 1, luck < 0.3 ? 2.6 : 5, o.yaw, { snapped: luck < 0.3, wax: 0.6 }); },
    post: (q, p) => { const o = centre(p); post(q, o.x, o.z, o.y + 1, max(1, o.h - 1), 0.62, o.yaw, { candles: 3, k: 1.1 }); },
    'chain post': (q, p) => { const o = centre(p); post(q, o.x, o.z, o.y + 1.5, o.h - 1.5, 0.66, o.yaw, { candles: 3, k: 1.1 }); },
  },
  kit(k, { gate }) {
    const { later } = plan, keeps = [], gates = [], leads = [], down = (top) => (top < 0 ? -36 : -24), seed = (p) => round(abs(p.x + p.y)) + 10; // how each of these churches has fallen: every rib still has a wall to stand on
    // a chain is made fast to the face of a tower, not to the middle of it
    const face = (a, b) => { let o = keeps.find((t) => hypot(t.x - a[0], t.y - a[2]) < t.w * 0.6); if (!o) { o = gates.filter((t) => hypot(t.x - a[0], t.y - a[2]) < 22).sort((s, t) => hypot(s.x - b[0], s.y - b[2]) - hypot(t.x - b[0], t.y - b[2]))[0]; if (!o) return [a]; a = [o.x, o.top, o.y]; } const d = [b[0] - a[0], b[2] - a[2]], c = cos(o.yaw), s = sin(o.yaw), u = d[0] * c - d[1] * s, v = d[0] * s + d[1] * c, onU = abs(u) > abs(v), r = o.w / 2 + 0.7, U = onU ? sign(u) * r : (u / abs(v)) * r, V = onU ? (v / abs(u)) * r : sign(v) * r; return [[o.x + c * U + s * V, a[1], o.y - s * U + c * V], o.yaw]; };
    return {
      keep: (p, w, top, { angle = 0 } = {}) => { keeps.push({ ...p, w, yaw: turn(angle) }); later(p, (q) => { const to = Math.hypot(p.x, p.y); if (to < 62 && top > 0) for (const s of [-0.3, 0.3]) { const a = Math.atan2(-p.x, -p.y) + s, d = w * 0.5 + 3; q.c.w.lamps.push([p.x + Math.sin(a) * d, 4.5, p.y + Math.cos(a) * d, 3.4, 0, 0xffa850, 15]); } farTower(q, p.x, p.y, down(top), top, w, turn(angle), round(abs(p.x + p.y)), !(w <= 20 && top > 0)); if (w <= 20 && top > 0) dressed(q, p.x, p.y, w, turn(angle), top, down(top), { portal: w > 18 }); }, far(p)); },
      nave: (p, w, L, top, { angle = 0 } = {}) => later(p, (q) => farNave(q, p.x, p.y, top < 0 ? -38 : -20, top, w, L, turn(angle), seed(p)), far(p)),
      facade: (p, w, h, y, angle = 0) => later(p, (q) => ruinFront(q, p.x, p.y, y, w, h - (h > 30 ? 0.8 : 0), angle ? H : 0, k.chance(p.x, p.y) < 0.5 ? -1 : 1), far(p)),
      mill: (p, y, r, angle = 0) => later(p, (q) => greatWheel(q, p.x, p.y, y, r, turn(angle)), 'wheel ' + far(p)),
      islet: (p, y, r, h) => later(p, (q) => islet(q.c, q.S, p.x, y, p.y, Math.atan2(-p.x, 20 - p.y) * 0.5, { w: r * 0.75, h, seed: round(abs(p.x + p.y)) % 7, tone: 0.4 }), far(p)),
      chain: (a, b, sag) => { const [A, ya] = face(a, b), [B, yb] = face(b, a); later({ x: (a[0] + b[0]) / 2, y: (a[2] + b[2]) / 2 }, (q) => { q.S.part('adrift', () => { for (const [e, yaw] of [[A, ya], [B, yb]]) q.S.block(...e, 1.5, 1.7, 1.5, yaw ?? 0, 0.4, { b: 0.14 }); }); links(q.S, A, B, sag * Math.min(1, hypot(A[0] - B[0], A[2] - B[2]) / 60), 0.85, [0.15, 0.14, 0.15]); }, 'chain ' + far({ x: a[0], y: b[2] })); },
      gate: (id, s, o = {}) => { const { h = 16, w = 3.4 } = o, r = k.room(id), d = r.item.width / 2 + w / 2 + 0.4, y = r.heightAt(k.onPath(r, s)), yaw = Math.atan2(r.forward.x, r.forward.y); for (const e of [-1, 1]) { const p = k.onPath(r, s, e * d); gates.push({ ...p, w: w * 0.86, yaw, top: y + h * 0.7 }); later(p, (q) => q.S.part('adrift', () => shaftDown(q, p.x, p.y, y - 6.6, 22, w * 1.05, w * 1.05, yaw)), id); } gate(id, s, o); },
      line: (a, b, w, y) => { if (w === 0.4 || w === 0.5) { leads.push({ a, b, w, y }); return; } const m = k.mix(a, b, 0.5), L = hypot(b.x - a.x, b.y - a.y); later(m, (q) => {
        if (w > 0.85) track(q, [a.x, a.y], [b.x, b.y], y + 0.07, w); else if (w === 0.35 && L > 30) return; else wick(q, [a.x, y + 0.1, a.y], [b.x, y + 0.1, b.y], w >= 0.7 ? 0.15 : 0.1, { burn: w >= 0.7 ? 0.34 : 0.16, light: w >= 0.7 ? 0.8 : 0.45 });
      }); },
      band: (p, r, w, y) => later(p, (q) => { yardFloor(q, p.x, p.y, y - 0.03, 20); yardRing(q, p.x, p.y, y, r); lampFloor(q.c, p.x, y, p.y, r - 0.7, 'reel', 1.2); }),
      rose: (p, r, y) => later(p, (q) => seal(q, p.x, p.y, y, r)),
      bowl: (p, y, o) => later(p, (q) => fireBowl(q, p.x, p.y, y, o)),
      chandelier: (p, y, d, top) => later(p, (q) => chandelier(q, p.x, p.y, y, d, top)),
      spool: (p, y, { h, len, angle, gear }) => later(p, (q) => {
        if (!gear) return; const yaw = turn(angle), { front } = tensionDrum(q, p.x, p.y, y, yaw, { h, len: len * 0.98, wide: 5.2 });
        // the end of its wick comes off the front of the drum, under a roller on the floor, and on to where it is made fast
        const room = q.c.lay.shapeOf(p.x, p.y); if (!room) return; const n = [sin(yaw), cos(yaw)], s = (room.x - p.x) * n[0] + (room.z - p.y) * n[1] < 0 ? -1 : 1, f = [p.x + (front[0] - p.x) * s, p.y + (front[1] - p.y) * s], on = (d, Y) => [f[0] + n[0] * s * d, y + Y, f[1] + n[1] * s * d], r = 0.11, end = on(1.5, 0.13), lead = leads.find((l) => hypot(l.a.x - p.x, l.a.y - p.y) < 5), to = lead?.b ?? { x: room.x, y: room.z };
        fairlead(q, end[0], end[2], y, yaw + H); if (!q.S.fit) ember(q, payout(h).map(([d, Y]) => on(d, Y)).concat([on(1.36, 0.36), end]), r, [1.3, 0.17, 0.05], { plain: false }); if (!lead) return;
        wick(q, end, [to.x, y + 0.11, to.y], r, { burn: 0.18, light: 0.5 }); if (lead.w === 0.4) cleat(q, to.x, to.y, y + 0.04, Math.atan2(-(end[2] - to.y), end[0] - to.x) + PI);
      }),
      anchor: (p, y, angle = 0) => later(p, (q) => toFloor(q, wickAnchor(q, p.x, p.y, y, turn(angle)))),
      // over the way to the last thread the ribs still stand, but for one in four
      vault: (id, { every = 7, h = 7.5 } = {}) => { const s = k.room(id), L = s.leave - s.entry - 5, n = max(1, round(L / every)), w = s.item.width / 2 + 1; for (let i = 0; i <= n; i++) { const t = s.entry + 2.5 + (L * i) / n, y = s.heightAt(k.onPath(s, t)), l = k.onPath(s, t, -w), r = k.onPath(s, t, w); if (!k.free(l, 0.6) || !k.free(r, 0.6)) continue; later(l, (q) => { for (const e of [-1, 1]) bracket(q, k.onPath(s, t, (e * s.item.width) / 2), e < 0 ? l : r, y - 0.04, 1.6); if (i % 4 === 2) { for (const [p, g] of [[l, 0.36], [r, 0.22]]) column(q, p.x, p.y, y - 0.05, 0.96, h * g, turn(0), { snapped: true, wax: 1 }); return; } ribbed(q, l, r, y - 0.05, h); }, id); } },
      pans() {},
    };
  },
});

// The end of the wick on a drum comes up from under the other turns at the back, runs over the top and leaves the wheel where a taut line to the floor would
function payout(h) {
  const rr = h * 0.348, up = h * 0.565, R = rr + 0.2, z = rr + 1.42, y = 0.4 - up, off = atan2(y, z) + acos(R / hypot(z, y)), n = 14;
  return Array.from({ length: n + 1 }, (_, i) => { const a = 2.7 + (off - 2.7) * (i / n), l = R - 0.36 * max(0, 1 - i / 3); return [cos(a) * l - rr - 0.1, up + sin(a) * l]; });
}
