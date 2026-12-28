// A threshold, an apron at the foot of the steps, and a silhouette above the
// galleries. The moving pieces face the fight. Angles run east from the back.
// [model, angle, scale, turn relative to the centre, height above its support]
const pair = (name, angle, scale = 1, turn = 0) =>
  [[name, -angle, scale, turn], [name, angle, scale, -turn]];

const front = {
  lamps: [...pair('lampBank', 0.28), ...pair('lampLantern', 0.52), ...pair('lampVat', 0.85, 0.92)],
  wick: [['lampSpindle', -0.30, 1.12], ['lampTapers', -0.14], ['lampBank', 0.12], ['lampTapers', 0.25], ...pair('lampLantern', 0.66)],
  bailiff: [...pair('lampCasting', 0.21, 1, 0.12), ...pair('lampVat', 0.39), ...pair('lampMoulds', 0.81)],
  snuffer: [...pair('lampCradle', 0.13), ...pair('lampCradle', 0.31, 1.2), ...pair('lampCradle', 0.51), ...pair('lampRemains', 0.79)],
  uncounted: [['lampProjector', -0.21, 1.08, 0.55], ['lampLantern', 0.31], ...pair('lampBank', 0.67), ...pair('lampCradle', 0.92)],
  lamp: [...pair('lampBank', 0.12), ...pair('lampFurnace', 0.34), ...pair('lampBank', 0.56), ...pair('lampCradle', 0.82, 1.25)],
  stair: [...pair('stairWreck', 0.37), ...pair('stairPew', 0.68, 1, 0.15), ...pair('stairCenser', 1.02)],
  precentor: [['stairLectern', 0, 1.04], ...pair('stairFolio', 0.13, 1, 0.4), ...pair('stairPew', 0.33), ...pair('stairPew', 0.47)],
  clapper: [['stairTongue', 0.08, 1.2], ['stairWreck', -0.17], ...pair('stairCenser', 0.4), ...pair('stairTools', 0.66)],
  soloist: [...pair('stairMirror', 0.26, 1, 0.27), ...pair('stairShard', 0.42, 1, 0.48), ['stairTools', -0.08], ['stairFolio', 0.12]],
  rest: [['stairDrum', -0.15], ['stairKeys', 0.12, 1.17], ...pair('stairBellows', 0.39), ...pair('stairFolio', 0.66, 1, 0.1)],
  choir: [...pair('stairThrones', 0.39), ...pair('stairCenser', 0.21), ...pair('stairWreck', 0.78), ...pair('stairShard', 1)],
};

const high = {
  lamps: [['lampShrine', 0], ...pair('lampArcade', 0.255), ...pair('lampArcade', 0.438), ...pair('lampAlcove', 0.65)],
  wick: [['lampBraids', 0.075, 1.26], ['lampWheel', -0.16], ...pair('lampArcade', 0.33), ...pair('lampArcade', 0.512)],
  bailiff: [['lampPress', 0, 1.27], ...pair('lampPier', 0.15), ...pair('lampArcade', 0.29), ...pair('lampAlcove', 0.5)],
  snuffer: [['lampHood', 0, 1.28], ...pair('lampAlcove', 0.2), ...pair('lampAlcove', 0.32), ...pair('lampArcade', 0.52)],
  uncounted: [['lampScreen', 0.095, 1.37], ...pair('lampArcade', 0.345), ...pair('lampArcade', 0.528), ['lampLadder', -0.16]],
  lamp: [['lampHalo', 0, 1.04], ...pair('lampArcade', 0.26), ...pair('lampArcade', 0.443), ...pair('lampArcade', 0.626)],
  stair: [['stairRose', 0], ...pair('stairPipes', 0.26), ...pair('stairLancet', 0.455), ...pair('stairButtress', 0.64)],
  precentor: [['stairPipes', 0, 1.15], ...pair('stairBeat', 0.147, 1.2), ...pair('stairLancet', 0.34), ...pair('stairLancet', 0.522)],
  clapper: [['stairBell', 0, 1.37], ...pair('stairSpire', 0.18), ...pair('stairButtress', 0.31), ...pair('stairPipes', 0.51)],
  soloist: [['stairFrames', 0, 1.27], ...pair('stairLancet', 0.238), ...pair('stairLancet', 0.42), ...pair('stairLancet', 0.602)],
  rest: [['stairLancet', 0], ['stairPendulum', 0, 1, 0, 4.69], ...pair('stairPipes', 0.186, 1.17), ...pair('stairPipes', 0.34, 0.85), ...pair('stairLancet', 0.52)],
  choir: [['stairVoices', 0, 1.08], ...pair('stairPipes', 0.258, 1.16), ...pair('stairPipes', 0.4, 0.87), ...pair('stairPipes', 0.51, 0.68)],
};

const flanks = {
  lamps: [...pair('lampPier', 0.743, 1.16), ...pair('lampBank', 0.84), ...pair('lampArcade', 0.995), ['lampBank', -1.17]],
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
