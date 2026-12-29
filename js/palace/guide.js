// The palace is continuous. Give the player a bearing to a stop while
// keeping control of the camera, movement and choice of aisle.
import { footpaths } from './directions.js';
import { palaceMap } from './map.js';

export function visitorGuide(world, bar, hint) {
  const { P, B, stages } = world.lay;
  let plan, walk, lastDistance, lastAngle;
  const compass = document.createElement('button');
  compass.id = 'walk-bearing';
  compass.type = 'button';
  compass.hidden = true;
  compass.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#12131c" stroke="#bb985a"/>
    <path d="M16 3L24 23L16 19L8 23Z" fill="#90e6f7"/>
    <path d="M16 3V19L8 23Z" fill="#479cbf"/>
  </svg><span></span><small></small><i aria-hidden="true">×</i>`;
  bar.append(compass);
  const icon = compass.querySelector('svg'),
    label = compass.querySelector('span'),
    distance = compass.querySelector('small');
  function clear() {
    walk = null;
    compass.hidden = true;
  }
  compass.onclick = clear;
  function update(player, camera) {
    if (!walk) return;
    const route = walk.from(player);
    if (!route) {
      clear();
      hint('Step onto the open floor to choose a bearing');
      return;
    }
    if (route.metres < 1.5) {
      const dest = P[walk.target];
      clear();
      hint(dest.stop, false, dest.guide || 'You have reached your destination');
      return;
    }
    compass.hidden = camera.overlooking;
    const to = route.points[0];
    const angle = Math.round(((Math.atan2(to.x - player.x, player.z - to.z) + camera.yaw) * 180) / Math.PI);
    if (lastAngle !== angle) {
      icon.style.transform = 'rotate(' + angle + 'deg)';
      lastAngle = angle;
    }
    const metres = Math.round(route.metres);
    if (metres !== lastDistance) {
      distance.textContent = metres + ' m';
      lastDistance = metres;
    }
  }
  function start(player, camera, index) {
    if (camera.overlooking) camera.overlook(false);
    plan ??= footpaths(world);
    walk = plan(index);
    if (!walk) {
      clear();
      hint('This landing is out of reach');
      return;
    }
    label.textContent = P[index].stop;
    compass.title = 'End directions to ' + P[index].stop;
    compass.setAttribute('aria-label', compass.title);
    update(player, camera);
  }
  function map(player, camera) {
    return palaceMap(P, B, {
      player,
      yaw: camera.yaw,
      hall: world.lay.hall,
      lineTo: walk?.from(player)?.points,
      target: walk?.target,
    });
  }
  // Keep instant travel as the default every time the map opens. The
  // switch applies to the next pick on the map or in either room list.
  function attach(guide, player, camera, close) {
    const tab = document.createElement('div');
    tab.className = 'walk-travel';
    tab.innerHTML = `<div role="group" aria-label="When choosing a destination">
      <button type="button" aria-pressed="true">Jump</button>
      <button type="button" aria-pressed="false">Guide me</button>
    </div><p aria-live="polite"></p>`;
    const [jump, trace] = tab.querySelectorAll('button'),
      note = tab.querySelector('p');
    const tip = guide.nextElementSibling.querySelector('.walk-tip');
    const original = tip?.textContent;
    let guideMode = false;
    function setMode(on) {
      guideMode = on;
      guide.classList.toggle('walk-plot', on);
      if (tip) tip.textContent = on ? 'Follow the compass. Tap it to end directions.' : original;
      jump.setAttribute('aria-pressed', String(!on));
      trace.setAttribute('aria-pressed', String(on));
      note.textContent = on
        ? 'Choose a stop to follow on foot.'
        : walk
          ? 'On foot · ' + P[walk.target].stop
          : '';
      note.hidden = !note.textContent;
    }
    jump.onclick = () => setMode(false);
    trace.onclick = () => setMode(true);
    setMode(false);
    guide.querySelector('#walk-stops').before(tab);
    guide.onclick = e => {
      if (!guideMode) return;
      const hit = e.target.closest('[data-hall],[data-step]');
      if (!hit) return;
      e.stopPropagation();
      const { step, hall } = hit.dataset;
      const index = step != null ? Number(step) : stages.get(hall)?.start;
      if (!P[index]) return;
      close();
      start(player, camera, index);
    };
  }
  return {
    world,
    update,
    clear,
    map,
    attach,
    dispose() {
      compass.remove();
    },
  };
}
