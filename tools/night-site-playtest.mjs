// Run with tools/playtest.mjs in a temporary Practice crew. Walking uses
// real interaction ranges. Damage to the wardens is scripted.
import { REGIONS } from '../js/atlas.js';
import { strikeScenery, swingTargets } from '../js/partitions.js';
import { champions, procession, tideGuards } from '../js/sites.js';
import { routeStatus } from '../js/mission_status.js';

export const nightMissions = ['lamps', 'stair'].flatMap(key =>
  REGIONS[key].filter(n => !n.boss).map(n => n.id));

export function checkNightSite({ g, node, walk, until, step, check }) {
  const o = g.objective, { B, lamps } = o;
  const previous = g.world.lay.P[g.bossAt - 1];
  const strike = q => strikeScenery(g, q.x, q.z, 0.35);
  const tick = n => { for (let i = 0; i < n; i++) step(); };
  function swing(q) {
    walk(q, 2.5);
    const saved = { touch: g.in.touch, mx: g.in.mx, my: g.in.my };
    Object.assign(g.in, { touch: true, mx: 0, my: 0 });
    g.hero.face = 0;
    g.start('attack');
    Object.assign(g.in, saved);
    check(g.p.act?.tgt === q, 'the blade did not turn to the nearest bell');
  }
  check(o.night && o.local && o.lamps === (node.realm === 'lamps') && !o.drill, 'wrong mission');
  const kinds = pack => g.foes.filter(e => e.pack === pack).map(e => e.kind);
  const entries = o.pieces;
  if (node.key === 'arrival') {
    check(o.locked && o.plots.length === (lamps ? 3 : 2), 'missing landing fixtures');
    until(() => o.quiet > 1.24, 'arrival guards');
    check(!g.s.finished && g.objectiveTarget() === o.goal, 'landing cleared before ritual');
    const [a, b] = o.plots.filter(q => q !== o.source);
    if (lamps) {
      walk(o.source);
      step();
      check(o.carry > 0 && o.goal !== o.source, 'failed to lift a flame');
      walk(previous);
      step();
      check(!o.carry, 'fire carried across a bridge');
      walk(a);
      step();
      check(!a.done && o.goal === o.source, 'empty-handed lamp');
      walk(o.source);
      step();
      walk(B, 3.6);
      tick(213);
      check(!o.carry && !a.done && !b.done, 'flame must expire');
      walk(o.source);
      step();
      walk(a);
      step();
      check(a.done && !b.done && !o.carry && o.locked, 'a single spark filled both lamps');
      walk(o.source);
      step();
      g.die();
      step();
      g.revive();
      walk(b);
      step();
      check(!o.carry && a.done && !b.done, 'death must only snuff the carried flame');
      walk(o.source);
      step();
      walk(b);
      step();
    } else {
      strikeScenery(g, a.x, a.z + 2, 3, 0);
      check(!a.done, 'a missed swing rang the bell');
      swing(a);
      until(() => a.done, 'first bell');
      check(!b.done && !swingTargets(g).includes(a), 'a finished bell still attracts attacks');
      swing(b);
      until(() => b.done, 'second bell');
    }
    until(() => g.bossDead, 'tithe paid');
    check(a.done && b.done && entries.every(it => it.dead), 'landing left a fixture behind');
  } else if (node.key === 'watch') {
    const a = g.shrine;
    check(!o.plots.length && !a.on, 'dormant altar spawned active props');
    walk(a, a.wide + 0.7);
    until(() => a.on, 'altar wake');
    check(o.plots.length === 2 && o.pieces.length, 'altar lacks its two aids');
    const first = [...o.pieces], left = a.left;
    walk(previous);
    // We teleported past the approach. Advance the altar clock alone,
    // or the unvisited island starts a simultaneous ambush on the return.
    for (let i = 0; i < 15; i++) g.updateAltar(1 / 30);
    check(a.left === left && routeStatus(g).includes('paused'), 'altar ran without player');
    walk(a, a.wide + 0.7);
    g.scar(a, 1e8);
    step();
    check(!a.on && first.every(it => it.dead) && !o.plots.length && !o.reflect, 'lost altar left live fixtures');
    until(() => a.on, 'wake after loss');
    g.scar(a, a.max * 0.36);
    const before = a.hp, q = o.plots[0];
    if (lamps) {
      walk(q);
      step();
      check(o.carry && o.goal === a, 'side lamp did not point to altar');
      walk(a, a.wide + 0.7);
      step();
    } else {
      strike(q);
      const hp = a.hp;
      strike(q);
      check(a.hp === hp && q.rest > 0, 'bell cooldown bypassed');
    }
    check(a.hp > before && q.rest > 0, 'failed to mend the altar');
    until(() => a.done === 'kept', 'altar defense');
    check(!o.pieces.length, 'kept altar still active');
  } else if (node.key === 'gate') {
    const pair = g.foes.filter(e => e.elite && e.pack === 'court');
    check(pair.length === 2 && pair.every(e => champions[node.realm].includes(e.kind)), 'wrong champions');
    tick(30);
    const foe = pair.find(e => e.kind === (lamps ? 'waxknight' : 'stall'));
    const q = o.plots.find(f => f !== o.source);
    if (lamps) {
      walk(o.source);
      step();
      walk(q);
    }
    Object.assign(foe, { x: q.x, z: q.z - 2.5, born: 0 });
    if (!lamps) strike(q);
    step();
    check(foe.stun > 0 && (lamps ? foe.soft > 0 : foe.vuln > 0), 'ritual failed against champion');
  } else if (node.key === 'east') {
    until(() => g.parade.on, 'procession arrival');
    const expected = procession(node.id);
    check(expected.every(k => kinds('parade').includes(k)), 'wrong escort');
    g.parade.lost = 1;
    step();
    check(routeStatus(g).includes('Escaped'), 'lost procession hidden by ritual hint');
    const original = g.parade;
    until(() => g.parade !== original && g.parade.on, 'another procession');
    check(!g.parade.lost && g.objective === o && !g.s.finished, 'retry skipped the procession');
  } else if (node.key === 'tide' || node.key === 'west' && lamps) {
    const tide = node.key === 'tide';
    if (tide) {
      check(g.cine?.tide && !o.traps.length, 'hazard started during introduction');
      until(() => !g.cine, 'Tide controls');
    }
    // Skip scripted damage while waiting for the trap.
    for (let i = 0; i < 100 && !o.traps.length; i++) step();
    const first = o.traps[0];
    check(first && first.move === (!tide ? 'vat' : lamps ? 'spindle' : 'pendulum'), 'wrong hazard');
    walk(previous);
    step();
    check(first.cancelled && first.warning.dead && (!first.model || first.model.dead), 'hazard survived across bridge');
    walk(B);
    tick(75);
    const t = o.traps[0];
    check(t && t !== first && t.left > 1, 'missing fresh warning on return');
    for (let i = 0; t.left > 0.08 && i < 58; i++) step();
    check(t.left <= 0.08 && !t.warning.dead && !t.model?.dead && Math.abs(t.warning.t + t.left - t.warning.dur) < 1e-6, 'warning drift');
    tick(4);
    check(t.cancelled && t.warning.dead && (!t.model || t.model.dead), 'attack failed to end');
    if (!tide) until(() => o.wave === 2, 'second shift');
    else until(() => g.foes.some(e => e.pack === 'tide' && e.elite && tideGuards[node.id].includes(e.kind)), 'local Tide champion');
  } else if (node.key === 'west') {
    check(kinds('court').includes('page') && o.plots.length === 2, 'wrong first rehearsal');
    until(() => o.wave === 2, 'second rehearsal');
    check(kinds('court').includes('prefect') && kinds('court').includes('stall'), 'missing choir');
  } else if (node.key === 'clue' && lamps) {
    until(() => o.screen, 'screen');
    const figures = [];
    for (const it of o.pieces) it.mesh?.traverse(m => {
      if (m.material?.map?.image?.src?.endsWith('shadow-play.webp')) figures.push(m);
    });
    check(o.lightPuzzle && (!figures.length || figures.length === 3) && figures.every(m => !m.visible), 'shadows visible before first strike');
    const a = o.plots[0];
    check(!a.aim.aligned, 'first lens did not start outside');
    strike(a);
    check(!a.done && a.rest > 0 && !o.solved, 'a missed beam opened the passage');
    for (const q of o.plots) {
      walk(q, 2.5);
      until(() => q.aim.aligned && !q.rest, 'alignment');
      strike(q);
      strike(q);
      check(q.done && o.solved === q.i + 1, 'projector counted twice');
      until(() => g.time - q.litAt >= 0.4, 'shadow settling');
      check(figures.every((m, i) => i <= q.i ? m.visible && m.material.opacity === 1 : !m.visible), 'wrong silhouette revealed');
    }
    until(() => g.s.finished, 'screen complete');
    check(o.pieces.every(it => it.dead), 'screen or beams persisted');
  } else if (node.key === 'clue') {
    until(() => o.order, 'console');
    check(o.lightPuzzle, 'keys obscured by loot');
    walk(o.plots[o.order[0]]);
    until(() => o.show === null, 'rehearsal');
    check(!o.solved && !g.s.finished, 'first key pressed during playback');
    for (let i = 0; i < 2; i++) {
      walk(o.plots[o.order[1]]);
      step();
      check(!o.solved && o.show === 0 && o.mistakes === i + 1, 'wrong key did not reset the pattern');
      walk(B);
      until(() => o.show === null, 'replay');
    }
    check(o.goal === o.plots[o.order[0]], 'assisted sequence missing');
    for (const [i, index] of o.order.entries()) {
      walk(o.plots[index]);
      tick(3);
      check(o.solved === i + 1, 'console counted a held key twice');
    }
    until(() => g.s.finished, 'console complete');
    check(o.pieces.every(it => it.dead), 'console persisted');
  }
}
