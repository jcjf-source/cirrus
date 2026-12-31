import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as T from '../js/three.js';
import { labelOf, stageVoyage, stagesFor } from '../js/realm_stages.js';
import { footing } from '../js/footsteps.js';
import { practiceCrew } from '../js/practice.js';
import { buildPlanned, plannedStage } from '../js/plan_stages.js';
import { decode } from '../js/editor/storage.js';
import { record, faults } from '../js/halls/fit.js';
import { ports } from '../js/halls/sea/stages.js';
import { WATER } from '../js/halls/sea/kit.js';
import { destination } from '../tools/cathedral-review/levels.js';
import { sea } from '../tools/cathedral-review/sea-levels.js';
import { framed } from '../tools/cathedral-review/scene.js';

// The painter's canvas is not needed to see where a stone lies
const nothing=()=>new Proxy(function(){},{get:(_,k)=>k===Symbol.toPrimitive?()=>0:k==='width'?100:k==='data'?new Uint8ClampedArray(4):nothing(),apply:()=>nothing(),set:()=>true});
globalThis.document??={createElement:()=>({width:0,height:0,getContext:()=>nothing(),style:{}})};

test('the sea chart, named Explore visits and review links cover the same twelve levels',()=>{
  const {account}=practiceCrew('vesper');
  assert.equal(ports.length,12);
  assert.deepEqual(ports.map(q=>q.slug),stagesFor('sea').map(q=>q.slug));
  assert.equal(sea.reduce((n,level)=>n+level.rooms.length,0),95);
  assert.deepEqual(destination(sea,''),[0,0]);
  assert.deepEqual(destination(sea,'#citadel/7'),[8,6]);
  assert.deepEqual(destination(sea,'#three-signs/8'),[10,5]);
  assert.equal(WATER,-.34);
  for(const [i,{slug,plan}] of ports.entries()){
    const v=stageVoyage(account,'sea',slug);
    assert.deepEqual([v.stage,v.pal,v.walk],[slug,'brine',true]);
    assert.equal(plannedStage('sea',slug).plan,plan);
    assert.match(labelOf('sea',stagesFor('sea')[i]),/ · In progress$/);
    assert.equal(plannedStage('sea',slug,false),undefined);
    assert.deepEqual(destination(sea,'#'+slug),[i,sea[i].start]);
    for(const j of sea[i].rooms.keys()) assert.deepEqual(destination(sea,'#'+slug+'/'+(j+1)),[i,j]);
  }
  assert.equal(plannedStage('sea',''),undefined);
  assert.notEqual(plannedStage('sea','citadel'),plannedStage('lamps','citadel'));
});

// Former building sites and the centre aisles of the working decks.
// Check physical movement and the rendered mesh independently.
const openAir={
  'keep-it-dark':[[-132.8,30.43],[-117.76,25.58],[-89,-85.1],[30,-99.2]],
  'anchor-watch':[[-190,128]],
  'pearl-divers':[[-198,62]],
  'three-signs':[[64,-112],[64,-119]],
  'behind-the-veil':[[-174,-132.1],[-196,-108.5],[-27,120],[-63,152],[-125,148]],
};

const expected=[
  // Road count, individual enemy marks, diameters of clear floors.
  [9,14,[26,24,34]], [10,24,[28,26,34]], [9,22,[24,24]], [10,7,[26,28,40]],
  [10,16,[26,24,34]], [10,40,[26,24,38]], [9,8,[26,28,40]], [10,12,[26,26,30,38]],
  [10,11,[28,24,26,40]], [8,7,[26,26,40]], [9,13,[26,26]], [9,11,[26,26,24,40]]
];

for(const [i,port] of ports.entries())test('sea/'+port.slug+' fits and preserves the dry route',async()=>{
  const stage=plannedStage('sea',port.slug),hall=await stage.hall();
  const doc=decode(JSON.parse(readFileSync(new URL('../'+stage.plan,import.meta.url))));
  const original=JSON.stringify(doc);
  const lay=buildPlanned(doc,hall,{realm:'sea',stage:port.slug,seed:1482+i});
  const w={lay,fit:record(),g:new T.Group()};
  const coasts=[],shade=[],pools=[],thin={value:0};
  let released=false;
  const water={level:WATER,shore:(p,P)=>coasts.push([p,P]),shadow:(...p)=>shade.push(p),pool:(...p)=>pools.push(p),buoy(){},dispose(){released=true;}};
  const scene=hall.setting(w,water,undefined,thin);
  assert.equal(scene.ocean,water);
  for(const p of lay.P)scene.island(p);
  for(const b of lay.B)scene.bridge(b);
  scene.horizon();
  assert.equal(lay.port,port);
  assert.equal(lay.P[0].id,port.first);
  assert.deepEqual(lay.P.map(p=>p.id),sea[i].rooms.map(q=>q.id));
  assert.deepEqual(lay.P.map(p=>p.called),sea[i].rooms.map(q=>q.name));
  const [roads,marks,clear]=expected[i];
  assert.equal(lay.B.length,roads);
  assert.deepEqual(w.fit.circles.map(q=>q.radius*2),clear);
  assert.equal(lay.foes.reduce((n,q)=>n+q.count,0),marks);
  assert.equal(lay.chests.length,1);
  const spawn=lay.plan.items.find(q=>q.type==='start'),first=lay.P[0];
  assert.deepEqual(first.enter,[spawn.x-first.x,spawn.y-first.z]);
  assert.equal(lay.P.find(p=>p.boss)?.id,lay.plan.items.find(q=>q.type==='boss')?.parent);
  assert.ok(coasts.length||shade.length);
  assert.equal(pools.length,port.slug==='pearl-divers'?9:0);
  for(const [x,z,rx,rz,a,y] of pools) {
    assert.ok([x,z,rx,rz,a,y].every(Number.isFinite));
    assert.ok(y>lay.ground(x,z)&&y<lay.ground(x,z)+.1);
  }
  for(const p of lay.P) {
    assert.ok(['wood','stone'].includes(p.surface));
    assert.equal(footing(w,p),p.surface);
  }
  for(const b of lay.B) {
    const u=(b.s0+b.s1)/2;
    assert.equal(footing(w,{x:b.A[0]+u*b.d[0],z:b.A[1]+u*b.d[1]}),b.surface);
  }
  assert.ok(shade.every(p=>p.every(Number.isFinite)));
  assert.ok(w.g.children.some(m=>m.userData.layer==='surrounds'));
  assert.ok(w.g.children.every(m=>m.geometry.attributes.position.array.every(Number.isFinite)));
  assert.equal(w.fit.approaches.length,2*(roads-1));
  const errors=faults(w.fit,lay);
  assert.deepEqual(errors,[],JSON.stringify(errors.slice(0,8)));

  const free=(id,x,z,r=1)=>{
    const pt=lay.keep({x,z},r);
    assert.ok(lay.shapeOf(x,z)&&Math.hypot(pt.x-x,pt.z-z)<.008,id+' blocked at '+[x,z]);
    assert.ok(lay.ground(x,z)>=0,id+' underwater');
  };
  for(const [x,z] of openAir[port.slug]??[]) {
    free(port.slug,x,z,.65);
    const above=new T.Vector3(x,lay.ground(x,z)+18,z);
    const ray=new T.Raycaster(above,new T.Vector3(0,-1,0),0,17.65);
    const [hit]=ray.intersectObjects(w.g.children,false);
    assert.ok(!hit,'Obstructed at '+[x,z]+' by '+hit?.object.name);
  }
  for(const p of lay.P) {
    free(p.id,p.x+p.enter[0],p.z+p.enter[1],1.2);
    for(const aspect of [16/9,1,9/16,.45]){
      const {marker,target,radius,pitch,yaw,fov}=framed(p,aspect,lay.P[sea[i].start]===p,true);
      const cam=new T.PerspectiveCamera(fov,aspect,.12,1600),d=radius*Math.cos(pitch);
      cam.position.copy(target).add(new T.Vector3(d*Math.sin(yaw),radius*Math.sin(pitch),d*Math.cos(yaw)));
      cam.lookAt(target);cam.updateMatrixWorld();
      for(const h of [0,1.8]){
        const v=marker.clone().add(new T.Vector3(0,h,0)).project(cam);
        assert.ok(Math.abs(v.x)<.96 && Math.abs(v.y)<.96 && Math.abs(v.z)<1,p.id+' figure cropped at '+aspect);
      }
    }
  }
  for(const q of lay.plan.items) {
    if(['start','exit','boss','enemy'].includes(q.type))free(q.id,q.x,q.y);
    if(q.type==='enemy'&&q.count>1) for(let j=0;j<q.count;j++){
      const t=j*2*Math.PI/q.count;
      free(q.id,q.x+q.radius*Math.cos(t),q.y+q.radius*Math.sin(t));
    }
  }

  const b=lay.B.find(v=>v.way==='secret'),door=lay.plan.items.find(q=>q.type==='door');
  const panel=w.g.children.find(m=>m.userData.layer==='panel');
  const {x,y:z}=door;
  const moved=lay.keep({x,z});
  assert.ok(Math.hypot(moved.x-x,moved.z-z)>.42);
  const visit=(d,act)=>scene.watch({p:{x:x-d*b.d[0],z:z-d*b.d[1],act}});
  visit(6,{id:'attack',t:.24});
  visit(2.1,null);
  assert.equal(lay.doors().length,1);
  assert.ok(panel.visible);
  visit(2.1,{id:i%2?'attack':'dodge',t:.24});
  assert.equal(lay.doors().length,0);
  assert.equal(panel.visible,false);
  for(const r of lay.B) {
    const n=Math.ceil(r.L/.1);
    for(let j=0;j<=n;j++) {
      const u=j*r.L/n;
      free(r.id,r.A[0]+r.d[0]*u,r.A[1]+r.d[1]*u,1.5);
    }
  }
  scene.dispose();
  assert.equal(thin.value,0);
  assert.ok(released);
  assert.equal(JSON.stringify(doc),original);
});

// What a visitor walks through: the finished level stands on the grey one, and nothing it adds closes a fight, a road or an enemy's mark.
for(const [i,port] of ports.entries())test('sea/'+port.slug+' keeps its ways open once it is finished',async()=>{
  const stage=plannedStage('sea',port.slug),hall=await stage.hall();
  const doc=decode(JSON.parse(readFileSync(new URL('../'+stage.plan,import.meta.url))));
  const lay=buildPlanned(doc,hall,{realm:'sea',stage:port.slug,seed:1482+i});
  const w={lay,g:new T.Group(),lamps:[],glints:[],halos:[],smokes:[],time:{value:0}},pools=[];
  const water={level:WATER,shore(){},shadow(){},pool:(...p)=>pools.push(p),buoy(){},dispose(){}};
  const scene=hall.setting(w,water,()=>{},{value:0});
  for(const p of lay.P)scene.island(p);
  for(const b of lay.B)scene.bridge(b);
  scene.horizon();
  const solid=w.g.children.filter(m=>m.geometry?.attributes.position);
  assert.ok(solid.reduce((n,m)=>n+m.geometry.attributes.position.count,0)>1e6,'the level is still grey');
  assert.ok(solid.every(m=>m.geometry.attributes.position.array.every(Number.isFinite)));
  for(const [x,z,,,,y] of pools)assert.ok(lay.shapeOf(x,z)&&y>lay.ground(x,z)&&y<lay.ground(x,z)+.12,'a pool hangs at '+[x,z,y]);
  const free=(id,x,z,r)=>{const v=lay.keep({x,z},r);assert.ok(lay.shapeOf(x,z)&&Math.hypot(v.x-x,v.z-z)<.01,id+' blocked at '+[x,z]);};
  for(const q of lay.plan.items)if(['start','exit','boss','enemy'].includes(q.type))free(q.id,q.x,q.y,1);
  lay.unseal(); // the hidden way is walled up until someone finds it
  assert.equal(lay.doors().length,0);
  for(const b of lay.B)for(let u=0;u<=b.L;u+=.5)free(b.id,b.A[0]+b.d[0]*u,b.A[1]+b.d[1]*u,1.5);
  scene.dispose();
});
