// Read the same snapshot as the HUD. No commands, targeting changes or
// new combat events. The crest is a chance to act, not a guaranteed hit.
import { CHAIN_CAST, CHAIN_RELEASE, CHAIN_TRAVEL } from './combat_timing.js';

// Allow a frame at each boundary and leave one whole tick to cash in.
const chainTime = CHAIN_CAST * CHAIN_RELEASE + CHAIN_TRAVEL;

export function canSever(g) {
  if (!g.st.sever || g.p.dead || g.p.act?.id === 'chain' || g.can('chain')) return false;
  const timeNeeded = (g.quiver?.wireTime ?? chainTime) + 0.04 + 0.5;
  const openWound = e => !e.dead && !e.immune && !(e.born > 0.2) && e.hp > 0 && e.bleed >= timeNeeded;
  if (!g.foes.some(openWound)) return false;
  if (g.quiver) return g.quiver.canSnare(openWound);
  if (g.bell) {
    const target = g.bell.target();
    return !!target && openWound(target);
  }
  const md = g.s.mods.chain;
  return g.chainTargets(md === 'round' ? 0 : g.aim(undefined, false), md).got.some(openWound);
}

export function thirdBlow(g) {
  const { p, st } = g, a = p.act;
  return !!(st.perfect && !p.dead && ((p.comboT > 0 && p.combo === 2) ||
    (a?.id === 'attack' && a.n === 2 && !a.fired)));
}

// Show seconds actually granted, even near the cap. Whirlwind pays
// continuously. Add neighbouring payments together instead of flashing
// one tiny figure per frame. A new attempt starts with a clean slate.
export class TimeCue {
  read(log, total, now) {
    const diff = total - this.total;
    if (!log || log !== this.log || now < this.time || diff < 0) {
      this.gain = 0;
      this.last = -Infinity;
    } else if (diff > 0) {
      this.gain = (now - this.last < 0.14 ? this.gain : 0) + diff;
      this.last = now;
    }
    this.log = log;
    this.time = now;
    this.total = total;
    return now - this.last < 1 ? Math.round(this.gain * 10) / 10 : 0;
  }
}
