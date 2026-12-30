// Starts the level editor and opens it in the browser: npm run editor (add -- --no-open to leave the browser alone)
// It opens and saves the levels in plans/. The rest it keeps in the browser under this address, so the port never changes.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { root, serve } from './files.mjs';
import { plansFolder } from './plans.mjs';

const port = 8001, page = `http://localhost:${port}/editor.html`;

function browse() {
  if (process.argv.includes('--no-open')) return;
  const [command, ...args] = { win32: ['cmd', '/c', 'start', '', page], darwin: ['open', page] }[process.platform] ?? ['xdg-open', page];
  spawn(command, args, { stdio: 'ignore', detached: true, windowsHide: true }).on('error', () => {}).unref();
}

const plans = plansFolder(join(root, 'plans'));
const server = createServer(async (req, res) => (await plans(req, res)) || serve(req, res));
server.on('error', async e => {
  if (e.code !== 'EADDRINUSE') throw e;
  // Most likely it is already running in another window.
  const running = await fetch(page, { signal: AbortSignal.timeout(3000) }).then(r => r.ok && r.text(), () => '');
  if (running && running.includes('Cirrus · Level editor')) {
    const folder = await fetch(`http://localhost:${port}/plans-folder/`, { signal: AbortSignal.timeout(3000) }).then(r => r.ok, () => false);
    console.log(`The level editor is already running: ${page}`);
    if (!folder) console.log('It is an older one that cannot open the plans folder. Press Ctrl+C in its window, then run this again.');
    return browse();
  }
  console.error(`Another program is using port ${port}. Close it, then run this again.`);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => {
  console.log(`Level editor: ${page}\nThe game:     http://localhost:${port}/\nPress Ctrl+C to stop.`);
  browse();
});
