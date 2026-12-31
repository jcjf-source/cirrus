// Beyond the paths the two gardens continue in silhouette. The horizon
// stays outside the plan bounds. The closer pools are chosen by hand.
import { at,polar,rad,box2,rod,hoop } from '../hours/kit.js';
import { C,S,layer,root,lily,tree } from './flora.js';
import { dist,nearest } from '../../editor/geometry.js';
import { barrel } from './glass.js';

export const waterline=k=>k.folder==='behind-the-veil'?-22.34:-.34;

function island(k,p,w,d,a) {
  const z=waterline(k)-k.y-3;
  k.slab(box2(p,w*.66,d*.67,a),z,-z-2.6,C.slate,box2(p,w*.92,d*.94,a));
  k.slab(box2(p,w,d,a),-2.6,.38,C.bronze);
  k.slab(box2(p,w,d,a),-2.22,1.68,C.stone);
  k.slab(box2(p,w*1.03,d*1.03,a),-.54,.54,C.lime);
  k.fit?.decks.push({P:box2(p,w,d,a),y:k.y});
}

export function orchard(k,p,r,h=28,season=C.lilac,a=0) {
  island(k,p,r*1.8,r*1.8,a);
  tree(k,p,h,a,r*1.16,season);
  for(const s of S) {
    root(k,p,a,[[0,4,0,1.02],[r*.52,1,s*r*.49,.89],[r*.92,.41,s*r*.71,.51],
      [r*1.05,-1.8,s*r*.7,.41],[r*1.45,waterline(k)-k.y-.33,s*r*.727,.19]],C.shadow);
  }
}

export function orangery(k,p,a,r,d,h,broken=false,c=C.ice) {
  island(k,p,r*2+5,d+4,a);
  barrel(k,p,a,r*2,d,h,4,c,broken?2:0,0,2.55);
  for(const s of S) {
    const q=at(p,a,s*r,d/2);
    root(k,q,a,[[0,h-r,0,1.28],[s*1.6,(h-r)*.73,-.56,.95],[0,3,1.17,.76],
      [s*2.91,.61,1.93,.55],[s*3.35,-1.4,2.35,.41],[s*5,waterline(k)-k.y-.23,4,.19]],C.bark);
  }
}

function far(k,p,a,r,h,broken) {
  island(k,p,r*2.46,r*2.46,a);
  k.ring(p,r+.98,2.1,h-1.21,1.31,C.stone,0,360,8);
  k.ring(p,.21*r+1.1,2.2,h+1.1*r-.52,1.07,C.bronze,0,360,8);
  for(let i=0;i<8;i++) {
    const t=rad(45*i),q=at(p,t,r);
    k.drum(q,.073*r,0,h,C.stone,6,.057*r);
    const beak=broken&&i%3;
    const rib=[[r,h,0,.049*r],[r*.88,h+r*.56,0,.044*r],[r*.59,h+r*.92,0,.048*r],[r*.21,h+1.1*r,0,.041*r]];
    root(k,p,t,rib.slice(0,beak?2:4),C.iron,4);
  }
  for(const s of S){
    const q=at(p,a,s*r*1.075,r*1.074);
    const f=at(q,a,s*r*.37,r*.24);
    rod(k,q,f,.02,waterline(k)-k.y-.4,r*.113,C.shadow);
    k.drum(q,r*.1,0,h*.67,C.base,7,r*.079);
    k.drum(q,r*.125,h*.67,r*.65,C.bronze,7,.05);
  }
}

export function pads(k,p,r=8,c=C.pearl) {
  const y=waterline(k)-k.y;
  for(let i=0;i<17;i++){
    const q=polar(p,Math.sqrt(i/17)*r,137.51*i);
    const size=r*(.052+(i%4)*.041),centre={x:q[0],y:q[1]};
    const lay=k.c.lay;
    if(lay.shapeOf(...q))continue;
    // A floating pad may be below a viaduct, but the flower must
    // clear the bank with its whole spread when a path meets the water.
    if(lay.edges.some(e=>{
      const foot=nearest(centre,e.a,e.b);
      return dist(centre,foot)<size+.25&&e.source.heightAt(foot)<waterline(k)+size+.25;
    }))continue;
    const outline=Array.from({length:8},(_,j)=>polar(q,size,45*j+21*i));
    k.slab(outline,y-.04,.086,i%2?C.jade:C.leaf);
    if(i%4===3) {
      // Lilies are carried by their floating leaf, at the waterline.
      k.fit?.decks.push({P:outline,y:k.y+y+.046});
      lily(k,q,y+.046,size*.93,c,6);
    }
  }
}

export function horizon(k) {
  const y=waterline(k);
  layer(k,'water',()=>k.slab(box2([0,0],1400,1400),y-.19,.19,0x192f3f));
  const {P}=k.c.lay,deep=y<-10;
  const x=P.map(p=>p.x),z=P.map(p=>p.z),cx=(Math.min(...x)+Math.max(...x))*.5,cz=(Math.min(...z)+Math.max(...z))*.5;
  const rx=Math.max(...x)-cx+116,rz=Math.max(...z)-cz+112;
  const base=k.y;
  for(let j=0;j<12;j++) {
    const a=rad(30*j),p=[cx+rx*Math.sin(a),cz-rz*Math.cos(a)];
    k.y=y+6+((j*11)%5)*5;
    if(j%3===1&& !deep)orchard(k,p,13,42,a<Math.PI?C.lilac:C.cream,a);
    else far(k,p,a,13+(j%3)*3,21+(j%4)*6,deep||j%2===1);
    if(!deep&&j%3===1)continue;
    const q=at(p,a,47,-17);
    island(k,q,38,15,a);
    for(const s of S)k.box(at(q,a,13*s),4,4,0,16,C.stone,a);
    hoop(k,q,16,14,2.6,3.74,C.lime,a,-90,90,9);
    k.bar(p,q,5,-2.41,2.38,C.base);
  }
  k.y=base;
  for(const p of P.filter((v,j)=>j%2)) {
    const r=p.bound+8;
    for(let i=0;i<2;i++) {
      const q=polar([p.x,p.z],r,i*147+p.x*3);
      if(!k.c.lay.shapeOf(...q))pads(k,q,6,i===0?C.lilac:C.pearl);
    }
  }
}
