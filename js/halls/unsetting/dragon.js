// Five radial landings and eighteen equal openings. A 2.6° phase puts
// both corners of each far socket inside its original plan polygon.
// The centres of the openings remain exact radii of the same disc.
import {C,E,S,sides,at,rad,angle,polar,lerp,solid,hoop,rod,orb,motion,
  lit,plinth,column,cauldron,spear,chain} from './sun.js';
import {numeral,wheel} from '../hours/kit.js';
import {shot,gate,threshold,exit,stars,crack,passages,great,rock,ruin} from './ways.js';

const disc=[-16,-68],r=34.22,phase=2.6;
const spokes=[
  [4,170,'chain-span-se',209],
  [5,130,'ring-pier-ne',192.35],
  [6,70,'disc-ante-n',127],
  [7,210,'ring-lip-sw',264],
  [8,290,'evening-exit-nw',159],
];
const landing=Object.fromEntries(spokes.map(([i,t,room,d])=>['p-u9-'+i,doc=>{
  function pin(id,l) {
    const item=doc.items.find(q=>q.id===id);
    const [x,z]=polar(disc,l,t+phase);
    return {room:id,x:(x-item.x)/item.w,y:(z-item.y)/item.h};
  }
  const inner=pin('haemuri-court',25.4),other=pin(room,d);
  return i===8?{a:inner,b:other}:{a:other,b:inner};
}]));

function underside(k){
  const {p,a,b}=threshold(k,'p-u9-1',25);
  const y=31.8,R=22.47;
  const left=at(p,a,-14),right=at(p,a,14);
  k.fit?.openings.push({what:'ring underside',a:at(b.A,angle(b.A,b.C),-34),b:b.C,left,right});
  for(const q of [left,right])column(k,q,15.22,5.26,a);
  for(const [d,w,h,c] of [[0,3.41,5.68,C.bronze],[0,.56,6.38,C.gold],[2.21,.84,6.27,C.brass]])
    hoop(k,p,y,R-d,w,h,c,a,119,241,32);
  for(const u of [123,145,180,215,237])hoop(k,p,y,R+.22,3.73,6.54,C.ash,a,u-2,u+2,3);
}

function discFloor(k) {
  for(const [v,w,c] of [[36.3,.75,C.iron],[34,1.03,C.bronze],[32.1,2,C.coal],
    [27.2,1.42,C.iron],[25.35,.29,C.gold],[21.2,1.22,C.iron],[18.62,.62,C.ash]])
    k.ring(disc,v,w,.009,.005,c,phase,360+phase,144);
  stars(k,disc,23.74,18,C.white,phase+10,C.coal);
  const feet=[];
  for(let i=0;i<18;i++){
    const t=phase+i*20,p=polar(disc,r,t),a=rad(t);
    const h=[11.92,7.82,9.78,6.42,10.62,5.8,12,8.71,7.21][i%9];
    column(k,p,h,3.28,a,'jagged');
    feet.push(p);
    // Each dark facet terminates at one broken foot. The white
    // intervals in between stay completely clear to the edge.
    k.slab([polar(disc,24.63,t),polar(disc,30.14,t-6),polar(disc,32.6,t),polar(disc,30.14,t+6)],
      .019,.006,C.coal);
    k.slab([polar(disc,25.84,t),polar(disc,29.86,t-2.25),polar(disc,31.51,t),polar(disc,29.86,t+2.25)],
      .026,.006,C.brass);
    k.bar(polar(disc,26.18,t+10),polar(disc,36.37,t+10),.172,.017,.006,C.gold);
  }
  for(const [i,t] of spokes){
    const b=k.c.lay.road('p-u9-'+i),j=(t-10)/20;
    k.fit?.openings.push({what:b.id,a:b.A,b:b.C,left:feet[j],right:feet[(j+1)%18]});
  }
}
function corona(k) {
  // The solar corona above Haemuri is light, with no overhead truss,
  // roof or tether through the air between the dragon's entry points.
  lit(k,()=>{
    for(const [r,w,d,c] of [[32,1.8,.55,C.fire],[30.43,.33,.67,C.light],[28.32,.47,.46,C.flame]])
      k.ring(disc,r,w,59,d,c,0,360,96);
    for(let i=0;i<36;i++){
      const t=i*10+phase;
      k.slab([polar(disc,31.3,t-1.61),polar(disc,i%2?36:40,t),polar(disc,31.3,t+1.61)],
        59,.42,i%2?C.fire:C.light);
    }
  });
}
function crossedRing(k) {
  const b=k.c.lay.road('p-u9-2'),p=lerp(b.A,b.C,.5),a=angle(b.A,b.C)+E;
  // The stepped crossing actually passes through the lower aperture.
  // Beyond the platform, looking back projects the chain road inside it.
  great(k,p,42,73.5,a,31);
  for(const s of sides) {
    const q=at(p,a,59*s);
    rock(k,q,23,-9,a);
    column(k,q,16.34,13.76,a,false,-9,C.ash);
  }
  const q=at(p,a,0,212);
  for(const s of sides)ruin(k,at(q,a,52*s),a,s<0?49:31,32,-12,20);
}

// Twelve divisions with distinct minute marks. The stopped dial and
// the active one use the same pivot and numbering.
function dial(k,p,r,moving=false) {
  for(const [v,w,c] of [[1,.038,C.iron],[.956,.031,C.gold],[.92,.22,C.cream],[.67,.042,C.iron],
    [.617,.016,C.brass],[.529,.117,C.coal],[.386,.024,C.gold],[.24,.043,C.bronze]])
    k.ring(p,v*r,w*r,.009,.005,c,0,360,96);
  for(let j=0;j<60;j++) {
    const t=j*6;
    k.bar(polar(p,r*(j%5?.483:.427),t),polar(p,r*.526,t),r*(j%5?.007:.014),.016,.006,C.gold);
    if(!(j%5))numeral(k,polar(p,.801*r,t),j?j/5:12,.131*r,rad(t),.018,C.coal);
  }
  function hand(){
    for(const [t,l,w] of [[72,.77,.026],[309,.53,.051]]){
      const a=rad(t);
      const f=(u,v)=>at(p,a,u*r,-v*r);
      k.slab([f(-w,-.1),f(0,l),f(w,-.1)],.035,.005,C.bronze);
      k.slab([f(-w*.47,-.082),f(0,l-.057),f(w*.47,-.082)],.041,.006,C.gold);
    }
  }
  if(moving)motion(k,p,.037,0,'turn',.118,hand);
  else hand();
  k.drum(p,r*.133,.019,.018,C.bronze,24);
  k.drum(p,r*.086,.036,.013,C.gold,24);
}
function dust(k,p,r,level,count=39) {
  // Three staggered falls of lit particles. The lowest fleck stays
  // above the visitor and the stonework even at its lower limit.
  lit(k,()=>{
    for(let j=0;j<3;j++)motion(k,p,level,0,'slide',.54+j*.14,()=>{
      for(let i=j;i<count;i+=3){
        const q=polar(p,r*(.32+.66*Math.abs(Math.cos(i*2.344))),i*137);
        const atY=level+2.14+4.31*Math.sin(i*1.901)**2,u=.089+.072*(i%5);
        const loop=s=>Array.from({length:4},(_,n)=>polar(q,s,n*90+i*13));
        k.slab(loop(.032),atY,u*1.52,C.fire,loop(u*.63));
        k.slab(loop(u*.63),atY+u*1.52,u*.92,C.light,loop(.036));
      }
    },j*2.1,1.96);
  });
}
function tilted(k) {
  const p=[150,-62],a=rad(32),lean=rad(53),y=14.46;
  k.footing(p,20.78,8.96,12,E);
  solid(k,p,20,8,E);
  for(let i=0;i<7;i++){
    const u=at(p,E,0,-i*.36);
    k.box(u,20,8-i*.72,i*.48,.48,i%2?C.cream:C.pale,E);
    k.box(at(u,E,0,4-i*.36),20,.21,i*.48+.34,.14,C.brass,E);
  }
  for(const [r,w,d,c] of [[10.98,2.44,1.76,C.bronze],[11.07,.61,2.24,C.gold],
    [9.86,.78,1.97,C.brass],[8.83,.36,2.24,C.gold],[7.54,.17,.74,C.brass]])
    hoop(k,p,y,r,w,d,c,a,0,360,72,lean);
  for(let i=0;i<12;i++)hoop(k,p,y,11.14,3.85,2.31,C.cream,a,i*30-2,i*30+2,4,lean);
  // Two rising braces and the plumb tie seat the inclined ring on the
  // stairhead. Pick their eyes in the same plane as the inclined rim.
  for(const s of [-1,0,1]) {
    const t=rad(128+s*54),u=9.78*Math.sin(t),v=9.78*Math.cos(t);
    const q=at(p,a,u,v*Math.sin(lean)),h=y+v*Math.cos(lean);
    const f=at(p,E,-s*7.38,-2.37);
    plinth(k,f,2.43,2.32,.89,E,3.36,C.ash);
    chain(k,f,q,4.08,h,.27,.83);
  }
  dust(k,[146,-62],9.22,5,72);
}
function pendulum(k,p,a) {
  for(const s of sides)column(k,at(p,a,4.92*s),9.21,2.81,a);
  k.box(p,12.54,2.84,9.21,1.42,C.stone,a);
  k.box(p,12.74,3.11,10.63,.382,C.brass,a);
  const q=at(p,a,0,1.41);
  rod(k,q,q,4.52,9.92,.32,C.bronze);
  hoop(k,q,4.52,1.58,.46,.57,C.brass,a,0,360,24);
  orb(k,q,4.52,1.23,a,C.gold);
  wheel(k,q,9.91,2.32,a,20,C.bronze);
}

export const rooms={
  'ring-lip-sw'(k) {
    underside(k);
    for(const s of sides){
      const p=[-189,152+s*14];
      plinth(k,p,4.31,4.31,4.61,0,0,C.iron);
      chain(k,p,[-174,152+s*14],3.83,12.68,2.34,1.31);
    }
    stars(k,[-172,152],9.4,8);
  },
  'chain-span-se'(k) {
    for(const x of [1,42]) {
      const p=[x,168];
      column(k,p,9.27,4.68,0,true);
      cauldron(k,[x,160]);
    }
    chain(k,[1,168],[42,168],7.54,7.54,4.27,1.49);
    stars(k,[22,152],12.61,12);
    crack(k,[22,152],18.41,4,.46);
  },
  'ring-pier-ne'(k) {
    for(const z of [32,52]){
      const p=[170,z];
      plinth(k,p,5.44,5.68,5.11,0,0,C.iron);
      cauldron(k,[164,z]);
    }
    column(k,[127,23],7.52,4.84,0,true);
    stars(k,[148,42],13.44,16,C.white);
    crack(k,[148,42],19.17,4,.56);
  },
  'wyrm-vault'(k) {
    for(const z of [33,51]){
      const p=[229,z],q=[211,z];
      column(k,p,9.3,3.18);
      plinth(k,q,3.16,3.16,4.48,0,0,C.ash);
      chain(k,p,q,7.51,3.81,1.87,1.23);
    }
    stars(k,[224,42],5.6,8);
  },
  'disc-ante-n'(k) {
    const b=threshold(k,'p-u9-6',17.52);
    gate(k,b,15.61,15.72,2.31,31);
    stars(k,[112,-118],11.21,16,C.white);
    for(const v of [13.22,13.54])k.ring([112,-118],v,.156,.017,.007,C.bronze,0,360,64);
  },
  'haemuri-court':discFloor,
  'evening-exit-nw'(k) {
    gate(k,exit(k,5.3),15.82,17.89,2.47,26);
    for(const x of [-145,-128])column(k,[x,-155],7.33,3.42,0,true);
    stars(k,[-144,-142],8.73,8,C.cream);
  },

  'minute-entry-sw'(k) {
    pendulum(k,[-168,162],S);
    for(const z of [136,159])cauldron(k,[-185,z]);
    dial(k,[-168,148],8.23);
    dust(k,[-166,144],11,4.6);
  },
  'dial-terrace-se'(k) {
    dial(k,[-26,152],12,true);
    crack(k,[-26,152],21.41,7,.59);
    for(const x of [-38,-14]){
      const p=[x,169];
      column(k,p,9.27,3.21,0,true);
      cauldron(k,[x,163.9]);
    }
    chain(k,[-38,169],[-14,169],7.43,7.43,3.11,1.18);
    spear(k,[-3,154],12.3,3.16);
  },
  'sand-switchback'(k) {
    for(const x of [-124,-107]){
      column(k,[x,-9],8.6,4.81,0,true);
      const q=x===-107?[-99,-7]:[x,0];
      plinth(k,q,4.33,3.34,.9,0,0,C.ash);
      for(const y of [.9,4.18])k.drum(q,1.31,y,.31,C.brass,12);
      for(const s of sides)k.drum(at(q,0,1.14*s),.113,1.21,2.97,C.bronze,8);
      k.drum(q,.97,1.21,1.49,C.cream,12,.16);
      k.drum(q,.16,2.7,1.48,C.ash,12,.97);
    }
    for(const z of [2,15])cauldron(k,[-88,z]);
    stars(k,[-106,8],12.23);
    dust(k,[-106,8],17,4.47,68);
  },
  'minute-vault'(k) {
    pendulum(k,[-185,8],-E);
    for(const z of [0,16])cauldron(k,[-175,z]);
    dial(k,[-180,8],4.39);
  },
  'tilt-ante'(k) {
    for(const z of [-97,-66]) {
      const q=[4,z];
      column(k,q,8.42,4.61,0,true);
      cauldron(k,[-2,z]);
    }
    dial(k,[-10,-82],10.81);
    dust(k,[1,-82],9,5.6,28);
  },
  'minute-court'(k) {
    const p=[122,-62];
    tilted(k);
    for(const t of [35,145,195,235,317,335])column(k,polar(p,28.81,t),t===145?10.13:6.94,3.58,rad(t),true);
    for(const t of [54,126,253,304])cauldron(k,polar(p,26.3,t),rad(t),1.32);
    dial(k,p,19.66);
    for(const r of [22.48,24.07,26.9])k.ring(p,r,r===24.07?.85:.32,.021,.006,C.coal,0,360,96);
    const freeze=at(p,0,6);
    k.drum(freeze,1.79,.032,.01,C.iron,36);
    k.ring(freeze,1.71,.2,.042,.007,C.gold,0,360,36);
    lit(k,()=>k.ring(freeze,1.21,.18,.042,.008,C.light,0,360,32));
  },
  'minute-exit-n'(k) {
    gate(k,exit(k,5.47),17,17.38,2.81,29);
    for(const s of sides) {
      spear(k,[16*s+122,-172],9.83,3.01);
      cauldron(k,[11*s+122,-160]);
    }
    dial(k,[122,-172],8.61);
  },
};
export const roads={
  'p-u9-1':passages(9,'c')['p-u9-1'],
  ...passages(10,'fpoofpfs'),
};
export const back={
  'the-citadel'(k) {crossedRing(k);corona(k);},
  'the-warrant'(k) {
    great(k,[246,-31],42,52,E);
    for(const [x,z,a,h] of [[-102,192,0,31],[-160,-64,0,38],[37,-171,0,45],
      [9,59,E,29],[131,41,0,33],[186,-138,E,25]])ruin(k,[x,z],a,h,29,-7,27);
  },
};
export const edits={
  ...landing,
  // Turn out south of the rim spur. Parallel and diagonal traffic have
  // separate mouths instead of sharing the corner of the bastion.
  'p-u9-2':{a:{room:'chain-span-se',x:19/60,y:-16/48},
    b:{room:'ring-pier-ne',x:1/56,y:13/52}},
};
export const views={
  'ring-lip-sw':shot(-8,0,-88,-79,15,29,5),
  'chain-span-se':shot(-6,3,-51,-36,16,34,4),
  'ring-pier-ne':shot(7,-6,129,127,11,29,3),
  'wyrm-vault':shot(-6,0,-90,-82,16,19,3),
  'disc-ante-n':shot(8,-3,106,113,14,31,4),
  'haemuri-court':shot(-4,10,-13,16,25,47,4,0,-3),
  'evening-exit-nw':shot(6,4,54,47,15,26,4),
  'minute-entry-sw':shot(-8,0,-97,-131,18,26,4),
  'dial-terrace-se':shot(-9,1,36,23,23,34,4),
  'sand-switchback':shot(4,7,-38,-24,22,33,4),
  'minute-vault':shot(6,0,90,79,15,20,4),
  'tilt-ante':shot(-7,3,-95,-94,13,31,4),
  'minute-court':shot(-9,2,-90,-71,16,47,6,4,0),
  'minute-exit-n':shot(0,8,0,12,16,28,5),
};
