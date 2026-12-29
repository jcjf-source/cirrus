// Start at /?explore=ivory&stage=causeway and run
// await (await import('./tools/palace-playtest.mjs')).palacePlaytest()
// Jump through the landing index, then walk the whole palace without
// teleporting. An out-and-back through each fork exercises both directions.
import { SAVE, LEGACY } from '../js/saves.js';
import { GATE } from '../js/palace/route.js';
import { floorAt, onCrossing } from '../js/footprint.js';

const check = (condition, what) => {
  if (!condition) throw Error('Ivory Throne · ' + what);
};
const frame = () => new Promise(resolve => requestAnimationFrame(resolve));

// Plot a route around furniture using the same body projection as a roll.
// Search just the two neighbouring rooms, with a little spare shoulder room.
function approach(w, p, u, v, label) {
  const step = 0.32,
    left = Math.min(u, p.x) - 12,
    top = Math.min(v, p.z) - 12;
  const width = Math.ceil((Math.abs(u - p.x) + 24) / step),
    height = Math.ceil((Math.abs(v - p.z) + 24) / step);
  const at = i => [left + (i % width) * step, top + Math.floor(i / width) * step];
  const start = Math.round((p.z - top) / step) * width + Math.round((p.x - left) / step);
  const previous = new Int32Array(width * height).fill(-1);
  previous[start] = start;
  const queue = [start],
    line = [];
  let best = Infinity,
    goal = start;
  for (let i = 0; i < queue.length; i++) {
    const id = queue[i],
      [x, z] = at(id),
      gap = Math.hypot(x - u, z - v);
    if (gap < best) {
      best = gap;
      goal = id;
    }
    if (best < 0.28) break;
    for (const n of [
      id + 1,
      id + width,
      id - 1,
      id - width,
      id + width + 1,
      id - width - 1,
      id + width - 1,
      id - width + 1,
    ]) {
      if (previous[n] !== -1 || n % width === 0 || n % width === width - 1) continue;
      const [x, z] = at(n);
      const body = w.clampPos({ x, z }, 0.65);
      previous[n] = -2;
      if (Math.hypot(x - body.x, z - body.z) > 0.0001) continue;
      previous[n] = id;
      queue.push(n);
    }
  }
  check(best < 0.55, 'no route to ' + label);
  for (let n = goal; n !== start; n = previous[n]) line.push(at(n));
  return line.reverse();
}

export async function palacePlaytest() {
  const { game: g, ui } = window.cirrus ?? {};
  check(
    g?.exploring &&
      g.mode === 'play' &&
      !g.paused &&
      !g.leaving &&
      g.world.lay.realm === 'ivory' &&
      g.world.lay.stages &&
      !document.querySelector('dialog[open]'),
    'open a stage of the Ivory Throne in Explore first'
  );
  const { world: w, p, cam } = g,
    { P, B, ground, start } = w.lay,
    { walk } = ui;
  const records = () => JSON.stringify([localStorage.getItem(SAVE), localStorage.getItem(LEGACY), g.conquest]);
  const before = records();
  const paths = new Set(),
    visits = new Set();
  let frames = 0,
    metres = 0,
    inspections = 0,
    crossings = 0;
  const pose = cam.position.clone();

  function jump(index) {
    walk.open('map');
    const book = document.getElementById('walk-book');
    const button = book.querySelector('button[data-step="' + index + '"]');
    if (!button?.offsetWidth) book.querySelector('[data-index]')?.click();
    check(button?.offsetWidth, 'missing landing ' + (index + 1));
    button.click();
    check(g.world === w && w.platformAt(p.x, p.z) === index && !g.paused, 'jump to ' + P[index].stop);
    check(
      g.s.hall === P[index].stage && new URL(location.href).searchParams.get('stage') === g.s.hall,
      'wrong address at ' + P[index].stop
    );
  }
  function exterior() {
    const button = document.getElementById('walk-overlook');
    check(button?.offsetWidth, 'missing overlook');
    const { x, z } = p,
      { wide } = g.practice;
    const { camera } = walk;
    camera.frame(cam);
    pose.copy(cam.position);
    const fov = cam.fov;
    button.click();
    check(
      camera.overlooking && new URL(location.href).searchParams.get('look') === 'overlook',
      'missing exterior view'
    );
    camera.frame(cam);
    const field = cam.fov;
    check(pose.distanceTo(cam.position) > 10 && !cam.view?.enabled, 'shifted or unchanged exterior lens');
    walk.toggleView();
    camera.frame(cam);
    check(cam.fov < field && g.practice.wide === wide, 'exterior zoom changed the walking camera');
    camera.toggle();
    camera.frame(cam);
    check(cam.fov === field && camera.overlooking, 'exterior reset');
    const inspect = document.getElementById('walk-inspect');
    check(inspect.offsetWidth && inspect.options.length === w.lay.view.details.length + 1, 'missing details');
    for (const { id } of w.lay.view.details) {
      inspect.value = id;
      inspect.dispatchEvent(new Event('change'));
      const lens = 'detail-' + id;
      check(
        camera.inspecting === id && new URL(location.href).searchParams.get('look') === lens,
        'wrong detail address ' + id
      );
      camera.frame(cam);
      check(cam.position.toArray().every(Number.isFinite) && !cam.view?.enabled, 'invalid camera ' + id);
      const eye = cam.position.clone();
      walk.toggleView();
      camera.toggle();
      camera.frame(cam);
      check(camera.inspecting === id && eye.distanceTo(cam.position) < 0.001 && !camera.closer, 'close-up reset ' + id);
      for (const elem of [button, inspect, document.getElementById('walk-stage')]) {
        const b = elem.getBoundingClientRect();
        check(b.width >= 44 && b.left >= -1 && b.right <= innerWidth + 1, 'tool outside the screen ' + elem.id);
      }
      inspections++;
    }
    button.click();
    camera.frame(cam);
    check(!camera.overlooking && !new URL(location.href).searchParams.get('look'), 'still in exterior view');
    check(pose.distanceTo(cam.position) < 0.001 && Math.abs(cam.fov - fov) < 0.001, 'lost the walking view');
    check(x === p.x && z === p.z && g.world === w, 'exterior view moved the player');
  }
  function move(mx, my) {
    const { x, z } = p,
      h = ground(x, z);
    pose.copy(cam.position);
    g.in.mx = mx;
    g.in.my = my;
    g.step(1 / 30);
    walk.update();
    walk.camera.frame(cam);
    frames++;
    metres += Math.hypot(p.x - x, p.z - z);
    const y = ground(p.x, p.z),
      i = floorAt(P, p.x, p.z);
    check(i >= 0 || onCrossing(w.lay, p.x, p.z, 0), 'left the path on frame ' + frames);
    check(Math.abs(h - y) < 0.21 && Math.abs(g.hero.root.position.y - y) < 0.001, 'lost footing on frame ' + frames);
    check(pose.distanceTo(cam.position) < 1.52, 'camera cut on frame ' + frames);
    if (i >= 0) {
      visits.add(i);
      check(
        P[i].stage === g.s.hall && document.getElementById('walk-stage').value === g.s.hall,
        'wrong stage at ' + P[i].stop
      );
    }
  }
  function steer(u, v, label) {
    let line = approach(w, p, u, v, label);
    const distance = (x, z) => Math.hypot(p.x - x, p.z - z);
    let cursor = 0;
    for (let i = 0; i < 470 && distance(u, v) > 0.34; i++) {
      while (cursor < line.length - 1 && distance(...line[cursor]) < 0.74) cursor++;
      const [x, z] = line[cursor] ?? [u, v],
        d = Math.max(0.31, distance(x, z));
      // An armoury grille can swing into an earlier route. Re-evaluate
      // the remaining walk at the new hinge position after contact.
      const px = p.x,
        pz = p.z;
      move((x - p.x) / d, (z - p.z) / d);
      if (i % 6 === 5 && distance(px, pz) < 0.022) {
        line = approach(w, p, u, v, label);
        cursor = 0;
      }
    }
    check(distance(u, v) < 0.5, 'stopped short of ' + label + ' from ' + p.x.toFixed(2) + ', ' + p.z.toFixed(2));
    for (let i = 0; i < 7; i++) move(0, 0);
  }
  async function cross(b, target) {
    const to = P[target],
      t = (b.s0 + b.s1) / 2;
    // The far side of a closed gate is intentionally unreachable. Walk
    // to the threshold first so the real player can swing both leaves.
    if (P[b.a].role === 'doors' && to.role === 'seal') steer(0, GATE - 5, 'the repaired leaf');
    steer(b.A[0] + t * b.d[0], b.A[1] + t * b.d[1], 'bridge to ' + to.stop);
    steer(to.x + to.enter[0], to.z + to.enter[1], to.stop);
    check(w.platformAt(p.x, p.z) === target && g.world === w, 'missed ' + to.stop);
    if (++crossings % 6 === 0) await frame();
  }

  // Check the actual compass shown on screen. Walk the indicated heading
  // through the moving gate, then approach the loft from the other wing.
  // A turn of the camera must leave the indicated world direction intact.
  async function follow() {
    jump(0);
    const needle = () => document.querySelector('#walk-bearing');
    const aim = () => {
      const angle = needle().querySelector('svg').style.transform;
      check(angle.startsWith('rotate('), 'bearing is missing');
      return (Number.parseFloat(angle.slice(7)) * Math.PI) / 180 - walk.camera.yaw;
    };
    const guideTo = target => {
      const { x, z } = p;
      walk.open('map');
      const panel = document.querySelector('#walk-pages');
      panel.querySelector('.walk-travel button:last-child').click();
      const stop = panel.querySelector('button[data-step="' + target + '"]');
      if (!stop.offsetWidth) panel.querySelector('[data-index]').click();
      check(stop.offsetWidth, 'missing guide target');
      stop.click();
      check(!g.paused && !needle().hidden && x === p.x && z === p.z, 'directions moved the player');
    };
    const advance = (x, z) => {
      g.in.mx = x;
      g.in.my = z;
      g.step(1 / 30);
      walk.update();
    };
    let steps = 0;
    for (const target of [w.lay.byRole.seal, w.lay.byRole.loft]) {
      guideTo(target.index);
      const bearing = aim();
      walk.camera.look(walk.camera.yaw + 1.08, 0.3, 14);
      walk.update();
      check(Math.cos(bearing - aim()) > 0.999, 'camera rotation changed the world bearing');
      walk.open('map');
      check(document.querySelector('#walk-pages #iv-trace'), 'no route drawn on the map');
      document.getElementById('walk-close').click();
      let i = 0;
      for (; i < 2700 && !needle().hidden; i++) {
        const turn = aim();
        advance(Math.sin(turn), -Math.cos(turn));
        if (i % 700 === 699) await frame();
      }
      for (let j = 0; j < 7; j++) advance(0, 0);
      check(
        needle().hidden && w.platformAt(p.x, p.z) === target.index,
        'lost the path to ' + target.stop + ' at ' + p.x.toFixed(2) + ', ' + p.z.toFixed(2)
      );
      steps += i;
    }
    guideTo(0);
    needle().click();
    check(needle().hidden, 'could not dismiss the compass');
    return steps;
  }

  async function visit(i) {
    for (const b of B) {
      if (paths.has(b) || (i !== b.a && i !== b.b)) continue;
      paths.add(b);
      const j = b.a === i ? b.b : b.a;
      await cross(b, j);
      await visit(j);
      await cross(b, i);
    }
  }

  try {
    if (!walk.camera.active) walk.camera.start();
    for (let i = 0; i < P.length; i++) {
      jump(i);
      if (i === w.lay.start) exterior();
    }
    const guidedFrames = await follow();
    jump(start);
    walk.camera.frame(cam);
    await visit(start);
    check(paths.size === B.length && visits.size === P.length && crossings === 2 * B.length, 'incomplete traversal');
    check(!g.foes.length && !g.loot.length && !g.world.lock && !g.p.dead && !g.boss, 'encounter during walk');
    check(records() === before, 'changed campaign data');
    return {
      stages: w.lay.stages.size,
      landings: visits.size,
      inspections,
      guidedFrames,
      crossings,
      metres: Math.round(metres),
      frames,
    };
  } finally {
    g.in.mx = g.in.my = 0;
  }
}
