import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as T from '../js/three.js';
import { decode } from '../js/editor/storage.js';
import { covers,onPath } from '../js/editor/floor.js';
import { footing } from '../js/footsteps.js';
import { orbitHeight } from '../js/lookout.js';
import { courts } from '../js/halls/hours/stages.js';
import { faults,record } from '../js/halls/fit.js';
import { buildPlanned,plannedStage } from '../js/plan_stages.js';
import { practiceCrew } from '../js/practice.js';
import { labelOf,stageVoyage,stagesFor } from '../js/realm_stages.js';
import { destination } from '../tools/cathedral-review/levels.js';
import { hours } from '../tools/cathedral-review/hours-levels.js';
import { courtMaterials } from '../tools/cathedral-review/court-materials.mjs';
import { glbWriter } from '../tools/cathedral-review/glb.mjs';
import { framed } from '../tools/cathedral-review/scene.js';

test('Court of Hours studies are the twelve named Explore visits',()=>{
  const {account}=practiceCrew('meridian');
  const stages=stagesFor('hours');
  assert.equal(courts.length,12);
  assert.deepEqual(courts.map(q=>q.slug),stages.map(q=>q.slug));
  assert.deepEqual(hours.flatMap(q=>q.rooms).length,94);
  assert.equal(plannedStage('hours',''),undefined);
  assert.notEqual(plannedStage('hours','citadel'),plannedStage('lamps','citadel'));
  for(const [i,{slug,plan,main}] of courts.entries()) {
    const v=stageVoyage(account,'hours',slug),{rooms,start}=hours[i];
    assert.deepEqual([v.stage,v.pal,v.walk],[slug,'meridian',true]);
    assert.equal(plannedStage('hours',slug).plan,plan);
    assert.equal(plannedStage('hours',slug,false),undefined);
    assert.match(labelOf('hours',stages[i]),/ · In progress$/);
    assert.equal(rooms[start].id,main);
    assert.deepEqual(destination(hours,'#'+slug),[i,start]);
    for(const j of rooms.keys())assert.deepEqual(destination(hours,'#'+slug+'/'+(j+1)),[i,j]);
  }
});

test('The First Dial shades clockwork in its rest frame and shares one quarry map',async()=>{
  const hall=await plannedStage('hours','first-dial').hall();
  const lay=buildPlanned(hours[0].doc,hall,{realm:'hours',stage:'first-dial'});
  const base={orb:{},light:{}},pal=lay.view.lightFor(base);
  assert.deepEqual(pal.orb.dir,pal.light.dir);
  assert.deepEqual(base,{orb:{},light:{}});
  const w={lay,g:new T.Group()},see=s=>{s.uniforms.hole={value:1};};
  const c=hall.workshop(w,see);
  hall.room(c,lay.at(lay.hour.main));
  const {mesh}=c.motions.find(q=>q.mesh.material===c.material());
  const {position,uv,finish}=mesh.geometry.attributes;
  assert.equal(position.count,uv.count);
  const sample=uv.array.slice();
  c.update(3);
  assert.deepEqual(uv.array,sample);
  assert.ok(finish.array.some((v,i)=>i%4===0&&v>200),'working metal');
  const floor=w.g.children.find(m=>m.userData.layer==='deck');
  assert.ok(floor.geometry.attributes.finish.array.some((v,i)=>i%4===0&&v===0),'masonry');
  const compile=m=>{
    const shader={...T.ShaderLib.standard,uniforms:{}};
    m.onBeforeCompile(shader);
    assert.equal(shader.uniforms.hole.value,1);
    return shader.uniforms.uQuarry?.value;
  };
  const map=compile(mesh.material);
  assert.ok(map.isDataTexture&&map.generateMipmaps);
  assert.equal(compile(floor.material),map);
  assert.equal(compile(c.material('crystal')),undefined);
  let disposed=0;
  map.addEventListener('dispose',()=>disposed++);
  c.dispose();
  assert.equal(disposed,1);
  for(const m of w.g.children)m.geometry.dispose();
});

// Check the scale figure at both ends, including a portrait screen.
function inFrame(p,opening){
  for(const aspect of [16/9,1,9/16,.45]){
    const {marker,target,radius,pitch,yaw,fov}=framed(p,aspect,opening,true);
    const camera=new T.PerspectiveCamera(fov,aspect,.12,1600),d=radius*Math.cos(pitch);
    camera.position.set(d*Math.sin(yaw),radius*Math.sin(pitch),d*Math.cos(yaw)).add(target);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    for(const height of [0,1.8]){
      const v=marker.clone().add(new T.Vector3(0,height,0)).project(camera);
      assert.ok(Math.abs(v.x)<.96&&Math.abs(v.y)<.96&&Math.abs(v.z)<1,p.id+' cropped at '+aspect);
    }
  }
}

function free(lay,id,x,z,r=1){
  const q=lay.keep({x,z},r);
  assert.ok(lay.shapeOf(x,z)&&Math.hypot(q.x-x,q.z-z)<.008,id+' blocked at '+[x,z]);
}

function firstDial(w){
  const {lay}=w,p=lay.at('first-dial-court'),stair=lay.road('p-dial-sight');
  const west=lay.road('p-apron-west'),east=lay.road('p-apron-east');
  assert.deepEqual(west.parts,east.parts,'apron stair landings match');
  const [l,r,lo,hi]=west.parts.find(([,,y,h])=>y!==h);
  assert.ok(l-west.s0<3 && hi>lo,'stairs start at the apron');
  for(const road of [west,east]){
    for(let i=0;i<=road.steps;i++){
      const d=l+(r-l)*i/road.steps;
      const x=road.A[0]+d*road.d[0],z=road.A[1]+d*road.d[1];
      assert.ok(Math.abs(lay.ground(x,z)-lo-(hi-lo)*i/road.steps)<.001);
    }
  }
  const blade=lay.items.get('z-dawn-blade'),landing=w.fit.circles.filter(q=>q.what===p.id);
  assert.deepEqual([blade.x,blade.y,blade.angle],[p.x,p.z,0]);
  assert.equal(landing.length,2);
  assert.ok(landing[0].x+18<p.x&&landing[1].x-18>p.x);
  const foot=lay.keep({x:p.x,z:p.z});
  assert.ok(Math.hypot(foot.x-p.x,foot.z-p.z)>2,'solid marble shoe');
  // Inspect the mesh itself as well as the fitted plan. A blade with
  // walkable space underneath can still obscure the entire gate.
  const spines=w.fit.stones.filter(s=>s.what==='spine');
  assert.equal(spines.length,3,'a single Dawn Blade on each rim and the terrace');
  for(const [side,name] of [[-1,'west'],[1,'east']]){
    const rim=lay.at(name+'-rim-walk'),x=rim.x-side*15.75;
    const pin=lay.keep({x,z:rim.z});
    assert.ok(Math.hypot(pin.x-x,pin.z-rim.z)>2,'solid rim shoe');
    const line=spines.find(s=>Math.abs(s.c[0]-x)<.01);
    assert.ok(line&&Math.abs(line.c[2]-rim.z+.46)<.01);
    const meshes=w.g.children.filter(m=>m.userData.part===rim.id&&m.userData.layer==='structure');
    const highest=new T.Vector3();
    for(const mesh of meshes){
      const attr=mesh.geometry.attributes.position;
      for(let i=0;i<attr.count;i++){
        if(Math.abs(attr.getX(i)-x)<1 && attr.getY(i)>highest.y)highest.fromBufferAttribute(attr,i);
      }
    }
    assert.ok(Math.abs(highest.y-rim.y-blade.height)<.01,'same height as the terrace');
    assert.ok(Math.abs(highest.z-rim.z+9.4)<.01,'both point toward noon');
  }
  const structure=w.g.children.filter(m=>m.userData.part===p.id&&m.userData.layer==='structure');
  const tip=new T.Vector3(),v=new T.Vector3();
  for(const mesh of structure){
    const attr=mesh.geometry.attributes.position;
    for(let i=0;i<attr.count;i++){
      v.fromBufferAttribute(attr,i);
      if(Math.abs(v.x-p.x)<4.1&&Math.abs(v.z-p.z)<11&&v.y>tip.y)tip.copy(v);
    }
  }
  assert.ok(Math.abs(tip.y-p.y-blade.height)<.01&&blade.height>=16);
  assert.ok(tip.z<p.z-8&&tip.z>stair.A[1]+16,'point towards XII, clear of the gear arch');
  assert.equal(stair.w*2,12);
  for(let x=-5;x<=5;x++){
    for(let z=p.z-11;z>=stair.C[1];z-=.5)free(lay,stair.id,x,z,.5);
    for(const h of [1,1.8,4.5]){
      const through=new T.Raycaster(new T.Vector3(x,p.y+h,p.z-11),new T.Vector3(0,0,-1),0,26);
      assert.equal(through.intersectObjects(structure,false).length,0,'open gate at '+[x,h]);
    }
  }
}

test('Both Borrowed Time arches share the bridge, clear the route and run on real bearings',async()=>{
  const hall=await plannedStage('hours','borrowed-time').hall();
  const lay=buildPlanned(hours[1].doc,hall,{realm:'hours',stage:'borrowed-time'});
  const w={lay,g:new T.Group(),fit:record()},c=hall.workshop(w);
  const dial=lay.at('bare-works-dial'),gate=lay.at('pendulum-gate-exit');
  const bridge=lay.road('p-dial-gate'),side=lay.road('p-third-gate');
  const {A,C,d,L}=bridge;
  const exit=lay.plan.items.find(q=>q.type==='exit');
  const along=([x,z])=>(x-A[0])*d[0]+(z-A[1])*d[1];
  const across=([x,z])=>(x-A[0])*d[1]-(z-A[1])*d[0];
  const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' should equal '+b);
  close(across([exit.x,exit.y]),0);
  assert.ok(along(side.C)<L-6&&along([exit.x,exit.y])>L+6);
  assert.deepEqual(C,[gate.x,gate.z]);
  for(const p of [dial,gate])hall.room(c,p);
  hall.road(c,bridge);
  for(const mesh of w.g.children.filter(m=>m.userData.part===bridge.id)){
    const v=mesh.geometry.attributes.position;
    for(let i=0;i<v.count;i++)
      assert.ok(Math.hypot(v.getX(i)-dial.x,v.getZ(i)-dial.z)>10,'no bridge slab behind glass');
  }
  assert.equal(w.fit.openings.length,2);
  for(const opening of w.fit.openings){
    const {left,right}=opening;
    close(across(left)+across(right),0);
    close(along(left),along(right));
    assert.ok(Math.abs(across(left))>bridge.w+2);
  }
  const train=c.motions.filter(m=>m.mesh.userData.part===gate.id);
  const wheels=train.filter(m=>m.kind==='spin'),bob=train.find(m=>m.kind==='swing');
  assert.equal(wheels.length,6);
  close(across([bob.pivot[0],bob.pivot[2]]),0);
  close(along([bob.pivot[0],bob.pivot[2]]),L);
  assert.ok(bob.pivot[1]-gate.y>24,'the weight hangs from the high vault');
  close(Math.sin(bob.amplitude)*(bob.pivot[1]-gate.y-6.1),3.76);
  const direction=new T.Vector3(d[0],0,d[1]);
  for(const m of train)close(Math.abs(m.axis.dot(direction)),1);
  const large=wheels.filter(m=>Math.abs(m.speed)<.4);
  assert.equal(large.length,2);
  for(const m of large){
    const pair=wheels.filter(q=>Math.abs(q.centre.distanceTo(m.centre)-6)<1e-5);
    assert.equal(pair.length,2);
    for(const q of pair){
      close(m.speed*24+q.speed*16,0);
      close(m.phase*24+q.phase*16,Math.PI);
    }
  }
  // Follow the full usable width at head height and above a jump.
  // Include both extremes of the swing and its lowest crossing.
  for(const u of [-1,0,1]){
    c.update((2*Math.PI+u*Math.PI/2-bob.phase)/bob.speed);
    w.g.updateMatrixWorld();
    for(const wheel of train)
      assert.ok(wheel.centre.clone().applyMatrix4(wheel.mesh.matrixWorld).distanceTo(wheel.centre)<1e-5);
    for(let x=-5;x<=5;x+=1)for(const h of [1.8,3.5]){
      const start=new T.Vector3(A[0]-d[1]*x,dial.y+h,A[1]+d[0]*x);
      const ray=new T.Raycaster(start,direction,0,L+10);
      assert.equal(ray.intersectObjects(w.g.children,false).length,0,'clear lane '+[u,x,h]);
    }
  }
  for(const mesh of w.g.children)mesh.geometry.dispose();
  c.dispose();
});

function secret(lay,w,scene,dodge){
  const road=lay.B.find(q=>q.way==='secret');
  const door=lay.plan.items.find(q=>q.type==='door'),panel=w.g.children.find(m=>m.userData.layer==='panel');
  assert.equal(lay.chests.length,1);
  assert.equal(lay.P[road.b].id,lay.chests[0].parent);
  assert.equal(door.w,4);
  const {x,y:z}=door,stopped=lay.keep({x,z});
  assert.ok(Math.hypot(stopped.x-x,stopped.z-z)>.43);
  const visit=(d,act)=>scene.watch({p:{x:x-d*road.d[0],z:z-d*road.d[1],act}},1/60);
  visit(6,{id:'attack',t:.23});
  visit(2,null);
  assert.equal(lay.doors().length,1);
  assert.ok(panel.visible);
  visit(2,{id:dodge?'dodge':'attack',t:.24});
  assert.equal(lay.doors().length,0);
  assert.equal(panel.visible,false);
  free(lay,door.id,x,z,1.5);
}

// Crossing count, individual spawn marks, and reserved diameters in metres.
const expected=[
  [10,17,[26,24,24,36,36]], [10,20,[26,24,38]], [10,19,[26,26]], [9,7,[26,24,40]],
  [9,17,[26,24,36]], [10,41,[26,24,38]], [10,6,[24,24,40]], [10,14,[24,24,30,38]],
  [10,12,[28,26,28,44]], [9,8,[26,26,40]], [8,14,[26,26]], [8,8,[26,26,40]],
];

for(const [index,stage] of courts.entries())test('hours/'+stage.slug+' has a continuous floor and clear approaches',async()=>{
  const hall=await plannedStage('hours',stage.slug).hall();
  const doc=decode(JSON.parse(readFileSync(new URL('../'+stage.plan,import.meta.url))));
  const before=JSON.stringify(doc),[roads,foes,diameters]=expected[index];
  const lay=buildPlanned(doc,hall,{realm:'hours',stage:stage.slug,seed:2300+index});
  const w={lay,g:new T.Group(),fit:record()},thin={value:0};
  const scene=hall.setting(w,null,thin);
  for(const p of lay.P)scene.island(p);
  for(const b of lay.B)scene.bridge(b);
  scene.horizon();
  assert.equal(lay.hour,stage);
  assert.equal(lay.P[0].id,stage.first);
  const spawn=lay.plan.items.find(q=>q.type==='start'),entrance=lay.P[0];
  assert.deepEqual(entrance.enter,[spawn.x-entrance.x,spawn.y-entrance.z]);
  assert.deepEqual(lay.P.map(q=>q.id),hours[index].rooms.map(q=>q.id));
  assert.equal(lay.P.find(q=>q.boss)?.id,doc.items.find(q=>q.type==='boss')?.parent);
  assert.equal(lay.B.length,roads);
  assert.equal(w.fit.approaches.length,(roads-1)*2);
  assert.deepEqual(w.fit.circles.map(q=>q.radius*2),diameters);
  assert.equal(lay.foes.reduce((n,q)=>n+q.count,0),foes);
  const errors=faults(w.fit,lay);
  assert.deepEqual(errors,[],JSON.stringify(errors.slice(0,5)));
  if(stage.slug==='first-dial')firstDial(w);
  for(const mesh of w.g.children) {
    const attr=mesh.geometry.attributes;
    for(const value of Object.values(attr))assert.ok(value.array.every(Number.isFinite),mesh.name);
    assert.notEqual(mesh.userData.layer,'marks','leave combat markers on the plan');
    if(mesh.material.defines?.COURT_STONE){
      for(const key of ['uv','finish','arris'])assert.equal(attr[key].count,attr.position.count,mesh.name);
      assert.ok(attr.finish.normalized&&attr.arris.normalized);
      if(attr.position.count>=512){
        assert.ok(attr.normal.normalized&&attr.color.isFloat16BufferAttribute);
      }
    }
  }
  assert.ok(w.g.children.some(q=>q.userData.layer==='surrounds'));
  const moving=w.g.children.filter(m=>m.name.includes(' / clockwork '));
  const rest=moving.map(m=>m.quaternion.clone());
  scene.watch({p:{x:spawn.x,z:spawn.y}},.74);
  assert.ok(moving.some((m,i)=>m.quaternion.angleTo(rest[i])>.0001));
  for(const [i,p] of lay.P.entries()){
    inFrame(p,i===hours[index].start);
    free(lay,p.id,p.x+p.enter[0],p.z+p.enter[1],1.2);
    assert.equal(footing(w,p),'marble');
  }
  for(const q of lay.plan.items){
    if(['start','exit','enemy','boss'].includes(q.type))free(lay,q.id,q.x,q.y);
    if(q.type==='enemy'&&q.count>1)for(let i=0;i<q.count;i++){
      const a=2*Math.PI*i/q.count;
      free(lay,q.id,q.x+q.radius*Math.cos(a),q.y+q.radius*Math.sin(a));
    }
  }
  secret(lay,w,scene,index%2);
  for(const r of lay.floor.roads){
    const b=lay.road(r.item.id),{x,y:z}=onPath(r,(b.s0+b.s1)/2);
    assert.equal(footing(w,{x,z}),b.surface);
    // Both corners of the path must meet stone.
    for(const [room,t] of [[r.start,0],[r.end,b.L]])for(const side of [-b.w,b.w])
      assert.ok(covers(room,onPath(r,t,side)),b.id+' short of '+room.item.id);
    const n=Math.ceil(b.L/.1);
    for(let i=0;i<=n;i++){
      const p=onPath(r,i*b.L/n);
      free(lay,b.id,p.x,p.y,1.5);
    }
  }
  if(stage.slug==='high-water')assert.equal(lay.road('p-pivot-dial').w*2,13.8);
  scene.dispose();
  assert.equal(thin.value,0);
  for(const mesh of w.g.children)mesh.geometry.dispose();
  assert.equal(before,JSON.stringify(doc));
});

// Inspect the actual bearings and mesh pivots, independently of the
// editor's reserved rectangles and labels.
function instrument(slug,room,inspect){
  test(slug+' clockwork geometry · '+room,async()=>{
    const hall=await plannedStage('hours',slug).hall();
    const lay=buildPlanned(hours.find(q=>q.hash===slug).doc,hall,{realm:'hours',stage:slug});
    const w={lay,g:new T.Group(),fit:record()},c=hall.workshop(w);
    try{
      const p=lay.at(room);
      hall.room(c,p);
      inspect(c,p,w,hall);
    }finally{
      for(const mesh of w.g.children)mesh.geometry.dispose();
      c.dispose();
    }
  });
}

instrument('first-dial','first-dial-court',(c,p)=>{
  const globe=c.motions.find(m=>m.kind==='turn');
  assert.equal(globe.centre.x,p.x);
  assert.ok(globe.centre.y-p.y>12 && globe.centre.z<p.z-25);
  for(const side of [-1,1]){
    const bank=c.motions.filter(m=>m.kind==='spin'&&Math.sign(m.centre.x-p.x)===side);
    assert.equal(bank.length,3);
    const teeth=[18,22,16];
    for(let j=1;j<bank.length;j++){
      const a=bank[j-1],b=bank[j],m=teeth[j-1],n=teeth[j];
      const line=Math.atan2(b.centre.x-a.centre.x,b.centre.y-a.centre.y);
      assert.ok(Math.abs(a.centre.distanceTo(b.centre)-.15*(m+n))<1e-5);
      assert.ok(Math.abs(a.speed*m+b.speed*n)<1e-5);
      const phase=(line+a.phase)*m+(line+Math.PI+b.phase)*n;
      assert.ok(Math.abs(1+Math.cos(phase))<1e-5,'tooth faces a gap');
    }
  }
});

instrument('first-dial','west-rim-walk',(c,p,w,hall)=>{
  const gears=c.motions.filter(m=>m.kind==='spin');
  assert.equal(gears.length,3);
  const [wheel,...pinions]=gears;
  for(const small of pinions)assert.ok(Math.abs(wheel.speed*36+small.speed*16)<1e-6);

  // Check the actual swinging outlines on the opposite loggia. Each
  // bob stays in its own bay, above the parapet bed at rest and clear
  // of both fluted piers when it reaches either end of its arc.
  const east=w.lay.at('east-rim-walk');
  hall.room(c,east);
  const row=c.motions.filter(m=>m.kind==='swing'&&m.centre.y>east.y+18);
  assert.equal(row.length,4);
  const halfBay=(row[1].centre.x-row[0].centre.x)/2;
  const v=new T.Vector3();
  for(const [i,m] of row.entries()){
    if(i)assert.ok(m.speed<row[i-1].speed,'longer pendulums run more slowly');
    for(const angle of [0,Math.PI/2,3*Math.PI/2]){
      c.update(angle/m.speed);
      m.mesh.updateMatrixWorld();
      const points=m.mesh.geometry.attributes.position;
      for(let j=0;j<points.count;j++){
        v.fromBufferAttribute(points,j).applyMatrix4(m.mesh.matrixWorld);
        assert.ok(Math.abs(v.x-m.centre.x)<halfBay-.82);
        assert.ok(v.y>east.y+11.61);
      }
    }
  }
});

instrument('borrowed-time','bare-works-dial',(c,p,w)=>{
  const train=c.motions.filter(m=>m.kind==='turn'&&m.centre.y<p.y);
  const sun=train.find(m=>m.speed>0);
  const ring=train.find(m=>m!==sun&&m.centre.equals(sun.centre));
  const planets=train.filter(m=>m!==sun&&m!==ring);
  assert.equal(planets.length,5);
  for(const m of planets){
    assert.ok(Math.abs(m.centre.distanceTo(sun.centre)-.107*60)<1e-5);
    assert.ok(Math.abs(m.speed*20+sun.speed*40)<1e-5);
    assert.ok(Math.abs(m.speed*20-ring.speed*80)<1e-5);
    assert.ok(Math.abs(m.phase*20-Math.PI)<1e-5);
  }
  const sand=w.fit.stones.filter(s=>s.what==='sand'),groups=new Map();
  for(const s of sand){
    const [x,y,z]=s.c;
    const key=[x,z].join(',');
    assert.ok(Math.abs(Math.hypot(x-p.x,z-p.z)-24)<.001,'balcony sits on the 24 m arc');
    if(!groups.has(key))groups.set(key,{a:Math.atan2(x-p.x,p.z-z),top:-Infinity,base:Infinity});
    const g=groups.get(key);
    g.top=Math.max(g.top,y+s.h[1]);
    g.base=Math.min(g.base,y-s.h[1]);
  }
  assert.equal(groups.size,3);
  const glasses=[...groups.values()].sort((a,b)=>a.a-b.a);
  const waist=p.y+3.22+.18+3.5;
  for(const [i,g] of glasses.entries()){
    assert.ok(g.base<waist&&g.top>waist,'sand in both bulbs');
    if(i){
      assert.ok(glasses[i-1].top>g.top,'less sand at the next station');
      assert.ok(Math.abs(g.a-glasses[i-1].a-Math.PI/10)<.001);
    }
  }
});

instrument('borrowed-time','sand-chute-vault',(c,p,w)=>{
  const grains=new Set();
  for(const m of w.g.children) {
    const f=m.geometry.attributes.finish?.array;
    if(!f)continue;
    for(let i=0;i<f.length;i+=4)if(f[i+3]===253&&f[i+2]>=128)grains.add(f[i+2]);
  }
  assert.equal(grains.size,128);
  const shader={...T.ShaderLib.standard,uniforms:{}};
  c.material().onBeforeCompile(shader);
  c.update(2.635);
  assert.equal(shader.uniforms.uFlowTime.value,2.635);
});

instrument('borrowed-time','inner-gear-walk',(c,p,w)=>{
  const drive=c.motions.find(m=>Math.abs(m.centre.y-p.y+1.14)<1e-5&&m.speed>0);
  const pair=c.motions.filter(m=>m.centre.y===drive.centre.y&&m.speed<0);
  assert.equal(pair.length,2);
  for(const wheel of pair){
    const d=wheel.centre.clone().sub(drive.centre),a=Math.atan2(d.x,-d.z);
    assert.ok(Math.abs(d.length()-.175*(34+16))<1e-6);
    assert.ok(Math.abs(34*drive.speed+16*wheel.speed)<1e-6);
    assert.ok(Math.abs(Math.cos(50*a+wheel.phase*16)+1)<1e-6);
  }
  const glass=w.g.children.find(m=>m.material===c.material('crystal'));
  assert.ok(glass&&!glass.castShadow);
  // A descending ray through a clear pane meets the cover, the actual
  // moving gear and only then the bottom. No hidden slab seals the well.
  const ray=new T.Raycaster(new T.Vector3(drive.centre.x,p.y+2,p.z-5.39),new T.Vector3(0,-1,0));
  w.g.updateMatrixWorld();
  const hits=ray.intersectObjects(w.g.children,false);
  assert.equal(hits[0].object,glass);
  assert.ok(Math.abs(hits[0].point.y-p.y)<.001);
  assert.equal(hits.find(h=>h.object!==glass).object,drive.mesh);
});

instrument('keep-it-dark','teller-vestibule',(c,p,w)=>{
  const materials=[],writer=glbWriter();
  const {groups}=courtMaterials(writer,materials);
  const inspect=layer=>{
    const g=w.g.children.find(m=>m.userData.layer===layer).geometry;
    const parts=groups({},g);
    assert.equal(parts.reduce((n,o)=>n+writer.accessors[o.indices].count,0),g.index.count);
    for(const part of parts)assert.equal(writer.accessors[part.attributes.TEXCOORD_0].count,g.attributes.position.count);
    return new Set(parts.map(o=>materials[o.material].name));
  };
  // Look straight up from the open arcade below each bank. The two
  // galleries and the vault are independently visible from the aisle.
  w.g.updateMatrixWorld();
  for(const half of [-1,1]){
    const eye=new T.Vector3(p.x+4.25,p.y+2.1,p.z+half*11.47);
    const hits=new T.Raycaster(eye,new T.Vector3(0,1,0)).intersectObjects(w.g.children,false);
    const above=(lo,hi)=>hits.some(q=>q.point.y-p.y>=lo&&q.point.y-p.y<=hi);
    assert.ok(above(6.8,7.75)&&above(12.33,13.27)&&above(26,34));
  }
  const floor=inspect('deck'),desks=inspect('structure');
  for(const name of ['Mahogany','Paper']){
    assert.ok(desks.has(name));
    assert.ok(!floor.has(name),'the lightest marble must still be stone');
  }
  for(const name of ['Bronze','Brass'])assert.ok(desks.has(name));
  const pbr=name=>materials.find(m=>m.name===name).pbrMetallicRoughness;
  assert.ok(pbr('Paper').roughnessFactor>pbr('Mahogany').roughnessFactor);
  assert.equal(pbr('Paper').metallicFactor,0);
  assert.ok(pbr('Brass').metallicFactor>.9);
});

instrument('keep-it-dark','ledger-mezzanine',(c,p,w)=>{
  const b=w.lay.road('p-mezz-balance');
  const [x,z]=p.enter;
  w.g.updateMatrixWorld();
  for(const side of [-1,0,1]){
    const eye=new T.Vector3(p.x+x,p.y+1.67,p.z+z);
    const aim=new T.Vector3(b.A[0]+side*b.w*b.d[1],p.y+1.67,b.A[1]-side*b.w*b.d[0]);
    const line=aim.sub(eye),range=line.length();
    const ray=new T.Raycaster(eye,line.normalize(),.05,range);
    assert.equal(ray.intersectObjects(w.g.children,false).length,0,'clear view across stair mouth');
  }
});

instrument('keep-it-dark','balance-court',(c,p,w)=>{
  // The altar and its new balance must fit the existing solid. Check
  // player clearance all the way under each pan, up to jump height.
  const altar=w.lay.items.get('z-balance-altar');
  assert.equal(altar.w,3.5);
  assert.deepEqual([p.x,p.z],[altar.x,altar.y]);
  w.g.updateMatrixWorld();
  for(let i=0;i<72;i++){
    const a=i*Math.PI/36,x=Math.cos(a),z=Math.sin(a);
    for(const r of [2.62,6.3,15,22])free(w.lay,'altar run',p.x+r*x,p.z+r*z,.63);
    const start=new T.Vector3(p.x+x*2,p.y+3.5,p.z+z*2);
    const ray=new T.Raycaster(start,new T.Vector3(x,0,z),0,20);
    assert.equal(ray.intersectObjects(w.g.children,false).length,0);
  }
  for(const s of [-1,1]){
    const start=new T.Vector3(p.x+s*6.91*1.36,p.y,p.z);
    const up=new T.Raycaster(start,new T.Vector3(0,1,0),3.5,6.5);
    assert.ok(up.intersectObjects(w.g.children,false).length>0,'suspended pan');
  }
});

instrument('loan-office','borrower-rotunda',(c,p,w)=>{
  // Curved bulbs catch a continuous highlight. The opaque stone
  // shader and its per-edge attributes must never replace the glass.
  const glass=w.g.children.filter(m=>m.material===c.material('crystal'));
  assert.ok(glass.length);
  for(const {geometry:g,material} of glass){
    const {position,normal,finish}=g.attributes;
    assert.equal(finish,undefined);
    assert.ok(material.transparent&&!material.depthWrite);
    const left=new T.Vector3(),right=new T.Vector3();
    for(let j=0;j<position.count;j+=4){
      left.fromBufferAttribute(normal,j);
      right.fromBufferAttribute(normal,j+1);
      assert.ok(Math.abs(left.length()-1)<1e-5);
      assert.ok(Math.abs(right.length()-1)<1e-5);
      assert.ok(left.dot(right)>.88);
    }
    // The four corners of a glass patch cannot all have the same normal.
    left.fromBufferAttribute(normal,0);
    assert.ok(left.dot(right.fromBufferAttribute(normal,2))<.99999);
  }
  // Each leap of sand starts on a different lip. Confirm the three
  // drops survived packing and the material clock drives the stream.
  const drops=new Set();
  for(const m of w.g.children){
    const {finish,arris}=m.geometry.attributes;
    if(!finish)continue;
    for(let j=0;j<finish.count;j++)if(finish.array[4*j+3]===253&&finish.array[4*j+2]>=128){
      const dy=arris.array[4*j+1]/8192-4;
      assert.ok(dy<-.02&&dy>-4);
      drops.add(dy);
    }
  }
  assert.equal(drops.size,3);
  const shader={...T.ShaderLib.standard,uniforms:{}};
  c.material().onBeforeCompile(shader);
  assert.ok(c.material().defines.BURST_GLASS);
  c.update(1.24);
  assert.equal(shader.uniforms.uFlowTime.value,1.24);
  const standards=w.fit.stones.filter(s=>s.what==='sand');
  const sockets=new Set(standards.map(s=>[s.c[0],s.c[2]].join(',')));
  assert.equal(sockets.size,10);
  for(const s of standards){
    const [x,,z]=s.c;
    assert.ok(Math.abs(Math.hypot(x-p.x,z-p.z)-30.84)<.001,'glass seats on the rim');
  }
  w.g.updateMatrixWorld();
  const centre=new T.Vector3(p.x,p.y+1,p.z);
  for(let i=0;i<72;i++){
    const a=i*Math.PI/36,d=new T.Vector3(Math.sin(a),0,Math.cos(a));
    const end=centre.clone().addScaledVector(d,20);
    free(w.lay,'Borrower circle',end.x,end.z,.78);
    const ray=new T.Raycaster(centre,d,0,20);
    assert.equal(ray.intersectObjects(w.g.children,false).length,0,'uninterrupted boss sightline');
  }
  // The rotating sky globe is directly over centre, clear of the fight.
  const globe=c.motions.find(m=>m.kind==='turn'&&m.speed===.21);
  assert.ok(globe&&globe.centre.y>p.y+24);
  assert.equal(globe.centre.x,p.x);
  assert.equal(globe.centre.z,p.z);
});

instrument('clock-street','pendulum-archway',(c,p,w,hall)=>{
  const road=['three-gate','mainspring-row',p.id,'globe-causeway','armillary-terrace'];
  for(const name of road)if(name!==p.id)hall.room(c,w.lay.at(name));
  for(const id of ['p-three-main','p-main-pend','p-pend-globe','p-globe-terr'])
    hall.road(c,w.lay.road(id));
  const weights=c.motions.filter(m=>m.kind==='swing');
  assert.equal(weights.length,4);
  const gears=c.motions.filter(m=>m.kind==='spin'&&m.mesh.userData.part==='mainspring-row');
  assert.equal(gears.length,12);
  for(let i=0;i<gears.length;i+=2){
    const wheel=gears[i],pin=gears[i+1],v=pin.centre.clone().sub(wheel.centre);
    const t=Math.atan2(v.x*wheel.axis.z-v.z*wheel.axis.x,v.y);
    const overlap=2.47+1.29-v.length();
    assert.ok(overlap>0&&overlap<1.29*.15,'teeth engage but miss the opposing rim');
    assert.ok(Math.abs(wheel.speed*2+pin.speed)<1e-6);
    assert.ok(Math.abs(1+Math.cos(24*(t+wheel.phase)+12*(t+Math.PI+pin.phase)))<1e-6);
  }
  for(const m of weights){
    const room=w.lay.at(m.mesh.userData.part);
    assert.equal(m.centre.z,room.z,'pivot over street centre');
    assert.ok(Math.abs(m.axis.x)>.999);
    // Both faces support the truss on an 8 m bay joint.
    const x=m.centre.x+2.04;
    for(const side of [-1,1])for(const edge of [-1,1]) {
      const hit=w.fit.stones.some(q=>q.what==='pier'&&
        Math.abs(q.c[0]-x-.66*edge)<.001&&Math.sign(q.c[2]-room.z)===side);
      assert.ok(hit,'pier under each end of the truss');
    }
    for(const phase of [-1,0,1]){
      c.update((phase*Math.PI/2-m.phase+2*Math.PI)/m.speed);
      w.g.updateMatrixWorld();
      const box=new T.Box3().setFromObject(m.mesh,true);
      assert.ok(box.min.y-room.y>6,'clear under the swinging bob');
      assert.ok(m.centre.clone().applyMatrix4(m.mesh.matrixWorld).distanceTo(m.centre)<.001);
    }
  }
  const stair=w.lay.road('p-pend-alley');
  const rails=w.fit.stones.filter(s=>s.what==='stair inlay');
  assert.equal(rails.length,2);
  const [dx,dz]=stair.d;
  const offsets=rails.map(({A,c})=>{
    assert.ok(Math.abs(A[0][0]*dz-A[0][2]*dx)<.00001,'hand runs parallel to the stair');
    return (c[0]-stair.A[0])*dz-(c[2]-stair.A[1])*dx;
  });
  assert.ok(Math.abs(offsets[0]+offsets[1])<.001,'stair centred between inlays');
  assert.ok(offsets.every(x=>Math.abs(x)<stair.w));
  // The procession can see all the way from Three to the globe.
  const first=w.lay.at(road[0]),last=w.lay.at(road.at(-1));
  const along=new T.Vector3(last.x-first.x,0,last.z-first.z),length=along.length();
  for(const y of [1.8,3.5]){
    const ray=new T.Raycaster(new T.Vector3(first.x,y,first.z),along.normalize(),0,length);
    assert.equal(ray.intersectObjects(w.g.children,false).length,0,'open avenue at '+y);
  }
});

instrument('high-water','swing-wheel-court',(c,p,w,hall)=>{
  const b=w.lay.road('p-pivot-dial'),length=b.s1-b.s0;
  hall.road(c,b);
  const train=c.motions.filter(m=>m.mesh.userData.part===b.id&&m.kind==='spin');
  assert.equal(train.length,3);
  for(const [i,m] of train.entries()){
    if(i>0)assert.ok(Math.abs(train[i-1].centre.distanceTo(m.centre)-length/4)<.001);
    assert.ok(Math.abs(m.speed*[28,-18,28][i]-5.4)<.001,'equal tooth rate');
  }
  const swings=c.motions.filter(m=>m.kind==='swing'&&!m.vertical);
  assert.equal(swings.length,3);
  const needles=c.motions.filter(m=>m.kind==='swing'&&m.vertical);
  assert.equal(needles.length,2);
  for(const m of needles){
    const bob=swings.find(q=>q.phase===m.phase&&q.speed===m.speed);
    assert.equal(bob.mesh.userData.part,p.id);
    assert.equal(m.axis.y,1);
    assert.equal(m.centre.x,p.x);
    assert.equal(m.centre.z,p.z);
    const s=Math.sign(bob.centre.z-p.z);
    for(const v of [-1,-.5,0,.5,1]){
      c.update((Math.asin(v)-bob.phase+2*Math.PI)/bob.speed);
      w.g.updateMatrixWorld();
      const q=new T.Vector3(0,0,s).applyQuaternion(m.mesh.quaternion);
      const x=new T.Vector3(0,-1,0).applyQuaternion(bob.mesh.quaternion).x;
      assert.ok(Math.abs(q.x-Math.sin(4*Math.asin(x)))<1e-6,'floor hand tracks weight');
      const box=new T.Box3().setFromObject(m.mesh,true);
      assert.ok(box.max.y<p.y-.12&&box.min.y>p.y-1,'both pointers below glass');
    }
  }
  const hands=c.motions.filter(m=>m.kind==='spin'&&m.centre.x===p.x&&m.centre.z<p.z-20);
  assert.equal(hands.length,2);
  assert.ok(Math.abs(hands[0].speed*12-hands[1].speed)<1e-8,'chapel clock gear ratio');
  const ends=[];
  for(const m of swings){
    const sweep=new T.Box3();
    for(const phase of [-1,0,1]){
      c.update((phase*Math.PI/2-m.phase+2*Math.PI)/m.speed);
      w.g.updateMatrixWorld();
      sweep.expandByObject(m.mesh,true);
    }
    if(m.mesh.userData.part===b.id)assert.ok(sweep.max.y<p.y,'weight below deck');
    else{
      assert.ok(sweep.min.y>p.y+3.5,'headroom under pendulum');
      ends.push(sweep);
    }
  }
  assert.equal(ends.length,2);
  assert.equal(ends[0].intersectsBox(ends[1]),false,'separate planes of swing');
  const arch=c.motions.filter(m=>m.kind==='spin'&&m.centre.y>p.y+32);
  assert.equal(arch.length,3);
  for(const pinion of arch.slice(1)){
    assert.ok(Math.abs(pinion.speed*30+arch[0].speed*36)<1e-6,'equal crown pitch');
    assert.ok(Math.abs(arch[0].centre.distanceTo(pinion.centre)-6.62*66/36.6)<.001);
  }
  for(const m of swings.filter(q=>q.mesh.userData.part===p.id)){
    const side=Math.sign(m.centre.x-p.x);
    for(let j=0;j<=24;j++) {
      c.update((j*Math.PI/12-m.phase+2*Math.PI)/m.speed);
      w.g.updateMatrixWorld();
      const box=new T.Box3().setFromObject(m.mesh,true);
      assert.ok((side===1?box.min.x-p.x:p.x-box.max.x)>1.95,'clock centre stays open');
      assert.ok(box.min.x>p.x-24&&box.max.x<p.x+24,'pendulums clear both piers');
    }
  }
  const [x,z]=b.d;
  for(const d of [-6.9,0,6.9])for(const h of [.4,1.4,3.5]){
    const from=new T.Vector3(b.A[0]+b.s0*x-d*z,p.y+h,b.A[1]+b.s0*z+d*x);
    const ray=new T.Raycaster(from,new T.Vector3(x,0,z),0,length);
    assert.equal(ray.intersectObjects(w.g.children,false).length,0,'full 13.8 m on the hand');
  }
});

instrument('long-swing','hub-dial',(c,p,w)=>{
  const beam=w.lay.items.get('z-twin-beam');
  const bobs=c.motions.filter(m=>m.kind==='swing');
  assert.equal(bobs.length,2);
  assert.equal(beam.x,p.x);
  assert.equal(bobs[0].speed,bobs[1].speed);
  assert.notEqual(bobs[0].phase,bobs[1].phase);
  for(const [i,m] of bobs.entries()){
    assert.equal(m.centre.x,beam.x+(i?8:-8),'pendulum warning line');
    for(let j=-4;j<=4;j++){
      c.update((j*Math.PI/8-m.phase+2*Math.PI)/m.speed);
      w.g.updateMatrixWorld();
      const box=new T.Box3().setFromObject(m.mesh,true);
      assert.ok(box.max.z<=p.z-24,'whole swing beyond the fighting floor');
      assert.ok(box.min.y>=p.y+2.4,'walk below the point of the bob');
      assert.ok(Math.max(Math.abs(box.min.x-p.x),Math.abs(box.max.x-p.x))<12,
        'clear of the two tower cases');
    }
  }
  const train=c.motions.filter(m=>m.kind==='turn'&&m.centre.y<p.y);
  assert.equal(train.length,9);
  const [sun]=train;
  assert.equal(sun.centre.x,p.x);
  assert.equal(sun.centre.z,p.z);
  const mesh=(u,n,v,m)=>{
    const d=v.centre.clone().sub(u.centre),a=Math.atan2(d.x,-d.z);
    assert.ok(Math.abs(d.length()-(n+m)*.123)<.001,'common pitch');
    assert.ok(Math.abs(n*u.speed+m*v.speed)<1e-6,'equal tooth rate');
    assert.ok(Math.abs(Math.cos((n+m)*a+n*u.phase+m*v.phase)+1)<1e-6,'gear teeth interleave');
  };
  for(let j=1;j<9;j+=2){
    const drive=train[j],follower=train[j+1];
    mesh(sun,28,drive,32);
    mesh(drive,32,follower,14);
    const d=drive.centre;
    const ray=new T.Raycaster(new T.Vector3(d.x,p.y+1,d.z),new T.Vector3(0,-1,0),0,2.6);
    const hits=ray.intersectObjects(w.g.children,false);
    assert.equal(hits[0].object.material,c.material('crystal'),'clear quarter over the moving train');
    assert.ok(Math.abs(w.lay.ground(d.x,d.z)-p.y)<.001,'level walking surface');
  }
  // A common pitch line crosses all five pinions from west to east.
  const teeth=[20,-12,28,-12,20];
  const gears=c.motions.filter(m=>m.kind==='spin'&&m.centre.z<beam.y+1)
    .sort((a,b)=>a.centre.x-b.centre.x);
  assert.equal(gears.length,5);
  for(const [i,m] of gears.entries()){
    assert.equal(m.centre.y,bobs[0].centre.y);
    assert.ok(Math.abs(m.speed*teeth[i]-5.6)<.001);
    if(!i)continue;
    const distance=(Math.abs(teeth[i-1])+Math.abs(teeth[i]))*8/72;
    assert.ok(Math.abs(gears[i-1].centre.distanceTo(m.centre)-distance)<.001);
  }
  const keys=w.fit.stones.filter(q=>q.what==='bridge key');
  assert.equal(keys.length,2);
  const tips=w.fit.stones.filter(q=>q.what==='dial direction');
  assert.equal(tips.length,8);
  for(const id of ['p-north-dial','p-south-dial','p-dial-tower','p-dial-exit']){
    const b=w.lay.road(id),[dx,dz]=b.d;
    const side=q=>(q.c[0]-b.A[0])*dz-(q.c[2]-b.A[1])*dx;
    const along=q=>(q.c[0]-p.x)*dx+(q.c[2]-p.z)*dz;
    const onRoad=q=>Math.abs(side(q))<.6&&along(q)*(b.a===5?1:-1)>0;
    const pair=tips.filter(onRoad);
    assert.equal(pair.length,2,id+' has a pointer');
    assert.ok(Math.abs(side(pair[0])+side(pair[1]))<.001,id+' aligned with pointer');
    if(id==='p-north-dial'||id==='p-dial-tower'){
      const key=keys.find(onRoad);
      assert.ok(key&&Math.abs(side(key))<.001,'bridge arch centred on '+id);
      for(const v of [-b.w,0,b.w]){
        const x=key.c[0]+dz*v,z=key.c[2]-dx*v;
        const ray=new T.Raycaster(new T.Vector3(x,p.y+3.5,z),new T.Vector3(0,1,0),0,9);
        const hits=ray.intersectObjects(w.g.children,false);
        assert.ok(hits.length&&hits[0].distance>1,'headroom across '+id);
      }
    }
  }
  // Sample across the low six o'clock curb, including the newel caps.
  for(let x=-12;x<=12;x+=.25){
    const ray=new T.Raycaster(new T.Vector3(p.x+x,p.y+.66,p.z+35),new T.Vector3(0,0,-1),0,55);
    assert.equal(ray.intersectObjects(w.g.children,false).length,0);
  }
});

instrument('noon-gate','noon-forecourt',(c,p,w,hall)=>{
  // The fire and clockwork must pause and resume together. The
  // zero-weight vertices at the base stay planted in the same bowl.
  const flames=w.g.children.filter(q=>q.material===c.light);
  assert.ok(flames.length);
  for(const mesh of flames){
    const attr=mesh.geometry.attributes;
    assert.equal(attr.lift.count,attr.position.count);
    assert.ok(attr.lift.normalized);
    assert.ok(attr.lift.array.includes(0)&&attr.lift.array.includes(255));
  }
  const shader={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>',uniforms:{}};
  c.light.onBeforeCompile(shader);
  for(const t of [2.5,5.2,2.5]){
    c.update(t);
    assert.equal(shader.uniforms.uDraught.value,t);
  }
  const stone={...T.ShaderLib.standard,uniforms:{}};
  c.material().onBeforeCompile(stone);
  assert.equal(stone.uniforms.uDraught,shader.uniforms.uDraught);
  const warm=w.g.children.filter(q=>q.geometry.attributes.heat?.array.some(t=>t>0));
  assert.ok(warm.length,'firelight reaches the bowl and its capstone');
  for(const m of warm){
    const {heat,position}=m.geometry.attributes;
    assert.equal(heat.count,position.count);
    assert.ok(heat.normalized);
    assert.ok(heat.array.includes(0),'unlit masonry outside the brazier');
  }
  const span=w.lay.road('p-noon-thresh'),sun=w.lay.items.get('z-noon-tower-e');
  assert.equal(span.w,8);
  assert.equal(span.A[0],p.x);
  assert.equal(span.C[0],p.x);
  hall.road(c,span);
  c.update(1.34);
  w.g.updateMatrixWorld();
  const through=(x,height,distance=p.z-sun.y+4.12)=>{
    const from=new T.Vector3(p.x+x,p.y+height,p.z);
    const ray=new T.Raycaster(from,new T.Vector3(0,0,-1),0,distance);
    return ray.intersectObjects(w.g.children,false);
  };
  for(const h of [.4,1.8,3.5]){
    for(const x of [-8,-4,0,4,8])
      assert.equal(through(x,h).length,0,'open through the entire 16 m gate');
    for(const x of [-11.54,11.54])assert.ok(through(x,h).length,'stone jambs');
    // Beyond the 8 m deep arch the bridge has its own stone parapets.
    for(const x of [-7.68,0,7.68])
      assert.equal(through(x,h,p.z-span.C[1]).length,0,'clear between bridge rails');
  }
  // Real daylight right through the upper sector, from the bearing
  // to the rim. Both adjacent sections must still be in the model.
  const centre=18.33;
  for(const h of [21.3,22.93,24.03]){
    for(const x of [-.52,0,.52])assert.equal(through(x,h).length,0,'missing noon');
    const x=(h-centre)*Math.tan(Math.PI/6);
    for(const v of [-x,x])assert.ok(through(v,h).length,'sun on each side of the cut');
  }
  // The missing wedge must stay open through the new outer crown.
  const vanes=w.fit.stones.filter(s=>s.what==='sun ray');
  assert.equal(vanes.length,18);
  for(const h of [25,27.9,31,33.8]){
    assert.equal(through(0,h).length,0,'clear noon above the wheel');
    const x=(h-centre)*Math.tan(17.65*Math.PI/180);
    if(h>29)for(const u of [-x,x])assert.ok(through(u,h).length,'tall rays frame the gap');
  }
  for(let h=4;h<=11;h++)assert.equal(through(0,h).length,0,'high centre of the gate');
  const bobs=c.motions.filter(m=>m.kind==='swing');
  assert.equal(bobs.length,2);
  assert.ok(Math.abs(bobs[0].centre.x+bobs[1].centre.x-2*p.x)<.001);
  assert.equal(bobs[0].centre.z,bobs[1].centre.z);
});

instrument('noon-gate','sun-stair-landing',(c,p,w,hall)=>{
  const stair=w.lay.road('p-apron-noon');
  hall.road(c,stair);
  const [,end,,top]=stair.parts.find(([,,a,b])=>b>a);
  const bobs=c.motions.filter(m=>m.mesh.userData.part===stair.id&&m.kind==='swing');
  assert.equal(bobs.length,2);
  assert.ok(Math.abs(bobs[0].centre.x+bobs[1].centre.x-2*p.x)<.001);
  for(const {centre} of bobs){
    assert.ok(Math.abs(centre.z-(stair.A[1]-end-1.52))<.001,'towers flank the top step');
    assert.ok(centre.y>top+9&&Math.abs(centre.x-p.x)>stair.w+6);
  }
  // Keep the sightline through the flight open as far as the forecourt.
  w.g.updateMatrixWorld();
  for(const dx of [-6,0,6]){
    const from=new T.Vector3(p.x+dx,top+1.6,stair.A[1]);
    const ray=new T.Raycaster(from,new T.Vector3(0,0,-1),0,stair.s1);
    assert.equal(ray.intersectObjects(w.g.children,false).length,0);
  }
});

instrument('citadel','solstice-gallery',(c,p,w)=>{
  const discs=w.fit.stones.filter(s=>s.what.startsWith('route disc '));
  assert.equal(discs.length,4);
  for(const id of ['p-sol-merid','p-sol-vault','p-eq-sol','p-sol-ecl']){
    const b=w.lay.road(id),s=b.a===w.lay.P.indexOf(p)?b.s0:b.s1;
    const dx=b.A[0]+b.d[0]*s-p.x,dz=b.A[1]+b.d[1]*s-p.z;
    const {c:[x,,z]}=discs.find(g=>g.what==='route disc '+id);
    assert.ok(Math.abs((x-p.x)*dz-(z-p.z)*dx)<.001,'aligned to fitted end '+id);
    assert.ok((x-p.x)*dx+(z-p.z)*dz>0,'points outwards '+id);
  }
});

instrument('citadel','meridian-dial',(c,p,w,hall)=>{
  const b=w.lay.road('p-merid-cradle'),rear=w.lay.at('armillary-cradle');
  hall.road(c,b);
  hall.room(c,rear);
  assert.equal(b.A[0],p.x);
  assert.equal(b.C[0],rear.x);
  assert.equal(b.w,16);
  assert.equal(rear.y-p.y,8);
  assert.equal(b.steps,47);
  assert.equal(Math.min(...rear.outline.map(([,z])=>z)),-255,'upper exit stays on its original wall');
  for(const dx of [-12,0,12]){
    const x=p.x+dx;
    let y=p.y;
    for(let j=0;j<=192;j++){
      const z=b.A[1]+(b.C[1]-b.A[1])*j/192,h=w.lay.ground(x,z);
      assert.ok(h>=y&&h-y<.11,'each stair climbs on the same continuous grade');
      y=h;
    }
    assert.equal(y,rear.y);
  }
  const turns=c.motions.filter(m=>m.kind==='turn');
  const globe=turns.find(m=>m.centre.y>p.y+10);
  assert.equal(globe.centre.x,p.x);
  for(let i=0;i<24;i++){
    c.update(i*Math.PI/(12*globe.speed));
    const box=new T.Box3().setFromObject(globe.mesh,true);
    assert.ok(box.max.z<=p.z-26,'turning rings clear the court throughout a revolution');
    assert.ok(box.min.y>=p.y+7.5);
  }
  const hands=turns.filter(m=>m.speed<0&&m.centre.x===p.x);
  assert.equal(hands.length,2);
  assert.ok(Math.abs(hands[0].speed/hands[1].speed-12)<1e-7);
  const driver=turns.find(m=>m.speed>0&&m!==globe);
  const train=turns.filter(m=>m.centre.x!==p.x);
  assert.equal(train.length,8);
  for(const [i,m] of train.entries()){
    const a=(i+.5)*Math.PI/4;
    assert.ok(Math.abs(m.centre.x-p.x-10.62*Math.sin(a))<1e-6);
    assert.ok(Math.abs(m.centre.z-p.z+10.62*Math.cos(a))<1e-6);
    assert.ok(Math.abs(42*driver.speed+18*m.speed)<1e-6);
    assert.ok(Math.abs(1+Math.cos(42*a+18*(a+Math.PI+m.phase)))<1e-6);
  }
  for(const road of w.lay.B)if(road.b===w.lay.P.indexOf(p))hall.road(c,road);
  hall.beyond(c);
  c.update(1.34);
  w.g.updateMatrixWorld();
  const ray=(x,h,z,dx,dy,dz)=>{
    const direction=new T.Vector3(dx,dy,dz),d=direction.length();
    const start=new T.Vector3(p.x+x,p.y+h,p.z+z);
    // Skip zero-distance hits on coplanar extensions of the radial joints.
    return new T.Raycaster(start,direction.normalize(),.001,d).intersectObjects(w.g.children,false);
  };
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    for(const h of [.34,1.8])
      assert.equal(ray(0,h,0,16*Math.sin(a),0,16*Math.cos(a)).length,0,'16 m strike line');
  }
  for(const x of [-12,-8,0,8,12]){
    assert.equal(ray(x,2.15,0,0,0,-37).length,0,'open below the ring');
    for(const [l,u,y,h] of b.parts)
      assert.equal(ray(x,y-p.y+2.15,b.A[1]-p.z-l,0,h-y,l-u).length,0,
        'headroom over the whole stair');
  }
  // Trace every facet of the two closed pendulum balconies. A player
  // with a 45 cm radius must stop at the visible stone, with neither
  // a walkable false stair nor a square of invisible wall at the corners.
  for(const s of [-1,1])for(let i=0;i<12;i++){
    const a=(i-5.5)*Math.PI/12,nx=-Math.sin(a),nz=Math.cos(a);
    const pos=d=>({x:p.x+s*22+nx*d,z:-167.31+nz*d});
    const start=pos(5);
    const [foot]=ray(start.x-p.x,.48,start.z-p.z,-2*nx,0,-2*nz);
    assert.ok(foot&&foot.distance<1,'balcony face');
    const r=5-foot.distance;
    for(const d of [.43,.47]){
      const actual=w.lay.keep(pos(r+d),.45),wanted=pos(r+Math.max(.45,d));
      assert.ok(Math.hypot(actual.x-wanted.x,actual.z-wanted.z)<.006,'collision follows stone');
    }
  }
  // The thin compass and hands can cross the clear cover. Directly
  // below each pane the first opaque surface must be the gear rim.
  for(const [j,m] of train.entries()){
    const a=(j+.5)*Math.PI/4;
    const x=13.32*Math.sin(a),z=-13.32*Math.cos(a);
    const hits=ray(x,.25,z,0,-1.99,0);
    const under=hits.filter(hit=>hit.point.y<=p.y+.001);
    assert.equal(under[0].object.material,c.material('crystal'));
    const rim=under.find(hit=>hit.object.material!==c.material('crystal'));
    assert.ok(rim&&rim.object===m.mesh&&rim.point.y<p.y-.8,'visible wheel beneath crystal');
    assert.ok(Math.abs(w.lay.ground(p.x+x,p.z+z)-p.y)<.001);
  }
  const blade=ray(0,1.8,0,0,28,398)[0];
  assert.ok(blade&&blade.point.z>244&&blade.point.z<264,'unbroken view to six o’clock');
});

instrument('warrant','dispatch-ring',(c,p,w,hall)=>{
  const desk=w.lay.items.get('z-dispatch-post');
  const field=w.fit.circles.find(q=>q.what===p.id),boss=w.lay.items.get('b-courier');
  assert.deepEqual([field.x,field.z,field.radius],[boss.x,boss.y,20]);
  const pivot=[p.x,p.z-6];
  const pin=w.lay.keep({x:pivot[0],z:pivot[1]},.5);
  assert.ok(Math.hypot(pin.x-pivot[0],pin.z-pivot[1])>1,'solid central spindle');
  // Read the heel, sloping ridge, support and cracked shaft directly
  // from the mesh on the XII axis. No part of the blade is on the rim.
  w.g.updateMatrixWorld();
  const top=run=>{
    const eye=new T.Vector3(pivot[0],p.y+32,pivot[1]-run);
    const ray=new T.Raycaster(eye,new T.Vector3(0,-1,0));
    return ray.intersectObjects(w.g.children,false)[0].point.y-p.y;
  };
  assert.ok(Math.abs(top(0)-.7)<.01);
  for(const run of [3,7,10,15])assert.ok(Math.abs(top(run)-(.92+.856*run))<.01);
  assert.ok(top(18)>16&&top(20)>22,'blade meets the bronze support below the point');
  assert.ok(desk.y+desk.w/2<pivot[1]-22);
  // In Explore, see both wings and the clock to the left of the blade.
  // Stop the rays just in front of the counter's own brass fittings.
  for(const aspect of [16/9,1,.5625,.45]){
    const {yaw,pitch,radius}=aspect<1?p.focus.narrow:p.focus;
    const look=new T.Vector3(p.x+p.enter[0],p.y+orbitHeight(pitch,radius),p.z+p.enter[1]);
    const camera=new T.PerspectiveCamera(55+18*Math.max(0,1-aspect),aspect,.12,1600);
    const d=radius*Math.cos(pitch);
    camera.position.set(d*Math.sin(yaw),radius*Math.sin(pitch),d*Math.cos(yaw)).add(look);
    camera.lookAt(look);
    camera.updateMatrixWorld();
    const screen=(v)=>v.clone().project(camera);
    for(const s of [-1,0,1]){
      const target=new T.Vector3(desk.x+s*5.8,p.y+(s?8.4:5.47),desk.y);
      const to=target.clone().sub(camera.position);
      const sight=new T.Raycaster(camera.position,to.clone().normalize(),.12,to.length()-3);
      assert.equal(sight.intersectObjects(w.g.children,false).length,0,'clear sightline to the winged post');
      const view=screen(target);
      assert.ok(view.x<0&&view.x>-.965&&Math.abs(view.y)<.96,'post in frame');
    }
    for(const [x,y,z] of [[pivot[0],.6,pivot[1]],[pivot[0],23.96,pivot[1]-19.43]]){
      const tip=screen(new T.Vector3(x,p.y+y,z));
      assert.ok(Math.abs(tip.x)<.95&&Math.abs(tip.y)<.95,'blade and broken obelisk in frame');
    }
  }
  for(const x of [-8,8])free(w.lay,'blade flank',p.x+x,pivot[1]-9,1.5);
  const bells=c.motions.filter(m=>m.kind==='swing');
  const gears=c.motions.filter(m=>m.kind==='spin');
  assert.equal(bells.length,6);
  assert.equal(gears.length,2);
  assert.equal(gears[0].speed,-gears[1].speed);
  for(let i=0;i<24;i++){
    c.update((i*Math.PI/12-bells[0].phase)/bells[0].speed);
    const boxes=bells.map(m=>new T.Box3().setFromObject(m.mesh,true));
    for(const box of boxes){
      assert.ok(box.min.x>=desk.x-desk.h/2&&box.max.x<=desk.x+desk.h/2,'bells stay within the wings');
      assert.ok(box.max.x<desk.x-3.34||box.min.x>desk.x+3.34,'clear of the shutters');
      assert.ok(box.min.z>desk.y-.32&&box.max.z<desk.y+desk.w/2,'in front of the quills');
      assert.ok(box.min.y>p.y+2.75&&box.max.y<p.y+desk.height);
    }
  }

  for(const id of ['p-hall-ring','p-ridge-ring','p-ring-express']){
    const b=w.lay.road(id);
    hall.road(c,b);
    const [l,u,y,h]=b.parts.find(q=>q[2]!==q[3]);
    const apron=y===p.y?l-b.s0:b.s1-u;
    assert.ok(apron>3&&apron<5,'lower landing at the rim of the dispatch ring');
    assert.equal(b.steps,24);
    for(let j=0;j<=b.steps;j++){
      const t=(l+(u-l)*j/b.steps)/b.L;
      const x=b.A[0]+(b.C[0]-b.A[0])*t,z=b.A[1]+(b.C[1]-b.A[1])*t;
      assert.ok(Math.abs(w.lay.ground(x,z)-y-(h-y)*j/b.steps)<.001,'stair and walking height agree');
    }
  }
  c.update(1.12);
  w.g.updateMatrixWorld();
  for(let i=0;i<32;i++){
    const direction=new T.Vector3(Math.sin(i*Math.PI/16),0,Math.cos(i*Math.PI/16));
    for(const y of [.33,1.77]){
      const origin=new T.Vector3(field.x,p.y+y,field.z);
      const hits=new T.Raycaster(origin,direction,.001,field.radius).intersectObjects(w.g.children,false);
      assert.equal(hits.length,0,'clear parcel interception lines south of the blade');
    }
  }

  const end=w.lay.at('express-pier');
  hall.room(c,end);
  w.g.updateMatrixWorld();
  const wheels=c.motions.filter(m=>m.mesh.userData.part===end.id);
  assert.equal(wheels.length,2);
  const stone=w.g.children.filter(m=>m.userData.part===end.id&&!wheels.some(t=>t.mesh===m));
  for(const {centre,axis} of wheels){
    const lateral=new T.Vector3(axis.z,0,-axis.x);
    for(const z of [-.32,0,.32]){
      const origin=centre.clone().addScaledVector(axis,z);
      for(let i=0;i<24;i++){
        const dir=lateral.clone().applyAxisAngle(axis,i*Math.PI/12);
        const hits=new T.Raycaster(origin,dir,.89,4.74).intersectObjects(stone,false);
        assert.equal(hits.length,0,'departure gear clears stonework, bells and belfry');
      }
    }
  }
});

instrument('three-signs','bead-terrace',(c,p,w)=>{
  const {lay}=w,road=lay.road('p-bead-dial'),[dx,dz]=road.d;
  // The simulated reflection is tied to the inner arcade's real piers.
  const glass=c.material('crystal'),shader={...T.ShaderLib.standard,uniforms:{}};
  glass.onBeforeCompile(shader);
  const {x,y,z,w:span}=shader.uniforms.uArcade.value;
  assert.equal(y,p.y);
  assert.equal(x,p.x);
  for(const f of [-1.5,-.5,.5,1.5]){
    assert.ok(w.fit.stones.some(s=>Math.abs(s.c[0]-x-span*f)<.001&&Math.abs(s.c[2]-z)<.001));
  }
  const [cage]=c.motions;
  const offset=(x,z)=>(z-p.z)*dx-(x-p.x)*dz;
  assert.ok(Math.abs(offset(cage.centre.x,cage.centre.z))<.001);
  assert.ok(Math.abs(cage.axis.x*dx+cage.axis.z*dz)<.001);
  const sights=w.fit.stones.filter(s=>s.what==='globe'&&s.h[0]>1.8&&s.h[0]<2);
  assert.equal(sights.length,2);
  const [[x1,,z1],[x2,,z2]]=sights.map(s=>s.c);
  assert.ok(Math.abs(offset(x1,z1)+offset(x2,z2))<.001,'sights flank the bead');
  assert.ok(Math.abs(Math.abs(offset(x1,z1))-road.w)<.001,'aligned with the stair edges');
  assert.ok(Math.abs((x2-x1)*dx+(z2-z1)*dz)<.001,'common baseline');

  // The south model used to intersect the corner column. Inspect
  // both the playable floor and the space outside each brass rim.
  w.g.updateMatrixWorld();
  for(let i=0;i<48;i++){
    const a=i*Math.PI/24,u=Math.cos(a),v=Math.sin(a),dir=new T.Vector3(u,0,v);
    free(lay,p.id,p.x+10.36*u,p.z+10.36*v,.75);
    for(const {c:[x,y,z]} of sights){
      free(lay,p.id,x+3.62*u,z+3.62*v,.75);
      for(const height of [p.y+.2,p.y+1.8,y,y+2.4]){
        const origin=new T.Vector3(x,height,z);
        const hits=new T.Raycaster(origin,dir,3.3,4.5).intersectObjects(w.g.children,false);
        assert.equal(hits.length,0,'clear of gallery and parapet');
      }
    }
  }
  // The cage must pass outside the fixed hoop, inside the two
  // bearings and high enough for the entire stair to remain usable.
  const point=new T.Vector3(),verts=cage.mesh.geometry.attributes.position;
  for(let i=0;i<24;i++){
    c.update(i*Math.PI/(12*cage.speed));
    cage.mesh.updateMatrixWorld();
    for(let j=0;j<verts.count;j++){
      point.fromBufferAttribute(verts,j).applyMatrix4(cage.mesh.matrixWorld);
      const r=point.distanceTo(cage.centre);
      assert.ok(r>4.58&&r<4.91&&point.y>p.y+5.5);
    }
  }
});

instrument('three-signs','thirteenth-shaft',(c,p,w)=>{
  const exit=w.lay.items.get('ex-h11');
  const axis=new T.Vector3(exit.x-p.x,0,exit.y-p.z).normalize();
  const lights=w.g.children.filter(m=>m.userData.layer==='light');
  w.g.updateMatrixWorld();
  const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,2);
  // The gold line continues on the first tread underneath the glass.
  for(const r of [3,4.75,6.14,6.79,8.47,10.42,12.23]){
    const x=p.x+axis.x*r,z=p.z+axis.z*r;
    down.ray.origin.set(x,p.y+.3,z);
    const surface=down.intersectObjects(lights,false)[0];
    assert.ok(surface,'a lit path from the lock at '+r);
    const height=r<6.52?-.155:.047;
    assert.ok(Math.abs(surface.point.y-p.y-height)<.001);
    assert.equal(w.lay.ground(x,z),p.y);
  }
});

instrument('three-signs','open-works-dial',(c,p,w,hall)=>{
  const spheres=c.motions.filter(m=>m.centre.y>p.y);
  assert.equal(spheres.length,3);
  // A narrow split with the painting must still show the whole triad.
  for(const aspect of [16/9,1.2,730/760,.75,9/16,.45]){
    const {radius,yaw,pitch,fov,target}=framed(p,aspect,true,true);
    const camera=new T.PerspectiveCamera(fov,aspect,.12,1600),d=radius*Math.cos(pitch);
    camera.position.set(d*Math.sin(yaw),radius*Math.sin(pitch),d*Math.cos(yaw)).add(target);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    for(const {centre} of spheres){
      for(const x of [-3,3])for(const y of [-3,3])for(const z of [-3,3]){
        const v=new T.Vector3(x,y,z).add(centre).project(camera);
        assert.ok(Math.abs(v.x)<.82&&Math.abs(v.y)<.8,'three sights visible at '+aspect);
      }
    }
  }
  const train=c.motions.filter(m=>m.centre.y<p.y);
  const driver=train.find(m=>m.centre.x===p.x&&m.centre.z===p.z);
  const followers=train.filter(m=>m!==driver);
  assert.equal(followers.length,8);
  const stair=w.lay.road('p-dial-shaft'),landing=w.lay.at('thirteenth-shaft');
  hall.road(c,stair);
  w.g.updateMatrixWorld();
  const cover=w.g.children.find(m=>m.userData.layer==='deck'&&m.material.transparent);
  assert.ok(cover&&!cover.castShadow&&!cover.material.depthWrite);
  const light=w.g.children.filter(m=>m.userData.layer==='light');
  const down=(x,z,meshes)=>new T.Raycaster(new T.Vector3(x,p.y+6,z),new T.Vector3(0,-1,0))
    .intersectObjects(meshes,false);
  for(const [i,m] of spheres.entries()){
    const {x,z,y}=m.centre,item=w.lay.items.get('z-sphere-'+(i+1));
    assert.deepEqual([x,z],[item.x,item.y]);
    assert.equal(item.height,6);
    const bounds=new T.Box3().setFromObject(m.mesh,true);
    assert.ok(bounds.min.y>=p.y&&bounds.max.y<=p.y+item.height);
    for(const t of [.15,.5,.85,.976]){
      const hits=down(x+(p.x-x)*t,z+(p.z-z)*t,light);
      assert.ok(hits.length>0,'ray follows its own bearing');
      assert.ok(Math.abs(hits[0].point.y-((y+.176)*(1-t)+.171*t))<.001,'ray converges on the lens');
    }
  }
  for(const [i,m] of followers.entries()){
    const a=(i+.5)*Math.PI/4;
    assert.ok(Math.abs(36*driver.speed+20*m.speed)<1e-8);
    assert.ok(Math.abs(1+Math.cos(36*a+20*(a+Math.PI+m.phase)))<1e-7);
    const {x,z}=m.centre;
    assert.ok(new T.Box3().setFromObject(m.mesh,true).max.y<p.y-.5);
    assert.equal(w.lay.ground(x,z),p.y);
    // The bridge formerly continued across two sectors beneath the
    // glass. Check the rendered faces, including the landing masonry.
    const hits=down(x,z,w.g.children);
    assert.equal(hits[0].object,cover);
    assert.ok(Math.abs(hits[0].point.y-p.y)<.001);
    assert.ok(hits.find(h=>h.object!==cover).point.y<p.y-.25);
  }
  const exit=w.lay.items.get('ex-h11');
  for(const [x,z] of [stair.A,stair.C,[landing.x,landing.z],[exit.x,exit.y]])
    assert.ok(Math.abs(x-p.x-(z-p.z))<.001,'shaft aligned to hub');
  assert.equal(landing.y,p.y-6);
  let y=p.y;
  for(let j=0;j<=256;j++){
    const x=stair.A[0]+(stair.C[0]-stair.A[0])*j/256;
    const z=stair.A[1]+(stair.C[1]-stair.A[1])*j/256;
    const next=w.lay.ground(x,z);
    assert.ok(next<=y&&y-next<.24,'continuous descent to the shaft');
    y=next;
  }
  // The same edge falloff is used for review models and display.
  const halos=w.g.children.filter(m=>m.userData.layer==='steam');
  assert.ok(halos.length);
  const attributes=halos.map(m=>m.geometry.attributes.color);
  c.packForDisplay();
  for(const [i,m] of halos.entries()){
    const g=m.geometry;
    assert.equal(m.material.blending,T.AdditiveBlending);
    assert.equal(m.material.depthWrite,false);
    assert.equal(m.material.opacity,1);
    assert.equal(g.attributes.color,attributes[i]);
    const rgba=g.getAttribute('color');
    assert.equal(rgba.itemSize,4);
    assert.equal(rgba.count,g.getAttribute('position').count);
    let lo=1,hi=0;
    for(let i=0;i<rgba.count;i++){
      lo=Math.min(lo,rgba.getW(i));
      hi=Math.max(hi,rgba.getW(i));
    }
    assert.equal(lo,0);
    assert.ok(hi>.05&&hi<=1);
  }
  assert.equal(y,landing.y);
});

instrument('behind-the-veil','counterweight-pit',(c,p,w)=>{
  const cover=w.g.children.find(m=>m.material.name==='Counterweight glass');
  assert.ok(cover&&cover.material.transparent&&!cover.material.depthWrite&&!cover.castShadow);
  const train=c.motions.filter(m=>m.kind==='turn'&&m.centre.y<p.y-3);
  assert.equal(train.length,4);
  const drum=train.find(m=>m.centre.x===p.x&&m.centre.z===p.z);
  assert.ok(drum&&drum.centre.y<p.y-16);
  for(const other of train.filter(m=>m!==drum))assert.ok(other.centre.y>drum.centre.y+4);
  w.g.updateMatrixWorld();
  // Keep the shaft open under the glass between each pair of ribs,
  // while the walking plane stays flush at every sample.
  const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,48);
  const walls=w.g.children.filter(m=>!m.material.transparent);
  let deep=0;
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,x=p.x+7.64*Math.sin(a),z=p.z-7.64*Math.cos(a);
    down.ray.origin.set(x,p.y+.21,z);
    const pane=down.intersectObject(cover,false)[0];
    assert.ok(pane&&Math.abs(pane.point.y-p.y)<.001,'continuous glass over pit');
    assert.equal(w.lay.ground(x,z),p.y);
    down.ray.origin.y=p.y-.11;
    const hit=down.intersectObjects(walls,false)[0];
    if(hit&&hit.distance>14)deep++;
  }
  assert.ok(deep>=4,'open drop to the winding drum');
  // Each pointer is centred on the real bridge and ends just short
  // of the joint. Check the bed of enamel and the left and right wings.
  for(const id of ['p-pit-dial','p-pit-ledge']){
    const {A,d:[dx,dz],s0}=w.lay.road(id);
    const seal=id==='p-pit-dial'?5.18:7.54;
    for(const [inset,u] of [[seal,0],[1.72,-.96],[1.72,.96],[.39,0]]){
      const x=A[0]+dx*(s0-inset)-u*dz,z=A[1]+dz*(s0-inset)+u*dx;
      down.ray.origin.set(x,p.y+.2,z);
      const tip=down.intersectObjects(walls,false)[0];
      assert.ok(tip&&tip.point.y-p.y>.021&&tip.point.y-p.y<.05,id+' inlay');
      assert.equal(w.lay.ground(x,z),p.y);
      free(w.lay,p.id,x,z,1.5);
    }
  }
  const glass=c.material('crystal');
  let released=0;
  cover.material.addEventListener('dispose',()=>released++);
  glass.dispose();
  assert.equal(released,1,'dispose the custom cover with the other clock glass');
});

instrument('behind-the-veil','shaft-landing',(c,p,w,hall)=>{
  hall.beyond(c);
  w.g.updateMatrixWorld();
  const casing=w.g.children.filter(o=>o.userData.part==='Outer galleries');
  assert.ok(casing.length);
  // The roof sits above the player. Below that, the bridge and the
  // drop on both sides must be clear of the distant machinery and rock.
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),.01,92);
  for(const {id,w:half,d:[dx,dz],s0,s1,A} of w.lay.B){
    for(const t of [.02,.25,.5,.75,.98])for(const u of [-half-5,-half,0,half,half+5]){
      const s=s0+(s1-s0)*t;
      ray.ray.origin.set(A[0]+s*dx-u*dz,20,A[1]+s*dz+u*dx);
      assert.equal(ray.intersectObjects(casing,false).length,0,id+' at '+[t,u]);
    }
  }
});

instrument('behind-the-veil','thirteenth-dial',(c,p,w,hall)=>{
  const {lay}=w,plate=lay.items.get('z-back-of-noon'),span=lay.road('p-dial-slot');
  const terrace=lay.at('thirteenth-slot-exit'),exit=lay.items.get('ex-h12');
  // With the shift to the spindle, the meridians must fit below
  // the arch for every rotation. Only their own axle enters the sweep.
  w.g.updateMatrixWorld();
  const rings=c.motions.find(m=>m.kind==='turn');
  const hub=rings.centre,point=new T.Vector3();
  assert.deepEqual([hub.x,hub.z],[p.x,p.z]);
  assert.ok(hub.y>p.y+20&&hub.y<p.y+24);
  const verts=rings.mesh.geometry.attributes.position;
  for(let i=0;i<verts.count;i++){
    point.fromBufferAttribute(verts,i).applyMatrix4(rings.mesh.matrixWorld);
    assert.ok(point.distanceTo(hub)<7.3);
  }
  // The two outboard wheels share the pier pins. Check the rock
  // under the apron too, where the lower teeth pass behind the lip.
  const wheels=c.motions.filter(m=>Math.abs(m.axis.x)>.99&&m.centre.z===p.z);
  assert.equal(wheels.length,2);
  const [left,right]=wheels.map(m=>m.centre);
  assert.equal(left.y,right.y);
  assert.ok(left.y>p.y&&Math.abs((left.x+right.x)/2-p.x)<.001);
  const fixed=w.g.children.filter(o=>!c.motions.some(m=>m.mesh===o));
  for(const mesh of fixed){
    const v=mesh.geometry.attributes.position;
    for(let i=0;i<v.count;i++){
      point.fromBufferAttribute(v,i).applyMatrix4(mesh.matrixWorld);
      if(point.distanceToSquared(hub)<7.4**2)
        assert.ok(Math.hypot(point.x-hub.x,point.z-hub.z)<.25,'clear meridians');
      for(const {centre:q} of wheels){
        if(Math.abs(point.x-q.x)>.95)continue;
        const radius=Math.hypot(point.y-q.y,point.z-q.z);
        assert.ok(radius<1||radius>7.8,'wheel clears the stone beneath the apron');
      }
    }
  }
  assert.deepEqual([plate.h,plate.height,plate.w],[24,18,8]);
  assert.equal(p.z-(plate.y+plate.w/2),24);
  assert.equal(span.w*2,4.2);
  for(const x of [plate.x,span.A[0],span.C[0],terrace.x,exit.x])assert.equal(x,p.x);
  assert.ok(plate.y<p.z&&terrace.z<plate.y&&exit.y<terrace.z);
  hall.road(c,span);
  hall.room(c,terrace);
  const gate=w.fit.openings.filter(q=>q.what===span.id);
  assert.equal(gate.length,2);
  for(const {left,right} of gate)assert.equal((left[0]+right[0])/2,p.x);

  // The casting blocks the flanks. An actual 4.2 m opening, including
  // its lowest sill, has to line up with the narrow walking surface.
  for(const s of [-1,1]){
    const x=p.x+s*4.4,z=plate.y;
    const hit=lay.keep({x,z},.5);
    assert.ok(Math.hypot(hit.x-x,hit.z-z)>1,'solid counterplate');
    const bank=c.motions.filter(m=>Math.abs(m.centre.z-plate.y)<4&&
      m.kind==='spin'&&m.centre.y<plate.height&&Math.sign(m.centre.x-p.x)===s);
    assert.equal(bank.length,4);
    for(let i=1;i<bank.length;i++){
      const a=bank[i-1],b=bank[i],n=i%2?26:12,m=38-n;
      const line=Math.atan2(b.centre.x-a.centre.x,b.centre.y-a.centre.y);
      assert.ok(Math.abs(a.speed*n+b.speed*m)<1e-6,'matched surface speeds');
      assert.ok(Math.abs(1+Math.cos((line+a.phase)*n+(line+Math.PI+b.phase)*m))<1e-6,
        'gear faces a gap on the stepped centreline');
    }
  }
  const clear=(x,y,z,d,L)=>{
    const ray=new T.Raycaster(new T.Vector3(x,y,z),d,.001,L);
    assert.equal(ray.intersectObjects(w.g.children,false).length,0,'clear at '+[x,y,z]);
  };
  for(const t of [0,1.75,4.5]){
    c.update(t);
    w.g.updateMatrixWorld();
    for(const x of [-1.5,0,1.5])for(const h of [.28,1.82,3.4])
      clear(p.x+x,p.y+h,p.z,new T.Vector3(0,0,-1),p.z-exit.y);
  }
  for(let z=p.z;z>=exit.y;z-=.25)free(lay,p.id,p.x,z,1.5);
  // Every spindle belongs to the fixed clockwork. Check both the
  // continuous walking surface and the actual recess under it.
  const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,1.5);
  const panes=fixed.filter(m=>m.material===c.material('crystal'));
  const cast=fixed.filter(m=>!m.material.transparent);
  assert.ok(c.motions.every(({centre:q})=>q.y>=p.y||Math.hypot(q.x-p.x,q.z-p.z)>20),
    'still train under the duel');
  for(const [degrees,n] of [[48,26],[126,14],[175,20],[237,24],[290,16],[324,12]]){
    const a=degrees*Math.PI/180,d=(36+n)*.144;
    const x=p.x+Math.sin(a)*d,z=p.z-Math.cos(a)*d;
    down.ray.origin.set(x,p.y+.2,z);
    const pane=down.intersectObjects(panes,false)[0];
    assert.ok(pane&&Math.abs(pane.point.y-p.y)<.001,'glass over '+degrees);
    assert.equal(lay.ground(x,z),p.y);
    down.ray.origin.y=p.y-.11;
    const bearing=down.intersectObjects(cast,false)[0];
    assert.ok(bearing&&Math.abs(bearing.point.y-p.y+.671)<.003,'recessed hub at '+degrees);
  }
  // The bronze hands must stay below a running foot.
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12;
    clear(p.x,p.y+.12,p.z,new T.Vector3(Math.sin(a),0,Math.cos(a)),20);
  }
});
