// The suits can coexist at 4 + 3. Keep their timers, counters and delayed
// hits on this attempt's outfit, never on a saved item or an enemy.
import { between, crosses, gap, point } from './arrow_paths.js';
import { targetable } from './chain_rules.js';
import { hasten } from './penance_vows.js';
import { recordSet, recordFourPiece, setOutfit } from './set_effects.js';
import { BELL_SETS } from './bell_sets.js';

const give = (p, amount) => { p.um = Math.min(100, p.um + amount); };
const effect = (credit, src, stun = 0) => ({ src, credit, proc: 1, knock: 0, stun });

export function syncBellSets(q) {
  const { g, garb } = q;
  const outfit = setOutfit(g, BELL_SETS, garb?.outfit);
  if (!outfit.gear) {
    if (garb) q.view.clearRegalia?.();
    q.garb = null;
    return;
  }
  // Recalculating the same hero's sheet or learning a star is harmless.
  // Swapping out even a single piece retires the previous set's windows.
  if (garb && garb.vow === q.vow && garb.outfit === outfit) return;
  if (garb) q.view.clearRegalia?.();
  q.garb = new BellGarb(q, outfit);
}

function line(g, from, to, width, power, hit) {
  const mid = between(from, to, .5);
  g.near(mid.x, mid.z, gap(from, to) * .5 + width, e => {
    if (targetable(e) && crosses(from, to, e, width + e.r)) g.hit(e, power, hit);
  });
}

class BellGarb {
  constructor(q, outfit) {
    this.q = q;
    this.vow = q.vow;
    this.outfit = outfit;
    for (const { id } of BELL_SETS) this[id] = outfit[id] || 0;
    // A cast carries only this identity, not a reference to the whole hero.
    this.token = {};
    this.chords = this.blades = this.singers = 0;
    this.chiming = this.falling = 0;
    this.rose = this.glass = this.relic = this.ignited = null;
    this.roll = this.wake = null;
  }
  after(delay, fn) {
    this.q.after(delay, () => { if (this.q.garb === this) fn(); });
  }
  // Only singers paid for in this outfit can conduct a set effect.
  invite(n, token, until) {
    this.singers = Math.min(this.singers, this.vow.voices);
    if (token !== this.token) return;
    this.singers = Math.min(3, this.singers + n);
    const { p, time } = this.q.g;
    if (this.wayfarer >= 2) this.rose = { ...point(p), r: 3, until: this.wayfarer === 4 ? until : time + 6 };
  }
  get walking() { return this.wayfarer === 4 && this.singers > 0 && this.vow.voices > 0; }
  send(at) {
    if (!this.singers) return;
    this.singers--;
    if (this.belfry < 2) return;
    const { q } = this, { g } = q, { p } = g;
    const hit = effect('belfry', 'whirl');
    recordSet(g, 'belfry');
    q.view.chord?.(p, at);
    line(g, p, at, .72, .8, hit);
    if (this.belfry >= 3) {
      give(p, 4);
      if (this.vow.voices) this.vow.until += 2;
    }
    if (this.belfry !== 4 || ++this.chords < 3) return;
    this.chords = 0;
    this.chiming++;
    const r = 3 * Math.sqrt(1 + g.st.area);
    q.view.chimes?.(at);
    this.after(.4, () => q.area(at, r, 1.45, hit));
    this.after(.8, () => {
      this.chiming--;
      // Credit the pair on the second chime. The report may have closed
      // or the player may have changed gear since calling the bells.
      recordFourPiece(g, 'belfry');
      q.area(at, r, 1.45, hit);
    });
  }
  walk() {
    const { q, rose } = this, { g } = q, { p, time } = g;
    if (time >= rose.until) {
      this.rose = null;
      return;
    }
    if (gap(p, rose) < rose.r) return;
    const foe = q.target(true);
    if (!foe) return;
    this.rose = null;
    const at = point(foe), hit = effect('wayfarer', 'whirl');
    recordSet(g, 'wayfarer');
    q.view.compass?.(p, at);
    if (this.wayfarer === 4) line(g, p, at, .84, 1.4, hit);
    else g.hit(foe, 1.4, hit);
    if (this.wayfarer >= 3) {
      give(p, 8);
      hasten(p, 'whirl', 1);
    }
    if (!this.walking) return;
    recordFourPiece(g, 'wayfarer');
    // Counterpoint is the only beat earned here. This is never a physical
    // attack, even if the bolt passes through an entire wave of the Tide.
    if (this.vow.beat) q.addBeats(this.vow.beat);
    this.vow.answer({}, at);
    if (this.walking) {
      this.rose = { ...point(p), r: 3, until: this.vow.until };
    }
  }
  shatter(relic) {
    if (relic !== this.relic || this.bloodglass < 2) return;
    const { q } = this;
    recordSet(q.g, 'bloodglass');
    q.view.splinters?.(relic);
    q.area(relic, 4, relic.red ? 1.65 : 1.05, effect('bloodglass', 'roar'), null,
      this.bloodglass >= 3 ? e => { if (!e.dead) q.g.bleed(e); } : null);
    if (this.bloodglass === 4) {
      this.glass = { ...point(relic), red: relic.red, until: q.g.time + 4 };
    }
  }
  pull(foe) {
    const { glass, q } = this;
    this.glass = null;
    if (!glass || q.g.time >= glass.until) return;
    const to = point(foe);
    recordFourPiece(q.g, 'bloodglass');
    q.view.returnGlass?.(glass, to);
    line(q.g, glass, to, 1.2, glass.red ? 4.3 : 3.1, effect('bloodglass', 'roar'));
  }
  get rolling() { return this.pyre === 4 && this.relic && this.relic === this.vow.relic; }
  burn() {
    const { q, relic } = this, { g } = q, { p } = g;
    const roll = p.act?.id === 'dodge' ? p.act : null;
    // A buffered attack can replace the dodge on its final movement
    // frame. Test that last, clamped segment before the landing burst.
    const ending = this.roll && this.roll !== roll;
    if (ending && this.rollRelic === relic) this.ignite(this.roll, this.last);
    if (this.wake && this.wake !== roll) {
      this.wake = null;
      const at = point(p);
      recordFourPiece(q.g, 'pyre');
      q.view.flame?.(at, 3.5, true);
      q.area(at, 3.5, 3.9, effect('pyre', 'roar', 1));
    }
    if (roll) this.ignite(roll, this.roll === roll ? this.last : { x: roll.x0 ?? p.x, z: roll.z0 ?? p.z });
    this.roll = roll;
    this.rollRelic = relic;
    this.last = roll && point(p);
  }
  ignite(roll, from) {
    const { q, relic } = this, { g } = q, { p } = g;
    if (!relic || relic !== this.vow.relic || this.ignited === relic) return;
    // Sweep each actual segment. A roll that stops against a wall cannot
    // touch a relic on the other side, even on a long frame.
    if (!crosses(from, p, relic, relic.r)) return;
    this.ignited = relic;
    recordSet(g, 'pyre');
    q.view.flame?.(relic, relic.r, false);
    q.area(relic, relic.r, 1.4, effect('pyre', 'roar'));
    if (this.pyre >= 3) {
      give(p, 8);
      hasten(p, 'roar', 1.5);
    }
    if (this.rolling) {
      this.wake = roll;
      this.vow.breakRelic(false, true);
    }
  }
  judge(mark, at, proofs) {
    if (mark.suit !== this.token || this.censure < 2) return;
    const { q } = this;
    recordSet(q.g, 'censure');
    q.view.blade?.(at, false);
    q.area(at, 3, .65 * proofs, effect('censure', 'chain'));
    if (this.censure >= 3) give(q.g.p, 3 * proofs);
    if (this.censure !== 4) return;
    this.blades += proofs;
    if (this.blades < 3) return;
    this.blades -= 3;
    this.falling++;
    q.view.blade?.(at, true);
    this.after(.5, () => {
      this.falling--;
      recordFourPiece(q.g, 'censure');
      q.area(at, 4, 3.1, effect('censure', 'chain', 1));
    });
  }
  writes(mark) { return this.blackmail === 4 && mark?.suit === this.token; }
  deliver(mark, added) {
    if (mark.suit !== this.token || this.blackmail < 2) return;
    // Even a full case written entirely by hand needs one real rite hit.
    // Only that hit can send the final letter. Neither proc writes a proof.
    const collect = this.writes(mark) && mark.proofs >= 3;
    if (!added && !collect) return;
    const { q } = this, { g } = q, at = point(mark.foe);
    const hit = effect('blackmail', 'chain');
    recordSet(g, 'blackmail');
    q.view.letter?.(g.p, at);
    g.hit(mark.foe, .75, hit);
    if (this.blackmail >= 3 && !(mark.letters >= 3)) {
      mark.letters = (mark.letters || 0) + 1;
      mark.until += .75;
    }
    if (!collect) return;
    recordFourPiece(g, 'blackmail');
    q.curse = null;
    q.view.collect?.(g.p, at);
    line(g, g.p, at, 1, 2.3, hit);
    this.vow.sentence(mark, false);
    q.reopen(mark);
  }
  update() {
    if (this.rose) this.walk();
    if (this.pyre >= 2) this.burn();
    if (this.glass?.until <= this.q.g.time) this.glass = null;
  }
  buffs(list) {
    const { g } = this.q;
    if (this.chords) list.push({ id: 'belfry', name: 'Twin bells', n: this.chords + '/3' });
    if (this.rose?.until > g.time) list.push({ id: 'wayfarer', name: 'Compass rose', t: this.rose.until - g.time });
    if (this.glass?.until > g.time) list.push({ id: 'bloodglass', name: 'Call the shards', t: this.glass.until - g.time });
    if (this.relic && this.pyre >= 2 && this.vow.relic === this.relic && this.ignited !== this.relic)
      list.push({ id: 'pyre', name: 'Roll through the relic', t: this.relic.until - g.time });
    if (this.blades) list.push({ id: 'censure', name: 'Greatsword', n: this.blades + '/3' });
    if (this.writes(this.q.curse) && this.q.witness)
      list.push({ id: 'blackmail', name: 'Collect with a rite', n: (this.q.curse.proofs || 0) + '/3' });
  }
}
