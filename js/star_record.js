// An attempt keeps only counts and amounts. The same hit may qualify
// for several stars. Never infer extra damage by reversing a multiplier:
// shield breaks, executions and phase floors would all bias that number.
import { SKILLS } from './data.js';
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

export class StarRecord {
  // Register a new setup mid-attempt without discarding earlier actions.
  wear(talents) {
    for (const k of keystones) if (talents[k]) this.row(k);
  }
  row(k) {
    return this[k] ??= { ...empty[k] };
  }
  strike(s, p, o, lowTarget, landed) {
    if (s.headsman) {
      const row = this.row('cK');
      row.hits++;
      if (lowTarget) {
        row.finishing++;
        row.damage += landed;
      }
    }
    if (o.motion) this.row('tK').criticals++;
    if (s.perfect && o.sw > 1.5) {
      const row = this.row('pK');
      row.heavy++;
      row.damage += landed;
    }
    if (s.eclipse && lowLife(s, p)) {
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
  paid(life, seconds) {
    if (life > 0) this.row('bK').paid += life;
    if (seconds > 0) this.row('eK2').saved += seconds;
  }
  drink(seconds) {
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
    else if (r.profile?.stars?.includes(k) || r.court?.profile?.stars?.includes(k)) rows[k] = { ...empty[k] };
  }
  return rows;
}
