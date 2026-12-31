// 05 · The Cuttings. The low path walks beneath the same clamp. The
// three propagating bays sit tangent to the dry north-eastern coping.
import { at,angle,polar,rad,rod,box2 } from '../hours/kit.js';
import { C,S,origin,layer,root,plinth,roundel,bowl,lily,cut,sprays,glow } from './flora.js';
import { arch,screen,track,barrel,passage,lamps,veil } from './glass.js';
import { orangery,orchard,pads,waterline } from './horizon.js';
import { junction } from './junction.js';

export function bench(k,p,a,c) {
  plinth(k,p,7.06,2.04,1.09,a,C.iron);
  k.box(p,6.72,1.68,1.09,.27,C.copper,a);
  k.box(p,6.61,1.51,1.36,.12,C.pool,a);
  for(let j=-1;j<=1;j++) {
    const q=at(p,a,2.13*j);
    k.drum(q,.73,1.46,.79,C.copper,8,.94,a);
    k.drum(q,.96,2.25,.176,C.bronze,8,.96,a);
    if(c)cut(k,q,2.42,1.04,c,a+.3*j);
    else k.drum(q,.84,2.42,.043,C.slate,8,.84,a);
  }
}
function bay(k,p,a,c) {
  barrel(k,p,a,7.44,5,18,1,c||C.slate,0,0,1.14);
  screen(k,at(p,a,0,-2.3),a,6.9,11.47,2,c||C.slate);
  bench(k,at(p,a,0,-.43),a,c);
  if(c) {
    for(const s of S)sprays(k,at(p,a,s*2,2.5),17.39,6.13,a,c);
    glow(k,()=>k.box(at(p,a,0,-2.09),6.72,.08,6.69,.133,c,a));
  }else{
    for(let i=0;i<9;i++)k.box(at(p,a,0,-2.09),6.66,.17,1.41+i*.94,.82,C.ink,a);
  }
}

function basket(k,p,y,h,c) {
  const q=y-h;
  for(let j=0;j<3;j++)rod(k,p,polar(p,1.41,j*120),y,q,.098,C.bronze);
  k.drum(p,1.09,q-.72,.78,C.iron,10,1.5);
  k.drum(p,1.54,q-.23,.31,C.bronze,10);
  lily(k,p,q+.08,1.92,c);
  sprays(k,p,q-.54,2.04,0,c);
}

// Mineral terraces step back under the water. Each fall starts at
// the lip of a high basin and ends just inside an actual pool.
export function fall(k,p,a,h,w) {
  const y=waterline(k)-k.y;
  for(const s of S) {
    const u=at(p,a,s*w*.56,-2);
    k.drum(u,w*.24,y-3,h-y+4.73,C.slate,7,w*.18,a);
    k.drum(u,w*.22,h+1.73,h*.14,C.jade,7,w*.091,a);
  }
  k.box(at(p,a,0,-4),w,8,y-3,h-y+3,C.base,a);
  k.box(at(p,a,0,-3),w,7,h-.28,.68,C.lime,a);
  k.fit?.decks.push({P:box2(p,w*1.55,12,a),y:k.y+y});
  for(let j=0;j<8;j++) {
    const U=(j-3.5)*w*.103;
    layer(k,'water',()=>k.slab(box2(at(p,a,U,2.23),w*.112,.58,a),y,h+.4-y,
      [C.ice,C.glass,C.sea][j%3],box2(at(p,a,U,.4),w*.107,.46,a)));
  }
  for(let j=0;j<3;j++)k.ring(at(p,a,0,2),w*(.3+j*.093),.19,y+.011,.038,C.ice,94,266,16);
}

export const edits={
  'p-g5-8':{b:{room:'cuttings-court',x:3/62,y:-13.5/58}},
  'z-g5-bays':{x:119.54,y:57.06,angle:46,w:24,h:7},
};

export const rooms={
  'root-under-nw'(k) {
    junction(k,false);
    for(const s of S)bowl(k,at(origin(k),0,-17,s*11),3.38,C.lilac);
  },
  'waterfall-bay-w'(k){
    const p=origin(k);
    arch(k,at(p,0,-19,2),Math.PI/2,22,18,2.26,0,true);
    for(const s of S)bowl(k,at(p,0,9*s,18),4.54,C.pearl);
    roundel(k,p,12);
  },
  'dark-bay-n'(k) {
    const p=origin(k);
    bay(k,at(p,0,-13,-13),0,null);
    screen(k,at(p,0,13,-12),0,13,9,2,C.plum,true);
    sprays(k,at(p,0,-12,-15.3),11.51,6.42,0,C.leaf);
    sprays(k,at(p,0,9,-12),9.1,6.42,0,C.leaf);
    roundel(k,p,9.85);
  },
  'cutting-vault'(k) {
    const p=origin(k);
    for(const s of S) {
      const q=at(p,0,10*s);
      screen(k,q,Math.PI/2,21,9,3,C.jade);
      for(const v of [-5,5])bench(k,at(p,0,7*s,v),Math.PI/2,v<0?C.lilac:C.cream);
    }
    arch(k,at(p,0,0,-9),0,13,11,1.33,0,C.leaf);
  },
  'trough-landing'(k) {
    const p=origin(k);
    for(const s of S) {
      const q=at(p,0,17*s);
      arch(k,q,Math.PI/2,19,17.1,1.95);
      basket(k,q,17.23,6.47,s<0?C.lilac:C.cream);
    }
    roundel(k,p,12);
  },
  'cuttings-court'(k) {
    const p=origin(k);
    for(const [t,c] of [[24,C.cream],[46,null],[68,C.lilac]])bay(k,polar(p,24.23,t),rad(t),c);
    for(const t of [153,211,270])bowl(k,polar(p,23.5,t),3.78,t===211?C.lilac:C.pearl);
    roundel(k,p,17);
  },
  'water-beds-exit'(k) {
    const p=origin(k);
    for(const s of S) {
      bench(k,at(p,0,s*15,-5),s*Math.PI/2,s<0?C.pearl:C.lilac);
      bowl(k,at(p,0,0,s*13),4.61,s<0?C.cream:C.lilac);
    }
  }
};
export const roads={
  'p-g5-1':(k,b)=>track(k,b,C.glass),
  'p-g5-2':(k,b)=>lamps(k,b,C.lilac,4),
  'p-g5-sec':(k,b)=>veil(k,b,C.leaf),
  'p-g5-4':(k,b)=>lamps(k,b,C.pearl),
  'p-g5-5':(k,b)=>track(k,b,C.lilac),
  'p-g5-6':(k,b)=>passage(k,b,C.ice,{h:18,flowers:true,count:5}),
  'p-g5-7':(k,b)=>lamps(k,b,C.lilac,5),
  'p-g5-8':(k,b)=>track(k,b,C.glass),
  'p-g5-9':(k,b)=>passage(k,b,C.lilac,{flowers:true,count:3}),
};
export const back={
  'the-cuttings'(k) {
    fall(k,[-155,-40],-Math.PI/2,19,28);
    fall(k,[-154,-17],-Math.PI/2,12,16);
    fall(k,[147,28],rad(34),23,25);
    fall(k,[60,122],rad(-120),14,24);
    orangery(k,[175,38],rad(52),14,34,29,true,C.lilac);
    orchard(k,[-73,36],10,31);
    pads(k,[-136,-38],11);
    pads(k,[126,40],10,C.lilac);
  }
};
export const views={
  'root-under-nw':[[0,0,-90,4,8],[-96,-2,[-196,5.93,-128.6],19,58]],
  'waterfall-bay-w':[[10,2,90,7,9],[97,12,[-111,5,-42],39,56]],
  'dark-bay-n':[[4,10,27,8,10],[17,15,[-51,9,-139],47,54]],
  'cutting-vault':[[0,8,0,8,7],[0,16,[-48,7,-204],28,53]],
  'trough-landing':[[0,9,-21,8,9],[43,21,[-6,4,-4],51,54]],
  'cuttings-court':[[-9,8,-48,6,10],[-45,12,[105,6,71],44,56]],
  'water-beds-exit':[[-6,-4,-119,8,9],[-126,23,[194,3,134],43,50]],
};
