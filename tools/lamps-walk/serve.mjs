// Local, read-only development preview. No built or copied game files.
// Run from any directory with node tools/lamps-walk/serve.mjs [port] [idle minutes].
import { createServer } from 'node:http';
import { createReadStream, readFileSync, realpathSync, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = realpathSync(fileURLToPath(new URL('../../', import.meta.url)));
const folder = 'tools/lamps-walk/';
const mime = { '.js':'text/javascript', '.css':'text/css', '.html':'text/html', '.jpg':'image/jpeg', '.png':'image/png', '.woff2':'font/woff2',
  '.webp':'image/webp', '.json':'application/json', '.wav':'audio/wav', '.mp3':'audio/mpeg', '.ogg':'audio/ogg' };
const page = '/?explore=lamps&stage=tithe-door';

// The model pass is being edited independently. Fail loudly if a hook moves.
function patch(src, pattern, content) {
  const i = src.indexOf(pattern);
  if (i < 0 || i !== src.lastIndexOf(pattern)) throw Error('Check the current game hook for '+pattern);
  return src.replace(pattern, () => content);
}
export const overlays = {
  'index.html'(s) {
    return patch(s, '<title>Cirrus</title>',
      '<title>Cirrus · The Thousand Lamps</title><link rel="stylesheet" href="tools/lamps-walk/walk.css">');
  },
  'js/game.js'(s) {
    s = patch(s, 'function voyageLayout(v) {', `import { firstVisit, visitLayout } from '/${folder}plans.js';
function voyageLayout(v) {
  if (v.walk && v.lampWalk && v.node !== 'lamps.ruler') return visitLayout(v.node);`);
    // A painted hall and a prototype share the same slug. Pick one voyage
    // before loading the scenery so the hall cannot overwrite the walk.
    s = patch(s, "stageVoyage(account, walk.realm, params.get('stage')) ?? walkVoyage(account, walk)",
      "firstVisit(account, params) ?? stageVoyage(account, walk.realm, params.get('stage')) ?? walkVoyage(account, walk)");
    s = patch(s, 'this.sun.target.updateMatrixWorld();', `this.ui?.walk?.frame?.(c);
    this.sun.target.updateMatrixWorld();`);
    return s;
  },
  'js/world.js'(s) {
    // Only replace the standard scenery lookup. Plans with their own hall
    // still use the game's normal Explore branch.
    const key = 'settings.get(this.pal.style)?.(this)';
    s = patch(s, key, `(this.lay.lampWalk ? buildWalk(this) : ${key})`);
    s = patch(s, 'this.dockShip();', 'this.dockShip(); if (this.lay.lampWalk) this.ship.visible = false;');
    return `import { buildWalk } from '/${folder}build.js';
${s}`;
  },
  'js/night_stage.js'(s) {
    const sockets='sockets(w, data, pose, faint[kind], slight[kind] ?? 1);';
    s = patch(s,sockets,'if (!w.unlit) '+sockets);
    s = patch(s, 'if (lamps) skyline(w, place);', 'if (lamps && !w.lay.lampWalk) skyline(w, place);');
    return patch(s, 'snuff(w);', `snuff(w);
      if (w.lay.lampWalk) {
        layCandlelight(w, w.wicks?.filter(([x,y]) => y < 9));
        nightAir(w, null, null);
        return;
      }`);
  },
  'js/explore_panel.js'(s) {
    return patch(s, 'export function explorePanel(g, ui) {', `import { tour } from '/${folder}tour.js';
export function explorePanel(g, ui) {
  if (g.exploring && g.s.lampWalk) return tour(g, ui, floorPlan, moveTo, hole);`);
  }
};

export function server(port = 43175, idleMinutes = 0) {
  for (const [path, change] of Object.entries(overlays)) change(readFileSync(resolve(root,path),'utf8'));
  let timer;
  const local = createServer((req,res)=>{
    const end = code => res.writeHead(code).end();
    const host = req.headers.host;
    const bind = local.address().port;
    if (!['GET','HEAD'].includes(req.method) || !['localhost:'+bind,'127.0.0.1:'+bind].includes(host)) return end(403);
    timer?.refresh();
    const route = req.url.split('?')[0];
    if (req.url === '/') return res.writeHead(302,{Location:page}).end();
    let path;
    try { path = decodeURIComponent(route.slice(1)) || 'index.html'; } catch { return end(400); }
    const asset = /^(?:index\.html|[a-z_0-9-]+\.css|(?:art|js|music|sfx)\/[A-Za-z0-9_./ -]+)$/.test(path);
    const module = path.startsWith(folder) && /^(?:[a-z-]+\.js|walk\.css)$/.test(path.slice(folder.length));
    const type = mime[extname(path).toLowerCase()];
    if (!type || !(asset || module) || path.split('/').some(k=>!k || k.startsWith('.'))) return end(404);
    let file;
    try {
      file = realpathSync(resolve(root,path));
      if (!file.startsWith(root+sep) || file !== resolve(root,path) || !statSync(file).isFile()) return end(404);
    } catch { return end(404); }
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Content-Type',type);
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Cross-Origin-Resource-Policy','same-origin');
    if (req.method === 'HEAD') return res.end();
    if (Object.hasOwn(overlays,path)) {
      try { return res.end(overlays[path](readFileSync(file,'utf8'))); }
      catch (e) { console.error(e.message); return end(500); }
    }
    createReadStream(file).on('error',()=>res.destroy()).pipe(res);
  });
  local.once('close',()=>clearTimeout(timer));
  return local.listen(port,'127.0.0.1',()=>{
    if (idleMinutes>0) timer=setTimeout(()=>local.close(),idleMinutes*60000).unref();
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const app = server(Number(process.argv[2]||43175),Number(process.argv[3]||0));
  app.once('listening',()=>console.log('The Thousand Lamps · http://127.0.0.1:'+app.address().port+page));
}
