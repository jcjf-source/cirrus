import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { CROWNS, newRun, resumeCrown } from '../js/crown.js';
import { NODES } from '../js/atlas.js';
import { newAccount } from '../js/saves.js';
import { KEEP, Leaderboard, boardOf } from '../js/leaderboard.js';
import { cleanName } from '../js/player_name.js';
import { ROUTES, RUN_LIFE, handle } from '../server/scores.js';

const schema = readFileSync(new URL('../server/schema.sql', import.meta.url), 'utf8');
const KEY = 'a'.repeat(32), OTHER = 'b'.repeat(32), T0 = 1_800_000_000_000;

// The few D1 calls the Worker makes, over the SQLite built into Node.
function setup() {
  const sql = new DatabaseSync(':memory:');
  sql.exec(schema);
  sql.exec(schema);
  const bound = (text, args) => ({
    first: async () => sql.prepare(text).get(...args) ?? null,
    all: async () => ({ results: sql.prepare(text).all(...args) }),
    run: () => sql.prepare(text).run(...args),
  });
  const env = {
    DB: { prepare: text => ({ bind: (...args) => bound(text, args) }), batch: async list => list.map(q => q.run()) },
    LIMIT: { limit: async () => ({ success: !env.busy }) },
  };
  const call = async (method, path, body, now = T0) => {
    const r = await handle(new Request('https://scores.test' + path, { method, body: body && JSON.stringify(body) }), env, now);
    return { status: r.status, headers: r.headers, ...(r.status === 204 ? {} : await r.json()) };
  };
  return { sql, env, call };
}
const splits = (route, ms = 60000, extra) => ROUTES[route].map(node => ({ node, ms, hits: 1, health: 0.5, flasks: 2, ...extra }));

async function play({ call }, { key = KEY, name = 'Pascal', tier = 1, ms = 60000, board = 'shelf.carry', at = T0 } = {}) {
  const { run } = await call('POST', '/runs', { key, board, tier }, at);
  return call('POST', '/scores', { key, run, name, splits: splits(board.split('.')[0], ms) }, at + 3600000);
}

test('the server ranks the same routes the game plays', () => {
  assert.deepEqual(ROUTES, Object.fromEntries(Object.entries(CROWNS).map(([k, r]) => [k, r.stops])));
});

test('boards rank by tier, then time, and keep only the best run of each player', async () => {
  const env = setup();
  assert.equal((await play(env, { tier: 2, ms: 60000 })).status, 201);
  await play(env, { tier: 1, ms: 10000 });
  await play(env, { tier: 2, ms: 70000 });
  await play(env, { key: OTHER, name: 'Dame Parasol', tier: 2, ms: 50000 });
  await play(env, { key: OTHER, name: 'Dame Parasol', board: 'ten.relight' });
  let { scores } = await env.call('GET', '/scores?board=shelf.carry');
  assert.deepEqual(scores.map(s => [s.name, s.tier, s.ms, s.hits, s.flasks]),
    [['Dame Parasol', 2, 150000, 3, 2], ['Pascal', 2, 180000, 3, 2]]);
  await play(env, { tier: 3, ms: 90000, name: 'Pascal II' });
  ({ scores } = await env.call('GET', '/scores?board=shelf.carry'));
  assert.deepEqual(scores.map(s => [s.name, s.tier]), [['Pascal II', 3], ['Dame Parasol', 2]]);
  assert.equal((await env.call('GET', '/scores?board=ten.relight')).scores.length, 1);
  assert.ok(!JSON.stringify(scores).includes(KEY));
});

test('a hidden player stays off the board after another run', async () => {
  const env = setup();
  const { player } = await play(env);
  env.sql.prepare('UPDATE players SET hidden = 1 WHERE id = ?').run(player);
  await play(env, { tier: 5, name: 'Back again' });
  assert.deepEqual((await env.call('GET', '/scores?board=shelf.carry')).scores, []);
});

test('a run counts once, for its own player, within its lifetime', async () => {
  const { call } = setup();
  const { run } = await call('POST', '/runs', { key: KEY, board: 'shelf.carry', tier: 1 });
  const body = { key: KEY, run, name: 'Pascal', splits: splits('shelf') };
  assert.equal((await call('POST', '/scores', { ...body, key: OTHER }, T0 + 3600000)).status, 409);
  assert.equal((await call('POST', '/scores', body, T0 + RUN_LIFE + 1)).status, 409);
  assert.equal((await call('POST', '/scores', body, T0 + 3600000)).status, 201);
  assert.equal((await call('POST', '/scores', body, T0 + 3600000)).status, 409);
});

test('impossible runs are refused', async () => {
  const { call } = setup();
  const { run } = await call('POST', '/runs', { key: KEY, board: 'shelf.carry', tier: 1 });
  const send = (list, now = T0 + 3600000) => call('POST', '/scores', { key: KEY, run, name: 'Pascal', splits: list }, now);
  assert.equal((await send(splits('shelf'), T0 + 100000)).status, 400);
  for (const bad of [null, [], splits('orchards'), splits('shelf').slice(1), splits('shelf', 100), splits('shelf', 60000.5),
    splits('shelf', 60000, { health: 0 }), splits('shelf', 60000, { flasks: 4 }), splits('shelf', 60000, { hits: -1 }),
    splits('shelf').map((s, i) => ({ ...s, flasks: i }))])
    assert.equal((await send(bad)).status, 400);
  assert.equal((await send(splits('shelf'), T0 + 180000)).status, 201);
  for (const bad of [{ board: 'shelf' }, { board: 'constructor' }, { tier: 0 }, { tier: 1002 }, { tier: 1.5 }, { key: 'short' }])
    assert.equal((await call('POST', '/runs', { key: KEY, board: 'shelf.carry', tier: 1, ...bad })).status, 400);
});

test('names allow many scripts and refuse markup', () => {
  assert.equal(cleanName('  Dame   Parasol '), 'Dame Parasol');
  for (const ok of ['Zoë', "O'Neil", '하늘', 'नमस्ते', 'x_1.b-2']) assert.equal(cleanName(ok), ok.normalize('NFKC'));
  for (const bad of ['', '   ', '<b>hi</b>', 'a&b', 'x'.repeat(21), 'a' + '\u0301'.repeat(9), 'a\nb', '\u202Eabc', 7, null])
    assert.equal(cleanName(bad), null);
});

test('limits, preflight, large bodies and unknown paths', async () => {
  const { env, call } = setup();
  const pre = await call('OPTIONS', '/scores');
  assert.equal(pre.status, 204);
  assert.equal(pre.headers.get('Access-Control-Allow-Origin'), '*');
  assert.equal((await call('POST', '/runs', { pad: 'x'.repeat(9000) })).status, 413);
  assert.equal((await call('GET', '/')).status, 404);
  env.busy = true;
  assert.equal((await call('POST', '/runs', { key: KEY, board: 'shelf.carry', tier: 1 })).status, 429);
  assert.equal((await call('GET', '/scores?board=shelf.carry')).status, 200);
});

// The game's own client, wired straight to the server.
function client(env, kept = new Map()) {
  const storage = { getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) };
  const net = { at: T0, down: false, sent: 0 };
  const send = async (url, init) => {
    net.sent++;
    if (net.down) throw TypeError('Failed to fetch');
    return handle(new Request(url, { method: init.method, body: init.body }), env.env, net.at);
  };
  return { kept, net, board: new Leaderboard({ base: 'https://scores.test', storage, send }) };
}
function win(run) {
  run.splits = splits(run.key);
  run.state = 'complete';
  return run;
}

test('a finished run waits for a name, then posts once', async () => {
  const env = setup(), { board, net, kept } = client(env), run = newRun('shelf', 2, true);
  await board.start(run);
  assert.equal(run.ticket.length, 36);
  net.at += 3600000;
  await board.finish(win(run));
  assert.ok(board.waiting(run));
  assert.deepEqual(await board.top(boardOf(run)), []);
  await assert.rejects(board.rename('<b>'), /20 letters/);
  await board.rename('  Pascal ');
  assert.ok(!board.waiting(run));
  const [score] = await board.top('shelf.relight');
  assert.deepEqual([score.name, score.tier, score.ms], ['Pascal', 3, 180000]);
  assert.equal(score.player, board.read().player);
  await board.rename('Dame Parasol');
  assert.equal((await board.top('shelf.relight'))[0].name, 'Dame Parasol');
  assert.equal(client(env, kept).board.read().key, board.read().key);
  await board.rename('');
  assert.equal(board.read().name, '');
});

test('no connection never throws, and a finished run is sent later', async () => {
  const env = setup(), { board, net } = client(env), run = newRun('shelf', 0, false);
  await board.rename('Pascal');
  await board.start(run);
  net.at += 3600000;
  net.down = true;
  await board.finish(win(run));
  assert.ok(board.waiting(run));
  const lost = newRun('shelf', 0, false);
  await board.start(lost);
  assert.equal(lost.ticket, undefined);
  await board.finish(win(lost));
  net.down = false;
  await Promise.all([board.flush(), board.flush()]);
  assert.ok(!board.waiting(run));
  assert.equal((await board.top('shelf.carry')).length, 1);
});

test('refused runs and full or damaged storage cannot trap the queue', async () => {
  const env = setup(), { board, kept } = client(env), run = newRun('shelf', 0, false);
  kept.set(KEEP, '{broken');
  await board.rename('Pascal');
  await board.start(run);
  await board.finish(win(run)); // finished before its fights could have taken place
  assert.ok(!board.waiting(run));
  assert.equal(board.refused.run, run.ticket);
  board.storage = { getItem: () => kept.get(KEEP), setItem: () => { throw Error('full'); } };
  const again = newRun('shelf', 0, false);
  await board.start(again);
  await board.finish(win(again));
  assert.ok(!board.waiting(again));
});

test('the boards stay off without an address', async () => {
  const { board, net } = client(setup()), run = newRun('shelf', 0, false);
  board.base = '';
  await board.start(run);
  await board.finish(win(run));
  assert.equal(net.sent, 0);
});

test('a run resumed from the save keeps its ticket', () => {
  const { chart, heroes: [hero] } = newAccount();
  for (const id of ROUTES.shelf) chart.records[id] = 1;
  const crownStop = { key: 'shelf', tier: 0, relight: false, splits: splits('shelf').slice(0, 1), ticket: 't'.repeat(36) };
  Object.assign(hero, { first: false, finished: true, length: 0, node: 'shelf.a', boss: NODES['shelf.a'].boss, sun: 'carry', crownStop });
  assert.equal(resumeCrown(chart, hero).ticket, crownStop.ticket);
  delete crownStop.ticket;
  assert.ok(!('ticket' in resumeCrown(chart, hero)));
});
