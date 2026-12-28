// The foundry is laid out like a production line. The two runs share a
// casting floor. The quench water keeps to the eastern run.
import { TAU, box, cyl, tor, rng } from './gfx.js';
import { Kit, place } from './props.js';
import { landmark } from './landmarks.js';
import { chain, spar } from './rigging.js';
import { rim as radius } from './footprint.js';
import { paint, stone, paving, release, put, copies, medallion } from './terrace_parts.js';
import { slab, span, canStand, base, flat } from './realm_stone.js';
import { molten } from './molten.js';
import { wing, panoply, flightRig, arch, furnace, truss, press, iron, steel, copper, rim } from './ironworks.js';

const { cos, sin, ceil, sqrt, hypot, PI, min } = Math;
const skin = { wall: [0x201c22, 0x594946], trim: rim, cap: steel, depth: 5.4, tile: 8.97 };
const sides = [-1, 1];
const gutter = b => min(2.37, b.w * .62);

function die(court) {
  const x = paint(1024);
  const rivets = court === 'riveter', cool = court === 'quench';
  const edge = cool ? '#8ebabf' : '#e8a452', fill = '#251f20c4';
  x.translate(512, 512);
  function ring(r, d, c) {
    x.beginPath(); x.arc(0, 0, r, 0, TAU);
    x.strokeStyle = c; x.lineWidth = d; x.stroke();
  }
  for (const r of [461, 334]) {
    ring(r, 67, fill);
    ring(r + 33, 7, edge); ring(r - 33, 5, edge);
    const n = rivets ? 28 : 72;
    for (let i = 0; i < n; i++) {
      x.rotate(TAU / n);
      x.fillStyle = edge;
      if (rivets) {
        x.beginPath(); x.arc(0, r, 10, 0, TAU); x.fill();
      } else x.fillRect(-5, r - 18, 10, 36);
    }
  }
  const cast = (path, color = fill, weight = 7) => {
    x.fillStyle = color; x.fill(path);
    x.lineWidth = weight; x.strokeStyle = edge; x.stroke(path);
  };
  x.lineJoin = 'round';
  if (court === 'flight') {
    // The two copper rails continue through the die. Broken vanes point
    // towards the suspended rig, in the direction of the test flight.
    for (const s of sides) {
      x.save(); x.scale(s, 1);
      for (const v of [103, 143]) {
        x.fillStyle = fill; x.fillRect(v - 14, -262, 28, 524);
        x.fillStyle = edge; x.fillRect(v - 3, -262, 6, 524);
      }
      for (let i = -2; i <= 2; i++) {
        x.save(); x.translate(0, i * 76);
        cast(new Path2D('M164 4L241-32L214 14L164 38Z'), '#633723cb', 5);
        x.restore();
      }
      x.restore();
    }
    for (let i = -1; i <= 1; i++) {
      x.save(); x.translate(0, i * 135);
      cast(new Path2D('M0-111L87 26L0-25L-87 26Z'));
      x.restore();
    }
  } else if (court === 'feather') {
    x.rotate(.58);
    cast(new Path2D('M0-288Q-145-165-119-26L-70 9L-113-8Q-107 119-9 182L-9 283L9 283L9 182Q69 150 99 63L49 96L107 39Q136-39 102-154L54-99L93-168Q46-257 0-288Z'));
    cast(new Path2D('M0-243L-9 181L9 181Z'), '#c88647', 4);
    for (const s of sides) for (let j = 0; j < 7; j++) {
      const y = 144 - 46 * j;
      x.beginPath(); x.moveTo(0, y);
      const w = (84 - 4.5 * (j - 3) ** 2) * s;
      x.quadraticCurveTo(.73 * w, y - 29, w, y - 81);
      x.lineWidth = 5; x.strokeStyle = edge; x.stroke();
    }
  } else if (cool) {
    for (let i = 0; i < 4; i++) {
      x.rotate(PI / 2);
      for (const r of [215, 257]) {
        x.beginPath(); x.arc(0, 0, r, .096, PI / 2 - .096);
        x.lineWidth = 29; x.strokeStyle = fill; x.stroke();
        x.lineWidth = 6; x.strokeStyle = edge; x.stroke();
      }
    }
    cast(new Path2D('M0-185C-22-108-147-34-135 47C-121 213 116 219 135 47C147-34 22-108 0-185Z'), '#173137dc');
    cast(new Path2D('M-19 130Q-143 82-68-20Q-91 58-19 130Z'), edge, 4);
  } else {
    const n = rivets ? 6 : 2;
    for (let i = 0; i < n; i++) {
      x.rotate(TAU / n);
      if (rivets) cast(new Path2D('M-8 29L-31 212L0 274L31 212L8 29Z'));
      else for (let j = -3; j <= 3; j++) {
        x.save(); x.rotate(j * .23);
        const path = new Path2D();
        path.moveTo(-32, 4);
        path.quadraticCurveTo(-43, 134, 0, 273 - j * j * 9);
        path.quadraticCurveTo(44, 142, 32, 14);
        cast(path);
        x.restore();
      }
    }
    ring(49, 98, fill); ring(93, 7, edge); ring(44, 17, edge);
  }
  return stone(x, .65, true);
}

function fence(K, l) {
  K.add(box(l + .04, .26, .44), steel, { p: [0, .132, 0], tex: ['vein'] });
  for (const y of [.54, 1.11]) K.add(box(l + .04, .104, .18), rim, { p: [0, y, 0] });
  const n = ceil(l / .475);
  for (let j = 0; j < n; j++) {
    const x = j * l / n - .5 * l;
    K.add(box(j ? .075 : .237, j ? .881 : 1.11, j ? .098 : .248), iron, { p: [x, .686, 0] });
    if (!j) K.add(cyl(.23, .219, .162, 6), copper, { p: [x, 1.26, 0] });
  }
}

function grating(K, x, z, yaw, width, len) {
  const G = new Kit(), n = ceil(len / .393);
  for (let i = 0; i < n; i++) G.add(box(width + .15, .089, .143), iron, { p: [0, .106, len * ((i + .5) / n - .5)] });
  for (const s of sides) {
    G.add(box(.253, .173, len), steel, { p: [s * width / 2, .082, 0], tex: ['block'] });
    G.add(box(.087, .079, len), rim, { p: [s * width / 6, .114, 0] });
  }
  K.put(G, place(x, 0, z, yaw));
}

export function build(w, image) {
  const { P, B, court } = w.lay, R = rng(1328), flow = molten(w);
  const mat = paving(image, 0x716456, .78), seal = die(court);
  const vane = wing(), wings = panoply(vane), forge = furnace(), frame = arch();
  const stacks = [], portals = [], castings = [];

  function pour(p, K, x, z, yaw, k, cool, run, crucible = false) {
    const at = d => [p.x + x + sin(yaw) * d * k, p.z + z + cos(yaw) * d * k];
    if (crucible && landmark(w, 'foundryCrucible', p.x + x, p.z + z, yaw, k)) {
      base(w, p, x, z, k * 2.76, k * 3.76);
      // Start at the painted spout, with the same drain as the tall furnace.
      const [a, b] = at(.98), [c, d] = at(2.59);
      flow.pour(a, 1.12 * k, b, yaw, .67 * k, 1.61 * k, 1.1 * k, cool);
      flow.heat(c, .11, d, .8 * k, cool);
      flow.pool(c, .057, d, 1.04 * k, cool);
      w.lamps.push([c, 1.28 * k, d, 1.81 * k, 0, cool ? 0x68d3f5 : 0xff671d]);
      const len = run - 2.55 * k, [u, v] = at(2.55 + len / (2 * k));
      if (len > 0) {
        flow.stream(u, .046, v, yaw, 1.39 * k, len, cool);
        grating(K, u - p.x, v - p.z, yaw, 1.39 * k, len);
      }
      return;
    }
    stacks.push(place(p.x + x, 0, p.z + z, yaw, k));
    base(w, p, x, z, k * 2.64, k * 10);
    if (p.boss) K.add(cyl(3.72, 4.15, 9, 12), skin.wall, { p: [x, -4.51, z], tex: ['ashlar'] });
    const [a, b] = at(2.891), [c, d] = at(4.81);
    flow.pool(p.x + x, 9.84 * k, p.z + z, k * 1.747, cool);
    flow.heat(p.x + x, 9.84 * k, p.z + z, k * 1.36, cool);
    const mouth = flow.pool(a, 3 * k, b, .92 * k, cool);
    mouth.rotation.set(PI / 2, yaw, 0, 'YXZ');
    flow.pour(a, 3 * k, b, yaw, k * 1.48, k * 2.23, k * 3.07, cool);
    flow.heat(c, .12, d, k * .81, cool);
    w.lamps.push([c, 1.44 * k, d, 1.77 * k, 0, cool ? 0x68d3f5 : 0xff671d]);
    const l = run - k * 4.42, [u, v] = at(4.42 + l / (2 * k));
    if (l <= 0) return;
    flow.stream(u, .046, v, yaw, k * 1.84, l, cool);
    grating(K, u - p.x, v - p.z, yaw, k * 1.82, l);
  }

  function channels(p, index, K, r) {
    for (const b of B) {
      if (b.a !== index && b.b !== index) continue;
      const q = P[b.a === index ? b.b : b.a];
      const a = Math.atan2(q.x - p.x, q.z - p.z), width = gutter(b);
      const l = radius(p) - r - .24, d = radius(p) - .5 * l;
      const x = d * sin(a), z = d * cos(a);
      // The orange and blue runs end at the same set of sluice gates.
      // The copper margins continue on under the walking surface.
      const open = index === 4 || index === 1 && q.x === 0 || p.kind === 'dock' || q.boss;
      if (open) {
        flow.stream(p.x + x, .048, p.z + z, a + (b.a === index ? 0 : PI), width, l, q.x > 0 || p.x > 0);
        grating(K, x, z, a, width, l);
      } else {
        const G = new Kit();
        G.add(box(width, .069, l), iron, { p: [0, .016, 0], tex: ['block', .392] });
        for (const s of sides) G.add(box(.14, .097, l), rim, { p: [s * width / 2, .047, 0] });
        for (let j = 0; j < l - .2; j += 1.14) G.add(box(width, .075, .097), steel, { p: [0, .044, .5 * l - j] });
        K.put(G, place(x, 0, z, a));
      }
    }
  }

  // A drain is a walkable grate with a visible meniscus below the bars.
  function drain(p, K, r, cool) {
    flow.pool(p.x, .054, p.z, r, cool);
    for (let i = -r + .17; i < r; i += .345) {
      const l = sqrt(r * r - i * i) * 2;
      K.add(box(l, .117, .134), iron, { p: [0, .122, i] });
      K.add(box(.115, .108, l), iron, { p: [i, .105, 0] });
    }
    for (const [a, t] of [[r, .135], [1.01, .091], [r + .47, .105]])
      K.add(tor(a, t, 40), rim, { p: [0, .142, 0], r: flat });
    for (let j = 0; j < 16; j++) K.add(cyl(.091, .126, .238, 6), steel, { p: [r * sin(TAU * j / 16), .17, r * cos(TAU * j / 16)] });
    w.glints.push([p.x, 1.68, p.z, .94, 0, cool ? 0x5fdafa : 0xff7328]);
  }

  function gantry(p, K, z, width, height, s, stage) {
    truss(K, width, height, z, 1.51);
    for (const side of sides) {
      const x = side * width / 2;
      K.add(box(1.46, height + 8, 1.74), iron, { p: [x, (height - 5) / 2, z], tex: ['ashlar', .56] });
      for (const y of [0, 1.55, height - .11, height + 1.51]) K.add(box(2.046, .425, 2.02), copper, { p: [x, y, z] });
      spar(K, [x, height - 4, z], [x - 4 * side, height, z], .219, steel);
      if (canStand(w, p, x, z, .987)) base(w, p, x, z, .987, height);
    }
    const y = height - 7.21 * s;
    if (stage === 'trial') {
      K.put(panoply(), place(0, y, z, 0, s));
      flightRig(w, vane, p.x, y, p.z + z, s);
    } else if (stage === 'mould') K.put(panoply(wing(true)), place(0, y, z, 0, s));
    else castings.push(place(p.x, y, p.z + z, 0, s));
  }

  function island(p, index) {
    const K = new Kit(), cool = p.boss ? court === 'quench' : index === 3;
    slab(w, p, index, mat, skin, (bay, l, e) => {
      fence(bay, l);
      if (l > 1.19 && e.i % 2 === 0) {
        bay.add(cyl(.327, .526, 6.8, 8), iron, { p: [-l * .48, -2.6, .31], tex: ['ashlar'] });
        bay.add(box(.72, .3, .76), rim, { p: [-l * .48, .77, .29] });
      }
    });
    const gate = (x, z, yaw, s = 1) => portals.push(place(p.x + x, -.22, p.z + z, yaw, s));
    const hammer = (x, z, yaw) => {
      if (!canStand(w, p, x, z, 2.39)) return;
      if (p.boss) K.add(box(6, 6.32, 6), skin.wall, { p: [x, -3.17, z], r: [0, yaw, 0], tex: ['ashlar'] });
      K.put(press(w, p.x + x, p.z + z, yaw, R()), place(x, 0, z, yaw));
      base(w, p, x, z, 2.34, 8.24);
    };
    if (p.boss) {
      medallion(w, p, seal, p.r - .15);
      for (let j = -3; j <= 3; j++) gate(26.51 * sin(.394 * j), -26.51 * cos(.394 * j), -.394 * j);
      if (court === 'oria') gantry(p, K, -18.6, 36.5, 17.7, 1.7);
      if (court === 'flight') gantry(p, K, -18.6, 36.5, 17.7, 1.37, 'trial');
      for (const s of sides) {
        if (court === 'riveter') {
          for (const a of [.28, .721, 1.154]) hammer(s * sin(a) * 19.37, -cos(a) * 19.37, -a * s);
        } else if (court === 'feather') {
          for (let j = 0; j < 4; j++) K.put(vane, place(s * (3 + 4.267 * j), .72, -19 + .622 * j ** 2, -.24 * s, [1.67 * s, 1.67, 1.67], 0, .532 * s));
        } else {
          const angle = s * .756;
          pour(p, K, 20.79 * sin(angle), -20.79 * cos(angle), -angle, .841, cool, 5.13);
          if (cool) pour(p, K, s * 5.2, -20.34, 0, .96, true, 5.51);
        }
      }
    } else {
      if (p.kind === 'dock') {
        gate(-12.46, -.6, 1.19, .9);
        pour(p, K, -8.31, 1.23, PI / 2, .746, false, 9.11);
        drain(p, K, 1.85, false);
        channels(p, index, K, 1.85);
      } else if (p.kind === 'vault') {
        drain(p, K, 3.4, false);
        channels(p, index, K, 3.4);
        for (let i = 0; i < 8; i++) {
          const a = i * TAU / 8, x = 6.47 * sin(a), z = 6.47 * cos(a);
          if (canStand(w, p, x, z, .96)) K.put(vane, place(x, .43, z, a + PI * .32, .54, -1.27));
        }
      } else {
        const r = index === 4 ? 4.19 : index === 7 ? 2.15 : 2.87;
        drain(p, K, r, cool);
        channels(p, index, K, r);
        for (const s of sides) {
          if (index === 1 || index === 3 || index === 5) {
            const x = s * p.r * .84, z = index === 1 ? 2.69 : 0;
            if (canStand(w, p, x, z, 2.54)) {
              const d = hypot(x, z);
              pour(p, K, x, z, Math.atan2(-x, -z), index === 5 ? 1.18 : .936, cool, d - r + .32, index === 1 && s < 0);
            }
          }
          if (index === 2) hammer(-8.14, s * 6.85, s > 0 ? 2.28 : .81);
          if (index === 6) {
            hammer(9.62 * s, -3.25, -s * 1.21);
            K.put(vane, place(8.57 * s, .34, 3.79, -.18 * s, [s * .748, .748, .748], -1.21));
          }
          if (p.stop && index !== 4 && index !== 7 && (p.x * s >= 0)) {
            for (let i = -1; i <= 1; i++) gate(17.22 * s, i * 10.5, -PI / 2 * s);
          }
          if (index === 7 || index === 6) for (const t of [1, 1.24]) {
            K.add(box(.23, .144, 21), steel, { p: [s * 3.6 * t, .088, 0], tex: ['block'] });
          }
        }
        if (p.stop && index === 1) gantry(p, K, -.72, 29.4, 13.25, .956);
        if (p.stop && index === 6) gantry(p, K, -.72, 29.4, 13.25, .956, 'mould');
        if (p.stop && index === 7) gantry(p, K, -6.13, 29.4, 16.35, 1.26, 'trial');
        if (!p.stop) gate(-p.r - 4, -.4, PI / 2);
      }
    }
    put(w, K, p.x, 0, p.z);
  }

  function bridge(b) {
    span(w, b, mat, skin, (K, { x, z, a, d, r }) => {
      const cool = P[b.a].x > 0 || P[b.b].x > 0, width = gutter(b);
      const L = new Kit();
      fence(L, d * 2);
      for (const s of sides) {
        K.put(L, place(s * (r - .085), 0, 0, s * PI / 2));
        const x = s * (r + .37);
        K.add(cyl(.246, .246, d * 2.09, 9), copper, { p: [x, -.45, 0], r: flat });
        for (const j of [-.78, 0, .78]) K.add(cyl(.354, .35, .232, 9), iron, { p: [x, -.45, d * j], r: flat });
        if (d >= 4.4) chain(K, [x, .7, -d], [x, .7, d], 3.5, .101);
      }
      flow.stream(x, .054, z, a, width, d * 2, cool);
      grating(K, 0, 0, 0, width, d * 2);
      w.glints.push([x, 1.62, z, 1.17, 0, cool ? 0x5db8de : 0xff6431]);
    });
  }

  function horizon() {
    if (P[0].stop) for (const s of sides) {
      for (const [x, z] of [[10.67, -49.67], [21.33, -68.67], [10.67, -88]]) {
        const r = 5.43, X = s * x, cool = X > 0 && z > -84;
        const K = new Kit();
        K.add(cyl(r + .4, r + 1.81, 15, 18), skin.wall, { p: [0, -10.39, 0], tex: ['ashlar'] });
        for (const y of [-2.713, -3.26, -5.16]) K.add(tor(r + .34, .248, 18), copper, { p: [0, y, 0], r: flat });
        put(w, K, X, 0, z);
        flow.pool(X, -2.856, z, r + .34, cool);
        flow.heat(X, -2.86, z, 2.14, cool);
      }
    }
    copies(w, forge, stacks);
    copies(w, frame, portals);
    copies(w, wings, castings);
    flow.finish();
  }
  return { island, bridge, horizon, dispose() { release(mat, seal); flow.dispose(); } };
}
