// Verify the actual packaged pictures, the landing links and the inspection controls.
const assert = require('node:assert/strict');
const { offline } = require('../browser.cjs');

const [file] = process.argv.slice(2);
if (!file) throw Error('Supply the folio HTML');
async function verify(page) {
  const all = await page.evaluate(async () => {
    const { index, stops, pairs } = JSON.parse(document.getElementById('data').textContent);
    const totals = {};
    for (const chapter of index) {
      for (const view of chapter.views) {
        const photo = document.getElementById('negative-' + view.key);
        const image = new Image();
        image.src = 'data:image/webp;base64,' + photo.textContent;
        await image.decode();
        const size = image.naturalWidth + ' × ' + image.naturalHeight;
        if (
          view.phone
            ? size !== '780 × 1688'
            : Math.abs(image.naturalWidth / image.naturalHeight - 16 / 9) > 0.002
        )
          throw Error(chapter.slug + '/' + view.id + ' · ' + size);
        totals[size] = (totals[size] || 0) + 1;
      }
    }
    return { totals, stops: stops.length, pairs: pairs.length, chapters: index.length };
  });
  console.log('Decoded images', all);
  assert.equal(all.chapters, 15);
  assert.equal(all.stops, 27);
  assert.equal(
    Object.values(all.totals).reduce((a, b) => a + b, 0),
    228
  );
  assert.equal(all.totals['780 × 1688'], 18);

  // Go through the map as a visitor would. Each landing has a specific picture.
  const visited = await page.evaluate(() => {
    const { stops } = JSON.parse(document.querySelector('#data').textContent);
    return stops.map((p, i) => {
      document.querySelector('#mapButton').click();
      document.querySelectorAll('#stops button')[i].click();
      if (location.hash !== '#' + p.stage + '/' + p.view) throw Error('Wrong camera for ' + p.stop);
      return location.hash;
    });
  });
  assert.equal(new Set(visited).size, 27);
  await page.keyboard.press('f');
  await page.locator('#full').evaluate(img => img.decode());
  await page.click('#zoomButton');
  assert.equal(await page.locator('#zoomButton').getAttribute('aria-pressed'), 'true');
  await page.keyboard.press('Escape');
  await page.keyboard.press('c');
  await page.waitForSelector('#compare[open]');
  const compare = async i => {
    await page.selectOption('#pick', { index: i });
    await page.evaluate(async () => {
      await Promise.all([...document.querySelectorAll('#compare img')].map(img => img.decode()));
      const box = document.querySelector('#compare');
      if (box.scrollWidth > box.clientWidth + 1) throw Error('Horizontal scrolling in comparison');
    });
  };
  for (let i = 0; i < all.pairs; i++) await compare(i);
  await page.click('#slider');
  await page.locator('#split').focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.inputValue('#split'), '51');
  await page.click('#mono');
  await page.click('#crop');
  assert.equal(await page.locator('#first').evaluate(img => getComputedStyle(img).filter), 'grayscale(1)');
  assert.equal(
    await page.locator('#first').evaluate(img => getComputedStyle(img).clipPath),
    'inset(25% 0px 0px)'
  );
  await page.click('#together');

  for (const [width, height] of [
    [1440, 900],
    [1024, 768],
    [844, 390],
    [390, 844],
    [320, 658],
  ]) {
    await page.setViewportSize({ width, height });
    for (const i of [0, all.pairs - 1]) await compare(i);
    const outside = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(outside <= 1, 'Overflow at width ' + width);
  }
  await compare(0);
  await page.click('#sourceB');
  assert.equal(await page.evaluate(() => location.hash), '#causeway/visors');
  await page.locator('#plate').evaluate(img => img.decode());
  assert.ok((await page.locator('#download').getAttribute('download')).endsWith('-visors.webp'));
  await page.click('#helpButton');
  assert.ok((await page.locator('#game code').textContent()).includes('detail-visors'));
}
offline(file, { local: process.argv.includes('--local') }, verify)
  .then(() => console.log('Folio passed'))
  .catch(e => {
    console.error(e.stack);
    process.exitCode = 1;
  });
