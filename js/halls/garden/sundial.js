// 08 · The Sundial. The warm and pearl rays are fixed in the world.
// At eight metres their inward shadows meet 17.78 metres to the south.
import { gardenSuns } from '../realms/suns.js';
import { at,angle,polar,rad,rod,hoop,numeral,armillary } from '../hours/kit.js';
import { C,S,origin,plinth,roundel,bowl,lantern } from './flora.js';
import { pier,arch,departure,screen,passage,track,lamps } from './glass.js';
import { orangery,orchard,pads } from './horizon.js';
import { twin } from './flowers.js';

function gnomon(k,p,s) {
  const q=at(p,0,9*s,-20.16);
  plinth(k,q,6,5.27,1.09,0,C.copper);
  const [dx,dy]=s===-1?gardenSuns.amber:gardenSuns.pearl;
  const tip=s*dx*8/dy;
  k.section(q,0,[[-2.81*s,1.09],[-1.68*s,1.09],[(tip-9)*s,8]],.51,C.bronze);
  k.section(q,0,[[1.46*s,1.09],[2.48*s,1.09],[(tip-9)*s,8]],.51,C.copper);
  hoop(k,at(q,0,.17*s),2.43,1.59,.27,.68,C.iron,0,0,360,22);
  hoop(k,at(q,0,.61*s),4.37,.93,.21,.69,C.brass,0,0,360,18);
  rod(k,at(q,0,-2.8*s),at(q,0,(tip-9)*s),1.09,7.93,.126,C.brass,.66);
  hoop(k,q,1.07,4.99,.22,.83,C.brass,0,-29,29,18);
}

function meridian(k,p,r) {
  for(const [scale,w,c] of [[1,.47,C.copper],[.94,.22,C.brass],[.73,.3,C.bronze],
      [.67,.14,C.bronze],[.36,.18,C.brass],[.21,.19,C.copper]])
    k.ring(p,r*scale,w,.024,.007,c,0,360,72);
  for(let j=0;j<60;j++){
    const t=j*6;
    k.bar(polar(p,r*(j%5?.956:.914),t),polar(p,r,t),j%5?.11:.186,.034,.005,C.copper);
    if(j%5===0) numeral(k,polar(p,r*.831,t),j/5||12,r*.107,rad(t),.034,C.copper);
  }
}

export const edits={
  'z-g8-ptr-w':{x:83,y:-104.16,w:6,h:5.27,angle:0},
  'z-g8-ptr-e':{x:101,y:-104.16,w:6,h:5.27,angle:0},
};
export const rooms={
  'reunion-entry-w'(k) {
    const p=origin(k);
    for(const s of S) {
      const q=at(p,0,9,12*s);
      pier(k,q,5.21,2.71);
      lantern(k,q,5.21,3.44,s<0?C.honey:C.lilac);
      k.bar(at(p,0,-19,12*s),at(p,0,17,4*s),.44,.025,.012,s<0?C.bronze:C.plum);
    }
    twin(k,at(p,0,-16,8));
  },
  'amber-chapel-yard'(k){
    const p=origin(k);
    screen(k,at(p,0,-5,-20),0,39,16.31,5,C.honey);
    for(const s of S) {
      const q=at(p,0,15*s,14);
      plinth(k,q,4,4,2.13);
      armillary(k,q,5.4,3.52,0,C.honey);
    }
    meridian(k,p,12);
  },
  'lilac-chapel-s'(k) {
    const p=origin(k);
    for(const s of S) {
      const q=at(p,0,18*s,-4);
      arch(k,q,Math.PI/2,20,19,2.54);
      hoop(k,q,16.88,2.54,.28,.51,C.lilac,Math.PI/2,0,360,22);
    }
    numeral(k,at(p,0,0,17),12,4.17,Math.PI);
    roundel(k,p,11.87);
  },
  'gnomon-vault'(k){
    const p=origin(k);
    for(const s of S) {
      const q=at(p,0,s*9,6);
      plinth(k,q,4.53,4.53,1.29);
      k.section(q,Math.PI/2,[[-1.84,1.29],[1.84,1.29],[1.29,8.11]],1.16,C.bronze);
      k.record(q,3.68,1.16,1.29,6.82,Math.PI/2,C.bronze,'pointer');
      hoop(k,q,3.05,1.27,.35,1.32,C.brass,Math.PI/2,0,360,20);
    }
    meridian(k,p,8.96);
  },
  'shadow-meet-turn'(k){
    const p=origin(k),court=k.c.lay.P.find(q=>q.id==='sundial-court');
    for(const s of S) {
      const q=at(p,0,14*s,8);
      // The two sighting rings converge on the point where the
      // gnomons' inward shadows touch, even from this oblique deck.
      const [,dy,dz]=gardenSuns.amber;
      const a=angle(q,[court.x,court.z-20.16-8*dz/dy])+Math.PI/2;
      plinth(k,q,4.81,4.81,1.54,a);
      hoop(k,q,4.7,3.25,.42,.57,s<0?C.brass:C.plum,a,0,360,28);
      k.bar(at(q,a,-3.24),at(q,a,3.24),.21,4.62,.16,C.iron);
      k.bar(q,p,.26,.026,.014,s<0?C.bronze:C.plum);
    }
  },
  'sundial-court'(k){
    const p=origin(k);
    meridian(k,p,16.94);
    for(const s of S)gnomon(k,p,s);
    twin(k,at(p,0,0,-22.46));
  },
  'gardeners-gate-ne'(k) {
    const p=origin(k);
    const a=departure(k,0,24,18,2.67,C.pearl);
    for(const s of S)bowl(k,at(p,a,s*15,2),3.93,s<0?C.honey:C.lilac);
  }
};

export const roads={
  'p-g8-1'(k,b){lamps(k,b,C.amber);track(k,b,C.plum);},
  'p-g8-2':(k,b)=>track(k,b,C.lilac),
  'p-g8-3':(k,b)=>track(k,b,C.honey),
  'p-g8-4':(k,b)=>lamps(k,b,C.lilac,4),
  'p-g8-5':(k,b)=>track(k,b,C.bronze),
  'p-g8-7':(k,b)=>passage(k,b,C.ice,{count:4}),
  'p-g8-8':(k,b)=>track(k,b,C.honey),
};
export const back={
  'the-sundial'(k) {
    k.y=6;
    orangery(k,[43,-123],-.67,16,34,35,false,C.honey);
    screen(k,[52,-112],-.67,27,17,4,C.honey);
    orchard(k,[42,-168],12,32,C.cream);
    const p=[119,-152];
    k.footing(p,32,28,12,-.62);
    screen(k,p,-.62,26,25,3,C.lilac);
    for(const s of S){
      const q=at(p,-.62,s*13);
      pier(k,q,29,4.9,-.62);
      k.drum(q,3.14,29,14,C.plum,8,.17);
    }
    k.section(p,-.62,[[-13,25],[13,25],[0,37]],2.4,C.stone);
    pads(k,[114,-54],12);
  }
};
export const views={
  'reunion-entry-w':[[0,0,-90,8,10],[-82,17,[-201,14,92],41,54]],
  'amber-chapel-yard':[[-10,2,-57,8,9],[0,23,[-102,14,92],51,54]],
  'lilac-chapel-s':[[-9,1,-71,8,9],[161,18,[-12,11,146],51,55]],
  'gnomon-vault':[[0,-8,180,9,7],[180,21,[-12,8,212],29,52]],
  'shadow-meet-turn':[[-8,6,-54,7,10],[-54,15,[-12,9,-9],42,56]],
  'sundial-court':[[0,10,0,8,9],[0,13,[92,9,-90],39,57]],
  'gardeners-gate-ne':[[-6,5,-45,7,10],[-42,14,[176,15,-158],42,55]],
};
