// Lets the level editor list, open and save the plans in plans/, where each realm has a folder and each of its levels a folder in that.
// Used by tools/editor.mjs, on this computer only. A plan is known by its path without the ending: 03-thousand-lamps/waxworks/waxworks
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, rmdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { decode } from '../js/editor/storage.js';

const ending = '.cirrus.json', address = '/plans-folder/', limit = 60 * 1024 * 1024;
const word = '[\\p{L}\\p{N}][\\p{L}\\p{N}_-]{0,99}', named = new RegExp(`^(${word}/){0,2}${word}$`, 'u');
const artExt = /\.(png|jpe?g|webp|gif)$/i;
const artLabel = file => file.replace(artExt, '').replace(/[_-]+/g, ' ').trim();
// Says which version of a file somebody has. Git may change the line endings, which is not a new version.
const stampOf = text => createHash('sha256').update(text.replaceAll('\r\n', '\n')).digest('hex').slice(0, 20);

export function plansFolder(dir) {
  const path = name => join(dir, name + ending), known = new Map();
  function artOf(name) {
    if (!name.includes('/')) return [];
    const folder = name.slice(0, name.lastIndexOf('/')), stem = name.slice(name.lastIndexOf('/') + 1);
    try {
      return readdirSync(join(dir, folder), { withFileTypes: true })
        .filter(d => d.isFile() && artExt.test(d.name) && !d.name.endsWith('.map.jpg') && d.name !== stem + '.jpg')
        .map(d => d.name)
        .sort()
        .map(file => ({ file, name: artLabel(file), src: `/plans/${folder}/${encodeURIComponent(file)}` }));
    } catch { return []; }
  }
  function read(name) {
    let text;
    try { text = readFileSync(path(name), 'utf8'); } catch (e) { if (e.code === 'ENOENT') return null; throw e; }
    let doc = null;
    try { doc = JSON.parse(text); } catch { /* somebody may be half way through writing it */ }
    return { doc, stamp: stampOf(text), art: artOf(name) };
  }
  function entry(file) {
    const name = file.slice(0, -ending.length), { mtimeMs, size } = statSync(path(name)), old = known.get(name);
    if (old?.modified === mtimeMs && old.size === size) return old;
    const found = { file: name, name, modified: mtimeMs, size };
    try {
      const doc = decode(read(name).doc);
      Object.assign(found, { name: doc.name, site: doc.site, rooms: doc.items.filter(p => p.type === 'room').length,
        by: doc.notes.match(/Designed by:\s*([^.\n]{1,40})/)?.[1].trim() });
    } catch { found.broken = true; }
    known.set(name, found);
    return found;
  }
  const list = () => readdirSync(dir, { recursive: true }).map(f => f.replaceAll('\\', '/')).sort()
    .filter(f => f.endsWith(ending) && named.test(f.slice(0, -ending.length)))
    .flatMap(f => { try { return [entry(f)]; } catch { return []; } }); // gone since the folder was read

  function write(name, { doc, stamp }) {
    const plan = decode(doc), now = read(name);
    // The caller names the version it started from, so nobody's work is replaced unseen
    if (now && now.stamp !== stamp) return [409, now];
    const text = JSON.stringify(plan, null, 2) + '\n', part = path(name) + '.part';
    mkdirSync(dirname(part), { recursive: true });
    try {
      writeFileSync(part, text);
      renameSync(part, path(name)); // whole or not at all
    } finally { rmSync(part, { force: true }); }
    return [200, { stamp: stampOf(text) }];
  }

  function move(name, { to, stamp }) {
    if (!named.test(to)) throw Error('That is not the name of a plan.');
    const now = read(name);
    if (!now) throw Error('That plan is no longer in the folder.');
    if (now.stamp !== stamp) return [409, now];
    if (existsSync(path(to))) throw Error('There is already a plan of that name.');
    mkdirSync(dirname(path(to)), { recursive: true });
    renameSync(path(name), path(to));
    const next = join(dir, to + '.map.jpg'), map = [name + '.map.jpg', name + '.jpg'].map(f => join(dir, f)).find(f => existsSync(f)); // older maps were plain .jpg
    if (map && !existsSync(next)) renameSync(map, next);
    if (name.includes('/')) try { rmdirSync(dirname(path(name))); } catch { /* something else is in there, such as concept art */ }
    return [200, { stamp }];
  }

  // Answers a request about the folder. Returns false if it is about something else.
  return async function answer(req, res) {
    if (!req.url.startsWith(address)) return false;
    const reply = (code, body) => res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(body));
    try {
      // Other sites open in the same browser must not reach the folder
      const { host = '', origin } = req.headers;
      if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) || (origin && origin !== 'http://' + host)) return reply(403, { error: 'Not allowed.' }), true;
      const name = decodeURIComponent(req.url.slice(address.length).split('?')[0]);
      if (req.method === 'GET' && !name) return reply(200, list()), true;
      if (!named.test(name)) return reply(400, { error: 'That is not the name of a plan.' }), true;
      if (req.method === 'GET') {
        const found = read(name);
        return reply(...(!found ? [404, { error: 'That plan is no longer in the folder.' }] : found.doc ? [200, found] : [422, { error: 'That plan is not a complete file. Somebody may still be writing it.' }])), true;
      }
      if (!['PUT', 'POST'].includes(req.method) || !req.headers['content-type']?.startsWith('application/json')) return reply(405, { error: 'Not allowed.' }), true;
      const parts = [];
      let size = 0;
      for await (const part of req) {
        if ((size += part.length) > limit) return reply(413, { error: 'That plan is too large.' }), true;
        parts.push(part);
      }
      reply(...(req.method === 'PUT' ? write : move)(name, JSON.parse(Buffer.concat(parts))));
    } catch (e) { reply(500, { error: e.message }); }
    return true;
  };
}
