// What the work is done at, out on the two great floors: a copper kettle whose trough feeds a channel, a bath that tapers are dipped in, a rack where
// they harden, a table of moulds, and a vat on wheels. The plan says where each one stands (workshop.js). Inside, +Z is the side one works from
import { T, TAU } from '../../gfx.js';
import { H, sides, iron, steel, oak, pine, tar, brass, bronze, copper, soot, ivory, flax } from './forge.js';
import { firebed, kettle } from './furnaces.js';
import { flow, pool, pour, steam, warm } from './molten.js';
import { bench } from './carpentry.js';
import { spillOver } from './melt.js';
import { studs } from './sluice.js';

const { sin, cos, PI, hypot, atan2, round } = Math;
const red = copper.map((v,i)=>v*[0.56,0.62,0.72][i]), worn = ivory.map(v=>v*0.72), aged = ivory.map((v,i)=>v*[0.86,0.8,0.7][i]);

// wax that dripped here for years, and the floor that so many feet have blackened. All of it is flat
function traces(c,F,list,y) {
  for (const [u,v,r] of list) { const [x,,z]=F.world([u,0,v]); c.stain(x,z,r,y); }
}
const light = (c,F,q,power,colour,reach) => { const [x,y,z]=F.world(q); c.lamp(x,y-c.base,z,power,colour,reach); };
// one pale taper that hangs by its wick from (x, y, z). It is thicker below, where it was dipped last
function taper(c,F,x,y,z,l,r,colour=ivory) {
  const A=F.child([x,y,z],[c.R(-0.03,0.03),0,c.R(-0.03,0.03)]);
  A.rod([0,0.06,0],[0,-0.17,0],0.016,flax,5);
  A.lathe([0,-0.13,0],[[0,-l],[r*0.7,-l+0.03],[r,-l+0.12],[r*0.74,-0.08],[r*0.3,0],[0,0]],colour,9);
}

// The kettle on its hearth of fire brick. Its wax runs out over the rim in an open copper trough, over the heads of whoever walks by, and falls into
// the channel. post: what carries the far end
function copperKettle(c,p,S,X,M,q) {
  const post=c.lay.items.get(q.id+'-post'), dx=post.x-q.x, dz=post.y-q.y, yaw=atan2(dx,dz), F=M.child([q.x,p.y,q.y],yaw), r=2.05, h=q.height;
  const bank=hypot(dx,dz), end=bank+(p.id==='casting-hall' ? 2.1:2.25);
  for (let i=0;i<22;i++) { const a=(i+0.5)*TAU/22, [x,y,z]=F.world([sin(a)*2.3,0.1,cos(a)*2.3]); S.block(x,y,z,0.63,0.24,0.46,yaw+a,[0.5,0.33,0.25].map(v=>v*c.R(0.8,1.15)),{b:0.04}); }
  F.rod([0,0,0],[0,0.13,0],2.12,soot,32);
  const G=F.child([0,0.1,0]); firebed(c,G,r*0.86,0.12); kettle(c,G,r,h-0.1,red);
  // the trough: half a pipe with rolled edges, in two lengths that are strapped together
  const a=0.66*r, L=hypot(end-a,0.95), pitch=atan2(0.95,end-a), high=h+0.2, t=F.child([0,high-0.475,(a+end)/2],[pitch,0,0]);
  for (const [R,k] of [[0.6,red],[0.52,bronze]]) { const g=new T.CylinderGeometry(R,R,L,20,1,true,-H,PI); if (R<0.55) g.scale(-1,1,1); t.put(g,[0,0,0],k,[H,0,0]); }
  for (const s of sides) t.rod([s*0.57,0.01,-L/2],[s*0.57,0.01,L/2],0.062,brass,8);
  const at=(d)=>(d-(a+end)/2)/cos(pitch);
  for (const d of [a+0.06,r+0.35,(r+bank)/2,bank,end-0.1]) { const k=t.child([0,0,at(d)]); k.put(new T.CylinderGeometry(0.64,0.64,0.2,20,1,true,-H,PI),[0,0,0],iron,[H,0,0]); for (const s of sides) k.box([s*0.61,0.03,0],[0.13,0.14,0.22],steel); }
  const Y=(d)=>high-0.95*(d-a)/(end-a); // how high its middle is there
  // a bracket on the belly of the kettle, and one post with a fork at the bank
  for (const s of sides) F.beam([s*0.3,h*0.62,r*0.93],[s*0.42,Y(r+0.35)-0.5,r+0.35],0.13,0.13,iron);
  const P=F.child([0,0,bank]), top=Y(bank)-0.64;
  P.box([0,0.14,0],[0.78,0.28,0.78],iron); P.box([0,top/2,0],[0.32,top,0.32],oak); P.box([0,0.62,0],[0.4,0.16,0.4],iron); P.box([0,top-0.06,0],[0.94,0.2,0.3],oak);
  for (const s of sides) { P.beam([0,top-0.75,0],[s*0.42,top-0.1,0],0.14,0.16,oak); P.beam([s*0.42,top-0.02,0],[s*0.62,Y(bank)+0.02,0],0.12,0.16,iron); }
  const w=[0,-0.16,0]; flow(c,t.world(w),0.96,L,yaw,-2.3,pitch-H);
  const lip=t.world([0,-0.2,L/2-0.03]), down=F.world([0,0.07,end+0.34]);
  for (const s of [-0.24,0,0.22]) { const o=F.world([s,0,0]), b=F.world([0,0,0]), v=[o[0]-b[0],0,o[2]-b[2]], k=s ? 1:0.35; pour(c,lip.map((n,i)=>n+v[i]),down.map((n,i)=>n+v[i]*k),s ? 0.13:0.25); }
  const [x,,z]=F.world([0,0,end]); X.run(...F.world([0,Y(end)-0.5,end+0.02]),[sin(yaw),cos(yaw)],0.8,[[-0.3,0.5,0.07],[0.27,0.34,0.06]],{deep:0.2,join:0.5}); warm(c,x,p.y+1,z,1.2);
  steam(c,F.world([0,0.2,end+0.3]),0.5,2.6);
  // where the wax slopped over the rim, always on the side of the stirrer
  for (const [b,l] of [[2.2,1.25],[-2.5,0.8]]) { const B=F.child([0,0,0],b), [u,v,n]=B.world([0,h*0.985,r*0.83]), o=B.world([0,0,1]), e=B.world([0,0,0]); spillOver(X,u,v,n,[o[0]-e[0],o[2]-e[2]],0.95,l,{h:2.72,n:5,deep:0.3,out:0.3}); }
  c.mark('soot',q.x,q.y,8.5); light(c,F,[1.6,1.1,2.9],1,0xff9a50,8); light(c,F,[0,3.9,0.4],1.4,0xffb060,8);
  traces(c,F,[[2.7,2.0,1.1],[-2.9,0.7,1.5],[0.9,3.4,0.9],[1.2,bank-0.5,1.0]],p.y);
}

// A long copper bath of hot wax between two trestles. On the beams over it lie the rods, each with its row of tapers, and three of them have been let
// down on cords
function dippingBath(c,p,S,X,M,q) {
  const F=M.child([q.x,p.y,q.y],H), L=6.1, top=3.05;
  for (const s of sides) {
    for (const t of sides) {
      const x=s*2.86, z=t*0.86; F.box([x,top/2,z],[0.24,top,0.24],oak); F.box([x,0.14,z],[0.34,0.28,0.34],iron); F.box([x,top-0.34,z],[0.3,0.14,0.3],iron);
      F.beam([x,1.75,z],[s*1.95,top-0.06,z],0.15,0.16,oak);
    }
    F.box([s*2.86,0.5,0],[0.18,0.2,1.7],oak); F.box([s*2.86,top-0.2,0],[0.2,0.24,1.9],oak); F.beam([s*2.86,0.55,-0.78],[s*2.86,top-0.25,0.78],0.12,0.13,tar);
    F.box([0,top+0.06,s*0.86],[L+0.3,0.24,0.24],pine); for (const u of [-2.9,-1,1,2.9]) F.box([u,top+0.07,s*0.86],[0.14,0.29,0.29],iron);
  }
  const B=F.child([0,0,0]); B.box([0,0.4,0],[5.0,0.64,1.24],soot);
  for (const s of sides) { B.box([0,0.56,s*0.66],[5.2,0.86,0.1],red); B.box([0,1.0,s*0.66],[5.3,0.1,0.2],brass); B.box([s*2.56,0.56,0],[0.1,0.86,1.3],red); B.box([s*2.56,1.0,0],[0.2,0.1,1.5],brass); for (const u of [-2.3,-0.78,0.78,2.3]) { B.box([u,0.52,s*0.72],[0.16,1.0,0.1],iron); B.box([u,0.1,s*0.66],[0.26,0.2,0.3],iron); } }
  flow(c,F.world([0,0.88,0]),1.22,5.02,H+H,0.35,-H,0.8,[0.75,0.55]);
  for (let i=0;i<12;i++) {
    const u=(i-5.5)*0.45, low=i>6 && i<10, y=low ? 1.92:top+0.23; if (i===4) continue;
    F.rod([u,y,-1.02],[u,y,1.02],0.055,pine,8);
    if (low) for (const s of sides) F.rod([u,y,s*0.94],[u,top+0.1,s*0.94],0.018,flax,5);
    for (let k=0;k<5;k++) if ((i*5+k*3)%17!==2) taper(c,F,u,y-0.05,(k-2)*0.27,low ? 0.98:1.12+0.1*sin(i*1.7+k),0.1);
  }
  for (const [s,u,l] of [[1,-1.5,0.7],[1,1.2,0.45],[-1,0.3,0.6]]) { const a=F.world([u,1.05,s*0.76]), b=F.world([0,0,s]), o=F.world([0,0,0]); spillOver(X,...a,[b[0]-o[0],b[2]-o[2]],1.1,l,{h:2.72,n:5,deep:0.16,out:0.06}); }
  for (const u of [-1.6,0.1,1.7]) { const g=F.world([u,1.35,0]); warm(c,...g,0.7); }
  light(c,F,[0,1.7,1.3],1.7,0xffb668,7); light(c,F,[0.4,4.1,0.3],1.2,0xffc988,7); steam(c,F.world([-0.9,0.95,0]),0.5,2.2);
  c.mark('soot',q.x,q.y,7); traces(c,F,[[-1.9,1.7,1.2],[1.2,1.8,1.6],[0.5,-1.7,1.3]],p.y);
}

// Great tapers hung up to harden, in two rows one over the other and two deep, with a plank of burning ends under them
function taperRack(c,p,S,X,M,q) {
  const F=M.child([q.x,p.y,q.y],0), top=3.4;
  for (const x of [-3.15,0,3.15]) {
    F.box([x,0.11,0],[0.28,0.22,1.95],oak); F.box([x,top/2,0],[0.26,top,0.26],oak); for (const s of sides) { F.beam([x,0.2,s*0.85],[x,1.5,s*0.06],0.14,0.15,oak); F.box([x,0.12,s*0.9],[0.32,0.26,0.14],iron); }
    for (const y of [1.0,1.9,top-0.1]) F.box([x,y,0],[0.33,0.17,0.34],iron);
    for (const y of [top,1.92]) F.box([x,y,0],[0.2,0.16,0.86],oak);
  }
  for (const [j,y] of [top+0.12,2.04].entries()) for (const s of sides) {
    F.rod([-3.4,y,s*0.34],[3.4,y,s*0.34],0.065,pine,9); for (const e of sides) F.rod([e*3.36,y,s*0.34],[e*3.46,y,s*0.34],0.1,brass,10);
    for (let k=0;k<19;k++) { const x=(k-9)*0.335; if (Math.abs(x)<0.2 || (k*5+j*7+(s>0 ? 3:0))%16===1) continue; taper(c,F,x,y-0.05,s*0.34,(j ? 1.0:1.12)*(0.9+0.12*sin(k*1.9+j*2+s)),0.1,(k+j)%5===2 ? aged:ivory); }
  }
  F.box([0,0.47,0],[6.3,0.12,0.9],oak);
  for (const [u,r,l] of [[-2.6,0.12,0.3],[-2.35,0.09,0.22],[-2.15,0.13,0.36],[-1.8,0.09,0.2],[1.5,0.12,0.26],[1.75,0.1,0.34],[2.5,0.13,0.2]]) X.candle(...F.world([u,0.53,0.22]),r,l,{fire:0.9});
  for (const [u,w,l] of [[-2.2,1.0,0.42],[1.7,0.8,0.36]]) spillOver(X,...F.world([u,0.54,0.44]),[0,1],w,l,{h:2.72,n:5});
  light(c,F,[-1.9,2.1,2.0],0.9,0xffb25c,7); light(c,F,[1.8,2.1,2.0],0.9,0xffb25c,7); light(c,F,[0,4.2,1],1.1,0xffcf98,8);
  c.mark('soot',q.x,q.y,7); traces(c,F,[[-1.9,1.9,1.6],[1.6,1.6,1.2],[0.4,-1.6,1.1]],p.y);
}

// an iron mould with a hollow for every candle, n by m of them. full: how many of them have been poured
export function mould(c,F,w,d,h,n,m,full,seed=0) {
  F.box([0,h/2,0],[w,h,d],iron,0,0.04); for (const y of [0.05,h-0.05]) F.box([0,y,0],[w+0.07,0.07,d+0.07],steel,0,0.015);
  for (const s of sides) F.ring([s*(w/2+0.05),h*0.55,0],0.1,0.025,brass,H,12);
  for (let i=0;i<n;i++) for (let j=0;j<m;j++) {
    const x=((i+0.5)/n-0.5)*(w-0.1), z=((j+0.5)/m-0.5)*(d-0.1), r=Math.min((w-0.1)/n,(d-0.1)/m)*0.38, on=((i*7+j*5+seed*3)%11)/11<full;
    F.rod([x,h-0.06,z],[x,h+(on ? 0.035:0.008),z],r,on ? ivory:soot,10,r*(on ? 0.86:1)); if (on) F.rod([x,h,z],[x,h+0.14,z],0.014,flax,4);
  }
}
// what was cast, lying side by side and on top of each other
export function laid(F,n,rows,l,r) {
  for (let j=0;j<rows;j++) for (let i=0;i<n-j;i++) { const z=(i-(n-j-1)/2)*r*2.02, y=r+j*r*1.74; F.rod([-l/2,y,z],[l/2,y,z],r,(i+j)%4===1 ? aged:ivory,9,r*0.94); F.rod([l/2,y,z],[l/2+0.1,y,z],0.014,flax,4); }
}

function mouldTable(c,p,S,X,M,q) {
  const hall=p.id==='casting-hall', F=M.child([q.x,p.y,q.y],0,1.16), h=hall ? 0.98:0.74; bench(F,5.1,2.05,h);
  F.box([0,0.3,0],[4.5,0.1,1.5],pine); // the board between its feet, with boxes on it
  for (const [u,w] of [[-1.5,1.1],[0.3,0.9],[1.5,0.8]]) { F.box([u,0.35+0.16,0],[w,0.33,1.2],u>1 ? tar:oak); F.box([u,0.66,0],[w+0.05,0.05,1.25],iron); }
  mould(c,F.child([-1.62,h,0.12],0.05),1.5,1.35,0.24,6,5,0.75,1); mould(c,F.child([0.16,h,-0.3],-0.09),1.45,1.0,0.24,6,4,0.35,2);
  laid(F.child([1.72,h,-0.42],0.12),7,3,1.1,0.085); laid(F.child([0.2,h,0.62],0.3),4,2,0.95,0.08);
  // the ladle that was put down, and the pan it was filled from
  const P=F.child([1.75,h,0.6]); P.lathe([0,0,0],[[0,0],[0.34,0],[0.42,0.24],[0.46,0.26],[0.4,0.28],[0.34,0.2],[0,0.2]],red,22); pool(c,P.world([0,0.225,0]),0.35); P.rod([0.3,0.24,0.1],[0.72,0.1,0.28],0.03,iron,6);
  for (const [u,v,r,l] of [[-2.38,-0.72,0.12,0.5],[-2.15,-0.8,0.09,0.3],[2.38,-0.05,0.11,0.42],[2.3,0.18,0.08,0.24],[0.98,0.75,0.1,0.36]]) X.candle(...F.world([u,h,v]),r,hall ? l:l*0.6,{fire:1.1});
  for (const [u,w,l] of [[-1.7,1.3,0.62],[1.2,1.0,0.5]]) spillOver(X,...F.world([u,h+0.02,1.01]),[0,1],w,l,{h:2.72,n:6});
  light(c,F,[-1.8,h+1.3,0.6],1.9,0xffba6c,7.5); light(c,F,[1.8,h+1.2,0.8],1.7,0xffb05c,7);
  c.mark('soot',q.x,q.y,6.5); traces(c,F,[[-1.5,1.9,1.5],[1.3,1.8,1.1],[2.2,-1.7,1.2]],p.y);
}

// stacked moulds, three courses at most
function stack(c,F,plan) { for (const [u,v,y,a,n,full] of plan) mould(c,F.child([u,y,v],a),1.24,0.94,0.42,5,4,full,n); }

function mouldStack(c,p,S,X,M,q) {
  const F=M.child([q.x,p.y,q.y],0); for (const s of sides) F.box([0,0.07,s*0.62],[3.4,0.14,0.22],oak);
  for (const u of [-1.5,0,1.5]) F.box([u,0.17,0],[0.3,0.08,1.9],oak);
  stack(c,F,[[-1.05,0.46,0.2,0.04,1,0.9],[-1.02,-0.5,0.2,-0.05,2,1],[0.35,-0.44,0.2,0.02,3,0.4],[0.36,0.52,0.2,0.07,4,0.1],[-0.95,0.02,0.62,0.12,5,1]]);
  laid(F.child([1.35,0.2,0],H),5,4,1.5,0.1);
  X.candle(...F.world([0.05,0.62,0.55]),0.12,0.42,{fire:1.1}); X.candle(...F.world([0.3,0.62,0.6]),0.09,0.26);
  spillOver(X,...F.world([0.3,0.64,0.98]),[0,1],0.8,0.42,{h:2.72,n:5}); light(c,F,[0.2,1.9,0.9],1.5,0xffb25e,7); c.mark('soot',q.x,q.y,5); traces(c,F,[[0.4,1.6,1.3],[-1.6,1.3,0.9]],p.y);
}

// A vat of staves and hoops on a low cart, and the pile of moulds it was brought to
function vatCart(c,p,S,X,M,q) {
  const F=M.child([q.x,p.y,q.y],0,1.3), A=F.child([-0.95,0,0]), r=1.12;
  for (const s of sides) { A.box([0,0.62,s*0.72],[2.5,0.2,0.2],oak); A.rod([s*0.82,0.42,-1.2],[s*0.82,0.42,1.2],0.07,iron,8); for (const t of sides) { const w=A.child([s*0.82,0.42,t*1.12]); w.ring([0,0,0],0.37,0.055,iron,0,22); w.rod([0,0,-0.09],[0,0,0.09],0.11,bronze,10); for (let i=0;i<6;i++) { const a=i*TAU/6; w.rod([0,0,0],[sin(a)*0.37,cos(a)*0.37,0],0.035,oak,5); } } A.box([s*0.95,0.62,0],[0.2,0.18,1.6],oak); }
  A.box([0,0.76,0],[2.3,0.1,1.7],pine);
  for (let i=0;i<20;i++) { const B=A.child([0,0,0],i*TAU/20); B.box([0,1.5,r*0.95],[0.345,1.46,0.1],i%3 ? oak:pine,0,0.015); }
  A.rod([0,0.8,0],[0,2.1,0],r*0.93,tar,24); for (const [y,k] of [[0.95,iron],[1.5,red],[2.06,iron]]) A.ring([0,y,0],r*1.0,0.055,k,[H,0,0],32,6);
  // wax that has set in it, heaped towards the middle, with the paddle still standing there
  A.lathe([0,2.08,0],[[0,0.2],[0.3,0.18],[0.62,0.07],[0.9,0.05],[r*0.94,0.1],[r*0.94,0]].reverse(),worn,26); A.beam([0.2,2.1,0.1],[0.75,3.2,-0.3],0.1,0.06,pine);
  for (const [a,l] of [[0.3,1.1],[-1.1,0.7],[2.4,0.9]]) { const B=A.child([0,0,0],a), o=B.world([0,0,0]), b=B.world([0,0,1]); spillOver(X,...B.world([0,2.2,r*0.98]),[b[0]-o[0],b[2]-o[2]],0.8,l,{h:2.72,n:5,deep:0.25,out:0.08}); }
  A.beam([-1.0,0.7,0],[-1.8,0.1,0],0.1,0.12,oak); // the shaft it is drawn by
  const G=F.child([1.45,0,0]); G.box([0,0.07,0],[1.5,0.14,2.3],oak);
  stack(c,G,[[0,0.55,0.14,0.05,1,1],[0.02,-0.55,0.14,-0.06,2,0.9],[-0.03,0.5,0.56,-0.1,3,1],[0.04,-0.5,0.56,0.08,4,0.5],[0,0.05,0.98,0.2,5,1]]);
  X.candle(...G.world([0.35,0.98,0.75]),0.1,0.36,{fire:1.1}); X.candle(...G.world([0.12,0.98,0.82]),0.08,0.24); spillOver(X,...G.world([0.2,1.0,0.95]),[0,1],0.7,0.5,{h:2.72,n:5});
  light(c,F,[0.9,2.0,1.9],2,0xffb25e,8); light(c,F,[-1.2,3.6,0.5],1.9,0xffc27c,7); c.mark('soot',q.x,q.y,6); traces(c,F,[[-1.4,1.9,1.4],[1.2,1.9,1.1]],p.y);
}

const made = { kettle:copperKettle, 'kettle-post':()=>{}, 'dipping':(c,p,...a)=>(p.id==='casting-hall' ? dippingBath:taperRack)(c,p,...a), 'mould-table':mouldTable, 'mould-stack':mouldStack, 'vat-cart':vatCart };
export const furniture = (id) => made[id.replace(/^(hall|sluice)-/,'')];
