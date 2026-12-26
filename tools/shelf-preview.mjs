// Local preview for the artist and gameplay worktrees. Both folders stay
// read-only. Serve the gameplay checkout except for the four models and the
// code that loads/animates them. No bundler or package install required.
import { createServer } from 'node:http';
import { createReadStream, existsSync, realpathSync } from 'node:fs';
import { resolve, sep, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const ids = ['pascal', 'doves', 'parasol', 'guest'];
const models = [
  'js/bosses.js', 'js/boss_shelf.js', 'js/shelfcues.js', 'js/shelfrig.js', 'js/shelfmaps.js',
  'js/host.js', 'js/limbs.js', ...ids.flatMap((id) => ['js/mesh/boss_' + id + '.js', 'art/boss/' + id + '.webp']),
];
const types = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg',
};

export function preview(artDir) {
  const game = realpathSync(root), art = realpathSync(artDir || root);
  const missing = models.filter((name) => !existsSync(resolve(art, name)));
  if (missing.length) throw Error('Missing Shelf art in ' + art + '\n' + missing.join('\n'));
  const useArt = new Set(models);
  return createServer((req, res) => {
    if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end();
    const url = req.url.split('?')[0], name = url === '/' ? 'index.html' : url.slice(1);
    const type = types[extname(name)];
    if (!type || !/^(index\.html|style\.css|firmament\.css|(?:art|music|js|tools)\/[a-z0-9_./-]+)$/i.test(name)
        || name.split('/').some((p) => p.startsWith('.'))) return res.writeHead(404).end();
    const dir = useArt.has(name) ? art : game;
    let file;
    try { file = realpathSync(resolve(dir, name)); }
    catch { return res.writeHead(404).end(); }
    if (!file.startsWith(dir + sep)) return res.writeHead(404).end();
    res.setHeader('Content-Type', type);
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'HEAD') return res.end();
    const stream = createReadStream(file);
    stream.on('error', () => res.destroy());
    res.once('close', () => stream.destroy());
    stream.pipe(res);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.argv[3] || 8011);
  const server = preview(process.argv[2]);
  server.listen(port, '127.0.0.1', () => {
    for (const id of ids) console.log('http://127.0.0.1:' + server.address().port + '/?dev=' + id);
  });
}
