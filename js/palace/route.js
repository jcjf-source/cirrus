// The public carpet runs to the north. Both side aisles come back south
// through the same palace to the doors just behind the original landing.
import { planner, ways, grounds, painted, W } from '../hall_plan.js';
import { NODES } from '../atlas.js';
import { overlook, details } from './views.js';

export const COURT = 16.5;
export const RAD = Math.PI / 180;
export const AISLE = 74;
export const GATE = 106.5;
const { sin, cos, abs } = Math;

export function selectStage(lay, slug) {
  const stage = lay.stages.get(slug);
  if (!stage) return false;
  const { name, court, rooms, start, view, ring } = stage;
  Object.assign(lay, { hall: slug, name, court, rooms, start, view, ring });
  return true;
}

function facing(p, bearing, step = 2, tilt = 0.23, distance = 12) {
  const yaw = bearing * RAD;
  p.enter = [sin(yaw) * step, cos(yaw) * step];
  p.focus = { yaw, pitch: tilt, radius: distance };
}

// The horizon stays horizontal in the composed views. The spare distance
// behind the player is what keeps the whole cloak in frame at phone width.
function lens(p, bearing, step, back, eye, f, yh, portrait = 1.53, x = 0, z = 0) {
  facing(p, bearing, step, 0.24, Math.min(19, back - step));
  p.enter[0] += x;
  p.enter[1] += z;
  const shot = painted({
    yaw: -bearing,
    h: eye,
    f,
    yh,
    at: [W / 2, yh + (eye * f) / back],
    origin: [p.x + x, p.y, p.z + z],
  });
  shot.portrait = portrait;
  return {
    ...p.focus,
    shot,
    details: details[p.role].map(([id, label]) => ({
      id,
      label,
      short: { reliquary: 'Glass', standard: 'Banner', verdict: 'Board' }[id] ?? id[0].toUpperCase() + id.slice(1),
    })),
    overlook: key => overlook(p, key),
  };
}

export function plan(catalogue, slug) {
  const o = planner(),
    { P, B } = o;
  const stages = new Map(),
    byRole = {};
  let current;
  function stage(key) {
    const s = catalogue.find(t => t.key === key);
    current = { name: s.title, slug: s.slug, court: NODES[s.node].boss, rooms: [] };
    stages.set(s.slug, current);
  }
  function room(role, stop, x, z, width, depth, y, cut, bearing, main = false) {
    const boss = main && !!current.court;
    const index = o.rect(stop, x, z, width, depth, cut, { y, boss, stage: current.slug, role, width, depth, main });
    const p = (byRole[role] = P[index]);
    p.index = index;
    facing(p, bearing);
    if (main) current.ring = index;
    current.rooms.push(index);
    return p;
  }
  function start(p, ...angle) {
    current.start = p.index;
    current.view = { room: p.index, ...lens(p, ...angle) };
  }
  // The offset is a world coordinate along the shared rim. Keep streets
  // perpendicular to the walls even at the two asymmetrical posterns.
  function street(a, b, width, carpet = 0, offset) {
    const horizontal = abs(a.x - b.x) > abs(a.z - b.z);
    const k = horizontal ? 'z' : 'x';
    const line = offset ?? a[k];
    const point = p => ({ x: p.x, z: p.z, [k]: line });
    o.path(a.index, b.index, width / 2, { from: point(a), to: point(b), carpet, horizontal });
  }
  stage('arrival');
  const entry = room('entry', 'The threshold', 0, 34, 32, 28, 0, 3, 0);
  const sentries = room('sentries', 'The bowed helms', 0, 0, 32, 28, 0, 3, 0);
  const nave = room('nave', 'The worn carpet', 0, -34, 32, 28, 0, 3, 0);
  const seat = room('seat', 'The empty throne', 0, -85, 56, 62, 1.44, 5, 0, true);
  start(nave, 0, 8, 27, 5.7, 1640, 598, 1.73);
  facing(entry, 0, 7, 0.2, 15);
  facing(sentries, 159, 4, 0.22, 12);
  facing(seat, -5, 3, 0.18, 17);
  street(entry, sentries, 15.2, 6);
  street(sentries, nave, 15.2, 6);
  street(nave, seat, 15.2, 6);
  entry.guide = 'Follow the runner north to the empty chair';
  nave.guide = 'Follow the gold stitching to the empty chair';
  seat.guide = 'Look back towards the doors · Parade west · Swords east';

  stage('west');
  const parade = room('parade', 'The muster square', -AISLE, -72, 56, 48, 1.44, 4, 180, true);
  const review = room('review', 'The reviewing stand', -AISLE, -114, 20, 14, 4.32, 2, 180);
  start(parade, 180, 11, 31.6, 9.68, 1540, 458, 1.6);
  facing(review, 180, 2, 0.31, 12);
  street(seat, parade, 11.8, 4.1, -72);
  street(parade, review, 8, 3.3);
  parade.guide = 'Follow the checker border south to the chapel';

  stage('watch');
  const chapel = room('chapel', 'The reliquary', -AISLE, 0, 48, 54, 3.36, 4, 180, true);
  const chantry = room('chantry', 'The small oratory', -116, 0, 18, 22, 5.28, 2, 90);
  const west = room('west', 'The western watch', -36, 0, 14, 16, 1.44, 1.5, -90);
  start(chapel, 178, 11.5, 31.4, 6.91, 1470, 639, 1.55);
  facing(chantry, -90, 3, 0.19, 9.5);
  facing(west, -69, 3, 0.17, 9.8);
  street(parade, chapel, 15.2, 4.2);
  street(chapel, chantry, 7, 2.6);
  street(chapel, west, 7);
  street(west, sentries, 6);
  west.guide = 'Look across the mantles to the lowered visors';
  chapel.guide = 'Pass the windows on the left to reach the standards';

  stage('a');
  const fan = room('fan', 'Cross of standards', -AISLE, 72, 52, 52, 1.44, 9, 180, true);
  const trumpet = room('trumpet', 'The herald’s spur', -118, 72, 16, 18, 1.44, 3, -90);
  start(fan, 180, 11.2, 33, 7.55, 1480, 576, 1.65);
  street(chapel, fan, 7, 4, -60.65);
  facing(trumpet, 90, 2.6, 0.145, 12.162);
  street(fan, trumpet, 11.8, 4);
  fan.guide = 'Follow the eastern carpet to the great doors';

  stage('east');
  const blades = room('blades', 'The armoury', AISLE, -72, 54, 54, 1.44, 3.8, 180, true);
  const gatehouse = room('gatehouse', 'The armourer’s stair', 119, -72, 16, 18, 4.32, 1.6, 90);
  // Sight the full stack of swords from the cross-carpet. Keep the
  // entry point on that carpet as the view narrows to a portrait.
  start(blades, 173, 8.8, 25.49, 6.92, 1601, 577, 1.53, -4.226, 0.519);
  facing(gatehouse, 103, 2, 0.13, 10);
  street(seat, blades, 11.8, 4.1, -81);
  street(blades, gatehouse, 6);
  blades.guide = 'Take the open end of the sword screen to the lists';

  stage('tide');
  const lists = room('lists', 'The tilting ground', AISLE, 0, 50, 52, 0, 3, 180, true);
  const judge = room('judge', 'The judges’ walk', 118, 0, 18, 16, 3.2, 2, 90);
  const east = room('east', 'The eastern watch', 35, 0, 14, 16, 0, 1.5, 90);
  // Frame the lance rest and the judge nearest the rider on arrival.
  start(lists, -145, 4, 22, 7.684, 1560, 461, 1.65, 9, -13);
  facing(judge, 90, 1.5, 0.27, 11);
  facing(east, 65, 3, 0.17, 10);
  street(blades, lists, 15.2, 3.3, 87);
  street(lists, judge, 6);
  street(lists, east, 6);
  street(east, sentries, 6);
  east.guide = 'The shield stays on the same arm';
  lists.guide = 'Trace the brass line south towards the balance';

  stage('b');
  const gauge = room('gauge', 'The black square', AISLE, 72, 52, 56, 1.44, 9, 180, true);
  const pointer = room('pointer', 'The lance rest', 119, 72, 16, 16, 1.44, 3, 90);
  start(gauge, 180, 11.8, 32.7, 8.9, 1583, 554, 1.53);
  facing(pointer, 143, 1.586, 0.197, 11.7);
  street(lists, gauge, 11.8, 4);
  street(gauge, pointer, 9, 3.4);
  gauge.guide = 'Follow the western carpet back to Audience Court';

  stage('gate');
  const doors = room('doors', 'The great doors', 0, 85, 58, 62, 0, 5, 180, true);
  start(doors, 180, 13.1, 35.8, 8.3, 1570, 643, 1.54);
  street(entry, doors, 15.2, 6);
  street(fan, doors, 11.8, 4, 72);
  street(gauge, doors, 11.8, 4, 72);
  doors.guide = 'Walk towards the bronze repair';

  stage('ruler');
  const seal = room('seal', 'The royal seal', 0, 158, 52, 58, 0, 9, 0, true);
  const vigil = room('vigil', 'The outer crown', 0, 207, 24, 16, 3.2, 4, 0);
  start(seal, 0, 11, 32, 7.05, 1520, 594, 1.57);
  facing(vigil, 0, 2.5, 0.15, 13);
  street(doors, seal, 11.8, 6);
  street(seal, vigil, 11.8, 6);
  seal.guide = 'Count the places in the two ranks';
  vigil.guide = 'Through the open doors the throne is still empty';

  stage('hunt');
  const gallery = room('gallery', 'The jurors’ passage', 41, 110, 14, 14, 0, 1, 90);
  const board = room('board', 'The verdict board', AISLE, 119, 23, 24, 2.4, 1.5, 180);
  const jury = room('jury', 'The crimson chair', AISLE, 171, 54, 56, 0.8, 7, 180, true);
  start(board, 180, 4.6, 19.7, 6.74, 1590, 432, 1.51);
  facing(jury, 180, 2.6, 0.16, 17);
  facing(gallery, -125, 2.513, 0.173, 11.52);
  street(doors, gallery, 6, 0, 107.5);
  street(gallery, board, 6, 0, 113);
  street(board, jury, 11.8, 0);
  street(seal, jury, 9, 0, 156.5);
  board.guide = 'Cross all eight files to the jury bench';

  stage('clue');
  const witnesses = room('witnesses', 'The three witnesses', 0, -157, 54, 56, 1.44, 5, 0, true);
  start(witnesses, 0, 13.22, 36.69, 8.708, 1360, 605, 1.623);
  street(seat, witnesses, 3.72, 1.7, 14);
  witnesses.guide = 'Stand on each sign to see who keeps watch';

  stage('secret');
  const harness = room('harness', 'The harness press', -AISLE, -157, 52, 58, 1.44, 6, 90, true);
  const loft = room('loft', 'The winding loft', -AISLE, -204, 16, 18, 4.32, 2, 180);
  start(harness, 93, 7.4, 24, 5.97, 1700, 631, 1.51);
  street(witnesses, harness, 8, 3.1, -163);
  street(harness, loft, 8);
  street(harness, review, 7);
  harness.guide = 'The sword clips and the crown are empty';
  ways(o);
  const lay = {
    P,
    B,
    stages,
    byRole,
    ground: grounds(o),
    selectStage,
    seed: 707,
    realm: 'ivory',
    venue: 'ivory',
    walking: true,
  };
  if (!selectStage(lay, slug)) throw Error('Unknown palace stage ' + slug);
  return lay;
}
