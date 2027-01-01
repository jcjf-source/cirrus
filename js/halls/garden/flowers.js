// One twin-sun flower at the divided gate, another at the reunion.
// Two heads share a stock. The warmer side always faces west.
import { at,hoop } from '../hours/kit.js';
import { C,S,plinth,leaf,lily,root,glow,sheet,vec } from './flora.js';
import { twinBloom } from './made/blooms.js';
import { beatenLeaf, sunFlower } from './made/phototropes.js';

export function twin(k,p,a=0) {
  plinth(k,p,4,3.6,.71,a);
  if(k.finished)return twinBloom(k,p,a);
  k.drum(p,1.49,.71,.54,C.jade,12,1.21,a);
  for(const s of S) {
    root(k,p,a,[[0,1.17,0,.24],[s*.28,1.96,s*.18,.191],[s*.93,2.74,0,.154],[s*.89,3.21,0,.086]],C.jade);
    for(const t of S)leaf(k,p,a+(s<0?Math.PI:0)+t*.65,1.14,1.92,.74,1.01,C.sage,C.leaf);
    lily(k,at(p,a,s*.89),3.19,1.11,s<0?C.honey:C.lilac,7);
  }
}

// Vertically presented metal petals taper back from a raised midrib.
export function petal(k,p,y,a,t,r,w,c=C.brass) {
  if(k.finished)return beatenLeaf(k,p,y,a,t,r,w,c);
  const pt=(l,u,d)=>vec(at(p,a,Math.sin(t)*r*l+Math.cos(t)*w*u,d*r),
    y+Math.cos(t)*r*l-Math.sin(t)*w*u);
  const b=pt(.12,0,0),m=pt(.58,0,.221),e=pt(1,0,.16);
  for(const s of S) {
    const q=pt(.45,s*.45,.032),v=pt(.74,s*.413,.076);
    sheet(k,[b,m,q],c);
    sheet(k,[q,m,v],s>0?C.bronze:c);
    sheet(k,[v,m,e],c);
  }
}

export function dialFlower(k,p,y,a,r,c=C.gold,n=12) {
  if(k.finished)return sunFlower(k,p,y,a,r,c,n);
  for(let j=0;j<n;j++)petal(k,p,y,a,j*2*Math.PI/n,r,r*3.18/n,c);
  hoop(k,p,y,r*.235,.083*r,r*.32,C.copper,a,0,360,20);
  hoop(k,p,y,r*.201,.122*r,r*.39,C.brass,a,0,360,20);
  glow(k,()=>hoop(k,p,y,r*.098,r*.097,r*.417,C.amber,a,0,360,18));
}
