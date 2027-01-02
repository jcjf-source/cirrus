// A process of the playtest lab. tools/playtest-lab.mjs starts several, so that runs are played side by side.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

// The game asks for its files over the network. Here they come from this folder, and nothing else is reachable.
globalThis.fetch = async address => {
  const url = String(address?.url ?? address).split('?')[0];
  if (!url.startsWith('file:')) throw Error('No network in the playtest lab: ' + url);
  try { return new Response(await readFile(fileURLToPath(url))); } catch { return new Response('', { status: 404 }); }
};
// Without a picture some art cannot be prepared. The game then carries on with plain shapes, as it does on a bad connection.
process.on('unhandledRejection', () => {});

await import('../headless.mjs'); // before anything in js/ is so much as read
console.log = console.warn = console.error = () => {};
const { play } = await import('./play.mjs');
const { catalogue, make } = await import('./books.mjs');
const commands = { catalogue, make, play };

let queue = Promise.resolve();
process.on('message', ({ id, command, data }) => {
  queue = queue.then(async () => {
    try {
      process.send({ id, value: await commands[command](data) });
    } catch (e) {
      process.send({ id, error: e.message || String(e), stack: String(e.stack || '').split('\n').slice(1, 5).map(l => l.trim()).join('\n') });
    }
  });
});
process.on('disconnect', () => process.exit());
process.send({ hello: true });
