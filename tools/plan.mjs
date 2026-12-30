// Checks level plans the way the level editor does, describes them in words and saves a picture of each beside it.
//   npm run plan                                                             every plan in plans/ and its folders
//   npm run plan -- plans/03-thousand-lamps/waxworks/waxworks.cirrus.json    just that one (add --no-picture for the words alone)
// The guide to writing a plan is plans/README.md. The picture needs Chrome, Edge or Chromium: set CHROME_PATH if it is not found.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { dist, overlap, round } from '../js/editor/geometry.js';
import { foes } from '../js/editor/foes.js';
import { foeTypes, isMarker, isPath, pathKinds, roles, span, typeNames, wavesOf, zoneKinds } from '../js/editor/plan.js';
import { decode } from '../js/editor/storage.js';
import { audit, survey } from '../js/editor/survey.js';
import { root, serve } from './files.mjs';

const ending = '.cirrus.json';
const m = v => (Number.isFinite(v) ? round(v, 10) + ' m' : 'none');
const height = v => (v > 0 ? '+' : '') + round(v, 10) + ' m';

// Scale- and translation-invariant room silhouette so cloned layouts within a realm stand out.
function silhouette(doc) {
  const pts = doc.items.filter(p => p.type === 'room').map(p => ({ x: p.x, y: p.y }));
  if (pts.length < 5) return null;
  const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
  const cy = pts.reduce((s, p) => s + p.y, 0) / pts.length;
  const centred = pts.map(p => ({ x: p.x - cx, y: p.y - cy }));
  const rms = Math.sqrt(centred.reduce((s, p) => s + p.x * p.x + p.y * p.y, 0) / pts.length);
  return rms > 1e-6 ? centred.map(p => ({ x: p.x / rms, y: p.y / rms })) : null;
}
function layoutGap(a, b) {
  if (!a || !b || Math.abs(a.length - b.length) > Math.max(2, Math.round(Math.max(a.length, b.length) * 0.2))) return Infinity;
  const chamfer = (u, v) => {
    const one = (from, to) => from.reduce((s, p) => s + Math.min(...to.map(q => Math.hypot(p.x - q.x, p.y - q.y))), 0) / from.length;
    return (one(u, v) + one(v, u)) / 2;
  };
  return Math.min(chamfer(a, b), chamfer(a, b.map(p => ({ x: -p.x, y: p.y }))));
}
export function similarLayouts(doc, peers = []) {
  const mine = silhouette(doc);
  if (!mine) return [];
  return peers.filter(other => layoutGap(mine, silhouette(other)) < 0.16).map(other => other.name);
}

// Everything the editor would say about a plan. Problems must be put right. Remarks are only worth a thought.
export function review(doc, peers = []) {
  const report = survey(doc), { floor } = report;
  const name = id => floor.index.get(id)?.name;
  const problems = [...report.issues, ...audit(report)].map(({ id, message }) => (id ? `${name(id)}: ${message}` : message));
  const remarks = [], levels = floor.rooms.map(c => c.item.level);
  const start = doc.items.find(p => p.type === 'start'), exit = doc.items.find(p => p.type === 'exit');
  if (start && exit && Number.isFinite(report.main)) {
    if (report.direct < span.min || report.direct > span.max) remarks.push(`It is ${m(report.direct)} from start to exit. Most levels should be ${span.min} to ${span.max} m.`);
    if (report.main < report.direct * 1.08) remarks.push('The main route is almost a straight line. Let it turn.');
  } else if (start && exit) remarks.push('Paths marked as the main route do not join the start to the exit.');
  if (floor.rooms.length > 3 && floor.roads.length < floor.rooms.length) remarks.push('Nothing loops back. Think about a shortcut or a second way round.');
  if (floor.rooms.length > 3 && Math.max(...levels) === Math.min(...levels)) remarks.push('Every room is at the same height.');
  if (floor.roads.length >= 6) {
    const kinds = { stairs: 0, corridor: 0, bridge: 0 };
    for (const c of floor.roads) kinds[c.item.type]++;
    const counts = Object.values(kinds);
    if (counts.filter(n => n > 0).length < 2 || Math.max(...counts) / floor.roads.length > 0.75)
      remarks.push('Most connections are the same kind. Mix stairs, corridors and bridges.');
  }
  floor.rooms.forEach((a, i) => floor.rooms.slice(0, i).forEach(b => {
    if (overlap(a.box, b.box, -1) && dist(a.center, b.center) < (Math.min(a.box.w, a.box.h) + Math.min(b.box.w, b.box.h)) / 2) remarks.push(`${b.item.name} and ${a.item.name} overlap.`);
  }));
  for (const twin of similarLayouts(doc, peers))
    remarks.push(`This layout looks very similar to ${twin}. Give it a silhouette of its own.`);
  return { report, problems, remarks };
}

export function describe(doc, { report, problems, remarks }) {
  const { floor } = report, name = id => floor.index.get(id)?.name, out = [], add = (...lines) => out.push(...lines);
  const quote = (p, indent) => p.notes && add(...p.notes.trim().split('\n').map(l => indent + '“' + l.trim() + '”'));
  const refs = (p, indent) => {
    const names = (p.refs ?? []).map(r => r.file ?? r.builtin ?? r.name).filter(Boolean);
    if (names.length) add(indent + 'art: ' + names.join(', '));
  };
  const pack = p => (p.type === 'boss' ? p.name : `${p.count} x ${foeTypes[p.enemy]}${foes[p.enemy].planned ? ' (not made yet)' : ''}`);
  const at = p => `at x ${round(p.x, 10)}, y ${round(p.y, 10)}`;
  add(doc.name, problems.length ? `${problems.length} to put right:` : 'Checks passed', ...problems.map(p => '  ! ' + p));
  if (remarks.length) add('Worth a thought:', ...remarks.map(p => '  ? ' + p));
  add(`Start to exit ${m(report.direct)}, main route ${m(report.main)}, shortest way ${m(report.shortest)}`);
  quote(doc, '  ');
  add('', `Rooms (${floor.rooms.length}). x runs east and y runs south`);
  for (const { item: r, center } of floor.rooms) {
    add(`  ${r.name} [${r.id}]: ${roles[r.role]}, ${r.shape} ${m(r.w)} x ${m(r.h)}, height ${height(r.level)}, ${at(center)}, clear floor ${m(report.free.get(r.id))}${r.clear ? ` (wants ${m(r.clear)})` : ''}`);
    refs(r, '      ');
    quote(r, '      ');
  }
  add('', `Paths (${floor.roads.length})`);
  for (const c of floor.roads) {
    const p = c.item;
    add(`  ${c.start?.item.name ?? 'open ground'} → ${c.end?.item.name ?? 'open ground'} [${p.id}]: ${typeNames[p.type]}, ${pathKinds[p.way].toLowerCase()}, ${m(Math.max(0, c.leave - c.entry))} between rooms, ${m(p.width)} wide${c.rise ? ', climbs ' + height(c.rise) : ''}`);
    quote(p, '      ');
  }
  const rest = doc.items.filter(p => p.type !== 'room' && !isPath(p));
  if (rest.length) add('', 'Everything else');
  for (const p of rest) {
    const where = isMarker(p) || p.w ? floor.rooms.find(c => c.item.id === p.parent)?.item.name ?? at(p) : floor.index.get(p.a.room)?.name ?? 'across the plan';
    add(`  ${typeNames[p.type]}${p.name === typeNames[p.type] ? '' : ` “${p.name}”`} [${p.id}]: ${where}${p.type === 'zone' ? `, ${zoneKinds[p.kind].name.toLowerCase()}, ${p.shape === 'round' ? 'round ' : ''}${m(p.w)} x ${m(p.h)}, ${p.solid ? m(p.height) + ' high' : 'can be walked over'}` : ''}${p.type === 'trigger' ? `, ${m(p.w)} x ${m(p.h)}` : ''}${p.type === 'enemy' ? ', ' + pack(p) : ''}${p.trigger ? `, comes in wave ${p.wave} of “${name(p.trigger)}”` : ''}`);
    if (p.type === 'trigger') for (const w of wavesOf(doc.items, p)) add(`      wave ${w.wave}: ${w.packs.map(pack).join(', ')}`);
    refs(p, '      ');
    quote(p, '      ');
  }
  return out.join('\n');
}

const browsers = {
  win32: [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean)
    .flatMap(p => [join(p, 'Google/Chrome/Application/chrome.exe'), join(p, 'Microsoft/Edge/Application/msedge.exe')]),
  darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/Applications/Chromium.app/Contents/MacOS/Chromium'],
};
const findBrowser = () => [process.env.CHROME_PATH, ...(browsers[process.platform] ??
  ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'].flatMap(n => ['/usr/bin/' + n, '/usr/local/bin/' + n, '/snap/bin/' + n]))]
  .find(p => p && existsSync(p));

// The editor's own Export map, with the height of each room beside its name.
const page = `<!doctype html><meta charset="utf-8"><base href="/"><link rel="stylesheet" href="editor.css"><script type="module">
try {
  const [{ mapSheet }, { survey }, docs] = await Promise.all([import('/js/editor/menus.js'), import('/js/editor/survey.js'), fetch('/plans.json').then(r => r.json())]);
  await Promise.all(['700 16px Book', '400 16px Book'].map(f => document.fonts.load(f)));
  for (const [i, doc] of docs.entries()) {
    const layers = { grid: true, marks: true, detail: true, labels: true, combat: true };
    const full = mapSheet({ doc, layers, grid: 10, ids: new Set(), selected: null, report: survey(doc) });
    const small = Object.assign(document.createElement('canvas'), { width: full.width / 2, height: full.height / 2 }), g = small.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(full, 0, 0, small.width, small.height);
    await fetch('/picture/' + i, { method: 'POST', body: await new Promise(ok => small.toBlob(ok, 'image/jpeg', 0.86)) });
  }
} catch (e) { await fetch('/failed', { method: 'POST', body: String(e?.stack ?? e) }); }
</script>`;

// Draws every plan in one hidden browser. Returns why not, if it could not.
async function draw(plans) {
  const browser = findBrowser();
  if (!browser) return 'No Chrome, Edge or Chromium was found. Set CHROME_PATH to one.';
  const docs = plans.map(({ doc }) => ({ ...doc, items: doc.items.map(p => (p.type === 'room' ? { ...p, name: `${p.name} ${height(p.level).replace(' ', '\u00a0')}` } : { ...p, refs: [] })) }));
  const profile = mkdtempSync(join(tmpdir(), 'cirrus-plan-'));
  let left = plans.length, done;
  const result = new Promise(ok => (done = ok));
  const server = createServer((req, res) => {
    if (req.method === 'POST') {
      const parts = [];
      req.on('data', p => parts.push(p)).on('end', () => {
        const body = Buffer.concat(parts), plan = plans[req.url.match(/^\/picture\/(\d+)$/)?.[1]];
        if (plan) writeFileSync(plan.picture, body);
        res.end();
        if (!plan) done('The picture could not be drawn. ' + body);
        else if (!--left) done(null);
      });
    } else if (req.url === '/plans.json') res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(docs));
    else if (req.url === '/draw') res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(page);
    else serve(req, res);
  });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const child = spawn(browser, ['--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--mute-audio', '--user-data-dir=' + profile,
    ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []), `http://127.0.0.1:${server.address().port}/draw`], { stdio: 'ignore' });
  const closed = new Promise(ok => child.on('exit', ok).on('error', e => { done(String(e)); ok(); }));
  child.on('exit', () => done('The browser closed before the picture was finished.'));
  const timer = setTimeout(() => done('The browser took too long to draw the picture.'), 30000 + 2000 * plans.length);
  const why = await result;
  clearTimeout(timer);
  child.kill();
  await Promise.race([closed, new Promise(ok => setTimeout(ok, 3000))]);
  server.close();
  server.closeAllConnections();
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 150 }); } catch { /* the browser still has it: it is in the temporary folder */ }
  return why;
}

function realmPeers(file, plansRoot) {
  const levelDir = dirname(file), realmDir = dirname(levelDir);
  if (dirname(realmDir) !== plansRoot || !existsSync(realmDir)) return [];
  const peers = [];
  for (const rel of readdirSync(realmDir, { recursive: true })) {
    if (!rel.endsWith(ending)) continue;
    const other = join(realmDir, rel);
    if (dirname(other) === levelDir) continue;
    try { peers.push(decode(JSON.parse(readFileSync(other, 'utf8')))); } catch { /* broken peer is reported on its own run */ }
  }
  return peers;
}

async function run(args) {
  const picture = !args.includes('--no-picture'), folder = join(root, 'plans');
  const named = args.filter(a => !a.startsWith('--')).map(a => resolve(a));
  const files = named.length ? named : readdirSync(folder, { recursive: true }).filter(f => f.endsWith(ending)).sort().map(f => join(folder, f));
  if (!files.length) return console.log(`There are no plans in ${folder} yet.`);
  const plans = [];
  for (const file of files) {
    const label = relative(process.cwd(), file);
    console.log(`\n=== ${label}`);
    try {
      if (!file.endsWith(ending)) throw Error(`The name of a plan ends in ${ending}`);
      const doc = decode(JSON.parse(readFileSync(file, 'utf8'))), found = review(doc, realmPeers(file, folder));
      console.log(describe(doc, found));
      if (found.problems.length) process.exitCode = 1;
      if (doc.items.length) plans.push({ doc, label, picture: file.slice(0, -ending.length) + '.map.jpg' });
    } catch (e) {
      console.log(`The editor could not open this plan. ${e.message}`);
      process.exitCode = 1;
    }
  }
  if (!picture || !plans.length) return;
  const why = await draw(plans);
  console.log('');
  if (why) console.log('No picture. ' + why); // the checks above still count
  else for (const p of plans) console.log('Picture: ' + relative(process.cwd(), p.picture));
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await run(process.argv.slice(2));
