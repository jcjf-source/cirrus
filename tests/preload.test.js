import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { ENDINGS } from '../js/endings.js';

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
  for (const clip of ['sfx/boots.wav', 'sfx/blades.wav', 'sfx/thunder.wav', ...Object.keys(ENDINGS).map(name => 'music/' + name + '.mp3')]) {
    assert.ok(imports['./' + clip], clip);
    assert.ok(!links.some(link => link.startsWith(clip)), clip);
  }
});

test('import map and stylesheet versions match their contents', () => {
  const styles = [...html.matchAll(/rel="stylesheet" href="([^"]+\.css\?v=[^"]+)"/g)].map(m => m[1]);
  assert.equal(styles.length, 2);
  for (const [file, url] of [...Object.entries(imports), ...styles.map(s => [s.split('?')[0], s])]) {
    const bytes = readFileSync(new URL(file, root));
    const source = /\.(wav|mp3)$/.test(file) ? bytes : bytes.toString('utf8').replace(/\r\n/g, '\n');
    const tag = createHash('sha256').update(source).digest('hex').slice(0, 12);
    assert.equal(url, file + '?v=' + tag, 'Run node tools/preload.mjs after changing ' + file);
  }
});
