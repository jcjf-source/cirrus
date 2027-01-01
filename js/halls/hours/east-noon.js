// Noon seen from eleven. The two side routes converge below the sun.
// All the points of its crown survive except the one at twelve.
import {
  H,at,angle,rad,polar,lerp,solid,clock,armillary,hoop,wheel,rod,
  obelisk,orb,column,numeral,box2,motion,turn,
} from './kit.js';
import {
  axes,both,course,pier,archTop,arcade,row,dome,pinnacle,regulator,arc,
  planet,hours,viaduct,opening,threshold as landing,
} from './east-frame.js';
import { sun, gateCase, ties, looseStone } from './east-sun.js';
import { ascent } from './east-ascent.js';
import { bowl } from './east-brazier.js';
import { bastion } from './east-bastion.js';
import { sundial } from './east-meridian.js';
import { hangingBay, outcrop, pendant } from './metalwork.js';
import { rail, rose, seal } from './west-arcades.js';

function rays(k,p,inner,outer,n) {
  for(let i=0;i<n;i++){
    const a=i*360/n;
    const tip=polar(p,i%2?outer*.819:outer,a);
    const point=(r,d)=>polar(p,r,a+d);
    const w=i%2?4.1:6.3;
    const q=point(inner-.227,0);
    for(const s of both){
      const shoulder=point(inner+.063,w*s);
      k.slab([q,shoulder,tip],.027,.01,s<0?H.brass:H.bronze);
      if(!(i%2))k.slab([point(inner+.523,0),point(inner+.451,w*s*.599),
        point(.864*outer,0)],.036,.004,s>0?H.gold:H.copper);
    }
  }
}

// The smaller dials read by a set of twelve chisel marks. On the
// numbered ones the marks move inboard and the hand crosses a rose.
function register(k,p,r,numbered=false,hand=62){
  planet(k,p,r,.029,numbered,hand);
  const pt=(x,u)=>polar(p,x*r,u);
  for(let i=0;i<12;i++){
    const u=i*30;
    if(numbered){
      const q=pt(.183,u),tip=pt(i%3?.318:.494,u);
      for(const s of both)
        k.slab([q,tip,pt(.218,u+s*6.72)],.016,.011,s>0?H.stone:H.brass);
    }else{
      const cardinal=i%3===0;
      k.box(pt(.75,u),r*(cardinal?.051:.021),r*(cardinal?.237:.159),
        .021,.009,cardinal?H.bronze:H.brass,rad(u));
    }
  }
  for(const s of both) {
    k.slab([pt(.667,hand),pt(.683,hand+s*5.43),pt(.892,hand)],.038,.008,
      s>0?H.gold:H.bronze);
    k.slab([pt(.273,hand+180),pt(.345,hand+180+s*11.62),pt(.46,hand+180)],.037,.01,H.bronze);
  }
  k.drum(p,r*.097,.045,.011,H.brass,16,r*.083);
  k.drum(p,r*.057,.055,.008,H.iron,12);
  k.drum(p,r*.034,.062,.011,H.gold,8);
}

function eleven(k) {
  register(k,[0,198],10.61,true);
  outcrop(k,[0,198],k.part.outline,-2.06,17);
  for(const r of [8.13,10.89,11.42,13.5])k.ring([0,198],r,.18,.022,.004,H.brass,0,360,56);
  for(const s of both){
    const p=[s*17.1,198];
    k.ring(p,4.2,.29,.029,.01,H.brass,0,360,24);
    const tone=s<0?H.blue:H.copper,cut=s<0?0:15;
    k.ring(p,3.88,.92,.022,.005,tone,cut,360-cut,48);
    numeral(k,p,s<0?9:3,3.18,0,.032,tone);
    // Two open bell bays flank the view from Eleven to the stair.
    const pts=[[s*11.84,182.97],[s*21.46,182.97]];
    arcade(k,pts,13.64,2.36,3.12);
    rail(k,...pts,13.63,1.43);
    const axis=[s*16.65,182.97];
    arc(k,axis,0,8.546,4.096,3.91,.166,2.714,H.brass,-90,90,20);
    for(let j=-4;j<=4;j++){
      const t=j*19;
      arc(k,axis,0,8.546,4.513,4.337,.401,2.537,H.marble,t-8.46,t+8.46,3);
    }
    pendant(k,axis,12.54,6.83,1.44);
    for(const q of pts) {
      pinnacle(k,q,13.64,1.41);
      const inset=at(q,0,0,1.224);
      k.box(inset,.82,.241,1.126,6.593,H.stone);
      k.section(at(q,0,0,1.36),0,[[-.237,3.956],[0,1.451],
        [.237,3.956],[0,6.281]],.192,H.brass);
      for(const h of [1.16,6.766])k.box(inset,1.441,.465,h,.285,H.bronze);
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

function bell(k,q,h,r,i,a){
  const f=(x,z=0)=>at(q,a,r*x,r*z);
  // A hollow cup with a rolled lip. The clapper pivots in the throat
  // and the two crown staples carry the weight of the casting.
  turn(k,q,h,[
    [.791,.606,H.bronze],[.324,.881,H.bronze],[.061,1.141,H.brass],
    [0,1.288,H.gold],[.115,1.36,H.brass],[.209,1.317,H.bronze],
    [.256,1.236,H.gold],[.322,1.141,H.brass],[.517,.987,H.bronze],
    [.567,.956,H.brass],[1.041,.761,H.brass],[1.397,.688,H.bronze],
    [1.466,.724,H.gold],[1.539,.727,H.brass],[1.617,.636,H.bronze],[1.734,.249],
  ].map(([y,w,c])=>[y*r,w*r,c]),24,a);
  k.record(q,r*2.741,r*2.741,h,r*1.735,a,H.brass,'bell');
  k.drum(q,r*.637,h+.766*r,.144*r,H.bronze,16);
  k.drum(q,r*.278,h+1.689*r,.22*r,H.brass,12,r*.237);
  k.drum(q,.137,h,r*.81,H.bronze,8);
  for(const s of both){
    const p=f(s*.228);
    hoop(k,p,h+1.919*r,.314*r,.117*r,.154*r,H.brass,a,0,360,16);
    k.box(f(s*.288),.521*r,.214*r,h+2.121*r,.183*r,H.bronze,a);
  }
  for(let j=0;j<12;j++){
    const u=a+j*Math.PI/6;
    const p=at(q,u,.871*r);
    k.section(p,u+Math.PI/2,[[-.118*r,h+.842*r],[0,h+.629*r],
      [.118*r,h+.842*r],[0,h+1.086*r]],.106*r,H.brass);
  }
  motion(k,q,h,a,'swing',1.73+i*.17,()=>{
    rod(k,q,q,h,h-1.28,.16,H.bronze);
    orb(k,q,h-1.28,.39);
    k.drum(q,.317,h-1.473,.157,H.bronze,12,.451);
    k.drum(q,.056,h-1.933,.347,H.brass,8,.142);
  },i*1.21,.42);
}

// A brass scale inside a blue recess, just clear of the swing. The
// solar marks on the narrow sides sit above the working wheels.
function solarCase(k,p,a,s,swing){
  regulator(k,p,a,s,{works:true,swing});
  const f=(x,z=0)=>at(p,a,x*s,z*s);
  const block=(x,z,w,d,y,h,c)=>k.box(f(x,z),w*s,d*s,y*s,h*s,c,a);
  block(0,1.831,3.911,1.085,.951,.43,H.slate);
  block(0,1.841,3.962,1.174,1.349,.117,H.brass);
  for(let j=-5;j<=5;j++){
    const q=f(.318*j,2.391),high=j%5===0;
    k.box(q,s*(high?.099:.069),.077*s,s*(high?.991:1.117),s*(high?.371:.242),
      high?H.gold:H.brass,a);
  }
  for(const v of both){
    const x=2.391*v;
    for(const h of [1.057,6.389]){
      block(x,2.359,1.117,.442,h,.263,H.marble);
      block(x,2.36,1.074,.473,h+.261,.142,H.bronze);
    }
    block(x,2.383,.117,.144,1.684,4.464,H.brass);
    block(2.671*v,2.309,.199,.267,9.57,5.297,H.stone);
    for(const h of [9.527,14.239])block(x,2.341,.883,.268,h,.388,H.brass);
    const u=a+v*Math.PI/2,x0=v*2.827;
    block(x0,1.213,.237,1.872,9.526,5.347,H.pale);
    block(x0,1.205,.267,1.261,9.863,4.687,H.slate);
    for(const z of [.409,2.011])block(x0,z,.358,.227,9.498,5.404,H.marble);
    const q=f(2.986*v,1.171);
    hoop(k,q,12.197*s,.798*s,.139*s,.206*s,H.brass,u,0,360,20);
    for(let i=0;i<8;i++){
      const theta=i*Math.PI/4;
      const point=(r,b)=>[s*r*Math.sin(theta+b),s*(12.197+r*Math.cos(theta+b))];
      k.section(q,u,[point(.147,0),point(.256,.414),point(i%4?.639:1.917,0),
        point(.256,-.414)],.147*s,i%2?H.gold:H.brass);
    }
  }
}

function chimes(k) {
  const {x,z}=k.part,s=Math.sign(x),p=[x,z];
  const a=s>0?Math.PI/2:-Math.PI/2;
  register(k,p,10.1,true,s*90);
  // When the high landmarks leave the camera, follow III to the
  // broken clock and IX to the four bells on the opposite side.
  if(s>0){
    k.ring(p,5.73,1.29,.021,.006,H.copper,15,345,44);
    for(let i=1;i<12;i++){
      const a=30*i,q=r=>polar(p,r,a);
      for(const v of both)k.slab([q(4.27),polar(p,5.05,a+v*5),q(5.74)],
        .027,.004,v>0?H.gold:H.brass);
    }
  }else{
    k.ring(p,5.73,1.43,.021,.006,H.blue,0,360,48);
    for(let i=0;i<4;i++){
      const a=i*90+45,t=axes(polar(p,5.1,a),rad(a));
      k.drum(t(0,-.31),.35,.027,.005,H.gold,12);
      k.slab([t(-.35,-.31),t(.35,-.31),t(.59,.33),t(-.59,.33)],.027,.006,H.brass);
      k.box(t(0,.33),1.33,.14,.033,.004,H.gold,rad(a));
      k.drum(t(0,.45),.16,.027,.005,H.gold,10);
    }
  }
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
      bell(k,q,h,r,i,a);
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
      k.box(t(j*4.9,2.059),.427,.293,13.333,6.286,H.white,a);
      for(const y of [13.64,19.26])k.box(t(j*4.9,2.08),1.318,.439,y,.291,H.brass,a);
      for(const v of both){
        const low=t(.313*j,v*1.711),high=t(1.279*j,v*1.711);
        rod(k,low,high,15.967,19.808,.134,H.bronze);
      }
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
  solarCase(k,q,0,.88,s<0);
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
  looseStone(k,p,a);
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
  register(k,[166,102],3.71);
  for(const r of [4.24,5.12])k.ring([166,102],r,.19,.025,.004,H.brass,0,360,32);
}

function apron(k) {
  const p=[0,16];
  outcrop(k,p,k.part.outline,-2.12,21);
  sundial(k,p);
  for(const s of both){
    // Welcome each diagonal flight with its own pair of braziers.
    // Their plinths flank the entire flight, including its outer treads.
    const road=s<0?'p-west-apron':'p-east-apron';
    const {t,a}=landing(k,road,10,true), posts=both.map(v=>t(v*8.52));
    opening(k,road,...posts);
    for(const q of posts)bowl(k,q,1,0,a);
    const q=[s*37.13,16];
    solarCase(k,q,s*Math.PI/2,1.11,true);
    const rosette=[25*s,16];
    register(k,rosette,5.04);
    for(const r of [5.6,6.14,8.59])k.ring(rosette,r,.19,.026,.005,H.bronze,0,360,40);
    k.bar([30*s,16],[36*s,16],.68,.021,.004,H.brass);
  }
  const posts=both.map(s=>[10.23*s,-2.24]);
  opening(k,'p-apron-noon',...posts);
  for(const q of posts)bowl(k,q,1.15);
}

function stairLamps(k,b) {
  ascent(k,b);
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
      for(const v of both){
        const q=at(p,a,v*1.117,s*1.544);
        k.box(q,.297,.271,h-3.074,2.431,H.stone,a);
        rod(k,q,at(p,a,0,s*1.538),h-2.79,h-.932,.199,H.brass);
      }
      k.box(p,3.148,3.173,h-3.247,.284,H.bronze,a);
      // Knees braced against the stone fascia below the lamp.
      const q=pos(t,s*(b.w-.6));
      rod(k,q,p,h-3.71,h-.47,.82,H.stone,1.36);
      k.box(q,1.66,1.56,h-4.06,3.11,H.bronze,a);
    }
  }
}

function towerLedge(k) {
  const p=[-99.3,-50.7];
  solarCase(k,p,-Math.PI/2,1.24,true);
  register(k,[-83.63,p[1]],6.31);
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

function gate(floor) {
  const p=[0,-135],t=axes(p,0);
  // Two masonry piers with a full sixteen metres clear between them.
  const posts=both.map(s=>t(11.54*s));
  opening(floor,'p-noon-thresh',...posts);
  // Each clock case, brace and tie uses the shared datum above the
  // plinths. The masonry on the approach stays at forecourt level.
  const rise=4,k=Object.create(floor);
  k.y=floor.y+rise;
  for(const [i,s] of both.entries()) {
    const q=posts[i];
    solid(floor,t(11.54*s,.06),7.02,8.12);
    floor.box(q,7.02,8,0,.67,H.base);
    floor.box(q,6.56,7.28,.66,rise-.66,H.stone);
    for(const side of both){
      for(const j of both)
        floor.box(t(11.54*s+j*2.31,side*3.6),1.12,.72,.65,rise-.65,H.marble);
      const plaque=t(11.54*s,side*3.68);
      floor.box(plaque,3.41,.22,.94,rise-1.36,H.slate);
      hoop(floor,t(11.54*s,side*3.82),rise*.57,1.1,.14,.176,H.brass);
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4;
        const point=(r,b=0)=>[r*Math.sin(a+b),rise*.57+r*Math.cos(a+b)];
        floor.section(t(11.54*s,side*3.83),0,[point(.22,-.61),point(.88),point(.22,.61)],.13,H.gold);
      }
    }
    course(floor,q,0,rise-.33,7.02,8,.33);
    k.box(q,6.96,7.87,0,.77,H.base);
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
    bastion(floor,wing,s,t(14.74*s),rise);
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
    gateCase(k,q);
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
  ties(k,p);
}

// The octagonal dial has eight pale roads. Dark bronze fills the
// intervals between the roads and stops at the hour track.
function solarFloor(k,p,r) {
  for(let i=0;i<8;i++){
    const a=i*45;
    const q=polar(p,r*1.11,a);
    k.ring(p,r*1.26,.238*r,.016,.004,H.iron,a+8,a+37,9);
    k.ring(p,r*1.24,.202*r,.02,.004,H.bronze,a+9,a+36,9);
    k.ring(p,r*1.247,.023*r,.024,.004,H.brass,a+9,a+36,9);
    for(let step=0;step<7;step++){
      const t=a+10.5+4*step;
      k.box(polar(p,r*1.142,t),.016*r,r*.157,.024,.004,H.bronze,rad(t));
    }
    // A bronze lozenge marks the middle of each of the eight
    // crossing stones. It points along the axis of the approach.
    k.box(q,r*.247,r*.23,.024,.004,H.marble,rad(a));
    const seal=(u,v)=>[[u,0],[0,v],[-u,0],[0,-v]].map(([x,z])=>at(q,rad(a),x*r,z*r));
    k.slab(seal(.061,.083),.027,.007,H.bronze);
    k.slab(seal(.048,.064),.033,.007,H.brass);
    k.slab(seal(.027,.046),.039,.006,H.pale);
    for(const v of both){
      const u=rad(a+22.5+v*10.5);
      k.box(at(p,u,0,-1.142*r),.156,.187*r,.029,.013,H.brass,u);
    }
    for(const s of both)k.box(at(q,rad(a),s*r*.119),.137,.25*r,.028,.006,H.brass,rad(a));
  }
  for(const [f,w] of [[1.28,.022],[1.024,.013],[.692,.018],[.351,.033],[.317,.012]])
    k.ring(p,r*f,r*w,.028,.004,H.bronze,0,360,88);
  rays(k,p,.367*r,.671*r,16);
  k.drum(p,r*.308,.018,.007,H.ink,48);
  seal(k,p,r*.299,28);
  k.drum(p,r*.109,.025,.007,H.bronze,24);
  k.drum(p,r*.089,.044,.009,H.brass,24,r*.083);
  k.drum(p,r*.072,.052,.006,H.pale,16);
  k.drum(p,r*.039,.057,.011,H.gold,12);
  for(let i=0;i<8;i++){
    const a=i*45;
    const bolt=polar(p,r*.214,a);
    k.drum(bolt,.261,.034,.012,H.bronze,8,.212,rad(a));
    k.drum(bolt,.157,.045,.011,H.gold,8,.128,rad(a));
    for(const s of both)k.bar(polar(p,.127*r,a),polar(p,.173*r,a+22.5*s),.158,.031,.009,H.brass);
  }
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
    register(k,sealPt,4.04);
    k.ring(sealPt,4.62,.23,.038,.005,H.bronze,0,360,40);
    k.ring(sealPt,4.26,.098,.038,.005,H.brass,0,360,40);
  }
}

function threshold(k) {
  register(k,[0,-202],9.71,true);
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
    pier(k,q,0,4.736,2.67);
    // The two globes turn above collars cut with the four quarters.
    turn(k,q,4.733,[[0,1.137,H.bronze],[.167,1.179,H.brass],
      [.259,1.144,H.bronze],[.311,.624,H.iron],[.339,.388]],24);
    k.record(q,2.358,2.358,4.733,.339,0,H.brass,'armillary bearing');
    for(let j=0;j<4;j++){
      const u=rad(j*90),panel=at(q,u,0,1.041);
      k.box(panel,1.01,.159,1.18,2.721,H.stone,u);
      k.section(at(q,u,0,1.124),u,[[0,1.358],[.361,2.621],[0,3.727],
        [-.361,2.621]],.149,H.brass);
      k.box(panel,1.61,.391,1.172,.218,H.bronze,u);
    }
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
