// Like a path, each outfit lives for the lifetime of its casts. The firing
// mastery owns a pin, the whole familiar (all its legs), and any delayed hit.
import { HUNT_SETS } from './hunt_sets.js';
import { setOutfit, recordSet, recordFourPiece } from './set_effects.js';
import { bearing, flight, gap, point } from './arrow_paths.js';
import { anchored, targetable } from './chain_rules.js';
import { recoverLeap } from './combat_timing.js';
import { callFlock } from './hunting_birds.js';
import { sfx } from './audio.js';

const GOLD = 0xffc857, CORAL = 0xff7a55, SKY = 0x8fe0ff, WHITE = 0xffefd0;
const scale = g => Math.sqrt(1 + g.st.area);
function refund(g, um, skill, seconds) {
  const { p } = g;
  p.um = Math.min(100, p.um + um);
  if (skill === 'leap' && g.s.mods.leap === 'twice') recoverLeap(p, seconds, g.cdOf('leap'));
  else p.cds[skill] = Math.max(0, (p.cds[skill] || 0) - seconds);
}
function hit(g, e, credit, power, options) {
  if (!targetable(e)) return false;
  return g.hit(e, power, { credit, proc:true, arrow:true, knock:0, ...options });
}
export class BowSets {
  constructor(q) {
    this.q = q;
    this.worn = setOutfit(q.g, HUNT_SETS);
    this.keys = new Map();
    this.delayed = [];
  }
  changed() { return this.worn !== setOutfit(this.q.g, HUNT_SETS, this.worn); }
  get busy() { return this.perch || this.sights || this.sparks || this.keys.size || this.delayed.length; }
  get close() { return this.worn.foxfire === 4; }
  get inside() {
    return this.perch && this.perch.until > this.q.g.time && gap(this.perch, this.q.g.p) <= 3;
  }
  summons(third) { return this.worn.mews === 4 ? !third && this.inside : third; }
  ordinary() {
    return this.q.pins.filter(p => p.type === 'normal' && !p.locked && p.mastery === this.q.mastery);
  }
  gate(aim) {
    if (!aim || this.worn.portcullis !== 4 || this.q.feather || this.ordinary().length < 2) return null;
    return this.q.g.world.clampPos(point(aim), .12, false);
  }
  brand(foe) {
    if (!this.worn.turnkey || !foe || !targetable(foe)) return;
    const { g } = this.q, old = this.keys.get(foe);
    const n = Math.min(3, 1 + (old?.until > g.time ? old.n : 0));
    this.keys.set(foe, { n, until:g.time + 5 });
    g.fx.star(foe.x, 1.6, foe.z, .4 + .18*n, GOLD);
  }
  turn(shot, foe) {
    const { g } = this.q, brand = this.keys.get(foe);
    if (!brand || brand.until <= g.time || !shot.returning || !shot.call || shot.royal || shot.ghost || shot.spectral) return;
    this.keys.delete(foe);
    const { n } = brand, { debt } = shot.hitInfo, at = point(foe);
    recordSet(g, 'turnkey', n);
    hit(g, foe, 'turnkey', .85*n, { debt, launch:shot.from });
    if (this.worn.turnkey >= 3) refund(g, 4*n, 'chain', .75*n);
    if (this.worn.turnkey === 4 && n >= 2) {
      recordFourPiece(g, 'turnkey');
      const r = 3.5 * scale(g);
      g.fx.ring(at.x, at.z, r, GOLD, .3);
      g.fx.sparks(at.x, 1, at.z, 13, [GOLD, WHITE], 9);
      g.near(at.x, at.z, r, e => hit(g, e, 'turnkey', 1.8, { debt, guard:2, launch:at }));
      sfx('iron', 4);
    }
  }
  recall(home, debt, aimed) {
    if (!(this.worn.portcullis || this.worn.mews) || this.ordinary().length < 2) return;
    const { g } = this.q;
    if (this.worn.portcullis) {
      const r = 3.5 * scale(g);
      this.delayed.push({ ...home, at:g.time + .55, r, debt, gate:true, aimed });
      g.fx.ring(home.x, home.z, r, GOLD, .55);
    } else {
      this.perch = { ...home, until:g.time + 6 };
      callFlock(this.q, home, 1, .85, 'mews');
      recordSet(g, 'mews');
      g.fx.ring(home.x, home.z, 3, SKY, .36);
    }
  }
  familiar(shot, foe) {
    const { g } = this.q;
    if (this.worn.mews >= 3 && shot.hitInfo.credit === 'mews' && !shot.rewarded) {
      shot.rewarded = true;
      refund(g, 6, 'whirl', 1);
    }
    // Multiple legs and pierced bodies belong to one bird. Recall hawks,
    // perch hawks and the two reinforcements do not summon more birds.
    if (!this.worn.eyrie || !shot.familiar || shot.familiar.dived) return;
    shot.familiar.dived = true;
    this.delayed.push({ ...point(foe), at:g.time + .45, r:2 * scale(g) });
    g.fx.ring(foe.x, foe.z, 2 * scale(g), SKY, .45);
    if (this.worn.eyrie === 4) {
      const pins = this.ordinary();
      if (pins.length >= 3) for (const pin of pins.slice(0, 2)) callFlock(this.q, pin, 1, .9, 'eyrie');
    }
  }
  // Test the shot before damage. Only a landed hit actually spends the
  // bank, so an invulnerable body cannot swallow the two-spark release.
  snap(shot) {
    return this.close && shot.hitInfo.heavy && !shot.hitInfo.charged &&
      (shot.snap || this.sparks?.n === 2 && this.sparks.until > this.q.g.time && !shot.banked);
  }
  // Only the first eligible body on a piercing line can grant or spend a
  // charge. A mixed suit may have both banks, at opposite ends of the shot.
  release(shot, foe) {
    const { g } = this.q, info = shot.hitInfo;
    if (!info.sw || info.proc || shot.echo || shot.returning) return false;
    const d = gap(shot.from, foe);
    const far = this.worn.noonglass && d > 7;
    if (!far && !(this.worn.foxfire && d <= 5)) return false;
    if (info.heavy && info.charged && !far) this.sparks = null;
    if (shot.banked || (info.heavy && !!info.charged !== !!far)) return false;
    shot.banked = true;
    const key = far ? 'sights' : 'sparks', bank = this[key];
    const n = bank?.until > g.time ? bank.n : 0;
    if (!info.heavy) {
      this[key] = { n: Math.min(2, n + 1), until:g.time + (far ? 4 : 3) };
      g.fx.star(g.p.x, 1.85, g.p.z, .48 + .22*n, far ? GOLD : CORAL);
      return false;
    }
    if (!n) return false;
    this[key] = null;
    if (far) {
      recordSet(g, 'noonglass', n);
      hit(g, foe, 'noonglass', .45*n, { launch:shot.from });
      if (n === 2 && this.worn.noonglass >= 3) refund(g, 8, 'roar', 2);
      if (n === 2 && this.worn.noonglass === 4) {
        this.q.flights.push(flight(shot.from, shot.to, {
          speed:47, delay:.4, echo:true, outfit:this, width:.45, mult:shot.perfectMark ? 2.45 : 1.55,
          onRelease:() => recordFourPiece(g, 'noonglass'),
          hitInfo:{ proc:true, credit:'noonglass', knock:0 },
        }));
        g.fx.ring(shot.from.x, shot.from.z, 1.15, GOLD, .4);
      }
      return false;
    }
    // The completing critical is the arrow itself. Record it before the
    // fan, which may hit several more enemies on the same frame.
    shot.snap = n === 2 && this.close;
    if (shot.snap) recordFourPiece(g, 'foxfire');
    recordSet(g, 'foxfire');
    const { from } = shot, yaw = bearing(from, shot.to), r = 5 * scale(g);
    g.near(from.x, from.z, r, e => {
      if (e === foe || Math.cos(bearing(from, e) - yaw) >= .5) hit(g, e, 'foxfire', .6*n, { launch:from });
    });
    g.fx.slash?.(from.x, .8, from.z, yaw, r, 2*Math.PI/3, 1, { c:CORAL, c2:GOLD, tilt:.08 });
    g.fx.sparks(foe.x, .75, foe.z, n*6, [CORAL, GOLD, WHITE], 8);
    sfx('iron', 2);
    if (this.worn.foxfire >= 3) refund(g, 5*n, 'whirl', n);
    return;
  }
  update() {
    const { g } = this.q;
    for (const [e, mark] of this.keys) if (mark.until <= g.time || !targetable(e)) this.keys.delete(e);
    if (this.perch?.until <= g.time) this.perch = null;
    if (this.sights?.until <= g.time) this.sights = null;
    if (this.sparks?.until <= g.time) this.sparks = null;
    for (let i = this.delayed.length - 1; i >= 0; i--) {
      const at = this.delayed[i];
      if (at.at > g.time) continue;
      this.delayed.splice(i, 1);
      const { x, z, r, debt, gate } = at;
      recordSet(g, gate ? 'portcullis' : 'eyrie');
      if (gate && at.aimed) recordFourPiece(g, 'portcullis');
      let landed = false;
      g.near(x, z, r, e => {
        if (!gate) {
          if (hit(g, e, 'eyrie', 1.05, { launch:at })) landed = true;
        } else {
          const iron = this.worn.portcullis >= 3;
          hit(g, e, 'portcullis', 1.4, { debt, guard:iron ? 3 : 1, stun:iron && !anchored(e) ? 1 : 0, launch:at });
        }
      });
      if (landed && this.worn.eyrie >= 3) refund(g, 5, 'leap', 1);
      g.fx.ring(x, z, r, gate ? GOLD : SKY, .22);
      g.fx.sparks(x, .35, z, 12, [gate ? GOLD : SKY, WHITE], 8);
      if (gate) { g.shake(.09); sfx('iron', 4); }
      else g.fx.star(x, .65, z, 1.2, SKY);
    }
  }
  buffs(list) {
    const { time } = this.q.g;
    if (this.keys.size) {
      let best;
      for (const mark of this.keys.values()) if (!best || mark.n > best.n) best = mark;
      list.push({ id:'turnkey', name:'Keys on one foe', n:best.n, t:best.until - time });
    }
    if (this.sights) list.push({ id:'noonglass', name:'Meridian sights', n:this.sights.n, t:this.sights.until - time });
    if (this.sparks) list.push({ id:'foxfire', name:'Fox sparks', n:this.sparks.n, t:this.sparks.until - time });
    if (this.perch) list.push({ id:'mews', name:this.inside ? 'On the perch' : 'Return to the perch', t:this.perch.until - time });
  }
}
