// The judicial wing. Twelve seats in deliberation, a single crimson
// judgement seat facing the eight-by-eight verdict board.
import { made } from './made/made.js';
import { C,at,pi,rad,polar,signs,post,spike,base,brazier,arcade,line,hoop,gate,roadFrame,
  runner,carpetBridge,grate,solid } from './stone.js';
import { niche,viaduct } from './avenue.js';
import { curb,spoke } from './standards.js';

const chair=made('chair',function chair(k,p,a,s=1,y=0,red=false,stool=false) {
  const pt=(x,z)=>at(p,a,x*s,z*s);
  const slab=(x,z,b,w,d,h,c)=>k.box(pt(x,z),w*s,d*s,y+b*s,h*s,c,a);
  if(!y)solid(k,p,3.56*s,3.47*s,a);
  slab(0,0,0,3.56,3.47,.44,C.slate);
  slab(0,0,.42,3.14,3.21,.85,C.stone);
  slab(0,0,1.21,3.34,3.26,.36,red?C.red:C.ash);
  if(stool)return;
  for(const u of signs) {
    slab(1.42*u,0,1.37,.39,2.85,.84,C.grey);
    slab(1.42*u,0,2.21,.58,2.98,.18,red?C.gold:C.ash);
    slab(1.37*u,-1.13,1.42,.38,.44,2.77,C.stone);
    k.drum(pt(1.37*u,-1.13),.31*s,y+4.16*s,.63*s,C.bronze,6,.03*s,a);
  }
  slab(0,-1.13,1.48,2.74,.41,2.44,C.slate);
  slab(0,-.85,1.57,2.39,.21,2.31,red?C.velvet:C.ash);
  const tone=red?C.gold:C.chalk;
  k.section(pt(0,-1.11),a,[[-1.42,3.83],[0,4.65],[1.42,3.83]].map(([x,b])=>[s*x,y+s*b]),.52*s,tone);
  hoop(k,pt(0,-.71),y+3.42*s,.39*s,.091*s,.21*s,tone,a,0,360,12);
});

const bench=made('warrant bench',function bench(k,p,deg,w,n,y=1.03) {
  const a=rad(deg);
  base(k,p,a,w,5.39,y);
  for(let i=0;i<n;i++)chair(k,at(p,a,w*((i+.5)/n-.5),-.42),a,.89,y);
});

function landing(k) {
  const b=roadFrame(k.c.lay.road('p-bail-dock'));
  runner(k,b.pt(-29),b.pt());
  for(const s of signs) {
    const x=-184+s*16.63;
    for(const z of [111.51,119.15,126.79,134.43])chair(k,[x,z],s*pi/2,1,0,false,true);
  }
  gate(k,'p-bail-dock',false,8.82,{span:14.71,spring:10,rise:9,w:2.43});
}

// A wax seal and an uneven stack of folded sheets in each stone drawer.
const sentences=made('sentences',function sentences(k,p,a,n=2) {
  const w=n*2.92;
  base(k,p,a,w,3.61,1.19);
  for(let i=0;i<n;i++){
    const u=(i-(n-1)*.5)*2.91;
    const high=4+(i%3);
    for(let j=0;j<high;j++) {
      const v=at(p,a,u,.094*(j%3));
      k.box(v,2.62,2.28,1.18+j*.28,.28,j%2?C.bone:C.ash,a);
      k.box(v,.29,2.37,1.18+j*.28,.29,C.velvet,a);
    }
    k.drum(at(p,a,u,.69),.32,1.17+high*.28,.131,C.red,8);
  }
});

function gallery(k) {
  arcade(k,line([-161.32,.53],[-161.32,34.74],3),{spring:12,rise:9,lights:true});
  for(const z of [7,18,29])sentences(k,[-156.31,z],-pi/2,3);
  sentences(k,[-138,.46],0,4);
  sentences(k,[-130,34.72],pi,5);
  for(const z of [7.11,27.33])brazier(k,[-119.17,z],1.18);
}

function deliberation(k) {
  // Four pairs flank the postern. Two more pairs face each other
  // across the chamber.
  for(const s of signs){
    for(let i=0;i<4;i++)chair(k,[-68+s*(11+5.06*i),-113.14],0);
    for(const z of [-103.63,-98.36])chair(k,[-68+28.53*s,z],s*pi/2);
  }
  gate(k,'p-delib-vault',false,4.84,{span:13.66,spring:10,rise:8,fret:true});
  grate(k,[-68,-82.19],0,9.62,3.31);
}

const press=made('press',function press(k,p,a,i) {
  if(i===1||i===4)return sentences(k,p,a,2);
  base(k,p,a,4.63,2.62,1.27);
  for(const s of signs) {
    const q=at(p,a,1.85*s);
    k.box(q,.29,.65,1.17,3.71,C.iron,a);
  }
  k.box(p,4.13,1.04,4.81,.38,C.oak,a);
  k.drum(p,.23,2.13,3.92,C.bronze,8);
  k.drum(p,.87,1.86,.36,C.brass,10);
  k.drum(p,1.03,1.26,.21,C.red,10);
  k.box(p,3.18,.32,5.53,.19,C.hide,a);
});

function overlook(k) {
  const row=line([-24.79,31.71],[.79,31.71],2);
  arcade(k,row,{spring:10,rise:7.72,flags:-1,lights:true});
  for(const q of [[-13.71,4.73],[-6.81,4.73],[.09,4.73]])chair(k,q,0,1.17);
  runner(k,[-38,18],[14,20.32]);
}

function summons(k) {
  for(const x of [46,59,72,85])sentences(k,[x,-89.9],0,3);
  arcade(k,line([43,-63.21],[62,-63.21],2),{spring:12,rise:8.16,flags:-1});
  const b=roadFrame(k.c.lay.road('p-sum-verd'));
  runner(k,b.pt(-27),b.pt());
}

// The board has a true two-metre pitch. The active square is a combat
// choice and never appears as a permanent tile in this study.
const board=made('board',function board(k,p) {
  for(const [r,c] of [[16.42,C.iron],[15.77,C.bronze],[15.53,C.slate],[13.81,C.stone]])
    k.ring(p,r,r===13.81?1.17:.56,.03,.006,c,0,360,64);
  k.drum(p,12.38,.028,.006,C.grey,64);
  k.box(p,16.64,16.64,.034,.004,C.gold);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
    const q=at(p,0,(i-3.5)*2,(j-3.5)*2);
    k.box(q,1.987,1.987,.038,.009,(i+j)%2?C.chalk:C.ink);
  }
});

function verdict(k) {
  const p=[132,34];
  for(const id of ['p-app-verd','p-sum-verd','p-verd-acq'])spoke(k,p,id,16.66);
  board(k,p);
  // The red chair is the only cloth seat on the terrace.
  const q=[132,6.31];
  base(k,q,0,16,6,1.18);
  base(k,q,0,7.17,5.92,.89,1.18);
  chair(k,q,0,1.45,2.07,true);
  for(const s of signs){
    chair(k,[132+s*5.76,6.27],0,.95,1.18);
    const u=[132+s*3.46,4.36];
    post(k,u,0,6.41,1.3,1.18);
    spike(k,u,7.58,2.57,1.21);
  }
  for(const [d,n] of [[-61,3],[-110,3],[-141,3],[36,3],[66,4],[98,3]])
    bench(k,polar(p,27,d),d,n*3.84,n);
  curb(k,[132,64.27],0,19.23,1.35);
}

function prow(k) {
  const b=roadFrame(k.c.lay.road('p-verd-acq'));
  runner(k,b.pt(b.L),[210,134]);
  const row=line([218.65,116.8],[218.65,139.2],2);
  arcade(k,row,{spring:10,rise:8,flags:1,lights:true});
  bench(k,[192,140],180,14.93,3);
  brazier(k,[205,117.85],1.33);
}

export const rooms={
  'bailiff-landing':landing,'docket-gallery':gallery,'deliberation-hall':deliberation,
  'seal-press-vault':k=>niche(k,[-68,-162],0,{trophy:press}),
  'bench-overlook':overlook,'summons-walk':summons,'verdict-terrace':verdict,'acquittal-prow':prow,
};
export const roads={
  'p-bail-dock':carpetBridge,'p-dock-delib':(k,b)=>viaduct(k,b,{n:3,red:false,setback:10.6}),
  'p-dock-app':(k,b)=>viaduct(k,b,{n:2,flags:false}),'p-delib-sum':(k,b)=>viaduct(k,b,{n:3,flags:false}),
  'p-app-verd':carpetBridge,'p-sum-verd':carpetBridge,'p-verd-acq':carpetBridge,
};
export const edits={
  // The ceremonial stair continues straight onto the board.
  'p-sum-verd':{a:{room:'summons-walk',x:-4/58,y:0},b:{room:'verdict-terrace',x:0,y:0}},
  'p-verd-acq':{a:{room:'verdict-terrace',x:0,y:0},b:{room:'acquittal-prow',x:8/44,y:6/34}},
  'z-jury-bench':{y:6.31},
};
export const views={
  'bailiff-landing':[[-8,4,-21,9,9],[-17,18,[-184,4,121],38,53]],
  'docket-gallery':[[8,3,98,10,10],[68,17,[-141,8,18],44,54]],
  'deliberation-hall':[[0,8,1,9,10],[-18,13,[-68,8,-101],43,55]],
  'seal-press-vault':[[0,6,0,10,6],[-11,13,[-68,7,-163],18,54]],
  'bench-overlook':[[-9,2,-95,10,10],[-71,17,[-11,8,18],41,55]],
  'summons-walk':[[-7,-2,-129,8,9],[-71,16,[69,8,-76],38,53]],
  'verdict-terrace':[[-5,5,0,9,11],[25,29,[132,10.37,32],59,51]],
  'acquittal-prow':[[-8,-5,-128,8,10],[-123,16,[203,12,128],36,55]],
};
