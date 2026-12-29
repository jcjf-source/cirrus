// The First Dial: the broken gnomon on its sunk dial, the bronze gate behind it, and bridges to what is left of the rest.
import { H, SIDES } from '../yard.js';
import { cut } from '../plan.js';
import { polar, DEEP, BRASS } from '../floor.js';

const { PI, sin, cos } = Math, TAU = PI * 2;
const DIAL = cut([[0, 14.3], [45, 15.3], [90, 16], [135, 17.6], [180, 19.6], [225, 18.6], [270, 16.8], [315, 16]]);
const Y = 0.5, LOW = -0.9;

export function plan(o) {
  const court = o.poly('The First Dial', 0, 0, [[0, 16.6], [45, 17.2], [90, 17.6], [135, 25], [180, 28], [225, 25.4], [270, 20.6], [315, 20]], { y: Y, enter: [3.2, 7.5] });
  const south = o.rect('The lower walk', 0, 33.3, 7.8, 27, 0, { y: LOW });
  o.path(court, south, 3.6, { from: { x: 0.1, z: 8 }, to: { x: 0.1, z: 30 }, run: 3.2, lead: 0 });
  const beyond = o.rect('Behind the gate', 0, -36, 17, 14, 4, { y: Y }); o.path(court, beyond, 5);
  const west = o.round('The west pavilion', -68, -2, 8, 8.5, { y: Y }); o.path(court, west, 2.6, { from: { x: -12, z: 3.6 } });
  const east = o.round('The far landing', 62, -15.6, 8, 7, { y: Y }); o.path(court, east, 2.9, { from: { x: 9, z: -1.9 } });
  const isle = o.round('The hour tower', 27, -98, 8, 8, { y: Y }); o.path(beyond, isle, 2.7);
  o.sink = [{ room: court, P: DIAL, y: 0, run: 1.5, n: 3 }];
  o.start = court;
  o.view = { room: court, rise: 0, radius: 26, pitch: 0.42, shot: { yh: 200, f: 1518, h: 14.7, at: [1303, 771], yaw: -33 } };
}

function dial(s) {
  const all = [[-31, -31], [31, -31], [31, 31], [-31, 31]], T0 = -0.8; // XII lies towards the north-west
  s.flags(all, { w: 1.35, broken: 0.35 }); s.dirt(200, 26, 0.24);
  s.inside(DIAL, () => { s.flags(all, { w: 2.1, long: 1.4, broken: 0.75, k: 1.03 });
    // eight dark fields in brass frames, and between them the lines that run out to the steps
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + PI / 8, w = 0.13, F = [polar(11.2, a - w), polar(19, a - w * 0.95), polar(19, a + w * 0.95), polar(11.2, a + w)]; s.marble(F, { col: DEEP, cracks: 5 }); s.line(F, 0.11, true); s.line([polar(10, a - 0.23), polar(20, a - 0.21)], 0.1); s.line([polar(10, a + 0.23), polar(20, a + 0.21)], 0.1); }
    for (const [a, r] of [[-138, 12.5], [138, 11.9], [47, 12.5], [-48, 12.7]]) { const [x, z] = polar(r, (a * PI) / 180); s.gear(x, z, 1.75, 26, { spokes: 8 }); s.scrolls(x, z, 0.7, 4, 0.04); }
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU, P = [polar(10.6, a), polar(11.8, a + 0.07), polar(13, a), polar(11.8, a - 0.07)]; s.marble(P, { col: '#5d4826', cracks: 0 }); s.line(P, 0.1, true); s.line([polar(13, a), polar(19, a)], 0.12); }
  });
  s.edges(DIAL, 1.4, 0.3);
  // the aisle from the stairs to the dial
  for (const x of [-3.7, 3.8]) s.line([[x, 18], [x, 10.4]], 0.22);
  s.stones(0, 10.6, 1, () => '#cfc6b4'); s.stones(5.5, 7.8, 24, undefined, 0.1); s.stones(8.3, 9.9, 12, undefined, T0 + PI / 12);
  s.band(9.85, 10.4, '#8f8a7e'); s.ring(10.45, 0.2); s.ring(9.85, 0.14); s.ticks(120, 9.98, 10.3, 0.03, 5, '#5a4320');
  s.band(7.75, 8.35, '#55534e'); s.ring(8.35, 0.14); s.ring(7.75, 0.12); s.ticks(96, 7.85, 8.25, 0.05, 4);
  s.numerals(9.1, 1.05, { turn: T0, ink: '#7d5e2e' }); s.spokes(24, 5.5, 7.7, 0.05, 0.03);
  s.stones(3.9, 5.5, 20, () => s.dark(0.72)); s.ring(5.5, 0.2); s.ring(3.9, 0.16); s.stones(2.7, 3.85, 18, () => s.pale(0.86)); s.ring(2.7, 0.14); s.stones(0.9, 2.65, 14, () => s.dark(0.8)); s.ring(1.8, 0.08); s.medal(0, 0, 0.95);
  s.rose(-3.4 * 0.2, 4.6, 1.5, 4, 0.16);
  s.faults(26, 15); s.chips(260, 24); s.dirt(90, 16, 0.16);
  s.medal(0, -33.2 + 12, 0.1, { hub: 0 });
}
const round = (s) => { const q = [[-12, -12], [12, -12], [12, 12], [-12, 12]]; s.flags(q, { w: 1.3, broken: 0.3 }); s.stones(2.6, 3.4, 20, () => s.pale(0.92)); for (const r of [3.5, 2.6, 1.2]) s.ring(r, 0.12); s.ticks(36, 2.7, 3.3, 0.04, 3); s.rose(0, 0, 1.2, 8); s.dirt(60, 11, 0.2); };

export function build(c) {
  const { put, stand, afar, at, K } = c, main = c.painted(62, dial, { px: c.w.rich ? 3072 : 1400 }), small = c.painted(24, round, { seed: 5, px: 1024 }), of = (i) => ({ ...small, at: [c.P[i].x, c.P[i].z] });
  sky(c);
  c.ground({
    paper: (i) => (i === 0 ? main : i === 1 ? undefined : i === 2 ? { ...small, at: [0, -33.2] } : of(i)),
    rock: (i) => [{ deep: 30, skirt: 1.2 }, 0, { deep: 24, skirt: 2.8 }, { deep: 26, skirt: 2.2 }, { deep: 20, skirt: 2.2 }, { deep: 22, skirt: 0.7 }][i],
    under: (i) => (i === 5 ? { deep: 1.0 } : i === 1 ? { deep: 1.4 } : { deep: 1.7, bronze: i === 0 }),
    bridge: (b) => (b.b === 1 || b.b === 2 ? false : { span: b.b === 5 ? 14 : 10, deep: 34, crown: 1.6 }),
    edge(e, i, b) {
      if (i === 0 && e.n[1] < -0.5) return; // the arcades and the gate stand here
      if (i === 5) return e.n[0] < -0.5 ? undefined : c.rail(e, { torn: 0.4 });
      c.rail(e, { torn: i === 0 ? 0.24 : b ? 0.05 : 0.14, every: b ? 6.5 : 4.6 });
    },
  });
  c.viaduct([0, 21], [0, 46.4], 3.9, LOW, { span: 12, deep: 34, ends: [true, true] });

  put(`gnomon:14.7:10.8`, 0, 0, -3.65); c.solid(0, 2, 1.1); for (let z = 0; z > -11; z -= 1.8) c.solid(0, z, 1.2, 4); c.shadeAt(0, 0, -5, 5, 0.35); c.shadeLine([0, 3.4], [0, -11], 0, 1.6, 0.7);
  // the gate, its wheels and the spheres that hang in it
  const Z = -24.2; put('greatArch:8.2:10.7:10', 0, Y, Z, 0.06); for (const s of SIDES) { c.solid(s * 8.2, Z, 2.7, 11); c.shadeAt(s * 8.2, Y, Z, 4.5, 0.6); }
  const onGate = (u, v, px, teeth, dz, way = 1) => { const [x] = at.onZ(u, Z + dz), y = at.height(x, Z + dz, v); c.spin(`gear:${teeth}:${(px * at.metre(x, Z)).toFixed(1)}`, x, y, Z + dz, 0, 1, 0.09 * way); };
  for (const g of [[1475, 160, 50, 20, -1.4], [1405, 252, 58, 24, -1.8, -1], [1560, 215, 36, 16, -1], [1880, 118, 55, 22, -1.4, -1], [1940, 225, 62, 26, -1.8], [1990, 325, 52, 22, -2, -1], [1965, 405, 46, 20, -2.2], [1375, 330, 40, 18, -2, 1]]) onGate(...g);
  { const [x] = at.onZ(1675, Z), y = at.height(x, Z, 292); c.moving('armillary:3.5', x, y, Z, 0, 1, (m, t) => { m.rotation.y = t * 0.1; }); }
  c.hang([-2.6, Y + 17.4, Z], [-1.2, Y + 14.2, Z], { r: 0.22 });
  // the arcades that curve in to it from either side
  c.arcade(c.onArc(24.2, -64, -27, 5), Y, { h: 7, look: (i) => (i < 2 ? 1 : 0), fill: (i) => (i > 2 ? 2 : 1) });
  c.arcade(c.onArc(23.4, 27, 50, 4), Y, { h: 7, look: (i) => (i > 1 ? 1 : 0), fill: (i) => (i < 2 ? 2 : 1) });
  for (const [r, a, h] of [[24.2, -64.8, 0], [24.4, -25, 8], [23.6, 25, 8]]) { const [x, z] = c.onArc(r, a, a, 0)[0]; put(h ? `pier:1.7:${h}` : 'pier:1.2:3.4:2', x, Y, z, (-a * PI) / 180); c.solid(x, z, 1, h); }
  stand('pier:2:9.5', 1278, 520, { y: Y, top: 268, yaw: 0.3 }); stand('pier:2:9.5', 2095, 600, { y: Y, top: 322, yaw: -0.3 });
  { const [x, z] = c.onArc(23.4, 51.5, 51.5, 0)[0]; put('pier:1.3:7.5:3', x, Y, z, -0.9); }
  // the ruined doorway of the right-hand bridge, and a wheel fallen against it
  put('ruin:5.2:7:1.2:0.18:4', 17.6, Y, -4.4, -H + 0.12); for (const z of [-7.6, -0.8]) c.solid(17.5, z, 0.9, 7);
  put('gear:22:3', 21.4, 0.6, -9.6, 0.9, 1, 0.1);

  // the clocks and the needles
  stand('clockPillar:7.4', 520, 748, { y: Y, top: 502, yaw: -0.5, solid: 1.1 });
  const rings = (q, r, h, tilt = 0.12) => { put(`ringGear:${r}:34`, q.x, q.y + h, q.z, 0.4, 1, tilt, 0.14); };
  const clock = c.pix(520, 748, Y); put('ringGear:1.75:34', clock[0], Y + 2.9, clock[1], 0, 1, 0.12, 0.1); put('ringGear:1.4:28', clock[0] + 0.2, Y + 1.6, clock[1], 1, 1, -0.35, 0.2); put('wheel:18:1.4', clock[0] + 2.1, Y, clock[1] - 0.2, 0.4);
  rings(stand('obelisk:7.4:1:0', 705, 675, { y: Y, top: 428, yaw: 0.2, solid: 1.1 }), 1.5, 2.6); rings(stand('obelisk:7.4:0:0', 842, 625, { y: Y, top: 393, yaw: 0.2, solid: 1.1 }), 1.55, 2.9);
  const B = [13.1, 12.9]; { const Q = c.ngon(8, 1.95, ...B, 0.1); c.floor(Q, Y + 0.02, main); for (let i = 0; i < 8; i++) c.skirt(c.line(Q[i], Q[(i + 1) % 8], Y + 0.02), { deep: 2, bronze: true }); c.cliff(Q, Y - 1.8, 12, { big: 1.3 }); }
  put('obelisk:6.3', B[0], Y, B[1], 0.45, 1.02); c.solid(...B, 1.2, 6); c.shadeAt(B[0], Y, B[1], 1.9, 0.6); rings({ x: B[0], y: Y, z: B[1] }, 1.25, 2.9); put('ringGear:0.9:22', B[0] + 0.7, Y + 2.0, B[1], 0, 1, 0.25, 0.4);

  for (const [u, v, r] of [[1870, 665, 1.7], [1945, 692, 1.15]]) { const [x, z] = c.pix(u, v, Y); put(`wheel:22:${r}`, x, Y, z, 0.3); c.shadeAt(x, Y, z, r * 1.2, 0.4); }
  { const [x, z] = c.pix(1235, 562, Y); put('wheel:20:1.6', x, Y, z); }
  stand('lantern:2.2', 1680, 665, { y: Y, solid: 0.5 }); put('lantern:2.2', -5.4, Y, -40.4, 0.7, 1.4); c.solid(-5.4, -40.4, 0.7);
  for (const [u, v, k, n, y = Y] of [[985, 590, 1.2, 1], [690, 690, 0.8, 2], [2010, 720, 1.1, 3], [1830, 800, 0.9, 4, 0], [470, 1195, 1.5, 5, LOW], [1960, 770, 0.8, 7], [340, 1420, 1, 6, LOW]]) { const [x, z] = c.pix(u, v, y); put(`rubble:1.2:${n}`, x, y, z, 0, k); c.shadeAt(x, y, z, 1.5 * k, 0.3); }

  // the lower walk: a broken arch on its left, a stump on its right
  { const [x, z] = c.pix(190, 1215, LOW); put('ruin:4.4:6.6:1.5:0.2:9', -4.6, LOW, 25.9, H); } { const [x, z] = c.pix(610, 1385, LOW); put('pier:0.8:2.6:4', x, LOW, z); }
  // the pavilion in the west
  const [wx, wz] = [c.P[3].x, c.P[3].z]; c.arcade(c.onArc(7.6, -40, 60, 4, wx, wz), Y, { h: 8.5, look: (i) => i % 2, solid: false }); c.arcade(c.onArc(7.6, 130, 215, 3, wx, wz), Y, { h: 9.5, look: () => 1, fill: () => 2, solid: false }); put('gear:24:3', wx + 3, 9, wz + 7.5, 0.2); put('gear:20:2.4', wx + 7.5, 6, wz + 5, 0.4);
  put('pier:1.8:9:5', wx + 7.6, Y, wz - 3.4);
  // the tower of the hours, on its own rock behind the right-hand arcade
  const [tx, tz] = [c.P[5].x, c.P[5].z]; put('tower:16:3.6', tx + 1, Y, tz, -0.35); c.solid(tx + 1, tz, 3, 22); for (const [x, z, h] of [[-5.5, 3, 9], [-4, -4, 10], [6.5, 4, 8], [6.8, -1.5, 8]]) put(`pinnacle:${h}`, tx + x, Y, tz + z); put('gear:26:3.2', tx + 5, 8, tz - 1, -0.3);

  // far away
  { const i = c.isleAt(880, 243, 190, 178, { deep: 20 }); afar('tower:20:4', 856, 236, 190, { top: 95, yaw: -0.3 }); afar('gear:24:3', 928, 200, 191); for (const [u, t] of [[812, 175], [838, 190], [905, 205], [935, 158], [950, 180]]) afar('pinnacle:7', u, 236, 189, { top: t }); }
  for (const [u, v, off, px] of [[2215, 182, 90, 72], [2142, 252, 90, 28], [990, 295, 110, 38], [985, 340, 100, 14], [955, 368, 100, 16], [2250, 640, 60, 20], [2255, 1265, 34, 26], [2440, 520, 70, 16]]) c.isleAt(u, v, off, px, { grass: px > 60, big: undefined });
  // chains, roots and weights in the drop
  const drop = (u, v, off, len, k, o) => { const [x, z] = at.away(u, off); c.bob(x, at.height(x, z, v), z, len, k, { yaw: c.facing(x, z), swing: 0.05, ...o }); };
  drop(2222, 1035, 31, 3.4, 0.95, { r: 0.2 }); drop(2405, 520, 78, 7, 1.7, { ball: 1, r: 0.34 }); drop(325, 700, 58, 5.4, 0.9, { ball: 1 }); drop(238, 660, 48, 7.5, 0.01);
  const F = (u, v, off) => { const [x, z] = at.away(u, off); return [x, at.height(x, z, v), z]; }; c.hang(F(1965, 1190, 27), F(2060, 1900, 23), { r: 0.34 }); c.hang(F(2030, 1200, 27), F(2330, 1800, 23), { r: 0.34 }); c.roots(...F(1950, 1110, 27.5), 12, 5.5, 0.9); c.roots(...F(1000, 1190, 26), 4, 3);
}
// Clouds as they are painted: great heaps on either side, and a sea of small ones between them
export function sky(c) {
  for (const [u, v, px, off, o] of [[230, 170, 900, 330, { look: 0.05 }], [40, 330, 700, 260, { look: 0.3 }], [470, 330, 420, 250, { look: 0.55 }], [2330, 130, 800, 330, { look: 0.18 }], [2480, 330, 700, 260, { look: 0.42 }], [2150, 330, 520, 240, { look: 0.8 }], [1120, 310, 300, 300, { look: 0.68, solid: 0.8 }], [700, 420, 620, 190, { look: 0.93 }], [1130, 430, 480, 200, { look: 0.05 }], [1700, 420, 420, 200, { look: 0.3 }],
    [120, 640, 620, 90, { solid: 0.8 }], [330, 880, 520, 60, { solid: 0.75 }], [60, 900, 480, 60, { solid: 0.7 }], [2480, 620, 520, 95, { solid: 0.8 }], [2300, 720, 420, 70, { solid: 0.6 }], [2520, 1120, 520, 48, { solid: 0.7 }], [2260, 1330, 560, 40, { solid: 0.75 }], [1750, 1420, 560, 36, { solid: 0.5 }], [300, 1180, 300, 45, { solid: 0.6 }]]) c.cloud(u, v, px, off, o);
}
