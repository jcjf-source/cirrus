import * as T from '../three.js';
import { world, overlays } from './model.js';
import { software } from './software.js';
import { advance, trial, restart, notice, health, waveStatus } from './trial.js';
import { clamp, degrees, dir, dist, length, mul, perp, round } from './geometry.js';
import { spawn, surface } from './floor.js';
import { prepare, overview } from './drawing.js';
import { frame, toWorld } from './viewport.js';
import { esc } from './shell.js';
import { icon } from './icons.js';

function layout(doc, rooms) {
  const button = (id, glyph, name, title = name) =>
    `<button id="${id}" title="${title}" aria-label="${title}">${icon(glyph, 17)}<span>${name}</span></button>`;
  return `<div class="world-view">
      <canvas id="world" tabindex="0" aria-label="3D playtest. Move with WASD or arrow keys, drag to look, Escape returns to the editor."></canvas>
      <canvas id="signals"></canvas><div id="damage"></div>
      <div class="trial-hud">
        <div id="where"></div>
        <div class="readings"><span id="length"></span><i></i><span id="clock"></span><i></i><span id="rise"></span></div>
        <div id="life" hidden><span>Health</span><meter min="0" max="${health}" value="${health}"></meter><b></b></div>
        <div id="waves" hidden></div>
        <div class="return-actions">${button('edit-here', 'pen', 'Edit here', 'Return to this room in the editor (F)')}${button('pin-here', 'note', 'Pin note', 'Add a note at your feet and return to the editor (N)')}</div>
      </div>
      <canvas id="trial-map" title="Click on a room to jump there" aria-label="Playtest map"></canvas>
      <div id="notice" role="status" hidden></div>
      <div class="play-keys"><span><kbd>WASD</kbd> Move</span><span><kbd>Shift</kbd> Sprint</span><span><kbd>Space</kbd> Dodge</span>
        <span>Drag to look</span><span>Scroll to zoom</span><span id="strike-key" hidden><kbd>E</kbd> Attack</span></div>
      <div class="touch-controller"><div id="joy"><div></div></div>
        <button id="dodge">Dodge</button><button id="attack" hidden>Attack</button>
      </div>
    </div>
    <header class="playbar">
      ${button('leave', 'left', 'Back to editor', 'Back to editor (Esc)')}
      <i></i><strong>${esc(doc.name)}</strong><label>
      <select id="jump" aria-label="Jump to a room" title="Jump to a room">
        <option value="" disabled selected>Jump to room…</option><option value="start">Player start</option>
        ${rooms.map((c, i) => `<option value="${i}">${i + 1}. ${esc(c.item.name)}</option>`).join('')}
      </select></label>
      <span class="space"></span>
      ${button('camera', 'eye', 'Game view', 'Toggle between the game camera and free orbit (C)')}
      ${button('combat', 'enemy', 'Combat', 'Toggle practice combat (T)')}
      ${button('restart', 'undo', 'Restart', 'Restart the playtest here (R)')}
    </header>`;
}

// Use the same player and projection in a browser without graphics acceleration.
function engine(canvas) {
  const opts = { antialias: true, alpha: true, powerPreference: 'high-performance' };
  const context = canvas.getContext('webgl2', opts);
  if (context) {
    try {
      const renderer = new T.WebGLRenderer({ canvas, context, ...opts });
      return { canvas, renderer, hardware: true };
    } catch {
      const other = canvas.cloneNode(false);
      canvas.replaceWith(other);
      canvas = other;
    }
  }
  return { canvas, renderer: software(canvas), hardware: false };
}

export function playtest(doc, report, point, root, back) {
  const t = trial(doc, report, point);
  const { floor } = t;
  root.innerHTML = layout(doc, floor.rooms);
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', 'Playtest');
  const find = id => root.querySelector('#' + id);
  const { canvas, renderer, hardware } = engine(find('world'));
  const model = world(t);
  const signals = find('signals'),
    map = find('trial-map'),
    speed = find('length'),
    clock = find('clock'),
    rise = find('rise');
  const where = find('where'),
    pop = find('notice'),
    healthBar = find('life'),
    damage = find('damage'),
    waves = find('waves');
  const jump = find('jump'),
    combat = find('combat'),
    camera = find('camera'),
    stick = find('joy');
  const controls = new AbortController();
  const on = (el, event, fn, options) => el.addEventListener(event, fn, { signal: controls.signal, ...options });
  const view = { yaw: 0, pitch: 0.43, distance: 10, game: false, forward: { x: 0, y: -1 } };
  const keys = new Set(),
    pointers = new Map();
  let thumb = null,
    pad = { x: 0, y: 0 },
    dodge = false,
    attack = false;
  let mini,
    miniCtx,
    hud,
    w,
    h,
    anim,
    last,
    stopped = false;
  const write = (el, value) => {
    if (el.textContent !== value) el.textContent = value;
  };
  const focus = () => canvas.focus({ preventScroll: true });
  const editor = document.getElementById('editor');
  editor.inert = true;
  function leave(message, here) {
    if (stopped) return;
    stopped = true;
    controls.abort();
    cancelAnimationFrame(anim);
    model.dispose();
    renderer.dispose?.();
    renderer.forceContextLoss?.();
    editor.inert = false;
    back(message, here);
  }
  function returnHere(note = false) {
    leave('', { id: surface(floor, t.p)?.item.id, position: t.p, note });
  }
  function layoutCanvas() {
    w = Math.max(1, canvas.clientWidth);
    h = Math.max(1, canvas.clientHeight);
    const scale = Math.min(hardware ? Math.min(devicePixelRatio, 1.65) : 1, Math.sqrt((hardware ? 2300000 : 565000) / (w * h)));
    const width = Math.max(1, Math.round(w * scale)),
      height = Math.max(1, Math.round(h * scale));
    if (hardware) renderer.setSize(width, height, false);
    else {
      canvas.width = width;
      canvas.height = height;
    }
    hud = prepare(signals, w, h, Math.min(1.6, devicePixelRatio));
    const side = h < 440 || w < 580 ? 86 : 148;
    const ratio = clamp((floor.bounds.w || 1) / (floor.bounds.h || 1), 0.63, 1.23);
    mini = { w: Math.ceil(side * Math.min(1, ratio)), h: Math.ceil(side / Math.max(1, ratio)) };
    frame(mini, floor.bounds, 11, 15);
    map.style.width = mini.w + 'px';
    map.style.height = mini.h + 'px';
    miniCtx = prepare(map, mini.w, mini.h);
  }
  function redrawUI() {
    const room = surface(floor, t.p);
    write(where, room?.item.name || 'Playtest');
    write(speed, round(t.metres, 10).toFixed(1) + ' m');
    write(clock, Math.floor(t.seconds / 60) + ':' + String(Math.floor(t.seconds % 60)).padStart(2, '0'));
    write(rise, (t.y >= 0 ? '+' : '') + round(t.y, 10).toFixed(1) + ' m elevation');
    pop.hidden = !(t.dead > 0 || t.time < t.until);
    if (!pop.hidden) write(pop, t.dead > 0 ? 'Defeated · Restarting…' : t.notice);
    if (t.combat) {
      healthBar.querySelector('meter').value = t.hp;
      write(healthBar.querySelector('b'), String(t.hp));
    }
    const status = waveStatus(t);
    waves.hidden = !status;
    write(waves, status);
    damage.style.opacity = String(Math.max(t.dead > 0 ? 0.65 : 0, t.hit * 2.8));
    overview(miniCtx, floor, mini, null, { ...t.p, angle: degrees(view.forward) });
  }
  function toggleCombat() {
    t.combat = !t.combat;
    combat.setAttribute('aria-pressed', t.combat);
    healthBar.hidden = find('strike-key').hidden = find('attack').hidden = !t.combat;
    attack = false;
    t.hp = health;
    t.invulnerable = 0.65;
    for (const e of t.foes) {
      e.wind = 0;
      e.wait = 0.6;
    }
    notice(
      t,
      !t.combat
        ? 'Combat off'
        : t.foes.length
          ? 'Combat on · Dodge or attack nearby opponents'
          : 'Add enemy markers in the editor to practise combat',
    );
    focus();
  }
  function setCamera(game) {
    view.game = game;
    camera.setAttribute('aria-pressed', game);
    if (game) view.yaw = 0;
    focus();
  }
  function reset(point) {
    restart(t, point);
    view.yaw = 0;
    focus();
  }
  function teleport(c, p) {
    const at = spawn(floor, p, c);
    if (at) {
      restart(t, at);
      view.yaw = 0;
    } else notice(t, 'No clear space on this floor');
    focus();
  }
  function centre() {
    pad = { x: 0, y: 0 };
    thumb = null;
    stick.firstElementChild.style.transform = '';
  }
  function clear() {
    pointers.clear();
    keys.clear();
    centre();
    dodge = attack = false;
    canvas.classList.remove('looking');
    last = undefined;
  }
  function thumbMove(e) {
    const b = stick.getBoundingClientRect(),
      r = b.width * 0.32;
    let q = { x: (e.clientX - b.left - b.width * 0.5) / r, y: (e.clientY - b.top - b.height * 0.5) / r };
    const l = length(q);
    if (l > 1) q = mul(q, 1 / l);
    pad = { x: q.x, y: q.y };
    stick.firstElementChild.style.transform = `translate(${q.x * r}px,${q.y * r}px)`;
  }
  on(find('leave'), 'click', () => leave());
  on(find('edit-here'), 'click', () => returnHere());
  on(find('pin-here'), 'click', () => returnHere(true));
  on(combat, 'click', toggleCombat);
  on(camera, 'click', () => setCamera(!view.game));
  on(find('restart'), 'click', () => reset());
  on(jump, 'change', () => {
    const c = floor.rooms[Number(jump.value)];
    teleport(c, c?.center ?? report.start);
    jump.value = '';
  });
  on(map, 'pointerdown', e => {
    const b = map.getBoundingClientRect(),
      q = toWorld(mini, { x: e.clientX - b.left, y: e.clientY - b.top });
    const c = surface(floor, q);
    if (c) teleport(c, q);
    else {
      const nearest = floor.rooms.slice().sort((a, b) => dist(q, a.center) - dist(q, b.center))[0];
      if (nearest) teleport(nearest, nearest.center);
    }
  });
  on(window, 'resize', layoutCanvas);
  on(window, 'blur', clear);
  on(document, 'visibilitychange', clear);
  on(window, 'keydown', e => {
    if (e.code === 'Escape') {
      e.preventDefault();
      leave();
      return;
    }
    if (e.target === jump || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.target instanceof HTMLButtonElement && (e.code === 'Space' || e.code === 'Enter')) return;
    if (
      [
        'KeyW',
        'KeyS',
        'KeyA',
        'KeyD',
        'KeyE',
        'Space',
        'ShiftLeft',
        'ShiftRight',
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'KeyC',
        'KeyT',
        'KeyR',
        'KeyF',
        'KeyN',
      ].includes(e.code)
    ) {
      e.preventDefault();
      keys.add(e.code);
      if (e.repeat) return;
      if (e.code === 'Space') dodge = true;
      if (e.code === 'KeyE') attack = true;
      if (e.code === 'KeyT') toggleCombat();
      if (e.code === 'KeyC') setCamera(!view.game);
      if (e.code === 'KeyR') reset();
      if (e.code === 'KeyF' || e.code === 'KeyN') returnHere(e.code === 'KeyN');
    }
  });
  on(window, 'keyup', e => keys.delete(e.code));
  on(stick, 'pointerdown', e => {
    if (thumb != null) return;
    thumb = e.pointerId;
    stick.setPointerCapture(thumb);
    thumbMove(e);
  });
  on(stick, 'pointermove', e => {
    if (e.pointerId === thumb) thumbMove(e);
  });
  on(stick, 'lostpointercapture', e => {
    if (e.pointerId === thumb) centre();
  });
  on(find('dodge'), 'pointerdown', e => {
    e.preventDefault();
    dodge = true;
    focus();
  });
  on(find('attack'), 'pointerdown', e => {
    e.preventDefault();
    attack = true;
    focus();
  });
  on(canvas, 'pointerdown', e => {
    e.preventDefault();
    focus();
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('looking');
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, d: 0 });
  });
  on(canvas, 'pointermove', e => {
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    const q = { x: e.clientX, y: e.clientY },
      dx = q.x - prev.x,
      dy = q.y - prev.y;
    const other = [...pointers.values()].find(x => x !== prev);
    q.d = prev.d + Math.hypot(dx, dy);
    if (view.game && q.d > 4) setCamera(false);
    if (other) {
      other.d = q.d = 10;
      view.distance = clamp((view.distance * dist(prev, other)) / Math.max(2, dist(q, other)), 4.8, 43);
    } else {
      view.yaw -= dx * 0.006;
      view.pitch = clamp(view.pitch + dy * 0.005, 0.16, 1.48);
    }
    pointers.set(e.pointerId, q);
  });
  on(canvas, 'pointerup', e => {
    if ((pointers.get(e.pointerId)?.d ?? 10) < 5 && e.button === 0) attack = true;
  });
  on(canvas, 'lostpointercapture', e => {
    pointers.delete(e.pointerId);
    if (!pointers.size) canvas.classList.remove('looking');
  });
  on(canvas, 'contextmenu', e => e.preventDefault());
  on(
    canvas,
    'wheel',
    e => {
      e.preventDefault();
      if (view.game) setCamera(false);
      view.distance = clamp(view.distance * Math.exp(e.deltaY * (e.deltaMode ? 0.08 : 0.0013)), 4.8, 43);
    },
    { passive: false },
  );
  on(canvas, 'webglcontextlost', e => {
    if (!stopped) {
      e.preventDefault();
      leave('Graphics interrupted. Start the playtest again.');
    }
  });
  function tick(timestamp) {
    if (stopped) return;
    try {
      let elapsed = last == null ? 0.016 : Math.min(0.15, (timestamp - last) / 1000);
      last = timestamp;
      if (canvas.clientWidth !== w || canvas.clientHeight !== h) layoutCanvas();
      view.forward = dir((view.yaw * 180) / Math.PI - 90);
      const right = perp(view.forward);
      const held = (a, b) => Number(keys.has(a) || keys.has(b));
      const x = held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft') + pad.x;
      const y = held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown') - pad.y;
      const motion = { x: right.x * x + view.forward.x * y, y: right.y * x + view.forward.y * y };
      const sprint = held('ShiftLeft', 'ShiftRight');
      while (elapsed > 0.000001) {
        const dt = Math.min(1 / 60, elapsed);
        advance(t, { motion, sprint, dodge, attack: attack || keys.has('KeyE') }, dt);
        dodge = attack = false;
        model.animate(dt);
        elapsed -= dt;
      }
      model.arrange(view, w / h);
      renderer.render(model.scene, model.camera);
      overlays(hud, w, h, model, t);
      redrawUI();
      if (!root.dataset.ready) root.dataset.ready = 'true';
      anim = requestAnimationFrame(tick);
    } catch (e) {
      console.error(e);
      leave('Playtest stopped. ' + e.message);
    }
  }
  layoutCanvas();
  combat.setAttribute('aria-pressed', 'false');
  setCamera(false);
  anim = requestAnimationFrame(tick);
}
