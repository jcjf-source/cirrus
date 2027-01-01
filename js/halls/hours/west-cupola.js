// Hourglasses take the thrust of an elliptical vault. Meridian ribs,
// coffered vault and exposed cramp irons share its exact section.
import { H, at, polar, rad, rod, turn, hoop, motion, wheel, armillary, glass, gear } from './kit.js';
import { sides, plinth, seal } from './west-arcades.js';
import { chain, pendant, outcrop } from './metalwork.js';

export const spring=16.48, radius=30.84;
const rise=17.41;
const height=t=>spring+rise*Math.cos(rad(t));
const site=(o,deg,t)=>polar(o,radius*Math.sin(rad(t)),deg);

// The four stays are laid out on a square inside the circular plates.
// The little arch between two stays meets the cap just above the bulb.
function canopy(k,q,t) {
  const corner=2.72*.864/Math.SQRT2;
  const pin=at(q,t,corner,corner);
  turn(k,pin,1.66,[[1.293,.257,H.brass],[1.681,.211,H.bronze],[2.157,.162,H.brass],
    [6.411,.164,H.bronze],[6.707,.237,H.brass],[6.815,.184,H.bronze],
    [7.08,.268,H.brass],[7.346,.184,H.bronze],[7.473,.237,H.brass],
    [7.749,.164,H.bronze],[11.071,.167,H.brass],[11.325,.275,H.bronze],[12.92,.264]],9);
  const edge=i=>{
    const a=rad(i*18-90),u=Math.sin(a),h=Math.cos(a);
    return [[1.468,.119],[1.582,.125],[corner,.079],[corner,-.105],[1.468,-.105]]
      .map(([r,d],j)=>{
        const [x,z]=at(q,t,r*u,corner+d);
        return [x,k.y+(j===2||j===3?14.695:13.036+r*h),z];
      });
  };
  let last=edge(0);
  for(let i=1;i<=10;i++){
    const next=edge(i);
    for(const [j,c] of [[0,H.brass],[1,H.bronze],[3,H.bronze],[4,H.brass]]){
      const n=(j+1)%5;
      k.batch.face([next[j],next[n],last[n],last[j]],c,1,'band');
    }
    last=next;
  }
}

function drumPanel(k,q,t) {
  const a=t-Math.PI/2,o=at(q,t,2.294);
  k.section(o,a,[[-.56,.681],[.56,.681],[.56,1.247],[-.56,1.247]],.129,H.bronze);
  k.section(o,a,[[-.492,.962],[0,.711],[.492,.962],[0,1.219]],.147,H.brass);
  k.section(o,a,[[-.193,.962],[-.127,.82],[.123,.82],[.194,.962],[.123,1.106],[-.124,1.106]],.179,H.bronze);
}

// Tall hourglasses seat directly in the stone buttresses at the rim.
// Nothing at player height projects beyond the three metre socket.
export function standard(k,q,a,fill,broken){
  k.drum(q,3,0,.137,H.base,16);
  k.stop(Array.from({length:16},(_,j)=>polar(q,3,j*22.5)));
  plinth(k,q,2.71,1.53,12,.137,a);
  glass(k,q,1.66,14.16,2.72,fill,a);
  for(let j=0;j<4;j++)canopy(k,q,a+j*Math.PI/2);
  k.drum(q,2.79,15.82,.54,H.bronze,24,2.96);
  k.drum(q,3.02,16.36,.24,H.brass,24);
  k.drum(q,2.62,16.6,.51,H.dark,24,1.91);
  k.drum(q,1.94,17.11,.18,H.brass,24);
  for(let i=0;i<12;i++){
    const t=a+rad(i*30);
    k.box(at(q,t,2.906),.167,.28,15.86,.4,H.gold,t);
    k.box(at(q,t,2.383),.409,.19,.652,.616,H.brass,t);
    drumPanel(k,q,t+rad(15));
  }
  if(broken){
    for(const s of sides)
      k.box(at(q,a,s*.94),.43,.43,17.25,s<0?1.34:.67,H.stone,a);
    wheel(k,q,17.78,1.86,a,16,H.bronze);
    return;
  }
  k.drum(q,1.62,17.29,.58,H.stone,12,.98);
}

// The diagonal webs end at a cast shoe. Each pair of wheels has an
// axle passing straight through that rib, normal to its vertical plane.
export function rib(k,p,deg,stop,works) {
  const a=rad(deg),pt=t=>site(p,deg,t);
  for(let t=90;t>stop;t-=6){
    const v=Math.max(stop,t-6);
    rod(k,pt(t),pt(v),height(t),height(v),1.42,H.pale,1.74);
    rod(k,pt(t),pt(v),height(t)-.56,height(v)-.56,.39,H.bronze,1.81);
    for(const s of sides)rod(k,at(pt(t),a,s*.89),at(pt(v),a,s*.89),
      height(t),height(v),.34,H.brass,.17);
    if((90-t)%18===0){
      // Fit each clamp to the chord between two adjacent courses.
      const l=Math.min(t+1.04,90),r=t-1.04;
      rod(k,pt(l),pt(r),height(l),height(r),1.757,H.bronze,2.123);
      rod(k,pt(t),pt(r),height(t),height(r),1.824,H.brass,2.211);
    }
  }
  const q=pt(stop);
  k.box(q,2.11,1.39,height(stop)-.79,1.64,H.brass,a);
  if(stop>14){
    for(const s of sides){
      const end=stop-(s>0?4:7),eye=at(pt(end),a,s*.55);
      rod(k,at(q,a,s*.55),eye,height(stop),height(end),.28,H.iron);
      if(s<0)chain(k,eye,height(end)-.076,height(end)-2.518,a,.252);
    }
    const slope=rise*Math.tan(rad(stop))/radius;
    for(const [i,l] of [1.22,.75,1.651].entries()){
      const p=at(q,a,.572*(i-1));
      const tip=(u,h)=>[u,height(stop)+u*slope+h];
      k.section(p,a+Math.PI/2,[tip(-.17,-.663),tip(l*.52,-.524),tip(l,-.246),
        tip(l*.63,.366),tip(-.173,.683)],.567,i===1?H.stone:H.pale);
    }
  }
  if(!works)return;
  for(const [t,r,n] of [[69,3.29,20],[46,4.16,26],[26,2.99,18]]){
    if(t<=stop+6)continue;
    const q=pt(t),y=height(t),d=s=>at(q,a,s*1.53);
    rod(k,d(-1),d(1),y,y,.73,H.iron);
    motion(k,q,y,a+Math.PI/2,'spin',(t===46?-3.6:3.6)/n,()=>{
      for(const s of sides)wheel(k,d(s),y,r,a+Math.PI/2,n,H.bronze);
    });
  }
}

// Offsets through the vault follow its normal. At the spring this
// gives the masonry its full radial thickness instead of a knife edge.
function stonePoint(k,p,deg,t,d) {
  const sn=Math.sin(rad(t)),cs=Math.cos(rad(t));
  const h=d/Math.hypot(rise*sn,radius*cs);
  const [x,z]=polar(p,(radius+h*rise)*sn,deg);
  return [x,k.y+height(t)+h*radius*cs,z];
}

// In the intrados the slab steps back behind two stone mouldings.
// Form the entire underside in one piece so no flat face covers the
// rebate. The ovolo on the outer face stands proud of the tiling.
function coffer(k,pt,seed){
  const loop=(w,d)=>[pt(w,w,d),pt(w,1-w,d),pt(1-w,1-w,d),pt(1-w,w,d)];
  const outer=loop(0,1.08),inner=loop(0,-.28);
  const shade=.98+.045*Math.cos(seed);
  const join=(rim,next,col,light=1)=>{
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      k.batch.face([rim[i],rim[j],next[j],next[i]],col,light*shade,'band');
    }
  };
  join(inner,outer,H.stone);
  let prev=inner;
  for(const [w,d,c] of [[.054,-.53,H.marble],[.102,-.53,H.white],
      [.136,-.42,H.pale],[.153,-.42,H.stone],[.186,-.22,H.pale],
      [.209,-.18,H.base]]){
    const next=loop(w,d);
    join(prev,next,c);
    prev=next;
  }
  k.batch.face(prev,H.marble,shade*.86);
  const top=loop(.035,1.17);
  join(top,outer,H.marble);
  k.batch.face(top.reverse(),H.pale,shade);
}

// Broken voussoirs still bed onto the full stone beneath. Split the
// exposed face into irregular wedges and leave the ends of the ties.
function fracture(k,pt,seed) {
  const edge=[0,.254,.63,1];
  const line=edge.map((x,i)=>.12+.28*Math.sin(seed+i*5.18)+.1*Math.sin(seed+i));
  for(let j=1;j<edge.length;j++){
    const band=d=>{
      const a=edge[j-1],b=edge[j];
      const corner=i=>line[i]+.096*d*Math.sin(seed+.713*i);
      return [pt(a,corner(j-1),d),pt(a,1,d),pt(b,1,d),pt(b,corner(j),d)];
    };
    k.shell(band(-.32),band(1.04),j===2?H.pale:H.marble);
  }
  if(Math.sin(seed)<.05)return;
  const tie=(u,v)=>{const [x,y,z]=pt(u,v,.381);return [[x,z],y-k.y];};
  const [a,h]=tie(.306,1.124),[b,y]=tie(.316,-.538),[c,z]=tie(.355,-.772);
  rod(k,a,b,h,y,.131,H.iron);
  rod(k,b,c,y,z,.126,H.bronze);
}

// Lay the courses up from the two surviving spring arches. Each column
// ends at its own break. The gaps beside a moving rib clear the outside
// face of the wheels even where the meridians converge at the oculus.
export function coffers(k,p,l,r,ends,leftWorks=false,rightWorks=false,remnants=[]){
  const levels=[90,78,67,57,48,39,30,22,14];
  const point=(i,t,d)=>{
    const edge=width=>Math.asin(width/((radius-.56)*Math.sin(rad(t))))*180/Math.PI;
    const a=l+edge(leftWorks?2.18:.68),b=r-edge(rightWorks?2.18:.68);
    return stonePoint(k,p,a+(b-a)*i/ends.length,t,d);
  };
  for(const [i,n] of ends.entries()){
    const seed=l+7.9*i;
    const last=levels.length-1,top=last-(remnants[i]??0);
    for(let j=0;j<last;j++){
      if(j>=n&&j<top)continue;
      const lo=levels[j],hi=levels[j+1];
      const pt=(u,v,d)=>point(i+u,hi+v*(lo-hi),d);
      coffer(k,pt,seed+j*11);
      if(k.fit){
        const [x,y,z]=pt(.5,0,.34),[X,Y,Z]=pt(.5,1,.34);
        const [a,,b]=pt(0,.5,.34),[c,,d]=pt(1,.5,.34);
        k.record([(x+X)/2,(z+Z)/2],Math.hypot(X-x,Y-y,Z-z),Math.hypot(c-a,d-b),
          (y+Y)/2-k.y-.79,1.58,Math.atan2(Z-z,X-x),H.marble,'coffer',
          Math.atan2(Y-y,Math.hypot(X-x,Z-z)));
      }
    }
    // The crown carries the other side of the western breach.
    if(top<last)fracture(k,(u,v,d)=>point(i+1-u,levels[top]+5.84*(1-v),d),seed+.95);
    if(n===levels.length-1)continue;
    const t=levels[n],size=4.55+1.83*Math.cos(seed*4.16);
    fracture(k,(u,v,d)=>point(i+u,t-size*(1-v),d),seed);
  }
}

// A dentilled cornice frames the sky between the hourglasses. The
// stone facings stop on the same capitals as the broken metal ring.
export function cornice(k,p,l,r){
  const n=Math.ceil((r-l)/4);
  for(const [R,w,h,d,c] of [[32.11,2.46,.34,.92,H.marble],[32.26,2.79,1.22,.27,H.pale],
      [32.38,3.08,1.46,.36,H.white],[32.19,2.67,1.81,.14,H.brass]]){
    k.ring(p,R,w,spring+h,d,c,l,r,n);
  }
  if(k.fit)for(let j=0;j<n;j++){
    const t=l+(j+.5)*(r-l)/n;
    k.record(polar(p,radius,t),2*radius*Math.sin(rad((r-l)/(2*n))),2.94,
      spring+.34,1.61,rad(t),H.marble,'cornice');
  }
  for(let j=0;j<n*2;j++){
    const t=l+(j+.5)*(r-l)/(n*2);
    k.box(polar(p,29.64,t),.458,.427,spring+.906,.386,H.white,rad(t));
  }
}

// Fragments of the old stone oculus around the brass orrery. Through
// the break, its complete inner race still carries the turning globe.
function oculus(k,p,y){
  for(const [l,r] of [[-139,3],[33,111]]){
    const n=Math.ceil((r-l)/8);
    k.ring(p,9.28,2.16,y+.97,.41,H.marble,l,r,n);
    k.ring(p,8.94,1.59,y+1.37,.76,H.pale,l,r,n);
    k.ring(p,9.14,1.99,y+2.12,.19,H.white,l,r,n);
    // Mortises and torn returns of the parapet above the working race.
    // Leave a larger breach facing the ruined pair of southern shoes.
    const start=l+7,end=r-11;
    k.ring(p,8.99,1.653,y+2.29,.67,H.marble,start,end,n);
    k.ring(p,9.15,1.952,y+2.95,.16,H.pale,start,end,n);
    for(const s of sides){
      const a=s>0?end:start;
      fracture(k,(u,v,d)=>{
        const [x,z]=polar(p,7.453+1.459*(s>0?u:1-u),a+s*(1-v)*8.78);
        return [x,k.y+y+2.499+.586*d,z];
      },a+7.14);
    }
    if(k.fit)for(let i=0;i<n;i++){
      const t=l+(i+.5)*(r-l)/n;
      k.record(polar(p,8.2,t),16.4*Math.sin(rad((r-l)/(2*n))),1.88,
        y+.97,2.14,rad(t),H.marble,'oculus');
    }
    for(const s of sides){
      const t=s<0?l:r;
      fracture(k,(u,v,d)=>{
        const [x,z]=polar(p,7.39+1.56*(s>0?u:1-u),t+s*(1-v)*7.81);
        return [x,k.y+y+1.362+.694*d,z];
      },t);
    }
  }
}

export function orrery(k,p){
  const y=spring+16.41;
  oculus(k,p,y);
  for(const [r,w,d,h,col] of [[8.37,1.69,0,.8,H.bronze],[8.64,1.76,.79,.24,H.brass],
    [7.26,.42,-.19,.19,H.brass]])k.ring(p,r,w,y+d,h,col,0,360,56);
  for(let i=0;i<36;i++){
    const q=polar(p,7.42,i*10);
    k.bar(q,polar(p,7.42,i*10+10),.46,y-.25,.37,H.brass);
    if(i%6===0)rod(k,q,p,y+.26,y-.45,.23,H.brass);
  }
  k.drum(p,1.31,y-1.13,.81,H.bronze,16);
  k.drum(p,.67,y-1.76,.69,H.gold,16);
  const centre=y-7.03;
  motion(k,p,centre,0,'turn',.21,()=>{
    armillary(k,p,centre,6.07,.61,H.gold);
    hoop(k,p,centre,5.661,.571,.338,H.bronze,0,0,360,48,Math.PI/2);
    hoop(k,p,centre,5.192,.126,.381,H.brass,0,0,360,48,Math.PI/2);
    for(let i=0;i<60;i++){
      const t=i*6,major=i%5===0;
      k.box(polar(p,5.429,t),major?.146:.053,major?.412:.197,centre-.193,.386,
        major?H.gold:H.brass,rad(t));
    }
  });
  k.drum(p,.61,y-.41,2.23,H.iron,12);
  motion(k,p,y+1.12,0,'turn',-.096,()=>gear(k,p,y+1.12,6.47,42,H.bronze));
}

// Flakes of the broken fascia lie at the foot of its surviving bays.
// Keep them on the outer curb, well below the lip of the balustrade.
function chips(k,p,t){
  for(let i=0;i<16;i++){
    const a=rad(t+4.26*Math.sin(i*4.74+t)),r=31.38-.79*Math.cos(i*3.02+t);
    const size=(i%4?.202:.491)*(.94+.29*Math.cos(i+t));
    const q=at(p,a,0,-r),dir=a+.82*Math.sin(t*.71+i);
    const shape=[[-1,-.34],[-.61,-.73],[.38,-.62],[1,.18],[.541,.585],[-.684,.596]];
    const rim=(s,b)=>shape.map(([x,z],j)=>{
      const [X,Z]=at(q,dir,x*s*size,z*s*size);
      return [X,k.y+b+.069*size*Math.cos(j+i),Z];
    });
    k.shell(rim(1,-.042),rim(.66,size*.465),i%3?H.pale:H.marble);
  }
}

// Quiet stone engraving inside the fight. The deeper tiles, dark
// bronze and the spill all lie outside the forty metre diameter.
export function hours(k,p) {
  const band=(r,w,col,y)=>{
    const pt=(j,R)=>{
      const [x,z]=polar(p,R,j*3.75);
      return [x,k.y+y+.005,z];
    };
    for(let i=0;i<96;i++)
      k.batch.face([pt(i,r),pt(i,r-w),pt(i+1,r-w),pt(i+1,r)],col,1,'band');
  };
  for(const r of [3.82,5.31,9.11,10.51,14.09])band(r,.15,H.seam,.025);
  for(let j=0;j<12;j++){
    const t=j*30;
    const l=polar(p,4.06,t-12),r=polar(p,4.06,t+12),tip=polar(p,8.88,t);
    k.slab([l,tip,r],.024,.005,0xcac4b5);
    k.bar(polar(p,10.61,t),polar(p,14.11,t),.117,.028,.004,H.seam);
    k.ring(p,27.57,6.74,.018,.004,j%2?H.marble:0xd6d0c2,t-14.79,t+14.79,10);
    k.bar(polar(p,20.42,t+15),polar(p,27.54,t+15),.31,.024,.006,H.bronze);
    if(j)seal(k,polar(p,24.14,t),2.51,18);
  }
  for(const [r,w,y,col] of [[20.88,.78,.024,H.bronze],[20.41,.11,.031,H.brass],
    [27.94,.44,.025,H.bronze],[28.19,.12,.025,H.brass]])band(r,w,col,y);
  // Inlaid diagonal lattice around the outside only. Nothing crosses
  // the twenty metre radius reserved for the Borrower's delayed strike.
  band(20.781,.564,H.dark,.033);
  for(let j=0;j<120;j++){
    for(const s of sides){
      const pt=(offset,r)=>{
        const [x,z]=polar(p,r,j*3+offset);
        return [x,k.y+.043,z];
      };
      k.batch.face([pt(-.09,20.221),pt(.081,20.221),
        pt(1.51*s+.081,20.777),pt(1.51*s-.09,20.777)],H.brass,1,'smooth');
    }
  }
  for(const t of [-89,-57,-34,89])chips(k,p,t);
  outcrop(k,p,k.part.outline,-2.31,25.43);
  for(const d of [-121,-74,20,92]){
    const p2=polar(p,33.2,d),q=polar(p,37,d);
    k.box(p2,2.13,2.75,-5.66,5.66,H.stone,rad(d));
    k.bar(p2,q,1.93,-1.7,.62,H.bronze);
    rod(k,p2,q,-5.23,-1.45,.7,H.stone,1.23);
    pendant(k,q,-1.52,10.41,1.56,rad(d));
  }
}
