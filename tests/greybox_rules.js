// What every grey level has to hold to. The levels of a realm are in a test file of their own, so that the realms are checked side by side
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { decode } from '../js/editor/storage.js';
import { clearance, height, onPath, walkable } from '../js/editor/floor.js';
import { contains } from '../js/editor/geometry.js';
import { clashes, stage } from '../greybox/kit.js';
import { fits } from '../greybox/fit.js';

export function hold(level) {
  const doc = decode(JSON.parse(readFileSync(new URL('../' + level.plan, import.meta.url), 'utf8'))), before = JSON.stringify(doc), built = stage(doc, level);
  const { floor, plan } = built;
  test(level.title + ': the saved plan stays as it was, and no room loses much more than a fifth of its floor', () => {
    assert.equal(JSON.stringify(doc), before);
    for (const id of Object.keys(level.shrink)) { if (level.asked?.includes(id)) continue; // James asked for this one to be smaller still
       const a = doc.items.find((i) => i.id === id), b = plan.items.find((i) => i.id === id); assert.ok(b.w * b.h > 0.79 * a.w * a.h, id); }
  });
  test(level.title + ': every fight keeps the clear floor its plan asks for', () => {
    for (const r of floor.rooms) assert.ok(clearance(floor, r) >= r.item.clear, `${r.item.id}: ${clearance(floor, r)} of ${r.item.clear}`);
  });
  test(level.title + ': the start leads to every room, chest, enemy and way out', () => {
    const from = plan.items.find((i) => i.type === 'start'), got = new Set(), next = [[Math.round(from.x), Math.round(from.y)]];
    while (next.length) { const [i, j] = next.pop(), k = i + ',' + j; if (got.has(k) || !walkable(floor, { x: i, y: j })) continue; got.add(k); next.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); }
    const near = (p) => [...got].some((k) => { const [i, j] = k.split(',').map(Number); return Math.hypot(i - p.x, j - p.y) < 2.5; });
    // Where a planned mass stands on the middle of a room, the whole floor round it has to be in reach instead
    const round = (c) => { if (walkable(floor, c.center)) return false; let n = 0, m = 0; for (let x = Math.ceil(c.item.x - c.item.w / 2); x < c.item.x + c.item.w / 2; x++) for (let y = Math.ceil(c.item.y - c.item.h / 2); y < c.item.y + c.item.h / 2; y++) if (contains(c.poly, { x, y }) && walkable(floor, { x, y })) { n++; if (got.has(x + ',' + y)) m++; } return n > 100 && m > n * 0.97; };
    for (const i of plan.items) if (['room', 'treasure', 'enemy', 'boss', 'exit'].includes(i.type)) assert.ok(near(i.type === 'room' ? floor.shapes.get(i.id).center : i) || (i.type === 'room' && round(floor.shapes.get(i.id))), i.id);
  });
  test(level.title + ': every mass has a place and a size', () => {
    for (const b of [built.ground, built.flats, ...built.rims]) assert.ok(b.positions.every(Number.isFinite));
    for (const p of built.pieces) assert.ok(p.batch.positions.every(Number.isFinite), p.what);
  });
  test(level.title + ': nothing floats, hangs from nothing or narrows a way (docs/BUILDING_LEVELS.md)', () => {
    assert.deepEqual(fits(built).map((f) => `${f.rule}: ${f.what} at ${f.at.join(', ')} ${f.more}`), []);
  });
  test(level.title + ': three things or more to look at every 15 m along the ways and in the rooms that are not kept open', () => {
    const stops = [...floor.rooms.filter((r) => !r.item.clear && !level.hold?.[r.item.id] && !r.item.id.includes('court')).map((r) => r.center), ...floor.roads.filter((r) => r.item.width >= 7).flatMap((r) => { const L = []; for (let s = r.entry + 7; s < r.leave - 4; s += 15) L.push(onPath(r, s)); return L; })];
    for (const s of stops) { const h = height(floor, s), n = built.pieces.filter((p) => !/footing|leg|under arch|corbel|^aisle|islet|roof|hall wall|crumbs/.test(p.what) && p.boxes.some(({ lo, hi }) => hi[0] > s.x - 12 && lo[0] < s.x + 12 && hi[2] > s.y - 9 && lo[2] < s.y + 6 && hi[1] > h - 0.5 && lo[1] < h + 3)).length; assert.ok(n >= 3, `${n} at ${Math.round(s.x)}, ${Math.round(s.y)}`); }
  });
  test(level.title + ': nobody walks through a grey mass', () => {
    assert.deepEqual(clashes(built, walkable).filter((c) => !c.startsWith('hidden door')), []); // hidden doors are drawn, but stand open
  });
}
