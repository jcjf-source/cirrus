// The last touches to a room, and the light that lies over a whole level once everything in it stands.
import './shore.js';
import './parts.js';
import './ships.js';
import './timber.js';
import './reef.js';
import './stores.js';
import './grand.js';
import './battery.js';
import './bearings.js';
import './shipyard.js';
import './mooring-works.js';
import './anchor-lights.js';
import './capstan-iron.js';
import './storm-masonry.js';
import './nacre-court.js';
import './diving-gear.js';
import './flagship.js';
import { scenes } from './scenes.js';
import { layGlow } from '../../choir/light.js';

import { bulwark, fence, rubble } from './heroes.js';
import { drift, floorOf } from './shore.js';
import { flats, hills } from './flats.js';
import { strew } from './strew.js';
import { furnish, litter, wreckage } from './debris.js';
import { len, lerp } from '../../cathedral/blocks.js';
import { pick } from './bench.js';

// How each level lies in the sea: how much of what is round it is dry, and how far the banks keep off
const LIE = {
  'high-water': { cover: 0.2, moat: 9 }, 'behind-the-veil': { cover: 0.24, moat: 8 }, 'pearl-divers': { cover: 0.5 }, 'admiralty-pier': { cover: 0.42 }, breakwater: { cover: 0.5 },
};
// Along the open edges of a pan of salt stand lengths of fence and fallen wall. Between them one looks out over the water
// Water stands on a deck or a paved floor near its edges, where the boards have sunk
function puddles(k) { // an edge's n looks in over the floor
  const p = k.part, { lay, sea } = k.c; const kind = floorOf(k), pan = kind !== 'slate' && p.surface !== 'wood' && !k.masonry; if (!sea?.pool || !pan || kind === 'salt' || kind === 'rings' || (pan && k.y > 0.6)) return; const most = pan ? 4 : kind === 'slate' ? 7 : 4;
  const E = lay.edges.filter((e) => e.source.item?.id === p.id); let n = 0; const pools = [];
  for (let i = 0; i < 22 && n < most && E.length; i++) { const e = E[Math.floor(pick(p.x, i, p.z) * E.length)], d = (pan ? 3.4 : 4) + (kind === 'slate' ? 9 : 5) * pick(i, p.x), x = (e.a.x + e.b.x) / 2 + e.n.x * d, z = (e.a.y + e.b.y) / 2 + e.n.y * d, r = (pan ? 1.7 : 1.2) + (kind === 'slate' ? 2.1 : 1.6) * pick(p.z, i); if (pools.some((q) => len(q, [x, z]) < q[2] + r + 1.5)) continue; if (E.some((q) => len([(q.a.x + q.b.x) / 2, (q.a.y + q.b.y) / 2], [x, z]) < r + 1.8)) continue; sea.pool(x, z, r * 1.5, r * 0.85, pick(i, 5) * 3, k.y + 0.05); pools.push([x, z, r * 1.5]); n++; }
}
// Where the sea comes over the edge of a paved floor it leaves its foam, thick at the parapet and gone within a few strides
function wash(k) {
  const E = k.c.lay.edges.filter((e) => e.source.item?.id === k.part.id);
  for (const e of E) { const L = len([e.a.x, e.a.y], [e.b.x, e.b.y]), n = Math.max(1, Math.round(L / 1.4)), m = 6; if (L < 0.6) continue;
    k.sheet(Array.from({ length: n + 1 }, (_, i) => { const x = e.a.x + ((e.b.x - e.a.x) * i) / n, z = e.a.y + ((e.b.y - e.a.y) * i) / n, w = 5 + 16 * Math.max(0, drift(x * 0.11, z * 0.11, 31) - 0.33); return Array.from({ length: m + 1 }, (_, j) => [x + e.n.x * w * (j / m), k.y + 0.065, z + e.n.y * w * (j / m)]); }), ['froth', [1, 1, 1]], { both: false, flip: false, uv: (i, j, q) => [q[0] / 5.2, q[2] / 5.2], tone: (u, v, q) => 1.05 * (1 - v) ** 0.7 * Math.min(1, 0.62 + 0.9 * drift(q[0] * 0.3, q[2] * 0.3, 5)) }); }
}
const kindOf = (k) => floorOf(k);
export function dress(k) {
  puddles(k); if (floorOf(k) === 'slate') wash(k);
  const p = k.part, { lay } = k.c; const slate = floorOf(k) === 'slate', deck = !slate && p.surface === 'wood', chief = p.boss || p.id === lay.port?.main; if (slate) p.surface = 'stone'; const E = lay.edges.filter((e) => e.source.item?.id === p.id).map((e) => ({ a: [e.a.x, e.a.y], b: [e.b.x, e.b.y], n: e.n })), runs = []; k.layer = 'structure'; if (!slate && !deck && kindOf(k) !== 'rings') strew(k, E); if (E.length) { litter(k, E); furnish(k, E, kindOf(k)); } if (!slate && !deck && (k.y > 0.6 || k.masonry)) return; k.layer = 'structure';
  for (const e of E) { if (k.railBuilt?.(e)) continue; const r = runs.at(-1); if (r && len(r.at(-1).b, e.a) < 0.05) r.push(e); else runs.push([e]); }
  for (const r of runs) { const L = r.reduce((s, e) => s + len(e.a, e.b), 0), on = (d) => { let q = d; for (const e of r) { const l = len(e.a, e.b); if (q <= l || e === r.at(-1)) { const c = lerp(e.a, e.b, Math.min(1, q / l)); return [c[0] + e.n.x * 0.34, c[1] + e.n.y * 0.34]; } q -= l; } }; for (let d = 1.6, i = 0; d < L - 3; i++) { const s = pick(p.x + i, p.z, d), l = Math.min(L - 1.4 - d, 3.6 + 6.5 * pick(i, p.x, 2)); if (l > 2 && s < (chief ? (deck ? 1 : 0.92) : 0.74)) { const m = Math.max(1, Math.round(l / 5)); for (let j = 0; j < m; j++) { const A = on(d + (l * j) / m), B = on(d + (l * (j + 1)) / m); const nn = r.reduce((m, e) => (len(lerp(e.a, e.b, 0.5), A) < len(lerp(m.a, m.b, 0.5), A) ? e : m)).n, back = nn.y > -0.35, top = chief ? (nn.y > 0.35 ? 2.2 : back ? 1.9 : 0.6) : back ? 1.2 : 0.5; if (deck) { if (k.part.boss || s < 0.45) bulwark(k, A, B, s * 99 + j, top); } else if (slate) rubble(k, A, B, s * 99 + j, top * 0.8); else s < 0.3 ? fence(k, A, B, s * 99 + j) : rubble(k, A, B, s * 99 + j, chief && back ? 1.35 : 0.8); } } d += l + (chief && deck ? 0.5 : 1) + (chief ? (deck ? 1 : 2.2) : 5) * pick(i, p.z, 3); } }
}
// k: a bench for what is outside the level
export function around(k) { const { slug, number } = k.c.lay.port, seed = Number(number); k.layer = 'surrounds'; flats(k, { seed, ...LIE[slug] }); hills(k, { seed }); scenes(k); k.layer = 'debris'; wreckage(k, slug === 'high-water' ? 0.4 : 1); }
export function alight(c) { c.relief?.settle(); layGlow(c.w, { ruby: [], fire: c.fires }); }
