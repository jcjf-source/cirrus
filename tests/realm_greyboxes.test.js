// Rebuild the levels exactly as Explore does. Fitting is a local overlay.
// A change to a gate, route or room must leave the source plan intact.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../js/three.js';
import {orbitHeight} from '../js/lookout.js';
import {decode} from '../js/editor/storage.js';
import {covers,onPath} from '../js/editor/floor.js';
import {registers} from '../js/halls/realms/stages.js';
import {faults,record} from '../js/halls/fit.js';
import {buildPlanned,plannedStage} from '../js/plan_stages.js';
import {labelOf,stagesFor} from '../js/realm_stages.js';
import {catalogue} from '../tools/cathedral-review/realms.js';
import {destination} from '../tools/cathedral-review/levels.js';
import {framed} from '../tools/cathedral-review/scene.js';
import {levelPaintings,realmPaintings,roomPainting} from '../tools/cathedral-review/references.js';

// The Archive and the Ivory Throne are finished over their grey models, and what they are made of is painted on a canvas that is not there and not needed here
const nothing=()=>new Proxy(function(){},{get:(_,k)=>k===Symbol.toPrimitive?()=>0:k==='width'?100:k==='data'?new Uint8ClampedArray(4):nothing(),apply:()=>nothing(),set:()=>true});
globalThis.document??={createElement:()=>({width:0,height:0,getContext:()=>nothing(),style:{}})};

const plans=stages=>stages.map(s=>decode(JSON.parse(readFileSync(new URL('../'+s.plan,import.meta.url)))));
const entries=Object.entries(registers);

test('Explore, the painting index and the map agree on every stop from the Ivory Throne onwards',()=>{
  const paths=new Set();
  let rooms=0;
  assert.equal(entries.length,6);
  for(const [realm,stages] of entries){
    const menu=stagesFor(realm),{levels}=catalogue(realm,plans(stages));
    assert.equal(stages.length,12);
    assert.deepEqual(stages.map(s=>s.slug),menu.map(s=>s.slug));
    for(const art of realmPaintings(levels[0]))paths.add(art.src);
    for(const [i,level] of levels.entries()){
      const {hash,start}=level,s=stages[i];
      assert.equal(plannedStage(realm,hash).plan,s.plan);
      assert.equal(plannedStage(realm,hash,false),undefined);
      assert.match(labelOf(realm,menu[i]),realm==='archive'||realm==='ivory'||realm==='foundry'||realm==='winter'?/ · In progress$/:/ · Greybox$/);
      assert.deepEqual(destination(levels,'#'+hash),[i,start]);
      assert.equal(level.rooms[start].id,s.main);
      const paintings=levelPaintings(level);
      assert.deepEqual(paintings.map(q=>q.label),['Key view','Mood','Arena','Detail']);
      for(const a of paintings)paths.add(a.src);
      for(const [j,room] of level.rooms.entries()){
        rooms++;
        assert.deepEqual(destination(levels,'#'+hash+'/'+(j+1)),[i,j]);
        for(const ref of room.refs)assert.ok(paintings.some(q=>q.file===ref.file&&q.linked.includes(j)),room.id);
        assert.equal(paintings[roomPainting(level,j,paintings)].file,room.refs[0]?.file??paintings[0].file);
      }
      const boss=level.doc.items.some(q=>q.type==='boss');
      assert.equal(boss,[4,7,9,10,12].includes(i+1),s.plan);
    }
  }
  assert.equal(rooms,522);
  assert.equal(paths.size,306);
});

function free(lay,id,x,z,r=1){
  const q=lay.keep({x,z},r);
  if(!lay.shapeOf(x,z)||Math.hypot(q.x-x,q.z-z)>.008)
    assert.fail(id+' obstructed at '+x.toFixed(2)+', '+z.toFixed(2));
}

// A clear bridge can still lead to the wrong side of a screen or bookcase.
// Join the actual room entrances, spawns and exits on the playable floor.
// Try the direct walk first, then search for a turn within the same room.
function walkAcross(lay,i,goal){
  const p=lay.P[i],room=lay.floor.rooms[i],start={x:p.x+p.enter[0],z:p.z+p.enter[1]};
  function clear(a,b){
    const dx=b.x-a.x,dz=b.z-a.z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.24));
    for(let j=1;j<=n;j++){
      const x=a.x+dx*j/n,z=a.z+dz*j/n;
      if(!covers(room,{x,y:z}))return false;
      const v=lay.keep({x,z},.85);
      if(Math.hypot(v.x-x,v.z-z)>.008)return false;
    }
    return true;
  }
  if(clear(start,goal))return true;
  const stack=[{...start,u:0,v:0}],seen=new Set([0]);
  while(stack.length){
    const from=stack.pop(),next=[];
    for(const [du,dv] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const u=from.u+du,v=from.v+dv,k=u*65536+v;
      if(seen.has(k))continue;
      const x=start.x+u,z=start.z+v;
      const q={x,z,u,v,d:Math.hypot(goal.x-x,goal.z-z)};
      if(!clear(from,q))continue;
      if(q.d<2&&clear(q,goal))return true;
      seen.add(k);
      next.push(q);
    }
    stack.push(...next.sort((a,b)=>b.d-a.d));
  }
  return false;
}

// The two fallen vaults on the Pilgrimage have 18 m of parapet
// centred on the stair flight. They leave a 9.4 m path in between.
function spans(b,radius=0){
  if(b.id!=='p-w5-1'&&b.id!=='p-w5-5')return [[b.s0,b.s1,b.w]];
  const middle=(b.parts[1][0]+b.parts[1][1])/2;
  // The end caps reach 9.04 m from the centre. A walker needs to
  // turn in before their leading foot reaches the end of the rail.
  const reach=9.05+radius;
  return [[b.s0,middle-reach,b.w],[middle-reach,middle+reach,4.7],[middle+reach,b.s1,b.w]];
}

// Walkable polygons alone cannot find a beam coming through the
// steps or a neighbouring bridge's pier overhanging a fork. Test the
// visible triangles against each clear span. In the local frame X is
// distance from the socket, Y is height above the slope and Z is across.
function visibleSpan(b,meshes){
  const [x,z]=b.d,along=x*b.A[0]+z*b.A[1],across=x*b.A[1]-z*b.A[0];
  const triangle=new T.Triangle(),bounds=new T.Box3(),local=new T.Matrix4();
  for(const [l,r,y,h] of b.parts){
    const slope=(h-y)/(r-l);
    const frame=new T.Matrix4().set(
      x,0,z,-along,
      -slope*x,1,-slope*z,slope*(along+l)-y,
      -z,0,x,-across,
      0,0,0,1);
    for(const [start,end,w] of spans(b)){
      const lo=Math.max(l,start),hi=Math.min(r,end);
      if(hi<=lo)continue;
      // Allow the outside 45 cm for the coping. Secret passages need
      // a 3 m opening once their moving panel is out of the way.
      const half=b.way==='secret'?1.5:w-.45;
      const clear=new T.Box3(new T.Vector3(lo,.34,-half),new T.Vector3(hi,2.15,half));
      for(const mesh of meshes){
        if(!mesh.visible||mesh.userData.layer==='water')continue;
        const g=mesh.geometry;
        local.multiplyMatrices(frame,mesh.matrixWorld);
        if(!bounds.copy(g.boundingBox).applyMatrix4(local).intersectsBox(clear))continue;
        const p=g.attributes.position,I=g.index.array;
        for(let j=0;j<I.length;j+=3){
          triangle.a.fromBufferAttribute(p,I[j]).applyMatrix4(local);
          triangle.b.fromBufferAttribute(p,I[j+1]).applyMatrix4(local);
          triangle.c.fromBufferAttribute(p,I[j+2]).applyMatrix4(local);
          if(clear.intersectsTriangle(triangle)){
            const at=triangle.getMidpoint(new T.Vector3()).toArray().map(n=>n.toFixed(2));
            assert.fail(b.id+' crossed by '+mesh.name+' near '+at.join(', ')+' in deck coordinates');
          }
        }
      }
    }
  }
}

test('a sloping approach catches overhangs even without a collision footprint',()=>{
  // The beam's end clips the diagonal stair while its centre stays
  // outside the clearance volume. Check the buried position too.
  const b={id:'stair',A:[6,-4],d:[.6,.8],w:4,s0:2,s1:18,parts:[[2,18,3,7]]};
  const mesh=new T.Mesh(new T.BoxGeometry(1,.5,6),new T.MeshBasicMaterial());
  const place=(s,v,y)=>{
    mesh.position.set(6+.6*s-.8*v,3+(s-2)/4+y,-4+.8*s+.6*v);
    mesh.rotation.y=-Math.atan2(.8,.6);
    mesh.updateMatrixWorld();
  };
  try{
    mesh.name='tie';
    mesh.geometry.computeBoundingBox();
    place(10,0,-.2);
    visibleSpan(b,[mesh]);
    place(10,7,1);
    visibleSpan(b,[mesh]);
    place(10,5,1);
    assert.throws(()=>visibleSpan(b,[mesh]),/stair crossed by tie/);
    mesh.visible=false;
    visibleSpan(b,[mesh]);
  }finally{
    mesh.geometry.dispose();
    mesh.material.dispose();
  }
});

function crossing(lay,b,road){
  assert.ok(walkAcross(lay,b.a,b.from),b.id+' cannot be reached from '+lay.P[b.a].id);
  assert.ok(walkAcross(lay,b.b,b.to),b.id+' cannot be reached from '+lay.P[b.b].id);
  // Three metres throughout the entire crossing, including its landings.
  const n=Math.ceil(b.L/.15);
  for(let i=0;i<=n;i++){
    const q=onPath(road,b.L*i/n);
    free(lay,b.id,q.x,q.y,1.5);
  }
  // An oblique wall can leave both landings clear and still clip a
  // shoulder halfway across. Walk both edges of the exposed span.
  if(b.way!=='secret')for(const [start,end,half] of spans(b,.45)){
    const lo=Math.max(start,b.s0+2.2),hi=Math.min(end,b.s1-2.2);
    for(let t=lo;t<hi;t+=.3){
      for(const side of [-1,1]){
        const q=onPath(road,t,side*(half-.85));
        free(lay,b.id,q.x,q.y,.45);
      }
    }
  }
  for(const [room,t,lip,dir] of [[road.start,0,b.s0,1],[road.end,b.L,b.s1,-1]]){
    for(const edge of [-b.w,b.w])assert.ok(covers(room,onPath(road,t,edge)),b.id+' misses '+room.item.id);
    if(b.way==='secret')continue;
    // Haemuri's circular colonnade gives each arriving road a centred
    // eight-metre opening. Other roads retain both exposed shoulders.
    const half=room.item.id==='haemuri-court'?4:b.w;
    for(let j=-10;j<=10;j++)for(let i=0;i<=18;i++){
      const q=onPath(road,lip+dir*(i*.26-2.2),(half-.85)*j/10);
      free(lay,b.id,q.x,q.y,.45);
    }
  }
}

function view(p,opening,solid){
  const {yaw,pitch,radius}=p.focus;
  const player=new T.Vector3(p.x+p.enter[0],p.y+1.45,p.z+p.enter[1]);
  // Check both faces, including a camera tucked inside a bookcase.
  for(const up of [orbitHeight(pitch,radius),1.1]){
    const flat=radius*Math.cos(pitch);
    const eye=new T.Vector3(player.x+flat*Math.sin(yaw),p.y+up+radius*Math.sin(pitch),player.z+flat*Math.cos(yaw));
    const d=eye.clone().sub(player),length=d.length();
    d.normalize();
    for(const ray of [new T.Raycaster(player,d,.01,length-.1),new T.Raycaster(eye,d.clone().negate(),.1,length-.01)]){
      const hit=ray.intersectObjects(solid,false)[0];
      if(hit)assert.fail(p.id+' view blocked by '+hit.object.name+' at '+hit.point.toArray());
    }
  }
  for(const aspect of [16/9,1,9/16,.45]){
    const frame=framed(p,aspect,opening,true),r=frame.radius,a=frame.yaw,t=frame.pitch;
    const cam=new T.PerspectiveCamera(frame.fov,aspect,.12,1600);
    cam.position.set(Math.sin(a)*r*Math.cos(t),Math.sin(t)*r,Math.cos(a)*r*Math.cos(t)).add(frame.target);
    cam.lookAt(frame.target);
    cam.updateMatrixWorld();
    for(const height of [0,1.8]){
      const v=frame.marker.clone().add(new T.Vector3(0,height,0)).project(cam);
      assert.ok(Math.abs(v.x)<.96&&Math.abs(v.y)<.96&&Math.abs(v.z)<1,p.id+' cropped at '+aspect);
    }
  }
}

function twinShadows(lay,solid){
  const p=lay.at('sundial-court'),{bearing,second}=lay.view.sky;
  const casts=solid.filter(m=>m.castShadow);
  const tips=[];
  for(const v of [bearing,second]){
    const sun=new T.Vector3(...v).normalize();
    // The tips rise eight metres from the line of the two plinths.
    const point=new T.Vector3(p.x,p.y,p.z-20.16-8*sun.z/sun.y);
    const ray=new T.Raycaster(point,sun,.22,200);
    const [hit]=ray.intersectObjects(casts,false);
    assert.equal(hit?.object.userData.part,p.id);
    assert.ok(Math.abs(hit.point.y-p.y-8)<.08);
    // Nothing beyond the brass tip can intercept its sun.
    ray.near=8.12/sun.y;
    assert.equal(ray.intersectObjects(casts,false).length,0);
    tips.push({x:hit.point.x,point});
  }
  assert.ok(tips[0].x<p.x&&tips[1].x>p.x);
  assert.ok(tips[0].point.distanceTo(tips[1].point)<.01);
}

function secret(w,scene){
  const {lay}=w,door=lay.plan.items.find(q=>q.type==='door');
  const road=lay.B.find(b=>b.way==='secret'),[panel]=w.g.children.filter(m=>m.userData.layer==='panel');
  const {x,y:z}=door;
  assert.ok(panel.visible);
  assert.equal(lay.chests.length,1);
  assert.equal(lay.P[road.b].id,lay.chests[0].parent);
  const blocked=lay.keep({x,z},.45);
  assert.ok(Math.hypot(x-blocked.x,z-blocked.z)>.4,door.id+' has no collision');
  const strike=d=>scene.watch({p:{x:x-d*road.d[0],z:z-d*road.d[1],act:{id:'attack',t:.23}}},.016);
  strike(6);
  assert.equal(lay.doors().length,1);
  strike(2);
  assert.equal(lay.doors().length,0);
  assert.equal(panel.visible,false);
  free(lay,road.id,x,z,1.5);
}

test('the wing mould seats on its lip and both hoists stay attached through a full cycle',async()=>{
  const s=registers.foundry.find(s=>s.slug==='keep-it-dark');
  const hall=await plannedStage('foundry',s.slug).hall(),[doc]=plans([s]);
  const lay=buildPlanned(doc,hall,{realm:'foundry',stage:s.slug,seed:3});
  const w={lay,g:new T.Group()},c=hall.workshop(w),p=lay.at('wing-mould-court');
  try{
    hall.room(c,p);
    const [lid,stamp]=c.motions.filter(m=>m.kind==='hinge');
    const stays=c.motions.filter(m=>m.kind==='hoist');
    assert.equal(stays.length,2);
    const open=70*Math.PI/180,pin=lid.centre;
    const close=(a,b)=>assert.ok(Math.abs(a-b)<.0001,a+' differs from '+b);
    const fixed=(v,mesh)=>v.clone().applyMatrix4(mesh.matrixWorld);
    const points=stays.map(m=>{
      // A lifting eye is 7.05 m along the lid and 65 cm above its midplane.
      const eye=new T.Vector3(m.centre.x-pin.x,.65,7.05).applyAxisAngle(lid.axis,-open).add(pin);
      return {m,eye};
    });
    let last=0;
    for(let i=0;i<=100;i++){
      c.update(i/10);
      w.g.updateMatrixWorld(true);
      const angle=lid.mesh.quaternion.angleTo(new T.Quaternion());
      assert.ok(angle>=0&&angle<=open+1e-6);
      if(i%50===0)close(angle,i===50?open:0);
      assert.ok(i<=50?angle>=last-1e-6:angle<=last+1e-6);
      last=angle;
      close(fixed(pin,lid.mesh).distanceTo(pin),0);
      assert.ok(lid.mesh.matrixWorld.equals(stamp.mesh.matrixWorld));
      for(const {m,eye} of points){
        close(fixed(m.centre,m.mesh).distanceTo(m.centre),0);
        close(fixed(eye,m.mesh).distanceTo(fixed(eye,lid.mesh)),0);
      }
      if(i===50){
        const bottom=m=>new T.Box3().setFromObject(m.mesh,true).min.y-p.y;
        close(bottom(lid),2.18);
        assert.ok(bottom(stamp)>1.94&&bottom(stamp)<bottom(lid));
      }
    }
  }finally{
    c.dispose();
    for(const mesh of w.g.children)mesh.geometry.dispose();
  }
});

for(const [realm,stages] of entries)for(const [i,s] of stages.entries()){
  test(realm+'/'+s.slug+' fits, opens and has clear routes and cameras',async()=>{
    const hall=await plannedStage(realm,s.slug).hall(),[doc]=plans([s]),before=JSON.stringify(doc);
    const lay=buildPlanned(doc,hall,{realm,stage:s.slug,seed:stagesFor(realm)[i].seed});
    const w={lay,g:new T.Group(),fit:record()},thin={value:0};
    const scene=hall.setting(w,null,thin);
    try{
      for(const p of lay.P)scene.island(p);
      for(const b of lay.B)scene.bridge(b);
      scene.horizon();
      assert.equal(lay.visit,s);
      assert.equal(lay.P[0].id,s.first);
      assert.equal(lay.P.find(p=>p.boss)?.id,doc.items.find(q=>q.type==='boss')?.parent);
      assert.deepEqual(w.fit.circles.map(q=>q.what),lay.plan.items.filter(q=>q.type==='room'&&q.clear)
        .flatMap(q=>(q.clearAt??[null]).map(()=>q.id)));
      assert.ok(w.fit.openings.length>0);
      const problems=faults(w.fit,lay);
      assert.equal(problems.length,0,JSON.stringify(problems.slice(0,5)));
      for(const mesh of w.g.children){
        const geometry=mesh.geometry;
        for(const attr of Object.values(geometry.attributes))assert.ok(attr.array.every(Number.isFinite),mesh.name);
        geometry.computeBoundingBox();
        if(mesh.userData.layer==='light')assert.ok(mesh.material.isMeshBasicMaterial,mesh.name);
      }
      w.g.updateMatrixWorld();
      const solid=w.g.children.filter(m=>m.visible&&!['steam','marks'].includes(m.userData.layer));
      if(realm==='garden'&&s.slug==='sundial')twinShadows(lay,solid);
      for(const p of lay.P){
        free(lay,p.id,p.x+p.enter[0],p.z+p.enter[1],1.2);
        view(p,p.id===s.main,solid);
      }
      for(const q of lay.plan.items){
        if(['start','exit','boss','enemy'].includes(q.type)){
          free(lay,q.id,q.x,q.y);
          const index=lay.P.findIndex(p=>p.id===q.parent);
          assert.ok(walkAcross(lay,index,{x:q.x,z:q.y}),q.id+' cannot be reached in '+q.parent);
        }
        if(q.type==='enemy'&&q.count>1)for(let j=0;j<q.count;j++){
          const a=j*2*Math.PI/q.count;
          free(lay,q.id,q.x+q.radius*Math.cos(a),q.y+q.radius*Math.sin(a));
        }
      }
      secret(w,scene);
      for(const road of lay.floor.roads){
        const b=lay.road(road.item.id);
        crossing(lay,b,road);
        visibleSpan(b,solid);
      }
      if(realm==='garden'&&s.slug==='behind-the-veil'){
        const pools=solid.filter(m=>m.userData.layer==='mirror');
        assert.equal(pools.length,1);
        const [pool]=pools;
        assert.equal(pool.userData.part,'root-above-court');
        assert.ok(Math.abs(pool.geometry.boundingBox.max.y-scene.ocean.level)<.001);
      }
      assert.equal(JSON.stringify(doc),before);
    }finally{
      scene.dispose();
      assert.equal(thin.value,0);
      for(const mesh of w.g.children)mesh.geometry.dispose();
    }
  });
}
