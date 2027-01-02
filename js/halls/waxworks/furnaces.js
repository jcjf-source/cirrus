import { T, TAU } from '../../gfx.js';
import { links } from '../wax.js';
import { arch, jambs, within } from '../gothic.js';
import { H, sides, iron, steel, oak, tar, brass, bronze, copper, soot } from './forge.js';
import { blaze, pool, pour, flow, warm, steam } from './molten.js';
import { wheel, studs } from './sluice.js';

const { sin, cos, PI, hypot, max } = Math;

export function firebed(c,F,r,h) {
  F.rod([0,0,0],[0,h,0],r,iron,32,r*0.96);
  F.ring([0,h-0.024,0],r*0.96,0.091,steel,[H,0,0],40);
  const { R } = c;
  for (let i=0; i<11; i++) {
    const P = F.child([0,h,0],TAU*i/11 + R(-0.1,0.1));
    const len = R(0.66,0.88)*r, radius = R(0.064,0.096)*r;
    P.rod([0,0.325*r,-0.09*r],[0,radius,len],radius,tar,9);
    P.rod([0,radius,len],[0,radius,len+0.01],radius*0.75,oak,9);
    P.rod([0,radius,len+0.01],[0,radius,len+0.02],radius*0.61,tar,9);
  }
  blaze(c,...F.world([0,h*1.21,0]),r*0.64);
}

// A firebox underneath, with a waist drawn in towards the cast lip.
// The shoulder silts up in service. The lower part almost disappears in soot.
export function kettle(c,F,r,h,metal=bronze) {
  const profile = [[0,0.296],[0.43,0.3],[0.63,0.33],[0.77,0.38],[0.872,0.444],
    [0.942,0.51],[0.979,0.564],[0.988,0.619],[0.984,0.67],[0.958,0.725],
    [0.91,0.79],[0.853,0.84],[0.803,0.9],[0.79,0.94],[0.794,0.965],
    [0.835,0.98],[0.834,0.995],[0.794,1],[0.745,0.99],[0.737,0.94],[0.714,0.86],[0,0.84]];
  F.lathe([0,0,0],profile.map(([a,b])=>[a*r,b*h]),metal,56);
  for (const [rad,k,t,colour] of [[0.63,0.33,0.053,iron],[0.984,0.624,0.026,iron],
    [0.986,0.647,0.014,brass],[0.984,0.657,0.031,copper],[0.79,0.938,0.014,iron],[0.827,0.989,0.018,brass]]) {
    F.ring([0,k*h,0],rad*r,t*r,colour,[H,0,0],56);
  }
  studs(F,0.996*r,h*0.645,40,r*0.021,brass);
  // Four splayed feet riveted to the belly. The iron shoe spans both flanges.
  for (let i=0; i<4; i++) {
    const leg = F.child([0,0,0],i*H+PI/4);
    leg.box([0,0.078,r*0.854],[0.187*r,0.156,0.268*r],iron);
    leg.beam([0,0.04,r*0.84],[0,h*0.464,0.779*r],0.158*r,0.104*r,steel);
    leg.beam([0,0.076,r*0.876],[0,0.23*h,r*0.817],0.063*r,0.071*r,iron);
    leg.box([0,h*0.404,r*0.811],[0.171*r,0.152*h,0.149*r],iron,[0.64,0,0]);
    for (const s of sides) leg.put(new T.SphereGeometry(0.029*r,8,5),[s*0.052*r,h*0.42,r*0.911],brass);
  }
  for (let i=0; i<4; i++) {
    const handle = F.child([0,0,0], i*H+0.115);
    handle.box([0,0.878*h,0.837*r],[0.179*r,0.118*h,0.163*r],iron,[0.38,0,0]);
    handle.ring([0,0.876*h,0.926*r],r*0.074,0.034*r,copper,H,22);
    handle.ring([0,0.78*h,0.995*r],0.171*r,0.034*r,brass,[-0.22,0,0],32,9);
    handle.rod([-0.101*r,0.885*h,0.903*r],[0.101*r,0.885*h,0.903*r],r*0.03,brass);
  }
  pool(c,F.world([0,0.97*h,0]),0.751*r);
  steam(c,F.world([0,0.97*h,0]),r*0.51,r*2.13);
  steam(c,F.world([-0.339*r,0.97*h,0.218*r]),r*0.227,r*1.52);
  c.lamp(...light(F,[0,0.55*h,0]),1.5,0xff9c47,6.7);
}

// Smaller holding pots beside the west weir keep the tallow liquid.
export function warmer(c,M,x,z,r,a) {
  const F=M.child([x,c.base,z],a);
  firebed(c,F,r*0.83,0.154);
  kettle(c,F,r,1.64*r);
  c.solid(x,z,0.992*r,0.992*r,a);
  c.mark('soot',x+1.22,z,3.65);
}

function light(F,q) {
  const [x,y,z] = F.world(q), base = F.world([0,0,0])[1];
  return [x,y-base,z];
}

// The top half of the pipe is open. Two iron cradle straps loop under the
// copper and take the chains up to the hoist, each with its own bolt.
function chute(c,S,F,length,h,drop) {
  const L = hypot(length,drop), pitch = Math.atan2(drop,length);
  const trough = F.child([0,h+drop/2,-length/2], [pitch,0,0]);
  for (const [r,colour] of [[0.53,copper],[0.458,bronze]]) {
    const g = new T.CylinderGeometry(r,r,L,24,1,true,-H,PI);
    if (r < 0.5) g.scale(-1,1,1);
    trough.put(g,[0,0,0],colour,[H,0,0]);
  }
  for (const s of sides) trough.rod([s*0.51,0,-L/2],[s*0.51,0,L/2],0.044,brass);
  for (const l of [-0.36,-0.285,0.255,0.46]) {
    const section = trough.child([0,0,l*L]);
    section.put(new T.CylinderGeometry(0.586,0.586,0.226,22,1,true,-H,PI),[0,0,0],iron,[H,0,0]);
    for (const t of [-0.105,0.105]) section.put(new T.TorusGeometry(0.574,0.028,6,22,PI),[0,0,t],steel,[0,0,PI]);
    if (l < -0.3 || l > 0.4) continue;
    for (const s of sides) {
      section.rod([s*0.526,-0.043,0],[s*0.2,0.53,0],0.085,iron);
      section.rod([s*0.526,-0.043,-0.119],[s*0.526,-0.043,0.119],0.073,brass);
    }
    section.box([0,0.54,0],[0.54,0.136,0.156],iron);
    const [x,y,z] = section.world([0,0.54,0]), head = F.world([0,h+drop+2.87,0])[1];
    links(S,[x,y,z],[x,head,z],0,0.199);
    F.ring([0,h+drop+2.89,(l-0.5)*length],0.3,0.083,steel,H);
  }
  const p = trough.world([0,-0.14,0]);
  const a = F.world([0,0,1]), b = F.world([0,0,0]), yaw = Math.atan2(a[0]-b[0],a[2]-b[2]);
  flow(c,p,0.863,L,yaw,-2.3,pitch-H);
  return trough.world([0,-0.14,L/2-0.036]);
}

// Run the feeding pipe back into the blind arcade. The windlass is borne
// by an oak bracket keyed into the masonry above each vessel.
export function cauldron(c,p,S,X,M,q) {
  const r = q.w/2, h = q.height, hall = p.id === 'casting-hall', { x, y:z } = q;
  const F = M.child([x,p.y,z],q.yaw ?? H); // yaw: which way it faces, if its chute does not come from the west
  firebed(c,F,r*0.87,0.16);
  kettle(c,F,r,h);
  const height = h+1.95, length = q.length ?? (hall ? 6.83 : 4.95), rise = hall ? 1.72 : 1.28, top = height+rise+2.87;
  const arm = F.child([0,0,-0.66]);
  arm.box([0,top,-length/2],[0.54,0.49,length+1],oak);
  arm.box([0,top-0.24,-length/2],[0.58,0.094,length+1],steel);
  arm.box([0,top-1.12,-length+0.24],[1.01,3.54,0.53],iron);
  arm.beam([0,top-2.13,-length],[0,top,-length*0.48],0.31,0.43,oak);
  for (let i=0; i<4; i++) arm.box([0,top,0.16-i*length*0.3],[0.623,0.62,0.192],iron);
  wheel(arm.child([0.36,top-0.32,0],H),0.548);
  arm.rod([-0.36,top-0.32,0],[0.43,top-0.32,0],0.12,steel);
  const nozzle = chute(c,S,arm,length,height,rise);
  pour(c,nozzle,F.world([0.018,0.946*h,0.24]),0.194);
  for (let i=0; i<3; i++) {
    const [a,b,d] = F.world([c.R(-0.78,0.78),0.014,r+c.R(0.15,0.92)]);
    c.mark('soot',a,d,c.R(3.2,6.7),{ y:b });
  }
  if (hall) {
    // A low coal bunker closes the strip between the iron feet and the rail.
    F.box([0,0.48,-3.55],[2.48,0.96,1.9],iron);
    c.solid(x-3.55,z,0.95,1.24);
    vat(c,S,X,F.child([-3.38,0,-1.62]),0.98,2.43);
    F.rod([-1.86,3.58,-0.89],[-3.14,3.13,-1.64],0.17,copper,18);
    F.ring([-3.12,3.135,-1.635],0.187,0.052,brass,[0,1.04,0]);
    pour(c,F.world([-3.11,3.14,-1.62]),F.world([-3.46,2.34,-1.64]),0.102);
  }
}

function vat(c,S,X,F,r,h) {
  const [x,y,z] = F.world([0,0,0]);
  c.solid(x,z,r,r,0,{y,h});
  F.rod([0,0,0],[0,h,0],0.89*r,bronze,32,r);
  for (const j of [0.08,0.16,0.77,0.965]) F.ring([0,j*h,0],r*(0.91+0.11*j),0.051,steel);
  for (let i=0; i<5; i++) {
    const angle = i*TAU/5;
    const leg = F.child([0,0,0],angle);
    leg.box([0,0.29,0.96*r],[0.128,0.67,0.15],iron,[-0.11,0,0]);
    const [X0,Y0,Z0] = leg.world([0,h,0.965*r]), dir = leg.world([0,0,1]);
    X.run(X0,Y0,Z0,[dir[0]-x,dir[2]-z],1.27,[[0,c.R(0.42,1.78),0.144],[0.275,c.R(0.31,0.76),0.055],[-0.415,c.R(0.33,1.02),0.067]],{ join:0.73, deep:0.24 });
  }
  pool(c,[x,y+h+0.031,z],0.846*r);
  c.spill(x+0.5,z,1.63);
}

// Burnt clay courses follow the curve of the dome, with the kiln mouth
// cut before the firebrick arch goes in. Everything below the grate is closed.
export function kiln(c,p,S,M,q) {
  const { x,y:z } = q, y=p.y, yaw=Math.atan2(p.x-x,p.z-z);
  const F=M.child([x,y,z],yaw), R=c.R;
  const profile = h => h <= 3.22 ? 3.07 : 3.07*Math.sqrt(max(0.052,1-((h-3.22)/3.22)**2));
  const brick = [0.62,0.362,0.244];
  const point = (u,v) => { const [a,,d] = F.world([u,0,v]); return [a,d]; };
  const door = c.edge(point(-2.14,2.65),point(2.14,2.65),[sin(yaw),cos(yaw)]);
  const o = { y, w:1.84, spring:2.11, q:0.5, orders:2, t:0.245, deep:0.98, back:0.086, piece:0.27, tone:[0.73,0.46,0.33] };
  const hole = within(2.24,2.08,0.5);
  const course=0.315;
  for (let j=0; j<20; j++) {
    const h = (j+0.5)*course, r = profile(h), n = 4*Math.round(max(3,r*TAU/(4*0.67)));
    const pitch = Math.atan2(profile(j*course)-profile((j+1)*course),course);
    for (let i=0; i<n; i++) {
      const a=(i+(j%2 ? 0 : 0.5))*TAU/n;
      if (h>0.32 && cos(a)>0 && hole(sin(a)*r,h)) continue;
      const [X,,Z] = F.world([sin(a)*(r-0.21),0,cos(a)*(r-0.21)]);
      S.block(X, y+h-0.16*sin(pitch), Z, 2*r*sin(PI/n)-0.023,
        course/cos(pitch)-0.011, 0.46, yaw+a, brick,{pitch:-pitch,b:0.021,jit:0.26});
    }
  }
  jambs(S,door,o);
  arch(S,door,o);
  // Bands are broken either side of the opening. They are picked up by
  // the longer straps, which bend in segments up and over the dome.
  for (const [h,cut] of [[0.18,0],[1.55,0.49],[3.67,0],[4.02,0]]) {
    const rad=profile(h)+0.04;
    const band = new T.TorusGeometry(rad,0.094,7,56,TAU-2*cut);
    F.put(band,[0,h,0],steel,[H,H-cut,0]);
  }
  for (let i=0; i<6; i++) {
    const arm=F.child([0,0,0],(i+0.5)*TAU/6);
    const strap = h => [0,h,profile(h)+0.105];
    for (const [a,b] of [[0.1,3.65],[3.65,4.38],[4.38,5.16],[5.16,5.74],[5.74,6.19],[6.19,6.44]]) {
      arm.beam(strap(a),strap(b),0.29,0.12,iron);
      arm.put(new T.SphereGeometry(0.092,7,5),[0,a,profile(a)+0.158],steel);
    }
    arm.box([0,0.28,3.11],[0.39,0.53,0.197],steel);
  }
  F.rod([0,6.13,0],[0,6.66,0],1.13,steel,28,0.82);
  F.ring([0,6.65,0],0.75,0.112,brass);
  const outlet = new T.CatmullRomCurve3([[0,6.43,0],[0,7.18,0],[0,7.73,-0.48],[0,7.79,-1.87],[0,7.81,-3.75],[0,8.32,-4.32],[0,10.94,-4.38]].map(a => new T.Vector3(...a)));
  F.put(new T.TubeGeometry(outlet,36,0.581,20,false),[0,0,0],copper);
  for (const b of [-1.24,-3.44]) F.ring([0,7.78,b],0.6,0.095,iron,0);
  for (const b of [8.81,10.33,10.82]) F.ring([0,b,-4.38],0.62,0.132,bronze);
  steam(c,F.world([0,10.927,-4.38]),0.491,4.983,true);
  // The back of the chimney has a stone saddle tied to the iron belt.
  for (const s of sides) {
    F.beam([s*0.86,3.6,-2.86],[s*0.36,8.84,-4.32],0.16,0.21,iron);
    F.beam([s*0.91,1.55,-2.89],[s*0.51,7.65,-3.39],0.18,0.21,steel);
  }
  const oven = F.child([0,0.13,2.1]);
  oven.box([0,1.51,-0.85],[2.24,3.13,0.28],soot);
  firebed(c,oven,0.985,0.21);
  for (let i=-3; i<=3; i++) F.rod([0.25*i,0.26,3.056],[0.25*i,1.21,3.071],0.059,iron,9);
  for (const h of [0.334,1.09]) F.box([0,h,3.059],[2.01,0.137,0.18],steel);
  for (const a of [-0.75,0,0.75]) F.put(new T.SphereGeometry(0.077,7,4),[a,1.11,3.141],brass);
  const [fx,,fz] = F.world([0,1.32,3.21]);
  warm(c,fx,y+1.27,fz,1.84);
  c.halo(fx,1.34,fz,3.42,0xff762a);
  c.lamp(fx,1.41,fz,2.25,0xff842a,6.16);
  for (let i=0; i<6; i++) {
    const [a,d] = point(R(-1.25,1.25),R(3.15,5.25));
    c.mark(i%2 ? 'soot':'grit',a,d,R(1.22,3.29),{y});
  }
}
