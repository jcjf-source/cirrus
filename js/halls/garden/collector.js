// 03 · Keep It Dark. The receiver belongs on the eastern rim. Only
// the defensible altar and its low hoops occupy the middle.
import { at,angle,polar,rad,rod,hoop } from '../hours/kit.js';
import { C,S,origin,plinth,root,roundel,tree,bowl } from './flora.js';
import { departure,screen,barrel,dome,passage,track,lamps,veil } from './glass.js';
import { orangery,orchard,pads } from './horizon.js';
import { dialFlower,petal } from './flowers.js';

export function mirror(k,p,a,c=C.amber,r=3.4) {
  const w=1.87*r;
  plinth(k,p,w,w,.46*r,a);
  const y=1.61*r;
  for(const s of S) {
    const q=at(p,a,.83*r*s);
    rod(k,at(q,a,0,.39*r),q,.46*r,y,.139*r,C.copper);
    rod(k,at(q,a,0,-.39*r),q,.46*r,y,.139*r,C.copper);
  }
  k.box(p,r*2.24,.14*r,y-r*.085,r*.17,C.bronze,a);
  for(const [size,line,d,col] of [[1,.125,.23,C.iron],[.97,.058,.267,C.brass],[.876,.875,.08,c]])
    hoop(k,p,y,size*r,line*r,d*r,col,a,0,360,28,rad(-24));
}
function collector(k,p) {
  const a=Math.PI/2;
  plinth(k,p,13.42,8.34,1.8,a);
  k.drum(p,3.52,1.8,1.2,C.bronze,12,2.63);
  k.drum(p,2.77,3,1.32,C.brass,12,1.79);
  k.drum(p,.94,4.31,6.64,C.copper,10,.62);
  for(const s of S) {
    root(k,p,a,[[3.49*s,1.72,2.02,.38],[s*2.36,2.53,1.21,.42],[s*.51,5.61,.85,.36],
      [-s*.81,7.17,.57,.29],[s*.41,9.96,.57,.19]],C.brass);
    petal(k,p,5.41,a,s*1.24,3.96,2.23,C.bronze);
  }
  dialFlower(k,p,10.97,a,5,C.gold,true);
}
function altar(k,p) {
  plinth(k,p,4.96,4.96,.89);
  k.drum(p,1.92,.89,1.08,C.stone,10,2.35);
  k.drum(p,2.42,1.97,.217,C.chalk,12);
  k.ring(p,1.99,.24,2.18,.08,C.brass,0,360,24);
  for(const r of [1.54,2.12])hoop(k,at(p,0,1.66),2.22,r,.18,.23,C.bronze,Math.PI/2,-98,98,24);
}

export const rooms={
  'petal-entry-nw'(k) {
    const p=origin(k);
    tree(k,at(p,0,-13,7),21,0,9.46,null);
    screen(k,at(p,0,4,-15),0,29,9,3,C.honey,true);
    mirror(k,at(p,0,11,11),rad(131));
    roundel(k,p,7);
  },
  'amber-arcade-w'(k) {
    const p=origin(k);
    barrel(k,at(p,0,-3),0,39,31,33,3,C.honey);
    for(const s of S)mirror(k,at(p,0,-16,11*s),rad(-90-18*s));
    roundel(k,p,11.99);
  },
  'trellis-bend-s'(k) {
    const p=origin(k);
    tree(k,at(p,0,-17,12),23,rad(23),8.66,C.cream);
    screen(k,at(p,0,-8.75,-19),0,24,13,3,C.honey,true);
    for(const s of S) {
      const q=at(p,0,s*9,18);
      plinth(k,q,5,4,.82);
      petal(k,q,.56,Math.PI,s*.5,6.31,3.26,C.bronze,true);
    }
    roundel(k,p,12);
  },
  'petal-vault'(k) {
    const p=origin(k);
    screen(k,at(p,0,0,11),0,23,9,3,C.honey);
    for(const s of S) {
      const q=at(p,0,s*8,4);
      plinth(k,q,5.22,7.65,1.12);
      petal(k,q,.51,Math.PI,-s*.28,9.2,4.16,C.brass,s>0);
      bowl(k,at(p,0,8*s,-6),2.99,C.gold);
    }
  },
  'mirror-turn-se'(k) {
    const p=origin(k);
    for(const s of S) {
      mirror(k,at(p,0,s*17,-10),-s*1.05,C.cream,4.22);
      mirror(k,at(p,0,s*14,15),s*2.34,C.honey);
    }
    roundel(k,p,10);
  },
  'gold-flower-court'(k) {
    const p=origin(k);
    dome(k,p,27,11.16,16,C.honey,{omit:[0,7,8,9,10,11,12,13],crack:[3,4,5,11,12,13],eye:.32,tall:.76});
    for(const t of [45,135,315]) {
      const q=polar(p,27,t);
      root(k,q,rad(t),[[0,0,0,.67],[.15,4,.39,.56],[1.17,9,.71,.51],
        [.46,12.69,.58,.49],[-.62,18,1.4,.44],[-.97,24.02,6.86,.22],[-1.41,28.13,12.83,.09]],C.white);
    }
    roundel(k,p,19);
    altar(k,p);
    collector(k,at(p,0,22));
  },
  'suntrap-exit-n'(k) {
    const p=origin(k);
    departure(k,4,26,17.9,2.64);
    for(const s of S)mirror(k,at(p,0,15*s,6),-s*2.3,C.glass);
    k.ring(p,12,.34,.028,.012,C.bronze);
  }
};
export const roads={
  'p-g3-1':(k,b)=>passage(k,b,C.honey,{flowers:true}),
  'p-g3-2':(k,b)=>track(k,b,C.honey),
  'p-g3-sec':(k,b)=>veil(k,b,C.gold),
  'p-g3-3':(k,b)=>passage(k,b,C.amber,{crack:3}),
  'p-g3-4':(k,b)=>track(k,b,C.glass),
  'p-g3-5':(k,b)=>lamps(k,b,C.amber,6),
  'p-g3-6':(k,b)=>lamps(k,b,C.cream,3),
  'p-g3-7':(k,b)=>track(k,b,C.honey),
  'p-g3-8':(k,b)=>passage(k,b,C.glass),
};
export const back={
  'keep-it-dark'(k){
    k.y=12;
    orangery(k,[172,-68],rad(58),12,33,27,true,C.honey);
    orchard(k,[163,-8],8,27,C.cream);
    orchard(k,[62,-85],10,32,C.cream);
    // Run the glasshouse parallel to the upper walk. Leave a channel
    // between the roots on its long side and the edge of the bridge.
    const b=k.c.lay.road('p-g3-4'),a=angle(b.A,b.C);
    const p=at(b.A,a,b.s0+(b.s1-b.s0)/3,b.w+25);
    orangery(k,p,a-Math.PI/2,15,38,39,false,C.amber);
    pads(k,[152,-20],8);
  }
};
export const views={
  'petal-entry-nw':[[0,0,-149,9,10],[-128,19,[-161,13,-137],42,55]],
  'amber-arcade-w':[[0,-11,155,8,9],[181,13,[-154,17,16],47,58]],
  'trellis-bend-s':[[-10,3,-100,9,9],[-139,24,[-43,17,134],52,54]],
  'petal-vault':[[0,-8,180,8,8],[180,15,[-42,15,200],29,55]],
  'mirror-turn-se':[[-9,2,-21,8,9],[3,23,[112,15,112],49,53]],
  'gold-flower-court':[[-10,5,-75,7,10],[-84,5,[124,16,-34],34,58]],
  'suntrap-exit-n':[[0,8,0,9,10],[0,8,[120,17,-158],28,60]],
};
