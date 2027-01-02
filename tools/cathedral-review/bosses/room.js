// Recreate the signed-off cameras from the same metres and room geometry
// used by Explore. No saved character, campaign or boss AI is loaded here.
import * as T from '../../../js/three.js';
import * as fleet from '../../../js/halls/sea/survey.js';
import { studio, build, scaleFigure } from '../scene.js';
import { tide } from '../tide.js';
import { placements, cameraPose } from './placement.js';
import { overhead, still } from './print.js';

const rad = Math.PI / 180;
const gunmetal = 0x263440;

function lights(scene) {
  const rim = new T.DirectionalLight(0xffdea6, 1.25);
  rim.position.set(21, 29, -44);
  const fill = new T.DirectionalLight(0xe3faff, .36);
  fill.position.set(10, 40, 25);
  scene.add(rim, fill);
}

function dispose(figure) {
  figure.traverse(obj => {
    obj.geometry?.dispose();
    obj.material?.dispose();
  });
}

export function review(canvas) {
  const player = scaleFigure(gunmetal);
  const plans = new Map(), photos = new Map();
  let stage, figure, model, centre, boss, view;
  try {
    if (canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true })) {
      stage = studio(canvas, gunmetal);
      lights(stage.world);
    }
  } catch (err) {
    console.warn('The 3D view is unavailable', err);
  }

  function load(id) {
    if (id === boss) return;
    if (stage && figure) stage.world.remove(figure);
    if (figure) dispose(figure);
    model?.dispose();
    const p = placements[id];
    boss = id;
    model = build(p.level.doc, true, fleet, stage && tide);
    const room = model.lay.P[p.index];
    centre = new T.Vector3(room.x, room.y, room.z);
    figure = p.make(T);
    figure.position.add(centre);
    figure.traverse(obj => {
      if (obj.isMesh) obj.castShadow = obj.receiveShadow = true;
    });
    player.position.copy(centre).add(new T.Vector3(...p.player));
    if (stage) {
      stage.change(model);
      stage.world.add(figure);
    }
  }

  function place(id, angle, visible) {
    load(id);
    if (stage && figure.visible !== visible) stage.renderer.shadowMap.needsUpdate = true;
    figure.visible = visible;
    const [az, el, look, radius, fov] = cameraPose(placements[id], angle);
    view = {
      target: centre.clone().add(new T.Vector3(...look)),
      yaw: az * rad, pitch: el * rad, radius, fov, marker: player.position,
      floor: centre.y, cut: false, grid: false, water: true, surrounds: true,
    };
  }

  function render() {
    if (stage) {
      // Account for the renderer's pixel ratio cap so all four fixed angles
      // match between desktop and phone. Orbit keeps the live canvas size.
      const density = Math.min(window.devicePixelRatio || 1, 1.8);
      stage.resize(1680 / density, 945 / density);
      stage.draw(view);
      return canvas.toDataURL('image/jpeg', .94);
    }
    const {target, yaw, pitch, radius, fov} = view;
    const camera = new T.PerspectiveCamera(fov, 16 / 9, .12, 1600);
    const d = Math.cos(pitch) * radius;
    camera.position.set(d * Math.sin(yaw), radius * Math.sin(pitch), d * Math.cos(yaw)).add(target);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    player.rotation.y = yaw;
    return still(model, figure, player, camera);
  }

  function redraw() {
    if (stage && view) stage.draw(view);
  }
  function resize() {
    if (!stage) return;
    const box = canvas.parentElement;
    stage.resize(Math.min(1250, box.clientWidth), Math.min(703, box.clientHeight));
    redraw();
  }
  return {
    get interactive() { return !!stage; },
    get view() { return view; },
    resize, redraw,
    plan(id) {
      if (!plans.has(id)) {
        load(id);
        plans.set(id, overhead(model));
      }
      return plans.get(id);
    },
    picture(id, angle, visible) {
      const key = [id, angle, visible].join('/');
      if (!photos.has(key)) {
        place(id, angle, visible);
        photos.set(key, render());
      }
      return photos.get(key);
    },
    orbit(id, visible, keepAngle) {
      const previous = id === boss && keepAngle && view;
      place(id, 'orbit', visible);
      if (previous) view = previous;
      resize();
    },
    loseContext() {
      stage = null;
    },
  };
}
