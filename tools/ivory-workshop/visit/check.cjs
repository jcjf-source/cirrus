// Exercise the downloadable version with no game server or browser storage.
const assert = require('node:assert/strict');
const { parseArgs } = require('node:util');
const { offline } = require('../browser.cjs');

const {
  positionals: [file],
  values: options,
} = parseArgs({
  allowPositionals: true,
  options: {
    phone: { type: 'boolean' },
    local: { type: 'boolean' },
    software: { type: 'boolean' },
    restore: { type: 'boolean' },
    facing: { type: 'boolean' },
    hero: { type: 'string' },
    capture: { type: 'string' },
  },
});
const hero = options.hero || (options.phone ? 'huntsman' : 'penitent');

// Render through the game's post-processing chain and check the final
// canvas in the same frame, before WebGL discards the back buffer.
function frame() {
  const { game, ui } = window.cirrus;
  const { r } = game;
  for (let i = 0; i < 5; i++) game.step(0.016, 0.016);
  game.view();
  ui.draw();
  ui.hud();
  const canvas = document.createElement('canvas');
  canvas.width = 48;
  canvas.height = 32;
  const context = canvas.getContext('2d');
  context.drawImage(r.domElement, 0, 0, 48, 32);
  const pixels = context.getImageData(0, 0, 48, 32).data;
  let low = 255,
    high = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    low = Math.min(low, pixels[i]);
    high = Math.max(high, pixels[i]);
  }
  if (high - low < 50 || r.getContext().getError()) throw Error('Blank or failed render');
  if (game.warmed || !game.warmOnDemand) throw Error('Unexpected combat warmup');
  return {
    hall: game.s.hall,
    landing: game.world.platformAt(game.p.x, game.p.z),
    hero: game.s.job,
    detail: ui.walk.camera.inspecting || null,
    size: [r.domElement.width, r.domElement.height],
  };
}

async function recover(page) {
  await page.evaluate(() => {
    const gl = window.cirrus.game.r.getContext();
    const ext = gl.getExtension('WEBGL_lose_context');
    if (!ext) throw Error('This renderer cannot simulate a context loss');
    gl.canvas.addEventListener('webglcontextlost', () => setTimeout(() => ext.restoreContext(), 100), {
      once: true,
    });
    ext.loseContext();
  });
  await page.waitForFunction(
    () => {
      const shield = document.querySelector('#veil');
      if (shield?.querySelector('button')) throw Error(shield.textContent);
      return shield && !shield.classList.contains('on') && !window.cirrus.game.paused;
    },
    null,
    { timeout: 120000 }
  );
}

// The seal lies straight behind the player on the central axis. Use
// the ordinary input handlers throughout. Hold the control across the
// threshold, through the leaves and into the next court.
async function walkToSeal(page) {
  const stick = (type, y) =>
    page.dispatchEvent('#view', type, {
      pointerId: 8,
      pointerType: 'touch',
      isPrimary: true,
      clientX: 93,
      clientY: y,
      button: 0,
      buttons: type === 'pointerup' ? 0 : 1,
    });
  if (options.phone) {
    await stick('pointerdown', 490);
    await stick('pointermove', 544);
    assert.ok(await page.locator('#stick').isVisible());
  } else await page.keyboard.down('s');
  try {
    const trip = await page.evaluate(() => {
      const { game, ui } = window.cirrus;
      const { world, p } = game;
      const bearing = document.querySelector('#walk-bearing');
      const rooms = new Set();
      const start = p.z;
      for (let i = 0; i < 1400 && !bearing.hidden; i++) {
        game.step(1 / 30, 1 / 30);
        ui.walk.update();
        rooms.add(game.s.hall);
      }
      return {
        rooms: [...rooms],
        landing: world.platformAt(p.x, p.z),
        length: p.z - start,
        sameWorld: game.world === world,
      };
    });
    console.log('On foot', trip);
    assert.deepEqual(trip.rooms, ['causeway', 'audience-court', 'citadel']);
    assert.ok(trip.sameWorld && trip.length > 120 && trip.landing === 19);
    assert.ok(await page.locator('#walk-bearing').isHidden());
  } finally {
    if (options.phone) await stick('pointerup', 544);
    else await page.keyboard.up('s');
  }
  assert.ok(await page.evaluate(() => !window.cirrus.game.in.mx && !window.cirrus.game.in.my));
}

// Take the same series at exactly one drawing pixel per viewport pixel.
// Holding the player still while circling the pair makes handedness testable.
async function facing(page, size) {
  for (const [hall, views] of [
    ['causeway', ['mantles', 'visors', 'nick', 'crown']],
    ['sword-rack', ['swords']],
    ['citadel', ['gap', 'axis']],
  ]) {
    await page.selectOption('#walk-stage', hall);
    const landing = await page.evaluate(() => {
      const { world, p } = window.cirrus.game;
      return world.platformAt(p.x, p.z);
    });
    for (const detail of [null, ...views]) {
      if (detail) await page.selectOption('#walk-inspect', detail);
      const shot = await page.evaluate(frame);
      assert.deepEqual(shot, { hero, hall, landing, detail, size });
      const name = hall + (detail ? '-' + detail : '');
      console.log('Facing', name, size);
      if (options.capture) await page.screenshot({ path: options.capture + '-' + name + '.png' });
    }
    await page.click('#walk-overlook');
  }
}

// The same arrival can roll a different kit on every load. Walking
// the palace once won't catch a missing painting or a lazy mesh import.
// Ask the game's own outfit loader for every possible rare base.
async function outfit() {
  const { BASES, heroLook, swordLook } = await import('js/items.js');
  const { pendingOutfit } = await import('js/hero.js');
  const slots = ['helm', 'chest', 'gloves', 'boots'];
  await pendingOutfit(heroLook({}), 0);
  const count = Math.max(...[...slots, 'sword'].map(key => BASES[key].length));
  for (let i = 0; i < count; i++) {
    const rare = slot => ({ slot, base: i % BASES[slot].length, rarity: 2 });
    const gear = Object.fromEntries(slots.map(key => [key, rare(key)]));
    await pendingOutfit(heroLook(gear), swordLook(rare('sword')));
  }
  return count;
}

async function verify(page) {
  assert.equal(await page.locator('#begin option').count(), 13);
  await page.locator('input[value="' + hero + '"] + span').click();
  // Use one real render per view even on slow software devices.
  await page.evaluate(() => {
    window.__hold = true;
  });
  await page.click('#enter');
  await page.waitForFunction(
    () => {
      if (document.querySelector('#load.failed'))
        throw Error(document.querySelector('#load-error').textContent);
      return window.cirrus?.game.mode === 'play' && !document.querySelector('#welcome');
    },
    null,
    { polling: 200 }
  );
  assert.equal(await page.locator('#walk-stage option').count(), 12);
  await page.evaluate(async () => {
    await Promise.all(
      [...document.images].map(i =>
        i.decode().catch(() => {
          throw Error('Missing ' + i.src.slice(0, 75));
        })
      )
    );
  });
  if (hero === 'gladiator') console.log('Weapon bases checked', await page.evaluate(outfit));
  const start = await page.evaluate(frame);
  console.log('Threshold', start);
  assert.equal(start.hero, hero);
  assert.equal(start.landing, 0);
  const { width, height } = page.viewportSize();
  assert.deepEqual(start.size, [width, height]);
  assert.equal(await page.locator('.t-dodge').isVisible(), !!options.phone);
  if (options.capture) await page.screenshot({ path: options.capture + '-start.png' });
  await page.click('#walk-name');
  await page.click('[data-tour-map]');
  await page.click('#walk-book [data-index]');
  assert.equal(
    await page
      .locator('#walk-book [data-step]')
      .evaluateAll(list => new Set(list.map(b => b.dataset.step)).size),
    27
  );
  const seal = page.locator('#walk-stops button[data-step="19"]');
  await page.click('.walk-travel button:last-child');
  await seal.click();
  const bearing = page.locator('#walk-bearing');
  assert.ok(await bearing.isVisible());
  assert.equal(await bearing.locator('span').textContent(), 'The royal seal');
  assert.ok(parseInt(await bearing.locator('small').textContent(), 10) > 100);
  assert.equal(await page.evaluate(() => window.cirrus.game.s.hall), 'causeway');
  if (options.capture) await page.screenshot({ path: options.capture + '-bearing.png' });
  await page.click('#walk-chart');
  await page.click('#walk-book [data-index]');
  assert.equal(await page.locator('#walk-book path[mask="url(#iv-trace)"]').count(), 1);
  assert.equal(await page.locator('.walk-travel button:first-child').getAttribute('aria-pressed'), 'true');
  await page.click('#walk-close');
  await walkToSeal(page);
  await page.selectOption('#walk-stage', 'sword-rack');
  await page.click('#walk-chart');
  await page.click('#walk-book [data-index]');
  await seal.click();
  assert.ok(await bearing.isHidden());
  await page.selectOption('#walk-inspect', 'clasp');
  const detail = await page.evaluate(frame);
  console.log('Fastening', detail);
  assert.equal(detail.hall, 'citadel');
  assert.equal(detail.detail, 'clasp');
  if (options.capture) await page.screenshot({ path: options.capture + '-clasp.png' });
  if (options.restore) {
    await recover(page);
    assert.deepEqual(await page.evaluate(frame), detail);
    console.log('Returned to the same camera after context restoration');
  }
  await page.click('#walk-overlook');
  if (options.facing) await facing(page, start.size);
  await page.selectOption('#walk-stage', 'sword-rack');
  assert.equal(await page.evaluate(() => window.cirrus.game.s.hall), 'sword-rack');
  await page.click('#walk-name');
  await page.click('[data-tour-home]');
  await page.waitForSelector('#journey');
  // If the form appears before the payload is parsed, a visitor can
  // immediately pick a different starting place and submit again.
  assert.ok(await page.evaluate(() => !!document.getElementById('journey').onsubmit));
  assert.equal(await page.evaluate(() => !!window.cirrus), false);
}

if (!file || !['gladiator', 'huntsman', 'penitent'].includes(hero))
  throw Error('Supply the visit HTML and optionally --hero gladiator, huntsman or penitent');
offline(file, options, verify)
  .then(() => console.log('Offline visit passed'))
  .catch(error => {
    console.error(error.stack);
    process.exitCode = 1;
  });
