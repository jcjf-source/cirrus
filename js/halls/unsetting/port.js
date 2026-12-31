import {C,E,W,S,sides,at,rod,solid,round,hoop,motion,plinth,column,spear,
  cauldron,chain,aureole,tower} from './sun.js';
import {shot,gate,threshold,exit,stars,crack,passages,rock,great,ruin} from './ways.js';

function cargo(k,p,a=0,y=0,w=2.34) {
  if(!y)solid(k,p,w,w,a);
  k.box(p,w*.89,w*.89,y,w,C.wood,a);
  for(const s of sides){
    const q=at(p,a,s*.46*w);
    k.box(q,.08*w,w,y,w,C.bronze,a);
    for(const u of sides)k.box(at(q,a,0,u*w*.46),.093*w,w*.09,y,w,C.iron,a);
    rod(k,at(q,a,0,-.36*w),at(q,a,0,.36*w),y+w*.094,y+w*.906,.091*w,C.rope,.096*w);
  }
  for(const h of [0,.87])k.box(p,w,w,y+h*w,.13*w,C.iron,a);
}
function stack(k,p,a=0) {
  for(const s of sides)cargo(k,at(p,a,1.18*s),a);
  cargo(k,p,a,2.34);
}
// The derrick turns on a fixed saddle. The suspended load swings about
// the horizontal sheave pin, leaving the crane's deck and bracing clear.
function crane(k,p,a=0,y=0,working=false) {
  const q=(x,z=0)=>at(p,a,x,z),h=v=>y+v;
  plinth(k,p,5.2,4.8,1.34,a,y,C.iron);
  for(const s of sides) {
    for(const t of sides)rod(k,q(t*1.92,s*1.62),q(0,s*.91),h(1.34),h(7.29),.49,C.wood);
    k.box(q(0,s*.91),.54,.57,h(1.34),6.41,C.iron,a);
    for(const v of [2.16,5.24,7.07])k.box(q(0,s*.91),.67,.71,h(v),.28,C.brass,a);
    rod(k,q(-3.51,s*.73),q(9.12,s*.73),h(4.89),h(12.66),.78,C.wood,.52);
    rod(k,q(-3.51,s*.73),q(-.66,s*.73),h(4.89),h(10.84),.39,C.wood);
    rod(k,q(-.66,s*.73),q(9.12,s*.73),h(10.84),h(12.66),.158,C.rope);
    rod(k,q(0,s*.73),q(-.66,s*.73),h(7.05),h(10.84),.37,C.wood);
  }
  for(const [x,v,r] of [[0,7.05,.67],[-.66,10.84,.38],[9.12,12.66,.57]]) {
    round(k,q(x),h(v),r,2.45,C.iron,a);
    round(k,q(x),h(v),.45*r,2.72,C.brass,a);
  }
  k.box(q(-3.51),1.81,2.37,h(3.78),1.45,C.iron,a);
  const eye=q(9.12);
  function load(){
    rod(k,eye,eye,h(12.66),h(7.03),.15,C.rope);
    hoop(k,eye,h(6.76),.39,.16,.22,C.brass,a,0,360,12);
    for(const s of sides)rod(k,eye,q(9.12+s*1.12),h(6.44),h(5.11),.11,C.rope);
    cargo(k,eye,a,h(2.77));
  }
  if(working)motion(k,eye,h(12.66),a,'swing',1.07,load,.14,.106);
  else load();
}

function winch(k,p,a=0) {
  plinth(k,p,4.17,3.91,.67,a,0,C.iron);
  round(k,p,2.14,1.1,3.16,C.wood,a);
  for(const s of sides) {
    const u=at(p,a,0,s*1.51);
    round(k,u,2.14,1.34,.2,C.iron,a);
    for(const j of sides)rod(k,at(u,a,j*1.41),u,.63,2.14,.34,C.bronze);
    round(k,u,2.14,.41,.56,C.brass,a);
  }
  for(let j=-4;j<=4;j++)hoop(k,at(p,a,0,j*.269),2.14,1.17,.125,.156,C.rope,a,0,360,16);
}
function tracks(k,p,a,l) {
  for(const s of sides) {
    k.box(at(p,a,0,s*1.56),l,.29,.003,.036,C.dark,a);
    k.box(at(p,a,0,s*1.56),l,.143,.039,.009,C.brass,a);
  }
  const n=Math.ceil(l/2);
  for(let i=0;i<n;i++)k.box(at(p,a,l*((i+.5)/n-.5)),.27,4,.003,.018,C.wood,a);
}
function shed(k,p,a,n,h) {
  const w=n*7.2,d=8;
  k.footing(p,w+2,d+2,18,a);
  // Closed warehouse bays under one long industrial hoist rail.
  k.box(p,w,d,0,h,C.wood,a);
  for(let i=0;i<=n;i++) {
    const q=at(p,a,7.2*i-w/2);
    k.box(q,.74,d+.47,0,h+.52,C.iron,a);
    if(i===n)continue;
    for(const s of sides) {
      const u=at(q,a,3.6,s*4.13);
      k.box(u,5.84,.43,0,h*.71,C.dark,a);
      for(const j of [-2,-1,0,1,2])k.box(at(u,a,j*1.1),1.057,.54,0,h*.68,C.bronze,a);
      for(const v of [.13,.54])k.box(at(u,a,0,.31*s),5.76,.25,v*h,.35,C.iron,a);
      k.box(u,4.82,.39,h*.75,h*.17,C.ash,a);
      rod(k,at(u,a,-2.72,.54*s),at(u,a,2.72,.54*s),h*.16,h*.54,.37,C.wood);
    }
  }
  k.box(p,w+1,d+1.21,h,.52,C.iron,a);
  k.box(p,w+1,d+1,h+.52,.29,C.stone,a);
}
function sight(k){
  const p=[158,-25];
  plinth(k,p,8.5,3,.95);
  aureole(k,p,4.72,3.78,0,52,1.23);
  for(const s of sides){
    const q=at(p,0,s*3.16);
    k.box(q,1.48,2.63,.95,.57,C.bronze);
    rod(k,q,at(q,0,-s*.32),1.52,2.61,.59,C.brass,.74);
  }
  round(k,p,1.92,.41,1.46,C.gold);
}
export const rooms={
  'port-quay-w'(k){
    shed(k,[-204,-25],0,6,10.8);
    crane(k,[-194,-12],-E,0,true);
    crane(k,[-209,14],E);
    stack(k,[-217,-14]);
    stack(k,[-192,15]);
    stars(k,[-204,0],8,8);
    tracks(k,[-204,-7],0,38);
  },
  'winch-yard'(k) {
    const p=[-110,0];
    for(const s of sides){
      const u=at(p,0,0,s*10.35);
      tracks(k,u,0,58);
      winch(k,at(u,0,s>0?21.65:-22.32));
      winch(k,at(u,0,s>0?-21.85:22.31));
      for(const x of [-134,-118])stack(k,[x,s*18.87]);
    }
    stars(k,p,8.24,8);
    shed(k,[-120,-30],0,5,14.1);
    shed(k,[-120,30],S,4,9.43);
  },
  'north-warehouse'(k) {
    shed(k,[-20,-124],0,7,8.12);
    const p=[-18,-96];
    stars(k,p,11,8);
    for(const x of [-38,-18,2])stack(k,[x,-112]);
    for(const s of sides)cauldron(k,at(p,0,18.71*s));
    crane(k,[-15,-80],E);
    tracks(k,[-18,-106],0,48);
  },
  'south-jetty'(k) {
    for(const s of sides){
      const p=[-18+s*19,112],q=[-18+s*19,91];
      for(const u of [p,q])plinth(k,u,4.67,4.67,6.78,0,0,C.iron);
      chain(k,p,q,5.73,5.73,2.41,1.67);
      stack(k,[-18+s*9,114]);
    }
    winch(k,[-19,80]);
    tracks(k,[-19,80],0,23);
    stars(k,[-18,96],12,12);
  },
  'customs-vault'(k) {
    shed(k,[-18,181],S,4,8.3);
    for(const s of sides) {
      stack(k,[-18+8*s,160.6],E);
      stack(k,[-18+8*s,167.4],E);
      cauldron(k,[-18+8*s,154]);
    }
    stars(k,[-18,166],4.6,8);
  },
  'first-fire-hub'(k) {
    for(const s of sides){
      cauldron(k,[64,s*13.2],0,1.78);
      for(const x of [58.5,69.5])column(k,[x,s*16.2],8.53,2.76);
    }
    stars(k,[64,0],10.46);
    crack(k,[64,0],11.93,3,.58,28);
  },
  'last-port-court'(k) {
    sight(k);
    for(const s of sides){
      const p=[158+s*15.3,-19.74];
      column(k,p,s<0?10.27:6.03,3.18,0,true);
      cauldron(k,[158+s*8.77,-21.42],0,1.31);
    }
    crane(k,[175,17],E);
    gate(k,threshold(k,'p-u1-9',6.27),16,17.83,2.62,21);
    stars(k,[158,0],17.12,16,C.white);
    crack(k,[158,0],24.8,6,.56,3);
  },
  'beam-split-exit'(k) {
    gate(k,exit(k,6.14),16.2,17.16);
    shed(k,[247,24],S,5,8.4);
    crane(k,[235,-12],-E);
    stack(k,[236,13]);
    for(const z of [-12,12])cauldron(k,[253,z]);
    stars(k,[248,0],8,8);
  },

  'crown-base-s'(k) {
    for(const s of sides) {
      const p=[s*17,220],q=[s*17,207];
      column(k,p,10.6,4.54);
      plinth(k,q,4.54,4.54,5.72);
      chain(k,p,q,8.38,4.71,1.41,1.51);
      cauldron(k,[s*7,201]);
    }
    stars(k,[0,210],9.72,12);
    crack(k,[0,210],18.35,4,.23,20);
  },
  'obelisk-span-w'(k) {
    const p=[-88,120];
    for(const s of sides){
      for(const z of [99,112,125,138])if(s<0||z===99)
        spear(k,[-88+s*22,z],z%2?11:8,3.52);
      cauldron(k,[-88+s*11.57,100]);
    }
    stars(k,p,12.4);
    crack(k,p,22,6);
  },
  'disc-tower-e'(k) {
    const p=[92,92];
    tower(k,[112,75],0,23,8);
    for(const z of [85,99])spear(k,[115,z],8.42,3.48);
    for(const x of [70,100])cauldron(k,[x,108]);
    stars(k,p,13.31);
    crack(k,p,18,4,.69);
  },
  'disc-vault'(k) {
    for(const s of sides) {
      const u=[162,92+s*9];
      column(k,u,9.62,3.14);
      cauldron(k,[167.3,92+s*7.4]);
    }
    plinth(k,[172,92],10,2.95,1.07,E);
    aureole(k,[172,92],5.18,4.12,E,0,1.3,true);
    stars(k,[166,92],5.72,8);
  },
  'upper-crack-w'(k) {
    for(const z of [-6,-18,-30,-42])column(k,[-98,z],z===-30?9.57:5.24,4.27,0,true,0,C.coal);
    for(const x of [-80,-56])cauldron(k,[x,-8],0,1.3);
    spear(k,[-81,-42],16.06,3.92);
    stars(k,[-76,-24],12.1,8,C.ash);
    crack(k,[-76,-24],22.4,9,.094);
  },
  'crown-buttress-e'(k) {
    gate(k,threshold(k,'p-u2-8',10),15,17.29,2.32,29);
    tower(k,[88,-33],0,16.59,5.81);
    cauldron(k,[58,-17]);
    stars(k,[72,-32],10.32);
    crack(k,[72,-32],17.41,4);
  },
  'daybreak-court'(k) {
    for(const s of sides){
      tower(k,[26*s,-138],0,20,7);
      for(const z of [-159,-149,-127])spear(k,[26*s,z],z===-159?13:8.14,3.43);
      for(const z of [-157,-118])cauldron(k,[s*19,z],0,1.35);
    }
    gate(k,threshold(k,'p-u2-9',4.7),16.2,19.65,3.56);
    stars(k,[0,-138],17.74,16,C.cream,0,C.iron);
    crack(k,[0,-138],24.94,9,.46,11);
  },
  'crown-exit-n'(k) {
    gate(k,exit(k,5.54),16,17.72);
    for(const s of sides){
      for(const z of [-205,-219,-231])spear(k,[17*s,z],z===-231?11.4:7.84,2.87);
      cauldron(k,[s*8,-212]);
    }
    stars(k,[0,-218],9.1,12);
    crack(k,[0,-218],15.32,4,.53);
  },
};
export const roads={...passages(1,'cfcpccpss'),...passages(2,'fcsoopfso')};
export const back={
  'the-last-port'(k) {
    // From the sun's centre at eye height 1.60, the two circles share
    // a sight line. Room floor = 4, small ring height = 4.72.
    great(k,[158,-224],5.6+224*(4.72-1.6)/25,41.26);
    for(const [x,z,a,y] of [[108,-48,0,4],[207,-38,S,3],[117,62,E,6],[195,49,W,1],
      [-185,48,W,0],[-159,-59,E,11],[41,-103,S,4],[89,136,W,8]]){
      rock(k,[x,z],16,y,a);
      crane(k,[x,z],a,y);
    }
    shed(k,[234,-64],W,11,20);
    shed(k,[-153,77],0,6,15.35);
    ruin(k,[51,-168],0,26);
    ruin(k,[293,18],E,41,31,-8);
  },
  'daybreak'(k) {
    great(k,[0,-314],58.23,60.89);
    for(const s of sides) {
      ruin(k,[s*67,-217],0,54,37,-13,s<0?16:38);
      ruin(k,[s*156,38],s*E,35,31,-11,s<0?28:16);
      const p=[s*71,-134];
      rock(k,p,18,-9);
      tower(k,p,0,s<0?49:43,14,-9);
      chain(k,p,[s*26,-138],11.64,17,14.82,2.1);
    }
  },
};
export const edits={
  // Match the two causeways to the open southern bays between the
  // obelisk rail and the eastern and western sun-disc terraces.
  'p-u2-7':{b:{room:'daybreak-court',x:-.19,y:.3}},
  'p-u2-8':{b:{room:'daybreak-court',x:.19,y:.3}},
};
export const views={
  'port-quay-w':shot(-8,0,-88,-60,17,28,4),
  'winch-yard':shot(-9,0,-55,-40,25,36,3),
  'north-warehouse':shot(-7,6,-24,-17,19,31,4),
  'south-jetty':shot(-5,-7,-130,-140,21,31,4),
  'customs-vault':shot(0,-6,180,166,14,19,3),
  'first-fire-hub':shot(-7,0,-90,-69,17,31,4),
  'last-port-court':shot(0,4,0,0,13,36,4.8,0,-8),
  'beam-split-exit':shot(-6,0,-86,-79,14,29,5),
  'crown-base-s':shot(0,8,17,9,14,27,4),
  'obelisk-span-w':shot(6,10,13,27,19,37,5),
  'disc-tower-e':shot(-7,7,-29,-27,18,37,6),
  'disc-vault':shot(-6,0,-90,-78,14,19,4),
  'upper-crack-w':shot(-4,8,-15,28,20,33,4),
  'crown-buttress-e':shot(7,7,33,18,18,31,6),
  'daybreak-court':shot(0,10,0,0,16,42,6.6,0,-3),
  'crown-exit-n':shot(0,7,0,11,15,29,5),
};
