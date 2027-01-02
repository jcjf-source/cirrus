import { T, TAU } from '../../gfx.js';
import { links } from '../wax.js';
import { H, sides, iron, steel, brass, bronze, copper, soot } from './forge.js';
import { lampFloor } from '../roundel.js';
import { flow, pour, splash, steam, strands, warm } from './molten.js';
import { OLD, spillOver } from './melt.js';
import { bank as heap } from '../wax.js';

const { sin, cos, PI, round, max } = Math;

// On an inspection cover and on the paddle gear the same little raised boss
// repeats. It seats the pin whose head the worker can see.
export function studs(F, r, y, count, size = 0.064, colour = brass, offset = 0) {
  const head = new T.SphereGeometry(size,7,4);
  for (let i=0; i<count; i++) {
    const a = i/count*TAU + offset;
    F.put(head,[sin(a)*r,y,cos(a)*r],colour);
  }
}

export function medallion(c, p, S, M, q) {
  const { x, y: z } = q, r = q.w/2, y = p.y, sluice = p.id === 'sluice-crossing';
  if (!c.w.fit) { lampFloor(c,x,y+0.03,z,r*1.02,'tallow',1.15); return; }
  const F = M.child([x,y,z]), metal = sluice ? brass : bronze;
  // The stones are voussoirs, with the joint between successive rings offset.
  S.add(new T.CylinderGeometry(r,r,0.07,80),[x,y+0.018,z],{ tone: 0.28 });
  for (const [j, [a,b,n]] of [[0.01,0.29,1],[0.31,0.58,14],[0.61,0.84,24],[0.87,0.99,32]].entries()) {
    for (let i=0; i<n; i++) {
      const d = TAU/n, gap = n > 1 ? 0.015/(b*r) : 0;
      const slab = new T.RingGeometry(r*a, r*b, max(4,round(80/n)),1,d*(i+0.5*j),d-gap).rotateX(-H);
      S.add(slab,[x,y+0.059,z],{ tone: j === 2 ? 0.54 : 0.63, jit: 0.112 });
    }
  }
  for (const [R,t] of [[0.29,0.046],[0.32,0.018],[0.6,0.049],[0.844,0.022],[0.868,0.045],[0.996,0.048]]) {
    F.ring([0,0.05,0],R*r,t,metal,[H,0,0],88,6);
  }
  F.rod([0,0.06,0],[0,0.081,0],0.253*r,sluice ? bronze : steel,48);
  studs(F,0.255*r,0.08,12,0.04,metal);
  if (sluice) studs(F,0.73*r,0.065,32,0.048,metal);
  for (let i=0; i<8; i++) {
    const sp = F.child([0,0,0],i*PI/4);
    const length = (i%2 ? 0.23 : 0.56)*r;
    sp.box([0,0.065,0.31*r + length/2],[i%2 ? 0.063 : 0.114,0.028,length],metal);
    if (sluice) for (const s of sides) sp.box([s*0.12,0.074,0.5*r],[0.055,0.022,0.39],bronze,-s*0.6);
  }
}

// Thin sheets and torn, higher ridges of set wax, attached to the trough.
export function crust(X,F,w,L) {
  for (const [i,a,b] of [[0,-0.5,-0.194],[1,-0.189,0.175],[2,0.201,0.499]]) {
    const seed = 7.1*i + L;
    X.grid(54,9,(f,t) => {
      const z=L*(a+f*(b-a)), u=(0.5-t)*2;
      const taper = Math.min(1,0.36+Math.min(f,1-f)*10.24);
      const width=0.309+0.076*sin(z*2.73+seed)+0.054*cos(z*1.115);
      const x=w*(u*width*taper+0.051*sin(4.82*z+seed));
      const ridge=(1-u*u)*taper*(0.037+0.022*sin(4.175*z+u+seed)+0.006*cos(u*12.07));
      return [...F.world([x,0.063+ridge,z+0.027*cos(u*3.42+seed)]),0.056];
    });
  }
}

// how hot it is at the near and at the far end: local +Z, local -Z
const HEAT = { 'sluice-canal-n':[0.62,1], 'sluice-canal-s':[0.08,0.5], 'sluice-canal-w':[0.95,0.45], 'sluice-canal-e':[0.5,0.08], 'hall-channel-west':[0.16,1], 'hall-channel-east':[0.16,1] };

// Where a channel has boiled over: a low cake of wax that lies across the coping, a second and a third that ran on from it, and a few candles that
// somebody stood in the soft wax. No two are alike, and none lies where something solid stands
function lapped(c,X,F,w,h,yaw,q) {
  const R=X.R, solid=c.lay.plan.items.filter(k=>k.type==='zone' && k.solid && k.parent===q.parent), n=round(h/6.5);
  for (const s of sides) for (let i=0;i<n;i++) {
    const t=((i+(s>0 ? 0.3:0.72))/n-0.5)*(h-5)+R(-0.9,0.9), [a,,d]=F.world([s*(w/2+0.9),0,t]);
    if (solid.some(k=>Math.hypot(k.x-a,k.y-d)<Math.max(k.w,k.h)/2+1.3)) continue;
    const big=R(0.75,1.2), cake=(u,v,wide,deep,tall,candles)=>{ const [x,y,z]=F.world([s*(w/2+u),0,v]); heap(X,x,y,z,deep,wide,tall,candles,{yaw:yaw+R(-0.3,0.3),size:0.1}); };
    cake(0.34,t,2.1*big,0.95,0.25,0); cake(0.72,t+R(-0.3,0.3),1.35*big,0.9,0.15,i%2 ? 3:5); cake(0.95,t+R(0.5,0.9)*big*(R()<0.5 ? -1:1),0.8*big,0.65,0.08,0); cake(1.35,t+R(-0.6,0.6),0.36,0.3,0.06,0);
  }
}

export function trench(c, p, S, X, M, q) {
  const { x, y:z, w, h } = q, y = p.y, yaw = -q.angle*PI/180;
  const F = M.child([x,y,z],yaw), dry = q.kind === 'guide';
  // The lane remains traversable: only the rolled rims and stone coping
  // project above the flags. There is no obstacle across a hot channel.
  F.box([0,0.008,0],[w,0.064,h],soot);
  if (dry) {
    F.box([0,0.036,0],[w-0.23,0.046,h-0.14],bronze);
    crust(X,F,w,h);
  } else {
    // Positive texture travel is towards local -Z. North and west feed
    // the crossing. South and east carry it on towards the lower levels.
    const reverse = q.id === 'sluice-canal-n' || q.id === 'sluice-canal-s';
    // White hot below the fall and the cauldrons, amber and half crusted over where it has come furthest
    const ends=HEAT[q.id] ?? [0.6,0.6];
    flow(c,[x,y+0.055,z],w-0.04,h-0.3,yaw,reverse ? -1 : 1,-H,1,ends);
    for (const t of h > 9 ? [-0.3,0.06,0.38] : [0.1]) { const [a,b,d] = F.world([0,0.2,t*h]); steam(c,[a,b,d],w*0.24,2.7); }
  }
  for (const s of sides) {
    const n = round(h/1.78);
    if (dry) F.box([s*(w/2-0.072),0.063,0],[0.16,0.14,h],bronze);
    for (let i=0; i<n; i++) {
      const t = (i+0.5)*h/n - h/2;
      const [a,b,d] = F.world([s*(w/2+0.168),0.044,t]);
      S.block(a,b,d,0.37,0.16,h/n-0.014,yaw,0.65,{b:0.032});
    }
  }
  if (!dry && h > 9) lapped(c,X,F,w,h,yaw,q);
  // one long stone closes each end
  for (const s of sides) {
    const t = s*h/2;
    const [a,b,d] = F.world([0,0.044,t]);
    S.block(a,b,d,w+0.71,0.165,0.34,yaw,0.68,{b:0.032});
  }
  for (let i=0; i<h; i+=6.6) {
    const [a,b,d] = F.world([(i%2 ? -1 : 1)*(w/2+0.37),0,i-h/2+1]);
    c.mark(dry ? 'drops' : 'soot',a,d,2.45,{y:b});
    if (!dry && i > 1) c.smoke(a,0.13,d,0.46,0x968578);
  }
}

// The outlets drop under the floor, beneath one plain cast iron plate.
export function catchBasin(c,M,x,z,yaw,w,inlet=false) {
  const F=M.child([x,c.base,z],yaw);
  F.box([0,0.024,0.921],[w+0.69,0.097,1.89],iron);
  F.box([0,0.081,1.64],[w+0.73,0.102,0.457],bronze);
  for (const d of [0.36,1.31,1.809]) F.box([0,0.117,d],[w+0.5,0.09,0.094],steel);
  for (const s of sides) {
    F.box([s*(w/2+0.181),0.089,1.02],[0.365,0.169,1.844],bronze);
    for (const k of [0.29,1.672]) F.rod([s*(w/2+0.181),0.12,k],[s*(w/2+0.181),0.21,k],0.082,brass,8);
  }
  flow(c,F.world([0,0.08,0.673]),w-0.254,1.493,yaw,inlet ? 1 : -1);
  F.box([0,0.14,0.9],[w+0.1,0.07,1.5],soot);
  const [a,,b]=F.world([0,0,1.187]);
  c.mark('soot',a,b,4.913);
  c.smoke(a,0.028,b,0.54,0x817366);
}

export function wheel(F, r, hand = false) {
  const rim = r*0.072;
  for (const [a,z,t,m] of [[1,0,1,bronze],[1.016,0.044,0.54,brass],[0.89,0,0.46,iron],[0.22,0.065,0.87,copper]]) {
    F.ring([0,0,z],r*a,t*rim,m,0,38);
  }
  for (let i=0; i<8; i++) {
    const arm = F.child([0,0,0],[0,0,TAU*i/8]);
    arm.rod([0,0,0],[0,1.03*r,0],rim,bronze,8,rim*0.71);
    arm.rod([0,r*0.72,0],[0,r*0.88,0],rim*1.29,steel);
    if (hand) arm.rod([0,r,0],[0,r*1.29,0],rim*0.88,brass,10,rim*0.62);
  }
  F.rod([0,0,-rim*2],[0,0,rim*1.9],r*0.208,bronze,20);
  F.rod([0,0,rim*1.9],[0,0,rim*2.92],r*0.113,steel,8);
}

export function gate(c,p,S,X,M,q) {
  const north = q.id === 'sluice-gate-north', yaw = north ? 0 : H;
  const F = M.child([q.x,p.y,q.y],yaw);
  const post = (a,b,d,w,h,t,k) => {
    const [x,y,z] = F.world([a,b,d]);
    S.block(x,y,z,w,h,t,yaw,k);
  };
  for (const s of sides) {
    const u = 2.52*s;
    post(u,2.24,0,0.85,4.48,2,0.52);
    for (const [a,h,w,k] of [[0,0.31,1.14,0.72],[0.31,0.18,1.04,0.54],[0.49,0.14,0.98,0.64],[3.75,0.2,1.01,0.64],[3.95,0.55,1.18,0.68]]) {
      post(u,a+h/2,0,w,h,1+w,k);
    }
    F.box([u,2.15,1],[0.45,2.67,0.09],iron);
    F.box([u,2.22,1.05],[0.27,2.23,0.098],steel);
    F.box([u,4.23,1.11],[0.44,0.44,0.08],bronze,[0,0,0.785]);
    F.rod([u,4.23,1.12],[u,4.23,1.26],0.12,brass,8);
    F.box([s*1.98,2.13,0.26],[0.16,4.24,1.64],bronze);
    F.box([s*0.966,1.97,0.61],[1.78,2.12,0.22],copper);
    F.box([s*0.966,1.97,0.749],[1.51,1.81,0.095],bronze);
    for (const a of [s*1.77,s*0.17]) for (let i = 0; i<6; i++) {
      F.put(new T.SphereGeometry(0.064,8,5),[a,1.04+i*0.371,0.758],brass);
    }
    F.rod([s*1.56,3.14,0.67],[s*1.56,3.14,1.24],0.125,iron);
    F.ring([s*1.56,3.16,1.09],0.167,0.054,brass,0);
    if (north) { wheel(F.child([s*2.52,2.5,1.16]),0.56,true); F.rod([s*2.52,2.5,0.7],[s*2.52,2.5,1.2],0.1,steel); continue; } // here the wax itself comes down over the leaf
    F.rod([s*0.87,4.29,0.61],[s*0.87,4.29,1.32],0.117,bronze);
    links(S,F.world([s*1.56,3.14,1.15]),F.world([s*0.87,4.29,1.22]),0.08,0.218);
  }
  F.box([0,4.21,0],[4.6,0.49,1.54],iron);
  F.box([0,3.12,0.76],[3.88,0.26,0.54],iron);
  if (!north) {
    F.rod([0,4.29,-0.47],[0,4.29,1.47],0.26,bronze,16);
    wheel(F.child([0,4.29,1.29]),1.19,true);
    links(S,F.world([0,3.1,0.64]),F.world([0,4.28,0.7]),0,0.21);
  }
  // A grating behind the leaf keeps the sluice a solid object when seen side-on.
  F.box([0,1.94,-0.33],[4.3,3.86,0.66],iron);
  const end = north ? 2.5 : 3;
  flow(c,F.world([0,0.075,end/2]),2.19,end,yaw,-1.7);
  for (const s of sides) {
    F.box([s*1.22,0.103,end/2],[0.266,0.215,end],bronze);
    if (!north) pour(c,F.world([s*0.92,0.89,0.7]),F.world([s*0.93,0.07,1.23]),0.086);
  }
  if (north) {
    // Upper weir, built into the centre of the blind north arcade.
    for (const s of sides) {
      post(s*1.98,5.37,-1.31,0.89,10.74,1.85,0.61);
      post(s*1.98,10.72,-1.31,1.19,0.32,2.05,0.73);
      F.rod([s*1.94,4.42,0.06],[s*1.94,7.9,0.06],0.18,bronze,12);
    }
    post(0,7.31,-2.23,3.46,6.54,1.62,0.38);
    // It comes out of the wall in an open trough well under the gallery: cheeks with a rolled edge, a broad tongue on two iron brackets, and
    // nothing over it but the lintel, so that the wax is seen before it falls
    const lip=8.24;
    post(0,10.3,-1.31,3.3,0.84,1.7,0.6); post(0,9.94,-1.05,3.4,0.2,1.9,0.72);
    F.box([0,lip-0.44,-0.3],[3.3,0.4,3.0],copper);
    for (const s of sides) {
      F.box([s*1.62,lip-0.02,-0.05],[0.22,0.66,2.5],bronze); F.box([s*1.62,lip+0.33,-0.05],[0.36,0.12,2.56],brass); F.lathe([s*1.62,lip-0.36,1.24],[[0,0],[0.24,0],[0.27,0.1],[0.2,0.2],[0.2,0.66],[0.28,0.76],[0.16,0.9],[0.1,1.04],[0,1.12]],brass,14);
      F.beam([s*1.2,lip-1.5,-0.42],[s*1.2,lip-0.6,1.0],0.22,0.26,iron,0.03); F.box([s*1.2,lip-1.3,-0.42],[0.3,1.1,0.14],iron,0,0.03);
    }
    F.rod([-1.5,lip-0.5,1.16],[1.5,lip-0.5,1.16],0.24,brass,18);
    flow(c,F.world([0,lip+0.02,-0.5]),2.94,2.2,0,-1.7);
    // Strands of it, thick over the lip and drawn out thin as they fall. Two of them do not reach the floor
    strands(c,F.world([0,lip,1.0]),2.86,lip-0.1,[[-1.14,-0.8,0.27],[-0.66,-0.62,0.34],[-0.14,0.06,0.38],[0.4,0.3,0.33],[0.86,0.86,0.3],[1.2,0.72,0.22],[-1.3,-1.22,0.15,0.5],[1.34,1.3,0.13,0.68]]);
    // Wax that set on the lip long ago, and what has built up on both sides of the pool inside the cheeks of the gate
    for (const s of sides) { const [u,v,d]=F.world([s*1.58,lip+0.4,1.2]); spillOver(X,u,v,d,[sin(yaw),cos(yaw)],0.62,s<0 ? 2.6:1.7,{n:5,deep:0.5}); }
    for (const [u,d,w,l,high,q] of [[-1.62,1.15,0.72,0.62,0.95,1],[1.66,1.2,0.66,0.6,0.7,2],[-1.5,1.9,0.5,0.6,0.34,3],[1.52,2.0,0.5,0.62,0.4,4]]) X.grid(16,34,(t,b)=>{
      const a=b*TAU, k=t*(1+0.12*sin(a*3+q)+0.07*sin(a*7+q*2)), up=Math.max(0,1-t)**1.25*(0.86+0.14*sin(a*5+t*6+q)); return [...F.world([u+sin(a)*k*w,0.04+high*up*(1+0.1*sin(t*22+a*2)),d+cos(a)*k*l]),OLD-0.1+0.34*(0.5+0.5*sin(t*22+a*2))]; });
    // The head of the gate behind it, and the pool it beats up where it lands
    for (const [h,w,d,k] of [[4.62,3.96,1.5,bronze],[4.78,4.2,1.7,iron]]) F.box([0,h,-0.1],[w,0.18,d],k,0,0.04);
    splash(c,F.world([0,0.1,2.1]),[1.72,1.05]);
    // What it throws up where it lands: a lap of wax over the coping on both sides, set at its rim, drops further out, and vapour
    for (const s of sides) { c.stain(...((v)=>[v[0],v[2]])(F.world([s*2.3,0,2.5])),1.5,p.y); c.stain(...((v)=>[v[0],v[2]])(F.world([s*1.9,0,3.7])),1.0,p.y); for (const v of [1.9,3.3]) c.mark('drops',...((w)=>[w[0],w[2]])(F.world([s*(2.5+v*0.2),0,v])),3.4,{y:p.y+0.02});}
    steam(c,F.world([-0.8,0.3,2.0]),0.62,4.4); steam(c,F.world([0.9,0.3,2.3]),0.5,3.3);
    for (const s of sides) steam(c,F.world([s*1.5,0.3,2.8]),0.9,3.6); steam(c,F.world([0,lip+0.2,0.6]),0.9,3.4); steam(c,F.world([0,0.4,2.6]),0.95,5.2);
    for (let i=0; i<5; i++) {
      const [a,b,d] = F.world([c.R(-1.42,1.42),5.5,c.R(0.75)]);
      c.smoke(a,b-c.base,d,c.R(1,2));
    }
    for (const h of [2.6,5,7]) { const [a,b,d]=F.world([0,h,3.2]); warm(c,a,b,d,0.9); } c.halo(q.x,4.4,q.y+2.4,6,0x7a3812); c.lamp(q.x,3.4,q.y+4.2,2.4,0xff8a34,11);
  }
  c.halo(q.x,0.54,q.y,3.75,north ? 0x8a4a18:0xff9633);
  c.lamp(q.x,1.57,q.y,1.82,0xff963b,5.1);
}

// The first visible channel is the only dangerous part of the buried feed.
// Covers join its two ends to the hearth and to a screened catch basin. The
// whole run stays flush so its collision matches the passable plan zone.
export function raceEnds(c,p,S,M) {
  const q=c.lay.items.get('hearth-hot-channel'), y=p.y;
  const yaw=-q.angle*PI/180, F=M.child([q.x,y,q.y],yaw);
  const inlet=F.world([0,0,q.h/2+1.14]), outlet=F.world([0,0,-q.h/2-1.25]);
  const { x,y:z }=c.lay.items.get('hearth-cauldron');
  const dx=inlet[0]-x,dz=inlet[2]-z,L=Math.hypot(dx,dz);
  const feed=M.child([x,y,z],Math.atan2(dx,dz));
  const count=Math.round((L-3.2)/1.075);
  for (let i=0;i<count;i++) {
    const t=2.01+(i+0.5)*(L-3.2)/count;
    const P=feed.child([0,0,t]);
    P.box([0,0.016,0],[1.581,0.083,(L-3.2)/count-0.016],steel);
    P.box([0,0.051,0],[0.824,0.066,(L-3.2)/count-0.045],bronze);
    for (const s of sides) {
      P.box([s*0.598,0.056,0],[0.063,0.069,0.882],iron);
      P.rod([s*0.467,0.041,0],[s*0.467,0.103,0],0.064,brass,7);
    }
  }
  for (const [i,loc] of [inlet,outlet].entries()) {
    const A=M.child(loc,yaw);
    A.rod([0,0.018,0],[0,0.069,0],1.691,iron,16);
    A.ring([0,0.085,0],1.563,0.072,bronze,[H,0,0],32);
    A.ring([0,0.083,0],1.411,0.036,brass,[H,0,0],32);
    studs(A,1.48,0.106,18,0.049,brass);
    for (let j=-5;j<=5;j++) {
      const d=2*Math.sqrt(1.91-(j*0.252)**2);
      A.box([j*0.252,0.096,0],[0.09,0.064,d],steel);
    }
    A.ring([0,0.116,0],0.418,0.051,bronze);
    const [u,,v]=loc;
    warm(c,u,y+0.27,v,0.61);
    c.mark('soot',u,v,4.85,{y});
    c.smoke(u,0.062,v,i ? 0.82 : 1.23,0x756459);
  }
  // A cast outlet on the low side of the cauldron points to the feed plates.
  feed.rod([0,0.37,1.26],[0,0.25,2.46],0.174,bronze,16);
  feed.rod([0,0.25,2.46],[0,0.041,2.65],0.186,copper,16);
  for(const k of [1.56,1.96,2.393]) feed.ring([0,0.319-0.096*(k-1.56),k],0.171,0.048,iron,[0.1,0,0]);
}
