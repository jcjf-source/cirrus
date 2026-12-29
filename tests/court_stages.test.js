import test from 'node:test';
import assert from 'node:assert/strict';

// The textures want a canvas when they are first asked for. Theirs is blank.
const context = new Proxy({}, { get: (_, k) => (k === 'getImageData' || k === 'createImageData' ? (...q) => ({ data: new Uint8ClampedArray((q[2] ?? q[0]) * (q[3] ?? q[1]) * 4) }) : () => context), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => context, width: 1, height: 1 }), createElementNS: () => ({ addEventListener() {}, removeEventListener() {} }) };
const { REGIONS } = await import('../js/atlas.js');
const { PALETTES } = await import('../js/data.js');
const { practiceCrew } = await import('../js/practice.js');
const { fetchHall, hallLayout, hallVoyage, stagesFor } = await import('../js/painted_stages.js');
const { onFloor } = await import('../js/footprint.js');
const { boundary, outlines } = await import('../js/hall_edges.js');
const { W, HH } = await import('../js/hall_plan.js');

const DUELS = ['loan-office', 'long-swing', 'citadel', 'warrant', 'behind-the-veil'];
const { account } = practiceCrew('meridian');

test('the painted stages of the hours keep the places and links of the chart', () => {
  assert.deepEqual(stagesFor('hours').map((s) => s.node), REGIONS.hours.map((n) => n.id));
  for (const s of stagesFor('hours')) assert.equal(PALETTES['court-' + s.slug]?.style, 'court', s.slug);
});

for (const { slug } of stagesFor('hours')) test('the floor of ' + slug + ' can be walked from end to end', async () => {
  const v = hallVoyage(account, 'hours', slug);
  assert.equal(v.pal, 'court-' + slug);
  assert.ok(await fetchHall(v));
  const lay = hallLayout(v), { P, B, view } = lay;
  // one floor: whoever sets out from the start, half a metre at a time and never up more than two stairs, comes to every room
  const on = (x, z) => P.some((p) => onFloor(p, x, z, 0.5)) || B.some((b) => { const X = x - b.A[0], Z = z - b.A[1], t = X * b.d[0] + Z * b.d[1]; return t > 0 && t < b.L && Math.abs(X * b.d[1] - Z * b.d[0]) < b.w - 0.5; });
  const G = 0.5, key = (i, j) => i + ',' + j, first = P[lay.start ?? 0], at = [Math.round((first.x + (first.enter?.[0] ?? 0)) / G), Math.round((first.z + (first.enter?.[1] ?? 0)) / G)], seen = new Set([key(...at)]), todo = [at];
  while (todo.length) { const [i, j] = todo.pop(), y = lay.ground(i * G, j * G); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(i + u, j + v); if (seen.has(k) || !on((i + u) * G, (j + v) * G) || Math.abs(lay.ground((i + u) * G, (j + v) * G) - y) > 0.5) continue; seen.add(k); todo.push([i + u, j + v]); } }
  for (const p of P) assert.ok(seen.has(key(Math.round(p.x / G), Math.round(p.z / G))), 'nobody can walk to ' + p.stop);
  assert.doesNotThrow(() => boundary(outlines(lay)));
  // whoever comes to the painted room stands on its floor, and in the picture
  const p = P[view.room], [x, z] = p.enter ?? [0, 0]; assert.ok(onFloor(p, p.x + x, p.z + z, 0.5));
  const [px, py, far] = view.shot.see(p.x + x, lay.ground(p.x + x, p.z + z), p.z + z); assert.ok(px > 0 && px < W && py > 0 && py < HH && far > 0, [px, py, far].join());
  // no crossing is a leap: the ground never changes by more than a stair in a short step
  for (const b of B) { let was = null; for (let t = 0; t <= b.L; t += 0.05) { const y = lay.ground(b.A[0] + b.d[0] * t, b.A[1] + b.d[1] * t); if (was !== null) assert.ok(Math.abs(y - was) < 0.32, `${slug}: ${P[b.a].stop} to ${P[b.b].stop} at ${t.toFixed(1)} m`); was = y; } assert.ok(b.w >= 1.2, slug); }
  if (DUELS.includes(slug)) for (let i = 0; i < 48; i++) for (const r of [8, 16.4]) { const a = (i / 48) * Math.PI * 2, X = p.x + Math.sin(a) * r, Z = p.z + Math.cos(a) * r; assert.ok(onFloor(p, X, Z, 0)); assert.ok(Math.abs(lay.ground(X, Z) - lay.ground(p.x, p.z)) < 0.01, slug + ' is not level'); }
});
