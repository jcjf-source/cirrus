// Sorrel. The only empty socket in the gallery is the source of the
// fifth ribbon. The door under the throne continues to the witnesses.
import { made } from './made/made.js';
import { C,at,angle,len,loc,lerp,pi,rad,polar,signs,post,base,brazier,lancet,arcade,line,
  gate,roadFrame,runner,carpetBridge,grate,rod,hoop,solid } from './stone.js';
import { rank,clasp,throne,greatDoor } from './regalia.js';
import { niche,viaduct } from './avenue.js';
import { seal,curb,spoke } from './standards.js';

function vestibule(k) {
  greatDoor(k,[174.36,168],pi/2,true,{a:[140,168],b:[184,168]});
  runner(k,[176.94,168],[140,168]);
  for(const z of [156,180]){
    rank(k,[149,z],z<168?0:pi,3);
    grate(k,[160,z],pi/2);
  }
}

function oath(k) {
  const row=line([17,180],[68,180],3);
  arcade(k,row,{spring:13,rise:10,flags:-1,lights:true});
  rank(k,[33.5,145.3],0,5);
  rank(k,[71.26,150.26],pi/2,3);
  runner(k,[79,168],[12.34,168]);
  for(const x of [25,42,59])grate(k,[x,174.71],0,5.3,3.4);
}

const fastenings=made('fastenings',function fastenings(k,p,a,w=4.64) {
  const pt=loc(p,a);
  base(k,p,a,w,2.19,1.52);
  for(const u of signs) {
    const q=pt(u*(w/2-.37));
    k.box(q,.38,.61,1.51,4.78,C.hide,a);
    k.box(pt(0,u*.33),w,.21,5.9,.33,C.bronze,a);
  }
  k.box(p,w,.64,5.91,.28,C.hide,a);
  for(const u of [-1,0,1]){
    const q=pt(u*w*.29);
    rod(k,q,q,4.13,6.06,.106,C.iron);
    hoop(k,q,3.75,.61,.188,.36,C.gold,a,-111,171,12);
    k.box(q,.21,.3,3.41,.75,C.bronze,a);
  }
});

function broken(k) {
  for(const x of [-111.31,-104.75,-73.14])fastenings(k,[x,75],0,6.31);
  for(const x of [-108.82,-98.94,-89.06])fastenings(k,[x,108.69],pi,9.16);
  gate(k,'p-clasp-crypt',false,5.67,{spring:10,rise:7,span:13.42,flags:1});
  rank(k,[-69.11,95.84],pi/2,3);
  for(const z of [84,100])grate(k,[-110,z],pi/2);
}

function crypt(k) {
  niche(k,[-160,92],-pi/2,{trophy:(k,p,a)=>fastenings(k,p,a)});
  for(const s of signs){
    const v=[-160,92+s*6.11];
    base(k,v,0,4.54,4.45,.91);clasp(k,v,-pi/2,.91,1.15);
  }
}

function transept(k) {
  runner(k,[38,42],[97,42]);
  rank(k,[95.7,42],pi/2,4);
  const row=line([53,59.31],[82.8,59.31],2);
  arcade(k,row,{spring:10,rise:8.73,w:2.91,fret:true});
  // A low parapet at the overlook, open at both stairs.
  for(const x of [57,71])grate(k,[x,29.84],0,5.6,4.1);
  brazier(k,[41.53,33.76],1.1);
  brazier(k,[86.66,30.64],1.1);
}

function balcony(k) {
  const b=roadFrame(k.c.lay.road('p-ebalc-seal'));
  runner(k,b.pt(-25),b.pt());
  const row=line([111.66,-66],[111.66,-39],2);
  arcade(k,row,{spring:12,rise:11,flags:1,fret:true});
  rank(k,[104,-58],pi/2,3);
  grate(k,[79,-47],0,5.91,5.21);
}

// A raised tribune carries the seat. Its low rear passage avoids both
// the fighting circle and the arcs of the two flanking galleries.
const tribune=made('tribune',function tribune(k) {
  const p=[-12,-166.6],pt=loc(p,0),w=17.46,b=k.c.lay.road('p-seal-wit');
  for(const z of [-2.41,2.41]){
    const l=pt(-w/2,z),r=pt(w/2,z);
    post(k,l,0,4.92,2.64);post(k,r,0,4.92,2.64);
    lancet(k,l,r,4.92,3.31,.73,2.34,8.96,C.slate);
    k.fit?.openings.push({what:'Witness passage '+z,a:[-12,-138],b:b.C,left:l,right:r});
  }
  for(const u of signs){
    const q=pt(u*w/2);
    k.box(q,2.36,4.88,0,8.95,C.depth);
    solid(k,q,2.36,4.88);
  }
  k.box(p,20.36,7.67,8.86,.91,C.slate);
  k.box(p,20.41,7.72,9.63,.21,C.gold);
  throne(k,p,0,1,9.84);
  const l=pt(-8.73,-2.42),r=pt(8.73,-2.42);
  arcade(k,[l,r],{y:9.84,w:2.52,spring:10.71,rise:8.31});
  k.box(pt(0,-2.89),w,1.37,9.84,10.73,C.depth);
  k.section(pt(0,-2.89),0,[[-8.73,20.5],[0,28.64],[8.73,20.5]],1.37,C.depth);
});

function sorrel(k) {
  const p=[-12,-138],r=11.84;
  tribune(k);
  for(const id of ['p-clasp-seal','p-tran-seal','p-ebalc-seal','p-seal-wit'])spoke(k,p,id,r);
  for(const u of signs) {
    const a=rad(u*42.75),q=polar(p,29.45,u*42.75);
    const empty=u===-1?2:-1;
    rank(k,q,a,4,{s:1.01,h:1.01,pitch:3.96,depth:5.63,empty});
    const wall=at(q,a,0,-3.91);
    base(k,wall,a,16.35,2.22,7.74,0,C.depth);
    for(const s of signs){
      const v=at(wall,a,s*7.23);
      k.box(v,1.34,2.24,7.63,1.24,C.slate,a);
    }
    if(empty>=0) {
      const socket=at(q,a,1.98);
      runner(k,socket,lerp(p,socket,(r-.17)/len(p,socket)));
    }
  }
  seal(k,p,r,12,C.stone);
  curb(k,[-17.61,-106.07],0,13.42);
}

function witness(k) {
  const b=roadFrame(k.c.lay.road('p-seal-wit'));
  runner(k,b.pt(b.L),[-12,-244]);
  for(const u of signs) {
    const x=-12+18.66*u;
    arcade(k,[[x,-244],[x,-224]],{spring:10,rise:12,fret:true,flags:u});
    rank(k,[-12+12.41*u,-235],0,2);
  }
}

export const rooms={
  'opened-vestibule':vestibule,'oath-nave':oath,'broken-clasp-hall':broken,'clasp-crypt':crypt,
  'silent-transept':transept,'east-seal-balcony':balcony,'sorrel-seal-court':sorrel,
  'witness-vestibule':witness,
};
export const roads={
  'p-op-oath':carpetBridge,
  'p-clasp-tran':(k,b)=>viaduct(k,b,{n:3,flags:false,setback:9.81}),
  'p-tran-ebalc':carpetBridge,'p-clasp-seal':carpetBridge,'p-tran-seal':carpetBridge,
  'p-ebalc-seal':carpetBridge,'p-seal-wit':carpetBridge,
};
export const edits={
  'p-op-oath':{a:{room:'opened-vestibule',x:-.45,y:0},b:{room:'oath-nave',x:.45,y:6/44}},
  'z-vacant-rank-w':{x:-31.99,y:-159.63,angle:-42.75,w:15.84,h:5.63},
  'z-vacant-rank-e':{x:7.99,y:-159.63,angle:42.75,w:15.84,h:5.63},
};
export const views={
  'opened-vestibule':[[8,0,89,9,7],[84,16,[158,4,168],31,54]],
  'oath-nave':[[12,6,76,9,9],[37,16,[41,8,162],49,52]],
  'broken-clasp-hall':[[7,3,86,8,11],[57,17,[-94,12,91],43,53]],
  'clasp-crypt':[[6,0,90,8,6],[82,14,[-162,11,92],18,55]],
  'silent-transept':[[1,9,25,10,9],[-35,18,[65,12,40],43,51]],
  'east-seal-balcony':[[1,8,52,9,9],[49,16,[92,16,-54],34,54]],
  'sorrel-seal-court':[[4,12,0,9,11],[27,23,[-12,19,-144],66,50]],
  'witness-vestibule':[[0,9,2,9,9],[26,16,[-12,17,-235],35,53]],
};
