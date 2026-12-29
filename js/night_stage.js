// Fetched with the realm. A world owns its transforms, flames and floor.
// Only the decoded geometry, paintings and materials are shared across trips.
import { T, box } from './gfx.js';
import { TIER } from './court_edge.js';
import { prop, propMat, scatter } from './realmprops.js';
import { nightFloor } from './night_floor.js';
import { chancel } from './night_chancel.js';
import { travel } from './night_motion.js';
import { kindle, skyline } from './night_skyline.js';
import { nightPath } from './night_path.js';
import { layCandlelight } from './candle_field.js';
import { nightAir } from './night_air.js';
import { nightVisibility } from './night_visibility.js';
import { blocksSight } from './realm_stone.js';

const { sin, cos, PI, abs } = Math;
const screens = /^(?:lamp(?:Shrine|Halo|Hood|Bell|Press|Screen|Braids|Pier|Furnace|Alcove)|stair(?:Pipes|Rose|Drum|Voices|Thrones|Beat|Spire|Mirror|Bell))$/;

let glass;
function illuminate(group) {
  if (group.name !== 'stairRose') return;
  if (!glass) {
    const base = propMat('stair');
    glass = base.clone();
    glass.onBeforeCompile = base.onBeforeCompile;
    glass.customProgramCacheKey = base.customProgramCacheKey;
    glass.emissiveMap = base.map;
    glass.emissive.setScalar(0.87);
  }
  group.traverse(m => { if (m.name === 'panes') m.material = glass; });
}

// Finer castings for the painted stages. Changed here, at the last moment, because the stages themselves listen for the old names.
const FINER = { hallSteps: 'hallStepsFine', hallRailWax: 'hallRailWaxFine', hallPostWax: 'hallPostWaxFine' };
// A long row of small lights would burn white if each of them lit the stones.
const faint = { lampSpill: 0.4, lampTower: 0.3, lampFlank: 0.45, lampRuin: 0.6, lampNiche: 0.8, lampVigil: 0.34, lampDrift: 0.42, lampVotive: 0.8, lampBank: 0.75, lampArcade: 0.8, lampPortal: 0,
  hallCandleSpire: 0.3, hallFlowRailA: 0.4, hallFlowRailB: 0.4, hallFlowRailC: 0.4, hallFlowLongA: 0.4, hallFlowLongB: 0.4, hallFlowPost: 0.4, hallFlowFloor: 0.4, hallRail: 0, hallRailWax: 0.3, hallPostWax: 0.3, hallRailWaxFine: 0.4, hallPostWaxFine: 0.3, hallHeap: 0.4, hallHeapBig: 0.5, hallRun: 0, hallTable: 0.6, hallRack: 0.6, hallBay: 0.4, hallRuin: 0.4, hallStack: 0.4 };
// From afar a flame is drawn larger than it is. In a crowd they would run together.
const slight = { lampTower: 0.42, lampFlank: 0.55, lampVigil: 0.66, lampDrift: 0.7, lampVotive: 0.8, lampPortal: 0.8, lampCandelabra: 0.85, hallCandelabra: 0.85, hallCandleSpire: 0.6, hallRailWax: 0.72, hallPostWax: 0.75, hallRailWaxFine: 0.72, hallPostWaxFine: 0.75, hallHeap: 0.72, hallHeapBig: 0.8, hallRun: 0.7, hallRack: 0.8 };
function sockets(w, data, { x, y, z, scale, yaw, scaleX }, dim = 1, far = 1) {
  let cluster, bright = 0;
  const lamps = w.night?.realm !== 'stair', amber = lamps ? 0xffb05a : 0xffc684;
  for (const { kind, at, size = 1, part, unlit } of data.sockets ?? []) {
    if (unlit || (part !== 'main' && part !== 'panes' && part !== 'wax')) continue;
    const sx = x + cos(yaw) * at[0] * scaleX + sin(yaw) * at[2] * scale;
    const sz = z - sin(yaw) * at[0] * scaleX + cos(yaw) * at[2] * scale;
    const sy = y + at[1] * scale, k = scale * size * far;
    if (kind === 'wick' || kind === 'lamp' || kind === 'flame') {
      if (w.hall && kind === 'flame' && size > 2) { (w.flames ??= []).push([sx, sy - k * .1, sz, k * .42]); w.halos.push([sx, sy + k * .3, sz, k * 1.6, amber]); w.lamps.push([sx, sy + k * .3, sz, 1.1, y, 0xffa552]); continue; }
      (w.wicks ??= []).push([sx, sy, sz, k * (kind === 'wick' ? 0.21 : 0.32)]);
      w.halos.push([sx, sy + k * 0.14, sz, k * (kind === 'wick' ? 0.77 : 1.18) * (dim < 0.5 ? 0.4 : dim < 1 ? 0.6 : 1), amber]);
      bright += k;
      if (!cluster || sy < cluster[1]) cluster = [sx, sy + k * 0.15, sz];
    } else if (kind === 'smoke') {
      w.smokes.push([sx, sy, sz, k * 1.14, w.night?.realm === 'stair' ? undefined : 0x8d8074]);
    } else if (kind === 'light') {
      w.halos.push([sx, sy, sz, k * 6.4, 0xa43956]);
      w.glints.push([sx, sy, sz, 0.74, y, 0xce6072]);
    }
  }
  const g = w.lay.ground?.(x, z), floor = g === undefined ? (y > 2 ? 0 : y) : y - g > 0 && y - g < 2 ? y : g;
  // A shelf of tiny candles shares one pool and at most one nearest point light.
  if (cluster) {
    const intensity = Math.min(1.1, 0.29 + (lamps ? 0.12 : 0.079) * bright) * dim;
    (bright > 1.5 && dim === 1 ? w.lamps : w.glints).push([...cluster, intensity, floor, lamps ? 0xffcb84 : 0xffc588]);
  }
}

// Candlelight here stays with the candles. It is bright on the wax and gone
// a step or two away, so the stones between them keep the dark of the night.
function snuff(w) {
  for (const l of [...w.lamps, ...w.glints]) {
    l[6] = l[5] ? 1.75 + 1.35 * l[3] : 3.5; // a brazier has no colour of its own
    l[7] = 1.2; // the night round it is dark, so the little it reaches is bright
    const over = l[1] - (l[4] || 0);
    // A low corona still leaves a dim pool. A flame high on a wall lights no floor at all.
    if (over > 4.4) l[4] = -40;
    else if (over > l[6]) l[7] = 1.1;
  }
  for (const h of w.halos) h[3] *= 0.5;
}

export function nightStage(w, realm, records, tile) {
  const lamps = realm === 'lamps';
  const groups = new Map(), machines = [];
  const visibility = nightVisibility();
  const painted = !!w.lay.view?.shot;
  function place(kind, x, z, yaw = 0, scale = 1, y = 0, scaleX = scale) {
    if (painted) kind = FINER[kind] ?? kind;
    const data = records[kind], pose = { x, y, z, yaw, scale, scaleX };
    sockets(w, data, pose, faint[kind], slight[kind] ?? 1);
    if (screens.test(kind)) {
      const [width, h, depth] = data.size;
      blocksSight(w, x, z, Math.min(width * scaleX * .46, depth * scale), h * scale + y);
    }
    if (!data.moving) {
      if (!groups.has(kind)) groups.set(kind, []);
      groups.get(kind).push(pose);
      return;
    }
    const g = prop(kind);
    g.position.set(x, y, z);
    g.scale.set(scaleX, scale, scale);
    g.rotation.y = yaw;
    w.g.add(g);
    for (const [part, { at, axis, slide }] of Object.entries(data.moving)) {
      const m = g.getObjectByName(part);
      const along = new T.Vector3(...axis);
      const phase = abs(x * 2.3 + z * 0.71) % (2 * PI);
      machines.push({ x, z, animate(t) {
        const d = travel(part, t, phase);
        if (slide) m.position.fromArray(at).addScaledVector(along, d);
        else m.quaternion.setFromAxisAngle(along, d);
      } });
    }
    return g;
  }
  function flush() {
    if (lamps) skyline(w, place);
    for (const [kind, list] of groups) {
      const g = scatter(kind, list, null, Infinity);
      illuminate(g);
      if (lamps) kindle(g, propMat('lamps'));
      visibility.track(g, w.setting?.distant?.(kind));
      w.g.add(g);
    }
    groups.clear();
    if (lamps) {
      snuff(w);
      const court = !w.hall && w.lay.P.find(p => p.boss);
      // The tower has hundreds of flames and its own painted light. All of them together would bleach it.
      layCandlelight(w, court && w.wicks ? w.wicks.filter(q => q[2] > court.z - 31) : w.near ? w.near(w.wicks ?? []) : w.wicks);
      nightAir(w, court && { x: court.x, y: TIER.top, z: court.z, r: court.r }, court && { z: court.z - 52 });
    }
  }
  function update(t, camera, steady) {
    if (steady) return;
    for (const m of machines) {
      // A balcony seen from the opposite side of the instrument is still
      // in view. Keep its axle in phase with the attached wheels.
      if (w.lay.stages || (abs(m.x - camera.position.x) < 55 && abs(m.z - camera.position.z) < 72)) m.animate(t);
    }
  }
  function court(p, plan, S) {
    for (const a of [...plan.anchors, ...plan.gallery]) {
      place(a.kind, p.x + a.x, p.z + a.z, a.yaw, a.scale, a.y);
    }
    // The cooled wax and the brass cornice hang from the first tread.
    const r = 18.54, count = 25;
    for (let i = 0; i < count; i++) {
      const a = (i - (lamps ? 12 : 13)) * 2 / r;
      if (lamps && abs(a) < 0.18) continue; // the stair goes up here
      place(lamps ? 'lampApron' : 'stairApron', p.x + r * sin(a), p.z - r * cos(a), -a, 1, lamps ? 0.49 : 0.38);
    }
    const onDeck = (name, x, z, yaw, scale = 1, up = 0, width = scale) =>
      place(name, p.x + x, p.z + z, yaw, scale, TIER.top + up, width);
    const onLip = (name, a, r, y, scale) => place(name, p.x + r * sin(a), p.z - r * cos(a), -a, scale, y);
    // Continue the wax and brass around the two side galleries. Leave a
    // break for the procession to pass up the centre of the steps.
    for (const s of [-1, 1]) for (let j = 0; j < 10; j++) {
      const a = s * (lamps ? .2 + .1 * j : .262 + .097 * j), r = lamps ? 20.2 : 20.68;
      onDeck(lamps ? 'lampDrift' : 'stairRail', r * sin(a), -r * cos(a), -a, lamps ? 1 : 1.07, 0, .999);
    }
    if (lamps) {
      // Small lights in clusters along the lowest step, and wax over the edge of the highest.
      for (const s of [-1, 1]) {
        for (let j = 0; j < 14; j++) onLip('lampVigil', s * (.19 + .078 * j + .012 * sin(j * 2.4 + s)), 18.86, 0.485, 1.05 + 0.18 * sin(j * 1.7 + s));
        // Here and there one has just gone out.
        for (let j = 1; j < 10; j += 3) { const a = s * (.224 + .1 * j); w.smokes.push([p.x + 20.2 * sin(a), TIER.top + .56, p.z - 20.2 * cos(a), 1.2, 0x8d8074]); }
        for (let j = 0; j < 10; j++) onLip('lampWeep', s * (.2 + .1 * j), 19.9, TIER.top + 0.012, 1);
      }
      chancel(w, p, S, tile);
      basilica(S, onDeck, p.gallery);
    }
    else balconies(S, onDeck, p.gallery);
  }
  return { realm, records, place, court, flush, update, prepare: visibility.prepare,
    floor: plan => nightFloor(w, plan, tile), ...nightPath(w, realm, place, tile) };
}

// The thousand-wick shrine closes the view up the stair. On either hand stand
// the tools of whoever holds the court, then a low arcade against the sky.
const workshop = {
  wick: ['lampSpindle', 1.45, 'lampBraids', 1.05], bailiff: ['lampPress', 0.95, 'lampMoulds', 1.5],
  snuffer: ['lampBell', 1, 'lampHood', 0.95], uncounted: ['lampProjector', 1.5, 'lampScreen', 1.05],
  lamp: ['lampHalo', 0.88, 'lampHalo', 0.88],
};
function basilica(S, put, { shape, id }) {
  const [w, back, half, depth] = shape, apse = back + depth - 1.9;
  const tools = workshop[id];
  const scale = Math.min(1.62, (2 * half - 3) / 6.2);
  put('lampShrine', 0, -apse, 0, scale);
  for (const s of [-1, 1]) {
    // Banks of votives crowd the foot of the shrine and leave the way up clear.
    put('lampBank', s * (3.05 * scale + 0.9), -apse + 1.1, -s * 0.22, 1.35);
    put('lampBank', s * (half - 1.6), -back + 1.4, -s * 0.5, 1.2);
    if (tools) {
      const [kind, k] = tools.slice(s + 1), a = 0.365 * s;
      put(kind, 23.1 * sin(a), -23.1 * cos(a), -a, k);
    }
    for (const z of [6.4, 11.2]) put('lampBank', s * (w - 1.5), -back + z, -s * PI / 2, 1.2);
    // One corona to each aisle, on its own iron arm.
    const [cx, cz] = [s * (half + 0.6), -back + 5.6];
    S.add(box(0.2, 6.4, 0.2), [0x1d1a1b, 0x463d3a], { p: [cx + s * 2.1, TIER.top + 3.2, cz - 1.2] })
      .add(box(2.5, 0.16, 0.16), [0x1d1a1b, 0x463d3a], { p: [cx + s * 1, TIER.top + 6.3, cz - 1.2] })
      .add(box(0.44, 0.3, 0.44), [0x3a2d27, 0x6b584a], { p: [cx + s * 2.1, TIER.top + 0.15, cz - 1.2] });
    put('lampChandelier', cx, cz - 1.2, s * 0.3, 1, 6.25);
  }
}

// Each projecting choir stall ends in an organ rank or a belfry. The
// brass ribs follow the direction of the stall all the way to the drop.
function balconies(S, put, { crowns, id }) {
  const bright = [0xa78749, 0xe4c785], shadow = [0x201c31, 0x3e394b];
  for (const [i, { o, d }] of crowns.entries()) {
    const at = (r, x = 0) => [-sin(o) * r + cos(o) * x, -cos(o) * r - sin(o) * x];
    const pipe = i % 2 === 0, end = d - 1.3, length = end - 23.1;
    // Each projecting key carries part of the instrument above the singer.
    if (id === 'choir' && abs(o) < .21) put('stairRose', ...at(end), o, 1.86, 0, 1.14);
    else if (id === 'precentor' && abs(o) < .21) put('stairBeat', ...at(end), o, 3.72);
    else if (id === 'rest' && abs(o) < .29) put('stairDrum', ...at(end), o, 3.27);
    else if (id === 'soloist' && pipe) put('stairMirror', ...at(end), o, 3.36);
    else if (id === 'soloist') put('stairFrames', ...at(end), o, 2.04, 0, 1.68);
    else if (id === 'clapper' && pipe) put('stairBell', ...at(end), o, 2.06, 0, 1.82);
    else put(pipe ? 'stairPipes' : 'stairSpire', ...at(end), o, pipe ? 1.3 + .48 * cos(o) : 1.12);
    for (const s of [-1, 1]) {
      const [x, z] = at(end - length * 0.5, s * 1.4);
      S.add(box(0.62, 0.05, length), shadow, { p: [x, TIER.top, z], r: [0, o, 0] })
        .add(box(0.09, 0.07, length), bright, { p: [x, TIER.top, z], r: [0, o, 0] });
      put(pipe ? 'stairNewel' : 'stairCenser', ...at(end - 1.3, s * 1.4), o);
    }
    put('stairBalcony', ...at(d - 0.32), o + PI, 1, -2.25);
  }
}
