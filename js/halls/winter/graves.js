// The Footpath. Twelve metres centre to centre between burial bays.
// The missing tomb leaves a view through to a shelf four metres below.
import {made} from './made/made.js';
import {W,sides,at,point,solid,span,row,plinth,pier,finial,rib,windowBay,
  frost,arcade,portal,bowl,pew,threshold} from './stone.js';
import {fracture,drift,shard} from './ice.js';
import {singer} from './relics.js';
const half=Math.PI/2;
export const edits={
  // Both upper walks enter between the shelves, with a full-width
  // landing before the actors. Include the recessed arch in each run.
  'p-w2-7':{b:{room:'burial-shelf-court',x:-.226,y:.18}},
  'p-w2-8':{a:{room:'empty-niche-hub',x:-.134,y:-.157},b:{room:'burial-shelf-court',x:.226,y:.18}},
  'p-w2-9':{a:{room:'burial-shelf-court',x:0,y:-.34},b:{room:'crypt-drop-exit',x:0,y:.2}},
};

const tomb=made('tomb',function tomb(k,p,a,open=false){
  const q=point(p,a);
  for(const s of sides){
    const wall=q(s*5.09,-.53);
    k.box(wall,1.82,4.94,0,10.84,W.ash,a);
    solid(k,wall,1.82,4.94,a);
    pier(k,q(s*4.77,1.84),a,7.74,2.18);
    finial(k,q(s*4.77,1.84),a,7.74,3.3,1.5);
  }
  k.box(p,12,6,10.74,.91,W.granite,a);
  k.box(p,12,6,11.65,.35,W.snow,a);
  drift(k,q(1.2,.3),a,8.67,4.47,.44,12);
  frost(k,q(-5,2.75),q(5,2.75),10.76,2.26);
  rib(k,q(0,2),a,4.11,7.64,2.58,.8,1.62);
  if(open)return;
  k.box(q(0,-2.53),8.54,.94,0,10.87,W.night,a);
  for(let j=0;j<3;j++){
    const y=.71+2.83*j;
    k.box(q(0,-.26),8.6,4.69,y,.52,W.slate,a);
    k.box(q(0,1.95),8.65,.41,y+.21,.24,W.ash,a);
    k.box(q(0,1.97),1.43,.46,y+.15,.27,W.bronze,a);
    if(j!==1){
      k.box(q(0,-.42),6.64,2.8,y+.52,1.11,W.granite,a);
      k.box(q(0,-.42),6.88,2.98,y+1.61,.26,W.ash,a);
    }
  }
  solid(k,p,8.6,5.2,a);
});

function returnShelf(k,p,a){
  const q=point(p,a),o=q(0,-17);
  k.box(o,13.4,15.6,-17,12.5,W.slate,a);
  k.box(o,15.6,15.6,-4.6,.6,W.snow,a);
  k.fit?.decks.push({P:[q(-7.8,-24.8),q(7.8,-24.8),q(7.8,-9.2),q(-7.8,-9.2)],y:k.y-4});
  for(const s of sides)bowl(k,q(s*5.5,-13),a,1.31,-4);
  windowBay(k,q(0,-22),a,9.1,-3.8,12);
  k.box(q(0,-22),12,2,-4,.33,W.ash,a);
  for(const s of sides)pier(k,q(s*5.3,-22),a,7.21,2,-4);
}

function entry(k){
  arcade(k,row([-20,225],[20,225],3),21,{w:2.66,glass:true,spires:true});
  for(const s of sides){
    const x=15*s;
    windowBay(k,[x,225],Math.PI,8.55,1.48,11.15);
    plinth(k,[x,225],11.14,1.95,0,1.49);
    bowl(k,[x,217],Math.PI,1.68);
    drift(k,[x,223],0,12.3,4.57,.81);
  }
  fracture(k,[[0,221],[-2,216],[.8,210],[-4,206],[-2,202],[-11,199]]);
}
function brokenPews(k){
  arcade(k,row([-111,96],[-111,144],4),18,{w:2.8,spires:true,breach:2});
  for(let j=0;j<5;j++){
    pew(k,[-106,101+10*j],-half,j===2?3.45:7.1);
    if(j===1||j===2)drift(k,[-107,106+11*j],half,12,7,1.02);
  }
  const splinter=[-103.2,121];
  k.box(splinter,2.8,1.09,.05,.28,W.timber,half);
  for(const z of [103,137])bowl(k,[-100,z],0,1.48);
}
function eastern(k){
  for(const x of [73,100,112])tomb(k,[x,69],0);
  for(const z of [84,103]){
    pier(k,[115,z],half,10,2.34);
    finial(k,[115,z],half,10,5.13,1.52);
  }
  for(const x of [78,103])bowl(k,[x,78],0,1.32);
  drift(k,[99,73],0,10,6,.91);
  shard(k,[109,107],half,6.14,9.1,8.19,0,-.6);
  fracture(k,[[68,89],[79,87],[91,91],[98,89],[103,94],[116,92]],.17);
}
function vault(k){
  tomb(k,[171,92],half);
  for(const s of sides){
    const z=92+s*9.24;
    singer(k,[166,z],s>0?Math.PI:0,5.64);
    bowl(k,[156,z],0,1.1);
    drift(k,[173,z],0,5,7,.97);
  }
}
function windows(k){
  const x=-99;
  arcade(k,row([x,-44],[x,-4],3),25.65,{w:3.05,glass:true,spires:true});
  for(let j=0;j<3;j++){
    const z=-44+(j+.5)*40/3;
    windowBay(k,[x,z],-half,10.78,1.23,14.32);
    plinth(k,[x,z],12.5,2.3,half,1.24);
    bowl(k,[-94,z],0,1.34);
  }
  for(const z of [-43,-5]){
    pew(k,[-90,z],z<-24?0:Math.PI,6.2);
    drift(k,[-87,z],0,10.5,5.57,.71);
  }
}
function turn(k){
  const b=k.c.lay.road('p-w2-8'),{pt,a}=span(b),p=pt(-10),t=a+half;
  // Leave the last bay completely open. The two paths converge before
  // the lintel, so the frame stands square to the descending run.
  portal(k,p,t,b.w+.61,13.8,2.71,b);
  for(const s of sides){
    bowl(k,at(p,t,s*7.76,3.62),t,1.45);
    drift(k,at(p,t,s*8.97,-1.02),t,4,6.4,.69);
  }
  tomb(k,[90.8,-36],half);
  singer(k,[89,-20],half,7,0,true);
}
function court(k){
  for(const s of sides){
    const x=s*25,a=s*half;
    for(const j of [-1,0,1]){
      const p=[x,-138+j*12];
      tomb(k,p,a,s===1&&!j);
      if(s===1&&!j)returnShelf(k,p,a);
    }
    bowl(k,[s*20.02,-156],a,1.71);
    bowl(k,[s*26.4,-118.5],a,1.53);
    for(const z of [-148,-128])drift(k,[s*22,z],half,12.8,5.75,.56);
  }
  threshold(k,'p-w2-9',3.55,16,2.64,true);
}
function last(k){
  threshold(k,'p-w2-9',6.28,21.27,3.42);
  for(const s of sides){
    arcade(k,row([s*18,-209],[s*18,-233],2),14,{breach:s<0?0:-1});
    bowl(k,[s*9,-230],0,1.72);
    shard(k,[s*15,-230],0,4,6,8.55,0,-s);
  }
  fracture(k,[[0,-235],[-3,-229],[0,-223],[0,-219],[3,-214],[2,-206]],.24);
}

function walk(k,b){
  const {pt,a,L,y}=span(b),s=b.id==='p-w2-1'?-1:1;
  const pts=row(pt(3,s*(b.w+1.55)),pt(L-3,s*(b.w+1.55)),b.id==='p-w2-1'?5:6);
  k.bar(pts[0],pts.at(-1),3.53,y-2.4,2.42,W.ash);
  arcade(k,pts,18.4,{y,w:2.34,glass:s===-1,spires:true,breach:s===-1?3:1});
  for(let j=1;j<pts.length-1;j++){
    const p=pts[j];
    drift(k,at(p,a,0,-s*.7),a,3.2,2.5,.61,y);
  }
}

export const rooms={'rim-colonnade':entry,'west-pew-walk':brokenPews,'niche-shelf-e':eastern,
  'ossuary-vault':vault,'blue-window-deck':windows,'empty-niche-hub':turn,
  'burial-shelf-court':court,'crypt-drop-exit':last};
export const roads={'p-w2-1':walk,'p-w2-5':walk};
export const views={
  'rim-colonnade':[[0,8,-28,6,10],[149,15,[0,9,215],51,48]],
  'west-pew-walk':[[4,2,89,8,11],[53,19,[-95,6,121],54,51]],
  'niche-shelf-e':[[1,6,0,5,10],[-26,17,[91,1,85],51,48]],
  'ossuary-vault':[[-4,0,-90,8,8],[-64,13,[165,.3,92],21,48]],
  'blue-window-deck':[[3,0,90,6,11],[68,14,[-86,6,-24],55,48]],
  'empty-niche-hub':[[6,10,26,9,11],[7,22,[70,.8,-33],46,49]],
  'burial-shelf-court':[[-7,3,-90,8,12],[-26,24,[0,.5,-138],61,48]],
  'crypt-drop-exit':[[3,-4,170,7,10],[-161,15,[0,4,-216],46,48]],
};
