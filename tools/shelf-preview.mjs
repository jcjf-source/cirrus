// Local preview for the artist and gameplay worktrees. Both folders stay
// read-only. Keep the gameplay loader and the Guest's added vault pose here.
// The Shelf bosses are required. The Orchard and local rigs are optional groups.
import { createServer } from 'node:http';
import { createReadStream, existsSync, realpathSync } from 'node:fs';
import { resolve, sep, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const shelf = ['pascal', 'doves', 'parasol', 'guest'], orchards = ['widow', 'pippin'];
const models = (ids) => ids.flatMap((id) => ['js/mesh/boss_' + id + '.js', 'art/boss/' + id + '.webp']);
const shelfArt = [
  'js/shelfcues.js', 'js/shelfrig.js', 'js/shelfmaps.js', 'js/host.js', 'js/limbs.js', ...models(shelf),
];
const orchardArt = [
  'js/orchardbody.js', 'js/orchardmaps.js', 'js/orchardrig.js', 'js/boss_widow.js', 'js/boss_pippin.js',
  'js/trellis.js', 'js/mesh/trellis.js', 'art/boss/trellis.webp', ...models(orchards),
];
const locals = ['keeper', 'mason', 'usher', 'runner', 'gardener'];
const localArt = [
  'js/locals.js', 'js/localrig.js',
  ...locals.flatMap((id) => ['js/mesh/foe_' + id + '.js', 'art/foe/' + id + '.webp']),
];
const types = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg',
};

export function preview(artDir) {
  const game = realpathSync(root), art = realpathSync(artDir || root);
  const available = (name) => existsSync(resolve(art, name));
  const missing = shelfArt.filter((name) => !available(name));
  if (missing.length) throw Error('Missing Shelf art in ' + art + '\n' + missing.join('\n'));
  // Keep the complete set of rig, attachments, mesh and texture together.
  const useArt = new Set(shelfArt);
  for (const group of [orchardArt, localArt]) {
    if (group.every(available)) for (const path of group) useArt.add(path);
  }
  return createServer((req, res) => {
    if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end();
    const url = req.url.split('?')[0], name = url === '/' ? 'index.html' : url.slice(1);
    const type = types[extname(name)];
    if (!type || !/^(index\.html|style\.css|firmament\.css|concept-art\/(?:items\/turnaround_sword|hero\/turnaround_set)_[a-z0-9_-]+\.jpg|(?:art|music|js|tools)\/[a-z0-9_./-]+)$/i.test(name)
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
    console.log('Click Practice, then press O to see the whole court. Add &wide to start in Wide view.');
    const ids = [...shelf, 'aurelienne', ...orchards, 'gleaner', 'banquet', 'stag',
      ...locals, 'fountain', 'cherub', 'maw', 'graft', 'trellis', 'shelf.clue', 'orchards.clue'];
    for (const id of ids) console.log('http://127.0.0.1:' + server.address().port + '/?dev=' + id);
  });
}
