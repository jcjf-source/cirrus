// Starts the playtest lab and opens it in the browser: npm run playtest (add -- --no-open to leave the browser alone)
// Builds and results are kept in tools/playtest-lab/data, on this computer only.
import { execFileSync, fork, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { root, serve } from './files.mjs';

const port = 8002, page = `http://localhost:${port}/tools/playtest-lab/`, api = '/playtest-api/';
const script = fileURLToPath(new URL('./playtest-lab/worker.mjs', import.meta.url));
const data = join(root, 'tools', 'playtest-lab', 'data'), runs = join(data, 'runs'), shelf = join(data, 'builds.json');
const START = 120000, LONGEST = 240000; // how long a process may take to start, and to play one run
const RETIRE = 40; // runs before a process is replaced, so that memory cannot pile up
const most = Math.max(1, Math.floor(availableParallelism() / 2));
mkdirSync(runs, { recursive: true });

function keep(file, value) {
  const part = file + '.part';
  writeFileSync(part, JSON.stringify(value));
  renameSync(part, file); // whole or not at all
}
const load = (file, other) => existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : other;

/* ---------- processes ---------- */
class Worker {
  constructor() {
    this.played = 0;
    this.last = '';
    this.count = 0;
    this.waiting = null;
    this.said = '';
    this.child = fork(script, [], { stdio: ['ignore', 'ignore', 'pipe', 'ipc'] });
    this.child.stderr.on('data', d => { this.said = (this.said + d).slice(-1500); });
    this.ready = new Promise((ok, no) => {
      const late = setTimeout(() => { this.kill(); no(Error('The game took too long to start')); }, START);
      this.child.on('message', m => {
        if (m.hello) return clearTimeout(late), ok();
        const w = this.waiting;
        if (!w || m.id !== w.id) return;
        this.waiting = null;
        clearTimeout(w.late);
        if (m.error) w.no(Object.assign(Error(m.error), { where: m.stack }));
        else w.ok(m.value);
      });
      const gone = why => {
        this.dead = true;
        clearTimeout(late);
        const e = Object.assign(Error(why), { where: this.said.trim() });
        no(e);
        if (this.waiting) {
          clearTimeout(this.waiting.late);
          this.waiting.no(e);
          this.waiting = null;
        }
      };
      this.child.on('exit', code => gone(this.reason || `The game process stopped (${code})`));
      this.child.on('error', e => gone(e.message));
    });
    this.ready.catch(() => {}); // whoever asks for something hears about it
  }
  async ask(command, value, limit = START) {
    await this.ready;
    return new Promise((ok, no) => {
      const id = ++this.count;
      const late = setTimeout(() => this.kill('The run did not finish in time and was stopped'), limit);
      this.waiting = { id, ok, no, late };
      this.child.send({ id, command, data: value });
    });
  }
  kill(reason) {
    this.reason = reason;
    this.dead = true;
    this.child.kill();
  }
}

// One process answers the page, one question at a time
let desk, line = Promise.resolve(), book;
function ask(command, value) {
  const answer = line.then(() => {
    if (!desk || desk.dead) desk = new Worker();
    return desk.ask(command, value);
  });
  line = answer.catch(() => {});
  return answer;
}
const catalogue = () => (book ??= ask('catalogue').catch(e => { book = null; throw e; }));

/* ---------- a run ---------- */
let now = null;
const version = () => {
  try { return execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: root, encoding: 'utf8', windowsHide: true }).trim(); } catch { return ''; }
};
const whole = (v, lo, hi, what) => {
  if (!Number.isInteger(v) || v < lo || v > hi) throw Error(`${what}: a whole number from ${lo} to ${hi}`);
  return v;
};
const part = (v, hi, what) => {
  if (!Number.isFinite(v) || v < 0 || v > hi) throw Error(`${what}: a number from 0 to ${hi}`);
  return v;
};

async function begin(wish) {
  if (now?.running) throw Error('A run is already under way');
  const { levels, bosses } = await catalogue(), known = new Map([...levels, ...bosses].map(t => [t.id, t]));
  const builds = load(shelf, []).filter(b => wish.builds?.includes(b.id)), targets = (wish.targets || []).filter(id => known.has(id) && !known.get(id).why);
  if (!builds.length) throw Error('Choose at least one build');
  if (!targets.length) throw Error('Choose at least one level or boss');
  const skills = (wish.skills || []).map(s => ({ id: String(s.id), name: String(s.name).slice(0, 30), dodge: part(s.dodge, 1, 'Dodging'), perfect: part(s.perfect, 1, 'Perfect releases'),
    reaction: part(s.reaction, 5, 'Reaction'), drink: part(s.drink, 1, 'Flask') }));
  if (!skills.length) throw Error('Choose at least one skill level');
  if (now?.running) throw Error('A run is already under way');
  const setup = { repeats: whole(wish.repeats, 1, 50, 'Repeats'), lives: whole(wish.lives, 1, 50, 'Deaths before giving up'), tier: whole(wish.tier, 1, 13, 'Tier'), match: !!wish.match,
    workers: whole(wish.workers, 1, most, 'Side by side') };
  const jobs = [];
  for (const target of targets) for (const b of builds) for (const skill of skills) for (let seed = 1; seed <= setup.repeats; seed++) jobs.push({ build: b.id, target, skill: skill.id, seed });
  if (jobs.length > 20000) throw Error('That is more than 20,000 runs. Choose fewer builds, levels or repeats.');
  const id = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
  const run = { id, name: String(wish.name || '').trim().slice(0, 80), started: Date.now(), ended: null, version: version(), setup, skills, builds,
    targets: targets.map(t => known.get(t)), total: jobs.length, rows: [] };
  now = { run, running: true, stopped: false, jobs, workers: new Set(), lasts: new Map(), saved: 0 };
  keep(join(runs, id + '.json'), run);
  const mine = now;
  Promise.all(Array.from({ length: Math.min(setup.workers, jobs.length) }, (_, i) => labour(mine, i))).finally(() => {
    run.ended = Date.now();
    run.stopped = mine.stopped;
    mine.running = false;
    keep(join(runs, id + '.json'), run);
  }).catch(e => { mine.problem = e.message; });
  return id;
}

// A level takes long to load and little time to play, so a process stays with its level as long as it can
function next(job, me) {
  const { jobs, lasts } = job, mine = lasts.get(me), others = new Set([...lasts].filter(([k]) => k !== me).map(([, t]) => t));
  let i = jobs.findIndex(j => j.target === mine);
  if (i < 0) i = jobs.findIndex(j => !others.has(j.target));
  if (i < 0 && jobs.length) i = 0;
  if (i < 0) return null;
  const [found] = jobs.splice(i, 1);
  lasts.set(me, found.target);
  return found;
}

async function labour(job, me) {
  const { run } = job, builds = new Map(run.builds.map(b => [b.id, b.build])), skills = new Map(run.skills.map(s => [s.id, s]));
  let worker = null, failures = 0;
  const drop = () => {
    if (!worker) return;
    job.workers.delete(worker);
    if (!worker.dead) worker.kill();
    worker = null;
  };
  while (!job.stopped) {
    const task = next(job, me);
    if (!task) break;
    if (!worker || worker.dead || worker.played >= RETIRE) {
      drop();
      job.workers.add((worker = new Worker()));
    }
    const start = Date.now(), { lives, tier, match } = run.setup;
    let row;
    try {
      const value = await worker.ask('play', { build: builds.get(task.build), target: task.target, skill: skills.get(task.skill), seed: task.seed, lives, tier, match }, LONGEST);
      row = { ...task, ...value };
      failures = 0;
    } catch (e) {
      if (job.stopped) break;
      row = { ...task, result: 'error', error: e.message, where: e.where || '' };
      failures++;
    }
    worker.played++;
    row.took = Date.now() - start;
    run.rows.push(row);
    if (Date.now() - job.saved > 4000) {
      job.saved = Date.now();
      keep(join(runs, run.id + '.json'), run);
    }
    // Nothing works at all, for example because of a mistake in the game's files
    if (failures >= 12 && run.rows.every(r => r.result === 'error')) {
      job.problem = 'Every run failed, so the rest was called off. Last message: ' + row.error;
      stop(job);
    }
  }
  drop();
}

function stop(job = now) {
  if (!job?.running) return;
  job.stopped = true;
  job.jobs.length = 0;
  for (const w of job.workers) w.kill('Stopped');
}

/* ---------- what the page asks for ---------- */
const summary = ({ id, name, started, ended, version: v, builds, targets, total, rows, stopped }) =>
  ({ id, name, started, ended, version: v, builds: builds.length, targets: targets.length, total, done: rows.length, stopped: !!stopped });
const named = id => {
  if (!/^\d{14}$/.test(id)) throw Error('There is no such run');
  return join(runs, id + '.json');
};

async function answer(method, path, body) {
  const [what, id] = path.split('/');
  switch (method + ' ' + what) {
    case 'GET catalogue': return { ...await catalogue(), workers: most, usual: Math.min(4, most) };
    case 'GET builds': return load(shelf, []);
    case 'PUT builds': {
      if (!Array.isArray(body) || body.length > 500 || body.some(b => typeof b?.id !== 'string' || typeof b.name !== 'string' || !b.build?.path)) throw Error('That is not a list of builds');
      keep(shelf, body);
      return { ok: true };
    }
    case 'POST make': return ask('make', body);
    case 'POST run': return { id: await begin(body) };
    case 'POST stop': stop(); return { ok: true };
    case 'GET state': return now ? { id: now.run.id, running: now.running, stopped: now.stopped, done: now.run.rows.length, total: now.run.total, started: now.run.started,
      failed: now.run.rows.filter(r => r.result === 'error').length, problem: now.problem || '' } : { running: false };
    case 'GET runs': {
      if (id) return now?.run.id === id ? now.run : load(named(id), null);
      return readdirSync(runs).filter(f => /^\d{14}\.json$/.test(f)).sort().reverse().flatMap(f => {
        try { return [summary(now?.run.id === f.slice(0, 14) ? now.run : load(join(runs, f)))]; } catch { return []; }
      });
    }
    case 'DELETE runs': {
      if (now?.running && now.run.id === id) throw Error('Stop this run first');
      rmSync(named(id), { force: true });
      return { ok: true };
    }
  }
  return null;
}

const server = createServer(async (req, res) => {
  if (req.url === '/' || req.url === '') return res.writeHead(302, { Location: page }).end();
  if (!req.url.startsWith(api)) return serve(req, res);
  const reply = (code, value) => res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(value));
  try {
    // Other sites open in the same browser must not reach this
    const { host = '', origin } = req.headers;
    if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) || (origin && origin !== 'http://' + host)) return reply(403, { error: 'Not allowed.' });
    let body;
    if (req.method === 'PUT' || req.method === 'POST') {
      if (!req.headers['content-type']?.startsWith('application/json')) return reply(405, { error: 'Not allowed.' });
      const parts = [];
      let size = 0;
      for await (const p of req) {
        if ((size += p.length) > 20e6) return reply(413, { error: 'That is too large.' });
        parts.push(p);
      }
      body = JSON.parse(Buffer.concat(parts).toString() || '{}');
    }
    const value = await answer(req.method, decodeURIComponent(req.url.slice(api.length).split('?')[0]), body);
    reply(value ? 200 : 404, value ?? { error: 'There is nothing here.' });
  } catch (e) { reply(400, { error: e.message, where: e.where }); }
});

function browse() {
  if (process.argv.includes('--no-open')) return;
  const [command, ...args] = { win32: ['cmd', '/c', 'start', '', page], darwin: ['open', page] }[process.platform] ?? ['xdg-open', page];
  spawn(command, args, { stdio: 'ignore', detached: true, windowsHide: true }).on('error', () => {}).unref();
}
server.on('error', e => {
  console.error(e.code === 'EADDRINUSE' ? `Port ${port} is in use. The playtest lab may already be running: ${page}` : e.message);
  process.exit(1);
});
server.listen(port, '127.0.0.1', () => {
  console.log(`Playtest lab: ${page}\nSandbox:      http://localhost:${port}/index.html?dev=lab\nPress Ctrl+C to stop.`);
  catalogue().catch(e => console.error('The game could not be loaded: ' + e.message + (e.where ? '\n' + e.where : '')));
  browse();
});
function quit() {
  stop();
  desk?.kill();
  process.exit();
}
process.on('SIGINT', quit);
process.on('SIGTERM', quit);
