import { mist } from '../air.js';
import { H, sides, iron, bronze, brass, oak, ivory, flax } from './forge.js';
import { links, bank as wax } from '../wax.js';
import { arch, jambs, pier, rise } from '../gothic.js';

const { sin, cos, PI } = Math;

// A votive on the floor has burned down below the knee. Large tapers
// live on their own stands and plinths with a matching obstacle.
export function bank(X,x,y,z,w,d,h,n,opts={}) {
  const candle=(u,v,q,r,l,o)=>X.candle(u,v,q,r,Math.min(l,Math.max(0.087,y+0.68-v)),o);
  wax({...X,candle},x,y,z,w,d,h,n,opts);
}

// A service light faces the room from its fixing in the wall. A cage of
// bronze ribs protects the flame from the cross-draught over the clouds.
export function lantern(c,S,X,M,e,u,v,h,hook) {
  const [x,z]=e.at(u,v), y=e.y+h, F=M.child([x,y,z],e.yaw);
  const base = [[0,-0.57],[0.079,-0.48],[0.069,-0.33],[0.31,-0.18],[0.439,-0.083],[0.422,0],[0,0]];
  F.lathe([0,0,0],base,bronze,8);
  F.lathe([0,0,0],[[0,0.792],[0.48,0.792],[0.488,0.864],[0.274,1.084],[0.119,1.213],[0.092,1.386],[0,1.409]],iron,8);
  for (let i=0; i<8; i++) {
    const arm=F.child([0,0,0],i*PI/4);
    arm.rod([0,-0.075,0.392],[0,0.836,0.436],0.032,brass,7);
    arm.rod([0,0.824,0.45],[0,1.26,0.094],0.039,bronze,7);
  }
  for (const [r,b] of [[0.419,0.011],[0.448,0.763],[0.483,0.872],[0.138,1.246]]) F.ring([0,b,0],r,0.048,brass,[H,0,0],8,6);
  F.ring([0,1.43,0],0.138,0.039,iron,0,17);
  X.candle(x,y,z,0.173,0.358,{flow:false,fire:1.79});
  links(S,[x,y+1.51,z],hook,0.031,0.137);
  c.lamp(x,h+0.55,z,1.17,0xffb85e,4.8);
  c.halo(x,h+0.459,z,3.1,0xffb94a);
}

function spikes(R,w,length,n) {
  return Array.from({length:n},(_,i)=>[w*((i+0.67)/n-0.5),length*R(0.23,1),R(0.043,0.133)]);
}

// A wax-clotted masonry shelf complete with the return underneath.
// The raised candle on a stand can also be used over an open arcade.
export function shelf(c,S,X,F,w,h,k,n) {
  const [x,y,z]=F.world([0,0,0]);
  const normal=F.world([0,0,1]), a=normal[0]-x, d=normal[2]-z, yaw=Math.atan2(a,d);
  for (const [b,t,l] of [[0.088,0.176,0],[0.274,0.205,0.23],[0.438,0.127,0.47]]) {
    S.block(x,y+h-b,z,w-l,t,k-l*0.67,yaw,b===0.274 ? 0.44 : 0.66,{b:0.035});
  }
  for (const s of sides) {
    const [A,B,D]=F.world([s*w*0.376,h-0.72,-0.082]);
    S.block(A,B,D,0.376,0.64,k*0.56,yaw,0.51,{pitch:-0.29});
  }
  for (let i=0; i<n; i++) {
    const a=w*0.816*((i+0.5)/n-0.5), b=c.R(-0.193,0.193)*k;
    X.candle(...F.world([a,h,b]),c.R(0.077,0.161),c.R(0.272,0.883),{fire:c.R(0.77,1.04)});
  }
  const [U,V,W]=F.world([c.R(-0.18,0.18)*w,h,k/2-0.026]);
  X.run(U,V,W,[a,d],w*0.603,spikes(c.R,w*0.538,Math.min(h,2.1),9),{out:0.118,deep:0.35,join:0.674});
}

// The crossing was never swept. Wax from the gallery has run over the heads of its piers and lies in heaps on the plinth, and in the blind bays between
// the shelves new tapers hang from rails on the wall, two rows of them, on their wicks. All of it stays behind the edge of the floor
function crusted(c,S,X,M,e,lines,h) {
  for (const [i,u] of lines.entries()) {
    const [x,z]=e.at(u,1.45), n=[-e.n[0],-e.n[1]], a=Math.atan2(n[0],n[1]), r=0.69;
    for (const [b,w] of [[a,1.9],[a+H,1.25],[a-H,1.25]]) {
      const d=r*1.42;
      X.run(x+sin(b)*d,e.y+h+0.03,z+cos(b)*d,[sin(b),cos(b)],w,spikes(c.R,w*0.86,b===a ? 3.1:1.7,b===a ? 11:7),{join:0.82,deep:0.6,out:0.13,h:0.13});
    }
    const [A,D]=e.at(u,0.34); wax(X,A,e.y+0.6,D,1.9,0.95,0.5+0.16*(i%3),i%2 ? 8:5,{yaw:a,size:0.12});
    const [U,W]=e.at(u,-0.03); X.run(U,e.y+0.62,W,n,1.7,spikes(c.R,1.5,0.5,8),{join:0.7,deep:0.5,out:0.1,h:0.13});
  }
}
function wallRack(c,F,w) {
  for (const s of sides) { F.box([s*w*0.5,2.3,0],[0.17,3.1,0.15],oak); for (const Y of [0.95,3.6]) F.box([s*w*0.5,Y,0.01],[0.25,0.16,0.19],iron); }
  for (const Y of [3.66,2.26]) {
    F.box([0,Y,0.14],[w+0.3,0.13,0.11],oak); F.box([0,Y+0.075,0.14],[w+0.34,0.03,0.14],bronze);
    const n=Math.round(w/0.19);
    for (let i=0;i<n;i++) {
      if ((i*7+Math.round(Y))%9===0) continue;
      const u=((i+0.5)/n-0.5)*(w-0.3), l=0.74+0.16*sin(i*2.1+Y);
      F.rod([u,Y-0.05,0.17],[u,Y-0.24,0.17],0.011,flax,4); F.rod([u,Y-0.24,0.17],[u,Y-0.24-l,0.17],0.036,ivory,7,0.058);
    }
  }
}

export function ledgeLights(c,p,S,X,M,e,lines,h,r,storey,solid,behind) { // behind: what one sees through the lower arches, bay by bay (furnacehall.js)
  const casting=p.id==='casting-hall', dip=p.id==='dipping-arcade';
  const loft=p.id==='tallow-loft', gallery=p.id==='east-gallery';
  const hang = dip || gallery || p.id==='first-lights';
  if (p.id==='sluice-crossing' && solid) crusted(c,S,X,M,e,lines,h);
  for (let i=1; i<lines.length; i++) {
    const u=(lines[i]+lines[i-1])/2, step=lines[i]-lines[i-1];
    const [x,z]=e.at(u,1.45), F=M.child([x,p.y,z],e.yaw);
    if (hang && (i%2 || dip)) {
      const hook=h+rise(step-r*1.65,0.74)+0.27;
      const pin=F.world([0,hook,0]);
      S.block(pin[0],pin[1],pin[2],0.84,0.56,2.18,e.yaw,0.54);
      lantern(c,S,X,M,e,u,1.45,h-0.258,pin);
      // Slack side chains span one opening. Both end on the adjacent piers.
      for (const side of sides) links(S,F.world([0,h+1.17,0]),F.world([step*0.496*side,h+1.82,0]),0.74,0.159);
    }
    if (p.id==='sluice-crossing' && solid) shelf(c,S,X,F.child([0,0,1.48]),step*(i%2 ? 0.8:0.62),storey-0.15,1.118,7+(i%3)*2);
    if (casting || gallery) {
      // A shelf let into the first-storey string course.
      shelf(c,S,X,F.child([0,0,1.48]),step*0.81,storey-0.15,1.118,6+(i%3)*2);
      if (casting && !solid && i%2===0) {
        const pin = F.world([0,h+rise(step-r*1.65,0.74)+0.29,0]);
        S.block(pin[0],pin[1],pin[2],0.699,0.539,1.73,e.yaw,0.553);
        lantern(c,S,X,M,e,u,1.45,7.82,pin);
      }
    } else if (behind?.[i-1]) continue;
    else if (p.id==='sluice-crossing' && solid && !(i%2)) {
      if (Math.abs(x+12)>=4 && Math.abs(z+215)>=5) wallRack(c,M.child(e.at(u,1.23).toSpliced(1,0,p.y),e.yaw),Math.min(3.9,step*0.6));
    } else if (solid && !loft && (i%2 || p.id==='rendering-kilns')) {
      if (p.id==='sluice-crossing' && (Math.abs(x+12)<4 || Math.abs(z+215)<5)) continue;
      shelf(c,S,X,F.child([0,0,0.43]),Math.min(4.21,step*0.692),2.01,1.27,5+(i%2));
    }
  }
}

// Drip lines are hung from a lip of wax on a real capital or drum. Near
// the foot, a broad bank carries the shorter candles and fans onto the flags.
export function drapedPier(c,S,X,x,y,z,h,r,angle) {
  for (const a of [angle,angle+H,angle+2*H]) {
    const d=r*1.39;
    X.run(x+sin(a)*d,y+h+0.023,z+cos(a)*d,[sin(a),cos(a)],2.67*r,spikes(c.R,2.26*r,3.61,13),{join:0.79,deep:0.69,out:0.116});
    const b=r*1.172;
    X.run(x+sin(a)*b,y+0.61*r,z+cos(a)*b,[sin(a),cos(a)],2.19*r,spikes(c.R,r*1.98,0.57*r,12),{join:0.74,out:0.299});
  }
  bank(X,x+sin(angle)*r*1.188,y,z+cos(angle)*r*1.188,2.79*r,1.96*r,0.761*r,9,{yaw:angle});
  c.spill(x+sin(angle)*r,z+cos(angle)*r,1.793*r,y-c.base);
}

// Soot holds the light above a crucible. Out at the cold edge of the
// nave a thin blue veil picks out the columns from the clouds behind.
export function fumes(c,p,S,X) {
  for(const [i,z] of [-355,-339,-323].entries()) {
    const x=36.45,y=p.y, r=1.03;
    X.run(x-1.392*r,y+7.411,z,[-1,0],2.61*r,spikes(c.R,2.344*r,2.594,14),{join:0.836,deep:0.74,out:0.131});
    X.run(x-1.368*r,y+0.624,z,[-1,0],2.537*r,spikes(c.R,2.072*r,0.59,10),{join:0.686,deep:0.45,out:0.241});
    bank(X,34.158,y,z+0.81,1.721+i*0.293,1.166,0.278+0.081*i,7,{yaw:-H,size:0.123});
    c.spill(34.065,z+0.77,1.331);
    if (!c.w.fit) mist(c,x-0.547,y+8.692,z+1.68,11.496,17.668,0x8faacc,0.168);
  }
  if (c.w.fit) return;
  for(const [i,z] of [-351,-335,-319].entries()) {
    mist(c,-31.302,p.y+5.81,z-0.85,10.53+i,13.75,0xd49a69,0.296);
    mist(c,-31.148,p.y+2.237,z+0.251,8.47,6.38,0xe27a31,0.286);
    mist(c,-33.528,p.y+11.438,z-2.684,10.638,22.731,0x9b7667,0.207);
  }
  for (const s of sides) {
    mist(c,s*8.218,p.y+5.327,-377.821,19.229,18.412,0xb8947d,0.227);
    mist(c,s*11.247,p.y+3.08,-362.916,8.728,7.942,0xffbf74,0.207);
  }
}

export function altar(c,p,S,X,M) {
  const e=c.edges(p.id).find(k=>k.n[1]<-0.99), y=p.y;
  // A second order cuts off the coursed edges of the hidden backing.
  const liner={y,w:4.39,q:0.712,spring:2.83,t:0.295,orders:2,deep:2.56,v:1.27,back:0.127,tone:0.43};
  jambs(S,e,liner);
  arch(S,e,liner);
  for (const s of sides) {
    const x=s*5.1;
    pier(S,x,e.z-0.91,{y,h:7.784,r:0.688,tone:0.57});
    shelf(c,S,X,M.child([s*9.514,y,e.z+0.122]),5.912,2.584,1.41,11);
    S.block(s*9.514,y+1.04,e.z-0.088,5.429,2.08,1.462,0,0.41);
    c.solid(s*9.514,e.z-0.088,2.741,0.752);
    for (const t of [-1,1]) {
      const [a,b]=e.at(s*9.52+2.14*t,-0.82);
      c.put('hallCandelabra',a,b,0,0.86);
    }
    c.lamp(s*5.37,2.5,e.z+0.21,1.98,0xffbb72,5.86);
    bank(X,s*4.89,y,e.z+0.513,2.21,1.39,0.363,8);
    // The rear of the niche faces the final gallery. The same jambs
    // resolve into a blind three-light arcade on the reverse.
    const rear=c.edge([-14,e.z-3.68],[14,e.z-3.68],[0,-1]);
    for (const u of [s*4.18,s*12.51]) {
      const [a,b]=rear.at(u);
      pier(S,a,b,{y,h:3.86,r:0.58,tone:0.53});
    }
  }
  const rear=c.edge([-14,e.z-3.68],[14,e.z-3.68],[0,-1]);
  for (const u of [-8.35,0,8.35]) {
    arch(S,rear,{u,y,spring:3.86,w:7.28,orders:2,t:0.247,q:0.51,deep:1.24,tone:0.57});
    const [a,b]=rear.at(u);
    shelf(c,S,X,M.child([a,y,b-0.13],PI),5.2,2.42,1.31,7);
  }
  for (let i=-2; i<=2; i++) {
    const [x,z]=e.at(i*4.66,0.49);
    if (i && Math.abs(i)<2) bank(X,x,y+8.073,z,2.61,1.049,0.295,5);
    const [a,b]=e.at(i*4.66,0.056);
    X.run(a,y+8.074,b,[0,1],2.38,spikes(c.R,2.03,1.704,8),{deep:0.419,join:0.784});
  }
}
