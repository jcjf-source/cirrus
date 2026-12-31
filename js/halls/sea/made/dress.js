// The last touches to a room, and the light that lies over a whole level once everything in it stands.
import './shore.js';
import './parts.js';
import './ships.js';
import './timber.js';
import './reef.js';
import './stores.js';
import './grand.js';
import { scenes } from './scenes.js';
import { layGlow } from '../../choir/light.js';

import { bulwark, fence, rubble } from './heroes.js';
import { floorOf } from './shore.js';
import { flats, hills } from './flats.js';
import { len, lerp } from '../../cathedral/blocks.js';
import { pick } from './bench.js';

// How each level lies in the sea: how much of what is round it is dry, and how far the banks keep off
const LIE = {
  'high-water': { cover: 0.2, moat: 9 }, 'behind-the-veil': { cover: 0.24, moat: 8 }, 'pearl-divers': { cover: 0.5 }, 'admiralty-pier': { cover: 0.42 }, breakwater: { cover: 0.5 },
};
// Along the open edges of a pan of salt stand lengths of fence and fallen wall. Between them one looks out over the water
// Water stands on a deck or a paved floor near its edges, where the boards have sunk
function puddles(k) {
  const p = k.part, { lay, sea } = k.c; if (!sea?.pool || floorOf(k) === 'slate' || floorOf(k) === 'salt' || (p.surface !== 'wood' && !k.masonry)) return;
  const E = lay.edges.filter((e) => e.source.item?.id === p.id); let n = 0;
  for (let i = 0; i < 9 && n < 4 && E.length; i++) { const e = E[Math.floor(pick(p.x, i, p.z) * E.length)], d = 5 + 5 * pick(i, p.x), x = (e.a.x + e.b.x) / 2 - e.n.x * d, z = (e.a.y + e.b.y) / 2 - e.n.y * d, r = 1.2 + 1.5 * pick(p.z, i); if (E.some((q) => len([(q.a.x + q.b.x) / 2, (q.a.y + q.b.y) / 2], [x, z]) < r + 1.8)) continue; sea.pool(x, z, r * 1.5, r * 0.85, pick(i, 5) * 3, k.y + 0.05); n++; }
}
export function dress(k) {
  puddles(k);
  const p = k.part, { lay } = k.c; const slate = floorOf(k) === 'slate', deck = !slate && p.surface === 'wood'; if (slate) p.surface = 'stone'; if (!slate && !deck && (k.y > 0.6 || k.masonry)) return; k.layer = 'structure';
  const E = lay.edges.filter((e) => e.source.item?.id === p.id).map((e) => ({ a: [e.a.x, e.a.y], b: [e.b.x, e.b.y], n: e.n })), runs = []; for (const e of E) { const r = runs.at(-1); if (r && len(r.at(-1).b, e.a) < 0.05) r.push(e); else runs.push([e]); }
  for (const r of runs) { const L = r.reduce((s, e) => s + len(e.a, e.b), 0), on = (d) => { let q = d; for (const e of r) { const l = len(e.a, e.b); if (q <= l || e === r.at(-1)) { const c = lerp(e.a, e.b, Math.min(1, q / l)); return [c[0] - e.n.x * 0.42, c[1] - e.n.y * 0.42]; } q -= l; } }; for (let d = 1.6, i = 0; d < L - 3; i++) { const s = pick(p.x + i, p.z, d), l = Math.min(L - 1.4 - d, 3.6 + 6.5 * pick(i, p.x, 2)); if (l > 2 && s < (p.boss ? 0.92 : 0.74)) { const m = Math.max(1, Math.round(l / 5)); for (let j = 0; j < m; j++) { const A = on(d + (l * j) / m), B = on(d + (l * (j + 1)) / m); const nn = (r.find((e) => len(e.a, A) < 6) ?? r[0]).n, back = nn.y < 0.35, top = p.boss ? (nn.y < -0.35 ? 2 : back ? 1.5 : 0.6) : back ? 1.25 : 0.5; if (deck) { if (k.part.boss || s < 0.45) bulwark(k, A, B, s * 99 + j, top); } else if (slate) rubble(k, A, B, s * 99 + j, top * 0.8); else s < 0.3 ? fence(k, A, B, s * 99 + j) : rubble(k, A, B, s * 99 + j, p.boss && nn.y < 0.35 ? 1.35 : 0.8); } } d += l + 1 + (p.boss ? 2.2 : 5) * pick(i, p.z, 3); } }
}
// k: a bench for what is outside the level
export function around(k) { const { slug, number } = k.c.lay.port, seed = Number(number); k.layer = 'surrounds'; flats(k, { seed, ...LIE[slug] }); hills(k, { seed }); scenes(k); }
export function alight(c) { layGlow(c.w, { ruby: [], fire: c.fires }); }
