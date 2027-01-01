import assert from 'node:assert/strict';
import * as T from '../js/three.js';

// Walkable polygons alone cannot find a beam coming through the
// steps or a neighbouring bridge's pier overhanging a fork. Test the
// visible triangles against each clear span. In the local frame X is
// distance from the socket, Y is height above the slope and Z is across.
export function visibleSpan(b,meshes){
  const [x,z]=b.d,along=x*b.A[0]+z*b.A[1],across=x*b.A[1]-z*b.A[0];
  const triangle=new T.Triangle(),bounds=new T.Box3(),local=new T.Matrix4();
  for(const [l,r,y,h] of b.parts){
    const slope=(h-y)/(r-l);
    const frame=new T.Matrix4().set(
      x,0,z,-along,
      -slope*x,1,-slope*z,slope*(along+l)-y,
      -z,0,x,-across,
      0,0,0,1);
    {
      const w=b.w,lo=Math.max(l,b.s0),hi=Math.min(r,b.s1);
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

export function twinShadows(lay,solid){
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
