// Regimental Chapel. All the fixed silks are old and faded. The three
// striking colours at seven metres belong to the encounter.
import { made } from './made/made.js';
import { C,at,angle,len,lerp,pi,rad,polar,signs,base,brazier,banner,arcade,line,rod,gate,
  roadFrame,runner,carpetBridge,grate,solid } from './stone.js';
import { rank,throne,canopy } from './regalia.js';
import { niche,viaduct } from './avenue.js';
import { locker } from './parade.js';

// Paired crossed lances, with collars where the shafts are lashed. Their
// sockets and the pedestal all turn on the same radial plane.
export const standards=made('standards',function standards(k,p,a,s=1) {
  const pt=(u,v=0)=>at(p,a,u*s,v*s);
  base(k,p,a,9.72*s,4.77*s,1.42*s);
  for(const x of signs){
    const socket=pt(-x*2.72,x*.17),head=pt(x*3.64,x*.17);
    k.drum(socket,.76*s,1.37*s,.76*s,C.bronze,8,.41*s,a);
    rod(k,socket,head,1.62*s,13.61*s,.26*s,C.hide);
    const f=t=>lerp(socket,head,t);
    for(const t of [.22,.44,.86,.93]){
      const y=(1.62+t*11.99)*s;
      rod(k,f(t-.01),f(t+.01),y-.12*s,y+.12*s,.43*s,C.gold);
    }
    const mast=f(.861),q=at(mast,a,x*s);
    const top=(1.62+.861*11.99)*s;
    k.box(q,2.84*s,.184*s,top,.19*s,C.brass,a);
    banner(k,q,a,top,6.28*s,2.26*s,C.cloth);
    k.drum(head,.357*s,13.43*s,.68*s,C.gold,5,.02*s,a);
    k.box(pt(x*3.47,1.96),1.67*s,.17*s,.47*s,.69*s,C.bronze,a);
  }
  k.drum(pt(0),.51*s,6.52*s,.57*s,C.gilt,8);
});

export const curb=made('curb',function curb(k,p,a,w=22,d=1.35) {
  k.box(p,w,d,0,.36,C.stone,a);
  k.box(p,w,d,.36,.19,C.ash,a);
  k.box(p,w,d*.7,.34,.049,C.gold,a);
  solid(k,p,w,d,a);
});

// A pale disc of large coping stones around the quiet fighting floor.
export const seal=made('seal',function seal(k,p,r,points,tone=C.ash) {
  k.drum(p,r,.023,.009,tone,64);
  for(const [R,t,c] of [[r,.78,C.slate],[r-.78,.16,C.gold],[r-1,.28,C.grey],
      [.61*r,.71,C.stone],[.61*r-.71,.12,C.bronze],[.26*r,.28,C.chalk]])
    k.ring(p,R,t,.032,.006,c,0,360,64);
  for(let j=0;j<points;j++){
    const a=j*360/points,d=180/points;
    const l=polar(p,r*.28,a-d),u=polar(p,r*.54,a),v=polar(p,r*.28,a+d);
    k.slab([l,u,v],.032,.006,j%2?C.stone:C.chalk);
    k.bar(polar(p,r*.615,a),polar(p,r-1.28,a),.112,.032,.006,C.grey);
  }
});

// Reach from the landing rim to the outer ring, even on an oblique arm.
export const spoke=made('spoke',function spoke(k,p,id,r,width=6) {
  const b=k.c.lay.road(id),frame=roadFrame(b);
  const end=frame.pt(k.c.lay.P[b.a]===k.part?0:frame.L);
  runner(k,end,lerp(p,end,(r-.21)/len(p,end)),width);
});

function porch(k) {
  const q=roadFrame(k.c.lay.road('p-pen-arm'));
  runner(k,[-192,134],q.pt());
  for(const z of [121,147]){
    arcade(k,line([-193,z],[-160,z],2),{spring:12,rise:9,flags:z===121?1:-1,lights:true});
    grate(k,[-176,z===121?128:140],0,5,3);
  }
}

function flagHall(k) {
  const from=roadFrame(k.c.lay.road('p-pen-arm')),to=roadFrame(k.c.lay.road('p-arm-col'));
  runner(k,from.pt(from.L),to.pt());
  for(const x of [-104,-69])standards(k,[x,111.7],0,.88);
  for(const x of [-104,-83,-62])rank(k,[x,144.42],pi,3);
  gate(k,'p-arm-wcap',false,5.17,{span:13.92,spring:11,rise:10,w:2.8,flags:1});
}

function escort(k) {
  const p=[42,118];
  const south=roadFrame(k.c.lay.road('p-col-vault'));
  const north=roadFrame(k.c.lay.road('p-col-court'));
  const west=roadFrame(k.c.lay.road('p-arm-col'));
  runner(k,west.pt(west.L),[68,118]);
  runner(k,north.pt(),south.pt(),5.8,.037);
  for(const s of signs) {
    locker(k,[42+s*9.17,135.81],pi,6.75,5.14);
    rank(k,[42+s*17.71,105.16],0,3);
  }
  gate(k,'p-col-vault',false,4.19,{spring:9,rise:8,span:11.49,w:1.87});
  brazier(k,[19.36,129.87],1.21);
}

const folded=made('folded',function folded(k,p,a,i) {
  base(k,p,a,4.96,2.56,.85);
  for(const s of signs){
    const foot=at(p,a,-s*1.41,s*.16),head=at(p,a,s*1.41,s*.16);
    rod(k,foot,head,.81,6.79,.21,C.bronze);
    if(i%2===+(s>0))rod(k,lerp(foot,head,.43),lerp(foot,head,.917),3.38,6.31,.73,C.velvet);
  }
});

function west(k) {
  const {pt}=roadFrame(k.c.lay.road('p-wcap-court'));
  runner(k,pt(-37),pt());
  gate(k,'p-wcap-court',false,6.75,{span:21,spring:13,rise:10,flags:1,lights:true});
  standards(k,[-116,-28],-pi/2,.97);
  for(const z of [-41.57,-14.43])grate(k,[-106,z],0,5.41,5.12);
}

function court(k) {
  const p=[24,-46],d=21.83;
  for(const id of ['p-wcap-court','p-col-court','p-court-loggia'])spoke(k,p,id,d);
  runner(k,[24,-67.62],[24,-72.96]);
  seal(k,p,d,8,0xd2d0c5);
  throne(k,[24,-74.53],0,.73);
  canopy(k,[24,-77.24],0,14.17,{spring:8.5,rise:7.6,w:2.5,flags:false});
  for(const s of signs) {
    const q=polar(p,29.83,s*29.5);
    standards(k,q,rad(s*29.5));
    for(const deg of (s<0?[58,132]:[94,132])) {
      const v=polar(p,28.77,deg*s);
      rank(k,v,rad(deg*s),3,{s:.91});
    }
    // Leave the whole 13 m bridge mouth free as it cuts the ring.
    const b=roadFrame(k.c.lay.road('p-col-court'));
    const edge=b.pt(b.L+2.36)[0]+s*7.02,cap=24+s*14.84;
    curb(k,[(edge+cap)/2,-14.36],0,Math.abs(cap-edge),1.37);
    brazier(k,polar(p,24.94,s*16.8),1.03);
  }
}

function loggia(k) {
  const b=roadFrame(k.c.lay.road('p-court-loggia'));
  runner(k,b.pt(b.L),b.pt(b.L+33.17));
  gate(k,'p-court-loggia',true,17.91,{span:18,spring:10,rise:8,flags:1});
  rank(k,[132,-137.49],0,4);
  standards(k,[149.21,-122],pi/2,.82);
}

export const rooms={
  'banner-porch':porch,'west-flag-hall':flagHall,'colour-guard-court':escort,
  'standard-vault':k=>niche(k,[42,182],pi,{trophy:folded}),
  'west-carpet-bridgehead':west,'standard-court':court,'throne-loggia':loggia,
};
export const roads={
  'p-pen-arm':(k,b)=>viaduct(k,b,{flags:true}),
  'p-arm-col':carpetBridge,'p-wcap-court':(k,b)=>viaduct(k,b,{n:2}),
  'p-col-court':(k,b)=>viaduct(k,b,{n:3,flags:true}),'p-court-loggia':carpetBridge,
};
export const edits={
  // A single broadcloth axis runs the length of the banner hall.
  'p-pen-arm':{b:{room:'west-flag-hall',x:-.45,y:6/44}},
  'p-arm-col':{a:{room:'west-flag-hall',x:.45,y:0},b:{room:'colour-guard-court',x:-.41,y:0}},
  // Carry the two main bridge centrelines through the seal. The
  // continuation across the northeastern steps points to the exit.
  'p-wcap-court':{a:{room:'west-carpet-bridgehead',x:0,y:0},b:{room:'standard-court',x:0,y:0}},
  'p-col-court':{a:{room:'colour-guard-court',x:0,y:0},b:{room:'standard-court',x:0,y:0}},
  'p-court-loggia':{a:{room:'standard-court',x:0,y:0},b:{room:'throne-loggia',x:8/46,y:-4/36}},
  'z-std-fan-nw':{x:9.31,y:-71.96,angle:-29.5,w:9.72,h:4.77},
  'z-std-fan-ne':{x:38.69,y:-71.96,angle:29.5,w:9.72,h:4.77},
};
export const views={
  'banner-porch':[[-8,0,-90,10,8],[-71,11,[-176,6,134],34,56]],
  'west-flag-hall':[[-11,2,-77,9,10],[-21,17,[-84,4,125],46,52]],
  'colour-guard-court':[[-9,2,-24,9,10],[25,16,[43,8,119],44,54]],
  'standard-vault':[[0,-6,177,8,6],[151,13,[42,7,185],18,54]],
  'west-carpet-bridgehead':[[1,9,-83,9,9],[104,18,[-96,8,-28],44,51]],
  'standard-court':[[-8,10,-23,10,13],[-26,26,[24,8,-47],64,50]],
  'throne-loggia':[[-7,4,-55,10,9],[-32,15,[134,12,-124],37,51]],
};
