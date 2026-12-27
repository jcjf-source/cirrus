// The equipped item grants the effect. Only the current voyage owns its timers.
// These hooks use existing attacks and damage resolution, never a second cast.
import { SIGNATURES } from './spoils.js';

export function signatureDamage(g, e, hit) {
  const { signature: sig } = g.st, w = g.pw;
  if (hit.src === 'fissure' && sig.pascal && w.landing > g.time) return 1.35;
  if (hit.src === 'whirl') {
    const flock = sig.doves && w.near >= 3 ? 1.3 : 1;
    return sig.widow && w.silk > g.time ? flock * 1.4 : flock;
  }
  if (sig.gleaner && hit.sw > 1.5 && e.bleed > 0) return 1.45;
  return 1;
}

export function signatureHit(g, e, damage, hit) {
  // Echo the resolved damage once. harm() can't generate another swing or skill.
  if (g.st.signature.guest && hit.sw > 1.5 && !hit.proc && !hit.dot) {
    g.after(0.6, () => g.harm(e, damage * 0.45, 'borrowed'));
  }
}

export function signatureKill(g) {
  const { p, pw, st, time } = g;
  if (!st.signature.banquet || !(p.roar > 0) || pw.feast > time || p.dead) return;
  pw.feast = time + 1;
  p.um = Math.min(100, p.um + 6);
  g.heal(st.life * 0.02, 1);
}

export function signatureFire(g, action) {
  const { signature: sig } = g.st, p = g.p;
  if (sig.aurelienne && action.gleam) {
    for (const key of ['night', 'roar']) if (p.cds[key] > 0) p.cds[key] = Math.max(0, p.cds[key] - 2);
  }
  if (sig.stag && action.id === 'roar') {
    let nearby = 0;
    g.near(p.x, p.z, 8, (e) => {
      g.bleed(e);
      nearby++;
    });
    p.um = Math.min(100, p.um + 5 * Math.min(nearby, 5));
  }
}

export function signatureLand(g) {
  const { p, st, pw, time } = g;
  if (st.signature.pascal) pw.landing = time + 3;
  if (st.signature.pippin && p.hp < st.life / 2 && !(pw.seed > time) && !p.dead) {
    pw.seed = time + 8;
    g.heal(st.life * 0.1);
  }
}

export function signatureBuffs(g, list) {
  const { st, pw, time } = g;
  for (const [id, end] of [['pascal', pw.landing], ['widow', pw.silk], ['parasol', pw.shade], ['pippin', pw.seed]]) {
    if (st.signature[id] && end > time) {
      const name = SIGNATURES[id].name + (id === 'pippin' ? ' recharging' : '');
      list.push({ id, boss: true, name, t: end - time });
    }
  }
  if (st.signature.doves && pw.near >= 3) list.push({ id: 'doves', boss: true, name: SIGNATURES.doves.name, n: '+30%' });
}
