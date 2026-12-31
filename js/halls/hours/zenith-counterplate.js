// The underside of noon. The wall behind the duel carries the movement
// exposed, and the same slit of daylight widens into the way out.
import {
  H, at, polar, rad, box2, rod, solid, hoop, column, motion, orb,
  weight, glass, numeral, wheel, clock, obelisk,
} from './kit.js';
import { luminous, pier, mount, station, stanchion, threshold, terminal, gateway, opening } from './zenith-instruments.js';

const east=Math.PI/2,south=Math.PI;
const center=[64,-84];

function groove(k,p,a,y,h,w,color) {
  const r=.5*w;
  k.box(p,w,.12,y+r,h-w,color,a);
  for(const s of [-1,1])hoop(k,p,s<0?y+r:y+h-r,r,r*.992,.124,color,a,s<0?90:-90,s<0?270:90,12);
}

// A turned, horizontal pivot projects from the wall towards the gallery.
function pin(k,p,a,y,r,d) {
  const t=z=>at(p,a,0,z);
  rod(k,p,t(d),y,y,r*.98,H.bronze);
  for(const [z,b,w,c] of [[0,1,.46,H.brass],[d*.16,.78,.24,H.iron],[d*.9,.62,.29,H.brass]]){
    hoop(k,t(z),y,r*b,r*b*.97,r*w,c,a,0,360,10);
  }
  orb(k,t(d),y,r*.39,a,H.brass);
}

function bearing(k,p,a,y,r,speed,n,phase=0) {
  const t=at(p,a,0,.1*r);
  motion(k,t,y,a,'spin',speed,()=>wheel(k,t,y,r,a,n),phase);
  pin(k,p,a,y,r*.25,r*.44);
}

// A torn arch keeps its full section right up to the fractured teeth.
// Both halves still bear on stone. The gap is off centre to the right.
function broken(k,p,a,r,route) {
  const s=r/31, y=3.11;
  if(route)opening(k,route,p,a,2*(r-1.03*s));
  for(const side of [-1,1]){
    const q=at(p,a,(r-1.03*s)*side);
    pier(k,q,a,4.74*s,5.7*s,3.37,0,H.iron);
    k.box(q,4.22*s,5.4*s,3.37,.5,H.bronze,a);
    const left=side===-1;
    for(const [off,w,d,c,breakage] of [
      [0,2.58,2.79,H.bronze,0],[.36,1.87,3.22,H.iron,2.5],
      [.08,.25,3.41,H.brass,-1.4],[2.17,.36,3.44,H.brass,1.4],
    ]){
      const edge=left?10+breakage:45-breakage;
      hoop(k,p,y,r-off*s,w*s,d*s,c,a,left?-90:edge,left?edge:90,left?44:22);
      const v=(z,t)=>[(r-z*s)*Math.sin(rad(t)),y+(r-z*s)*Math.cos(rad(t))];
      k.section(p,a,[v(off,edge),v(off+w,edge),v(off+w*.35,edge-side*2.37)],d*s,c);
    }
    const start=left?-85:50,end=left?9:89;
    for(let i=start;i<end;i+=7){
      const t=rad(i), v=(R,w)=>[R*Math.sin(t)+w*Math.cos(t),y+R*Math.cos(t)-w*Math.sin(t)];
      k.section(p,a,[v(r,-.13),v(r,.13),v(r-2.48*s,.13),v(r-2.48*s,-.13)],3.51*s,H.brass);
    }
    const front=at(q,a,0,s*2.62);
    pin(k,front,a,2.02,.86*s,.68*s);
    solid(k,at(q,a,0,3.08*s),1.83*s,1.32*s,a);
  }
}

// The dark counterplate is 24 by 18 by 8, with the outer pilasters at
// either end. Only the two flanking trains turn. The centre holds XIII.
function plate(k) {
  const p=[64,-112];
  // The fixed rectangular heel projects over the circular foundation.
  k.footing(p,24,8,4.9);
  k.box(p,24,8,0,.49,H.dark);
  k.box(p,24,8,.49,.28,H.bronze);
  k.box([64,-113.84],23.42,4.32,.77,16.4,H.iron);
  k.box([64,-111.48],14.72,.67,.84,15.84,H.ink);
  k.box(p,24,8,17.17,.49,H.slate);
  k.box(p,24,7.89,17.66,.34,H.bronze);
  const front=[64,-108.72];
  for(const s of [-1,1]){
    const x=64+9.73*s;
    k.box([x,-111.87],4.56,6.4,.77,16.4,H.stone);
    k.box([x,-111.74],4.63,7.49,.77,3.34,H.slate);
    k.box([x,-111.68],4.52,7.26,4.11,.44,H.dark);
    k.box([x,-108.62],2.66,.54,5.04,8.71,H.pale);
    for(const i of [-1,1]){
      const q=[x+i*1.67,-108.54];
      k.box(q,.67,.81,4.53,12.32,H.marble);
      k.section([x,-108.54],0,[[i*1.49,13.18],[i*1.49,13.96],[0,15.9],[0,15.13]],.77,H.marble);
    }
    k.section([x,-108.59],0,[[-1.31,13.74],[1.31,13.74],[0,15.36]],.53,H.pale);
    for(const y of [4.63,16.84])k.box([x,-110.48],4.66,4.77,y,.3,H.bronze);
    for(const [i,u] of [1.73,6.92].entries()){
      const q=at(front,0,s*u,-1.96);
      k.box(q,i?.52:.82,1.8,.77,16.4,H.bronze);
      k.box(q,i?.39:.67,2.12,.77,16.4,H.iron);
    }
    // Set all four axles in front of the uprights. Equal tooth pitch
    // and a half-step on each pinion keep the zigzag train in mesh.
    const pitch=.102, teeth=26+12, spacing=(teeth-1.6)*pitch;
    const slope=4*Math.PI/teeth, dx=spacing*Math.sin(slope);
    for(const [i,offset] of [0,dx,0,-dx].entries()){
      const q=[64+s*(4.72+offset),-109.47],y=4.18+i*spacing*Math.cos(slope);
      const n=i%2?12:26,r=n*pitch;
      rod(k,[q[0],-111.65],q,y,y,.35,H.iron);
      bearing(k,q,0,y,r,(i%2?-s:s)*.3/r,n,i%2?Math.PI/n:0);
    }
    const edge=at(front,0,s*.68);
    k.box(edge,.28,.43,1.81,14.7,H.bronze);
    for(const y of [1.73,6.54,11.41,16.77])orb(k,at(front,0,1.32*s,-.7),y,.14,0,H.brass);
  }
  k.box([64,-110.3],3.98,2.87,.77,16.4,H.dark);
  k.box([64,-109.06],2.67,.62,.77,16.4,H.iron);
  groove(k,[64,-108.6],0,1.63,15.12,1.24,H.brass);
  groove(k,[64,-108.53],0,1.74,14.91,.97,H.ink);
  luminous(k,()=>groove(k,[64,-108.46],0,1.99,14.53,.36,H.light));
}

function backOfNoon(k) {
  plate(k);
  broken(k,center,0,32.52);
  // All elaborate work stops at the perimeter of the duel. Bare stone
  // spans the middle where the champion will retrace the last run.
  k.ring(center,19.14,3.6,.026,.004,H.dark,0,360,88);
  for(const r of [15.72,18.9])k.ring(center,r,.14,.03,.009,H.brass,0,360,88);
  for(let i=1;i<=12;i++){
    const q=polar(center,17.35,i*30);
    k.drum(q,1.28,.03,.005,H.stone,20);
    k.ring(q,1.31,.15,.035,.006,H.brass,0,360,24);
    k.drum(q,.99,.035,.006,H.pale,16);
  }
  numeral(k,[64,-105.41],13,2.37,0,.029,H.bronze);
}

function coil(k,p,a,y,turns,r) {
  // Sideways bronze recoil spring with a cut end. A helix projects out
  // of the wall, stopping short of the adjoining doorway.
  const n=turns*14;
  let last=p,h=y+r;
  for(let j=1;j<=n;j++){
    const t=j*2*Math.PI/14,v=at(p,a,j*.061,r*Math.sin(t)),z=y+r*Math.cos(t);
    rod(k,last,v,h,z,.177*r,H.brass,.17*r);
    last=v;h=z;
  }
}

function triggerSpring(k) {
  const p=[-24,136];
  for(const s of [-1,1]){
    const q=at(p,0,s*9.1);
    pier(k,q,0,4.94,4.2,9.74,0,H.stone);
    const a=s<0?0:south;
    coil(k,at(q,a,1.58),a,6.3,s<0?6:4,1.65);
    const gear=at(q,0,0,-2.66);
    rod(k,q,gear,9.91,9.91,.51,H.iron);
    wheel(k,gear,9.91,2.94,0,20,H.bronze);
    pin(k,at(q,0,0,-1.55),south,6.1,1.17,1.31);
  }
}

function pinWall(k,p,a,n) {
  for(let i=0;i<n;i++){
    const q=at(p,a,7.21*(i-(n-1)/2));
    k.box(q,7.21,1.94,0,14.93,H.iron,a);
    solid(k,q,7.21,1.94,a);
    for(const y of [.23,2.17,8.13,14.62])k.box(q,7.21,2.32,y,.31,H.bronze,a);
    for(const s of [-1,1])k.box(at(q,a,s*3.19),.66,2.54,0,15.04,H.base,a);
    k.box(q,7.28,2.72,14.93,.63,H.stone,a);
    const t=at(q,a,0,.96);
    for(const j of [0,1]){
      const y=5.24+5.91*j;
      hoop(k,t,y,2.49,.37,.62,H.bronze,a);
      pin(k,t,a,y,1.57,2.06+((i*3+j*2)%5)*.97);
    }
  }
}

function vault(k) {
  const p=[-24,184];
  for(let i=-5;i<=5;i++){
    const t=180+25*i,a=rad(t),q=polar(p,12.33,t);
    k.box(q,5.6,1.94,0,10.37,H.iron,a);
    solid(k,q,5.6,1.94,a);
    k.box(q,5.72,2.13,.12,.36,H.brass,a);
    k.box(q,5.72,2.39,9.95,.51,H.bronze,a);
    const half=rad(12.5);
    for(const s of i===-5?[-1,1]:[1])
      column(k,at(q,a,s*(12.33-.82)*Math.tan(half),.82),10.64,.52,0,a+s*half);
    if(i===0)continue;
    const front=at(q,a,0,1.04);
    if(i%2) {
      hoop(k,front,6.27,2.06,.19,.2,H.brass,a);
      pin(k,front,a,6.27,1.45,.74);
    } else wheel(k,front,6.24,1.91,a,18,H.bronze);
  }
  k.ring(p,13.55,10.98,10.43,.65,H.iron,37,323,30);
  k.ring(p,3.54,.79,10.37,.56,H.gold,0,360,28);
  const q=[-24,192.15];
  mount(k,q,2.22,2.21,0);
  glass(k,q,2.21,6.37,1.87,.04,.27);
  numeral(k,[-24,182],13,3.49,south);
  for(const r of [4.97,5.51])k.ring(p,r,.21,.029,.009,H.bronze,0,360,48);
}

function pit(k) {
  const p=[-24,118];
  broken(k,p,south,25.78,k.c.lay.road('p-pit-vault'));
  triggerSpring(k);
  // Only the cut pin stumps remain along the lip of the pit.
  for(const x of [-30,-18]){
    const q=[x,98.47];
    pier(k,q,0,4.88,3.55,2.32,0,H.iron);
    k.drum(q,1.14,2.32,.91,H.bronze,12);
    k.drum(q,.88,3.23,.45,H.brass,12);
  }
  for(const i of [-1,1]){
    const v=[-24+i*16.75,118];
    k.ring(v,3.78,.35,.029,.01,H.brass,0,360,36);
    k.ring(v,2.34,.18,.029,.01,H.bronze,0,360,36);
    k.ring(v,1.24,.39,.029,.01,H.dark,0,360,24);
    k.bar([v[0]+i*3.75,v[1]],[v[0]+i*7.51,v[1]],.28,.03,.009,H.bronze);
  }
  for(const r of [6,7.74,11.36])k.ring(p,r,.18,.029,.007,H.bronze,0,360,56);
}

export const rooms={
  'shaft-landing'(k) {
    const wall=[-192.45,-124];
    pinWall(k,wall,-east,3);
    const gate=threshold(k,'p-shaft-pin',8),{p,a}=gate;
    gateway(k,gate,18.41,20.58,3.42,2.83);
    const q=at(p,a,0,1.7);
    bearing(k,q,a,17.41,5.73,.18,30);
    for(const s of [-1,1]){
      const r=at(p,a,s*5.52,1.44);
      rod(k,r,r,13.23,18.11,.2,H.bronze);
      weight(k,r,13.81,7.72,1.69,a);
    }
    for(const z of [-132,-122]){
      pier(k,[-158.8,z],east,4.08,4.37,12.5,0,H.stone);
      wheel(k,[-160.94,z],8,3.82,east,18);
    }
    numeral(k,at(p,a,0,11.1),13,4.62,a,.031,H.bronze);
  },

  'pin-gallery'(k) {
    pinWall(k,[-125.4,-11.18],0,4);
    pinWall(k,[-163,8],-east,5);
    const gate=threshold(k,'p-pin-dial',7),{p,a}=gate;
    gateway(k,gate,14.71,16.41,2.32,2.16);
    motion(k,p,15.45,a,'swing',.77,()=>weight(k,p,15.45,8.44,1.86,a));
    for(const x of [-148,-130]){
      const v=[x,26];
      pier(k,v,0,6.87,4.7,4.26,0,H.stone);
      k.drum(v,1.44,4.26,3.08,H.bronze,12);
      k.drum(v,2.16,7.34,.68,H.brass,12);
    }
    const c=[-134,8];
    for(const r of [4.92,6.79,11.52])k.ring(c,r,.17,.029,.008,H.bronze,0,360,56);
    for(const x of [-153,-115])k.ring([x,8],4.18,.32,.029,.009,H.dark,0,360,32);
  },

  'counterweight-pit':pit,
  'forgotten-tick-vault':vault,

  'broken-span-ledge'(k) {
    pinWall(k,[123,48],east,4);
    const {p,a,route}=threshold(k,'p-ledge-dial',11.4),r=19.2;
    broken(k,p,a,r,route);
    for(const i of [-1,1]){
      const q=[98+i*11,62.17];
      mount(k,q,2.5,2.72);
      glass(k,q,2.72,5.16,1.54,i<0?.82:.17);
    }
    const west=at(p,a,-r*(1-1.03/31));
    pier(k,[west[0],54],0,3.22,3.78,5.76,0,H.pale);
    for(const t of [0,90,180,270]){
      k.ring([98,46],12.04,.28,.029,.008,H.bronze,t+5,t+85,16);
      k.ring([98,46],9.64,.15,.029,.008,H.iron,t+11,t+79,16);
    }
  },

  'thirteenth-dial':backOfNoon,

  'thirteenth-slot-exit'(k) {
    // The last torn arch is white on the sunlit side of the passage.
    const {route,p,a}=terminal(k,5.5);
    opening(k,route,p,a,2*8.31);
    for(const s of [-1,1]){
      const q=at(p,a,8.31*s);
      pier(k,q,a,2.58,3.06,8.77);
      hoop(k,p,8.69,9.42,2.07,2.65,H.marble,a,s<0?-90:42,s<0?-27:90,14);
      hoop(k,p,8.69,7.85,.26,2.82,H.brass,a,s<0?-90:39,s<0?-31:90,14);
    }
    for(const [x,z] of [[160,-162],[173,-165],[185,-139]])obelisk(k,[x,z],5.21,1.91);
    for(const r of [5.23,6.02,9.83])k.ring(route.A,r,.14,.029,.01,H.gold,0,360,52);
  },
};

// A deep rim and transverse ribs carry the concealed return stair.
// There are no moving hazards in either of the two long crossings.
function brace(k,b,t) {
  const {p,a,y}=station(b,t),r=b.w+1.41;
  opening(k,b,p,a,2*r);
  for(const s of [-1,1]){
    const q=at(p,a,s*r);
    stanchion(k,q,a,y,3.12);
    k.box(q,2.68,2.78,y,12.42,H.iron,a);
    for(const h of [.44,1.71,8,11.98])k.box(q,2.93,3.08,y+h,.35,H.bronze,a);
    for(const u of [6.01,10])pin(k,at(q,a,0,1.41),a,y+u,1.1,1.57);
  }
  hoop(k,p,y+8.18,r+.96,2.07,2.6,H.iron,a,-90,90,20);
  hoop(k,p,y+8.18,r+.88,.18,2.72,H.brass,a,-90,90,20);
  hoop(k,p,y+8.18,r-.77,.27,2.74,H.bronze,a,-90,90,20);
}

function passage(k,b) {
  const {p,a}=station(b,.62);
  opening(k,b,p,a,2*9.51);
  for(const s of [-1,1]){
    const u=at(p,a,s*9.51);
    stanchion(k,u,a,0,8.47,9.66);
    k.box(u,8.33,9.49,0,33.56,H.iron,a);
    for(const z of [-4.68,4.68]){
      const v=at(u,a,0,z);
      k.box(v,8.63,.7,0,33.77,H.slate,a);
      for(const x of [-3.54,3.54])k.box(at(v,a,x),.58,.88,0,33.83,H.bronze,a);
      for(const y of [4.9,10.71,17.4,24.87,31.66])k.box(v,7.84,1.02,y,.4,H.bronze,a);
    }
    const r=at(u,a,0,5.1);
    bearing(k,r,a,14.18,4.18,-s*.17,26);
    bearing(k,r,a,7.09,4.18*20/26,s*.17*26/20,20,Math.PI/20);
    for(const i of [-1,1]){
      const t=at(p,a,5.34*s,4.68*i);
      luminous(k,()=>k.box(t,.16,1.16,0,24,H.light,a));
    }
  }
  k.box(p,13.36,9.25,23.61,10.11,H.dark,a);
  hoop(k,p,21,6.68,1.53,9.97,H.bronze,a,-90,90,24);
  hoop(k,p,21,5.33,.29,10.07,H.brass,a,-90,90,24);
  const q=at(p,a,0,4.64);
  k.box(q,4.57,.46,24.4,9.44,H.iron,a);
  luminous(k,()=>groove(k,at(q,a,0,.27),a,25,8.08,.51,H.light));
  numeral(k,at(p,a,0,8),13,3.61,a,.032,H.brass);
}

export const roads={
  'p-shaft-pin'(k,b) {
    for(const t of [.18,.34,.69,.84])brace(k,b,t);
  },
  'p-pin-pit'(k,b) {
    for(const t of [.29,.78])brace(k,b,t);
  },
  'p-pit-ledge':(k,b)=>brace(k,b,.33),
  'p-pin-dial'(k,b) {
    for(const t of [.16,.31,.81])brace(k,b,t);
  },
  'p-ledge-dial':(k,b)=>brace(k,b,.71),
  'p-pit-dial'(k,b) {
    for(const t of [.18,.59,.78]){
      const {p,a}=station(b,t);
      opening(k,b,p,a,2*7.6);
      for(const s of [-1,1]){
        const q=at(p,a,s*7.6);
        stanchion(k,q,a,0,5.43);
        k.drum(q,1.96,0,1.37,H.bronze);
        k.drum(q,1.63,1.37,2.72,H.iron);
        k.drum(q,1.95,4.09,.38,H.brass);
        const hub=at(q,a,s*3.43);
        rod(k,q,hub,-5.64,-5.64,.82,H.bronze);
        wheel(k,hub,-5.64,7.87,a+east,26);
      }
    }
  },
  'p-dial-slot':passage,
};

// The walls descend far enough to lose the bottom of the shaft. All
// this shell belongs to the cutaway layer, leaving the route readable
// in plan. Daylight reaches the inside only at breaks in the plates.
function casing(k,p,a,count) {
  const width=19.8;
  for(let i=0;i<count;i++){
    const q=at(p,a,(i-(count-1)/2)*20);
    k.box(q,width,3.77,-49,94,H.ink,a,'adrift');
    k.box(at(q,a,0,1.74),17.5,.72,-34,74,H.shade,a);
    for(const y of [-18,1.72,28.3])k.box(q,width,6.41,y,1.31,H.slate,a);
    const column=at(q,a,8.7,1.72);
    k.box(column,2.28,5.23,-42,89,H.dark,a);
    const middle=at(q,a,0,2.53);
    hoop(k,middle,10,9.17,1.66,2.24,H.slate,a,-90,90,12);
    hoop(k,middle,10,7.69,.32,2.36,H.bronze,a,-90,90,12);
    if(i%3===1){
      const slit=at(q,a,0,2.13);
      luminous(k,()=>groove(k,slit,a,3,14.45,.38,H.light));
    }
  }
}

function train(k,p,a,s) {
  const q=at(p,a,0,-3);
  k.box(q,23.6*s,5.72,-48,89,H.dark,a,'adrift');
  for(const j of [-1,1]){
    const v=at(p,a,10.24*j*s);
    k.box(v,3.06,4.92,-48,91,H.base,a);
    for(const y of [-14,2,18,34])k.box(v,3.32,5.36,y,1.04,H.bronze,a);
  }
  for(const [x,y,r] of [[.4,-13,11],[-4,2,5.7],[2,15,9.55],[-1,32,10.3]]){
    if(y>30&&s>1.54)continue;
    const t=at(p,a,x*s);
    const v=at(t,a,0,-3.3);
    rod(k,t,v,y,y,1.64,H.bronze);
    if(s>1.54)wheel(k,t,y,r*s,a,24);
    else{
      hoop(k,t,y,r*s,.14*r,1.12,H.bronze,a,0,360,20);
      for(let i=0;i<4;i++){
        const u=rad(i*45),h=r*s*.918;
        rod(k,at(t,a,h*Math.sin(u)),at(t,a,-h*Math.sin(u)),y+h*Math.cos(u),y-h*Math.cos(u),.63,H.brass,.73);
      }
    }
    hoop(k,t,y,r*.18,r*.17,2.62,H.brass,a,0,360,12);
  }
}

export function beyond(k) {
  k.box([-45,21],364,400,-53,5,H.ink,0,'adrift');
  casing(k,[-227,21],-east,20);
  casing(k,[-47,-178],0,18);
  casing(k,[-47,220],south,18);
  casing(k,[140,70],east,15);
  casing(k,[140,-96],east,2);
  casing(k,[133,-158],east,2);
  // Between the platform spokes, tall, narrow gear trains supply a
  // second depth plane; the centre of each is sunk into a dark recess.
  for(const [x,z,a,s] of [
    [-127,-93,1.61,1.27],[-194,-54,-1.36,1.36],[-118,69,-.9,1.11],
    [-21,36,-2.68,1.43],[31,125,1.52,.99],[44,51,-1.43,1.13],
    [-3,-103,-.97,1.61],[32,-149,-.36,1.61],[90,-148,.44,1.58],
    [119,-67,1.85,1.2],[9,181,1.27,1.16],[-60,171,-1.35,.94],
  ])train(k,[x,z],a,s);

  // The reverse of the high dial can be seen through the snapped arch.
  // Two interrupted slabs of roof leave a blade of sky between them.
  const p=[64,-147];
  k.box(p,30,5.87,-47,92,H.ink,0,'adrift');
  clock(k,[64,-143.89],20.64,13.53,0,true);
  hoop(k,[64,-143.9],20.64,15.48,1.49,2.13,H.bronze,0,14,346,48);
  for(const [x,z,w,d] of [[-131,16,180,398],[36,84,147,261],[32,-112,135,121],[118,50,16,259]]){
    k.box([x,z],w,d,41.6,3.41,H.iron,0,'adrift');
    for(let i=-2;i<=2;i++)k.box([x+i*w*.194,z],2.44,d,39.5,2.12,H.bronze);
  }
  for(const [q,y,r] of [[[64,-84],38.39,48],[[-42,12],36.4,83],[[-36,130],39.74,64]]){
    k.ring(q,r,3.6,y,3.03,H.bronze,0,360,64);
    k.ring(q,r-4.3,1.32,y+.17,2.96,H.dark,0,360,64);
  }
}
