// 10 · The Warrant. The broken bell contains the stock, not the crown.
// No shelter shapes or rays are drawn on the fighting floor.
import { at,rad,rod } from '../hours/kit.js';
import { C,S,origin,vec,sheet,plinth,root,leaf,bowl } from './flora.js';
import { departure,screen,dome,track,passage,lamps,veil } from './glass.js';
import { orangery,orchard,pads } from './horizon.js';

// Each petal bends up to a crest and folds back down over the opening.
// Split it down the midrib so the face and rolled edge catch both suns.
function corolla(k,p,y,r,phase=0) {
  for(let ring=0;ring<2;ring++){
    const n=ring?7:10;
    for(let i=0;i<n;i++){
      const a=phase+2*Math.PI*(i+.39*ring)/n,l=r*(ring?.68:1);
      const lift=ring?.167:0;
      const pt=(d,h,u)=>vec(at(p,a,l*d,l*u),y+r*(h+lift*d));
      const folds=[[.031,0,.021],[.23,.14,.12],[.49,.323,.181],
        [.74,.415,.22],[.919,.38,.17],[1,.248,.084]];
      for(let j=1;j<folds.length;j++) {
        const [x,h,z]=folds[j-1],[X,H,Z]=folds[j];
        for(const s of S){
          const c=i%3===0?C.pearl:C.white;
          const u=pt(x,h,0),v=pt(X,H,0),b=pt(x,h-z*.54,z*s),d=pt(X,H-Z*.54,Z*s);
          sheet(k,[u,v,d,b],s>0?c:C.bark);
          const edge=(x,y,z)=>pt(x*.973,y-z*.35,z*s*1.13);
          sheet(k,[b,d,edge(X,H,Z),edge(x,h,z)],C.chalk);
        }
      }
    }
  }
  k.drum(p,r*.163,y-r*.118,r*.231,C.bronze,12,r*.197);
  for(let j=0;j<8;j++){
    const t=rad(45*j),q=at(p,t,r*.19);
    rod(k,p,q,y,y+r*.49,.028*r,C.brass);
    k.drum(q,r*.052,y+r*.47,r*.109,C.honey,6,r*.022);
  }
}

function stock(k,p,h,r,a=0) {
  const w=r*.82;
  plinth(k,p,w,w,1.23,a);
  const y=h-r*.58;
  for(let j=0;j<3;j++) {
    const t=a+j*2*Math.PI/3;
    root(k,p,t,[[.26*r,1.22,0,.076*r],[.134*r,y*.19,.085*r,.079*r],
      [.067*r,y*.38,-.073*r,.091*r],[-.109*r,y*.57,-.07*r,.078*r],
      [-.113*r,y*.79,.058*r,.072*r],[0,y-.055*r,0,.113*r]],j===0?C.bark:C.white,7);
    leaf(k,at(p,t,-r*.109,-.07*r),t+Math.PI,y*.57,r*.49,r*.176,r*.45,C.lime,C.sage);
  }
  corolla(k,p,y,r,a);
}

function cloche(k,p,r,broken=[]) {
  dome(k,p,r,r*1.53,10,C.ice,{crack:broken,w:r*.212,tall:1.11,eye:.21});
}

export const rooms={
  'bell-entry-sw'(k) {
    const p=origin(k);
    for(const s of S)cloche(k,at(p,0,10*s,11),5.73,s<0?[0,2,3,5,7]:[2,3,4,5]);
    screen(k,at(p,0,-6,-14),0,18,11,3,C.ice,true);
  },
  'petal-ridge-se'(k) {
    const p=origin(k);
    for(const s of S) {
      stock(k,at(p,0,19*s,11),23,8,s<0?.33:0);
      bowl(k,at(p,0,8*s,19),4,C.pearl);
    }
  },
  'umbel-switchback'(k){
    const p=origin(k);
    stock(k,at(p,0,0,-17.91),21,9,.27);
    for(const s of S) {
      const q=at(p,0,s*13,-15);
      cloche(k,q,4.99,s<0?[2,4,5,8]:[0,2,4,5]);
    }
  },
  'cloche-vault'(k) {
    const p=origin(k);
    for(const s of S) {
      const q=at(p,0,-4,s*8);
      cloche(k,q,4.44,[0,1,2,5,7]);
      bowl(k,q,2.57,C.pearl);
    }
  },
  'canopy-ante'(k) {
    const p=origin(k);
    stock(k,at(p,0,4,-14),26,10);
    for(const s of S)bowl(k,at(p,0,13.83*s,15.67),3.79,C.pearl);
  },
  'umbel-court'(k) {
    const p=at(origin(k),0,28.9);
    cloche(k,p,5.39,[0,1,3,5,7,8]);
    stock(k,p,26,10);
  },
  'umbel-exit-n'(k) {
    const p=origin(k);
    departure(k,5,23,17.55,2.27);
    for(const s of S){
      cloche(k,at(p,0,14*s,5),5.65,[0,3,4,5]);
      bowl(k,at(p,0,14*s,5),3.43,C.pearl);
    }
  }
};
export const roads={
  'p-g10-1':(k,b)=>lamps(k,b,C.pearl,4),
  'p-g10-2':(k,b)=>track(k,b,C.ice),
  'p-g10-sec':(k,b)=>veil(k,b,C.pearl),
  'p-g10-3':(k,b)=>track(k,b,C.ice),
  'p-g10-4':(k,b)=>lamps(k,b,C.honey),
  'p-g10-5':(k,b)=>track(k,b,C.bronze),
  'p-g10-6':(k,b)=>track(k,b,C.copper),
  'p-g10-7':(k,b)=>track(k,b,C.ice),
  'p-g10-8':(k,b)=>passage(k,b,C.ice,{crack:2}),
};
export const back={
  'the-warrant'(k) {
    k.y=12;
    for(const s of S) {
      orangery(k,[160,-62+s*55],Math.PI/2+s*.46,14,36,32,true,C.ice);
      orchard(k,[202,-62+s*37],10,38,C.pearl);
      pads(k,[142,-62+s*33],12,C.pearl);
    }
    orchard(k,[-43,53],11,28,C.pearl);
  }
};
export const views={
  'bell-entry-sw':[[0,0,-75,9,10],[-92,18,[-169,12,148],43,56]],
  'petal-ridge-se':[[2,-8,149,7,9],[175,12,[-26,16,152],50,58]],
  'umbel-switchback':[[7,8,20,7,9],[12,13,[-106,19,8],46,57]],
  'cloche-vault':[[8,0,90,8,7],[90,17,[-176,15,8],29,52]],
  'canopy-ante':[[1,9,-19,6,9],[-29,10,[-8,21,-85],46,58]],
  'umbel-court':[[-10,2,-87,6,10],[-85,4,[130,21,-62],42,58]],
  'umbel-exit-n':[[0,9,0,7,9],[0,9,[122,17,-172],30,58]],
};
