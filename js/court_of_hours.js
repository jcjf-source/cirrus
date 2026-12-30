// The Court of Hours. Walk the direct meridian or take the two galleries
// round the exposed movement. The last fighting floor is always circular.
import { TAU, box, tor, cyl, sph, cone } from './gfx.js';
import { Kit, place } from './props.js';
import { landmark } from './landmarks.js';
import { outline, put, paving, release, between } from './terrace_parts.js';
import { clearOfExits, onCrossing, floorAt } from './footprint.js';
import { marble, dial, plaza } from './hours_floor.js';
import { architecture, arch, pillar, plinth, spire } from './hour_masonry.js';
import { raise, OWN_CROSSING, OPEN_NOON } from './hours/stages.js';
import { BufferAttribute } from './three.js';
import { surfaceMat, FLAGS } from './hours/surface.js';
import { propMat } from './props.js';
import { cutting, facadeMat } from './hours/carve.js';
import { arenaRail } from './hours/clock_street.js';
import { tower, city } from './hours/vista.js';
import { longStreet } from './hours/long_street.js';
import { bronze, gilt, gold, cast, slate, gear, wheel, clock, armillary, pendulum } from './clockwork.js';

const { sin, cos, PI, hypot, abs } = Math;
const cross = [PI / 2, 0, 0];

function gnomon(w, p) {
  const K = new Kit();
  const side = p.x > 0 ? -1 : 1;
  const start = [0, .43, 0], end = [0, 8.91, -6.36];
  K.add(cyl(1.28, 1.61, .38, 12), slate, { p: start });
  K.add(tor(1.39, .069, 16), gilt, { p: [0, .51, 0], r: cross });
  const length = hypot(...end.map((q, i) => q - start[i]));
  between(K, box(.77, length, .79), cast, start, end, { tex: ['aged'] });
  for (const s of [-1, 1]) {
    between(K, box(.104, length, .85), gold, [.413 * s, .43, 0], [.413 * s, 8.91, -6.36]);
    for (let k = 0; k < 7; k++) {
      const a = (k + 1) * .114;
      K.add(sph(.091, 7), bronze, { p: [s * .479, .43 + a * 8.48, -6.36 * a] });
    }
  }
  K.add(cone(.61, 1.92, 4), gold, { p: [0, 9.63, -6.93], r: [-.645, PI / 4, 0] });
  K.add(tor(1.83, .175, 32), gilt, { p: [0, 2.37, -3.91], r: [0, PI / 2, 0] });
  for (const [r, y, z] of [[.74, 1.26, -1.61], [.52, 1, -5.87], [.26, 1.96, -1.8]])
    K.add(tor(r, .108, 20), bronze, { p: [0, y, z], r: [0, PI / 2, 0] });
  K.add(box(.67, .31, 7.11), bronze, { p: [0, .26, -3.06], tex: ['worn'] });
  K.add(box(.39, .19, 6.71), gold, { p: [0, .45, -3.24] });
  const a = -.69 * side, x = p.x + side * 3.25, z = p.z - 2.25;
  put(w, K, x, 0, z, a);
  for (let d = 0; d <= 6; d += 1.25) {
    const u = x - sin(a) * d, v = z - cos(a) * d;
    w.solids.push({ x: u, z: v, r: d ? .62 : 1.52 });
    w.ao(u, v, d ? 1.33 : 2.11);
  }
}

function clockTower(w, x, y, z, k, yaw, gears, far, i = 0) {
  if (!far) wheel(w, gears.main, x + sin(yaw) * 2.49 * k, y + 8.86 * k, z + cos(yaw) * 2.49 * k, k * 1.98, .146, yaw);
  put(w, tower({ dial: far, dome: i % 3 === 1, time: [i * 5 + 2, i * 7 + 4] }), x, y, z, yaw, !far, facadeMat()).scale.setScalar(k);
}

function arcade(w, p, offset, d, width, h, swing, phase = 0) {
  const x = p.x + sin(offset) * d, z = p.z - cos(offset) * d;
  const yaw = -offset;
  const K = arch(width, h);
  for (const s of [-1, 1]) K.add(cyl(.88, .56, 10, 8), cast, { p: [s * width, -5, 0], tex: ['ashlar'] });
  put(w, K, x, 0, z, yaw);
  if (swing) pendulum(w, x + sin(yaw), h + width - .42, z + cos(yaw), yaw, h + width - 3.59, phase, 1.12);
}

export function build(w, image) {
  const { P, court } = w.lay, R = w.R;
  cutting(w.rich);
  const mat = image ? paving(image, 0xdecbb4, .63) : marble(), dials = new Map(), build = architecture(w);
  const gears = { main: gear(30), small: gear(20, bronze), large: gear(48), dark: gear(36, cast) };
  const obelisk = spire(6.23), finial = spire(4.28, false);
  const face = name => {
    if (!dials.has(name)) dials.set(name, dial(name));
    return dials.get(name);
  };

  const street = w.lay.long && longStreet(w, surfaceMat(w.rich));
  function island(p, index) {
    outline(w, p, index);
    if (street && !p.boss) {
      plaza(w, p, mat, null, p.r, false);
      build.edge(p, index, true);
      street.court(p, index);
      return;
    }
    const vault = p.kind === 'vault', dialName = p.boss ? court ?? 'meridian' : vault ? 'vault' :
      index === 0 || index === 1 ? 'clock' : index === 4 ? 'sundial' : index === 5 ? 'borrower' : 'gallery';
    const r = p.r * (p.boss ? .956 : p.gallery ? .64 : index === 1 ? .805 : .718);
    const open = dialName === 'clock' || dialName === 'meridian';
    const cut = p.boss && w.lay.stage === 'east'; // its dial is laid piece by piece (hours/clock_street.js)
    plaza(w, p, mat, cut ? null : face(dialName), r, open);
    build.edge(p, index, cut);
    if (cut) put(w, arenaRail(p.out.E), p.x, 0, p.z, 0, true, surfaceMat(w.rich));
    if (open && !cut) clock(w, p, r, gears);
    const K = new Kit(), taken = [];
    const position = (a, inset = .94) => {
      const d = p.out.rad(a) - inset;
      return [sin(a) * d, cos(a) * d];
    };
    const clear = (x, z, pad) => (!(!index || p.boss) || x < 0 || abs(z) > 3.12 + pad) &&
      !onCrossing(w.lay, p.x + x, p.z + z, -pad) && taken.every(([u, v]) => hypot(u - x, z - v) > 3.3);
    function placeSpire(a, tall) {
      const [x, z] = position(a, p.boss ? .75 : 1.23);
      if (!clear(x, z, 1.53)) return false;
      K.put(tall ? obelisk : finial, place(x, 0, z, a, tall ? 1.09 : .79));
      w.ao(x + p.x, z + p.z, 1.68, .63);
      if (!p.boss) w.solids.push({ x: x + p.x, z: z + p.z, r: .95 });
      taken.push([x, z]);
      return true;
    }

    // Landmarks sit off the through line. The moving parts never affect
    // player collision and the same ring is kept clear at every court.
    if (p.boss && w.lay.stage) {
      const done = street && street.floorOf(p);
      raise(w, p, w.lay.stage);
      if (done) done();
    } else if (p.boss) {
      if (court === 'twins') {
        for (const s of [-1, 1]) arcade(w, p, .426 * s, 18.28, 6.77, 5.35, true, s * PI / 2);
      } else if (court === 'courier') {
        for (const s of [-1, 0, 1]) arcade(w, p, .499 * s, 18.7, 4.29, 6.3 + (s ? 0 : 1.5), false);
        for (const s of [-1, 1]) clockTower(w, p.x + s * 16.92, -2, p.z - 11.3, .93, -.54 * s, gears);
      } else if (court === 'borrower') {
        arcade(w, p, 0, 19.2, 6.8, 6.41, false);
        wheel(w, gears.dark, p.x, 6.6, p.z - 18.27, 6.21, -.137);
        wheel(w, gears.main, p.x, 6.6, p.z - 17.76, 4.79, .154);
        for (const s of [-1, 1]) wheel(w, gears.small, p.x + s * 10.62, 4.9, p.z - 16.69, 4.46, .19, -.35 * s);
      } else if (court === 'yesterday') {
        for (const s of [-1, 1]) {
          arcade(w, p, s * .65, 18.2, 5.11, 6.16, false);
          armillary(w, p.x + s * 10.9, 6.19, p.z - 15, 3.37);
        }
      } else {
        arcade(w, p, 0, 19.2, 8, 5.3, false);
        armillary(w, p.x, 7.89, p.z - 17.9, 6.74);
        for (const s of [-1, 1]) clockTower(w, p.x + s * 14.22, -.39, p.z - 14.82, .79, -.49 * s, gears);
      }
      for (let j = 0; j < 12; j++) {
        const a = TAU * j / 12;
        if (cos(a) < -.55 || cos(a) > .66) continue;
        placeSpire(a, true);
      }
    } else if (vault) {
      const [x, z] = position(PI, 1.88);
      if (clear(x, z, 2)) {
        if (landmark(w, 'hoursGlass', p.x + x, p.z + z, -.26, .93)) {
          w.solids.push({ x: p.x + x, z: p.z + z, r: 1.72 });
          w.ao(p.x + x, p.z + z, 2.54, .68);
        } else {
          const pedestal = new Kit();
          plinth(pedestal);
          K.put(pedestal, place(x, 0, z));
          w.solids.push({ x: p.x + x, z: p.z + z, r: .94 });
          armillary(w, p.x + x, 4.18, p.z + z, 2.68);
        }
      }
    } else if (!index) {
      for (const s of [-1, 1]) placeSpire(s * 2.16, false);
    } else if (index === 1) {
      // The astrolabe rises on the flank opposite the covered gallery.
      const s = P[2].x > p.x ? -1 : 1, a = s * 1.93;
      const [x, z] = position(a, -.93);
      const base = pillar(3.26, 1.04);
      K.put(base, place(x, 0, z));
      K.add(cyl(.79, 1.24, 9, 9), cast, { p: [x, -4.5, z] });
      armillary(w, p.x + x, 8.33, p.z + z, 5.41);
      for (let i = 0; i < 4; i++) placeSpire((i + .5) * PI / 2, i === 1 || i === 2);
    } else if (p.gallery) {
      const side = Math.sign(p.x);
      arcade(w, p, side * PI / 2, 13.6, 6.32, 6.18, index === 2, .34);
      if (index === 3) {
        wheel(w, gears.main, p.x + 12.64 * side, 5.56, p.z, 4.97, .137, -side * PI / 2);
        arcade(w, p, 0, 14, 5.86, 6.01, true, 2);
        const x = side * 7.44, z = -5.24;
        if (clear(x, z, 2) && landmark(w, 'hoursClock', p.x + x, p.z + z, -side * .84)) {
          w.solids.push({ x: p.x + x, z: p.z + z, r: 1.85 });
          w.ao(p.x + x, p.z + z, 2.87, .66);
          taken.push([x, z]);
        }
      }
      for (const s of [-1, 1]) {
        placeSpire(s * 2.29, true);
        placeSpire(s * .79, false);
      }
    } else if (index === 4) {
      const x = -6.72, z = -4.92;
      if (clearOfExits(p, x, z, 4.1) && landmark(w, 'hoursGnomon', p.x + x, p.z + z, .69, 1.07)) {
        w.solids.push({ x: p.x + x, z: p.z + z, r: 3 });
        w.ao(p.x + x, p.z + z, 4.1, .67);
        taken.push([x, z]);
      } else gnomon(w, p);
      for (let i = 0; i < 8; i++) placeSpire((i + .5) * PI / 4, true);
    } else {
      for (const s of [-1, 1]) {
        arcade(w, p, s * PI / 2, 13.7, 6.42, 5.31, true, s * PI / 2);
        placeSpire(s * 2.28, true);
      }
    }
    if (K.n) put(w, K, p.x, 0, p.z);
  }

  // the whole of Clock Street, down to its bridges, is made of the same few things
  function resurface() {
    const own = surfaceMat(w.rich), was = new Set([propMat(), facadeMat()]);
    w.g.traverse((m) => {
      if (!m.isMesh || !(was.has(m.material) || m.material === mat)) return;
      if (m.material === mat) m.geometry.setAttribute('sway', new BufferAttribute(new Uint8Array(m.geometry.attributes.position.count).fill(FLAGS), 1, true));
      m.material = own;
    });
  }
  function horizon() {
    if (P[2]?.gallery) {
      const side = Math.sign(P[2].x), x = P[2].x * .5, z = (P[2].z + P[3].z) / 2;
      // The open escapement turns below both of the galleries. Looking
      // down between the columns reveals its second train of smaller gears.
      const axle = new Kit();
      axle.add(cyl(1.59, 3.46, 29, 14), cast, { p: [0, -13.61, 0], tex: ['ashlar'] });
      for (const [y, r] of [[-5.51, 3.94], [-3.12, 3.32], [-1.48, 2.24], [.73, 1.71]]) {
        axle.add(cyl(r, r * 1.07, .62, 14), bronze, { p: [0, y, 0] });
      }
      put(w, axle, x, 0, z);
      wheel(w, gears.large, x, -3.6, z, 9.02, .061, 0, true);
      for (const s of [-1, 1]) wheel(w, gears.small, x + s * 7.102, -3.63, z + s * 10.25, 3.72, -.146, 0, true);
      armillary(w, x, 5.41, z, 4.25);
      for (let i = 0; i < 3; i++) {
        const pos = z + (i - 1) * 12.7;
        put(w, arch(5.84, 6.8), P[2].x + side * 14.36, -1, pos, -side * PI / 2);
        if (i === 1) pendulum(w, P[2].x + side * 13.6, 11.25, pos, -side * PI / 2, 8.63, -.2, 1.28);
      }
    }
    // The towers near at hand would only stand in the way of what a stage
    // of its own has round its floor. There they keep their distance.
    const goal = P.find(p => p.boss), show = w.lay.stage && goal;
    // The late posts want clear sky behind their wings.
    let count = 0;
    if (goal) for (const K of city(OPEN_NOON[w.lay.stage], w.lay.stage !== 'east').slice(w.lay.stage === 'hunt' ? 2 : 0)) put(w, K, goal.x, 0, goal.z, 0, false, facadeMat());
    if (street) street.air();
    else for (const p of P) for (const s of [-1, 1]) {
      const x = p.x + R(32, 58) * s, z = p.z + R(-34, -3);
      if (floorAt(P, x, z, -17) >= 0 || onCrossing(w.lay, x, z, -15)) continue;
      const height = R(-22, -6), size = R(.7, 1.27), yaw = R(-.56, .56), linked = R() < .64;
      if (show && hypot(x - goal.x, z - goal.z) < 62) continue;
      clockTower(w, x, height, z, size, yaw, gears, true, count++);
      if (linked) {
        const spans = arch(4, 7.6);
        for (const d of [-4, 4]) spans.add(cyl(.73, 1.42, 21, 8), cast, { p: [d, -10.5, 0], tex: ['ashlar'] });
        put(w, spans, x + 7, height + 1, z, 0, false);
      }
    }
    if (w.lay.stage === 'east') resurface();
    if (street) {
      w.detail = street.watch;
      w.far = 540; // the rings over the last floor are in sight from the first court
    }
  }
  const bridge = b => {
    build.bridge(b, mat, !!street || w.lay.stage === OWN_CROSSING && P[b.b].boss);
    if (street) street.street(b);
  };
  return { island, horizon, bridge, dispose() { release(mat, ...dials.values()); } };
}
