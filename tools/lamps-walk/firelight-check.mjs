// Exercise both shader variants without having to draw a whole hall.
import assert from 'node:assert/strict';

export async function checkFirelight(page, root) {
  const url = new URL('check-lights', root).href;
  await page.route(url, r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><link rel="icon" href="data:,">' }));
  await page.goto(url);
  const samples = await page.evaluate(async () => {
    const { T } = await import('/js/gfx.js');
    const { hero, hole } = await import('/js/props.js');
    const { flames, wicks } = await import('/js/firelight.js');
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(45, 1, .2, 60);
    camera.position.set(0, 1.4, 7);
    const renderer = new T.WebGLRenderer({ alpha: true });
    const size = 192, target = new T.WebGLRenderTarget(size, size);
    const pixels = new Uint8Array(size * size * 4);
    renderer.setRenderTarget(target);
    function litPixels(mesh) {
      scene.add(mesh);
      renderer.render(scene, camera);
      renderer.readRenderTargetPixels(target, 0, 0, size, size, pixels);
      scene.remove(mesh);
      let n = 0;
      for (let i = 0; i < pixels.length; i += 4) if (pixels[i] || pixels[i + 1] || pixels[i + 2]) n++;
      return n;
    }
    const samples = {};
    for (const [name, build] of Object.entries({ flames, wicks })) {
      const lamps = [[0, 1.35, 2, 1.2]], time = { value: .55 };
      const ordinary = build(lamps, time), painted = build(lamps, time, true);
      hero.value.set(0, 0, 0);
      hole.value.set(1.7, 1, 0);
      const full = litPixels(ordinary), hidden = litPixels(painted);
      hole.value.y = .6;
      const partial = litPixels(painted);
      hole.value.y = 1;
      hero.value.x = 14;
      const clear = litPixels(painted);
      hero.value.x = 0;
      hole.value.z = 2; // the walker's floor is now higher than the light
      const raised = litPixels(painted);
      samples[name] = { full, hidden, partial, clear, raised };
      for (const m of [ordinary, painted]) { m.material.dispose(); m.geometry.dispose(); }
    }
    renderer.setRenderTarget(null);
    target.dispose();
    renderer.dispose();
    return samples;
  });
  for (const [name, s] of Object.entries(samples)) {
    assert.ok(s.full > s.partial && s.partial > 0, name + ' should shrink behind a fading prop');
    assert.equal(s.hidden, 0, name);
    assert.equal(s.clear, s.full, name);
    assert.equal(s.raised, s.full, name);
    console.log(name, s);
  }
}
