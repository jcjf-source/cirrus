// Walk all seven missions in each early realm with the actual actors, altar,
// encounter clock, navigation markers and inventory. Called by playtest.mjs.
import { REGIONS } from '../js/atlas.js';
import { strikeScenery } from '../js/partitions.js';

export const earlyMissions = ['shelf', 'orchards'].flatMap(key =>
  REGIONS[key].filter(n => !n.boss).map(n => n.id));

export function checkRelics(g, check) {
  const props = g.world.relics;
  check(props?.length === 3, 'missing side encounter');
  const cut = q => strikeScenery(g, q.x, q.z, 0.4);
  const ambush = () => g.foes.filter(f => f.pack === 'hidden').length;
  const kills = g.s.kills;
  cut(props[0]);
  cut(props[1]);
  if (props[0].kind === 'urn') {
    const urn = props[0].fx.mesh.getObjectByName('blueUrn');
    const pieces = g.fx.items.filter(it => it.mesh?.material?.uniforms?.glazed?.value);
    check(urn?.material.map && pieces.length === 2 && pieces.every(it => it.mesh.material.uniforms.glaze.value === urn.material.map),
      'both urns break into painted pieces');
    check(pieces[0].mesh.geometry === pieces[1].mesh.geometry, 'urn cuts are shared');
  }
  check(!ambush() && g.s.kills === kills, 'scenery counted as kills');
  cut(props[2]);
  const n = ambush();
  cut(props[2]);
  check(n >= 3 && ambush() === n && props.every(q => q.fx.dead), 'hidden guardians must spawn once');
}

// The same charge can test several substeps per frame. Keep both the
// actual shrine obstacle and the mandatory court pause in this check.
function checkAltarContacts(g, walk, check, previous) {
  const a = g.shrine, p = g.p;
  const e = g.spawn('keeper', a.x, a.z + 3.4, -6, 'altar-test', false, true);
  const think = dt => g.think(e, dt, 3, Math.PI, () => {});
  for (const hz of [15, 30, 60, 144]) {
    const dt = Math.min(0.034, 1 / hz), hp = a.hp;
    walk(a, -2);
    Object.assign(e, { x: a.x, z: a.z + 3.4, st: 'chase', cd: 0, born: 0, stun: 0, prey: a, dmg: 5 });
    g.tokens();
    g.nextGo = 0;
    think(dt);
    e.w = 0;
    think(dt);
    let leftCourt = false;
    for (let i = 0; i < hz && e.st === 'charge'; i++) {
      think(dt);
      if (!leftCourt && a.hp < hp) {
        walk(previous);
        g.updateAltar(dt);
        walk(a, -2);
        leftCourt = true;
      }
    }
    check(leftCourt && e.st === 'rest' && hp - a.hp === 5, 'Keeper rush must hit the altar once at ' + hz + ' FPS');

    // At contact this shot overlaps both the hero and the shrine. A roll
    // lets the bolt pass through. Standing in its way absorbs it.
    const bolt = () => {
      g.shoot(a.x, a.z + 1.14, Math.PI, 7.6, 3, 0.28, { prey: a, shooter: 'choir', move: 'choir' });
      g.updateBolts(dt);
    };
    walk(a, 1.38);
    p.inv = 0;
    bolt();
    check(hp - a.hp === 5, 'intercepted bolt also hit altar at ' + hz + ' FPS');
    p.inv = 120;
    bolt();
    check(hp - a.hp === 8, 'unblocked bolt missed altar at ' + hz + ' FPS');
  }
}

export function checkSite({ g, node, walk, until, check, step }) {
  const o = g.objective;
  const previous = g.world.lay.P[g.bossAt - 1];
  const cut = q => strikeScenery(g, q.x, q.z, 0.4);
  function swing(q) {
    walk(q, 2.5);
    const saved = { touch: g.in.touch, mx: g.in.mx, my: g.in.my };
    Object.assign(g.in, { touch: true, mx: 0, my: 0 });
    g.hero.face = 0;
    g.start('attack');
    Object.assign(g.in, saved);
    check(g.p.act.tgt === q, 'swing missed a nearby breakable');
  }
  check(o.local && o.B && !o.drill, 'wrong objective');
  if (node.key === 'arrival') {
    check(o.plots.length === 2 && o.locked, 'landing needs both props');
    until(() => o.quiet > 1.24, 'landing guards');
    check(!g.s.finished && g.objectiveTarget() === o.goal, 'landing awarded before collection');
    walk(previous);
    const tip = g.guide();
    check(tip && Math.abs(Math.hypot(tip.x - previous.x, tip.z - previous.z) - previous.r) < 1e-6,
      'the gold tip must lead back to the bridge');
    walk(o.B);
    check(g.guide() === o.goal, 'the gold tip must find the first required prop in the court');
    if (!o.shelf) {
      const plot = o.plots[0];
      cut(plot);
      const fruit = plot.fruit;
      Object.assign(g.p, { leaps: 0, leapT: 0.3, dodges: 0, dodgeT: 0.1, roar: 5, sure: true, sureT: 2 });
      g.die();
      step();
      g.revive();
      check(g.p.leaps === 2 && !g.p.leapT && g.p.dodges === (g.st.motion ? 2 : 1) && !g.p.dodgeT &&
        !g.p.sure && !g.p.roar, 'Rise restores charges and ends buffs from the previous attempt');
      walk(o.B);
      step();
      check(fruit.fx.dead && !plot.done && !plot.item.fx.dead && !plot.fruit, 'missing bough on revival');
    }
    for (const plot of o.plots) {
      swing(plot.item);
      until(() => plot.item.fx.dead, 'breakable struck');
      if (!o.shelf) {
        check(plot.fruit && !plot.done, 'fruit must be collected');
        walk(plot);
        until(() => plot.done, 'pick up fruit');
      }
    }
  } else if (node.key === 'west') {
    if (o.shelf) {
      until(() => o.traps.length, 'first jet');
      const t = o.traps[0];
      cut(t.from);
      check(t.cancelled && t.warning.dead, 'leaking spout after interruption');
    } else check(g.foes.some(f => f.pack === 'court' && f.kind === 'maw'), 'Trellis missing a Maw');
    until(() => o.wave === 2, 'second pack');
  } else if (node.key === 'gate') {
    const kinds = g.foes.filter(e => e.elite && e.pack === 'court').map(f => f.kind);
    check(kinds.length === 2 && kinds.includes(o.shelf ? 'keeper' : 'graft'), 'wrong champions');
  } else if (node.key === 'watch') {
    const a = g.shrine;
    walk(a, 3.6);
    const toward = Math.atan2(a.x - g.p.x, a.z - g.p.z);
    for (let frame = 0; frame < 3; frame++)
      check(Math.cos(g.around(a, frame ? 1 / 30 : 1) - toward) > 0.9999, 'gold tip bends around its altar destination');
    walk(a);
    until(() => a.on, 'first altar');
    const { left, next, n } = a;
    walk(previous);
    g.updateAltar(1 / 30);
    check(a.left === left && a.next === next && a.n === n, 'leaving a mandatory altar advanced the defense');
    if (o.shelf) checkAltarContacts(g, walk, check, previous);
    walk(a);
    const props = [...o.props];
    g.scar(a, 1e8);
    step();
    check(!a.on && props.length === 3 && props.every(q => q.fx.dead), 'failed altar left active props');
    until(() => a.on, 'second altar');
    if (o.shelf) {
      until(() => o.traps.length, 'altar jet');
      const t = o.traps[0], hp = a.hp;
      until(() => t.cancelled, 'altar impact');
      check(a.hp < hp, 'jet missed altar');
      for (const q of o.props) cut(q);
    } else {
      g.scar(a, a.max * 0.36);
      const before = a.hp, q = o.plots[0];
      cut(q);
      walk(q);
      until(() => q.done, 'mend altar');
      check(a.hp > before, 'pear failed to mend altar');
    }
  } else if (node.key === 'east') {
    until(() => g.parade.on, 'procession');
    check(g.foes.some(f => f.pack === 'parade' && f.kind === (o.shelf ? 'runner' : 'graft')), 'wrong escort');
  } else if (node.key === 'tide') {
    check(g.cine?.tide && g.tide.intro, 'Tide introduction waits until the controls return');
    const inv = g.p.inv, hp = g.p.hp;
    g.p.inv = 0;
    g.tokens();
    check(!g.tok.melee && !g.tok.shot && !g.tok.rush && !g.tok.wisp, 'an attack began behind the Tide film');
    check(!g.hurt(10, o.B, 'enemy') && g.p.hp === hp, 'a blow landed while Tide controls were hidden');
    g.p.inv = inv;
    until(() => !g.cine, 'Tide introduction');
    check(!g.tide.intro && g.tok.melee > 0, 'the Tide must hand control back with its banner and attack turns');
    until(() => o.traps.length, 'Tide hazard');
    const hazard = o.traps[0];
    check(o.shelf ? !!hazard.lane : !!hazard.model, 'wrong Tide hazard');
    until(() => hazard.left < 0.08, 'Tide warning nearly full');
    check(!hazard.warning.dead && !hazard.model?.dead &&
      Math.abs(hazard.warning.t + hazard.left - hazard.warning.dur) < 1e-6, 'Tide hazard stays marked until impact');
    until(() => hazard.cancelled, 'Tide hazard resolves');
    check(hazard.warning.dead && (o.shelf || g.world.harvests.fruit.length), 'hazard did not resolve');
  } else if (node.key === 'clue' && o.shelf) {
    until(() => o.awake, 'reflection draws first');
    const pools = o.pieces.filter(it => it.mesh?.name === 'mirrorPool');
    check(pools.length === 3 && pools.every(it => it.mesh.scale.x === 1 && it.mesh.getObjectByName('water')),
      'three full-size pools with water');
    const decoy = o.pools.find(q => q !== o.pretender);
    swing(decoy);
    until(() => !o.awake, 'decoy struck');
    check(!o.awake && !o.solved && !g.s.finished, 'decoy completed the puzzle');
    until(() => o.awake, 'second reflection');
    check(g.objectiveTarget() === o.pretender && o.pretender.echo.root.position.y > 0, 'reflection not marked');
    swing(o.pretender);
    until(() => g.s.finished, 'rising reflection struck');
    check(g.s.finished && o.pools.every(q => !q.echo.root.parent), 'reflection persisted on clear');
  } else if (node.key === 'clue') {
    until(() => o.plates, 'empty table');
    check(o.pieces.filter(it => it.mesh?.name === 'offering').length === 4, 'three painted dishes and a central source');
    for (const q of o.plates) {
      walk(o.source);
      step();
      check(o.carrying && g.objectiveTarget() === q, 'missing carried fruit');
      walk(q);
      step();
      check(q.filled && !o.carrying, 'plate not filled');
      if (g.s.finished) check(q === o.plates[2], 'one offering filled two plates');
    }
    check(g.s.finished && o.pieces.every(it => it.dead), 'the table stayed behind');
  }
}
