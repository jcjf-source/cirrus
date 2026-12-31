// 09 · The Two Gardeners. Both instruments sit on the eastern rim.
// The iris and the western pin are built again, from below, in 12.
import { at,rad,rod,hoop,armillary,gear } from '../hours/kit.js';
import { C,S,origin,root,glow,roundel,plinth,bowl,sprays } from './flora.js';
import { arch,departure,barrel,screen,dome,track,lamps,passage,veil } from './glass.js';
import { orangery,orchard,pads } from './horizon.js';
import { iris } from './iris.js';

function instrument(k,p,s) {
  const a=Math.PI/2,c=s<0?C.honey:C.lilac;
  plinth(k,p,8.43,5.04,1.64,a);
  k.drum(p,2.49,1.64,1.18,C.bronze,12,1.88,a);
  k.drum(p,1.98,2.82,1.16,C.copper,12,2.22,a);
  for(const t of S){
    const u=at(p,a,t*6.03);
    rod(k,at(p,a,t*1.88),at(p,a,t*5.44),1.41,5.24,.71,C.copper);
    rod(k,at(p,a,t*5.44),u,5.24,10,.63,C.bronze);
    k.box(u,1.73,1.31,9.43,1.14,C.brass,a);
  }
  hoop(k,p,10,6,.55,.61,C.iron,a,0,360,36);
  glow(k,()=>hoop(k,p,10,5.68,.247,.68,c,a,0,360,36));
  armillary(k,p,10,4.94,a+s*.36,c);
  rod(k,at(p,a,-6),at(p,a,6),10,10,.224,C.brass);
}

function knot(k,p,t) {
  const a=rad(t),q=at(p,a,0,-8);
  root(k,q,a,[[0,31.93,0,.613],[2.35,29.37,1.93,.51],
    [1.92,26.2,.69,.418],[.71,24.38,.24,.24],[1.3,20.8,-.68,.096]]);
  root(k,q,a,[[1.92,26.2,.69,.38],[.12,24,1.12,.211],[-2.71,22.8,1.33,.081]],C.shadow);
}

export const edits={
  'z-g9-inst':{x:9,y:-68,w:5.04,h:19.2,angle:0},
};
export const rooms={
  'dome-sw-entry'(k) {
    const p=origin(k);
    barrel(k,p,Math.PI/2,29,28,23.4,3,C.ice,1);
    for(const s of S) {
      const q=at(p,0,-14,s*10.3);
      root(k,q,0,[[0,19.14,0,.56],[.97,15,2.75*s,.41],[-1.21,11,.13,.37],[.43,6.9,1.27,.11]]);
      sprays(k,q,18.91,5.45,0,C.leaf);
    }
    roundel(k,p,10.22);
  },
  'amber-arc-se'(k) {
    const p=origin(k);
    screen(k,at(p,0,0,19),0,49,16.51,6,C.honey);
    for(const s of S) {
      arch(k,at(p,0,15*s,14),0,14.32,14,1.72,0,C.gold);
      bowl(k,at(p,0,s*15,14),3.74,C.cream);
    }
    roundel(k,p,12.52);
  },
  'lilac-arc-ne'(k) {
    const p=origin(k);
    screen(k,at(p,0,13,16),0,18,13.34,3,C.lilac);
    arch(k,at(p,0,-14,-3),Math.PI/2,26,20.71,2.13,0,C.lilac);
    bowl(k,at(p,0,17,-16),5.39,C.lilac);
    roundel(k,p,11.78);
  },
  'hinge-vault'(k) {
    const p=origin(k);
    for(const s of S) {
      const u=at(p,0,0,8*s);
      plinth(k,u,15,6,1.81);
      gear(k,u,2.24,3.33,18,C.bronze);
      for(const t of S) {
        const q=at(u,0,5*t);
        k.drum(q,1.4,1.81,3.76,C.copper);
        k.drum(q,1.57,5.52,.61,C.brass);
      }
    }
  },
  'cradle-ante-n'(k) {
    const p=origin(k);
    screen(k,at(p,0,0,-18),0,39,13.22,4,C.ice);
    for(const s of S) {
      const u=at(p,0,13*s,-9);
      plinth(k,u,5.47,5.47,1.21);
      armillary(k,u,5.14,4.23,Math.PI/2,s<0?C.amber:C.lilac);
    }
  },
  'gardeners-court'(k) {
    const p=origin(k);
    iris(k,p);
    dome(k,p,28.52,12.06,16,C.ice,{omit:[1,2,5,6,7,8,10,13,14],eye:.28,tall:.73});
    for(const s of S)instrument(k,at(p,0,25,s*5.53),s);
    for(const t of [0,45,112.5,157.5,202.5,270,315])knot(k,p,t);
  },
  'signs-nw-exit'(k) {
    const p=origin(k);
    for(const s of S) {
      const q=at(p,0,3,s*12);
      plinth(k,q,4.23,4.23,2.24);
      armillary(k,q,5.48,3.51,0,s<0?C.honey:C.lilac);
    }
    departure(k,2.35,19,17.3,2.6);
  }
};
export const roads={
  'p-g9-1':(k,b)=>lamps(k,b,C.amber,5),
  'p-g9-2':(k,b)=>track(k,b,C.lilac),
  'p-g9-sec':(k,b)=>veil(k,b,C.lilac),
  'p-g9-3':(k,b)=>passage(k,b,C.ice,{h:15,flowers:true}),
  'p-g9-4':(k,b)=>track(k,b,C.honey),
  'p-g9-5':(k,b)=>lamps(k,b,C.lilac,4),
  'p-g9-6':(k,b)=>track(k,b,C.bronze),
  'p-g9-7':(k,b)=>track(k,b,C.copper),
  'p-g9-8':(k,b)=>passage(k,b,C.ice,{count:4}),
};
export const back={
  'the-citadel'(k) {
    k.y=6;
    orangery(k,[-10,-137],.11,14,35,28,false,C.lilac);
    orchard(k,[44,-65],9,31,C.lilac);
    orchard(k,[-71,-53],9,31,C.cream);
    pads(k,[-12,-99],8);
    pads(k,[21,-72],10,C.lilac);
  }
};
export const views={
  'dome-sw-entry':[[0,0,-79,8,9],[-90,13,[-171,16,152],36,57]],
  'amber-arc-se':[[-9,-4,-142,8,9],[180,15,[22,15,152],48,55]],
  'lilac-arc-ne':[[7,3,69,9,9],[79,15,[148,11,42],48,56]],
  'hinge-vault':[[-8,0,-90,9,8],[-90,18,[220,9,42],28,53]],
  'cradle-ante-n':[[8,6,78,7,9],[45,18,[112,9,-118],49,53]],
  'gardeners-court':[[-10,4,-83,7,9],[-88,12,[-14,10.68,-68],26.94,63]],
  'signs-nw-exit':[[9,3,79,7,9],[86,12,[-143,11,-138],39,56]],
};
