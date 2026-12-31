// The Late Courier. Piles of tied mail and brass-bound cases accumulate
// on the descent. The broken sundial lies on the outer terrace.
import {
  H, at, rad, polar, angle, box2, solid, rod, hoop, motion, orb,
  wheel, clock, arch, obelisk, column, weight, glass, numeral,
} from './kit.js';
import { arcade, pier, compass, station, stanchion, crown, threshold, gateway, terminal, opening } from './zenith-instruments.js';

const east=Math.PI/2, south=Math.PI;

// A single padded outline encloses each stack, including protruding
// clasps. Individual straps and wax seals read best from above.
function parcel(k,p,a,y,w,paper=false) {
  const d=w*.62,h=w*(paper?.53:.6),color=paper?H.marble:H.copper;
  k.box(p,w,d,y,h,color,a);
  for(const s of [-1,1]){
    k.box(at(p,a,s*w*.32),w*.064,d*1.038,y,h*1.03,paper?H.bronze:H.brass,a);
  }
  if(paper) {
    k.box(p,w*1.02,.063*w,y,h*1.02,H.bronze,a);
    k.drum(p,w*.105,y+h*1.02,.058*w,H.copper,8);
    k.drum(p,w*.069,y+h*1.078,.012*w,H.bronze,8);
  } else {
    k.box(p,1.023*w,1.05*d,y+.67*h,.092*h,H.bronze,a);
    k.box(at(p,a,0,d*.522),.148*w,.058*w,y+.46*h,.38*h,H.gold,a);
    k.box(p,.32*w,.11*w,y+h,.088*w,H.iron,a);
  }
}

function pile(k,p,a,count=3,rows=2,paper=false) {
  const step=2.06;
  solid(k,p,count*step,1.52,a);
  for(let i=0;i<count;i++){
    const q=at(p,a,(i-(count-1)/2)*step);
    let y=0;
    for(let j=0;j<rows-((i+1)%3===0?1:0);j++){
      const w=1.89-j*.24,mail=paper||j%2===1;
      parcel(k,q,a+.06*(i%2?1:-1)*(j+1),y,w,mail);
      y+=w*(mail?.57:.675);
    }
  }
}

function sack(k,p,a=0) {
  solid(k,p,1.63,1.63,a);
  k.drum(p,.62,0,.64,H.bronze,9,.8,a);
  k.drum(p,.8,.64,.98,H.copper,9,.36,a);
  k.drum(p,.39,1.62,.14,H.brass);
  k.drum(p,.27,1.76,.32,H.copper,9,.54,a);
  k.box(at(p,a,0,.65),.42,.25,.83,.45,H.pale,a);
}

function rack(k,p,a,w,h,y=0,n=5,rows=4) {
  const bottom=.2*h;
  k.box(at(p,a,0,-.24),w,.43,y,h,H.ink,a);
  k.box(p,w,.98,y,bottom,H.bronze,a);
  if(!y)solid(k,p,w+.28,1.26,a);
  for(let j=0;j<=rows;j++){
    const v=y+bottom+(h-bottom)*j/rows;
    k.box(p,w+.092,.97,v,.081,j===rows?H.brass:H.bronze,a);
    if(j===rows)break;
    for(let i=0;i<n;i++)if((j*2+i*3)%5<=1){
      const q=at(p,a,w*((i+.5)/n-.5),.28);
      k.box(q,w/n*.67,.52,v+.08,.12+((i+j)%3)*.049,(i+j)%2?H.pale:H.sand,a);
    }
  }
  for(let i=0;i<=n;i++)k.box(at(p,a,w*(i/n-.5)),.102,1,y,h,H.brass,a);
  k.box(p,w+.24,1.13,y+h+.08,.14,H.copper,a);
}

function bell(k,p,y,r) {
  k.drum(p,r*.87,y-1.26*r,.32*r,H.brass,12,r*.58);
  k.drum(p,r*.59,y-.94*r,.74*r,H.bronze,12,r*.46);
  k.drum(p,r*.46,y-.2*r,.2*r,H.gold,12,.23*r);
  k.drum(p,r,y-r*1.29,.122*r,H.gold);
  orb(k,p,y-r*1.46,r*.28,0,H.bronze);
}

function belfry(k,p,a,n,span,h) {
  const bays=arcade(k,p,a,n,span,h);
  for(const [i,q] of bays.entries()) {
    rod(k,q,q,h-.49,h-3,.16,H.bronze);
    bell(k,q,h-2.91,i%2?1.1:1.39);
  }
  return bays;
}

// Brass tubes cranked over a rack. The two return bends are in a
// vertical plane so their open sides are visible down the passage.
function chute(k,p,a) {
  solid(k,p,4.73,1.47,a);
  for(const s of [-1,1]) {
    const q=at(p,a,s*1.87);
    k.drum(q,.69,0,.8,H.bronze,12,.47);
    k.drum(q,.46,.8,3.96,H.brass);
    for(const y of [.93,1.36,3.9,4.47])k.drum(q,.53,y,.14,H.bronze);
    const t=at(p,a,s*.845);
    hoop(k,t,4.76,1.46,.87,.87,H.brass,a,s<0?-90:0,s<0?0:90,12);
    k.box(t,.3,.99,5.25,.99,H.bronze,a);
  }
  k.box(p,1.85,.84,5.33,.87,H.brass,a);
  rack(k,p,a,2.14,3.03,0,3,3);
  clock(k,at(p,a,0,.5),5.72,1.03,a);
}

// A fan of separately pivoted primaries. The lighter edge is the quill.
function wing(k,p,s) {
  const root=at(p,0,2.08*s,-.74),elbow=at(p,0,2.89*s,-.74);
  rod(k,root,elbow,5.07,7.13,.39,H.iron);
  orb(k,root,5.07,.41,0,H.brass);
  orb(k,elbow,7.13,.39,0,H.gold);
  for(let i=0;i<8;i++){
    const a=rad(-30+i*12.7),l=3.48-i*.265;
    const v=(u,w)=>[s*(u*Math.cos(a)-w*Math.sin(a)),7.13-u*Math.sin(a)-w*Math.cos(a)];
    k.section(elbow,0,[v(.31,0),v(1.23,-.19),v(l-.42,-.13),v(l,0),v(l-.43,.14),v(.96,.16)],.17,H.brass);
    k.section(elbow,0,[v(.41,0),v(.87,.104),v(l-.08,0),v(.99,-.035)],.21,H.gold);
    k.section(elbow,0,[v(.24,-.061),v(1.28,0),v(.24,.088)],.23,H.bronze);
  }
  for(const [x,h] of [[3.59,6.42],[4.73,7.03],[5.47,8.34]]){
    const q=at(p,0,s*x,-.74);
    rod(k,q,elbow,h,7.13,.065,H.bronze);
    rod(k,q,q,h,h-1.58,.06,H.bronze);
    bell(k,q,h-1.58,.35);
  }
}

function dispatch(k) {
  const p=[132,-59];
  k.box(p,12,5,0,.49,H.base);
  k.box(p,11.81,4.84,.49,.17,H.marble);
  k.box(at(p,0,0,-1.36),6.7,1.29,.66,4.8,H.stone);
  rack(k,at(p,0,0,-.44),0,4.22,3.39,.66,6);
  for(const s of [-1,1]){
    const q=at(p,0,s*2.72);
    pier(k,q,0,1.29,3.61,4.96,.66);
    k.box(at(q,0,0,1.58),.65,.27,1.51,2.78,H.shade);
    hoop(k,at(q,0,0,1.61),4.2,.43,.14,.25,H.brass,0,-90,90,10);
    for(let i=0;i<11;i++)k.box(at(q,0,0,1.75),.59,.09,1.66+i*.21,.073,H.slate);
    column(k,at(p,0,1.95*s,1.44),2.06,.16,1.95);
    parcel(k,at(p,0,s*4.68,.4),-.05*s,.66,1.94,true);
    parcel(k,at(p,0,s*4.71,.5),.07*s,1.77,1.52);
    wing(k,p,s);
  }
  k.box(p,6.29,3.75,4.87,.66,H.marble);
  k.box(p,6.52,3.65,5.53,.19,H.brass);
  hoop(k,at(p,0,0,1.28),2.87,2.43,.35,.81,H.marble,0,-77,77,20);
  k.box(at(p,0,0,1.47),4.25,1.31,.66,1.16,H.pale);
  k.box(at(p,0,0,1.56),4.67,1.41,1.82,.21,H.bronze);
  // The brass bezel stands proud of the lintel.
  k.box(at(p,0,0,1.92),.94,.28,4.94,.58,H.bronze);
  clock(k,at(p,0,0,2.07),5.44,1.51);
  for(let i=-1;i<=1;i++)parcel(k,at(p,0,i*1.47,.82),i*.24,5.72,1.3,true);
  parcel(k,at(p,0,-.44,.78),-.12,6.46,1.14,true);
  parcel(k,at(p,0,.74,1.25),.12,2.03,.92,true);
  wheel(k,at(p,0,0,-2.08),3.31,1.71,Math.PI,20);
}

function fallen(k) {
  const p=[112.7,-50.1], a=-.44;
  const q=at(p,a,3.37);
  pier(k,p,a,4.42,4.46,4.03);
  clock(k,at(p,a,0,1.94),2.23,1.05,a,true);
  k.slab(box2(p,3.61,3.61,a),4.03,5.13,H.marble,box2(p,2.93,2.93,a));
  k.section(p,a,[[-1.47,9.16],[1.47,9.16],[-1.44,10.23]],2.95,H.stone);
  const apex=at(p,a,-.68);
  k.section(apex,a,[[1.46,10.48],[1.35,14.26],[0,16.64],[-1.29,14.44],[-1.44,11.34]],2.74,H.marble);
  k.section(apex,a,[[-1.31,14.41],[0,16.71],[1.34,14.28]],2.81,H.brass);
  k.section(p,a,[[-1.49,9.02],[1.42,8.92],[.76,10.63],[-1.6,11.42]],2.48,H.slate);
  solid(k,q,6.78,2.39,a);
  k.section(p,a,[[-.46,11.73],[6.68,0],[4.4,0],[.6,5.91]],1.74,H.bronze);
  k.section(p,a,[[-.49,11.88],[6.72,0],[6.13,0],[.05,10.47]],1.87,H.gold);
  hoop(k,at(p,a,2.67),3.1,1.67,.54,2.17,H.brass,a);
  wheel(k,at(p,a,-2.19,2.7),1.62,1.66,a,16);
  solid(k,at(p,a,-2.19,2.7),3.45,.94,a);
}

export const rooms={
  'minute-station'(k) {
    const bays=belfry(k,[-165,-129],east,3,8.1,13.7);
    for(const q of [bays[0],bays[2]]) {
      pile(k,at(q,east,0,5),east,3,2);
      sack(k,at(q,east,0,7.2),east);
    }
    for(const x of [-194,-184,-174])sack(k,[x,-140]);
    rack(k,[-199,-139],0,5.82,4.51);
    chute(k,[-190,-111],south);
    obelisk(k,[-202,-111],9.2,2);
    compass(k,[-184,-126],10.2,12);
  },

  'baggage-terrace'(k) {
    const bays=arcade(k,[-144,-3],south,4,8.35,14.38);
    for(const [i,p] of bays.entries()){
      pile(k,at(p,south,0,1.93),south,i%2?2:3,i%3?3:2);
      if(i===1)weight(k,p,13.28,6.47,1.66,south);
      else{
        const q=at(p,south,0,.65);
        rod(k,q,q,14.38,9.2,.13,H.bronze);
        clock(k,q,9.08,1.65,south,i===2);
      }
    }
    for(const z of [-34,-19]) {
      pile(k,[-161,z],-east,4,3);
      sack(k,[-159.42,z-2],-east);
    }
    for(const x of [-131,-119]){
      rack(k,[x,-41],0,6.74,5.68);
      pile(k,[x+1.4,-38.7],0,2,2);
    }
    const bevel=angle([-107,-20],[-118,0]);
    belfry(k,at([-112.5,-10],bevel,0,2.8),bevel,1,6.65,9.27);
    pile(k,[-114,-33],east,3,2);
    // The two luggage runs close into one oval track.
    for(const r of [5.43,8.14,8.64]){
      const c=r===8.14?H.brass:H.bronze;
      k.ring([-149,-22],r,.13,.029,.009,c,180,360,26);
      k.ring([-127,-22],r,.13,.029,.009,c,0,180,26);
      for(const z of [-22+r-.065,-22-r+.065])k.bar([-149,z],[-127,z],.13,.029,.009,c);
    }
    for(const x of [-149,-127])k.ring([x,-22],1.89,.2,.029,.009,H.brass,0,360,24);
  },

  'dead-letter-arc'(k) {
    for(const s of [-1,1]){
      const p=[-72+s*18.6,111.5];
      const bays=arcade(k,p,south,2,9.91,s===1?13:15,0,true);
      for(const [i,q] of bays.entries()){
        const t=at(q,south,0,.99);
        rack(k,t,south,5.65,6.11);
        pile(k,at(t,south,0,1.93),south,3,i?2:3,true);
      }
      pile(k,[-72+s*5.92,109.18],south,2,3);
    }
    const gate=threshold(k,'p-dead-vault',2);
    gateway(k,gate,11.18,15,2.16,1.74);
    clock(k,at(gate.p,gate.a,0,1.19),12.41,2.72,gate.a,true);
    pile(k,[-99,91],-east,5,2,true);
    for(const x of [-74,-46]) {
      rack(k,[x,74],0,5.52,4.94);
      pile(k,[x,76.3],0,3,2);
    }
    column(k,[-101,78],10.34,.96);
    column(k,[-99,102],4.2,.94);
    obelisk(k,[-44,103],8.46,2.1);
    // Brass cancellation die, struck twice on the parcel floor.
    for(const p of [[-78,91],[-66,95]]){
      for(const r of [4.27,4.71])k.ring(p,r,.14,.029,.009,H.bronze,0,360,40);
      for(const d of [-.69,0,.69])k.bar(at(p,-.42,-3.64,d),at(p,-.42,3.64,d),.18,.029,.009,H.brass);
    }
  },

  'lost-post-vault'(k) {
    const p=[-72,158];
    for(let i=-4;i<=4;i++){
      const t=180+i*29, q=polar(p,11.66,t),a=rad(t);
      const posts=2;
      solid(k,at(q,a,0,-.2),5.46,.76,a);
      rack(k,at(q,a,0,.72),a,4.21,i%2?5.15:6.24);
      for(let j=-posts;j<=posts;j++){
        const f=at(q,a,j*1.29,-.28);
        k.drum(f,.095,0,8.1,H.bronze,8);
      }
      const half=rad(14.5);
      for(const s of i===-4?[-1,1]:[1])
        column(k,at(q,a,s*11.66*Math.tan(half)),8.1,.41,0,a+s*half);
      k.box(q,6.24,1.2,8.06,.49,H.brass,a);
      k.box(q,6.27,1.3,8.55,.33,H.pale,a);
      if(Math.abs(i)===2) pile(k,at(q,a,0,3.05),a,2,2,true);
    }
    compass(k,p,6.5,12);
  },

  'pendulum-sorting-hall'(k) {
    // Swing well clear of the bridge head even at the ends of its arc.
    const gate=threshold(k,'p-hall-ring',8.6),{p,a}=gate;
    gateway(k,gate,20,23.42,2.84,2.67);
    motion(k,p,21.61,a,'swing',.81,()=>weight(k,p,21.61,14.18,3.14,a),.11,.23);
    for(const s of [-1,1]){
      arch(k,[-9,-18+s*16],13.27,17.82,2.67,s<0?0:south,0,2.33);
      const q=[-9,-18+s*16];
      wheel(k,q,16.43,4.13,0,24);
      clock(k,at(q,0,0,-s*1.59),16.43,2.85,s<0?0:south);
      chute(k,[-9,-18+s*13.1],s<0?0:south);
      for(const x of [-29,-17])sack(k,[x,-18+s*12]);
    }
    pile(k,[-25,-32],0,3,3);
    const c=[-14,-18];
    for(const r of [7.77,10.93,12.08])k.ring(c,r,.14,.029,.009,H.bronze,0,360,56);
    for(let i=0;i<60;i++){
      k.bar(polar(c,i%5?10.17:9.47,i*6),polar(c,10.86,i*6),.18,.029,.01,H.brass);
    }
  },

  'pigeonhole-ridge'(k) {
    // Follow a single arc around the northern side of the sorting walk.
    const stations=[-17,0,17].map(t=>[polar([54,110],48,t),rad(t)]);
    for(const [q,a] of [...stations,[[88,78],east]]) {
      chute(k,q,a);
      rack(k,at(q,a,4.82),a,4.11,4,0,4,4);
      pile(k,at(q,a,3.05,2.1),a,2,2);
    }
    const bays=belfry(k,[64,94],south,4,10.8,12.43);
    for(const [i,q] of bays.entries()){
      rack(k,at(q,south,0,1.12),south,7.2,6.4,0,6);
      pile(k,at(q,south,0,3.23),south,3,2);
      numeral(k,at(q,south,0,13),10-i,3.6,east,.029,H.brass);
    }
  },

  'dispatch-ring'(k) {
    dispatch(k);
    fallen(k);
    const c=[132,-32], tangent=q=>angle(q,c)-east;
    const q=[161.4,-35.43],a=tangent(q);
    const bays=belfry(k,q,a,2,7.75,10.24);
    for(const [p,bearing] of [[at(bays[1],a,0,2.84),a],
      ...[[106,-18],[151,-15]].map(v=>[v,tangent(v)])]) {
      chute(k,p,bearing);
      pile(k,at(p,bearing,5.64),bearing,2,2);
      sack(k,at(p,bearing,-3.69),bearing);
    }
    const letters=[124,-57];
    stackLetters(k,letters,tangent(letters));
    for(const u of [-2,2])sack(k,at(bays[0],a,u,2.84),a);
    pile(k,[143,-57.64],.37,2,2);
    for(const [r,w] of [[9.81,.16],[12.47,.21],[12.96,.09],[16.6,.12]])
      k.ring(c,r,w,.029,.008,H.brass,0,360,64);
    for(let i=0;i<12;i++)numeral(k,polar(c,11.17,i*30),i||12,1.83,rad(30*i),.032);
    // A shallow socket marks where the fallen style used to stand.
    for(const t of [24,204]){
      const tip=polar(c,21.54,t),heel=polar(c,3.86,t);
      k.bar(heel,tip,.25,.029,.01,H.bronze);
    }
    k.ring(c,3.86,.28,.029,.01,H.bronze,0,360,42);
    k.ring(c,3.23,.14,.029,.01,H.brass,0,360,42);
  },

  'express-pier'(k) {
    const gate=terminal(k,4.1),{p,a}=gate;
    gateway(k,gate,15,17.8,2.43,2.26);
    clock(k,at(p,a,0,1.43),17.46,3.27,a);
    for(const s of [-1,1]){
      const q=[197,-124+s*14.39];
      belfry(k,q,s<0?0:south,2,8.35,12.45);
      const r=at(q,0,8.35/2);
      pile(k,at(r,0,0,-s*1.9),s<0?0:south,3,2);
    }
    chute(k,[184.16,-131],-east);
    compass(k,[202,-124],10,12);
  },
};

function stackLetters(k,p,a) {
  pile(k,p,a,2,3,true);
  sack(k,at(p,a,-2.96),a);
}

export const roads={
  'p-min-bag':(k,b)=>crown(k,b,.27),
  'p-bag-dead'(k,b) {
    for(const [t,s] of [[.25,1],[.69,-1],[.87,-1]]){
      const {p,a}=station(b,t),q=at(p,a,(b.w-1.43)*s);
      const y=b.parts[0][2];
      parcel(k,q,a,y,1.63);
      solid(k,q,1.76,1.29,a);
    }
  },
  'p-bag-hall':(k,b)=>crown(k,b,.69),
  'p-dead-ridge'(k,b) {
    const {p,a,y}=station(b,.5),L=b.s1-b.s0-8;
    k.box(p,b.w*2+4.52,L+1.65,y+9.78,.84,H.stone,a);
    k.box(p,b.w*2+4.79,L+1.93,y+10.62,.24,H.pale,a);
    for(const s of [-1,1]){
      for(let i=0;i<=8;i++){
        const centre=at(p,a,0,(i/8-.5)*L);
        if(s===1)opening(k,b,centre,a,2*(b.w+1.15));
        const q=at(centre,a,s*(b.w+1.15));
        stanchion(k,q,a,y,2.18);
        column(k,q,9.8,.67,y,a);
        if(i===8) continue;
        const t=at(q,a,0,L/16);
        rack(k,t,a+east*s,L/8-2.08,5.66,y,6,5);
        k.box(t,1.34,L/8,y-.43,.43,H.base,a);
        clock(k,t,y+8.42,1.64,a+east*s);
      }
    }
    for(let i=0;i<5;i++)numeral(k,at(p,a,0,L*(.4-i*.2)),i+2,2.24,a,y+.031);
  },
  'p-hall-ring':(k,b)=>crown(k,b,.7),
  'p-ring-express':(k,b)=>crown(k,b,.84),
};

export function beyond(k) {
  for(const [x,z,a] of [[104,-90,.21],[-183,-53,1.14],[-111,133,-2],[28,43,.42],[198,-45,-.81]]) {
    const p=[x,z];
    k.footing(p,34,10,1.22,a);
    for(const u of [-15.84,-5.28,5.28,15.84]){
      const q=at(p,a,u);
      k.box(q,2.81,10.1,-21,20,H.base,a);
      k.box(q,3.15,10.58,-7.8,.88,H.pale,a);
      k.slab(box2(q,.27,1.32,a),-30,9,H.dark,box2(q,2.81,10.1,a));
    }
    for(const u of [-10.56,0,10.56]){
      const q=at(p,a,u);
      hoop(k,q,-6.64,5.91,1.79,9.71,H.stone,a,-90,90,14);
      hoop(k,q,-6.64,4.42,.41,10.18,H.pale,a,-90,90,14);
    }
    k.box(p,36,11,0,2.2,H.stone,a);
    const bays=arcade(k,p,a,3,10.56,15.1,2.2);
    for(const [i,q] of bays.entries()){
      if(i===1) {
        rod(k,q,q,15.93,23.72,.44,H.bronze);
        clock(k,at(q,a,0,.94),18.66,5.37,a);
        weight(k,q,15.81,7.84,2.38,a);
      } else {
        const r=at(q,a,0,-1.07);
        wheel(k,r,17.73,5.14,a,26);
        glass(k,q,2.2,9.84,2.28);
      }
    }
  }
}
