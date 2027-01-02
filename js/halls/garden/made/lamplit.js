// On the specimen floor the bronze strips turn towards the doors. Below
// the iris the edge of each pool is faced with pale, water-worn stone.
import { at } from '../../hours/kit.js';
import { pick } from '../../sea/made/bench.js';
import { S } from '../flora.js';
import { path } from './metalwork.js';

const {sin,cos,PI,min,round}=Math;
const shell=0xc5bfab, pewter=0x848d93, brass=0xb39160;

// Jointed flags, with half-length returns on alternate courses.
function aisle(k,p,w,d,n,m,c) {
  const span=w/n,depth=d/m;
  for(let j=0;j<m;j++){
    const off=j%2?.5:0;
    for(let i=0;i<n+off;i++) {
      const l=Math.max(0,i-off),r=min(n,i+1-off),q=at(p,0,span*((l+r)/2-n/2),depth*(j+.5-m/2));
      k.box(q,span*(r-l)-.032,depth-.032,.001,.008,k.paint('flags',c,.83+.17*pick(i,j,p[0])));
    }
  }
}

// A narrow stone course with a bronze fillet on either edge.
function ribbon(k,p,a,length,w,c) {
  k.box(p,length,w,.004,.009,k.paint('mosaic',c),a);
  for(const s of S)k.box(at(p,a,0,s*w*.5),length,.081,.013,.006,k.paint('inlay',brass),a);
}

function hall(k,p) {
  const lay=k.c.lay;
  const doors=lay.B.filter(b=>lay.P[b.a]===k.part).sort((a,b)=>a.A[0]-b.A[0]);
  aisle(k,p,208,10.84,65,5,0xc3b99e);
  const rail=(x1,x2,z)=>{
    const q=at(p,0,(x1+x2)/2,z);
    ribbon(k,q,0,x2-x1,1.09,0x56625b);
    k.box(q,x2-x1,.194,.013,.005,k.paint('mosaic',shell));
    const count=round((x2-x1)/4.8);
    for(let j=0;j<count;j++){
      const x=x1+(x2-x1)*(j+.5)/count;
      for(const s of S)k.box(at(p,0,x+s*.113,z),.111,.993,.019,.004,k.paint('inlay',brass));
    }
  };
  rail(-104,104,5.95);
  let start=-104;
  for(const [j,b] of doors.entries()){
    const x=b.A[0]-p[0],r=b.w-.39;
    rail(start,x-r,-5.95);
    const colour=[0x5e806b,0x967854,0x75698b][j];
    for(const s of S) {
      ribbon(k,at(p,0,x+s*r,-10.38),PI/2,7.72,1.09,colour);
      const q=at(p,0,x+s*r,-5.95);
      k.box(q,1.07,1.07,.018,.004,k.paint('mosaic',colour));
      k.box(q,.626,.626,.022,.004,k.paint('mosaic',shell),PI/4);
    }
    start=x+r;
  }
  rail(start,104,-5.95);
  for(const s of S)ribbon(k,at(p,0,104.532*s),PI/2,12.99,1.04,0x56625b);
}

// Opposite leaves, alternating along an undulating bronze stem.
function frond(k,p,a,n) {
  const span=n*2.525;
  const centre=t=>.145*sin(t*2*PI);
  const U=(t,z,y)=>k.v(at(p,a,(t/n-.5)*span,z+centre(t)),y);
  ribbon(k,p,a,span,1.436,0x879482);
  k.sheet(path(n*12,t=>S.map(s=>U(t*n,s*.044,.021))),k.paint('inlay',brass),{flip:true});
  for(let i=0;i<n;i++)for(const s of S) {
    const blade=(t,d)=>U(i+.094+(s<0?.223:.0)+.593*t,s*(.039+.427*t+d*sin(PI*t)),.02);
    k.sheet(path(9,t=>[blade(t,-.15),blade(t,.134)]),k.paint('mosaic',i%2?0x415e50:0x52715d),
      {flip:s>0});
  }
}

function sprout(k,p) {
  aisle(k,at(p,0,0,-1.06),40.4,17.4,14,8,0xb9b799);
  for(const s of S) {
    frond(k,at(p,0,0,-1.06+s*9.41),s>0?0:PI,16);
    frond(k,at(p,0,s*20.93,-1.06),-s*PI/2,8);
  }
}

// Bound together like the pair in the lantern. Stop both strands
// at the front faces of the two plinths on the south of the roundel.
function graft(k,p) {
  const angle=t=>(t-.5)*4.35;
  const point=(t,r,y)=>k.v(at(p,angle(t),0,-r),y);
  const span=(w,y,centre,coat)=>k.sheet(path(156,t=>S.map(s=>point(t,centre(t)+s*w*.5,y))),coat);
  span(1.376,.013,()=>14.91,k.paint('mosaic',0x68616c));
  for(const s of S) {
    span(.094,.017,()=>14.91+s*.683,k.paint('inlay',brass));
    span(.151,s>0?.022:.018,t=>14.91+s*.406*sin(t*PI*24),
      k.paint('mosaic',s>0?0xc0ad85:0xafa3b4));
  }
}

// Dress the circular pool with radial voussoirs. In the lantern
// gallery each course gradually straightens to meet an octagon.
function coping(k,p,gallery) {
  const r=gallery?12.33:8.73,n=gallery?48:36;
  const edge=a=>gallery?16.05/cos((a+PI/8)%(PI/4)-PI/8):12.05;
  const point=(t,u,y)=>{
    const a=t*2*PI;
    return k.v(at(p,a,0,-r-(edge(a)-r)*u),y);
  };
  for(let i=0;i<n;i++){
    for(let j=0;j<2;j++){
      const t=i+.012,h=j?.478:-.024,d=j?.517:.49;
      const stone=k.paint('mosaic',j?0x928e87:0xb5b19f,.81+.22*pick(i,j));
      k.sheet(path(4,v=>[point((t+.976*v)/n,h,.013),point((t+.976*v)/n,h+d,.013)]),stone);
    }
  }
  for(const u of [.488,.923,.998]) {
    k.sheet(path(n*4,t=>[point(t,u-.014,.02),point(t,u+.014,.02)]),
      k.paint('inlay',u===.923?brass:0x716251));
  }
  // Fine dark drains collect the water against the outer course.
  for(let i=0;i<n;i+=gallery?6:4)for(let j=-3;j<=3;j++) {
    const t=i/n+j*.0021;
    k.sheet([t-.00053,t+.00053].map(u=>[point(u,.617,.019),point(u,.825,.019)]),
      k.paint('mosaic',0x414748));
  }
}

function landing(k,p) {
  aisle(k,p,32,13.17,11,6,pewter);
  for(const s of S){
    const q=at(p,0,0,s*7.37);
    ribbon(k,q,0,32,1.58,0x434d56);
    k.box(q,32,.682,.013,.004,k.paint('mosaic',0x9e9d94));
    for(let i=-4;i<5;i++){
      const pos=at(q,0,i*3.56);
      k.box(pos,.881,.941,.017,.005,k.paint('mosaic',0x4e5257),PI/4);
      k.box(pos,.474,.474,.022,.004,k.paint('inlay',0x9c815a),PI/4);
    }
    const edge=at(p,0,s*16.53);
    ribbon(k,edge,PI/2,16.31,1.04,0x59616a);
    for(const side of S)k.box(at(edge,0,side*.23),.052,16.31,.016,.004,k.paint('inlay',brass));
  }
}

export function lamplit(k) {
  const {x,z,id}=k.part,p=[x,z];
  switch(id){
    case 'lamp-hall':return hall(k,p);
    case 'sprout-wing':return sprout(k,p);
    case 'graft-wing':return graft(k,p);
    case 'sub-iris-ne':return coping(k,p,false);
    case 'mask-gallery-e':return coping(k,p,true);
    case 'sub-exit-sw':return landing(k,p);
  }
}
