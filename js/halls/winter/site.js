// Where something may stand in a room. Everything keeps clear of the roads and their landings, the fighters' marks, the duelling floor, the place a
// visitor arrives at and the line from there to the camera, and of what has been set down before it.
import {at,len,lerp,polar} from './stone.js';
const {min,max,abs,hypot,cos,sin,atan2,ceil,round,PI}=Math;

export const facing=(p,q)=>atan2(p[0]-q[0],q[1]-p[1]); // the turn that brings a thing at p to look at q
const along=([x,z],a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=max(0,min(1,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v||1)));return hypot(x-a[0]-u*t,z-a[1]-v*t);};

export function site(k){
  const p=k.part,{lay}=k.c,P=p.outline,o=[p.x,p.z],item=lay.items.get(p.id),taken=[],open=(item.clear??0)/2,rings=item.clearAt??[[p.x,p.z]];
  const roads=lay.B.filter(b=>lay.P[b.a]===p||lay.P[b.b]===p).map(b=>{
    const out=lay.P[b.a]===p,lip=at(b.A,atan2(b.C[1]-b.A[1],b.C[0]-b.A[0]),out?b.s0:b.s1),s=out?-1:1,inner=[lip[0]+b.d[0]*s*6,lip[1]+b.d[1]*s*6],end=out?b.A:b.C;
    return {w:b.w+.3,lip,ends:[inner,len(lip,end)>6?end:inner]};
  });
  const marks=lay.plan.items.filter(q=>q.parent===p.id&&['enemy','start','exit','treasure','boss'].includes(q.type)).map(q=>[[q.x,q.y],q.type==='enemy'?1.7+(q.count>1?q.radius:0):q.type==='boss'?4:2.6]);
  const e=[p.x+(p.enter?.[0]??0),p.z+(p.enter?.[1]??0)],{yaw=0,radius=10}=p.focus??{},eye=[e[0]+sin(yaw)*radius,e[1]+cos(yaw)*radius];
  const inside=(x,z)=>lay.shapeOf(x,z)===p;
  const depth=q=>{let d=99;for(let i=0;i<P.length;i++)d=min(d,along(q,P[i],P[(i+1)%P.length]));return d;};
  const clear=(q,r)=>inside(...q)&&(!open||rings.every(c=>len(c,q)>open+r+.45))&&roads.every(b=>along(q,b.lip,b.ends[0])>b.w+r&&along(q,b.lip,b.ends[1])>b.w+r)
    &&marks.every(([c,R])=>len(c,q)>R+r)&&along(q,e,eye)>1.5+r&&taken.every(([c,R])=>len(c,q)>R+r);
  // a footprint w by d, turned by a; rim: how near the edge of the floor it may come
  const points=(q,a,w,d)=>{const n=max(1,ceil(w/1.4)),m=max(1,ceil(d/1.4)),r=hypot(w/n,d/m)/2,L=[];for(let i=0;i<n;i++)for(let j=0;j<m;j++)L.push(at(q,a,((i+.5)/n-.5)*w,((j+.5)/m-.5)*d));return [L,r];};
  const n_=w=>max(1,ceil(w/1.4));
  const fits=(q,a,w,d,rim=.5)=>{const [L,r]=points(q,a,w,d),gap=r+.2;return L.every(v=>clear(v,gap)&&depth(v)>min(w/n_(w),d/n_(d))*.45+rim);};
  const take=(q,a,w,d)=>{const [L,r]=points(q,a,w,d);for(const v of L)taken.push([v,r+.5]);};
  const S={o,a:(item.angle??0)*PI/180,w:item.w,d:item.h,lay,fits,take,
    // set something down if it fits. f(q,a) draws it
    put(q,a,w,d,f,rim){if(!fits(q,a,w,d,rim))return false;take(q,a,w,d);f(q,a);return true;},
    // as near to q as it will go, turning to look at the middle unless told otherwise
    near(q,w,d,f,{a,reach=16,to=o}={}){for(let r=0;r<=reach;r+=.5)for(let i=0;i<(r?24:1);i++){const v=r?polar(q,r,i*15):q,t=a??facing(v,to);if(S.put(v,t,w,d,f))return v;}},
    // all the way round, gap apart, off from the edge, looking in. some: how many of them to keep
    round(w,d,f,{gap=w+2,off=d/2+.9,from=0,max:most=99,skip=()=>false}={}){
      let run=from,n=0,i=0;const s=P.reduce((t,v,j)=>t+v[0]*P[(j+1)%P.length][1]-P[(j+1)%P.length][0]*v[1],0)>0?1:-1;
      // edges that carry straight on are walked as one
      for(let j=0;j<P.length;j++){const A=P[j],B=P[(j+1)%P.length],L=len(A,B),n0=[-(B[1]-A[1])/L*s,(B[0]-A[0])/L*s],t=atan2(-n0[0],n0[1]);
        for(;run<L;){const v=lerp(A,B,run/L),q=[v[0]+n0[0]*off,v[1]+n0[1]*off];if(n<most&&!skip(i,q)&&S.put(q,t,w,d,(q,a)=>f(q,a,n))){n++;i++;run+=gap;}else run+=.8;}
        run-=L;}
      return n;
    },
    // in rows over the floor, du by dv apart in the room's own axes, each turned by a more than the room
    rows(w,d,du,dv,f,{a=0,max:most=99,shift=0,skip=()=>false,span=[1,1]}={}){
      let n=0;const U=round(S.w*span[0]/du/2),V=round(S.d*span[1]/dv/2);
      for(let j=-V;j<=V;j++)for(let i=-U;i<=U;i++){if(n>=most||skip(i,j))continue;const q=at(o,S.a,(i+(j&1?shift:0))*du,j*dv);if(S.put(q,S.a+a,w,d,(q,t)=>f(q,t,n,i,j)))n++;}
      return n;
    }};
  return S;
}
void abs;void cos;
