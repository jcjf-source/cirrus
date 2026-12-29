// Produce one silent, local Explore visit. Use the same world, hero,
// controls, lights and shaders as the game. Nothing is written into it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { stagesFor } from '../../../js/realm_stages.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const source = file => fs.readFileSync(path.join(here, file), 'utf8');
const [dest, still] = process.argv.slice(2);
if (!dest || !dest.endsWith('.html')) throw Error('Supply output.html and an optional WebP cover');
const loaded = new Map();
const mime = { webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', woff2: 'font/woff2' };
const data = (t, p) => 'data:' + t + ';base64,' + fs.readFileSync(p).toString('base64');
function picture(name) {
  if (!loaded.has(name)) loaded.set(name, data(mime[name.split('.').pop()], path.join(root, name)));
  return loaded.get(name);
}

function inlineArt(css) {
  return css.replace(/url\(['"]?(art\/[a-zA-Z0-9_./-]+)['"]?\)/g, (_, f) => 'url("' + picture(f) + '")');
}

function change(src, pattern, replacement) {
  const result = src.replace(pattern, () => replacement);
  if (result === src) throw Error('Update the visit adapter for ' + pattern);
  return result;
}

function panel(src) {
  // Both the selector and the map stay on the packaged branch of the
  // island. Escape brings up walking directions in place of other realms.
  src = change(src, /stages\.replaceChildren\(choice\(ivory[^\n]*\n/, 'stages.replaceChildren(');
  src = change(src, / {4}if \(location.search !== url\).*?;/, '    globalThis.tour.query = url;');
  src = change(
    src,
    / {2}function realms\(\) \{[^]*?\n {2}\}\n {2}function map\(\)/,
    '  function realms() { return globalThis.tour.guide; }\n  function map()'
  );
  src = change(
    src,
    / {8}<section class="walk-courts">[^]*?<\/section>/,
    '        <section class="walk-courts"><h3>Landmarks</h3>' +
      '<button data-step="3">The empty throne</button><button data-step="11">The sword gallery</button>' +
      '<button data-step="18">The great doors</button><button data-step="19">The royal seal</button></section>'
  );
  src = change(src, / {8}\$\{g.s.realm === 'ivory' && stageNow\(g.s\) \? [^\n]*\n/, '');
  src = change(src, '<button data-realms>All realms</button>', '<button data-realms>Guide</button>');
  src = change(
    src,
    '    if (e.target === book) return close();',
    "    if (e.target.closest('[data-tour-home]')) return location.reload();\n    if (e.target.closest('[data-tour-map]')) return open('map');\n    if (e.target === book) return close();"
  );
  return src.replaceAll('Explore realms', 'Walking guide');
}

// These are lazy imports in gear.js. The Gladiator can start with pit
// gear and changes into a rolled rare outfit when the walk begins.
// The three plain swords are built in sword.js and need no extra file.
const armour = ['pit', 'duskborn', 'sovereign'];
const blades = ['bellringer', 'headsman', 'moonhook'];
const modules = new Map();
function moduleFor(file) {
  if (modules.has(file)) return;
  if (!/^js\/[a-zA-Z0-9_./-]+\.js$/.test(file) || file.includes('..'))
    throw Error('Unexpected module ' + file);
  let src = read(file);
  if (file === 'js/audio.js') src = source('silent.js');
  // The graphics recovery overlay creates its styles on first use.
  if (file === 'js/veil.js') src = inlineArt(src);
  if (file === 'js/explore_panel.js') src = panel(src);
  if (file === 'js/icons.js')
    src = change(src, 'src="art/ui/${id}.webp"', "src=\"${globalThis.tour.art['art/ui/' + id + '.webp']}\"");
  if (file === 'js/painted.js') src = change(src, 'im.src = src;', 'im.src = globalThis.tour.art[src];');
  if (file === 'js/ui.js') {
    // No encounters or champion plates in the visit. The CSS already
    // carries the button skins, so skip both sets of requests.
    src = src.replaceAll('    warmChampions();', '');
    src = src.replace(/^ {4}[^\n]*?new Image\(\)\.src = .+$/gm, '');
    src = change(
      src,
      "image.src = 'art/ui/armoury.webp';",
      "image.src = globalThis.tour.art['art/ui/armoury.webp'];"
    );
    src = change(
      src,
      "image.onload = () => $('#panel').style.setProperty('--armoury', 'url(\"art/ui/armoury.webp\")');",
      "image.onload = () => $('#panel').style.setProperty('--armoury', 'url('+image.src+')');"
    );
  }
  if (file === 'js/loading.js') {
    src = change(src, / {2}pending.delete\(import\.meta[^\n]+\n/, '');
    src = change(src, "new URL('./', import.meta.url).href", 'location.href');
  }
  if (file === 'js/game.js' || file === 'js/explore_panel.js')
    src = src.replaceAll(
      'new URLSearchParams(location.search)',
      'new URLSearchParams(globalThis.tour.query)'
    );
  if (file === 'js/main.js') src = change(src, '  watchCrew();', '');
  src = src.replace(/\b(?:(?:globalThis|window)\.)?localStorage\b/g, 'globalThis.tour.store');
  // Blob module URLs do not have directory parents. Convert the relative
  // imports to bare names before the browser installs the import map.
  const deps = [];
  src = src.replace(
    /((?:\bfrom\s*|\bimport\s*\(?\s*))(['"])(\.{1,2}\/[^'"\n]+\.js)\2/g,
    (all, head, quote, relative) => {
      const dep = path.posix.join(path.posix.dirname(file), relative);
      if (!head.includes('(')) deps.push(dep);
      return head + quote + dep + quote;
    }
  );
  modules.set(file, src);
  for (const dep of deps) moduleFor(dep);
}
for (const entry of [
  'js/loading.js',
  'js/main.js',
  'js/palace/build.js',
  'js/palace/route.js',
  'js/mesh/props_ivory.js',
  ...armour.map(key => 'js/mesh/' + key + '.js'),
  ...blades.map(key => 'js/mesh/blade_' + key + '.js'),
])
  moduleFor(entry);
if ([...modules.keys()].some(s => /\/(?:score|players|tracks|synth|bossmusic)\.js$/.test(s)))
  throw Error('The visit should be silent');
const art = Object.fromEntries(
  [
    'prop/floor-ivory.jpg',
    'prop/runner-ivory.jpg',
    'prop/ivory.webp',
    'prop/unlit.webp',
    'prop/unlit_n.webp',
    'gear/gladiator-thread.webp',
    ...[...armour, ...blades].map(key => 'gear/' + key + '.webp'),
    'ui/armoury.webp',
    // The HUD instantiates the full control bar before hiding the other
    // buttons. Dodge stays visible on touch screens.
    ...[
      'glyph-arts',
      'glyph-menu',
      'glyph-gear',
      'glyph-stars',
      'star-key-pK',
      'star-key-bK2',
      'star-key-wK2',
      'star-key-eK2',
      'attack',
      'fissure',
      'whirl',
      'leap',
      'chain',
      'roar',
      'night',
      'dodge',
      'flask',
    ].map(icon => 'ui/' + icon + '.webp'),
  ].map(n => ['art/' + n, picture('art/' + n)])
);
const bundle = gzipSync(JSON.stringify({ modules: Object.fromEntries(modules), art }), { level: 7 }).toString(
  'base64'
);
const frame = read('index.html').split('<body>')[1].split('<script type="module"')[0];
const body = change(
  frame,
  /<picture id="cover">.*?<\/picture>/,
  '<picture id="cover"><img src="art/ui/menu.webp" alt=""></picture>'
).replaceAll(/src="(art\/[a-z\d_-]+\/[a-z\d_.-]+)"/g, (_, file) => 'src="' + picture(file) + '"');
const styles = inlineArt([read('style.css'), read('explore.css'), source('welcome.css')].join('\n'));
const options = stagesFor('ivory')
  .map(
    ({ slug, title }, i) =>
      '<option value="' + slug + '">' + String(i + 1).padStart(2, '0') + ' · ' + title + '</option>'
  )
  .join('');
const intro = source('welcome.html')
  .replace('<!-- stages -->', () => options)
  .replace('<!-- cover -->', () => data('image/webp', still || path.join(here, 'cover.webp')));
const license = ['batang', 'dodum'].map(name => read('art/fonts/gowun-' + name + '.OFL.txt')).join('\n');
const output = [
  '<!doctype html><html lang="en" data-build="' +
    read('index.html').match(/data-build="(\w+)"/)[1] +
    '"><head><meta charset="utf-8">',
  '<title>The Ivory Throne · Cirrus VII</title>',
  '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
  "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline' blob:; style-src 'unsafe-inline'; img-src blob: data:; font-src data:; base-uri 'none'; form-action 'none'\">",
  '<link rel="icon" href="' + picture('art/ui/glyph-stars.webp') + '">',
  '<style>/* ' + license + ' */\n' + styles + '</style></head><body>',
  body,
  intro,
  // Wire the entry form before the parser starts on the large payload.
  '<script>' + source('start.js') + '</script>',
  '<script id="game-pack" type="application/octet-stream">' + bundle + '</script>',
  '</body></html>',
].join('\n');
fs.writeFileSync(dest, output);
console.log(
  modules.size,
  'modules,',
  loaded.size,
  'assets,',
  Math.round(Buffer.byteLength(output) / 1048576),
  'MiB'
);
