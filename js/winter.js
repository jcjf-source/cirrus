// The church has no roof. Snow on the buttresses, the surviving windows
// and the four arms of the crossing give its plan away from a distance.
import { TAU, cyl, box, ico, rng } from './gfx.js';
import { Kit, place } from './props.js';
import { landmark } from './landmarks.js';
import { pierced } from './gothic.js';
import { paint, stone, release, medallion, copies, put } from './terrace_parts.js';
import { slab, span, canStand, base, blocksSight, brazier, burn, panel } from './realm_stone.js';
import { apse, arcade, windowPane, glazing, cantor, steeple, reliquary, icicles, snow, bronze, blue, granite, pale } from './winter_spires.js';
import { ice, flurry } from './frost.js';

const { sin, cos, PI, ceil, abs } = Math;
const sides = [-1, 1];
const skin = { wall: [0x243455, 0x7688a6], cap: pale, trim: bronze, depth: 6.46, light: .942, tile: 16.28 };

function rime(court) {
  const x = paint(1024), dark = '#352b21be', gilt = '#c2a36b', silver = '#c9dae4';
  x.translate(512, 512);
  function stroke(d, c) {
    x.strokeStyle = dark; x.lineWidth = d + 4; x.stroke();
    x.strokeStyle = c; x.lineWidth = d; x.stroke();
  }
  function circle(cx, cy, r, width, colour) {
    x.beginPath(); x.arc(cx, cy, r, 0, TAU); stroke(width, colour);
  }
  const gold = court === 'stranger' ? '#f6b55f' : gilt;
  for (const [r, d] of [[486, 7], [471, 3]]) circle(0, 0, r, d, gold);
  for (let j = 0; j < 36; j++) {
    x.rotate(TAU / 36);
    x.beginPath(); x.moveTo(0, -503); x.lineTo(0, -455); stroke(4, gold);
  }
  if (court === 'skater') {
    // Each figure eight has two edges, with lighter tracks left in
    // the ice by the previous passes.
    for (const [a, w, h, alpha] of [[-.27, 155, 431, .43], [.73, 184, 407, .35], [1.24, 142, 448, .81]]) {
      x.save(); x.rotate(a); x.globalAlpha = alpha;
      for (const d of [-4, 4]) {
        x.beginPath();
        for (let i = 0; i <= 180; i++) {
          const t = TAU * i / 180;
          x.lineTo((w + d) * sin(2 * t), (h + d) * cos(t));
        }
        x.strokeStyle = '#e1faff'; x.lineWidth = 4.7; x.stroke();
      }
      x.restore();
    }
    circle(0, 0, 48, 4, silver);
  } else if (court === 'bear') {
    // Four furrows and a fan of fractures across a shattered seal.
    const R = rng(1030);
    for (const d of [251, 271, 391]) circle(0, 0, d, 4, silver);
    x.save(); x.rotate(.72);
    for (let i = 0; i < 4; i++) {
      const u = (i - 1.5) * 93, h = i === 1 || i === 2 ? 419 : 347;
      x.beginPath(); x.moveTo(u - 34, -h);
      for (let j = -21; j <= 21; j++) {
        const v = j / 21, a = u + 44 - v * v * 78 + R(-8, 8), b = h * v;
        x.lineTo(a, b);
        if (R() < .18) {
          x.lineTo(a - 19, b - 14); x.lineTo(a - 23, b - 31); x.lineTo(a - 58, b - 46);
          x.moveTo(a, b);
        }
      }
      x.lineJoin = 'bevel';
      x.strokeStyle = '#c7e8f65e'; x.lineWidth = 17; x.stroke();
      x.strokeStyle = '#eefaffbc'; x.lineWidth = 6; x.stroke();
      x.strokeStyle = '#2b4367'; x.lineWidth = 2; x.stroke();
    }
    x.restore();
  } else if (court === 'sexton') {
    // The pale outline of an ironbound door below the ice.
    circle(0, 0, 413, 6, silver);
    for (const sign of sides) {
      x.save(); x.scale(sign, 1);
      x.beginPath(); x.moveTo(7, -374); x.quadraticCurveTo(236, -246, 233, -87);
      x.lineTo(233, 248); x.lineTo(7, 248); x.closePath();
      x.fillStyle = '#09172e98'; x.fill(); stroke(7, gold);
      x.save(); x.clip();
      for (let u = 28; u < 224; u += 37) {
        x.beginPath(); x.moveTo(u, -375); x.lineTo(u, 246);
        x.lineWidth = 4; x.strokeStyle = '#6278927d'; x.stroke();
      }
      x.restore();
      x.beginPath(); x.moveTo(42, -96); x.lineTo(42, -285);
      x.quadraticCurveTo(169, -200, 180, -96); x.closePath(); stroke(4, gold);
      circle(86, -149, 32, 6, silver);
      circle(86, -149, 13, 7, gold);
      for (const y of [-42, 143]) {
        x.beginPath(); x.moveTo(389, y); x.lineTo(72, y);
        for (const s of sides) {
          x.moveTo(189, y); x.bezierCurveTo(138, y, 113, y + 63 * s, 164, y + 46 * s);
        }
        stroke(8, gold);
        circle(53, y, 13, 7, gold);
        circle(332, y, 24, 7, silver);
        for (const u of [187, 216, 261]) circle(u, y, 5, 4, silver);
      }
      circle(48, 33, 23, 7, silver);
      x.restore();
    }
  } else if (court === 'stranger') {
    const heat = x.createRadialGradient(0, 0, 61, 0, 0, 424);
    heat.addColorStop(0, '#ffb75c61'); heat.addColorStop(.74, '#85452183'); heat.addColorStop(1, '#662b0d00');
    x.fillStyle = heat; x.fillRect(-424, -424, 848, 848);
    for (const [r, d] of [[369, 8], [347, 3], [133, 5], [48, 9]]) circle(0, 0, r, d, gold);
    for (let j = 0; j < 12; j++) {
      x.rotate(TAU / 12);
      x.beginPath(); x.moveTo(-18, -132); x.quadraticCurveTo(-71, -228, 75, -320);
      x.quadraticCurveTo(15, -259, 34, -131); x.closePath();
      x.fillStyle = '#fada8996'; x.fill(); stroke(5, gold);
      circle(0, -414, 21, 8, gold);
    }
  } else {
    for (const [r, d] of [[326, 4], [165, 6], [148, 3], [52, 4], [17, 11]]) circle(0, 0, r, d, gold);
    for (let j = 0; j < 6; j++) {
      x.rotate(TAU / 6);
      x.beginPath(); x.moveTo(0, -53); x.lineTo(0, -467);
      for (const sign of sides) {
        for (const y of [236, 284, 368]) {
          x.moveTo(0, -y); x.lineTo(sign * 51, -y - 46);
        }
        x.moveTo(0, -163); x.lineTo(sign * 42, -94); x.lineTo(0, -52);
      }
      stroke(6.4, gold);
      if (!court) circle(0, -162, 158, 3.2, gilt);
      if (court === 'yselle') {
        circle(0, -408, 29, 6, silver);
        x.beginPath(); x.moveTo(-162, -282); x.lineTo(0, -194); x.lineTo(162, -282); stroke(5, silver);
      }
    }
  }
  return stone(x, .817, true);
}

function balustrade(K, l, R) {
  K.add(box(l + .073, .346, .61), granite, { p: [0, .137, 0], tex: ['vein'] });
  K.add(box(l + .047, .199, .481), pale, { p: [0, 1.014, 0], tex: ['vein'] });
  K.add(box(l + .068, .109, .518), snow, { p: [0, 1.138, 0] });
  const n = ceil(l / .393);
  for (let i = 0; i < n; i++) K.add(cyl(.072, .137, .617, 6), pale, { p: [l * ((i + .5) / n - .5), .611, 0] });
  if (l > .691 && R() < .81) {
    const x = R(-l * .24, l * .24);
    K.add(ico(1, 1), snow, { p: [x, -.059, -.584], s: [R(.73, 1.79), R(.23, .62), R(.648, 1.84)], tex: ['worn'] });
    if (R() < .586) icicles(K, R, x, 1.137, .283, .96, .495, 5);
  }
}

export function build(w, image, glass) {
  const { P, court } = w.lay, R = rng(102018);
  const lake = ice(w, image), crystals = flurry(w), panes = glazing(glass);
  const transept = rime(null), seal = rime(court);
  const spire = steeple(), gallery = arcade(), relic = reliquary(), singer = cantor(), fire = brazier();
  const steeples = [], windows = [], chapels = [], choir = [], flames = [];
  const glazingShape = windowPane(), arch = new Kit();
  pierced(arch, 16.78, 18.53, { w: 7.056, spring: 7.919, rise: 9.381, d: 1.634, col: pale });
  arch.add(box(16.887, .63, 2.152), granite, { p: [0, 18.591, 0], tex: ['ashlar'] });
  arch.add(box(16.91, .264, 2.21), snow, { p: [0, 19.02, 0] });
  for (const s of sides) {
    const x = s * 7.997;
    arch.add(cyl(.477, .664, 14.13, 10), pale, { p: [x, .876, .909], tex: ['vein'] });
    for (const y of [.491, 1.22, 7.521, 7.966]) arch.add(cyl(.873, .807, .31, 9), bronze, { p: [x, y, .91] });
    icicles(arch, R, x * .946, 18.972, 1.1, 2.41, 1.46, 8);
  }
  function window(x, z, yaw, k = 1) {
    windows.push(place(x, 0, z, yaw, k));
    blocksSight(w, x, z, k * 3.8, k * 15.7);
    panel(w, panes, glazingShape, x, 0, z, yaw).scale.setScalar(k);
  }
  function lamp(x, z, k) {
    flames.push(place(x, 0, z, 0, k));
    burn(w, x, 0, z, k);
    w.lamps.push([x, 1.69 * k, z, 1.493 * k, 0, 0xff813d]);
  }
  function island(p, index) {
    const K = new Kit(), dock = p.kind === 'dock', refuge = p.kind === 'vault', crypt = index === 4;
    slab(w, p, index, lake.mat, skin, (bay, l, { n, i, run, at }) => {
      balustrade(bay, l, R);
      if (l > .384 && (!run || i % (p.boss ? 5 : 2) === 0)) {
        const x = -l / 2;
        bay.add(box(.743, 1.75, .78), granite, { p: [x, .688, 0], tex: ['ashlar'] });
        bay.add(box(.884, .23, .92), bronze, { p: [x, 1.58, 0] });
        bay.add(ico(1, 1), snow, { p: [x, 1.713, .017], s: [.62, .273, .629] });
        bay.add(cyl(.373, .76, 7.263, 7), blue, { p: [x, -3.65, .226], tex: ['ashlar'] });
      }
      if (l > .584) {
        icicles(bay, R, 0, -.047, .657, l, R(.901, 2.033), ceil(l * 3.04));
        bay.add(ico(1, 1), snow, { p: [0, -.22, .43], s: [l * .69, .396, .594], tex: ['worn'] });
      }
      if (p.boss && i % 12 === 6 && (court === 'stranger' || cos(n) < .41)) {
        const [x, z] = at(0, -.831);
        lamp(x, z, court === 'stranger' ? 1.664 : 1.066);
      }
    });
    const tower = (x, z, k) => {
      steeples.push(place(p.x + x, -.271, p.z + z, 0, k));
      blocksSight(w, p.x + x, p.z + z, k * 2.77, k * 17.1);
    };
    const still = (list, x, z, a, k, r) => {
      if (!canStand(w, p, x, z, r * k)) return;
      const shrine = crypt && list === chapels && z < 0 && landmark(w, 'winterReliquary', p.x + x, p.z + z, a, k * .84);
      if (!shrine) list.push(place(p.x + x, 0, p.z + z, a, k));
      base(w, p, x, z, r * k, (list === chapels ? 7.1 : 3.7) * k);
      if (list === chapels) w.halos.push([p.x + x, k * 2.86, p.z + z, k * 3.414, 0x77d9ff]);
    };
    const brazierAt = (x, z, k) => {
      if (!canStand(w, p, x, z, .842 * k)) return;
      lamp(p.x + x, p.z + z, k);
      base(w, p, x, z, .715 * k);
    };

    if (p.boss) {
      medallion(w, p, seal, court === 'skater' ? 15.683 : court === 'stranger' ? 10.13 : 13.86);
      const vault = court === 'bear', cold = court === 'yselle';
      apse(K, court);
      if (court === 'stranger') {
        lamp(p.x, p.z - 20.37, 3.66);
        blocksSight(w, p.x, p.z - 20.37, 2.63, 6.37);
        w.halos.push([p.x, 7.4, p.z - 20.38, 10.22, 0xf0922d]);
      }
      for (let j = -4; j <= 4; j++) {
        const a = j * .334, x = 22.59 * sin(a), z = -22.59 * cos(a);
        if (vault && abs(j) < 2) blocksSight(w, p.x + x, p.z + z, 3.62, 14.3);
        else if (cold || abs(j) < 4 && !(court === 'skater' && abs(j) < 2)) window(p.x + x, p.z + z, -a);
        if (abs(j) === 4 || cold && abs(j) === 2) tower(x, z, 1.092);
        if (court === 'skater' || court === 'stranger' || court === 'sexton' && !j) continue;
        const u = 17.94 * sin(a), v = -17.94 * cos(a);
        if (vault || j === 0) still(chapels, u, v, -a, vault ? .813 : .857, 1.56);
        else if (cold || j % 2) still(choir, u, v, -a, 1.29, 1.016);
      }
    } else if (p.stop) {
      const crossing = index === 2;
      medallion(w, p, transept, crossing ? 9.14 : dock ? 4.02 : crypt ? 6.31 : 4.91);
      if (crossing) {
        for (const s of sides) for (const t of sides) {
          const x = s * 11.219, z = t * 11.311;
          brazierAt(x, z, 1.47);
          tower(s * 15.758, t * 15.723, .663);
        }
      } else if (crypt || index === 3 || refuge) {
        for (let j = -1; j <= 1; j++) {
          if (index === 3 && j === 0) continue;
          const sign = crypt ? 1 : -1;
          window(p.x + sign * (p.r + 3.33), p.z + 7.51 * j, -sign * PI / 2);
        }
        if (index !== 3) {
          for (let i = -1; i <= 1; i++) window(p.x + i * 7.51, p.z - p.r - 1.834, 0);
        }
        for (const s of sides) {
          const d = p.r * .731;
          tower(s * (p.r + 1.122), -p.r - 1.611, 1.193);
          if (crypt) {
            still(chapels, 6.422 * s, -9.339, -.366 * s, 1.341, 1.462);
            still(chapels, 7.527 * s, 8.982, -.83 * s, .977, 1.462);
            still(choir, s * 8.61, -4.22, -.833 * s, 1.341, 1.085);
          } else if (refuge) {
            brazierAt(s * 6.34, -2.44, 2.031);
            still(choir, 4.771 * s, -7.213, -.389 * s, 1.349, 1.045);
          } else {
            still(choir, -8.361, d * s, PI / 2, 1.317, 1.05);
            brazierAt(7.963 * s, -9.642, 1.29);
          }
        }
      } else {
        const d = dock ? 11.218 : p.r + 2.27;
        for (const s of sides) {
          if (dock && s > 0) continue;
          for (let j = -1; j <= 1; j++) window(p.x + s * d, p.z + 7.51 * j, -s * PI / 2);
          tower(s * d, -10.76, 1.033);
          if (dock) {
            still(choir, -7.161, 2.588, PI / 2, 1.189, 1.009);
            brazierAt(-7.781, -4.413, 1.049);
          } else {
            for (const t of sides) {
              still(choir, s * 10.867, t * 6.188, -s * 1.171, index === 5 ? 1.429 : 1.192, 1.07);
              if (index === 5) brazierAt(s * 10.852, t * 9.58, 1.431);
            }
            still(chapels, s * 11.951, 0, -s * PI / 2, 1.142, 1.51);
          }
        }
        if (!dock) {
          const gateway = index === 5 ? 1.409 : 1.477;
          K.put(arch, place(0, -.117, -11.981, 0, [gateway, 1, 1]));
          for (const s of sides) base(w, p, s * 7.997 * gateway, -11.367, 1.03, 18.5 * gateway);
        }
      }
    } else {
      for (const s of sides) {
        tower(s * (p.r + 6), -1.21, .891);
        if (canStand(w, p, (p.r + 2.17) * s, -1.97, 3.59))
          window(p.x + (p.r + 2.17) * s, p.z - 1.97, -s * PI / 2);
        still(choir, s * (p.r - .864), .271, -1.39 * s, 1.019, 1.076);
      }
      medallion(w, p, transept, 4.91);
    }
    if (K.n) put(w, K, p.x, 0, p.z);
  }
  function bridge(b) {
    span(w, b, lake.mat, skin, (K, { r, d }) => {
      const m = ceil(d * 1.91), n = ceil(r * .76);
      for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
        const width = 2 * r / n, l = 2 * d / m;
        K.add(box(width - .031, .122, l - .031), R() < .44 ? pale : [0x566a86, 0xc2cbd0],
          { p: [-r + width * (j + .5), -.022, -d + l * (i + .5)], tex: ['vein', .41] });
      }
      for (const s of sides) {
        const L = new Kit();
        balustrade(L, d * 2, R);
        icicles(L, R, 0, .01, .31, d * 2, 1.642, ceil(d * 5));
        L.add(box(d * 2, .194, .29), bronze, { p: [0, -.453, .216] });
        K.put(L, place(s * (r - .124), 0, 0, s * PI / 2));
        K.add(box(.099, .077, 2 * d), bronze, { p: [(r - 1.031) * s, .036, 0] });
      }
    });
  }
  function horizon() {
    lake.freeze();
    const back = new Kit();
    for (const p of P) if (p.boss || p.stop && p.r > 16) for (const s of sides) for (let i = 0; i < 9; i++) {
      const x = p.x + s * R(59, 86), z = p.z + R(-51, 11);
      const h = R(10, 39);
      back.add(ico(1, 1), [0x41567b, 0xc9e2f2], { p: [x, -9, z], s: [R(2, 8), h, R(3, 9)], r: [R(-.15, .15), R(TAU), R(-.28, .28)], flat: true, tex: ['ashlar'] });
      if (i % 4 === 0) steeples.push(place(x, h - 13, z, 0, R(.81, 1.63)));
    }
    put(w, back, 0, 0, 0, 0, false);
    copies(w, gallery, windows, arcade(true));
    copies(w, spire, steeples, steeple(true));
    copies(w, relic, chapels);
    copies(w, singer, choir);
    copies(w, fire, flames, brazier(true));
  }
  return {
    island, bridge, horizon, glaze: true,
    dispose() { release(panes, transept, seal); crystals.dispose(); lake.dispose(); },
  };
}
