// High Water. Each flight of pools has a carved parapet on the low
// side. Cut a real gap in it at every spill and carry the stream down
// the next step. All the high work fits on the surveyed garden beds.
import { at, polar, rad } from '../../hours/kit.js';
import { pick } from '../../sea/made/bench.js';
import { C, S, layer, leaf, lily, root, sprays } from '../flora.js';
import { dome } from '../glass.js';
import { path } from './metalwork.js';
import { pad } from './blooms.js';
import { reeds } from './propagation.js';
import { spillway, waterRoot } from './cascade.js';
import { wing } from './wings.js';

const {PI,sin,cos,ceil,max,min}=Math;
const pearl=0xfff9d8, amethyst=0x9261cd;

// Sweep from the inside out so the outward-facing coping, the water
// and the stones all follow exactly the same radius.
function band(k,p,start,end,profile,colour) {
  const count=max(2,ceil((end-start)/3));
  const lines=path(count,u=>profile.map(([r,h])=>k.v(polar(p,r,start+(end-start)*u),h)));
  k.sheet(lines,k.coat(colour),{along:true});
}

function lip(k,p,r,start,end,y,outside=false) {
  const f=(a,b,profile,col)=>band(k,p,a,b,profile.map(([x,h])=>[r+x,y+h]),col);
  const n=ceil((end-start)*r*PI/450);
  const gap=.84/r;
  for(let j=0;j<n;j++){
    const q=start+(end-start)*j/n,v=start+(end-start)*(j+1)/n;
    // Small joint gaps only in the top course, with a darker footing
    // visible through them. The bronze cramps sit across these joints.
    const x=outside?.16:0;
    f(q+gap,v-gap,[[-.05+x,-.11],[-.071+x,.139],[-.03+x,.218],
      [.31+x,.218],[.36+x,.163],[.36+x,-.11]],k.paint('stone',0xd8cfb2,.86+pick(j,r)*.24));
    if(j%3===1) f(q-gap*4,q+gap*4,[[-.083+x,-.069],[-.093+x,.16],[-.051+x,.246],
      [.339+x,.246],[.383+x,.178],[.38+x,-.067]],C.bronze);
  }
}

function tier(k,p,inner,outer,start,end,y,prev,count,hue,spill,pattern,base=0) {
  const slope=outer-inner, length=end-start;
  const strip=(a,b,profile,col)=>band(k,p,a,b,profile,col);
  const face=[[inner+.017,base],[inner+.017,y-.29],[inner-.05,y-.22],
    [inner-.05,y-.109],[inner+.36,y-.076],[outer,y-.077],[outer,base]];
  strip(start,end,face,k.paint('wall',0xa09880));
  strip(start,end,[[inner+.35,y],[outer-.38,y]],k.paint('water',C.pool));
  lip(k,p,outer-.5,start,end,y,true);
  strip(start,end,[[inner-.064,y-.27],[inner-.064,y-.167]],C.bronze);
  const breaks=spill?(base<0&&inner>48?[.115,.885]:[.21,.78]):[];
  const width=base<0?min(4.68,rad(length)*inner*.19):2.12;
  const gap=width*.5*180/PI/inner;
  let from=start;
  for(const u of breaks) {
    const a=start+length*u;
    lip(k,p,inner,from,a-gap,y);
    from=a+gap;
    strip(a-gap,a+gap,[[inner-.116,y-.13],[inner-.107,y+.012],[inner+.391,y+.015]],k.paint('water',C.pool));
    for(const s of S)k.box(polar(p,inner+.16,a+gap*s),.16,.69,y-.23,.53,C.copper,rad(a+s*gap));
    spillway(k,polar(p,inner-.109,a),rad(a),y,prev,width-.15,min(2.05,.64+.37*(y-prev)));
  }
  lip(k,p,inner,from,end,y);
  for(const t of [start,end]) {
    const a=rad(t);
    k.box(polar(p,(outer+inner)/2,t),.34,slope+.16,base,y-base+.1,C.stone,a);
    k.box(polar(p,(outer+inner)/2,t),.397,slope+.19,y+.095,.16,C.lime,a);
    k.box(polar(p,inner+.21,t),.63,.73,base,y-base+.34,C.lime,a);
    k.box(polar(p,inner+.21,t),.72,.82,y+.34,.119,C.bronze,a);
  }
  const r=(inner+outer)*.5;
  for(let j=0;j<count;j++){
    const u=(j+.5+.13*sin(r+j))/count,t=start+u*length,z=pick(r,t);
    const q=polar(p,r+.38*(z-.5),t);
    const size=(.52+.43*z)*slope*.36;
    const room=min(rad(length)*r*min(u,1-u),slope*.5-.39);
    for(let d=0;d<7;d++){
      const radius=min(room*.51,.68,size*(.31+.39*pick(t,d)));
      const P=at(q,rad(t)+2.4*d,min(room-radius,.21*d));
      pad(k,P,radius,y,t+d,null,false);
    }
    if(spill&&breaks.some(t=>Math.abs(u-t)*rad(length)*inner<1.46))continue;
    // Keep a low, dark strip behind the pale and violet silhouettes.
    // Tall reed clumps only grow beyond the shoulders of the graft.
    if(base<0&&Math.abs(t+90)<17)continue;
    if(j%3===1||base<0) {
      if(base===0&&slope>3.65)reeds(k,p,outer,t,y,slope);
      for(let i=0;i<5;i++)leaf(k,q,rad(t)+i*2.4,y,.54+z*.34,.35,1.12+.57*sin(i),C.sage,C.jade);
      if(base<0&&j%3!==1)for(let i=0;i<9;i++)leaf(k,q,rad(t)+i*2.4,y,
        1.44+z*.54,1.22,1.4+2*z+sin(i),C.leaf,C.jade);
    } else {
      lily(k,q,y+.047,size,hue,6,j);
    }
  }
  if(pattern) {
    // The tall flowering stalks are grown as individuals among pads.
    // Deep purple spathes at the east, ivory trumpets at the west.
    for(const [i,u] of [.085,.49,.904].entries()) {
      const t=start+u*length,q=polar(p,r,t),a=rad(t);
      const white=pattern==='pale',H=white?2.9+i%2:4.92+i%2*1.38;
      const stem=path(12,f=>k.v(at(q,a,.66*sin(f*5),.38*sin(f*PI)),y+f*H));
      k.tube(stem,f=>.21-.14*f,k.paint('bark',white?0xbfcba2:0x654969),{n:7});
      for(let j=0;j<9;j++){
        const [x,h,z]=stem[j];
        leaf(k,[x,z],a+j*2.4,h-k.y,1.28+.47*sin(j),.91,.67+.17*j,
          white?C.sage:0x704889,white?C.jade:0x40224e);
      }
      lily(k,at(q,a,.66*sin(5)),y+H,1.67,white?pearl:amethyst,9,a);
    }
  }
}

export function bed(k,p,r,start,end,w,h,hue) {
  const {id}=k.part;
  const pale=id==='pale-bed-w',violet=id==='violet-bed-e',court=id==='twin-basin-court';
  const confluence=id==='graft-pool-hub',entry=id==='basin-entry-n';
  const tall=pale&&r>20||court&&r>26;
  const high=tall?4.1:pale||court?1.32:violet?3.23:confluence?2.36:entry?2.71:h;
  const inner=r-w,n=ceil(rad(end-start)*r/3.61);
  const split=violet||confluence||entry;
  const c=pale?pearl:violet?amethyst:hue;
  const low=split?1.031:tall?1.32:0;
  if(split)tier(k,p,inner,inner+w*.49,start,end,low,0,n,c,false);
  tier(k,p,split?inner+w*.5:inner,r,start,end,high,low,n,c,tall||split,
    pale&&tall?'pale':violet?'violet':undefined);
  // The root of the mother stock breaches the water at the head of
  // each flight. Smaller forks spread through the cascade below.
  if(tall||split){
    const u=pale?.662:violet?.37:.59,t=start+(end-start)*u;
    const q=polar(p,r-.62,t),d=tall?w+(pale?3.44:2.56):w-1.26;
    const points=[[0,high-.25,0,.79],[.43,high+.63,.79,.72],[-.51,high+.97,d*.34,.61],
      [-.73,high+.48,d*.48,.54],[.22,low+.72,d*.64,.38],[1.26,low+.38,d*.84,.23],
      [1.58,low-.05,d,.092]];
    root(k,q,rad(t),points,C.white);
    for(const s of S)root(k,q,rad(t),[[-.49,high+.86,d*.33,.34],[s*1.25,high+.32,d*.42,.24],
      [2.16*s,high+.1,d*.32,.21],[2.53*s,high-.12,d*.23,.073]],C.bark);
  }
}

// Shallow inset raceways among the paving. The walk remains level, with
// a narrow brass nosing and pale dry crossings at the radial paths.
const bays=(r,start,end)=>ceil(rad(end-start)*r/2.59);

function channel(k,p,r,w,start,end,colour=C.pool) {
  const R=r+w;
  band(k,p,start,end,[[r,.038],[R,.038]],k.paint('water',colour));
  const n=bays(r,start,end);
  for(const d of [r,R]) {
    const gap=1.09/d;
    for(let j=0;j<n;j++) {
      const t=start+(end-start)*j/n,u=start+(end-start)*(j+1)/n;
      band(k,p,t+gap,u-gap,[[d-.28,.012],[d-.21,.106],[d+.21,.106],[d+.28,.012]],
        k.paint('stone',C.lime,.81+.24*pick(j,d)));
    }
    band(k,p,start,end,[[d-.045,.109],[d+.045,.109]],C.bronze);
  }
  for(const t of [start,end])k.bar(polar(p,r-.26,t),polar(p,R+.26,t),.54,.02,.1,C.lime);
}

export function rill(k,p,r,w,start,end,c,flow=0) {
  channel(k,p,r,w,start,end);
  plantRill(k,p,r,w,start,end,c,flow);
}

function plantRill(k,p,r,w,start,end,c,flow=0) {
  const n=bays(r,start,end);
  for(let i=0;i<n;i++) {
    const t=start+(end-start)*(i+.5)/n,a=rad(t);
    const u=pick(r,i,flow),dark=c===amethyst;
    const q=polar(p,r+w*(.31+.38*u),t);
    if((i+flow)%9===0&&n>3){
      for(const u of [-.7,-.33,0,.33,.7])k.box(at(p,a,u,-r-w/2),.142,w+.46,.055,.069,C.copper,a);
    }else if((i+flow)%5!==3){
      // A large pad at the heart of each group, younger growth along
      // the offsets. Keep even the petals below the top of a boot.
      for(let j=0;j<9;j++) {
        const b=2.4*j+u*PI,f=sin(b)*min(w*.16,.98);
        const pt=at(q,a,cos(b)*.94*j/8,f*j/8);
        pad(k,pt,(.42+.31*pick(j,t))*(1-j*.092)*min(1,w*.29),.038,t+j,null,false);
      }
      if(u>.31||dark)lily(k,q,.059,.329+.16*u,c,6,a);
      if(w>4&&u>.46) {
        const v=at(q,a,.47,w*.29);
        pad(k,v,.46,.038,t,null,false);
        lily(k,v,.064,.304,c,5,a);
      }
    }
  }
}

function collectingPool(k,p,start,end) {
  // Both feet stand in the same sweep of water. Keep the middle clear
  // for the two overflows and a grated crossing between their plinths.
  const r=19.25,w=6.59,deep=0x193343;
  channel(k,p,r,w,start,end,deep);
  for(const [a,b] of [[start,-117],[-63,end]])plantRill(k,p,r,w,a,b,pearl);
  for(const z of [-.72,-.36,0,.36,.72])
    k.box(at(p,0,-r-w/2,z),w+.39,.145,.086,.059,C.copper);
  for(const d of [.32,w/2,w-.32])k.box(at(p,0,-r-d),.14,1.72,.072,.097,C.bronze);
  for(const s of S) {
    const q=at(p,0,-24,5.06*s);
    k.box(at(q,0,3.99),.78,1.63,2.32,.147,C.copper);
    k.box(at(q,0,4.06),.64,1.28,2.46,.079,k.paint('water',deep));
    for(const d of S) {
      k.box(at(q,0,3.98,.716*d),.92,.16,2.34,.31,C.bronze);
      k.box(at(q,0,4.08,.715*d),.79,.174,2.62,.06,C.brass);
    }
    // Land the outer ripples inside the coping, clear of the roundel.
    spillway(k,at(q,0,4.36),-PI/2,2.52,.038,1.24,.316);
    for(const [x,z,size] of [[19.64,3.18,.31],[19.4,2.6,.19],[19.56,3.78,.15],
      [18.54,8.34,.45],[18.73,7.57,.28],[19.15,8.62,.23],[18.04,8.85,.18]])
      pad(k,at(p,0,-x,s*z),size,.038,x*s,null,false);
  }
}

function confluence(k,p) {
  // One rooted bridge. A bundle from each bed twists into the other
  // directly over the roundel, sixteen metres clear of the walking floor.
  for(const s of S){
    const limb=[[18,2.13,1.28,1.03],[17.86,5.29,.64,1.23],[16.64,9.8,1.43,1.11],
      [14.06,13.42,.26,1.02],[10.2,14.71,-.34,1.26],[5.64,16.56,.49,.81],
      [-.21,16.72,.19,.57],[-4.37,15.91,.41,.16]];
    for(let i=0;i<3;i++) {
      root(k,p,0,limb.map(([x,y,z,r],j)=>{
        const a=i*PI*2/3+j*1.8;
        return [s*(x+.48*r*sin(a)),y+.34*r*sin(a),z+.83*r*cos(a),r*(i?.72:1.03)];
      }),[C.white,C.bark,C.shadow][i]);
    }
    root(k,p,0,[[17.91*s,5.21,.78,.63],[18.43*s,4.26,2.11,.59],[17.42*s,3.41,4.93,.44],
      [17.03*s,2.42,6.61,.31],[16.27*s,1.02,6.84,.08]],C.white);
    for(let i=0;i<4;i++){
      const [x,y,z]=limb[2+i];
      sprays(k,at(p,0,s*x,z),y,3.08+sin(i+s),.29*i,s>0?C.lilac:pearl);
    }
  }
  for(const u of [-.91,0,.91]) {
    const points=path(21,t=>k.v(at(p,0,u,1.21*cos(2*PI*t)+.17),16.78+1.28*sin(2*PI*t)));
    k.tube(points,.171,k.coat(u?C.bronze:C.brass),{n:7,cap:false});
  }
}

function headwater(k,p) {
  // Behind the graft, three wide flights descend from the high
  // conservatory. The lower two feed the galleries on either side.
  const q=polar(p,66,-90);
  k.drum(q,14.36,-7,15.61,C.stone,32);
  k.drum(q,14.96,8.42,.48,C.lime,32);
  k.drum(q,15.1,8.77,.16,C.bronze,32);
  dome(k,q,13.31,14.82,14,C.ice,{y:8.89,w:1.78,tall:.91});
  tier(k,p,40.35,43.61,-124,-13,1.86,-.34,23,pearl,true,null,-7);
  tier(k,p,43.77,48.21,-124,-45,5.16,1.86,15,pearl,true,null,-7);
  tier(k,p,48.36,53.04,-104,-76,8.49,5.16,7,pearl,true,null,-7);
  wing(k,p,49.66,-124,-106,5.34,17.27,11.8,2,C.ice,[1]);
  wing(k,p,49.66,-74,-45,5.34,17.27,11.8,3,C.ice,[1,3]);
  wing(k,p,45.14,-45,-13,2.02,11.51,9.4,3,C.ice,[2]);
  for(const s of S) {
    const t=-90+19.7*s;
    waterRoot(k,polar(p,48.12,t),rad(t),5.59,1.38,8.13,.84);
  }
}

export function waterCourt(k,p) {
  // The ends leave open sky at the two bridge mouths.
  layer(k,'surrounds',()=>headwater(k,p));
  wing(k,p,43.37,28,64,1.23,12.2,9,3,C.lilac,[2]);
  wing(k,p,43.37,152,199,1.23,12.2,9,4,C.ice,[1]);
  // The fight ends at 18 m. A full metre of dry coping separates it
  // from the nearest pad. Cut the wet bands back at the approaches.
  for(const [lo,hi] of [[-124,-25],[30,68],[153,196]]) {
    const c=lo>0?C.lilac:pearl;
    if(lo<0)collectingPool(k,p,lo,hi);
    else rill(k,p,19.55,5.46,lo,hi,c);
    rill(k,p,29.44,5.91,lo,hi,c,3);
  }
}

export function waterRooms(k,p) {
  switch(k.part.id) {
    case 'basin-entry-n':
      wing(k,p,29.21,132,233,.69,11.31,8.3,6,C.ice,[1,4]);
      for(const s of S)rill(k,p,8.63,2.64,s*90-55,s*90+55,s<0?pearl:amethyst);
      break;
    case 'pale-bed-w':
      wing(k,p,42.4,209,277,.57,14.51,10.4,6,C.ice,[1,3]);
      rill(k,p,12.47,5.46,-34,26,pearl);
      rill(k,p,19.02,4.54,-34,20,pearl,3);
      rill(k,p,12.53,5.1,69,91,pearl);
      break;
    case 'violet-bed-e':
      wing(k,p,39.89,-28,78,1.01,13.82,10.3,8,C.lilac,[1,5,7]);
      rill(k,p,13.46,3.34,-46,70,amethyst);
      rill(k,p,13.46,3.14,95,136,amethyst);
      break;
    case 'graft-pool-hub':
      wing(k,p,46.28,8,58,.81,12.23,9,4,C.ice,[1]);
      wing(k,p,46.28,237,319,.81,12.23,9,7,C.lilac,[1,5]);
      for(const s of S)rill(k,p,12.92,2.41,s*90-47,s*90+47,s>0?amethyst:pearl);
      rill(k,p,17.51,5.8,4,51,pearl,3);
      rill(k,p,17.51,5.8,-59,-37,amethyst,2);
      confluence(k,p);
      break;
  }
}
