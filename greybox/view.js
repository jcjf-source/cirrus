// Walk round the grey levels, on a phone or at a desk. Open greybox.html from a local server. Paintings are read from greybox/art/,
// which stays out of GitHub like all concept art. Without them the Painting button is not shown.
import * as T from '../js/three.js';
import { decode } from '../js/editor/storage.js';
import { height, move, spawn, surface } from '../js/editor/floor.js';
import { atEdge, contains, cuts } from '../js/editor/geometry.js';
import { meshes, stage } from './kit.js';
import snuffer from './snuffer.js';
import vigil from './vigil.js';
import spindle from './spindle.js';
import processional from './processional.js';
import breath from './first-breath.js';
import rehearsal from './rehearsal.js';
import book from './open-book.js';
import loft from './choir-loft.js';
import walk from './bell-walk.js';
import pendulum from './pendulum.js';
import belfry from './belfry.js';
import refrain from './final-refrain.js';
import citadel from './choir-citadel.js';
import warrant from './choir-warrant.js';
import keysilent from './silent-keys.js';
import veil from './choir-veil.js';

const levels = [breath, rehearsal, book, loft, walk, pendulum, belfry, refrain, citadel, warrant, keysilent, veil, vigil, spindle, processional, snuffer], realmOf = (l) => l.realm ?? 'The Thousand Lamps', $ = (id) => document.getElementById(id), { sin, cos, min, max, hypot, PI } = Math;
const clamp = (v, a, b) => min(b, max(a, v)), night = 0x2a3446;
const canvas = $('world'), scene = new T.Scene(), camera = new T.PerspectiveCamera(42, 1, 0.3, 1600);
scene.background = new T.Color(night);
let renderer;
try { renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { $('wait').textContent = 'This browser can’t show 3D here. Try opening the page in Chrome.'; throw Error('no WebGL'); }

// haze and a floor of cloud, so that what is far away looks far away
const haze = new T.Fog(0x2a3446, 90, 520); scene.fog = haze;
{ const sea = new T.Mesh(new T.CircleGeometry(1400, 48).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: 0x2a3446 })); sea.position.y = -36; scene.add(sea); }

// the hero, 1.8 m
const hero = new T.Group(), skin = (c) => new T.MeshBasicMaterial({ color: c });
{ const at = (g, y, c, z = 0) => { const m = new T.Mesh(g, skin(c)); m.position.set(0, y, z); hero.add(m); }; at(new T.CylinderGeometry(0.3, 0.22, 1.35, 10), 0.7, 0x2f8f86); at(new T.SphereGeometry(0.2, 12, 10), 1.6, 0x8fe0d4); at(new T.BoxGeometry(0.14, 0.14, 0.5), 1.15, 0xd9fff8, -0.35); const s = new T.Mesh(new T.CircleGeometry(0.62, 24).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.4 })); s.position.y = 0.06; hero.add(s); }
// what still hides the hero lets a pale shape of them through
for (const m of [...hero.children].slice(0, 2)) { const g = new T.Mesh(m.geometry, new T.MeshBasicMaterial({ color: 0x8fe0d4, transparent: true, opacity: 0.4, depthFunc: T.GreaterDepth, depthWrite: false })); g.position.copy(m.position); g.renderOrder = 9; hero.add(g); }
scene.add(hero);

let now, built, shown, p = { x: 0, y: 0 }, face = 0, mode = 'game', view = null, yaw = 0, pitch = 0.7, away = 24, map = { x: 0, y: 0, d: 400 }, pad = { x: 0, y: 0 };
const keys = new Set(), cache = new Map();
const cams = { game: ['Game view', 0.7, 24], low: ['Low view', 0.2, 9] };

async function open(level, keep) {
  $('wait').hidden = false; $('wait').textContent = 'Loading the level…';
  if (!cache.has(level.slug)) { const r = await fetch(level.plan); if (!r.ok) throw Error('The plan did not load'); const doc = decode(await r.json()), b = stage(doc, level); cache.set(level.slug, { doc, b, m: meshes(b) }); }
  if (shown) scene.remove(shown.group);
  now = level; const { b, m } = cache.get(level.slug); built = b; shown = m; scene.add(m.group);
  $('realm').value = realmOf(level); $('level').replaceChildren(...levels.filter((l) => realmOf(l) === realmOf(level)).map((l) => new Option(l.title, l.slug))); $('level').value = level.slug;
  $('room').innerHTML = ''; for (const r of b.floor.rooms) $('room').add(new Option(r.item.name, r.item.id));
  $('views').innerHTML = ''; level.views.forEach((v, i) => { const q = document.createElement('button'); q.textContent = v.name; q.onclick = () => look(i); $('views').append(q); });
  const B = b.floor.bounds; map = { x: B.x, y: B.y, d: 0 }; go(b.plan.items.find((i) => i.type === 'start')); if (view && !keep) look(0);
  try { history.replaceState(null, '', '#' + level.slug); } catch { /* some frames refuse it */ } $('wait').hidden = true;
}
function go(at) { p = spawn(built.floor, at) ?? { x: at.x, y: at.y }; yaw = 0; }
function setMode(m) { mode = m; $('map').setAttribute('aria-pressed', m === 'map'); if (m !== 'map') { $('cam').textContent = cams[m][0]; [, pitch, away] = cams[m]; } if (m === 'map') { yaw = 0; pitch = 1.05; map.d = 0; } }
// Stand where a painter stood
function look(i) { view = now.views[i]; $('art').hidden = false; $('painting').src = `greybox/art/${view.art}.jpg`; $('painting').alt = `The painting: ${view.name}`; [...$('views').children].forEach((q, n) => q.setAttribute('aria-pressed', n === i)); $('paint').setAttribute('aria-pressed', true); p = { x: view.stand[0], y: view.stand[1] }; if (mode === 'map') setMode('game'); }
function leave() { if (!view) return; view = null; $('art').hidden = true; $('paint').setAttribute('aria-pressed', false); }

function notes() {
  const { doc, b } = cache.get(now.slug), add = (tag, text, to) => { const e = document.createElement(tag); if (text) e.textContent = text; to.append(e); return e; }, sheet = $('sheet'); sheet.innerHTML = ''; const box = add('div', '', sheet);
  const x = add('button', 'Close', box); x.id = 'close'; x.onclick = () => (sheet.hidden = true);
  add('h1', now.title, box); add('p', 'Drag to look round, use the thumb stick to walk, and pinch to zoom. The pale ring in a room is the clear floor its fight needs. On the map, tap a room to go there.', box);
  add('h2', 'Rooms I made smaller', box); const t = add('table', '', box), head = add('tr', '', t); for (const h of ['Room', 'Plan (m)', 'Now (m)', 'Floor']) add('th', h, head);
  for (const r of b.plan.items.filter((i) => i.type === 'room')) { const o = doc.items.find((i) => i.id === r.id); if (o.w === r.w && o.h === r.h) continue; const tr = add('tr', '', t); for (const v of [r.name, `${o.w} × ${o.h}`, `${r.w} × ${r.h}`, `−${Math.round((1 - (r.w * r.h) / (o.w * o.h)) * 100)}%`]) add('td', v, tr); }
  add('h2', 'Where the plan and the paintings disagree', box); for (const [h, q] of now.notes.differ) { add('h3', h, box); add('p', q, box); }
  add('h2', 'What I added or moved', box); const ul = add('ul', '', box); for (const q of now.notes.changed) add('li', q, ul);
  sheet.hidden = false; sheet.scrollTop = 0;
}

$('level').onchange = () => start(levels.find((l) => l.slug === $('level').value));
for (const r of new Set(levels.map(realmOf))) $('realm').add(new Option(r));
$('realm').onchange = () => start(levels.find((l) => realmOf(l) === $('realm').value));
const start = (l) => open(l).catch((e) => { $('wait').hidden = false; $('wait').textContent = 'The level did not load. ' + e.message; });
$('room').onchange = () => { leave(); if (mode === 'map') setMode('game'); go(built.floor.shapes.get($('room').value).center); };
$('cam').onclick = () => { leave(); setMode(mode === 'game' ? 'low' : 'game'); yaw = 0; };
$('map').onclick = () => { leave(); setMode(mode === 'map' ? 'game' : 'map'); yaw = 0; };
$('paint').onclick = () => (view ? leave() : look(0)); $('notes').onclick = notes;
{ const probe = new Image(); probe.onerror = () => ($('paint').hidden = true); probe.src = `greybox/art/${levels[0].views[0].art}.jpg`; }
addEventListener('hashchange', () => { const l = levels.find((q) => '#' + q.slug === location.hash); if (l && l !== now) start(l); });

const joy = $('joy'), thumb = joy.firstElementChild; let held = null;
const push = (e) => { const b = joy.getBoundingClientRect(), r = b.width * 0.36, x = (e.clientX - b.left - b.width / 2) / r, y = (e.clientY - b.top - b.height / 2) / r, l = max(1, hypot(x, y)); pad = { x: x / l, y: y / l }; thumb.style.transform = `translate(${pad.x * r}px,${pad.y * r}px)`; };
joy.onpointerdown = (e) => { held = e.pointerId; joy.setPointerCapture(held); leave(); if (mode === 'map') setMode('game'); push(e); }; joy.onpointermove = (e) => e.pointerId === held && push(e);
joy.onlostpointercapture = () => { held = null; pad = { x: 0, y: 0 }; thumb.style.transform = ''; };
addEventListener('keydown', (e) => { if (e.target.tagName === 'SELECT' || e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === 'Escape') $('sheet').hidden = true; if (/^(Key[WASD]|Arrow|Shift)/.test(e.code)) { keys.add(e.code); if (!/Shift/.test(e.code)) { leave(); if (mode === 'map') setMode('game'); } if (/Arrow/.test(e.code)) e.preventDefault(); } });
addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', () => keys.clear());

const touches = new Map(), ray = new T.Raycaster();
canvas.onpointerdown = (e) => { canvas.setPointerCapture(e.pointerId); touches.set(e.pointerId, { x: e.clientX, y: e.clientY, moved: 0 }); };
canvas.onpointermove = (e) => {
  const a = touches.get(e.pointerId); if (!a) return; const dx = e.clientX - a.x, dy = e.clientY - a.y, other = [...touches.values()].find((t) => t !== a);
  if (other) { const k = hypot(a.x - other.x, a.y - other.y) / max(10, hypot(e.clientX - other.x, e.clientY - other.y)); other.moved = 99; zoom(k); if (mode === 'map') slide(dx / 2, dy / 2); }
  else if (a.moved + hypot(dx, dy) > 6) { if (view) leave(); if (mode === 'map' && !e.shiftKey) slide(dx, dy); else { yaw -= dx * 0.006; pitch = clamp(pitch + dy * 0.005, 0.02, 1.45); } }
  a.moved += hypot(dx, dy); a.x = e.clientX; a.y = e.clientY;
};
canvas.onpointerup = (e) => { const a = touches.get(e.pointerId); if (mode !== 'map' || !a || a.moved > 8) return; const b = canvas.getBoundingClientRect(); ray.setFromCamera(new T.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), camera); const o = ray.ray.origin, d = ray.ray.direction, hits = built.floor.rooms.map((r) => { const t = (r.item.level - o.y) / d.y, q = { x: o.x + d.x * t, y: o.z + d.z * t }; return [hypot(q.x - r.center.x, q.y - r.center.y), r, q]; }).sort((x, y) => x[0] - y[0]), near = hits[0], q = near[2], on = surface(built.floor, q); setMode('game'); go(on ? q : near[1].center); };
canvas.onlostpointercapture = (e) => touches.delete(e.pointerId);
const zoom = (k) => { if (mode === 'map') map.d = clamp(map.d * k, 60, 900); else away = clamp(away * k, 4, 60); }, slide = (dx, dy) => { const k = (map.d * 0.9) / canvas.clientHeight; map.x -= dx * k; map.y -= dy * k; };
canvas.addEventListener('wheel', (e) => { e.preventDefault(); leave(); zoom(Math.exp(e.deltaY * 0.001)); }, { passive: false });

let W = 0, Hh = 0, last = 0;
function frame(t) {
  requestAnimationFrame(frame); const dt = min(0.05, (t - last) / 1000 || 0); last = t; if (!built) return;
  if (canvas.clientWidth !== W || canvas.clientHeight !== Hh) { W = canvas.clientWidth; Hh = canvas.clientHeight; renderer.setPixelRatio(min(devicePixelRatio, 2)); renderer.setSize(W, Hh, false); camera.aspect = W / max(1, Hh); }
  const on = (...k) => k.some((q) => keys.has(q)), x = on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft') + pad.x, y = on('KeyS', 'ArrowDown') - on('KeyW', 'ArrowUp') + pad.y, l = hypot(x, y);
  if (l > 0.08) { const k = (min(1, l) / l) * (on('ShiftLeft', 'ShiftRight') ? 16 : 8.5) * dt, d = { x: (x * cos(yaw) + y * sin(yaw)) * k, y: (y * cos(yaw) - x * sin(yaw)) * k }; p = move(built.floor, p, d); face = Math.atan2(-d.x, -d.y); }
  const c = surface(built.floor, p), g = height(built.floor, p); hero.position.set(p.x, hero.position.y + (g - hero.position.y) * (Math.abs(g - hero.position.y) > 2 ? 1 : min(1, dt * 14)), p.y); hero.rotation.y = face;
  const tall = clamp(1.2 - camera.aspect, 0, 0.7), h = hero.position.y; let eye;
  if (view) { camera.fov = camera.aspect >= 1.6 ? 58 : clamp((2 * Math.atan(Math.tan((58 * PI) / 360) * (1.7 / camera.aspect)) * 180) / PI, 58, 96); camera.position.set(...view.at); camera.lookAt(...view.look); }
  else if (mode === 'map') { if (!map.d) { const B = built.floor.bounds; camera.fov = 40; map.d = 1.2 * max(B.h * 0.95, B.w / camera.aspect) / (2 * Math.tan(PI / 9)); map.x = B.x; map.y = B.y; } camera.fov = 40; camera.position.set(map.x, sin(pitch) * map.d, map.y + cos(pitch) * map.d); camera.lookAt(map.x, 0, map.y); }
  else { const d = away * (1 + tall * 0.55); eye = { x: p.x + sin(yaw) * cos(pitch) * d, y: p.y + cos(yaw) * cos(pitch) * d }; const Y = h + 1.2 + sin(pitch) * d; camera.fov = (mode === 'low' ? 55 : 42) + tall * 14; camera.position.set(eye.x, Y, eye.y); camera.lookAt(p.x, h + 1.4, p.y); }
  scene.fog = mode === 'map' && !view ? null : haze; camera.near = mode === 'map' && !view ? map.d * 0.25 : 0.4; joy.hidden = !!view || mode === 'map'; $('keys').classList.toggle('row', joy.hidden); camera.updateProjectionMatrix();
  // whatever stands between the camera and the hero steps aside
  for (const o of shown.fade) { let away_ = false; if (eye && hypot(o.x - p.x, o.y - p.y) < o.r + 70) { const a = h + 1, b = camera.position.y, side = { x: cos(yaw) * 0.8, y: -sin(yaw) * 0.8 }, hit = [-1, 0, 1].flatMap((k) => { const s0 = { x: p.x + side.x * k, y: p.y + side.y * k }; return o.sides.flatMap(([s, e]) => cuts(s0, eye, s, e)); }); if (contains(o.poly, eye)) hit.push(1); if (hit.length) { const y0 = a + (b - a) * min(...hit), y1 = a + (b - a) * max(...hit); away_ = y0 < o.top + 0.5 && y1 > o.low - 0.5; }
    // or fills the picture from close by
    if (mode === 'game' && (c?.item.id !== 'counting-house' || !/^(roof|hall wall|cabinet)$/.test(o.what)) && (o.reach ? o.poly.some((q) => hypot(q.x - eye.x, q.y - eye.y) < 11) : atEdge(o.poly, eye).d < 9) && o.top > h + 3) away_ = true; } if (mode === 'map' && !view && o.what === 'roof') away_ = true; o.mesh.visible = !away_; }
  if (c && document.activeElement !== $('room') && c.item.type === 'room') $('room').value = c.item.id;
  $('info').textContent = view ? '' : mode === 'map' ? 'Drag to move, pinch to zoom, tap a room to go there' : c ? `${c.item.name || 'On the way'}, ${g >= 0 ? '+' : '−'}${Math.abs(g).toFixed(1)} m` : '';
  renderer.render(scene, camera); canvas.dataset.ready = now.slug;
}
requestAnimationFrame(frame);
window.greybox = { go: (id) => go(built.floor.shapes.get(id).center), put: (x, y) => { p = { x, y }; }, mode: setMode, look, leave };
start(levels.find((l) => '#' + l.slug === location.hash) ?? levels[0]);
