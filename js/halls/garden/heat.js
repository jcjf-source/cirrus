// 02 · The Hothouse. A raised ventilation truss carries all three
// ten-by-five metre leaves without putting their hinges in the exit.
import { at,rad,rod,box2,solid } from '../hours/kit.js';
import { C,S,origin,layer,vec,pane,root,plinth,roundel,bowl,tree,cut } from './flora.js';
import { pier,departure,barrel,screen,track,passage,lamps,veil } from './glass.js';
import { orangery,orchard,pads } from './horizon.js';
import { junction } from './junction.js';

export function vent(k,p,a,y,w=10,d=5,pitch=62) {
  const angle=rad(pitch),v=d*Math.cos(angle),rise=d*Math.sin(angle);
  const pos=(x,u=0)=>at(p,a,x,u*v);
  k.box(p,w,.47,y-.24,.48,C.iron,a);
  for(let j=0;j<=4;j++){
    const x=w*(j/4-.5),u=pos(x),b=pos(x,1);
    rod(k,u,b,y,y+rise,j%4?.132:.274,C.bronze);
    if(j>0)pane(k,[vec(pos(x-w/4),y),vec(u,y),vec(b,y+rise),vec(pos(x-w/4,1),y+rise)],C.glass);
  }
  for(const f of [.5,1])k.box(pos(0,f),w,.187,y+rise*f-.1,.2,C.brass,a);
  for(const s of S) {
    const x=s*w*.46;
    k.box(pos(x),w*.07,.53,y-.275,.55,C.copper,a);
    rod(k,at(p,a,x,d*.82),pos(x,.73),y,y+rise*.73,.19,C.iron);
    k.bar(pos(x),at(p,a,x,d*.89),.241,y-.14,.25,C.copper);
  }
}
function steam(k,p,y) {
  layer(k,'steam',()=>{
    for(let i=0;i<3;i++) {
      const a=rad(i*120),q=at(p,a,.46);
      k.slab(box2(q,.53,.53,a),y,i+4.6,C.cream,box2(at(q,a,1),1.27,1.79,a));
    }
  });
}
export function louver(k,p,a) {
  plinth(k,p,3.84,2.93,1.23,a);
  k.box(p,2.1,2.18,1.23,6.93,C.iron,a);
  k.box(p,2.57,2.54,8.16,.393,C.bronze,a);
  for(const s of S) {
    const u=at(p,a,s*1.4);
    k.drum(u,.301,1.22,5.6,C.copper,10);
    k.drum(u,.361,3.21,.23,C.brass,10);
  }
  for(let i=0;i<9;i++)k.box(p,2.11,2.54,1.74+i*.7,.236,C.bronze,a);
  steam(k,p,8.52);
}

function truss(k,p) {
  for(const s of S) {
    pier(k,at(p,0,s*13.1),5.78,3.17);
    for(const t of S)rod(k,at(p,0,s*13.1,1.42*t),at(p,0,s*8.92,1.58*t),2.75,5.88,.51,C.bronze);
  }
  k.box(p,32,5.44,5.78,.67,C.iron);
  for(const s of S)k.box(at(p,0,0,s*2.64),32,.42,6.31,.26,C.brass);
  k.fit?.openings.push({what:'vent truss',a:at(p,0,0,-14),b:at(p,0,0,12),
    left:at(p,0,-13.1),right:at(p,0,13.1)});
  for(const dx of [-10.49,0,10.49]){
    vent(k,at(p,0,dx,-2.06),0,6.57);
    if(dx)steam(k,at(p,0,dx,1.72),6.41);
  }
}

export const edits={'z-g2-root':{y:210,w:24,h:8}};
export const rooms={
  'roof-entry-s'(k){junction(k,true);},
  'amber-ridge-w'(k){
    const p=origin(k);
    screen(k,at(p,0,-22),Math.PI/2,44,13.41,4,C.honey);
    for(const d of [-17,0,17])louver(k,at(p,0,-17,d),-Math.PI/2);
    for(const s of S)k.bar(at(p,0,s*8,-27),at(p,0,s*8,27),.23,.03,.014,C.bronze);
    roundel(k,p,7.79);
  },
  'white-tree-e'(k){
    const p=origin(k),q=at(p,0,16,-16);
    tree(k,q,32,rad(15),12.46,C.cream);
    screen(k,at(p,0,13,-23),0,19,14,3,C.ice,true);
    for(const x of [18,24]) {
      const u=at(p,0,x,-5);
      root(k,u,Math.PI/2,[[0,0,0,.48],[-2,5,.35,.81],[-7.8,8,x-15,.58]],C.bark);
      solid(k,u,1.53,2.4);
    }
    roundel(k,p,12.86);
  },
  'steam-vault'(k) {
    const p=origin(k);
    barrel(k,p,Math.PI/2,21,21,17.41,2,C.honey);
    for(const s of S) {
      plinth(k,at(p,0,0,7*s),16.22,3.18,1.1);
      for(const u of [-5,0,5])cut(k,at(p,0,u,7*s),1.1,1.63,u?C.honey:C.cream);
      louver(k,at(p,0,10,4*s),Math.PI/2);
    }
  },
  'vent-gallery-w'(k) {
    const p=origin(k);
    plinth(k,at(p,0,-20),8,40,1.6);
    for(const d of [-13,0,13])vent(k,at(p,0,-22,d),-Math.PI/2,1.63,10,5,62);
    for(const s of S)k.bar(at(p,0,9*s,-22),at(p,0,9*s,22),.36,.026,.014,C.copper);
  },
  'lily-basin-e'(k){
    const p=origin(k);
    for(const s of S){
      bowl(k,at(p,0,14*s,-12*s),6.31,s<0?C.honey:C.cream);
      if(s>0)bowl(k,at(p,0,15*s,3*s),4.13,C.pearl);
    }
    roundel(k,p,8.4);
  },
  'hothouse-court'(k) {
    const p=origin(k);
    barrel(k,at(p,0,0,-8),0,50,34,38,4,C.honey,0,0,2.35,true);
    truss(k,at(p,0,0,-24));
    for(const s of S) {
      louver(k,at(p,0,s*20,-21),s*Math.PI/2);
      bowl(k,at(p,0,s*20.44,0),2.82,C.cream);
    }
    roundel(k,p,15.23);
  },
  'sun-collect-exit'(k) {
    const p=origin(k);
    departure(k,6,24,20,2.66,C.cream);
    for(const s of S) {
      louver(k,at(p,0,16*s,3),s*Math.PI/2);
      k.bar(at(p,0,6*s,-17),at(p,0,6*s,17),.31,.026,.012,C.bronze);
    }
  }
};
export const roads={
  'p-g2-1':(k,b)=>passage(k,b,C.honey,{crack:3}),
  'p-g2-2':(k,b)=>track(k,b,C.honey),
  'p-g2-sec':(k,b)=>veil(k,b,C.cream),
  'p-g2-3':(k,b)=>track(k,b,C.honey),
  'p-g2-4':(k,b)=>track(k,b,C.glass),
  'p-g2-5':(k,b)=>passage(k,b,C.honey,{flowers:true}),
  'p-g2-6':(k,b)=>lamps(k,b,C.amber,4),
  'p-g2-9':(k,b)=>passage(k,b,C.glass,{count:2,h:14}),
};
export const back={
  'the-hothouse'(k) {
    k.y=12;
    orchard(k,[-39,-141],9.63,35,C.cream);
    orchard(k,[62,-163],11,30,C.cream);
    orangery(k,[-109,-142],rad(-43),14,35,35,false,C.honey);
    orangery(k,[134,-34],rad(35),17,36,31,true,C.honey);
    pads(k,[32,-138],9);
    pads(k,[-28,-96],10);
  }
};
export const views={
  'roof-entry-s':[[0,0,0,15,10],[16,28,[0,9,210],28,52]],
  'amber-ridge-w':[[3,13,16,8,10],[56,22,[-95,12,121],51,51]],
  'white-tree-e':[[-6,8,-35,8,9],[-38,18,[94,21,90],50,56]],
  'steam-vault':[[-6,0,-90,7,8],[-90,14,[161,15,92],29,53]],
  'vent-gallery-w':[[7,4,68,8,9],[56,23,[-82,16,-24],48,54]],
  'lily-basin-e':[[1,11,15,8,10],[13,28,[72,14,-32],47,54]],
  'hothouse-court':[[0,12,0,4,10],[0,9,[0,20,-140],48,59]],
  'sun-collect-exit':[[0,9,0,7,10],[-7,14,[0,17,-219],31,59]],
};
