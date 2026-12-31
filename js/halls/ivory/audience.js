// Audience Court. Both returning wings converge on the same doorway
// seen behind the player in the first hall. Its leaves now fold out.
import { made } from './made/made.js';
import { C,at,lerp,pi,signs,base,brazier,arcade,line,rod,gate,roadFrame,runner,carpetBridge,
  grate } from './stone.js';
import { guard,rank,greatDoor } from './regalia.js';
import { niche,viaduct } from './avenue.js';

function returnHall(k) {
  for(const id of ['p-ret-west','p-ret-east']) {
    const b=roadFrame(k.c.lay.road(id));
    runner(k,b.pt(-27.4),b.pt());
  }
  arcade(k,line([-21,-213],[21,-213],3),{spring:10,rise:9.6,lights:true,flags:1});
  rank(k,[0,-183.16],0,4);
  for(const s of signs)brazier(k,[s*14.47,-185.26],1.51);
}

function wing(k) {
  const {x}=k.part,sign=Math.sign(x),east=sign===1;
  // One visor from the first rank carries the same chipped shield.
  for(const s of signs) {
    const q=[x+14.9*sign,-98+s*14.12];
    rank(k,q,0,3,{rows:2,nick:east&&s<0?1:-1});
  }
  if(east)gate(k,'p-east-mender',false,4.5,{spring:9,rise:7,span:15.12});
  else arcade(k,line([-126,-115],[-126,-81],2),{spring:11,rise:12.4,flags:-1,fret:true});
  runner(k,[x-19*sign,-98],[x+19*sign,-98]);
  for(const s of signs)grate(k,[x-4*sign,-98+s*12.36],0,5,5);
}

const clamps=made('clamps',function clamps(k,p,a) {
  base(k,p,a,4.81,2.31,1.1);
  for(const s of signs) {
    const q=at(p,a,1.41*s);
    k.box(q,.61,.97,1.09,5.74,C.hide,a);
    k.box(q,.96,.98,6.72,.41,C.bronze,a);
  }
  for(const t of [-.6,.6]) {
    const l=at(p,a,-1.41,t),r=at(p,a,1.41,t);
    rod(k,l,r,1.68,6.03,.75,C.brass,.17);
    for(let j=0;j<5;j++)k.box(lerp(l,r,j/4),.233,.29,1.55+j*1.0875,.24,C.gilt,a);
  }
});

function nave(k) {
  runner(k,[0,-35],[0,11]);
  for(const s of signs) {
    const x=s*24.4,pts=line([x,-22],[x,-1.86],2);
    arcade(k,pts,{spring:14,rise:11,flags:s,lights:true,fret:true});
    rank(k,[s*19.24,-8.5],0,1,{rows:2});
    rank(k,[s*32.63,-12],0,3);
    brazier(k,[s*9.18,5],1.43);
    grate(k,[s*9.18,-27.46],0);
  }
  gate(k,'p-arc-court',false,5.89,{span:28.84,spring:15,rise:12.67,flags:-1});
}

function tower(k) {
  // The west side is left completely open to the mended leaf.
  const points=line([110.69,42],[110.69,66],2);
  arcade(k,points,{spring:12,rise:7.5,lights:true,flags:1,balcony:true});
  for(const z of [48,60])clamps(k,[106.72,z],pi/2);
  rank(k,[91.23,42.77],0,3);
  grate(k,[86.3,61.16],0,6.42,4.68);
}

function doors(k) {
  const b=k.c.lay.road('p-court-beyond');
  greatDoor(k,[0,133.58],0,true,{a:[0,108],b:b.C});
  runner(k,[0,75],[0,141]);
  for(const s of signs) {
    const x=31.2*s,row=line([x,98],[x,118],2);
    arcade(k,row,{spring:13.77,rise:8.73,fret:true,lights:true,peaks:true});
    for(const z of [102.43,111.42,120.41])rank(k,[23.89*s,z],0,2,{rows:2,nick:z===102.43&&s>0?1:-1});
    brazier(k,[s*14.24,88.35],1.47);
    grate(k,[s*11.84,117],0);
  }
}

function threshold(k) {
  runner(k,[0,189],[0,217]);
  gate(k,'p-court-beyond',true,7.74,{span:26.94,spring:11,rise:10.9,flags:-1,lights:true});
  for(const s of signs) {
    const p=[s*15.4,214];
    base(k,p,0,5.62,5.54,1.67);
    guard(k,p,0,1.67,1.25);
    brazier(k,[s*9.28,214],1.17);
  }
}

export const rooms={
  'return-confluence':returnHall,'west-visor-wing':wing,'east-visor-wing':wing,
  'bronze-mender-vault':k=>niche(k,[168,-98],pi/2,{trophy:clamps}),
  'long-arcade':nave,'east-tower-gallery':tower,'great-door-court':doors,'threshold-beyond':threshold,
};
export const roads={
  'p-ret-west':carpetBridge,'p-ret-east':carpetBridge,
  'p-west-arc':(k,b)=>viaduct(k,b,{flags:true,n:2,setback:7}),
  'p-east-arc':(k,b)=>viaduct(k,b,{flags:true,n:2,setback:7}),
  'p-w-e-wing':(k,b)=>viaduct(k,b,{red:false,n:5,guards:true}),
  'p-arc-court':carpetBridge,'p-court-beyond':carpetBridge,
};
export const edits={
  'z-gdoor-w':{x:-12.5,y:133.58,w:10.98,h:8.16},
  'z-gdoor-e':{x:12.5,y:133.58,w:10.98,h:8.16},
};
export const views={
  'return-confluence':[[0,-8,173,9,8],[161,20,[0,4,-196],48,52]],
  'west-visor-wing':[[7,-4,82,9,10],[56,16,[-105,8,-98],41,53]],
  'east-visor-wing':[[-8,1,-91,9,10],[-54,13,[105,7,-98],43,51]],
  'bronze-mender-vault':[[-6,0,-90,8,6],[-69,17,[169,7,-98],17.4,55]],
  'long-arcade':[[0,-8,180,9,11],[176,14,[0,10,-11],47,55]],
  'east-tower-gallery':[[3,-5,124,8,9],[46,18,[93,8,55],34,54]],
  'great-door-court':[[0,-10,180,9,10],[167,15,[0,16,119],56,54]],
  'threshold-beyond':[[2,8,0,8,10],[-22,14,[0,13,203],39,55]],
};
