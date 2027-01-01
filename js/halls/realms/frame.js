// A room is furnished in its own drawing, facing north, and then set down
// where its plan puts it and turned with it. The author of a room never
// has to know which way the finished room looks. Everything the builder
// asks of the level (roads, markers, floor) answers in the same drawing.
import * as T from '../../three.js';
import { record } from '../fit.js';

export function frame(home,[X,Z],degrees) {
  const t=degrees*Math.PI/180,c=Math.cos(t),s=Math.sin(t),[x0,z0]=home;
  const turn=([x,z])=>[x*c-z*s,x*s+z*c];
  const back=([x,z])=>[x*c+z*s,z*c-x*s];
  const out=([x,z])=>{const [u,v]=turn([x-x0,z-z0]);return [X+u,Z+v];};
  const into=([x,z])=>{const [u,v]=back([x-X,z-Z]);return [x0+u,z0+v];};
  const matrix=new T.Matrix4().set(c,0,-s,X-x0*c+z0*s, 0,1,0,0, s,0,c,Z-x0*s-z0*c, 0,0,0,1);
  return {home,angle:t,degrees,turn,back,out,into,matrix,still:!degrees&&x0===X&&z0===Z};
}

// The level as it looks from inside the drawing
function surveyed(lay,f) {
  const into=(x,z)=>f.into([x,z]),pair=(v,x='x',y='y')=>{const [u,w]=into(v[x],v[y]);return {...v,[x]:u,[y]:w};};
  const local=Object.create(lay);
  const P=lay.P.map(p=>({...pair(p,'x','z'),outline:p.outline.map(f.into)}));
  const B=lay.B.map(b=>({...b,A:f.into(b.A),C:f.into(b.C),d:f.back(b.d),from:pair(b.from,'x','z'),to:pair(b.to,'x','z')}));
  const items=lay.plan.items.map(q=>({...(q.x===undefined?q:pair(q)),...(q.angle===undefined?{}:{angle:q.angle-f.degrees})}));
  const index=new Map(items.map(q=>[q.id,q])),world=(x,z)=>f.out([x,z]);
  Object.assign(local,{P,B,items:index,plan:{...lay.plan,items},
    at:id=>P[lay.P.indexOf(lay.at(id))],road:id=>B.find(b=>b.id===id),
    edges:lay.edges.map(e=>({...e,a:pair(e.a),b:pair(e.b)})),
    shapeOf:(x,z)=>lay.shapeOf(...world(x,z)),ground:(x,z)=>lay.ground(...world(x,z)),
    block:O=>lay.block(O.map(f.out)),
    keep(o,pad){const [x,z]=world(o.x,o.z),q=lay.keep({x,z},pad);[o.x,o.z]=into(q.x,q.z);return o;},
  });
  return local;
}

export function within(c,part,f,build) {
  if(f.still)return build(c,part);
  const lay=surveyed(c.lay,f),fit=c.w.fit&&record();
  const w=Object.create(c.w,{lay:{value:lay},fit:{value:fit}});
  const local=Object.create(c,{lay:{value:lay},w:{value:w},frame:{value:f}});
  const {children}=c.w.g,first=children.length,moving=c.motions.length;
  build(local,lay.P[c.lay.P.indexOf(part)]);
  for(const mesh of children.slice(first))mesh.geometry.applyMatrix4(f.matrix);
  for(const m of c.motions.slice(moving)) {
    const [x,z]=f.out([m.pivot[0],m.pivot[2]]);
    m.pivot=[x,m.pivot[1],z];
    m.a=(m.a??0)+f.angle;
    m.centre?.set(...m.pivot);
    m.axis?.applyAxisAngle(new T.Vector3(0,1,0),-f.angle);
  }
  if(Object.hasOwn(lay,'mirror'))c.lay.mirror=lay.mirror;
  if(!fit)return;
  const real=c.w.fit,spin=([x,y,z])=>{const [u,v]=f.turn([x,z]);return [u,y,v];};
  for(const q of fit.stones) {
    const [x,z]=f.out([q.c[0],q.c[2]]),A=q.A.map(spin);
    real.stones.push({...q,c:[x,q.c[1],z],A,r:[0,1,2].map(k=>A.reduce((n,v,i)=>n+Math.abs(v[k])*q.h[i],0))});
  }
  for(const q of fit.decks)real.decks.push({...q,P:q.P.map(f.out)});
  for(const q of fit.openings)real.openings.push({...q,a:f.out(q.a),b:f.out(q.b),left:f.out(q.left),right:f.out(q.right)});
  for(const q of fit.circles){const [x,z]=f.out([q.x,q.z]);real.circles.push({...q,x,z});}
}
