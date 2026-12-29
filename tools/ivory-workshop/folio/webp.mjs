// Store derived WebP copies beside the workshop export. Full-size PNGs
// stay untouched and can be supplied separately to the artists.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

export function encode(root, file) {
  const src = path.join(root, file);
  const out = path.join(root, 'webp', file.slice(0, -4) + '.webp');
  const info = fs.statSync(src);
  if (!fs.existsSync(out) || fs.statSync(out).mtimeMs < info.mtimeMs) {
    fs.mkdirSync(path.dirname(out), { recursive: true });
    execFileSync(
      process.env.MAGICK || 'magick',
      [src, '-strip', '-quality', file.startsWith('walk/') ? '84' : '87', out],
      { env: { ...process.env, MAGICK_THREAD_LIMIT: '1' } }
    );
  }
  return fs.readFileSync(out);
}

// Permit a conversion pass while the slower plates are still rendering.
export function prepare(root) {
  let done = 0;
  for (const sub of ['walk', 'plates']) {
    const folder = path.join(root, sub);
    if (!fs.existsSync(folder)) continue;
    for (const name of fs.readdirSync(folder, { recursive: true })) {
      if (!name.endsWith('.png') || name.endsWith('-paper.png')) continue;
      encode(root, sub + '/' + name);
      done++;
    }
  }
  return done;
}
