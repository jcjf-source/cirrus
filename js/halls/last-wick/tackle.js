// Iron sheaves, two sizes of handcart and an open winding bench. Follow
// the cord around each block to a bracket, a peg or the edge of a reel.
import { TAU } from '../../gfx.js';
import { sides, H, oak, pine, tar, flax, iron, bronze, steel, brass } from '../waxworks/forge.js';
import { bench, bundle } from '../waxworks/carpentry.js';
import { cord, ease, hank, winding } from './cordage.js';

export function sheave(F,r,metal=iron) {
  F.rod([0,0,-r*.174],[0,0,r*.174],r*.32,metal,24);
  for(const s of sides) F.ring([0,0,s*.117*r],r*.929,r*.079,metal,0,30,6);
  F.ring([0,0,0],.891*r,.093*r,tar,0,32,6);
  for(let j=0;j<6;j++) {
    const D=F.child([0,0,0],[0,0,TAU*j/6]);
    D.box([0,r*.561,0],[.134*r,.619*r,.19*r],metal,0,r*.029);
    D.rod([0,r*.8,-.119*r],[0,r*.8,.107*r],.057*r,steel,7);
  }
  F.rod([0,0,-r*.333],[0,0,r*.333],.164*r,bronze,12);
}

export function block(F,r) {
  F.box([0,0,.491*r],[.346*r,2.713*r,.284*r],oak);
  F.beam([0,-1.193*r,.546*r],[0,0,1.294*r],.244*r,.248*r,iron);
  F.box([0,0,.734*r],[.244*r,.299*r,1.518*r],steel);
  sheave(F.child([0,0,1.614*r]),r);
}

export function benchwork(c,M,X,x,z,yaw,kind=0) {
  const F=M.child([x,c.base,z],yaw), h=1.011, w=3.146;
  c.solid(x,z,1.59,.707,yaw);
  bench(F,w,1.383,h);
  const B=F.child([0,h,0]);
  if(kind===0) {
    for(const s of sides) bundle(B.child([-.407,0,s*.271]),3,.074);
  } else {
    hank(B.child([-.631,0,.04]),.612,1,flax);
    B.box([.492,.026,-.12],[.346,.045,.696],oak,.083);
    B.rod([.472,.074,-.312],[.601,.078,.122],.04,steel,8);
  }
  for(const t of sides) {
    B.rod([1.117,.03,.188*t],[1.117,.527,.188*t],.051,oak,10);
    for(const h of [.041,.411]) B.rod([1.117,h,.188*t],[1.117,h+.047,.188*t],.155,bronze,12);
    B.rod([1.117,.081,.188*t],[1.117,.419,.188*t],.129,t===1 ? tar:flax,14);
  }
  X.candle(...B.world([.759,0,-.48]),.079,.364);
  c.mark('grit',x+.593,z+.54,2.086);
}

// A reel on an iron-wheeled bogie. The drawbar folds back against its
// frame so the entire load stays inside the wheelbase.
export function cart(c,M,x,z,yaw,n=0) {
  const A=M.child([x,c.base,z],yaw);
  c.solid(x,z,1.443,1.077,yaw);
  for(const s of sides) {
    const axle=A.child([.901*s,.483,0]);
    axle.rod([0,0,-.994],[0,0,.991],.082,iron);
    for (const t of sides) {
      sheave(axle.child([0,0,.887*t],t<0?Math.PI:0),.491,bronze);
      axle.box([0,.134,.548*t],[.271,.386,.183],steel);
    }
    A.box([0,.606,.619*s],[2.787,.234,.207],oak);
  }
  for(let j=-4;j<=4;j++) A.box([j*.309,.802,0],[.296,.165,1.463],j===2?pine:oak,0,.013);
  if(n) {
    for(const s of sides) {
      A.box([s,.96,0],[.243,.22,1.244],tar);
      A.box([s,1.329,0],[.189,.972,.21],oak);
      A.box([s,1.578,0],[.247,.128,.27],bronze);
    }
    const B=A.child([0,1.543,0]);
    B.rod([-1.186,0,0],[1.186,0,0],.154,oak,16);
    winding(B,1.534,.543,11,tar);
    for(const s of sides) {
      B.rod([s*.719,0,0],[s*.835,0,0],.651,oak,27);
      B.ring([s*.807,0,0],.644,.036,steel,H,28,5);
    }
  } else {
    for(const s of sides) for(const t of sides) A.box([s*1.275,1.261,t*.593],[.097,.798,.111],iron);
    for(const s of sides) A.box([0,1.191,s*.622],[2.628,.441,.062],pine);
    for(const t of [-1,0,1]) bundle(A.child([0,.885,t*.288]),3,.071);
    bundle(A.child([-.156,1.241,0]),2,.062);
    for(const s of sides) cord(A,[[.485*s,.774,-.712],[.485*s,1.411,-.627],[.485*s,1.49,0],
      [.485*s,1.411,.627],[.485*s,.774,.712]],.04,tar,{plain:true});
  }
  c.mark('grit',x-.887,z+.295,2.353);
  c.mark('dust',x,z,3.412);
}
