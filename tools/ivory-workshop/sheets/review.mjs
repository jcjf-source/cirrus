// A complete, browsable edition for the branch. Keep the source PNG
// sheets in the workshop so there are no extra downloads in the game.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { cards } from './cards.mjs';

const [plates, folder] = process.argv.slice(2);
if (!plates || !folder || path.resolve(plates) === path.resolve(folder))
  throw Error('Supply the drawing folder and a separate review directory');
const read = file => fs.readFileSync(path.join(plates, file), 'utf8').replaceAll('\r\n', '\n');
const write = (file, data) => fs.writeFileSync(path.join(folder, file), data);
let book = read('INDEX.md').replace(
  '## Drawing register',
  '[Palace guide](../IVORY-THRONE.md) · [Rebuild the full PNG and PDF set](../../../tools/ivory-workshop/README.md#assemble-the-review-files)\n\n## Drawing register'
);
fs.mkdirSync(folder, { recursive: true });
for (const { file } of cards) {
  const photo = file.replace('.png', '.webp');
  const input = path.join(plates, file);
  const link = '[' + file + '](' + file + ')';
  if (!book.includes(link)) throw Error('Missing reference to ' + file);
  const data = fs.readFileSync(input);
  if (data.readUInt32BE(16) !== 3200 || data.readUInt32BE(20) !== 2000)
    throw Error('Wrong sheet size in ' + file);
  execFileSync(
    process.env.MAGICK || 'magick',
    [input, '-strip', '-quality', '87', path.join(folder, photo)],
    { env: { ...process.env, MAGICK_THREAD_LIMIT: '1' } }
  );
  const name = file.split('.')[0].split('_').join(' ');
  book = book
    .replace(link, '![' + name + '](' + photo + ')\n\n[Open sheet](' + photo + ')')
    .replaceAll('(' + file + ')', '(' + photo + ')');
}
for (const file of ['landings.csv', 'parts.csv', 'placements.csv']) write(file, read(file));
write('README.md', book.replaceAll('  \n', '<br>\n'));
console.log('Wrote', cards.length, 'sheets with installation notes and part registers to', folder);
