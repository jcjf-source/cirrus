// Run inside Playwright. Cast from chest height to the camera through the
// actual triangles of every placed model, including normally culled batches.
// A walk through an open arch should pass even if its bounding box overlaps.
export async function sightlines(){
  const {T}=await import('/js/gfx.js');
  const g=window.cirrus.game,w=g.world,{P,B}=w.lay;
  const neutral=g.cam.clone(),relative=neutral.position.clone().sub(new T.Vector3(g.p.x,0,g.p.z));
  const chase=neutral.clone(),hero=new T.Vector3(),ray=new T.Raycaster(),dir=new T.Vector3();
  const blocks=[],moving=[],matrix=new T.Matrix4();
  w.night.prepare(g.cam,true);
  w.g.updateMatrixWorld(true);
  function include(m,parent,loose){
    const bounds=new T.Box3(),geo=m.geometry;
    if(!geo.boundingBox)geo.computeBoundingBox();
    bounds.copy(geo.boundingBox).applyMatrix4(m.matrixWorld);
    if(bounds.max.y<1.13)return;
    blocks.push({m,parent,bounds,loose});
  }
  for(const group of w.g.children.filter(g=>g.name.startsWith('lamp'))){
    if(!group.children[0]?.isInstancedMesh)moving.push(group);
    for(const m of group.children){
      if(m.isInstancedMesh){
        for(let i=0;i<m.count;i++){
          const item=new T.Mesh(m.geometry,m.material);
          m.getMatrixAt(i,matrix);
          item.matrixWorld.multiplyMatrices(m.matrixWorld,matrix);
          include(item,group,false);
        }
      }else if(m.isMesh)include(m,group,true);
    }
  }
  const hits=new Map();
  let probes=0;
  function check(x,z,side){
    const q=w.clampPos({x,z},.5);
    if(Math.hypot(q.x-x,q.z-z)>.001)return;
    probes++;
    hero.set(x,1.12,z);
    chase.copy(neutral);
    chase.position.copy(relative);chase.position.x+=x;chase.position.z+=z;
    w.setting.walkFrame(q,chase,'walk',false,()=>{},g);
    for(const group of moving)group.updateMatrixWorld(true);
    dir.copy(chase.position).sub(hero);
    ray.near=.01;ray.far=dir.length()-.51;ray.set(hero,dir.normalize());
    for(const {m,parent,bounds,loose} of blocks){
      if(loose){
        if(!parent.visible)continue;
        bounds.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);
      }
      if(bounds.min.z>chase.position.z||bounds.max.z<z||!ray.ray.intersectsBox(bounds))continue;
      const result=ray.intersectObject(m,false);
      if(!result.length)continue;
      const v=m.matrixWorld.elements;
      const key=parent.name.slice(4)+' @ '+[v[12],v[14]].map(n=>+n.toFixed(1)).join(',');
      if(!hits.has(key))hits.set(key,{'centre':0,'edge':0,x:+x.toFixed(2),z:+z.toFixed(2)});
      const h=hits.get(key);
      if(side===0&&h.centre===0)Object.assign(h,{x:+x.toFixed(2),z:+z.toFixed(2)});
      h[side?'edge':'centre']++;
    }
  }
  for(const b of B){
    const a=P[b.a],q=P[b.b],dx=q.x-a.x,dz=q.z-a.z,l=Math.hypot(dx,dz),n=Math.ceil(l/1.14);
    for(let j=0;j<=n;j++)for(const side of [0,-1.58,1.58])
      check(a.x+dx*j/n+side*dz/l,a.z+dz*j/n-side*dx/l,side);
  }
  for(const p of P)if(p.court)for(let i=0;i<72;i++){
    const a=i*Math.PI/36;
    check(p.x+15.12*Math.sin(a),p.z+15.12*Math.cos(a),0);
  }
  for(const [x,z] of [[g.p.x,g.p.z]])check(x,z,0);
  w.night.prepare(g.cam);
  return {probes,hits:Object.fromEntries(hits),y:+relative.y.toFixed(2),z:+relative.z.toFixed(2)};
}
