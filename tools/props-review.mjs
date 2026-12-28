// Pictures of the props of a realm, in the game's own light: every one from the front, from behind and from the height the game looks from; or a scene.
//   node tools/props-review.mjs sheet lamps A out.jpg             one batch, labelled (or a list of names: lampBank,lampRail)
//   node tools/props-review.mjs moves lamps B out.jpg             what moves by itself: at one end of its range, at rest, at the other
//   node tools/props-review.mjs courts lamps out.jpg              the five courts of a realm, each with its boss's own two pieces
//   node tools/props-review.mjs scene lamps-a out.jpg [390x844]   one of tools/props_scenes.mjs
// js/realmprops.js does not know the new realms yet, so it is served here with them added; the file itself is left alone. Needs Playwright and its Chromium.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), types = { html: 'text/html', js: 'text/javascript', json: 'application/json', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', css: 'text/css', woff2: 'font/woff2', mp3: 'audio/mpeg', wav: 'audio/wav' };
const REALMS = ['sea', 'hours', 'archive', 'ivory', 'foundry', 'winter', 'garden', 'unsetting'];
export const server = () => http.createServer((q, s) => {
  const url = decodeURIComponent(q.url.split('?')[0]), send = (type, body) => { s.writeHead(200, { 'Content-Type': types[type] ?? 'application/octet-stream', 'Cache-Control': 'no-store' }); s.end(body); };
  const f = path.join(root, url === '/' ? 'index.html' : url); if (!f.startsWith(path.resolve(root)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
  if (url === '/js/realmprops.js') return send('js', fs.readFileSync(f, 'utf8').replace('const FETCH = {', 'const FETCH = {' + REALMS.map((k) => ` ${k}: () => import('./mesh/props_${k}.js'),`).join('')));
  send(f.split('.').pop(), fs.readFileSync(f));
});
export async function browser() {
  let pw; for (const at of [import.meta.url, execSync('npm root -g').toString().trim() + '/']) try { pw = createRequire(at)('playwright'); break; } catch { /* the next place */ }
  return pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
}
export async function open() {
  const s = server(); await new Promise((ok) => s.listen(0, '127.0.0.1', ok));
  const b = await browser(), page = await b.newPage({ viewport: { width: 400, height: 300 } }); page.on('pageerror', (e) => console.error('page:', e.message)); page.on('console', (m) => m.type() === 'error' && console.error('page:', m.text()));
  await page.goto(`http://127.0.0.1:${s.address().port}/tools/props-review.html`); await page.waitForFunction(() => window.ready, null, { timeout: 60000 });
  return { page, shot: (o) => page.evaluate((q) => window.review(q), o), close: async () => { await b.close(); s.close(); } };
}
const file = (data, out) => { fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); fs.writeFileSync(out, Buffer.from(data.split(',')[1], 'base64')); };

async function sheet(realm, which, out, { cols = 3, cell = +process.env.BIG ? [2100, 760] : [900, 340], moves = false, views } = {}) {
  const rows = fs.readFileSync(root + '/concept-art/realms/lamps-and-choir/models.csv', 'utf8').split('\n').slice(1).map((l) => l.split(',')).filter((r) => r[1] === realm), names = /^[A-D]$/.test(which) ? rows.filter((r) => r[0] === which).map((r) => r[2]) : which.split(','),
    data = JSON.parse(fs.readFileSync(`${root}/tools/propsockets_${realm}.json`)), R = await open(), shots = [];
  for (const name of names) {
    if (moves && !data[name]?.moving) continue;
    const { size: [w, h, d], origin } = data[name], mid = origin === 'base' ? h / 2 : -h / 2, k = Math.max(h * 1.1, w * 1.02, d * 1.2), it = { name, y: origin === 'base' ? 0 : h + 0.02 }, S = [Math.round(cell[0] / 3), cell[1] - 28], row = [];
    const [part, m] = Object.entries(data[name].moving ?? {})[0] ?? [], by = moves && [m.range[0], m.range[0] * m.range[1] < 0 ? 0 : (m.range[0] + m.range[1]) / 2, m.range[1]], full = moves && m.range[1] - m.range[0] > 6;
    if (full) by.splice(0, 3, 0, 0.8, 1.6);
    for (const v of moves ? by.map((k) => ({ pitch: 0.3, yaw: 0.3, turn: { [part]: { [m.slide ? 'p' : 'r']: m.axis.map((a) => a * k) } } })) : views ?? [{ pitch: 0.2, yaw: 0.38 }, { pitch: 0.63, yaw: 0 }, { pitch: 0.5, yaw: Math.PI - 0.5 }]) row.push(await R.shot({ realm, w: S[0] * 2, h: S[1] * 2, items: [{ ...it, turn: v.turn }], view: { ...v, look: [0, origin === 'base' ? mid : h + mid, 0], dist: k * 1.62 + d * 0.6, fov: 34, ...(v.yaw > 1 ? { sun: [12, 20, -16] } : {}) }, plain: realm === 'lamps' ? 0x5a5450 : 0x6a6878 }));
    shots.push([name, moves ? `${name} · ${part}   ${full ? 'turns all the way round' : by.map((v) => +v.toFixed(2)).join(' / ') + (m.slide ? ' m' : ' rad')}` : `${name}   ${data[name].size.join(' × ')} m   ${data[name].tris} triangles`, row]);
  }
  const jpg = await R.page.evaluate(async ([shots, cols, [cw, ch]]) => {
    const n = Math.ceil(shots.length / cols), c = document.createElement('canvas'); c.width = cols * cw; c.height = n * ch; const x = c.getContext('2d'); x.fillStyle = '#17161c'; x.fillRect(0, 0, c.width, c.height); x.font = '17px sans-serif';
    for (const [i, [, label, row]] of shots.entries()) { const X = (i % cols) * cw, Y = Math.floor(i / cols) * ch; for (const [k, u] of row.entries()) { const im = new Image(); im.src = u; await im.decode(); x.drawImage(im, X + (k * cw) / 3, Y + 28, cw / 3 - 3, ch - 28 - 3); } x.fillStyle = '#efe6d2'; x.fillText(label, X + 8, Y + 20); }
    return c.toDataURL('image/jpeg', 0.9);
  }, [shots, cols, cell]);
  file(jpg, out); await R.close();
}
async function scenes(ids, out, cols = 2) {
  const { SCENES } = await import('./props_scenes.mjs'), R = await open(), shots = []; for (const id of ids) shots.push([id, id, await R.shot({ ...SCENES[id], w: 1000, h: 560 })]);
  file(await R.page.evaluate(async ([shots, cols]) => { const c = document.createElement('canvas'); c.width = cols * 1000; c.height = Math.ceil(shots.length / cols) * 588; const x = c.getContext('2d'); x.fillStyle = '#17161c'; x.fillRect(0, 0, c.width, c.height); x.font = '19px sans-serif'; x.fillStyle = '#efe6d2'; for (const [i, [, label, u]] of shots.entries()) { const im = new Image(); im.src = u; await im.decode(); x.drawImage(im, (i % cols) * 1000, Math.floor(i / cols) * 588 + 28, 997, 557); x.fillText(label, (i % cols) * 1000 + 8, Math.floor(i / cols) * 588 + 20); } return c.toDataURL('image/jpeg', 0.9); }, [shots, cols]), out); await R.close();
}
async function scene(id, out, size = '1366x768', grey) {
  const { SCENES } = await import('./props_scenes.mjs'), [w, h] = size.split('x').map(Number), R = await open(), s = SCENES[id];
  let jpg = await R.shot({ ...s, w, h, view: { ...s.view, ...(h > w ? s.tall : {}) } });
  if (grey) jpg = await R.page.evaluate(async (u) => { const im = new Image(); im.src = u; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = Math.round(im.height * 0.68); const x = c.getContext('2d'); x.filter = 'grayscale(1)'; x.drawImage(im, 0, c.height - im.height); return c.toDataURL('image/jpeg', 0.92); }, jpg);
  file(jpg, out); await R.close();
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const [what, a, b, c, d] = process.argv.slice(2); await (what === 'courts' ? scenes(Object.keys((await import('./props_scenes.mjs')).SCENES).filter((k) => new RegExp(`^${a}-(wick|bailiff|snuffer|uncounted|lamp|precentor|clapper|soloist|rest|choir)$`).test(k)), b) : what === 'below' ? sheet(a, b, c, { cols: +d || 3, views: [{ pitch: -0.05, yaw: 0 }, { pitch: -0.25, yaw: 0.4 }, { pitch: 0.12, yaw: -0.5 }] }) : what === 'moves' ? sheet(a, b, c, { cols: +d || 2, moves: true }) : what === 'sheet' ? sheet(a, b, c, d ? { cols: +d } : {}) : scene(a, b, c, d)); }
