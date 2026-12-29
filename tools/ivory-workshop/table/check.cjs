// Exercise the shipped document in WebGL and compare the exports against
// the exact source files, with both storage and external requests blocked.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { offline } = require('../browser.cjs');
const [file, models, ...args] = process.argv.slice(2);
if (!file || !models) throw Error('Supply the 3D viewer and the folder containing its 15 GLBs');
const options = {
  phone: args.includes('--phone'),
  software: args.includes('--software'),
  local: args.includes('--local'),
};
const capture = args.includes('--capture') && args[args.indexOf('--capture') + 1];

async function check(page) {
  const active = id => page.waitForSelector('#study[data-ready="' + id + '"]', { timeout: 120000 });
  const settle = () =>
    page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const snap = async name => {
    await settle();
    if (capture) await page.screenshot({ path: path.join(capture, name + '.png'), fullPage: true });
  };
  const press = q => (options.phone ? page.tap(q) : page.click(q));
  const at = async (u, v) => {
    const box = await page.locator('#view').boundingBox();
    const x = box.x + box.width * u,
      y = box.y + box.height * v;
    if (options.phone) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
    await settle();
  };
  const seek = async fraction => {
    await page.locator('#time').evaluate((el, f) => {
      el.value = Number(el.max) * f;
      el.dispatchEvent(new Event('input'));
    }, fraction);
    await settle();
  };
  await active('01');
  const list = await page.evaluate(() => {
    const ids = Array.from(document.querySelectorAll('[id]'), el => el.id);
    if (ids.length !== new Set(ids).size) throw Error('Duplicate HTML id');
    return [...document.querySelectorAll('#row button')].map(el => el.textContent);
  });
  assert.equal(new Set(list).size, 15);
  let total = 0,
    clips = 0;
  const names = new Set();
  for (const [i, id] of list.entries()) {
    if (options.phone && !['01', '08', 'A'].includes(id)) continue;
    if (i) await press('#row button:nth-child(' + (i + 1) + ')');
    await active(id);
    await snap(id);
    const info = await page.evaluate(() => {
      const $ = s => document.querySelector(s);
      return {
        name: $('#save').download,
        count: Math.max(1, $('#part').options.length - 1),
        motion: !$('#motion').hidden,
        frames: Number($('#time').max) + 1,
        scroll: Math.max(
          document.documentElement.scrollWidth - document.documentElement.clientWidth,
          $('#bar').scrollWidth - $('#bar').clientWidth
        ),
        poster: $('#poster').hidden,
        light: $('#light').clientWidth,
        shown: $('#row button[aria-current=true]').textContent,
      };
    });
    assert.ok(info.poster && info.scroll <= 1 && info.light >= 53, JSON.stringify(info));
    assert.equal(info.shown, id);
    assert.ok(info.name.startsWith(id + '_'));
    total += info.count;
    const [download] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), press('#save')]);
    assert.equal(download.suggestedFilename(), info.name);
    const source = fs.readFileSync(path.join(models, info.name));
    assert.ok(fs.readFileSync(await download.path()).equals(source), info.name + ' bytes');
    names.add(info.name);
    if (info.motion) {
      clips++;
      assert.equal(info.frames, { '05': 41, '07': 288, '08': 25, C: 288 }[id]);
      await press('#play');
      await page.waitForFunction(() => Number(document.getElementById('time').value) > 0);
      await press('#play');
      assert.equal(await page.getAttribute('#play', 'aria-label'), 'Play motion');
      await seek(0.5);
      assert.equal(Number(await page.inputValue('#time')), Math.round((info.frames - 1) / 2));
      await seek(0);
    }
    if (id === '01') {
      await at(0.5, 0.5);
      assert.notEqual(await page.inputValue('#part'), '-1');
      await press('#restore');
      await press('#grid');
      assert.ok(await page.isVisible('#scale'));
      await press('#grid');
      await press('#widen');
      assert.ok(!(await page.isVisible('aside')));
      await press('#widen');
      await press('#spin');
      await settle();
      await press('#spin');
      await press('#reset');
    }
    if (id === '08') {
      await page.selectOption('#angle', 'front');
      await press('#measure');
      // Two points on opposite leaves must move apart with the hinges.
      await at(0.427, 0.6);
      await at(0.573, 0.6);
      assert.ok(await page.isVisible('#value'));
      const start = parseFloat(await page.textContent('#value'));
      await seek(1);
      const end = parseFloat(await page.textContent('#value'));
      assert.ok(start > 2 && start < 9 && end > 13 && end < 15, JSON.stringify({ start, end }));
      console.log('Moving pins in metres', start, end);
      await snap('open');
      await press('#widen');
      assert.ok(await page.isVisible('#play'));
      await seek(0.5);
      assert.ok(parseFloat(await page.textContent('#value')) > start);
      await snap('detail');
      await press('#widen');
      await press('#measure');
      await page.selectOption('#part', '3');
      await seek(0.5);
      await snap('splice');
      if (args.includes('--restore')) {
        await page.evaluate(async () => {
          const view = document.getElementById('view');
          const ext = view.getContext('webgl2').getExtension('WEBGL_lose_context');
          if (!ext) throw Error('Missing WebGL context loss extension');
          const restored = new Promise(resolve =>
            view.addEventListener('webglcontextrestored', resolve, { once: true })
          );
          view.addEventListener('webglcontextlost', () => setTimeout(() => ext.restoreContext(), 120), {
            once: true,
          });
          ext.loseContext();
          await restored;
        });
        await snap('restored');
        assert.equal(await page.inputValue('#time'), '12');
        assert.equal(await page.inputValue('#part'), '3');
        assert.ok(!(await page.isVisible('#poster')));
      }
      await press('#restore');
      for (const view of ['front', 'back', 'left', 'right', 'top', 'base', 'study']) {
        await page.selectOption('#angle', view);
        await settle();
        assert.equal(await page.inputValue('#angle'), view);
      }
    }
    if (id === 'A' && options.phone) {
      const original = page.viewportSize();
      await page.setViewportSize({ width: 320, height: 690 });
      await snap('narrow');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 320));
      await page.setViewportSize({ width: 844, height: 390 });
      await snap('landscape');
      assert.ok(
        await page.evaluate(
          () => document.querySelector('#bar').getBoundingClientRect().bottom <= innerHeight
        )
      );
      await page.setViewportSize(original);
    }
    console.log('Verified', info.name, info.count, info.motion ? info.frames + ' frames' : '');
  }
  if (!options.phone) {
    assert.equal(total, 108);
    assert.equal(clips, 4);
    assert.deepEqual(
      [...names].sort(),
      fs
        .readdirSync(models)
        .filter(f => f.endsWith('.glb'))
        .sort()
    );
  }
  // Rapid moves can leave image decodes in flight. The chosen item must win.
  await page.evaluate(() => {
    const buttons = document.querySelectorAll('#row button');
    const current = document.querySelector('#row [aria-current=true]');
    buttons[2].click();
    buttons[7].click();
    current.click();
  });
  await active(options.phone ? 'A' : 'C');
  await press('#next');
  await active(options.phone ? 'B' : '01');
  await press('#prev');
  await active(options.phone ? 'A' : 'C');
  console.log('Viewer passed', names.size, 'downloads,', total, 'parts,', clips, 'clips');
}
offline(file, options, check).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
