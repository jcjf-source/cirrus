// Puts a stage of the Court of Hours beside its painting, from the camera it was painted from.
//   node tools/court/compare.mjs first-dial [more slugs] [--out folder] [--look yaw,pitch,distance] [--at room] [--size 1360x765] [--phone]
// Writes <slug>.jpg: painting, game, and the two laid over one another; <slug>-game.png alone. Serves this checkout itself and needs Chrome.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../..'), args = process.argv.slice(2), slugs = [], opt = {};
for (let i = 0; i < args.length; i++) if (['--phone', '--census'].includes(args[i])) opt[args[i].slice(2)] = 1; else if (args[i].startsWith('--')) opt[args[i].slice(2)] = args[++i]; else slugs.push(args[i]);
const ART = { 'first-dial': '01_the_first_dial', 'borrowed-time': '02_borrowed_time', 'keep-it-dark': '03_the_loan_office', 'loan-office': '04_borrower_court', 'clock-street': '05_clock_street', 'high-water': '06_the_long_swing',
  'long-swing': '07_pendulum_twins_court', 'noon-gate': '08_noon_gate', citadel: '09_meridian_court', warrant: '10_late_courier_court', 'three-signs': '11_three_signs_hours', 'behind-the-veil': '12_yesterdays_champion_court' };
const art = [root, resolve(root, '../cirrus')].map((r) => join(r, 'concept-art/realms/06_court_of_hours/stages')).find(existsSync);
const out = resolve(opt.out ?? join(tmpdir(), 'court')); mkdirSync(out, { recursive: true });
const [W, H] = (opt.phone ? '390x844' : opt.size ?? '1360x765').split('x').map(Number), chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const mime = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.mp3': 'audio/mpeg' };
const server = createServer(async (q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]), f = p.startsWith('/__art/') ? join(art, p.slice(7)) : join(root, p === '/' ? 'index.html' : p);
  // The page's list of stamped scripts is taken out, so that an edit shows without running tools/preload.mjs
  try { let d = await readFile(f); if (p === '/') d = String(d).replace(/<script type="importmap">[^]*?<\/script>/, '').replace(/<link rel="modulepreload"[^>]*>/g, ''); r.writeHead(200, { 'content-type': mime[extname(f)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(d); } catch { r.writeHead(404).end(); }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = 'http://127.0.0.1:' + server.address().port, sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function shoot(slug) {
  const dir = join(tmpdir(), 'court-chrome-' + process.pid + '-' + slug), c = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--mute-audio', `--window-size=${W},${H}`, '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  const errors = [], wait = new Map(); let ws, n = 0;
  const send = (method, params = {}) => new Promise((ok, no) => { const id = ++n; wait.set(id, [ok, no]); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
  try {
    let port; for (let i = 0; i < 80 && !port; i++) { await sleep(150); try { port = readFileSync(join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {} }
    const page = (await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json())).find((p) => p.type === 'page');
    ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
    ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { const [ok, no] = wait.get(d.id); d.error ? no(Error(d.error.message)) : ok(d.result); } else if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text); else if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) errors.push(d.params.args.map((a) => a.value ?? a.description).join(' ')); };
    await send('Runtime.enable'); await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: !!opt.phone });
    await send('Page.navigate', { url: `${base}/?explore=hours&stage=${slug}${opt.at ? '&at=' + opt.at : ''}` });
    for (let i = 0; ; i++) { if (await ev('!!(window.cirrus?.game?.mode==="play" && !cirrus.game.leaving)').catch(() => 0)) break; if (i > 240 || (i > 30 && errors.some((e) => /Error/.test(e)))) throw Error('did not load: ' + errors.slice(0, 3).join('\n')); await sleep(200); }
    if (opt.look) { const [y, p, d] = opt.look.split(',').map(Number); await ev(`cirrus.ui.walk.camera.look(${y},${p},${d})`); }
    await ev("document.body.classList.add('walk-clear'); document.getElementById('walk-caption').style.display='none'; document.getElementById('walk-tools').style.display='none'; 0");
    await sleep(2200);
    const info = await ev('(()=>{ let meshes=0, triangles=0; cirrus.game.world.g.traverse((o)=>{ if(!o.isMesh||!o.visible) return; const g=o.geometry, n=(g.index?g.index.count:g.attributes.position.count)/3; meshes++; triangles+=n*(o.isInstancedMesh?o.count:g.isInstancedBufferGeometry?Math.min(g.instanceCount,1e5):1); }); return { meshes, triangles:Math.round(triangles), ...(' + !!opt.census + ' && { census:cirrus.game.world.census.slice(0,14).map((a)=>a.join(" ")) }) } })()');
    writeFileSync(join(out, slug + '-game.png'), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    if (!opt.phone && !opt.look && !opt.at) { // painting, game, both
      const pic = (await send('Page.captureScreenshot', { format: 'jpeg', quality: 92 })).data;
      const data = await ev(`(async()=>{ const load=(s)=>new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=no; i.src=s; }), [a,b]=await Promise.all([load('/__art/${ART[slug]}.jpg'),load('data:image/jpeg;base64,${pic}')]);
        const c=document.createElement('canvas'), w=1200, h=675; c.width=w; c.height=h*3+8; const x=c.getContext('2d'); x.drawImage(a,0,0,w,h); x.drawImage(b,0,h+4,w,h); x.drawImage(a,0,2*h+8,w,h); x.globalAlpha=.5; x.drawImage(b,0,2*h+8,w,h); return c.toDataURL('image/jpeg',.9).split(',')[1]; })()`);
      writeFileSync(join(out, slug + '.jpg'), Buffer.from(data, 'base64'));
    }
    console.log(slug, JSON.stringify(info), errors.length ? 'MESSAGES ' + [...new Set(errors)].slice(0, 4).join('\n') : 'clean');
  } catch (e) { console.log(slug, 'FAILED', e.message); process.exitCode = 1; }
  c.kill(); await sleep(300); try { rmSync(dir, { recursive: true, force: true, maxRetries: 4 }); } catch {}
}
// two at a time: each has a graphics card to share
for (let i = 0; i < slugs.length; i += 2) await Promise.all(slugs.slice(i, i + 2).map(shoot));
server.close(); console.log('in ' + out); process.exit();
