// Fresh Snow. Start on the western axis. Two unequal cloisters frame
// the distant rose, then join on a balcony above the ember in the crypt.
import {W,sides,at,angle,lerp,box2,solid,centre,span,row,plinth,pier,finial,
  rib,windowBay,arcade,bowl,pew} from './stone.js';
import {fracture,drift,shard} from './ice.js';
import {church,shrine,singer,censer} from './relics.js';
const right=Math.PI/2;
export const edits={
  // Move the north-wall proxy to span the actual open door to the east.
  'z-w1-rose':{x:182.5,y:0,angle:0},
  'p-w1-9':{a:{room:'rose-forecourt',x:0,y:0}},
  // Leave a solid strip through the middle of the four-way landing.
  'z-w1-slit':{y:-5.25,solid:false},
};
function landing(k){
  const p=centre(k);
  for(const s of sides){
    bowl(k,[p[0]+9,10*s],right,1.82);
    pier(k,[p[0]-11,14*s],right,s<0?8:13,3);
    finial(k,[p[0]-11,14*s],right,s<0?8:13,4.6,2.28);
    drift(k,[p[0]-9,14*s],0,12,4,.96);
    drift(k,[p[0]+9,12.7*s],0,9.3,3.4,.54);
  }
}
function parvis(k){
  const p=centre(k);
  for(const s of sides){
    const a=s>0?Math.PI:0,z=s*20;
    arcade(k,row([p[0]-25,z],[p[0]+5,z],3),14,{breach:s>0?0:2,spires:true});
    bowl(k,[p[0]-16,s*13],a,1.61);
    bowl(k,[p[0]+21,s*8.78],a,1.32);
    pew(k,[p[0]-10,16.46*s],a,7);
    drift(k,[p[0]-14,17.62*s],0,10.16,4.4,.71);
  }
  fracture(k,[[-135,-14],[-123,-13],[-120,-10],[-108,-6],[-101,-7],[-96,-3],[-79,-1]]);
}
function cloister(k){
  const west=[-41,-114],east=[2,-114];
  arcade(k,row(west,east,5),17.7,{glass:true,spires:true,breach:3,w:2.19});
  for(const p of [[-41,-103],[-41,-91],[-10,-110]]){
    shard(k,p,0,4.3,5.3,7.16,0,-.73);
    drift(k,p,0,6.2,7.1,.87);
  }
  pew(k,[-30,-109.7],0,8.7);
  const l=[-27,-78],r=[-6,-78];
  arcade(k,row(l,r,2),10.42,{breach:1});
  bowl(k,[-31.6,-79],0,1.36);
}
function buttress(k){
  const p=[-39.4,96];
  for(const s of sides){
    const q=at(p,right,s*11.18);
    pier(k,q,right,16.5,4.2);
    finial(k,q,right,16.5,7.49,3.1);
    const foot=[-32.3,q[1]];
    pier(k,foot,right,6.23,3.32);
    rib(k,lerp(q,foot,.5),0,2.87,6.12,4.2,1.2,2.16);
    const raised=at(q,0,0,-s*4.5);
    shard(k,raised,0,4.22,5,10,0,.56);
  }
  windowBay(k,p,-right,11,2.4,17);
  plinth(k,p,3.18,18.56,0,2.45);
  singer(k,[-35.07,96],-right,9,0,true);
  bowl(k,[-27.68,112.13],0,1.1);
  bowl(k,[-8.25,112.13],0,1.1);
  fracture(k,[[-18,88],[-20,95],[-17,99],[-18,118]],.17);
}
function vault(k){
  const p=[-18,171];
  for(const s of sides){
    const x=p[0]+s*9.6;
    arcade(k,row([x,153],[x,171],3),10.32,{w:1.65});
    shard(k,[x-s*3.2,169],0,4,6,5.88,0,.43*s);
  }
  windowBay(k,p,Math.PI,8.92,1.14,10.86);
  plinth(k,p,10.6,2.28,0,1.18);
  const pin=[-18,165];
  k.box(pin,19.27,1.13,10.66,.64,W.ash);
  censer(k,pin,0,10.8,5.74);
}

function slit(k){
  const q=k.c.lay.items.get('z-w1-slit'),p=[q.x,q.y],top=.18;
  for(const s of sides){
    const v=at(p,0,0,s*(q.h/2+.16));
    // The shaft flares below the sill to clear the chapel's four feet.
    k.slab(box2(at(v,0,0,s*1.31),q.w+.64,.36),-9,9,W.deep,box2(v,q.w+.64,.36));
    k.box(v,q.w+.64,.4,0,top,W.quartz);
    const end=at(p,0,s*(q.w/2+.16));
    k.box(end,.34,q.h+3.18,-9,8.6,W.blue);
    k.box(end,.42,q.h,-.45,.45+top,W.quartz);
  }
  k.box(p,11,7,-9.6,.6,W.slate);
  // Offset the shrine towards the far end of the shaft. From the
  // west lip a standing observer can see past the coping to the fire.
  shrine(k,at(p,0,1.92),0,-9);
  solid(k,p,q.w+.69,q.h+.7);
  for(const x of [56,72]){
    const q=[x,-15.83];
    plinth(k,q,3.4,3.4,0,.77);
    drift(k,q,0,5.61,5,.98);
  }
  for(const x of [53,75])bowl(k,[x,13],0,1.46);
  fracture(k,[[64,-19.4],[63,-16],[65,-9],[64,-6.78]],.15);
  fracture(k,[[64,-3.75],[63.6,2],[66,9.34],[63.73,15.47],[64,20]],.18);
}

function forecourt(k){
  const b=k.c.lay.road('p-w1-9'),gate=k.c.lay.items.get('z-w1-rose');
  const p=[gate.x,gate.y],a=right;
  church(k,p,a,b);
  for(const s of sides){
    const wing=at(p,a,s*18.46);
    arcade(k,row(at(p,a,s*12.74),at(p,a,s*25.32),2),13.71,{spires:true,w:2.33});
    const far=at(p,a,s*25.32);
    k.box(at(wing,a,0,-.66),12.72,1.08,0,4.53,W.ash,a);
    solid(k,at(wing,a,0,-.66),12.72,1.08,a);
    windowBay(k,at(wing,a,0,-.59),a,10.48,4.6,10.8);
    singer(k,[173.46,s*21.8],a,5.84,0,true);
    for(const x of [140.5,166.4])bowl(k,[x,s*18.34],a,1.74);
    const l=[148,26*s],r=[171,26*s];
    arcade(k,row(l,r,2),12.61,{w:2.44,breach:s>0?0:1});
    drift(k,[159,24*s],0,19,4,.71);
    drift(k,at(far,a,0,2.77),a,6,6,.73);
  }
  // The break in the right-hand spoke continues into a cold joint.
  fracture(k,[[179.1,6.86],[172.34,5.8],[165.38,2.44],[160.4,3.14],[154,1.61],
    [150.43,-1.6],[142,-2.7],[136,-1.61],[130,-.19]],.21);
}
function split(k){
  for(const s of sides){
    const z=s*14;
    arcade(k,row([235,z],[262,z],3),s<0?16:11,{w:2.26,breach:1});
    shard(k,[259,s*9.55],right,5,6,s<0?7.2:12,0,.94*s);
    bowl(k,[244,s*8.27],0,1.45);
  }
  for(const z of [-4,4])k.bar([227,z],[248,z],.11,.026,.006,W.bronze);
  for(const s of sides)k.bar([248,s*4],[255,11*s],.11,.026,.006,W.bronze);
}
export const rooms={'drift-quay':landing,'brazier-parvis':parvis,'north-cloister':cloister,
  'south-buttress':buttress,'censer-vault':vault,'slit-deck':slit,'rose-forecourt':forecourt,'descent-split':split};

export const views={
  'drift-quay':[[0,0,-90,5,11],[-67,17,[-203,7.9,0],41,52]],
  'brazier-parvis':[[-9,1,-90,6,11],[-119,21,[-109,8,0],57,49]],
  'north-cloister':[[6,5,35,5,11],[56,24,[-20,10,-103],47,49]],
  'south-buttress':[[7,-4,92,5,10],[65,17,[-30,6,96],38,52]],
  'censer-vault':[[1,-6,174,6,7],[158,18,[-18,3,163],23,49]],
  'slit-deck':[[-6.64,-5.25,-90,79,17],[-90,83,[63,-2.8,-5.25],18.8,48],
    {step:.64,aim:[65.92,-5.9,-5.25]}],
  'rose-forecourt':[[-10,-2,-87,4,12],[-115,19,[164,7,0],61,48]],
  'descent-split':[[7,2,87,6,11],[113,18,[249,4,0],38,53]],
};

export const roads={
  'p-w1-2'(k,b){
    const {L,a,pt,y}=span(b);
    const points=s=>row(pt(7,s*(b.w+1.19)),pt(L-7,s*(b.w+1.19)),6);
    for(const s of sides){
      const pts=points(s);
      k.bar(pts[0],pts.at(-1),3.1,y-1.47,1.47,W.granite);
      arcade(k,pts,11,{w:1.87,y,glass:s===-1});
    }
    for(let i=0;i<6;i++){
      const l=points(1)[i],q=points(1)[i+1],r=points(-1)[i],t=points(-1)[i+1];
      k.slab([r,t,q,l],y+11.9,.48,W.quartz);
      if(i<3)k.slab([r,t,q,l],y+12.38,.19,W.snow);
    }
  },
  'p-w1-5'(k,b){
    const {pt,a,L}=span(b);
    for(const u of [.17,.5,.83])for(const s of sides){
      const q=pt(u*L,s*(b.w+1.37));
      k.footing(q,3.48,3.54,1.46,a);
      bowl(k,q,a,1.23,0,1.01);
    }
  },
  'p-w1-7'(k,b){
    for(const s of sides)k.run(b,s*4.21,.17,W.bronze,.028);
  },
};
