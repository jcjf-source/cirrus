// A vow owns only the rewards of the active path. A paid rite keeps its
// delayed impacts after a switch, but none can charge the new vow.
import { gap, point } from './arrow_paths.js';
import { targetable } from './chain_rules.js';
import { lowLife, restoreDodge } from './star_combat.js';
import { logPath } from './path_record.js';
import { pathId, pathRank } from './paths.js';

export function hasten(p, id, seconds) {
  if (p.cds[id] > 0) p.cds[id] = Math.max(0, p.cds[id] - seconds);
}

export function syncVow(q) {
  const { s } = q.g, id = s?.job === 'penitent' ? pathId(s) : null;
  const rank = id && s.talents ? pathRank(s, id) : 0;
  // A new star improves future actions without dismissing a paid singer,
  // breaking a case or moving the deadline of a relic already on the floor.
  if (q.vow?.id === id && rank >= q.vow.rank) {
    q.vow.rank = rank;
    return;
  }
  if (q.curse?.borrowed) q.curse = null;
  else if (q.curse) q.curse.proofs = 0;
  q.generation = (q.generation || 0) + 1;
  q.vow = new Vow(q, id, rank);
}

class Vow {
  constructor(q, id, rank) {
    this.q = q;
    this.id = id;
    this.rank = rank;
    this.singers = this.answers = 0;
    this.relic = null;
  }
  after(delay, fn) {
    this.q.after(delay, () => { if (this.q.vow === this) fn(); });
  }
  spent(n, red, at, suit) {
    const { q } = this, { time, st } = q.g;
    if (this.id === 'cantor') {
      // A new singer refreshes the choir without shortening time already
      // earned from the Belfry. The four-piece compass shares this clock.
      const until = Math.max(time + 6, this.voices ? this.until : 0);
      q.garb?.invite(n, suit, until);
      logPath(q.g, 'cantor', 'setup', Math.min(n, 3 - this.voices));
      this.singers = Math.min(3, this.voices + n);
      this.until = until;
    } else if (this.id === 'martyr' && (!q.count || red)) {
      logPath(q.g, 'martyr', 'setup');
      this.relic = { ...point(at), red: !!red, r: 3.5 * Math.sqrt(1 + st.area), until: time + 5 };
      if (q.garb && suit === q.garb.token) q.garb.relic = this.relic;
    }
  }
  // One singer and at most one extra beat per physical attack. Keep the
  // original cadence even if the hit crossed a whole wave of enemies.
  get voices() { return this.until > this.q.g.time ? this.singers : 0; }
  get beat() { return this.rank >= 2 && this.voices ? 1 : 0; }
  swing(a, mark, writing) {
    if (this.voices && !this.q.garb?.walking) this.answer(a, point(mark?.foe || a.contact.foe));
    if (this.relic && !this.q.garb?.rolling) this.breakRelic(a.contact.charged);
    if (mark && this.id === 'inquisitor') {
      if (writing) this.write(mark);
      else this.sentence(mark, a.contact.charged);
    }
  }
  answer(a, at) {
    const { q, rank } = this, { time, p, st } = q.g;
    const r = 2.7 * Math.sqrt(1 + st.area);
    const hit = { src: 'whirl', proc: 1, credit: 'cantor', guard: 2, knock: 0 };
    const call = second => {
      q.view.shade(at, r, second, true);
      this.after(.34, () => q.area(at, r, 1.25, hit));
    };
    this.singers--;
    logPath(q.g, 'cantor', 'payoff');
    q.garb?.send(at);
    call(false);
    if (rank >= 4 && a.gleam) this.after(.18, () => call(true));
    if (rank < 3) return;
    if (!this.answers || !(this.coda > time)) {
      this.answers = 0;
      this.coda = time + 8;
    }
    if (++this.answers < 3) return;
    this.answers = 0;
    this.after(.64, () => {
      q.view.finale?.(at, r * 1.5);
      q.area(at, r * 1.5, 2.2, { ...hit, stun: 1 });
      if (rank >= 5) {
        logPath(q.g, 'cantor', 'final');
        q.earn();
        hasten(p, 'night', 3);
      }
    });
  }
  breakRelic(charged, rolled = false) {
    const { q, relic, rank } = this, { p, st, time } = q.g;
    if (relic.until <= time || (!rolled && gap(p, relic) > relic.r)) return;
    this.relic = null;
    logPath(q.g, 'martyr', 'payoff');
    // Check the low-life threshold before paying out Stigmata.
    const repeat = rank >= 5 && (relic.red || lowLife(st, p));
    const blood = rank >= 4 && p.roar > 0;
    const hit = { src: 'roar', proc: 1, credit: 'bloodrelic', guard: 2 };
    q.view.shatter?.(relic);
    q.area(relic, relic.r, relic.red ? 3.4 : 2.1, hit, null, blood ? e => q.g.bleed(e) : null);
    if (rank >= 2) q.g.mend(st.life * (relic.red ? .1 : .04));
    if (rank >= 3 && charged) q.earn();
    if (blood) hasten(p, 'roar', 2);
    q.garb?.shatter(relic);
    if (repeat) {
      restoreDodge(st, p);
      this.after(.7, () => {
        logPath(q.g, 'martyr', 'final');
        q.area(relic, relic.r, 2.4, hit);
      });
    }
  }
  // Only the primary rite, shade or peal can supply evidence. In an area
  // select one witness after every ward, kill and interception is resolved.
  proof(foe, shade, suit) {
    const { q } = this;
    if (!foe || foe.dead) return;
    if (!q.witness && shade) this.accuse(foe, suit);
    if (q.witness !== foe) return;
    // A delayed shade paid for in another outfit may still hit, but
    // cannot write letters or charge the case opened by a new suit.
    if (q.garb && q.curse.suit === q.garb.token && suit !== q.garb.token) return;
    const added = this.write(q.curse);
    q.garb?.deliver(q.curse, added);
  }
  write(mark) {
    if (mark.proofs >= 3) return false;
    logPath(this.q.g, 'inquisitor', 'setup');
    mark.proofs = (mark.proofs || 0) + 1;
    return true;
  }
  accuse(foe, suit) {
    this.q.curse = { foe, borrowed: true, until: this.q.g.time + 6, suit };
    this.q.view.accuse(foe);
  }
  sentence(mark, charged) {
    const { q, rank } = this, { p, st } = q.g;
    const proofs = Math.min(3, (mark.proofs || 0) + (rank >= 4 && charged ? 1 : 0));
    if (!proofs) return;
    logPath(q.g, 'inquisitor', 'setup', proofs - (mark.proofs || 0));
    logPath(q.g, 'inquisitor', 'payoff');
    const at = point(mark.foe), r = 3.7 * Math.sqrt(1 + st.area);
    const hit = { src: 'chain', credit: 'inquisitor', proc: 1, guard: 2 };
    q.area(at, r, proofs * 1.45, hit);
    q.garb?.judge(mark, at, proofs);
    if (rank >= 3 && proofs >= 2) {
      restoreDodge(st, p);
      hasten(p, 'chain', 3);
    }
    if (rank >= 5 && proofs === 3) this.after(.5, () => {
      logPath(q.g, 'inquisitor', 'final');
      let nearest;
      q.area(at, r, 2.8, hit, null, e => {
        if (!e.dead && (!nearest || gap(e, at) < gap(nearest, at))) nearest = e;
      });
      if (nearest && !q.witness) this.accuse(nearest, mark.suit);
    });
  }
  update() {
    const { q } = this, { time, foes } = q.g;
    if (!this.voices) this.singers = 0;
    if (this.coda <= time) this.answers = 0;
    if (this.relic?.until <= time) this.relic = null;
    const mark = q.curse;
    if (this.id !== 'inquisitor' || this.rank < 2 || !mark?.foe.dead || mark.until <= time) return;
    let nearest, distance = 7;
    for (const foe of foes) if (targetable(foe)) {
      const d = gap(mark.foe, foe);
      if (d <= distance) { nearest = foe; distance = d; }
    }
    if (nearest) {
      mark.foe = nearest;
      q.view.accuse(nearest);
    }
  }
  buffs(list) {
    const { q } = this, { time } = q.g;
    if (this.voices) list.push({ id: 'cantor', name: 'Call and Response', n: this.singers, t: this.until - time });
    if (this.answers && this.coda > time) list.push({ id: 'night', name: 'Coda', n: this.answers + '/3', t: this.coda - time });
    if (this.relic?.until > time) list.push({ id: 'martyr', name: 'Blood Relic', n: this.relic.red ? '✦' : undefined, t: this.relic.until - time });
    if (q.witness && q.curse.proofs) list.push({ id: 'inquisitor', name: 'Proofs', n: q.curse.proofs });
  }
}
