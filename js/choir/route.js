// A single walk through the instrument. Every coordinate is in metres.
// Facing north, the choir turns west and the bell viaduct turns east.
// Landings on both routes reach the same heights, regardless of the entry URL.
import { planner, ways, grounds, painted, W } from '../hall_plan.js';
import { NODES } from '../atlas.js';
import { overlook } from './overlook.js';

const { abs, cos, sin, PI } = Math;
export const FULL = 8.33,
  HALF = 4.17,
  TREADS = 24;
export const COURT = 16.5,
  GALLERY = 21.85,
  DAIS = 1.44;
export const BELL_BAY = -PI / 4;
const rim = COURT + 1.9;

// The shifted lens keeps the nave vertical. Horizontal framing and depth are
// relative to this room's own centre, even after a turn on the viaduct.
function shot(p, step, { back = 23, eye = 6.2, lens = 1580, horizon = 640, yaw = 0, pitch = 0.3, radius = 16, portrait = 1.46 } = {}) {
  const a = (yaw * PI) / 180;
  p.enter = [-sin(a) * step, cos(a) * step];
  const cam = painted({ yh: horizon, f: lens, h: eye, yaw, at: [W / 2, horizon + (lens * eye) / back], origin: [p.x, p.y, p.z] });
  cam.portrait = portrait;
  return { pitch, radius, shot: cam };
}

function focus(p, step, yaw = 0, pitch = 0.32, radius = 11) {
  p.focus = { yaw, pitch, radius };
  p.enter = [sin(yaw) * step, cos(yaw) * step];
}

// Use the stage in the address only to select the start and framing. The
// layout seed, decorations and the rest of the climb must be the same.
export function selectStage(lay, slug) {
  const stop = lay.stages.get(slug);
  if (!stop) return false;
  const { name, start, view, court, rooms } = stop;
  Object.assign(lay, { name, start, view, court, hall: slug, rooms });
  return true;
}

export function climb(stages, slug) {
  const o = planner(),
    { P, B } = o;
  const stops = new Map(),
    rooms = {};
  let visit;
  function stage(key) {
    const s = stages.find(v => v.key === key);
    visit = { name: s.title, slug: s.slug, court: NODES[s.node].boss, rooms: [] };
    stops.set(s.slug, visit);
  }
  function add(id, i) {
    const p = P[i];
    p.role = id;
    p.stage = visit.slug;
    rooms[id] = p;
    visit.rooms.push(i);
    return i;
  }
  const rect = (id, label, x, z, y, width, depth, cut = 0) => add(id, o.rect(label, x, z, width, depth, cut, { y }));
  const open = (i, step, lens) => {
    visit.start = i;
    visit.view = { room: i, ...shot(P[i], step, lens), overlook: () => overlook(P[i]) };
  };
  function join(a, b, w = 3, options = {}) {
    const rise = abs(P[b].y - P[a].y);
    const run = rise === 4 ? FULL : rise === 2 ? HALF : rise / 0.48;
    o.path(a, b, w, { run, ...options });
  }
  function court(id, label, x, z, y, balcony, lens) {
    const i = add(id, o.round(label, x, z, 16, rim, { y, boss: true }));
    // Keep the same stairhead. Evensong has a second row of seats
    // and a service aisle, so grow that balcony away from the court.
    const depth = id === 'evensong' ? 13 : 10;
    // Turn the empty bell two bays towards the open sky so its
    // throat stays clear of the high service gallery seen from the ring.
    const a = id === 'belfry' ? BELL_BAY : 0;
    const turn = (a * 180) / PI,
      reach = GALLERY - 0.45 + depth / 2;
    const back = add(id + 'Loft', o.rect(balcony, x - sin(a) * reach, z - cos(a) * reach, 19.2, depth, 2.2, { y: y + DAIS, turn }));
    join(i, back, 3.35);
    focus(P[back], 3.4, a, 0.19, 9.8);
    open(i, lens.step ?? 8.6, { back: 28, eye: 7.3, lens: 1600, horizon: 622, ...lens });
    return i;
  }

  stage('arrival');
  const dock = rect('dock', 'The first threshold', 0, 22, 0, 11, 11, 2.3);
  const foot = rect('foot', 'The wind chest', 0, 0, 0, 28, 26, 5);
  join(dock, foot);
  focus(P[dock], 2.5, 0, 0.17, 10);
  open(foot, 7.9, { back: 26, eye: 7.15, lens: 1500, horizon: 642, portrait: 1.7 });

  // West branch. A turn in front of the stalls, two returns around the
  // reading floor and one flat court, with the conductor above its far edge.
  stage('west');
  const west = rect('west', 'Choir door', -30, 0, 4, 12, 12, 2);
  const turn = rect('stalls', 'The singers’ turn', -30, -20, 4, 24, 20, 2.7);
  const loft = rect('choir', 'Bellows gallery', -36, -45, 8, 16, 12, 2);
  join(foot, west, 3, { lead: 0.82 });
  join(west, turn);
  join(turn, loft, 3, { from: { x: -36, z: -20 }, lead: 0.3 });
  focus(P[west], 2.8, 0.28);
  focus(P[loft], 2.4, 1.15, 0.23);
  open(turn, 6.8, { back: 22.7, eye: 6.5, lens: 1520, yaw: -13, horizon: 609 });

  stage('watch');
  const book = rect('pages', 'The reading floor', -36, -63, 8, 29, 15, 1.8);
  const returnWalk = rect('spine', 'The gilt spine', -36, -86, 12, 29, 12, 1.8);
  join(loft, book);
  for (const s of [-1, 1]) {
    const x = -36 + s * 9.6;
    join(book, returnWalk, 3, { from: { x, z: -63 }, to: { x, z: -86 }, lead: 0.55, page: s });
  }
  focus(P[returnWalk], 3.2, PI, 0.42, 16);
  open(book, 6, { back: 25.5, eye: 9.4, lens: 1580, horizon: 484, pitch: 0.4, portrait: 1.95 });

  stage('a');
  const loftCourt = court('precentor', 'Choir Loft', -36, -116, 12, 'The baton loft', {
    step: 6.9,
    back: 23.1,
    yaw: -6,
    eye: 5.89,
    lens: 2090,
    horizon: 532,
    portrait: 1.58,
  });
  join(returnWalk, loftCourt);

  // East branch. Cut two oblique thresholds normal to the same diagonal,
  // allowing a straight procession lane across the whole hanging viaduct.
  stage('east');
  const east = rect('east', 'The outer door', 34.5, 0, 4, 12, 12, 2);
  const bearing = (Math.atan2(6, 20.5) * 180) / PI;
  const near = add(
    'near',
    o.poly(
      'The lower bell',
      34.5,
      -12.5,
      [
        [0, 4.1],
        [90, 5.6],
        [180 - bearing, 4.25],
        [270, 5.6],
      ],
      { y: 4 }
    )
  );
  const far = add(
    'far',
    o.poly(
      'The high bell',
      40.5,
      -33,
      [
        [-bearing, 4.25],
        [90, 5.6],
        [180, 4.1],
        [270, 5.6],
      ],
      { y: 6 }
    )
  );
  const lip = rect('lip', 'Open edge', 40.5, -46, 8, 14, 9, 1.5);
  join(foot, east, 3, { lead: 0.82 });
  join(east, near, 2.7);
  join(near, far, 2.8, { lead: 8.2, viaduct: true });
  join(far, lip, 2.8, { lead: 0.12 });
  focus(P[east], 2.4, -0.17, 0.24, 14);
  focus(P[far], 2, PI - 0.53, 0.34, 15);
  focus(P[lip], 2, 1.36, 0.36, 14);
  open(near, 3, { back: 21.8, eye: 6.9, lens: 1460, yaw: 57, horizon: 498, pitch: 0.31, radius: 13, portrait: 1.68 });

  stage('tide');
  const pendulum = rect('yoke', 'The pendulum yoke', 36, -63, 8, 23, 21, 3.25);
  const tide = rect('tide', 'Escapement', 36, -89, 12, 15, 10, 2.6);
  join(lip, pendulum, 3, { to: { x: 40.5, z: -63 } });
  join(pendulum, tide, 3, { lead: 1.5 });
  focus(P[tide], 2.5, PI, 0.31, 14);
  open(pendulum, 6.6, { back: 20, eye: 4.92, lens: 1600, yaw: -7, horizon: 655 });

  stage('b');
  const bellCourt = court('belfry', 'The Belfry', 36, -116, 12, 'The retired tongue', {
    step: 6.7,
    back: 23.9,
    eye: 4.13,
    lens: 2320,
    yaw: (-BELL_BAY * 180) / PI,
    horizon: 651,
  });
  join(tide, bellCourt);

  stage('gate');
  const gate = rect('apron', 'The two voices', 0, -116, 16, 18, 22, 1.3);
  const crown = rect('crest', 'The fan crest', 0, -141.33, 20, 19, 12, 2);
  join(loftCourt, gate);
  join(bellCourt, gate);
  join(gate, crown, 3, { fan: 7.3 });
  focus(P[crown], 3.1, 0, 0.22, 11);
  open(gate, 5.9, { back: 25.8, eye: 8.38, lens: 1650, horizon: 582 });

  stage('ruler');
  const summit = court('evensong', 'The Citadel', 0, -172.33, 20, 'Behind the rose', {
    step: 6.8,
    back: 23.8,
    eye: 5.12,
    lens: 2080,
    horizon: 703,
  });
  // Approach the rose along the left-hand aisle. The gilded seats
  // occupy the centre of the balcony, directly in front of the horns.
  focus(rooms.evensongLoft, 6.5, -0.62, 0.3, 9.9);
  join(crown, summit);

  // Leave the long sightline from the wind chest to the rose open. Slip
  // past the west cheek of the fan, then turn 45 degrees onto the spur.
  stage('hunt');
  const passage = add(
    'passage',
    o.poly(
      'The glazier’s walk',
      -13,
      -137,
      [
        [0, 16.65],
        [90, 3.14],
        [225, 14 / Math.SQRT2],
        [270, 3.14],
      ],
      { y: 16 }
    )
  );
  const solo = add('solo', o.round('The wing of glass', -38, -176, 16, rim, { y: 18, boss: true }));
  const mirror = rect('mirrors', 'The broken triptych', -38 - GALLERY - 4.55, -176, 18 + DAIS, 10, 19.2, 2.2);
  join(gate, passage, 2.32, { from: { x: 0, z: -123.11 }, to: { x: -13, z: -123.11 } });
  // Both anchors of a crossing carry a round cap. Start just inside
  // the diagonal lip so its three metre cap fits between the long rails.
  join(passage, solo, 3, { from: { x: -12.93, z: -150.93 }, lead: 5 });
  join(solo, mirror, 3.35);
  focus(P[passage], 7.2, 0, 0.25, 12);
  focus(P[mirror], 3.4, PI / 2 - 0.21, 0.22, 10);
  open(solo, 6.2, { back: 23.2, eye: 5.6, lens: 2040, horizon: 517, yaw: -99, portrait: 1.94 });

  // Backstage is two metres below the coronation platform. The keyboard
  // climbs back to the top and the music box stands clear of the rose.
  stage('clue');
  const service = rect('service', 'The service passage', 50, -172.33, 18, 18, 20, 3);
  const keys = rect('keys', 'The key bed', 50, -199, 20, 21, 14, 2.6);
  join(summit, service, 2.7);
  join(service, keys, 3, { lead: 5, keyboard: true });
  focus(P[service], 1.8, 0.18, 0.31, 9.2);
  open(keys, 5.1, { back: 18.9, eye: 5.72, lens: 1550, horizon: 594, pitch: 0.35, radius: 12 });

  stage('secret');
  const rest = court('rest', 'The silent crown', 50, -230, 20, 'The winding side', {
    step: 6.63,
    back: 22.5,
    eye: 4.41,
    lens: 2240,
    horizon: 482,
  });
  focus(rooms.restLoft, 5.45, -0.93, 0.33, 10.14);
  join(keys, rest);

  // Cardinal directions remain useful after the player turns the camera.
  rooms.foot.guide = 'Choir to the west · Bells to the east';
  rooms.apron.guide = 'Rose to the north · Glass wing to the west';
  rooms.evensong.guide = 'A service walk runs east behind the pipes';

  ways(o);
  const fan = B.find(b => b.fan);
  // The side cheeks flare at the foot and meet the straight crest tangentially.
  // Keep the same profile on the map, under a moving hero, and at each nosing.
  fan.width = t => fan.w + (fan.fan - fan.w) * Math.max(0, Math.min(1, (fan.s1 - t) / fan.run)) ** 2;
  // Each nosing sweeps out in the middle. Keep the two landings and
  // side channels fixed. This is strictly increasing along every line
  // up the flight, so it can be inverted for collision and foot height.
  fan.bow = (u, t) => {
    const q = (t - fan.s0) / fan.run;
    return t - 3.64 * q * (1 - q) * Math.max(0, 1 - (u / fan.width(t)) ** 2);
  };
  fan.unbow = (u, t) => {
    if (t <= fan.s0 || t >= fan.s1 || u >= fan.width(t)) return t;
    let lo = t,
      hi = Math.min(t + 0.91, fan.s1);
    for (let i = 0; i < 16; i++) {
      const mid = (lo + hi) / 2;
      if (fan.bow(u, mid) < t) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  };
  const cheek = sign =>
    Array.from({ length: TREADS + 1 }, (_, i) => {
      const t = fan.s0 + (fan.run * i) / TREADS;
      return [fan.A[0] + sign * fan.width(t), fan.A[1] - t];
    });
  fan.outline = [...cheek(-1), ...cheek(1).reverse()];
  const lay = {
    P,
    B,
    stages: stops,
    byRole: rooms,
    ground: grounds(o),
    selectStage,
    seed: 404,
    realm: 'stair',
    venue: 'stair',
    walking: true,
  };
  selectStage(lay, slug);
  return lay;
}
