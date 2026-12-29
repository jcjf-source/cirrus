// Embed the game faces and their OFL notices in the portable editions.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const read = file => fs.readFileSync(path.resolve(here, file), 'utf8');
export const fonts = ['batang', 'dodum']
  .map((face, i) => {
    const prefix = '../../art/fonts/gowun-' + face;
    const weight = i ? 400 : 700;
    const url = ['latin', 'latin-ext'].map(sub => {
      const font = fs.readFileSync(path.resolve(here, prefix + '-' + sub + '-' + weight + '-normal.woff2'));
      return (
        '@font-face{font-family:' +
        face +
        ';font-weight:' +
        weight +
        ';src:url(data:font/woff2;base64,' +
        font.toString('base64') +
        ') format("woff2")' +
        (sub === 'latin-ext' ? ';unicode-range:U+0100-024F' : '') +
        '}'
      );
    });
    return '/* ' + read(prefix + '.OFL.txt') + ' */\n' + url.join('\n');
  })
  .join('\n');
