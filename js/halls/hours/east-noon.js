// Noon seen from eleven. The two side routes converge below the sun.
// All the points of its crown survive except the one at twelve.
import {
  H,at,angle,rad,polar,lerp,solid,clock,armillary,hoop,wheel,rod,
  obelisk,orb,column,numeral,box2,
} from './kit.js';
import {
  axes,both,course,pier,archTop,arcade,row,dome,pinnacle,regulator,arc,
  planet,hours,viaduct,opening,threshold as landing,
} from './east-frame.js';

function bowl(k,p,s=1,y=0,a=0) {
  k.box(p,2.31*s,2.31*s,y,.39*s,H.stone,a);
  k.box(p,1.91*s,1.91*s,y+.37*s,.99*s,H.pale,a);
  course(k,p,a,y+1.34*s,2.21*s,2.21*s,.33*s);
  k.drum(p,.72*s,y+1.66*s,.36*s,H.bronze,10,.61*s);
  k.drum(p,.68*s,y+2.01*s,.59*s,H.bronze,12,1.27*s);
  k.drum(p,1.28*s,y+2.59*s,.16*s,H.brass,12,1.23*s);
  k.drum(p,1.17*s,y+2.73*s,.06*s,H.ink,12);
  if(!y)solid(k,p,2.45*s,2.45*s,a);
  const layer=k.layer;
  k.layer='light';
  k.drum(p,1.06*s,y+2.78*s,.32*s,H.gold,9,.66*s);
  for(const [x,v,h,r] of [[0,0,1.68,.56],[-.47,.15,.92,.37],[.39,-.33,1.08,.35]]){
    const q=at(p,0,x*s,v*s);
    k.drum(q,r*s,y+2.93*s,h*s,H.light,6,.024*s);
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
  rim(.762,.057,.133,H.gold);
  rim(.54,.078,.104,H.bronze);
  rim(.439,.024,.126,H.gold);
  const sky=(t,u,q=0)=>[(u*Math.sin(t)+q*Math.cos(t))*r,h+(u*Math.cos(t)-q*Math.sin(t))*r];
  for(let i=1;i<24;i++) {
    const v=rad(15*i);
    const end=sky(v,.937);
    rod(k,p,f(end[0]),h,end[1],r*(i%2?.025:.044),H.brass,.08*r);
    if(i>6&&i<18)continue;
    const bright=i%2===0;
    // Alternate long straight rays with shorter flame-shaped points.
    const L=bright?1.26:1.146;
    const ray=(l,q)=>sky(v,l,q);
    if(bright)k.section(p,0,[ray(.98,-.047),ray(.98,.047),ray(L,0)],.079*r,H.gold);
    else {
      k.section(p,0,[ray(.98,-.037),ray(.98,.037),ray(1.076,.043),ray(1.076,0)],.065*r,H.brass);
      k.section(p,0,[ray(1.076,0),ray(1.076,.043),ray(L,-.028)],.065*r,H.gold);
    }
  }
  k.drum(p,.139*r,h-.128*r,.259*r,H.bronze,12);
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
  for(const s of both){
    const p=[s*17.1,198];
    k.ring(p,4.2,.29,.029,.01,H.brass,0,360,24);
    numeral(k,p,s<0?9:3,3.18);
    obelisk(k,[s*12.3,182.97],10.85,2.34);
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
    for(let i=1;i<posts.length;i++){
      const q=lerp(posts[i-1],posts[i],.5),h=4.61+i*.84,r=1.06+i*.08;
      k.drum(q,.16,h,14.43-h,H.iron,7);
      k.drum(q,1.38*r,h,.48,H.brass,10,r);
      k.drum(q,r,h+.47,r*1.33,H.bronze,10,.63*r);
      k.drum(q,.64*r,h+.44+r*1.32,.34,H.brass,10,.27*r);
      orb(k,q,h-.14,.36);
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
    k.box(q,11.2,3.41,13.12,6.74,H.blue,a);
    const face=t(0,1.9);
    clock(k,face,15.98,4.12,a,true);
    for(const j of both){
      k.box(t(j*4.9),1,4,12.94,7.82,H.pale,a);
      pinnacle(k,t(j*4.9),20.74,1.1,a);
      wheel(k,t(j*6.35,1.78),14.77,2.44,a,19);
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
  for(const s of both){
    arc(k,p,a,.86,8.57,8.92,1.05,1.03,H.bronze,s<0?-90:15,s<0?-15:90);
    const block=q(8.11*s);
    pier(k,block,a,1.61,1.91);
    bowl(k,[164,102+7*s],.76);
  }
  planet(k,[166,102],3.71);
}

function apron(k) {
  const p=[0,16];
  hours(k,p,12.61,1.6);
  rays(k,p,4.27,9.73,12);
  for(const s of both){
    // Welcome each diagonal flight with its own pair of braziers.
    // Their plinths flank the entire flight, including its outer treads.
    const road=s<0?'p-west-apron':'p-east-apron';
    const {t,a}=landing(k,road,10,true), posts=both.map(v=>t(v*8.52));
    opening(k,road,...posts);
    for(const q of posts)bowl(k,q,1,0,a);
    const q=[s*37.13,16];
    regulator(k,q,s*Math.PI/2,1.11,{works:true,swing:true});
    planet(k,[25*s,16],5.04);
  }
  const posts=both.map(s=>[10.23*s,-2.24]);
  opening(k,'p-apron-noon',...posts);
  for(const q of posts)bowl(k,q,1.15);
}

function stairLamps(k,b) {
  const a=angle(b.A,b.C),pos=axes(b.A,a);
  for(const x of [.09,.31,.68,.91]){
    const t=b.s0+(b.s1-b.s0)*x;
    const [s0,s1,y,z]=b.parts.find(([u,v])=>t>=u&&t<=v);
    const h=y+(z-y)*(t-s0)/(s1-s0);
    for(const s of both){
      const p=pos(t,s*(b.w+1.44));
      k.box(p,3.06,3.1,h-3.32,3.34,H.base,a);
      k.box(p,3.34,3.44,h-.57,.59,H.stone,a);
      bowl(k,p,1.05,h);
    }
  }
}

function towerLedge(k) {
  const p=[-99.3,-50.7];
  regulator(k,p,-Math.PI/2,1.24,{works:true,swing:true});
  planet(k,[-83.63,p[1]],6.31);
  for(const s of both) {
    bowl(k,[-90.11,p[1]+s*11.7],.77);
    obelisk(k,[p[0]+s*4,-38.11],7.46,1.3);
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
    const wing=[s*27,-123.3];
    dome(k,q,15.32,2.43);
    k.box(t(11.54*s,2.81),2.96,.54,1.46,8.73,H.slate);
    rod(k,t(11.54*s,3.33),t(11.54*s,3.33),9.71,5,.25,H.brass);
    orb(k,t(11.54*s,3.33),4.87,1.1);
    for(const j of both)k.box(t(11.54*s+1.46*j,3.11),.29,.22,1.54,8.9,H.bronze);
    const a=rad(15*s);
    regulator(k,wing,a,1.19,{missing:s>0,swing:true,works:true});
    // Run each aisle into the inside shoulder of its own clock tower.
    const first=t(14.7*s),last=at(wing,a,-s*3.77);
    arcade(k,row(first,last,2),8.46,1.66,2.16);
    rod(k,t(13.07*s),last,11.82,8.44,.92,H.stone,1.94);
    wheel(k,t(14.2*s,.66),11.2,2.94,0,20,H.copper);
    const face=t(s*11.54,3.7);
    clock(k,face,12.9,1.56,0,s>0);
  }
  arc(k,p,0,4.83,9.62,6.69,1.49,5.49,H.marble,-90,90,26);
  arc(k,p,0,4.83,8.34,5.47,.26,5.84,H.brass,-90,90,26);
  // A recessed socket beneath the sun holds the axle on both cheeks.
  for(const s of both) {
    rod(k,t(10.3*s),t(0),13.85,13.85,.89,H.bronze,1.39);
    rod(k,t(8.61*s),t(0),11.2,12.74,.67,H.brass,1.28);
    wheel(k,t(7.71*s),13.1,2.37,0,18,H.bronze);
  }
  sun(k,p,13.85,6.35);
}

function forecourt(k) {
  gate(k);
  const p=[0,-108];
  hours(k,p,15.51,2.11);
  rays(k,p,6.5,11.86,12);
  for(const s of both) {
    const x=22.41*s;
    for(const z of [-117.8,-87.23])bowl(k,[x,z],1.22);
    bowl(k,[s*11.13,-79.27],.94);
    bowl(k,[s*32.15,-108],.84);
    planet(k,[s*26.64,-108],4.47);
  }
}

function threshold(k) {
  planet(k,[0,-202],9.71,.029,true);
  const posts=both.map(s=>[13.91*s,-214]);
  opening(k,'p-noon-thresh',...posts);
  for(const [i,s] of both.entries()) {
    const pts=row([s*20.73,-192.77],[s*20.73,-218.84],3);
    arcade(k,pts,11.51,2.24,2.8);
    const p=pts[1];
    dome(k,p,11.48,1.52);
    const q=posts[i];
    pier(k,q,0,5.12,2.67);
    armillary(k,q,7.78,2.81);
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
