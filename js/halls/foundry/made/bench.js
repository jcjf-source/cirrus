// The bench of the Ivory Throne with iron, copper and running metal on it. The Foundry's grey colours say what each thing is made of.
import * as T from '../../../three.js';
import { Ivory, at, angle, len, lerp, polar, pick, unit, add, sub, cross, mix3 } from '../../ivory/made/bench.js';
import { rampAt, stepAt, nearRim } from '../../ivory/made/ground.js';
import { C } from '../../ivory/stone.js';
import { palettes } from '../../realms/palettes.js';
import { H } from '../../hours/kit.js';
import { F } from '../works.js';
import { INK, material } from './materials.js';

const { abs, max, min, hypot, ceil } = Math;
export { at, angle, len, lerp, polar, pick, unit, add, sub, cross, mix3 };
export const c = (mat, ink = mat, k = 1) => [mat, INK[ink].map((v) => v * k)];
const coats = new Map(), say = (P, rows) => { for (const [t, m, i, k] of rows) if (P[t] !== undefined) coats.set(P[t], c(m, i ?? m, k)); };
say(palettes.foundry, [['stone', 'wall'], ['pale', 'carved', 'pale'], ['marble', 'carved', 'pale'], ['base', 'wall', 'worn'], ['shade', 'slate'], ['slate', 'slate'], ['brass', 'metal', 'brass'], ['bronze', 'metal', 'bronze'], ['iron', 'iron', 'iron'], ['gold', 'metal', 'gold']]);
say(H, [['brass', 'metal', 'brass'], ['bronze', 'metal', 'bronze'], ['iron', 'iron', 'iron'], ['gold', 'metal', 'gold'], ['copper', 'copper'], ['stone', 'carved'], ['pale', 'carved', 'pale'], ['marble', 'carved', 'pale']]);
say(C, [['bone', 'figure', 'ivory'], ['chalk', 'carved', 'pale'], ['white', 'carved', 'pale'], ['ash', 'carved'], ['stone', 'wall'], ['grey', 'wall', 'worn'], ['slate', 'slate'], ['depth', 'slate', 'deep'], ['ink', 'iron', 'black'], ['iron', 'iron', 'iron'], ['steel', 'metal', 'lead'], ['silver', 'metal', 'steel'], ['oak', 'wood', 'oak'], ['hide', 'wood', 'hide'], ['gilt', 'metal', 'gold'], ['gold', 'metal', 'brass'], ['bronze', 'metal', 'bronze'], ['brass', 'metal', 'brass']]);
say(F, [['stone', 'wall'], ['ash', 'carved', 'worn'], ['pale', 'carved', 'pale'], ['white', 'carved', 'pale'], ['slate', 'slate', 'slate', 1.25], ['iron', 'iron', 'iron'], ['steel', 'iron', 'steel', 0.72], ['lead', 'iron', 'lead'], ['black', 'iron', 'black'], ['coal', 'slate', 'soot'], ['copper', 'copper'], ['rust', 'iron', 'rust'],
  ['bronze', 'metal', 'bronze'], ['brass', 'metal', 'brass'], ['gold', 'metal', 'gold'], ['teal', 'green', 'teal'], ['oxide', 'green', 'oxide'], ['pool', 'water'], ['glass', 'glass', 'pale', 0.62], ['mist', 'glass', 'pale', 0.5], ['ember', 'ember'], ['fire', 'ember', 'fire'], ['hot', 'ember', 'hot'], ['whiteHot', 'ember', 'white']]);
const nearest = (tone) => { const n = new T.Color(tone), o = new T.Color(); let best = c('carved'), d = 9; for (const [t, v] of coats) { o.set(t); const e = hypot(o.r - n.r, o.g - n.g, o.b - n.b); if (e < d) { d = e; best = v; } } return best; };
const FLAT = new Set(['plates', 'flags', 'ring', 'dark', 'inlaid', 'inset', 'molten', 'pour', 'glow', 'ember', 'water', 'glass', 'pane']), thin = { iron: 'inlaid', metal: 'inlaid', riveted: 'inlaid', copper: 'inlaid', green: 'inlaid', carved: 'inset', wall: 'inset', slate: 'inset' };

export class Foundry extends Ivory {
  coat = (tone) => { if (Array.isArray(tone)) return tone; if (!coats.has(tone)) coats.set(tone, nearest(tone)); return coats.get(tone); };
  material = material;
  // what the grey model lays face by face is drawn as it is
  get batch() { return this.muted ? super.batch : { positions: [], face: (P, tone, k = 1) => this.polygon(P, this.coat(tone), k) }; }
  grain(mat, N, o) { if (mat !== 'riveted') return super.grain(mat, N, o); return super.grain('wall', N, o); }
  inlay(p, w, d, y, tone, a) { const [m, ink] = this.coat(tone); super.inlay(p, w, d, y, [thin[m] ?? m, ink], a); }
  slab(P, y, h, tone, top) { if (!this.muted && !top && y >= 0 && y + h < 0.09) { const [m, ink] = this.coat(tone); return super.slab(P, y, h, [thin[m] ?? m, ink], top); } super.slab(P, y, h, tone, top); }
  ring(p, r, w, y, h, tone, ...o) { if (!this.muted && y + h < 0.09) { const [m, ink] = this.coat(tone); return super.ring(p, r, w, y, h, [thin[m] ?? m, ink], ...o); } super.ring(p, r, w, y, h, tone, ...o); }
  // a flat stud that would lie across a step is left out
  drum(p, r, y, h, ...o) { if (!this.muted && !this.sunk && y + h < 0.09 && this.c.step(...p)) return; super.drum(p, r, y, h, ...o); }
  // how high the ramp lies that carries a rail down into a sunken floor
  slope(x, z) { let s = 0; for (const q of this.c.all) if (hypot(x - q.o[0], z - q.o[1]) < q.R * 1.45) { const d = q.bay ? 0 : max(stepAt(q, x, z), rampAt(q, x, z)); if (d) s = d; } return s; }
  // A strip that lies on the floor from p to q, and on the ramps. Rows are [height, across], w wide each
  strip(p, q, off, w, y, coat, { base = this.y, uv } = {}) {
    const L = len(p, q), a = angle(p, q); if (L < 0.05) return; const mid = lerp(p, q, 0.5), bent = !this.sunk && this.c.uneven(mid, L / 2 + 1), n = bent ? ceil(L / 0.3) : max(1, ceil(L / 6)); let run = 0;
    this.sheet(Array.from({ length: n + 1 }, (_, i) => { const e = lerp(p, q, i / n); run = (L * i) / n; return [-1, 1].map((s) => { const u = at(e, a, 0, off + (s * w) / 2); return Object.assign([u[0], base + (this.sunk ? 0 : this.slope(...e)) + y, u[1]], { uv: uv ? uv(run, s) : [u[0], u[1]] }); }); }), coat, { flip: true, uv: (i, j, e) => e.uv });
  }
  // an iron plate laid over the steps of a court wherever something runs down them
  ramps(p, q, w) { const L = len(p, q), a = angle(p, q), n = ceil(L / 0.2); if (this.sunk) return; for (const c0 of this.c.all) { if (c0.bay) continue; let from = null; for (let i = 0; i <= n + 1; i++) { const e = lerp(p, q, min(1, i / n)), on = i <= n && nearRim(c0, ...e, 0.3); if (on && from === null) from = i; if (!on && from !== null) { const u = lerp(p, q, from / n), v = lerp(p, q, min(1, (i - 1) / n)); from = null; if (len(u, v) < 0.4) continue; this.strip(u, v, 0, w, 0.012, c('plates', 'soot', 0)); const m = ceil(len(u, v) / 0.3); for (const s of [-1, 1]) { const E = Array.from({ length: m + 1 }, (_, j) => { const g = at(lerp(u, v, j / m), a, 0, (s * w) / 2); return [g[0], this.y + this.slope(...lerp(u, v, j / m)) + 0.02, g[1]]; }); this.beam(E, 0.14, 0.12, c('iron', 'lead'), { plain: true }); this.sheet(E.map((g) => [g, [g[0], g[1] - 0.2, g[2]]]), c('iron', 'black'), { both: true }); } } } } }
  floor(x, z) { return this.y + (this.sunk ? 0 : this.c.sink(x, z)); }
  flush() { const { g } = this.c.w, first = g.children.length; super.flush(); for (const m of g.children.slice(first)) m.traverse((o) => { const mat = o.name.split(' / ').at(-1); if (FLAT.has(mat)) o.castShadow = false; if (mat === 'glass') o.renderOrder = 5; }); }
}
void abs;
