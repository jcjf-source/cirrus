// Read a real depth-tested warning from a small render target. Checking
// coordinates alone misses lanes that clip through the floor on phones.
// Run warningPlaytest() after starting a throwaway /?dev Practice game.
import { T } from '../js/gfx.js';
import { Warnings } from '../js/fxkit.js';

export function warningPlaytest() {
  const g = window.cirrus?.game;
  if (!g?.dev || g.mode !== 'play' || g.leaving || g.testing) throw Error('Start a Practice game first.');
  const r = g.r, before = r.getRenderTarget();
  const size = 192, pixels = new Uint8Array(size * size * 4);
  const target = new T.WebGLRenderTarget(size, size);
  const scene = new T.Scene();
  scene.background = new T.Color(0);
  const floor = new T.Mesh(new T.PlaneGeometry(110, 110), new T.MeshBasicMaterial({ color: 0x111111 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(-24, 0, -16);
  scene.add(floor);
  const warnings = new Warnings(scene);
  const results = [];
  const p = new T.Vector3(), cam = new T.PerspectiveCamera(47, 1, 0.1, 220);
  const colour = new T.Color(0xf23230);
  try {
    r.setRenderTarget(target);
    // A lane wider than the arena, a thin aiming ray and two oblique cuts.
    for (const [width, len, yaw] of [[33, 66, 0], [1.24, 33, 0], [3.45, 66, 0.57], [4, 33, 1.51]]) {
      const x = Math.sin(yaw), z = Math.cos(yaw);
      for (const aspect of [0.46, 1, 1.8]) for (const pitch of [0.61, 0.9]) {
        cam.aspect = aspect;
        cam.updateProjectionMatrix();
        cam.position.set(-24, 19 * Math.sin(pitch), -16 + 19 * Math.cos(pitch));
        cam.lookAt(-24, 0, -16);
        warnings.i = 0;
        warnings.add(true, -24 - len / 2 * x, -16 - len / 2 * z, yaw, 0.06, width, len, 4, 0.61, colour, 1, 1);
        warnings.end();
        r.render(scene, cam);
        r.readRenderTargetPixels(target, 0, 0, size, size, pixels);
        let red = 0, sampled = 0;
        for (let j = -12; j <= 12; j++) {
          p.set(-24 + x * j * 0.5, 0.06, -16 + z * j * 0.5).project(cam);
          if (Math.max(Math.abs(p.x), Math.abs(p.y)) > 0.88) continue;
          const i = 4 * (Math.floor((1 + p.y) * size / 2) * size + Math.floor((1 + p.x) * size / 2));
          sampled++;
          if (pixels[i] > pixels[i + 2] * 1.4 && pixels[i] > 8) red++;
        }
        if (!sampled || red < 0.94 * sampled) {
          throw Error('Lane ' + [width, len, yaw, pitch, aspect].join('/') + ' visible at ' + red + '/' + sampled);
        }
        results.push({ width, len, yaw, pitch, aspect, sampled, red });
      }
    }
    return results;
  } finally {
    r.setRenderTarget(before);
    warnings.g.dispose();
    warnings.m.material.dispose();
    floor.geometry.dispose();
    floor.material.dispose();
    target.dispose();
  }
}
