// All the positions in this file sit on existing perimeter walls and decks.
// The crowns, crooks and hanging lamps project outward, over open air.
import { T, pbr, relief, box } from './gfx.js';
import { rim as distanceToDoor } from './footprint.js';
import { crook } from './gothic.js';
import { chain } from './halcyon.js';
import { candlelit } from './candle_field.js';
import { landing } from './night_inlays.js';
import { medallion, release } from './terrace_parts.js';

const { sin, cos, PI, ceil, hypot, abs } = Math;
const paving = {};
// The stones of the walk take the light of the candles beside it.
function lightFloor(m) {
  const before = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { before.call(m, s, r); candlelit(s, 1, [1.9, 1.14, .52], .34); };
  m.customProgramCacheKey = () => 'candlelit floor';
  return m;
}
export function flags(realm, tile) {
  if (paving[realm]) return paving[realm];
  const normalMap = relief(tile.image, 0.64, 768, 768, true);
  normalMap.wrapS = normalMap.wrapT = T.RepeatWrapping;
  normalMap.flipY = tile.flipY;
  // A Floor has fourteen metres per UV tile. The studies repeat every six.
  tile.repeat.setScalar(14 / 6);
  normalMap.repeat.copy(tile.repeat);
  const m = paving[realm] = pbr({ map: tile, normalMap, roughness: 0.8 }, 'inlay');
  if (realm === 'lamps') {
    m.color.setRGB(1.36, 1.48, 1.54);
    m.normalScale.setScalar(1.4);
    lightFloor(m);
  }
  else m.color.setScalar(1.78);
  return m;
}

export function nightPath(w, realm, place, tile) {
  const lamps = realm === 'lamps';
  const rail = lamps ? 'lampRail' : 'stairRail';
  const end = lamps ? 'lampAnchor' : 'stairNewel';
  const zone = w.zone;
  const floors = {};
  // Keep the old cloister masonry available to the other palettes that borrow it.
  const stone = lamps ? { ...zone, id: 'tallow', wear: {
    dirt: '56,40,34', bed: '77,57,44', chip: [116, 101, 86],
  }, look: {
    ...zone?.look,
    marble: [0x463b38, 0x977963], pale: [0x655244, 0xbaa287],
    wall: [0x493934, 0x846c59], stone: [0x342a28, 0x70584b],
    gold: [0x32271e, 0x8c7050],
  } } : zone;

  function gateway(p, a, width) {
    const r = distanceToDoor(p), x = p.x + r * sin(a), z = p.z + r * cos(a), fit = (2 * width + 1.6) / 5.54;
    if (!lamps) return place('stairPortal', x, z, a + PI, 0.96, 0, fit);
    // The arch keeps its shape. It fills a narrow way. A broad one has as many
    // of them side by side as it holds, all open, between two piers.
    if (width < 4.8) return place('lampGate', x, z, a + PI, fit);
    const across = t => [x + t * cos(a), z - t * sin(a)];
    // At the foot of the great stair one gate spans it all, on four piers. Its arch
    // is higher than the camera, so it hides very little of the floor behind it.
    if (width > 8) {
      const k = Math.min(1.05, (width - 0.9) / 8.2), post = (t, d, r) => {
        const [u, v] = across(t * k); w.solids.push({ x: u + d * k * sin(a), z: v + d * k * cos(a), r: r * k });
      };
      place('lampPortal', x, z, a + PI, k);
      for (const s of [-1, 1]) {
        for (const d of [-0.55, 0.55]) { post(s * 3.3, d, 0.8); post(s * 3.75, d, 0.76); post(s * 7.24, d * 0.6, 0.78); }
        // Both sides of each pier have their own candles, and their own light.
        for (const d of [-1.6, 1.6]) { const [u, v] = across(s * 2.9 * k); w.glints.push([u + d * k * sin(a), 0.7, v + d * k * cos(a), 0.62, 0, 0xffcb84]); }
        const [u, v] = across(s * (width - 0.3));
        place('lampCandle', u, v, a + PI + s * 0.5, 1.2);
        w.solids.push({ x: u, z: v, r: 0.95 });
      }
      return;
    }
    const arch = 5.66, room = 2 * width - 1.6, n = Math.max(1, Math.floor(room / (arch * 1.1)));
    const k = Math.min(1.35, n > 1 ? room / n / arch : (width - 1.6) / 2.72);
    for (let i = 0; i < n; i++) {
      const mid = (i - (n - 1) / 2) * arch * k;
      place('lampGate', ...across(mid), a + PI, k);
      for (const t of [-2.36, -1.98, 1.98, 2.36]) {
        const [u, v] = across(mid + t * k);
        w.solids.push({ x: u, z: v, r: 0.42 * k });
      }
    }
    for (const s of [-1, 1]) place('lampPier', ...across(s * width), a + PI, 1.3);
  }

  // The hall continues across several rooms. Align the brasswork with
  // the long axis, leaving the crossing to the side chapel open.
  function aisle(p, { S, F, solid, spots, roads }) {
    if (p.kind === 'vault') return;
    const r = distanceToDoor(p), a = p.axis;
    const stage = p.kind === 'dock' ? 0 : (w.lay.P.indexOf(p) - 1) % 3 + 1;
    if (stage && (lamps || stage > 1)) {
      const floor = floors[stage] ??= lamps ? lightFloor(landing(lamps, stage)) : landing(lamps, stage);
      const centre = medallion(w, p, floor, lamps ? Math.min(r - .16, 12) : p.r * .605, .042);
      centre.rotation.order = 'YXZ';
      centre.rotation.y = -a;
      centre.renderOrder = -1;
      p.inlaid = true;
    }
    if (!lamps) {
      if (!stage) return;
      // Follow the outer curve of the fan beside the chapel. Empty
      // stalls, a swinging bell and a rank of pipes mark successive turns.
      const [name, size] = [['stairPew', 1.36], ['stairBell', 1.23], ['stairPipes', 1.59]][stage - 1];
      const edges = p.out.E.filter(e => !e.way && cos(e.n) < .45)
        .sort((l, r) => cos(r.mid - p.balcony) - cos(l.mid - p.balcony));
      for (const { n, A, B } of edges) {
        const x = (A.x + B.x) / 2 - 2.38 * sin(n), z = (A.z + B.z) / 2 - 2.38 * cos(n);
        if (w.onRoad(roads, x, z, 3.65) || spots.some(([u, v, k]) => hypot(u - x, v - z) < k + 3)) continue;
        for (const t of stage === 1 ? [-1, 0, 1] : [0]) {
          const u = x + t * 2.76 * cos(n), v = z - t * 2.76 * sin(n);
          place(name, p.x + u, p.z + v, n + PI, size);
          solid(u, v, stage === 1 ? 1.07 : 1.72, 2.4);
          spots.push([u, v, 3.62]);
        }
        break;
      }
      return;
    }
    const xy = (x, z) => [cos(a) * x - sin(a) * z, sin(a) * x + cos(a) * z];
    const points = d => [[-d, -r], [d, -r], [d, r], [-d, r]].map(q => xy(...q));
    F.fan(points(3.86), 0.023, 0.65);
    F.fan(points(3.05), 0.025, 0.94);
    const brass = [0x2b2220, 0x5b4838], stone = [0x282123, 0x564138];
    const bar = (x, z, width, length, colour, angle = 0) => {
      const [u, v] = xy(x, z);
      S.add(box(width, 0.021, length), colour, { p: [u, 0.024, v], r: [0, angle - a, 0] });
    };
    for (const s of [-1, 1]) {
      for (const t of [3.85, 3.23, 3.04]) bar(t * s, 0, 0.064, 2 * r, brass);
      const n = Math.round(r / 1.3);
      for (let k = 1; k < n; k++) {
        const t = -r + k * 2 * r / n;
        bar(3.54 * s, t, 0.27, 0.27, brass, PI / 4);
      }
      if (p.kind === 'dock') continue;
      // A colonnade with enough room for a flanking path behind it.
      const x = 8.55 * s;
      for (const t of [-1, 1]) {
        const z = t * (r - 5.3), [u, v] = xy(x, z);
        // The last hall before the stair has candles as tall as its pillars were.
        if (stage === 3) place('lampCandle', p.x + u, p.z + v, -a - s * PI / 2 + t * 0.7, 1.14);
        else place('lampPier', p.x + u, p.z + v, -a - s * PI / 2, 1.54);
        if (stage !== 3) bar(x, z, 1.95, 1.95, stone);
        solid(u, v, 0.64, 1.6);
        spots.push([u, v, 2.6]);
        if (stage === 3) {
          const side = xy(x - 1.75 * s, z + t * .35);
          place('lampCandelabra', p.x + side[0], p.z + side[1], -a + s * t * .4, 1.06);
          solid(...side, .46, 1.5);
        }
      }
      const [u, v] = xy(x, 0);
      const face = -a - s * PI / 2;
      if (stage === 1 && !w.onRoad(roads, u, v, 3.1)) {
        const span = r - 5.3;
        for (const t of [-1, 1]) {
          const [cx, cz] = xy(x, span * .5 * t);
          place('lampArcade', p.x + cx, p.z + cz, face, 1.79, 0, span / 4);
          place('lampBowl', p.x + cx, p.z + cz, face, 1.11, 4.88);
        }
        solid(u, v, .8, 2.1);
        spots.push([u, v, 2.8]);
      } else if (stage === 2) {
        // Leave the flanking route beneath the corona open.
        const [lx, lz] = xy(x, 5.3 - r), [rx, rz] = xy(x, r - 5.3);
        // Two chains hang between the piers. The corona has its weight on the
        // heavy one, and wax has run off both.
        chain(S, [lx, 3.95, lz], [rx, 3.95, rz], 1.36, .17);
        chain(S, [lx, 3.72, lz], [rx, 3.72, rz], 2.5, .1);
        for (let k = 1; k < 20; k++) {
          const q = k / 20, lower = k % 3 === 0, drop = (lower ? 5 : 2.72) * q * (1 - q);
          if (k % 5 === 0 || abs(k - 10) < 2) continue;
          const size = .16 + .3 * abs(sin(k * 2.7)), y = (lower ? 3.66 : 3.84) - drop;
          S.add(new T.ConeGeometry(.05 + size * .09, size, 6), [0x9c8d74, 0xd8ccb2], { p: [lx + (rx - lx) * q, y - size / 2, lz + (rz - lz) * q], r: [PI, 0, 0] });
        }
        place('lampChandelier', p.x + u, p.z + v, face, .81, 3.24);
      }
    }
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
        // The great coronas hang out on the walls. Here there are only bowls.
        const chandelier = false;
        const [x, y, z] = crook(S, A.x, A.z, a, chandelier ? 5.1 : 3.8, chandelier ? 2.2 : 1.2);
        place(chandelier ? 'lampChandelier' : 'lampBowl', p.x + x, p.z + z, a + PI, chandelier ? 0.87 : 1, y);
      } else at('lampPier', 0, a + PI);
    } else if (i % 3 === 0) at('stairCenser', 0, a + PI, 0.87);
    else at(end, 0, a);
  }
  return { stone, flags: flags(realm, tile), gateway, cargo, rim, span, aisle,
    dispose: () => release(...Object.values(floors)) };
}
