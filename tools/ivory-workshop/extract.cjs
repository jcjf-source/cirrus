// Build the same meshes as Explore, before merging for the renderer.
// Chromium draws the original texture sheets. No game, account, save
// data, HTTP server or external resources are involved.
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');
const repo = path.resolve(__dirname, '../..');
const base = 'http://127.0.0.1:4571/';

async function capture() {
  const { T } = await import('/js/gfx.js');
  const { World } = await import('/js/world.js');
  const { skies } = await import('/js/realm_skies.js');
  const { sheet } = await import('/js/painted.js');
  const { stagesFor } = await import('/js/realm_stages.js');
  const { fetchProps } = await import('/js/realmprops.js');
  const { plan, GATE } = await import('/js/palace/route.js');
  const { build } = await import('/js/palace/build.js');
  const { paintedView } = await import('/js/lookout.js');
  const [ready, floor, cloth] = await Promise.all([
    fetchProps('ivory'),
    sheet('art/prop/floor-ivory.jpg', true),
    sheet('art/prop/runner-ivory.jpg', true),
  ]);
  if (!ready) throw Error('Missing the armour painting');

  const lay = plan(stagesFor('ivory'), 'causeway');
  const { P, B } = lay;
  const w = Object.assign(Object.create(World.prototype), {
    lay,
    solids: [],
    g: new T.Group(),
    pal: skies.ivory,
    aoP: [],
    aoC: [],
    lamps: [],
    halos: [],
    flames: [],
    anim: [],
    glow: new T.MeshBasicMaterial({ vertexColors: true }),
    fog: {},
    time: { value: 0 },
    push: { value: new T.Vector3() },
    rich: true,
  });
  w.setting = build(w, floor.image, cloth.image, { editable: true });
  const rooms = P.map(({ role, stop, stage, x, y, z, width, depth, index, enter, main, hull }) => ({
    role,
    stop,
    stage,
    x,
    y,
    z,
    width,
    depth,
    i: index,
    enter,
    main,
    rim: hull.map(({ nx, nz, d, lo }) => [nx * d + nz * lo, nz * d - nx * lo]),
  }));
  const paths = B.map(({ a, b, w, A, d, s0, s1, carpet, parts }, j) => ({ j, a, b, w, A, d, s0, s1, carpet, parts }));
  const camera = new T.PerspectiveCamera(42, 16 / 9, 0.1, 600);
  function pose() {
    return {
      p: camera.position.toArray(),
      q: camera.quaternion.toArray(),
      fov: camera.fov,
      shift: camera.view?.enabled ? camera.view.offsetY : 0,
    };
  }
  const stages = Array.from(lay.stages.values(), ({ name, slug, start, rooms, ring, view }) => {
    paintedView(camera, view.shot, 0, 0, 0);
    const arrival = pose();
    view.overlook().frame(camera);
    const overlook = pose();
    const details = view.details.map(({ id, label }) => {
      view.overlook(id).frame(camera);
      return { id, label, ...pose() };
    });
    return { name, slug, start, rooms, ring, arrival, overlook, details };
  });

  const entries = [],
    lamps = [],
    fires = [];
  let next = 0,
    l = 0,
    f = 0;
  function mark(zone) {
    for (; next < w.g.children.length; next++) {
      const m = w.g.children[next];
      if (m.material?.isShaderMaterial) continue; // sky and light shafts belong to the game
      entries.push({ zone, m });
    }
    for (; l < w.lamps.length; l++) lamps.push({ zone, light: w.lamps[l] });
    for (; f < w.flames.length; f++) fires.push({ zone, fire: w.flames[f] });
  }
  for (const [i, p] of P.entries()) {
    w.setting.island(p);
    mark('r' + i);
  }
  for (const [j, b] of B.entries()) {
    w.setting.bridge(b);
    mark('p' + j);
  }
  w.setting.horizon();
  mark('sky');
  console.log(entries.length, 'placements,', lamps.length, 'lamps,', fires.length, 'fires');

  // Retain the analogue balance motion and the endpoints of each moving
  // hinge. The game drives the doors directly by the player's position.
  const transform = m => [...m.position.toArray(), ...m.quaternion.toArray()];
  const hinges = new Map(),
    samples = new Map();
  const fps = 24,
    frames = stages.length * fps;
  w.setting.track({ x: 0, z: GATE - 33 });
  for (const { m } of entries) {
    if (/swinging grille/.test(m.name) || m.children.some(c => c.name.includes(' leaf'))) {
      const door = m.children[0] ?? m;
      const closed = door.rotation.y;
      w.setting.track({ x: door.position.x, z: door.position.z });
      hinges.set(door, [closed, door.rotation.y]);
      w.setting.track({ x: 0, z: GATE - 33 });
    }
    if (/ · (beam|left pan|right pan)$/.test(m.name)) samples.set(m.children[0], []);
  }
  if (hinges.size !== 5 || samples.size !== 6) throw Error('Check hinge and balance hierarchy');
  for (let frame = 0; frame < frames; frame++) {
    for (const update of w.anim) update(frame / fps, false);
    for (const [node, track] of samples) track.push(transform(node));
  }
  for (const update of w.anim) update(0, false);
  const geos = [],
    materials = [],
    textures = [],
    groups = [];
  const ts = new Map(),
    gs = new Map(),
    ms = new Map();
  function base64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(reader.error);
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.readAsDataURL(blob);
    });
  }
  async function texture(t) {
    if (!t) return null;
    if (ts.has(t)) return ts.get(t);
    const id = textures.length,
      im = t.image;
    ts.set(t, id);
    textures.push({ id, w: im.width, h: im.height, flip: t.flipY, repeat: t.repeat.toArray(), space: t.colorSpace });
    const canvas = document.createElement('canvas');
    canvas.width = im.width;
    canvas.height = im.height;
    const ctx = canvas.getContext('2d');
    if (im.data) {
      if (im.data.length !== 4 * im.width * im.height) throw Error('Unexpected texture format');
      ctx.putImageData(new ImageData(new Uint8ClampedArray(im.data), im.width, im.height), 0, 0);
    } else ctx.drawImage(im, 0, 0);
    const png = await new Promise(r => canvas.toBlob(r, 'image/png'));
    await window.writeSheet('tex/' + id + '.png', await base64(png));
    canvas.width = canvas.height = 1;
    return id;
  }
  async function material(m, name) {
    if (ms.has(m)) return ms.get(m);
    const id = materials.length;
    ms.set(m, id);
    const key = m.customProgramCacheKey?.() || '';
    materials.push({
      id,
      name,
      tint: m.color?.toArray(),
      rough: m.roughness,
      metal: m.metalness,
      emissive: m.emissive?.toArray(),
      strength: m.emissiveIntensity,
      vertex: m.vertexColors,
      transparent: m.transparent,
      opacity: m.opacity,
      alphaTest: m.alphaTest,
      basic: !!m.isMeshBasicMaterial,
      additive: m.blending === T.AdditiveBlending,
      shader: key.startsWith('ivory-') ? key.slice(6) : null,
      map: await texture(m.map),
      normal: await texture(m.normalMap),
      normalScale: m.normalScale?.toArray(),
    });
    return id;
  }
  async function geometry(g) {
    if (gs.has(g)) return gs.get(g);
    const id = geos.length,
      a = g.attributes,
      n = a.position.count;
    const { start, count } = g.drawRange;
    const ix = g.index
      ? Uint32Array.from(g.index.array.subarray(start, start + count))
      : Uint32Array.from({ length: n }, (_, i) => i);
    const channel = (v, s, fallback = 0) => {
      const d = new Float32Array(n * s);
      if (v)
        for (let i = 0; i < n; i++) {
          d[i * s] = v.getX(i);
          d[i * s + 1] = v.getY(i);
          if (s > 2) d[i * s + 2] = v.getZ(i);
        }
      else d.fill(fallback);
      if (!d.every(Number.isFinite)) throw Error('Nonfinite vertices ' + id);
      return d;
    };
    if (!n || !ix.length || ix.length % 3 || ix.some(i => i >= n)) throw Error('Invalid faces ' + id);
    const blob = new Blob([channel(a.position, 3), channel(a.normal, 3), channel(a.color, 3, 1), channel(a.uv, 2), ix]);
    gs.set(g, id);
    geos.push({ id, n, ic: ix.length });
    await window.writeSheet('mesh/' + id + '.bin', await base64(blob));
    return id;
  }
  async function info(m, parentName = '') {
    const name = m.name || parentName;
    const x = { name, pose: transform(m), scale: m.scale.toArray(), visible: m.visible, cast: m.castShadow };
    if (hinges.has(m)) x.hinge = hinges.get(m);
    if (samples.has(m)) x.track = samples.get(m);
    if (m.geometry) {
      if (!m.isMesh || m.isInstancedMesh) throw Error('Unexpected batch ' + name);
      x.geo = await geometry(m.geometry);
      x.mat = await material(m.material, name);
    }
    if (m.children.length) {
      x.children = [];
      for (const child of m.children) x.children.push(await info(child, name));
    }
    return x;
  }
  for (const { zone, m } of entries) groups.push({ zone, ...(await info(m)) });
  return { version: 1, fps, frames, stages, rooms, paths, materials, textures, geos, groups, lamps, fires };
}

async function extract(dir) {
  if (!dir) throw Error('Specify a working directory outside the game');
  const dest = path.resolve(dir);
  for (const name of ['tex', 'mesh']) fs.mkdirSync(path.join(dest, name), { recursive: true });
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME || undefined,
    args: ['--disable-accelerated-2d-canvas', '--disable-gpu-rasterization', '--disable-dev-shm-usage'],
  });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(480000);
    page.on('console', m => console.log(m.text().slice(0, 200)));
    await page.route('**/*', route => {
      const url = route.request().url(),
        file = new URL(url).pathname.slice(1);
      if (url === base)
        return route.fulfill({
          status: 200,
          contentType: 'text/html',
          body: '<!doctype html><title>Cirrus workshop</title>',
        });
      if (!url.startsWith(base) || !/^(art|js)\/[a-zA-Z0-9._ /-]+$/.test(file) || file.includes('..'))
        return route.abort();
      return route.fulfill({ path: path.join(repo, file) });
    });
    await page.exposeFunction('writeSheet', (file, bytes) => {
      if (!/^(mesh\/\d+\.bin|tex\/\d+\.png)$/.test(file)) throw Error('Invalid export');
      fs.writeFileSync(path.join(dest, file), Buffer.from(bytes, 'base64'));
    });
    await page.goto(base);
    const data = await page.evaluate(capture);
    fs.writeFileSync(path.join(dest, 'manifest.json'), JSON.stringify(data));
    console.log(
      data.geos.length,
      'meshes,',
      data.materials.length,
      'materials,',
      data.textures.length,
      'texture sheets'
    );
  } finally {
    await browser.close();
  }
}
extract(process.argv[2]).catch(e => {
  console.error(e.stack);
  process.exitCode = 1;
});
