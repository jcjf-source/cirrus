// The stonework of a viaduct that carries bells: gates with a bell in the arch and another in a cote on top, struts that lean in from piers in the cloud, and
// the nosings and landings of a long stair. Made for the Bell Walk (greybox/bell-walk.js). Every one stands in a frame F of the workbench (bench.js).
import { PRO, shade } from './bench.js';
import { INK } from './materials.js';
import { lantern } from './dress.js';
import { balustrade, undercroft } from './edges.js';
import { bell, circle, crocket, finial, moulding, outline, pinnacle } from './parts.js';
import { sunk } from './keyworks.js';

const { sin, cos, PI, abs, max, min, round, hypot, atan2, floor, sqrt } = Math, H = PI / 2, SIDES = [-1, 1], LOW = -30;
const luck = (a, b = 0) => { const v = sin(a * 12.9898 + b * 78.233 + 2.3) * 43758.5453; return v - floor(v); }, lerp = (a, b, t) => a + (b - a) * t, at = (P, z) => P.map(([x, y]) => [x, y, z]);

const GATE = [0.44, 0.385, 0.34]; // the gates are of a paler, warmer stone than the walls

// A saint in a niche: z looks out of the wall, whose face is at 0
function niche(F, x, y, w, h) {
  const b = w * 0.9, O = outline(w, y, y + h - b, b, 0, 6).map(([a, v]) => [a + x, v]); F.pane(O, 0.02, 'chalk', (u, v) => [u, v], INK.soot); F.draw(at(O, 0.06), PRO.mould(w * 0.18, 0.24), INK.pale, { ends: false }); F.draw(at(O.map(([a, v]) => [x + (a - x) * 1.13, y + (v - y) * 1.05]), 0.16), PRO.bead(0.035), INK.gold, { ends: false });
  F.loft([x, y - 0.55, 0.16], w * 1.1, 0.5, [[-0.24, 0], [-0.06, 0.26], [0.03, 0.34], [0.03, 0.5], [0, 0.56]], INK.pale, { coat: 'carved' }); const s = (h * 0.76) / 1.7; F.turn([x, y, 0.16], [[0.27, 0], [0.25, 0.1], [0.19, 0.55], [0.23, 0.95], [0.26, 1.12], [0.11, 1.28], [0.12, 1.4], [0.14, 1.5], [0.09, 1.62], [0, 1.66]].map(([a, v]) => [a * s, v * s]), INK.pale, { n: 11, coat: 'carved' }); F.ring([x, y + 1.5 * s, 0.05], 0.24 * s, 0.03, INK.gold, { a: 0, n: 16, m: 5 });
  F.plate([[x - w * 0.66, y + h + 0.02], [x + w * 0.66, y + h + 0.02], [x, y + h + w * 0.8]], 0.16, 0.24, INK.pale, { coat: 'carved' }); finial(F, [x, y + h + w * 0.74, 0.04], w * 0.3, INK.gold);
}
// a beam let into the stone at both ends, with straps of iron, and the bell that swings under it. y: the top of the beam
function hung(F, half, y, size) {
  const t = max(0.42, size * 0.17); F.box([0, y - t, 0], [2 * half + 1, t, t * 1.1], INK.oak, { b: 0.05 }); for (const s of SIDES) { F.box([s * half, y - t - 0.14, 0], [0.5, t + 0.28, t * 1.1 + 0.3], INK.pale, { coat: 'carved', b: 0.05 }); F.box([s * (half - 0.42), y - t - 0.03, 0], [0.14, t + 0.06, t * 1.1 + 0.06], INK.iron, { b: 0.02 }); }
  const w = size * 0.62, l = y - t; F.loft([0, l - t * 0.8, 0], w, t * 0.94, [[-w * 0.16, 0], [0, t * 0.34], [0, t * 0.82]], INK.oak, { coat: 'wood' }); for (const s of SIDES) { F.box([s * w * 0.3, l - t * 1.1, 0], [0.1, t * 2.15, t * 1.1 + 0.1], INK.iron, { b: 0.02 }); F.turn([s * w * 0.3, y + 0.02, 0], [[0.1, 0], [0.09, 0.07], [0, 0.11]], INK.gold, { n: 7 }); } bell(F, l - t * 0.72 - size, size, { ink: INK.gold, tongue: true });
}

export const bellcrafts = (c, k) => {
  const { plan } = c, yawOf = (p, q) => atan2(q.x - p.x, q.y - p.y);
  return {
    // A gate across a way: two piers with saints in them, a moulded arch, a storey over it, and a cote under a gable
    bellArch: (id, s, { h = 13, w = 1.9, bells = true, lit = false } = {}) => {
      const o = k.room(id), c_ = k.onPath(o, s), y = o.heightAt(c_), g = o.item.width / 2 + w / 2 + 0.4, L = k.onPath(o, s, -g), R = k.onPath(o, s, g); if (!k.free(L, w * 0.55) || !k.free(R, w * 0.55)) return true; for (const [p, e] of [[L, -1], [R, 1]]) k.corbel(k.onPath(o, s, (e * o.item.width) / 2), p, y - 0.1, w * 1.7);
      plan.later(c_, (Q) => Q.B.as('bell arch', () => {
        const F = Q.B.at(c_.x, 0, c_.y, yawOf(c_, k.onPath(o, s + 1))), in_ = g - w / 2, d = w * 1.25, crown = y + h * 0.64, rise = min(in_, h * 0.44), sp = crown - rise, deck = y + h * 0.75, A = (e) => outline(2 * in_, sp, sp, rise, e, 10).slice(1, -1);
        for (const q of SIDES) { const G = F.child([q * g, 0, 0]); G.loft([0, y - 2.6, 0], w, d, [[0.2, 0], [0.34, 2], [0.34, 3.1], [0.2, 3.4], [0.2, 3.7], [0.06, 4], [0, 4.1], [0, deck - y + 2.6]], GATE, { coat: 'wall' }); moulding(G, [0, y + 0.3, 0], w + 0.46, d + 0.46, 0.34, 0.12, INK.pale, { gold: true, coat: 'carved' }); moulding(G, [0, sp - 0.3, 0], w, d, 0.5, 0.2, INK.pale, { gold: true, coat: 'carved' });
          G.loft([q * (w / 2 + 0.3), y - 2.4, 0], 0.8, d * 0.62, [[0.14, 0], [0.14, h * 0.3], [0, h * 0.34], [0, h * 0.56], [-0.3, h * 0.64]], GATE, { coat: 'wall' }); // its own buttress, in two steps
          for (const z of [0, PI]) { const N = G.child([0, 0, 0], z).child([0, 0, d / 2]), nh = min(4.2, h * 0.24); niche(N, 0, max(sp + 0.9, y + h * 0.26), w * 0.56, nh); for (const u of SIDES) N.rod([u * w * 0.43, sp + 0.2, 0.02], [u * w * 0.43, deck - 0.1, 0.02], w * 0.06, INK.pale, { n: 8 }); }
          pinnacle(G.child([q * w * 0.1, 0, 0]), w * 0.62, deck + 0.3, y + h * 0.97, w * 1.3); }
        F.plate([[in_ + 0.05, sp], ...A(0), [-in_ - 0.05, sp], [-in_ - 0.05, deck], [in_ + 0.05, deck]].filter(([x], i) => i || x > 0), d * 0.42, d * 0.84, GATE, { coat: 'wall' });
        for (const z of SIDES) { const Z = F.child([0, 0, 0], z > 0 ? 0 : PI).child([0, 0, d * 0.42]); Z.draw(at(A(0.2), 0.04), PRO.mould(0.5, 0.56), INK.pale, { joint: 0.8 }); Z.draw(at(A(0.68), 0.1), PRO.mould(0.46, 0.5), INK.stone, { joint: 0.95 }); Z.draw(at(A(0.44), 0.26), PRO.bead(0.085), INK.gold, { ends: false }); Z.turn([0, crown + 0.16, 0.1], [[0.52, 0], [0.5, 0.2], [0.3, 0.42], [0, 0.5]], INK.gold, { a: [H, 0, 0], n: 8 });
          // blind arches in the corners over the arch
          for (const q of SIDES) { const X = q * in_ * 0.78, r = min(in_ * 0.13, (deck - crown) * 0.9 + 0.3), v = deck - r - 0.55; Z.pane(circle(X, v, 0, r, 18).map(([a, b]) => [a, b]), 0.02, 'chalk', (a, b) => [a, b], INK.soot); Z.draw(circle(X, v, 0.05, r, 18), PRO.mould(0.2, 0.24), INK.pale, { closed: true, ends: false }); for (let i = 0; i < 4; i++) { const a = (i * PI) / 2 + PI / 4; Z.turn([X + cos(a) * r * 0.5, v + sin(a) * r * 0.5, 0], [[r * 0.3, 0], [r * 0.26, 0.08], [0, 0.12]], INK.stone, { a: [H, 0, 0], n: 9 }); } } }
        for (const q of SIDES) F.draw([[q * in_, y + 0.5, 0], [q * in_, sp, 0]], PRO.bar(0.3, d * 0.5), INK.pale, { joint: 1.2, face: [0, 0, 1] });
        moulding(F, [0, deck - 0.12, 0], 2 * g + w, d, 0.62, 0.3, INK.pale, { gold: true, coat: 'carved' }); const Y = deck + 0.46;
        // the cote: a wall with an opening for the small bell, its gable, and shoulders that step down to the piers
        const e = min(g * 0.3, 2.3), t = e * 0.52, eaves = y + h * 1.0, cr = Y + (eaves - Y) * 0.94, b = min(e * 1.15, (cr - Y) * 0.6), T = d * 0.56, hole = outline(2 * e, Y, cr - b, b, 0, 8), ow = e + t, peak = eaves + ow * 0.95;
        F.plate([[e, Y - 0.06], ...hole.slice(1, -1), [-e, Y - 0.06], [-ow, Y - 0.06], [-ow, eaves], [0, peak], [ow, eaves], [ow, Y - 0.06]], T / 2, T, GATE, { coat: 'wall' }); for (const z of SIDES) { const Z = F.child([0, 0, 0], z > 0 ? 0 : PI).child([0, 0, T / 2]); Z.draw(at(hole, 0.03), PRO.mould(0.3, 0.34), INK.pale, { joint: 0.7 }); Z.draw(at(outline(2 * e, Y, cr - b, b, 0.22, 8), 0.14), PRO.bead(0.07), INK.gold, { ends: false }); for (const q of SIDES) Z.rod([q * (ow - 0.12), Y, 0.02], [q * (ow - 0.12), eaves, 0.02], 0.13, INK.pale, { n: 8 }); moulding(Z, [0, eaves - 0.16, -T / 2], 2 * ow, T, 0.001, 0, INK.pale); }
        for (const q of SIDES) { moulding(F, [q * (e + t / 2), eaves - 0.3, 0], t + 0.05, T, 0.34, 0.14, INK.pale, { gold: true, coat: 'carved' }); F.draw([[q * (ow + 0.24), eaves - 0.04, 0], [0, peak + 0.26, 0]], PRO.bar(0.34, T + 0.5), INK.pale, { joint: 1 }); for (let i = 1; i < 5; i++) crocket(F, [q * (ow + 0.24) * (1 - i / 5), eaves + 0.1 + (peak - eaves + 0.3) * (i / 5), 0], 0.62, [0, 0, -q * 0.9], INK.gold); pinnacle(F.child([q * (ow + 0.1), 0, 0]), t * 0.66, Y - 0.05, eaves + 0.3, t * 1.5, { far: true });
          const n = 5, x0 = ow, x1 = g - w * 0.3; for (let i = 0; i < n; i++) { const a = lerp(x0, x1, i / n), z = lerp(x0, x1, (i + 1) / n), v = (eaves - Y) * 0.56 * (1 - i / n) ** 1.3; F.box([q * (a + z) / 2, Y - 0.05, 0], [z - a + 0.02, v, T * 0.86], GATE, { coat: 'wall', b: 0.05 }); F.box([q * (a + z) / 2, Y - 0.06 + v, 0], [z - a + 0.12, 0.2, T * 1.02], INK.pale, { coat: 'carved' }); } }
        // lanterns on brackets warm both faces of a gate that is seen from far off
        if (lit) for (const q of SIDES) for (const z of [0, PI]) { const Z = F.child([q * g, 0, 0], z).child([0, 0, d / 2]), v = y + h * 0.21; Z.beam([0, v + 1.15, -0.1], [0, v + 1.15, 1.02], 0.13, 0.16, INK.iron); Z.beam([0, v + 0.35, 0], [0, v + 1.1, 0.7], 0.09, 0.1, INK.iron); lantern(c, Z.child([0, v, 0.92]), 0, true, 1.25); if (!F.fit) { const [X, Y, Z_] = Z.world([0, y + h * 0.36, 2.2]); c.fires.push([X, Y, Z_, 2.6, 7.5]); } }
        finial(F, [0, peak + 0.3, 0], max(1, e * 0.5), INK.gold); if (!bells) return; const top = crown - 0.65, half = (() => { const P = A(0); for (const [x, v] of P) if (x >= 0 && v > top - 0.3) return x; return 1.6; })(); hung(F, half + 0.1, top, h * 0.19); hung(F, e, cr - b * 0.56, min(h * 0.14, e * 1.5));
      })); return true;
    },
    // A strut from a pier out in the cloud up to the wall: a ring of cut stones below, a pierced web, and a broad coping. broken: its middle has come down
    strut: (a, b, w, { broken = false, pier = 4, top = 8 } = {}) => {
      const p = { x: a[0], y: a[2] }; plan.later(p, (Q) => Q.B.as('great buttress', () => {
        const Ln = hypot(b[0] - a[0], b[2] - a[2]), F = Q.B.at(a[0], a[1], a[2], atan2(-(b[2] - a[2]), b[0] - a[0])), up = b[1] - a[1], G = Q.B.at(a[0], 0, a[2], atan2(b[0] - a[0], b[2] - a[2])), P0 = pier, y1 = a[1] + top;
        Q.B.as('adrift', () => sunk(G, P0, P0)); G.loft([0, LOW, 0], P0, P0 * 1.15, [[1, 0], [0.9, (y1 - LOW) * 0.34], [0.5, (y1 - LOW) * 0.38], [0.46, (y1 - LOW) * 0.6], [0.12, (y1 - LOW) * 0.64], [0, (y1 - LOW) * 0.66], [0, y1 - LOW]], INK.stone, { coat: 'wall' }); for (const e of [0.37, 0.63, 0.86]) moulding(G, [0, LOW + (y1 - LOW) * e, 0], P0 + (e < 0.5 ? 1 : e < 0.7 ? 0.3 : 0), P0 * 1.15 + (e < 0.5 ? 1 : e < 0.7 ? 0.3 : 0), 0.5, 0.2, INK.pale, { gold: e > 0.7, coat: 'carved' });
        for (const i of [0, 1, 3]) { const Z = G.child([0, 0, 0], i * H + PI).child([0, 0, (i % 2 ? P0 : P0 * 1.15) / 2]); niche(Z, 0, y1 - 5.6, P0 * 0.34, 3.6); } pinnacle(G, P0 * 0.8, y1 - 0.3, y1 + P0 * 1.1, P0 * 1.7);
        // the arch below is a quarter of an ellipse that stands up out of the pier, its back one straight slope: what lies between them is pierced
        const x0 = P0 * 0.42, L = Ln - x0, X = (t) => x0 + L * t, low = (t) => -3 + (up + 1.5) * sqrt(max(0, 1 - (1 - t) ** 2)), hi = (t) => up * (0.42 + 0.58 * t) + 2.2, ang = atan2(hi(1) - hi(0), L), n = 16, arc = Array.from({ length: n + 1 }, (_, i) => 1 - cos((i / n) * H)), gone = broken ? [0.3, 0.66] : [2, 2];
        const jag = (t, s) => Array.from({ length: 6 }, (_, i) => [X(t) + s * (i % 2 ? 0.1 + luck(i, t * 9) * 0.5 : 0.7 + luck(i, t * 9) * 0.9), lerp(low(t), hi(t), (i + 0.5) / 6)]), part = (t0, t1, c0, c1) => {
          const T = [t0, ...arc.filter((t) => t > t0 + 0.004 && t < t1 - 0.004), t1], holes = [[0.12, 0.2], [0.25, 0.2], [0.37, 0.2], [0.49, 0.2]].map(([t, k]) => [t, (hi(t) - low(t)) * k]).filter(([t, r]) => r > 0.3 && t - r / L > t0 + (c0 ? 0.08 : 0) && t + r / L < t1 - (c1 ? 0.08 : 0)).map(([t, r]) => circle(X(t), lerp(low(t), hi(t), 0.52), 0, r, 14).map(([u, v]) => [u, v]));
          F.plate([...T.map((t) => [X(t), low(t) + 0.1]), ...(c1 ? jag(t1, 1) : []), [X(t1), hi(t1)], [X(t0), hi(t0)], ...(c0 ? jag(t0, -1).reverse() : [])], w * 0.27, w * 0.54, INK.stone, { holes: holes.map((h) => h.slice().reverse()), coat: 'wall' }); for (const z of SIDES) for (const h of holes) F.draw(h.map(([u, v]) => [u, v, z * w * 0.27]), PRO.mould(0.3, 0.3), INK.pale, { face: [0, 0, z], closed: true, ends: false });
        }; if (broken) { part(0, gone[0], false, true); part(gone[1], 1, true, false); } else part(0, 1, false, false);
        // wedge stones, every other one a little proud of its neighbours, no two of one grey
        const P_ = (i) => { const e = (i / 18) * H; return [x0 + L * (1 - cos(e)), -3 + (up + 1.5) * sin(e)]; }; for (let i = 0; i < 18; i++) { const [u, v] = P_(i), [u1, v1] = P_(i + 1), t = (u + u1 - 2 * x0) / (2 * L); if (t > gone[0] - 0.02 && t < gone[1] + 0.02) continue; const l = hypot(u1 - u, v1 - v), S = F.child([(u + u1) / 2, (v + v1) / 2, 0], [0, 0, atan2(v1 - v, u1 - u)]), o = i % 2 ? 0.14 : 0; S.box([0, 0.18, 0], [l - 0.03, w * 0.4 + o * 0.6, w * 0.84 + o * 1.5], shade(INK.stone, 0.95 + 0.5 * luck(i, w)), { coat: 'carved', b: 0.09 }); }
        for (const z of SIDES) { const E = Array.from({ length: 19 }, (_, i) => P_(i)).filter(([u]) => u < X(gone[0]) || u > X(gone[1])); if (!broken) F.draw(E.map(([u, v]) => [u - 0.3, v + w * 0.36, z * w * 0.3]), PRO.mould(0.26, 0.36), INK.pale, { face: [0, 0, z], ends: false, joint: 0.9 }); }
        // the coping: saddle stones with two weathered sides and a narrow ridge, over a moulding that throws the rain off. Corners have gone, and a few have slipped
        const m = round(hypot(L, hi(1) - hi(0)) / 1.15), W = w * 0.56; for (let i = 0; i < m; i++) { const t = (i + 0.5) / m; if (t > gone[0] - 0.03 && t < gone[1] + 0.03) continue; const l = hypot(L, hi(1) - hi(0)) / m, r = (k) => luck(i * 3 + k, w * 7 + b[0]), chip = (k) => (r(k) < 0.34 ? 0.14 + 0.3 * r(k + 9) : 0), S = F.child([X(t), hi(t) + (r(7) < 0.2 ? -0.08 : 0), 0], [0, 0, ang]).child([0, 0, 0], [0, H, (r(8) - 0.5) * 0.05]), a = chip(1), e = chip(2);
          S.plate([[-W, -0.16], [W, -0.16], [W, 0.1 - a * 0.4], [W - 0.1 - a, 0.2], [w * 0.17, w * 0.34], [w * 0.13, w * 0.46 - chip(3) * 0.5], [-w * 0.13, w * 0.46 - chip(4) * 0.5], [-w * 0.17, w * 0.34], [-W + 0.1 + e, 0.2], [-W, 0.1 - e * 0.4]], l / 2 - 0.03, l - 0.06 - chip(5) * 0.5, shade(INK.stone, 0.98 + 0.42 * r(6)), { coat: 'carved', bevel: 0.045 }); if (i % 3 === 1) crocket(F, [X(t), hi(t) + w * 0.42, 0], w * 0.42, [0, 0, 0.3], INK.stone); }
        for (const z of SIDES) for (const [t0, t1] of broken ? [[0, gone[0] - 0.05], [gone[1] + 0.05, 1]] : [[0, 1]]) { F.draw([[X(t0), hi(t0) - 0.34, z * w * 0.3], [X(t1), hi(t1) - 0.34, z * w * 0.3]], PRO.mould(0.36, 0.42), INK.stone, { face: [0, 0, z], joint: 1.2 }); F.draw([[X(t0), hi(t0) - 0.2, z * w * 0.44], [X(t1), hi(t1) - 0.2, z * w * 0.44]], PRO.bead(0.045), INK.gold, { face: [0, 0, z], ends: false }); }
        // torn courses stand out of a broken end
        if (broken) for (const [t, s] of [[gone[0], 1], [gone[1], -1]]) for (let i = 0; i < 12; i++) F.box([X(t) + s * (luck(i, 5) * 1.5 - 0.5), lerp(low(t), hi(t), (i + 0.3) / 12), (luck(i, 6) - 0.5) * w * 0.34], [0.8 + 0.7 * luck(i, 4), 0.42 + 0.2 * luck(i, 7), w * (0.3 + 0.4 * luck(i, 8))], shade(INK.stone, 0.8 + 0.5 * luck(i, 9)), { a: [0, (luck(i, 3) - 0.5) * 0.8, (luck(i, 2) - 0.5) * 0.3], b: 0.1, coat: 'carved' });
        // what it springs from and what it leans on: a moulded block on the pier, and a gabled one let into the wall
        F.loft([X(0) + 0.2, low(0) - 1.7, 0], 1.3, w * 0.9, [[-0.5, 0], [-0.05, 1], [0.06, 1.2], [0.06, 1.5], [0, 1.6], [0, 2.3]], INK.pale, { coat: 'carved' }); const y0 = low(1) - 1.5, R_ = F.child([X(1) + 0.15, 0, 0], -H), g = w * 0.78; F.loft([X(1) + 0.15, y0 - 1.5, 0], 1.3, w * 1.3, [[-0.45, 0], [0, 1.2], [0.1, 1.5]], INK.stone, { coat: 'carved' });
        R_.plate([[-g, y0], [g, y0], [g, hi(1) + 0.3], [0, hi(1) + 0.3 + w * 0.8], [-g, hi(1) + 0.3]], 0.75, 1.5, INK.stone, { coat: 'wall' }); for (const s of SIDES) R_.beam([s * (g + 0.12), hi(1) + 0.24, 0.1], [0, hi(1) + 0.46 + w * 0.8, 0.1], 0.3, 1.5, INK.pale);
      })); return true;
    },
    // A pier at the corner of a chapel: it draws in by stages under string courses, and saints stand in its sides. angle: where its front looks
    saintPier: (p, w, y0, y1, { angle = 0, at: levels = [], sides = [0, 1, 3] } = {}) => { plan.later(p, (Q) => Q.B.as('saint pier', () => {
      const F = Q.B.at(p.x, 0, p.y, (-angle * PI) / 180), h = y1 - y0; Q.B.as('adrift', () => sunk(F, w, w)); F.loft([0, LOW, 0], w, w, [[0.5, 0], [0.5, y0 - LOW], [0.3, y0 - LOW + 0.7], [0.3, y0 - LOW + h * 0.34], [0.1, y0 - LOW + h * 0.34 + 0.6], [0.1, y0 - LOW + h * 0.68], [0, y0 - LOW + h * 0.68 + 0.4], [0, y1 - LOW]], INK.stone, { coat: 'wall' });
      for (const [v, o] of [[-0.3, 0.5], [h * 0.34 - 0.3, 0.3], [h * 0.68 - 0.4, 0.1], [h - 0.5, 0]]) moulding(F, [0, y0 + v, 0], w + 2 * o, w + 2 * o, 0.55, 0.24, INK.pale, { gold: true, coat: 'carved' });
      for (const v of levels) for (const i of sides) { const o = v < y0 + h * 0.34 ? 0.3 : v < y0 + h * 0.68 ? 0.1 : 0; niche(F.child([0, 0, 0], i * H).child([0, 0, w / 2 + o]), 0, v, w * 0.56, w * 1.9); } pinnacle(F, w * 0.72, y1 - 0.2, y1 + w * 1.5, w * 2.2);
    })); return true; },
    // A bay of the terrace for a bell to stand on: the floor goes on past its edge, on the same arcade, with a balustrade round it. e: the edge, p: its middle
    bellBay: (e, p, y, w) => { plan.later(p, (Q) => Q.B.as('terrace bay', () => {
      const l = hypot(p.x - e.x, p.y - e.y), t = { x: (p.x - e.x) / l, y: (p.y - e.y) / l }, L = l + w / 2, P = (u, v) => ({ x: e.x + t.x * v - t.y * u, y: e.y + t.y * v + t.x * u }), m = P(0, L / 2), F = Q.B.at(m.x, 0, m.y, atan2(t.x, t.y)), [a, b, d, f] = [P(-w / 2, 0), P(-w / 2, L), P(w / 2, L), P(w / 2, 0)];
      Q.B.as('adrift', () => sunk(F, w, L)); F.loft([0, LOW, -0.1], w - 0.9, L - 0.7, [[0, 0], [0, y - LOW - 0.3]], INK.dark, { coat: 'wall' }); F.loft([0, y - 0.4, -0.15], w, L + 0.3, [[-0.05, 0], [0, 0.1], [0, 0.39]], INK.stone, { coat: 'carved' }); for (const s of SIDES) F.box([s * w * 0.36, y - 0.02, 0], [0.1, 0.03, L - 0.6], INK.brass, { b: 0 });
      if (w > 6) for (const s of SIDES) lantern(c, F.child([s * (w / 2 - 0.75), y, L / 2 - 0.85]), 2.9, true, 1.3);
      for (const [A, Z] of [[a, b], [b, d], [d, f]]) { let [s, z] = [A, Z]; if ((z.x - s.x) * (m.y - s.y) - (z.y - s.y) * (m.x - s.x) < 0) [s, z] = [z, s]; const c_ = { x: (s.x + z.x) / 2, y: (s.y + z.y) / 2 }, yaw = atan2(-(z.y - s.y), z.x - s.x), C = cos(yaw), N = sin(yaw), E = { x: c_.x, z: c_.y, y, yaw, L: hypot(z.x - s.x, z.y - s.y), at: (u, v = 0) => [c_.x + C * u + N * v, c_.y - N * u + C * v] }; balustrade(Q, E, { gone: 0 }); undercroft(Q, E); }
    })); return true; },
    // A great bell between two posts of stone, hung so low that whoever stands on the floor before it sees all of it. half: from its middle to a post
    greatBell: (p, y, half, size, { angle = 0, lip = 1.3 } = {}) => { plan.later(p, (Q) => Q.B.as('great bell', () => {
      const F = Q.B.at(p.x, 0, p.y, (-angle * PI) / 180), t = max(0.42, size * 0.17), top = y + lip + size + t * 1.72, w = 1.25, sp = top + 0.5, rise = half * 0.95, A = (e) => outline(2 * half - w, sp, sp, rise, e, 9).slice(1, -1);
      for (const s of SIDES) { const G = F.child([s * half, 0, 0]); G.loft([0, y - 0.4, 0], w, w * 1.15, [[0.24, 0], [0.24, 0.9], [0.06, 1.25], [0, 1.3], [0, sp - y + 0.4]], GATE, { coat: 'wall' }); moulding(G, [0, y + 0.5, 0], w + 0.16, w * 1.15 + 0.16, 0.3, 0.12, INK.pale, { gold: true, coat: 'carved' }); moulding(G, [0, sp - 0.3, 0], w, w * 1.15, 0.46, 0.2, INK.pale, { gold: true, coat: 'carved' }); niche(G.child([0, 0, w * 0.575]), 0, y + 2.1, w * 0.56, 2.5); pinnacle(G.child([s * w * 0.1, 0, 0]), w * 0.66, sp + 0.1, sp + rise * 0.8, w * 1.4); const [x, , z] = G.world([0, 0, 1.3]); if (!F.fit) c.fires.push([x - s * 1.1, y + 3, z, 1.5, 4.2]); }
      F.plate([...A(0.62), ...A(0).reverse()], 0.4, 0.8, GATE, { coat: 'wall' }); for (const z of SIDES) { F.draw(at(A(0.12), z * 0.42), PRO.mould(0.34, 0.3), INK.pale, { face: [0, 0, z], joint: 0.8 }); F.draw(at(A(0.4), z * 0.44), PRO.bead(0.06), INK.gold, { face: [0, 0, z], ends: false }); } finial(F, [0, sp + rise + 0.5, 0], 1.2, INK.gold); hung(F, half - w / 2 + 0.1, top, size);
    })); return true; },
    // The steps of a long stair: a rounded nosing of pale stone on every tread, and here and there a landing between two lanterns
    stairway: (id, { landings = 3 } = {}) => {
      const o = k.room(id), n = o.steps, run = o.flight / n, rise = o.rise / n, half = o.item.width / 2 - 0.42, a = k.onPath(o, o.s0), e = k.onPath(o, o.s0 - 1); if (!(rise > 0)) return true; const rests = Array.from({ length: landings }, (_, i) => round((n * (i + 1)) / (landings + 1)));
      const post = (s, q, y) => { const p = k.onPath(o, s, q * (o.item.width / 2 + 0.75)); if (k.free(p, 0.6)) { k.corbel(k.onPath(o, s, (q * o.item.width) / 2), p, y - 0.1, 1.7); plan.later(p, (Q) => Q.B.as('landing pier', () => { const F = Q.B.at(p.x, 0, p.y, yawOf(a, e)); F.loft([0, y - 0.3, 0], 1.1, 1.1, [[0.14, 0], [0.14, 0.5], [0, 0.66], [0, 2], [0.16, 2.2], [0.2, 2.4], [0.2, 2.56], [0, 2.62]], INK.pale, { coat: 'carved' }); F.loft([0, y + 2.05, 0], 1.1, 1.1, [[0.2, 0], [0.22, 0.02], [0.22, 0.08], [0.2, 0.1]], INK.gold, { top: false }); lantern(c, F.child([0, y + 2.28, 0]), 0, true, 1.5); })); } };
      for (const i of rests) for (const q of SIDES) post(o.s0 + (i + 1) * run, q, o.low + rise * (i + 2));
      for (let j = 0; j < n; j += 12) { const m = min(n, j + 12), p = k.onPath(o, o.s0 + ((j + m) / 2) * run); plan.later(p, (Q) => Q.B.as('stair', () => { const F = Q.B.at(a.x, o.low, a.y, yawOf(a, e)); // z comes down the stair
        for (let i = j; i < m; i++) { const y = rise * (i + 1), z = -i * run, r = rests.find((v) => i >= v && i < v + 2); if (r !== undefined) { if (i > r) continue; const Y = rise * (r + 2), D = run * 2; F.box([0, Y - rise * 2 + 0.01, z - D / 2 + 0.06], [2 * half, rise * 2, D + 0.12], INK.pale, { coat: 'carved', b: 0.06 }); F.box([0, Y - 0.13, z + 0.14], [2 * half, 0.06, 0.05], INK.gold, { b: 0.01 }); F.box([0, Y - 0.004, z - D * 0.2], [2 * half - 0.8, 0.02, 0.07], INK.gold, { b: 0 }); F.box([0, Y - 0.004, z - D * 0.8], [2 * half - 0.8, 0.02, 0.07], INK.gold, { b: 0 }); continue; }
          F.box([0, y - 0.07, z - 0.03], [2 * half, 0.085, 0.2], shade(INK.pale, 0.8 + 0.3 * luck(i, 3)), { coat: 'carved', b: 0.03 }); F.box([0, y - rise + 0.005, z - 0.01], [2 * half, 0.05, 0.03], INK.soot, { b: 0 }); } })); }
      return true;
    },
  };
};
void abs;
