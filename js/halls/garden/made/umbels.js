// The pilgrim climbs past closed buds, pendent bells and a half-open
// canopy before the last flower breaks its glass.
import { at, hoop } from '../../hours/kit.js';
import { mix3 } from '../../sea/made/bench.js';
import { C, S, leaf, root } from '../flora.js';
import { path, stud, upright } from './metalwork.js';
import { blade } from './leaves.js';

const {sin,cos,PI,abs}=Math;

function censer(k,q,y,h) {
  const U=upright(k,q,0,y);
  k.tube([U(0,h),U(0,3.07)],.043,k.coat(C.copper),{n:5});
  hoop(k,q,y+2.97,.199,.061,.083,C.brass,0,0,360,12);
  const bowl=[[.021,0],[.17,.25],[.144,.39],[.398,.52],[.648,.784],[.76,1.04],
    [.766,1.23],[.53,1.57],[.38,1.71],[.287,2.01],[.303,2.26],[.18,2.48],[.05,2.61]];
  k.lathe(q,y,bowl,k.coat(C.copper),{n:24,lobes:8,flute:.126});
  for(const [r,b] of [[.23,.416],[.789,1.11],[.441,1.6],[.38,2.08]]){
    k.drum(q,r,y+b,.071,C.brass,18);
  }
  for(let j=0;j<9;j++){
    const t=2*PI*j/9,x=sin(t),z=cos(t);
    const panel=(r,h,v)=>U(r*x+v*z,h,r*z-v*x);
    k.tube(path(10,u=>panel(.73+.05*sin(PI*u),.875+.473*u,.175*sin(PI*2*u))),
      .036,k.coat(C.brass),{n:4});
    k.tube([panel(.352,1.78,0),panel(.299,1.99,0)],.047,k.paint('glow',C.amber,.87),{n:5});
    if(j%3)continue;
    k.tube([panel(.84,.72,0),panel(.845,1.15,0),U(0,2.93)],.039,k.coat(C.brass),{n:5});
    stud(k,panel(.84,.694,0),.103,k.paint('glow',C.lilac,1.08));
  }
  k.lustre(q,y+1.12,2.5,C.honey,.41);
}

function membrane(k,point,c,base,rows,cols) {
  const coat=k.paint('bloom',c);
  k.sheet(path(rows,v=>path(cols,u=>point(v,2*u-1))),coat,{
    flip:true,uv:(i,j)=>[j/cols,i/rows],
    tint:v=>mix3(base,coat[1],sin(PI*v*.5)),
    tone:(v,u)=>.52+.29*v+.22*abs(u*2-1)+.052*sin(21*u+v*3),
  });
}

// A pale whorl just starting to unroll at the tips. The second stalk
// carries a smaller green bud inside split protective leaves.
function bud(k,p,y,r,phase) {
  const ripe=phase>0,c=ripe?0xffe2e2:0xe4f1b6;
  for(let j=0;j<7;j++){
    const t=phase+2*PI*j/7,U=upright(k,p,t,y,r);
    const point=(v,u)=>{
      const curl=sin(PI*v),w=.032+.16*curl**.65;
      return U(.037+.216*curl+w*(.25-.58*u*u)+(ripe?.097:.01)*v**5,
        (.57+.058*sin(j*2.76))*v-.041*v*u*u,w*u+.088*curl);
    };
    membrane(k,point,c,k.paint('bloom',C.sage)[1],12,8);
    blade(k,p,t+.24,y-r*.129,r*(ripe?.37:.31),.286*r,r*(.38+.085*sin(j)),
      k.paint('leaf',j%2?0x8da765:0xabc397),{cup:.48,curl:.36,lean:.079*r,bow:.19*r,cols:4,rows:11});
  }
}

// The unopened bells hang over the return path from hooked white stems.
function bells(k,p,y,r,phase) {
  for(let j=0;j<5;j++){
    const a=phase+2*PI*j/5,b=.53+.16*sin(2.39*j),l=r*b;
    const q=at(p,a,l),h=y+.044*r*cos(j*1.46);
    root(k,p,a,[[0,y-.94,0,.72],[1.53,y+1.43,-.25,.51],
      [l*.72,y+2.11,.41,.31],[l*.982,h+.94,.16,.21],[l,h,0,.175]],C.bark);
    leaf(k,at(p,a,1.53,-.25),a+.19,y+1.43,3.4,1.61,2.21,C.lime,C.leaf);
    for(let i=0;i<6;i++){
      const U=upright(k,q,a+i*PI/3,h,r);
      const point=(v,u)=>U(.026+.08*sin(PI*v)+.13*v**4-.025*u*u*v,
        -.49*v+.114*v**6+.051*u*u*v,.013*u+.068*u*sin(PI*v)+.085*u*v**3);
      membrane(k,point,i%2?C.chalk:C.pearl,k.paint('bloom',0xbc8d94)[1],11,4);
      if(i%2)continue;
      const tassel=path(8,t=>U(.054*t,-(.57+.064*sin(i))*t));
      k.tube(tassel,.039,k.paint('bloom',C.chalk),{n:5});
      stud(k,tassel.at(-1),.145,k.paint('glow',C.honey,.69));
    }
  }
}

// Each lip broadens into a ruffled shoulder, then turns back underneath.
// The ripples increase towards the edge. Tall inner petals cup the pollen.
function petal(k,p,y,r,a,rank,j,hero) {
  const U=upright(k,p,a,y,r),seed=2.39*j+rank*1.72;
  const spread=hero?[1.094,.957,.587][rank]:.956;
  const width=[.305,.308,.228][rank],lift=hero?[.083,.378,.702][rank]:-.241;
  const crest=[.275,.263,.102][rank],roll=.142*sin(seed),lean=.118*cos(seed);
  const point=(v,u,d=0)=>{
    const bow=sin(PI*v),lip=v**5;
    const w=.024+width*bow**.68*(.72+.56*v)+.064*lip;
    const rim=sin(9*u+seed+3*v)*(.03*v+.014*lip);
    const x=.041+spread*(v*(.946+.045*cos(seed))-.049*lip+.048*bow)
      -.081*u*u*v+.013*lip*cos(12*u+seed);
    const z=u*w+lean*v+.051*bow*sin(seed+3*v);
    const h=lift*v+crest*sin(2.62*v)-(.232+.096*sin(seed))*lip
      +(.11*rank-.102)*u*u*bow+roll*u*bow+rim+.013*sin(6*u+2*v)*bow;
    return U(x,h+d,z);
  };
  membrane(k,point,rank===2?0xfff4d6:j%2?0xfff5e2:0xf2dfff,
    k.paint('bloom',rank?0xce9572:0xad798d)[1],hero?24:15,hero?16:10);
  k.tube(path(19,v=>point(v,0,-.006)),v=>r*(.014-.012*v),
    k.paint('bloom',0xe5bf88),{n:6});
  if(rank)return;
  // Green, tapering sepals shelter the brass stitching on the underside.
  const sepal=(v,u)=>point(.414*v,(.02+.502*sin(PI*v))*u,-.166*(1-v)**1.7);
  k.sheet(path(11,v=>path(4,u=>sepal(v,2*u-1))),k.paint('leaf',0xc5be85),
    {uv:(i,j)=>[j/4,i/11],tone:v=>.47+.49*v});
  if(hero)for(const s of S) {
    k.tube(path(14,v=>point(.12+.771*v,s*(.57*sin(PI*v)+.136*v),-.005)),
      v=>.05-.03*v,k.paint('bloom',0xdfb08f),{n:5});
    for(const v of [.28,.36,.44,.52]) {
      k.tube([point(v,s*.032,-.011),point(v+.023,s*.189,-.011)],.043,k.coat(C.copper),{n:4});
    }
  }
  if(hero&&j%2===1) {
    const [x,Y,z]=point(.799,0,-.02),l=6.33+.93*sin(seed);
    censer(k,[x,z],Y-k.y-l,l);
  } else {
    const thread=path(16,t=>point(1-.061*sin(PI*t),.135*sin(2*PI*t),-.379*t));
    k.tube(thread,t=>.054-.029*t,k.paint('bloom',C.chalk),{n:5});
    stud(k,thread.at(-1),.134,k.paint('glow',C.honey,.87));
  }
}

// A fault opens at the top of the bell. The tallest splinters are
// caught in a sheet of glass where the ribs splay out from the crown.
function fracture(k,p,a,i,h) {
  const U=upright(k,p,a,14.05),rib=path(10,t=>U(1.16+2.93*t,2.36*t+.41*sin(PI*t),.37*t*t));
  k.tube(rib,t=>.127-.078*t,k.coat(C.bronze),{n:6});
  const edge=[U(1.28,0,-.47),U(1.99,.34,-.97),U(2.24,.79,-.43),U(2.97,1.07,-.71),
    U(3.01,1.68,-.29),U(3.49,1.96,-.34),U(4.06,2.34,.32)];
  k.sheet(edge.map((q,j)=>[q,rib[Math.round(10*j/6)]]),k.paint('glass',C.ice));
  k.tube(edge,.021,k.paint('metal',C.ice),{n:4});
  root(k,p,a,[[.192,10,.42,.37],[.521,12.73,-.31,.29],[1.22,h,.03,.17],
    [1.92,h+.76,.37,.142],[3.44,h+1.43,.91,.097],[4.47,h+.83,1.34,.028]],C.white);
  leaf(k,at(p,a,1.95,.37),a+.41,h+.76,2.71,1.33,1.91+.81*sin(i),C.sage,C.jade);
}

// The stock winds above a bed of fine roots inside the stone curb.
export function stockBed(k,p,r,phase) {
  k.drum(p,r*.36,1.19,.27,k.paint('soil',0x58473b),36);
  k.ring(p,r*.37,.17,1.21,.32,C.bronze,0,360,36);
  for(let j=0;j<3;j++) {
    const a=phase+j*PI*2/3;
    for(const s of S) {
      const strand=[[.135,3.68,.086,.053],[.183,2.5,.061,.049],
        [.245,1.91,s*.09,.034],[.197,1.59,s*.233,.026],[.069,1.39,s*.323,.006]];
      root(k,p,a,strand.map(([x,y,z,w])=>[x*r,y,z*r,w*r]),s<0?C.bark:C.white);
      for(let i=0;i<5;i++){
        const q=at(p,a,.21*r,.187*s*r);
        blade(k,q,a+i*2.4,1.37,1.12,.525,.75+.61*cos(.96*i+j),
          k.paint('leaf',i%2?0x537154:0x8ca169),{bow:.58,cup:.3,curl:.47});
      }
    }
  }
}

export function parasol(k,p,y,r,phase) {
  const hero=k.part.id==='umbel-court';
  k.lathe(p,y,[[.63,-1.51],[1.17,-1.23],[1.73,-.43],[2.14,.35],[2.14,.58],[.81,.36],[0,.22]],
    k.paint('leaf',0x9c9a64),{n:32,lobes:8,flute:.091});
  k.drum(p,1.517,y-.959,.236,C.brass,20,1.58);
  if(k.part.id==='petal-ridge-se')return bud(k,p,y,r,phase);
  if(k.part.id==='umbel-switchback')return bells(k,p,y,r,phase);
  for(const rank of hero?[0,1,2]:[0]) {
    const count=hero?[6,5,4][rank]:7;
    for(let j=0;j<count;j++)petal(k,p,y,r,phase+1.43+(j+.41*rank)*2*PI/count,rank,j,hero);
  }
  if(hero){
    for(let i=0;i<5;i++){
      const a=phase+2*PI*i/5,h=13.66+.81*sin(3.73*i);
      fracture(k,p,a,i,h);
    }
    for(let j=0;j<11;j++){
      const a=j*2*PI/11,U=upright(k,p,a,y,r),h=.703+.039*sin(2.4*j);
      const filament=path(12,v=>U(.038+.219*v*v,v*h,.041*sin(v*PI)));
      k.tube(filament,t=>r*(.012-.006*t),k.paint('bloom',C.cream),{n:6});
      stud(k,filament.at(-1),.027*r,k.paint('glow',C.honey,.88),10);
    }
  }
  k.lustre(p,y-.2,r*.94,C.pearl,.63);
}
