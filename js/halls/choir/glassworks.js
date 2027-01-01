// What glaziers leave behind them: a wing of leaded glass clamped to a pier, tall windows with the glass half out of them, and the furnaces where it was
// made. Made for the Warrant (greybox/choir-warrant.js). Every one stands in a frame F of the workbench (bench.js): x along its front, z out of it.
import { PRO, shade } from './bench.js';
import { INK } from './materials.js';
import { fire, pierOf } from './dress.js';
import { circle, crocket, crownAt, finial, moulding, outline, pinnacle } from './parts.js';
import { sunk } from './keyworks.js';

const { sin, cos, PI, abs, max, min, round, hypot, atan2, floor, exp } = Math, H = PI / 2, SIDES = [-1, 1], LOW = -30;
const luck = (a, b = 0) => { const v = sin(a * 12.9898 + b * 78.233 + 1.7) * 43758.5453; return v - floor(v); }, lerp = (a, b, t) => a + (b - a) * t, mixed = (L, t) => { const e = min(0.999, max(0, t)) * (L.length - 1), i = floor(e); return [0, 1, 2].map((k) => lerp(L[i][k], L[i + 1][k], e - i)); };
const at = (P, z) => P.map(([x, y]) => [x, y, z]);

// one piece of coloured glass with the light behind it: bright in its middle, deep at the lead round it, and the same from both sides
function lit(G, P, z, ink, hot) {
  const m = [0, 1].map((k) => P.reduce((t, q) => t + q[k], 0) / P.length), I = []; for (let i = 0; i < P.length; i++) { const a = i + 1, b = ((i + 1) % P.length) + 1; I.push(0, a, b, 0, b, a); } let n = 0; // the corners come in the order they are given in
  G.mesh([m, ...P], I, z, 'ember', (x, y) => [x, y], () => (n++ ? 0.2 + 0.22 * hot : 0.5 + 0.95 * hot), ink);
}
// The colours of a feather from its root to its tip, for the three rows of them
const HUES = [[[1, 0.36, 0.04], [0.9, 0.1, 0.03], [0.66, 0.015, 0.03], [0.34, 0.012, 0.1], [0.14, 0.035, 0.34], [0.75, 0.16, 0.04]], [[1, 0.42, 0.06], [0.9, 0.13, 0.03], [0.66, 0.015, 0.03], [0.3, 0.02, 0.2]], [[1, 0.52, 0.12], [1, 0.27, 0.04], [0.8, 0.05, 0.05]]];
// a feather l long and w wide, its root at the foot of G and its tip up: panes set slantwise to both sides of a rib of gold. torn: how much of its tip has gone
function feather(G, l, w, z, hues, seed, torn) {
  const n = max(3, round(l / 1.5)), wide = (t) => w * (t < 0.62 ? 0.3 + 0.7 * sin((t / 0.62) * H) : (1 - t) / 0.38 * (0.86 + 0.14 * (1 - t) / 0.38) + 0.02), slant = 0.1, keep = torn > 0 ? n - 1 - round(torn * 2) : n, L = { bevel: 0 };
  G.beam([0, 0, z], [0, (l * keep) / n + (torn ? 0.5 : 0), z], 0.1 + w * 0.07, 0.16, INK.gold); if (G.fit) return;
  for (const s of SIDES) for (let i = 0; i < keep; i++) { const a = i / n, b = (i + 1) / n, y = (t) => l * t, out = (t) => [s * wide(t), y(min(1, t + slant * (1 - t)))], P = [[0, y(a)], out(a), ...(i === n - 1 ? [[0, l]] : [out(b), [0, y(b)]])], v = luck(seed * 7 + i, s + 3); if (torn && v < 0.1) continue;
    if (torn && i === keep - 1) { P[2] = [s * wide(b) * 0.35, y(b) - l * 0.02]; P[3] = [s * wide(b) * 0.3, y(a) + l * 0.05]; P.push([0, y(b) - l * 0.07]); } lit(G, P, z, mixed(hues, (i + 0.5) / n + (v - 0.5) * 0.3), luck(i + seed, s * 5) * 0.8);
    G.beam([...P[1], z], [...P[2], z], 0.07, 0.1, INK.gold, L); if (i) G.beam([...P[0], z], [...P[1], z], 0.05, 0.08, INK.bell, L); }
}

export const glasscrafts = (c, k) => {
  const { plan } = c, yawOf = (p, q) => atan2(q.x - p.x, q.y - p.y);
  return {
    // A wing of glass. Its root is a shoulder of gilt plates on a pier of the terrace, held by three bands of iron; an arm of gold goes up and out from it, and
    // three rows of feathers hang from the arm
    glassWing: (p, y, R, { angle = 0, side = 1 } = {}) => {
      const e = k.floor.rooms.map((r) => k.edge(r.item.id, p)).reduce((a, b) => (hypot(b.x - p.x, b.y - p.y) < hypot(a.x - p.x, a.y - p.y) ? b : a)); k.corbel(e, p, y + 0.98, 5); k.corbel(e, p, y - 2.2, 3.4);
      plan.later(p, (Q) => Q.B.as('glass wing', () => {
        const F = Q.B.at(p.x, 0, p.y, (-angle * PI) / 180), Y = y + 1, w = 3.5; Q.B.as('adrift', () => sunk(F, w, w, 0, -1.5)); F.loft([0, LOW, -1.5], w, w, [[1.1, 0], [1, (Y - LOW) * 0.5], [0.5, (Y - LOW) * 0.54], [0.5, Y - LOW - 5], [0.1, Y - LOW - 3.6], [0.1, Y - LOW - 0.5]], INK.stone, { coat: 'wall' });
        const top = Y + R * 0.3; moulding(F, [0, Y - 0.6, -1.5], w, w, 0.8, 0.34, INK.pale, { gold: true, coat: 'carved' }); pierOf(F.child([0, Y, -1.5]), w, w, top - Y, INK.stone); pinnacle(F.child([0, 0, -1.5]), w * 0.66, top - 0.3, top + 3.4, 4.6);
        const S = [side * 0.4, Y + R * 0.14], A = [S, [side * R * 0.13, Y + R * 0.33], [side * R * 0.27, Y + R * 0.47], [side * R * 0.42, Y + R * 0.53], [side * R * 0.55, Y + R * 0.6], [side * R * 0.64, Y + R * 0.7]], n = 20, arm = Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * (A.length - 1), j = min(A.length - 2, floor(t)), u = t - j, q = (m) => A[max(0, min(A.length - 1, m))]; return [0, 1].map((v) => 0.5 * (2 * q(j)[v] + (q(j + 1)[v] - q(j - 1)[v]) * u + (2 * q(j - 1)[v] - 5 * q(j)[v] + 4 * q(j + 1)[v] - q(j + 2)[v]) * u * u + (3 * q(j)[v] - q(j - 1)[v] - 3 * q(j + 1)[v] + q(j + 2)[v]) * u ** 3)); }), on = (t) => { const i = min(n - 1, floor(t * n)), u = t * n - i; return [0, 1].map((v) => lerp(arm[i][v], arm[i + 1][v], u)); };
        const r = R * 0.027; F.tube(arm.map(([a, b]) => [a, b, 0.55]), r, INK.gold, { n: 12, fat: (t) => 1.25 - 0.85 * t });
        // the bands of iron round the pier, and the socket that the arm comes out of
        for (const v of [0.07, 0.14, 0.21]) { F.box([0, Y + R * v - 0.24, -1.5], [w + 0.34, 0.5, w + 0.34], INK.iron, { b: 0.05 }); for (const a of [-1.3, 1.3]) F.turn([a, Y + R * v, 0.42], [[0.2, 0], [0.18, 0.1], [0, 0.18]], INK.gold, { a: [H, 0, 0], n: 8 }); } F.box([0, Y + R * 0.05, 0.1], [2.3, R * 0.19, 0.9], INK.brass, { b: 0.16 });
        F.turn([S[0], S[1], 0.5], [[2.1, 0], [2.1, 0.24], [1.8, 0.36], [1.7, 0.62], [1.3, 0.72], [1.2, 1.02], [0.7, 1.24], [0.36, 1.6], [0, 1.66]], INK.gold, { a: [H, 0, 0], n: 28 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; F.turn([S[0] + cos(a) * 1.94, S[1] + sin(a) * 1.94, 0.7], [[0.15, 0], [0.13, 0.1], [0, 0.16]], INK.brass, { a: [H, 0, 0], n: 7 }); }
        // plates laid over each other down the arm like the small feathers of a bird
        for (let i = 0; i < 15; i++) { const t = 0.03 + i * 0.066, [a, b] = on(t), [a1, b1] = on(min(1, t + 0.02)), way = atan2(b1 - b, a1 - a), z = R * 0.068 * (1 - t * 0.5); for (const q of SIDES) { const G = F.child([a, b, 0.55 + r * 1.1 * (1.2 - t * 0.8) - 0.06 * (i % 2)], [0, 0, way + H + (side > 0 ? 0 : 0) + q * 0.62]); G.plate([[-z * 0.34, -z * 0.3], [z * 0.34, -z * 0.3], [z * 0.5, z * 0.36], [0, z * 1.06], [-z * 0.5, z * 0.36]].map(([u, v]) => [u, -v]).reverse(), 0.1, 0.16, q * (i % 2 ? 1 : -1) > 0 ? shade(INK.gold, 1.5) : INK.gold, { bevel: 0.05 }); } }
        for (const [j, m, t0, l0, l1, w0, a0, a1] of [[0, 14, 1, 0.66, 0.5, 0.062, 72, -66], [1, 13, 0.97, 0.43, 0.32, 0.052, 64, -74], [2, 12, 0.94, 0.23, 0.18, 0.042, 54, -80]]) for (let i = 0; i < m; i++) { const t = i / (m - 1), [a, b] = on(t0 * (1 - t) ** 0.8 + 0.03 * t), l = R * lerp(l0, l1, t) * (0.9 + 0.2 * luck(i, j + p.x)), d = ((a0 + (a1 - a0) * t ** 0.85 + (luck(i, j + 9) - 0.5) * 6) * PI) / 180, go = atan2(sin(d), side * cos(d)); feather(F.child([a, b, 0.2 + j * 0.28 + (i % 2) * 0.1], [0, 0, go - H]), l, R * w0 * (0.9 + 0.2 * luck(i, j)), 0, HUES[j], i * 5 + j, j === 0 && luck(i, p.y) < 0.24 ? 0.3 + luck(i, 2) * 0.7 : 0); }
      })); for (const [u, v] of [[0.3, 0.3], [0.5, 0.55]]) c.w.halos.push([p.x + side * R * u, y + R * v, p.y + 1, R * 0.34, 0xff5a3a]); return true;
    },
    // What stands on the sill of a broken window: jambs, a pointed head under a gable, mullions, and glass that still holds to the lead round the holes in it
    brokenWindow: (p, f, w, h, y, seed) => { plan.later(p, (Q) => Q.B.as('broken window', () => {
      const F = Q.B.at(p.x, 0, p.y, yawOf(p, f(0, 1))), y0 = y + 1.85, sp = y + h * 0.62, rise = h * 0.36, n = max(3, round(w / 2.3)), lw = w / n, top = (x) => sp + crownAt(w / 2, rise, x), W = w / 2 + 1.5, O = (o) => outline(w, y0, sp, rise, o, 10), head = sp + rise + 2.6;
      for (const s of SIDES) { pierOf(F.child([s * (w / 2 + 0.75), y0 - 0.1, 0]), 1.7, 2.3, sp - y0 + 0.1, INK.stone); }
      F.plate([[w / 2, sp], [W, sp], [W, sp + 1.2], [0, head], [-W, sp + 1.2], [-W, sp], [-w / 2, sp], ...O(0).slice(1, -1).reverse().slice(1, -1)], 0.6, 1.2, INK.stone, { coat: 'wall' });
      for (const z of SIDES) { F.draw(at(O(0.1), z * 0.62), PRO.mould(0.5, 0.6), INK.pale, { face: [0, 0, z], joint: 0.9 }); F.draw(at(O(0.62).slice(1, -1), z * 0.72), PRO.mould(0.5, 0.6), INK.stone, { face: [0, 0, z], joint: 0.9 }); F.draw(at(O(0.36), z * 0.94), PRO.bead(0.05), INK.gold, { face: [0, 0, z], ends: false }); } // orders on both faces
      for (const s of SIDES) { F.draw([[s * (W + 0.2), sp + 1.2, 0], [0, head + 0.3, 0]], PRO.bar(0.5, 1.7), INK.pale, { joint: 1.3 }); for (let i = 1; i < 6; i++) crocket(F, [s * (W + 0.2) * (1 - i / 6), sp + 1.5 + (head - sp - 1.1) * (i / 6), 0], 0.9, [0, 0, -s * 0.8]); } finial(F, [0, head + 0.3, 0], 1.5, INK.gold);
      // a wheel in the head, held by the mullions that run up to it
      const R = w * 0.25, cy = sp + rise * 0.3, rim = circle(0, cy, 0, R, 28), low = cy - R - lw * 0.7; F.draw(rim, PRO.bar(0.34, 0.6), INK.stone, { closed: true, joint: 0.9 }); F.draw(circle(0, cy, 0.34, R * 1.02, 28), PRO.bead(0.05), INK.gold, { closed: true, ends: false }); F.draw(circle(0, cy, 0, R * 0.3, 14), PRO.bar(0.2, 0.44), INK.pale, { closed: true });
      for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * PI, P = (b, q) => [cos(a + b) * R * q, cy + sin(a + b) * R * q]; F.beam([...P(0, 0.28), 0], [...P(0, 1), 0], 0.15, 0.34, INK.stone); if (luck(seed + i, 8) < 0.35) continue; const e = PI / 10 - 0.03, q = luck(seed * 3 + i, 4), deep = q < 0.5 ? 0.97 : 0.55 + 0.3 * q; shards(F, [P(-e * 0 + 0.03, 0.34), P(2 * e, 0.34), P(2 * e, q < 0.5 ? deep : 0.97), P(e, deep), P(0.03, 0.96)], 0.9 + q * 0.5, seed); }
      for (const s of SIDES) F.beam([s * R * 0.98, cy, 0], [s * (w / 2 - 0.1) * 0.94, cy - 0.1, 0], 0.26, 0.5, INK.stone);
      for (let i = 1; i < n; i++) { const x = (i - n / 2) * lw, hit = abs(x) < R ? cy - Math.sqrt(R * R - x * x) : top(x); F.draw([[x, y0, 0], [x, hit, 0]], PRO.bar(0.24, 0.56), INK.stone, { joint: 1.6 }); } const V = [y0]; const tiers = max(3, round((low - y0) / 3.4)); for (let i = 1; i <= tiers; i++) V.push(lerp(y0, low, i / tiers)); for (const v of V.slice(1)) F.box([0, v - 0.05, 0], [w, 0.1, 0.16], INK.iron, { b: 0 });
      for (let i = 0; i < n; i++) { const a = (i - n / 2) * lw + 0.1, b = a + lw - 0.2, A = outline(lw, low, low, lw * 0.62, 0, 5).slice(1, -1); F.draw(at(A.map(([u, v]) => [u + (a + b) / 2, v]), 0), PRO.bar(0.18, 0.44), INK.stone); V.slice(0, -1).forEach((v, j) => pane(F, a, b, v + 0.06, V[j + 1] - 0.06, seed * 13 + i * 5 + j, j === 0 ? 0.75 : j === V.length - 2 ? 0.55 : 0.62)); }
    })); return true; },
    // A furnace: two mouths under round arches, a hood of copper over them, a stack that draws into the wall, and the irons of whoever worked here
    furnace: (p, y) => { plan.later(p, (Q) => Q.B.as('furnace', () => {
      const F = Q.B.at(p.x, 0, p.y, 0), w = 8.6, d = 3.8, h = 3.7, z = d / 2, brick = shade(INK.stone, 0.62); F.loft([0, y - 0.1, 0], w, d, [[0.4, 0], [0.4, 0.3], [0.2, 0.5], [0, 0.54]], INK.stone, { coat: 'carved' });
      const mouths = SIDES.map((s) => outline(2.2, y + 0.75, y + 1.7, 1.15, 0, 7).map(([a, b]) => [a + s * 2.1, b])); F.loft([0, y + 0.3, -0.55], w, d - 1.1, [[0, 0], [0, h]], brick, { coat: 'wall' }); F.plate([[-w / 2, y + 0.3], [w / 2, y + 0.3], [w / 2, y + h + 0.3], [-w / 2, y + h + 0.3]], z, 1.2, brick, { holes: mouths, coat: 'wall' });
      for (const s of SIDES) { const x = s * 2.1, arch = outline(2.2, y + 1.7, y + 1.7, 1.15, 0.3, 7).slice(1, -1).map(([a, b]) => [a + x, b, z + 0.02]); F.draw(arch, PRO.bar(0.62, 0.3), INK.stone, { joint: 0.42, coat: 'carved' }); F.box([x, y + 0.5, z + 0.25], [2.9, 0.26, 0.9], INK.iron, { b: 0.05 }); for (let i = 0; i < 6; i++) { const e = 1 - i / 6; F.box([x, y + 0.76 + i * 0.34, z - 1.1], [2.16, 0.35, 0.1], [0.05 + 1.5 * e * e, 0.008 + 0.42 * e ** 3, 0.005 + 0.08 * e ** 5], { coat: 'ember', b: 0 }); } for (let i = 0; i < 9; i++) F.box([x + (luck(i, s) - 0.5) * 1.9, y + 0.74, z - 0.3 - 0.7 * luck(i, 4)], [0.3, 0.2, 0.26], [2.2, 0.5, 0.08], { a: [i, i * 2, 0], coat: 'ember', b: 0.04 });
        const [X, Y, Z] = F.world([x, y + 0.85, z - 0.35]); fire(c, X, Y, Z, 0.34, { power: 0.55, lamp: 0.7 }); // an iron door stands open beside each mouth, and smoke has blackened the stone over it
        const D = F.child([x + s * 1.24, 0, z + 0.1], s * -1.05 + (s > 0 ? 0 : PI)); D.plate(outline(1.06, y + 0.8, y + 1.9, 0.8, 0, 5).map(([a, b]) => [a + 0.55, b]), 0.06, 0.12, INK.iron); for (const v of [1.15, 1.95]) D.box([0.5, y + v, 0], [1.1, 0.12, 0.18], INK.bronze, { b: 0.02 });
        if (!Q.B.S.fit) F.mesh([[x - 1.2, y + 2.6], [x + 1.2, y + 2.6], [x + 1.5, y + h + 0.28], [x - 1.5, y + h + 0.28], [x, y + 3.1]], [0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4], z + 0.02, 'chalk', (a, b) => [a, b], () => 1, INK.soot); }
      moulding(F, [0, y + h + 0.25, 0], w, d, 0.44, 0.24, INK.stone, { coat: 'carved' });
      // the hood: ribbed copper on two curved brackets, its lip blackened
      const hy = y + h + 0.3; for (const q of [-w / 2 + 0.3, 0, w / 2 - 0.3]) F.draw(Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * H; return [q, hy - 1.7 + 1.75 * sin(a), z + 0.08 + 1.25 * (1 - cos(a))]; }), PRO.bar(0.2, 0.22), INK.iron, { face: [1, 0, 0] });
      F.loft([0, hy, 0.62], w + 0.3, d + 1.6, [[0.06, 0], [0.06, 0.32], [-0.06, 0.4], [-0.5, 1.1], [-1.15, 2], [-1.75, 3.3]], shade(INK.verdigris, 0.34)); F.loft([0, hy, 0.62], w + 0.3, d + 1.6, [[0.06, 0.06], [0.11, 0.1], [0.11, 0.2], [0.06, 0.24]], INK.brass, { top: false }); for (let i = 0; i <= 8; i++) { const u = (i / 8 - 0.5) * 2, x0 = u * (w / 2 + 0.05), x1 = u * (w / 2 - 1.66); F.beam([x0, hy + 0.38, 0.62 + d / 2 + 0.74], [(x0 * 2 + x1) / 3, hy + 1.1, 0.62 + d / 2 + 0.33], 0.12, 0.12, INK.bronze, { bevel: 0 }); F.beam([(x0 * 2 + x1) / 3, hy + 1.1, 0.62 + d / 2 + 0.33], [x1, hy + 3.3, 0.62 + d / 2 - 0.92], 0.12, 0.12, INK.bronze, { bevel: 0 }); }
      const s0 = hy + 3.1, sh = 7.4; F.loft([0, s0, -0.35], 3.4, 2.6, [[0.2, 0], [0.2, 0.5], [0, 0.7], [0, sh * 0.5], [-0.3, sh * 0.62], [-0.3, sh]], brick, { coat: 'wall' }); for (const v of [0.3, sh * 0.5, sh - 0.3]) moulding(F, [0, s0 + v, -0.35], v > 4 ? 2.8 : 3.4, v > 4 ? 2 : 2.6, 0.34, 0.16, INK.stone, { coat: 'carved' }); F.box([0, s0 + sh * 0.72, -1.5], [1.5, 1.6, 2], brick, { coat: 'wall' }); for (const u of SIDES) F.turn([u * 0.66, s0 + sh, -0.35], [[0.5, 0], [0.42, 0.2], [0.38, 1.1], [0.5, 1.2], [0.5, 1.35], [0.3, 1.36]], INK.iron, { n: 12 });
      const [X, Y, Z] = F.world([0, s0 + sh + 1.4, -0.35]); c.w.smokes.push([X, Y, Z, 2.4, 0x6a6078]);
      // blowing irons and hooks on a rail between the mouths, and sheets of glass set to cool on both sides
      F.box([0, y + 2.9, z + 0.1], [1.3, 0.1, 0.12], INK.iron); for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.27, l = 1.5 + 0.5 * luck(i, 7); F.rod([x, y + 2.9, z + 0.2], [x, y + 2.95 - l, z + 0.2], 0.035, i % 2 ? INK.iron : INK.steel, { n: 6 }); F.turn([x, y + 2.8 - l, z + 0.2], i % 2 ? [[0.02, 0], [0.11, 0.08], [0.02, 0.18]] : [[0.05, 0], [0.07, 0.18]], i === 2 ? [2.4, 0.7, 0.1] : INK.iron, { n: 8, ...(i === 2 && { coat: 'ember' }) }); }
      for (const s of SIDES) { const G = F.child([s * (w / 2 + 2.1), 0, 0.2]); G.box([0, y - 0.05, 0], [2.6, 0.24, 2.6], INK.oak); for (const v of SIDES) { G.box([0, y + 0.6, v * 1.1], [2.6, 0.14, 0.14], INK.oak); for (const u of SIDES) G.box([u * 1.2, y + 0.1, v * 1.1], [0.16, 2, 0.16], INK.oak); } for (let i = 0; i < 6; i++) { const S = G.child([(i - 2.5) * 0.38, y + 0.18, 0], [0, H, 0]), q = 1.7 + 0.9 * luck(i, s + 4), tone = mixed([[0.9, 0.06, 0.04], [0.7, 0.02, 0.16], [0.9, 0.3, 0.05]], luck(i, s)); S.box([0, 0, 0], [2, 0.06, 0.09], INK.bell); lit(S, [[-0.95, 0.04], [0.95, 0.04], [0.95, q], [0.3, q + 0.2 * luck(i, 1)], [-0.95, q - 0.3 * luck(i, 2)]], 0, tone, 0.1); } }
    })); return true; },
  };
};
// a piece of what the window showed, cut to any outline
function shards(F, P, bright, seed) { if (F.fit) return; F.pane(P, 0.02, 'lancet', (x, y) => [x / 4.2 + seed * 0.37, y / 8.4], shade(INK.ruby, bright)); }
// One pane between its bars: whole, or with a star knocked out of it, so that what is left are points of glass that hold to the lead
function pane(F, x0, x1, y0, y1, seed, whole) {
  if (F.fit) return; const v = luck(seed, 3), N = 16, per = 2 * (x1 - x0 + y1 - y0), edge = (t) => { let s = t * per; const w = x1 - x0, h = y1 - y0; if (s < w) return [x0 + s, y0]; s -= w; if (s < h) return [x1, y0 + s]; s -= h; if (s < w) return [x1 - s, y1]; s -= w; return [x0, y1 - s]; }, uv = (x, y) => [x / 4.2 + 0.1 * luck(seed), y / 8.4], tone = 0.75 + 0.75 * luck(seed, 5), ink = INK.ruby;
  if (v > whole + 0.3) { F.pane([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 0.02, 'lancet', uv, shade(ink, tone)); return; }
  const m = [lerp(x0, x1, 0.35 + 0.3 * luck(seed, 6)), lerp(y0, y1, 0.35 + 0.3 * luck(seed, 7))], far = v < 0.36 ? 1 : v < 0.74 ? 0.84 : 0.55, few = v < 0.2, corner = [0, (x1 - x0) / per, (x1 - x0 + y1 - y0) / per, (2 * (x1 - x0) + y1 - y0) / per], T = [...corner, ...Array.from({ length: N }, (_, i) => (i + 0.3 + 0.4 * luck(seed, i)) / N)].sort((a, b) => a - b), V = [], I = [];
  T.forEach((t, i) => { const e = edge(t), g = luck(seed * 3 + i, 9), q = i % (few ? 5 : 2) === 1 ? max(0, far - 0.36 - 0.34 * g) : min(0.995, far + 0.1 + 0.3 * g); V.push(e, [lerp(m[0], e[0], q), lerp(m[1], e[1], q)]); const a = 2 * i, b = (2 * (i + 1)) % (2 * T.length); I.push(a, b, b + 1, a, b + 1, a + 1); });
  F.mesh(V, I, 0.02, 'lancet', uv, (x, y) => tone * (0.8 + 0.5 * exp(-hypot(x - m[0], y - m[1]))), ink);
}
void round;
