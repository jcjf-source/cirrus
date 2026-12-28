// Mock-ups for tools/props-review.mjs, laid out as the game lays its courts: the floor 16.5 m round, the walk behind it 1.44 m up at 21.85 m, the front open.
const { sin, cos, PI } = Math, WALK = 21.85, UP = 1.44;
const back = (name, a, more = {}) => ({ name, x: WALK * sin(a), z: -WALK * cos(a), y: UP, yaw: -a, ...more });
// a run of two-metre pieces round part of the edge; the front pieces look outwards
const run = (name, r, y, a0, a1, out = false) => { const n = Math.floor(((a1 - a0) * r) / 2), s = 2 / r, m = (a0 + a1) / 2; return Array.from({ length: n }, (_, i) => { const a = m + (i - (n - 1) / 2) * s; return { name, x: r * sin(a), z: -r * cos(a), y, yaw: -a + (out ? PI : 0) }; }); };
const floor = (k) => ({ url: `/concept-art/realms/lamps-and-choir/floors/${k}.jpg`, metres: 6 });
const view = { look: [0, 0.6, -7], dist: 25, pitch: 0.6, fov: 43 }, tall = { look: [0, 0.6, -5.5], dist: 30, pitch: 0.63, fov: 48 };
const front = { look: [0, -0.5, 14.5], dist: 13, pitch: 0.55, fov: 43 };
export const SCENES = {
  'lamps-a': { realm: 'lamps', lit: true, walk: true, plain: false, back: 0x1a1a22, floor: floor('lamps'), view, tall, char: [{ x: 0, z: -4 }],
    items: [back('lampShrine', 0), ...[0.37, 0.555, 0.74, -0.37, -0.555, -0.74].map((a) => back('lampArcade', a)), back('lampBank', 0.235), back('lampBank', -0.235), back('lampBank', 0.93), back('lampBank', -0.93), ...run('lampRail', 19.2, UP * 0.67, 0.22, 1.1), ...run('lampRail', 19.2, UP * 0.67, -1.1, -0.22), ...run('lampApron', 17.35, 0.48, -1.2, 1.2), { name: 'lampChandelier', x: -6.6, y: 7.2, z: -17.2 }] },
  'stair-a': { realm: 'stair', walk: true, plain: false, back: 0x232236, floor: floor('stair'), view, tall, char: [{ x: 0, z: -4 }],
    items: [back('stairRose', 0), back('stairPipes', -0.26), back('stairPipes', 0.27), ...[0.43, 0.615, 0.8, -0.43, -0.615, -0.8].map((a) => back('stairLancet', a)), ...run('stairRail', 19.2, UP * 0.67, 0.2, 1.1), ...run('stairRail', 19.2, UP * 0.67, -1.1, -0.2), ...run('stairApron', 17.35, 0.48, -1.2, 1.2), { name: 'stairWreck', x: -11.6, z: -10.6, yaw: 0.7 }, { name: 'stairWreck', x: 13.2, z: -8.2, yaw: 2.4 }] },
  // the same edge from outside, where it meets the ground
  'lamps-edge': { realm: 'lamps', lit: true, plain: false, back: 0x1a1a22, floor: floor('lamps'), view: front, char: [{ x: 0, z: 10 }], items: [...run('lampApron', 16.45, 0, PI - 0.6, PI + 0.6, true), ...run('lampRail', 16.1, 0, PI - 0.6, PI - 0.12, true), ...run('lampRail', 16.1, 0, PI + 0.12, PI + 0.6, true), { name: 'lampBank', x: 4, z: 13.4 }] },
  'stair-edge': { realm: 'stair', plain: false, back: 0x232236, floor: floor('stair'), view: front, char: [{ x: 0, z: 10 }], items: [...run('stairApron', 16.45, 0, PI - 0.6, PI + 0.6, true), ...run('stairRail', 16.1, 0, PI - 0.6, PI - 0.12, true), ...run('stairRail', 16.1, 0, PI + 0.12, PI + 0.6, true), { name: 'stairWreck', x: 4, z: 13.2, yaw: 0.4 }] },
};
