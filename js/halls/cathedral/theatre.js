// The Shadow Play. An open auditorium, working backstage and a roofless
// apse. The towers seen beyond the wings are in the separate surrounds.
import { C, at, rad, angle, lerp, len, polar, box2 } from './blocks.js';
import { pier, arch, portal, arcade, crossing, web, radialBays, chapel, ruin, rubble } from './vault.js';
import { partition } from './decks.js';
import { seal, spool, winch, linen, hoop, cable } from './rigging.js';

// A finished level draws some things in its own way: it hands them over in k.own.
const own=(k,what,...args)=>k.own?.[what] ? (k.own[what](...args),true) : false;

// In front of the pale screen the silhouette locates the intended image.
// The same shape on the rack gives a clue to the hidden backdrop.
function stencil(k,p,a,y,scale,mirror=1) {
  if(own(k,'tree',p,a,y,scale,mirror)) return;
  const point=([u,v])=>[u*scale*mirror,y+v*scale];
  const limb=(path,w)=>{
    for(let j=1;j<path.length;j++) {
      const m=point(path[j-1]), n=point(path[j]), b=angle(m,n)+Math.PI/2;
      const d=w*scale*(1-(j-1)/path.length);
      k.section(p,a,[at(m,b,-d),at(n,b,-d*.67),at(n,b,d*.67),at(m,b,d)],.073,C.iron);
    }
  };
  limb([[0,0],[.47,1.63],[.27,2.59],[.8,3.37],[.66,4.4],[1.48,5.37]],.29);
  limb([[.4,1.56],[1.62,2.4],[1.86,3.1],[2.91,3.88]],.15);
  limb([[.33,2.52],[-.54,3.41],[-.38,4.02],[-.79,4.9]],.14);
  limb([[.72,3.47],[1.55,4.3],[2.22,4.3],[2.8,4.96]],.12);
  limb([[1.67,2.53],[2.62,2.59],[3.41,3.11]],.09);
  limb([[.67,4.41],[.08,5.11],[.24,5.85]],.1);
}

function projector(k,p,target,y=0) {
  const a=angle(p,target)-Math.PI/2;
  if(own(k,'projector',p,a,y,target)) return;
  k.box(p,1.54,1.5,y,.19,C.course);
  k.box(p,1.16,1.15,y+.16,.58,C.stone);
  k.box(p,1.47,1.43,y+.71,.19,C.light);
  k.drum(p,.52,y+.89,.18,C.brass);
  for(const s of [-1,1]) k.box(at(p,a,.39*s),.12,.24,y+1,.42,C.iron,a);
  spool(k,p,a,y+1.37,.37,.96,C.brass);
  for(const d of [-.41,.51]) spool(k,at(p,a,0,d),a,y+1.37,.42,.13,C.iron);
  spool(k,at(p,a,0,.61),a,y+1.37,.33,.14,C.mark);
  spool(k,at(p,a,0,.685),a,y+1.37,.235,.05,C.chalk);
}

function landing(k) {
  const n=portal(k,[-142,121],rad(43),10,8.1,{top:true,width:2.15,rise:6.8});
  const s=portal(k,[-154.1,134.7],rad(43),9,7.9,{cut:[.44,.26],width:2.5});
  crossing(k,s,n,7.9,[[0,[1,1]],[1,[.3,.56]]],{band:.71});
  const p=lerp(n[0],n[1],.5);
  k.bar(n[0],n[1],1.52,8.03,.38,C.iron);
  projector(k,p,[-118,88],8.41);
  ruin(k,[-161,123],[-154,115],[2.2,3.55,5.1,8.9]);
  rubble(k,[-144,139],-.19);
}

// Faceted, stepped seating. The chords follow an ellipse, with aisles
// cut all the way through to the backstage corridor and side rig.
function benches(k) {
  const o=[-86,63], edge=(r,d)=>[o[0]+(r+6)*Math.sin(rad(d)),o[1]-r*Math.cos(rad(d))];
  for(const [s,e,n] of [[-109,-78,2],[-74,-48,2],[-17,16,2],[21,53,2],[57,77,2],[112,139,2]]) {
    const pts=[];
    for(let i=0;i<=n;i++) pts.push(edge(27.35,s+(e-s)*i/n));
    for(let i=0;i<n;i++) {
      const a=s+(e-s)*i/n,b=s+(e-s)*(i+1)/n;
      const sector=(r,t)=>[edge(r,a),edge(t,a),edge(t,b),edge(r,b)];
      for(let row=0;row<5;row++) {
        const r=20.45+1.26*row,h=.84+row*.72;
        const broken=row>2 && (s===-74&&!i || s===57&&i===1);
        if(own(k,'bench',(r,d)=>edge(r,d),a,b,r,row,h,broken)) continue;
        k.slab(sector(r,r+1.28),0,h,broken?C.base:C.ash);
        if(!broken) {
          k.slab(sector(r-.04,r+1.24),h,.19,C.light);
          k.slab(sector(r+.84,r+1.21),h+.18,.56,C.stone);
        }
      }
      const P=sector(20.39,26.82);
      k.stop(P);
      if(!k.own) k.bar(P[0],P[3],.27,0,.61,C.base);
    }
    for(const [i,p] of pts.entries()) {
      const lost=(s===57 && i===2)||(s===-74 && i===0)||s===112&&i===2;
      pier(k,p,lost?5.3:10.8,1.65,rad(s+(e-s)*i/n));
      if(!i)continue;
      const cut=lost?[.39,0]:s===-74&&i===1?[0,.42]:s===21&&i===1?[.45,.36]:undefined;
      arch(k,pts[i-1],p,10.8,5.64,{depth:1.45,band:.81,trim:true,cut});
    }
  }
  portal(k,[-102.9,34.7],rad(-11),10.1,9.8,{width:2.4,top:true});
  portal(k,[-48,66],rad(90),9.1,7.5,{width:1.9,cut:[.38,.54]});
  rubble(k,[-113,78],.22,1.25);
  rubble(k,[-69,87],-.52,1.65);
  k.ring(o,7.75,.42,.012,.017,C.course);
  k.ring(o,6.89,.12,.013,.014,C.brass);
  for(let i=0;i<12;i++) {
    const q=polar(o,7.52,i*30);
    k.box(q,.45,.8,.028,.014,C.light,rad(i*30));
  }
}

function cutting(k) {
  // The uprights form an actual working gallery around a two-bay void.
  const west=arcade(k,[-136,-54],[-136,-18],3,{spring:10.4,width:2.03,trim:true});
  const east=arcade(k,[-94,-52],[-94,-16],3,{spring:10.4,width:2.03,trim:true,breaks:{1:[.33,.41]}});
  crossing(k,west,east,10.4,[[0],[1,[.32,.42]],[3,[.39,.19]]],{rise:17,band:1.28});
  for(const row of [west,east]) {
    k.bar(row[0],row[3],3.7,7.5,.63,C.iron);
    k.bar(row[0],row[3],.19,9.31,.19,C.course);
    for(let i=0;i<12;i++) k.box(lerp(row[0],row[3],i/12),.19,.19,8,1.35,C.iron);
  }
  partition(k,'lens-secret-door',(k,p,a)=>{
    k.box(p,4,.74,0,4.46,C.wax,a);
    stencil(k,at(p,a,-.76,-.38),a,.08,.71);
  });
  for(const z of [-47,-41,-31,-25]) {
    if(!own(k,'flat',[-138.04,z])) k.box([-138.04,z],5.66,.15,0,5.13,C.light,rad(90));
    stencil(k,[-137.94,z-.97],rad(90),.08,.84);
  }
  for(const z of [-50,-44,-38.18,-33.82,-28,-22]) k.box([-138.09,z],.48,.39,0,5.55,C.iron);
  k.box([-138.26,-36],.89,29.7,5.11,.44,C.iron);
  const rear=arcade(k,[-136,-58],[-98,-58],3,{spring:8.2,width:2.1,trim:true});
  if(!own(k,'cloth rails',rear)) k.bar(rear[0],rear[3],.52,7.82,.48,C.iron);
  for(const i of [0,2]) {
    const p=lerp(rear[i],rear[i+1],.5);
    linen(k,p,0,10.8,.25,8.23);
    k.stop(box2(p,10.8,.29));
    stencil(k,at(p,0,-2.2,.12),0,.32,1.15);
    winch(k,at(p,0,2.56,2.6),0);
  }
  const q=[-127,-51.3];
  k.stop(box2(q,8.4,2.15,.04));
  if(!own(k,'bench table',q)) {
  k.box(q,8.4,2.15,0,1.31,C.course,.04);
  for(const i of [-1,0,1]) spool(k,at(q,.04,i*2.26),rad(90),1.75,.45,2.16,i?C.chalk:C.iron);
  }
  rubble(k,[-98,-21],-.62);
}

function closet(k) {
  const o=[-184,-36], ring=radialBays(k,o,11.18,8,5.4,4.3,{phase:22.5,width:1.3});
  chapel(k,o,ring,1,10.3,15.5);
  const p=[-190,-36];
  if(own(k,'optics',p)) return;
  k.box(p,2.2,4.2,0,.23,C.base);
  k.box(p,1.76,3.9,.2,.78,C.iron);
  k.box(p,2.2,4.2,.96,.15,C.light);
  for(const [i,r] of [[-1,.62],[0,.35],[1,.5]]) {
    const q=at(p,rad(90),1.28*i);
    k.drum(q,.11,1.11,.73,C.iron);
    spool(k,q,rad(90+i*17),1.68+r,r,.17,C.brass);
    spool(k,q,rad(90+i*17),1.68+r,r*.83,.22,C.chalk);
  }
  k.ring(o,3.54,.13,.01,.012,C.brass);
}

function hoist(k) {
  const pts=arcade(k,[26.5,52],[26.5,72],2,{spring:10.2,width:1.8,skip:[1],breaks:{0:[.4,0],1:[0,.37]}});
  k.bar(pts[0],pts[2],.94,9.9,.64,C.iron);
  for(const z of [56.3,67.45]) {
    const q=[27.68,z];
    winch(k,q,rad(90));
    const t=[26.5,z];
    k.bar(t,q,.29,10,.34,C.iron);
    spool(k,q,rad(90),9.89,.57,.42,C.brass);
    for(const s of [-1,1]) k.box(at(q,rad(90),s*.42),.09,.09,4.2,5.68,C.recess);
  }
  portal(k,[12,78.4],0,10.4,9.4,{cut:[.43,.27],width:1.96});
  k.ring([12,62],5.3,.28,.012,.012,C.course);
}

function stair(k) {
  // Leave the view from the lower-left stair open all the way to the cloth.
  const q=[-34.8,-38.3];
  pier(k,q,8.6,2.2,rad(42));
  arch(k,q,[-24,-47],8.6,7.8,{cut:[.39,0],band:1.12});
  ruin(k,[-15,-25],[-13.9,-32],[1.2,2.2,4,5.1],1.3);
  rubble(k,[-32.2,-21],.52);
  k.ring([-26,-30],4.4,.24,.012,.01,C.course);
}

function canopy(k) {
  // Open half dome. The ribs converge over the proscenium and two
  // missing webs let the distant clerestory show through the crown.
  const o=[34,-96], pts=Array.from({length:7},(_,i)=>polar(o,15,i*30-90));
  for(const [i,p] of pts.entries()) {
    const a=rad(i*30-90);
    pier(k,p,11.6,2.55,a);
    k.box(p,1.94,2.4,11.54,6.6,C.course,a,'pier');
    if(!i)continue;
    const q=pts[i-1];
    arch(k,q,p,11.6,5.12,{trim:true,depth:2.1,band:.87,spandrel:18.1});
    k.bar(q,p,2.7,17.54,.68,C.light);
    if([2,3,4,5].includes(i)) {
      const m=at(lerp(q,p,.5),angle(q,p),0,-.71);
      k.box(m,len(q,p)+.44,1.45,0,11.72,C.base,angle(q,p));
      k.stop(box2(m,len(q,p)+.44,1.45,angle(q,p)));
    }
  }
  k.layer='vaults';
  const point=(p,j,w=0)=>{
    const a=rad(j*10), r=1+(14+w)*Math.cos(a);
    const [x,z]=lerp(o,p,r/15);
    return [x,k.y+18+(10.7+w)*Math.sin(a),z];
  };
  for(const [i,p] of pts.entries()) {
    for(let j=0;j<9;j++) {
      const edge=d=>[point(p,j,d),point(p,j+1,d),point(pts[i-1],j+1,d),point(pts[i-1],j,d)];
      if(i && i!==2 && (i!==5||j<2)) k.shell(edge(0),edge(.58),C.ash);
      const [x,h,z]=point(p,j),[u,t,v]=point(p,j+1);
      k.rake([x,z],[u,v],.65,h-k.y-.38,t-k.y-.38,1,C.light,'rib');
    }
  }
  arch(k,pts[0],pts[6],18,10.33,{depth:1.43,trim:true,band:1.23});
  k.drum(o,1.39,28.21,1.17,C.brass);
  hoop(k,o,28.7,13.15,2.18);
  for(const s of [-1,1]) {
    cable(k,polar(o,15,s*90),[34+37*s,-96],11.27,9.1,3.7);
  }
  k.layer='structure';
}

function stage(k) {
  canopy(k);
  const cloth=k.c.lay.items.get('shadow-cloth-screen'), p=[cloth.x,cloth.y];
  const h=cloth.height*(k.carve?1.2:1), wide=k.carve?7.5:5.8; // and a taller one
  // a finished stage has a wider cloth, on steps that come out into the floor
  if(k.carve) for(let i=0;i<5;i++) k.box([p[0],p[1]+.5-i*.1],19-i*1.1,6.6-i*1.05,i*.14,.14,i%2?C.light:C.course);
  else for(let i=0;i<4;i++) k.box(p,15-i,4.45-i*.76,i*.16,.16,i%2?C.light:C.course);
  k.stop(box2(p,wide*2+.47,2.17));
  for(const s of [-1,1]) {
    const q=[p[0]+s*wide,p[1]];
    k.drum(q,.68,.61,.66,C.iron,8,.48);
    k.drum(q,.23,1.21,h-1,C.brass,10);
    k.drum(q,.42,h+.15,.9,C.brass,8,.05);
  }
  if(!own(k,'cloth',p,h)) linen(k,p,0,11.64,.72,h);
  for(const s of [-1,1]) stencil(k,at(p,0,s*(k.carve?5.7:4.42),.125),0,.92,k.carve?1.36:1.02,-s);
  const centre=[34,-84];
  k.ring(centre,12.63,.26,.011,.012,C.course,0,360,72);
  k.ring(centre,11.92,.1,.011,.012,C.brass,0,360,72);
  for(const id of ['projector-left','projector-right','projector-far']) {
    const {x,y:z}=k.c.lay.items.get(id);
    projector(k,[x,z],p);
    k.ring([x,z],1.63,.11,.012,.01,C.brass);
  }
  const left=arcade(k,[-3,-96],[-3,-69],2,{spring:9,width:2.34,trim:true,breaks:{1:[.32,.24]}});
  const right=arcade(k,[71,-96],[71,-69],2,{spring:9,width:2.34,trim:true,breaks:{0:[.43,.52]}});
  for(const row of [left,right]) {
    for(const q of row) k.drum(q,1.04,8.91,2.11,C.stone,6,.23);
    cable(k,row[1],row[2],9.2,9.2,3.45);
    const foot=lerp(row[0],row[1],.45);
    k.stop(box2(foot,1.64,1.64));
    if(own(k,'pedestal',foot)) continue;
    k.drum(foot,.82,0,1.06,C.course,8);
    k.drum(foot,.9,1.05,.26,C.brass,8);
    for(let j=0;j<5;j++) k.drum(polar(foot,.51,j*72),.13,1.31,.54+j%2*.31,C.chalk,6);
  }
  arcade(k,[-2,-97],[12.5,-111],2,{spring:7.38,trim:true,heights:[7.38,7.38,3.5]});
  portal(k,[56,-111],rad(35),10,9.6,{width:2.15,top:true});
  rubble(k,[65,-99],.32,1.24);
  rubble(k,[10,-104],-.55,1.42);
  if(own(k,'rail',[34,-55.2])) return;
  k.box([34,-55.2],24,1.4,0,.2,C.base);
  k.box([34,-55.2],24,1.4,.49,.16,C.light);
  for(let i=0;i<=32;i++) k.box([22+.75*i,-55.2],i%4?.21:.47,.52,.19,.32,C.ash);
}

function behind(k) {
  seal(k,[90.2,-163.2],rad(34));
  const left=arcade(k,[72,-145],[72,-158],2,{spring:6.55,width:1.6,trim:true});
  const right=arcade(k,[96,-145],[96,-158],2,{spring:6.55,width:1.6,trim:true});
  crossing(k,left,right,6.55,[[0,[.34,.44]],[1],[2]],{rise:13.5});
  web(k,left,right,1,6.55,13.5,4.42,true);
  for(const side of [left,right]) {
    k.bar(side[0],side[2],.39,6.17,.4,C.iron);
    const p=lerp(side[0],side[2],.5);
    linen(k,p,rad(90),12.7,.2,6.52);
    k.stop(box2(p,.3,12.7));
  }
}

export const theatreRooms={
  'latecomers-landing':landing, 'empty-benches':benches, 'cutting-room':cutting,
  'lens-closet':closet, 'lamp-hoist':hoist, 'stage-foot':stair,
  'shadow-play':stage, 'behind-the-cloth':behind,
};
