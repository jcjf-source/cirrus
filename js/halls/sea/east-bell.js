// Twin diving davits. Positive local X points from the winding gear
// towards the open water. The bell has a flared mouth, a dark hollow
// and a separate green bull's-eye on a riveted bronze collar.
import { at, rad } from '../cathedral/blocks.js';
import { made, WORKS } from './made/made.js';
import { S, cable, chain, plank } from './kit.js';

const bronze=0xa68660, patina=0x708984, lens=0x9cdbbc;
export function disc(k,p,a,y,r,d,c) {
  const pts=Array.from({length:16},(_,i)=>[r*Math.cos(rad(22.5*i)),y+r*Math.sin(rad(22.5*i))]);
  k.section(p,a,pts,d,c);
  k.record(p,2*r,d,y-r,2*r,a,c,'disc');
}

export function porthole(k,p,a,y,s=1) {
  for(const [r,d,v,c] of [[.65,.23,0,S.tar],[.58,.16,.15,S.brass],[.44,.18,.18,patina],[.37,.16,.24,lens]])
    disc(k,at(p,a,0,v*s),a,y,r*s,d*s,c);
  for(let i=0;i<8;i++) {
    const q=at(p,a,s*.51*Math.sin(i*Math.PI/4),s*.235);
    k.box(q,.073*s,.051*s,y+s*(.51*Math.cos(i*Math.PI/4)-.036),.073*s,S.iron,a);
  }
}

const bell=made('bell',(k,p,a)=>{
  const profile=[[1.19,1.49],[1.43,1.51],[1.82,1.25],[2.41,1.1],[3.62,.97],
    [3.79,.99],[4.19,.79],[4.39,.51],[4.51,.24]];
  const point=(j,d)=>at(p,a+rad(j*20),d);
  for(let j=0;j<18;j++) {
    const loop=r=>[point(j,r),point(j+1,r),point(j+1,r-.14),point(j,r-.14)];
    for(let i=1;i<profile.length;i++) {
      const [y,r]=profile[i-1],[u,t]=profile[i];
      k.slab(loop(r),y,u-y,i===1||i===5?S.brass:j%6===0?patina:bronze,loop(t));
    }
    const q=point(j,1.48);
    k.drum(q,.063,1.25,.092,S.iron,6);
    if(j%3===0)plank(k,point(j,1.47),point(j,1.23),.137,1.26,1.84,.106,S.wall);
  }
  k.record(p,2.99,2.99,1.19,3.32,a,bronze,'diving bell');
  for(const [r,y] of [[1.28,1.76],[1.062,3.64],[.988,3.81]]) k.ring(p,r,.17,y,.109,S.rust,0,360,18);
  k.drum(p,.34,4.37,.26,S.tar,10);
  k.drum(p,.25,4.61,.16,S.brass,10);
  for(const d of [-90,0,90]) {
    const u=a+rad(d);
    porthole(k,at(p,u,0,1.03),u,2.79,d===0?1.03:.78);
  }
  // Looking up from knee height reveals the clapper behind the lip.
  k.drum(p,.084,.99,3.59,S.iron,8);
  k.drum(p,.19,.86,.26,S.brass,8,.26);
  k.drum(p,.25,1.11,.17,S.brass,8,.1);
});

function windlass(k,p,a) {
  k.box(p,1.76,2.21,.39,.26,S.tar,a);
  for(const s of [-1,1]) {
    k.section(at(p,a,0,s*.83),a,[[-.78,.59],[.78,.59],[.21,1.96],[-.21,1.96]],.29,S.timber);
    k.record(at(p,a,0,s*.83),1.05,.29,.59,1.31,a,S.timber,'winch cheek');
    disc(k,at(p,a,0,.62*s),a,1.49,.76,.14,S.iron);
  }
  disc(k,p,a,1.49,.53,1.28,S.oak);
  disc(k,p,a,1.49,.17,2.52,S.iron);
  for(let i=-2;i<=2;i++)disc(k,at(p,a,0,.216*i),a,1.49,.61,.152,S.rust);
  const q=at(p,a,0,1.28);
  k.box(q,.14,.16,1.44,.86,S.brass,a);
  k.box(at(q,a,0,.16),.2,.52,2.22,.13,S.tar,a);
}

export function davit(k,id,sign) {
  const z=k.c.lay.items.get(id), p=[z.x,z.y],a=rad(sign*90);
  const pos=(x,v=0)=>at(p,a,x,v);
  const foot=pos(-1.16), gear=pos(-2.83),drop=pos(1.85);
  if(k.finished) WORKS.bellWell(k,p,a,drop);
  else {
    k.box(p,z.h,z.w,0,.31,S.tar,a);
    for(let j=-5;j<=5;j++)k.box(pos(0,j*.542),7.94,.514,.28,.16,S.oak,a);
  }
  for(const v of [-1,1]) {
    for(const u of [-1,1]) {
      const q=pos(u*3.61,v*2.63);
      k.box(q,.43,.46,0,1.54,S.timber,a);
      k.box(q,.48,.51,1.19,.16,S.iron,a);
    }
    cable(k,pos(-3.61,2.63*v),pos(3.61,2.63*v),1.37,1.37,.34,.055);
  }
  k.box(foot,1.38,4.44,.43,.37,S.timber,a);
  k.box(foot,.78,.78,.78,7.22,S.timber,a);
  for(const s of [-1,1])plank(k,pos(-1.16,s*2.09),foot,.46,.73,3.55,.39,S.oak);
  for(const y of [.78,2.94,6.56,7.48])k.box(foot,.91,.91,y,.25,S.iron,a);
  k.box(pos(.21),5.18,.67,6.96,.59,S.oak,a);
  plank(k,foot,pos(1.22),.34,4.27,6.91,.35,S.timber);
  for(const x of [-2.11,.87,1.12,2.48])k.box(pos(x),.15,.78,6.89,.73,S.tar,a);
  windlass(k,gear,a);
  disc(k,foot,a,7.21,.38,.98,S.iron);
  disc(k,drop,a,7.21,.36,.82,S.brass);
  cable(k,gear,foot,1.83,7.4,.1,.062);
  cable(k,foot,drop,7.5,7.5,0,.065);
  // The winding wire passes through the block and down through the
  // centre of a short chain. It carries the open diving shell.
  k.drum(drop,.063,4.71,2.54,S.iron,8);
  disc(k,drop,a,6.28,.33,.34,S.tar);
  disc(k,drop,a,6.28,.15,.42,S.brass);
  chain(k,drop,drop,4.66,6.06,0,.184);
  bell(k,drop,a);
  porthole(k,pos(-1.16,.43),a,3.88,.61);
}
