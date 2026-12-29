// The six distant stars change the cost, reach or timing of an existing
// skill. Each modifier belongs to one paid cast, including its later hits.
import { along, bearing, crosses, point } from './arrow_paths.js';
import { anchored, targetable } from './chain_rules.js';
import { sfx } from './audio.js';
import { judgementView, choirView } from './arena_view.js';

const GOLD = 0xffd478, PEARL = 0xfff4ce, INK = 0x170c2e;
const scale = g => Math.sqrt(1 + g.st.area);

export function armCrown(g, a) {
  const s = g.st;
  if (a.id === 'fissure') a.ram = !!s.ram;
  if (a.id === 'whirl') a.flywheel = !!s.flywheel;
  if (a.id === 'chain') a.single = !!s.lastHook;
  if (a.id === 'leap') a.gate = !!s.narrowGate;
  if (a.id === 'roar') a.warChoir = !!s.warChoir;
  if (a.id === 'night' && s.judgement)
    a.judgement = { attempt: a.school.attempt, debt: a.debt, targets: new WeakSet(), until: 0 };
}

export function ram(g, a, at) {
  const p = g.p;
  if (!a.ram || p.dodges < 1) return;
  p.dodges = Math.min(g.st.motion ? 2 : 1, p.dodges) - 1;
  const r = 4.4 * scale(g);
  g.fx.crest(at.x, at.z, 1.1, r, 2, 0x6d3a11, GOLD, { of: 2, dur: .45 });
  g.boom(at.x, at.z, r, 2.3, { credit: 'ram', src: 'fissure', proc: 1, guard: 3, c: GOLD, debt: a.debt });
}

export function gateSwords(g, a) {
  const r = 2.5 * scale(g);
  for (const k of [0, 1])
    g.skySword(k ? a.x1 : a.x0, k ? a.z1 : a.z0, 2.8, r, 1.35, .34,
      { school: a.school, debt: a.debt, credit: 'narrowGate' });
}

// Steer the release on the same input as Catherine Wheel. A dodge or
// another skill cancels the charge. Only a natural release sends the cut.
export function flywheel(g, a, aim) {
  const { fx, p } = g, from = point(p);
  const f = bearing(from, aim), len = 10, width = 1.55 * scale(g);
  const to = along(from, f, len);
  fx.lance(from.x, from.z, f, len, width * 2, INK, PEARL, { y: .72, dur: .48 });
  fx.groove((from.x + to.x) / 2, (from.z + to.z) / 2, f, width * 2, len, INK, GOLD, 5, .5);
  for (const e of [...g.foes]) if (targetable(e) && crosses(from, to, e, e.r + width))
    g.hit(e, 2.1, { credit: 'flywheel', src: 'whirl', proc: 1, launch: from, debt: a.debt, knock: 8 });
  sfx('greatsword', 1);
}

// A new Roar replaces the old ring, even if the player swapped forms.
export function warChoir(g, a) {
  const { p, fx } = g, attempt = a.school.attempt;
  const choir = attempt.choir = a.warChoir ? { r: 3.6 * scale(g), seen: new WeakSet() } : null;
  if (!choir) return;
  const alive = () => !p.dead && p.arena?.attempt === attempt && attempt.choir === choir && p.roar > 0;
  choirView(g, choir, alive);
  g.tasks.push(() => {
    if (!alive()) return false;
    g.near(p.x, p.z, choir.r, e => {
      if (choir.seen.has(e) || !targetable(e)) return;
      choir.seen.add(e);
      fx.arc(e.x, .85, e.z, bearing(p, e), e.r + 1, Math.PI * 1.4, 1, INK, PEARL, { dur: .32 });
      g.hit(e, 1.8, { credit: 'warChoir', src: 'roar', proc: 1, stun: anchored(e) ? 0 : .85, knock: 0 });
    });
    return true;
  });
}

// The first surviving victim starts a shared window. More swords from
// Rain, Retinue or Crossroads may add targets but cannot renew the mark.
export function judge(g, token, foe) {
  const { attempt, targets } = token;
  if (g.p.arena?.attempt !== attempt || foe.hp <= 0 || targets.has(foe)) return;
  if (!token.until) {
    token.until = g.time + 5;
    attempt.judgement = token;
  }
  if (attempt.judgement !== token || g.time >= token.until) return;
  targets.add(foe);
  judgementView(g, token, foe);
}

export function claimJudgement(g, foe) {
  const attempt = g.p.arena.attempt, token = attempt.judgement;
  if (!token || token.until <= g.time || !token.targets.has(foe)) return;
  attempt.judgement = null;
  g.skySword(foe.x, foe.z, 3.8, 3.45 * scale(g), 6.5, .42,
    { school: g.p.arena, credit: 'judgement', debt: token.debt, proc: 1 });
}
