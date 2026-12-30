// Clock Street from the ship to the clock floor: which wall stands behind which railing, what each court is known by, and what lies about in it.
// The way itself is in route.js, the pieces in yard.js and town.js. Everything here is one of a few dozen models put down many times. Each is
// cut three times over, the coarser ones for farther off, so that a phone never draws more of the street than it can see (see `watch`).
import { T, CASTER } from '../gfx.js';
import { crossing } from '../terrace_parts.js';
import { floorAt, onCrossing, reachAt } from '../footprint.js';
import { reducedModel } from '../thrift.js';
import { Kit, place, M, soot, block, slab, turned, plate, hoop, strip, cog, hand, times, both, PI, TAU, sin, cos, hypot } from './carve.js';
import { arenaRail, SUNKEN } from './clock_street.js';
import { glassMat } from './parts.js';
import { sandArcade, clockFront } from './street.js';
import { automaton, boulder, bush, catenary, clockTower, crack, crane, flyer, floorDial, floorWheel, ivy, numeral, parapet, pavilion, plumb, rotunda, roundel, sunGlobe, sunRing, truss } from './town.js';
import * as Y from './yard.js';

const Q = PI / 2, { atan2, abs, min, max, round, floor } = Math;
const dice = (i, k = 0) => { const v = sin(i * 127.1 + k * 311.7) * 43758.5453; return v - floor(v); };

/* ---------- the models ---------- */
// [how it is made, how finely near, half way and far off, metres; how it is shaded]
const wall = [0.075, 0.17, 0.36], fine = [0.02, 0.07, 0.24], rough = [0.05, 0.2, 0.45], STONE = { cell: 0.42 }, SMALL = { cell: 0.14 };
const MODELS = {
  bay: [() => Y.bay('', 0), wall, STONE], bayB: [() => Y.bay('', 1), wall, STONE], bayClock: [() => Y.bay('clock', 2), wall, STONE], bayTorn: [() => Y.bay('', 1, 0.55), wall, STONE],
  front: [() => clockFront({ stone: true }), wall, STONE], sand: [() => sandArcade(0.4).K, wall, STONE], tower: [() => clockTower(), wall, STONE], tower2: [() => clockTower({ time: [2.2, 4.4] }), wall, STONE],
  pavilion: [pavilion, wall, STONE], crane: [crane, wall, STONE], rotunda: [rotunda, [0, 0, 0], STONE], flyer: [() => flyer(15, 12), rough, STONE], gate: [() => Y.streetArch(), wall, STONE], gate2: [() => Y.streetArch({ hands: [3.1, 0.2] }), wall, STONE],
  gantry: [() => Y.gantry(32), wall, STONE], gantryS: [() => Y.gantry(23), wall, STONE], spring: [Y.mainspring, wall, SMALL], belfry: [Y.belfry, wall, STONE], fall: [Y.fallingTower, wall, STONE], frame: [Y.escapementFrame, wall, SMALL], furnace: [Y.furnace, wall, STONE], winch: [Y.winch, fine, SMALL],
  shrine: [() => Y.glassShrine(0.35).K, wall, SMALL], shrine2: [() => Y.glassShrine(0.8).K, wall, SMALL], glass: [() => Y.smallGlass(0.6).K, fine, SMALL], glass2: [() => Y.smallGlass(0.15).K, fine, SMALL], heap: [() => Y.dune(6.4, 1.5, 2), [0, 0, 0.1], null], heap2: [() => Y.dune(3.8, 0.7, 5), [0, 0, 0.1], null],
  stall: [() => Y.stall(0), fine, SMALL], stall2: [() => Y.stall(1), fine, SMALL], stall3: [() => Y.stall(2), fine, SMALL], crates: [() => Y.crates(0), fine, SMALL], crates2: [() => Y.crates(1), fine, SMALL], bench: [Y.bench, fine, SMALL], post: [Y.clockPost, fine, SMALL], urn: [() => Y.urn(1), fine, null], lamp: [Y.lampPost, fine, SMALL],
  rubble: [() => Y.rubble(1), fine, SMALL], rubble2: [() => Y.rubble(4), fine, SMALL], wheels: [Y.spareWheels, fine, SMALL], jack: [() => automaton(1.7), fine, SMALL], pike: [() => automaton(1.7, { spear: true }), fine, SMALL], bell: [() => Y.bell(1.5), fine, SMALL], bell2: [() => Y.bell(0.8), fine, SMALL], crucible: [Y.crucible, fine, SMALL],
  pier: [() => Y.pier(3), wall, STONE], pier2: [() => Y.pier(4), wall, STONE], workshop: [Y.workshop, wall, STONE], bellwall: [Y.bellWall, wall, STONE], glasswall: [Y.glassWall, wall, SMALL], colonnade: [Y.colonnade, wall, STONE], fallS: [Y.sandFall, [0, 0, 0.1], null], shardA: [() => Y.dialShard(2), wall, null], shardB: [() => Y.dialShard(9), wall, null], shardC: [() => Y.dialShard(5), wall, null],
  stray: [Y.strayArch, rough, STONE], rockA: [() => Y.rock(5.6, 20, 1), rough, null], rockB: [() => Y.rock(6.4, 26, 5), rough, null], rockC: [() => Y.rock(3.4, 12, 8), rough, null], watches: [() => Y.watches(17), fine, SMALL], boulder: [boulder, fine, null], bush: [bush, fine, null], ivy: [() => ivy(4.2, 3.4, 4), fine, null], ivy2: [() => ivy(3, 5, 9), fine, null],
};
const FEET = { workshop: 'rockA', bellwall: 'rockB', glasswall: 'rockA', colonnade: 'rockA',  bay: 'rockA', bayB: 'rockB', bayClock: 'rockA', bayTorn: 'rockB', front: 'rockA', sand: 'rockB', tower: 'rockB', tower2: 'rockA', pavilion: 'rockB', gantry: '', spring: 'rockB', belfry: 'rockA', fall: 'rockB', frame: 'rockA', furnace: 'rockB', winch: 'rockA', shrine: 'rockA', shrine2: 'rockB', crane: 'rockC' };
const DEEP = { workshop: -5.6, bellwall: -5.6, glasswall: -5.6, colonnade: -5.6,  bay: -5.6, bayB: -5.6, bayClock: -5.6, bayTorn: -5.6, front: -6, sand: -7.5, tower: -7.4, tower2: -7.4, crane: -7 }; // how far below the street a wall's own footing goes
// Walls: [how wide, how far its middle is behind the railing]
const WALLS = { workshop: [9.8, 3.2], bellwall: [9.8, 3.0], glasswall: [9.8, 3.2], colonnade: [11, 2.8],  bay: [9.4, 3.3], bayB: [9.4, 3.3], bayClock: [9.4, 3.3], bayTorn: [9.4, 3.3], front: [8.4, 3.0], sand: [13.4, 4.6], tower: [6.6, 4.2], tower2: [6.6, 4.2], pavilion: [10.4, 6.2] };

/* ---------- where they go ---------- */
// For each court: the walls round it, given in turn to whatever sides it has (never the south, where whoever looks on is standing);
// `ring` for one without sides: [clockwise from noon in degrees, what, how much farther out]. props: [what, x, z, turned, how large, how wide it is underfoot]
const COURT = {
  landing: { ring: [[-62, 'front'], [68, 'colonnade']], props: [['crates', -5.6, 3.6, 0.4], ['crates2', -6.4, -1.6, 1.2], ['post', 5.3, -5.2, -0.6], ['bench', -3.6, 6.6, 2.6]], still: [['stray', -26, -9, -14, 0.7]] },
  gate: { ring: [[-55, 'bayClock'], [-96, 'colonnade'], [55, 'bay'], [96, 'front']], props: [['stall', -9.0, -3.6, 1.2], ['stall2', 9.2, -2.6, -1.25], ['crates', 9.0, 4.6, 0.3], ['urn', -8.6, 4.9, 0], ['post', -7.2, -8.6, 0.4], ['urn', 7.2, -8.6, 0], ['bench', 7.6, 7.7, -2.5]] },
  winders: { sides: ['workshop', 'bayB', 'workshop', 'bay'], north: 1, props: [['wheels', -13.0, 6.0, 1.9], ['crates', 11.0, 7.6, 0.2], ['crates2', -11.6, -9.4, 0.5], ['post', 10.6, 3.2, -0.7], ['wheels', 13.6, 5.2, -1.57], ['urn', -8.2, 11.2, 0]] },
  pendulums: { sides: ['bayClock', 'colonnade', 'bayB', 'workshop'], props: [['pike', -9.2, -10.6, 0.5], ['pike', 9.2, -10.6, -0.5], ['bench', -13.4, 4.4, 1.57], ['urn', -13.6, -5.2, 0], ['urn', 13.2, 6.8, 0], ['crates', 9.6, 11.0, 0.8], ['post', -11.4, 9.6, 0.8]] },
  astrolabe: { ring: [[-14, 'tower'], [22, 'bayClock'], [55, 'bay'], [-92, 'bayB'], [88, 'tower2']], props: [['urn', -3.2, -13.4, 0], ['urn', 6.4, -12.2, 0], ['bench', 12.4, -5.4, -1.2], ['bench', -13.2, 3.0, 1.4], ['post', 10.4, -8.8, -0.7], ['jack', -13.0, -2.6, 1.2]] },
  market: { sides: ['glasswall', 'sand', 'glasswall', 'bay'], props: [['stall', -10.6, 7.6, 2.2], ['stall2', 11.4, -8.2, -0.6], ['stall3', 7.2, -10.4, -0.25], ['stall', 14.2, -4.0, -1.3], ['glass', -8.4, -10.4, 0], ['glass2', -7.6, -6.8, 0], ['crates', -7.4, 10.6, 0.4], ['crates2', 15.4, 0.4, 0.2], ['post', 3.4, 11.4, 0], ['heap2', -9.8, -8.6, 0], ['bench', -13.6, 3.4, 1.4]] },
  strikers: { sides: ['bellwall', 'bay', 'colonnade'], north: 1, props: [['jack', -8.6, -9.4, 0.6], ['jack', -11.6, 4.0, 1.4], ['jack', 9.4, 8.6, -2.2], ['jack', -7.2, 10.6, 2.6], ['bell2', 7.4, -8.4, 0.3], ['bell2', -11.6, -4.0, 0], ['post', 11.4, 6.0, -1]] },
  broken: { sides: ['bayTorn', 'fall', 'bayTorn', 'colonnade'], props: [['rubble', -10.8, -8.6, 0.4, 1.3], ['rubble2', 11.6, 3.0, 1, 1.5], ['rubble', 8.2, 9.6, 2, 1.1], ['rubble2', -8.8, 6.8, 2.2, 1], ['wheels', 10.2, -9.0, -0.7], ['crates2', -13.0, 3.8, 1.2], ['jack', 12.0, 8.0, -1.9]] },
  winding: { sides: ['workshop', 'bayB', 'workshop'], north: 1, props: [['wheels', -9.0, 2.2, 1.57], ['crates', 5.2, 6.8, 0.2], ['crates2', -6.2, -6.6, 0.7], ['bell2', 6.2, -6.4, 0]] },
  escapement: { ring: [[8, 'frame', 1.2], [52, 'bay'], [94, 'workshop'], [130, 'crane']], props: [['wheels', 7.6, -6.2, -0.8], ['post', -9.2, 0.2, 1.2], ['urn', 8.8, 3.6, 0], ['crates', 3.4, 9.0, 0.3], ['wheels', -3.2, -9.0, 0.2]] },
  cellar: { sides: ['sand', 'glasswall', 'sand'], props: [['heap', -6.4, -6.2, 0], ['heap', -8.0, 3.2, 1.2, 0.8], ['glass2', -2.4, -8.8, 0], ['glass', 3.8, -8.4, 0], ['heap2', 5.4, 7.2, 0], ['glass2', -6.0, 7.2, 0], ['crates2', 7.0, -5.8, 0.4]] },
  foundry: { sides: ['bellwall', 'colonnade', 'workshop'], north: 1, props: [['bell', -5.6, 6.4, 0.3], ['bell2', 6.6, 6.6, 0], ['bell', 9.0, -2.6, 0], ['crucible', 4.0, -7.4, 0.4], ['crucible', -4.4, -7.4, -0.3], ['crates', 9.0, 3.2, 0.3], ['bell2', -7.2, 4.0, 1]] },
  lost: { ring: [[-20, 'pavilion'], [-70, 'bayTorn'], [32, 'bay'], [70, 'bayTorn']], props: [['rubble', 5.4, 5.8, 0], ['bench', -6.6, 1.2, 1.4], ['urn', 5.0, -5.6, 0], ['urn', -4.6, -6.0, 0], ['rubble2', -5.2, 5.6, 1, 0.8], ['post', 6.9, -2.8, -1]] },
};
// For each street, by the court it leads to: what stands on its left and on its right, going north
const STREET = {
  winders: [['front', 'bay', 'front'], ['front', 'bayClock', 'workshop']], pendulums: [['bay', 'bayClock', 'bayB'], []], astrolabe: [['bayB', 'workshop'], ['bay', 'bayB']], market: [[], ['bay', 'bayClock', 'bayB']],
  strikers: [['glasswall', 'bay'], ['bayB', 'bellwall']], broken: [[], []], floor: [['bayTorn', 'bayB'], ['bay', 'bayTorn']],
};
// Arches and girders over the way: [the court the street leads to, how far along it from its middle, what]
const OVER = [['winders', 5.5, 'gate'], ['strikers', -2, 'gate2'], ['floor', 3, 'gate']];

export function longStreet(w, mat) {
  const { P, B } = w.lay, by = Object.fromEntries(P.map((p, i) => [p.key, { p, i }])), models = new Map(), items = [], cells = w.rich ? (c) => c : ([, b, c]) => [b, (b * 2 + c) / 3, c], still = new T.MeshBasicMaterial();
  const model = (name, make, cut, shade) => {
    if (models.has(name)) return models.get(name);
    const K = make(); if (shade) soot(K, { ground: -40, ...shade }); const g = K.build(), at = (c) => reducedModel(g, c, true) ?? g;
    const o = { name, cuts: cells(cut).map((c) => (c ? at(c) : g)), shade: reducedModel(g, 0.22, true) ?? g }; g.computeBoundingSphere(); for (const q of [...o.cuts, o.shade]) { q.boundingSphere = g.boundingSphere.clone(); } models.set(name, o); return o;
  };
  // The one way in for everything that does not move. far: how far off it is still drawn
  const stand = (o, x, y, z, yaw = 0, k = 1, { far = 215, shadow = true, tilt } = {}) => {
    const m = new T.Mesh(o.cuts[0], mat); m.position.set(x, y, z); m.rotation.set(0, yaw, 0); if (tilt) m.rotation.set(...tilt); m.scale.setScalar(k); m.receiveShadow = true; m.userData.hours = 1; w.g.add(m);
    if (shadow) { const s = new T.Mesh(o.shade, still); s.position.copy(m.position); s.rotation.copy(m.rotation); s.scale.copy(m.scale); s.castShadow = true; s.layers.set(CASTER); w.g.add(s); }
    m.updateMatrixWorld(true); const c = o.cuts[0].boundingSphere.center.clone().applyMatrix4(m.matrixWorld); items.push({ m, name: o.name, cuts: o.cuts, x: c.x, z: c.z, r: o.cuts[0].boundingSphere.radius * k, far, now: 0 }); return m;
  };
  const put = (name, x, y, z, yaw, k, o) => stand(model(name, ...MODELS[name]), x, y, z, yaw, k, o);
  const once = (name, K, x, z, o) => stand(model(name, () => K, o?.cut ?? rough, o?.shade === undefined ? SMALL : o.shade), x, 0, z, o?.yaw, 1, o);
  // What turns or swings: gone when far off, and then it need not be reckoned either
  const move = (name, make, x, y, z, yaw, f, { far = 130, k = 1, shadow = true } = {}) => {
    const o = model(name, make, w.rich ? [0.02, 0.08, 0.2] : [0, 0.05, 0.16], SMALL), root = new T.Group(), m = new T.Mesh(o.cuts[0], mat); root.position.set(x, y, z); root.rotation.y = yaw; m.scale.setScalar(k); m.castShadow = m.receiveShadow = shadow; m.userData.hours = 1; root.add(m); w.g.add(root); f(m, 0);
    items.push({ m, cuts: o.cuts, x, z, r: 0, far, now: 0 }); w.anim.push((t, steady) => { if (m.visible) f(m, steady ? 0 : t); }); return m;
  };
  const glass = (name, make, x, y, z, yaw = 0) => { if (!models.has(name)) models.set(name, make().build()); const m = new T.Mesh(models.get(name), glassMat()); m.position.set(x, y, z); m.rotation.y = yaw; m.renderOrder = 3; m.userData.hours = 1; w.g.add(m); items.push({ m, x, z, r: 5, far: 90 }); };
  const free = (x, z, r) => floorAt(P, x, z, -r) < 0 && !onCrossing(w.lay, x, z, -r);
  // A length of wall with its rock under it, if there is room for it there
  const raise = (name, x, z, yaw, seed = 0) => {
    const [wide] = WALLS[name] ?? [6, 3], u = [cos(yaw), -sin(yaw)], v = [sin(yaw), cos(yaw)], deep = name === 'pavilion' ? 4.6 : 2.2;
    for (const s of [-1, -0.5, 0, 0.5, 1]) for (const d of [-deep, deep]) { const h = s * (wide / 2 - 0.4); if (!free(x + u[0] * h + v[0] * d, z + u[1] * h + v[1] * d, 0.5)) return false; }
    put(name, x, 0, z, yaw); if (/^bay(B|Clock)?$/.test(name)) rows.push([x, z, yaw]); const foot = FEET[name]; if (foot) put(foot, x, DEEP[name] ?? -4.4, z, seed * 1.7, 1, { shadow: false });
    if (name === 'sand') glass('sandG', () => sandArcade(0.4).G, x, 0, z, yaw); return true;
  };
  // An arch comes with the pier on its left. Whichever row stops there wants one on its right as well
  const rows = [], ends = () => { for (const [x, z, yaw] of rows) { const u = x + cos(yaw) * 4.7, v = z - sin(yaw) * 4.7; if (rows.some(([a, b, c]) => hypot(a - cos(c) * 4.7 - u, b + sin(c) * 4.7 - v) < 3.4)) continue; const fits = (a, b) => [-1, 1].every((s) => [-1.9, 2.1].every((d) => free(a + cos(yaw) * 1.8 * s + sin(yaw) * d, b - sin(yaw) * 1.8 * s + cos(yaw) * d, 0.25))); for (const [back, out] of [[0, 0], [1.4, 1.2], [1.6, 2.4]]) { const a = u - cos(yaw) * back - sin(yaw) * out, b = v + sin(yaw) * back - cos(yaw) * out; if (!fits(a, b)) continue; put(out ? 'pier' : 'pier2', a, 0, b, yaw); put('rockC', a, -5.6, b, a, 1, { shadow: false }); break; } } };
  const halo = (x, y, z, k = 1.8) => w.halos.push([x, y, z, k, 0xffb33c]);
  const lamp = (x, z, yaw = 0) => { put('lamp', x, 0, z, yaw, 1, { far: 110 }); halo(x, 2.05, z); };

  /* ---------- the ground ---------- */
  const lines = (K, a, b, half) => both((s) => { block(K, [s * half, 0.02, (a + b) / 2], [0.42, 0.05, abs(a - b)], M.night, { b: 0 }); both((q) => block(K, [s * half + q * 0.27, 0.026, (a + b) / 2], [0.09, 0.055, abs(a - b)], M.gold, { b: 0 })); });
  const flags = (K, x0, x1, z0, z1, i0 = 0) => { for (let i = 0, z = z0 + 0.8; z < z1 - 0.5; z += 1.62, i++) for (let j = 0, x = x0 + 0.85; x < x1 - 0.5; x += 1.7, j++) if (dice(i * 13 + j, i0) > 0.55) block(K, [x, 0.012, z], [1.6, 0.035, 1.54], dice(i + j * 7, i0) > 0.6 ? M.ivory : M.pale, { b: 0, tone: 0.84 + 0.2 * dice(i, j + i0) }); };
  const FLOOR = {
    landing(K) { roundel(K, 0, 0, 4.4, 0.012, { dial: true, web: 8 }); },
    gate(K, p) { roundel(K, 0, 0, 6.2, 0.012, { dial: true, web: 8 }); roundel(K, 0, 0, 2.6, 0.02, { web: 0 }); times(12, (i) => roundel(K, sin((i / 12) * TAU) * 10.4, cos((i / 12) * TAU) * 10.4, 0.9, 0.012, { web: 0 })); },
    winders(K) { const T0 = 4.2 * TAU, n = 170, P = (off) => times(n + 1, (i) => { const t = i / n, a = t * T0, r = 1.4 + 8.6 * t; return [sin(a) * (r + off), 0.012, -cos(a) * (r + off)]; }); strip(K, P(0), 0.62, 0.02, M.night, [0, 1, 0]); strip(K, P(0.42), 0.1, 0.03, M.gold, [0, 1, 0]); strip(K, P(-0.42), 0.1, 0.03, M.gold, [0, 1, 0]); turned(K, [[1.5, 0.014], [0, 0.014]], M.slate, { n: 40 }); },
    pendulums(K) { // the arc that the great weights draw, ruled in seconds
      for (const [r, m, d] of [[10.4, M.gold, 0.09], [9.9, M.night, 0.4], [9.4, M.gold, 0.09], [6.0, M.gold, 0.07]]) turned(K, [[r + d, 0.012], [r + d * 0.7, 0.026], [r - d * 0.7, 0.026], [r - d, 0.012]], m, { n: 48, arc: 2.5, from: -1.25, p: [0, 0, -1.4] }); for (let i = -10; i <= 10; i++) { const a = i * 0.12, S = new Kit(); block(S, [0, 0.018, 0], [i % 5 ? 0.07 : 0.2, 0.026, i % 5 ? 0.9 : 1.9], i % 5 ? M.night : M.gold, { b: 0 }); K.put(S, place(sin(a) * 8.2, 0, cos(a) * 8.2 - 1.4, a)); }
      roundel(K, 0, -4, 4.2, 0.012, { dial: true, web: 6 }); both((s) => roundel(K, s * 10.6, -5.4, 2.0, 0.012, { web: 4 })); },
    astrolabe(K) { floorDial(K, 11.4, 5.6); roundel(K, 0, 0, 4.7, 0.014, { web: 0 }); times(8, (i) => roundel(K, sin((i / 8 + 1 / 16) * TAU) * 13.3, cos((i / 8 + 1 / 16) * TAU) * 13.3, 1.2, 0.012, { web: 0 })); },
    market(K) { for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) if ((i + j) % 2 === 0) { if (hypot(i * 3, j * 3.6) > 11.6) continue; if (i % 2 === 0 && j % 2 === 0) roundel(K, i * 3.4, j * 3.8, 1.7, 0.012, { dial: (i + j) % 4 === 0, web: 4 }); } for (let i = 0; i < 9; i++) strip(K, times(41, (k) => { const x = -13 + (k * 26) / 40; return [x, 0.012, -9.6 + i * 2.4 + 0.42 * sin(x * 0.75 + i * 0.9)]; }), i % 3 ? 0.1 : 0.2, 0.02, i % 3 ? M.gold : M.brass, [0, 1, 0]) },
    strikers(K) { for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, S = new Kit(); S.put(numeral(i, 1.9, M.night, { d: 0.02, fat: 1.1 }), place(0, 0, 0, 0, 1, -Q)); K.put(S, place(sin(a) * 9.2, 0.014, -cos(a) * 9.2, -a)); } for (const [r, d] of [[10.6, 0.1], [7.8, 0.08], [4.4, 0.1]]) turned(K, [[r + d, 0.01], [r + d * 0.7, 0.026], [r - d * 0.7, 0.026], [r - d, 0.01]], M.gold, { n: 72 }); turned(K, [[4.3, 0.014], [3.3, 0.014]], M.slate, { n: 48 }); roundel(K, 0, 0, 3.1, 0.014, { web: 0 }); both((s) => { const H = new Kit(); hand(H, s > 0 ? 7.2 : 5, 0.34, M.gold, { d: 0.03 }); const F = new Kit(); F.put(H, place(0, 0, 0, 0, 1, -Q)); K.put(F, place(0, 0.04, 0, s * 0.7 + 0.5)); }); },
    broken(K) { for (const i of [0, 1, 3, 4, 6, 7, 8, 10, 11]) { const a = (i / 12) * TAU, d = i % 4 === 0 ? 0.5 : 0, tilt = i % 3 === 0 ? 0.02 : 0, S = new Kit(), ar = (q, u, v) => times(7, (k) => { const t = u + ((v - u) * k) / 6; return [sin(t) * q, cos(t) * q]; }); plate(S, [...ar(9.4, -0.245, 0.245), ...ar(5.6, 0.245, -0.245)], 0, 0.02 + tilt, M.slate, { back: false, b: 0.01 }); for (const q of [9.7, 5.4]) plate(S, [...ar(q + 0.09, -0.25, 0.25), ...ar(q - 0.09, 0.25, -0.25)], 0, 0.035 + tilt, M.gold, { back: false, b: 0.01 }); S.put(numeral(i, 2.2, M.ivory, { d: 0.03, fat: 1.4 }), place(0, 7.5, 0.03 + tilt)); const F = new Kit(); F.put(S, place(0, 0, 0, 0, 1, -Q)); K.put(F, place(sin(a) * d, 0, -cos(a) * d, -a)); } roundel(K, 0, 0, 3.4, 0.012, { web: 0 }); for (const [x, z, l, a] of [[-2, -1, 9, 0.7], [3, 2, 8, 2.1], [1, -5, 7, 1.4], [-5, 4, 6, 0.2], [6, -4, 6, 2.8], [-6, -5, 5, 1.9], [5, 7, 5, 1.1]]) crack(K, x, z, l, a); },
    winding(K) { roundel(K, 0, 0, 4.6, 0.012, { web: 6 }); }, escapement(K) { roundel(K, 0, 0, 5.4, 0.012, { web: 8 }); roundel(K, 0, 0, 2.2, 0.02, { dial: true, web: 0 }); }, cellar(K) { roundel(K, 0, 0, 4.4, 0.012, { dial: true, web: 4 }); },
    foundry(K) { roundel(K, 0, 0, 3.4, 0.012, { web: 8 }); for (const r of [5.4, 5.9]) turned(K, [[r + 0.07, 0.01], [r, 0.024], [r - 0.07, 0.01]], M.gold, { n: 60 }); }, lost(K) { roundel(K, 0, 0, 5, 0.012, { dial: true, web: 0 }); for (const [x, z, l, a] of [[-1, 1, 7, 0.7], [2, -2, 6, 2.1]]) crack(K, x, z, l, a); },
  };
  // what gathers along a railing: small rounds of brass, chips of stone, grass
  function verge(K, p) { const n = round(p.bound * 1.5); for (let i = 0; i < n; i++) { const a = (i / n) * TAU, x = sin(a), z = cos(a), d = reachAt(p, x, z) - 1.75; if (onCrossing(w.lay, p.x + x * (d + 1), p.z + z * (d + 1), 0)) continue; if (i % 2 === 0) roundel(K, x * d, z * d, 0.5, 0.012, { web: 0 }); for (let j = 0; j < 2; j++) { const k = 0.07 + 0.13 * dice(i, j), b = a + (dice(i, j + 4) - 0.5) * 0.1, e = d + 1.0 + 0.35 * dice(i, j + 2), S = new Kit(); block(S, [0, k * 0.3, 0], [k, k * 0.7, k * 0.8], M.wall, { b: 0 }); K.put(S, place(sin(b) * e, 0, cos(b) * e, i, 1, 0.2)); } if (i % 5 === 1) crack(K, x * (d - 0.4), z * (d - 0.4), 2 + 2 * dice(i, 9), i); } }

  // The wall a court stands on: dressed stone with blind arches in it, and under that the rock, let down in pieces
  function skirt(K, p) {
    for (const s of p.hull) { const l = s.hi - s.lo, S = new Kit(); if (l < 0.5) continue; const n = max(1, round(l / 3.4)), q = l / n;
      slab(S, 0, -0.5, 0.86, l + 0.3, 0.42, 0.6, M.pale, { b: 0.05 }); slab(S, 0, -4.4, 0.62, l + 0.16, 3.9, 0.7, M.ivory, { b: 0.03 }); slab(S, 0, -4.7, 0.76, l + 0.3, 0.4, 0.9, M.pale, { b: 0.05 });
      if (l > 2.4) for (let i = 0; i < n; i++) { const x = -l / 2 + (i + 0.5) * q, r = min(1.05, q * 0.34), O = times(11, (k) => { const a = PI - (PI * k) / 10; return [cos(a) * r, 1.6 + sin(a) * r]; }), D = [[-r, 0], ...O, [r, 0]], H = new Kit(); plate(H, D, 0, 0.03, M.deep, { back: false, b: 0 }); hoop(H, r, r + 0.24, 0.16, M.pale, { p: [0, 1.6, 0.04], a0: 0, a1: PI, n: 14, b: 0.03 }); S.put(H, place(x, -4.1, 0.98)); slab(S, x - q / 2, -4.3, 0.92, 0.5, 3.8, 0.36, M.pale, { b: 0.04 }); }
      const t = (s.lo + s.hi) / 2; K.put(S, place(s.nx * s.d + s.nz * t, 0, s.nz * s.d - s.nx * t, atan2(s.nx, s.nz))); }
    return K;
  }
  /* ---------- a court ---------- */
  function court(p, index) {
    const plan = COURT[p.key]; if (!plan) return; const at = (x, z) => [p.x + x, p.z + z], out = (a, more) => { const d = reachAt(p, sin(a), -cos(a)) + more; return at(sin(a) * d, -cos(a) * d); };
    { const K = new Kit(); FLOOR[p.key]?.(K, p); verge(K, p); once('floor ' + p.key, K, p.x, p.z, { cut: [0.02, 0.04, 0.14], shade: null, shadow: false, far: 120 }); }
    once('rail ' + p.key, skirt(arenaRail(p.out.E), p), p.x, p.z, { cut: [0.03, 0.13, 0.32], far: 150 });
    const seen = [];
    for (const [deg, name, more = 0] of plan.ring ?? []) { const a = (deg * PI) / 180, [x, z] = out(a, (WALLS[name]?.[1] ?? 3.4) + more + 0.5); if (raise(name, x, z, -a, deg)) seen.push([name, x, z, -a]); }
    if (plan.sides) {
      let turn = 0; const sides = p.hull.filter((s) => s.nz < 0.4 && !(plan.north && s.nz < -0.9)).sort((a, b) => atan2(a.nx, -a.nz) - atan2(b.nx, -b.nz));
      for (const s of sides) { const yaw = atan2(-s.nx, -s.nz), gap = s.door === undefined ? 0 : (p.key && min(8.4, w.roadsOf(index)[s.door]?.[2] ?? 6)) + 0.9;
        for (const [lo, hi] of gap ? [[s.lo, -gap], [gap, s.hi]] : [[s.lo, s.hi]]) { let t = lo - 1.4; const parts = []; for (let i = 0; i < 6; i++) { const name = plan.sides[(turn + i) % plan.sides.length], [wide] = WALLS[name] ?? [8, 3]; if (t + wide > hi + 4.2) break; parts.push([name, t + wide / 2]); t += wide; } if (!parts.length) continue; turn += parts.length; const slack = (hi + 1.4 - t) / 2;
          for (const [name, u] of parts) { const d = s.d + (WALLS[name]?.[1] ?? 3.6), v = u + slack; if (raise(name, p.x + s.nx * d + s.nz * v, p.z + s.nz * d - s.nx * v, yaw, turn + u)) seen.push([name, p.x + s.nx * d + s.nz * v, p.z + s.nz * d - s.nx * v, yaw]); } } }
    }
    const thing = ([name, x, z, yaw = 0, k = 1]) => { const [X, Z] = at(x, z); put(name, X, 0, Z, yaw, k, { far: 110 }); const r = (FOOT[name] ?? 0.7) * k; if (name === 'stall' || name === 'stall2' || name === 'stall3') both((s) => w.solids.push({ x: X + cos(yaw) * s * 1.0, z: Z - sin(yaw) * s * 1.0, r: 1.15 })); else if (!name.startsWith('heap')) w.solids.push({ x: X, z: Z, r }); w.ao(X, Z, r * 1.7, 0.5); if (name === 'post') halo(X, 5.5, Z, 1.3); if (name === 'glass' || name === 'glass2') glass(name + 'G', () => Y.smallGlass(name === 'glass' ? 0.6 : 0.15).G, X, 0, Z); };
    plan.props.forEach(thing);
    times(9, (i) => { const a = (i / 9) * TAU + 0.35, d = reachAt(p, sin(a), cos(a)) - 2.4; put(i % 2 ? 'rockC' : 'rockA', p.x + sin(a) * d, -4.7, p.z + cos(a) * d, i * 2, i % 2 ? 1.2 : 0.85, { shadow: false }); });
    // lanterns at the mouth of every street
    for (const b of B) for (const [i, o] of [[b.a, b.b], [b.b, b.a]]) { if (i !== index) continue; const q = P[o], l = hypot(q.x - p.x, q.z - p.z), dx = (q.x - p.x) / l, dz = (q.z - p.z) / l, d = p.r + 0.75, h = b.w + 0.42; both((s) => lamp(p.x + dx * d - dz * h * s, p.z + dz * d + dx * h * s, atan2(dx, dz))); }
    // greenery at the feet of the walls, and over the tops of some
    seen.forEach(([name, x, z, yaw], i) => { if (!name.startsWith('bay') && name !== 'front') return; const s = i % 2 ? 1 : -1, q = 2.75, X = x + cos(yaw) * 3.6 * s + sin(yaw) * q, Z = z - sin(yaw) * 3.6 * s + cos(yaw) * q; put('bush', X, -0.15, Z, i, 0.75 + 0.5 * dice(i, index), { far: 80, shadow: false }); if ((i + index) % 2 === 0 && name !== 'front') put(i % 4 ? 'ivy' : 'ivy2', x + cos(yaw) * 2.4 * s + sin(yaw) * 1.8, 17.2, z - sin(yaw) * 2.4 * s + cos(yaw) * 1.8, yaw, 1, { far: 90, shadow: false }); });
    KNOWN[p.key]?.(p, at, out);
  }
  const FOOT = {  crates: 1.45, crates2: 1.45, bench: 1.0, post: 0.6, urn: 0.65, wheels: 1.8, jack: 1.15, pike: 1.15, bell: 1.6, bell2: 0.9, crucible: 1.1, glass: 0.95, glass2: 0.95, rubble: 1.2, rubble2: 1.2 };
  // Wheels turning in the open, over everybody's head
  const hangers = (x, z, yaw, wide) => { const o = wide > 30 ? 'gantry' : 'gantryS'; put(o, x, 0, z, yaw); both((s) => put('rockC', x + cos(yaw) * s * (wide > 30 ? 16 : 11.5), -6.4, z - sin(yaw) * s * (wide > 30 ? 16 : 11.5), s, 1.1, { shadow: false })); for (const [u, d, r, n] of wide > 30 ? Y.HANGERS : Y.HANGERS.slice(1, 4)) move('hangwheel', Y.hangWheel, x + cos(yaw) * u, Y.SPAN - d, z - sin(yaw) * u + 0.95, yaw, (m, t) => { m.rotation.z = ((n % 4 ? 1 : -1) * 0.5 * t) / r; }, { k: r, far: 150 }); };
  // The one thing in each that is in no other
  const KNOWN = {
    winders(p, at) { const s = p.hull.find((q) => q.nz < -0.9), [x, z] = at(-3.4, -s.d - 3.4); raise('spring', x, z, 0, 3); move('barrel', () => { const K = new Kit(); cog(K, 1, 40, 0.24, M.bronze, { spokes: 8 }); return K; }, p.x - 11.6, 6.0, p.z - s.d - 2.4, 0, (m, t) => { m.rotation.z = -0.12 * t; }, { k: 2.4 }); move('barrel', null, p.x - 13.9, 9.1, p.z - s.d - 2.2, 0, (m, t) => { m.rotation.z = 0.12 * 1.6 * t + 0.1; }, { k: 1.5 }); },
    pendulums(p, at) { const [x, z] = at(0, -10.4); put('gantry', x, 0, z - 6.4, 0); both((s) => { put('rockC', x + s * 16, -6.4, z - 6.4, s, 1.2, { shadow: false }); }); for (const [u, k, t0] of [[-7.8, 1.0, 0], [0, 1.15, 2.1], [7.8, 1.0, 4.2]]) move('plumb', plumb, x + u, Y.SPAN - 0.1, z - 6.4, 0, (m, t) => { m.rotation.z = 0.3 * sin(t * 0.95 + t0); }, { k, far: 190 }); },
    astrolabe(p) { const y = 20.5, R = 9.2; for (let i = 0; i < 4; i++) move('ring' + i, () => sunRing(i), p.x, y, p.z - 3, 0, (m, t) => { m.rotation.set([1.25, 1.12, 0.5, 1.45][i] + (i ? 0 : 0.06 * sin(t * 0.3)), [0, 0.5, -0.8, 0.2][i] + (i % 2 ? 0.13 : -0.15) * t, [0, 0.35, -0.5, 0.9][i]); }, { k: R, far: 200 }); move('globe', sunGlobe, p.x, y, p.z - 3, 0, (m, t) => { m.rotation.set(0.3, 0.2 * t, 0.2); }, { k: R * 1.1, far: 200 }); w.halos.push([p.x, y, p.z - 2.6, 9, 0xffc164]); },
    market(p, at) { hangers(p.x, p.z - 13.5, 0, 34); const s = p.hull.find((q) => q.nz < -0.9), [x, z] = at(-10.6, -s.d - 4.2); if (raise('shrine', x, z, 0, 2)) glass('shrineG', () => Y.glassShrine(0.35).G, x, 0, z); const [u, v] = at(9.4, -s.d - 4.2); if (raise('shrine2', u, v, 0, 4)) glass('shrine2G', () => Y.glassShrine(0.8).G, u, 0, v); },
    strikers(p, at, out) { const [x, z] = out(-0.24, 5.6); put('belfry', x, 0, z, 0.24, 1.4); put('rockB', x, -6, z, 1, 1.2, { shadow: false });  },
    broken(p, at) { for (const [n, x, y, z, t] of [['shardA', 8, 8.5, -25, [0.9, 0.3, 0.2]], ['shardB', -17, 6, -20, [0.7, -0.6, -0.3]], ['shardC', 24, 4, -8, [0.5, 1.2, 0.35]]]) put(n, p.x + x, y, p.z + z, 0, 1, { shadow: false, tilt: t }); put('tower', p.x - 24, 44, p.z - 30, 0.4, 1, { shadow: false, tilt: [PI, 0.4, 0.06] }); for (const [x, y, z, k] of [[17, 9, -19, 2.4], [-20, 13, -12, 1.9], [-15, 6, -21, 1.3], [21, 15, -10, 1.6]]) put('boulder', p.x + x, y, p.z + z, x, k, { shadow: false }).receiveShadow = false; },
    winding(p) { const s = p.hull.find((q) => q.nz < -0.9); raise('winch', p.x + 0.6, p.z - s.d - 3, 0, 2); const K = new Kit(), g = by.winders.p, a = [0, 4.7, 0], b = [g.x - 6.6 - p.x, 10.4, 0]; catenary(K, a, [6, 15.5, 0], M.iron, { r: 0.2, sag: 0.2 }); catenary(K, [6, 15.5, 0], b, M.iron, { r: 0.2, sag: 2.2 }); once('cable', K, p.x + 0.6, p.z - s.d - 3, { cut: fine, shade: null, far: 130 }); put('crane', p.x + 7.4, 0, p.z - s.d - 4.6, PI); hangers(p.x - 2, p.z - 15, 0, 26); },
    escapement(p, at, out) { const [x, z] = out((8 * PI) / 180, 3.4 + 1.2 + 0.5), yaw = (-8 * PI) / 180, tick = (t) => { const n = floor(t), f = min(1, (t - n) * 6); return n + f * f * (3 - 2 * f); }; move('escape', Y.escapeWheel, x, Y.TICK.wheel[1], z, yaw, (m, t) => { m.rotation.z = (-tick(t) * TAU) / Y.TICK.teeth; }); move('anchor', Y.anchor, x, Y.TICK.anchor[1], z, yaw, (m, t) => { m.rotation.z = 0.075 * sin(t * PI); }); },
    cellar(p) { for (const [x, z] of [[-6.4, -6.2], [-8.0, 3.2]]) { put('fallS', p.x + x, 0.4, p.z + z, 0, 1, { shadow: false }); } put('gantryS', p.x - 0.5, 0, p.z - 14.6, 0); },
    foundry(p) { hangers(p.x + 3, p.z - 13.4, 0, 26); const s = p.hull.find((q) => q.nz < -0.9), x = p.x - 1, z = p.z - s.d - 5.4; raise('furnace', x, z, 0, 3); w.halos.push([x, 1.8, z + 5.4, 2.2, 0x7a3a10]); for (const [a, b] of [[4, -7.4], [-4.4, -7.4]]) w.halos.push([p.x + a, 0.8, p.z + b, 1.8, 0x9a5520]); },
    lost(p) { for (const [n, x, y, z, t] of [['shardB', 7, 7, -17, [0.8, 0.4, 0.2]], ['shardA', -15, 4, -4, [0.5, -1.1, -0.3]]]) put(n, p.x + x, y, p.z + z, 0, 0.9, { shadow: false, tilt: t }); put('tower2', p.x - 4, 41, p.z - 24, 0, 1.1, { shadow: false, tilt: [PI, 0.3, -0.05] }); put('rockB', p.x - 4, 46, p.z - 24, 0, 0.9, { shadow: false, tilt: [PI, 0, 0] }); },
  };

  /* ---------- a street ---------- */
  function street(b) {
    const A = P[b.a], C = P[b.b], c = crossing(w, b), half = b.w, L = c.length, K = new Kit(), R = new Kit(), wide = b.w > 4; if (L < 1) return;
    if (wide) { lines(K, -L / 2, L / 2, half - 1.1); flags(K, -half + 1.5, half - 1.5, -L / 2, L / 2, b.b); const n = max(1, round(L / 15)); for (let i = 0; i < n; i++) roundel(K, 0, -L / 2 + ((i + 0.5) * L) / n, (i + b.b) % 2 ? 2.3 : 2.8, 0.03, { dial: (i + b.b) % 2 === 0, web: 4 }); crack(K, 1.6, L * 0.2, 4, 0.8); crack(K, -2, -L * 0.24, 3.4, 2.2); }
    else { both((s) => { block(K, [s * (half - 0.62), 0.02, 0], [0.12, 0.05, L], M.gold, { b: 0 }); block(K, [s * (half - 0.9), 0.02, 0], [0.12, 0.04, L], M.night, { b: 0 }); }); const n = max(2, round(L / 5)); for (let i = 0; i < n; i++) roundel(K, 0, -L / 2 + ((i + 0.5) * L) / n, 1.15, 0.03, { web: 0 }); }
    // its rails, the wall under them, and arches down to the rock
    const n = max(2, round(L / 3.6)); both((s) => { parapet(R, times(n + 1, (i) => [s * (half + 0.12), -L / 2 + (i * L) / n]), 0, 1.02); slab(R, s * (half + 0.1), -0.62, 0, 0.75, 0.4, L + 0.4, M.pale, { b: 0.06 }); slab(R, s * (half - 0.05), -1.9, 0, 0.6, 1.3, L + 0.2, M.wall, { b: 0.03 }); const m = max(1, round(L / 7)); for (let i = 0; i <= m; i++) slab(R, s * (half - 0.1), -7, -L / 2 + (i * L) / m, 1.1, 6.6, 1.5, M.wall, { b: 0.05 }); });
    const m = max(1, round(L / 7)); for (let i = 0; i < m; i++) { const l = L / m, r = l / 2 - 0.75, O = times(13, (k) => { const a = PI - (PI * k) / 12; return [cos(a) * r, -1.9 - r * 0.9 + sin(a) * r * 0.9]; }), S = new Kit(); plate(S, [[-l / 2, -1.3], [-l / 2, -1.9 - r * 0.9], ...O, [l / 2, -1.9 - r * 0.9], [l / 2, -1.3]], -half + 0.3, half - 0.3, M.wall, { b: 0.04 }); R.put(S, place(0, 0, -L / 2 + (i + 0.5) * l, Q)); }
    once('way ' + b.a + b.b, K, c.x, c.z, { yaw: c.a, cut: [0.02, 0.04, 0.14], shade: null, shadow: false, far: 120 }); once('rails ' + b.a + b.b, R, c.x, c.z, { yaw: c.a, cut: [0.03, 0.13, 0.32], far: 170 });
    for (let i = 0; i <= m; i += 2) { const t = -L / 2 + (i * L) / m; put(i % 4 ? 'rockC' : 'rockA', c.x + c.dx * t, -6.2, c.z + c.dz * t, i, wide ? 1 : 0.75, { shadow: false }); }
    // [left, right], going the way the street goes
    const local = (s, t) => [c.x + c.dx * t - c.dz * s, c.z + c.dz * t + c.dx * s]; // s to the right
    (STREET[C.key] ?? []).forEach((list, side) => { if (b.b > 8 || b.a > 8) return; const s = side ? 1 : -1; let t = -list.reduce((q, name) => q + WALLS[name][0], 0) / 2; list.forEach((name, i) => { const [wideB, off] = WALLS[name], [x, z] = local(s * (half + 0.4 + off), t + wideB / 2); t += wideB; raise(name, x, z, atan2(s * c.dz, -s * c.dx), i + b.b * 3); }); });
    for (const [key, t, name] of OVER) if (key === C.key && b.b <= 8) { const [x, z] = local(0, t); put(name, x, 0, z, c.a + PI); both((s) => { const [u, v] = local(s * 9.45, t); put('rockC', u, -5.4, v, s, 1.1, { shadow: false }); }); }
    if (['pendulums', 'strikers', 'broken'].includes(C.key)) { const [x, z] = local(0, -L * 0.2); put('watches', x, 12.6, z, c.a, 1, { far: 90 }); }
    if (wide && L > 12) both((s) => { const [x, z] = local(s * (half - 0.35), L * 0.08); lamp(x, z, c.a); w.solids.push({ x, z, r: 0.5 }); });
  }

  /* ---------- the air round it ---------- */
  function air() {
    ends();
    // what never belonged to the street, or no longer does: [what, x, y, z, turned, how large]
    const STRAY = [['pavilion', -46, -9, -34, 0.6, 1], ['stray', 44, -8, -40, -2.4, 1], ['rotunda', 52, -14, -84, -0.5, 1], ['stray', -52, -5, -128, 0.7, 1.1], ['pavilion', -30, -12, -146, 0.4, 1.1], ['tower', -58, -14, -176, 0.6, 1.1], ['pavilion', 84, -10, -196, -0.6, 1], ['stray', 66, -4, -214, -2.6, 1], ['rotunda', 60, -10, -228, -0.8, 1.05], ['tower2', -56, -10, -262, 0.8, 1], ['stray', -48, -7, -286, 0.8, 1], ['pavilion', 58, -13, -292, -0.5, 1.1], ['tower2', 58, -12, -118, -0.4, 0.9], ['flyer', 20, -2, -62, 0.4, 1], ['flyer', -26, -3, -196, 2.6, 1]];
    STRAY.forEach(([name, x, y, z, a, k], i) => { put(name, x, y, z, a, k, { far: 230, shadow: false }); if (name !== 'stray' && name !== 'flyer') put(i % 2 ? 'rockA' : 'rockB', x, y + (name === 'rotunda' ? -16 : -3.8), z, i, 1.2 * k, { far: 230, shadow: false }); });
    for (let i = 0; i < 26; i++) { const p = P[1 + (i % (P.length - 1))], a = i * 2.39996, d = 26 + 22 * dice(i, 1), x = p.x + sin(a) * d, z = p.z + cos(a) * d, k = 0.25 + 0.5 * dice(i, 2); if (p.boss || !free(x, z, 9)) continue; put('boulder', x, -9 + 24 * dice(i, 3), z, i, 1.2 + 3 * k, { far: 140, shadow: false }).receiveShadow = false; }
  }
  // Once a frame, before anything is drawn: how far off is each, and so which of its cuts will do
  const near = w.rich ? 34 : 22, half = w.rich ? 72 : 48, reach = w.rich ? 1 : 0.72; let ox = Infinity, oz = 0;
  function watch(camera) {
    const { x, z } = camera.position; if (hypot(x - ox, z - oz) < 0.7) return; ox = x; oz = z;
    for (const q of items) { const d = hypot(q.x - x, q.z - z) - q.r, s = q.m.visible ? 0 : 3; q.m.visible = d < (q.far > 900 ? q.far : q.far * reach) - s; if (!q.cuts || !q.m.visible) continue; const k = d < near ? 0 : d < half ? 1 : 2; if (k !== q.now) { q.now = k; q.m.geometry = q.cuts[k]; } }
  }
  // Something that is there already, and is worth drawing only from so near
  const add = (m, far, cuts) => { m.updateMatrixWorld(true); const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const c = g.boundingSphere.center.clone().applyMatrix4(m.matrixWorld); items.push({ m, cuts, x: c.x, z: c.z, r: g.boundingSphere.radius * m.matrixWorld.getMaxScaleOnAxis(), far, now: 0 }); };
  // The last floor has models of its own (stages.js), all of them there at once. From the first court there is no more of it to see than its rings
  function floorOf(p) {
    const own = []; w.g.updateMatrixWorld(true); w.g.traverse((m) => { if (m.isMesh && (m.userData.hours || m.userData.floor) && m.layers.mask !== 1 << CASTER) own.push(m); });
    return () => { const old = new Set(own), cut = new Map(); w.g.updateMatrixWorld(true); w.g.traverse((m) => {
      if (!m.isMesh || old.has(m) || !(m.userData.hours || m.userData.floor)) return; if (m.isInstancedMesh) { items.push({ m, x: p.x, z: p.z - 40, r: 40, far: 170 }); return; }
      if (hypot(m.matrixWorld.elements[12] - p.x - SUNKEN[0], m.matrixWorld.elements[14] - p.z - SUNKEN[2]) < 1) return; const g = m.geometry, n = g.index?.count ?? 0; if (!cut.has(g)) cut.set(g, n < 6000 ? undefined : [g, reducedModel(g, 0.17, true) ?? g, reducedModel(g, 0.4, true) ?? g]); add(m, 215, cut.get(g)); }); };
  }
  return { court, street, air, watch, add, items, by, floorOf };
}
