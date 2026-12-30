import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { decode } from '../js/editor/storage.js';
import { clearance, walkable } from '../js/editor/floor.js';
import { clashes, stage } from '../greybox/kit.js';
import vigil from '../greybox/vigil.js';
import spindle from '../greybox/spindle.js';
import processional from '../greybox/processional.js';

for (const level of [vigil, spindle, processional]) {
  const doc = decode(JSON.parse(readFileSync(new URL('../' + level.plan, import.meta.url), 'utf8'))), before = JSON.stringify(doc), built = stage(doc, level);
  const { floor, plan } = built;
  test(level.title + ': the saved plan stays as it was, and no room loses much more than a fifth of its floor', () => {
    assert.equal(JSON.stringify(doc), before);
    for (const id of Object.keys(level.shrink)) { const a = doc.items.find((i) => i.id === id), b = plan.items.find((i) => i.id === id); assert.ok(b.w * b.h > 0.79 * a.w * a.h, id); }
  });
  test(level.title + ': every fight keeps the clear floor its plan asks for', () => {
    for (const r of floor.rooms) assert.ok(clearance(floor, r) >= r.item.clear, `${r.item.id}: ${clearance(floor, r)} of ${r.item.clear}`);
  });
  test(level.title + ': the start leads to every room, chest, enemy and way out', () => {
    const from = plan.items.find((i) => i.type === 'start'), got = new Set(), next = [[Math.round(from.x), Math.round(from.y)]];
    while (next.length) { const [i, j] = next.pop(), k = i + ',' + j; if (got.has(k) || !walkable(floor, { x: i, y: j })) continue; got.add(k); next.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); }
    const near = (p) => [...got].some((k) => { const [i, j] = k.split(',').map(Number); return Math.hypot(i - p.x, j - p.y) < 2.5; });
    for (const i of plan.items) if (['room', 'treasure', 'enemy', 'boss', 'exit'].includes(i.type)) assert.ok(near(i.type === 'room' ? floor.shapes.get(i.id).center : i), i.id);
  });
  test(level.title + ': every mass has a place and a size', () => {
    for (const b of [built.ground, built.flats, ...built.rims]) assert.ok(b.positions.every(Number.isFinite));
    for (const p of built.pieces) assert.ok(p.batch.positions.every(Number.isFinite), p.what);
  });
  test(level.title + ': nobody walks through a grey mass', () => {
    assert.deepEqual(clashes(built, walkable).filter((c) => !c.startsWith('hidden door')), []); // hidden doors are drawn, but stand open
  });
}
