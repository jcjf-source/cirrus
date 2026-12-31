// Where the floors of Admissions and The Stacks are open. The grey model blocks the wells (../arrival.js), the finished one sinks them into the
// floor, and both read the same list: [x, z, turn, width, depth], over the frame. rails: with a balustrade round it.
const E = Math.PI / 2;
export const WELLS = {
  'ledger-well': [[-138.65, -19.5, 0, 6.47, 4.71], [-139.2, 20.1, 0, 6.47, 4.71], [-85.4, -12, 0, 6.47, 4.71], [-84.7, 10, 0, 6.47, 4.71], [-126.9, 6.4, 0, 4.4, 3.4]],
  'pigeon-north': [[-39.9, -103.6, 0, 4.4, 3.4], [-43.4, -87.7, 0, 4.4, 3.4]],
  'stamp-south': [[-45, 92.4, 0, 5, 4], [5.5, 105, E, 5, 4]],
  'corner-letter-a': [[64, 18.4, 0, 8, 4.36]],
  'admissions-court': [[146.2, -24.8, 0, 5.2, 4], [169.8, -24.4, 0, 5.2, 4]],
  'upper-catwalk-hall': [[-52.1, -34, E, 5, 4], [-51.4, -12, E, 5, 4]],
  'stacks-crossing': [[14.6, -163.2, 0, 5.4, 4.4, 'rails'], [-14.6, -163.2, 0, 5.4, 4.4, 'rails'], [0, -112.6, 0, 8, 4]],
};
// Boards that rotted and were never made good: [x, z, which way they run, how long, how many boards, seed]. Only seen, never felt: they are narrow
// and lie away from the ways people take
export const GAPS = {
  'ledger-well': [[-126.4, -7.2, 'x', 3.4, 3, 1], [-125.4, 15.9, 'x', 3.2, 3, 2], [-99.3, -6.6, 'x', 3, 2, 3]],
  'pigeon-north': [[-28.5, -105.3, 'z', 3, 3, 4], [-7.5, -99.3, 'x', 3.6, 3, 5], [-7.8, -86.4, 'z', 2.8, 2, 6]],
  'admissions-court': [[141.6, 14.7, 'z', 3.2, 3, 7], [166.2, 14.4, 'z', 3.4, 3, 8], [174, -11.4, 'x', 3, 2, 9]],
  'stacks-crossing': [[-11.7, -149.4, 'x', 3.6, 3, 10], [12.3, -125.4, 'x', 3.2, 3, 11], [12.6, -145.2, 'x', 3, 2, 12]],
};
export const FRAME = 0.46; // how wide the timbers are that a well is framed with
export const BOARD = 0.3; // one board of the picture in pictures.js, laid on the world
export const SINK = 1.15; // how far down the ink stands in them
// the middle of a gap, moved so that its long edges fall between two boards
export const settled = ([x, z, way, l, n]) => { const o = (n % 2) / 2, on = (v) => (Math.round(v / BOARD - o) + o) * BOARD; return way === 'x' ? [x, on(z)] : [on(x), z]; };
const both = [...new Set([...Object.keys(WELLS), ...Object.keys(GAPS)])];
export const openings = Object.fromEntries(both.map((id) => [id, [
  ...(WELLS[id] ?? []).map(([x, z, a, w, d]) => ({ p: [x, z], w: w - 2 * FRAME, d: d - 2 * FRAME, a, depth: SINK, rim: 0 })),
  ...(GAPS[id] ?? []).map((g) => { const [x, z] = settled(g), n = g[4] * BOARD; return { p: [x, z], w: g[2] === 'x' ? g[3] : n, d: g[2] === 'x' ? n : g[3], a: 0, depth: SINK, rim: 0 }; }),
]]));
