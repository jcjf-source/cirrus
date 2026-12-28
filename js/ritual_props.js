// Interactive copies of the machinery on the rim. Their moving parts
// belong to this visit. The painted meshes and textures stay shared.
import { T } from './gfx.js';
import { prop, propHere } from './realmprops.js';
import { sheet } from './painted.js';
import { groundBand } from './orchard_props.js';
import { plate } from './site_pieces.js';
import { flames } from './firelight.js';
import { swingAngle } from './night_rules.js';

export const GOLD = 0xffc655, EMBER = 0xff7934, SKY = 0x88dbff;
const { sin, cos, PI } = Math;

function install(g, o, mesh, display) {
  const fx = g.fx.add(mesh, Infinity, display);
  o.pieces.push(fx);
  return fx;
}

// Even without the optional realm download, each playable spot has
// its full footprint and a lit rim. Nothing here obstructs a dodge.
function machine(name, scale) {
  const body = propHere(name) ? prop(name) : plate();
  if (propHere(name)) body.scale.setScalar(scale);
  return body;
}

function mount(q, name, scale) {
  const group = new T.Group(), body = machine(name, scale);
  const band = groundBand(q.radius, q.radius - 0.135, GOLD);
  const pool = groundBand(q.radius - 0.16, 0.03, GOLD, 0.14);
  group.add(body, band, pool);
  group.position.set(q.x, 0, q.z);
  function light(c, glow) {
    band.material.color.setHex(c);
    band.material.opacity = glow;
    pool.material.color.setHex(c);
    pool.material.opacity = 0.19 * glow ** 2;
  }
  return { group, body, light };
}

export function bell(g, o, q) {
  const { group, body, light } = mount(q, 'stairBell', 0.59);
  const cup = body.getObjectByName('bell');
  q.fx = install(g, o, group, () => {
    const ringing = q.ringing || 0;
    if (cup) cup.rotation.x = 0.51 * sin((1.4 - ringing) * 12) * (ringing / 1.4);
    if (q.done || q.rest) light(SKY, 0.32 + 0.38 * ringing);
    else light(GOLD, 0.83 + 0.16 * sin(g.time * 4));
  });
}

function flame(g, o, size, get) {
  // The fire shader works in world space. Move its wick independently
  // of the static lights in the scene and keep it above a leaping hero.
  const time = { value: g.time }, mesh = flames([[0, 0, 0, size]], time);
  const at = mesh.geometry.getAttribute('at');
  install(g, o, mesh, () => {
    const q = get();
    mesh.visible = !!q;
    if (!q) return;
    time.value = g.time;
    at.setXYZ(0, q.x, q.y, q.z);
    at.needsUpdate = true;
  });
}
export function lamp(g, o, q, source) {
  const { group, light } = mount(q, source ? 'lampLantern' : 'lampCradle', source ? 2.1 : 1.68);
  const wick = { x: q.x, z: q.z, y: source ? 0.68 : 1.04 };
  const lit = () => source ? !q.rest : q.done || q.ringing;
  flame(g, o, source ? 0.82 : 1.08, () => lit() && wick);
  q.fx = install(g, o, group, () => {
    const ready = source ? !o.carry : o.carry;
    light(lit() ? EMBER : GOLD, q.rest || q.done ? 0.38 : ready ? 0.88 + 0.12 * cos(g.time * 5) : 0.48);
  });
}
export function carried(g, o) {
  const wick = {};
  flame(g, o, 0.75, () => {
    if (!o.carry || g.p.dead) return;
    wick.x = g.p.x;
    wick.z = g.p.z;
    wick.y = 2.72 + (g.p.y || 0) + sin(g.time * 6) * 0.12;
    return wick;
  });
}

const PLAY = 'art/prop/shadow-play.webp';
export const loadPlay = () => sheet(PLAY).catch(() => {}); // The puzzle works with bare silk.

// The three images share one sheet. A strike can light them in any
// order. Use the encounter clock so pausing also pauses the reveal.
function silhouette(map, i, width) {
  const geometry = new T.PlaneGeometry(width, width * 480 / 256);
  const uv = geometry.attributes.uv;
  for (let j = 0; j < uv.count; j++) uv.setXY(j, (uv.getX(j) + i) / 3, 1 - uv.getY(j));
  const image = new T.Mesh(geometry, new T.MeshBasicMaterial({
    map, transparent: true, depthWrite: false, opacity: 0,
  }));
  image.position.set(width * (i - 1), 2, 0);
  return image;
}

export function screen(g, o, q) {
  const group = new T.Group(), m = machine('lampScreen', 1.2);
  group.position.set(q.x, 0, q.z);
  m.position.set(0.056, 0, -0.15);
  group.add(m);
  if (!propHere('lampScreen')) {
    const cloth = new T.Mesh(new T.PlaneGeometry(q.width, 2.4), new T.MeshBasicMaterial({ color: 0xecdeb9 }));
    cloth.position.set(0, 2, -0.05);
    group.add(cloth);
  }
  const map = sheet.now(PLAY);
  const figures = map ? [0, 1, 2].map(i => silhouette(map, i, q.width / 3)) : [];
  for (const image of figures) group.add(image);
  install(g, o, group, () => {
    for (const [i, image] of figures.entries()) {
      const lens = o.plots?.[i];
      image.visible = !!lens?.done;
      if (image.visible) image.material.opacity = Math.min(1, (g.time - lens.litAt) / 0.35);
    }
  });
}

// Keep the edge of the light soft as the camera turns. Dim the far
// end in open air so an unaligned projector cannot paint a false spot.
function lightShaft() {
  return new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    uniforms: { light: { value: new T.Color() }, a: { value: 0 } },
    vertexShader: `varying float facing;
      varying float distanceAlong;
      void main() {
        vec4 p = modelViewMatrix * vec4(position, 1.);
        facing = dot(normalize(normalMatrix * normal), normalize(-p.xyz));
        distanceAlong = position.z;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `varying float facing;
      varying float distanceAlong;
      uniform vec3 light;
      uniform float a;
      void main() {
        float k = smoothstep(0., .86, facing);
        float f = (1. - smoothstep(.72, 1., distanceAlong)) * (1. - .55 * distanceAlong);
        gl_FragColor = vec4(light, a * k * f);
        #include <colorspace_fragment>
      }`,
  });
}
export function projector(g, o, q) {
  const { group, light, body } = mount(q, 'lampProjector', 1);
  const rays = new T.Group();
  // Lens at y=1.38, z=0.47. Widen the light along the optical axis.
  const cone = new T.Mesh(new T.CylinderGeometry(0.73, 0.19, 1, 24, 1, true)
    .rotateX(PI / 2).translate(0, 0, 0.5), lightShaft());
  cone.position.set(0, 1.38, 0.47);
  const tip = new T.Mesh(new T.RingGeometry(0.38, 0.46, 30),
    new T.MeshBasicMaterial({ transparent: true, opacity: 0.85, depthWrite: false }));
  group.add(rays, tip);
  rays.add(cone);
  q.fx = install(g, o, group, () => {
    const a = q.aim;
    const c = q.done ? SKY : a.aligned ? GOLD : 0xb395af;
    body.rotation.y = rays.rotation.y = a.yaw;
    cone.scale.z = Math.max(a.length - 0.47, 0.1);
    tip.position.set(a.x - q.x, 1.38, a.z - q.z + 0.01);
    cone.material.uniforms.light.value.setHex(c);
    tip.material.color.setHex(c);
    tip.visible = a.aligned && !q.done;
    cone.material.uniforms.a.value = q.done ? 0.6 : a.aligned ? 1.45 : 0.62;
    light(c, q.done ? 0.5 : a.aligned && !q.rest ? 1 : 0.44);
  });
}

export function consoleKey(g, o, q) {
  const { group, light, body } = mount(q, 'stairKeys', 0.91);
  const key = body.getObjectByName('key');
  q.fx = install(g, o, group, () => {
    const active = q.ringing > 0;
    if (key) key.rotation.x = active ? 0.13 : 0;
    light(q.error ? 0xff876b : active ? GOLD : SKY, active ? 1 : 0.52);
  });
}

export function spindle(g, o, q) {
  const m = machine('lampSpindle', 0.85), spool = m.getObjectByName('spool');
  m.position.set(q.x, 0, q.z);
  m.rotation.y = q.yaw;
  install(g, o, m, () => {
    if (spool) spool.rotation.x = -g.time * 0.4 - (q.run || 0);
  });
}

export function weight(g, lane, dur) {
  if (!propHere('stairPendulum')) return;
  const m = prop('stairPendulum'), arm = m.getObjectByName('arm');
  m.scale.setScalar(1.68);
  m.position.set(lane.x + sin(lane.yaw) * lane.len / 2, 6.35, lane.z + cos(lane.yaw) * lane.len / 2);
  m.rotation.y = lane.yaw - PI / 2;
  return g.fx.add(m, dur, u => {
    m.position.y = 6.35 + 3.3 * Math.max(0, 1 - u * 5) ** 2;
    if (arm) arm.rotation.z = swingAngle(u);
  });
}
