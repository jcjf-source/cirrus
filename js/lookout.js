// Only the walking tour can orbit the hero. Movement and rolls still take
// their direction from the screen, including keys held while turning.
export function turnInput(input, angle) {
  const { mx, my } = input, c = Math.cos(angle), s = Math.sin(angle);
  input.mx = c * mx + s * my;
  input.my = c * my - s * mx;
}

// Test the sight line from the shoulder to the requested camera position.
// A soft margin on each side brings the camera in before the obstruction
// covers the character. Low furniture and the ground never pull it in.
export function sightDistance(p, screens, radius, yaw, pitch) {
  if (!screens?.length || pitch >= 1.22) return radius;
  const dx = Math.sin(yaw), dz = Math.cos(yaw), flat = Math.cos(pitch);
  const slope = (Math.sin(pitch) + lift(pitch)) / flat;
  let result = radius;
  for (const s of screens) {
    const x = s.x - p.x, z = s.z - p.z, along = x * dx + z * dz;
    if (along <= 0 || along > radius * flat + s.r + 1) continue;
    const across = Math.abs(x * dz - z * dx);
    if (across > s.r + 2.4) continue;
    const edge = along - Math.sqrt(Math.max(0, s.r * s.r - across * across));
    const gap = Math.max(across - s.r, 1.1 + edge * slope - s.h);
    const f = Math.min(1, Math.max(0, (gap - .42) / 1.98));
    const clear = Math.max(5.6, (edge - 1) / flat);
    result = Math.min(result, clear + (radius - clear) * f * f * (3 - 2 * f));
  }
  // Ease back to the unrestricted distance as the view turns overhead.
  const f = Math.min(1, (1.22 - pitch) / .22);
  return radius - (radius - result) * f * f * (3 - 2 * f);
}
const lift = pitch => (1 - Math.sin(pitch)) ** 1.5 * .347;

export function lookout(g, ui, button, hint, changed) {
  const view = g.r.domElement;
  let active = false, yaw = 0, pitch, radius, drag, distance, last;
  // The tower over the Thousand Lamps needs more room and more sky than most.
  const tower = () => g.world.night?.realm === 'lamps';
  const hall = () => g.world.lay.view; // a painted stage has a view of its own
  const above = () => tower() && !hall() ? 4.9 * Math.max(0, 1 - pitch / .9) : 0;
  const ready = () => g.mode === 'play' && !g.leaving && !g.paused;
  const stop = () => {
    drag = null;
    view.classList.remove('turning');
  };
  function set(on, scenic = true) {
    stop();
    turnInput(g.in, -yaw);
    yaw = scenic && hall()?.yaw || 0;
    turnInput(g.in, yaw);
    pitch = scenic ? hall() ? hall().pitch : tower() ? .1 : .29 : g.practice.wide ? 1.06 : .8;
    radius = scenic ? hall() ? hall().radius : tower() ? 21 : 17 : g.practice.wide ? 40 : 19;
    distance = null;
    active = on;
    button.setAttribute('aria-pressed', on);
    view.classList.toggle('looking', on);
    if (on) hint(ui.i.touch
      ? `Drag on the ${ui.controls.left ? 'left' : 'right'} to look around`
      : 'Drag to look around · Scroll to zoom');
  }
  button.onclick = () => {
    if (!ready()) return;
    set(!active);
    changed();
  };
  view.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId || !ready()) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!active) {
      if (Math.hypot(dx, dy) < 4) return;
      const first = drag;
      set(true, false);
      changed();
      drag = first;
      view.classList.add('turning');
    }
    const a = dx * Math.PI / Math.min(680, innerWidth);
    turnInput(g.in, a);
    yaw += a;
    pitch = Math.max(.09, Math.min(1.42, pitch - dy * 2 / Math.min(640, innerHeight)));
    drag.x = e.clientX;
    drag.y = e.clientY;
  });
  view.addEventListener('lostpointercapture', e => { if (drag?.id === e.pointerId) stop(); });
  view.addEventListener('wheel', e => {
    if (!ready() || e.ctrlKey || !e.deltaY) return;
    e.preventDefault();
    if (!active) {
      set(true, false);
      changed();
    }
    const dy = e.deltaY * (e.deltaMode ? 18 : 1);
    radius = Math.max(6, Math.min(44, radius * Math.exp(Math.max(-.4, Math.min(.4, dy * .0018)))));
  }, { passive: false });
  return {
    get active() { return active; },
    get yaw() { return yaw; },
    align() { if (active) turnInput(g.in, yaw); },
    grab(e) {
      if (e.button !== 0 || !ready() || drag) return false;
      const touch = e.pointerType === 'touch';
      if (touch && (!active || (e.clientX < innerWidth / 2) !== ui.controls.left)) return false;
      ui.setTouch(touch);
      view.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
      view.classList.add('turning');
      return true;
    },
    stop,
    reset() { if (active) set(false); },
    start() { set(true); },
    jump() { distance = null; },
    toggle() { button.click(); },
    frame(camera) {
      // At a low angle, place the player below the centre of the frame
      // to leave room for the spires, wings and beacon at the horizon.
      const { x, z } = g.p;
      const target = sightDistance(g.p, g.world.screens, radius, yaw, pitch);
      const t = g.rt || 0;
      if (distance == null) distance = target;
      else distance += (target - distance) * (1 - Math.exp(-(target < distance ? 23 : 7) * (t - last)));
      last = t;
      const y = Math.min(.408 * distance, 1.23 + lift(pitch) * distance + above());
      const d = distance * Math.cos(pitch);
      camera.fov = 55 + Math.max(0, 1 - camera.aspect) * 18;
      camera.position.set(x + d * Math.sin(yaw), y + distance * Math.sin(pitch), z + d * Math.cos(yaw));
      camera.lookAt(x, y, z);
      camera.updateProjectionMatrix();
    },
  };
}
