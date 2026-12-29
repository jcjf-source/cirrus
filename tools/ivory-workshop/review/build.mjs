// Put the walk, photographs, models and book at the same place in the
// palace. The opening page can also be used on a machine without WebGL.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fonts } from '../fonts.mjs';
import { catalogue } from '../folio/catalogue.mjs';
import { encode } from '../folio/webp.mjs';

const [root, out] = process.argv.slice(2);
if (!root || !out) throw Error('Supply the workshop directory and the folder containing the four editions');
const source = file => fs.readFileSync(fileURLToPath(new URL(file, import.meta.url)), 'utf8');
const name = 'Cirrus-Ivory-Throne';
for (const ext of ['-Walk.html', '.html', '-3D.html', '.pdf']) {
  const file = path.join(out, name + ext);
  if (!fs.statSync(file).size) throw Error('Missing ' + file);
}
const {
  data: { index },
  files,
} = catalogue(root);
const list = index
  .filter(c => c.start !== undefined)
  .map(c => {
    const { serial, slug, name, area, lead, piece, views } = c;
    const { key } = views.find(v => v.id === 'arrival');
    const image = 'data:image/webp;base64,' + encode(root, files[key]).toString('base64');
    // The bound book begins with four reading pages and three shared pieces.
    const page = Number(serial) + 7;
    return { serial, slug, name, area, lead, piece, page, count: views.length, image };
  });
if (list.length !== 12) throw Error('Missing court');
const html = source('page.html')
  .replace('<!-- style -->', () => '<style>' + fonts + source('page.css') + '</style>')
  .replace('<!-- chapters -->', () => JSON.stringify(list).replaceAll('<', '\\u003c'))
  .replace('<!-- actions -->', () => '<script>' + source('page.js') + '</script>');
fs.writeFileSync(path.join(out, 'Start Here.html'), html);
console.log(list.length + ' courts · ' + list.length * 4 + ' links to corresponding views');
