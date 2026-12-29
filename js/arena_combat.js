// Discipline is transient. A cast carries the school that launched it so
// an arrow-like return, a late hook or a cancelled swing cannot fill a new
// school's resources. Normal skill effects may finish after a respec.
import { logPath } from './path_record.js';
import { recordFourPiece } from './set_effects.js';
import { pathId, pathRank } from './paths.js';
import { along, bearing, crosses, gap, point } from './arrow_paths.js';
import { anchored, haul, targetable } from './chain_rules.js';
import { recoverLeap } from './combat_timing.js';
import { sfx } from './audio.js';
import { shadeBlade, revealCuts, showSeals } from './arena_view.js';
import { arenaOutfit, setBuffs, insideKeep, raiseKeep, armLance, pierce, breachBlast,
  markSwing, followSwing, plantRose, callMoon, lightLanterns } from './arena_set_combat.js';

const GOLD = 0xffd47a, PEARL = 0xfff3cb, INK = 0x190f30, LILAC = 0xcfaaff, ROSE = 0xff9bc1;
const live = (g, school) => !g.p.dead && school && school === g.p.arena;
const ready = (g, a, path) => live(g, a?.school) && a.school.path === path;
const guarded = (g, a) => !a?.fired && !a?.blocked && (a?.id === 'fissure' ||
  (a?.id === 'attack' && (a.n === 2 || (a.school.outfit.sunkeep >= 3 && insideKeep(g)))));
const underBanner = (p, time) => p.standard?.until > time && p.roar > 0 && gap(p, p.standard) <= p.standard.r;

export function syncArena(g) {
  const { p, s } = g;
  if (!p || p.dead) return;
  if (s?.job !== 'gladiator') {
    if (p.arena) p.arena = p.standard = null;
    return;
  }
  const path = pathId(s), rank = pathRank(s, path), last = p.arena, outfit = arenaOutfit(g, last?.outfit);
  if (last?.path === path && rank >= last.rank && last.outfit === outfit) {
    last.rank = rank;
    return;
  }
  if (p.act?.guardFx) g.fx.kill(p.act.guardFx);
  p.arena = {
    path, rank, outfit, attempt: last?.attempt ?? {}, seals: 0, until: 0,
    cuts: new Map(), shades: [], harvestAt: 0,
  };
}

export function prepareArena(g, a) {
  const p = g.p, school = p.arena;
  if (!school) return;
  a.school = school;
  if (school.outfit.breach) {
    if (a.id === 'dodge') armLance(g, school);
    if (a.id === 'fissure' && school.lanceUntil > g.time) a.lance = school.lanceUntil;
  }
  if (school.outfit.wake && a.id === 'whirl') a.waiting = school.shades.slice();
  if (school.path === 'castellan' && guarded(g, a)) {
    const guard = g.fx.rise(p, g.hero.face, 1.25, 1.45, 1.5, 0x573317, GOLD, 1, 1,
      a.id === 'attack' ? a.dur * a.at + .52 : a.dur * a.at, .08);
    a.guardFx = guard;
  }
  if (school.path === 'revenant' && (a.id === 'dodge' || (a.id === 'leap' && school.rank >= 2))) {
    const shadow = { ...point(p), until: g.time + 4 };
    const { shades } = school;
    if (shades.length >= (school.rank >= 4 ? 2 : 1)) shades.shift();
    shades.push(shadow);
    logPath(g, 'revenant', 'setup');
    shadeBlade(g, shadow, () => live(g, school) && shades.includes(shadow));
  }
}

export function arenaBuffs(g, list) {
  const { p, time } = g, school = p?.arena;
  if (!school || p.dead) return;
  if (school.seals && school.until > time)
    list.push({ id: 'castellan', name: school.outfit.breach === 4 ? 'Lance Reprisal' : 'Reprisal',
      n: school.seals, t: school.until - time });
  let mark;
  for (const [e, cut] of school.cuts) {
    if (e.dead || cut.until <= time) continue;
    if (!mark || cut.n > mark.n || (cut.n === mark.n && cut.until > mark.until)) mark = cut;
  }
  if (mark) {
    const loom = school.outfit.loom;
    const name = loom === 4 ? 'Swing to harvest' : loom ? 'Thread ready' : 'Notches to harvest';
    list.push({ id: loom ? 'loom' : 'bloodletter', name, n: mark.n, t: mark.until - time });
  }
  const shades = school.shades.filter(s => s.until > time);
  if (shades.length) list.push({ id: 'revenant', name: school.outfit.wake === 4 ? 'Spin to command' : 'Shade blades',
    n: shades.length, t: shades[0].until - time });
  setBuffs(g, school, list);
  if (underBanner(p, time)) list.push({ id: 'star-arm-c', name: 'Under the standard', n: '−25%' });
  if (p.act?.flywheel) list.push({ id: 'whirl', name: 'The Flywheel', n: Math.min(4, p.act.n) + '/4' });
  const markOfKing = school.attempt.judgement;
  if (markOfKing?.until > time && g.foes.some(e => !e.dead && markOfKing.targets.has(e)))
    list.push({ id: 'night', name: 'King’s Judgement', t: markOfKing.until - time });
}

function seal(g, school) {
  const { p, time, fx } = g;
  const n = school.until > time ? school.seals : 0;
  school.seals = Math.min(n + 1, school.rank >= 3 ? 2 : 1);
  logPath(g, 'castellan', 'setup', school.seals - n);
  school.until = time + 6;
  fx.ring(p.x, p.z, 1.9, GOLD, .28);
  fx.sparks(p.x, 1.3, p.z, 8, [GOLD, PEARL], 7);
  if (!n) showSeals(g, p, school);
}

export function arenaPerfect(g) {
  const { act } = g.p;
  if (ready(g, act, 'castellan') && act.school.rank >= 2) seal(g, act.school);
}

// Called only for a real enemy contact after misses and invulnerability.
// The same timing works on an invulnerable practice deck.
export function arenaGuard(g) {
  const { p, time } = g, a = p.act;
  const factor = (underBanner(p, time) ? .75 : 1) * (insideKeep(g) ? .8 : 1);
  if (!ready(g, a, 'castellan') || !guarded(g, a)) return factor;
  a.blocked = true;
  g.fx.kill(a.guardFx);
  seal(g, a.school);
  g.num(p, 'Braced', 'ward');
  sfx('guardbreak', .55);
  return factor * .4;
}

export function fireLance(g, a, f) {
  if (!ready(g, a, 'castellan') || !a.lance || a.lance !== a.school.lanceUntil) return;
  const { school } = a, at = pierce(g, school, f);
  if (!at || school.outfit.breach < 3) return;
  seal(g, school);
  if (school.outfit.breach === 4) reprisal(g, school, at);
}

function reprisal(g, school, at) {
  const { p, fx, time } = g;
  const n = school.seals;
  if (!n || school.until <= time) return;
  school.seals = 0;
  logPath(g, 'castellan', 'payoff');
  const { x, z } = at, r = 3.7 * Math.sqrt(1 + g.st.area);
  fx.blast(x, z, r, 0x4d230e, GOLD, .36);
  fx.crest(x, z, .3, r, 1.8, 0x8a5a1e, PEARL, { dur: .38, of: 1 });
  sfx('thunder', .65);
  g.near(x, z, r, e => g.hit(e, n * 2.1, { credit: 'reprisal', proc: 1, guard: 2, knock: 3 }));
  if (school.outfit.sunkeep) raiseKeep(g, school, at, n);
  if (school.outfit.breach === 4) breachBlast(g, at, n, r);
  if (school.rank >= 2) p.um = Math.min(100, p.um + 8 * n);
  if (school.rank >= 4) {
    for (const id of ['chain', 'leap']) if (p.cds[id] > 0) p.cds[id] = Math.max(0, p.cds[id] - n * 1.5);
    if (g.s.mods.leap === 'twice') recoverLeap(p, n * 1.5, g.cdOf('leap'));
  }
  if (n !== 2 || school.rank < 5) return;
  fx.seal(x, z, r * 1.25, .6, GOLD);
  g.after(.5, () => {
    if (!live(g, school)) return;
    for (let i = 0; i < 10; i++) {
      const q = along(at, i * Math.PI / 5, r);
      fx.spike(q.x, q.z, i % 2 ? .75 : 1.1, 0, { yaw: i * Math.PI / 5, lean: -.17 });
    }
    logPath(g, 'castellan', 'final');
    g.boom(x, z, r * 1.25, 3.2, { credit: 'reprisal', proc: 1, c: GOLD, lift: 6 });
  });
}

function notch(g, school, foe) {
  if (foe.dead || foe.hp <= 0) return;
  const cut = school.cuts.get(foe);
  if (!(cut?.until > g.time && cut.n >= 3)) logPath(g, 'bloodletter', 'setup');
  if (cut && cut.until > g.time) {
    cut.n = Math.min(3, cut.n + 1);
    cut.until = g.time + 5;
    return;
  }
  // Dead or expired marks are also pruned without relying on the HUD.
  if (school.cuts.size >= 24) {
    for (const [e, mark] of school.cuts) if (e.dead || mark.until <= g.time) school.cuts.delete(e);
  }
  const mark = { n: 1, until: g.time + 5 };
  school.cuts.set(foe, mark);
  revealCuts(g, school, foe, mark);
}

function ledger(g, school, foe) {
  logPath(g, 'bloodletter', 'final');
  const at = point(foe), others = [];
  g.near(at.x, at.z, 6, e => {
    if (e !== foe && targetable(e)) others.push(e);
  });
  const targets = others.length ? others.sort((a, b) => gap(a, at) - gap(b, at)).slice(0, 3) : [foe];
  for (const e of targets) {
    const f = bearing(at, e);
    if (e === foe) g.fx.arc(at.x, 1, at.z, f, e.r + 1.6, 5, -1, 0x550f35, ROSE);
    else g.fx.lance(at.x, at.z, f, Math.max(.01, gap(at, e)), .65, 0x550f35, ROSE);
    g.after(.18, () => {
      if (!live(g, school) || !targetable(e) || gap(at, e) > 7 + e.r) return;
      if (g.hit(e, 1.6, { credit: 'harvest', proc: 1, knock: 0 })) notch(g, school, e);
    });
  }
}

// This runs after the ward and phase floor have had their say. Only manual
// casts send an action. No proc can pay for itself or re-open a notch.
export function arenaContact(g, a, e) {
  if (!live(g, a.school)) return;
  // A broken opponent turns the same attack input into an execution.
  // Keep the hero's school on that primary blow, never on its splash.
  const sword = a.id === 'attack' || a.id === 'execute';
  if (sword && (!a.contact || a.tgt === e)) a.contact = point(e);
  const school = a.school;
  if (a.waiting?.length) {
    const blades = lightLanterns(g, a, e);
    if (blades.length) {
      // Finish the Whirlwind hit first. A second foe in the same spin
      // cannot call the blades again or borrow shades from a later roll.
      const at = point(e);
      g.after(0, () => { if (live(g, school)) command(g, school, at, blades); });
    }
  }
  if (school.path !== 'bloodletter') return;
  if (sword || (school.rank >= 4 && (a.id === 'fissure' || a.id === 'leap'))) {
    if (a.cut?.has(e)) return;
    (a.cut ??= new Set()).add(e);
    if (sword) markSwing(g, a, e);
    if (!sword || school.outfit.loom !== 4) return notch(g, school, e);
  } else if (a.id === 'chain' || a.id === 'whirl') {
    if (school.outfit.loom === 4) return notch(g, school, e);
  } else return;
  const cut = school.cuts.get(e);
  if (!cut || cut.until <= g.time) return;
  school.cuts.delete(e);
  // Let the original hook finish first, including Severance, guard break,
  // kill credit and removal. A fresh bleed must not be severed by this hook.
  g.after(0, () => {
    if (!live(g, school)) return;
    const n = cut.n;
    logPath(g, 'bloodletter', 'payoff');
    if (sword && school.outfit.loom === 4) recordFourPiece(g, 'loom');
    g.fx.claws(e.x, e.z, bearing(g.p, e), e.r + 1.5, 2.1, 0x510b34, ROSE, .36);
    if (n === 3 && school.rank >= 3 && g.time >= school.harvestAt) {
      school.harvestAt = g.time + 1;
      g.p.um = Math.min(100, g.p.um + 12);
      g.mend(g.st.life * .02);
      g.num(g.p, 'Harvest', 'heal');
      if (school.rank >= 5) ledger(g, school, e);
    }
    if (!targetable(e)) return;
    if (g.hit(e, 1.1 * n, { credit: 'harvest', proc: 1, knock: 0 }) && n >= 2 && !e.dead) {
      if (school.rank >= 2) g.bleed(e);
      if (school.outfit.roseglass) plantRose(g, school, e, n);
    }
  });
}

function shadeLine(g, from, to, power, width) {
  const f = bearing(from, to), d = Math.max(.01, gap(from, to));
  g.fx.lance(from.x, from.z, f, d, width * 2, INK, LILAC, { y: 1.1, dur: .34 });
  g.fx.groove((from.x + to.x) / 2, (from.z + to.z) / 2, f, width, d, INK, LILAC, 3, .45);
  let hit;
  for (const e of [...g.foes]) if (targetable(e) && crosses(from, to, e, width + e.r)) {
    if (g.hit(e, power, { credit: 'afterblade', proc: 1, launch: from, knock: 1 }) &&
        (!hit || gap(e, to) < gap(hit, to))) hit = point(e);
  }
  return hit;
}

function converge(g, school, at) {
  const r = 3.8 * Math.sqrt(1 + g.st.area);
  g.fx.pool(at.x, at.z, r, .7);
  let remaining = .6;
  g.tasks.push(dt => {
    if (!live(g, school)) return false;
    g.near(at.x, at.z, r * 1.25, e => {
      if (targetable(e) && !anchored(e)) haul(g.world, e, at, 6 * Math.min(dt, remaining), e.r);
    });
    remaining -= dt;
    if (remaining > 1e-9) return true;
    logPath(g, 'revenant', 'final');
    g.boom(at.x, at.z, r, 3.3, { credit: 'afterblade', proc: 1, c: LILAC });
    return false;
  });
}

function rewardShade(g, school, hit, from, to) {
  logPath(g, 'revenant', 'payoff');
  if (school.rank >= 2) g.p.um = Math.min(100, g.p.um + 10);
  if (school.outfit.parallax) callMoon(g, school, hit, bearing(from, to));
}

// Aim at the swing's point of contact, even on a miss. A distant shade
// can still reach across the gap, but the cut itself is capped at 13 m.
export function wieldShade(g, a, at) {
  if (!ready(g, a, 'revenant')) return;
  const school = a.school;
  if (!school.shades.length || school.outfit.wake === 4) return;
  command(g, school, at, school.shades.splice(0).filter(shade => shade.until > g.time));
}

function command(g, school, at, shades) {
  let arrived = 0;
  const width = 1.25 * Math.sqrt(1 + g.st.area);
  for (const shade of shades) {
    const d = gap(shade, at);
    if (d <= 13) arrived++;
    const to = d <= 13 ? at : along(shade, bearing(shade, at), 13);
    const hit = shadeLine(g, shade, to, 2.05, width);
    if (hit) rewardShade(g, school, hit, shade, to);
    if (school.rank >= 3) g.after(.4, () => {
      if (!live(g, school)) return;
      const back = shadeLine(g, to, shade, 1.15, width);
      if (!hit && back) rewardShade(g, school, back, to, shade);
    });
  }
  if (arrived === 2 && school.rank >= 5) converge(g, school, at);
}

export function arenaSwing(g, a, x, z) {
  const at = a.contact || (a.tgt && gap(g.p, a.tgt) < 5 ? point(a.tgt) : { x, z });
  if (ready(g, a, 'castellan') && a.contact) {
    if (a.gleam && a.school.rank >= 3) seal(g, a.school);
    if (a.school.outfit.breach !== 4) reprisal(g, a.school, at);
  } else if (ready(g, a, 'bloodletter')) followSwing(g, a, notch);
  else wieldShade(g, a, at);
}
