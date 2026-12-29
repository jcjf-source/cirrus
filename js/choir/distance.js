// At the bottom of the stair the crest is still in the picture, 170 m
// away. Keep the open spaces and the gleaming edges of that silhouette,
// but stop drawing the back of every rivet in the valley between.
import { T, cyl, box } from '../gfx.js';
import { reducedModel, detailDistance } from '../thrift.js';
import { Kit, propMat } from '../props.js';
import { BOTH, SLATE, PALE, INK, BRASS, GOLD, WOOD, LEAD, stone, rod, arch } from './stone.js';
import { TIN, COPPER, strip } from './carving.js';

// Thin edges more than a gallery away need two visible faces and a
// highlight at the top. Nothing is gained by drawing the bottom faces.
function band(k, x0, y0, x1, y1, z, tint) {
  strip(
    k,
    [
      [x0, y0, z],
      [x1, y0, z],
    ],
    [
      [x0, y1, z],
      [x1, y1, z],
    ],
    tint
  );
}
const casts = {
  stairRail(k) {
    band(k, -1, 0, 1, 0.154, 0, INK);
    band(k, -1, 0.54, 1, 0.68, 0, SLATE);
    strip(
      k,
      [
        [-1, 0.68, -0.16],
        [1, 0.68, -0.16],
      ],
      [
        [-1, 0.68, 0.16],
        [1, 0.68, 0.16],
      ],
      BRASS
    );
    for (const u of [-0.74, 0, 0.74]) band(k, u - 0.052, 0.14, u + 0.052, 0.55, 0, BRASS);
  },
  stairApron(k) {
    band(k, -1, -0.47, 1, 0, 0.09, SLATE);
    band(k, -1, -0.45, 1, -0.37, 0.104, BRASS);
  },
  stairNewel(k) {
    stone(k, 0, 0.338, 0, 0.392, 0.676, 0.392, SLATE);
  },
  stairBridge(k) {
    stone(k, 0, -0.13, -0.53, 4, 0.26, 1.14, INK);
    for (const s of BOTH) rod(k, [s * 1.95, -0.2, 0.04], [0, -1.7, 0.04], 0.097, SLATE, 0.072, 4);
    for (let i = -4; i <= 4; i++) band(k, 0.39 * i - 0.16, Math.abs(i) * 0.287 - 2, 0.39 * i + 0.16, -0.24, -0.52, i % 2 ? TIN : COPPER);
  },
  stairFlowers(k) {
    for (let i = -2; i <= 2; i++) {
      const x = i * 0.217,
        h = 1.58 - Math.abs(i) * 0.37;
      rod(k, [x, 0.04, 0], [x + 0.05, -h, 0.31], 0.168, [0x704f72, 0xc892bb], 0.018, 4);
    }
  },
  stairFolio(k) {
    stone(k, 0, 0.053, 0, 0.91, 0.073, 0.65, WOOD);
    for (const s of BOTH) stone(k, s * 0.215, 0.134, 0, 0.397, 0.094, 0.571, PALE);
  },
  stairTools(k) {
    stone(k, 0, 0.053, 0, 1.12, 0.105, 0.69, WOOD);
  },
  stairWreck(k) {
    for (let i = -1; i <= 1; i++) rod(k, [-0.95, 0.13, 0.23 * i], [0.94, 0.18, 0.25 * i], 0.12, TIN, 0.13, 4);
  },
  stairCenser(k) {
    k.add(cyl(0.28, 0.31, 0.34, 8), BRASS, { p: [0, 0.17, 0] });
    k.add(cyl(0.18, 0.13, 0.81, 7), LEAD, { p: [0, 0.73, 0] });
    k.add(cyl(0.35, 0.18, 0.38, 7), BRASS, { p: [0, 1.31, 0] });
    k.add(cyl(0.07, 0.35, 0.51, 7), LEAD, { p: [0, 1.76, 0] });
    k.add(cyl(0.38, 0.38, 0.081, 7), GOLD, { p: [0, 1.51, 0] });
  },
  stairFrames(k) {
    for (let i = -1; i <= 1; i++) {
      const u = i * 1.46,
        h = i ? 1.72 : 2.45,
        w = i ? 0.52 : 0.7;
      stone(k, u, 0.09, 0, w * 2 + 0.35, 0.18, 0.65, SLATE);
      for (const s of BOTH) stone(k, u + s * w, h / 2, 0, 0.17, h, 0.22, INK);
      arch(k, u, h, 0, w, w * 1.53, 0.102, BRASS, 0.13, 5);
    }
  },
  stairPew(k) {
    stone(k, 0, 0.58, 0.03, 1.99, 0.16, 0.75, WOOD);
    stone(k, 0, 1, -0.34, 2, 1, 0.16, WOOD);
    for (const s of BOTH) stone(k, 0.925 * s, 0.55, 0, 0.15, 1.1, 0.85, BRASS);
  },
  stairSpire(k) {
    k.add(cyl(0.25, 0.63, 4.72, 6), SLATE, { p: [0, 2.36, 0], tex: ['blocks'] });
    k.add(cyl(0, 0.47, 3.54, 6), LEAD, { p: [0, 6.23, 0] });
    for (const y of [0.5, 3.68, 4.53]) k.add(cyl(0.51, 0.55, 0.15, 6), BRASS, { p: [0, y, 0] });
  },
  stairLancet(k) {
    for (const s of BOTH) {
      stone(k, 1.84 * s, 1.98, 0, 0.31, 3.96, 0.79, SLATE);
      arch(k, s * 0.9, 3.28, 0, 0.922, 1.34, 0.1, SLATE, 0.14, 4);
    }
    stone(k, 0, 1.75, 0, 0.18, 3.51, 0.48, SLATE);
    arch(k, 0, 3.72, 0, 1.86, 2.46, 0.18, SLATE, 0.33, 4);
  },
  stairPipes(k) {
    stone(k, 0, 0.45, 0, 3, 0.9, 1.13, SLATE);
    stone(k, 0, 0.91, 0, 2.96, 0.13, 1.12, GOLD);
    const heights = [5.5, 6, 5.05, 4.35, 3.72, 3.05, 3.35, 2.62, 2.12];
    for (let i = 0; i < heights.length; i++) {
      const x = (i - 4) * 0.318,
        z = i % 2 ? -0.19 : 0.17;
      rod(k, [x, 0.93, z], [x, heights[i], z], 0.161, TIN, 0.164 - 0.006 * i, 6);
    }
  },
  stairBellows(k) {
    stone(k, 0, 0.13, 0, 1.6, 0.26, 1.09, WOOD);
    for (let i = 0; i < 4; i++)
      k.add(box(1.42, 0.18, 0.99), i === 3 ? WOOD : BRASS, { p: [-0.06, 0.26 + i * 0.108, 0], r: [0, 0, -i * 0.16] });
  },
  stairButtress(k) {
    stone(k, -1.55, 1.54, 0, 0.68, 3.08, 0.84, SLATE);
    k.add(cyl(0, 0.48, 1.63, 6), INK, { p: [-1.55, 3.79, 0] });
    for (const h of [1.59, 2.99]) stone(k, -1.55, h, 0, 0.78, 0.15, 0.92, BRASS);
    rod(k, [-1.55, 2.72, 0], [1.98, 0.19, 0], 0.29, SLATE, 0.23, 6);
  },
};

export function distant(name, rich) {
  if (!casts[name]) return null;
  const k = new Kit();
  casts[name](k);
  const trim = /Rail|Apron|Newel|Bridge/.test(name);
  const detail = /Tools|Folio|Flowers|Wreck/.test(name);
  const range = trim ? 0.62 : detail ? 0.74 : name === 'stairCenser' ? 0.71 : name === 'stairFrames' ? 1.47 : 1.06;
  return { geometry: k.build(), material: propMat(), range: range * (rich ? 1 : 0.73), end: detail ? 94 : trim ? 149 : 210 };
}

// The climb is long enough to see many other rooms at once. Keep the
// entire silhouette of a distant landing in one draw. At arm's length
// we use the original parcels and the full brasswork. A separate static
// caster from thrift keeps the sun's picture stable through both changes.
export function relief(w) {
  const levels = new Map();
  let ready = false;
  function track(m) {
    const g = m.geometry;
    if (g.index.count < 5900) return;
    g.computeBoundingSphere();
    const name = 'Choir stone ' + levels.size;
    m.name = name;
    const parts = [[]],
      ranges = [0];
    for (const [cell, range] of [
      [w.rich ? 0.142 : 0.17, 0.83],
      [w.rich ? 0.574 : 0.65, 2.14],
    ]) {
      // On the skyline most of the original vertices are unused.
      const model = reducedModel(g, cell, cell > 0.5);
      if (!model) continue;
      model.setDrawRange(0, model.index.count);
      model.boundingSphere = g.boundingSphere;
      const far = new T.Mesh(model, m.material);
      far.receiveShadow = true;
      far.visible = false;
      far.name = 'Choir relief ' + cell;
      w.g.add(far);
      parts.push([far]);
      ranges.push(range);
    }
    levels.set(name, { parts, ranges, bound: g.boundingSphere, level: 0 });
  }
  function update(camera) {
    // parcel() has split the nearest copies since we placed them.
    if (!ready) {
      for (const m of w.g.children) levels.get(m.name)?.parts[0].push(m);
      ready = true;
    }
    const limit = detailDistance(camera) * (w.rich ? 1 : 0.76);
    for (const item of levels.values()) {
      const { parts, ranges, bound, level } = item;
      const d = camera.position.distanceTo(bound.center) - bound.radius * 0.72;
      let next = level;
      while (next + 1 < ranges.length && d > limit * ranges[next + 1] + 2) next++;
      while (next && d < limit * ranges[next] - 2) next--;
      if (next === level) continue;
      for (const m of parts[level]) m.visible = false;
      for (const m of parts[next]) m.visible = true;
      item.level = next;
    }
  }
  return { track, update };
}
