// Build a portable, self-contained book from exported game frames and the Blender plates.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fonts } from '../fonts.mjs';
import { catalogue } from './catalogue.mjs';
import { encode } from './webp.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const [work, name] = process.argv.slice(2);
if (!work || !name || !name.endsWith('.html')) throw Error('Supply the workshop directory and output.html');
const output = path.resolve(name);
const root = path.resolve(work);
const { data, files } = catalogue(root);
const read = file => fs.readFileSync(path.resolve(here, file), 'utf8');
const shell = read('page.html')
  .replace('<!-- style -->', () => '<style>' + fonts + read('page.css') + '</style>')
  .replace(
    '<!-- catalogue -->',
    () =>
      '<script type="application/json" id="data">' +
      JSON.stringify(data).replaceAll('<', '\\u003c') +
      '</script>'
  )
  .replace('<!-- javascript -->', () => '<script>' + read('page.js') + '</script>');
const [head, tail] = shell.split('<!-- plates -->');
if (!tail) throw Error('Missing the plate insert');
fs.mkdirSync(path.dirname(output), { recursive: true });
const target = output + '.tmp';
fs.writeFileSync(target, head);
for (const [i, file] of files.entries()) {
  const photo = encode(root, file).toString('base64');
  fs.appendFileSync(target, '<script type="image/webp" id="negative-' + i + '">' + photo + '</script>\n');
}
fs.appendFileSync(target, tail);
fs.renameSync(target, output);
console.log(
  files.length +
    ' photographs, ' +
    data.index.length +
    ' chapters · ' +
    Math.round(fs.statSync(output).size / 1048576) +
    ' MiB'
);
