// The Warrant is on an exposed spur. The stone bridge vaults end on
// the ridge. There are no masonry undercrofts under this sheet of ice.
import {made} from './made/made.js';
import {W,at,sides,angle,arc,len,lerp,solid,centre,span,plinth,pier,finial,
  fang,bowl,rib,polar} from './stone.js';
import {shard,drift,fracture} from './ice.js';
import {crossing as bridge} from '../realms/ground.js';

const tooth=made('tooth',function tooth(k,p,a,h,w,d){
  const sections=[[.046,-h],[.51,-h*.48],[1,-.58],[.984,-.34]];
  const ring=r=>[[.51,0],[.17,.55],[-.36,.41],[-.5,-.05],[-.21,-.52],[.34,-.45]]
    .map(([x,z])=>at(p,a,x*w*r,z*d*r));
  for(let j=0;j<3;j++){
    const [r,y]=sections[j],[R,u]=sections[j+1];
    k.slab(ring(r),y,u-y,[W.deep,W.blue,W.frost][j],ring(R));
  }
  k.record(p,.39*w,.45*d,-h,h-.34,a,W.deep,'ice tooth');
});
export function shelf(k){
  const p=k.part,o=centre(k),P=p.outline;
  const court=p.id==='skater-court',lip=p.id==='lip-landing';
  const edge=r=>P.map(v=>lerp(o,v,r));
  p.surface='stone';
  k.layer='deck';
  if(!lip){
    const core=court ? .65 : .82;
    const bottom=court?7.1:15;
    k.slab(edge(.36),-bottom,bottom-1,W.deep,edge(core));
    k.slab(edge(core),-1,.54,W.blue,edge(.98));
  }
  k.slab(edge(.98),-.64,.43,W.frost,P);
  k.slab(P,-.213,.213,court?W.blue:0x90b2c9);
  for(let i=0;i<P.length;i++){
    const l=P[i],r=P[(i+1)%P.length],mid=lerp(l,r,.5),a=angle(l,r);
    const L=len(l,r);
    k.bar(l,r,.36,-.644,.65,W.clear,'shelf edge');
    if(court&&mid[0]>o[0]+28&&Math.abs(mid[1]-o[1])<8.8)continue;
    const count=Math.max(1,Math.floor(L/6));
    for(let j=0;j<count;j++){
      const t=lerp(l,r,(j+.52)/count),h=1.06+((j+2*i)%5)*.62;
      fang(k,t,-h,Math.min(.69,.095*L),h-.38,a);
      if(!court&&!lip&&j%2)tooth(k,lerp(t,o,.034),a,h*2+1.82,L/count*.75,4.71);
    }
  }
  if(court){
    k.layer='ice';
    k.slab(P,.008,.01,0x658da8);
    k.c.lay.ice={level:p.y+.018};
  }
}
export function edgeBridge(k,b){
  k.palette={...k.palette,vaults:false,rails:false,treads:[0xabc5d2,0xabc6d7,0xa5c6d2],
    marble:W.clear,stone:W.blue,brass:W.frost,base:W.deep};
  bridge(k,b);
  const {pt,a,L}=span(b),road=k.c.lay.floor.roads.find(r=>r.item.id===b.id);
  for(const s of sides){
    const n=Math.ceil(L/6);
    for(let i=0;i<n;i++){
      const v=pt(L*(i+.5)/n,s*(b.w-.4));
      const y=road.heightAt({x:v[0],y:v[1]});
      const h=3.09+1.7*Math.cos(i*3.93+s);
      fang(k,v,y-h,.62,h-.67,a);
    }
  }
}

function crag(k){
  // Two broken piers are the last masonry before the bare shelf.
  for(const s of sides){
    const p=[-186,148+s*11.6];
    plinth(k,p,4.21,4.21,0,1.64);
    shard(k,p,0,4,4,s>0?6.23:10.37,1.64,.76);
    drift(k,p,0,9.62,8.51,.91);
  }
  for(const x of [-169,-156])drift(k,[x,163],0,13.27,6.4,.67);
  fracture(k,[[-179,158],[-172,154],[-164,155],[-159,152],[-153,151]],.21);
}
function scoured(k){
  for(const x of [-45,-41,-34,-22,-14,-7]){
    const q=[x,171.93];
    shard(k,q,0,4.2,4.86,5.51+((x*x)%7),0,1.4,W.blue);
    // The tilted shoulder extends past the hexagonal toe at head height.
    solid(k,at(q,0,.39),4.32,4.86);
    drift(k,q,0,8.34,7.3,.48);
  }
  for(const q of [[-6,138],[-45,142]])bowl(k,q,0,1.39);
  for(let i=0;i<5;i++){
    const u=[-48+i*8.2,135+i*.38];
    k.slab([u,at(u,.18,9.1),at(u,.18,5.4,.25)],.02,.003,W.frost);
  }
}
function scores(k){
  for(const s of sides){
    const pts=arc([-118,8],16+s*1.32,20,139,16);
    const other=arc([-90,8],19+s*1.31,196,338,16);
    for(const path of [pts,other])for(let j=1;j<path.length;j++){
      k.bar(path[j-1],path[j],.193,.013,.008,W.clear,'scoring');
    }
  }
  for(const s of sides){
    const p=[-128,8+s*8.22];
    shard(k,p,0,6,6,s>0?7.51:13.8,0,-.6);
    drift(k,p,0,8.74,9.01,.74);
  }
  for(const p of [[-98,-10],[-85,15]])shard(k,p,0,6,6,4.61,0,-.21);
}
function pocket(k){
  const o=centre(k);
  for(let i=0;i<=10;i++){
    const t=136+i*27.1,q=polar(o,11.31,t),h=4.61+.48*i;
    shard(k,q,Math.PI*t/180,4.4,4.87,h,0,.14);
  }
  bowl(k,[-174,0],0,1.16);
  bowl(k,[-174,16],0,1.16);
  fracture(k,[[-187,14],[-181,10],[-174,13],[-168,11],[-162,12]],.22);
}
function lip(k){
  // A broken blue edge shows how little is left underneath.
  for(const [p,z] of [[[-32,-100],1],[[10,-101],-1]]){
    fracture(k,[p,at(p,0,-3*z,5.1),at(p,0,-5*z,5.78),at(p,0,-7*z,9.36)],.17);
    drift(k,p,0,4.34,4.04,.37);
  }
  for(const x of [-23,-17,-12,-5,2])tooth(k,[x,-103.6],0,x===-12?9:5.2,5.4,3.24);
}
// What the wind has banked up along the rim
const bank=made('bank',(k,l,r)=>{
  k.bar(l,r,.91,0,.26,W.ash);
  k.bar(l,r,.98,.26,.09,W.snow);
});
const ledge=made('toothRoot',(k,p,a)=>k.box(p,14,5.71,-.8,.6,W.frost,a));
function court(k){
  // The three teeth are a single fourteen-metre group below the east
  // edge. The skating line can run in any direction across the centre.
  const o=centre(k),p=[151.41,-62],a=Math.PI/2;
  ledge(k,p,a);
  for(const s of [-1,0,1]){
    const v=at(p,a,s*4.52,.23*Math.abs(s));
    tooth(k,v,a,[6.32,7,5.75][s+1],4.71,5.84);
  }
  for(const [b,e] of [[118,165],[198,218],[260,278],[-48,-29],[32,58]]){
    const pts=arc(o,29.41,b,e,6);
    for(let i=0;i<pts.length-1;i++){
      const l=pts[i],r=pts[i+1];
      k.bar(l,r,.33,.023,.008,W.frost);
      if(b===118||b===260)continue;
      bank(k,l,r);
    }
  }
  for(const t of [-25,25,224,302]){
    const p=polar(o,27.8,t);
    if(t===224||t===302)shard(k,p,Math.PI*t/180,4.68,3.85,4.66);
    else bowl(k,p,Math.PI*t/180,1.77);
  }
}
function last(k){
  const p=[122,-179];
  rib(k,p,0,10.06,10.27,12.16,1.71,2.61,{end:8});
  for(const s of sides){
    const q=at(p,0,s*11.16);
    pier(k,q,0,10.31,3.5);
    finial(k,q,0,10.31,5.71,2.61);
    shard(k,at(q,0,s*4.57),0,5.3,8.51,s>0?11.74:7.39,0,s*.84);
    bowl(k,[122+s*9.33,-162],0,1.43);
  }
}
export const edits={'z-w10-teeth':{x:151.41}};
export const rooms={'crag-entry-sw':crag,'outer-ridge-se':scoured,'skate-switchback':scores,
  'blade-vault':pocket,'lip-landing':lip,'skater-court':court,'warrant-exit-n':last};
export const views={
  'crag-entry-sw':[[-8,0,-90,5,9],[-62,17,[-164,-5,147],38,54]],
  'outer-ridge-se':[[3,3,5,6,12],[30,25,[-26,-4,150],58,51]],
  'skate-switchback':[[7,-3,98,7,11],[77,26,[-109,-8,8],54,46]],
  'blade-vault':[[4,0,90,6,6],[92,14,[-179,-8,8],25,54]],
  'lip-landing':[[-5,7,-67,6,9],[-54,12,[-2,-11,-81],46,47]],
  'skater-court':[[10,-1,80,6,11],[109,18,[122,-14,-62],67,46]],
  'warrant-exit-n':[[0,6,1,7,10],[17,15,[122,-5,-172],44,53]],
};
