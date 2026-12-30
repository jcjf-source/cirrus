import { T, TAU } from '../../gfx.js';
import { links } from '../wax.js';
import { H, sides, iron, steel, oak, tar, pine, bronze, brass, flax } from './forge.js';
import { wheel, studs } from './sluice.js';

const { cos, sin, PI, sqrt } = Math;

// A timber deck built in front of the chain hoist. The cut ends follow the
// inside of the stone kerb. Iron straps carry the wear of the loads.
export function wharf(c,p,M) {
  const F=M.child([p.x,p.y,p.z]);
  for (let i=-20; i<=20; i++) {
    const z=i*0.541, r=sqrt(11.56**2-(Math.abs(z)+0.27)**2);
    const n=Math.ceil(r/3.21), width=2*r/n;
    for (let j=0; j<n; j++) {
      const x=(j-(n-1)/2)*width;
      F.box([x,-0.052,z],[width-0.02,0.183,0.528],i%5 ? oak : tar,0,0.017);
      for (const s of sides) {
        const X=x+s*(width/2-0.19);
        F.rod([X,0.034,z],[X,0.048,z],0.039,steel,6);
      }
    }
  }
  for (const s of sides) {
    F.box([0,0.039,s*2.38],[22.17,0.065,0.214],steel);
    F.box([-1.64,0.049,s*2.38],[17.46,0.078,0.091],iron);
    F.box([-3.31,0.022,s*6.19],[0.19,0.114,8.91],bronze);
  }
  for (let i=0; i<7; i++) c.mark('soot',p.x+c.R(-6,6),p.z+c.R(-7,7),c.R(2,5),{y:p.y+0.046});
}

// A basket beyond the balustrade, far enough out that neither it nor its
// four slings can catch on the coping. It has its own bottom and fittings.
function sling(c,S,X,F,hook) {
  F.rod([0,0,0],[0,0.19,0],1.29,oak,22);
  for (let i=0; i<18; i++) {
    const A=F.child([0,0,0],TAU*i/18);
    A.box([0,0.57,1.21],[0.39,1.046,0.091],i%3 ? oak : pine);
  }
  for (const t of [0.15,0.94]) F.ring([0,t,0],1.26,0.076,iron);
  for (const s of sides) for (const d of sides) {
    const p=F.world([0.89*s,0.97,0.89*d]);
    links(S,p,hook,0,0.145);
  }
  for (let i=0; i<9; i++) {
    const p=F.world([0.89*cos(i*TAU/9),0.19,0.89*sin(i*TAU/9)]);
    X.candle(...p,c.R(0.085,0.14),c.R(0.97,1.48),{flow:false});
  }
}

export function crane(c,p,S,X,M,q) {
  const { x,y:z } = q, F=M.child([x,p.y,z],H);
  const n=14, r=q.w/2;
  for (let i=0; i<n; i++) {
    const a=i*TAU/n, d=r*cos(PI/n)-0.408;
    S.block(x+sin(a)*d,p.y+0.584,z+cos(a)*d,r*2*sin(PI/n)-0.013,1.168,0.816,a,0.59);
  }
  F.rod([0,1.1,0],[0,1.38,0],2.03,iron,36,1.986);
  studs(F,1.85,1.371,26,0.086,steel);
  for (const h of [1.38,1.49,1.62]) F.ring([0,h,0],1.33,0.087,h===1.49 ? brass : steel);
  F.rod([0,1.3,0],[0,1.65,0],1.37,bronze,28);
  F.box([0,4.78,0],[0.68,6.38,0.74],oak);
  for (const y of [1.89,2.66,4.41,5.78,7.66]) F.box([0,y,0],[0.784,0.237,0.824],iron);
  for (const s of sides) {
    // Two spars, with bearings rather than a visually unsupported pulley.
    F.beam([s*0.53,4.51,-4.01],[s*0.53,7.65,9.34],0.31,0.416,pine);
    F.beam([s*0.51,2.04,0],[s*0.51,6.63,5.48],0.269,0.323,oak);
    F.beam([s*0.5,1.73,1.12],[s*0.464,4.86,0],0.258,0.29,oak);
    F.beam([s*0.5,1.78,-1.12],[s*0.47,5.02,0],0.259,0.293,oak);
    F.beam([s*0.52,5.36,-0.13],[s*0.51,7.83,-0.14],0.25,0.33,iron);
    F.beam([s*0.53,7.54,-0.13],[s*0.53,4.75,-3.11],0.174,0.215,tar);
    F.box([s*0.51,2.59,-0.61],[0.16,1.73,0.23],iron);
    F.box([s*0.53,7.62,9.14],[0.37,0.61,0.59],steel);
    F.rod([s*0.53,7.82,0],[s*0.53,7.67,9.14],0.06,flax,8);
    for (const [h,t] of [[1.98,0],[5.4,0],[6.6,5.33],[7.54,9.14]]) {
      F.rod([0,h,t],[s*0.764,h,t],0.131,iron);
      F.rod([s*0.686,h,t],[s*0.796,h,t],0.204,brass,8);
    }
    F.box([0,3.79,-3.308+s*0.539],[1.85,1.64,0.137],iron);
    F.box([s*0.716,3.72,-3.32],[0.18,1.64,1.35],steel);
  }
  F.box([0,3.011,-3.306],[1.86,0.231,1.53],iron);
  for (let i=0; i<3; i++) {
    const [a,b,d]=F.world([0,3.351+i*0.384,-3.34]);
    S.block(a,b,d,1.603,0.368,1.185,H,0.62);
  }
  F.rod([-1.41,3.15,-0.64],[1.41,3.15,-0.64],0.221,steel);
  F.rod([-0.83,3.15,-0.64],[0.83,3.15,-0.64],0.52,oak,20);
  for (let i=-5; i<=5; i++) F.ring([i*0.124,3.15,-0.64],0.54,0.068,flax,H,18,6);
  wheel(F.child([-1.11,3.15,-0.64],-H),1.021,true);
  wheel(F.child([0,7.61,9.14],H),0.425);
  wheel(F.child([-0.02,7.75,-0.08],H),0.426);
  F.rod([0,3.14,-1.168],[0,7.79,-0.497],0.067,flax,9);
  F.rod([0,8.16,-0.12],[0,8.01,9.14],0.069,flax,9);
  const hook=F.world([0,3.1,9.53]);
  F.ring([0,3.097,9.538],0.24,0.076,bronze,0);
  links(S,hook,F.world([0,7.58,9.523]),0,0.25);
  sling(c,S,X,F.child([0,-0.68,9.53],0.36),hook);
}
