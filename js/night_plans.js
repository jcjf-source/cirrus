import { floorAt, onCrossing } from './footprint.js';

// A threshold, an apron at the foot of the steps, and a silhouette above the
// galleries. The moving pieces face the fight. Angles run east from the back.
// [model, angle, scale, turn relative to the centre, height above its support]
const pair = (name, angle, scale = 1, turn = 0) =>
  [[name, -angle, scale, turn], [name, angle, scale, -turn]];

const front = {
  lamps: [...pair('lampLantern', 0.27), ...pair('lampVat', 0.62, 0.92)],
  wick: [['lampSpindle', -0.36, 1.12], ['lampTapers', -0.24], ['lampBank', 0.25], ['lampTapers', 0.36], ...pair('lampLantern', 0.66)],
  bailiff: [...pair('lampCasting', 0.31, 1, 0.12), ...pair('lampVat', 0.47), ...pair('lampMoulds', 0.81)],
  snuffer: [...pair('lampCradle', 0.24), ...pair('lampCradle', 0.38, 1.2), ...pair('lampCradle', 0.55), ...pair('lampRemains', 0.79)],
  uncounted: [['lampProjector', -0.29, 1.08, 0.55], ['lampLantern', 0.27, 1.2], ...pair('lampLantern', 0.64, 1.2), ...pair('lampCradle', 0.92)],
  lamp: [...pair('lampFurnace', 0.72), ...pair('lampLantern', 0.27, 1.2)],
  stair: [...pair('stairWreck', 0.37), ...pair('stairPew', 0.68, 1, 0.15), ...pair('stairCenser', 1.02)],
  precentor: [['stairLectern', 0, 1.04], ...pair('stairFolio', 0.13, 1, 0.4), ...pair('stairPew', 0.33), ...pair('stairPew', 0.47)],
  clapper: [['stairTongue', 0.08, 1.2], ['stairWreck', -0.17], ...pair('stairCenser', 0.4), ...pair('stairTools', 0.66)],
  soloist: [...pair('stairMirror', 0.26, 1, 0.27), ...pair('stairShard', 0.42, 1, 0.48), ['stairTools', -0.08], ['stairFolio', 0.12]],
  rest: [['stairDrum', -0.15], ['stairKeys', 0.12, 1.17], ...pair('stairBellows', 0.39), ...pair('stairFolio', 0.66, 1, 0.1)],
  choir: [...pair('stairThrones', 0.39), ...pair('stairCenser', 0.21), ...pair('stairWreck', 0.78), ...pair('stairShard', 1)],
};

const high = {
  // The middle stays open: the shrine stands further back, at the head of the stair.
  lamps: [...pair('lampArcade', 0.43), ...pair('lampArcade', 0.613), ['lampSconce', -0.323], ['lampSconce', 0.323, 1, Math.PI]],
  // Every master's own machines have the room next to it: js/night_stage.js.
  wick: [...pair('lampArcade', 0.613), ['lampSconce', -0.506], ['lampSconce', 0.506, 1, Math.PI], ['lampWheel', -0.21], ['lampLadder', 0.2]],
  bailiff: [...pair('lampArcade', 0.613), ['lampSconce', -0.506], ['lampSconce', 0.506, 1, Math.PI], ...pair('lampPier', 0.19, 1.1)],
  snuffer: [...pair('lampArcade', 0.613), ['lampSconce', -0.506], ['lampSconce', 0.506, 1, Math.PI], ...pair('lampAlcove', 0.215, 0.9)],
  uncounted: [...pair('lampArcade', 0.613), ['lampSconce', -0.506], ['lampSconce', 0.506, 1, Math.PI], ['lampLadder', -0.2], ['lampPier', 0.19, 1.1]],
  lamp: [...pair('lampArcade', 0.613), ['lampSconce', -0.506], ['lampSconce', 0.506, 1, Math.PI], ...pair('lampTapers', 0.19)],
  stair: [['stairRose', 0], ...pair('stairPipes', 0.26), ...pair('stairLancet', 0.455), ...pair('stairButtress', 0.64)],
  precentor: [['stairPipes', 0, 1.15], ...pair('stairBeat', 0.147, 1.2), ...pair('stairLancet', 0.34), ...pair('stairLancet', 0.522)],
  clapper: [['stairBell', 0, 1.37], ...pair('stairSpire', 0.18), ...pair('stairButtress', 0.31), ...pair('stairPipes', 0.51)],
  soloist: [['stairFrames', 0, 1.27], ...pair('stairLancet', 0.238), ...pair('stairLancet', 0.42), ...pair('stairLancet', 0.602)],
  rest: [['stairLancet', 0], ['stairPendulum', 0, 1, 0, 4.69], ...pair('stairPipes', 0.186, 1.17), ...pair('stairPipes', 0.34, 0.85), ...pair('stairLancet', 0.52)],
  choir: [['stairVoices', 0, 1.08], ...pair('stairPipes', 0.258, 1.16), ...pair('stairPipes', 0.4, 0.87), ...pair('stairPipes', 0.51, 0.68)],
};

const flanks = {
  lamps: [...pair('lampArcade', 0.796), ['lampSconce', -0.903, 1, Math.PI], ['lampSconce', 0.903], ...pair('lampVotive', 1.02), ['lampBank', -1.19]],
  stair: [...pair('stairSpire', 0.763, 1.2), ...pair('stairPipes', 0.88, 0.8), ...pair('stairLancet', 1.06), ['stairSpire', -1.26]],
};

export function nightCourt(realm, id, radius, roads) {
  const row = (items, distance, height) => items.flatMap(([kind, a, scale = 1, turn = 0, up = 0]) => {
    const x = Math.sin(a) * distance, z = -Math.cos(a) * distance;
    if (x > 0 && Math.abs(z - 1.1) < 4.8) return [];
    if (roads.some(([dx, dz]) => dx * x + dz * z > 0 && Math.abs(dx * z - dz * x) < 6.5)) return [];
    return [{ kind, x, y: height + up, z, yaw: -a + turn, scale }];
  });
  return {
    realm, id, radius,
    anchors: row(front[id], radius + 1.14, 0.034),
    gallery: row([...high[id], ...flanks[realm]], 21.85, 1.44),
  };
}

// What stands in the cloud beside the walk. Counted back from the court, one
// hall has a tall arcade on either hand and the next a shrine, with open sky
// between. Along the edge, across it and up, in metres. The arm has its root,
// the corona it carries and the height of both.
const BESIDE = {
  lampRuin: { out: 1.95, along: 4.5, from: -4.9, to: 13.9, near: .55, far: 3.35, top: 17.5, clear: 5, arm: [2.7, -4.05, -8.25, 11.2] },
  lampNiche: { out: 1.75, along: -4, from: -7, to: -1, near: -.3, far: 3.7, top: 18.6, clear: 2, arm: [2.9, -5.85, -10.05, 11.6] },
};
const FURTHEST = 9;
// Nothing above the camera can come between it and the floor.
const CAMERA = 12.4;

// The camera looks north and down, about 1.26 m for every metre along. A wall
// hides whatever stands behind it, so no floor may lie in that strip.
function hidesFloor(lay, m, at, edge) {
  for (let v = m.from; v <= m.to; v += 1.35) for (let u = m.near; u <= m.far; u += 1) {
    const q = at(edge + u, v);
    for (let k = 0; k < (Math.min(m.top, CAMERA) - 1) / 1.26; k += 1) {
      if (floorAt(lay.P, q.x, q.z - k, -.2) >= 0 || onCrossing(lay, q.x, q.z - k, -.2)) return true;
    }
  }
  return false;
}

export function skylinePlan(lay) {
  const { P } = lay, out = [];
  const halls = P.filter(p => !p.boss && p.kind !== 'vault' && p.kind !== 'dock').reverse();
  for (const [i, p] of halls.entries()) {
    const kinds = halls.length === 1 ? ['lampRuin', 'lampNiche'] : [i % 2 ? 'lampNiche' : 'lampRuin'];
    const a = p.axis ?? 0, s = Math.sin(a), c = Math.cos(a);
    const reach = (x, z) => p.hull
      ? Math.max(...p.hull.flatMap(w => [w.lo, w.hi].map(t => x * (w.nx * w.d + w.nz * t) + z * (w.nz * w.d - w.nx * t))))
      : p.r;
    if (reach(-s, c) < 10) continue;
    for (const side of [-1, 1]) {
      const rim = reach(side * c, side * s);
      const at = (x, z) => ({ x: p.x + side * x * c - z * s, z: p.z + side * x * s + z * c });
      const free = (q, r) => P.every(o => o === p || Math.hypot(o.x - q.x, o.z - q.z) > (o.bound ?? o.r) * .82 + r);
      for (const kind of kinds) {
        const m = BESIDE[kind];
        // Beside a wider terrace it stands further off.
        let edge = rim;
        while (edge <= rim + FURTHEST && hidesFloor(lay, m, at, edge)) edge += .75;
        const q = at(edge + m.out, m.along);
        if (edge > rim + FURTHEST || !free(q, m.clear)) continue;
        const [u, root, end, top] = m.arm, hang = at(edge + u, end);
        const corona = { from: end - 2.5, to: end + 2.5, near: u - 2.5, far: u + 2.5, top };
        const arm = free(hang, 2.4) && !hidesFloor(lay, corona, at, edge) ? { root: at(edge + u, root), hang, top } : null;
        out.push({ kind, ...q, face: -a - side * Math.PI / 2, side, p, edge, at, arm });
      }
    }
  }
  return out;
}
