import * as T from './three.js';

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
// The same lift is used when checking a planned room's opening view.
export function orbitHeight(pitch,distance,extra=0) {
  return Math.min(.408 * distance, 1.23 + lift(pitch) * distance + extra);
}

// The view a stage was painted from, moved along with the hero. `home` is where he stands when nothing is
// moved. A level camera with a shifted lens. mix: 1 the painting, 0 whatever the camera was before.
const eye = { p: new T.Vector3(), q: new T.Quaternion(), up: new T.Vector3(0, 1, 0) };
export function paintedView(camera, shot, dx, dy, dz, mix = 1) {
  // A stage can limit the vertical field on a narrow screen. Otherwise a
  // tall phone would fill with sky and the staircase behind the walker.
  const k = Math.min(shot.portrait ?? Infinity, Math.max(1, 1.6 / camera.aspect));
  eye.p.set(shot.eye.x + dx, shot.eye.y + dy, shot.eye.z + dz);
  eye.q.setFromAxisAngle(eye.up, -shot.yaw);
  camera.position.lerp(eye.p, mix);
  camera.quaternion.slerp(eye.q, mix);
  camera.fov += (Math.atan(Math.tan(shot.fov * Math.PI / 360) * k) * 360 / Math.PI - camera.fov) * mix;
  camera.setViewOffset(camera.aspect, 1, 0, shot.shift / 2 / k * mix, camera.aspect, 1); // it takes its shape from the first two
}

// The panel supplies the scenery uniform so importing the camera maths
// doesn't initialize the renderer and its canvas textures.
export function lookout(g, ui, button, hint, changed, hole) {
  const view = g.r.domElement;
  let active = false, yaw = 0, pitch, radius, drag, distance, last;
  // The painted view holds until the walker turns the camera or leaves the painted room.
  let shot = false, mix = 0, framed, floors, exterior;
  // The tower over the Thousand Lamps needs more room and more sky than most.
  const tower = () => g.world.night?.realm === 'lamps';
  const hall = () => g.world.lay.view; // a painted stage has a view of its own
  const above = () => tower() && !hall() ? 4.9 * Math.max(0, 1 - pitch / .9) : 0;
  const ready = () => g.mode === 'play' && !g.leaving && !g.paused;
  const stop = () => {
    drag = null;
    view.classList.remove('turning');
  };
  function indicate() {
    const looking = active || !!exterior;
    if (exterior) button.removeAttribute('aria-pressed');
    else button.setAttribute('aria-pressed', looking);
    view.classList.toggle('looking', looking);
  }
  // A stage can supply a second camera looking in from outside the
  // instrument. Leave the walker, orbit and painted lens as we found them.
  function overlook(on = !exterior) {
    if (!ready() || (on && !hall()?.overlook)) return;
    stop();
    exterior = on ? hall().overlook() : null;
    indicate();
    changed();
    if (on) hint(ui.i.touch
      ? `Drag on the ${ui.controls.left ? 'left' : 'right'} to orbit · Move to return`
      : 'Drag to orbit · Scroll to zoom · Move to return');
    else hint('Back on foot');
  }
  function set(on, scenic = true, focus) {
    stop();
    exterior = null;
    if (active) turnInput(g.in, -yaw);
    // A portrait crop can lose both ends of a wide composition. Pick the
    // tighter orbit once on entry, keeping drag and movement in that frame.
    if (scenic && g.cam.aspect < 1) focus = (focus ?? hall())?.narrow ?? focus;
    framed = scenic && !focus ? hall() : null;
    floors = g.world.lay;
    shot = on && !!framed?.shot;
    mix = shot ? 1 : 0;
    yaw = focus ? focus.yaw : scenic ? shot ? -hall().shot.yaw : hall()?.yaw || 0 : 0;
    if (on) turnInput(g.in, yaw);
    else yaw = 0;
    pitch = focus ? focus.pitch : scenic ? hall() ? hall().pitch : tower() ? .1 : .29 : g.practice.wide ? 1.06 : .8;
    radius = focus ? focus.radius : scenic ? hall() ? hall().radius : tower() ? 21 : 17 : g.practice.wide ? 40 : 19;
    distance = null;
    active = on;
    if (!on && g.cam.view) g.cam.clearViewOffset();
    hole.value.set(1, 0.88, 0);
    indicate();
    if (on) hint(ui.i.touch
      ? `Drag on the ${ui.controls.left ? 'left' : 'right'} to look around`
      : 'Drag to look around · Scroll to zoom');
  }
  button.onclick = () => {
    if (!ready()) return;
    if (exterior) return overlook(true);
    set(!active);
    changed();
  };
  view.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId || !ready()) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!active && !exterior) {
      if (Math.hypot(dx, dy) < 4) return;
      const first = drag;
      set(true, false);
      changed();
      drag = first;
      view.classList.add('turning');
    }
    drag.x = e.clientX;
    drag.y = e.clientY;
    const a = dx * Math.PI / Math.min(680, innerWidth), b = dy * 2 / Math.min(640, innerHeight);
    if (exterior) return exterior.turn(a, b);
    if (dx || dy) shot = false;
    turnInput(g.in, a);
    yaw += a;
    pitch = Math.max(hall()?.minPitch ?? .09, Math.min(1.42, pitch - b));
  });
  view.addEventListener('lostpointercapture', e => { if (drag?.id === e.pointerId) stop(); });
  view.addEventListener('wheel', e => {
    if (!ready() || e.ctrlKey || !e.deltaY) return;
    e.preventDefault();
    const dy = e.deltaY * (e.deltaMode ? 18 : 1);
    const factor = Math.exp(Math.max(-.4, Math.min(.4, dy * .0018)));
    if (exterior) {
      const closer = exterior.closer;
      exterior.zoom(factor);
      if (closer !== exterior.closer) changed();
      return;
    }
    if (!active) {
      set(true, false);
      changed();
    }
    shot = false;
    radius = Math.max(hall()?.minRadius ?? 6, Math.min(44, radius * factor));
  }, { passive: false });
  return {
    get active() { return active || !!exterior; },
    get yaw() { return yaw; },
    get overlooking() { return !!exterior; },
    get closer() { return !!exterior?.closer; },
    overlook,
    toggleZoom() { exterior?.toggleZoom(); },
    align() {
      if (exterior && (g.in.mx || g.in.my)) overlook(false);
      if (active) turnInput(g.in, yaw);
    },
    grab(e) {
      if (e.button !== 0 || !ready() || drag) return false;
      const touch = e.pointerType === 'touch';
      if (touch && ((!active && !exterior) || (e.clientX < innerWidth / 2) !== ui.controls.left)) return false;
      ui.setTouch(touch);
      view.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
      view.classList.add('turning');
      return true;
    },
    stop,
    reset() { if (active || exterior) set(false); },
    start() { set(true); },
    // to room number i: back to the view it was painted from, if it is the painted one
    jump(i) {
      if (exterior) {
        stop();
        exterior = null;
        indicate();
      }
      if (active && hall()?.shot && i === hall().room) return set(true);
      if (active && g.world.lay.P?.[i]?.focus) return set(true, true, g.world.lay.P[i].focus);
      shot = false;
      mix = 0;
      distance = null;
    },
    get painted() { return shot && !exterior; },
    // straight to a chosen view, for comparing pictures
    look(to, tilt, far) { set(true, false, { yaw: to, pitch: tilt, radius: far }); },
    toggle() { button.click(); },
    frame(camera) {
      if (exterior) {
        hole.value.set(1, 0, 0);
        return exterior.frame(camera);
      }
      // At a low angle, place the player below the centre of the frame
      // to leave room for the spires, wings and beacon at the horizon.
      const { x, z } = g.p, rise = g.rise || 0;
      // In a painted stage the masonry opens round the hero, and the camera need not come in
      const open = !!hall()?.shot;
      // On a continuous climb the camera can pass straight through
      // another landing. Include instanced railings at their real height
      // and leave the centre entirely clear, even in the opening frame.
      const aperture = hall()?.aperture;
      if (g.world.lay.stages || aperture) hole.value.set((aperture || 1.12) * mix + 2.3 * (1 - mix), 1, rise);
      else hole.value.set(open ? 1 + 1.3 * (1 - mix) : 1, open ? 0.88 + 0.1 * (1 - mix) : 0.88, open ? rise : 0);
      const target = sightDistance(g.p, open ? null : g.world.screens, radius, yaw, pitch);
      const t = g.rt || 0;
      if (distance == null) distance = target;
      else distance += (target - distance) * (1 - Math.exp(-(target < distance ? 23 : 7) * (t - last)));
      const passed = Math.min(.1, Math.max(0, t - (last ?? t))); // nothing has passed before the first frame
      last = t;
      const y = orbitHeight(pitch,distance,above());
      const d = distance * Math.cos(pitch);
      camera.fov = 55 + Math.max(0, 1 - camera.aspect) * 18;
      camera.position.set(x + d * Math.sin(yaw), rise + y + distance * Math.sin(pitch), z + d * Math.cos(yaw));
      camera.lookAt(x, rise + y, z);
      // A short crossing can reach the next stage before the shot has
      // finished easing out. Blend from the room we actually left.
      // Its room number means nothing once a crossing has put up another world.
      if (framed && floors !== g.world.lay) {
        framed = null;
        shot = false;
        mix = 0;
      }
      const view = framed;
      if (shot && (view !== hall() || g.world.platformAt(x, z) !== view.room)) shot = false;
      if (!shot) mix = Math.max(0, mix - passed / .8);
      if (view?.shot && mix > 0) {
        const p = g.world.lay.P[view.room], [hx, hz] = p.enter ?? [0, 0];
        paintedView(camera, view.shot, x - p.x - hx, rise - p.y, z - p.z - hz, mix * mix * (3 - 2 * mix));
      } else if (camera.view) camera.clearViewOffset();
      camera.updateProjectionMatrix();
    },
  };
}
