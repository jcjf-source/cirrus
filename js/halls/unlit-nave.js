// most of its candles are out. Two rows of small ones lead to the tower
import { TAU, box } from '../gfx.js';
import { STEP, SIDES, H, porch } from '../hall_mason.js';

export function plan(o) {
  o.rect('The dark porch', 0, 0, 13.4, 9, 1.5);
  o.rect('The unlit nave', 0, -36, 33.5, 60.3, 0, { boss: true, enter: [0, 11] });
  o.path(0, 1, 2.9);
  o.view = { pitch: 0.25, radius: 18, yaw: 0.42 }; // turned to the screen, as it is painted
}

export function build(c) {
  const p = c.P[1];
  c.ground((e, q, way) => {
    if (porch(c, e, q)) return;
    if (way === 'south') return c.rail(e, { wax: 0.25 });
    if (way === 'north') return c.raised(e, null, { k: 1.4, deep: 6 });
    c.wall(e, way === 'west' ? ['hallTall', 'hallBay', 'hallTall', 'hallBay', null, null, null, 'hallTall', 'hallRuin'] : ['hallRuin', 'hallTall', 'hallTall', 'hallLow', 'hallBay'], { ribs: (i) => i % 2 === 0, wax: 0.45, arms: (i) => i === 3 || (i === 6 && way === 'east') });
  });
  // the bronze screen in the left wall, its door lit from behind
  const west = p.x - 16.75 - 1.1, bay = (e) => p.z + 30.15 - (e + 0.5) * 6.7;
  for (const e of [4, 6]) for (const s of SIDES) c.put('hallScreen', west, bay(e) + s * 1.66, H, 0.81);
  c.add(c.glow.pane(west - 1.5, 0, bay(5), 23, 9.5)); c.w.halos.push([west - 0.6, 3, bay(5), 14, 0xffa850]); c.w.lamps.push([west + 1.8, 3.6, bay(5), 2.6, 0, 0xffb060]);
  for (const e of [5]) { const z = p.z + 30.15 - (e + 0.5) * 6.7; c.put('hallGate', west, z, H, 0.86); c.w.lamps.push([west + 1.4, 2.4, z, 1.2, 0, 0xffa94e]); c.w.halos.push([west - 0.5, 2.6, z, 5, 0xffa040]); }
  for (let i = 0; i < 7; i++) for (const s of SIDES) { const x = p.x + s * 9.6, z = p.z + 22 - i * 7.6; if (s > 0 && i % 3 === 1) { c.put('hallStub', x, z, 0.1, 0.85, -5.6); c.heap(x - 1.6, z + 0.5); c.solid(x, z, 1); continue; } c.put(s < 0 && i % 4 === 2 ? 'hallStub' : 'hallPier', x, z, 0, 0.85); c.solid(x, z, 1.0, 12); if (i % 2 === 0) c.heap(x - s * 1.5, z + 0.6); }
  for (let i = 0; i < 17; i++) for (const s of SIDES) if (c.R() < 0.9) c.put('hallHeap', p.x + s * 3.5, p.z + 25 - i * 3.1, c.R(TAU), 0.72); 
  // the timbers of the roof
  for (let i = 0; i < 5; i++) { const z = p.z + 18 - i * 11, n = i % 2; for (const s of SIDES) { if (n && s > 0) continue; const m = c.kit; m.add(box(0.5, 13, 0.5), [0x231a14, 0x4d3c2d], { p: [p.x + s * 5.2, 16.6, z], r: [0, 0, s * 1.02], tex: ['vein', 3] }); } c.block(p.x - (n ? 4 : 0), 13.4, z, n ? 11 : 19, 0.5, 0.5, [0x231a14, 0x4d3c2d], 0.02 * (n ? 3 : 1), 'vein'); }
  c.medal(p.x, p.z + 17, 3); c.medal(p.x, p.z, 3); c.medal(p.x, p.z - 17, 3); c.corona(p.x, p.z + 9, 9.6, 1.8, 4); c.corona(p.x, p.z - 13, 9.6, 1.8, 4);
  for (const s of SIDES) { c.put('hallRack', p.x + s * 13.4, p.z - 25, -s * 0.5); c.solid(p.x + s * 13.4, p.z - 25, 1.2); c.put('lampCandelabra', p.x + s * 7.2, p.z - 27, 0, 1.15); c.solid(p.x + s * 7.2, p.z - 27, 0.35); c.put('lampCandle', p.x + s * 5.9, p.z - 34, 0, 1, STEP); }
  c.tower(p.x, p.z - 78, 1.9, 4.6);
}
