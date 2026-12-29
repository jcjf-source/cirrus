// Compose the construction set from the exported Explore and Blender cameras.
// No network, external fonts, colour correction or camera re-projection.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { cards } from './cards.mjs';
import { layout } from './layout.mjs';
import { records } from './records.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const [work, out, ...args] = process.argv.slice(2);
const print = args.includes('--print');
const ids = args.filter(s => s !== '--print');
if (!work || !out) throw Error('Supply the workshop directory, destination and optional sheet IDs');
const root = path.resolve(work);
const dest = path.resolve(out);
const read = name => JSON.parse(fs.readFileSync(path.join(root, name), 'utf8'));
const manifest = read('manifest.json');
const survey = read('schedule.json');
const plates = read('plates/turnarounds.json');
const field = read('plates/paper.json');
for (const [file, record] of Object.entries(field)) {
  const key = file.replace(/-paper$/, '');
  assert.equal(record.camera, plates[key].camera);
  assert.equal(record.frame, plates[key].frame);
  plates[key] = { ...record, file };
}
const todo = ids.length ? ids.map(id => cards.find(k => k.id === id)) : cards;
assert(todo.every(Boolean), 'Unknown sheet ID');
const css = fs.readFileSync(path.join(here, 'sheet.css'), 'utf8');
const type = ['batang', 'dodum']
  .map((name, i) => {
    const weight = i ? 400 : 700;
    const file = path.resolve(
      here,
      '../../../art/fonts/gowun-' + name + '-latin-' + weight + '-normal.woff2'
    );
    return (
      '@font-face{font-family:' +
      name +
      ';font-weight:' +
      weight +
      ';src:url(data:font/woff2;base64,' +
      fs.readFileSync(file).toString('base64') +
      ')}'
    );
  })
  .join('');
const origin = 'http://127.0.0.1:4571/';
const images = new Map();
function src(file) {
  assert(/^(walk|plates)\/[\w/-]+\.png$/.test(file));
  const url = origin + file;
  const disk = path.resolve(root, file);
  if (!fs.existsSync(disk)) throw Error('Missing ' + file);
  images.set(url, disk);
  return url;
}

function check() {
  const all = q => [...document.querySelectorAll(q)];
  if (
    document.fonts.status !== 'loaded' ||
    !document.fonts.check('700 30px batang') ||
    !document.fonts.check('400 16px dodum')
  )
    throw Error('Missing typeface');
  if (!all('img').every(im => im.complete && im.naturalWidth > 0)) throw Error('Missing plate');
  for (const el of all(
    'header, main, footer, aside, .explain, .field, figcaption, .drawings, .scale, .signature'
  )) {
    const r = el.getBoundingClientRect();
    if (
      r.left < 0 ||
      r.right > innerWidth ||
      r.top < 0 ||
      r.bottom > innerHeight ||
      el.scrollWidth > el.clientWidth + 1
    )
      throw Error('Overflow at ' + el.outerHTML.slice(0, 53));
  }
  const bottom = q => document.querySelector(q).getBoundingClientRect().bottom;
  if (bottom('.explain') > bottom('aside') + 1)
    throw Error('Check the plan text, excess ' + (bottom('.explain') - bottom('aside')));
  return Math.round(bottom('aside') - bottom('.explain'));
}

// Keep all labels, fine rules, signatures and plan symbols as vector
// artwork. Only the seven rendered plates need photographic compression.
async function printPlate(page, card) {
  const folder = path.join(root, 'tmp', 'pdfs', 'sheets');
  fs.mkdirSync(folder, { recursive: true });
  const n = Number(card.plate);
  const number = n > 12 ? n - 8 : n + 7;
  await page.evaluate(async index => {
    document.querySelector('.heading .small').append('   /   Page ' + String(index).padStart(2, '0'));
    for (const im of document.images) {
      const canvas = document.createElement('canvas');
      canvas.width = im.naturalWidth;
      canvas.height = im.naturalHeight;
      const g = canvas.getContext('2d');
      g.fillStyle = '#15151c';
      g.fillRect(0, 0, canvas.width, canvas.height);
      g.drawImage(im, 0, 0);
      im.src = canvas.toDataURL('image/jpeg', 0.94);
      await im.decode();
    }
  }, number);
  await page.addStyleTag({
    content:
      '@page{size:1600px 1000px;margin:0} *{-webkit-print-color-adjust:exact;print-color-adjust:exact}',
  });
  await page.evaluate(check);
  await page.pdf({
    path: path.join(folder, card.id + '.pdf'),
    printBackground: true,
    preferCSSPageSize: true,
    tagged: true,
  });
}

fs.mkdirSync(dest, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ['--disable-dev-shm-usage', '--disable-gpu'],
});
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });
  page.setDefaultTimeout(150000);
  await page.route('**/*', r =>
    images.has(r.request().url())
      ? r.fulfill({ path: images.get(r.request().url()), headers: { 'Access-Control-Allow-Origin': '*' } })
      : r.abort()
  );
  for (const card of todo) {
    const body = layout(card, manifest, survey, plates, src);
    await page.setContent(
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><style>' +
        type +
        css +
        '</style></head><body>' +
        body.replaceAll('<img ', '<img crossorigin="anonymous" ') +
        '</body></html>'
    );
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, im => im.decode()));
    });
    const spare = await page.evaluate(check);
    const pixels = await page.screenshot({ type: 'png', path: path.join(dest, card.file) });
    assert.deepEqual([pixels.readUInt32BE(16), pixels.readUInt32BE(20)], [3200, 2000]);
    if (print) await printPlate(page, card);
    console.log(card.file, pixels.length, 'bytes,', spare, 'px below note');
  }
} finally {
  await browser.close();
}
if (!ids.length) records(dest, manifest, survey);
