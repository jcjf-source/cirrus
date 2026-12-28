// Fountain Mason cover belongs to the current island, never to the enemy list.
// It cannot grant XP, trigger kill effects or keep a mission open.
import { T, Geo, box, cyl, pbr, angDiff } from './gfx.js';
import { sfx } from './audio.js';
import { strikeRelics } from './relics.js';
import { BOW_RANGE } from './arrow_paths.js';
import { cutHedges } from './harvest.js';
import { inLane } from './shelf.js';
import { prop, propHere } from './realmprops.js';

const marble = [0x71657d, 0xffefd1], gold = [0x96622a, 0xffdb8d];
let panelGeo;
function panelMesh() {
  if (propHere('masonPanel')) return prop('masonPanel').children[0];
  if (!panelGeo) {
    const g = new Geo();
    g.add(box(3, 0.24, 0.95), marble, { p: [0, 0.12, 0] })
      .add(box(2.85, 0.88, 0.65), marble, { p: [0, 0.65, 0] })
      .add(box(3, 0.1, 0.84), gold, { p: [0, 1.07, 0] })
      .add(box(3, 0.16, 0.89), marble, { p: [0, 1.2, 0] });
    for (const x of [-1.24, 1.24]) {
      g.add(cyl(0.24, 0.3, 1.4, 8), marble, { p: [x, 0.8, 0], flat: true })
        .add(cyl(0.3, 0.22, 0.16, 8), gold, { p: [x, 1.47, 0] });
    }
    panelGeo = g.build();
    panelGeo.userData.keep = 1;
  }
  return new T.Mesh(panelGeo, pbr());
}

export function raisePanels(g, owner, plan) {
  const w = g.world;
  for (const panel of plan.panels) {
    panel.owner = owner;
    const m = panelMesh();
    m.position.set(panel.x, 0, panel.z);
    m.rotation.y = panel.yaw;
    // Both sides have a spout above a little cup. Follow the panel's
    // rotation and let each drop fall under gravity once the wall is up.
    const dx = Math.sin(panel.yaw), dz = Math.cos(panel.yaw);
    let drop = -1;
    panel.fx = g.fx.add(m, 4.6, (t) => {
      m.scale.y = Math.min(1, 0.1 + t * 18);
      if (m.name !== 'masonPanel' || m.scale.y < 1 || Math.floor(t * 56) === drop) return;
      drop = Math.floor(t * 56);
      const side = drop % 2 ? 1 : -1;
      g.fx.mote(panel.x + side * dx * 0.48, 0.63, panel.z + side * dz * 0.48,
        { c: 0x95eaff, s: 0.115, vy: -0.3, g: 8, l: 0.25 });
    });
    (w.panels ??= []).push(panel);
    for (const stone of panel.stones) w.solids.push({ ...stone, panel });
    g.fx.dust(panel.x, panel.z, 6, 1.1);
  }
  owner.jet = plan.jet;
  owner.tele = g.fx.decal('line', plan.jet.x, plan.jet.z, { ...plan.jet, dur: owner.w });
}

export function removePanel(g, panel, broken = false) {
  const w = g.world;
  g.fx.kill(panel.fx);
  w.panels = w.panels.filter((p) => p !== panel);
  w.solids = w.solids.filter((s) => s.panel !== panel);
  // The Tide and normal movement both cache solids by count.
  g.rocks = null;
  w.rockN = -1;
  if (broken) {
    if (!g.fx.breakProp(panel.fx.mesh, 'masonPanel')) {
      g.fx.shards(panel.x, 0.9, panel.z, 14, [0xffecd2, 0xffffff, 0xd7a653], 6);
    }
    sfx('shatter', 0.65, g.pan(panel.x));
  }
  if (panel.owner.jet && !w.panels.some((p) => p.owner === panel.owner)) {
    panel.owner.jet = null;
    g.cancel(panel.owner);
  }
}

export function clearPanels(g, owner) {
  for (const panel of g.world.panels || []) {
    if (owner === panel.owner || (!owner && (panel.fx.dead || panel.owner.dead || panel.owner.st === 'idle' ||
        g.p.dead || g.boss || g.bossDead))) removePanel(g, panel);
  }
}

// Only the sword can step towards scenery. Keep the cursor, skill targeting
// and the actual enemy list untouched. A puzzle offers every possible answer.
export function swingTargets(g) {
  const { boss, foes, objective: o, world: w, p, in: input } = g;
  if (boss?.aimPoints) return boss.aimPoints;
  if (g.bossDead || (!g.quiver && !input.touch && input.ground)) return foes;
  const reach = g.quiver ? BOW_RANGE : input.touch ? 5.6 : 4.2;
  let choices = foes;
  const offer = (q) => {
    if (q.fx?.dead || Math.hypot(q.x - p.x, q.z - p.z) > q.r + reach) return;
    if (choices === foes) choices = [...foes];
    choices.push(q);
  };
  if (boss) {
    if (boss.row && !boss.row.open) offer(boss.row.bell);
    return choices;
  }
  if (o?.awake && !o.solved) for (const q of o.pools) offer(q);
  if (o?.props) for (const q of o.props) offer(q);
  // Keep ordinary melee on a nearby enemy unless the player steers away.
  if (Math.hypot(input.mx, input.my) < 0.25 && foes.some((e) =>
      !e.dead && !e.enter && Math.hypot(e.x - p.x, e.z - p.z) < e.r + 3.2)) return choices;
  if (o?.strikeTargets) for (const q of o.strikeTargets) if (!q.rest && !q.done) offer(q);
  if (w.relics) for (const q of w.relics) offer(q);
  if (w.panels) for (const panel of w.panels) for (const stone of panel.stones) offer(stone);
  if (w.harvests) for (const h of w.harvests.hedges) if (!h.gone) for (const q of h.ends) offer(q);
  return choices;
}

// A sword swing, shockwave or skill can cut a support with its actual shape.
// Hit scenery independently from enemies, so it cannot grant leech or on-kill effects.
export function strikeScenery(g, x, z, r, face) {
  g.boss?.strikeScenery?.(x, z, r, face);
  strikeRelics(g, x, z, r, face);
  if (g.world.harvests?.hedges.length) cutHedges(g, x, z, r, face);
  if (!g.world.panels?.length) return;
  for (const panel of g.world.panels) {
    if (panel.stones.some((s) => Math.hypot(s.x - x, s.z - z) < r + s.r &&
        (face === undefined || Math.abs(angDiff(face, Math.atan2(s.x - x, s.z - z))) < 1.45))) {
      removePanel(g, panel, true);
    }
  }
}

export function waterJet(g, e) {
  const lane = e.jet, sx = Math.sin(lane.yaw), sz = Math.cos(lane.yaw);
  e.jet = null;
  g.blow(e, (x, z) => inLane(lane, x, z), e.dmg, 'enemy', 'water');
  for (let i = 0; i <= 32; i++) {
    const d = i * lane.len / 32;
    g.fx.mote(lane.x + d * sx, 0.55, lane.z + d * sz,
      { c: i % 2 ? 0x75e8ff : 0xffffff, vx: sx * 5, vz: sz * 5, vy: 1 + (i % 4), s: 0.72, l: 0.32 });
  }
  sfx('swing', 0.7, g.pan(lane.x));
}
