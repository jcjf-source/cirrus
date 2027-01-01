// All heights are measured from the salt pan, including below the water.
// The exposed edges of the floor union tell us where to stop a sea wall
// or a rail for an oblique landing. Nothing is placed across a mouth.
import { S, cable } from './kit.js';
import { made } from './made/made.js';
import { at, angle, len, lerp, box2 } from '../cathedral/blocks.js';

const wharves=new Set([
  'old-ferry','launch-tongue','service-platform','warp-shed','net-loft',
  'port-wreck','starboard-wreck','divers-tender','timber-breakwater',
  'magazine-pier','prize-pier','powder-hulk','muster-bridge','gunners-spur',
  'muster-yard','last-gangway','victualling-wharf','bosuns-hold','lighter',
  'port-gangway','forecastle','quarterdeck','dispatch-boat','listing-frigate',
  'rib-chute','keel-pocket','torn-rail','chart-shack','observation-slit',
  'service-bridge','foundation-raft'
]);
const hulls=new Set([
  'old-ferry','divers-tender','timber-breakwater','port-wreck','starboard-wreck',
  'powder-hulk','bosuns-hold','lighter','forecastle','quarterdeck','dispatch-boat',
  'listing-frigate','keel-pocket'
]);
const stone=new Set([
  'fish-market','warping-ground','drum-seat','lamp-stores','oil-cellar','keepers-stair',
  'lantern-foot','chain-locker','capstan-court','block-yard','inner-arm','sluice-casemate',
  'outer-corner','storm-walk','breach','outfall','sighting-table','keepers-house',
  'lens-stores','fresnel-vault','blind-side'
]);
const plankRoads=new Set([
  'p-market-ferry','p-pier-ridge','p-shoal-ratchet','p-loft-stern','p-pool-tender',
  'p-yard-wreck','p-wreck-breach','p-muster-yard','p-spur-yard','p-yard-gangway',
  'p-wharf-lighter','p-wharf-port','p-lighter-fore','p-port-fore','p-lighter-quarter',
  'p-quarter-boat','p-frigate-chute','p-chute-eddy','p-outer-basin','p-table-slit'
]);
const xyz=p=>[p.x,p.y];
const pick=(i,j)=>{
  const a=Math.sin(i*93.94+j*41.347)*36997.28;
  return a-Math.floor(a);
};

// A convex half-plane cut. The last partial board and the last crack in
// each pan follow the plan all the way around, including circular rooms.
function clip(P,u,v,t) {
  if(P.length<3)return [];
  const Q=[];
  let a=P.at(-1),A=a[0]*u+a[1]*v-t;
  for(const b of P) {
    const B=b[0]*u+b[1]*v-t;
    if((A>0)!==(B>0)) Q.push(lerp(a,b,A/(A-B)));
    if(B<=0) Q.push(b);
    a=b;A=B;
  }
  return Q.filter((p,i)=>len(p,Q[(i+1)%Q.length])>.0005);
}
const bounds=(P,d)=>[Math.min(...P.map(p=>p[d])),Math.max(...P.map(p=>p[d]))];
const boards=[0xb09c82,0xa89075,0xad987f,0xa9947c,0xb39d81,0xab957b];
const ashlar=[0xafb0aa,0xb9bab2,0xb3b7b4,0xaeafa9,0xb4b6b0,0xb3b5ac];
const pans=[0xced0c2,0xc9c9bc,0xd0cfc1,0xcbcbbc,0xd3d2c6,0xcecdbd];

const paving=made('paving',(k,P,wood)=>{
  const [x0,x1]=bounds(P,0),[z0,z1]=bounds(P,1);
  const dx=wood?1.12:3.4,dz=wood?14:6.8,cols=wood?boards:ashlar;
  for(let i=0,x=x0;x<x1;i++,x+=dx) {
    const row=clip(clip(P,1,0,x+dx-.031),-1,0,-x);
    if(row.length<3)continue;
    for(let j=0,z=z0-(i%3)*dz/3;z<z1;j++,z+=dz){
      const slab=clip(clip(row,0,1,z+dz-.047),0,-1,-z);
      if(slab.length>2)k.slab(slab,-.096,.096,cols[Math.floor(pick(i,j)*cols.length)]);
    }
  }
});

const salt=made('salt',(k,P,y=0)=>{
  // Jittered neighbours define short, irregular salt fissures. The dark
  // backing runs under the joints. They are never holes in the floor.
  const size=7.4;
  const [x0,x1]=bounds(P,0),[z0,z1]=bounds(P,1);
  const site=(i,j)=>[size*(i+.58*pick(i,j)),size*(j+.58*pick(j,-i+53))];
  for(let i=Math.floor(x0/size)-1;i<=Math.ceil(x1/size);i++){
    for(let j=Math.floor(z0/size)-1;j<=Math.ceil(z1/size);j++) {
      const [x,z]=site(i,j);
      let cell=P;
      for(let a=i-2;a<=i+2 && cell.length>=3;a++)for(let b=j-2;b<=j+2 && cell.length>=3;b++) {
        if(a===i && b===j)continue;
        const [u,v]=site(a,b);
        cell=clip(cell,u-x,v-z,(u*u+v*v-x*x-z*z)/2-.185);
      }
      if(cell.length>=3) k.slab(cell,y-.098,.098,pans[Math.floor(pick(i+j,j)*pans.length)]);
    }
  }
});

// The sloping footing of a bank, down into the brine, and its waterline.
const footing=made('bank',(k,p,P,masonry)=>{
  const y=p.y,base=y+2.4,o=[p.x,p.z];
  const inset=d=>P.map(q=>lerp(o,q,1+d/p.bound));
  const toe=inset(masonry?1.5:3.6),wet=inset(.76);
  k.slab(toe,-base,base-.29,S.shoal,wet);
  k.slab(wet,-.29,.201,masonry?S.wall:S.sand,P);
  if(!k.muted)k.c.sea?.shore(p,P.map(([x,z])=>[x-p.x,z-p.z]));
});
function bank(k,p,P,masonry) {
  footing(k,p,P,masonry);
  if(masonry)paving(k,P,false);else salt(k,P);
}
const sandEdge=made('sandEdge',(k,e,l,r,d)=>{
  const a=angle(l,r),count=Math.ceil(d/5.6);
  for(let i=0;i<count;i++){
    const v=lerp(l,r,(i+.5)/count),s=pick(...v);
    const pt=u=>[v[0]-u*e.n.x,v[1]-u*e.n.y];
    const w=d/count*(.74+s*.55),h=.025+s*.114;
    const tilt=a+(s-.5)*.29;
    // A salt lip, scalloped by the receding tide, with darker slivers
    // at the foot of the ledge just breaking the surface.
    k.slab(box2(pt(.42),w,2.6*s+.85,tilt),-.73,.74+h,S.salt,
           box2(pt(.27),w*.78,1.32*s+.72,tilt));
    if(k.y>.3 && s>.43) {
      const depth=2.6+s*2.11;
      k.slab(box2(pt(1.1),w*1.19,depth*1.4,tilt),-k.y-1.3,k.y*s+1.1,S.stone,
             box2(pt(.94),w*.88,depth,tilt));
    }
    if(s<.59) continue;
    const b=pt(2.18+s*2.15),t=tilt+.74*s;
    k.slab(box2(b,w*.81,2.37,t),-k.y-1.6,1.36+s*.24,S.shoal,
           box2(b,w*.53,.98,t));
  }
});
function quay(k,p,P,hull) {
  const o=[p.x,p.z],loop=s=>P.map(q=>lerp(o,q,s));
  if(hull){
    k.slab(loop(.64),-p.y-3.1,p.y*.44+2.6,S.tar,loop(.92));
    k.slab(loop(.92),-.5-p.y*.56,Math.max(.09,p.y*.56),S.timber,P);
    if(p.y>2)k.slab(loop(.94),-p.y*.4-.87,.39,S.tar,loop(.959));
  }
  k.slab(P,-.58,k.finished?.39:.491,S.timber);
  paving(k,P,true);
  k.c.sea?.shadow(p.x,p.z,p.bound*1.12,p.bound*1.12);
}

function coping(k,l,r,d,wood,hull){
  const a=angle(l,r),n=Math.ceil(d/(wood?7.5:5.5));
  k.bar(l,r,.65,-.55,.58,wood?S.tar:S.stone,'edge');
  for(let j=0;j<n;j++) {
    const u=lerp(l,r,(j+.5)/n),s=pick(...u);
    k.box(u,d/n-.031,wood ? .57 : .85,.019,wood ? .182 : .251,
          wood?S.oak:S.pale,a,'coping');
    if(wood && !hull && d>1) {
      k.box(u,.64,.69,-k.y-2.3,k.y+2.69,S.timber,a,'pile');
      k.box(u,.79,.83,-.28,.34,S.iron,a);
      k.c.sea?.shadow(...u,2.95,2.7);
    } else if(!wood && k.y>2 && d>1) {
      k.slab(box2(u,d/n-.07,2.78,a),-k.y-1.6,k.y+1.38,s>.5?S.stone:S.wall,box2(u,d/n-.08,.87,a));
      k.box(u,d/n-.04,.93,-.68,.71,S.stone,a,'sea wall');
    }
  }
}
export function deck(k) {
  const p=k.part,lay=k.c.lay,o=[p.x,p.z];
  const P=p.outline.filter((b,i,A)=>{
    const a=A[(i+A.length-1)%A.length],c=A[(i+1)%A.length];
    return Math.abs((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]))>.0001;
  });
  const wood=wharves.has(p.id),hull=hulls.has(p.id),ash=stone.has(p.id);
  k.layer='deck';
  p.surface=wood?'wood':'stone';
  k.masonry=ash;
  if(wood)quay(k,p,P,hull);else bank(k,p,P,ash);
  for(const e of lay.edges){
    if(e.source.item.id!==p.id)continue;
    const l=xyz(e.a),r=xyz(e.b),d=len(l,r);
    if(d<.14)continue;
    if(wood||ash)coping(k,l,r,d,wood,hull);else sandEdge(k,e,l,r,d);
  }
  const dia=lay.items.get(p.id).clear;
  if(dia) {
    k.fit?.circles.push({what:p.id,x:p.x,z:p.z,radius:dia/2});
    if(!k.finished) k.ring(o,dia/2+.07,.14,.006,.01,wood?S.timber:S.shoal,0,360,88);
  }
}

const roadBed=made('roadBed',(k,b,pos,l,t,y,h,pan)=>{
  const a=angle(b.A,b.C),bed=box2(pos((l+t)*.5),t-l,b.w*2+2.3,a);
  const top=box2(pos((l+t)*.5),t-l,b.w*2,a);
  k.shell(bed.map(([x,z])=>[x,-2.1,z]),top.map(([x,z],j)=>[x,(j===1||j===2?h:y)-.112,z]),pan?S.sand:S.stone);
  if(!k.muted)k.c.sea?.shore({x:0,z:0},top);
});
const treads=made('treads',(k,b,pos,l,t,y,h,wood,N,i)=>{
  const slope=Math.abs(y-h)>.01;
  for(let j=0;j<N;j++) {
    const start=l+(t-l)*j/N,end=l+(t-l)*(j+1)/N;
      const top=y+(h-y)*(j+.5)/N-.016;
      const col=wood?boards[(j*7+i)%boards.length]:ashlar[(j+3)%ashlar.length];
      k.bar(pos(start),pos(end-(slope ? .008 : .036)),b.w*2,top-.291,.291,col,'tread');
      if(slope) {
        const t=y<h?start+.046:end-.046;
        k.bar(pos(t,-b.w),pos(t,b.w),.076,top,.012,wood?S.timber:S.shoal,'nosing');
      }
  }
});
// Deep trestles carry elevated walks. The masonry causeways and low
// shingle spits have a continuous battered footing down into the brine.
export function crossing(k,b) {
  const lay=k.c.lay,r=lay.floor.roads.find(q=>q.item.id===b.id);
  const a=angle(b.A,b.C),pos=(t,v=0)=>at(b.A,a,t,v);
  const wood=r.item.type==='bridge'||plankRoads.has(b.id)||b.way==='secret'&&!stone.has(lay.P[b.b].id);
  b.surface=wood?'wood':'stone';
  const pan=!wood && !b.rise && b.parts[0][2]===0 && b.way!=='secret';
  k.layer='deck';
  for(const [i,[t0,t1,y,h]] of b.parts.entries()) {
    // Both tongues continue under the landing. The bridge top is set
    // just below the paving to keep the edges clean on diagonal cuts.
    const l=i? t0:0,t=i===b.parts.length-1?b.L:t1;
    const slope=Math.abs(y-h)>.01;
    if(wood) {
      k.rake(pos(l),pos(t),b.w*2,y-.6,h-.6,.425,S.tar,'deck');
    } else {
      roadBed(k,b,pos,l,t,y,h,pan);
      if(pan){salt(k,box2(pos((l+t)*.5),t-l,b.w*2,a),-.018);continue;}
    }
    const N=slope?b.steps:Math.max(1,Math.ceil((t-l)/(wood ? .94 : 3.14)));
    treads(k,b,pos,l,t,y,h,wood,N,i);
  }
  if(b.way!=='secret') for(const [t,s] of [[b.s0,1],[b.s1,-1]]) {
    k.fit?.approaches.push({what:b.id,a:pos(t-s*3.25),b:pos(t+s*4),width:3});
  }
  const y=p=>r.heightAt({x:p[0],y:p[1]});
  for(const edge of lay.edges) {
    if(edge.source!==r)continue;
    const l=xyz(edge.a),q=xyz(edge.b),d=len(l,q);
    if(d<.13)continue;
    if(pan){sandEdge(k,edge,l,q,d);continue;}
    const t=p=>(p[0]-b.A[0])*b.d[0]+(p[1]-b.A[1])*b.d[1];
    const ta=t(l),tb=t(q);
    const stops=[0,...b.parts.slice(1).map(([v])=>(v-ta)/(tb-ta)).filter(v=>v>0&&v<1),1].sort((a,b)=>a-b);
    for(let i=1;i<stops.length;i++){
      const left=lerp(l,q,stops[i-1]),right=lerp(l,q,stops[i]);
      if(len(left,right)<.02)continue;
      k.rake(left,right,.53,y(left)-.63,y(right)-.63,.76,wood?S.timber:S.stone,'edge');
      k.rake(left,right,.48,y(left)+.117,y(right)+.117,.107,wood?S.oak:S.pale,'edge');
    }
    if(!wood || d<2.7 || b.id==='p-fore-quarter') continue;
    const n=Math.max(1,Math.round(d/8.6));
    let past;
    for(let i=0;i<=n;i++) {
      const p=lerp(l,q,(.8+(d-1.6)*i/n)/d);
      const high=y(p),tall=(i%4===1 || i===n);
      k.box(p,.57,.51,-1.98,high+3.17,S.timber,a,'pile');
      k.box(p,.62,.58,high+.8,.21,S.iron,a);
      k.box(p,.57,.51,high+1.17,.057,S.oak,a);
      k.c.sea?.shadow(...p,4.21,3);
      if(past) {
        const prev=y(past);
        if(high>2 && prev>2)k.rake(past,p,.38,.01,high-.5,.44,S.timber,'brace');
        if(tall || b.id==='p-port-lighter')cable(k,past,p,prev+.91,high+.91,.33,.062);
      }
      past=p;
    }
  }
}
