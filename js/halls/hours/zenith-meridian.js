// Meridian. The three flights expose the same gold disc at different
// heights. Its bronze axle stays above the walk through to the cradle.
import {
  H, at, rad, angle, polar, box2, arch, column, obelisk, hoop, motion,
  orb, armillary, wheel, glass, weight, numeral, clock, rod, solid,
} from './kit.js';
import { arcade, pier, mount, compass, crown, station, stanchion, threshold, terminal, gateway, opening } from './zenith-instruments.js';

const east=Math.PI/2;

function instrument(k,p,r,a=0) {
  mount(k,p,r*.8,r*.95,a);
  const y=r*1.95;
  motion(k,p,y,a,'turn',.155,()=>armillary(k,p,y,r,a));
  k.ring(p,r*1.27,.12,.029,.009,H.brass,0,360,32);
}

function fork(k,gate,span,h) {
  const {p,a}=gate;
  gateway(k,gate,span,h,2.08,1.91);
  const y=h-4.5;
  hoop(k,p,y,2.94,.39,1,H.bronze,a);
  for(const s of [-1,1]){
    const q=at(p,a,span*s/2);
    k.drum(q,.71,h-(span+1.91)/2,.56,H.brass,10);
    k.drum(q,.52,h-(span+1.91)/2+.56,2.43,H.gold,10,.02);
  }
  rod(k,at(p,a,-2.8),at(p,a,2.8),y,y,.16,H.brass);
  armillary(k,p,y,2.52,a);
}

function shade(k,p,a,r) {
  const y=12;
  k.box(p,.58,.55,0,y+1,H.bronze,a);
  solid(k,p,1.85,1.85,a);
  k.drum(p,.92,0,1.1,H.marble,8,.67,a);
  k.drum(p,.58,1.1,.23,H.brass,8,.58,a);
  k.drum(p,.62,y,.43,H.gold,8,.03,a);
  // A short axle carries the wheel clear of its upright.
  const hub=at(p,a,0,1.19);
  rod(k,p,hub,y-r,y-r,.5,H.bronze);
  motion(k,hub,y-r,a,'spin',-.085,()=>wheel(k,hub,y-r,r,a,30));
}

// A sight tube on a trunnion. The open, graduated circles line up on the
// secret screen at the other end of the passage.
function observatory(k) {
  const p=[174,92],a=east;
  mount(k,p,2.39,3.61,a);
  const y=5.42;
  for(const s of [-1,1]){
    const q=at(p,a,1.1*s);
    rod(k,p,q,3.32,y,.37,H.bronze);
    orb(k,q,y,.34,a,H.gold);
  }
  for(const [z,r,d] of [[-1.9,2.97,.45],[0,2.24,.78],[2.6,1.85,.41],[4.4,.94,.33]]){
    const q=at(p,a,0,z);
    hoop(k,q,y,r,.22,d,H.brass,a);
    hoop(k,q,y,r-.19,.11,d*.72,H.glass,a);
    for(const s of [-1,1])rod(k,p,at(q,a,s*r),y,y,.13,H.bronze);
  }
  hoop(k,p,y,3.45,.15,.62,H.gold,a+1.14);
  orb(k,p,y,.91,a,H.glass);
  for(let i=0;i<10;i++){
    const q=polar([164,92],12.55,18+i*36);
    if(i!==2&&i!==7)column(k,q,8.2,.47,0,rad(18+i*36));
  }
  k.ring([164,92],13.12,1.24,8.14,.59,H.marble,0,360,40);
  compass(k,[164,92],7.63,12);
}

function solarWall(k,s) {
  const p=[16+22*s,-172],q=at(p,0,0,-1.25);
  // The foot coincides with the pier zone. Its heel overhangs the cliff.
  k.footing(p,7,10,9);
  k.box(p,7,10,0,1.49,H.base);
  k.box(p,6.48,9.43,1.49,.76,H.pale);
  k.box(q,6,6.85,2.25,20.66,H.marble);
  k.box([q[0],-169.76],4.42,.45,3,18.74,H.shade);
  for(const side of [-1,1]){
    const t=[q[0]+2.5*side,-169.11];
    column(k,t,20.18,.72,2.25);
    k.drum(t,.88,22.43,.52,H.brass);
  }
  for(const [y,w] of [[2.66,1.17],[14.14,.34],[15.07,.91],[22.89,.73]])
    k.box(p,6.86,9.53,y,w,H.pale);
  k.box(p,6.89,9.56,14.96,.19,H.brass);
  const pivot=[q[0],-168.15];
  rod(k,[q[0],-169.76],pivot,14.52,14.52,.33,H.bronze);
  motion(k,pivot,14.52,0,'swing',.82,()=>weight(k,pivot,14.52,8.52,1.44),s===1?0:2,.108);
  glass(k,[q[0],-169.35],15.98,6.87,1.44,.56);
  const Y=s===1?25.4:24.6;
  k.section(p,0,[[-3.24,23.61],[3.24,23.61],[3.24,Y+.38*s],[1,Y-.1],[-3.24,Y-.68*s]],7.32,H.marble);
  // Two diminishing and fractured returns echo the rim of the solar cage.
  for(const [r,w,d,c,o] of [[18.6,3.2,3.8,H.marble,0],[16.4,.51,4.2,H.brass,4],[18.9,.55,4.3,H.pale,-5]]){
    const a=s>0?24+o:-131,b=s>0?130:-39-o;
    hoop(k,[16,-176],15.6,r,w,d,c,0,a,b,22);
  }
  const pl=[16+35.5*s,-173];
  k.footing(pl,5.1,7.1,13);
  pier(k,pl,0,5.1,7.1,15.4);
  k.box([16+29*s,-173],13.3,5.9,-3.9,3.9,H.base);
  const archway=[16+29*s,-173];
  hoop(k,archway,9.2,6.24,1.51,3.8,H.marble,0,-90,90,20);
  hoop(k,archway,9.2,5.07,.22,4.16,H.brass,0,-90,90,20);
  k.box(archway,12.91,4.45,15.25,.72,H.pale);
  k.box(archway,12.96,4.52,15.97,.21,H.brass);
  k.box(archway,13.45,4.86,16.18,.56,H.marble);
  weight(k,archway,15.47,9.83,2.1);
  // Both trains use a 28-tooth driver. Index each pinion half a tooth
  // out and run the same number of teeth past the contact per second.
  for(const [x,y,r,n,dx,rise] of [[18,22,5.34,12,-3.4,1],[32.67,1.58,6.32,16,-3.67,-1]]){
    const pitch=r/28, gap=(28+n-1.6)*pitch;
    const dy=rise*Math.sqrt(gap*gap-dx*dx),phase=-Math.atan2(s*dx,dy);
    const seat=[16+s*(rise>0?22:35.5),-175];
    for(const i of [0,1]){
      const centre=[16+s*(x+i*dx),-179],h=y+i*dy,teeth=i?n:28;
      const axle=at(centre,0,0,1.45),R=pitch*teeth;
      rod(k,axle,seat,h,Math.max(-4,Math.min(h,22)),.71,H.bronze);
      rod(k,centre,axle,h,h,.48,H.iron);
      motion(k,centre,h,0,'spin',(i?-s:s)*.43/R,
        ()=>wheel(k,centre,h,R,0,teeth),phase+i*Math.PI/n);
    }
  }
}

function meridian(k) {
  const p=[16,-176],y=15.6;
  for(const s of [-1,1])solarWall(k,s);
  opening(k,k.c.lay.road('p-merid-cradle'),[16,-172],0,44);
  // A pair of fixed meridians and a spiked crown enclose the freely
  // turning inner gimbal. The horizontal spindle is fixed to the piers.
  rod(k,[-6,-176],[38,-176],y,y,.61,H.bronze,.94);
  for(const [r,w,d,c] of [[14,.92,1.18,H.bronze],[13.81,.3,1.33,H.brass],
    [13.21,.37,1.38,H.gold],[12.78,.88,.83,H.brass],[11.95,.26,.93,H.bronze],
    [10.58,.32,.63,H.brass],[10.27,.19,.68,H.gold]])
    hoop(k,p,y,r,w,d,c,0,-145,145,70);
  for(const s of [-1,1]){
    const q=[16+s*14,-176];
    orb(k,q,y,.95,0,H.brass);
    hoop(k,q,y,.8,.24,1.99,H.gold);
    k.section(q,0,[[-.16,y-.87],[.16,y-.87],[0,y-3.96]],.32,H.gold);
  }
  for(let i=-9;i<=9;i++){
    const a=rad(i*6.5),h=i===0?5.4:i%2?2.63:3.86;
    const v=(r,w)=>[r*Math.sin(a)+w*Math.cos(a),y+r*Math.cos(a)-w*Math.sin(a)];
    for(const s of [-1,1])k.section(p,0,[v(13.93,0),v(13.93,s*.49),v(13.93+h,0)],.43,s<0?H.gold:H.brass);
  }
  for(let i=-19;i<=19;i++){
    const a=rad(i*7.5),q=at(p,0,12.34*Math.sin(a));
    orb(k,q,y+12.34*Math.cos(a),i%2?.13:.27,0,H.bronze);
  }
  hoop(k,p,y,10.36,.62,.6,H.brass,0,0,360,60,rad(47));
  hoop(k,p,y,10.37,.14,.76,H.gold,0,0,360,60,rad(47));
  motion(k,p,y,0,'turn',.12,()=>{
    armillary(k,p,y,8,rad(-25),null);
    orb(k,p,y,2.48,0,H.gold);
    hoop(k,p,y,2.54,.1,.2,H.brass,0,0,360,32,rad(90));
  });

  const c=[16,-142];
  compass(k,c,17.38);
  for(let j=0;j<12;j++)numeral(k,polar(c,19.27,30*j),j||12,2.64,rad(30*j),.03);
  for(const r of [17.85,21.24,21.64])k.ring(c,r,.18,.029,.01,H.bronze,0,360,80);
  motion(k,c,0,0,'turn',.135,()=>{
    const v=(x,z)=>at(c,rad(49),x,z);
    k.slab([v(-.44,7),v(.44,7),v(.31,-13),v(-.31,-13)],.04,.005,H.brass);
    k.slab([v(-.91,-12.97),v(.91,-12.97),v(0,-16)],.04,.005,H.gold);
    k.ring(v(0,7),1.55,.46,.04,.006,H.gold,0,360,20);
  });
}

export const rooms={
  'zenith-vestibule'(k) {
    fork(k,threshold(k,'p-zen-eq',3),17,18);
    arcade(k,[-156,157],0,4,9,14);
    k.box([-156,157],9.6,2.7,14,.64,H.white);
    clock(k,[-156,158.53],14.86,3.49);
    for(const s of [-1,1])obelisk(k,[-156+15*s,190],7.4,1.91);
    compass(k,[-156,174],12);
  },

  'equinox-walk'(k) {
    const bays=arcade(k,[-21,146],0,4,8.88,15.35);
    const [west]=arcade(k,[-63,146],0,1,8.6,15.35);
    gateway(k,threshold(k,'p-eq-ecl',2.6),15,18.6,2.2);
    for(const q of [west,bays[1],bays[3]])instrument(k,at(q,0,0,4.7),3.68);
    for(const x of [-49,-16]) {
      arcade(k,[x,185],Math.PI,2,10,10.83);
      const q=[x,183.8];
      clock(k,q,12.14,2.7,Math.PI);
    }
    for(const s of [-1,1])compass(k,[-34+s*23,166],7.1);
  },

  'solstice-gallery'(k) {
    arcade(k,[110,72.5],0,3,8.12,13.4);
    shade(k,[104,75],0,4.53);
    shade(k,[116,75],0,5.43);
    shade(k,[70,99],angle([68,114],[64,94]),3.7);
    const gate=threshold(k,'p-sol-vault',4.7),{a}=gate,span=11.87;
    gateway(k,gate,span,14,2.34);
    // A brass screen with a gilded clock immediately over the hidden joint.
    const p=at(gate.p,a,0,1.27);
    clock(k,p,10.19,4.1,a);
    for(const [i,c] of [[4.4,H.gold],[4.67,H.brass]])hoop(k,p,10.19,i,.24,.41,c,a);
    for(const s of [-1,1]) {
      const q=at(gate.p,a,s*span/2,2.72);
      pier(k,q,a,2.53,2.11,8.3);
      k.drum(q,.81,8.3,2.14,H.gold,8,.01);
    }
    compass(k,[96,92],13);
  },

  'zenith-vault':observatory,

  'ecliptic-court'(k) {
    arcade(k,[-94,42],-east,3,6.86,14.84);
    const bevel=Math.atan2(44,70);
    for(const [x,z,a] of [[-64,23,0],[-35.8,34,bevel],[-86,53,bevel]]) {
      const p=[x,z];
      pier(k,p,a,4.96,4.71,2.53);
      glass(k,p,2.53,8.29,2.14,(x+103)/86,a);
    }
    for(const [p,r] of [[[-75,36],5.94],[[-53,47],5.94],[[-85,32],2.86],[[-44,51],2.86]])
      k.ring(p,r,.1,.03,.008,H.brass,0,360,48);
    compass(k,[-64,42],17.9);
    obelisk(k,[-44,57],6.8,1.96);
  },

  'west-ring-landing'(k) {
    const p=[-99,-68];
    arch(k,p,14,19,2.6,0,0,2.47);
    weight(k,p,17.5,10.84,2.42);
    for(const z of [-55,-42])obelisk(k,[-106,z],10,2.45);
    clock(k,at(p,0,0,1.45),19,3.2);
    for(const x of [-92,-71])column(k,[x,-39],3.6,.97);
    compass(k,[-86,-54],12.74);
  },

  'meridian-dial':meridian,

  'armillary-cradle'(k) {
    fork(k,terminal(k,8),16,16.33);
    for(const s of [-1,1]){
      arcade(k,[16+s*17.5,-252],0,2,7,11.92);
      for(const z of [-242,-233,-224])column(k,[16+s*24.5,z],9.5,.67);
      k.box([16+s*24.5,-233],1.77,19.5,9.5,.72,H.pale);
      for(const z of [-244,-232]) {
        const q=[16+s*17,z];
        mount(k,q,1.82,1.92);
        armillary(k,q,4.13,2.21,s*.57);
      }
    }
    compass(k,[16,-237],12.69);
  },
};

function herald(k,b) {
  const {p,a,y}=station(b,.78);
  opening(k,b,p,a,2*(b.w+1.55));
  for(const s of [-1,1]){
    const q=at(p,a,s*(b.w+1.55));
    stanchion(k,q,a,y,2.81);
    obelisk(k,q,10.57,2.14,a,y);
  }
}

export const roads={
  'p-zen-eq':(k,b)=>crown(k,b,.72),
  'p-eq-sol':herald,
  'p-eq-ecl':(k,b)=>crown(k,b,.8),
  'p-sol-ecl'(k,b) {
    for(const t of [.26,.74]) {
      const {p,a,y}=station(b,t);
      opening(k,b,p,a,2*(b.w+1.5));
      for(const side of [-1,1]){
        const q=at(p,a,side*(b.w+1.5));
        stanchion(k,q,a,y,2.77);
        rod(k,q,at(q,a,side*1.96),y-5.74,y-5.74,.65,H.bronze);
        wheel(k,at(q,a,side*1.96),y-5.74,6.84,a+east,28);
        k.drum(q,.97,y,1.43,H.marble,8,.86);
        orb(k,q,y+2,.86,a,H.gold);
      }
    }
  },
  'p-sol-merid'(k,b) { herald(k,b); crown(k,b,.29); },
  'p-ecl-merid':herald,
  'p-wring-merid':(k,b)=>crown(k,b,.69),
  'p-merid-cradle':(k,b)=>crown(k,b,.69),
};

export function beyond(k) {
  // Six o'clock lies exactly on the line from the cradle through the hub.
  const p=[16,256];
  k.footing(p,24,21,38);
  k.drum(p,17,0,5,H.stone,12,15);
  k.drum(p,15,5,1.74,H.pale,12);
  k.drum(p,9,6.74,4.69,H.marble,8,7.4);
  k.drum(p,7.72,11.43,.75,H.brass,8);
  k.slab(box2(p,3.4,16),12.18,32,H.ink,box2([16,250],.2,.25));
  for(const [x,z,a] of [[-39,-186,.47],[70,-168,-.61],[91,-43,-.48],[-119,99,.53]]){
    const q=[x,z];
    k.footing(q,8.5,8.5,29);
    pier(k,q,a,8.5,8.5,20);
    clock(k,at(q,a,0,3.5),12,3.04,a);
    arch(k,q,6.7,9.83,3.84,a,20,1.47);
    weight(k,q,29,5.91,1.21,a);
    rod(k,q,at(q,a,7.85),3.42,3.42,.72,H.bronze);
    wheel(k,at(q,a,7.85),3.42,8.14,a,32);
    for(const s of [-1,1])obelisk(k,at(q,a,s*3.39,-3),6.4,1.2,a,20);
  }
}
