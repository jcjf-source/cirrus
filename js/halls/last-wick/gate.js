// The return to the Unlit Nave. Explore shows the lit side of the gate.
// The cable glows inside the slot in the metal, never above the walking line.
import { arch, jambs, rise } from '../gothic.js';
import { forge, sides, iron, bronze, brass, steel, copper } from '../waxworks/forge.js';
import { flow } from '../waxworks/molten.js';
import { groove } from './inlay.js';
import { prayers, standard } from './lights.js';
import { model } from './model.js';

const { sin,cos,atan2,PI,hypot }=Math;
const flat=([x,,z])=>[x,z];
function line(c,M,a,b,y,d) {
  const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
  const yaw=atan2(b[0]-a[0],b[1]-a[1]), L=hypot(b[0]-a[0],b[1]-a[1]);
  groove(M,a,b,y,d);
  flow(c,[x,y+.078,z],d*.532,L+.03,yaw,-.766);
}

function fillet(F,o) {
  // Both bronze beads follow precisely the two centres of the arch.
  for(const t of sides) for(const k of [0,1]) {
    const r=o.w*o.q+o.t*(k?2.801:.047), d=o.w*(o.q-.5);
    const v=k?.94:.479, n=18;
    let prev=[t*(r-d),o.spring,v];
    F.rod([t*(r-d),.448,v],prev,.046,bronze,10);
    for(let i=1;i<=n;i++) {
      const a=Math.acos(d/r)*i/n;
      const p=[t*(r*cos(a)-d),o.spring+r*sin(a),v];
      F.rod(prev,p,.044,k?bronze:brass,10);
      prev=p;
    }
  }
}

function door(c,p,S,X,M,at,yaw) {
  const F=M.child(at,yaw), y=p.y;
  const span=u=>flat(F.world([u,0,0]));
  const edge=c.edge(span(-3.6),span(3.6),[sin(yaw),cos(yaw)]);
  const o={y,w:3.892,q:.81,t:.351,spring:4.172,orders:3,deep:2.023,piece:.493,back:.232,tone:.735};
  jambs(S,edge,o);
  arch(S,edge,o);
  fillet(F,o);
  const Y=o.spring+rise(o.w,o.q);
  F.box([0,Y+.562,1.083],[.731,.761,.213],bronze,[0,0,PI*.25],.061);
  F.ring([0,Y+.563,1.197],.257,.042,brass,0,20);
  F.rod([0,Y+.357,1.226],[0,Y+.809,1.226],.04,brass,9);
  for(const s of sides) {
    const x=s*(o.w/2+o.t*1.5);
    const [a,,b]=F.world([x,0,0]);
    c.solid(a,b,.658,1.067,yaw);
    S.block(a,y+.143,b,1.261,.286,2.234,yaw,.542);
    S.block(a,y+.338,b,1.117,.178,2.092,yaw,.684);
    // Bronze pins secure both leaves of the open screen to the jambs.
    for(const v of [.963,3.682]) {
      F.rod([x,v,-1.185],[x,v,.875],.068,bronze,8);
      F.rod([x,v-.208,-1.029],[x,v+.208,-1.029],.082,steel);
    }
    const A=F.child([x,0,.873]);
    for(let i=0;i<4;i++) {
      const h=.814+i*.982;
      A.box([s*.293,h,0],[.071,.547,.066],bronze,[0,0,0]);
      A.box([s*.295,h,.017],[.101,.101,.088],brass,[0,0,.7854]);
    }
    // The springing carries a small lamp on a projecting corbel.
    const [u,h,v]=F.world([x,o.spring-.693,1.255]);
    S.block(u,h,v,.645,.362,.843,yaw,.65);
    F.rod([x,o.spring-.549,1.252],[x,o.spring-.375,1.252],.239,bronze,12,.314);
    for(const i of [-1,0,1]) X.candle(...F.world([x+i*.147,o.spring-.375,1.252]),.071,c.R(.184,.412));
    c.halo(u,h-y+.642,v,2.39);
  }
}

export function threshold(c,p,S,X,M) {
  const q=c.lay.items.get('exit-wick-channel'), e=c.lay.items.get('exit');
  const yaw=-q.angle*PI/180;
  const F=M.child([q.x,p.y,q.y],yaw), E=M.child([e.x,p.y,e.y],yaw);
  const b=c.lay.road('court-to-exit');
  const start=[b.A[0]+b.d[0]*b.s0,b.A[1]+b.d[1]*b.s0];
  const end=[b.A[0]+b.d[0]*b.s1,b.A[1]+b.d[1]*b.s1];
  const a=flat(F.world([0,0,q.h/2])), v=flat(F.world([0,0,-q.h/2]));
  line(c,M,start,end,p.y,.346);
  // Where the wick is struck, a bronze clamp pins its end below the
  // tread. The cap and the flanking rivets sit flush with the stone.
  const cap=M.child([start[0],p.y,start[1]],atan2(b.d[0],b.d[1]));
  cap.rod([0,.017,0],[0,.061,0],.598,iron,28);
  cap.ring([0,.069,0],.537,.046,bronze);
  cap.box([0,.078,-.109],[.728,.099,.288],bronze);
  for(const s of sides) {
    cap.box([s*.251,.063,.13],[.129,.078,.49],steel);
    cap.rod([s*.277,.114,-.116],[s*.277,.147,-.116],.061,brass,8);
  }
  line(c,M,end,a,p.y,.378);
  line(c,M,a,v,p.y,.597);
  // The two seams step out into the wide floor seal, with riveted
  // bronze combs either side of the live channel.
  for(const t of sides) {
    F.box([t*.753,.026,0],[.184,.079,q.h],bronze);
    for(let j=-7;j<=7;j++) {
      const D=F.child([t*.574,0,j]);
      D.box([0,.034,0],[.488,.049,.074],steel,t*.56);
      D.rod([t*.164,.021,-.113],[t*.164,.08,-.113],.049,copper,7);
    }
    const [x,,z]=E.world([t*3.406,0,2.128]);
    prayers(c,X,x,z,yaw,8,2.566);
    const [u,,w]=E.world([t*5.411,0,3.696]);
    standard(c,S,X,M,u,w,1.173,yaw);
  }
  model(c,'fuse-gate',yaw,(G,B,A)=>door(c,p,G,B,A,[e.x,p.y,e.y],yaw));
  c.halo(e.x,.187,e.y,2.803);
  c.lamp(e.x,.473,e.y,1.84,0xff922b,4.61);
}
