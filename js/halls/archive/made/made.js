// The finished Archive, for a visitor only. The review, the tests and the exports go on measuring the grey model.
import { Bound, joinSpans } from './bench.js';
import { KIT, apart } from './kit.js';
import { deck, crossing } from './ground.js';
import { lightUp, inkSea, lightOf, toneOf } from './light.js';
import { shade, SHUT } from './materials.js';
import { horizon } from './far.js';
import { stageOf } from './heroes.js';
import { Veil } from './veil.js';



export function finish(c, w, seeThrough) {
  if (w.fit || !seeThrough) return c; const stage = stageOf(w.lay.visit.folder), { dispose } = c;
  return Object.assign(c, {
    shut: Object.assign(SHUT, { value: w.lay.visit.folder === 'behind-the-veil' ? 0 : 1 }), made: { ...KIT, ...apart(stage.pieces) }, stage, veil: new Veil(), flames: [], panel: { parts: [], set visible(v) { for (const m of this.parts) m.visible = v; } },
    bench: (part, y) => new Bound(c, part, y),
    deck: (k, grey) => { k.quiet(() => grey(k)); deck(k); }, crossing: (k, b, grey) => { k.quiet(() => grey(k, b)); crossing(k, b); },
    water: () => { c.ink = inkSea(c); }, packForDisplay: () => { joinSpans(c); lightUp(c); c.veil.open(); w.g.userData.veil = c.veil; const casts = []; w.g.traverse((m) => { if (m.isMesh && m.castShadow) casts.push(m); }); c.veil.cast(casts, w.g, shade); horizon(c); c.watching.push(({ cam }) => c.veil.watch(cam, w.time.value)); }, dispose() { c.ink?.dispose(); c.veil.close(); dispose(); },
  });
}
// how this level is lit: its own file may change it (light, tone)
export function lit(view, folder) { const s = stageOf(folder); return { ...view, tone: { ...view.tone, ...toneOf(folder), ...s.tone }, lightFor: lightOf(folder, s.light) }; }
