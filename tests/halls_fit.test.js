// The rules for whoever models a level, docs/BUILDING_LEVELS.md, held against every level that is built from a plan.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

// The painter's canvas is not needed to see where a stone lies
const nothing = () => new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 100 : k === 'data' ? new Uint8ClampedArray(4) : nothing()), apply: () => nothing(), set: () => true });
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => nothing(), style: {} }) };

const { decode } = await import('../js/editor/storage.js');
const { plannedStage, buildPlanned } = await import('../js/plan_stages.js');
const { faults, record, stone } = await import('../js/halls/fit.js');
const { mason } = await import('../js/halls/mason.js');
const { NIGHT_RECORDS, fetchHalls } = await import('../js/realmprops.js');
const { T } = await import('../js/gfx.js');
const { default: lamps } = await import('../js/mesh/sockets_lamps.js'); // a hall may borrow the models of its realm

export async function build(realm, slug, seed=1321) {
  const stage = plannedStage(realm, slug), [hall] = await Promise.all([stage.hall(), stage.props && fetchHalls(stage.props)]);
  const doc = decode(JSON.parse(readFileSync(new URL('../' + stage.plan, import.meta.url), 'utf8')));
  const lay = buildPlanned(doc, hall, { seed, realm, stage: slug });
  const w = { lay, fit: record(), g: new T.Group(), lamps: [], glints: [], halos: [], smokes: [], wicks: [], flames: [], night: { records: { ...lamps, ...NIGHT_RECORDS.halls }, place() {} } };
  const c = hall.workshop?.(w) ?? mason(w); c.watching = []; Object.assign(c.look, hall.look); c.ground();
  for (const p of lay.P) hall.room(c, p);
  for (const b of lay.B) hall.road(c, b);
  hall.beyond?.(c);
  return { w, lay, workshop:c };
}

const cathedralStages=['unlit-nave', 'citadel', 'shadow-play', 'behind-the-veil'];
const stages=['warrant', 'tithe-door', 'last-taper', 'waxworks', 'last-wick', 'vigil', 'spindle', 'processional', ...cathedralStages];
for (const slug of stages) test(`lamps/${slug} fits together`, async () => {
  const realm='lamps';
  const { w, lay, workshop } = await build(realm, slug), bad = faults(w.fit, lay), count = {};
  for (const f of bad) count[f.rule] = (count[f.rule] ?? 0) + 1;
  assert.ok(w.fit.stones.length > 1000, 'nothing was written down');
  assert.equal(bad.length, 0, `${JSON.stringify(count)}\n` + bad.slice(0, 40).map((f) => `${f.rule}: ${f.what} at ${f.at.join(', ')} ${f.more}`).join('\n'));
  if (slug==='waxworks' || slug==='last-wick') workshopWalk(lay, w.fit, slug);
  if (cathedralStages.includes(slug)) cathedralWalk(lay, w, workshop);
});

// The Choir Stair, finished from its approved grey levels: nothing hangs in the air, and no wall or chapel has closed the middle of a fight or of a way
const choir=['first-breath','rehearsal','open-book','choir-loft','bell-walk','pendulum','belfry','final-refrain','citadel','warrant','silent-keys','behind-the-veil'];
for (const slug of choir) test(`stair/${slug} fits together`, async () => {
  const { w, lay } = await build('stair', slug), bad = faults(w.fit, lay);
  assert.ok(w.fit.stones.length > 50000, 'nothing was written down');
  assert.equal(bad.length, 0, bad.slice(0, 40).map((f) => `${f.rule}: ${f.what} at ${f.at.join(', ')} ${f.more}`).join('\n'));
  const free = (id, x, z) => { const v = lay.keep({ x, z }, .7); assert.ok(lay.shapeOf(x, z) && Math.hypot(v.x - x, v.z - z) < .01, `${id} is blocked at ${x.toFixed(1)}, ${z.toFixed(1)}`); };
  for (const q of w.fit.circles) for (let i = 0; i < 16; i++) for (const r of [0, q.radius * .5, q.radius - .8]) free('a fight', q.x + Math.cos(i * Math.PI / 8) * r, q.z + Math.sin(i * Math.PI / 8) * r);
});

// Exercise the opening as well as the saved route. The blocked and
// unblocked states must agree in the rendered scene and in collision.
function cathedralWalk(lay,w,workshop) {
  const [rooms,roads,packs,diameters,boss]={
    'unlit-nave':[8,9,59,[38,40,36]],
    'citadel':[8,8,57,[38,28,38],'ignace-drum'],
    'shadow-play':[8,9,46,[38,28]],
    'behind-the-veil':[7,7,49,[38,24,38],'uncounted-rotunda'],
  }[lay.planned];
  const clear=(id,x,z,pad)=>{
    const v=lay.keep({x,z},pad);
    assert.ok(lay.shapeOf(x,z) && Math.hypot(v.x-x,v.z-z)<.008,id+' is blocked at '+[x,z].join(', '));
  };
  assert.equal(lay.P.length,rooms);
  assert.equal(lay.B.length,roads);
  assert.equal(lay.foes.length,packs);
  assert.equal(lay.chests.length,3);
  assert.deepEqual(w.fit.circles.map(q=>2*q.radius),diameters);
  assert.equal(lay.P.find(p=>p.boss)?.id,boss);
  // the ruins round about: meshes of their own in a grey level, stones of their own in a finished one
  if(workshop.surrounds) for(const [name,n] of workshop.surrounds) assert.ok(n>50,name+' was not built');
  else assert.ok(w.g.children.some(m=>m.userData.layer==='surrounds'));
  for(const p of lay.P) clear(p.id,p.x+p.enter[0],p.z+p.enter[1],1.2);
  for(const q of [...lay.foes,lay.items.get('exit')]) clear(q.id,q.x,q.y,1.2);
  if(lay.planned==='unlit-nave') {
    assert.deepEqual(lay.foes.filter(q=>q.id.startsWith('champion')).map(q=>[q.x,q.y]),[[44,-106],[52,-106]]);
  } else if(lay.planned==='shadow-play') {
    const projectors=lay.plan.items.filter(q=>q.id.startsWith('projector-'));
    assert.deepEqual(projectors.map(q=>[q.x,q.y]),[[34,-90],[28,-80],[40,-80]]);
    for(const q of projectors) {
      const pushed=lay.keep({x:q.x,z:q.y});
      assert.ok(Math.hypot(pushed.x-q.x,pushed.z-q.y)>1);
      for(const s of [-1,1]) clear(q.id,q.x+s*2,q.y,.5);
    }
    assert.equal(lay.plan.items.some(q=>q.type==='boss'),false);
  } else {
    const q=lay.plan.items.find(q=>q.type==='boss');
    clear(q.id,q.x,q.y,1.5);
    if(lay.planned==='behind-the-veil') {
      const lamp=lay.items.get('rotunda-bronze-lantern'), p=lay.at(boss);
      assert.equal(q.id,'boss-uncounted-soul');
      assert.deepEqual([lamp.x,lamp.y],[-75,-80]);
      assert.ok(Math.hypot(lamp.x-p.x,lamp.y-p.z)>23);
      for(const s of [-1,1]) clear(lamp.id,lamp.x+s*3.5,lamp.y,.5);
    }
  }

  const door=lay.plan.items.find(q=>q.type==='door'&&q.hidden);
  const {x,y:z}=door, panel=workshop.panel, b=lay.B.find(b=>b.way==='secret');
  const step=(distance,act)=>{
    const p={x:x-distance*b.d[0],z:z-distance*b.d[1],act};
    for(const f of workshop.watching) f({p});
  };
  const before=lay.keep({x,z});
  assert.ok(Math.hypot(before.x-x,before.z-z)>.42);
  step(7,{id:'attack',t:.2});
  step(2.3,null);
  assert.equal(lay.doors().length,1);
  assert.equal(panel.visible,true);
  step(2.3,{id:boss?'dodge':'attack',t:.2});
  assert.equal(lay.doors().length,0);
  assert.equal(panel.visible,false);
  clear(door.id,x,z,1.5);

  for(const link of lay.B) {
    const count=Math.ceil(link.L/.1);
    for(let k=0;k<=count;k++) {
      const d=link.L*k/count;
      clear(link.id,link.A[0]+d*link.d[0],link.A[1]+d*link.d[1],1.5);
    }
  }
}

// The flood fill catches a completely blocked room. Also test the actual
// route through each junction, including the bend around the dipping rack.
function workshopWalk(lay, fit, slug) {
  const court = slug === 'last-wick';
  const clear = (id,x,z,r) => {
    const o=lay.keep({x,z},r);
    assert.ok(Math.hypot(o.x-x,o.z-z)<0.012, `${id} narrows at ${x.toFixed(2)}, ${z.toFixed(2)}`);
  };
  assert.equal(lay.P.length,court?11:15);
  assert.equal(lay.B.length,court?12:17);
  assert.equal(lay.chests.length,court?3:4);
  assert.equal(lay.foes.length,court?86:78);
  for (const p of lay.P) {
    const [a,b]=p.enter ?? [0,p.boss?3.5:1.2];
    clear(p.id,p.x+a,p.z+b,0.5);
  }
  for(const q of lay.foes) clear(q.id,q.x,q.y,1.25);
  const door=lay.items.get(court?'wick-secret-door':'flue-secret-door');
  if(court) {
    assert.equal(lay.P.find(p=>p.boss)?.id, 'sister-wick-court');
    assert.deepEqual(fit.circles.map(q=>q.radius),[19,14,22,20]);
    assert.equal(fit.approaches.length,22);
    for(const q of [lay.items.get('boss-sister-wick'),lay.items.get('exit')]) clear(q.id,q.x,q.y,1.5);
    assert.ok(Math.abs(lay.keep({x:door.x,z:door.y}).z-door.y)>0.42);
  } else {
    assert.equal(lay.canStrike({x:door.x+2,z:door.y}),true);
    assert.equal(lay.canStrike({x:door.x+7,z:door.y}),false);
    assert.ok(Math.abs(lay.keep({x:door.x,z:door.y}).x-door.x)>0.42);
  }
  lay.open(door.id);
  clear(door.id,door.x,door.y,0.62);
  for (const b of lay.B) {
    const path=[b.A,...(b.via ?? []),b.C];
    for(let j=1;j<path.length;j++) {
      const [x,z]=path[j-1], dx=path[j][0]-x, dz=path[j][1]-z;
      const n=Math.ceil(Math.hypot(dx,dz)/0.1);
      for(let k=0;k<=n;k++) clear(b.id,x+dx*k/n,z+dz*k/n,court?1.5:1.05);
    }
  }
}

test('packing a hall keeps every face, crease, colour and UV seam', async () => {
  const {pack} = await import('../js/halls/pack.js');
  const g = new T.BoxGeometry(5,6,8,7,7,7).toNonIndexed();
  const n = g.attributes.position.count, colors = new Float32Array(n*3);
  colors.fill(0.872);
  colors[0] = 1.66;
  g.setAttribute('color',new T.BufferAttribute(colors,3));
  g.attributes.uv.setX(6,0.756);
  const original = g.clone();
  pack(g);
  assert.equal(g.index.count,n);
  assert.ok(g.attributes.position.count<n);
  for (let i=0;i<n;i++) {
    const v=g.index.getX(i);
    for (const k of ['position','uv','normal','color']) {
      const a=original.attributes[k],b=g.attributes[k];
      for (const get of a.itemSize===3 ? ['getX','getY','getZ']:['getX','getY']) {
        const err=Math.abs(a[get](i)-b[get](v));
        assert.ok(err<=(k==='color' ? 0.001 : k==='normal' ? 0.00002 : 0),`corner ${i}, ${k} differs by ${err}`);
      }
    }
  }
});

test('the distant hall shares vertex buffers, keeps close walls detailed and releases both indices', async () => {
  const {finishMesh, closeModel}=await import('../js/halls/pack.js');
  const c={watching:[]}, cam=new T.PerspectiveCamera(55,1,.1,500);
  const full=new T.PlaneGeometry(160,8,2048,12).rotateX(-Math.PI/2);
  const m=new T.Mesh(full);
  finishMesh(c,m);
  const aim=(x,y)=>{
    cam.position.set(x,y,0);
    for(const update of c.watching) update({cam});
    return m.geometry;
  };
  // A camera looking down near one end of the walk can be far from
  // the centre. Only the distance to the nearest masonry matters.
  assert.equal(aim(78,36),full);
  const low=aim(78,124);
  assert.notEqual(low,full);
  assert.equal(closeModel(low),full);
  assert.ok(low.index.count<.69*full.index.count);
  for(const [key,a] of Object.entries(full.attributes)) assert.equal(low.attributes[key],a);
  for(const i of low.index.array) assert.ok(i<full.attributes.position.count);
  assert.equal(aim(78,80),low);
  assert.equal(aim(78,74),full);
  assert.equal(aim(78,80),full);
  const released=[];
  for(const g of [low,full]) g.addEventListener('dispose',()=>released.push(g));
  aim(78,130).dispose();
  assert.equal(released.length,2);
  assert.equal(new Set(released).size,2);
});

test('trimming a gallery draw never removes a triangle touching the camera frustum', async () => {
  const {finishMesh}=await import('../js/halls/pack.js');
  const g=new T.PlaneGeometry(80,8,1024,12).rotateX(-Math.PI/2);
  const m=new T.Mesh(g), cam=new T.PerspectiveCamera(55,1,.1,500);
  m.position.set(6,2,-9);
  m.updateMatrixWorld();
  finishMesh({watching:[]},m);
  const frustum=new T.Frustum(), box=new T.Box3(), p=new T.Vector3();
  for(const x of [-31,7,39]) {
    cam.position.set(x,11,-9);
    cam.up.set(0,0,-1);
    cam.lookAt(x,2,-9);
    cam.updateMatrixWorld();
    m.onBeforeRender(null,null,cam,g);
    const {start,count}=g.drawRange;
    assert.ok(count>0 && count<g.index.count);
    frustum.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    for(let i=0;i<g.index.count;i+=3) {
      if(i>=start && i<start+count) continue;
      box.makeEmpty();
      for(let j=0;j<3;j++) box.expandByPoint(p.fromBufferAttribute(g.attributes.position,g.index.getX(i+j)).applyMatrix4(m.matrixWorld));
      assert.ok(!frustum.intersectsBox(box),'clipped a visible triangle');
    }
  }
});

// The rules themselves, each on a few blocks standing on a floor of 40 by 40 metres. The hero keeps to its western side
const floor = { P: [{ id: 'room', x: -15, z: 0 }], shapeOf: (x, z) => (Math.abs(x) < 20 && Math.abs(z) < 20 ? { id: 'room' } : undefined), ground: () => 0, keep: (p) => (p.x > -10 ? { x: -10, z: p.z } : p) };
const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const box = (fit, [x, y, z], [w, h, d], what, of) => stone(fit, [-w / 2, -h / 2, -d / 2], [w / 2, h / 2, d / 2], ID, [x, y, z], { what, of });
const rules = (build, lay = floor) => { const fit = record(); build(fit); return faults(fit, lay).map((f) => f.rule); };

test('a stone in the air floats, and one on a heap does not', () => {
  assert.deepEqual(rules((f) => box(f, [0, 3, 0], [1, 1, 1])), ['floats']);
  assert.deepEqual(rules((f) => { box(f, [0, 0.5, 0], [1, 1, 1]); box(f, [0.3, 1.5, 0], [1, 1, 1]); }), []);
  assert.deepEqual(rules((f) => box(f, [30, 3, 0], [1, 1, 1], 'adrift')), []);
});

test('room jumps clear the edge of a sloping wax channel by a full player radius', () => {
  const hazard={id:'trench',type:'zone',kind:'hazard',parent:'room',x:-14,y:0,w:2.6,h:32,angle:62};
  const arrivals=dz=>rules(()=>{}, {...floor,plan:{items:[hazard]},P:[{id:'room',x:-13,z:0,enter:[0,dz]}]});
  assert.deepEqual(arrivals(1.2),['unsafe arrival']);
  assert.deepEqual(arrivals(3.45),[]);
});

test('a prop beside the walking line can narrow an otherwise reachable landing', () => {
  const route = f => f.approaches.push({what:'landing',a:[-9,-6],b:[9,6]});
  const wall = z => ({...floor,keep: (p,r) => Math.hypot(p.x,p.z-z)<r ? {x:p.x+1,z:p.z} : p});
  assert.deepEqual(rules(route,wall(1.75)),['narrow approach']);
  assert.deepEqual(rules(route,wall(1.94)),[]);
});

test('a gate spans the actual approach, including on diagonal landings', () => {
  const gate=(left,right)=>rules(f=>f.openings.push({what:'gate',a:[-6,-8],b:[6,8],left,right}));
  assert.deepEqual(gate([-4,3],[4,-3]),[]);
  assert.deepEqual(gate([4,-3],[-4,3]),[]);
  assert.deepEqual(gate([-3,3],[5,-3]),['off route']);
  assert.deepEqual(gate([5,15],[13,9]),['off route']); // on the line beyond the landing
  assert.deepEqual(gate([-4,1],[4,-1]),['skew opening']);
  assert.deepEqual(gate([1,1],[1,1]),['invalid opening']);
});

test('a chest in the middle or at the rim of a fighting circle narrows the floor', () => {
  const circle = f => f.circles.push({ what:'yard', x:0, z:0, radius:7 });
  const at = x => ({ ...floor, keep:p=>Math.hypot(p.x-x,p.z)<1 ? {x:x+1,z:p.z}:p });
  assert.deepEqual(rules(circle,at(0)),['blocked circle']);
  assert.deepEqual(rules(circle,at(7.8)),['blocked circle']);
  assert.deepEqual(rules(circle,at(8.1)),[]);
});

test('a shared plinth cannot hide a gap between two wall heads', () => {
  const corner = height => f => {
    box(f, [0, 0.5, 0], [6, 1, 2]);
    for (const x of [-2, 2]) box(f, [x, 2, 0], [2, 4, 2]);
    box(f, [0, height / 2, 0], [2, height, 2]);
    f.seams.push({ what: 'return', a: [-2, 3.6, 0], b: [2, 3.6, 0] });
  };
  assert.deepEqual(rules(corner(4)), []);
  assert.deepEqual(rules(corner(3)), ['open seam']);
});

test('a rib comes down on a pier, not beside it and not on the wall between two', () => {
  const vault = (x, wall) => (f) => { box(f, [0, 2, 0], [1, 4, 1], 'pier', 1); if (wall) box(f, [2, 2, 0], [3, 4, 0.4], 'wall', 2); box(f, [x, 4.2, 0], [0.4, 0.4, 0.4], 'rib', 3); f.feet.push({ what: 'rib', of: 3, p: [x, 4, 0] }); };
  assert.deepEqual(rules(vault(0)), []);
  assert.ok(rules(vault(1.4)).includes('no footing'));
  assert.deepEqual(rules(vault(2, true)), ['no footing']);
});

test('a snapped rib stops well clear of a wall, or touches it', () => {
  const snapped = (gap) => (f) => { box(f, [0, 2, 0], [1, 4, 1], 'pier', 1); box(f, [2, 4.2, 0], [4, 0.4, 0.4], 'rib', 2); box(f, [4 + gap + 0.25, 4, 0], [0.5, 8, 4], 'wall', 3); f.feet.push({ what: 'rib', of: 2, p: [4, 4.2, 0], snapped: true }); };
  assert.deepEqual(rules(snapped(0.5)), ['stops short']);
  assert.deepEqual(rules(snapped(2)), []);
});

test('walls stand on something, chains hang from something, props rest on something, rails end at something', () => {
  assert.deepEqual(rules((f) => f.stands.push({ what: 'wall', p: [21, 0, 0], r: 0.15 })), ['stands on nothing']);
  assert.deepEqual(rules((f) => f.hung.push({ what: 'chain', p: [0, 6, 0] })), ['hangs from nothing']);
  assert.deepEqual(rules((f) => f.rests.push({ what: 'candle', p: [0, 0.6, 0] })), ['rests on nothing']);
  assert.deepEqual(rules((f) => f.rests.push({ what: 'candle', p: [0, 0, 0] })), []);
  assert.deepEqual(rules((f) => f.ends.push({ what: 'rail', p: [0, 0.6, 0], of: 1 })), ['loose end']);
  assert.deepEqual(rules((f) => { box(f, [0, 1, 0], [0.6, 2, 0.6], 'post', 2); f.ends.push({ what: 'rail', p: [0.4, 0.6, 0], of: 1 }); }), []);
});

test('nobody walks through a model or a stone', () => {
  const free = { ...floor, keep: (p) => p }, round = { ...floor, keep: (p) => (Math.abs(p.x - 5) < 1.5 && Math.abs(p.z - 5) < 1.5 ? { x: 3.4, z: p.z } : p) };
  for (const what of ['hallSaint', undefined]) {
    const block = (f) => box(f, [5, 1, 5], [2, 2, 2], what);
    assert.deepEqual(rules(block, free), ['walks through']);
    assert.deepEqual(rules(block, round), []);
  }
});

test('a stone whose colour is not a number is found, because it would be drawn black', () => {
  const tinted = (tone) => (f) => { box(f, [0, 0.5, 0], [1, 1, 1]); f.stones[0].tone = tone; };
  assert.deepEqual(rules(tinted([0.5, 0.5, 0.6])), []);
  assert.deepEqual(rules(tinted([0.5, 0.5, 0.6] * 0.95)), ['not a number']);
});

test('every room, chest and way out can be reached, but for what a secret way hides', () => {
  const at = (x) => (x < -2 ? 'a' : x > 2 ? 'b' : 'way'), two = (way, shut) => ({
    P: [{ id: 'a', x: -8, y: 0, z: 0 }, { id: 'b', x: 8, y: 0, z: 0 }], B: [{ a: 0, b: 1, way }], ground: () => 0,
    plan: { items: [{ type: 'start', x: -8, y: 0 }, { type: 'treasure', x: 9, y: 0 }] },
    shapeOf: (x, z) => (Math.abs(x) < 12 && Math.abs(z) < 4 ? { id: at(x) } : undefined), keep: (p) => (shut && Math.abs(p.x) < 1 ? { x: 1.5, z: p.z } : p),
  });
  assert.deepEqual(rules(() => {}, two('main', false)), []);
  assert.deepEqual(rules(() => {}, two('main', true)), ['cut off', 'cut off']);
  assert.deepEqual(rules(() => {}, two('secret', true)), []);
});
