// The entry page has no need to load the connected editions to flip a page.
const assert = require('node:assert/strict');
const path = require('node:path');
const { offline } = require('../browser.cjs');
const [folder, capture] = process.argv.slice(2);

async function check(page) {
  const { stagesFor } = await import('../../../js/realm_stages.js');
  const stages = stagesFor('ivory');
  const tabs = page.locator('#strip button');
  assert.equal(await tabs.count(), stages.length);
  const here = id =>
    page.waitForFunction(serial => document.getElementById('serial').textContent === serial, id);
  const file = 'Cirrus-Ivory-Throne';
  const view = async (width, height, index) => {
    await page.setViewportSize({ width, height });
    await tabs.nth(index).click();
    await here(String(index + 1).padStart(2, '0'));
    const info = await page.evaluate(async () => {
      await document.querySelector('#photo').decode();
      const tab = document.querySelector('#strip [aria-current]');
      const rail = tab.parentElement.getBoundingClientRect();
      const pos = tab.getBoundingClientRect();
      const page = document.documentElement;
      return {
        visible: pos.left >= rail.left - 1 && pos.right <= rail.right + 1,
        wide: page.scrollWidth - innerWidth,
        extra: page.scrollHeight - innerHeight,
      };
    });
    assert.ok(info.visible && !info.wide, width + 'px ' + JSON.stringify(info));
    if (capture) await page.screenshot({ path: capture + '-' + width + '.png', fullPage: true });
    console.log(width, height, index + 1, 'scroll', info.extra);
  };
  for (let i = 0; i < stages.length; i++) {
    const { title, slug } = stages[i];
    const serial = String(i + 1).padStart(2, '0');
    await here(serial);
    assert.equal(await page.textContent('#place'), title);
    for (const [id, part] of [
      ['visit', '-Walk.html#' + slug],
      ['gallery', '.html#' + slug + '/arrival'],
      ['table', '-3D.html#' + serial],
      ['drawing', '.pdf#page=' + (8 + i)],
    ])
      assert.equal(await page.getAttribute('#' + id, 'href'), file + part);
    await page.keyboard.press('ArrowRight');
  }
  await here('01');
  await page.click('#prev');
  await here('12');
  await page.click('#next');
  await here('01');
  for (const size of [
    [1366, 768, 0],
    [1440, 900, 7],
    [1100, 700, 8],
    [1024, 768, 3],
    [930, 700, 6],
    [844, 390, 10],
    [740, 360, 8],
    [667, 375, 3],
    [768, 1024, 11],
    [430, 918, 0],
    [390, 844, 8],
    [360, 750, 7],
    [320, 700, 3],
  ])
    await view(...size);
  console.log('Twelve courts, 48 destinations and thirteen screen sizes passed');
}
offline(path.join(folder, 'Start Here.html'), {}, check).catch(error => {
  console.error(error.stack);
  process.exitCode = 1;
});
