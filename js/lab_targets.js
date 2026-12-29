// The sandbox borrows real courts and creatures. Its targeting options
// are local to a Practice session and never become voyage or save fields.
import { DESCENT, NODES, TRIALS, inCampaign, threatLevel, voyage, voyageOmens } from './atlas.js';
import { BOSSES, loadBoss } from './bosses.js';
import { CHAMPION_KINDS, championRadius } from './champions.js';
import { LAB_MAX_IL } from './lab_gear.js';
import { FOES, HORDE, OMENS, TRAITS, grow, itemLevel, LEVEL_CAP } from './data.js';
import { onFloor } from './footprint.js';

export const LAB_BOSSES = Object.values(NODES).filter(n => n.boss && n !== DESCENT)
  .map(node => ({ id: node.boss, name: BOSSES[node.boss].name, node }));
export const LAB_ENEMIES = [
  { id: 'dummy', name: 'Training dummy', champion: false },
  ...Object.entries({ ...FOES, ...HORDE }).filter(([id]) => id !== 'boss')
    .map(([id, d]) => ({ id, name: d.name, champion: CHAMPION_KINDS.includes(id) })),
];
const bosses = new Map(LAB_BOSSES.map(b => [b.id, b]));
const foes = new Map(LAB_ENEMIES.map(e => [e.id, e]));
const traits = new Map(TRAITS.map(t => [t.id, t.name]));
const integer = (n, min, max, def) => Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : def;
const read = (o, k) => o && typeof o === 'object' && Object.hasOwn(o, k) ? o[k] : undefined;
const LIMIT = 20;
export const LAB_TIMES = [0, 10, 30, 60];
export const LAB_SUNS = {
  practice: 'Patron only', unlit: 'No patron or omens',
  carry: 'Carry sun · Court omens', relight: 'Relight · Extra omen',
  custom: 'Pick omens · Patron on', dark: 'Pick omens · Patron off',
};
// Procession and Full Choir select champions and pack sizes during a
// voyage. The Sandbox player already sets both of those explicitly.
export const LAB_OMENS = OMENS.filter(o=>o.id!=='elite' && o.id!=='horde');
export const picksOmens = t => t.sun==='custom' || t.sun==='dark';
export const labNode = t => t.type==='boss' ? bosses.get(t.boss).node : NODES['shelf.arrival'];
export const labThreat = t => threatLevel(labNode(t),t.tier);
// Anchor to each court's default practice tier. Recomputing the reference
// from the selected tier would cancel its life curve above Threat 10 and
// could make higher tiers deal less damage.
export const LAB_TIER = 7;
export const referenceDrop = t => itemLevel(threatLevel(labNode(t),LAB_TIER),LEVEL_CAP);
// Keep high-level simulations on the same flat-power curve as equipment.
// Choose the reference once. A better roll, a different weapon or an A/B
// switch cannot quietly make the target stronger.
export function labScale(t) {
  return t?.reference ? Math.max(1,grow(t.reference)/grow(referenceDrop(t))) : 1;
}
export const scaleLabel = t => 'Gear Lv '+t.reference+' · '+labScale(t).toLocaleString('en-GB',{maximumFractionDigits:2})+'×';
export const labOmens = t => picksOmens(t) ? t.manualOmens.slice() :
  t.sun==='carry' || t.sun==='relight' ? voyageOmens(labNode(t),t.sun==='relight') : [];
export const hasLabPatron = t => t.sun==='practice' || t.sun==='carry' || t.sun==='custom';
export const labPatronName = id => bosses.get(id)?.name.split(', ')[0] || 'Stolen light';
export const foesIn = t => t.packs.reduce((total, row) => total + row.count, 0);
export const labOccupancy = g => g.foes.filter(e=>!e.dead).length + (g.objective?.returning || 0);
export const labFull = g => labOccupancy(g)>=LIMIT;
export const dummyCourt = t => t.type === 'pack' && t.packs.every(row => row.kind === 'dummy');
export const labDuration = t => dummyCourt(t) ? t.timer : 0;
// The pack life multiplier is hidden for dummy trials. Keep the last
// setting for the editor, without affecting either the bodies or reports.
const packHealth = t => dummyCourt(t) ? 1 : t.hp;

export function labTarget(raw) {
  const type = read(raw, 'type'), boss = read(raw, 'boss'), rows = read(raw, 'packs'), sun = read(raw,'sun');
  const manual = read(raw,'manualOmens');
  const reference = integer(read(raw,'reference'),0,LAB_MAX_IL,0);
  const choices = new Set(Array.isArray(manual) ? manual.slice(0,OMENS.length) : []);
  const packs = [];
  let room = LIMIT;
  for (const row of Array.isArray(rows) ? rows.slice(0, 5) : []) {
    const kind = read(row, 'kind'), trait = read(row, 'trait'), foe = foes.get(kind);
    if (!foe) continue;
    const count = integer(read(row, 'count'), 1, room, 1);
    packs.push({ kind, count, trait: foe.champion && traits.has(trait) ? trait : '' });
    room -= count;
    if (!room) break;
  }
  if (!packs.length) packs.push({ kind: 'dummy', count: 1, trait: '' });
  return {
    type: ['boss', 'empty'].includes(type) ? type : 'pack',
    sun: typeof sun==='string' && Object.hasOwn(LAB_SUNS,sun) ? sun : 'practice',
    manualOmens: LAB_OMENS.filter(o=>choices.has(o.id)).map(o=>o.id),
    boss: bosses.has(boss) ? boss : 'pascal',
    packs,
    hp: integer(read(raw, 'hp'), 1, 100, 1),
    bossHp: integer(read(raw, 'bossHp'), 1, 100, 1),
    dummyLife: integer(read(raw, 'dummyLife'), 1, 100, 60),
    timer: LAB_TIMES.includes(read(raw, 'timer')) ? raw.timer : 0,
    distance: integer(read(raw, 'distance'), 3, 11, 6),
    tier: integer(read(raw, 'tier'), 0, 12, 0),
    seed: integer(read(raw, 'seed'), 1, 999999, 1122),
    ...(reference ? {reference} : {}),
  };
}

export function labTargetName(raw) {
  const t = labTarget(raw);
  if (t.type === 'boss') return bosses.get(t.boss).name.split(', ')[0];
  if (t.type === 'empty') return 'Open court';
  if (t.packs.length > 1) return 'Mixed pack · ' + t.packs.reduce((n, r) => n + r.count, 0);
  return labGroupName(t.packs[0]);
}

export function labGroupName({kind,count,trait}) {
  return (count > 1 ? count + ' × ' : '') + (trait ? traits.get(trait) + ' ' : '') + foes.get(kind).name;
}

export function labTargetKey(raw) {
  const t = labTarget(raw);
  const dummy = t.packs.some(row=>row.kind==='dummy') ? '.life' + t.dummyLife + '.time' + labDuration(t) : '';
  const id = t.type === 'boss' ? t.boss + '.h' + t.bossHp : t.type === 'empty' ? 'empty' :
    t.packs.map(p => p.kind + p.count + p.trait).join('-') + '.h' + packHealth(t) + '.d' + t.distance + dummy;
  const light = t.sun + (picksOmens(t) ? '.' + t.manualOmens.join('-') : '');
  return 'lab.' + id + '.t' + t.tier + '.s' + t.seed + '.' + light + (t.reference ? '.ref'+t.reference : '');
}

export function labVoyage(g, raw) {
  // Only Practice charts have access to The Beyond. Keep even an ordinary
  // arrival in this mode separate from a real crew's campaign.
  if (!inCampaign(g.conquest, TRIALS[0])) return null;
  const t = labTarget(raw);
  const route = voyage(g.conquest, g.s, labNode(t), t.tier, t.sun==='relight', t.seed);
  return route && { ...route, first: false, length: 0, sun: t.sun==='unlit' || t.sun==='dark' ? null : route.sun, omens: labOmens(t) };
}

// Game.invite already warms the Wisp and Tide renderers. A pack can summon
// local bodies from any realm, even when there was no approach island.
export async function warmLab(g, raw) {
  const t = labTarget(raw);
  if (t.type === 'boss') return loadBoss(t.boss);
  const kinds = new Set(t.packs.map(p => p.kind === 'dummy' ? 'votary' : p.kind)
    .filter(k => k !== 'wisp' && !Object.hasOwn(HORDE, k)));
  if (!kinds.size) return;
  const { fetchRealm } = await import('./locals.js');
  const loaded = await fetchRealm('', [...kinds]);
  for (const kind of loaded) g.prepareResident(kind);
}

// Fill an arc at the requested distance first. Widen it into rows as needed
// for large packs, late reinforcements or a player near the court wall.
function placement(g, radius, distance, living) {
  const { p, hero, objective: { B } } = g;
  const facing = hero.face;
  const pad = radius + .12;
  for (const offset of [0, 1, -1, 2, -2, 3, 4, 5]) {
    const d = distance + offset * pad * 2;
    if (d < 2 || d > B.r * 2) continue;
    const gap = 2 * Math.asin(Math.min(1, pad / d));
    const width = offset === 0 && living.length < 6 ? 1.25 : Math.PI;
    for (let i = 0; i < 2 * width / gap + 1; i++) {
      const a = facing + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * gap;
      const q = { x: p.x + Math.sin(a) * d, z: p.z + Math.cos(a) * d };
      if (!onFloor(B, q.x, q.z, radius)) continue;
      g.world.clampPos(q, radius);
      if (!onFloor(B, q.x, q.z, radius) || Math.hypot(q.x - p.x, q.z - p.z) < radius + 1 ||
          living.some(e => Math.hypot(e.x - q.x, e.z - q.z) < pad + e.r)) continue;
      return q;
    }
  }
}

export function addLabEnemies(g, raw, placed) {
  const t = labTarget(raw), o = g.objective;
  if (!g.practice?.lab || !o?.lab || g.boss || g.s.boss || g.p.dead || t.type === 'boss') return 0;
  const living = g.foes.filter(e => !e.dead), hp = packHealth(t);
  let added = 0;
  for (const row of t.packs) {
    const before = added;
    const dummy = row.kind === 'dummy', kind = dummy ? 'votary' : row.kind;
    const size = (FOES[kind] || HORDE[kind]).r;
    const radius = row.trait ? championRadius(kind, size) : HORDE[kind] ? size * 1.14 : size;
    for (let i = 0; i < row.count && living.length + (o.returning || 0) < LIMIT; i++) {
      const at = placement(g, radius, t.distance, living);
      if (!at) break;
      const e = g.spawn(kind, at.x, at.z, g.bossAt, 'court', row.trait, true);
      e.home = g.bossAt;
      e.born = e.xpk = 0;
      e.face = Math.atan2(g.p.x - e.x, g.p.z - e.z);
      e.hp = e.max = e.max * hp;
      if (dummy) {
        // The default is neutral. Players can separately test fresh and
        // finishing bonuses. Chains respect this anchor like a fixed target.
        Object.assign(e, { labDummy: true, fix: true, st: 'rest', name: foes.get('dummy').name,
          hp: e.max * (t.dummyLife / 100), guard: 0, dmg: 0 });
      }
      living.push(e);
      added++;
    }
    if (added>before) placed?.push({...row,count:added-before});
  }
  if (added) {
    o.labSpawned = true;
    o.labClear = false;
    o.caption = living.length === added && added === foesIn(t)
      ? labTargetName({ ...t, type: 'pack' })
      : 'Reinforcements · ' + added + ' added';
    g.formT = 0;
  }
  return added;
}

export function startLabCourt(g, B) {
  const t = labTarget(g.practice.lab.target);
  // Scheduled volleys and crowd attacks from a prior test must not defer
  // the next pack's opener. The world rebuild has already cleared tasks.
  g.packs = new Map();
  g.lineCd = new Map();
  g.songCd = new Map();
  g.formT = g.nextGo = g.nextBlow = 0;
  if (t.type === 'boss' || g.s.boss) return false;
  const caption = labTargetName(t);
  g.objective = { key: g.node.key, B, quiet: 0, wave: 0, lab: true, returning: 0, labClear: false, caption };
  g.hero.face = Math.atan2(B.x - g.p.x, B.z - g.p.z);
  if (t.type === 'pack') {
    const placed=[];
    const count=addLabEnemies(g,t,placed);
    if (g.report?.sandbox) {
      g.report.sandbox.placed=placed;
      if (count!==foesIn(t)) {
        g.report.drill+='.partial.'+g.report.attemptId;
        g.report.site=g.objective.caption=count+' of '+foesIn(t)+' placed';
      }
    }
  }
  g.ui.banner(g.objective.caption, 'Sandbox', 'drill');
  return true;
}

export function updateLabCourt(g) {
  const o = g.objective;
  if (!o.labSpawned || o.labClear || o.returning || g.p.dead || g.foes.some(e => !e.dead)) return;
  o.labClear = true;
  o.caption = 'Pack cleared';
  g.report?.stop('clear', g.s);
}
