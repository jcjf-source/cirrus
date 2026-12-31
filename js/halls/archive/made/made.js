// The finished Archive, for a visitor only. The review, the tests and the exports go on measuring the grey model.
import { Bound, joinSpans } from './bench.js';
import { KIT } from './kit.js';
import { deck, crossing } from './ground.js';
import { lightUp, inkSea, lightOf, toneOf } from './light.js';
import { stageOf } from './heroes.js';

export function finish(c, w, seeThrough) {
  if (w.fit || !seeThrough) return c; const stage = stageOf(w.lay.visit.folder), { dispose } = c;
  return Object.assign(c, {
    made: { ...KIT, ...stage.pieces }, stage, flames: [], panel: { parts: [], set visible(v) { for (const m of this.parts) m.visible = v; } },
    bench: (part, y) => new Bound(c, part, y),
    deck: (k, grey) => { k.quiet(() => grey(k)); deck(k); }, crossing: (k, b, grey) => { k.quiet(() => grey(k, b)); crossing(k, b); },
    water: () => { c.ink = inkSea(c); }, packForDisplay: () => { joinSpans(c); lightUp(c); }, dispose() { c.ink?.dispose(); dispose(); },
  });
}
// how this level is lit: its own file may change it (light, tone)
export function lit(view, folder) { const s = stageOf(folder); return { ...view, tone: { ...view.tone, ...toneOf(folder), ...s.tone }, lightFor: lightOf(folder, s.light) }; }
