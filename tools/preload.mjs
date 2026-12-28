// Writes the list of modules into index.html, so the browser fetches them all at once instead of discovering them
// import by import. Run node tools/preload.mjs after editing game scripts or styles.
import { createHash } from 'node:crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'),
  page = path.join(root, 'index.html'),
  seen = new Set(),
  walk = (f) => {
    if (seen.has(f)) return;
    seen.add(f);
    if (f.startsWith('http')) return;
    const src = fs.readFileSync(path.join(root, f), 'utf8');
    for (const [, to] of src.matchAll(/^(?:import\s|export\s*[{*])[^'"`;]*?['"]((?:\.|http)[^'"]+)['"]/gm))
      walk(to.startsWith('.') ? path.posix.join(path.posix.dirname(f), to) : to);
  };
// Keep optional portraits and equipment paintings independent of model releases.
// Only index files that exist, so unfinished sets never cause failed requests.
const art = fs.readdirSync(path.join(root, 'art/ui')).sort();
const keys = (prefix) => art.filter((f) => f.startsWith(prefix) && /^[a-z0-9-]+\.webp$/.test(f) && f !== 'boss-other.webp')
  .map((f) => f.slice(prefix.length, -5));
const portraits = keys('boss-'), foes = keys('foe-'), items = keys('item-'), stages = keys('stage-'), forms = keys('form-');
// The bow paintings and two banks can arrive independently. Never ask a
// player's browser to probe the server for work that is still in production.
const huntAudio = ['huntsman','iron-hunt'].filter(name => fs.existsSync(path.join(root, 'sfx', name + '.wav')));
// Reference sheets open on demand from Practice. No full-sized JPEG is
// fetched during normal play or when just selecting a sample outfit.
const sheets = {};
for (const [dir, types] of [['hero', ['set', 'tier']], ['items', ['sword']]]) {
  const folder = 'concept-art/' + dir;
  if (!fs.existsSync(path.join(root, folder))) continue;
  for (const file of fs.readdirSync(path.join(root, folder)).sort()) {
    const match = /^turnaround_((set|tier|sword)_[a-z0-9_-]+)\.jpg$/.exec(file);
    if (match && types.includes(match[2])) sheets[match[1]] = folder + '/' + file;
  }
}
const index = `// Generated from art/ui/ and concept-art/ by node tools/preload.mjs.
export const PORTRAITS = new Set(${JSON.stringify(portraits)});
export const FOE_ART = new Set(${JSON.stringify(foes)});
export const STAGE_ART = new Set(${JSON.stringify(stages)});
export const FORM_ART = new Set(${JSON.stringify(forms)});
export const HUNT_ART = new Set(${JSON.stringify(keys('hunt-'))});
export const HUNT_AUDIO = new Set(${JSON.stringify(huntAudio)});
export const ITEM_ART = new Set(${JSON.stringify(items, null, 2)});
export const TURNAROUNDS = ${JSON.stringify(sheets, null, 2)};
`;
fs.writeFileSync(path.join(root, 'js/icon_index.js'), index);
console.log(portraits.length, 'portraits,', foes.length, 'enemy portraits,', stages.length, 'stages,', items.length, 'equipment icons,', forms.length, 'skill forms and', Object.keys(sheets).length, 'turnarounds');
// The title reports progress while the static game graph downloads.
walk('js/loading.js');
walk('js/main.js');
// All imports of a module must resolve to the same URL, including imports from
// lazy encounters. Only preload the startup graph. Unchanged files stay cached.
function version(file) {
  const data = fs.readFileSync(path.join(root, file));
  const source = /\.(wav|mp3)$/.test(file) ? data : data.toString('utf8').replace(/\r\n/g, '\n');
  return file + '?v=' + createHash('sha256').update(source).digest('hex').slice(0, 12);
}
const files = fs.readdirSync(path.join(root, 'js'), { recursive: true })
  .filter(f => f.endsWith('.js')).map(f => './js/' + f.split(path.sep).join('/')).sort();
const banks = fs.readdirSync(path.join(root, 'sfx')).filter(f => f.endsWith('.wav')).sort().map(f => './sfx/' + f);
const music = fs.readdirSync(path.join(root, 'music')).filter(f => f.endsWith('.mp3')).sort().map(f => './music/' + f);
const imports = Object.fromEntries([...files, ...banks, ...music].map(file => [file, version(file)]));
const url = f => f.startsWith('http') ? f : imports['./' + f].slice(2);
const list = [...seen].sort((a, b) => b.startsWith('http') - a.startsWith('http'));
const html = fs.readFileSync(page, 'utf8')
  .replace(/src="js\/loading\.js[^"]*"/, 'src="' + url('js/loading.js') + '"')
  .replace(/href="([\w-]+\.css)[^"]*"/g, (_, file) => 'href="' + version(file) + '"');
const a = '<!-- modules: tools/preload.mjs -->', b = '<!-- /modules -->';
const i = html.indexOf(a), j = html.indexOf(b);
if (i < 0 || j < 0) throw new Error('index.html has lost its marks');
const map = JSON.stringify({ imports }, null, 2).replaceAll('\n', '\n    ');
const links = list.map(f => '    <link rel="modulepreload" href="' + url(f) + '" />').join('\n');
const output = html.slice(0, i + a.length) +
  '\n    <script type="importmap">\n    ' + map + '\n    </script>\n' + links + '\n    ' + html.slice(j);
// An identical build ID on Windows and Pages lets a playtester identify
// exactly which scripts and styles were served, even under a different URL.
const clean = output.replace(/data-build="[^"]+"/, 'data-build="local"').replace(/\r\n/g, '\n');
const build = createHash('sha256').update(clean).digest('hex').slice(0, 10);
fs.writeFileSync(page, output.replace(/data-build="[^"]+"/, `data-build="${build}"`));
console.log(list.length, 'startup modules,', files.length, 'versioned game files. Build', build);
