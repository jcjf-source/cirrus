import {C,E,S,sides,at,angle,polar,len,lerp,solid,motion,hoop,orb,
  rod,lit,chain,point,plinth,column,spear,cauldron,aureole} from './sun.js';
import {shot,gate,threshold,exit,jambs,stars,crack,passages,rock,great,ruin} from './ways.js';

function platters(k,p,a=0) {
  plinth(k,p,6.48,2.86,.68,a,0,C.rock);
  for(const [x,v,r] of [[-2,.1,.86],[.9,-.33,.83],[2.4,.48,.53],[-.61,.47,.44]]) {
    const u=at(p,a,x,v);
    k.drum(u,.7*r,.68,.172,C.ash,16,r);
    k.drum(u,r,.852,.14,C.pale,16);
    k.drum(u,.79*r,.992,.038,C.brass,16);
  }
}
function feastBowl(k,p,a=0) {
  plinth(k,p,4.21,4.21,.91,a,0,C.iron);
  k.drum(p,1.15,.91,.48,C.brass,12,1.81);
  k.drum(p,1.81,1.39,1.37,C.bronze,12,1.66);
  k.drum(p,1.77,2.76,.29,C.gold,12);
  for(const s of sides)hoop(k,at(p,a,1.87*s),2.21,.61,.22,.24,C.iron,a,0,360,16);
  lit(k,()=>{
    k.drum(p,1.53,3.05,.12,C.flame,12);
    for(let i=1;i<8;i++)orb(k,polar(p,1.01,i*360/7),3.18,.46,a,C.fire);
    orb(k,p,3.21,.72,a,C.light);
  });
}
function miniSun(k,p,a) {
  // Tiered stone base and stair are wholly outside the sprint circle.
  // A cut through the lower seat holds the ring against side thrust.
  k.footing(p,11.62,11.62,16,a);
  solid(k,p,10.42,10.42,a);
  for(let i=0;i<9;i++){
    const q=at(p,a,0,-i*.34);
    k.box(q,10.42,10.42-i*.68,i*.43,.43,i%3?C.pale:C.cream,a);
    k.box(at(q,a,0,5.21-i*.34),10.43,.154,i*.43+.29,.14,C.brass,a);
  }
  const stand=at(p,a,0,-1.79);
  plinth(k,stand,9.34,4.41,1.64,a,3.87,C.ash);
  const y=10.73;
  aureole(k,stand,y,5.48,a,0,1.32);
  for(const s of sides) {
    const pin=at(stand,a,s*4.83);
    rod(k,at(stand,a,4*s),pin,5.51,9.28,.58,C.bronze,.86);
    hoop(k,pin,9.28,.76,.32,1.73,C.brass,a,0,360,16);
  }
  // A second broken race moves inside the fixed cradle. The molten
  // core and the first set of rays remain steady to read at a distance.
  const rear=at(stand,a,0,-.59);
  rod(k,rear,rear,5.41,y,.29,C.bronze);
  hoop(k,rear,y,4.03,.38,.34,C.bronze,a,0,360,48);
  motion(k,stand,y,a,'spin',.29,()=>{
    for(let i=0;i<3;i++) {
      const t=120*i;
      hoop(k,stand,y,3.92,.31,.79,C.gold,a,t+8,t+112,12);
      for(let j=0;j<3;j++)point(k,stand,y,a,t+20+40*j,2.56,3.76,.56,.63,C.brass);
    }
  });
  lit(k,()=>{
    orb(k,stand,y,2.51,a,C.fire);
    orb(k,at(stand,a,0,1.18),y,1.98,a,C.light);
  });
}

function hearth(k) {
  const p=[-100,-108],b=[-84,-132],a=angle(p,b)+E;
  miniSun(k,b,a);
  for(const t of [3,69,98,163,224,301,334]){
    const q=polar(p,28.61,t);
    if(t===3||t===69||t===301)cauldron(k,q,t*S/180,1.39);
    else column(k,q,t===334?10.6:6.24,3.89,t*S/180,true);
  }
  for(const [r,w,c] of [[31.2,.65,C.iron],[26.2,1.5,C.pale],[24.4,.43,C.gold],
    [22.1,2.2,C.cream],[18.76,.41,C.brass],[6.09,.18,C.gold]])k.ring(p,r,w,.009,.006,c,0,360,72);
  stars(k,p,17.47,12,C.white,0,C.coal);
  crack(k,p,24.02,7,.55);
  // Exactly six metres from centre towards the upper stair.
  const target=at(p,a,0,-6);
  k.ring(target,1.42,.23,.041,.006,C.gold,0,360,24);
  lit(k,()=>k.ring(target,1.12,.15,.045,.005,C.fire,0,360,24));
}

// A single sun bearing sets both causeways, the cross-section of the
// gate and the position of the two stone supports on their corbels.
const centre=[92,-84],bearing=Math.atan2(-.72,.69),axis=bearing+E;
const setback=16.7,span=40;
function descent(x){return centre[1]+(x-centre[0])*(-.72/.69);}
function foot(s){
  const [x,y]=at(centre,axis,s*span/2,-setback);
  return {x,y,angle:axis*180/S};
}
function bronzeBell(k,p,a) {
  // The bell is deliberately silent until Haemuri falls. Its stem
  // passes through the crown, and the clapper hangs below a hollow lip.
  hoop(k,p,17.31,1.21,.37,.66,C.brass,a,0,360,24);
  k.drum(p,.62,15.62,1.13,C.bronze,16);
  k.drum(p,1.45,15.23,.69,C.gold,24,.94);
  const profile=[[9.1,3.94],[9.51,3.97],[9.97,3.47],[10.48,3.12],
    [12.31,2.48],[14.49,2.33],[14.91,2.18],[15.28,1.63]];
  for(let i=1;i<profile.length;i++) {
    const [l,r]=profile[i-1],[u,t]=profile[i];
    k.drum(p,r,l,u-l,i===1?C.gold:i===2?C.bronze:C.brass,32,t,a);
  }
  for(const [r,y,h,c] of [[3.55,9.96,.17,C.gold],[3.24,10.32,.16,C.bronze],
    [2.55,12.29,.17,C.gold],[2.49,13.88,.21,C.bronze],[2.53,14.21,.22,C.gold]])
    k.drum(p,r,y,h,c,32);
  for(let i=0;i<12;i++){
    const t=a+i*S/6;
    rod(k,at(p,t,2.37),at(p,t,3.19),14.45,10.34,.11,C.gold,.2);
  }
  k.drum(p,3.71,9.06,.045,C.dark,32);
  k.drum(p,.259,7.88,1.23,C.iron,12);
  orb(k,p,7.94,.786,a,C.bronze);
  k.drum(p,.81,7.82,.21,C.gold,16);
}
// A shallow elliptic arch can span 40 m between the abutments while
// leaving the original opening at the crown for the chain eyes.
function crown(k,p,a,s) {
  const xy=(t,r)=>[s*(20+r)*Math.cos(t),11.15+(12.6+r)*Math.sin(t)];
  const piece=(l,u,r0,r1,d,c)=>{
    const v=xy(l,r0),w=xy(u,r0);
    k.section(p,a,[v,w,xy(u,r1),xy(l,r1)],d,c);
    const m=xy((l+u)/2,(r0+r1)/2),rise=w[1]-v[1],run=w[0]-v[0];
    k.record(at(p,a,m[0]),Math.hypot(run,rise)+.61,d,m[1]-(r1-r0)/2,r1-r0,a,c,'rim',Math.atan2(rise,run));
  };
  for(let i=0;i<12;i++) {
    const t=i*S/30,u=t+S/30;
    piece(t,u,-1.72,1.72,5.81,C.cream);
    piece(t,u,-1.69,-1.28,6.31,C.brass);
    piece(t,u,1.16,1.64,6.23,C.pale);
    if(i===11||i===5)piece(t,u,-2.02,2.16,6.54,C.bronze);
  }
  const [x,y]=xy(11.61*S/30,-1.73),q=at(p,a,x);
  hoop(k,q,y,.986,.32,.561,C.iron,a,0,360,16);
  chain(k,q,p,y-.57,18.07,.57,.79);
}
function eveningGate(k) {
  const b=k.c.lay.road('p-u8-8'),start=len(centre,b.A);
  const bay=threshold(k,b.id,b.s0+start-setback);
  const {p,a}=bay;
  const supports=jambs(k,bay,span);
  for(const s of sides) {
    const q=supports[s<0?0:1];
    k.footing(q,8.63,12.67,17,a);
    plinth(k,q,8,12,3.41,a,0,C.ash);
    k.box(q,6.83,9.28,3.41,15.38,C.stone,a);
    for(const u of sides)for(const v of sides) {
      const r=at(q,a,2.57*u,4.02*v);
      column(k,r,15.38,2.6,a,false,3.41);
    }
    for(const v of [10.56,17.83]){
      k.box(q,8.07,11.32,v,.72,C.cream,a);
      k.box(q,8.16,11.5,v+.72,.27,C.brass,a);
    }
    column(k,at(q,a,1.03*s),s<0?5.18:3.36,4.91,a,true,18.79);
    crown(k,p,a,s);
  }
  bronzeBell(k,p,a);
  stars(k,centre,17.72,16,C.white,axis*180/S,C.coal);
  for(const s of sides)k.bar(at(centre,a,5.4*s,27),at(centre,a,5.4*s,-27),.217,.017,.005,C.brass);
}

// The upper crescent is horizontal. Project it along the actual solar
// vector onto each slab so the curved penumbra continues across seams,
// including on render paths without distant shadow maps.
const sky=[-13,103],elevation=64;
function cast(k,P,y,h) {
  const c=at(sky,0,-(elevation-h)*.69/.45,(elevation-h)*.72/.45);
  const radius=q=>len(q,c);
  function trim(U,r,s) {
    if(!U.length)return U;
    let a=U.at(-1),u=(radius(a)-r)*s;
    const out=[];
    for(const b of U){
      const v=(radius(b)-r)*s;
      if((v<0)!==(u<0))out.push(lerp(a,b,u/(u-v)));
      if(v<0)out.push(b);
      a=b;u=v;
    }
    return out.filter((p,i)=>len(p,out[(i+1)%out.length])>.002);
  }
  const K=trim(trim(P,114.2,1),100,-1);
  if(K.length>2)k.slab(K,y,.004,0x968477);
}
function quiet(k) {
  const p=k.part,o=[p.x,p.z],P=p.outline;
  for(let i=0;i<P.length;i++){
    const l=P[i],r=P[(i+1)%P.length],n=Math.max(1,Math.ceil(len(l,r)/2.26));
    // Subdivide in both directions, including the clipped corners.
    for(let j=0;j<n;j++){
      const u=lerp(l,r,j/n),v=lerp(l,r,(j+1)/n);
      for(let t=0;t<12;t++){
        const a=t/12,b=(t+1)/12;
        const V=[lerp(o,u,b),lerp(o,v,b),lerp(o,v,a)];
        if(t)V.push(lerp(o,u,a));
        cast(k,V,.009,p.y);
      }
    }
  }
}
function bare(k,b) {
  const a=angle(b.A,b.C),pos=(t,v)=>at(b.A,a,t,v);
  for(const [l,r,y,h] of b.parts){
    const n=y===h?Math.ceil((r-l)/1.38):b.steps;
    for(let i=0;i<n;i++){
      const z=y+(h-y)*(i+.5)/n,u=l+(r-l)*i/n,v=l+(r-l)*(i+1)/n;
      for(let m=0;m<8;m++){
        const L=b.w*(m/4-1),R=L+b.w/4;
        cast(k,[pos(u,L),pos(v,L),pos(v,R),pos(u,R)],z-.016,z);
      }
    }
  }
}
function skyRing(k) {
  for(const [r,w,d,c] of [[114.2,14.2,4.7,C.bronze],[114.3,1.07,5.47,C.gold],
    [111,2.7,5.08,C.cream],[101.42,1.5,5.28,C.brass]])
  {
    k.ring(sky,r,w,elevation-d/2,d,c,-120,133,112);
    for(let i=0;i<112;i++) {
      const l=polar(sky,r-w/2,-120+i*253/112);
      const u=polar(sky,r-w/2,-120+(i+1)*253/112);
      k.record(lerp(l,u,.5),len(l,u)+.07,w,elevation-d/2,d,angle(l,u),c,'rim');
    }
  }
  for(const t of [-120,133]){
    const q=polar(sky,107,t);
    rock(k,q,18,elevation-2.28,t*S/180);
  }
}

export const rooms={
  'feast-quay-se'(k) {
    for(const s of sides) {
      platters(k,[178+9*s,166]);
      cauldron(k,[178+15*s,156]);
    }
    column(k,[195,138],8.27,3.8,0,true);
    stars(k,[178,152],9.42);
    crack(k,[178,152],16.88,3,.56);
  },
  'brazier-walk-e'(k) {
    for(const x of [130,145,169])feastBowl(k,[x,7]);
    for(const z of [21,35,49])cauldron(k,[169,z],0,1.47);
    for(const z of [20,36])column(k,[126,z],11.23,4.26);
    chain(k,[126,20],[126,36],9.73,9.73,3.46);
    stars(k,[148,28],14.48,16);
    crack(k,[148,28],19.46,6,.42);
  },
  'spiked-spur-s'(k) {
    for(const x of [9,39]) {
      const u=[x,124],v=[x,91];
      column(k,u,10.51,3.68);
      spear(k,v,11.71,3.91);
      if(x===39)chain(k,u,v,8.78,8.98,4.27,1.46);
    }
    feastBowl(k,[20,126]);
    stars(k,[28,108],11.41,8);
    crack(k,[28,108],18,4,.28);
  },
  'herald-vault'(k) {
    for(const x of [19,37]) {
      platters(k,[x,176],E);
      feastBowl(k,[x,185]);
    }
    stars(k,[28,180],5.68,8);
  },
  'stair-head-mid'(k) {
    gate(k,threshold(k,'p-u7-6',9.37),16.7,17.9,2.46,32);
    for(const x of [25,40])feastBowl(k,[x,-42]);
    cauldron(k,[5,-10]);
    stars(k,[22,-26],11.87);
  },
  'herald-court':hearth,
  'bell-nw-exit'(k) {
    gate(k,exit(k,4.36),16.22,16.83,2.47,28);
    for(const z of [-138,-110]) {
      column(k,[-192,z],6.44,3.25,0,true);
      cauldron(k,[-206,z]);
    }
    stars(k,[-204,-124],9.4);
  },

  'bare-entry-w'(k) {
    quiet(k);
    for(const z of [78,106])column(k,[-218,z],3.38,4.68,0,true);
  },
  'quiet-slab-w':quiet,
  'shadow-slab-s':quiet,
  'bell-vault'(k) {
    const p=[-12,221];
    plinth(k,p,15.43,4.62,.62,0,0,C.ash);
    orb(k,[-17,221],2.42,1.8,0,C.bronze);
    k.box(p,10.09,1.04,1.91,1.02,C.brass);
    hoop(k,[-6.23,221],2.42,1.8,.51,.81,C.bronze,0,0,360,20);
    stars(k,[-12,216],3.42,8);
  },
  'silent-approach':quiet,
  'last-bell-court':eveningGate,
  'ring-crossing-ne'(k) {
    const p=[176,-158];
    for(const r of [7.64,8.73,9.22])k.ring(p,r,r===8.73?.44:.1,.014,.005,C.brass,0,360,48);
  },
};
export const roads={...passages(7,'cfoffosp'),
  ...Object.fromEntries(Array.from({length:8},(_,i)=>['p-u8-'+(i+1),bare]))};
export const back={
  'the-feast'(k) {
    great(k,[-168,-259],53,61);
    for(const [x,z,a,h] of [[-53,-181,0,32],[-175,-53,0,32],[-26,-117,0,28],
      [-33,80,E,32],[79,36,E,26],[113,118,0,25]])ruin(k,[x,z],a,h,28,-8,24);
    for(const s of sides){
      const u=[-100+s*74,-20];
      rock(k,u,12,-4);
      column(k,u,32,8.3,0,true,-4);
    }
  },
  'the-last-bell':skyRing,
};
export const edits={
  'p-u7-6':{b:{room:'herald-court',x:.25,y:1/6}},
  'p-u8-5':{a:{room:'silent-approach',x:19/52,y:(descent(5)+8)/46},
    b:{room:'last-bell-court',x:-14/62,y:(descent(78)+84)/62}},
  'p-u8-8':{a:{room:'last-bell-court',x:13/62,y:(descent(105)+84)/62},
    b:{room:'ring-crossing-ne',x:-14/44,y:(descent(162)+158)/38}},
  'z-u8-gate-w':foot(-1),'z-u8-gate-e':foot(1),
};
export const views={
  'feast-quay-se':shot(8,6,14,21,21,28,4),
  'brazier-walk-e':shot(5,8,20,24,19,34,5),
  'spiked-spur-s':shot(7,2,65,52,18,33,5),
  'herald-vault':shot(0,-6,180,168,18,18,3),
  'stair-head-mid':shot(7,6,57,65,14,31,5),
  'herald-court':shot(-4,8,-28,-17,19,44,6,0,-3),
  'bell-nw-exit':shot(7,2,82,81,13,28,5),
  'bare-entry-w':shot(-8,0,-90,-73,15,29,4),
  'quiet-slab-w':shot(-7,0,-97,-121,27,34,4),
  'shadow-slab-s':shot(-6,2,-27,-31,22,32,3),
  'bell-vault':shot(0,-5,180,163,18,18,3),
  'silent-approach':shot(1,8,-44,-39,9,27,4),
  'last-bell-court':shot(-4,4,-44,-43.78,-10,33.4,7.79,13.09,-13.64,63),
  'ring-crossing-ne':shot(-5,5,-49,-37,14,26,3),
};
