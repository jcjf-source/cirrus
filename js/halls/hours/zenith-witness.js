// Three Signs. Each approach offers a larger view of one of the three
// cores. On the dial they can be read from a single point, in order.
import {
  H, at, polar, rad, angle, len, lerp, box2, rod, solid, hoop, arch, column,
  armillary, motion, orb, weight, glass, numeral, wheel, gear, obelisk,
} from './kit.js';
import { luminous, arcade, pier, compass, mount, crown, station, stanchion, threshold, terminal, gateway, opening } from './zenith-instruments.js';

const east=Math.PI/2,south=Math.PI;
const hub=[74,34];

function sun(k,p,y,r,a=0) {
  luminous(k,()=>orb(k,p,y,.62*r,a,H.light));
  hoop(k,p,y,.76*r,.14*r,.27*r,H.gold,a,0,360,24);
  for(let i=0;i<12;i++){
    const t=rad(30*i);
    const v=(u,b)=>[r*(u*Math.sin(t)+b*Math.cos(t)),y+r*(u*Math.cos(t)-b*Math.sin(t))];
    k.section(p,a,[v(.7,-.1),v(.7,.1),v(i%2?.99:1.21,0)],.13*r,H.gold);
  }
}

function moon(k,p,y,r,a=0) {
  // The two arcs meet at the tips and leave the interior open to sky.
  const point=(i,inner)=>{
    const t=rad(22+316*i/24), c=Math.cos(t);
    const R=r*(inner?1-.3*(Math.cos(rad(22))-c):1);
    return [R*Math.sin(t),y+R*c];
  };
  for(let j=0;j<24;j++) {
    const v=[point(j,false),point(j+1,false)];
    if(j<23)v.push(point(j+1,true));
    if(j>0)v.push(point(j,true));
    k.section(p,a,v,.23*r,H.white);
  }
  hoop(k,p,y,r*.95,.064*r,r*.26,H.glass,a,34,326,26);
}

function bead(k,p,y,r,a=0) {
  orb(k,p,y,.91*r,a,H.ink);
  hoop(k,p,y,.934*r,.08*r,.083*r,H.blue,a,15,328,24,.72);
  orb(k,at(p,a,-.39*r,.72*r),y+.36*r,.124*r,a,H.white);
}
const symbols=[sun,moon,bead];

function sight(k,p,i,a=0) {
  mount(k,p,2.24,2.72,a);
  const y=5.65;
  hoop(k,p,y,3.04,.24,.44,H.brass,a);
  hoop(k,p,y,2.74,.14,.18,H.gold,a);
  symbols[i](k,p,y,2.07,a);
  rod(k,p,p,2.28,4.63,.21,H.bronze);
  for(const s of [-1,1])orb(k,at(p,a,s*2.94),y,.29,a,H.bronze);
}

function witness(k,p,i) {
  const a=angle(p,hub)-east,y=3.81;
  // The stem bears the lower half-ring. Each sphere is 4.8 m across
  // including the two side pivots, with six metres to its upper edge.
  mount(k,p,2.39,1.63,a,true);
  k.ring(p,3.61,.13,.029,.009,H.bronze,0,360,42);
  hoop(k,p,y,2.31,.22,.29,H.bronze,a,90,270,24);
  hoop(k,p,y,2.17,.122,.21,H.brass,.18*(1-i));
  hoop(k,p,y,2.09,.073,.12,H.gold,a,0,360,36,rad(82));
  for(const s of [-1,1])orb(k,at(p,a,2.2*s),y,.2,a,H.gold);
  motion(k,p,y,0,'turn',.136,()=>{
    hoop(k,p,y,2.12,.13,.128,H.brass,a+1.01,0,360,36,rad(37));
    hoop(k,p,y,2.08,.106,.14,H.bronze,a-.78,0,360,36,rad(-33));
  },i*.5);
  rod(k,p,p,1.54,3.16,.106,H.bronze);
  symbols[i](k,p,y,1.15,.19*(1-i));
  const v=lerp(p,hub,.209);
  numeral(k,v,i+1,2.03,0,.03,H.bronze);
  // These are light paths, not railings. Taper each toward the same
  // flush glass lens without introducing a collision across the arena.
  const L=len(p,hub);
  luminous(k,()=>{
    k.section(p,a+east,[[0,y-.135],[L,.063],[L,.16],[0,y+.135]],.148,H.light);
    k.section(p,a+east,[[0,y-.053],[L,.086],[L,.13],[0,y+.053]],.221,H.gold);
  });
}

function laidOpen(k) {
  // The works are beneath a walkable flush cover. Recesses, teeth and
  // spokes occupy different layers within the thickness of the inlay.
  k.drum(hub,13.54,.026,.003,H.dark,72);
  for(let i=0;i<8;i++){
    const t=45*i+22.5,p=polar(hub,8.97,t),r=3.4;
    k.ring(p,r-.33,.32,.03,.006,H.brass,0,360,36);
    k.ring(p,r-.87,.14,.03,.006,H.bronze,0,360,36);
    for(let j=0;j<20;j++){
      const u=j*18+(i%2?9:0);
      k.box(polar(p,r-.2,u),.31,.4,.03,.006,H.brass,rad(u));
      if(j%4===0)k.bar(p,polar(p,r-.63,u),.31,.029,.006,H.bronze);
    }
    k.drum(p,.66,.03,.008,H.brass,12);
    k.drum(p,.34,.038,.004,H.bronze,12);
    k.bar(polar(hub,4.39,t+22.5),polar(hub,13.52,t+22.5),.46,.035,.007,H.pale);
  }
  for(const [r,w,c] of [[4.55,.82,H.brass],[5.14,.17,H.bronze],[12.96,.16,H.brass],
    [13.72,.56,H.bronze],[14.29,.17,H.gold],[19.22,.26,H.brass],[19.81,.17,H.bronze],
    [22.6,.1,H.brass],[24.6,.22,H.bronze]])k.ring(hub,r,w,.03,.014,c,0,360,72);
  for(let i=0;i<12;i++){
    numeral(k,polar(hub,16.67,i*30),i||12,2.74,rad(i*30),.03);
    k.bar(polar(hub,19.81,i*30),polar(hub,22.55,i*30),.15,.029,.009,H.brass);
  }
  // Dark descending treads continue along the passage to the shaft.
  const turn=angle(hub,[192,140]);
  for(let j=-3;j<=3;j++)k.box(at(hub,turn,j*.81),.66,4-.21*j,.033,.008,H.slate,turn);
  luminous(k,()=>k.ring(hub,1.54,.33,.042,.01,H.light,0,360,32));
  for(const [i,p] of [[74,8],[97,46],[51,46]].entries())witness(k,p,i);
}

function collimator(k) {
  const gate=threshold(k,'p-obs-sun',2.8),{p,a}=gate,span=15.2;
  gateway(k,gate,span,15.12,1.99,1.98);
  armillary(k,p,10.09,3.61,a);
  for(const s of [-1,1]){
    const q=at(p,a,s*span/2,2.95);
    pier(k,q,a,3.46,3.7,2.24);
    glass(k,q,2.24,6.31,1.54,s<0?.78:.22,a);
  }
}

function crescentInlay(k,p,a) {
  for(let i=0;i<30;i++){
    const q=(j,s)=>{
      const t=rad(38+j*284/30), r=3.9-s*(.1+.55*(Math.cos(rad(38))-Math.cos(t)));
      return at(p,a,r*Math.sin(t),-r*Math.cos(t));
    };
    k.slab([q(i,0),q(i+1,0),q(i+1,1),q(i,1)],.029,.009,H.blue);
  }
}

function closet(k) {
  const p=[-158,-82];
  for(let i=-4;i<=4;i++){
    const t=-90+i*29, a=rad(t),q=polar(p,12,t);
    solid(k,q,6.32,1.11,a);
    k.box(q,6.32,1.11,0,9.48,H.shade,a);
    for(const [u,w] of [[0,1.03],[3.13,.21],[8.87,.62]])
      k.box(q,6.43,1.46,u,w,H.bronze,a);
    const lens=at(q,a,0,.75);
    if(i%2===0) {
      hoop(k,lens,6.08,2.51,.24,.42,H.brass,a);
      hoop(k,lens,6.08,2.23,2.22,.19,H.blue,a);
      hoop(k,lens,6.08,1.72,.054,.21,H.glass,a);
      hoop(k,lens,6.08,.93,.054,.21,H.gold,a);
    } else wheel(k,lens,6.08,2.12,a,16);
    const half=rad(14.5);
    for(const s of i===-4?[-1,1]:[1])
      column(k,at(q,a,s*(12-.43)*Math.tan(half),.43),9.65,.49,0,a+s*half);
  }
  for(const s of [-1,1])sight(k,[-160,-82+8*s],s+1,east);
  k.ring(p,12.88,6,9.43,.62,H.iron,0,360,40);
  k.ring(p,7.29,.62,9.87,.49,H.brass,0,360,40);
  compass(k,p,5.1,12);
}

function shaft(k) {
  const {route,p,a}=terminal(k,8.25);
  opening(k,route,p,a,12.32);
  const q=at(p,a,0,-1.56);
  k.box(q,16.75,2.12,0,14.67,H.ink,a);
  solid(k,q,16.75,2.12,a);
  for(const s of [-1,1]){
    const u=at(p,a,s*6.16);
    pier(k,u,a,4.14,4.97,15.62,0,H.stone);
    k.box(at(u,a,0,2.03),1.81,.4,2.46,10.7,H.bronze,a);
  }
  hoop(k,p,8.54,6.22,1.83,2.67,H.stone,a,-90,90,24);
  hoop(k,p,8.54,4.77,.29,2.94,H.gold,a,-90,90,24);
  k.box(at(p,a,0,-.67),16.36,2.16,14.58,1.04,H.stone,a);
  const axle=at(p,a,0,2.05);
  rod(k,at(p,a,0,-.67),axle,15.86,15.86,.87,H.bronze);
  wheel(k,axle,15.86,4.54,a,22);
  k.box(p,.21,1.56,0,14.94,H.brass,a);
  k.box(p,9.1,2.64,0,1.87,H.dark,a);
  solid(k,p,9.1,3.46,a);
  luminous(k,()=>k.box(at(p,a,0,.84),.132,.14,3.61,8.1,H.light,a));
  for(let i=-4;i<=4;i++){
    k.box(at(p,a,i*1.43,1.34),.95,.19,1.08,1.28+i*.12,H.iron,a);
  }
  const floor=at(p,a,0,8.25);
  k.box(floor,12.61,15.37,.025,.005,H.shade,a);
  for(let i=0;i<10;i++)k.box(at(floor,a,0,1.49*(i-4.5)),6+i*.46,1.29,.03,.006,i<4?H.dark:H.slate,a);
  numeral(k,at(floor,a,0,6),13,2.8,a,.036,H.gold);
  for(const x of [186,199]){
    pier(k,[x,125],0,7.62,4.74,12.31);
    wheel(k,[x,127.02],6.43,4.51,0,24);
  }
  for(const z of [128,135])column(k,[210,z],13.49,1.39);
  k.box([210,134],6.3,17.9,13.47,.95,H.stone);
  k.box([210,134],6.6,18.2,14.42,.41,H.brass);
  k.box([210,134],7.1,18.8,14.83,.7,H.pale);
  for(const x of [177,189])obelisk(k,[x,155],5.42,2.17);
}

export const rooms={
  'observatory-porch'(k) {
    collimator(k);
    arcade(k,[178,-140],0,4,8.79,13.67);
    for(const [i,x] of [165,178,191].entries())sight(k,[x,-135.2],i,.15*(i-1));
    for(const x of [167,184,194])obelisk(k,[x,-108.4],5.3,1.8);
    compass(k,[176,-124],9.38,12);
  },

  'sun-instrument-walk'(k) {
    const p=[52,-145];
    arch(k,p,19.6,20.8,2.82,0,0,2.37);
    // Keep the wheel between two fixed planes. The hanging strap
    // attaches behind the spokes and the sun sits proud of the hub.
    const y=11.47,rear=at(p,0,0,-1.07),face=at(p,0,0,3.12);
    hoop(k,rear,y,6.58,.43,.97,H.bronze);
    hoop(k,rear,y,5.84,.23,.68,H.brass);
    rod(k,rear,rear,y-6.44,19.41,.21,H.bronze);
    rod(k,rear,face,y,y,.39,H.bronze);
    motion(k,p,y,0,'spin',.071,()=>wheel(k,p,y,6.37,0,36));
    sun(k,face,y,4.16);
    for(const side of [-1,1]){
      const t=[52+side*22.1,-145];
      arcade(k,t,0,2,9.4,12.94);
      sight(k,at(t,0,side*3.14,5.41),0,side*.26);
      for(const x of [30,74])if(Math.sign(x-52)===side){
        const q=[x,-110];
        mount(k,q,1.93,1.82);
        armillary(k,q,4.41,2.59,.69*side);
      }
    }
    compass(k,[52,-126],14.13,16);
  },

  'crescent-arcade'(k) {
    const c=[-88,-57.51],step=2*Math.atan(4.1/43.85);
    // Short chord walls turn the northern gallery around the crescent.
    for(let i=-3;i<=3;i++){
      const a=i*step,p=at(c,a,0,-43.85);
      column(k,at(p,a,-4.1),9.67,.65,0,a-step/2);
      if(i===3)column(k,at(p,a,4.1),9.67,.65,0,a+step/2);
      hoop(k,p,9.67,4.73,.94,1.32,H.marble,a,-90,90,18);
      hoop(k,p,9.67,3.94,.13,1.47,H.glass,a,-90,90,18);
      k.box(p,8.61,1.55,14.16,.68,H.pale,a);
      if(i%2===0){
        const q=at(p,a,0,.15);
        for(const s of [-1,1]){
          const eye=at(q,a,s*1.57);
          rod(k,eye,eye,14.33,9.31,.079,H.iron);
        }
        moon(k,q,7.4,2.86,a);
      }
    }
    for(const x of [-105,-93,-68])crescentInlay(k,[x,-79],rad(x+90));
    const gate=threshold(k,'p-cres-closet',4.6),{a}=gate;
    gateway(k,gate,13.16,15.62,2.4,1.86);
    const mirror=at(gate.p,a,0,1.07);
    hoop(k,mirror,11.1,4.52,.49,1.84,H.brass,a);
    hoop(k,mirror,11.1,4.03,3.99,1.43,H.blue,a);
    moon(k,at(mirror,a,0,.8),11.1,3.36,a);
    for(const z of [-73,-91])obelisk(k,[-111,z],7.6,1.86);
    sight(k,[-102,-65],1,south);
  },
  'astrolabe-closet':closet,

  'bead-terrace'(k) {
    // The two stairs diverge at this corner. A slender south jamb
    // preserves the second approach as well as the full 12 m stair.
    const gate=threshold(k,'p-bead-dial',6.45),{p,a}=gate;
    gateway(k,gate,15.6,19.41,2.21,2.23);
    const q=at(p,a,0,.29);
    rod(k,q,q,10.17,18.91,.27,H.bronze);
    bead(k,q,10.46,3.98,a);
    hoop(k,q,10.46,4.53,.33,.45,H.gold,a);
    hoop(k,q,10.46,4.66,.21,.49,H.brass,a,0,360,32,.81);
    for(const z of [49,73])sight(k,[-78,z],2,-east);
    const bays=arcade(k,[-64,79.6],south,3,8.4,12.68);
    for(const v of [bays[0],bays[2]])mount(k,at(v,south,0,4.9),1.97,2.37);
    // The empty socket on the floor is the shadow of the dark bead.
    const c=[-64,62];
    for(const r of [2.72,4.41,9.94])k.ring(c,r,.16,.029,.009,H.iron,0,360,56);
    for(const r of [3.02,10.36])k.ring(c,r,.14,.029,.009,H.brass,0,360,56);
    for(const t of [0,120,240]) {
      const v=polar(c,7.08,t);
      k.drum(v,.87,.029,.008,H.dark,16);
      k.ring(v,1.21,.17,.029,.009,H.brass,0,360,16);
    }
  },

  'open-works-dial':laidOpen,
  'thirteenth-shaft':shaft,
};

export const roads={
  'p-obs-sun':(k,b)=>crown(k,b,.34,(k,p,y,a)=>sun(k,p,y,.96,a)),
  'p-sun-cres'(k,b) {
    for(const t of [.23,.77]){
      const {p,a,y}=station(b,t);
      opening(k,b,p,a,2*8.43);
      for(const s of [-1,1]) {
        const q=at(p,a,s*8.43);
        stanchion(k,q,a,y,5.8);
        const r=at(q,a,s*5.12);
        rod(k,q,r,y-6,y-6,1.69,H.bronze);
        if(s===1)gear(k,r,y-6,7.52,32);
        else gear(k,r,y-6,8.42,36,H.bronze);
        k.drum(q,2.32,y,1.12,H.marble,8,1.67);
        orb(k,q,y+1.78,.78,a,H.gold);
      }
    }
  },
  'p-cres-bead':(k,b)=>crown(k,b,.42,(k,p,y,a)=>moon(k,p,y,1.43,a)),
  'p-sun-dial':(k,b)=>crown(k,b,.31,(k,p,y,a)=>sun(k,p,y,1.24,a)),
  'p-dial-shaft'(k,b) {
    for(const t of [.19,.59,.86]){
      const {p,a,y}=station(b,t),r=b.w+1.54;
      opening(k,b,p,a,2*r);
      for(const s of [-1,1]){
        const q=at(p,a,r*s);
        stanchion(k,q,a,y,3.79);
        k.box(q,3.64,3.12,0,13.34,H.dark,a);
        k.box(q,3.71,3.33,12.23,.51,H.brass,a);
        k.drum(q,1.21,13.34,3.81,H.bronze,8,.12);
      }
      hoop(k,p,8.11,r+.62,1.36,2.07,H.bronze,a,-90,90,24);
      hoop(k,p,8.11,r-.48,.34,2.16,H.brass,a,-90,90,24);
    }
    const {p,a}=station(b,.5);
    k.box(p,8.71,b.s1-b.s0-.86,.026,.004,H.slate,a);
    for(let i=0;i<48;i++)k.box(station(b,(i+.5)/48).p,7.63,1.79,.03,.008,H.base,a);
  },
  'p-bead-shaft'(k,b) {
    for(const t of [.21,.72])crown(k,b,t,(k,p,y,a)=>bead(k,p,y,1.48,a));
  },
};

export function beyond(k) {
  // A colonnade is seen edge-on from the first descent and broadside
  // from the laid-open works. The sightline through the middle is open.
  for(const [x,z,a] of [[36,-5,.6],[113,-9,-.57],[157,53,-1.27],[-28,-48,1.2]]) {
    const p=[x,z];
    k.footing(p,30,8,31,a);
    for(const s of [-1,1]){
      const q=at(p,a,s*10.24);
      k.box(q,4.5,9.84,-31,31,H.stone,a);
      for(const y of [-24,-4])k.box(q,5.32,11,y,1.12,H.pale,a);
    }
    hoop(k,p,-14,11.08,1.21,9.1,H.stone,a,-90,90,20);
    hoop(k,p,-14,10.23,.36,9.26,H.brass,a,-90,90,20);
    k.slab(box2(p,7.48,3.25,a),-44,13,H.dark,box2(p,30,8,a));
    k.box(p,33,10,0,1.92,H.pale,a);
    arch(k,p,21,26,4.3,a,1.92,3.27);
    const t=at(p,a,0,.09);
    motion(k,t,25.2,a,'swing',.7,()=>weight(k,t,25.2,15.9,3.46,a),x*.36,.27);
    for(const s of [-1,1]) {
      const q=at(p,a,s*13.7);
      column(k,q,22.7,1.43,1.92);
      wheel(k,at(q,a,s*3.66),18.73,5.43,a,28);
    }
  }
}
