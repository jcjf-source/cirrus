import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { REGIONS } from '../js/atlas.js';
import { blank, room } from '../js/editor/plan.js';
import { brief, freeName, levelOf, levels, plansFolder as client, projects, same, settled } from '../js/editor/projects.js';
import { decode } from '../js/editor/storage.js';
import { REALMS } from '../js/realms.js';
import { plansFolder } from '../tools/plans.mjs';

const plan = (name, more) => ({ ...blank(name), items: [room(0, 0)], ...more });

test('every realm is a project with the twelve levels of the chart, and no two levels share a file', () => {
  assert.deepEqual(projects.map(p => p.name), REALMS.map(r => r.name));
  for (const p of projects) assert.deepEqual(p.levels.map(l => [l.site, l.name]), REGIONS[p.id].map(n => [n.id, n.name]));
  assert.equal(new Set([...levels.values()].map(l => l.file)).size, 144);
  assert.equal(levels.get('sea.ruler').file, '05-silent-sea/the-citadel/the-citadel');
  assert.equal(levels.get('lamps.arrival').file, '03-thousand-lamps/the-tithe-door/the-tithe-door');
  const notes = readdirSync(new URL('../plans/realms/', import.meta.url)).sort();
  assert.deepEqual(projects.slice(2).map(p => p.folder + '.md'), notes, 'a realm has one name for its notes and its plans');
  assert.match(brief(levels.get('lamps.a')), /Boss: Sister Wick/);
  assert.match(brief(levels.get('lamps.west')), /No boss\.\nJob: Survive two waves/);
});

test('a plan belongs to the level it names, or else to the one its file is named after', () => {
  assert.equal(levelOf({ site: 'lamps.tide', file: 'waxworks' }).name, 'The Spindle');
  assert.equal(levelOf({ file: 'waxworks' }).site, 'lamps.west');
  assert.equal(levelOf({ file: '03-thousand-lamps/waxworks/waxworks-2' }).site, 'lamps.west');
  assert.equal(levelOf({ file: '03-thousand-lamps/waxworks-2' }).site, 'lamps.west');
  assert.equal(levelOf({ file: '05-silent-sea/the-citadel' }).site, 'sea.ruler');
  assert.equal(levelOf({ file: 'the-citadel' }), undefined);
  assert.ok(settled('03-thousand-lamps/waxworks/waxworks-2', 'lamps.west'));
  for (const loose of ['waxworks', '03-thousand-lamps/waxworks']) assert.ok(!settled(loose, 'lamps.west'), loose);
  assert.equal(levelOf({ file: 'the-waxworks-example' }), undefined);
  assert.equal(levelOf({ site: 'nowhere.arrival' }), undefined);
  assert.equal(freeName('waxworks', ['waxworks', 'waxworks-2']), 'waxworks-3');
  const doc = decode(plan('A', { site: 'lamps.west' }));
  assert.equal(doc.site, 'lamps.west');
  assert.ok(!('site' in decode(plan('B'))));
  assert.throws(() => decode(plan('C', { site: '<b>' })));
});

test('the plans folder lists, opens and saves, and never replaces a version the editor has not seen', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'cirrus-plans-')), answer = plansFolder(dir);
  const server = createServer(async (req, res) => (await answer(req, res)) || res.writeHead(404).end());
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  t.after(() => { server.close(); server.closeAllConnections(); rmSync(dir, { recursive: true, force: true }); });
  const home = `http://127.0.0.1:${server.address().port}`;
  const folder = client((url, options) => fetch(home + '/plans-folder/' + url.href.split('/plans-folder/')[1], options));

  writeFileSync(join(dir, 'broken.cirrus.json'), '{"format":');
  writeFileSync(join(dir, 'notes.md'), 'Not a plan');
  const first = plan('Waxworks', { notes: 'Designed by: Claude. Hot.' });
  const { stamp } = await folder.write('waxworks', first, null);
  const list = await folder.list();
  assert.equal(folder.ready, true);
  assert.deepEqual(list.map(r => [r.file, r.name, r.rooms, r.by, !!r.broken]), [['broken', 'broken', undefined, undefined, true], ['waxworks', 'Waxworks', 1, 'Claude', false]]);
  await assert.rejects(folder.read('broken'), /not a complete file/);
  await assert.rejects(folder.read('missing'), /no longer/);

  const opened = await folder.read('waxworks');
  assert.equal(opened.stamp, stamp);
  assert.ok(same(opened.doc, first));
  const file = join(dir, 'waxworks.cirrus.json');
  writeFileSync(file, readFileSync(file, 'utf8').replaceAll('\n', '\r\n'));
  assert.equal((await folder.read('waxworks')).stamp, stamp, 'line endings are not a change');

  // Somebody else saves while it is open
  writeFileSync(file, JSON.stringify(plan('Theirs')));
  const { conflict } = await folder.write('waxworks', first, stamp);
  assert.equal(conflict.doc.name, 'Theirs');
  assert.equal(JSON.parse(readFileSync(file)).name, 'Theirs');
  assert.ok((await folder.write('waxworks', first, null)).conflict, 'a new level does not land on an old one');
  assert.ok((await folder.write('waxworks', first, conflict.stamp)).stamp);
  assert.equal(JSON.parse(readFileSync(file)).name, 'Waxworks');

  await assert.rejects(folder.write('waxworks', { ...first, items: [{}] }, stamp));
  // Into the folder of its level, with its map and beside the concept art
  const home2 = '03-thousand-lamps/waxworks/waxworks', { stamp: last } = await folder.read('waxworks');
  writeFileSync(join(dir, 'waxworks.jpg'), 'picture');
  assert.ok((await folder.move('waxworks', home2, 'old')).conflict);
  assert.equal((await folder.move('waxworks', home2, last)).stamp, last);
  await assert.rejects(folder.move(home2, 'broken', last), /already/);
  await assert.rejects(folder.move(home2, '../out', last), /name of a plan/);
  assert.deepEqual((await folder.list()).map(r => r.file), [home2, 'broken']);
  const art = join(dir, '03-thousand-lamps/waxworks/painting.png');
  writeFileSync(art, 'art');
  assert.deepEqual(readdirSync(join(art, '..')).sort(), ['painting.png', 'waxworks.cirrus.json', 'waxworks.map.jpg']);
  assert.deepEqual((await folder.read(home2)).art, [{ file: 'painting.png', name: 'painting', src: '/plans/03-thousand-lamps/waxworks/painting.png' }]);
  const withRef = { ...first, items: [{ ...first.items[0], refs: [{ file: 'painting.png' }] }] };
  assert.deepEqual(decode(withRef).items[0].refs, [{ file: 'painting.png' }]);
  assert.throws(() => decode({ ...first, items: [{ ...first.items[0], refs: [{ file: '../painting.png' }] }] }));
  // Out again: the art stays, and a folder left empty goes
  const other = '03-thousand-lamps/the-spindle/the-spindle';
  await folder.move(home2, other, last);
  assert.deepEqual(readdirSync(join(art, '..')), ['painting.png']);
  assert.deepEqual(readdirSync(join(dir, '03-thousand-lamps/the-spindle')).sort(), ['the-spindle.cirrus.json', 'the-spindle.map.jpg']);
  await folder.move(other, home2, last);
  assert.deepEqual(readdirSync(join(dir, '03-thousand-lamps')), ['waxworks']);
  assert.ok((await folder.write('05-silent-sea/the-citadel/the-citadel', first, null)).stamp, 'the first plan of a level makes its folder');
  for (const name of ['../out', '.hidden', 'a/b/c/d', '../a/b', 'a/../b', 'a/..', 'a\\b', 'a.b']) await assert.rejects(folder.write(name, first, null), /name of a plan/);
  assert.deepEqual(readdirSync(dir).sort(), ['03-thousand-lamps', '05-silent-sea', 'broken.cirrus.json', 'notes.md']);

  // Another website open in the same browser
  const status = headers => new Promise(ok => request(home + '/plans-folder/', { headers }, res => { res.resume(); ok(res.statusCode); }).end());
  assert.equal(await status({}), 200);
  assert.equal(await status({ origin: 'https://example.com' }), 403);
  assert.equal(await status({ host: 'example.com' }), 403);
});

test('concept art kept in the folder of a level stays off GitHub, and its plans do not', t => {
  const home = 'plans/03-thousand-lamps/', level = home + 'the-tithe-door/';
  const kept = ['the-tithe-door.cirrus.json', 'the-tithe-door-2.cirrus.json', 'the-tithe-door.map.jpg', 'notes.md'].map(f => level + f);
  const art = ['painting.png', 'the-tithe-door.jpg', 'mood.webp', 'sheet.psd', 'art/hall.png'].map(f => level + f).concat(home + 'realm.png');
  const git = spawnSync('git', ['check-ignore', '--no-index', '--stdin'], { cwd: new URL('..', import.meta.url), input: [...kept, ...art].join('\n'), encoding: 'utf8' });
  if (git.error || git.status > 1) return t.skip('git is not here');
  assert.deepEqual(git.stdout.trim().split(/\r?\n/).sort(), art.sort());
});
