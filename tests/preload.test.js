import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { ENDINGS } from '../js/endings.js';
import { SKILLS } from '../js/data.js';
import { formArt } from '../js/icons.js';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
const map = html.match(/<script type="importmap">([\s\S]+?)<\/script>/);
const { imports } = JSON.parse(map[1]);

test('preloads and imports identify the same local modules on a subpath, including the title', () => {
  const base = new URL('https://example.test/cirrus/');
  assert.ok(map.index < html.indexOf('rel="modulepreload"'));
  const links = [...html.matchAll(/rel="modulepreload" href="([^"]+)"/g)].map(m => m[1]);
  assert.ok(links.includes(html.match(/<script type="module" src="([^"]+)"/)[1]));
  for (const link of links) {
    if (link.startsWith('https:')) continue;
    const file = './' + link.split('?')[0];
    assert.ok(imports[file], file);
    assert.equal(new URL(link, base).href, new URL(imports[file], base).href);
  }
  for (const file of ['main', 'loading', 'synth', 'audio', 'limbs', 'footsteps', 'portrait']) {
    assert.ok(links.includes(imports['./js/' + file + '.js'].slice(2)), file);
  }
  assert.ok(imports['./js/mesh/foe_usher.js']);
  const scenery = ['lamps', 'stair', 'sea', 'hours', 'ivory', 'foundry', 'archive', 'winter', 'garden', 'unsetting'];
  for (const tier of ['pit', 'duskborn', 'sovereign', 'sockets_lamps', 'sockets_stair', ...scenery.map(id => 'props_' + id)]) {
    const module = imports['./js/mesh/' + tier + '.js'];
    assert.ok(module && !links.includes(module.slice(2)), tier + ' should load on demand');
  }
  assert.ok(!links.includes(imports['./js/landmarks.js'].slice(2)));
  for (const part of ['stage', 'floor', 'motion', 'path', 'visibility']) {
    const module = imports['./js/night_' + part + '.js'];
    assert.ok(module && !links.includes(module.slice(2)), part + ' should wait for a night realm');
  }
  const effects = ['boots', 'blades', 'greatsword', 'wounds', 'thunder', 'armoury', 'charts', 'craft', 'workshop', 'islands', 'champions', 'victory'].map(name => 'sfx/' + name + '.wav');
  const music = ['cathedral-of-ash', 'crown', 'steel', 'organists-boss-1', 'organists-boss-2', 'glass-cathedral', ...Object.keys(ENDINGS)];
  for (const clip of [...effects, ...music.map(name => 'music/' + name + '.mp3')]) {
    assert.ok(imports['./' + clip], clip);
    assert.ok(!links.some(link => link.startsWith(clip)), clip);
  }
});

test('each skill form has its own miniature and unknown forms never request missing art', () => {
  const paths = new Set();
  for (const k of Object.values(SKILLS)) for (const mod of k.mods) {
    if (mod.technique) {
      const image = formArt(mod.id);
      assert.match(image, /data:image\/svg\+xml,/);
      assert.ok(!paths.has(image), mod.name);
      paths.add(image);
      continue;
    }
    const path = 'art/ui/form-' + mod.id + '.webp';
    assert.ok(formArt(mod.id).includes(path), mod.name);
    assert.ok(!paths.has(path), path);
    paths.add(path);
    const bytes = readFileSync(new URL(path, root));
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
  }
  assert.equal(paths.size, 26);
  assert.equal(formArt('unknown'), '');
});

test('the title, renderer and menu fonts start from a single origin', () => {
  const links = [...html.matchAll(/<(?:link|script)\b[^>]*?(?:href|src)="([^"]+)"/g)].map(m => m[1]);
  for (const href of links) assert.ok(!/^(https?:)?\/\//.test(href), href);
  const three = './js/vendor/three.module.min.js';
  assert.ok(links.includes(imports[three].slice(2)));
  assert.match(readFileSync(new URL('js/three.js', root), 'utf8'), /from '\.\/vendor\/three\.module\.min\.js'/);
  assert.match(readFileSync(new URL('js/vendor/three.LICENSE.txt', root), 'utf8'), /MIT License/);
  const css = readFileSync(new URL('style.css', root), 'utf8');
  const fonts = [...css.matchAll(/url\("([^"]+\.woff2)"\)/g)].map(m => m[1]);
  assert.equal(fonts.length, 4);
  for (const f of fonts) {
    assert.equal(readFileSync(new URL(f, root)).subarray(0, 4).toString(), 'wOF2');
    if (!f.includes('-ext-')) assert.ok(links.includes(f));
    const notice = f.split('-latin-')[0] + '.OFL.txt';
    assert.match(readFileSync(new URL(notice, root), 'utf8'), /SIL Open Font License/);
  }
});

test('the logo and the right cover start loading before the game modules', () => {
  const early = html.slice(0, html.indexOf('rel="modulepreload"'));
  const pictures = [...early.matchAll(/<link rel="preload" as="image" href="([^"]+)"(.*?)\/>/g)];
  for (const name of ['logo', 'menu', 'menu-tall', 'panel', 'divider-sun']) {
    const matches = pictures.filter(([, path]) => path === 'art/ui/' + name + '.webp');
    assert.equal(matches.length, 1, name);
    assert.match(matches[0][2], /fetchpriority="high"/);
    assert.ok(readFileSync(new URL(matches[0][1], root)).length);
  }
  const [, test, tall, wide] = html.match(/<picture id="cover"><source media="([^"]+)" srcset="([^"]+)" \/><img src="([^"]+)"/);
  const media = name => pictures.find(([, path]) => path === name)[2].match(/media="([^"]+)"/)[1];
  assert.equal(media(tall), test);
  assert.equal(media(wide), 'not all and ' + test);
});

test('playtest build IDs follow the page and every version in its import map', () => {
  const clean = html.replace(/data-build="[^"]+"/, 'data-build="local"').replace(/\r\n/g, '\n');
  const id = createHash('sha256').update(clean).digest('hex').slice(0, 10);
  assert.ok(html.includes(`data-build="${id}"`), 'Run node tools/preload.mjs');
});

test('import map and stylesheet versions match their contents', () => {
  const styles = [...html.matchAll(/rel="stylesheet" href="([^"]+\.css\?v=[^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(styles.map(s => s.split('?')[0]), ['style.css', 'explore.css', 'discovery.css', 'firmament.css', 'crew.css', 'field_guide.css', 'forge.css', 'gear_sort.css', 'builds.css', 'path_sets.css', 'star_chart.css', 'lab.css', 'lab_report.css', 'lab_stars.css']);
  for (const [file, url] of [...Object.entries(imports), ...styles.map(s => [s.split('?')[0], s])]) {
    const bytes = readFileSync(new URL(file, root));
    const source = /\.(wav|mp3)$/.test(file) ? bytes : bytes.toString('utf8').replace(/\r\n/g, '\n');
    const tag = createHash('sha256').update(source).digest('hex').slice(0, 12);
    assert.equal(url, file + '?v=' + tag, 'Run node tools/preload.mjs after changing ' + file);
  }
});
