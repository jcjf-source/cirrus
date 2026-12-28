// Draw into a private copy of the existing marble. Keep its cracks, wear,
// normal map and wet stone lighting. No overlay competes with warning decals.
import { T } from './gfx.js';
import { INLAY } from './porcelain.js';
import { seedRadius, tableWidth, trellisHalf, trellisYaw, windfallRadius } from './arena_plans.js';

const { sin, PI } = Math, tau = 2 * PI;
export function inlaidFloor(w, base, plan) {
  if (!plan) return base;
  const { id, radius: r, orchard } = plan;
  const paper = document.createElement('canvas'), src = base.map.image;
  const size = paper.width = paper.height = src.width;
  const x = paper.getContext('2d', { willReadFrequently: true });
  x.drawImage(src, 0, 0);
  const unit = size / (r * 2.14);
  x.translate(size / 2, size / 2);
  x.scale(unit, unit);
  x.beginPath();
  x.arc(0, 0, r * 1.04, 0, tau);
  x.clip();
  const { gold, light, umber, ink, inlay } = orchard ? INLAY
    : { gold: '#c69c5a', light: '#f0db9e', umber: '#493634', ink: '#223343', inlay: '#446b7c' };
  const ring = (rad, width, colour) => {
    x.beginPath();
    x.arc(0, 0, rad, 0, tau);
    x.strokeStyle = colour;
    x.lineWidth = width;
    x.stroke();
  };
  const band = (rad, width, colour = ink) => {
    ring(rad, width + 0.22, umber);
    ring(rad, width + 0.15, gold);
    ring(rad, width, colour);
  };
  const line = (from, to, width, colour) => {
    x.beginPath();
    x.moveTo(...from);
    x.lineTo(...to);
    x.strokeStyle = colour;
    x.lineWidth = width;
    x.stroke();
  };
  const radial = (n, f, angle = 0) => {
    for (let i = 0; i < n; i++) {
      x.save();
      x.rotate(i * tau / n + angle);
      f(i);
      x.restore();
    }
  };
  const tile = (px, pz, a, b, colour = gold) => {
    x.beginPath();
    x.moveTo(px - a, pz);
    x.lineTo(px, pz + b);
    x.lineTo(px + a, pz);
    x.lineTo(px, pz - b);
    x.closePath();
    x.fillStyle = colour;
    x.fill();
    x.lineWidth = 0.042;
    x.strokeStyle = light;
    x.stroke();
  };
  const leaf = (distance, length, width, colour) => {
    x.beginPath();
    x.moveTo(0, -distance);
    for (const sign of [1, -1]) {
      x.quadraticCurveTo(width * sign, -distance - length * 0.46, 0, -distance - (sign > 0 ? length : 0));
    }
    x.fillStyle = colour;
    x.fill();
    x.strokeStyle = gold;
    x.lineWidth = 0.085;
    x.stroke();
    line([0, -distance], [0, -distance - length * 0.8], 0.04, light);
  };
  const border = (distance, n, colour) => {
    band(distance, 0.57, colour);
    radial(n, () => tile(0, -distance, 0.32, 0.19));
  };
  const strip = (px, y, len, width, c) => {
    for (const [extra, col] of [[0.32, umber], [0.21, gold], [0, c]]) {
      x.fillStyle = col;
      x.fillRect(px - width / 2 - extra / 2, y, width + extra, len);
    }
    for (const d of [-1, 1]) {
      const p = px + d * (width * 0.5 - 0.13);
      line([p, y], [p, y + len], 0.042, light);
    }
  };
  // Keep the floor quieter than an attack warning, even in the darker rooms.
  x.globalAlpha = orchard ? .81 : .72;
  if (orchard) {
    // The glaze blows out pale seams in full sun. Seat the gold in jade
    // and shade the outer tiles with the colour of the flowering bank.
    const falloff = x.createRadialGradient(0, 0, 7, 0, 0, r);
    falloff.addColorStop(0, '#f3efe000');
    falloff.addColorStop(0.76, '#abbea633');
    falloff.addColorStop(1, '#6b907950');
    x.fillStyle = falloff;
    x.fillRect(-r, -r, 2 * r, 2 * r);
    border(14.65, 60, inlay);
    radial(30, i => {
      leaf(13, 1.35, 0.62, i % 2 ? INLAY.leaf : INLAY.petal[0]);
      x.rotate(PI / 30);
      leaf(14.98, 1.15, 0.77, inlay);
    });
  }
  switch (id) {
    case 'pascal':
      radial(12, i => {
        strip(0, -r, 5.5, 4.4, i % 2 ? '#8c877b' : '#445965');
        for (let j = 0; j < 7; j++) {
          const z = -r + 0.71 * j;
          line([-2.18, z], [2.18, z], 0.12, ink);
          line([-2.18, z + 0.08], [2.18, z + 0.08], 0.05, light);
        }
        tile(0, -10, 0.33, 0.93, ink);
      });
      border(10.9, 48, ink);
      break;
    case 'doves':
      radial(8, () => {
        leaf(4.85, 10, 3.6, '#637586');
        for (const side of [-1, 1]) for (let j = 0; j < 8; j++) {
          const z = -6 - 0.94 * j;
          line([0, z], [side * (0.62 + sin(j * 0.45) * 0.97), z - 0.88], 0.055, light);
        }
      }, PI / 8);
      border(5.4, 32, ink);
      break;
    case 'parasol':
      radial(16, (i) => {
        x.beginPath();
        x.moveTo(0, 0);
        x.arc(0, 0, 15.2, -PI / 2, -PI / 2 + PI / 8);
        x.closePath();
        x.fillStyle = i % 2 ? '#c9af87' : '#57426e';
        x.globalAlpha = 0.48;
        x.fill();
        x.globalAlpha = 0.74;
        line([0, -3.4], [0, -15.2], 0.11, gold);
        tile(0, -10.6, 0.21, 0.62, ink);
      });
      border(3.8, 24, '#35273a');
      break;
    case 'guest':
      radial(4, () => {
        strip(0, -16, 13.3, 1.36, inlay);
        for (let z = -15; z < -3; z += 0.66) {
          line([-0.5, z], [0, z + 0.16], 0.054, '#aec6bd');
          line([0.5, z], [0, z + 0.16], 0.054, '#aec6bd');
        }
      }, 0.42);
      for (const d of [3.6, 6.8, 11.2]) band(d, 0.19, inlay);
      break;
    case 'aurelienne':
      radial(24, i => leaf(4.42, i % 2 ? 6.2 : 10.3, i % 2 ? 0.82 : 1.42, i % 2 ? '#644c68' : '#e5c388'));
      border(4.6, 48, ink);
      break;
    case 'widow':
      for (const d of [-1, 1]) {
        x.save();
        x.rotate(-d * trellisYaw);
        x.rotate(PI / 2);
        strip(0, -15, 30, 0.52, inlay);
        for (let i = -7; i <= 7; i++) {
          if (!i || Math.abs(i) === 4) continue;
          x.save();
          x.translate(0, i * 1.76);
          x.rotate((i % 2 ? 1 : -1) * 0.96);
          leaf(0.24, 1.56, 0.62, i % 2 ? INLAY.petal[1] : INLAY.leaf);
          x.restore();
        }
        radial(2, () => {
          x.translate(0, -trellisHalf(r));
          band(1.96, 0.28);
          radial(12, () => tile(0, -1.96, 0.14, 0.19));
        });
        x.restore();
      }
      break;
    case 'pippin':
      radial(5, i => leaf(1.2, 9.4, 5.3, INLAY.petal[i % 2]));
      radial(5, () => leaf(6.3, 6.7, 2.6, inlay), PI / 5);
      ring(seedRadius(r), 0.12, gold);
      band(1.25, 0.45);
      break;
    case 'gleaner':
      band(windfallRadius(r), 1.7, ink);
      radial(32, () => {
        x.translate(0, -windfallRadius(r));
        x.rotate(1.18);
        leaf(-0.67, 1.32, 0.54, INLAY.leaf);
      });
      radial(3, () => {
        strip(0, -13.5, 4.96, 0.8, ink);
        tile(0, -11.2, 0.3, 1.21);
      });
      break;
    case 'banquet':
      x.globalAlpha = 0.51;
      strip(0, -r, 2 * r, tableWidth, INLAY.blush);
      x.globalAlpha = 0.8;
      for (const d of [-1, 1]) {
        for (let y = -15; y <= 15; y += 0.56) tile(d * 2.78, y, 0.12, 0.24);
        for (let y = -12; y <= 12; y += 4) {
          x.save();
          x.translate(5.27 * d, y);
          band(1.55, 0.18);
          ring(1.33, 0.048, light);
          radial(8, () => tile(0, -1.53, 0.12, 0.18));
          x.restore();
        }
      }
      break;
    case 'stag': {
      const antlers = plan.anchors.find(a => a.kind === 'antlers');
      for (const d of [-1, 1]) {
        x.save();
        x.scale(d, 1);
        for (const [width, colour] of [[0.92, umber], [0.75, gold], [0.54, ink]]) {
          x.strokeStyle = colour;
          x.lineWidth = width;
          x.beginPath();
          x.moveTo(0, 8.4);
          x.bezierCurveTo(6, 9, 10, -1, 5, -11.3);
          x.stroke();
          for (const [x0, z0, x1, z1] of [[5, 5.4, 12, 1.4], [7.2, 0.1, 10.8, -6.6], [6.6, -3.7, 3.1, -8.4]]) {
            x.beginPath();
            x.moveTo(x0, z0);
            x.quadraticCurveTo(x1, z0, x1, z1);
            x.stroke();
          }
        }
        // The rim can leave the camera. Inlay the corresponding tine so
        // its direction is still visible from the middle of the arena.
        if (antlers && Math.sign(antlers.x) === d) {
          for (const t of [0.44, 0.53, 0.62, 0.71, 0.8, 0.89, 0.98]) {
            const a = 1 - t;
            const px = 18 * a * a * t + 30 * a * t * t + 5 * t ** 3;
            const pz = 8.4 * a ** 3 + 27 * a * a * t - 3 * a * t * t - 11.3 * t ** 3;
            tile(px, pz, 0.15, 0.26);
          }
        }
        x.restore();
      }
      break;
    }
    case 'shelf': border(12.6, 48, inlay); break;
    case 'orchards':
      radial(12, () => leaf(9.4, 3.1, 1.1, inlay));
      radial(6, () => {
        leaf(0.6, 5.9, 4.4, INLAY.petal[1]);
        leaf(2.3, 2.8, 1.1, INLAY.petal[0]);
      });
      band(0.84, 0.32);
      break;
  }
  const map = new T.CanvasTexture(paper);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = base.map.anisotropy;
  const surface = base.clone();
  surface.defines = { ...base.defines };
  surface.onBeforeCompile = base.onBeforeCompile; // a clone forgets how it was polished
  surface.map = map;
  // The relief belongs to the shared base, but this map has only one owner.
  w.courtSurface = surface;
  return surface;
}
