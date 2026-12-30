// A fitted vault over the inner passages, an exposed line of running
// blocks on the sky bridges, the same bronze channel across the landings.
import { arch, rise, rib } from '../gothic.js';
import { vaulted } from '../ruins.js';
import { links } from '../wax.js';
import { cartway, grate, cover } from '../waxworks/paving.js';
import { gateway, stairLights, brassRail } from '../waxworks/passages.js';
import { H, forge, sides, iron, steel, bronze, oak, tar, flax } from '../waxworks/forge.js';
import { bank } from '../waxworks/lights.js';
import { web,cutaway } from './house.js';
import { groove } from './inlay.js';
import { cord, ease, hank } from './cordage.js';

const {PI,abs,ceil,round,max,min,sin,cos,atan2,hypot}=Math;
const at=(b,t,u=0)=>[b.A[0]+b.d[0]*t+b.d[1]*u,b.A[1]+b.d[1]*t-b.d[0]*u];
const east='tower-to-court', west='winder-to-court';

// The outer face of each canopy is visible from at least one other
// island. Lay staggered slates along the curvature of the vault, cut
// flush to the transverse ribs. The stepped eave carries the first row.
function roof(S,b,f,span,h) {
  const yaw=atan2(b.d[0],b.d[1]), count=22, n=max(3,round(span/1.764));
  for(let i=0;i<count;i++) {
    const t=j=>.5-.5*cos(PI*j/count), a=f(t(i)), d=f(t(i+1));
    const flat=hypot(a[0]-d[0],a[2]-d[2]), roll=atan2(d[1]-a[1],flat);
    const width=hypot(flat,d[1]-a[1]);
    for(let j=0;j<=n;j++) {
      const start=max(0,(j-(i%2)*.5)/n), end=min(1,(j+1-(i%2)*.5)/n);
      if(end-start<.01) continue;
      const u=(start+end)/2, v=(u-1)*span;
      const x=(a[0]+d[0])/2+v*b.d[0],z=(a[2]+d[2])/2+v*b.d[1];
      const y=(a[1]+d[1])/2+.663+.425*sin(u*PI);
      S.block(x,y,z,width-.008,.248,(end-start)*span-.018,yaw,.398,{roll,b:.025,jit:.18});
    }
  }
  for(const side of sides) {
    const [x,,z]=f((side+1)/2);
    const a=x-b.d[0]*span/2, d=z-b.d[1]*span/2;
    S.block(a,h+.059,d,1.459,.586,span+.13,yaw,.446);
    S.block(a,h+.253,d,1.722,.279,span+.18,yaw,.591);
    S.block(a,h-.266,d,1.217,.241,span+.11,yaw,.359);
  }
}

function ceiling(c,b,S,X,start,end,y,n) {
  const id=b.id+' vault '+start, vault=c.area(id).S;
  const w=b.w+.518, spring=b.w*.5+3.62, h=y+spring;
  let prev;
  for(let i=0;i<=n;i++) {
    const t=start+(end-start)*i/n;
    gateway(c,S,X,b,t,y);
    const ends=sides.map(side=>{const [x,z]=at(b,t,side*w);return [x,h,z];});
    const peak=h+1.531*w+.451;
    const f=rib(vault,...ends,{peak,q:.838,w:.726,d:.81,n:24,tone:.484});
    rib(vault,...ends,{peak:peak+.726,q:.838,w:.575,d:1.131,n:24,tone:.637});
    if(prev) {
      web(vault,prev,f,.464);
      roof(vault,b,f,(end-start)/n,h);
    }
    prev=f;
    // A string of carved keys along the ridge ties adjacent panels.
    if(i) {
      const [x,z]=at(b,t-(end-start)/(2*n));
      vault.block(x,peak+.742,z,.679,1.161,(end-start)/n+.075,atan2(b.d[0],b.d[1]),.56);
    }
  }
  cutaway(c,id,o=>{
    const x=o.x-b.A[0],z=o.z-b.A[1], along=x*b.d[0]+z*b.d[1];
    return o.y>h-.113 && along>start-18 && along<end+18 && abs(x*b.d[1]-z*b.d[0])<w+19;
  });
}

// Fit the fuse over each nosing, including the two changes in slope.
// The risers and their upper treads are taken from the same flight as
// the stonework in mason.js.
function stairLine(F,b,a,d,y,z,side,r) {
  const n=b.steps, dx=(d-a)/n, dy=(z-y)/n;
  for(let j=0;j<n;j++) {
    const h=y+dy*(j+1), t=a+j*dx;
    F.rod([side,h-dy+.045,t-.007],[side,h+.056,t+.053],r,tar,9);
    F.rod([side,h+.056,t+.018],[side,h+.056,t+dx+.018],r,tar,9);
    if(j%4===1) {
      F.box([side,h+.072,t+dx*.526],[.422,.083,.087],bronze);
      for(const s of sides) F.rod([side+s*.17,h,t+dx*.526],[side+s*.17,h+.135,t+dx*.526],.03,steel,6);
    }
  }
}

function run(c,b,S,M) {
  const name=b.id, hidden=name==='gallery-to-spool', grand=name===east||name===west;
  const yaw=atan2(b.d[0],b.d[1]);
  const F=M.child([b.A[0],0,b.A[1]],yaw);
  const offset=hidden?-.938:grand?b.w-1.348:name==='winding-to-gallery'?-1.861:0;
  for(const [a,d,y,z] of b.parts) {
    c.base=y;
    if(abs(y-z)>.01) {
      stairLine(F,b,a,d,y,z,offset,.079);
      continue;
    }
    const L=d-a, start=at(b,a), end=at(b,d);
    if(L<1.11) continue;
    const w=hidden?1.63:grand?4.869:3.161;
    cartway(S,start,end,w,y,{tone:hidden?.416:grand?.535:.468});
    if(name!=='court-to-exit') {
      groove(M,start,end,y,hidden?.117:grand?.24:.43,offset);
      if(grand) groove(M,start,end,y,.24,-offset);
      else {
        const r=hidden?.047:.087;
        cord(F,[[offset,y+.054,a],[offset,y+.054,d]],r,hidden?flax:tar,{plain:hidden});
      }
    }
    const n=ceil(L/12.3);
    for(let j=0;j<n;j++) {
      const s=j%2?-1:1, t=a+L*(j+.474)/n;
      const [x,v]=at(b,t,hidden?.192:s*(b.w-1.677));
      c.mark('crack',x,v,hidden?1.543:3.841,{y:y+.025});
      c.mark('drops',x,v,hidden?1.215:2.075,{y:y+.022,yaw});
      const [u,l]=at(b,t+L*.161/n,-s*(hidden?.67:1.763));
      c.mark('grit',u,l,1.984);
      if(grand) {
        if((j+1)%3) c.mark('ledger',...at(b,t),2.1,{yaw,y:y+.024});
        else cover(M,...xyz(at(b,t),y),1.241,j);
      } else if(!hidden && L>10 && j%2===0) {
        const [a1,a2]=at(b,t+1.054,-s*1.273);
        grate(M,a1,y,a2,yaw,.937,1.611);
      }
    }
  }
}

const xyz=([x,z],y)=>[x,y,z];
function lines(c,e,S,M,chain) {
  const n=max(1,round(e.L/(chain?14:11.78)));
  let prev;
  for(let i=0;i<=n;i++) {
    const t=(e.L-2.514)*(i/n-.5), [x,z]=e.at(t,.03);
    const A=M.child([x,e.y,z],e.yaw);
    const h=chain?3.136:5.617+c.R(-.247,.452);
    S.block(x,e.y+.633,z,.793,1.263,.739,e.yaw,.477);
    A.box([0,(1.157+h)/2,0],[.343,h-1,.349],chain?iron:oak);
    A.box([0,1.275,0],[.638,.236,.671],bronze);
    for(const dy of [-.742,-.14,.036]) A.box([0,h+dy,0],[.427,.118,.48],iron);
    if(!chain) {
      A.beam([0,h-1.517,0],[0,h-.336,-.808],.197,.201,oak);
      A.box([0,h-.283,-.428],[.221,.236,1.52],tar);
      A.rod([-.244,h-.419,-.87],[.244,h-.419,-.87],.344,steel,20);
      A.rod([-.292,h-.419,-.87],[.292,h-.419,-.87],.113,bronze,10);
    }
    const a=A.world([0,h-.427,chain?0:-.841]);
    if(prev) {
      if(chain) links(S,prev,a,.994,.242);
      else {
        ease(M,prev,a,1.364,.108,tar);
        const P=prev.map((v,k)=>k===1?v-.238:v),Q=a.map((v,k)=>k===1?v-.238:v);
        ease(M,P,Q,1.917,.067,flax);
      }
    }
    prev=a;
  }
}

function votives(c,S,X,M,b,edges) {
  const high=b.id===west||b.id===east;
  for (const [j,e] of edges.entries()) {
    if(e.cap || e.L<1.48) continue;
    c.base=e.y;
    if (e.slope) {
      brassRail(S,e,false);
      stairLights(c,S,X,e);
      continue;
    }
    const along=e.t[0]*b.d[0]+e.t[1]*b.d[1]>0;
    const open=b.id==='balcony-to-yard'||b.id==='winch-to-yard';
    if((open||b.id===east&&!along) && e.L>8.37) lines(c,e,S,M,!open);
    const n=max(1,round(e.L/(high?6.467:7.91)));
    for(let i=0;i<n;i++) {
      const u=e.L*((i+(along?.397:.599))/n-.5);
      const [x,z]=e.at(u,-.636), on=high || (i+j)%3!==2;
      if(b.id==='gallery-to-spool' && i%2===j%2) {
        hank(M.child([x,e.y,z],e.yaw),.314,-1);
        continue;
      }
      const R=c.R;
      if(on && (i+j)%2 && e.L>2.711) {
        bank(X,x,e.y,z,min(1.68,e.L*.562),.836,.134,4,{size:.112,yaw:e.yaw});
        c.spill(x,z,.748);
      } else {
        const [a,d]=e.at(u,.017);
        for (let k=-1;k<=1;k++) X.candle(...xyz(e.at(u+k*.252,.022),e.y+1.099),
          R(.071,.119),R(.231,.623),{burn:on,flow:k===0,fire:1.072});
        X.run(a,e.y+1.115,d,[-e.n[0],-e.n[1]],.816,
          [[-.237,.317,.05],[-.086,.697,.063],[.093,.473,.074],[.287,.254,.053]],{out:.175,deep:.16});
      }
      if(on) {
        c.lamp(x,1.32,z,high?1.52:1.167,0xffb66b,4.794);
        c.halo(x,1.21,z,1.574);
      }
    }
  }
}

// Carry the visible crossing over the drying balcony on a through
// vault. Pair each outer archivolt with a deep inner barrel so the
// underside is closed when seen from the two lower courts.
function viaduct(c,b,S,piers) {
  const y0=b.parts[0][2]-3.691, y1=b.parts.at(-1)[3]-3.691;
  const floor=t=>y0+(y1-y0)*(t-b.s0)/(b.s1-b.s0);
  vaulted(c,S,b,{y0,y1,deep:15.108,piers,tone:.49});
  for(let i=1;i<piers.length;i++) {
    const a=piers[i-1], d=piers[i], w=d-a-1.9;
    const e=c.edge(at(b,a),at(b,d),[-b.d[1],b.d[0]]);
    const y=min(floor(a),floor(d))-1.5-rise(w,.6);
    arch(S,e,{w,y:y-.6,spring:.6,q:.6,t:.362,orders:2,deep:b.w*2-.129,tone:.41,hood:false});
  }
  for(const t of piers) {
    const y=floor(t), yaw=atan2(b.d[0],b.d[1]);
    const [x,z]=at(b,t);
    S.block(x,y-15.29,z,2*b.w+1.789,1.585,3.147,yaw,.461);
    S.block(x,y-16.217,z,2*b.w+2.255,.518,3.695,yaw,.53);
    c.rock(S,x,z,b.w*1.428,y-14.519,230+round(t),1.517);
    for(const side of sides) {
      const [x,z]=at(b,t,b.w*side);
      S.block(x,y-8.531,z,1.184,14.674,1.821,yaw,.463);
      for(const h of [2.52,4.626,10.128,14.632]) {
        S.block(x,y-h,z,1.517,.397,2.038,yaw,.646);
        S.block(x,y-h-.33,z,1.32,.252,1.943,yaw,.334);
      }
    }
  }
}

export function ways(c,b,edges) {
  const {S,X}=c.area(b.id), M=forge(c,S,b.id);
  run(c,b,S,M);
  if(S.fit && b.way!=='secret') {
    for(const [room,end] of [[b.a,b.A],[b.b,b.C]]) {
      const {x,z}=c.lay.P[room];
      S.fit.approaches.push({what:b.id,a:[x,z],b:end});
    }
  }
  if(b.id==='winding-to-gallery'||b.id==='yard-to-winder') {
    const y=b.parts[0][2];
    c.base=y;
    ceiling(c,b,S,X,b.s0+3.853,b.s1-3.911,y,b.w>4?3:4);
  }
  if(b.id==='yard-to-tower') {
    const a=b.parts[0][1]-4.169, d=b.s1-4.169;
    viaduct(c,b,S,[b.s0+4.371,a,(a+d)*.5,d]);
    for(const [a,d,y,z] of b.parts) if(y===z) {
      c.base=y;
      // The crown of the upper flight is open to the wind. The tower
      // shows through this break from the drying balcony to the south.
      if(y>b.parts[0][2]) gateway(c,S,X,b,d-4.169,y);
      else ceiling(c,b,S,X,a+4.371,d-4.169,y,2);
    }
  }
  if(b.id==='court-to-exit'||b.id==='winder-to-court'||b.id==='gallery-to-winch') {
    const [,d,y]=b.parts.at(-1);
    c.base=y;
    gateway(c,S,X,b,d-6.061,y);
  }
  votives(c,S,X,M,b,edges);
  M.flush();
}
