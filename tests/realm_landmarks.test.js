import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url), read = (f) => readFileSync(new URL(f, root), 'utf8');
// bundle, prop, what moves by itself, about how big: width, height, depth
const PROPS = [
  ['sea', 'seaProw', [], [7.3, 6.7, 8.3]],
  ['sea', 'seaBuoy', ['bell'], [4.6, 6, 3.9]],
  ['sea', 'seaPearl', ['lid'], [5.6, 3.5, 4.3]],
  ['hours', 'hoursClock', ['pendulum', 'hour', 'minute'], [3.7, 8.8, 3.1]],
  ['hours', 'hoursGlass', [], [4, 7, 5.3]],
  ['hours', 'hoursGnomon', ['wheel'], [6.4, 4.3, 5.4]],
  ['archive', 'archivePress', ['platen', 'wheel', 'pinion'], [5.4, 6.6, 5.1]],
  ['ivory', 'ivoryKnight', [], [3.5, 3.7, 3.9]],
  ['foundry', 'foundryCrucible', ['crucible', 'melt'], [6.5, 3.5, 3.6]],
  ['winter', 'winterReliquary', ['ember'], [4.4, 5.2, 3.9]],
  ['garden', 'gardenTwinSun', ['sun', 'moon'], [4, 4.1, 3.6]],
  ['unsetting', 'unsettingRing', ['inner'], [8.5, 8.5, 3]],
];
const maps = JSON.parse(read('tools/propmaps.json')), bytes = (s) => Buffer.from(s, 'base64');

test('the landmark names are not taken by any other scenery bundle', async () => {
  const names = [];
  for (const f of readdirSync(new URL('js/mesh/', root)).filter((f) => /^props_\w+\.js$/.test(f))) names.push(...Object.keys((await import(`../js/mesh/${f}`)).default));
  assert.equal(new Set(names).size, names.length);
  for (const [, name] of PROPS) assert.ok(names.includes(name), name);
});

for (const [realm, name, moving, size] of PROPS) test(`${name} stands on the ground in the bundle of its realm, and is sound`, async () => {
  const pack = (await import(`../js/mesh/props_${realm}.js`)).default, note = JSON.parse(read(`tools/propsockets_${realm}.json`))[name], parts = pack[name];
  assert.deepEqual(Object.keys(pack), PROPS.filter((p) => p[0] === realm).map((p) => p[1]));
  assert.deepEqual(Object.keys(parts).filter((p) => parts[p].at), moving);
  assert.equal(note.origin, 'base'); assert.ok(note.lo[1] <= 0.001 && note.lo[1] > (name === 'seaProw' ? -0.5 : -0.2), 'its foot is at ' + note.lo[1]);
  size.forEach((v, k) => assert.ok(Math.abs(note.size[k] - v) < 0.15, `${'xyz'[k]}: ${note.size[k]} for ${v}`));
  for (const p of moving) { const m = note.moving[p]; assert.equal(m.axis.length, 3); assert.equal(m.range.length, 2); m.at.forEach((v, k) => assert.ok(Math.abs(v - parts[p].at[k]) < 0.002)); }
  for (const q of note.sockets) { const o = parts[q.part]; assert.ok(o, q.part); q.at.forEach((v, k) => assert.ok(v >= o.lo[k] - 0.5 && v <= o.hi[k] + 0.5, `${q.kind} is out in the air`)); }
  const { size: [W, H], box } = maps[realm], B = Object.values(box), sheet = readFileSync(new URL(`art/prop/${realm}.webp`, root)); assert.equal(sheet.toString('ascii', 8, 12), 'WEBP');
  let tris = 0;
  for (const [part, o] of Object.entries(parts)) {
    const n = bytes(o.p).length / 6, i = bytes(o.i), t = bytes(o.t), N = bytes(o.n); tris += i.length / 6;
    assert.ok(Number.isInteger(n) && n > 0 && n < 65536, part); assert.ok([...o.lo, ...o.hi].every(Number.isFinite), part);
    assert.equal(t.length, n * 4); assert.equal(N.length, n * 3); assert.equal(bytes(o.c).length, n * 3); assert.equal(i.length % 6, 0);
    for (let q = 0; q < N.length; q += 3) assert.ok(Math.hypot(N.readInt8(q), N.readInt8(q + 1), N.readInt8(q + 2)) >= 100, part + ' has a corner that faces nowhere');
    const at = Array.from({ length: n }, (_, k) => { const x = (t.readUInt16LE(k * 4) / 65535) * W, y = (t.readUInt16LE(k * 4 + 2) / 65535) * H; return B.findIndex(([l, u, w, h]) => x >= l - 0.1 && x <= l + w + 0.1 && y >= u - 0.1 && y <= u + h + 0.1); });
    assert.ok(at.every((k) => k >= 0), part + ' is painted from outside the sheet');
    for (let k = 0; k < i.length; k += 6) { const [a, b, c] = [0, 2, 4].map((q) => i.readUInt16LE(k + q)); assert.ok(a < n && b < n && c < n, part); assert.ok(at[a] === at[b] && at[b] === at[c], part + ' is stretched between two pieces'); }
  }
  assert.equal(tris, note.tris); assert.ok(tris < 26000, tris + ' triangles');
});
