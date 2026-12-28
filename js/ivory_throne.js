// Two halves of a court. The guard kneels along an uninterrupted red
// aisle. A right turn takes the visitor out to the scales and the board.
import { T, TAU, box, cyl, tor, cone, sph } from './gfx.js';
import { Kit, sheet, place, lathe } from './props.js';
import { landmark } from './landmarks.js';
import { pierced, pinnacle } from './gothic.js';
import { chain } from './rigging.js';
import { clearOfExits } from './footprint.js';
import { paint, stone, medallion, paving, release, put, copies } from './terrace_parts.js';
import { slab, span, base, canStand, blocksSight, brazier, burn, flat, fabric, panel } from './realm_stone.js';
import { swornKnight, seat, scales, bone, dark, velvet, edge, gilt, steel } from './ivory_models.js';

const { sin, cos, PI, abs, ceil } = Math;
const skin = { wall: [0x252228, 0x574943], trim: edge, cap: [0x6b6055, 0xcebea5], depth: 5.7, tile: 9.6 };
const checker = (court, round) => {
  const x = paint(1024);
  x.translate(512, 512);
  const circle = (r, width, colour) => {
    x.beginPath(); x.arc(0, 0, r, 0, TAU);
    x.lineWidth = width; x.strokeStyle = colour; x.stroke();
  };
  const gold = '#c49a62', iron = '#352d2f';
  x.save();
  if (round) { x.beginPath(); x.arc(0, 0, 480, 0, TAU); x.clip(); }
  x.rotate(round && court !== 'juror' ? PI / 4 : 0);
  const pitch = court === 'juror' ? 160 : 120;
  const n = round ? 7 : 4;
  for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) {
    x.fillStyle = (i + j) % 2 ? '#e8d6b5' : '#242126';
    x.globalAlpha = round && court !== 'juror' ? .39 : .86;
    x.fillRect(i * pitch + .84, j * pitch + .84, pitch - 1.68, pitch - 1.68);
    x.globalAlpha = .67;
    x.fillStyle = gold;
    x.fillRect(i * pitch - 3.5, j * pitch - 3.5, 7, 7);
  }
  x.restore();
  if (round) {
    for (const [r, d, c] of [[484, 29, iron], [498, 6, gold], [478, 8, gold], [462, 2, gold], [373, 5, gold], [354, 11, iron], [353, 4, gold]]) circle(r, d, c);
    if (court !== 'juror') {
      x.save();
      x.fillStyle = '#261d24be';
      x.beginPath(); x.arc(0, 0, 313, 0, TAU); x.fill();
      circle(308, 7, gold); circle(294, 3, gold);
      const ivory = '#e8d8b8', red = '#762633';
      const stroke = (d = 6, c = gold) => { x.lineWidth = d; x.strokeStyle = c; x.stroke(); };
      const fill = c => { x.fillStyle = c; x.fill(); stroke(); };
      if (court === 'measure') {
        // The balance and its two shallow pans are inlaid flush, directly
        // below the bronze scales on the far platform.
        x.beginPath(); x.moveTo(0, -164); x.lineTo(0, 179); stroke(16);
        x.beginPath(); x.moveTo(-183, -121); x.lineTo(183, -121); stroke(11);
        for (const s of [-1, 1]) {
          const u = s * 157;
          x.beginPath(); x.moveTo(u - 87, 58); x.lineTo(u, -121); x.lineTo(u + 87, 58); stroke(5);
          x.beginPath(); x.ellipse(u, 58, 86, 45, 0, 0, PI); x.closePath(); fill(ivory);
          x.beginPath(); x.arc(u, -121, 14, 0, TAU); fill(iron);
          x.beginPath(); x.moveTo(0, 132); x.quadraticCurveTo(s * 9, 188, s * 114, 188);
          x.lineTo(s * 118, 208); x.lineTo(0, 208); fill(gold);
        }
        x.beginPath(); x.moveTo(0, -236); x.lineTo(25, -182); x.lineTo(0, -143); x.lineTo(-25, -182);
        x.closePath(); fill(red);
      } else if (court === 'standard') {
        for (const s of [-1, 1]) {
          x.save(); x.scale(s, 1); x.rotate(.592);
          x.beginPath(); x.moveTo(0, -231); x.lineTo(0, 237); stroke(12);
          x.beginPath(); x.moveTo(0, -278); x.lineTo(-17, -232); x.lineTo(0, -209); x.lineTo(17, -232);
          x.closePath(); fill(ivory);
          x.beginPath(); x.moveTo(6, -187); x.bezierCurveTo(92, -161, 145, -228, 202, -172);
          x.lineTo(158, -114); x.lineTo(199, -68);
          x.bezierCurveTo(126, -100, 97, -34, 6, -64); x.closePath(); fill(red);
          x.translate(88, -123); circle(27, 6, gold);
          x.beginPath(); x.moveTo(0, -43); x.lineTo(0, 43); stroke(5, ivory);
          x.restore();
        }
        circle(29, 12, gold); circle(10, 15, ivory);
      } else if (court === 'armour') {
        for (const s of [-1, 1]) {
          x.save(); x.scale(s, 1);
          x.beginPath(); x.moveTo(0, -219); x.lineTo(147, -139); x.lineTo(167, -36);
          x.lineTo(128, 147); x.lineTo(0, 223); x.closePath(); fill(s === 1 ? '#897562' : ivory);
          x.beginPath(); x.moveTo(0, -46); x.lineTo(149, -88); x.lineTo(149, -37); x.lineTo(0, 8);
          x.closePath(); fill(iron);
          for (let j = 0; j < 4; j++) {
            const u = 24 + j * 25;
            x.beginPath(); x.moveTo(u, 58 - u * .33); x.lineTo(u, 134 - u * .42); stroke(8, iron);
          }
          x.beginPath(); x.moveTo(0, -252); x.lineTo(23, -106); x.lineTo(0, -52); fill(gold);
          x.restore();
        }
      } else {
        for (let i = 0; i < 12; i++) {
          x.beginPath();
          x.moveTo(0, -52);
          x.bezierCurveTo(-97, -118, -27, -193, 0, -266);
          x.bezierCurveTo(27, -193, 97, -118, 0, -52);
          stroke(5);
          x.beginPath(); x.moveTo(0, -62); x.lineTo(0, -242); stroke(2);
          x.rotate(TAU / 12);
        }
        circle(38, 18, gold); circle(54, 3, gold);
      }
      x.restore();
    }
  } else {
    for (const [r, d, c] of [[492, 24, iron], [484, 6, gold], [497, 3, gold], [508, 5, gold]]) {
      x.lineWidth = d; x.strokeStyle = c; x.strokeRect(-r, -r, 2 * r, 2 * r);
    }
  }
  return stone(x, .48, true);
};

function pennant() {
  const K = new Kit();
  K.add(sheet(18, 5, (u, v) => [(u - .5) * 1.94, v * 5.7 + abs(u - .5) * (1 - v) * 2.07, .125 * cos(u * 26) + sin(v * PI) * .23]),
    velvet, { two: true, sway: t => .16 * (1 - t), tex: ['worn'] });
  K.add(box(2.28, .1, .19), gilt, { p: [0, 5.73, 0] });
  K.add(tor(.368, .043, 12), edge, { p: [0, 3.79, .36] });
  K.add(box(.073, 2.54, .059), edge, { p: [0, 2.92, .392] });
  for (const s of [-1, 1]) K.add(cone(.128, 1.1, 4), gilt, { p: [s * .216, 2.88, .391], r: [0, 0, -s * .582] });
  return K;
}

function chessman(colour, king) {
  const K = new Kit();
  K.add(lathe([[1.07, 0], [1.05, .29], [.91, .43], [.71, .52], [.54, .76], [.39, 1.83], [.48, 2.18],
    [.72, 2.28], [.729, 2.444], [.46, 2.6], [0, 2.6]], 19), colour, { tex: ['vein'] });
  for (const [r, y] of [[.98, .34], [.681, .58], [.61, 2.217], [.721, 2.437]])
    K.add(tor(r, .047, 16), edge, { p: [0, y, 0], r: flat });
  if (king) {
    K.add(cyl(.776, .436, .88, 12), colour, { p: [0, 2.99, 0] });
    K.add(tor(.772, .086, 15), gilt, { p: [0, 3.37, 0], r: flat });
    K.add(box(.192, 1.31, .18), edge, { p: [0, 3.89, 0] });
    K.add(box(.801, .17, .19), gilt, { p: [0, 4.077, 0] });
  } else K.add(sph(.613, 14), colour, { p: [0, 3.056, 0], tex: ['vein'] });
  return K;
}

function parapet(K, l) {
  K.add(box(l, .22, .42), skin.cap, { p: [0, .11, 0], tex: ['vein'] });
  K.add(box(l, .18, .43), steel, { p: [0, .88, 0], tex: ['worn'] });
  K.add(box(l, .057, .402), edge, { p: [0, .975, 0] });
  const n = ceil(l / .48);
  for (let i = 0; i < n; i++) K.add(cyl(.079, .148, .68, 6), dark, { p: [l * ((i + .5) / n - .5), .54, 0] });
}

export function build(w, image, runner) {
  const { P, court } = w.lay;
  const mat = paving(image, 0x534748, .83);
  const rug = fabric(runner, 0x831e27), board = checker('board', false), ring = checker(court, true);
  const red = pennant(), knight = swornKnight(), chair = seat(), flame = brazier();
  const arcades = new Map(), chess = [chessman(bone, true), chessman(dark, false)];

  function edgeWall(p, index, bay, l, { i, n, mid, x, z }) {
    // No southern wall. The high clerestory faces into the room on the
    // other three sides, with open views beyond the verdict board.
    if (p.boss && court === 'duel' && cos(n) < -.942) return;
    const tall = cos(n) < .22 && l > 1.34 && index !== 4 && p.kind !== 'dock';
    if (!tall) {
      parapet(bay, l);
      if (i % 3 === 0 && l > 1.12) {
        bay.add(box(.62, 1.39, .63), dark, { p: [-l / 2, .69, 0], tex: ['ashlar'] });
        bay.add(cyl(.49, .41, .163, 4), gilt, { p: [-l / 2, 1.34, 0], r: [0, PI / 4, 0] });
      }
      return;
    }
    const height = p.boss ? 10 : index === 1 ? 12.5 : 10.5;
    blocksSight(w, p.x + x, p.z + z, .53 * l, height);
    const key = height + ':' + (index === 3);
    if (!arcades.has(key)) {
      const K = new Kit();
      pierced(K, 3.36, height, { w: 1.267, spring: height - 4.44, rise: 3.08,
        col: skin.wall, open: index === 3 || p.boss, y0: .25 });
      K.add(cyl(.24, .307, height, 9), steel, { p: [1.63, height / 2, .37], tex: ['vein'] });
      for (const y of [.37, 1.18, height - 3.95, height - .54])
        K.add(cyl(.399, .392, .185, 10), edge, { p: [1.63, y, .37] });
      K.add(box(3.39, .44, 1.15), dark, { p: [0, height, 0], tex: ['ashlar'] });
      K.add(box(3.4, .099, 1.23), gilt, { p: [0, height + .153, 0] });
      arcades.set(key, K);
    }
    bay.put(arcades.get(key), place(0, -.06, .04, PI, [l / 3.36, 1, 1]));
    if ((i + index) % 3 === 0 && (abs(cos(mid)) < .92 || index !== 2))
      bay.put(red, place(0, height - 7.017, -.8, PI, [Math.min(1, l / 2.2), 1, 1]));
  }
  function aisle(p, start, end, width = 6, yaw = 0) {
    const length = end - start;
    const mesh = new T.PlaneGeometry(width, length).rotateX(-PI / 2);
    const uv = mesh.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setY(i, (uv.getY(i) * length - end - p.z) / (2 * width));
    const middle = (start + end) / 2;
    panel(w, rug, mesh, p.x + middle * sin(yaw), .031, p.z + middle * cos(yaw), yaw);
  }
  function island(p, index) {
    slab(w, p, index, mat, skin, (bay, l, e) => edgeWall(p, index, bay, l, e));
    const S = new Kit(), knights = [];
    const guard = (x, z, yaw, k) => {
      knights.push(place(x + p.x, 0, z + p.z, yaw, k));
      base(w, p, x, z, k * .892);
    };
    const brazierAt = (x, z, s) => {
      S.put(flame, place(x, 0, z, 0, s));
      burn(w, p.x + x, 0, p.z + z, s);
      base(w, p, x, z, s * .641);
    };
    if (p.boss) {
      medallion(w, p, ring, 16.39);
      if (court === 'duel') {
        S.add(box(13, 6.1, 8), skin.wall, { p: [0, -3.08, -21.91], tex: ['ashlar'] });
        S.put(chair, place(0, -.013, -20.56, 0, 1.064));
        blocksSight(w, p.x, p.z - 20.56, 4.4, 13.11);
      }
      const bay = new Kit(), spacing = .235;
      pierced(bay, 5.56, 11.8, { w: 2.24, spring: 6.2, rise: 4.23, col: skin.wall, open: court !== 'armour' });
      bay.add(box(5.67, .396, 1.28), dark, { p: [0, 11.83, 0], tex: ['ashlar'] });
      bay.add(box(5.64, .12, 1.33), edge, { p: [0, 12, 0] });
      bay.add(cyl(.308, .493, 18.1, 9), steel, { p: [-2.786, 2.838, .317], tex: ['vein'] });
      bay.add(box(5.59, 6.7, 1.16), skin.wall, { p: [0, -3.31, 0], tex: ['ashlar'] });
      for (let j = -5; j <= 5; j++) {
        const a = j * spacing;
        S.put(bay, place(23.6 * sin(a), -.2, -23.6 * cos(a), -a));
        if (j % 2 && court !== 'juror') S.put(red, place(22.9 * sin(a), 2, -22.9 * cos(a), -a, 1.28));
      }
      if (court === 'measure') scales(w, p.x, 0, p.z - 17.87, 1.61, .36);
      for (const s of [-1, 1]) {
        for (const a of [.34, 1.03]) brazierAt(sin(a) * s * 17.64, -cos(a) * 17.64, 1.17);
        if (court === 'juror') S.put(chess[s < 0 ? 1 : 0], place(s * 12.98, .04, -13.11, -.31 * s, 1.73));
        else if (court === 'standard') {
          const x = s * 8.9;
          S.put(red, place(x, .56, -15.12, -.34 * s, 1.78));
          for (const dx of [-1.82, 1.82]) S.add(cyl(.11, .214, 12.21, 8), edge, { p: [x + dx, 5.83, -15.32] });
        } else for (let i = 0; i < 4; i++) {
          const a = .472 + .124 * i;
          guard(sin(a) * 17.747 * s, -cos(a) * 17.747, -.58 * s, court === 'armour' ? 1.58 : 1.088);
        }
      }
    } else if (!p.stop) {
      // Practice can have any number of chambers. Follow its real
      // bearing and leave room for a vault entrance on either flank.
      if (p.kind === 'vault' || index > 2) medallion(w, p, board, p.r * .728);
      else aisle(p, -p.out.rad(PI - p.axis), p.out.rad(-p.axis), 5.82, -p.axis);
      for (const s of [-1, 1]) {
        for (let j = -2; j <= 2; j++) {
          const x = s * p.r * .74, z = p.r * .277 * j;
          if (!clearOfExits(p, x, z, 3.1) || !canStand(w, p, x, z, .92)) continue;
          if (index > 2 && !j) {
            scales(w, p.x + x, 0, p.z + z, 1.06, s * PI / 2);
            base(w, p, x, z, 1.15);
          } else if (abs(j) === 2) brazierAt(x, z, 1.09);
          else guard(x, z, -s * PI / 2, 1.06);
        }
      }
    } else if (index <= 2 && p.kind !== 'vault') {
      const back = p.out.rad(PI), front = p.out.rad(0);
      aisle(p, index === 2 ? -back + 3.36 : -back, front, 6.05);
      for (const s of [-1, 1]) {
        if (index === 1) {
          // The two processions face the aisle. Gaps between the ranks
          // let a walker leave the runner and inspect the shields.
          for (const x of [7.24, 12.43]) for (let j = 0; j < 6; j++) {
            const z = (j - 2.5) * 3.31;
            if (x === 7.24 && j === 5 && landmark(w, 'ivoryKnight', p.x + s * x, p.z + z, -.72 * s, .78))
              base(w, p, s * x, z, 1.31, 2.94);
            else guard(s * x, z, -1.046 * s, 1.056);
          }
          for (const z of [-11.09, 0, 11.09]) brazierAt(s * 16.19, z, .997);
          for (const z of [-10.81, 10.81]) brazierAt(s * 4.72, z, .89);
        } else if (index === 2) {
          brazierAt(s * 6.069, -back + 6.395, 1.21);
          guard(7.89 * s, -back + 4.019, -s * .559, 1.32);
          guard(10.784 * s, -back + 4.19, -s * .514, 1.31);
          S.put(red, place(s * 7.41, 1.19, -back + 1.113, 0, 1.37));
        } else {
          guard(s * 6.35, -4.8, -.95 * s, 1.21);
          brazierAt(s * 5.38, 5.22, .96);
        }
      }
      if (index === 2) {
        S.put(chair, place(0, -.01, -back + 3.9));
        for (let x = -4.1; x <= 4.1; x += 2.05) base(w, p, x, -back + 4.31, 2.13, 12.5);
      }
    } else if (p.kind === 'vault') {
      for (const s of [-1, 1]) for (let j = -2; j <= 2; j++) guard(j * 3.52, 6.25 * s, s === 1 ? PI : 0, 1.09);
    } else if (index === 3) {
      for (const s of [-1, 1]) {
        const x = 10.84 * s;
        scales(w, p.x + x, 0, p.z - 8.11, 1.23, s * PI / 2);
        base(w, p, x, -8.11, 1.15);
        brazierAt(s * 6.9, 6.74, 1.32);
        for (let j = 0; j < 3; j++) {
          const x = s * (10.1 + 2.5 * j);
          if (!canStand(w, p, x, 10, 1.09)) continue;
          S.put(chess[(j + 1) % 2], place(x, 0, 10, 0, 1.061));
          base(w, p, x, 10, 1.09);
        }
      }
      medallion(w, p, ring, 7.1);
    } else {
      medallion(w, p, board, p.r * .89);
      for (const s of [-1, 1]) {
        const d = p.out.rad(s * PI / 2) - 1.65;
        scales(w, p.x + s * d, 0, p.z, 1.18, s * .7);
        base(w, p, s * d, 0, 1.12);
        for (let i = 0; i < 5; i++) {
          const x = (p.r - .86) * s, z = (i - 2) * 4.95;
          if (!canStand(w, p, x, z, 1.16)) continue;
          S.put(chess[i % 2], place(x, 0, z));
          base(w, p, x, z, 1.059);
        }
        for (const dz of [-1, 1]) brazierAt(s * (p.r - 2.08), dz * (p.r - 2), 1.12);
      }
    }
    copies(w, knight, knights);
    if (S.n) put(w, S, p.x, 0, p.z);
  }
  function bridge(b) {
    span(w, b, mat, skin, (K, { r, length, a, x, z }) => {
      const rail = new Kit();
      parapet(rail, length);
      for (const s of [-1, 1]) {
        K.put(rail, place(s * r, 0, 0, PI / 2));
        K.add(box(.148, .038, length), edge, { p: [s * (r - .51), .014, 0] });
        for (const dz of [-1, 1]) {
          const u = r * s, v = (length * .5 - .32) * dz;
          K.put(flame, place(u, 0, v, 0, .743));
          burn(w, x + cos(a) * u + sin(a) * v, 0, z - sin(a) * u + cos(a) * v, .743);
        }
      }
    });
  }
  function horizon() {
    for (const [i, p] of P.entries()) {
      if (!p.boss && i !== 4) continue;
      const K = new Kit();
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const x = s * (23.3 + i * 9.5), z = -21 + i * 7.42, h = 24 - i * 6.44;
          K.add(cyl(1.44, 2.81, h + 38, 8), steel, { p: [x, (h - 38) / 2, z], tex: ['ashlar'] });
          pinnacle(K, x, h, z, 3.3, 8);
          if (i) chain(K, [x, h * .83, z], [x - 9.5 * s, h * .83 + 5.34, z - 7.42], 1.72, .136);
        }
      }
      put(w, K, p.x, 0, p.z, 0, false);
    }
  }
  return { island, bridge, horizon, dispose() { release(mat, rug, board, ring); } };
}
