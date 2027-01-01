// Three Signs. The prints are cut into the stand on the side that
// faces the player. Their brass drops record the order 2, 1, 3.
import {made} from './made/made.js';
import {W,sides,at,point,rad,polar,angle,lerp,row,plinth,pier,finial,windowBay,
  arcade,pew,bowl,rod,solid,rib} from './stone.js';
import {singer,censer} from './relics.js';
import {drift,shard,fracture} from './ice.js';

const half=Math.PI/2;
export const imprint=made('imprint',function imprint(k,p,a,y,scale,kind){
  const old=k.layer;
  k.layer='light';
  function ellipse(x,h,w,d,col,forward=.012){
    const outline=Array.from({length:16},(_,j)=>[
      (x+w*Math.cos(rad(22.5*j)))*scale,y+(h+d*Math.sin(rad(22.5*j)))*scale]);
    k.section(at(p,a,0,forward),a,outline,.036,col);
  }
  if(kind==='thumb'){
    for(const [i,r] of [1,.84,.69,.56,.42,.26,.17].entries())
      ellipse(0,.031,.475*r,.724*r,i%2?W.fire:W.coal,.014+i*.012);
  }else{
    const swipe=kind==='drag';
    ellipse(.05,-.16,.433,.416,W.fire);
    ellipse(.05,-.16,.344,.332,W.orange,.018);
    const line=(x,h,u,v,r,c)=>rod(k,at(p,a,scale*x,.025),at(p,a,scale*u,.025),
      y+scale*h,y+scale*v,scale*r,c,.048);
    for(const [i,h] of [.67,.835,.75,.54].entries()){
      const x=(i-1.5)*.202+.047,u=x*1.38;
      line(x,.036,u,h,.138,W.fire);
      ellipse(u,h,.072,.09,W.flame,.021);
      if(swipe){
        const tail=-.85-.09*i;
        line(x,-.17,x-.071,tail,.061,W.fire);
        line(x-.071,tail,x-.38,tail-.31,.036,W.orange);
      }
    }
    line(-.19,-.29,-.68,.14,.197,W.fire);
    ellipse(-.67,.14,.107,.13,W.flame,.019);
  }
  k.layer=old;
});
const sign=made('sign',function sign(k,p,a,kind){
  const pt=point(p,a),n={palm:1,thumb:2,drag:3}[kind];
  plinth(k,p,5.84,4.88,a,.42);
  k.box(p,4.49,3.87,.41,.44,W.ash,a);
  k.box(p,3.97,3.06,.8,2.06,W.slate,a);
  k.box(pt(0,1.56),2.24,.22,.91,1.88,W.night,a);
  for(const s of sides){
    pier(k,pt(1.58*s,1.28),a,2.14,.85,.79);
    k.box(pt(1.16*s,1.65),.083,.122,.9,1.92,W.gold,a);
  }
  imprint(k,pt(0,1.667),a,kind==='drag'?2:1.84,kind==='drag'?.67:.97,kind);
  for(let i=0;i<n;i++)k.box(pt((i-(n-1)/2)*.36,1.86),.195,.16,.52,.19,W.gold,a);
  k.box(p,4.52,3.91,2.82,.25,W.quartz,a);
  k.box(p,4.66,4,3.03,.19,W.bronze,a);
  k.drum(p,.86,3.21,.76,W.bronze,16,2.22,a);
  k.drum(p,2.26,3.95,.22,W.gold,16,2.27,a);
  k.drum(p,2.14,4.13,.085,W.coal,16);
  const old=k.layer;
  k.layer='light';
  for(let j=0;j<17;j++){
    const q=polar(p,j<11?1.32:.59,j<11?360*j/11:60*j);
    k.drum(q,.48,4.21,.39+.064*(j%7),j<11?W.orange:W.fire,6,.09,a);
  }
  k.drum(p,.76,4.21,.89,W.flame,7,.14);
  k.layer=old;
});
function stand(k,p,a,kind,w,h){
  const pt=point(p,a),rear=pt(0,-4.55);
  sign(k,p,a,kind);
  plinth(k,rear,w+1.11,2.65,a,1.58);
  windowBay(k,rear,a,w,1.56,h);
  for(const s of sides){
    const q=pt(s*(w*.5+.74),-4.55);
    pier(k,q,a,h*.72,2.81);
    finial(k,q,a,h*.72,h*.42,1.96);
    drift(k,pt(s*(w*.5+.4),-2.87),a,4.53,4.85,.62);
  }
}
function entrance(k){
  const l=[-212,-80],r=[-212,-48];
  arcade(k,row(l,r,3),16.3,{spires:true,glass:true});
  for(const z of [-74,-54]){
    const q=[-208,z];
    plinth(k,q,3.24,2.57,-half,2.84);
    imprint(k,at(q,-half,0,1.166),-half,1.31,.75,z<-60?'thumb':'palm');
    drift(k,[q[0]-1,z],half,6,5.69,.52);
  }
  for(const p of [[-187,-54],[-190,-74]])bowl(k,p,0,1.52);
}
function thumb(k){
  stand(k,[-104,-128.6],0,'thumb',12.24,15.4);
  for(const p of [[-120,-126],[-78,-105]])singer(k,p,0,6.76);
  for(const x of [-117,-106])pew(k,[x,-94],Math.PI,8.12);
  for(const x of [-120,-89])bowl(k,[x,-124],0,1.39);
}
function palm(k){
  stand(k,[-75,46],half,'palm',13.74,18.44);
  arcade(k,row([-115,65],[-102,65],1),14.36,{w:2.32});
  censer(k,[-108.5,65],0,14.43,6.38);
  for(const p of [[-107,32],[-103,59],[-84,29]])bowl(k,p,0,1.26);
}
function vault(k){
  for(const s of sides){
    const x=-92+s*9.6;
    arcade(k,row([x,103],[x,125],2),12,{glass:true,w:2.22});
    bowl(k,[x-s*2.57,112],0,1.27);
  }
  const p=[-92,125];
  plinth(k,p,7.26,2.53,0,2.87);
  imprint(k,at(p,0,0,-1.149),Math.PI,1.33,.84,'palm');
  singer(k,p,Math.PI,6.31,2.87,true);
}
function trident(k){
  const l=[-10,-21],r=[18,-21];
  arcade(k,row(l,r,3),20.4,{w:2.43,breach:1,glass:true,spires:true});
  for(const p of [[-18,-7],[3,-14],[17,-14]])bowl(k,p,0,1.49);
  for(const x of [-5,6,16]){
    shard(k,[x,-19],0,4.11,4.89,x===6?8.63:4.74,0,.42);
    drift(k,[x,-18],0,10,6.73,.78);
  }
}
function chapel(k){
  // Recess each window in its own face of the octagon. The north
  // staircase reaches the chapel west of the thumb, clear of the bowl.
  for(const [id,a,kind] of [['z-w11-b1',0,'thumb'],['z-w11-b2',half,'palm'],['z-w11-b3',-half,'drag']]){
    const q=k.c.lay.items.get(id);
    stand(k,[q.x,q.y],a,kind,10.86,20.43);
  }
  const p=[123.45,82.4],a=-Math.PI/4;
  k.box(p,5.44,.88,0,.83,W.slate,a);
  k.box(p,5.74,1.11,.83,.17,W.quartz,a);
  for(const s of sides)k.box(at(p,a,s*2.48),.67,1,0,1.58,W.granite,a);
  solid(k,p,5.68,1.08,a);
  imprint(k,at(p,a,0,-.437),a+Math.PI,.39,.43,'palm');
  k.bar(at(p,a,-2.49),at(p,a,2.49),.43,1.45,.23,W.bronze);
  for(const q of [[127,38],[94,76]])singer(k,q,angle([112,58],q)+half,7.62,0,true);
}
function exit(k){
  for(const s of sides){
    const z=144+s*11;
    arcade(k,row([186,z],[212,z],2),12.28,{w:2.48,glass:true,breach:s<0?1:0});
  }
  const l=[212,133],r=[212,155];
  rib(k,lerp(l,r,.5),half,9.93,7.47,11.04,1.98,2.11,{end:9});
  for(const z of [137,151])bowl(k,[206,z],0,1.48);
  fracture(k,[[183,135],[188,136],[192,141],[199,142],[204,149]],.12);
}

export const edits={
  'p-w11-6':{b:{room:'brazier-chapel',x:-.153,y:-.391}},
  'z-w11-b1':{y:36.54},
};
export const rooms={'clue-west-w':entrance,'thumb-wing':thumb,'palm-wing':palm,'palm-vault':vault,
  'trident-w-hub':trident,'brazier-chapel':chapel,'apse-clue-exit':exit};
export const views={
  'clue-west-w':[[-8,-4,82,6,10],[88,19,[-203,-11,-64],33,51]],
  'thumb-wing':[[-6,-8,0,6,10],[21,11,[-104,-11,-125],24,55]],
  'palm-wing':[[8,0,-90,6,10],[-73,11,[-76,-11,46],27,54]],
  'palm-vault':[[1,-5,175,6,7],[167,13,[-92,-12,118],24,56]],
  'trident-w-hub':[[-6,5,-112,7,10],[46,18,[0,-8,-10],42,54]],
  'brazier-chapel':[[3,10,0,3,11],[9,16,[112,-14,55],51,52]],
  'apse-clue-exit':[[-8,-4,-112,6,10],[-69,19,[198,-14,145],36,51]],
};
