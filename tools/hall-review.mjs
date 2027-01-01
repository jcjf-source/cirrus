// Developer review of the real Explore stage. Requires Playwright and a local Chrome.
// node tools/hall-review.mjs [--realm=lamps --stage=waxworks] [--route | --grid | --pair [--desktop]] [--verify] [--wide] [--bench] [--profile] [--times=0,.4,.8] [1 2 3 ...]
// --desktop: include live reflections in paired views on machines that support them.
// --times: each view is photographed again after so many seconds, to see what moves. The pictures end in -t0, -t0.4 …
import { createRequire } from 'node:module';
import { once } from 'node:events';
import { mkdirSync, writeFileSync, createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { resolve, extname, sep } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2);
const realm = args.find(a => a.startsWith('--realm='))?.slice(8) ?? 'lamps';
const stage = args.find(a => a.startsWith('--stage='))?.slice(8) ?? 'waxworks';
if (![realm,stage].every(v=>/^[a-z0-9-]+$/.test(v))) throw Error('Invalid realm or stage');
const grid = args.includes('--grid'), route = grid || args.includes('--route'), wide = args.includes('--wide');
const pair = args.includes('--pair');
if (pair && route) throw Error('Choose --pair, --route or --grid');
const times = args.find(a => a.startsWith('--times='))?.slice(8).split(',').map(Number) ?? [];
if (times.some((t,i)=>!(t>=0 && t<=60) || i && t<=times[i-1])) throw Error('--times wants rising seconds, up to 60');
if (times.length && grid) throw Error('Choose --times or --grid');
const verify = args.includes('--verify');
const width = Number(process.env.CAPTURE_WIDTH) || (route ? 720 : 1280);
const height = Number(process.env.CAPTURE_HEIGHT) || Math.round(width * 9 / 16);
const root = fileURLToPath(new URL('../', import.meta.url));
const base = realm==='lamps' ? 'handover/' : 'handover/'+realm+'/';
const dest = resolve(root, process.env.CAPTURE_DIR ?? base+stage+(grid ? '/grid' : route ? '/route':pair?'/pair':''));
mkdirSync(dest, { recursive: true });

const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav' };
const server = createServer((req, res) => {
  try {
    const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = resolve(root, '.' + (name === '/' ? '/index.html' : name));
    if (!file.startsWith(resolve(root) + sep) || !statSync(file).isFile()) throw Error();
    res.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
    createReadStream(file).pipe(res);
  } catch { res.writeHead(404).end(); }
});
// Strike the sealed panel using normal controls before walking through.
async function checkFlue(page) {
  await page.evaluate(() => {
    const {game:g,ui}=window.cirrus,L=g.world.lay;
    ui.walk.camera.reset();
    const x=-93.64,z=-138;
    if (!L.doors().some(s=>s.door==='flue-secret-door') || Math.abs(L.keep({x:-96.5,z}).x+96.5)<0.42)
      throw Error('Flue starts open');
    g.hero.stop();
    Object.assign(g.p,{ x,z,vx:0,vz:0,mx:0,mz:0,act:null,moving:0 });
    g.look.set(x,0,z);
    g.rise=L.ground(x,z);
    g.hero.root.position.set(x,g.rise,z);
    g.stood=g.here=L.P.indexOf(L.at('rendering-kilns'));
    g.step(1/60); g.view();
  });
  await page.keyboard.down('KeyJ');

  try {
    await page.waitForFunction(()=>!window.cirrus.game.world.lay.doors().some(s=>s.door==='flue-secret-door'),null,{timeout:4500});
  } finally { await page.keyboard.up('KeyJ'); }
  await page.waitForTimeout(950);
  await page.keyboard.down('KeyA');
  try {
    await page.waitForFunction(()=>window.cirrus.game.p.x<-99.4,null,{timeout:4800});
  } finally { await page.keyboard.up('KeyA'); }
  console.log('Flue blocked, opened on strike, crossed on foot.');
}

// Garden locks have several materials under one hinge. Test the rendered
// door as well as the collision, then use the nearest compass heading.
async function checkGardenGate(page) {
  const door=await page.evaluate(()=>{
    const {game:g,ui}=window.cirrus,L=g.world.lay;
    ui.walk.camera.reset();
    const {x,y:z,id}=L.plan.items.find(q=>q.type==='door');
    const b=L.B.find(b=>b.way==='secret'),[dx,dz]=b.d;
    const q=L.keep({x,z});
    if(!L.doors().some(s=>s.door===id)||Math.hypot(x-q.x,z-q.z)<.4)
      throw Error(id+' starts open');
    const p={x:x-2.38*dx,z:z-2.38*dz};
    g.hero.stop();
    Object.assign(g.p,{...p,vx:0,vz:0,mx:0,mz:0,act:null,moving:0});
    g.look.set(p.x,0,p.z);
    g.rise=L.ground(p.x,p.z);
    g.hero.root.position.set(p.x,g.rise,p.z);
    g.stood=g.here=b.a;
    g.step(1/60); g.view();
    return {x,z,id,dx,dz};
  });
  const panels=()=>page.evaluate(()=>{
    let visible=0;
    window.cirrus.game.world.g.traverseVisible(m=>{if(m.userData.layer==='panel')visible++;});
    return visible;
  });
  if(!await panels())throw Error(door.id+' has no visible lock');
  await page.keyboard.down('KeyJ');
  try {
    await page.waitForFunction(()=>!window.cirrus.game.world.lay.doors().length,null,{timeout:5200});
  } finally { await page.keyboard.up('KeyJ'); }
  if(await panels())throw Error(door.id+' left part of the lock behind');
  await page.waitForTimeout(950);
  const keys=[];
  if(Math.abs(door.dx)>.38)keys.push(door.dx>0?'KeyD':'KeyA');
  if(Math.abs(door.dz)>.38)keys.push(door.dz>0?'KeyS':'KeyW');
  for(const key of keys)await page.keyboard.down(key);
  try {
    await page.waitForFunction(({x,z,dx,dz})=>{
      const p=window.cirrus.game.p;
      return (p.x-x)*dx+(p.z-z)*dz>1.38;
    },door,{timeout:4800});
  } finally { for(const key of keys)await page.keyboard.up(key); }
  console.log(door.id,'blocked, opened on strike, crossed on foot.');
}

// A walk straight through the centre join should part both curtains. The
// same route must still be available when coming back with the coffer.
async function checkCurtain(page) {
  await page.evaluate(()=>{
    const {game:g,ui}=window.cirrus,L=g.world.lay;
    ui.walk.camera.reset();
    const {x,y:z,id}=L.items.get('wick-secret-door');
    if(!L.doors().some(s=>s.door===id)||Math.abs(L.keep({x,z}).z-z)<.4) throw Error('Curtain starts open');
    g.hero.stop();
    Object.assign(g.p,{ x,z:z-4.3,vx:0,vz:0,mx:0,mz:0,act:null,moving:0 });
    g.look.set(x,0,z-4.3);
    g.rise=L.ground(x,z-4.3);
    g.hero.root.position.set(x,g.rise,z-4.3);
    g.stood=g.here=L.P.indexOf(L.at('rope-gallery'));
    g.step(1/60); g.view();
  });
  for(const key of ['KeyS','KeyW']) {
    await page.keyboard.down(key);
    try {
      await page.waitForFunction(k=>{
        const {p,world}=window.cirrus.game;
        return world.lay.doors().length===0 && (k==='KeyS'?p.z>12:p.z<-19.8);
      },key,{timeout:14000});
    } finally { await page.keyboard.up(key); }
  }
  console.log('Wick curtain blocked, parted on approach, entered storeroom and walked back into gallery.');
}

// Photograph the solid parts under neutral light. Clone the materials,
// dropping the player cutaway and in-world lighting pass.
async function turnaround(page) {
  const turns=await page.evaluate(async()=>{
    const { game:g }=window.cirrus, { T }=await import('/js/gfx.js');
    const { closeModel }=await import('/js/halls/pack.js');
    const out=[];
    const pieces=new Map();
    let source=g.world.g;
    if (g.world.lay.planned==='waxworks') {
      // The foundry batches these props with their rooms. Run the same
      // builders on a separate bench so a review never changes collision,
      // adds lights to the hall or splits a batch during play.
      const { mason }=await import('/js/halls/mason.js');
      const { model }=await import('/js/halls/last-wick/model.js');
      const { cauldron, kiln }=await import('/js/halls/waxworks/furnaces.js');
      const { crane }=await import('/js/halls/waxworks/crane.js');
      const { gate }=await import('/js/halls/waxworks/sluice.js');
      const lay={...g.world.lay,block:null};
      source=new T.Group();
      const c=mason({lay,g:source,lamps:[],halos:[],smokes:[],time:g.world.time});
      c.watching=[];
      const sample=(id,draw,yaw)=>{
        const q=lay.items.get(id), p=lay.at(q.parent);
        c.base=p.y;
        model(c,id,yaw ?? Math.atan2(p.x-q.x,p.z-q.y),(S,X,M)=>draw(c,p,S,X,M,q));
      };
      sample('cauldron-mid',cauldron,Math.PI/2);
      sample('hoist-crane',crane,Math.PI/2);
      sample('sluice-gate-north',gate,0);
      sample('kiln-nw',(c,p,S,X,M,q)=>kiln(c,p,S,M,q));
      source.updateMatrixWorld(true);
    }
    source.traverse(m=>{
      if(!m.userData.turnaround) return;
      const {title,yaw}=m.userData.turnaround;
      if(!pieces.has(title)) pieces.set(title,{yaw,parts:[]});
      pieces.get(title).parts.push(m);
    });
    if (!pieces.size) throw Error('No standalone props registered for '+g.world.lay.planned);
    const aspect=g.r.domElement.width/g.r.domElement.height;
    for(const [title,{parts,yaw}] of pieces) {
      const scene=new T.Scene(), group=new T.Group();
      scene.background=new T.Color(0x302f34);
      let triangles=0;
      for(const p of parts) {
        const geometry=closeModel(p.geometry);
        const m=new T.Mesh(geometry,p.material.clone());
        m.matrix.copy(p.matrixWorld); m.matrixAutoUpdate=false;
        group.add(m);
        triangles+=(geometry.index?.count ?? geometry.attributes.position.count)/3;
      }
      group.rotation.y=-yaw;
      scene.add(group);
      group.updateMatrixWorld();
      const bounds=new T.Box3().setFromObject(group,true),mid=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
      const key=new T.DirectionalLight(0xffe2b8,2.46), rim=new T.DirectionalLight(0xbdcbff,2.17);
      key.position.set(-2,3,1); rim.position.set(1,1,-1);
      scene.add(new T.HemisphereLight(0xe7f2ff,0xb49886,1.92),key,rim);
      for(const [face,v] of [['front',[0,.02,1]],['side',[1,.036,0]],['back',[0,.015,-1]],
        ['reverse',[-1,.036,0]],['above',[0,1,.0001]],['detail',[-.47,.282,1]]]) {
        const cam=new T.OrthographicCamera(-aspect,aspect,1,-1,.1,200);
        cam.position.copy(mid).addScaledVector(new T.Vector3(...v),56);
        cam.lookAt(mid);
        cam.updateMatrixWorld();
        // A tilted camera sees the height of the crane plus part of the
        // boom's length. Fit the full box in the actual screen shape.
        const span=bounds.clone().applyMatrix4(cam.matrixWorldInverse).getSize(new T.Vector3());
        cam.zoom=1.78/Math.max(span.x/aspect,span.y);
        cam.updateProjectionMatrix();
        g.r.render(scene,cam);
        out.push({title,face,triangles,size:size.toArray().map(x=>+x.toFixed(2)),data:g.r.domElement.toDataURL('image/jpeg',.947).split(',')[1]});
      }
      for(const m of group.children) m.material.dispose();
    }
    if(source!==g.world.g) source.traverse(m=>m.geometry?.dispose());
    return out;
  });
  for(const {title,face,triangles,size,data} of turns) {
    if(face==='front') console.log(title,triangles,'triangles',size,'m');
    if(!/^[a-z0-9-]+$/.test(title)) throw Error('Invalid prop name');
    writeFileSync(resolve(dest,title+'-'+face+'.jpg'),Buffer.from(data,'base64'));
  }
}

const chrome = process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:'chrome'};
const browser = await chromium.launch({ ...chrome, headless: true,
  args: ['--enable-unsafe-swiftshader', '--disable-background-timer-throttling'] });
try {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, hasTouch:pair && !args.includes('--desktop') });
  if(pair&&!verify)await page.addInitScript(()=>{window.__hold=true;});
  const errors = [];
  page.setDefaultTimeout(150000);
  page.on('pageerror', e => { console.warn(e.stack?.slice(0, 660)); errors.push(e.message); });
  page.on('console', e => {
    if (e.type() !== 'error') return;
    console.warn(e.text().slice(0, 440));
    if (/Shader Error|VALIDATE_STATUS|WebGL.*ERROR/.test(e.text())) errors.push(e.text().slice(0,400));
  });
  page.on('response', r => { if (r.status() >= 400) console.warn(r.status(), r.url().slice(0, 130)); });
  page.on('crash', () => console.warn('renderer crashed'));
  const query = '?explore='+realm+'&stage='+stage+(route || verify || pair ? '' : '&look');
  await page.goto('http://127.0.0.1:' + server.address().port + '/'+query, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.cirrus?.game?.mode === 'play' && !window.cirrus.game.leaving);
  const state = await page.evaluate(() => {
    const { game: g } = window.cirrus, L = g.world.lay, gl = g.r.getContext();
    const ext=gl.getExtension('WEBGL_debug_renderer_info');
    const geometry=new Set();
    g.world.g.traverse(m=>{if(m.geometry) geometry.add(m.geometry);});
    let bytes=0;
    const arrays=new Set(); // meshes that share their points hold them once
    for(const m of geometry) for(const a of [m.index,...Object.values(m.attributes)]) if(a?.array) arrays.add(a.array);
    for(const a of arrays) bytes+=a.byteLength;
    return { realm: L.realm, stage: L.planned, rooms: L.P.length, gl: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
      staticMiB:Math.round(bytes/1048576),
      geom: g.r.info.memory.geometries, vertices: g.world.g.children.reduce((a,b) => a + (b.geometry?.attributes?.position?.count ?? 0), 0),
      heap: Math.round(performance.memory?.usedJSHeapSize / 1048576) };
  });
  console.log(state);
  if (state.realm !== realm || state.stage !== stage) throw Error('Wrong realm or stage');
  if (args.includes('--bench')) await turnaround(page);
  if (args.includes('--profile')) await page.evaluate(()=>{
    const {game:g}=window.cirrus;
    window.cost={};
    g.world.g.traverse(m=>{
      if(!m.isMesh) return;
      const draw=m.onBeforeRender;
      m.onBeforeRender=function(r,s,c,geom,mat,group) {
        draw.apply(this,arguments);
        if(c!==g.cam) return;
        const name=mat.name?.startsWith('Waxworks ')? mat.name : m.name||mat.name||mat.type;
        const row=window.cost[name]??={draws:0,triangles:0};
        const n=Math.min(geom.drawRange.count,group?.count??Infinity,geom.index?.count??geom.attributes.position.count);
        row.draws++;
        row.triangles+=n/3*(m.isInstancedMesh?m.count:1);
      };
    });
  });
  if (verify && stage === 'waxworks') await checkFlue(page);
  if (verify && stage === 'last-wick') await checkCurtain(page);
  if (verify && realm === 'garden') await checkGardenGate(page);
  // Render the actual frame into the game's own canvas, with no UI.
  const stops = await page.evaluate(({ route, args, views, grid }) => {
    const { game: g } = window.cirrus, L = g.world.lay, points = [];
    const wanted = args.map(Number).filter(Boolean);
    const add = (name, i, x, z, scenic) => {
      const q = L.keep({ x, z });
      points.push({ name, i, x: q.x, z: q.z, scenic });
    };
    for (const [i, p] of L.P.entries()) {
      if (wanted.length && !wanted.includes(i + 1)) continue;
      const [a,b] = p.enter ?? [0, p.boss ? 3.5 : 1.2];
      add(String(i+1).padStart(2, '0') + '-' + p.id, i, p.x+a, p.z+b, !route);
      if (args.includes('--pair')) add('play-'+p.id,i,p.x+a,p.z+b,false);
    }
    if (grid) {
      // Clip the rectangular grid to the walkable outline. Add a second
      // sweep just inside the boundaries where the camera looks over walls.
      for (const [i,p] of L.P.entries()) {
        if (wanted.length && !wanted.includes(i+1)) continue;
        const s=5, n=Math.ceil(p.bound/s);
        for(let u=-n;u<=n;u++) for(let v=-n;v<=n;v++) {
          const x=p.x+s*u,z=p.z+s*v;
          if (L.shapeOf(x,z)===p) add('floor-'+p.id+'-'+u+'-'+v,i,x,z,false);
        }
      }
      for(const e of L.edges) {
        const i=L.P.findIndex(p=>p.id===e.source.item.id);
        if (i<0 || e.n.y>0.14 || wanted.length && !wanted.includes(i+1)) continue;
        const a=e.a,b=e.b,n=Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/4);
        for(let j=0;j<n;j++) {
          const f=(j+0.5)/n;
          add('rim-'+L.P[i].id+'-'+points.length,i,a.x+f*(b.x-a.x)+1.6*e.n.x,a.y+f*(b.y-a.y)+1.6*e.n.y,false);
        }
      }
      // Use the real silhouette shader and depth test. Tint only its
      // occluded fragments bright green to count them through tonemapping.
      g.hero.sil.color.setRGB(0,4,0);
    }
    if (route) for (const b of L.B) {
      if (wanted.length && !wanted.includes(b.a+1) && !wanted.includes(b.b+1)) continue;
      const p = L.P[b.a], q = L.P[b.b];
      const path = [[p.x, p.z], b.A, ...(b.via ?? []), b.C, [q.x,q.z]];
      let k = 0;
      for (let j = 1; j < path.length; j++) {
        const [x,z] = path[j-1], dx = path[j][0]-x, dz = path[j][1]-z;
        const n = Math.ceil(Math.hypot(dx,dz)/14);
        for (let l=0; l<n; l++) add(b.id+'-'+(++k), j === 1 ? b.a : b.b, x+dx*l/n, z+dz*l/n, false);
      }
    }
    for (const [name, room, x, z, yaw, pitch, radius] of views) {
      const p = L.keep({ x,z });
      points.push({ name, i: room-1, ...p, focus: radius ? { yaw,pitch,radius } : undefined });
    }
    if (grid) {
      // A teleport to the middle of a bookcase can put the camera in a
      // sealed gap behind it. Use the same connected floor a player can
      // actually reach with the doors in their current state.
      const step=0.45, seen=new Set(), free=new Set(), queue=[];
      const key=(i,j)=>i*65536+j;
      const visit=(i,j)=>{
        const k=key(i,j);
        if(seen.has(k)) return;
        seen.add(k);
        const x=i*step,z=j*step;
        if(!L.shapeOf(x,z)) return;
        const p=L.keep({x,z},0.5);
        if(Math.hypot(p.x-x,p.z-z)>0.005) return;
        free.add(k); queue.push([i,j]);
      };
      const start=L.plan.items.find(p=>p.type==='start');
      visit(Math.round(start.x/step),Math.round(start.y/step));
      for(let i=0;i<queue.length;i++){
        const [x,z]=queue[i];
        visit(x+1,z); visit(x-1,z); visit(x,z+1); visit(x,z-1);
      }
      if (!free.size) throw Error('Empty walkable grid');
      for (const p of points) {
        const i=Math.round(p.x/step), j=Math.round(p.z/step);
        if (free.has(key(i,j))) continue;
        let best=Infinity, snap;
        for(let a=i-11;a<=i+11;a++) for(let b=j-11;b<=j+11;b++) {
          if(!free.has(key(a,b))) continue;
          const x=a*step,z=b*step,d=Math.hypot(p.x-x,p.z-z);
          if(d<best) {best=d; snap={x,z};}
        }
        if(snap) Object.assign(p,snap);
        else p.unreachable=true;
      }
    }
    return points.filter(p=>!p.unreachable);
  }, { route, args, grid, views: JSON.parse(process.env.HALL_VIEWS ?? '[]') });
  console.log(stops.length,'camera positions');
  let suspect=0;
  for (const q of stops) {
    const out = await page.evaluate(({ q, wide, grid }) => {
      const { game: g, ui } = window.cirrus, { x, z, i } = q;
      g.practice.wide = wide;
      if (q.focus) {
        const lay = g.world.lay, old = lay.view.room;
        lay.view.room = -1;
        lay.P[i].focus = q.focus;
        ui.walk.camera.start(); ui.walk.camera.jump(i);
        lay.view.room = old;
      } else if (q.scenic) { ui.walk.camera.start(); ui.walk.camera.jump(i); } else ui.walk.camera.reset();
      g.hero.stop();
      Object.assign(g.p, { x, z, vx: 0, vz: 0, mx: 0, mz: 0, act: null, moving: 0 });
      g.look.set(x, 0, z - 1.5);
      g.rise = g.world.lay.ground(x, z);
      g.hero.root.position.set(x, g.rise, z);
      g.hero.face = Math.PI;
      g.hero.lift = g.hero.spin = g.leadX = g.leadZ = 0;
      g.stood = g.here = i;
      // The cutaway uses the previous frame's eye. Settle it after a jump.
      g.step(1/60);
      ui.walk.update();
      g.view();
      g.step(1/60);
      // The fixed view inherits its cutaway height from the Explore UI.
      // A teleport between storeys cannot wait for an animation frame.
      ui.walk.update();
      // After a teleport the old room's point lights need to fade out.
      // Sample the same settled light the player sees when standing here.
      for(let k=0;k<18;k++) g.lamps.update(g.world.lamps,g.look.x,g.look.z-3,g.time,.1);
      g.r.info.autoReset = false;
      g.r.info.reset();
      if(window.cost) window.cost={};
      g.view();
      g.r.info.autoReset = true;
      let occluded=0;
      if (grid) {
        if (!g.hero.sil.colorWrite) throw Error('Hero silhouette disabled');
        const gl=g.r.getContext(), w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
        const read=()=>{const p=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,p);return p;};
        // In bright wax the bloom desaturates the silhouette. Keep a
        // margin over the surrounding stone, including a lit shoulder.
        const excess=(p,j)=>p[j+1]-Math.max(p[j],p[j+2]);
        const pixels=read(),green=[];
        for (let j=0;j<pixels.length;j+=4) if (excess(pixels,j)>22) green.push(j);
        if (green.length) {
          // Lamp shades and bottles are green as well. Turn the outline
          // violet: what stays about as green was never the player. (The
          // game switches colorWrite back on in every view.)
          g.hero.sil.color.setRGB(3,0,3);
          g.view();
          const plain=read();
          g.hero.sil.color.setRGB(0,4,0);
          for (const j of green) if (excess(pixels,j)-excess(plain,j)>15) occluded++;
          if (occluded) g.view();
        }
      }
      return { occluded, cost:window.cost, data: (!grid || occluded) && g.r.domElement.toDataURL('image/jpeg', .92).split(',')[1],
        camera: g.cam.position.toArray().map(x => +x.toFixed(2)), render: { ...g.r.info.render } };
    }, { q, wide, grid });
    q.eye = out.camera;
    if(out.cost) q.cost=out.cost;
    q.triangles=out.render.triangles;
    q.draws=out.render.calls;
    if (grid) {
      q.occluded=out.occluded;
      if (!q.occluded) continue;
      suspect++;
    }
    if (!out.data) throw Error('Could not capture ' + q.name);
    if (!/^[\w.-]+$/.test(q.name)) throw Error('Invalid shot name');
    writeFileSync(resolve(dest,q.name+'.jpg'), Buffer.from(out.data,'base64'));
    // The same view a little later: the clock runs on, the hero stays
    let now=0;
    for (const t of times) {
      const data=await page.evaluate(({dt,x,z})=>{
        const {game:g,ui}=window.cirrus;
        for(let left=dt;left>1e-6;left-=1/60) {
          Object.assign(g.p,{x,z,vx:0,vz:0,mx:0,mz:0,moving:0});
          g.step(Math.min(left,1/60));
          ui.walk.update();
        }
        g.view();
        return g.r.domElement.toDataURL('image/jpeg',.92).split(',')[1];
      },{dt:t-now,x:q.x,z:q.z});
      now=t;
      writeFileSync(resolve(dest,q.name+'-t'+t+'.jpg'),Buffer.from(data,'base64'));
    }
    console.log(q.name, out.camera, grid ? out.occluded+' occluded pixels' : [out.render.calls, out.render.triangles]);
  }
  if (grid) console.log('Outline detected at',suspect,'of',stops.length,'positions');
  writeFileSync(resolve(dest,'shots.json'),JSON.stringify(stops,null,2));
  if (errors.length) throw Error(errors.join(', '));
} finally {
  await browser.close();
  server.close();
}
