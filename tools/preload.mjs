// Writes the list of modules into index.html, so the browser fetches them all at once instead of discovering them
// import by import. Run it after adding or removing a file: node tools/preload.mjs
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
walk('js/main.js');
seen.delete('js/main.js');
const list = [...seen].sort((a, b) => b.startsWith('http') - a.startsWith('http')),
  html = fs.readFileSync(page, 'utf8'),
  [a, b] = ['<!-- modules: tools/preload.mjs -->', '<!-- /modules -->'],
  i = html.indexOf(a),
  j = html.indexOf(b);
if (i < 0 || j < 0) throw new Error('index.html has lost its marks');
fs.writeFileSync(
  page,
  html.slice(0, i + a.length) + '\n' + list.map((f) => `    <link rel="modulepreload" href="${f}" />\n`).join('') + '    ' + html.slice(j),
);
console.log(list.length, 'modules');
