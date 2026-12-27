// Crown Run leaderboards. Cloudflare Worker with a D1 database.
//   POST /runs    { key, board, tier }                  -> { run }
//   POST /scores  { key, run, name, splits, version? }  -> { player, tier, ms }
//   POST /names   { key, name }                         -> { name }
//   GET  /scores?board=shelf.carry                      -> { board, scores }
// The game runs in the browser, so these checks stop careless cheating only.
import { cleanName } from '../js/player_name.js';

// Same routes as CROWNS in js/crown.js. tests/leaderboard.test.js compares them.
const trio = realm => ['a', 'b', 'ruler'].map(k => realm + '.' + k);
export const ROUTES = {
  shelf: trio('shelf'),
  orchards: trio('orchards'),
  ten: ['a', 'b', 'hunt', 'secret', 'ruler'].flatMap(k => ['shelf.' + k, 'orchards.' + k]),
};
const BOARDS = new Map(Object.entries(ROUTES).flatMap(([key, stops]) =>
  [[key + '.carry', stops], [key + '.relight', stops]]));

const DAY = 86400000;
export const RUN_LIFE = 30 * DAY; // a run can be resumed on another day
const COURT_MIN = 3000; // no court falls faster than this
const CLOCK_SLACK = 2000;
const MAX_TIER = 1001, MAX_BODY = 8192, TOP = 100;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
};
const reply = (data, status = 200, headers) => Response.json(data, { status, headers: { ...CORS, 'Cache-Control': 'no-store', ...headers } });

class Refusal extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const need = (ok, message, status = 400) => {
  if (!ok) throw new Refusal(status, message);
};
const whole = (n, low, high) => Number.isSafeInteger(n) && n >= low && n <= high;

function nameOf(body) {
  const name = cleanName(body.name);
  need(name, 'Names can use up to 20 letters, numbers and spaces.');
  return name;
}

async function playerId(key) {
  need(typeof key === 'string' && /^[\w-]{32,64}$/.test(key), 'Bad player key.');
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function readBody(request) {
  need(!(Number(request.headers.get('Content-Length')) > MAX_BODY), 'Too large.', 413);
  const text = await request.text();
  need(text.length <= MAX_BODY, 'Too large.', 413);
  let body = null;
  try {
    body = JSON.parse(text);
  } catch {}
  need(body && typeof body === 'object' && !Array.isArray(body), 'Expected a JSON object.');
  return body;
}

// The same rules resumeCrown applies to a saved run.
function total(splits, stops) {
  need(Array.isArray(splits) && splits.length === stops.length, 'The run is incomplete.');
  const sum = { ms: 0, hits: 0, flasks: 3 };
  for (const [i, s] of splits.entries()) {
    need(s && s.node === stops[i] && whole(s.ms, COURT_MIN, DAY) && whole(s.hits, 0, 1e6) &&
      whole(s.flasks, 0, sum.flasks) && Number.isFinite(s.health) && s.health > 0 && s.health <= 1, 'A court has an impossible time or count.');
    sum.ms += s.ms;
    sum.hits += s.hits;
    sum.flasks = s.flasks;
  }
  return sum;
}

async function startRun(db, body, now) {
  const player = await playerId(body.key);
  need(BOARDS.has(body.board), 'Unknown board.');
  need(whole(body.tier, 1, MAX_TIER), 'Bad tier.');
  const run = crypto.randomUUID();
  await db.batch([
    db.prepare('DELETE FROM runs WHERE started < ?').bind(now - RUN_LIFE),
    db.prepare('INSERT INTO runs (id, player, board, tier, started) VALUES (?, ?, ?, ?, ?)')
      .bind(run, player, body.board, body.tier, now),
  ]);
  return reply({ run }, 201);
}

async function submit(db, body, now) {
  const player = await playerId(body.key);
  const name = nameOf(body);
  need(body.version === undefined || (typeof body.version === 'string' && /^[\w.-]{1,40}$/.test(body.version)), 'Bad version.');
  need(typeof body.run === 'string' && body.run.length === 36, 'Bad run.');
  // Board and tier come from the start of the run, never from the submission.
  const run = await db.prepare('SELECT board, tier, started FROM runs WHERE id = ? AND player = ?').bind(body.run, player).first();
  need(run && now - run.started <= RUN_LIFE, 'This run is unknown, expired or already submitted.', 409);
  const { ms, hits, flasks } = total(body.splits, BOARDS.get(run.board));
  need(ms <= now - run.started + CLOCK_SLACK, 'The run is longer than the time since it began.');
  await db.batch([
    db.prepare('INSERT INTO players (id, name) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET name = excluded.name').bind(player, name),
    db.prepare(`INSERT INTO scores (player, board, tier, ms, hits, flasks, version, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (player, board) DO UPDATE SET tier = excluded.tier, ms = excluded.ms, hits = excluded.hits,
        flasks = excluded.flasks, version = excluded.version, at = excluded.at
      WHERE excluded.tier > scores.tier OR (excluded.tier = scores.tier AND excluded.ms < scores.ms)`)
      .bind(player, run.board, run.tier, ms, hits, flasks, body.version ?? null, now),
    db.prepare('DELETE FROM runs WHERE id = ?').bind(body.run),
  ]);
  return reply({ player, tier: run.tier, ms }, 201);
}

// Renames an existing player. A new one is added with their first score.
async function rename(db, body) {
  const player = await playerId(body.key), name = nameOf(body);
  await db.prepare('UPDATE players SET name = ? WHERE id = ?').bind(name, player).run();
  return reply({ name });
}

async function top(db, board) {
  need(BOARDS.has(board), 'Unknown board.');
  const { results } = await db.prepare(`SELECT s.player, p.name, s.tier, s.ms, s.hits, s.flasks, s.at
    FROM scores s JOIN players p ON p.id = s.player
    WHERE s.board = ? AND p.hidden = 0 ORDER BY s.tier DESC, s.ms, s.at LIMIT ?`).bind(board, TOP).all();
  return reply({ board, scores: results }, 200, { 'Cache-Control': 'public, max-age=30' });
}

export async function handle(request, env, now = Date.now()) {
  try {
    const url = new URL(request.url), route = request.method + ' ' + url.pathname;
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (route === 'GET /scores') return await top(env.DB, url.searchParams.get('board'));
    const post = { 'POST /runs': startRun, 'POST /scores': submit, 'POST /names': rename }[route];
    need(post, 'Not found.', 404);
    const { success } = await env.LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || 'local' });
    need(success, 'Too many requests. Try again in a minute.', 429);
    return await post(env.DB, await readBody(request), now);
  } catch (e) {
    if (e instanceof Refusal) return reply({ error: e.message }, e.status);
    console.error(e);
    return reply({ error: 'The leaderboard is unavailable.' }, 500);
  }
}
