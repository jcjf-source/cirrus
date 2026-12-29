import * as T from 'three';
import { GLTFLoader } from 'studio/model';
import { OrbitControls } from 'studio/orbit';
import { RoomEnvironment } from 'studio/room';

// Texture objects can appear on several materials. Release a decoded
// bitmap once, even when the reader changes models during a pending load.
function release(object) {
  const used = new Set();
  function dispose(item) {
    if (!item || used.has(item)) return;
    used.add(item);
    item.dispose();
  }
  object.traverse(child => {
    if (!child.isMesh) return;
    dispose(child.geometry);
    const mat = child.material;
    if (used.has(mat)) return;
    for (const value of Object.values(mat))
      if (value?.isTexture) {
        if (!used.has(value.image)) {
          value.image?.close?.();
          used.add(value.image);
        }
        dispose(value);
      }
    dispose(mat);
  });
  object.removeFromParent();
}

const axes = {
  study: [0.42, 0.24, 1],
  front: [0, 0, 1],
  right: [1, 0, 0],
  back: [0, 0, -1],
  left: [-1, 0, 0],
  top: [0, 1, 0.00001],
  base: [0, -1, 0.00001],
};
const vec = (...args) => new T.Vector3(...args);

export function createStudio(canvas, ui) {
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.001, 1000);
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.85;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  function makeEnvironment() {
    const environment = new RoomEnvironment();
    const filter = new T.PMREMGenerator(renderer);
    const texture = filter.fromScene(environment, 0.037).texture;
    environment.dispose();
    filter.dispose();
    return texture;
  }
  scene.environment = makeEnvironment();
  scene.environmentIntensity = 0.34;

  const key = new T.DirectionalLight(0xffe8c7, 2.55);
  const fill = new T.DirectionalLight(0xb9d6ff, 0.72);
  const rim = new T.DirectionalLight(0xffe5ba, 2);
  scene.add(key, key.target, fill, rim, new T.HemisphereLight(0xffe9de, 0xaf91ba, 0.32));
  key.castShadow = true;
  key.shadow.mapSize.setScalar(matchMedia('(pointer:coarse)').matches ? 1024 : 2048);
  key.shadow.normalBias = 0.014;
  key.shadow.bias = -0.00016;
  fill.position.set(6, 3, 5);
  rim.position.set(0, 7, -9);
  const plane = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShadowMaterial({ opacity: 0.29 }));
  plane.rotation.x = -Math.PI / 2;
  plane.receiveShadow = true;
  const grid = new T.GridHelper(64, 64, 0xe6ba70, 0xcfb389);
  grid.material.opacity = 0.4;
  grid.material.transparent = true;
  grid.material.depthWrite = false;
  scene.add(grid, plane);

  const loader = new GLTFLoader();
  const controls = new OrbitControls(camera, canvas);
  controls.autoRotateSpeed = 1.25;
  controls.maxZoom = 42;
  controls.minZoom = 0.18;
  controls.zoomToCursor = true;
  const pick = new T.Raycaster();
  const bounds = new T.Box3();
  const centre = vec();
  let current,
    parts = [],
    focus,
    animation,
    mixer;
  let ticket = 0,
    moving = false,
    phase = 0,
    lamp = -36,
    radius = 1;
  let showGrid = false,
    measuring = false,
    points = [];
  let frame = 0,
    last = 0,
    lost = false;
  function draw() {
    if (!frame && !lost) frame = requestAnimationFrame(render);
  }
  function shade() {
    const theta = (lamp * Math.PI) / 180;
    key.position
      .set(Math.sin(theta) * 2.4, 2.65, Math.cos(theta) * 2.4)
      .multiplyScalar(radius)
      .add(centre);
    key.target.position.copy(centre);
    renderer.shadowMap.needsUpdate = true;
    draw();
  }
  function pose(time) {
    if (!animation) return;
    animation.time = time;
    mixer.update(0);
    renderer.shadowMap.needsUpdate = true;
  }
  function render(now) {
    const seconds = last ? Math.min(0.1, (now - last) / 1000) : 0;
    if (moving) {
      const duration = animation.getClip().duration;
      // The screen and scales already return to their start. Only the
      // open-ended door clip needs to reverse direction on a repeat.
      const doors = current.userData.plate === '08';
      phase = (phase + seconds) % (duration * (doors ? 2 : 1));
      pose(phase > duration ? 2 * duration - phase : phase);
      ui.seek(animation.time);
    }
    if (controls.autoRotate) controls.update(seconds);
    plane.visible = camera.position.y > plane.position.y + 0.01;
    grid.visible = showGrid;
    if (current && canvas.clientWidth && canvas.clientHeight) {
      renderer.render(scene, camera);
      if (showGrid) ui.scale((camera.right - camera.left) / camera.zoom / canvas.clientWidth);
      if (points.length) {
        // Attach both endpoints to the actual moving surfaces.
        const world = points.map(p => p.mesh.localToWorld(p.point.clone()));
        const distance = world.length === 2 ? world[0].distanceTo(world[1]) : 0;
        ui.mark(
          world.map(p => {
            p.project(camera);
            return [(p.x + 1) * 0.5 * canvas.clientWidth, (1 - p.y) * 0.5 * canvas.clientHeight];
          }),
          distance
        );
      }
    }
    frame = 0;
    if (moving || controls.autoRotate) {
      last = now;
      draw();
    } else last = 0;
  }
  function setSpin(value) {
    controls.autoRotate = value;
    ui.spin(value);
    draw();
  }
  function setMotion(value) {
    moving = !!(animation && value);
    ui.play(moving);
    draw();
  }
  function fit(view = 'study') {
    if (!focus) return;
    setSpin(false);
    const direction = axes[view] ? vec(...axes[view]) : camera.position.clone().sub(controls.target);
    camera.position.copy(
      direction
        .normalize()
        .multiplyScalar(radius * 4)
        .add(centre)
    );
    controls.target.copy(centre);
    camera.lookAt(centre);
    camera.updateMatrixWorld();
    const extent = bounds.clone().applyMatrix4(camera.matrixWorldInverse).getSize(vec());
    const ratio = canvas.clientWidth / Math.max(1, canvas.clientHeight) || 1;
    const half = Math.max(extent.y, extent.x / ratio) * 0.563;
    camera.top = half;
    camera.bottom = -half;
    camera.right = half * ratio;
    camera.left = -camera.right;
    camera.zoom = 1;
    camera.far = Math.max(160, radius * 10);
    camera.updateProjectionMatrix();
    controls.update();
    ui.angle(view);
    draw();
  }
  function framePart(index) {
    points = [];
    ui.mark([]);
    focus = parts[index] || current;
    if (!focus) return;
    for (const part of parts) part.visible = focus === part || focus === current;
    // Fit across the sampled travel so a swinging leaf or a rising bowl
    // stays in frame when the mechanism runs in isolation.
    bounds.makeEmpty();
    if (animation) {
      const t = animation.time;
      for (let j = 0; j <= 12; j++) {
        pose((animation.getClip().duration * j) / 12);
        bounds.expandByObject(focus, true);
      }
      pose(t);
    } else bounds.setFromObject(focus, true);
    bounds.getCenter(centre);
    radius = Math.max(0.1, bounds.getSize(vec()).length() / 2);
    const span = radius * 1.1;
    Object.assign(key.shadow.camera, {
      left: -span,
      right: span,
      top: span,
      bottom: -span,
      near: radius,
      far: radius * 6,
    });
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.normalBias = radius * 0.0015;
    plane.position.set(centre.x, bounds.min.y - 0.0009 * radius, centre.z);
    plane.scale.setScalar(radius * 4.2);
    grid.position.set(Math.round(centre.x), bounds.min.y - 0.0004 * radius, Math.round(centre.z));
    shade();
    fit();
  }
  function clear() {
    ticket++;
    setMotion(false);
    setSpin(false);
    if (mixer) mixer.stopAllAction();
    if (current) release(current);
    current = focus = mixer = animation = null;
    points = [];
    parts = [];
    phase = 0;
    ui.mark([]);
  }
  async function show(buffer, record) {
    clear();
    const serial = ticket;
    const result = await loader.parseAsync(buffer, '');
    if (serial !== ticket) {
      release(result.scene);
      return;
    }
    current = result.scene.children[0];
    scene.add(current);
    parts = record.parts.map(p => current.children.find(n => n.userData.sourceObject === p.sourceObject));
    if (current.userData.plate !== record.id || parts.some(p => !p))
      throw Error('Model and register disagree');
    current.traverse(n => {
      if (!n.isMesh) return;
      n.castShadow = true;
      n.receiveShadow = true;
      if (n.material.map) n.material.map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    });
    if (result.animations.length) {
      mixer = new T.AnimationMixer(current);
      animation = mixer.clipAction(result.animations[0]).setLoop(T.LoopOnce, 1);
      animation.clampWhenFinished = true;
      animation.play().paused = true;
      pose(0);
    }
    framePart(-1);
    return result.animations[0]?.duration || 0;
  }
  let pointer = null;
  const active = new Set();
  canvas.addEventListener('pointerdown', e => {
    active.add(e.pointerId);
    pointer = active.size === 1 && e.button === 0 && !e.ctrlKey && !e.shiftKey ? e : null;
  });
  function cancel(e) {
    active.delete(e.pointerId);
    pointer = null;
  }
  canvas.addEventListener('pointercancel', cancel);
  canvas.addEventListener('pointermove', e => {
    if (pointer && Math.hypot(e.clientX - pointer.clientX, e.clientY - pointer.clientY) > 5) pointer = null;
  });
  canvas.addEventListener('pointerup', e => {
    const tap = pointer?.pointerId === e.pointerId;
    cancel(e);
    if (!tap || !current) return;
    const rect = canvas.getBoundingClientRect();
    const ndc = new T.Vector2(
      (2 * (e.clientX - rect.x)) / rect.width - 1,
      1 - (2 * (e.clientY - rect.y)) / rect.height
    );
    pick.setFromCamera(ndc, camera);
    const hit = pick.intersectObjects(
      parts.filter(p => p.visible),
      true
    )[0];
    if (measuring) {
      if (hit) {
        if (points.length === 2) points = [];
        points.push({ point: hit.object.worldToLocal(hit.point.clone()), mesh: hit.object });
      }
      draw();
    } else if (focus !== current) ui.isolate(-1);
    else if (hit && parts.length > 1) {
      let part = hit.object;
      while (part.parent !== current) part = part.parent;
      ui.isolate(parts.indexOf(part));
    }
  });
  controls.addEventListener('change', () => {
    ui.angle('free');
    draw();
  });
  controls.addEventListener('start', () => setSpin(false));
  const observer = new ResizeObserver(() => {
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    if (!current) return;
    const ratio = canvas.clientWidth / canvas.clientHeight;
    camera.right = camera.top * ratio;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    if (ui.angle() !== 'free') fit(ui.angle());
    draw();
  });
  observer.observe(canvas);
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    lost = true;
    cancelAnimationFrame(frame);
    frame = 0;
    setMotion(false);
    setSpin(false);
    ui.availability(false);
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    scene.environment = makeEnvironment();
    ui.availability(true);
    shade();
  });
  return {
    show,
    clear,
    fit,
    framePart,
    setSpin,
    setMotion,
    turnLight(angle) {
      lamp = angle;
      shade();
    },
    toggleGrid(on) {
      showGrid = on;
      draw();
    },
    measure(on) {
      measuring = on;
      points = [];
      ui.mark([]);
      draw();
    },
    seek(t) {
      setMotion(false);
      phase = t;
      pose(t);
      ui.seek(t);
      draw();
    },
  };
}
