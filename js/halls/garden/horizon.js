// Beyond the paths the gardens go on. Every level has one kind of giant of its
// own on the skyline, so each of the twelve can be told from a distance. They
// keep clear of every road, whatever the plan does.
import { at,polar,rad,box2,rod,hoop,armillary } from '../hours/kit.js';
import { C,S,layer,root,lily,tree,bowl,plinth,lantern,pane,vec,glow } from './flora.js';
import { dist,nearest } from '../../editor/geometry.js';
import { skirts,beyond } from '../realms/siting.js';
import { barrel,dome,pier } from './glass.js';
import { dialFlower,petal } from './flowers.js';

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

export function orangery(k,p,a,r,d,h,c=C.ice) {
  island(k,p,r*2+5,d+4,a);
  barrel(k,p,a,r*2,d,h,4,c,0,2.55);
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

// The giants. Each stands on an island about 30 m across, faces along a and
// reaches 40 to 75 m. h is its height.
const giants={
  // A pair of suns on one mast, one warm and one pale
  suns(k,p,a,h) {
    island(k,p,26,26,a);
    k.drum(p,4.4,0,h*.12,C.stone,8,3.2);
    k.drum(p,2,h*.12,h*.62,C.lime,8,1.1);
    k.box(at(p,a,0),h*.56,1.6,h*.72,1.5,C.bronze,a);
    for(const s of S) {
      const q=at(p,a,s*h*.28),r=h*(s<0?.17:.13);
      for(const [v,w,d,c] of [[1,.1,2.2,C.copper],[.86,.05,2.8,C.brass]])hoop(k,q,h*.72+.7+(s<0?r*.2:-r*.3),r*v,r*w,d,c,a,0,360,28);
      glow(k,()=>hoop(k,q,h*.72+.7+(s<0?r*.2:-r*.3),r*.62,r*.62,1.2,s<0?C.honey:C.lilac,a,0,360,24));
    }
  },
  // Boiler stacks with a ladder of hot pipes between them
  stacks(k,p,a,h) {
    island(k,p,34,20,a);
    for(const [x,f,r] of [[-10,.74,3.2],[0,1,4.1],[10,.58,2.7]]) {
      const q=at(p,a,x);
      plinth(k,q,r*2.7,r*2.7,3.4,a);
      k.drum(q,r,3.4,h*f-3.4,C.iron,14,r*.72);
      for(const v of [.22,.5,.8])k.drum(q,r*1.06-r*.28*v,h*f*v,.9,C.copper,14);
      k.drum(q,r*.74,h*f,1.9,C.brass,14,r*1.05);
      layer(k,'steam',()=>{for(let i=0;i<4;i++)k.slab(box2(at(q,a,i*1.5),r,r,i),h*f+2+i*5,7,C.cream,box2(at(q,a,2+i*2),r*1.8+i,r*2+i,i+.5));});
    }
    for(const v of [.2,.3,.4,.5])k.bar(at(p,a,-10),at(p,a,10),1.1,h*v,1.1,C.copper);
  },
  // A metal flower taller than the glass it feeds
  flower(k,p,a,h) {
    island(k,p,28,28,a);
    root(k,p,a,[[0,0,0,2.6],[2.4,h*.25,.4,2],[-1.6,h*.5,0,1.7],[0,h*.74,0,1.3]],C.jade);
    for(const s of S)petal(k,p,h*.08,a,s*.95,h*.36,h*.13,C.copper);
    dialFlower(k,p,h*.74,a,h*.27,C.gold);
  },
  // A lens in a fork, big enough to burn a hole in the sea
  lens(k,p,a,h) {
    const r=h*.37,y=h-r;
    island(k,p,r*2.3,22,a);
    for(const s of S) {
      pier(k,at(p,a,s*(r+1.6)),y+2,4.2,a);
      hoop(k,at(p,a,s*(r+1.6)),y,1.9,1.9,5,C.brass,a,0,360,20);
    }
    for(const [v,w,d,c] of [[1,.07,3.6,C.iron],[.94,.035,4.4,C.brass]])
      hoop(k,p,y,r*v,r*w,d,c,a,0,360,40);
    for(let i=0;i<16;i++) {
      const t=i*Math.PI/8,u=t+Math.PI/8,e=v=>vec(at(p,a,r*.92*Math.sin(v)),y+r*.92*Math.cos(v));
      pane(k,[vec(p,y),e(t),e(u)],i%2?C.honey:C.ice);
      rod(k,p,at(p,a,r*.96*Math.sin(t)),y,y+r*.96*Math.cos(t),.34,C.bronze);
    }
  },
  // Basins that overflow into each other, one below the next
  falls(k,p,a,h) {
    const base=waterline(k)-k.y;
    for(let i=0;i<4;i++) {
      const q=at(p,a,(i%2?1:-1)*4,i*9-12),top=h*(1-.24*i),w=30-i*2;
      k.slab(box2(q,w,11,a),base-3,top-base+3,i%2?C.slate:C.base,box2(q,w*.84,8.6,a));
      k.box(q,w*.88,9.4,top,1.1,C.lime,a);
      k.fit?.decks.push({P:box2(q,w*.88,9.4,a),y:k.y+top});
      layer(k,'water',()=>{
        k.box(q,w*.7,6.4,top+1.12,.12,C.pool,a);
        k.slab(box2(at(q,a,0,5.4),w*.5,.5,a),i<3?h*(.76-.24*i)+1:base,h*.24+(i<3?0:h*.28-base-h*.24+1),C.ice,box2(at(q,a,0,4.8),w*.46,.5,a));
      });
    }
  },
  // A water tower in the shape of a stemmed cup
  cup(k,p,a,h) {
    island(k,p,27,27,a);
    plinth(k,p,15,15,4,a);
    k.drum(p,3.6,4,h*.52,C.lime,12,2.3);
    k.drum(p,2.6,h*.52+4,h*.3,C.jade,20,15);
    k.drum(p,15.4,h*.82+4,1.7,C.bronze,20);
    layer(k,'water',()=>k.drum(p,14,h*.82+5.74,.1,C.pool,24));
    for(let i=0;i<8;i++) {
      const t=i*Math.PI/4,q=at(p,t,12.4);
      rod(k,at(p,t,3.1),q,h*.4,h*.8,.9,C.copper);
      if(i%3===0)layer(k,'water',()=>rod(k,at(p,t,15.6),at(p,t,17),h*.82+4,waterline(k)-k.y,1,C.glass));
    }
  },
  // Two trees bound at the neck
  graft(k,p,a,h) {
    for(const s of S) {
      orchard(k,at(p,a,s*12),10,h*(s<0?1:.84),s<0?C.cream:C.lilac,a);
      root(k,at(p,a,s*12),a,[[0,h*.3,0,1.5],[-s*6,h*.44,0,1.2],[-s*12,h*.47,0,1]],C.white);
    }
    for(const v of [-1,0,1])k.drum(p,1.6,h*.47+v*1.5-.5,.9,C.copper,12);
  },
  // A gnomon. Its back edge is the only straight line in the garden.
  gnomon(k,p,a,h) {
    island(k,p,h*.7,20,a);
    k.box(p,h*.62,8,0,3,C.stone,a);
    k.section(p,a,[[-h*.29,3],[h*.29,3],[h*.2,h]],3.4,C.copper);
    k.section(p,a,[[-h*.305,3],[-h*.25,3],[h*.215,h+1.4],[h*.18,h+1.4]],4.4,C.brass);
    k.section(p,a,[[h*.02,3.1],[h*.21,3.1],[h*.18,h*.55]],3.6,C.bronze);
    hoop(k,at(p,a,-h*.04),2.8,h*.2,1,6,C.iron,a,-90,90,20);
  },
  // Rings inside rings, and a gold seed in the middle
  orrery(k,p,a,h) {
    const r=h*.34;
    island(k,p,26,26,a);
    plinth(k,p,16,16,4,a);
    k.drum(p,4,4,h-2*r-4,C.stone,10,2.2);
    armillary(k,p,h-r,r,a,C.honey);
    hoop(k,p,h-r,r*1.16,r*.07,2.4,C.iron,a,0,360,40);
    hoop(k,p,h-r,r*1.02,r*.05,1.6,C.copper,a+Math.PI/2,0,360,40);
  },
  // A bell glass over one flower, whole
  bell(k,p,a,h) {
    const r=h*.3;
    island(k,p,r*2+8,r*2+8,a);
    dome(k,p,r,h*.5,10,C.ice,{w:r*.15,tall:1.3,eye:.2});
    root(k,p,a,[[0,0,0,1.4],[1.4,h*.2,0,1.1],[0,h*.44,0,.8]],C.jade);
    for(let i=0;i<6;i++)petal(k,p,h*.42,i*Math.PI/3,.5,h*.2,h*.1,C.pearl);
    k.drum(p,r*.2,h*.5+r*1.27,r*.5,C.brass,10,.2);
  },
  // Stacked glass cases, each a third smaller, lit from inside
  cases(k,p,a,h) {
    island(k,p,24,24,a);
    let y=0,w=19;
    for(const c of [C.sage,C.honey,C.lilac]) {
      const d=h*.3*w/19+h*.06;
      plinth(k,p,w,w,2,a,C.stone,y);
      for(const u of S)for(const v of S)k.box(at(p,a,u*w*.42,v*w*.42),1.1,1.1,y+2,d-2,C.iron,a);
      for(let i=0;i<4;i++) {
        const t=a+i*Math.PI/2,l=at(p,t,-w*.4,w*.4),q=at(p,t,w*.4,w*.4);
        pane(k,[vec(l,y+2),vec(q,y+2),vec(q,y+d),vec(l,y+d)],c);
        k.box(at(p,t,0,w*.41),.7,.7,y+2,d-2,C.bronze,t);
      }
      k.drum(p,w*.1,y+2,d*.34-2,C.copper,8);
      glow(k,()=>k.drum(p,w*.12,y+d*.34,d*.4,c,8,w*.05));
      k.box(p,w*.96,w*.96,y+d,.9,C.lime,a);
      y+=d+.9;w*=.68;
    }
    k.box(p,w*1.3,w*1.3,y,1.2,C.copper,a);
    k.drum(p,w*.5,y+1.2,h*.12,C.brass,4,.1,a+Math.PI/4);
  },
  // The underside of the garden. Trunks come down from a roof out of sight.
  roots(k,p,a,h) {
    const base=waterline(k)-k.y-1;
    k.drum(p,13,base-4,4.6,C.slate,9,11);
    k.fit?.decks.push({P:box2(p,22,22,a),y:k.y+base+.6});
    for(let i=0;i<5;i++) {
      const t=i*2.4,q=at(p,a,5*Math.cos(t),5*Math.sin(t));
      root(k,q,a+t,[[3,h+14,0,1.5],[-1,h*.7,1,1.9],[1.5,h*.34,0,1.5],[-1,h*.1,.5,1.9],[5,base,2,.8]],i%2?C.shadow:C.bark);
    }
    for(const s of S){const q=at(p,a,s*7);k.drum(q,.7,base,h*.28-base,C.iron,6);lantern(k,q,h*.28,4,C.amber,a);}
  },
};

// What stands on each skyline: the giant behind the main court, the ones
// around the edge and what fills the gaps between them.
const sky={
  'two-shadows':['suns','two-shadows-court',56],
  'the-hothouse':['stacks','hothouse-court',58],
  'keep-it-dark':['flower','gold-flower-court',68],
  'the-sun-trap':['lens','heliotrope-court',62],
  'the-cuttings':['falls','cuttings-court',40],
  'high-water':['cup','twin-basin-court',50],
  'grafting-beds':['graft','grafter-court',52],
  'the-sundial':['gnomon','sundial-court',66],
  'the-citadel':['orrery','gardeners-court',64],
  'the-warrant':['bell','umbel-court',60],
  'three-signs':['cases','lantern-riddle-court',60],
  'behind-the-veil':['roots','root-above-court',44],
};

export function horizon(k) {
  const y=waterline(k),base=k.y,{lay}=k.c;
  layer(k,'water',()=>k.slab(box2([0,0],1400,1400),y-.19,.19,0x192f3f));
  const [kind,court,h]=sky[k.folder],giant=giants[kind];
  k.y=y+5;
  const {p,a}=beyond(lay,court,118,30);
  giant(k,p,a,h);
  // Three smaller ones stand close. The rest of the ring is trees, glass
  // and water, further out and never two alike side by side.
  const taken=[p],apart=(q,d)=>taken.every(v=>Math.hypot(v[0]-q[0],v[1]-q[1])>d)&&taken.push(q);
  for(const {p:q,a,i} of skirts(lay,{count:7,clear:27,turn:20})) {
    if(!apart(q,52))continue;
    k.y=y+3+(i*5)%9;
    if(i%2===0)giant(k,q,a,h*(.52+.07*(i%3)));
    else if(i%4===1)orchard(k,q,11,30+i,i%3?C.lilac:C.cream,a);
    else orangery(k,q,a+Math.PI/2,12,34,30,i%3?C.ice:C.honey);
  }
  for(const {p:q,a,i} of skirts(lay,{count:9,clear:74,turn:4})) {
    if(!apart(q,58))continue;
    k.y=y+8+(i*7)%15;
    if(i%3===0)giant(k,q,a,h*.86);
    else if(i%3===1)orchard(k,q,13,42,i%2?C.cream:C.lilac,a);
    else {
      island(k,q,38,38,a);
      dome(k,q,15,22+i,8,C.ice,{w:2.4});
    }
  }
  k.y=base;
  for(const {p:q,i} of skirts(lay,{count:10,clear:12,turn:31}))pads(k,q,9,i%2?C.lilac:C.pearl);
}
