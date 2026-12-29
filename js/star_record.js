// An attempt keeps only counts and amounts. The same hit may qualify
// for several stars. Never infer extra damage by reversing a multiplier:
// shield breaks, executions and phase floors would all bias that number.
import { SKILLS, skillsFor } from './data.js';
import { HUNT } from './hunting_skills.js';
import { PENITENT } from './penitent_skills.js';
import { lowLife } from './star_combat.js';

const empty = {
  cK: { hits: 0, finishing: 0, damage: 0 },
  hK: { softened: 0, braced: 0 },
  tK: { dodges: 0, last: 0, criticals: 0 },
  pK: { heavy: 0, damage: 0 },
  eK: { boosted: 0, damage: 0, softened: 0 },
  eK2: { saved: 0, casts: 0 },
  bK: { paid: 0, damage: 0 },
  bK2: { bleeds: 0, damage: 0 },
  wK: { loud: 0, quiet: 0, extended: 0 },
  wK2: { drinks: 0, granted: 0 },
  dK: { damage: 0, lost: 0 },
  dK2: { charges: 0, saved: 0 },
};
export const keystones = Object.keys(empty);
// Live attempts belong to the active page's hero. Do not label a saved
// fourth arrow as damage mitigated or a feather as armour sacrificed.
function freshRow(k, book = SKILLS) {
  if (book === HUNT && (k === 'hK' || k === 'dK')) return { calls: 0, hits: 0, damage: 0 };
  if (book === PENITENT && k === 'dK') return { voices: 0, hits: 0, damage: 0 };
  return { ...empty[k] };
}

export class StarRecord {
  // Read only by the in-game guide. Keep these observations separate
  // from equipped effects so they never count as uses or enter exports.
  observed = { hooks: 0, nightSpend: 0, flasks: 0, ordinary: 0, low: 0, roar: 0, finish: 0, skills: 0 };
  // Register a new setup mid-attempt without discarding earlier actions.
  wear(talents) {
    for (const k of keystones) if (talents[k]) this.row(k);
  }
  row(k) {
    return this[k] ??= freshRow(k);
  }
  recall(count, feather, stats) {
    const seen = this.observed;
    if (count >= 3) seen.fullCalls = (seen.fullCalls || 0) + 1;
    if (stats.quiver && count > 3) this.row('hK').calls += count - 3;
    if (feather) this.row('dK').calls++;
  }
  strike(s, p, o, lowTarget, landed, foe) {
    const seen = this.observed, low = lowLife(s, p);
    if (lowTarget) seen.finish += landed;
    if (low) seen.low += landed;
    if (p.roar > 0) seen.roar += landed;
    if (SKILLS[o.src]) seen.skills += landed;
    if (o.src === 'chain' && !o.proc && !o.dot && foe?.hp > 0 && foe.bleed >= 0.5) seen.hooks++;
    if (s.headsman) {
      const row = this.row('cK');
      row.hits++;
      if (lowTarget) {
        row.finishing++;
        row.damage += landed;
      }
    }
    if (o.motion) this.row('tK').criticals++;
    if (o.credit === 'fourth') {
      const row = this.row('dK');
      row.hits++;
      row.damage += landed;
    }
    if (o.feather || o.saved) {
      for (const k of ['dK','hK']) {
        if (k === 'dK' ? !o.feather : !o.saved) continue;
        const row = this.row(k);
        row.hits++;
        row.damage += landed;
      }
    }
    if (s.perfect && o.sw > 1.5) {
      const row = this.row('pK');
      row.heavy++;
      row.damage += landed;
    }
    if (s.eclipse && low) {
      const row = this.row('eK');
      row.boosted++;
      row.damage += landed;
    }
    if (s.blood && SKILLS[o.src]) this.row('bK').damage += landed;
    if (o.credit === 'severance') {
      const row = this.row('bK2');
      row.bleeds++;
      row.damage += landed;
    }
    if (s.darling) this.row('wK')[p.roar > 0 ? 'loud' : 'quiet'] += landed;
    if (s.naked) this.row('dK').damage += landed;
  }
  wound(s, p, src, damage, lethal) {
    if (s.naked) this.row('dK').lost += Math.min(damage, p.hp);
    // Lethal moves bypass both forms of damage mitigation.
    if (lethal) return;
    if (damage > 0) this.observed.ordinary++;
    if (s.immovable) {
      const row = this.row('hK');
      row.softened++;
      if (damage > 0 && src?.x !== undefined && (!p.act || p.act.id === 'attack')) row.braced++;
    }
    if (s.eclipse && lowLife(s, p)) this.row('eK').softened++;
  }
  roll(charges) {
    const row = this.row('tK');
    row.dodges++;
    if (charges === 1) row.last++;
  }
  refund(charges, seconds) {
    const row = this.row('dK2');
    row.charges += charges;
    row.saved += seconds;
  }
  paid(life, seconds, duringNight = 0) {
    this.observed.nightSpend += duringNight;
    if (life > 0) this.row('bK').paid += life;
    if (seconds > 0) this.row('eK2').saved += seconds;
  }
  drink(seconds, before) {
    if (before <= 7) this.observed.flasks++;
    if (seconds == null) return;
    const row = this.row('wK2');
    row.drinks++;
    row.granted += seconds;
  }
}

// Include unused opening keystones, even in an attempt with no hits.
// A previous build can contain an entirely different set of stars.
export function starRows(r) {
  const rows = {};
  if (r) for (const k of keystones) {
    if (r.keystones?.[k]) rows[k] = { ...r.keystones[k] };
    else if (r.profile?.stars?.includes(k) || r.court?.profile?.stars?.includes(k))
      rows[k] = freshRow(k, r.profile?.job ? skillsFor(r.profile) : SKILLS);
  }
  return rows;
}
