import {C,E,S,sides,at,angle,polar,solid,motion,rod,hoop,orb,
  plinth,column,spear,cauldron,chain,aureole} from './sun.js';
import {shot,gate,threshold,exit,rib,stars,crack,passages,rock,great,ruin} from './ways.js';

// A carved bearer, from the hem up. Its staff sits in a socket in the
// plinth and passes through the stone fist. The recess inside the hood
// stays in shade even on the sunward side of the road.
function guardian(k,p,a=0,s=1,y=0) {
  const q=(u=0,v=0)=>at(p,a,u*s,v);
  plinth(k,p,6,5.44,2.31,a,y,C.ash);
  for(const t of sides)k.box(q(.84*t,.31),1.14,2.42,y+2.31,.64,C.stone,a);
  k.drum(p,2.19,y+2.49,5.71,C.cream,12,1.54,a);
  for(let j=0;j<14;j++) {
    const b=a+S*j/7;
    rod(k,at(p,b,2.09),at(p,b,1.45),y+2.52,y+8.2,.33,C.pale,.46);
  }
  k.drum(p,1.64,y+8.2,3.93,C.pale,12,1.98,a);
  k.drum(p,1.71,y+8.2,.53,C.bronze,12,1.76,a);
  k.drum(p,2.25,y+11.95,.91,C.cream,12,1.63,a);
  k.drum(p,1.55,y+12.86,2.25,C.stone,12,1.38,a);
  k.drum(p,1.38,y+15.11,1.1,C.cream,12,.29,a);
  hoop(k,q(0,.88),y+13.8,1.17,.34,1.38,C.pale,a,-97,97,12);
  k.box(q(0,1.04),1.65,.83,y+12.88,1.05,C.coal,a);
  for(const t of sides) {
    rod(k,q(.98*t,1.06),q(1.42*t,.83),y+13.96,y+12.22,.46,C.pale);
    rod(k,q(.98*t,.81),q(1.63*t,1.47),y+12.11,y+10.18,1.24,C.cream);
    rod(k,q(1.63*t,1.47),q(t*1.3,1.86),y+10.18,y+9.36,.98,C.pale);
  }
  rod(k,q(-1.31,1.86),q(.74,1.95),y+9.37,y+9.52,.83,C.pale);
  orb(k,q(1.75,1.94),y+9.48,.79,a,C.stone);
  const shaft=q(2.21,1.94);
  k.drum(shaft,.38,y+2.31,.27,C.brass);
  k.drum(shaft,.172,y+2.58,12.82,C.bronze);
  k.drum(shaft,.32,y+15.4,.52,C.gold);
  aureole(k,shaft,y+16.59,1.07,a,0,.49,true);
}

function ferry(k) {
  const p=[-6,-4];
  // Two moving shadows on the inlaid wheel. Narrow prows, pole and
  // sculling oar are cut from one dark silhouette, below every mark.
  motion(k,p,0,0,'turn',.208,()=>{
    for(const s of sides) {
      const a=angle([0,0],[s,0]);
      const q=(u,v=0)=>at(p,a,u,v+8);
      k.slab([q(-6),q(-3.3,-1.04),q(3.3,-1.04),q(6),q(3.3,1.04),q(-3.3,1.04)],.037,.005,C.dark);
      k.slab([q(-2.61,-.76),q(-1.24,-3.22),q(.2,-.76)],.036,.006,C.dark);
      k.slab(Array.from({length:8},(_,i)=>polar(q(-1.24,-3.11),.68,45*i)),.036,.006,C.dark);
      k.bar(q(-3.23,-3.38),q(2.87,1.84),.19,.042,.004,C.dark);
    }
  });
}
const axis=Math.atan2(60,92);
function ribbon(k,p,a,l,width=4.8) {
  for(const s of sides) {
    const q=at(p,a,0,s*width);
    for(const [v,d,y,c] of [[0,1.06,.009,C.iron],[.36,.23,.017,C.gold],[-.39,.19,.017,C.brass]])
      k.box(at(q,a,0,s*v),l,d,y,.006,c,a);
    const n=Math.round(l/5.67);
    for(let j=0;j<n;j++)k.box(at(q,a,l*((j+.5)/n-.5)),.41,.41,.019,.005,C.brass,a+S/4);
  }
}
function drapes(k,p,a,height=12,w=4.71,h=7.14,sway=false) {
  const u=at(p,a,0,w*.52),z=height-1.37;
  const q=(t,v=0)=>at(u,a,t*w,v);
  rod(k,p,u,z,z,.29,C.bronze);
  k.box(u,w*1.21,.28,z-.14,.28,C.brass,a);
  for(const s of sides)orb(k,q(.603*s),z,.24,a,C.gold);
  function flag(){
    for(let i=0;i<7;i++) {
      const r=i/7-.5,t=(i+1)/7-.5,c=i%2?C.velvet:C.red;
      const y=z-h*(.77+.14*Math.sin(2*i)+.18*(i===3));
      const f=(t,v)=>[t*w,v];
      k.section(u,a,[f(r,z),f(t,z),f(t,y),f(r,y+h*.124)],.13,c);
      k.record(q((r+t)/2),w/7,.13,y,z-y,a,c,'drape');
    }
    for(const v of [-.465,.465])k.box(q(v),.123,.16,z-h*.613,h*.613,C.brass,a);
    k.box(u,w,.15,z-.4,.28,C.brass,a);
    const v=z-.35*h;
    hoop(k,u,v,.231*w,.043*w,.187,C.brass,a,0,360,18);
    for(const x of [-1,1])k.box(q(x*.14),.066,.185,v-.15*w,.3*w,C.gold,a);
  }
  if(sway)motion(k,u,z,a-E,'swing',1.52,flag,a,.143);
  else flag();
}
function standard(k,p,a,h=13,sway=false) {
  plinth(k,p,2.54,2.54,1.26,a);
  k.drum(p,.218,1.26,h-1.26,C.bronze);
  k.drum(p,.39,h,.89,C.gold,8,.03);
  drapes(k,p,a,h,4.48,7.21,sway);
}
function goblet(k,p,y) {
  k.drum(p,.26,y,.097,C.brass,8);
  k.drum(p,.081,y+.097,.35,C.bronze,8);
  k.drum(p,.134,y+.447,.34,C.gold,8,.28);
}
function table(k,p,a,y,w=7.91) {
  // Cedar tabletop on its long edge. Feet point into the side gallery.
  const q=(x,z=0)=>at(p,a,x,z);
  if(!y)solid(k,p,w,2.23,a);
  k.box(q(0,-.88),w,.32,y,2.35,C.wood,a);
  for(const v of [0,2.16])k.box(q(0,-.88),w,.41,y+v,.19,C.brass,a);
  for(const s of sides) {
    const x=s*(w/2-.49);
    for(const v of [.19,1.81])k.box(q(x,.18),.37,1.84,y+v,.37,C.bronze,a);
    k.box(q(x,.85),.29,.24,y+.41,1.41,C.wood,a);
  }
  if(y) {
    for(const x of [-1.14,.31,1.72])k.drum(q(x,.21),.49,y,.079,C.pale,12);
    goblet(k,q(-.16,.76),y);
  }
}
function chair(k,p,a,y) {
  if(!y)solid(k,p,1.41,1.42,a);
  k.box(p,1.41,1.42,y+.86,.19,C.wood,a);
  k.box(p,1.22,1.24,y+1.05,.17,C.red,a);
  for(const s of sides)for(const v of sides)k.box(at(p,a,s*.58,v*.58),.18,.19,y,v<0?2.36:.89,C.bronze,a);
  k.box(at(p,a,0,-.58),1.19,.18,y+1.31,.79,C.wood,a);
  k.box(at(p,a,0,-.58),1.42,.29,y+2.06,.24,C.brass,a);
}
function throne(k,p,a,y) {
  const q=(x,z=0)=>at(p,a,x,z);
  plinth(k,p,7.41,4.39,.58,a,y,C.cream);
  k.box(p,5.38,3.42,y+.58,1.08,C.rock,a);
  k.box(p,5.46,3.53,y+1.66,.29,C.brass,a);
  k.box(p,4.23,3.67,y+1.95,.28,C.red,a);
  k.box(q(0,-1.52),5.43,.85,y+1.95,5.86,C.stone,a);
  k.box(q(0,-1.04),4.43,.17,y+2.23,4.86,C.velvet,a);
  for(const s of sides) {
    k.box(q(s*2.4),.76,3.67,y+1.95,1.25,C.cream,a);
    k.box(q(s*2.4),.79,3.82,y+3.2,.17,C.brass,a);
    spear(k,q(s*2.37,-1.49),6.92,.94,a,y+2.1);
  }
  aureole(k,q(0,-1.52),y+7.8,3.86,a,0,1.44,true);
}
function gallery(k,p,a,east=false) {
  const q=(x,z=0)=>at(p,a,x,z);
  solid(k,p,29.4,8.73,a);
  for(let i=0;i<5;i++) {
    const d=8.73-.82*i;
    k.box(q(0,-.41*i),29.4,d,i*.375,.375,i%2?C.stone:C.cream,a);
    k.box(q(0,-.41*i+d/2),29.42,.14,i*.375+.284,.09,C.brass,a);
  }
  const y=1.875;
  if(east)throne(k,q(0,-1.74),a,y);
  else {
    table(k,q(0,-.66),a,y,8.81);
    for(const s of sides)chair(k,q(s*5.36,-1.47),a,y);
  }
  for(const s of sides) {
    table(k,q(s*9.62,-.86),a,y,6.44);
    const u=q(s*12.81,-2.91);
    column(k,u,15.76,2.64,a,false,y);
    drapes(k,u,a,15.76+y,4.24,7.42,east&&s<0);
  }
  rib(k,q(0,-2.91),a,15.76+y,25.62,2.02,east?27:12);
}

export const rooms={
  'road-head-nw'(k) {
    gate(k,threshold(k,'p-u5-2',6.68),15.64,16.8,2.67);
    for(const z of [-138,-114])cauldron(k,[-202,z],0,1.37);
    stars(k,[-192,-126],10.04);
    crack(k,[-192,-126],15.8,4,.43);
  },
  'statue-colonnade-w'(k) {
    for(const s of sides) {
      guardian(k,[-106+s*21,-46],s*E,s);
      cauldron(k,[-106+s*21,-39]);
      cauldron(k,[-106+s*21,-53]);
    }
    column(k,[-120,-23],11.74,4.81);
    ribbon(k,[-106,-42],E,49);
    stars(k,[-106,-42],12,8);
    crack(k,[-106,-42],18,5,.59);
  },
  'brazier-spur-n'(k) {
    for(const s of sides) {
      const p=[-48+s*22,-154];
      column(k,p,10.82,3.82);
      column(k,[-48+s*11,-154],9.48,3.82);
      chain(k,p,[-48+s*11,-154],9.17,7.91,1.54,1.06);
      for(const x of [14,21])cauldron(k,[-48+s*x,-146],0,1.26);
      cauldron(k,[-48+s*6.2,-122.3],0,1.31);
    }
    stars(k,[-48,-138],10.47);
    crack(k,[-48,-138],17,4,.22);
  },
  'chain-vault'(k) {
    guardian(k,[-48,-213]);
    for(const s of sides){
      column(k,[-48+9*s,-213],12,3.14);
      cauldron(k,[-48+9*s,-198]);
    }
    stars(k,[-48,-208],4.92,8);
  },
  'ferry-landing'(k) {
    for(const s of sides){
      const p=[-6+18*s,-4-13*s];
      column(k,p,8.41,3.62,0,true);
      cauldron(k,at(p,0,-s*5));
    }
    stars(k,[-6,-4],13.34,16,C.cream);
    ferry(k);
  },
  'golden-road-court'(k) {
    const p=[102,74];
    for(const s of sides) {
      const a=axis+(s>0?S:0);
      for(const u of [-8,0]){
        const q=at(p,axis,u*s,s*24.89);
        guardian(k,q,a,u?s:-s);
      }
      for(const u of [-14.41,6.51])cauldron(k,at(p,axis,u*s,s*24.89),axis,1.33);
      const t=[102-24*s,74+24*s];
      column(k,t,15.78,4.14);
      chain(k,t,at(p,axis,-8*s,s*24.89),13.64,12.14,3.78,1.47);
    }
    const arrive=threshold(k,'p-u5-6',0).p,leave=threshold(k,'p-u5-9',0).p;
    for(const s of sides) {
      const first=at(arrive,axis,0,4.86*s),last=at(leave,axis,0,4.36*s);
      k.bar(first,at(p,axis,0,4.61*s),.238,.017,.006,C.bronze);
      k.bar(at(p,axis,0,4.61*s),last,.238,.017,.006,C.bronze);
      k.bar(first,last,.1,.023,.006,C.gold);
      k.bar(at(p,axis,-28,s*7.86),at(p,axis,-32,s*4.85),.22,.023,.006,C.gold);
      k.bar(at(p,axis,28,s*7.86),at(p,axis,32,s*4.39),.22,.023,.006,C.gold);
    }
    ribbon(k,p,axis,56,7.86);
    stars(k,p,13.72,8,C.cream,axis*180/S,C.iron);
    crack(k,p,22.45,5,.52);
  },
  'banquet-exit-se'(k) {
    gate(k,exit(k,4.64),15.41,17.65);
    for(const x of [188,202])standard(k,[x,121],0);
    cauldron(k,[181,147]);
    stars(k,[194,134],8.27,8);
  },

  'feast-entry-n'(k) {
    for(const s of sides) {
      standard(k,[s*12,-219],0,14.64,true);
      column(k,[s*17,-207],12.44,3.66);
      cauldron(k,[s*8.32,-197]);
    }
    stars(k,[0,-206],10.76,8);
  },
  'west-side-steps'(k) {
    gallery(k,[-115,-102],-E);
    table(k,[-95,-123],0,0,12.4);
    for(const x of [-104,-86])chair(k,[x,-123],0,0);
    standard(k,[-73,-113],E,14);
    stars(k,[-92,-102],12.66);
  },
  'east-side-steps'(k) {
    for(const s of sides) {
      const z=-88+s*9;
      table(k,[116,z],E,0,8.89);
      standard(k,[111.7,z],E,13.82,s>0);
    }
    table(k,[94,-109],0,0);
    chair(k,[101.3,-109],0,0);
    cauldron(k,[92,-72]);
    stars(k,[92,-88],12.3);
  },
  'cellar-vault'(k) {
    for(const z of [-96,-80]){
      plinth(k,[164,z],17.6,3.82,.73,0,0,C.stone);
      table(k,[164,z],z<-88?0:S,.73,16.74);
      for(const s of sides)chair(k,[164+7*s,z<-88?-93:-83],z<-88?S:0,0);
    }
    stars(k,[168,-88],5.12,8);
  },
  'nave-dais-mid'(k) {
    gate(k,threshold(k,'p-u6-8',7.1),17.12,16.81,2.32,34);
    for(const s of sides)standard(k,[s*20,2],s*E,12.6);
    stars(k,[0,2],13.7,12);
    crack(k,[0,2],18.72,4,.56);
  },
  'banquet-nave-court'(k) {
    for(const s of sides) {
      gallery(k,[s*26,118],s*E,s>0);
      for(const z of [99,137])cauldron(k,[s*(z===99?25:16.51),z],0,1.27);
      column(k,[s*25,143],10.32,4.46,0,true);
    }
    ribbon(k,[0,118],E,61.8,7.5);
    stars(k,[0,118],14.68,12,C.cream,0,C.iron);
    crack(k,[0,118],20.75,5,.62);
  },
  'herald-exit-s'(k) {
    gate(k,exit(k,5.38),17.62,16.67);
    for(const s of sides) {
      standard(k,[17*s,209],s*E,14.38);
      cauldron(k,[9*s,196],0,1.35);
    }
    stars(k,[0,206],9.8);
  },
};

export const roads={...passages(5,'ffcofscof'),...passages(6,'sffpcopso')};
export const back={
  'the-golden-road'(k) {
    // Procession, avenue, gate and crown share the same line.
    great(k,at([102,74],axis,202),37.21,46.78,axis+E);
    for(const [x,z,a] of [[-54,-92,0],[-170,-4,E],[-46,54,0],[165,22,0],[32,107,0]]) {
      ruin(k,[x,z],a,34,28,-9,22);
    }
    for(const s of sides) {
      const p=at([102,74],axis,0,69*s);
      rock(k,p,13,-9);
      column(k,p,36,10.5,axis,false,-9);
    }
  },
  'high-water'(k) {
    great(k,[0,317],38.41,53);
    for(const s of sides) {
      for(const t of [-15,71,125,179])ruin(k,[s*(t===-15?94:64),t],s*E,34,32,-9,t===125?0:24);
      const p=[s*49,118];
      rock(k,p,13,-9);
      column(k,p,31,8.68,0,false,-9);
    }
  },
};
const procession=x=>74+(x-102)*60/92;
export const edits={
  'p-u5-6':{a:{room:'ferry-landing',x:13/52,y:(procession(7)+4)/46},
    b:{room:'golden-road-court',x:-22/64,y:(procession(80)-74)/58}},
  'p-u5-9':{a:{room:'golden-road-court',x:20/64,y:(procession(122)-74)/58},
    b:{room:'banquet-exit-se',x:-12/44,y:(procession(182)-134)/38}},
  // Side traffic enters between the statue plinths and the turnout.
  'p-u5-7':{b:{room:'golden-road-court',x:-.36,y:.1}},
  'p-u5-8':{b:{room:'golden-road-court',x:-.02,y:-.36}},
  'p-u6-6':{b:{room:'banquet-nave-court',x:-.26,y:-.31}},
  'p-u6-7':{b:{room:'banquet-nave-court',x:.26,y:-.31}},
};
export const views={
  'road-head-nw':shot(-8,-6,-102,-96,14,29,5),
  'statue-colonnade-w':shot(0,-8,178,167,16,35,6),
  'brazier-spur-n':shot(-8,3,-76,-59,18,36,5),
  'chain-vault':shot(0,6,0,12,13,21,6),
  'ferry-landing':shot(-7,-6,-121,-128,24,32,4),
  'golden-road-court':shot(-9,-6,-123,-122,15,45,5),
  'banquet-exit-se':shot(-7,-4,-126,-138,17,29,5),
  'feast-entry-n':shot(0,-8,176,-168,14,28,5),
  'west-side-steps':shot(8,3,72,63,19,36,6),
  'east-side-steps':shot(-7,3,-70,-66,19,34,5),
  'cellar-vault':shot(-6,0,-90,-78,18,19,3),
  'nave-dais-mid':shot(0,-7,180,171,16,29,5),
  'banquet-nave-court':shot(-6,-8,-126,-95,18,32,5,4,0),
  'herald-exit-s':shot(0,-7,180,169,17,28,5),
};
