import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import shelf from '../js/mesh/props_shelf.js';
import orchards from '../js/mesh/props_orchards.js';
import lamps from '../js/mesh/props_lamps.js';
import stair from '../js/mesh/props_stair.js';

const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const brief = read('../concept-art/realms/lamps-and-choir/models.csv').trim().split('\n').slice(1).map((l) => l.split(',')).map(([batch, realm, id, , w, h, d]) => ({ batch, realm, id, size: [+w, +h, +d] }));
const packs = { lamps, stair }, notes = { lamps: JSON.parse(read('../tools/propsockets_lamps.json')), stair: JSON.parse(read('../tools/propsockets_stair.json')) };
// what turns or slides by itself, and round which axis: from the brief
const MOVING = {
  lampAlcove: 'lid', lampWheel: 'wheel', stairPendulum: 'arm', lampSpindle: 'spool', lampPress: 'stamp', lampHood: 'hood', lampProjector: 'head', lampFurnace: 'grille',
  stairBeat: 'needle', stairBell: 'bell', stairMirror: 'pane', stairDrum: 'drum', stairKeys: 'key',
};
const EDGE = ['lampApron', 'lampBridge', 'lampCascade', 'lampWeep', 'stairApron', 'stairBridge', 'stairBalcony', 'stairFlowers'], TOP = ['lampChandelier', 'lampBowl', 'stairPendulum'];
const bounds = (parts) => { const lo = [9, 9, 9].map((v) => v * 11), hi = lo.map((v) => -v); for (const o of Object.values(parts)) for (let k = 0; k < 3; k++) { const at = o.at?.[k] ?? 0; lo[k] = Math.min(lo[k], o.lo[k] + at); hi[k] = Math.max(hi[k], o.hi[k] + at); } return { lo, hi }; };

test('all four scenery packs share one set of names, and the new two hold what the brief lists', () => {
  const all = [shelf, orchards, lamps, stair].flatMap((p) => Object.keys(p));
  assert.equal(new Set(all).size, all.length);
  for (const realm of ['lamps', 'stair']) for (const id of Object.keys(packs[realm])) assert.ok(brief.some((b) => b.id === id && b.realm === realm), id);
});

for (const { realm, id, size } of brief.filter((b) => packs[b.realm][b.id])) test(id + ' is the size it was asked to be, stands where it should, and is sound', () => {
  const parts = packs[realm][id], note = notes[realm][id], { lo, hi } = bounds(parts);
  size.forEach((v, k) => assert.ok(Math.abs(hi[k] - lo[k] - v) <= Math.max(0.09, v * 0.09), `${'xyz'[k]}: ${(hi[k] - lo[k]).toFixed(2)} for ${v}`));
  if (EDGE.includes(id)) assert.ok(note.origin === 'edge' && hi[1] <= 0.02 && lo[1] < -0.3, 'hangs from its edge');
  else if (TOP.includes(id)) assert.ok(note.origin === 'top' && hi[1] <= 0.05, 'hangs from its top');
  else assert.ok(note.origin === 'base' && Math.abs(lo[1]) < 0.03, 'stands on the ground');
  assert.deepEqual(Object.keys(parts).filter((p) => parts[p].at), MOVING[id] ? [MOVING[id]] : []);
  if (MOVING[id]) { const m = note.moving[MOVING[id]]; assert.equal(m.axis.length, 3); assert.equal(m.range.length, 2); m.at.forEach((v, k) => assert.ok(Math.abs(v - parts[MOVING[id]].at[k]) < 0.002)); }
  for (const s of note.sockets ?? []) { const o = parts[s.part]; assert.ok(o, s.part); s.at.forEach((v, k) => assert.ok(v >= o.lo[k] - 0.35 && v <= o.hi[k] + 0.35, 'a socket out in the air')); }
  for (const [part, o] of Object.entries(parts)) {
    const n = Buffer.from(o.p, 'base64').length / 6, i = Buffer.from(o.i, 'base64'), t = Buffer.from(o.t, 'base64'), N = Buffer.from(o.n, 'base64');
    assert.ok(Number.isInteger(n) && n > 0 && n < 65536, part);
    assert.ok([...o.lo, ...o.hi].every(Number.isFinite), part);
    assert.equal(t.length, n * 4); assert.equal(N.length, n * 3); assert.equal(Buffer.from(o.c, 'base64').length, n * 3);
    assert.equal(i.length % 6, 0);
    for (let q = 0; q < i.length; q += 2) assert.ok(i.readUInt16LE(q) < n, part);
    let short = 0; for (let q = 0; q < N.length; q += 3) if (Math.hypot(N.readInt8(q), N.readInt8(q + 1), N.readInt8(q + 2)) < 100) short++;
    assert.equal(short, 0, part + ' has corners that face nowhere');
  }
});

test('lengths that repeat meet at their ends', () => {
  for (const [realm, id, half] of [['lamps', 'lampRail', 1], ['stair', 'stairRail', 1], ['lamps', 'lampApron', 1], ['lamps', 'lampDrift', 1], ['stair', 'stairApron', 1], ['lamps', 'lampArcade', 2], ['stair', 'stairLancet', 2], ['lamps', 'lampBridge', 2], ['stair', 'stairBridge', 2]]) {
    if (!packs[realm][id]) continue;
    const { lo, hi } = bounds(packs[realm][id]);
    assert.ok(Math.abs(hi[0] - half) < 0.02 && Math.abs(lo[0] + half) < 0.02, `${id} ${lo[0]} ${hi[0]}`);
  }
});

for (const realm of ['lamps', 'stair']) test(realm + ' has its own painting, and every corner lies inside a piece of it', () => {
  const sheet = readFileSync(new URL(`../art/prop/${realm}.webp`, import.meta.url)), { size: [W, H], box } = JSON.parse(read('../tools/propmaps.json'))[realm], B = Object.values(box);
  assert.equal(sheet.toString('ascii', 8, 12), 'WEBP');
  for (const [id, parts] of Object.entries(packs[realm])) for (const o of Object.values(parts)) { const t = Buffer.from(o.t, 'base64'); for (let i = 0; i < t.length; i += 4) { const x = (t.readUInt16LE(i) / 65535) * W, y = (t.readUInt16LE(i + 2) / 65535) * H; assert.ok(B.some(([l, u, w, h]) => x >= l - 0.1 && x <= l + w + 0.1 && y >= u - 0.1 && y <= u + h + 0.1), id); }
    const I = Buffer.from(o.i, 'base64'), at = (k) => B.findIndex(([l, u, w, h]) => { const x = (t.readUInt16LE(k * 4) / 65535) * W, y = (t.readUInt16LE(k * 4 + 2) / 65535) * H; return x >= l - 0.1 && x <= l + w + 0.1 && y >= u - 0.1 && y <= u + h + 0.1; });
    for (let k = 0; k < I.length; k += 6) assert.ok(at(I.readUInt16LE(k)) === at(I.readUInt16LE(k + 2)) && at(I.readUInt16LE(k)) === at(I.readUInt16LE(k + 4)), id + ' is stretched between two pieces'); }
});
