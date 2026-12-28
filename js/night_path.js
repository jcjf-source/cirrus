// All the positions in this file sit on existing perimeter walls and decks.
// The crowns, crooks and hanging lamps project outward, over open air.
import { T, pbr, relief } from './gfx.js';
import { crook } from './gothic.js';
import { chain } from './halcyon.js';

const { sin, cos, PI, ceil, hypot } = Math;
const paving = {};
function flags(realm, tile) {
  if (paving[realm]) return paving[realm];
  const normalMap = relief(tile.image, 0.64, 768, 768, true);
  normalMap.wrapS = normalMap.wrapT = T.RepeatWrapping;
  normalMap.flipY = tile.flipY;
  // A Floor has fourteen metres per UV tile. The studies repeat every six.
  tile.repeat.setScalar(14 / 6);
  normalMap.repeat.copy(tile.repeat);
  const m = paving[realm] = pbr({ map: tile, normalMap, roughness: 0.8 }, 'inlay');
  m.color.setScalar(realm === 'lamps' ? 1.42 : 1.78);
  return m;
}

export function nightPath(w, realm, place, tile) {
  const lamps = realm === 'lamps';
  const rail = lamps ? 'lampRail' : 'stairRail';
  const end = lamps ? 'lampAnchor' : 'stairNewel';
  const zone = w.zone;
  // Keep the old cloister masonry available to the other palettes that borrow it.
  const stone = lamps ? { ...zone, id: 'tallow', wear: {
    dirt: '56,40,34', bed: '77,57,44', chip: [116, 101, 86],
  }, look: {
    ...zone.look,
    marble: [0x463b38, 0x977963], pale: [0x655244, 0xbaa287],
    wall: [0x493934, 0x846c59], stone: [0x342a28, 0x70584b],
  } } : zone;

  function gateway(p, a) {
    const r = p.r + 0.34;
    place(lamps ? 'lampGate' : 'stairPortal', p.x + r * sin(a), p.z + r * cos(a), a + PI);
  }

  // Replace the contents of the three cargo spots, keeping their original
  // clearances, footprints and single random turn on the island stream.
  function cargo(p, i, x, z, turn) {
    const [name, scale] = lamps
      ? [['lampVat', 1], ['lampMoulds', 0.77], ['lampTapers', 1.1]][i]
      : [['stairBellows', 0.88], ['stairShard', 0.94], ['stairTools', 1.17]][i];
    place(name, p.x + x, p.z + z, Math.atan2(-x, -z) + turn, scale, 0.023);
  }

  function span(p, a, width, start, finish, S) {
    const put = (name, x, z, turn, length = 1, y = 0) =>
      place(name, p.x + x * cos(a) + z * sin(a), p.z - x * sin(a) + z * cos(a), a + turn, 1, y, length);
    const n = ceil((finish - start) / 4.65), dx = (finish - start) / n;
    for (const side of [-1, 1]) {
      const face = side * PI / 2;
      for (let i = 0; i < n; i++) {
        const z = start + dx * (i + 0.5);
        put(lamps ? 'lampBridge' : 'stairBridge', side * (width + 0.34), z, face, dx / 4, -0.044);
        if (lamps) {
          const h = dx * 0.245;
          chain(S, [side * (width + 0.4), -0.75, z - h], [side * (width + 0.4), -0.75, z + h], 0.58, 0.068);
        }
      }
      const low = start + 0.65, high = finish - 0.32;
      const bays = Math.max(1, Math.round((high - low) / 2)), step = (high - low) / bays;
      for (let i = 0; i < bays; i++) put(rail, side * width, low + (i + 0.5) * step, face, step / 2, 0.04);
      for (const z of [low, high]) put(end, side * width, z, face, 1, 0.04);
    }
  }
  function rim(p, e, i, S) {
    const { A, B } = e, dx = B.x - A.x, dz = B.z - A.z, len = hypot(dx, dz);
    const a = Math.atan2(-dz, dx), north = cos(a) < -0.53;
    const at = (kind, t, yaw, scale = 1, width = scale, up = 0) =>
      place(kind, p.x + A.x + t * dx, p.z + A.z + t * dz, yaw, scale, up, width);
    const E = p.out.E, side = n => E[(i + E.length + n) % E.length];
    const besideDoor = side(-1).way || side(1).way;
    // Leave breaks in the skyline and keep the nearest bays low.
    if (!p.boss && north && len > 2.55 && !besideDoor) {
      if (lamps) {
        if (i % 4 === 1) at('lampAlcove', 0.5, a + PI);
        else at('lampArcade', 0.5, a + PI, 1, len / 4);
      } else {
        at(i % 4 === 0 ? 'stairButtress' : 'stairLancet', 0.5, a + PI, 1, len / 4);
        if (i % 4 === 1) at('stairFlowers', 0.085, a + PI, 0.86, 0.86, 4.2);
        if (i % 4 === 2) at('stairSpire', 0.1, a + PI, 0.94);
      }
      return;
    }
    if (len < 0.6) return;
    const n = Math.max(1, Math.round(len / 2.18));
    for (let k = 0; k < n; k++) at(rail, (k + 0.5) / n, a + PI, 1, len / (2 * n));
    if (len > 2.6 && i % 3 === 0) {
      at(lamps ? 'lampCascade' : 'stairBalcony', 0.5, a, 1, lamps ? 1 : len / 3.8);
    } else if (i % 3 === 1 && !besideDoor) {
      at(lamps ? 'lampApron' : 'stairApron', 0.5, a, 1, len / 2);
    }
    if (p.boss || besideDoor || len < 2.4) return;
    if (cos(a) > 0.35) {
      if (i % 2 === 1) at(end, 0, a);
    } else if (lamps) {
      if (i % 3 === 0) {
        const chandelier = cos(a) < 0.15 && i % 2 === 0;
        const [x, y, z] = crook(S, A.x, A.z, a, chandelier ? 5.1 : 3.8, chandelier ? 2.2 : 1.2);
        place(chandelier ? 'lampChandelier' : 'lampBowl', p.x + x, p.z + z, a + PI, chandelier ? 0.87 : 1, y);
      } else at('lampPier', 0, a + PI);
    } else if (i % 3 === 0) at('stairCenser', 0, a + PI, 0.87);
    else at(end, 0, a);
  }
  return { stone, flags: flags(realm, tile), gateway, cargo, rim, span };
}
