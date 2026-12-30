// All movement is in metres. A plan's north is negative Z in the scene.
import * as T from '../three.js';
import { Hero } from '../hero.js';
import { add, clamp, contains, cuts, dist, edges, mul } from './geometry.js';
import { height } from './floor.js';
import { arriving, present } from './trial.js';
import { Batch, build, material } from './blocks.js';
import { colours } from './shell.js';

function dummy(solid, enemy) {
  const b = new Batch(),
    c = { x: 0, y: 0 },
    cloth = enemy.boss ? 0xa43c57 : 0xbc5842;
  const brass = 0xf5bf74,
    steel = 0x7c7e8c,
    leather = 0x473849;
  b.drum(c, 0.39, 0.56, 0.45, cloth, 8, 0.28);
  b.drum(c, 0.34, 0.94, 0.1, leather);
  b.box({ x: 0, y: 0.335 }, 0.15, 0.055, 0.92, 0.14, brass);
  b.drum(c, 0.26, 1, 0.49, steel, 8, 0.415);
  b.drum(c, 0.43, 1.48, 0.13, cloth, 8, 0.275);
  b.drum(c, 0.23, 1.57, 0.36, leather, 8, 0.195);
  b.drum(c, 0.24, 1.82, 0.27, steel, 8, 0.075);
  b.box({ x: 0, y: 0.21 }, 0.26, 0.05, 1.75, 0.048, 0xff8658);
  b.drum(c, 0.24, 1.8, 0.045, brass);
  if (enemy.boss) b.drum(c, 0.2, 2.02, 0.25, brass, 6, 0.32);
  for (const s of [-1, 1]) {
    const p = { x: s * 0.44, y: 0 };
    b.drum(p, 0.13, 0.97, 0.46, leather, 6, 0.15);
    b.drum(p, 0.21, 1.32, 0.12, brass);
    b.drum(p, 0.21, 1.44, 0.17, steel, 8, 0.13);
    b.drum({ x: p.x, y: 0.07 }, 0.147, 0.8, 0.26, steel);
  }
  const staff = { x: 0.53, y: 0.18 };
  b.drum(staff, 0.05, 0.47, 1.58, leather, 6);
  b.drum(staff, 0.165, 1.84, 0.35, steel, 6, 0.202);
  b.drum(staff, 0.2, 2.19, 0.11, brass, 6, 0.07);
  const model = new T.Group(),
    body = b.mesh(solid);
  model.add(body);
  const boots = [-1, 1].map(s => {
    const leg = new Batch(),
      p = { x: s * 0.2, y: 0 };
    leg.drum(p, 0.13, -0.6, 0.63, leather, 6);
    leg.drum(p, 0.155, -0.54, 0.3, steel, 6, 0.12);
    leg.box({ x: p.x, y: 0.08 }, 0.29, 0.44, -0.69, 0.19, leather);
    const boot = leg.mesh(solid);
    boot.position.y = 0.69;
    model.add(boot);
    return boot;
  });
  model.scale.setScalar(enemy.boss ? 1.55 : 0.71 + enemy.stats.r * 0.49);
  return { model, body, boots };
}

export function world(t) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(48, 1, 0.15, 185);
  scene.fog = new T.Fog(0x71859c, 0, 170);
  scene.add(new T.HemisphereLight(0xedf6ff, 0xd5b0b6, 1.75));
  const key = new T.DirectionalLight(0xffddad, 2.35);
  const rim = new T.DirectionalLight(0xbad9ff, 2.3);
  key.position.set(-15, 19, 9);
  rim.position.set(5, 8, -14);
  scene.add(key, rim);
  const { lights, fade, solid } = build(scene, t);
  const hero = new Hero(scene);
  hero.sil.visible = hero.bladeSil.visible = false;
  const shade = material({ transparent: true, opacity: 0.37, depthWrite: false });
  const tint = material({ color: 0xffaaa3 });
  const zero = { x: 0, y: 0 };
  const blob = new Batch();
  blob.drum(zero, 1, 0, 0.009, 0x0d1020, 20);
  const shadow = blob.mesh(shade);
  const shadowOf = radius => {
    const m = shadow.clone();
    m.scale.set(radius * 0.93, 1, radius * 0.72);
    scene.add(m);
    return m;
  };
  const heroShadow = shadowOf(0.98);
  const figures = new Map();
  let action = null,
    previous = null,
    eye = t.y;
  const animate = dt => {
    const p = t.p,
      yaw = Math.atan2(t.face.x, t.face.y);
    if (!previous || dist(p, previous) > 1) {
      hero.yaw.x = hero.lastFace = yaw;
      hero.px = p.x;
      hero.pz = p.y;
      eye = t.y;
      hero.clip = null;
    }
    previous = p;
    hero.face = yaw;
    hero.root.position.set(p.x, t.y + 0.006, p.y);
    heroShadow.position.set(p.x + 0.09, t.y + 0.032, p.y + 0.08);
    if (action !== t.action && t.action) hero.play(t.action.name, t.action.dur);
    action = t.action;
    const f = action?.name === 'roll' ? action.t / action.dur : 0;
    hero.tumble = (0.3 * f + 0.7 * f * f * (3 - 2 * f)) * 2 * Math.PI;
    hero.update(dt, t.time, t.speed, { x: 0, z: 1 });
    eye += (t.y - eye) * (1 - Math.exp(-20 * dt));
  };
  // Let the rig settle before showing its first frame.
  for (let i = 0; i < 12; i++) animate(1 / 60);
  function arrange(view, aspect) {
    const game = view.game;
    const pitch = game ? 0.9 : view.pitch;
    const portrait = clamp(1.2 - aspect, 0, 0.7);
    const d = game ? 15.8 + portrait * 10.5 : view.distance * (1 + portrait * 0.34);
    const focus = add(t.p, mul(view.forward, game ? 0 : Math.min(d * 0.17, 3)));
    const end = add(focus, mul(view.forward, -Math.cos(pitch) * d));
    const y = eye + Math.sin(pitch) * d;
    camera.fov = (game ? 42 : 51) + portrait * 9;
    camera.aspect = aspect;
    camera.position.set(end.x, y, end.y);
    camera.lookAt(focus.x, eye + (game ? 0.8 : 1.28), focus.y);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    scene.fog.near = t.time;
    for (const o of fade) {
      const blocked =
        contains(o.poly, end) ||
        edges(o.poly).some(([a, b]) => cuts(t.p, end, a, b).some(f => eye + 0.6 + (y - eye - 0.6) * f < o.top + 0.25));
      o.mesh.visible = !blocked;
    }
    for (const e of t.foes) {
      let actor = figures.get(e);
      if (!present(t, e) || dist(e.p, t.p) > 57) {
        if (actor) actor.model.visible = actor.shadow.visible = false;
        continue;
      }
      if (!actor) {
        actor = dummy(solid, e);
        actor.size = actor.model.scale.x;
        actor.shadow = shadowOf(e.stats.r * 1.35);
        figures.set(e, actor);
        scene.add(actor.model);
      }
      const { model, boots, body, shadow } = actor;
      model.visible = shadow.visible = true;
      model.position.set(e.p.x, height(t.floor, e.p), e.p.y);
      model.rotation.y = e.face;
      model.scale.setScalar(actor.size * (1 - 0.95 * (e.arrive / arriving) ** 2)); // rises into the fight with its wave
      body.material = e.hit ? tint : solid;
      body.rotation.x = e.attack * 1.4 - e.wind * 0.32;
      boots[0].rotation.x = Math.sin(e.stride) * 0.48;
      boots[1].rotation.x = -boots[0].rotation.x;
      shadow.position.copy(model.position);
      shadow.position.y += 0.028;
    }
  }
  function dispose() {
    const resources = new Set();
    scene.traverse(m => {
      if (m.isMesh) {
        resources.add(m.geometry);
        resources.add(m.material);
        if (m.material.map) resources.add(m.material.map);
        if (m.skeleton) resources.add(m.skeleton);
      }
    });
    for (const r of resources) r.dispose?.();
    scene.clear();
  }
  return { scene, camera, lights, animate, arrange, dispose };
}

const v = new T.Vector3();
// Pins are drawn above the blockout like editor gizmos. Markers on
// another floor are intentionally visible when sightlines are blocked.
export function overlays(g, w, h, model, t) {
  const { camera, lights } = model;
  g.clearRect(0, 0, w, h);
  function screen(p, y) {
    v.set(p.x, y, p.y).project(camera);
    if (v.z <= -1 || v.z >= 1 || Math.abs(v.x) > 1.15 || Math.abs(v.y) > 1.18) return null;
    return { x: ((1 + v.x) * w) / 2, y: ((1 - v.y) * h) / 2 };
  }
  function ring(p, y, r, colour) {
    g.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = (i * Math.PI) / 24,
        q = screen({ x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r }, y);
      if (!q) return;
      g.lineTo(q.x, q.y);
    }
    g.fillStyle = colour + '34';
    g.fill();
    g.strokeStyle = colour;
    g.lineWidth = 1.75;
    g.stroke();
  }
  for (const p of lights) {
    const d = Math.hypot(p.x - camera.position.x, p.z - camera.position.z);
    if (d > 60) continue;
    const q = screen({ x: p.x, y: p.z }, p.y);
    if (!q) continue;
    const x = q.x,
      y = q.y,
      r = Math.min(120, h / (d + 2)) * (1 + 0.045 * Math.sin(t.time * 6 + p.x));
    const glow = g.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, '#fffbc4ef');
    glow.addColorStop(0.18, '#ffb54d7a');
    glow.addColorStop(1, '#ff823200');
    g.fillStyle = glow;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (const e of t.foes)
    if (present(t, e) && dist(t.p, e.p) < 35) {
      const y = height(t.floor, e.p);
      if (e.arrive) ring(e.p, y + 0.1, e.stats.r + e.arrive * 2.2, colours.trigger);
      if (e.wind && t.combat) ring(e.p, y + 0.1, e.reach, '#ff604b');
      const q = screen(e.p, y + (e.boss ? 3.9 : 2.9));
      if (!q) continue;
      const width = e.boss ? 56 : 34;
      g.fillStyle = '#180f13cf';
      g.fillRect(q.x - width / 2 - 2, q.y - 2, width + 4, 7);
      g.fillStyle = colours[e.marker.type];
      g.fillRect(q.x - width / 2, q.y, (width * e.hp) / e.stats.hp, 3);
    }
  g.font = '600 12px system-ui';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (const m of [...t.items, ...t.triggers.filter(w => w.step < 0).map(w => w.item)]) {
    if (dist(m, t.p) > 26 || t.visits.has(m.id)) continue;
    const q = screen(m, height(t.floor, m) + (m.type === 'exit' ? 2 : 1.7));
    if (!q) continue;
    const label = m.name.slice(0, 29),
      l = g.measureText(label).width + 20;
    g.fillStyle = '#10141ede';
    g.beginPath();
    g.roundRect(q.x - l / 2, q.y - 12, l, 24, 5);
    g.fill();
    g.fillStyle = colours[m.type];
    g.fillText(label, q.x, q.y);
  }
}
