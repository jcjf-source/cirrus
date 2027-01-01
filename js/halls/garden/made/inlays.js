// Ground-level traces of the mechanisms. The crown and the long sides
// of a fallen petal have the same rolled edge as a standing collector.
import { at,lerp,angle,len } from '../../hours/kit.js';
import { pick } from '../../sea/made/bench.js';
import { C,S,origin } from '../flora.js';
import { path } from './metalwork.js';

const {PI,sin,abs}=Math;

// The two shadows cross a shallow pool. Their metal borders weave
// over one another and run on to the basins at the edge of the landing.
export function dividedPool(k,p) {
  k.drum(p,9.17,.005,.009,k.paint('water',C.pool),80);
  for(const [r,w,c] of [[9.63,.52,C.lime],[9.43,.08,C.bronze],[9.21,.12,C.copper],[8.69,.087,C.brass]])
    k.ring(p,r,w,.014,.009,c,0,360,96);
  for(const s of S) {
    const point=(t,u)=>k.v(at(p,0,s*(5.4*sin(t*2.21)+u*(1-.57*t)),t*12),
      .028+(s+1)*.004);
    const rows=path(40,u=>[-.55,.55].map(v=>point(u*2-1,v)));
    k.sheet(rows,k.paint('inlay',s<0?0xbf7b33:0x907ca3),{flip:s<0});
    for(const d of S)
      k.tube(path(40,u=>point(u*2-1,.59*d)),.043,k.paint('inlay',s<0?C.brass:0xe8d9f9),{n:5});
  }
  k.ring(p,1.23,.106,.068,.011,C.brass,0,360,48);
  k.ring(p,.92,.042,.069,.011,C.chalk,0,360,48);
}

export function rib(k) {
  const P=k.part.outline,a=angle(P[0],P[3]),d=len(P[0],P[3]);
  const gold=k.paint('inlay',C.brass),copper=k.paint('inlay',C.copper);
  const U=(t,w)=>k.v(at(P[0],a,t*d,w),.046+.049*sin(PI*t));
  k.tube(path(14,t=>U(t,0)),t=>.05+.027*sin(t*PI),copper,{wide:6,up:[0,1,0]});
  k.tube(path(14,t=>U(t,0)),t=>.058+.036*sin(t*PI),gold,{n:6});
  for(const s of S){
    // Branch once on the way to each side of the leaf.
    const tip=(s<0?[P[1],P[2]]:[P[5],P[4]]);
    for(let j=0;j<6;j++) {
      const t=(j+.5)/6,q=lerp(tip[0],tip[1],t);
      const o=lerp(P[0],P[3],.114+.493*t);
      const vein=u=>k.v(at(lerp(o,q,u),a,1.7*sin(u*PI)),.027+.014*u);
      k.tube(path(12,vein),u=>.036-.023*u,copper,{wide:3.8,n:5,up:[0,1,0]});
      for(let x=0;x<3;x++) {
        const b=.32+x*.188;
        k.tube(path(6,u=>{
          const [X,Y,Z]=vein(b+.215*u);
          return k.v(at([X,Z],a,1.67*u*u),Y-k.y+.01);
        }),u=>.023-.015*u,gold,{n:4});
      }
    }
  }
}

export function fallen(k) {
  const p=origin(k),a=.95;
  const point=(t,s)=>{
    const arch=sin(PI*t),w=.09+2.85*arch**.78;
    return k.v(at(p,a,(t-.5)*14.27,s*w),.062+arch*(.017+.053*s*s));
  };
  const rows=path(32,t=>path(12,u=>point(t,2*u-1)));
  k.sheet(rows,k.paint('metal',0xe19c4c,1.24),{flip:true,tone:(t,s)=>.67+.32*t+.28*abs(s*2-1)});
  for(const s of S) {
    k.tube(path(32,t=>point(t,s)),.035,k.coat(C.brass));
    k.tube(path(32,t=>point(t,.91*s)),.018,k.paint('glow',0xff9c31,.86),{n:5});
    for(let j=0;j<8;j++){
      const t=.04+j*.094;
      k.tube(path(10,u=>point(t+.18*u,.78*sin(u*PI*.5)*s)),v=>.037-.025*v,k.coat(C.copper),{n:5});
    }
  }
  k.tube(path(26,t=>point(t,0)),t=>.073-.057*t,k.coat(C.brass));
  k.lustre(p,.33,4.81,0xf7a13f,1.1);
}

// Crown glass keeps the curvature of the bell on the ground. The pale
// line is just the thickness of its broken edge, not an opaque face.
export function shards(k,p,r,seed) {
  const glass=k.paint('glass',C.ice),edge=k.paint('inlay',0xa5cbcf,1.52);
  for(let i=0;i<37;i++) {
    const t=pick(i,seed),a=2*PI*pick(i,seed,4),q=at(p,a,r*(.56+.931*t));
    const b=a+pick(seed,i)*PI-.85,L=(.26+.91*pick(i,seed,2))*(i%6?1:1.64);
    if(S.some(s=>k.c.lay.shapeOf(...at(q,b,L*s))?.id!==k.part.id))continue;
    const U=(u,v)=>k.v(at(q,b,L*u,L*v),.024+.132*v*v+.039*(1-u));
    const lo=u=>U(u,-.18*(u+1)),hi=u=>U(u,(u+1)*(.33-.21*t));
    const h=hi(.58),j=lo(1),m=U(.86,.09);
    k.sheet(path(6,f=>[lo(1.58*f-1),hi(1.58*f-1)]),glass);
    k.polygon([lo(.58),h,m,j],glass);
    k.tube([j,m,h,hi(-1),j],.012+.009*t,edge,{n:4,cap:false});
    if(i%6===0)k.tube(path(8,v=>U(.41,(-.19+.49*v))),.012,edge,{n:4});
  }
}
