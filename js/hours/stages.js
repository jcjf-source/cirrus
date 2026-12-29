// What stands round the last floor of each stage of the Court of Hours. Everything is given from the middle of that floor, +z towards the dock,
// and nothing here, however far it swings, comes nearer to the middle than 18.5 metres.
import { T, TAU } from '../gfx.js';
import { put, pivot, copies } from '../terrace_parts.js';
import { cutting, facadeMat, Kit, soot, M } from './carve.js';
import { bay, hanger, weight, sector, glassMat, PIN, SWING, RIM } from './parts.js';
import { lamp } from '../hour_masonry.js';
import { arcade, HUNG, islands, leavings, life, overhead, road, SUNKEN } from './clock_street.js';
import { plumb } from './town.js';
import { tower } from './vista.js';
import { reducedModel } from '../thrift.js';
import { landmark } from '../landmarks.js';
import { twinBeam, TWINS, TRAIN, wheelOf, orbit, sunBall, noonGate, NOON, solarFrame, SUN, RINGS } from './gates.js';
import { dawnBlade, DAWN, debtCrown, CROWN, paidGlass, handBridge, ROAD, dispatchPost, wing, WING, witnessBase, witnessSphere, WITNESS, thirteenth, BEHIND } from './relics.js';
import { clockFront, sandArcade, countingHouse, beam, pan, BEAM } from './street.js';

const { sin, cos, PI, sqrt } = Math, quarter = PI / 2;

export const OWN_CROSSING = 'tide'; // the stage whose last crossing is a landmark itself
// where nothing, or little, stands at noon, the old rim on the horizon has the sky to itself
export const OPEN_NOON = { arrival: [0.24, 160, 0.85], hunt: [0, 150, 0.72], clue: [0, 150, 0.72] };

export function raise(w, p, key) {
  cutting(w.rich);
  const mat = facadeMat();
  const stand = (K, x, y, z, yaw = 0) => { const m = put(w, K, p.x + x, y, p.z + z, yaw, true, mat); m.userData.hours = 1; return m; };
  // The same thing several times over: one mesh for each bank of them
  const row = (K, spots) => { const g = K.build(); for (const s of spots) { const m = new T.Mesh(g, mat); m.position.set(p.x + s[0], s[1], p.z + s[2]); m.rotation.y = s[3]; m.castShadow = m.receiveShadow = true; m.userData.hours = 1; w.g.add(m); } };
  const turn = (K, x, y, z, yaw, f) => { const r = pivot(w, K, p.x + x, y, p.z + z, yaw, f, mat); r.traverse((m) => (m.userData.hours = 1)); return r; };
  const glass = (G, x, y, z, yaw = 0) => { const m = put(w, G, p.x + x, y, p.z + z, yaw, false, glassMat()); m.renderOrder = 3; m.userData.hours = 1; };
  // Pieces of the great rim beyond the rail: [clockwise from noon, which end is cut]. They lie on a circle of nineteen metres
  const rim = (list) => { const cut = {}; for (const [a, c] of list) { const x = sin(a) * RIM[0], z = -cos(a) * RIM[0]; stand((cut[c] ??= soot(sector({ cut: c }))), x, 0, z, -a); } };
  let H, W;
  const swing = (x, y, z, yaw, k, phase = 0) => {
    H ??= soot(hanger(), { ground: -99, cell: 0.12 }); W ??= soot(weight(), { ground: -99, cell: 0.12 });
    stand(H, x, y, z, yaw).scale.setScalar(k);
    turn(W, x, y - PIN * k, z, yaw, (m, t) => { m.scale.setScalar(k); m.rotation.z = SWING * sin(t * sqrt(9.81 / (5 * k)) + phase); });
  };
  // One kit, cut only as fine as it will be seen: corners closer together than `cell` become one
  const lean = (K, cell) => { const g = K.build(); return reducedModel(g, cell, true) ?? g; };
  // What of a kit lies between two distances from noon. A phone also leaves out every face that turns its back on all the places its camera
  // can be: the hero stays on the floor, and the eye stays within twenty-one metres of the hero
  const EYES = [-1, 1].flatMap((x) => [0, 26].flatMap((y) => [-1, 1].map((z) => [x * 38, y, z * 38])));
  const part = (K, from = -Infinity, to = Infinity) => {
    const o = new Kit(), old = new Map(), at = (v, c) => K.pos[v * 3 + c];
    for (let i = 0; i < K.idx.length; i += 3) {
      const q = [K.idx[i], K.idx[i + 1], K.idx[i + 2]], [a, b, c] = q, z = (at(a, 2) + at(b, 2) + at(c, 2)) / 3; if (z < from || z >= to) continue;
      if (!w.rich) { const u = [0, 1, 2].map((k) => at(b, k) - at(a, k)), v = [0, 1, 2].map((k) => at(c, k) - at(a, k)), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (!EYES.some((e) => (e[0] - at(a, 0)) * n[0] + (e[1] - at(a, 1)) * n[1] + (e[2] - at(a, 2)) * n[2] > 0)) continue; }
      for (const v of q) { let k = old.get(v); if (k === undefined) { old.set(v, (k = o.n)); for (const [name, n] of [['pos', 3], ['nor', 3], ['uv', 2], ['col', 3], ['sw', 1]]) for (let j = 0; j < n; j++) o[name].push(K[name][v * n + j]); } o.idx.push(k); }
    } return o;
  };
  const show = (g, spots, shadow = true) => { for (const [x, y, z, yaw = 0] of spots) { const m = new T.Mesh(g, mat); m.position.set(p.x + x, y, p.z + z); m.rotation.y = yaw; m.castShadow = m.receiveShadow = shadow; m.userData.hours = 1; w.g.add(m); } };
  const build = { east() {
    const fine = w.rich ? 0.055 : 0.13, fronts = [...[-16, -8, 0, 8].map((z) => [-22.5, 0, z, quarter]), ...[-16, -8, 8].map((z) => [22.5, 0, z, -quarter])];
    show(lean(soot(clockFront()), fine), fronts);
    swing(-22.5, 8, -8, quarter, 0.8); swing(22.5, 8, -8, -quarter, 0.8, PI); swing(-22.5, 8, 8, quarter, 0.8, 1);
    show(lean(part(soot(road(), { cell: 0.5 })), w.rich ? 0.03 : 0.09), [[0, 0, 0]]); show(lean(part(soot(overhead(), { cell: 0.5, ground: -40 })), w.rich ? 0.04 : 0.11), [[0, 0, 0]]);
    const top = tower({ dome: true, time: [3, 9] });
    for (const s of [-1, 1]) { show(lean(part(soot(arcade(s, top), { cell: 0.5 })), w.rich ? 0.055 : 0.15), [[0, 0, 0]]); show(lean(part(soot(islands(s), { cell: 0.6, ground: -40 })), w.rich ? 0.12 : 0.26), [[0, 0, 0]], false); }
    show(lean(part(soot(leavings((x, z, r) => w.ao(p.x + x, p.z + z, r, 0.4)), { cell: 0.16 })), w.rich ? 0.012 : 0.045), [[0, 0, 0]]);
    const W2 = soot(plumb(), { ground: -99, cell: 0.2 }); for (const [x, y, z, t0] of HUNG) turn(W2, x, y, z, 0, (m, t) => { m.rotation.z = 0.34 * sin(t * 0.95 + t0); });
    // the sun and its rings, twice as large as Meridian's own, and held up by nothing
    const [ax, ay, az] = SUNKEN; RINGS.slice(0, 4).forEach(([r, q], i) => turn(soot(orbit(r, q, i % 2 ? M.bronze : M.brass), { ground: -99 }), ax, ay, az, 0, (m, t) => { m.scale.setScalar(2.1); m.rotation.set(0.25 + i * 0.8 + (i % 2 ? -0.05 : 0.045) * t * (i ? 1 : 0.4), 0.3 + i * 0.9, i * 2.7 + 0.08 * t); }));
    turn(soot(sunBall(1.75), { ground: -99 }), ax, ay, az, 0, (m, t) => { m.scale.setScalar(2.1); m.rotation.y = 0.12 * t; }); w.halos.push([p.x + ax, ay, p.z + az, 12, 0xffc164]);
    life(w, p, mat);
  },
  west() {
    for (const [x, z, yaw, level] of [[-24, 0, 90, 0.95], [-18.39, -15.43, 50, 0.5], [-4.17, -23.64, 10, 0.08]]) { const { K, G } = sandArcade(level); stand(soot(K), x, 0, z, (yaw * PI) / 180); glass(G, x, 0, z, (yaw * PI) / 180); }
  },
  watch() {
    stand(soot(countingHouse()), 0, 0, -23);
    const { at: [x, y, z], half, swing } = BEAM, lean = (t) => swing * sin(t * 0.55);
    turn(soot(beam(), { ground: -99 }), x, y, z - 23, 0, (m, t) => { m.rotation.z = lean(t); });
    for (const s of [1, -1]) turn(soot(pan(s > 0), { ground: -99 }), x, y, z - 23, 0, (m, t) => { const a = lean(t); m.position.set(s * half * cos(a), s * half * sin(a) - 0.2, 0); m.rotation.z = -0.35 * swing * 0.55 * cos(t * 0.55); });
  },
  b() {
    const Z = -23; stand(soot(twinBeam()), 0, 0, Z);
    for (const s of [1, -1]) swing(s * TWINS.x, TWINS.y, Z + TWINS.z, 0, TWINS.k, s > 0 ? 0 : PI); // towards one another, then away
    const cut = {}; TRAIN.forEach(([x, y, z, r, teeth], i) => { const K = (cut[teeth] ??= soot(wheelOf(r, teeth), { ground: -99 })), v = (0.16 * TRAIN[0][4]) / teeth, d = i === 0 ? 1 : i < 3 ? -1 : 1; turn(K, x, y, Z + z, 0, (m, t) => { m.rotation.z = d * v * t; }); });
    [[3.0, 0.34], [2.45, 0.28]].forEach(([r, q], i) => turn(soot(orbit(r, q), { ground: -99 }), 0, 13.3, Z + 1.3, 0, (m, t) => { m.rotation.set(1.15 + i * 0.5 + 0.12 * t * (i ? -1 : 1), i * 0.9, 0.3 + 0.2 * t); }));
    turn(soot(sunBall(0.62), { ground: -99 }), 0, 13.3, Z + 1.3, 0, (m, t) => { m.rotation.y = 0.3 * t; }); w.halos.push([p.x, 13.3, p.z + Z + 1.4, 3, 0xffc164]);
  },
  gate() {
    const Z = -23.5, [x, y, z] = NOON.clock, there = landmark(w, 'hoursClock', p.x + x, p.z + Z + z, 0, 1, y); stand(soot(noonGate(there)), 0, 0, Z);
    const [hx, hy, hz] = NOON.hub, K = soot(wheelOf(1.02, 20), { ground: -99 }); for (const [a, d] of [[-0.62, 1], [0.62, 1], [1.75, -1], [-1.75, -1]]) turn(K, hx + sin(a) * 3.05, hy + cos(a) * 3.05, Z + hz - 0.05, 0, (m, t) => { m.rotation.z = d * 0.3 * t; });
  },
  ruler() {
    const Z = -27.5, [x, y, z] = SUN; stand(soot(solarFrame()), 0, 0, Z);
    RINGS.forEach(([r, q], i) => turn(soot(orbit(r, q, i % 2 ? M.bronze : M.brass), { ground: -99 }), x, y, Z + z, 0, (m, t) => { if (!i) return; m.rotation.set(0.55 + i * 0.86, (i % 2 ? -0.09 : 0.075) * t + i * 1.1, i * 2.7 + 0.13 * t); }));
    turn(soot(sunBall(1.75), { ground: -99 }), x, y, Z + z, 0, (m, t) => { m.rotation.y = 0.16 * t; }); w.halos.push([p.x + x, y, p.z + Z + z, 9, 0xffc164]);
    for (const s of [1, -1]) swing(s * 13.05, 2.4 + 8 * 0.7, Z, 0, 0.56, s > 0 ? 0 : PI / 2);
  },
  arrival() {
    const x = -9, z = -22.5; stand(soot(dawnBlade()), x, 0, z);
    [[2.35, 0.24], [1.75, 0.18], [1.15, 0.16]].forEach(([r, q], i) => turn(soot(orbit(r, q, i % 2 ? M.bronze : M.brass), { ground: -99 }), x + DAWN[0], DAWN[1], z, 0, (m, t) => { m.rotation.set(0, PI / 2, 0); m.rotateX(-0.67 - i * 0.24 + (i ? 0.1 * sin(t * 0.3 + i) : 0)); }));
    rim([[-1.3, -1], [-1.04, 0], [-0.78, 1], [0.42, -1], [0.68, 0], [0.94, 0], [1.2, 1]]);
  },
  a() {
    const Z = -23.5, [x, y, z, k] = CROWN.glass, there = landmark(w, 'hoursGlass', p.x + x, p.z + Z + z, 0, k, y), { K, G } = debtCrown(!there); stand(soot(K), 0, 0, Z); if (G.n) glass(G, 0, 0, Z);
    [[-1.12, 0.8], [-0.78, 0.55], [0.78, 0.3], [1.12, 0.12]].forEach(([a, level]) => { const { K, G } = paidGlass(level), X = sin(a) * 21.4, Q = -cos(a) * 21.4; stand(soot(K), X, 0, Q, -a); glass(G, X, 0, Q, -a); });
  },
  tide() {
    const way = w.lay.B.find((b) => b.b === w.lay.P.indexOf(p)), from = way && w.lay.P[way.a], long = from ? Math.hypot(from.x - p.x, from.z - p.z) - from.r - 0.35 - 18.4 + 0.4 : 8, Z = 18.4 + long / 2 - 0.2, [x, y, z, k] = ROAD.weight;
    stand(soot(handBridge(long)), 0, 0, Z); swing(x, y, Z + z, 0, k);
    for (const s of [1, -1]) for (const e of [1, -1]) lamp(w, p.x + s * (ROAD.half + 0.62), 1.24, p.z + Z + e * (long / 2 - 0.3), 0.9);
    // the weights under the road are of a set: the rest of them keep time in a gallery at noon
    const K = soot(bay({ back: false, holds: 1 })); for (const i of [-1, 0, 1]) { const a = i * 0.352, X = sin(a) * 23.2, Q = -cos(a) * 23.2; stand(K, X, 0, Q, -a); swing(X, 8, Q, -a, 0.8, i * 0.9); }
    rim([[-0.94, -1], [-0.68, 0], [-0.42, 1], [0.42, -1], [0.68, 0], [0.94, 1]]);
  },
  hunt() {
    const K = soot(dispatchPost()), wings = [1, -1].map((s) => soot(wing(s), { ground: -99, cell: 0.14 }));
    for (const [i, [x, z, a]] of [[-22, -5, quarter], [22, -11, -quarter]].entries()) { stand(K, x, 0, z, a); [1, -1].forEach((s, j) => { const u = s * WING.at[0], v = WING.at[2]; turn(wings[j], x + cos(a) * u + sin(a) * v, WING.at[1], z - sin(a) * u + cos(a) * v, a, (m, t) => { m.rotation.z = s * WING.swing * sin(t * 0.9 + i * 1.7); }); }); }
  },
  clue() {
    const K = soot(witnessBase()); [[0, -22.5, 0], [20, 10, -116.565], [-20, 10, 116.565]].forEach(([x, z, a], i) => { const yaw = (a * PI) / 180; stand(K, x, 0, z, yaw); turn(soot(witnessSphere(i), { ground: -99, cell: 0.14 }), x, WITNESS[1], z, yaw, (m, t) => { m.rotation.x = 0.35 * sin(t * 0.4 + i * 2.1); }); });
    rim([[-1.2, -1], [-0.94, 0], [-0.68, 0], [-0.42, 1], [0.42, -1], [0.68, 0], [0.94, 0], [1.2, 1]]);
  },
  secret() {
    const Z = -23.5, cut = {}; stand(soot(thirteenth()), 0, 0, Z);
    for (const [x, y, r, teeth, d] of BEHIND) turn((cut[teeth] ??= soot(wheelOf(r, teeth), { ground: -99 })), x, y, Z + (r < 1 ? 0.2 : 0.12), 0, (m, t) => { m.rotation.z = (-d * 4.4 * t) / teeth; }); // backwards, as everything goes here
  } };
  build[key]?.();
}
