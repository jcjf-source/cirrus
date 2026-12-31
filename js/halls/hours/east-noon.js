// Noon seen from eleven. The two side routes converge below the sun.
// All the points of its crown survive except the one at twelve.
import {
  H,at,angle,rad,polar,lerp,solid,clock,armillary,hoop,wheel,rod,
  obelisk,orb,column,numeral,box2,motion,
} from './kit.js';
import {
  axes,both,course,pier,archTop,arcade,row,dome,pinnacle,regulator,arc,
  planet,hours,viaduct,opening,threshold as landing,
} from './east-frame.js';
import { bastion } from './east-bastion.js';
import { hangingBay, outcrop, pendant } from './metalwork.js';
import { rail, rose, seal } from './west-arcades.js';

function bowl(k,p,s=1,y=0,a=0) {
  k.box(p,2.31*s,2.31*s,y,.39*s,H.stone,a);
  k.box(p,1.91*s,1.91*s,y+.37*s,.99*s,H.pale,a);
  course(k,p,a,y+1.34*s,2.21*s,2.21*s,.33*s);
  k.drum(p,.72*s,y+1.66*s,.36*s,H.bronze,10,.61*s);
  k.drum(p,.68*s,y+2.01*s,.59*s,H.bronze,12,1.27*s);
  k.drum(p,1.28*s,y+2.59*s,.16*s,H.brass,12,1.23*s);
  k.drum(p,1.17*s,y+2.73*s,.06*s,H.ink,12);
  for(let j=0;j<8;j++){
    const v=a+Math.PI*j/4;
    rod(k,at(p,v,.65*s),at(p,v,1.21*s),y+2.06*s,y+2.61*s,.104*s,H.brass);
  }
  for(const v of both)
    hoop(k,at(p,a,v*1.18*s),y+2.29*s,.31*s,.081*s,.12*s,H.bronze,a,0,360,12);
  if(!y)solid(k,p,2.45*s,2.45*s,a);
  const layer=k.layer;
  k.layer='light';
  k.drum(p,1.06*s,y+2.78*s,.27*s,0xff922d,9,.71*s);
  // Each tongue bends back into its own footprint above the coals.
  for(const [x,v,h,r] of [[0,0,1.57,.49],[-.48,.26,.95,.26],[.47,-.26,1.09,.29],[.4,.44,.87,.24],[-.32,-.52,1.16,.22]]){
    const q=at(p,a,x*s,v*s);
    const section=(dx,w)=>Array.from({length:5},(_,i)=>
      at(at(q,a,dx*s),a+i*Math.PI*.4,w*r*s));
    const base=section(0,1),neck=section(.11,.81),tip=section(-.16,.39);
    k.slab(base,y+2.91*s,h*.29*s,0xffbe45,neck);
    k.slab(neck,y+(2.91+h*.29)*s,h*.36*s,H.light,tip);
    k.slab(tip,y+(2.91+h*.65)*s,h*.35*s,0xffd764,section(.07,.035));
  }
  k.layer=layer;
}

// Split the upper ring all the way to the spindle. The two hands
// stop on opposite sides of the gap. No backing plate fills the sky.
function sun(k,p,h,r) {
  const f=axes(p,0);
  const rim=(v,w,d,c,z=0,start=13,end=347)=>{
    hoop(k,f(0,z*r),h,v*r,w*r,d*r,c,0,start,end,56);
  };
  rim(1,.132,.182,H.brass);
  rim(.983,.027,.218,H.gold);
  rim(.871,.027,.208,H.bronze);
  rim(.793,.029,.171,H.brass);
  rim(.762,.057,.133,H.gold);
  rim(.54,.078,.104,H.bronze);
  rim(.439,.024,.126,H.gold);
  const sky=(t,u,q=0)=>[(u*Math.sin(t)+q*Math.cos(t))*r,h+(u*Math.cos(t)-q*Math.sin(t))*r];
  for(let i=1;i<24;i++) {
    const v=rad(15*i);
    const end=sky(v,.937);
    if(i%2){
      const inside=sky(v,.706);
      rod(k,f(inside[0]),f(end[0]),inside[1],end[1],r*.037,H.bronze,.098*r);
    }else rod(k,p,f(end[0]),h,end[1],r*.043,H.bronze,.09*r);
    const bolt=sky(v,.921);
    orb(k,f(bolt[0],.1*r),bolt[1],.032*r,0,H.bronze);
    if(i>6&&i<18)continue;
    const bright=i%2===0;
    // Alternate long straight rays with shorter flame-shaped points.
    const L=bright?1.29:1.164;
    const ray=(l,q)=>sky(v,l,q);
    if(bright)k.section(p,0,[ray(.98,-.047),ray(.98,.047),ray(L,0)],.079*r,H.gold);
    else {
      k.section(p,0,[ray(.98,-.037),ray(.98,.037),ray(1.076,.043),ray(1.076,0)],.065*r,H.brass);
      k.section(p,0,[ray(1.076,0),ray(1.076,.043),ray(L,-.028)],.065*r,H.gold);
    }
  }
  for(let i=0;i<2;i++){
    const u=i?1:-1;
    const q=f(0,u*.086*r);
    hoop(k,q,h,.253*r,.084*r,.112*r,H.bronze,0,0,360,24);
    hoop(k,q,h,.273*r,.033*r,.14*r,H.gold,0,0,360,24);
    for(let i=0;i<12;i++){
      const t=rad(i*30),[x,y]=sky(t,.295);
      rod(k,q,f(x,u*.086*r),h,y,.05*r,H.brass,.08*r);
    }
  }
  k.drum(p,.139*r,h-.128*r,.259*r,H.bronze,12);
  orb(k,f(0,.151*r),h,.113*r,0,H.brass);
  orb(k,p,h,.145*r,0,H.gold);
  for(const t of [rad(-29),rad(41)]){
    const pt=(u,w)=>sky(t,u,w);
    const q=f(0,r*.129), l=t<0?.76:.61;
    k.section(q,0,[pt(-.15,-.034),pt(-.15,.034),pt(l,.026),pt(l,-.026)],.042*r,H.iron);
    k.section(q,0,[pt(l-.1,0),pt(l,.073),pt(l+.18,0),pt(l,-.073)],.061*r,H.bronze);
  }
}

function rays(k,p,inner,outer,n) {
  for(let i=0;i<n;i++){
    const a=i*360/n;
    const tip=polar(p,i%2?outer*.91:outer,a);
    const point=(r,d)=>polar(p,r,a+d);
    k.slab([point(inner,-3.5),point(inner,3.5),tip],.028,.008,H.brass);
    k.slab([point(inner+.19,-1.06),point(inner+.19,1.06),point((inner+outer)*.5,0)],.036,.007,H.bronze);
  }
}

function eleven(k) {
  planet(k,[0,198],10.61,.029,true);
  outcrop(k,[0,198],k.part.outline,-2.06,17);
  for(const r of [8.13,10.89,11.42,13.5])k.ring([0,198],r,.18,.022,.004,H.brass,0,360,56);
  for(const s of both){
    const p=[s*17.1,198];
    k.ring(p,4.2,.29,.029,.01,H.brass,0,360,24);
    numeral(k,p,s<0?9:3,3.18);
    // Two open bell bays flank the view from Eleven to the stair.
    const pts=[[s*11.84,182.97],[s*21.46,182.97]];
    arcade(k,pts,13.64,2.36,3.12);
    rail(k,...pts,13.63,1.43);
    const axis=[s*16.65,182.97];
    pendant(k,axis,12.54,6.83,1.44);
    for(const q of pts) {
      pinnacle(k,q,13.64,1.41);
      const bearing=at(q,0,0,1.82);
      rod(k,q,bearing,8.53,8.53,.61,H.bronze);
      wheel(k,bearing,8.53,2.26,0,18);
    }
    bowl(k,[s*17.1,185.33],.93);
    bowl(k,[s*22.3,210.83],.82);
    // The appointments of nine and three meet in a low wing of steps.
    arcade(k,row([s*6.8,213.81],[s*23.1,213.81],3),8.69,1.53,1.74);
  }
}

function chimes(k) {
  const {x,z}=k.part,s=Math.sign(x),p=[x,z];
  const a=s>0?Math.PI/2:-Math.PI/2;
  planet(k,p,10.1,.029,true);
  outcrop(k,p,k.part.outline,-2.17,18);
  for(const r of [7.9,13.26,14.03])k.ring(p,r,.22,.022,.004,H.bronze,0,360,64);
  const cross=[x-s*17.18,z];
  rose(k,cross,6,12);
  for(const j of both){
    const q=[cross[0],z+j*10.41];
    k.bar(cross,q,.31,.022,.004,H.brass);
    k.ring(q,3.38,.19,.022,.004,H.bronze,0,360,32);
    seal(k,q,3.22,16);
  }
  for(const j of both){
    const side=[x+13*s,z+16.72*j];
    bowl(k,side,1.09);
    bowl(k,[x-7.4*s,z+17.63*j],.76);
  }
  if(s<0) {
    // A suspended bronze chime in each bay. The ropes and four
    // differently cut bells carry the beat as far as the long bridge.
    const posts=row([-126.8,85.44],[-126.8,118.56],4);
    arcade(k,posts,14.67,2,2.65);
    rail(k,posts[0],posts.at(-1),14.66,1.36);
    for(const [j,q] of posts.entries()){
      if(j%2===0)dome(k,q,14.64,1.93);
      const g=at(q,a,0,1.6);
      rod(k,q,g,9.61,9.61,.74,H.bronze);
      wheel(k,g,9.61,1.48,a,18);
    }
    for(let i=1;i<posts.length;i++){
      const q=lerp(posts[i-1],posts[i],.5),h=4.61+i*.84,r=1.06+i*.08;
      k.drum(q,.16,h+1.21,13.22-h,H.iron,7);
      const y=h+1.65*r;
      k.drum(q,.39,y-.51,.79,H.brass,8);
      k.drum(q,1.38*r,h,.48,H.brass,10,r);
      k.drum(q,r,h+.47,r*1.33,H.bronze,10,.63*r);
      k.drum(q,.64*r,h+.44+r*1.32,.34,H.brass,10,.27*r);
      for(const [z,w] of [[.41,1.09],[.76,.97]])k.drum(q,w*r,h+z,.11,H.brass,16);
      motion(k,q,h,a,'swing',1.73+i*.17,()=>{
        rod(k,q,q,h,h-1.28,.16,H.bronze);
        orb(k,q,h-1.28,.39);
      },i*1.21,.42);
    }
  }else{
    const {p:q,t}=landing(k,'p-east-vault',5.48);
    opening(k,'p-east-vault',t(-7),t(7));
    for(const j of both){
      pier(k,t(j*7),a,10.98,3,4.5);
      pinnacle(k,t(j*7),10.96,.79);
    }
    archTop(k,q,a,14,12.55,4.08,5.49,2.98);
    course(k,q,a,12.54,14.65,4.57,.71);
    // The crack in the clock continues through the entire upper
    // housing, so there is real daylight in the missing sector.
    k.box(q,11.2,3.41,13.12,2.84,H.stone,a);
    for(const s of both){
      k.section(q,a,[[0,15.95],[5.6*s,15.95],[5.6*s,19.86],[1.04*s,19.86]],3.41,H.stone);
      k.box(t(s*3.71),5.31,4.28,19.82,.52,H.marble,a);
    }
    const face=t(0,1.9);
    clock(k,face,15.98,4.12,a,true);
    for(const j of both){
      k.box(t(j*4.9),1,4,12.94,7.82,H.pale,a);
      pinnacle(k,t(j*4.9),20.74,1.1,a);
      const centre=t(j*6.41,2.63);
      rod(k,t(j*4.91,1.12),centre,14.77,14.77,.62,H.iron);
      wheel(k,centre,14.77,2.46,a,19);
      const bell=t(j*6.93,3.69);
      rod(k,t(j*6.93),bell,10.11,10.11,.63,H.bronze);
      pendant(k,bell,10.11,5.31,1.06,a);
    }
  }
  const q=[x,82.44];
  regulator(k,q,0,.88,{works:true,swing:s<0});
}

function stoneVault(k) {
  const p=[176.28,102],a=Math.PI/2, q=axes(p,a);
  const panel=(profile,d,c)=>k.section(p,a,profile,d,c);
  k.box(p,6.64,4.11,0,.61,H.stone,a);
  k.box(p,6.1,3.72,.6,.48,H.pale,a);
  solid(k,p,6.64,4.11,a);
  // This one loose stone is the missing wedge of the sun outside.
  panel([[-.7,1.07],[.7,1.07],[2,6.68],[-2,6.68]],2.49,H.brass);
  panel([[-.51,1.11],[.51,1.11],[1.72,6.46],[-1.72,6.46]],2.62,H.gold);
  k.record(p,3.89,2.57,1.07,5.64,a,H.brass,'wedge');
  // Pick out the same concentric bands as the sun's outer ring.
  const front=q(0,1.35);
  for(const r of [4.68,5.21,6.42,6.86,7.23])
    arc(k,front,a,-.91,r,r,.18,.19,H.bronze,-12.9,12.9,8);
  for(const v of both){
    const pin=q(v*1.16,1.51);
    rod(k,q(v*1.16),pin,5.89,5.89,.26,H.bronze);
    orb(k,pin,5.89,.17,a,H.brass);
  }
  hoop(k,front,2.51,.63,.17,.16,H.bronze,a);
  // The open cradle follows the rake of the two broken shoulders.
  for(const s of both){
    const abut=q(s*8.11);
    const gear=q(s*8.11,1.26);
    k.box(abut,2.31,2.63,1.5,5.61,H.marble,a);
    course(k,abut,a,7.01,2.47,2.88,.61);
    rod(k,abut,gear,5.53,5.53,.68,H.bronze);
    wheel(k,gear,5.53,2.18,a,18);
    rod(k,abut,q(s*2.57),6.74,9.18,.51,H.pale);
  }
  for(const s of both){
    arc(k,p,a,.86,8.57,8.92,1.05,1.03,H.bronze,s<0?-90:15,s<0?-15:90);
    const block=q(8.11*s);
    pier(k,block,a,1.61,1.91);
    bowl(k,[164,102+7*s],.76);
  }
  planet(k,[166,102],3.71);
  for(const r of [4.24,5.12])k.ring([166,102],r,.19,.025,.004,H.brass,0,360,32);
}

function apron(k) {
  const p=[0,16];
  outcrop(k,p,k.part.outline,-2.12,21);
  hours(k,p,12.61,1.8);
  solarFloor(k,p,15);
  for(const s of both){
    // Welcome each diagonal flight with its own pair of braziers.
    // Their plinths flank the entire flight, including its outer treads.
    const road=s<0?'p-west-apron':'p-east-apron';
    const {t,a}=landing(k,road,10,true), posts=both.map(v=>t(v*8.52));
    opening(k,road,...posts);
    for(const q of posts)bowl(k,q,1,0,a);
    const q=[s*37.13,16];
    regulator(k,q,s*Math.PI/2,1.11,{works:true,swing:true});
    const rosette=[25*s,16];
    planet(k,rosette,5.04);
    for(const r of [5.6,6.14,8.59])k.ring(rosette,r,.19,.026,.005,H.bronze,0,360,40);
    k.bar([30*s,16],[36*s,16],.68,.021,.004,H.brass);
  }
  const posts=both.map(s=>[10.23*s,-2.24]);
  opening(k,'p-apron-noon',...posts);
  for(const q of posts)bowl(k,q,1.15);
}

function stairLamps(k,b) {
  const a=angle(b.A,b.C),pos=axes(b.A,a);
  // A pair of heavy cheeks run continuously up the actual flight.
  // Use the breakpoints of the floor so the top landing stays level.
  for(const [l,u,y,h] of b.parts)for(const s of both){
    const p=pos(l,s*(b.w+.71)),q=pos(u,s*(b.w+.71));
    k.rake(p,q,1.78,y-1.44,h-1.44,1.23,H.stone);
    k.rake(p,q,1.14,y-1.8,h-1.8,2.56,H.pale);
    k.rake(p,q,1.31,y+.76,h+.76,.24,H.marble);
    k.rake(p,q,1.13,y+.59,h+.59,.11,H.brass);
    k.rake(p,q,1.24,y-1.76,h-1.76,.31,H.stone);
  }
  for(const x of [.09,.39,.61,.91]){
    const t=b.s0+(b.s1-b.s0)*x;
    const [s0,s1,y,z]=b.parts.find(([u,v])=>t>=u&&t<=v);
    const h=y+(z-y)*(t-s0)/(s1-s0);
    for(const s of both){
      const p=pos(t,s*(b.w+1.44));
      k.box(p,3.06,3.1,h-3.32,3.34,H.base,a);
      k.box(p,3.34,3.44,h-.57,.59,H.stone,a);
      bowl(k,p,1.05,h);
      // Knees braced against the stone fascia below the lamp.
      const q=pos(t,s*(b.w-.6));
      rod(k,q,p,h-3.71,h-.47,.82,H.stone,1.36);
      k.box(q,1.66,1.56,h-4.06,3.11,H.bronze,a);
    }
  }
}

function towerLedge(k) {
  const p=[-99.3,-50.7];
  regulator(k,p,-Math.PI/2,1.24,{works:true,swing:true});
  planet(k,[-83.63,p[1]],6.31);
  outcrop(k,[-92,-52],k.part.outline,-2.2,22);
  const range=row([-110.62,p[1]-10.55],[-110.62,p[1]+10.55],4);
  arcade(k,range,10.43,1.88,2.12);
  rail(k,range[0],range[4],10.42,1.21);
  for(const s of both) {
    bowl(k,[-90.11,p[1]+s*11.7],.77);
    obelisk(k,[p[0]+s*4,-38.11],7.46,1.3);
    const end=[-110.62,p[1]+10.55*s];
    dome(k,end,10.4,1.36);
    rose(k,[-105.72,p[1]+10.71*s],3.69);
  }
}

function gate(k) {
  const p=[0,-135],t=axes(p,0);
  // Two masonry piers with a full sixteen metres clear between them.
  const posts=both.map(s=>t(11.54*s));
  opening(k,'p-noon-thresh',...posts);
  for(const [i,s] of both.entries()) {
    const q=posts[i];
    k.box(q,7.02,8,0,.77,H.base);
    solid(k,t(11.54*s,.06),7.02,8.12);
    k.box(q,6.74,7.3,.74,.66,H.pale);
    k.box(q,5.96,5.54,1.37,9.1,H.stone);
    for(const j of both){
      const x=11.54*s+1.9*j;
      column(k,t(x,3),9.08,.84,1.39);
      k.box(t(x,-3),1.42,1.67,1.39,9.08,H.marble);
    }
    course(k,q,0,10.31,7.16,7.61,.89);
    k.box(q,5.67,6.65,11.18,3.56,H.marble);
    k.box(q,4.51,6.91,11.47,2.89,H.pale);
    course(k,q,0,14.68,5.99,7.11,.64);
    for(const v of both)pinnacle(k,t(11.54*s+2.32*v,2.79),15.24,.71);
    const wing=[s*26.36,-121.78];
    bastion(k,wing,s,t(14.74*s));
    // Square shoulders and a rolled scroll support the solar crown.
    // Carry the bearing into the rear buttress too, as seen from noon.
    const rear=t(11.54*s,-3.42);
    for(const v of both){
      k.box(t(11.54*s+v*1.77,-3.53),.47,.62,1.39,8.99,H.stone);
      course(k,t(11.54*s+1.87*v,3),0,2.83,1.96,1.96,.39);
      course(k,t(11.54*s+1.87*v,3),0,8.38,1.84,1.84,.42);
    }
    archTop(k,rear,0,3.98,9.67,1.31,1.89,1.16);
    rod(k,t(10.37*s,-3.89),t(0,-3.4),9.4,14.91,.73,H.iron,.49);
    arc(k,q,0,15.21,2.66,1.51,.71,5.61,H.pale,-90,90,20);
    k.box(q,5.74,5.57,15.23,.66,H.stone);
    k.box(q,2.26,5.21,15.83,.53,H.marble);
    course(k,t(11.54*s,3.31),0,10.14,6.13,1.71,.77);
    k.box(t(11.54*s,2.81),2.96,.54,1.46,8.73,H.slate);
    rod(k,t(11.54*s,3.33),t(11.54*s,3.33),9.71,5,.25,H.brass);
    orb(k,t(11.54*s,3.33),4.87,1.1);
    for(const j of both)k.box(t(11.54*s+1.46*j,3.11),.29,.22,1.54,8.9,H.bronze);
    const wheelPin=t(14.38*s,-4.26);
    const faceBack=t(11.54*s,-4.01);
    clock(k,faceBack,12.82,1.65,Math.PI,s>0);
    k.box(t(11.54*s,-3.21),2.74,.36,1.36,6.28,H.shade);
    for(const y of [3.41,6.63]){
      const p=t(s*11.54,-4.17);
      rod(k,q,p,y,y,.42,H.iron);
      wheel(k,p,y,1.32,0,16,H.bronze);
    }
    rod(k,t(14.38*s),wheelPin,11.92,11.92,.93,H.iron);
    motion(k,wheelPin,11.92,0,'spin',s*.26,()=>{
      wheel(k,wheelPin,11.92,2.97,0,22,H.bronze);
    });
    const face=t(s*11.54,3.7);
    clock(k,face,12.9,1.56,0,s>0);
  }
  arc(k,p,0,4.83,9.62,6.69,1.49,5.49,H.marble,-90,90,26);
  arc(k,p,0,4.83,9.66,6.75,.34,6.13,H.stone,-90,90,26);
  for(const side of both)for(let i=-6;i<=6;i++){
    const theta=i*13.5;
    arc(k,t(0,side*2.86),0,4.83,9.53,6.61,1.28,.28,
      i===0?H.brass:H.white,theta-5.97,theta+5.97,3);
  }
  arc(k,p,0,4.83,8.34,5.47,.26,5.84,H.brass,-90,90,26);
  // A recessed socket beneath the sun holds the axle on both cheeks.
  for(const s of both) {
    rod(k,t(10.3*s),t(0),14.33,14.33,.89,H.bronze,1.39);
    rod(k,t(8.61*s),t(0),11.2,12.74,.67,H.brass,1.28);
    const q=t(7.71*s,-2.16);
    rod(k,t(7.71*s),q,14.33,14.33,.54,H.iron);
    wheel(k,q,14.33,2.37,0,18,H.bronze);
  }
  // The sun projects in front of the arch. The unbroken axle locks
  // into both rear braces without running across the missing sector.
  rod(k,t(0,-3.81),t(0,4.21),14.33,14.33,1.24,H.bronze);
  sun(k,t(0,3.81),14.33,6.17);
}

// The octagonal dial has eight pale roads. Dark bronze fills the
// intervals between the roads and stops at the hour track.
function solarFloor(k,p,r) {
  for(let i=0;i<8;i++){
    const a=i*45;
    const q=polar(p,r*1.11,a);
    k.ring(p,r*1.26,.238*r,.016,.004,H.iron,a+8,a+37,9);
    k.ring(p,r*1.24,.202*r,.02,.004,0x75644e,a+9,a+36,9);
    k.ring(p,r*1.247,.023*r,.024,.004,H.brass,a+9,a+36,9);
    for(let step=0;step<7;step++){
      const t=a+10.5+4*step;
      k.box(polar(p,r*1.142,t),.016*r,r*.157,.024,.004,H.bronze,rad(t));
    }
    k.box(q,r*.247,r*.23,.024,.004,H.marble,rad(a));
    for(const s of both)k.box(at(q,rad(a),s*r*.119),.137,.25*r,.028,.006,H.brass,rad(a));
  }
  for(const [f,w] of [[1.28,.022],[1.024,.013],[.692,.018],[.351,.033],[.317,.012]])
    k.ring(p,r*f,r*w,.028,.004,H.bronze,0,360,88);
  rays(k,p,.367*r,.671*r,16);
  k.drum(p,r*.308,.018,.007,0xb59774,48);
  seal(k,p,r*.299,28);
}

function forecourt(k) {
  gate(k);
  const p=[0,-108];
  outcrop(k,p,k.part.outline,-1.99,23.93);
  hours(k,p,15.8,2.69);
  solarFloor(k,p,19);
  k.ring(p,31.99,.22,.018,.008,H.brass,22.5,382.5,8);
  k.ring(p,31.44,.11,.018,.008,H.bronze,22.5,382.5,8);
  for(const a of [45,135,225,315]){
    const q=polar(p,28.03,a);
    rose(k,q,3.51,8,a);
    k.ring(q,3.78,.19,.041,.004,H.brass,0,360,32);
  }
  for(const s of both) {
    const x=22.41*s;
    for(const z of [-116.43,-87.23])bowl(k,[x,z],1.13);
    // Keep the side landing outside the west line of supports.
    const j=polar(p,35,s*89);
    hangingBay(k,j,Math.PI+rad(s*89),12.57,1.56);
    const j2=[s*11,-140.68];
    hangingBay(k,j2,Math.PI,11.17,1.36);
    bowl(k,[s*11.13,-79.27],.94);
    bowl(k,[s*32.15,-108],.84);
    const sealPt=[s*27.94,-108];
    planet(k,sealPt,4.04);
    k.ring(sealPt,4.62,.23,.038,.005,H.bronze,0,360,40);
    k.ring(sealPt,4.26,.098,.038,.005,H.brass,0,360,40);
  }
}

function threshold(k) {
  planet(k,[0,-202],9.71,.029,true);
  outcrop(k,[0,-206],k.part.outline,-2.07,19);
  for(const r of [10.03,10.28,12.38])k.ring([0,-202],r,.25,.025,.004,H.brass,0,360,64);
  const posts=both.map(s=>[13.91*s,-214]);
  opening(k,'p-noon-thresh',...posts);
  for(const [i,s] of both.entries()) {
    const pts=row([s*20.73,-192.77],[s*20.73,-218.84],3);
    arcade(k,pts,11.51,2.24,2.8);
    const p=pts[1];
    dome(k,p,11.48,1.52);
    rail(k,pts[0],pts.at(-1),11.48,1.32);
    const side=i===0?-Math.PI/2:Math.PI/2;
    for(const j of [0,2]){
      const q=at(pts[j],side,0,1.68);
      rod(k,pts[j],q,7.64,7.64,.68,H.bronze);
      wheel(k,q,7.64,1.91,side,18);
    }
    bowl(k,[15.08*s,-193.77],.89);
    k.ring(posts[i],4.33,.19,.026,.005,H.brass,0,360,40);
    const q=posts[i];
    pier(k,q,0,5.12,2.67);
    motion(k,q,7.78,0,'turn',.18*s,()=>armillary(k,q,7.78,2.81));
  }
}

// The far blade at Six is edge-on from here. To its left and right
// the two branches of the dial continue out into the bank of cloud.
export function noonBack(k) {
  k.box([0,249],29,17,-24,18,H.base);
  k.fit?.decks.push({P:box2([0,249],29,17),y:-6});
  course(k,[0,249],0,-6.1,30.2,18.5,1.43);
  const p=[0,249];
  k.section(p,Math.PI/2,[[-6.1,-4.78],[6.1,-4.78],[4.29,8.37]],.95,H.ink);
  for(const s of both) {
    const a=rad(28*s),q=[s*81.43,-157.83];
    viaduct(k,q,a,8,76,7.46,11.26,16.84,2.33);
    const top=at(q,a,s*28.5);
    dome(k,top,28.08,3.37);
  }
}
export const noonRooms={
  'eleventh-landing':eleven,'west-chime-court':chimes,'east-chime-court':chimes,
  'missing-stone-vault':stoneVault,'sun-stair-landing':apron,'west-tower-ledge':towerLedge,
  'noon-forecourt':forecourt,'noon-threshold':threshold,
};
export const noonRoads={'p-apron-noon':stairLamps};
