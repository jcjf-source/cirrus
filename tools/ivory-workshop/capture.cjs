// Export the game's own Explore cameras from an isolated Chromium context.
// The store is temporary. The request handler can only serve project assets.
const assert = require('node:assert/strict');
const { parseArgs } = require('node:util');
const fs = require('node:fs');
const path = require('node:path');
const { launch } = require('./browser.cjs');

const root = path.resolve(__dirname, '../..');
const base = 'http://127.0.0.1:4571/';

function frames(stage, set) {
  const { slug, start, rooms, view } = stage;
  const items = [];
  if (set === 'arrivals' || set === 'portraits')
    items.push({ name: set === 'portraits' ? 'phone' : 'arrival' });
  if (set === 'arrivals') items.push({ name: 'overlook', outside: true });
  if (set === 'details') for (const { id } of view.details) items.push({ name: id, detail: id });
  if (set === 'portraits') {
    const close = ['mantles', 'visors', 'nick', 'swords', 'gap', 'clasp'];
    for (const { id } of view.details)
      if (close.includes(id)) items.push({ name: 'phone-' + id, detail: id });
  }
  if (set === 'landings') {
    for (const index of rooms) if (index !== start) items.push({ name: 'stop-' + (index + 1), index });
    if (slug === 'audience-court') {
      items.push({ name: 'half', z: 94 }, { name: 'open', z: 101.5 });
    }
  }
  return items.map(item => ({ slug, index: start, ...item }));
}

function photograph({ index, slug, outside, detail, z }) {
  const { game, ui } = window.cirrus;
  window.__hold = true;
  // The Map is the same route the player takes to restore a fixed bearing.
  ui.walk.open('map');
  document.querySelector('button[data-step="' + index + '"]').click();
  if (game.paused || game.s.hall !== slug) throw Error('Missed the landing');
  if (outside) document.querySelector('#walk-overlook').click();
  if (detail) {
    const list = document.getElementById('walk-inspect');
    list.value = detail;
    list.dispatchEvent(new Event('change'));
    if (ui.walk.camera.inspecting !== detail) throw Error('Lost detail ' + detail);
  }
  if (z !== undefined) {
    game.p.z = z;
    game.world.setting.track(game.p);
  }
  for (let i = 0; i < 5; i++) game.step(0.016, 0.016);
  game.view();
  const canvas = game.r.domElement;
  const bytes = canvas.toDataURL('image/png').slice('data:image/png;base64,'.length);
  if (game.r.getContext().getError() || !bytes) throw Error('Frame failed');
  return { bytes, width: canvas.width, height: canvas.height };
}

async function run() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: { software: { type: 'boolean' }, resume: { type: 'boolean' } },
  });
  const [directory, set, ...stages] = positionals;
  const jobs = { arrivals: 'penitent', details: 'penitent', landings: 'gladiator', portraits: 'huntsman' };
  if (!directory || !Object.hasOwn(jobs, set))
    throw Error('Give an output folder and one of ' + Object.keys(jobs).join(', '));
  const { stagesFor } = await import('../../js/realm_stages.js');
  const { plan } = await import('../../js/palace/route.js');
  const palace = plan(stagesFor('ivory'), 'causeway');
  for (const name of stages) assert(palace.stages.has(name), 'No stage named ' + name);
  const tasks = (stages.length ? stages : [...palace.stages.keys()]).flatMap(id =>
    frames(palace.stages.get(id), set)
  );
  const file = task => path.resolve(directory, task.slug, task.name + '.png');
  const work = tasks.filter(task => !values.resume || !fs.existsSync(file(task)));
  if (!work.length) return;
  const phone = set === 'portraits';
  const browser = await launch(values.software);
  try {
    const page = await browser.newPage({
      viewport: phone ? { width: 390, height: 844 } : { width: 1920, height: 1080 },
      deviceScaleFactor: phone ? 2 : 1,
      hasTouch: phone,
      isMobile: phone,
    });
    page.setDefaultTimeout(900000);
    page.on('pageerror', e => console.error(e.message));
    await page.route('**/*', r => {
      const url = r.request().url();
      const name = new URL(url).pathname.slice(1) || 'index.html';
      if (
        !url.startsWith(base) ||
        !/^(index\.html|[a-z0-9_-]+\.css|(art|js|sfx|music)\/[a-zA-Z0-9._ /-]+)$/.test(name) ||
        name.includes('..')
      )
        return r.abort();
      return r.fulfill({ path: path.join(root, name) });
    });
    await page.addInitScript(
      q => {
        localStorage.setItem('cirrus.sound', JSON.stringify({ on: false, all: 0, music: 0, fx: 0 }));
        localStorage.setItem('cirrus.picture', String(q));
      },
      phone ? 1 : 2
    );
    await page.goto(base + '?explore=ivory&class=' + jobs[set] + '&stage=' + work[0].slug, {
      waitUntil: 'domcontentloaded',
    });
    await page.waitForFunction(
      () => {
        if (document.getElementById('load')?.classList.contains('failed')) throw Error('Game failed to load');
        return window.cirrus?.game.mode === 'play' && !document.getElementById('walk-tools').hidden;
      },
      null,
      { polling: 150 }
    );
    for (const task of work) {
      const { bytes, width, height } = await page.evaluate(photograph, task);
      const target = file(task);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, Buffer.from(bytes, 'base64'));
      console.log(target, width, height);
    }
  } finally {
    await browser.close();
  }
}

run().catch(err => {
  console.error(err.stack);
  process.exitCode = 1;
});
