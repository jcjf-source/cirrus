import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as T from '../js/three.js';
import { labelOf, stageVoyage, stagesFor } from '../js/realm_stages.js';
import { footing } from '../js/footsteps.js';
import { orbitHeight } from '../js/lookout.js';
import { angle, at, len, rad } from '../js/halls/cathedral/blocks.js';
import { practiceCrew } from '../js/practice.js';
import { buildPlanned, plannedStage } from '../js/plan_stages.js';
import { decode } from '../js/editor/storage.js';
import { record, faults } from '../js/halls/fit.js';
import { ports } from '../js/halls/sea/stages.js';
import { WATER } from '../js/halls/sea/kit.js';
import { destination } from '../tools/cathedral-review/levels.js';
import { sea, keyView } from '../tools/cathedral-review/sea-levels.js';
import { framed } from '../tools/cathedral-review/scene.js';

// The painter's canvas is not needed to see where a stone lies
const nothing=()=>new Proxy(function(){},{get:(_,k)=>k===Symbol.toPrimitive?()=>0:k==='width'?100:k==='data'?new Uint8ClampedArray(4):nothing(),apply:()=>nothing(),set:()=>true});
globalThis.document??={createElement:()=>({width:0,height:0,getContext:()=>nothing(),style:{}})};

test('a closed mooring ring shows and lights the outside of the iron, including the seam',async()=>{
  const {Finished}=await import('../js/halls/sea/made/bench.js');
  const k=new Finished({w:{}},{id:'ring',y:0}),steps=16,sides=8;
  const path=Array.from({length:steps},(_,i)=>{
    const a=i*2*Math.PI/steps;
    return [2*Math.cos(a),1,2*Math.sin(a)];
  });
  k.tube(path,.12,['iron',[1,1,1]],{closed:true,n:sides});
  const {P,N,I,m}=k.lot('iron');
  assert.equal(m,steps*sides*6);
  const point=i=>new T.Vector3().fromArray(P,3*I[i]);
  for(let i=0;i<m;i+=3){
    const a=point(i),b=point(i+1),c=point(i+2);
    const centre=new T.Vector3(a.x,0,a.z).setLength(2);
    centre.y=1;
    const outward=a.clone().sub(centre);
    assert.ok(b.sub(a).cross(c.sub(a)).dot(outward)>0,'inward triangle at '+i);
    assert.ok(new T.Vector3().fromArray(N,3*I[i]).dot(outward)>0,'inward normal at '+i);
  }
});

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
  'admiralty-pier':[[-107,77],[-104,77],[-101,77]],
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
  if(port.slug==='breakwater') {
    // The survey has a short unscaled plinth.
    for(const x of [17,24,31]) {
      const p=lay.keep({x,z:65},.35);
      assert.ok(Math.hypot(p.x-x,p.z-65)>.25,'walks through the plinth');
    }
    free('nacre-bed',24,70,.6);
  }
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
      const room=framed(p,aspect,lay.P[sea[i].start]===p,true);
      const key=keyView(p.id,aspect);
      for(const pose of key?[room,key]:[room]) {
        const {radius,pitch,yaw,fov}=pose;
        const target=pose===key?new T.Vector3(...pose.target):pose.target;
        const cam=new T.PerspectiveCamera(fov,aspect,.12,1600),d=radius*Math.cos(pitch);
        cam.position.copy(target).add(new T.Vector3(d*Math.sin(yaw),radius*Math.sin(pitch),d*Math.cos(yaw)));
        cam.lookAt(target);cam.updateMatrixWorld();
        for(const h of [0,1.8]){
          const v=room.marker.clone().add(new T.Vector3(0,h,0)).project(cam);
          assert.ok(Math.abs(v.x)<.96&&Math.abs(v.y)<.96&&Math.abs(v.z)<1,p.id+' figure cropped at '+aspect);
        }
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
  // Explore frames the player from the room's entry bearing. The head
  // can be visible while a salt bank hides the ground at their feet.
  for(const p of lay.P) {
    const {yaw,pitch,radius}=p.focus, d=radius*Math.cos(pitch);
    const x=p.x+p.enter[0],z=p.z+p.enter[1], y=lay.ground(x,z);
    const eye=new T.Vector3(x+d*Math.sin(yaw),y+orbitHeight(pitch,radius)+radius*Math.sin(pitch),z+d*Math.cos(yaw));
    const visible=(u,v,label)=>{
      const to=new T.Vector3(u,lay.ground(u,v)+.12,v),q=new T.Vector3();
      for(let i=1;i<100;i++){
        q.copy(eye).lerp(to,i/100);
        assert.ok(q.y>lay.ground(q.x,q.z),p.id+' salt bank hides '+label);
      }
    };
    visible(x,z,'the player’s boots');
    if(p.id==='dry-dock'){
      const b=lay.B.find(b=>b.id==='p-dock-ferry');
      visible(b.A[0]+b.d[0]*b.s0,b.A[1]+b.d[1]*b.s0,'the ferry bridge');
    }
  }
  // The finished salt must leave the whole playable disc at plan height.
  // An open collision path alone can still bury an attack vent or a gun.
  for(const p of lay.P){
    const r=lay.items.get(p.id).clear/2;
    if(!r)continue;
    for(const f of [0,.25,.5,.75,1])for(let j=0;j<32;j++){
      const a=j*Math.PI/16,x=p.x+r*f*Math.cos(a),z=p.z+r*f*Math.sin(a);
      assert.ok(Math.abs(lay.ground(x,z)-p.y)<.01,p.id+' raised fight floor at '+[x,z]);
    }
  }
  const panels=solid.filter(m=>m.userData.layer==='panel');
  const door=lay.plan.items.find(q=>q.type==='door'), passage=lay.B.find(b=>b.way==='secret');
  assert.ok(panels.length>=2 && panels.every(m=>m.visible),'missing material on '+door.id);
  assert.equal(lay.doors().length,1);
  // Check from the arriving player's side. An invisible collision
  // volume must never be the only thing sealing the way to the vault.
  const forward=new T.Vector3(passage.d[0],0,passage.d[1]);
  for(let i=-4;i<=4;i++)for(const h of [.3,1.25,1.75,2.6,3.7]){
    const side=i*(door.w/2-.13)/4;
    const from=new T.Vector3(door.x-forward.z*side,lay.ground(door.x,door.y)+h,door.y+forward.x*side);
    const ray=new T.Raycaster(from.addScaledVector(forward,-1.25),forward,0,1.58);
    assert.ok(ray.intersectObjects(panels,false).length,door.id+' gap across the approach at '+[side,h]);
  }
  // The entire cover, including any rope, fittings and cloth, must
  // vanish together. The two supporting jambs stay outside the door.
  lay.unseal();
  assert.equal(lay.doors().length,0);
  assert.ok(panels.every(m=>!m.visible),'part of '+door.id+' remains after opening');
  for(const s of [-1,0,1]){
    const x=door.x-passage.d[1]*s,z=door.y+passage.d[0]*s;
    free(door.id,x,z,.68);
  }
  // The passage stays hidden until the panel breaks, then the coffer
  // must be visible beyond the end of the planks. A ridge in Bow cove
  // previously lifted the player several metres above the chest.
  if(['salt-harbour','mooring','pearl-divers','breakwater'].includes(port.slug)){
    const room=lay.P[passage.b],chest=lay.plan.items.find(q=>q.type==='treasure');
    assert.equal(chest.parent,room.id);
    const x=passage.A[0]+passage.s1*passage.d[0],z=passage.A[1]+passage.s1*passage.d[1];
    for(let i=0;i<=40;i++)for(const side of [-1.5,0,1.5]){
      const u=x+(chest.x-x)*i/40-side*passage.d[1],v=z+(chest.y-z)*i/40+side*passage.d[0];
      assert.ok(Math.abs(lay.ground(u,v)-room.y)<.01,room.id+' salt across the coffer approach at '+[u,v]);
    }
  }
  if(port.slug==='breakwater') {
    // Walk up to both projecting ends of the carved plinth, including
    // the lip on the duel side, without passing through its timber.
    for(const [x,z] of [[34.5,66],[13.5,66],[21,68],[29,68]]) {
      const v=lay.keep({x,z},.35);
      assert.ok(Math.hypot(v.x-x,v.z-z)>.25,'walks through the cradle at '+[x,z]);
    }
    free('nacre-bed',24,70,.6);
  }
  if(port.slug==='behind-the-veil'){
    // Each post and its collar stand square on one foundation.
    for(const [x,z] of [[-4,.85],[9,1.5],[20,2.05],[2,29],[23,27],[28,24]]){
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8;
        const rise=lay.ground(x+1.28*Math.cos(a),z+1.28*Math.sin(a))-lay.at('tide-gauge-shoal').y;
        assert.ok(Math.abs(rise)<.01,'uneven gauge footing at '+[x,z]);
      }
    }
    // The far bank of the shoal must not hide the timber bridge.
    const p=lay.at('tide-gauge-shoal'),b=lay.B.find(q=>q.id==='p-shoal-raft');
    const target=[b.A[0]+b.d[0]*b.s0,b.A[1]+b.d[1]*b.s0];
    for(let j=0;j<=32;j++){
      const along=(a,i)=>a+(target[i]-a)*j/32;
      const x=along(p.x+p.enter[0],0),z=along(p.z+p.enter[1],1);
      assert.ok(Math.abs(lay.ground(x,z)-p.y)<.035,'ridge across the gauge line at '+[x,z]);
    }
  }
  if(port.slug==='warrant'){
    // The light stone and oak joints run continuously between the
    // two bridge mouths without buckling up over the drifts.
    const eddy=lay.at('inner-eddy');
    const paving=solid.filter(m=>m.userData.part===eddy.id&&m.userData.layer==='structure');
    // Probe the middle of the slabs, away from the open mortar joints.
    for(const [x,z] of [[69,117.5],[66.1,124.5],[60.5,130.9],[49.3,134.3],
                         [38.1,131.8],[28.4,126.6],[20.9,120.9]]){
      free('inner-eddy',x,z,.75);
      assert.ok(Math.abs(lay.ground(x,z)-eddy.y)<.015,'salt across the paving at '+[x,z]);
      const ray=new T.Raycaster(new T.Vector3(x,eddy.y+.25,z),new T.Vector3(0,-1,0),0,.24);
      const [hit]=ray.intersectObjects(paving,false);
      assert.ok(hit&&Math.abs(hit.point.y-eddy.y-.065)<.014,'missing eddy slab at '+[x,z]);
    }
    // Test the floor between vertices. A long triangle under the planks
    // used to emerge through the walking surface across the whole deck.
    const {closeModel}=await import('../js/halls/pack.js');
    const deck=closeModel(solid.find(m=>m.name==='rib-chute / deck / wood').geometry);
    const {position:v,color}=deck.attributes;
    let samples=0;
    for(let i=0;i<deck.index.count;i+=3){
      const [a,b,c]=[0,1,2].map(j=>deck.index.getX(i+j));
      if(color.getX(a)>.017||color.getX(b)>.017||color.getX(c)>.017)continue;
      for(const [u,t] of [[.5,.5],[.5,0],[0,.5],[1/3,1/3]]) {
        const mix=axis=>u*v[axis](a)+t*v[axis](b)+(1-u-t)*v[axis](c);
        const x=mix('getX'),y=mix('getY'),z=mix('getZ');
        if(lay.shapeOf(x,z)?.id!=='rib-chute')continue;
        assert.ok(y<lay.ground(x,z)-.035,'deck backing visible at '+[x,y,z]);
        samples++;
      }
    }
    assert.ok(samples>25,'missing underlay below the rib chute');
    const wreck=closeModel(solid.find(m=>m.name==='outer-current / structure / wood').geometry);
    const P=wreck.attributes.position, room=lay.at('outer-current');
    let bearing=false;
    for(let i=0;i<P.count;i++)if(Math.hypot(P.getX(i)+22,P.getZ(i)+170)<2.5 &&
      Math.abs(P.getY(i)-room.y)<1.48) bearing=true;
    assert.ok(bearing,'the stranded bow floats above the outer current');
  }
  if(port.slug==='three-signs'){
    for(const [id,x,z,r] of [['lead-line',194,48,4.4],['first-bearing',102,112,8.22],
      ['chart-shack',64,-110,3.44],['last-bearing',-42,108,5.87]]){
      const p=lay.at(id);
      for(let j=0;j<40;j++){
        const a=j*Math.PI/20, u=x+r*Math.cos(a), v=z+r*Math.sin(a);
        assert.ok(Math.abs(lay.ground(u,v)-p.y)<.01,id+' lifted inlay at '+[u,v]);
      }
    }
    const last=lay.at('last-bearing');
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8,x=last.x+last.enter[0]+1.05*Math.cos(a),z=last.z+last.enter[1]+1.05*Math.sin(a);
      assert.ok(Math.abs(lay.ground(x,z)-last.y)<.01,'salt ridge hides the player marker');
    }
    // A fallen gun and casks used to touch two of the shutter plinths.
    // Check the actual lower legs of a visitor working round each light.
    const props=solid.filter(m=>m.userData.part==='sighting-table'&&m.userData.layer==='structure');
    assert.ok(props.length);
    for(const id of ['shell','fluke','ray']){
      const lamp=lay.items.get('z-lamp-'+id);
      for(let i=0;i<24;i++){
        const a=i*Math.PI/12,x=lamp.x+2*Math.cos(a),z=lamp.y+2*Math.sin(a);
        free(lamp.id,x,z,.5);
        const ray=new T.Raycaster(new T.Vector3(x,lay.ground(x,z)+1,z),new T.Vector3(0,-1,0),0,.8);
        const [hit]=ray.intersectObjects(props,false);
        assert.ok(!hit,lamp.id+' crowded by '+hit?.object.name+' at '+[x,z]);
      }
    }
  }
  if(port.slug==='pearl-divers'){
    const altar=lay.items.get('z-pearl-shrine');
    for(const s of [-1,1])for(let z=-2;z<=2;z+=.5)
      free(altar.id,altar.x+s*4.05,altar.y+z,.8);
  }
  // The wreck by the tender and the east seawall used to cut across
  // the road in the finished mesh. They have no collision volumes.
  const scenery=solid.filter(m=>m.userData.part==='Salt flats'&&
    m.userData.layer==='surrounds'&&/ \/ (wood|stone)$/.test(m.name));
  if(port.slug==='salt-harbour'){
    // At Bow cove the lamp used to hang at face height, outside its
    // post's collision volume. Its arm should light the approach.
    const lamp=w.lamps.find(([x,,z])=>Math.hypot(x-138.74,z-42)<.7);
    assert.ok(lamp,'missing cove light');
    const [lx,ly,lz]=lamp,cove=lay.at('wrecked-bow-cove');
    assert.ok(Math.hypot(lx-cove.x,lz-cove.z)<Math.hypot(138.74-cove.x,42-cove.z)-.55);
    const plumb=new T.Raycaster(new T.Vector3(lx,lay.ground(lx,lz)+.1,lz),new T.Vector3(0,1,0),0,4);
    const [rim]=plumb.intersectObjects(solid.filter(m=>m.userData.part===cove.id&&m.name.endsWith(' / iron')),false);
    assert.ok(rim&&rim.distance>2.14,'low cove lantern');
    assert.ok(Math.abs(ly-rim.point.y-.38*.98*.84)<.02,'light separated from lantern');
    // The gangway is hoisted over the water. It meets the gunwale above
    // the east face of the quay, with no extra route into the ship.
    const quay=lay.at('launch-tongue'),east=Math.max(...quay.outline.map(([x])=>x));
    const ends=quay.outline.filter(([x])=>Math.abs(x-east)<.01);
    assert.equal(ends.length,2);
    const z=(ends[0][1]+ends[1][1])/2;
    const timber=scenery.filter(m=>m.name.endsWith(' / wood'));
    const tread=distance=>{
      const ray=new T.Raycaster(new T.Vector3(east+distance,13,z),new T.Vector3(0,-1,0),0,13);
      return ray.intersectObjects(timber,false)[0]?.point.y;
    };
    assert.equal(tread(1),undefined,'the launch stair touches the landing');
    const low=tread(3),mid=tread(8),high=tread(13);
    assert.ok(low>1.5 && low<3.5 && mid>low+2 && high>mid+2,'steps do not climb the broadside');
    assert.ok(!lay.shapeOf(east+3,z),'the raised ladder became a road');
    free('launch landing',east-3,z,1.2);
  }
  if(port.slug==='mooring'||port.slug==='pearl-divers'){
    // A visitor jumping here from the other side of the level used to
    // see two lines across the salt. The distant mesh had selected the
    // underside of each plank in place of its walking face.
    const pier=port.slug==='mooring';
    const floor=solid.find(m=>m.name===(pier?'chain-pier / structure / wood':'port-wreck / deck / wood'));
    const {x,z}=lay.at(pier?'chain-pier':'port-wreck');
    // Sample the entire walkway between bridge mouths, or cross the
    // wreck's planks diagonally through the visitor's starting area.
    const start=pier?lay.B.find(b=>b.id==='p-yard-pier').C:[x-11,z+8];
    const end=pier?lay.B.find(b=>b.id==='p-pier-shoal').A:[x+11,z-5];
    const coverage=eye=>{
      w.detail({position:eye,fov:55});
      let hits=0;
      for(let i=0;i<48;i++) {
        // Span more than one plank. The pier centreline itself runs
        // along an open seam between two boards in every bay.
        const t=(i+.5)/48,across=pier?((13*i)%17-8)*.17:0;
        const x=start[0]+t*(end[0]-start[0]),z=start[1]+t*(end[1]-start[1])+across;
        const origin=new T.Vector3(x,lay.ground(x,z)+.21,z);
        const hit=new T.Raycaster(origin,new T.Vector3(0,-1,0),0,pier ? .19 : .25).intersectObject(floor)[0];
        if(hit)hits++;
      }
      return hits;
    };
    const full=floor.geometry;
    const far=coverage(new T.Vector3(180,8,-12));
    assert.ok(floor.geometry!==full,'expected distant '+floor.name);
    const near=coverage(new T.Vector3(x,6,z));
    assert.ok(floor.geometry===full,'expected near '+floor.name);
    assert.ok(near>28&&far>near*.78,floor.name+' boards at distance '+far+' of '+near);
    w.detail({position:new T.Vector3(),fov:1}); // inspect the full meshes again
  }
  // The shoulders of a reef or pile of tumbled stones must end at
  // their collision footprint. These points used to be waist deep.
  const margins={
    'keep-it-dark':[['the-capes',-67,-85]],
    breakwater:[['the-saddle',-70,-116],['the-saddle',-88,-120],['coral-shelf',117,-9]],
    warrant:[['rib-chute',76,20]],
    'behind-the-veil':[['foundation-raft',147,-35],['foundation-raft',145,-38],['foundation-raft',143,-42]],
  };
  for(const [id,x,z] of margins[port.slug]??[]){
    free(id,x,z,.5);
    const sides=solid.filter(m=>m.userData.part===id&&m.userData.layer==='structure'&&/ \/ (chalk|stone)$/.test(m.name));
    const ray=new T.Raycaster(new T.Vector3(x,lay.ground(x,z)+1.9,z),new T.Vector3(0,-1,0),0,1.44);
    assert.ok(sides.length&&!ray.intersectObjects(sides,false).length,id+' stone reaches beyond the foot at '+[x,z]);
  }
  if(port.slug==='high-water'){
    // Check the two faces from outside. A reversed face looks like an
    // unsupported strip of paving even with the right collision floor.
    const b=lay.B.find(q=>q.id==='p-storm-breach');
    const wall=solid.filter(m=>m.name===b.id+' / deck / stone');
    for(const t of [.14,.45,.71,.88])for(const side of [-1,1]){
      const u=b.s0+t*(b.s1-b.s0),x=b.A[0]+u*b.d[0],z=b.A[1]+u*b.d[1];
      const out=new T.Vector3(-b.d[1]*side,0,b.d[0]*side);
      const eye=new T.Vector3(x,4,z).addScaledVector(out,b.w+5);
      const ray=new T.Raycaster(eye,out.negate(),0,5.01);
      assert.equal(lay.ground(x,z),8);
      assert.ok(ray.intersectObjects(wall,false).length,'missing wall face '+side+' at '+t);
    }
    for(const [part,axis,limit] of [['outfall','min',172.5],['breach','max',-114.3]]){
      const stream=solid.find(m=>m.name===part+' / structure / sluice');
      stream.geometry.computeBoundingBox();
      const box=stream.geometry.boundingBox;
      assert.ok(axis==='min'?box.min.x<limit:box.max.z>limit,part+' runoff stops at the grate');
    }
  }
  // A failed berth search is allowed to skip minor flotsam. Both
  // named landmarks must still be present on the far side of the room.
  if(port.slug==='keep-it-dark'||port.slug==='pearl-divers') {
    const hosts=solid.filter(m=>m.userData.part==='Salt flats'&&m.userData.layer==='surrounds');
    const landmark=(label,x,z,r,minHeight)=>{
      assert.ok(hosts.some(m=>{
        const p=m.geometry.attributes.position;
        for(let i=0;i<p.count;i++) {
          if(p.getY(i)>minHeight&&Math.hypot(p.getX(i)-x,p.getZ(i)-z)<r)return true;
        }
        return false;
      }),label+' is missing from '+port.slug);
    };
    if(port.slug==='keep-it-dark') {
      // The outer anchors sit farther offshore than the two yoke
      // stocks. Their rings are 14 m up and flank a larger pendant.
      landmark('west anchor',104,-44,7,13);
      landmark('east anchor',154,-19,7,13);
      const lamp=lay.items.get('z-twin-anchors');
      const panes=solid.filter(m=>m.name==='lantern-foot / structure / ember');
      const y=[];
      for(const m of panes){
        const p=m.geometry.attributes.position;
        for(let j=0;j<p.count;j++) {
          if(Math.hypot(p.getX(j)-lamp.x,p.getZ(j)-lamp.y)<2)y.push(p.getY(j));
        }
      }
      assert.ok(y.length&&Math.min(...y)>4&&Math.max(...y)-Math.min(...y)>2.5,
        'the lamp should light the approach without lowering the passage');
    } else {
      landmark('broken trawler',126,-87,20,14);
      landmark('bell ship',175,-107,18,25);
    }
  }
  if(port.slug==='anchor-watch'){
    // The cable up to the broken ring is a trail. A flat link buried
    // in salt or hidden by a plank leaves what looks like a row of bars.
    const ledge=lay.at('pawl-ledge'),fittings=solid.filter(m=>m.userData.part===ledge.id);
    const tail=[-99.6,-144.6],toe=at([-130.86,-165.64],rad(-51),-3.08,2.14);
    const b=angle(tail,toe), span=len(tail,toe), down=new T.Vector3(0,-1,0);
    for(let i=0;i<15;i++)for(const side of i%2?[0]:[-.67,.67]){
      const [x,z]=at(tail,b,span*(i+.5)/15,side);
      const ray=new T.Raycaster(new T.Vector3(x,ledge.y+1,z),down,0,1);
      const [link]=ray.intersectObjects(fittings,false);
      assert.ok(link?.object.name.endsWith(' / iron'),'covered link '+i);
      assert.ok(link.point.y>lay.ground(x,z)+.1&&link.point.y<ledge.y+.45,'buried or high link '+i);
    }
  }
  if(port.slug==='admiralty-pier') {
    // The two sets of marks at Twin landings should actually lead
    // up each ramp, with space on either side for the walking figure.
    for(const id of ['p-twin-mag','p-twin-prize']){
      const b=lay.B.find(q=>q.id===id),a=angle(b.A,b.C);
      for(let u=-36;u<=0;u+=.5)for(const v of [-1.12,0,1.12])free(id,...at(b.A,a,u,v),1);
    }
    // Keep a clear aisle to Gunner's spur through the shot racks.
    const yard=lay.at('muster-yard'), mag=lay.at('magazine-pier');
    const props=id=>solid.filter(m=>m.userData.part===id);
    const rack=props(mag.id), gate=props(yard.id);
    assert.ok(rack.length&&gate.length);
    for(const x of [-107,-104,-101]) {
      const from=new T.Vector3(x,mag.y+1.05,87);
      const ray=new T.Raycaster(from,new T.Vector3(0,0,-1),0,20);
      assert.ok(!ray.intersectObjects(rack,false).length,'shot across the spur at '+x);
    }
    // Check the metal itself against the Explore frame. The crossing
    // can be visible at player height while both tips are cropped off.
    const {yaw,pitch,radius}=yard.focus,d=radius*Math.cos(pitch);
    const x=yard.x+yard.enter[0],z=yard.z+yard.enter[1],y=lay.ground(x,z)+orbitHeight(pitch,radius);
    const camera=new T.PerspectiveCamera(55,16/9,.1,200),point=new T.Vector3(),tips=new Set();
    camera.position.set(x+d*Math.sin(yaw),y+radius*Math.sin(pitch),z+d*Math.cos(yaw));
    camera.lookAt(x,y,z);
    camera.updateMatrixWorld();
    for(const m of gate.filter(m=>m.name.endsWith(' / brass'))){
      const pos=m.geometry.attributes.position;
      for(let j=0;j<pos.count;j++){
        point.fromBufferAttribute(pos,j).applyMatrix4(m.matrixWorld);
        if(point.y<yard.y+22||Math.abs(point.x)>10||Math.abs(point.z+130)>4)continue;
        tips.add(Math.sign(point.x));
        point.project(camera);
        assert.ok(Math.abs(point.y)<.96&&Math.abs(point.x)<.96&&point.z<1,'cropped muzzle');
      }
    }
    assert.equal(tips.size,2,'expected two cannon muzzles above the sterns');
    // Where the two axes cross in elevation, there is a separate
    // barrel on each side of the middle plane. Test the actual metal.
    const centre=new T.Vector3(0,yard.y+18.736,-130);
    for(const sign of [-1,1]) {
      const ray=new T.Raycaster(centre,new T.Vector3(0,0,sign),0,1.2);
      const [hit]=ray.intersectObjects(gate,false);
      assert.ok(hit&&hit.distance>.24,'guns missing or touching over the gangway');
    }
  }
  if(port.slug==='citadel') {
    // Hold Vesper's opening gap clear even in the rendered mesh.
    // A drift against the player's shins has no corresponding collider.
    const deck=lay.at('quarterdeck');
    for(const side of [-.45,0,.45]){
      const from=new T.Vector3(deck.x+5+side,deck.y+.32,deck.z+10);
      const ray=new T.Raycaster(from,new T.Vector3(0,0,-1),0,7.1);
      const [hit]=ray.intersectObjects(solid,false);
      assert.ok(!hit,'Vesper opening blocked by '+hit?.object.name);
    }
  }
  for(const b of lay.B)if(['p-pool-tender','p-breach-outfall'].includes(b.id)){
    assert.ok(scenery.length);
    for(const side of [-1,0,1]){
      const eye=u=>{
        const x=b.A[0]+u*b.d[0]-side*b.d[1],z=b.A[1]+u*b.d[1]+side*b.d[0];
        return new T.Vector3(x,lay.ground(x,z)+1.2,z);
      };
      const a=eye(b.s0),delta=eye(b.s1).sub(a);
      const ray=new T.Raycaster(a,delta.clone().normalize(),0,delta.length());
      const [hit]=ray.intersectObjects(scenery,false);
      assert.ok(!hit,b.id+' runs through '+hit?.object.name+' at '+hit?.distance);
    }
  }
  for(const b of lay.B)for(let u=0;u<=b.L;u+=.5)free(b.id,b.A[0]+b.d[0]*u,b.A[1]+b.d[1]*u,1.5);
  scene.dispose();
  assert.equal(w.detail,undefined);
});
