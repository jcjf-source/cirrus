// Starts the level editor and opens it in the browser: npm run editor (add -- --no-open to leave the browser alone)
// The editor keeps its projects under the address it was opened from, so the port never changes.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { serve } from './files.mjs';

const port = 8001, page = `http://localhost:${port}/editor.html`;

function browse() {
  if (process.argv.includes('--no-open')) return;
  const [command, ...args] = { win32: ['cmd', '/c', 'start', '', page], darwin: ['open', page] }[process.platform] ?? ['xdg-open', page];
  spawn(command, args, { stdio: 'ignore', detached: true, windowsHide: true }).on('error', () => {}).unref();
}

const server = createServer(serve);
server.on('error', async e => {
  if (e.code !== 'EADDRINUSE') throw e;
  // Most likely it is already running in another window.
  const running = await fetch(page, { signal: AbortSignal.timeout(3000) }).then(r => r.ok && r.text(), () => '');
  if (running && running.includes('Cirrus · Level editor')) {
    console.log(`The level editor is already running: ${page}`);
    return browse();
  }
  console.error(`Another program is using port ${port}. Close it, then run this again.`);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => {
  console.log(`Level editor: ${page}\nThe game:     http://localhost:${port}/\nPress Ctrl+C to stop.`);
  browse();
});
