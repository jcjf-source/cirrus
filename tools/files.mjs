// Hands out the files of this folder to a browser on this computer, for tools/editor.mjs and tools/plan.mjs.
import { createReadStream, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url)).replace(/[\\/]$/, '');
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.wav': 'audio/wav',
};

export function serve(req, res) {
  const end = code => res.writeHead(code).end();
  if (!['GET', 'HEAD'].includes(req.method)) return end(405);
  let file, stat;
  try {
    const path = decodeURIComponent(req.url.split('?')[0]);
    if (/[\\/]\./.test(path)) return end(404); // no hidden folders, and no way up
    file = resolve(root, '.' + path);
    if (file !== root && !file.startsWith(root + sep)) return end(404);
    stat = statSync(file);
    if (stat.isDirectory()) {
      if (!path.endsWith('/')) return res.writeHead(301, { Location: path + '/' }).end();
      stat = statSync(file = resolve(file, 'index.html'));
    }
  } catch { return end(404); }
  res.writeHead(200, { 'Content-Type': mime[extname(file).toLowerCase()] ?? 'application/octet-stream', 'Content-Length': stat.size, 'Cache-Control': 'no-cache' });
  if (req.method === 'HEAD') return res.end();
  createReadStream(file).on('error', () => res.destroy()).pipe(res);
}
