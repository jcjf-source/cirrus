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

export function checkSite({ g, node, walk, until, check, step }) {
  const o = g.objective;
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
    if (!o.shelf) {
      const plot = o.plots[0];
      cut(plot);
      const fruit = plot.fruit;
      g.die();
      step();
      g.revive();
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
    walk(a);
    until(() => a.on, 'first altar');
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
    until(() => o.traps.length, 'Tide hazard');
    const hazard = o.traps[0];
    check(o.shelf ? !!hazard.lane : !!hazard.model, 'wrong Tide hazard');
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
