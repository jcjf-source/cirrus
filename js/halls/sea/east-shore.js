// A ship's timber or a shell rib can change section and direction as
// it rises. Each station is [easting, depth, height, width, thickness]
// in the local frame. The same stations give the feet their collision.
import { at, angle, len, lerp, box2, rad } from '../cathedral/blocks.js';
import { made } from './made/made.js';
import { S } from './kit.js';

// Small banks of ballast and salt at the waterline. Only a buried
// foundation is rectangular. Two ledges break up the exposed edge.
export const shoal=made('shoal',(k,p,a,w,d)=>{
  const outline=(u,v)=>Array.from({length:16},(_,i)=>{
    const t=i*Math.PI/8;
    const r=.5*(1+.043*Math.sin(3*t+a)+.029*Math.cos(5*t-a));
    return at(p,a,w*u*r*Math.cos(t),d*v*r*Math.sin(t));
  });
  k.footing(p,w*.59,d*.58,3.5,a);
  k.slab(outline(1.28,1.41),-1.91,1.8,S.shoal,outline(1.05,1.1));
  k.slab(outline(1.03,1.07),-.17,.23,S.sand,outline(.96,.93));
  k.record(p,w*.92,d*.87,-1.91,1.97,a,S.sand,'shoal');
});

export const rib=made('rib',(k,p,a,rows,color,face)=>{
  const ring=([x,z,,w,d])=>box2(at(p,a,x,z),w,d,a);
  for(let i=1;i<rows.length;i++) {
    const b=rows[i-1],t=rows[i], y=b[2], h=t[2]-y;
    const col=Array.isArray(color)?color[i-1]:color;
    k.slab(ring(b),y,h,col,ring(t));
    if(face) {
      const lip=([x,z,v,w,d])=>ring([x,z+d*.5,v,w*.78,.09]);
      k.slab(lip(b),y,h,Array.isArray(face)?face[i-1]:face,lip(t));
    }
    const mark=(row,top)=>{
      const x=(row[0]+top[0])/2,z=(row[1]+top[1])/2;
      const w=Math.max(row[3],top[3])+Math.abs(row[0]-top[0]);
      const d=Math.max(row[4],top[4])+Math.abs(row[1]-top[1]);
      return [at(p,a,x,z),w,d];
    };
    // Split a leaning shaft at head height so its high end does not
    // enlarge the collision envelope measured at the foot.
    const mid=y<2.15 && y+h>2.15?lerp(b,t,(2.15-y)/h):null;
    const measure=(l,r)=>{
      const [q,w,d]=mark(l,r);
      k.record(q,w,d,l[2],r[2]-l[2],a,col,'rib section');
    };
    measure(b,mid??t);
    if(mid)measure(mid,t);
    if(y<2.15 && y+h>.4 && k.layer!=='surrounds') {
      const end=lerp(b,t,Math.min(1,(2.15-y)/h));
      k.stop(box2(...mark(b,end),a));
    }
  }
});

// A broken run of short planks, almost flat on the salt.
export const boards=made('short-boards',(k,p,a,length,count)=>{
  for(let i=0;i<count;i++) {
    const q=at(p,a,.19*Math.sin(i*7),.52*(i-(count-1)/2));
    const w=length*(.94+.08*Math.cos(i*4));
    k.box(q,w,.483,0,.104+.012*(i%3),i%3?S.oak:S.timber,a+.024*Math.sin(i*3.6));
  }
});

// Shipwrights bent the frames across the keel. Where a planked bay
// survives, the curves of both adjacent timbers carry its boards.
export const frames=made('frames',(k,p,a,heights,step=6.8,bow=2.4,bays=[])=>{
  const ribs=heights.map((h,i)=>{
    const t=2*i/(heights.length-1)-1,x=t*step*(heights.length-1)/2,z=bow*t*t;
    const q=at(p,a,x,z);
    const d=rad(90)+a;
    const shape=[[0,0,0,1.7,1.15],[-1.15,0,1.65,1.4,1.1],[-2.1,0,h*.53,1.36,.96],
      [-1.85,0,h*.81,1.12,.88],[-.85+.36*Math.sin(i*3.4),0,h,.88,.72]];
    rib(k,q,d,shape,i%3===0?S.timber:S.tar);
    k.box(q,1.59,1.88,0,.56,S.iron,a);
    if(k.layer!=='surrounds') k.stop(box2(q,1.59,1.88,a));
    // The iron shoe encircles the salt-blackened heel.
    k.box(at(q,a,0,-1.22),1.21,1.55,1.55,.28,S.iron,a);
    k.box(at(q,a,0,shape.at(-1)[0]),.81,.95,h-.13,.17,S.oak,a);
    return {q,shape};
  });
  for(const [i,n] of bays) {
    const b=ribs[i],t=ribs[i+1];
    for(let j=0;j<n;j++) {
      const y=.21+j*.72;
      const point=r=>{
        const l=r.shape.findIndex(s=>s[2]>y+.36);
        const u=r.shape[l-1],v=r.shape[l];
        return at(r.q,a,0,u[0]+(v[0]-u[0])*(y+.36-u[2])/(v[2]-u[2])-.53);
      };
      const l=point(b),r=point(t), v=lerp(l,r,j===n-1 ? .64 : 1);
      k.bar(l,v,.44,y,.68,j%3===0?S.timber:S.oak,'hull strake');
      if(y<2.15 && k.layer!=='surrounds') k.stop(box2(lerp(l,v,.5),len(l,v),.45,angle(l,v)));
    }
  }
});
