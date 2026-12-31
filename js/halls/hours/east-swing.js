// The paired routes play the same interval in reverse. Each has a
// hanging note, a half gallery, and a sight of the other pendulum.
import {
  H,rad,at,polar,angle,rod,hoop,wheel,clock,armillary,obelisk,
  motion,weight,
} from './kit.js';
import {
  both,axes,course,pier,archTop,arcade,row,dome,pinnacle,regulator,arc,
  girder,planet,hours,pad,drop,viaduct,threshold,opening,
} from './east-frame.js';

function doubleRod(k,p,h,l,r,a,phase,amp=.245) {
  motion(k,p,h,a,'swing',.99,()=>{
    weight(k,p,h,l,r,a);
    // Bronze tie bars either side of the central rod and a short
    // tapered end below the bob, as seen in the side elevation.
    for(const s of both) {
      const q=at(p,a,.246*r*s);
      rod(k,q,q,h-.55*r,h-l+.57*r,.11*r,H.brass);
    }
    for(const y of [h-.6*r,h-l*.49,h-l+1.27*r]) {
      k.box(p,.82*r,.34*r,y,.148*r,H.bronze,a);
      k.box(p,.79*r,.39*r,y+.06*r,.052*r,H.gold,a);
    }
    k.drum(p,.037*r,h-l-r*1.45,.51*r,H.gold,6,.21*r,a);
  },phase,amp);
}

function spindle(k,p,a,phase) {
  const q=at(p,a,0,1.84);
  rod(k,p,q,11.31,11.31,.71,H.bronze);
  wheel(k,at(p,a,0,1.34),11.31,1.91,a,20);
  doubleRod(k,q,11.31,5.16,1.03,a,phase,.49);
}

function vestibule(k) {
  // The two flights part under one lintel, on the approach from
  // the landing. Each small dial picks up one of their bearings.
  const p=[191,0], a=rad(-90), t=axes(p,a);
  const posts=both.map(s=>t(15.11*s));
  k.fit?.openings.push({what:k.part.id,a:[202,0],b:[172,0],left:posts[0],right:posts[1]});
  for(const [i,s] of both.entries()){
    regulator(k,posts[i],a,.94,{works:true});
    spindle(k,t(-6.61*s),a,s>0?0:1.09);
    const road=k.c.lay.road(s>0?'p-hub-south':'p-hub-north');
    planet(k,at(road.A,angle(road.A,road.C),15.3),2.56);
    obelisk(k,[203,s*14.67],6.16,1.83);
  }
  girder(k,p,a,10.77,28.38,1.62,1.65,14);
  planet(k,[194,0],6.26,.029,true);
}

function counterArc(k) {
  const {x,z}=k.part,s=Math.sign(z);
  const atA=t=>[x+26.1*Math.sin(rad(t)),z+s*18.56*Math.cos(rad(t))];
  const a=s<0?0:Math.PI;
  for(const v of both){
    const pts=[16,34,54,73].map(u=>atA(v*u));
    arcade(k,pts,12.85,1.94,2.31);
    // The second pier carries the pivot perpendicular to its own
    // chord. Its neighbour on the other arc is an exact reflection.
    const p=pts[1], face=a+angle(pts[0],pts[2])+(v<0?Math.PI:0);
    const pin=at(p,face,0,2.55);
    rod(k,p,pin,11.19,11.19,.52,H.bronze);
    wheel(k,at(p,face,0,1.43),11.19,2.24,face,17);
    doubleRod(k,pin,11.19,5.63,1.17,face,v>0?.42:1.43,.42);
    planet(k,[x+v*14.61,z+s*6.12],3.38);
    const end=atA(v*73);
    dome(k,end,12.85,1.53,face);
  }
  if(s>0){
    // The passage into Beat-box lies under the small regulator.
    const left=atA(-16),right=atA(16),q=[x,left[1]];
    opening(k,'p-south-vault',left,right);
    archTop(k,q,a,right[0]-left[0],12.47,2.09,5.72,2.04);
    course(k,q,a,12.45,16.51,2.51,.72);
    clock(k,at(q,a,0,1.36),11.72,2.66,a);
  } else {
    regulator(k,[86,-104.4],0,.93,{swing:true});
  }
  planet(k,[x,z],9.16,.029,true);
}

function resonator(k) {
  // Tuned chime tubes are cut in steps; each bank hangs from a single
  // pin across two supports. A third, shorter, set protects the cache.
  for(const s of both){
    const x=86+s*8.8;
    for(const z of [145.64,158.3])pier(k,[x,z],Math.PI/2,8.15,1.62,1.81);
    girder(k,[x,152],Math.PI/2,7.73,14.12,1.17,1.34,9);
    for(let j=0;j<7;j++){
      const p=[x,147.06+1.64*j],h=1.95+(s>0?j:6-j)*.41;
      k.drum(p,.153,7.13,.96,H.iron,8);
      k.drum(p,.43,7.37-h,h,H.brass,10);
      k.drum(p,.57,7.18-h,.26,H.bronze,10);
      k.drum(p,.31,7.17-h,.08,H.dark,10);
    }
    const p=[86+3.28*s,160.47];
    pier(k,p,0,4.81,1.53);
    wheel(k,p,5.83,2.31,0,18);
  }
  planet(k,[86,152],4.21);
}

function pivotGallery(k) {
  // Each transverse girder lands on the second pair of arcade piers,
  // with the polar bearing held between the two girders.
  const {x,z}=k.part, p=[x,z], bay=8.36, half=15.67;
  for(const s of both){
    const u=x+half*s;
    arcade(k,row([u,z-2*bay],[u,z+2*bay],4),12.49,1.97,2.21);
  }
  for(const d of both){
    const q=[x,z+bay*d];
    girder(k,q,0,11.11,2*half,2.21,1.97,14);
    for(const s of both)spindle(k,at(q,0,7.61*s),d<0?0:Math.PI,s>0?.67:1.72);
    planet(k,[x+8.28*d,z-2.7*d],5.63);
    rod(k,[x,z+d*5.42],q,12.21,12.21,.62,H.iron);
    rod(k,p,p,12.21+d*4.98,12.21+d*5.48,.33,H.brass);
  }
  hoop(k,p,12.21,5.6,.32,.71,H.bronze,Math.PI/2);
  motion(k,p,12.21,0,'turn',.21,()=>armillary(k,p,12.21,5.15));
}

// The boss beam. The course on the two piers sits exactly 13.3 m up.
// Its open-work bridge is behind the pivots so both rods pass in front.
function bearingTower(k,p,s) {
  const f=axes(p,0);
  pad(k,p,4.49,6.27);
  pier(k,p,0,5.37,4,5.76);
  k.box(p,3.31,4.87,5.34,4.5,H.marble);
  for(const v of both) {
    const q=f(0,v*2.47);
    k.box(q,1.77,.14,5.57,2.73,H.slate);
    arc(k,q,0,8.3,.98,.94,.29,.36,H.brass);
    for(const j of both)k.box(f(j*1.21,v*2.46),.46,.58,5.38,4.37,H.white);
  }
  course(k,p,0,9.61,4.01,5.39,.61);
  // An open lantern over the blind recess, with its own little dome.
  for(const v of both) {
    const q=f(0,v*1.54);
    for(const j of both)pier(k,f(j*1.33,v*1.54),0,2.83,.82,.98,10.21);
    archTop(k,q,0,2.66,14.23,1.18,.72,.66);
    for(const j of both)pinnacle(k,f(j*1.54,v*1.66),14.89,.45);
  }
  course(k,p,0,14.2,4.01,4.64,.7);
  dome(k,p,14.88,1.49);
  // Outer cable and its counterpoise in the side view.
  const q=f(1.98*s);
  wheel(k,q,8.18,2.27,0,24,H.bronze);
  const end=f(4.01*s);
  rod(k,q,end,8.18,8.18,.32,H.brass);
  drop(k,end,8.2,3.88,.5);
}

function twinBeam(k) {
  const p=[-58,-29],f=axes(p,0);
  for(const s of both)bearingTower(k,f(s*13),s);
  // The armillary turns inside a stationary yoke. Terminate both
  // trusses at the rim, clear of the rotating bands and polar shaft.
  const height=12.67;
  hoop(k,p,height,4.24,.43,1.94,H.bronze,0,0,360,48);
  for(const s of both) {
    rod(k,p,p,height+3.57*s,height+4.03*s,.39,H.brass);
    girder(k,f(8.28*s),0,12.61,8.44,1.84,2.04,5);
    const range=s<0?[-90,-19.5]:[19.5,90];
    arc(k,p,0,5.44,12.37,7.71,.7,1.71,H.bronze,...range,14);
    arc(k,p,0,5.44,11.84,7.14,.19,1.88,H.brass,...range,14);
    for(let i=1;i<=6;i++) {
      const x=4.6+i*1.05;
      const h=5.44+7.71*Math.sqrt(1-(x/12.37)**2);
      rod(k,f(s*x),f(s*x),h-.2,12.9,.29,H.brass,.44);
    }
    // Pins and bobs remain in the plane of the far edge. Neither their
    // throats nor their sweeps can reach the 40 m play circle.
    const axis=f(8*s),pin=f(8*s,1.97);
    rod(k,axis,pin,13.19,13.19,.76,H.iron);
    wheel(k,f(8*s,1.4),13.19,1.9,0,21,H.brass);
    hoop(k,pin,13.19,.68,.22,.38,H.gold,0,0,360,16);
    // Allow for the whole bob at the outside of its arc, including
    // its rolled rim, between the 8 m pin and the 11 m inner pier edge.
    doubleRod(k,pin,13.19,8.58,1.56,0,s<0?-2.16:0,.145);
  }
  motion(k,p,height,0,'turn',.17,()=>armillary(k,p,height,3.7));
}

function hubDial(k) {
  twinBeam(k);
  const p=[-58,0];
  // Four black returns with their brass lips level with the dial. The
  // centre stays entirely clear for the crossing warnings.
  for(const a of [0,Math.PI/2]){
    k.box(p,57.4,1.93,.028,.005,H.brass,a);
    k.box(p,57.4,1.26,.033,.004,H.dark,a);
    k.box(p,57.4,.29,.037,.005,H.copper,a);
  }
  k.drum(p,2.4,.041,.005,H.brass,24);
  k.drum(p,1.7,.046,.002,H.bronze,24);
  for(let i=0;i<4;i++) {
    const q=polar(p,10.41,i*90+45);
    planet(k,q,4.28);
  }
  hours(k,p,17.22,2.14,15);
  // Match the two short colonnades across the dial, in the gaps
  // between the approach mouths. Leave the entire south rim low.
  for(const s of both) {
    const pts=[73,88].map(n=>polar(p,30.15,n*s));
    arcade(k,pts,9.8,1.94);
    dome(k,pts[1],9.78,1.42,angle(...pts));
  }
}

function tower(k) {
  const p=[-144,-78.21],t=axes(p,0);
  regulator(k,p,0,1.24,{swing:true,works:true});
  for(const s of both) {
    archTop(k,t(s*7.6),0,8.8,10.1,2.41,3.37,2.01);
    const q=t(s*12);
    pier(k,q,0,6.25,2.13,2.76);
    pinnacle(k,q,6.21,.96);
  }
  arcade(k,row([-162.43,-77.8],[-162.43,-57.33],3),10.4,1.65);
  planet(k,[-144,-64],6.94,.029,true);
  obelisk(k,[-134.18,-56.49],4.53,1.85);
}

function escapement(k) {
  const exit=k.c.lay.items.get('ex-h7'),p=[exit.x,exit.y],a=Math.PI/2,f=axes(p,a);
  k.fit?.openings.push({what:k.part.id,a:[-182,42],b:p,left:f(-10.61),right:f(10.61)});
  for(const s of both) {
    const q=f(10.61*s);
    pier(k,q,a,9.51,2.93,2.46);
    k.box(q,2.47,2.37,9.5,.53,H.pale,a);
  }
  arc(k,p,a,9.72,11.58,10.01,1.95,2.26,H.marble,-90,45,21);
  arc(k,p,a,9.72,10.03,8.45,.27,2.44,H.brass,-90,45,21);
  arc(k,p,a,9.72,11.58,10.01,1.95,2.26,H.marble,60,90,6);
  arc(k,p,a,9.72,10.03,8.45,.27,2.44,H.brass,60,90,6);
  const road='p-dial-exit', entry=threshold(k,road,10.4,true);
  const posts=both.map(s=>entry.t(s*10.11));
  opening(k,road,...posts);
  for(const q of posts)obelisk(k,q,5.15,1.53,entry.a);
  planet(k,[-182,42],6.12,.029,true);
}

function bridgeWeights(k,b) {
  const a=angle(b.A,b.C),mid=(b.s0+b.s1)/2;
  for(const v of [-16,16]){
    const p=at(b.A,a,mid+v);
    k.box(p,3.1,2*b.w+1.26,5.57,2.35,H.base,a);
    const shaft=at(p,a,0,b.w+1.2);
    rod(k,p,shaft,6.6,6.6,.78,H.iron);
    wheel(k,shaft,6.61,1.94,a,20);
    drop(k,shaft,6.57,8.43,1.29);
  }
}
export function swingBack(k) {
  for(const s of both){
    const p=[54,s*193],a=rad(11*s);
    viaduct(k,p,a,8,90,9.12,5.8,18.26,2.22);
  }
}

export const swingRooms={
  'hub-vestibule':vestibule,'north-arc':counterArc,'south-arc':counterArc,'beat-box-vault':resonator,
  'pivot-gallery':pivotGallery,'hub-dial':hubDial,'west-gate-tower':tower,'escapement-exit':escapement,
};
export const swingRoads={'the-long-swing/p-dial-exit':bridgeWeights};
