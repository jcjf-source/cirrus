// The Ice House. Nothing on the fixed shrines burns. The bright brass
// and fire separate the court from the broken end of the old choir.
import {made} from './made/made.js';
import {W,point,sides,at,rad,polar,span,row,box2,rod,solid,pier,finial,rib,bowl,arcade,frost,pew} from './stone.js';
import {drift,fracture} from './ice.js';
import {singer,shrine} from './relics.js';
import {entry,half,niche,ice} from './roof-courses.js';

// A cold bronze canopy on the same plinth as the dark reliquary.
const cold=made('cold',function cold(k,p,a,y=0){
  const q=point(p,a);
  shrine(k,p,a,y,false);
  for(const s of sides){
    for(const f of sides){
      const v=q(s*1.87,f*1.47);
      k.box(v,.28,.28,y+.52,4.21,W.bronze,a);
      k.box(v,.39,.39,y+4.62,.22,W.gold,a);
      rod(k,v,q(0,f*1.47),y+4.78,y+6.63,.26,W.bronze,.36);
    }
    const r=1.98*s;
    k.section(p,a,[[0,y+6.79],[r,y+4.94],[r,y+4.69],[0,y+6.51]],3.5,W.slate);
    k.section(p,a,[[0,y+6.92],[r,y+5.07],[r,y+4.94],[0,y+6.79]],3.55,W.snow);
  }
  k.box(p,.27,3.89,y+6.6,.29,W.bronze,a);
  k.drum(q(0,1.56),.18,y+6.76,.78,W.gold,6,.045,a);
});

function east(k){
  const {q,a}=entry(k,'p-w7-1',9.6,16.1,2.61);
  bowl(k,q(-8.62,4.29),a,1.37);
  arcade(k,row([196,137],[196,167],3),19,{w:2.64,glass:true,spires:true});
  for(const z of [142,162]){
    cold(k,[191.7,z],half);
    drift(k,[194,z],half,8.3,5.6,.55);
  }
  ice(k,[162,165],0,9.4,9.75,15.86,-1.66);
  pew(k,[175,167],Math.PI,9.2);
  fracture(k,[[161,156],[168,157],[176,151],[178,154],[183,149],[188,150]]);
}
function rows(k){
  const corner=[171.53,5.66],bay=12.6;
  const north=point(corner,0),east=point(corner,half);
  arcade(k,[...row(north(-3*bay),corner,3),...row(corner,east(3*bay),3).slice(1)],
    19.4,{w:2.31,glass:true,spires:true});
  for(const s of sides){
    const a=s>0?half:0,q=point(at(corner,a,1.5*bay*s),a);
    for(const u of [-10.52*s,0,bay*s])cold(k,q(u,3.41),a);
    for(const u of [-.5*bay,.5*bay])bowl(k,q(u,4.68),a,1.09);
    drift(k,q(-10,1.22),a,13.87,7.5,.85);
  }
  entry(k,'p-w7-3',9.21,14.7,2.45,true);
  ice(k,[128,25],0,7.9,9.5,5.41,-1.12);
  fracture(k,[[124,28],[131,27],[139,30],[143,25],[156,28],[167,19]]);
}
function spur(k){
  for(const [x,h] of [[6,17],[12,23.3],[15.23,20.6]]){
    ice(k,[x,124.44],0,9.68,11.74,h,1.84,x===12?W.deep:W.blue);
    drift(k,[x,115],0,10.6,8.61,.74);
  }
  const {p,a,q}=entry(k,'p-w7-sec',6.22,0);
  for(const s of sides){
    const v=q(s*5.29);
    pier(k,v,a,8.17,2.54);
    bowl(k,q(s*5.36,3.12),a,1.18);
  }
  k.box(p,11.86,4.68,8.05,.62,W.quartz,a);
  k.box(p,11.94,4.76,8.67,.15,W.snow,a);
  rib(k,p,a,4.47,3.8,3.72,.8,2.51);
  cold(k,p,a,8.81);
  frost(k,q(-4.53,2.14),q(4.53,2.14),8.14,2.41);
  k.fit?.openings.push({what:'Shrine passage',a:[28,116],b:[28,134],left:q(-5.29),right:q(5.29)});
  drift(k,[37,91],0,6.53,9.33,.44);
  bowl(k,[46,107],0,1.37);
  fracture(k,[[17,119],[13,114],[20,111],[17,106],[22,104],[22,97],[29,92]]);
}
function vault(k){
  niche(k,[28,186],Math.PI,11.68,12,0,true);
  for(const s of sides){
    cold(k,[28+s*8.66,177],half*s);
    bowl(k,[28+s*8.66,170.71],half*s,1.12);
  }
  k.ring([28,180],3.22,.19,.02,.005,W.bronze,0,360,48);
  k.ring([28,180],3.81,.13,.02,.005,W.gold,0,360,48);
}
function turn(k){
  const o=[22,-26];
  // Four bowls on a tiled cross with the main bridge leaving through
  // the north-west interval, its route sighted on the glacier court.
  for(const t of [0,90,180,270]){
    const v=polar(o,13.4,t),a=rad(t);
    bowl(k,v,a,2.03,0,1.55);
    for(const s of sides)k.box(at(v,a,1.19*s,5.18),.12,7.21,.021,.009,W.gold,a);
  }
  for(const r of [4.84,6.61,7.08])k.ring(o,r,.11,.018,.007,W.bronze,0,360,64);
  niche(k,[39.78,-40.5],half,15.71,10.85,0,true);
  ice(k,[4,-11],0,8.41,9.18,9.77,1.39);
  drift(k,[7,-11],0,9.24,8.55,.73);
}

// The ice projects through the openings of the old choir. Measure
// each of the three bays from its dark shrine, not from the arena.
const O=[-100,-108];
const glacier=made('glacier',function glacier(k){
  const root=[-100,-140],q=point(root,0);
  k.footing(root,44,16,32);
  const line=[[-22,2],[-15,6],[-10,5],[-5,7],[0,6.2],[8,6],[14,8],[22,4]];
  const y=[8,13,19,25,24,27,16,6];
  // From the dark glacier foot to the split white ridge.
  for(let j=1;j<line.length;j++){
    const [x,z]=line[j-1],[u,v]=line[j];
    const a=q(x,z),b=q(u,v),c=q(u,-8),d=q(x,-8);
    const shoulders=[q(x,z-3),q(u,v-3),q(u,-7),q(x,-7)];
    k.slab([a,b,c,d],0,5,j%2?W.deep:W.blue,shoulders);
    k.stop([a,b,c,d]);
    const xyz=(p,h)=>[p[0],h+k.y,p[1]];
    const ridge=[xyz(q(x*.95,-3.64),y[j-1]),xyz(q(u*.95,-3.64),y[j])];
    const [A,B,C,D]=shoulders.map(p=>xyz(p,5));
    const [P,Q]=ridge;
    const face=(l,m,n,col)=>k.batch.face([l,m,n],col);
    face(A,B,P,j%2?W.blue:W.frost);
    face(P,B,Q,j%2?W.frost:W.clear);
    face(C,D,P,W.deep);
    face(Q,C,P,W.blue);
    if(j===1)face(D,A,P,W.blue);
    if(j===line.length-1)face(B,C,Q,W.frost);
  }
  for(const s of sides){
    ice(k,q(s*17.84,-.53),0,7.16,11.47,s<0?19.4:15.85,-s*3.26);
    ice(k,q(s*8.29,1.81),0,8.21,10.29,s<0?16.38:20.33,-s*1.93,W.frost);
  }
  const back=q(0,-18);
  k.footing(back,54.16,20.13,40);
  arcade(k,row(q(-23.8,-21),q(23.8,-21),4),33.6,{w:3.73,spires:true,glass:true,ice:false});
  for(const s of sides)ice(k,q(s*23.4,-12),0,6.63,7.1,21.54,-s*2.17,W.deep);
  for(const j of [-1,0,1]){
    const p=q(j*12.34,j?9.21:6.27);
    cold(k,p,0);
    drift(k,at(p,0,-1.72,.41),0,5.35,4.19,.4);
    if(j)continue;
    const layer=k.layer;
    k.layer='steam';
    ice(k,p,0,9.17,6.47,11.54,-.85,W.blue);
    k.layer=layer;
    for(const s of sides){
      const v=at(p,0,s*3.03,.83);
      ice(k,v,0,2.81,3.95,s<0?7.14:4.96,-s*.62,W.frost);
    }
  }
  const front=q(0,5.67);
  for(const j of [-1.5,-.5,.5,1.5]){
    const p=at(front,0,j*12.34);
    pier(k,p,0,10.24,2.58);
    finial(k,p,0,10.24,7.6,1.61);
  }
  for(const j of [-1,0,1]){
    const p=at(front,0,j*12.34);
    rib(k,p,0,5.31,10.19,j?6.41:9.74,.93,1.89);
  }
});
// The two bears of the cold store, one at either end of the glacier. They sit on the floor, and nobody walks through them.
const bear=made('bear',function bear(k,p,a,h){
  const q=point(p,a),f=h/6;
  k.box(p,3.9*f,4.1*f,0,.9*f,W.granite,a);
  k.box(q(0,-.3*f),2.6*f,2.4*f,.9*f,3.2*f,W.quartz,a);
  k.box(q(0,.8*f),1.3*f,2*f,4.1*f,1.2*f,W.quartz,a);
});
function court(k){
  glacier(k);
  for(const t of [37,-36]){
    const p=polar(O,30.6,t);
    solid(k,p,5.9,6.2,rad(t));
    bear(k,p,rad(t),9.2);
  }
  for(const t of [49,88,155,215,237,304]){
    const p=polar(O,28.17,t);
    bowl(k,p,rad(t),1.61);
    drift(k,polar(O,30.05,t),rad(t),5.03,3.24,.42);
  }
  // Continue the clerestory behind the flanks. The two western pieces
  // meet the bridge at the actual angle of its first landing.
  const b=k.c.lay.road('p-w7-8'),{a,pt}=span(b),Q=point(pt(12),a+half);
  for(const s of sides){
    k.footing(Q(s*16.6),20.2,10.4,32,a+half);
    arcade(k,[Q(s*8.42),Q(s*24.8)],25.14,{w:3.16,glass:true,spires:true});
    singer(k,Q(s*20,3.58),a+half,9.33,0,true);
  }
  rib(k,pt(12),a+half,7.32,15.32,9.86,1.18,2.22);
  k.fit?.openings.push({what:'Aisle bridge',a:b.A,b:b.C,left:Q(-8.42),right:Q(8.42)});
  const east=polar(O,42.2,90),q=point(east,half);
  k.footing(east,43.3,13.52,32,half);
  arcade(k,row(q(-19),q(19),3),26.14,{w:3.37,glass:true,spires:true});
  for(const u of [-18,18])singer(k,q(u,4.4),half,11,0,true);
}
function fork(k){
  entry(k,'p-w7-8',10.21,15.58,2.64);
  for(const z of [-138,-110]){
    const a=z<-124?0:Math.PI;
    niche(k,[-207,z],a,15.1,11.6,0,true);
    bowl(k,[-215,z],a,1.28);
    drift(k,[-211,z],a,8.66,4.48,.62);
  }
  ice(k,[-220,-125],half,9.5,8,13.53,-1.24);
}
function colonnade(k,b){
  const {a,L,pt,y}=span(b);
  for(const s of sides){
    const p=pt(L/2,s*8.2);
    k.slab(box2(p,L*.75,3,a),y-24,23.45,W.slate,box2(p,L*.8,5.7,a));
    k.box(p,L*.8,5.7,y-.61,.61,W.ash,a);
    k.fit?.decks.push({P:box2(p,L*.8,5.7,a),y});
    arcade(k,row(pt(L*.14,s*8.2),pt(L*.86,s*8.2),4),16,{w:2.47,spires:true,y,breach:s<0?1:2});
  }
}
export const rooms={'choir-entry-se':east,'shrine-row-e':rows,'glacier-spur-s':spur,'bear-vault':vault,
  'brazier-turn':turn,'bear-court':court,'aisle-nw-exit':fork};
export const roads={'p-w7-1':colonnade};
export const views={
  'choir-entry-se':[[0,0,15,7,10],[45,18,[174,-3,152],33,56]],
  'shrine-row-e':[[-7,5,-54,8,10],[-58,21,[153,-3,23],39,57]],
  'glacier-spur-s':[[6,-8,153,6,10],[147,21,[24,-8,112],39,57]],
  'bear-vault':[[0,-7,180,6,8],[170,17,[28,-8,177],23,55]],
  'brazier-turn':[[8,4,52,9,10],[51,21,[20,-9,-27],36,56]],
  'bear-court':[[0,12,0,7,11],[0,17,[-100,-7,-108],53,57]],
  'aisle-nw-exit':[[8,1,85,7,11],[74,16,[-206,-8,-124],33,54]]
};
