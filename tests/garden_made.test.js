// A visit to the Garden should leave every route in the drawing open,
// including narrow shoulders on a flight and the walk below the grille.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../js/three.js';
import {decode} from '../js/editor/storage.js';
import {record} from '../js/halls/fit.js';
import {registers} from '../js/halls/realms/stages.js';
import {plannedStage,buildPlanned} from '../js/plan_stages.js';
import {orbitHeight} from '../js/lookout.js';
import {steps} from '../js/halls/garden/made/footprints.js';
import {twinShadows,visibleSpan} from './realm_geometry.js';

const nothing=()=>new Proxy(function(){},{
  get:(_,k)=>k===Symbol.toPrimitive?()=>0:k==='width'?100:k==='data'?new Uint8ClampedArray(4):nothing(),
  apply:()=>nothing(),set:()=>true,
});
globalThis.document??={createElement:()=>({width:0,height:0,getContext:nothing,style:{}})};
const {CASTER,REFLECTED}=await import('../js/gfx.js');
const {closeModel}=await import('../js/halls/pack.js');

test('the wet walk lays paired impressions by distance and skips jumps and dry land',()=>{
  const walk={x:0,z:0,bound:20};
  const c={lay:{at:()=>walk,shapeOf:x=>x<14?walk:null},w:{time:{value:0}},watching:[]};
  const trail=steps(c);
  const visit=(x,t)=>{
    c.w.time.value=t;
    c.watching[0]({p:{x,z:0}});
    return trail.value.filter(p=>p.w>=0);
  };
  assert.equal(visit(0,0).length,0);
  assert.equal(visit(.34,.07).length,0);
  const pair=visit(2.04,.19);
  assert.equal(pair.length,2);
  assert.ok(pair[0].y*pair[1].y<0&&pair[0].x<pair[1].x);
  assert.equal(visit(2.04,.48).length,2);
  assert.equal(visit(12,.51).length,2);
  assert.equal(visit(14,.61).length,2);
  assert.equal(visit(13,.76).length,2);
  assert.equal(visit(12,.85).length,3);
});

test('the two suns see packed casters and share their maps with the reflection',async()=>{
  const {Shade}=await import('../js/shadow.js');
  const sun=new T.DirectionalLight(),pearl=new T.DirectionalLight();
  sun.position.set(-8,12,-9);
  pearl.position.set(8,12,-9);
  const calls=[];
  const shadowMap={enabled:true,autoUpdate:true,render(lights,scene,eye){
    assert.ok(eye.layers.isEnabled(CASTER));
    assert.ok(this.autoUpdate||this.needsUpdate);
    calls.push(...lights);
    this.needsUpdate=false;
  }};
  const shade=new Shade({shadowMap,domElement:new EventTarget()},sun);
  const camera=new T.PerspectiveCamera(55,16/9,.1,420),scene=new T.Scene();
  camera.position.set(0,16,14);
  camera.lookAt(0,0,0);
  const draw=cam=>shadowMap.render([sun,pearl],scene,cam);
  const reflected=camera.clone();
  reflected.layers.enable(REFLECTED);
  for(let frame=0;frame<2;frame++){
    shade.aim(camera,sun.target.position);
    calls.length=0;
    shadowMap.autoUpdate=false;
    draw(reflected);
    assert.ok(calls.includes(sun)&&calls.includes(pearl));
    calls.length=0;
    shadowMap.autoUpdate=true;
    draw(camera);
    assert.equal(calls.length,0);
  }
  assert.ok(!camera.layers.isEnabled(CASTER)&&!reflected.layers.isEnabled(CASTER));
  sun.shadow.dispose();
  pearl.shadow.dispose();
  shade.still.dispose();
});

test('the iris pool respects quality, caps resolution and releases it on departure',async()=>{
  const {Mirror}=await import('../js/polish.js');
  const mirror=new Mirror(true),pal={sky:[0x717389,0x9598ad],sun:0xdec486};
  mirror.size(1440,900,2);
  assert.equal(mirror.rt.width,480);
  mirror.light(pal,1,true);
  assert.deepEqual([mirror.rt.width,mirror.rt.height],[1224,765]);
  mirror.size(3840,2160,2);
  assert.deepEqual([mirror.rt.width,mirror.rt.height],[1440,810]);
  mirror.light(pal);
  assert.deepEqual([mirror.rt.width,mirror.rt.height],[1280,720]);
  mirror.size(390,844,1);
  mirror.light(pal,1,true);
  assert.equal(mirror.rt,null);
  const low=new Mirror(false);
  low.light(pal,1,true);
  low.size(1280,800,2);
  assert.equal(low.rt,null);
});

function build(hall,s,visit) {
  const doc=decode(JSON.parse(readFileSync(new URL('../'+s.plan,import.meta.url))));
  const lay=buildPlanned(doc,hall,{realm:'garden',seed:261,stage:s.slug});
  const blocks=[],block=lay.block;
  lay.block=function(P,...rest){
    blocks.push(P);
    return block.call(lay,P,...rest);
  };
  const w={lay,fit:visit?undefined:record(),g:new T.Group(),time:{value:0},lamps:[],halos:[],
    fog:new T.Fog(0x898790,30,215),pal:{sky:[0,0,0]}};
  const scene=hall.setting(w,visit?()=>{}:null,{value:0});
  for(const p of lay.P)scene.island(p);
  for(const b of lay.B)scene.bridge(b);
  scene.horizon();
  w.g.updateMatrixWorld();
  const meshes=[];
  w.g.traverse(m=>{
    if(!m.isMesh||m.geometry.isInstancedBufferGeometry)return;
    m.geometry.computeBoundingBox();
    meshes.push(m);
  });
  const dispose=()=>{
    scene.dispose();
    w.g.traverse(m=>m.geometry?.dispose());
  };
  return {scene,lay,blocks,meshes,w,dispose};
}

function checkModels({meshes,lay,w,scene}) {
  const drawn=new Set();
  let bytes=0;
  for(const {name,geometry:g,material:m,userData:d} of meshes) {
    if(d.layer==='marks')assert.equal(d.part,lay.chests[0].parent,name);
    assert.ok(m.isMeshStandardMaterial&&m.normalMap&&m.map,name);
    const {position,normal,uv}=g.attributes;
    assert.equal(uv.count,position.count,name);
    if(position.count>=512)assert.ok(normal.normalized,name);
    for(const attr of [g.index,...Object.values(g.attributes)]){
      bytes+=attr.array.byteLength;
      if(attr.array instanceof Float32Array) {
        for(const v of attr.array)if(!Number.isFinite(v))assert.fail(name+' non-finite vertex');
      }
    }
    if(d.layer==='structure')drawn.add(d.part);
  }
  for(const p of lay.P)assert.ok(drawn.has(p.id),p.id);
  assert.ok(bytes<150*1048576,Math.round(bytes/1048576)+' MiB of geometry');
  assert.ok(w.lamps.length);
  for(const l of w.lamps)assert.ok(l.every(Number.isFinite));
  const level=scene.ocean.level;
  assert.equal(!!scene.ocean.sharp,lay.visit.folder==='behind-the-veil');
  const pool=meshes.find(m=>m.userData.layer==='mirror');
  if(['the-cuttings','behind-the-veil'].includes(lay.visit.folder)){
    assert.equal(pool.userData.part,lay.visit.folder==='the-cuttings'?'root-under-nw':'root-above-court');
    assert.ok(Math.abs(pool.geometry.boundingBox.max.y-level)<1e-4);
  } else assert.equal(level,-.34);
}

function grille({lay,scene,meshes},cam) {
  const p=lay.at('root-under-nw'),{yaw,pitch,radius}=p.focus;
  const x=p.x+p.enter[0],z=p.z+p.enter[1];
  const rise=orbitHeight(pitch,radius)+radius*Math.sin(pitch);
  const flat=radius*Math.cos(pitch);
  cam.position.set(x+flat*Math.sin(yaw),p.y+rise,z+flat*Math.cos(yaw));
  scene.watch({cam,p:{x,z}});
  const screen=meshes.filter(m=>m.userData.part===p.id&&m.userData.overhead);
  assert.ok(screen.length>2);
  assert.ok(screen.every(m=>m.layers.isEnabled(0)));
  assert.equal(new T.Raycaster(cam.position,new T.Vector3(x,p.y+1,z).sub(cam.position).normalize(),
    .1,radius).intersectObjects(screen,false).length,0);
  cam.position.y=p.y+14;
  scene.watch({cam,p:{x,z}});
  assert.ok(screen.every(m=>!m.layers.isEnabled(0)&&m.layers.isEnabled(CASTER)&&m.layers.isEnabled(REFLECTED)));
  scene.watch({cam,p:{x:x+45,z}});
  assert.ok(screen.every(m=>m.layers.isEnabled(0)));
}

function sightlines({lay,meshes}) {
  for(const p of lay.P){
    const [dx,dz]=p.enter,{pitch,yaw,radius}=p.focus;
    const flat=radius*Math.cos(pitch),y=orbitHeight(pitch,radius)+radius*Math.sin(pitch);
    const target=new T.Vector3(p.x+dx,p.y+1.4,p.z+dz);
    const standing=lay.keep({x:target.x,z:target.z},.5);
    assert.ok(Math.hypot(target.x-standing.x,target.z-standing.z)<.01,p.id+' viewpoint needs a clear footing');
    const eye=new T.Vector3(target.x+flat*Math.sin(yaw),p.y+y,target.z+flat*Math.cos(yaw));
    const d=target.clone().sub(eye);
    const ray=new T.Raycaster(eye,d.clone().normalize(),.05,d.length()-.06);
    const [hit]=ray.intersectObjects(meshes,false);
    if(hit)assert.fail(p.id+' view blocked by '+hit.object.name+' at '+hit.point.toArray());
  }
}

// Galleries, buttresses and stock trees outside the plan have no solid
// blockers. Their bases may sit under the water, never in a player's lane.
function clearSurrounds({lay,meshes}) {
  const low=Math.min(...lay.P.map(p=>p.y)), high=Math.max(...lay.P.map(p=>p.y));
  for(const m of meshes){
    if(m.userData.part!=='Horizon'&&m.userData.layer!=='surrounds')continue;
    const v=closeModel(m.geometry).attributes.position;
    for(let i=0;i<v.count;i++){
      const y=v.getY(i);
      if(y<low+.2||y>high+2.5)continue;
      const x=v.getX(i),z=v.getZ(i);
      if(!lay.shapeOf(x,z))continue;
      const above=y-lay.ground(x,z);
      if(above>.2&&above<2.5)assert.fail(m.name+' in a walking lane at '+[x,y,z]);
    }
  }
}

// The shallow beds are set into a solid walking surface. Sample inside
// each triangle too, since both ends of a long edge can miss a gate pier.
function waterGardens({lay,meshes}) {
  const p=lay.at(lay.visit.main);
  const pools=meshes.filter(m=>m.userData.part===p.id&&m.userData.layer==='deck'&&m.name.endsWith(' / water'));
  if(['cuttings-court','twin-basin-court','root-above-court'].includes(p.id))return;
  assert.ok(pools.length,p.id);
  const clear=(lay.items.get(p.id).clear||0)/2;
  const roads=lay.B.filter(b=>lay.P[b.a]===p||lay.P[b.b]===p).map(b=>{
    const [x,z]=lay.P[b.a]===p?b.A:b.C;
    const d=Math.hypot(x-p.x,z-p.z);
    return {x:(x-p.x)/d,z:(z-p.z)/d,w:b.w};
  });
  for(const pool of pools) {
    const {attributes:{position:v},index}=closeModel(pool.geometry);
    const pt=i=>new T.Vector3().fromBufferAttribute(v,index.getX(i));
    for(let i=0;i<index.count;i+=3) {
      const a=pt(i),b=pt(i+1),c=pt(i+2);
      const n=Math.ceil(Math.max(1,a.distanceTo(b),a.distanceTo(c),b.distanceTo(c)));
      for(let u=0;u<=n;u++)for(let t=0;t<=n-u;t++){
        const {x,z}=a.clone().multiplyScalar((n-u-t)/n).addScaledVector(b,u/n).addScaledVector(c,t/n);
        const dx=x-p.x,dz=z-p.z;
        const q=lay.keep({x,z},.7);
        if(Math.hypot(q.x-x,q.z-z)>.001||lay.shapeOf(x,z)!==p)
          assert.fail(p.id+' pool crosses a base or edge at '+[x,z]);
        if(Math.hypot(dx,dz)<clear+.48||roads.some(r=>r.x*dx+r.z*dz>0&&Math.abs(r.x*dz-r.z*dx)<r.w+.48))
          assert.fail(p.id+' pool reaches a road or the clear centre at '+[x,z]);
      }
    }
  }
}

for(const s of registers.garden) {
  test('finished garden/'+s.slug+' keeps the survey and clears every crossing',async()=>{
    const hall=await plannedStage('garden',s.slug).hall();
    const survey=build(hall,s,false),expected=survey.blocks;
    survey.dispose();
    const visit=build(hall,s,true);
    try {
      const {lay,scene,meshes,w}=visit;
      assert.deepEqual(visit.blocks,expected);
      assert.deepEqual(lay.P[0].enter,survey.lay.P[0].enter,'keep the arrival point from the plan');
      checkModels(visit);
      clearSurrounds(visit);
      waterGardens(visit);
      if(s.slug==='sundial')twinShadows(lay,meshes);
      sightlines(visit);
      const cam=new T.PerspectiveCamera(55,16/9,.1,420);
      if(s.slug==='cuttings')grille(visit,cam);
      const panels=meshes.filter(m=>m.userData.layer==='panel');
      const gate=panels[0].parent;
      assert.ok(gate.visible&&gate.parent===w.g&&panels.length>1);
      assert.ok(panels.every(m=>m.visible&&m.parent===gate));
      const {x,y:z,h}=lay.plan.items.find(q=>q.type==='door');
      const [dx,dz]=lay.B.find(b=>b.way==='secret').d;
      for(const m of panels){
        const v=closeModel(m.geometry).attributes.position;
        for(let i=0;i<v.count;i++){
          const depth=(v.getX(i)-x)*dx+(v.getZ(i)-z)*dz;
          if(Math.abs(depth)>h/2+1e-4)assert.fail(m.name+' projects beyond the closed door');
        }
      }
      cam.position.set(x,lay.ground(x,z)+16,z+14);
      scene.watch({cam,p:{x,z,act:{id:'attack',t:.23}}},.2);
      assert.equal(lay.doors().length,0);
      assert.equal(gate.visible,false);
      w.g.updateMatrixWorld();
      for(const m of meshes){
        assert.ok(m.matrixWorld.elements.every(Number.isFinite),m.name);
        // The camera went to the door. Check the full model even on
        // the opposite side of the level, beyond its detail switch.
        m.geometry=closeModel(m.geometry);
      }
      const open=meshes.filter(m=>m.parent.visible);
      for(const b of lay.B)visibleSpan(b,open);
    }finally{
      visit.dispose();
    }
  });
}
