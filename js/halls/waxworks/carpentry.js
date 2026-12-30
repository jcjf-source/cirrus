// Timber furniture is built on its actual feet. A rack is a row of joints
// carrying two rods, with individual loops, wicks and tapers hanging from them.
import { T, TAU } from '../../gfx.js';
import { links } from '../wax.js';
import { H, sides, iron, steel, brass, bronze, ivory, oak, tar, pine, flax, clay, soot } from './forge.js';
import { wheel } from './sluice.js';

const { sin, cos, PI } = Math;
const upright = [H,0,0];

export function bench(F,w,d,h) {
  const tall = h > 0.9, leg = tall ? 0.18 : 0.136;
  for (const s of sides) {
    for (const t of sides) {
      const a=s*(w*0.5-0.24), b=t*(d*0.5-0.22);
      F.box([a,(h-0.11)/2,b],[leg,h-0.11,leg],oak);
      F.box([a,0.067,b],[leg+0.05,0.134,leg+0.05],iron);
      F.rod([a,h-0.2,b],[a,h-0.2,b+0.114*t],0.046,brass,7);
    }
    F.box([s*(w/2-0.242), h-0.179,0],[0.169,0.168,d-0.13],tar);
    F.box([0,h-0.218,s*(d/2-0.25)],[w-0.32,0.145,0.136],oak);
    if (tall) F.box([0,0.272,s*(d/2-0.22)],[w-0.34,0.143,0.146],oak);
  }
  for (let i=0; i<4; i++) F.box([0,h-0.066,(i-1.5)*d/4],[w,0.132,d/4-0.009],i===2 ? oak : pine);
}

function tray(F,w,d) {
  F.box([0,0.055,0],[w,0.11,d],soot);
  const n=Math.round(w/0.31), m=Math.round(d/0.31);
  for (let i=0; i<=n; i++) F.box([(i/n-0.5)*w,0.111,0],[0.046,0.109,d+0.052],steel,0,0.008);
  for (let j=0; j<=m; j++) F.box([0,0.106,(j/m-0.5)*d],[w,0.109,0.05],iron,0,0.008);
  for (const s of sides) F.ring([s*w*0.5,0.085,0],0.115,0.023,bronze,H,12);
}

export function bundle(F, n=3, r=0.069) {
  let h=0;
  for (let j=0; j<n; j++) {
    for (let i=0; i<n-j; i++) {
      const z=(i-(n-j-1)/2)*r*1.96, x=0.064*cos(i*5+j);
      F.rod([x-0.69,h+r,z],[x+0.68,h+r,z],r,ivory,9,0.93*r);
      F.rod([x+0.68,h+r,z],[x+0.76,h+r,z],0.012,flax,5);
    }
    h += r*1.7;
  }
  for (const s of sides) F.ring([s*0.386,r*n*0.71,0],r*n*0.91,0.027,tar,H,17);
}

export function castingTables(c,p,X,M,q) {
  const front = q.id === 'hall-moulds-south', count = front ? 2 : 3;
  const F=M.child([q.x,p.y,q.y],front ? 0 : -H), h=front ? 0.465 : 1.16;
  for (let i=0; i<count; i++) {
    const A=F.child([(i-(count-1)/2)*3,0,0]);
    bench(A,2.95,front ? 2.06 : 2.27,h);
    if (front) {
      tray(A.child([0,h,0],i ? 0.03 : -0.09),2.55,1.48);
      continue;
    }
    if (i===2) bundle(A.child([0.36,h,0.52],0.26),4);
    if (i===0) tray(A.child([0.07,h,0.47],-0.011),2.26,0.88);
    for (let k=0; k<10+i*2; k++) {
      const t=2.36*(k%6/5-0.5);
      const pos=A.world([t+c.R(-0.061,0.061),h,-0.79+Math.floor(k/6)*0.358]);
      X.candle(...pos,c.R(0.079,0.188),c.R(0.23,0.99),{ burn:k%4!==3 });
    }
    const [x,y,z]=A.world([0,h,1.12]);
    X.run(x,y,z,[-1,0],1.79,[[-0.56,0.49,0.08],[-0.26,0.68,0.064],[0,0.41,0.09],[0.43,0.25,0.04]],{ deep:0.288 });
  }
}

export function frameRack(c,F,w,rows=2) {
  const height=rows===2 ? 2.56 : 1.56;
  const oakHeight=height-0.09;
  for (const s of sides) {
    const x=s*(w/2-0.27);
    F.box([x,0.09,0],[0.225,0.18,2.14],pine);
    F.box([x,oakHeight/2,0],[0.188,oakHeight,0.207],oak);
    for (const t of sides) {
      F.beam([x,0.12,0.864*t],[x,0.86,0],0.125,0.135,oak);
      F.rod([x,0.304,0.635*t],[x+0.115*s,0.304,0.635*t],0.049,iron);
      F.box([x,0.09,0.928*t],[0.241,0.19,0.084],iron);
    }
    F.box([x,oakHeight-0.15,0],[0.23,0.161,0.252],iron);
  }
  F.box([0,0.213,0],[w-0.31,0.202,0.154],oak);
  for (let j=0; j<rows; j++) {
    const h=height-0.202-1.072*j;
    const rod=F.child([0,h,0.108]);
    rod.rod([-w/2,0,0],[w/2,0,0],0.066,pine,10);
    for (const s of sides) {
      rod.rod([s*(w/2-0.18),0,0],[s*(w/2-0.09),0,0],0.107,steel);
      rod.rod([s*(w/2-0.289),0,0],[s*(w/2-0.289),0,0.122],0.046,brass);
    }
    const count=Math.floor((w-0.84)/0.234);
    for (let i=0; i<count; i++) {
      if ((i+3*j)%13===9) continue; // one taper already taken off the rod
      const x=(i/(count-1)-0.5)*(w-1.05), t=c.R(0.56,0.825), r=c.R(0.059,0.082);
      const drop=rod.child([x,0,0],[c.R(-0.06,0.06),0,c.R(-0.031,0.031)]);
      drop.ring([0,0,0],0.081,0.016,flax,H,9,4);
      drop.rod([0,-0.049,0],[0,-0.23,0],0.013,flax,5);
      drop.lathe([0,-0.183,0],[[0,-t],[r*0.83,-t+0.049],[r,-t*0.88],[r*0.84,-0.061],[0,0]],ivory,9);
    }
  }
}

export function dipping(c,p,M,q) {
  const F=M.child([q.x,p.y,q.y],H);
  for (let i=0; i<4; i++) {
    frameRack(c,F.child([4.5*(i-1.5),0,0]),4.34);
    c.spill(q.x+0.26,q.y+4.5*(i-1.5),c.R(0.83,1.52));
  }
}

function bin(F,n) {
  const h=0.2+0.375*n;
  for (let i=0; i<6; i++) F.box([0,0.073,0.48*(i-2.5)],[2.98,0.146,0.468],oak);
  for (const s of sides) {
    for (const t of sides) F.box([s*1.432,h/2,t*1.416],[0.139,h,0.151],iron);
    for (const v of [0.24,0.53,h-0.092]) {
      F.box([s*1.46,v,0],[0.087,0.177,2.99],steel);
      F.box([0,v,s*1.443],[2.931,0.172,0.096],steel);
    }
    for (let j=-1; j<=1; j++) {
      F.box([s*1.454,h/2,j*0.742],[0.162,h,0.115],iron);
      F.box([j*0.742,h/2,s*1.426],[0.117,h,0.162],iron);
    }
    F.ring([1.55,h-0.28,s*0.752],0.13,0.028,bronze,H,16);
  }
  for (let i=0; i<n; i++) {
    const row=F.child([0,0.318+i*0.375,0],(i%2)*H);
    for (let j=0; j<3; j++) for (let k=0; k<4; k++) {
      if (i===n-1 && n<5 && (j*3+k)%4===1) continue;
      row.box([(j-1)*0.858,0,(k-1.5)*0.661],[0.832,0.359,0.64],ivory,0,0.086);
    }
  }
}

export function loft(c,p,S,M,q) {
  const F=M.child([q.x,p.y,q.y]);
  [5,3,4].forEach((n,i)=>bin(F.child([0,0,3.18*(i-1)]),n));
  for (const s of sides) {
    F.box([-1.24,3.31,4.71*s],[0.47,6.62,0.4],oak);
    F.beam([-1.24,4.9,4.71*s],[-1.24,6.29,3.3*s],0.252,0.241,pine);
    for (const h of [0.41,4.68,6.02]) F.box([-1.24,h,4.71*s],[0.54,0.19,0.49],iron);
  }
  F.box([-1.24,6.35,0],[0.5,0.48,10.18],pine);
  F.box([-0.26,6.38,0],[3.51,0.32,0.4],oak);
  F.beam([-1.24,6.31,2.36],[0.684,6.31,0.068],0.162,0.208,iron);
  F.beam([-1.24,6.31,-2.36],[0.684,6.31,-0.068],0.162,0.208,iron);
  F.rod([0.42,6.28,0],[0.42,6.28,0.53],0.134,steel);
  wheel(F.child([0.42,6.28,0.342]),0.51);
  for (const s of sides) {
    const low=F.world([0.2,2.64,0.3]);
    links(S,low,F.world([s*0.43+0.42,6.29,0.31]),0.023,0.172);
    links(S,F.world([0.21,1.48,s*1.41]),low,0.129,0.146);
  }
  F.ring([0.2,2.629,0.32],0.201,0.051,bronze,0);
}

// The unlit wicks are visible against a lime-washed backing. Individual
// lengths of braid loop over the rail and gather into hanks at the bottom.
function curtain(c,S,F,w) {
  for (const s of sides) {
    F.box([s*(w/2-0.16),2.17,0],[0.23,4.34,0.32],oak);
    F.box([s*(w/2-0.16),0.111,0],[0.36,0.222,1.39],tar);
    F.beam([s*(w/2-0.16),2.56,0.081],[s*(w/2-0.16),4.21,0.66],0.145,0.155,iron);
    F.box([s*(w/2-0.16),4.08,0.365],[0.23,0.258,0.96],pine);
    F.box([s*(w/2-0.16),4.06,0.68],[0.301,0.353,0.329],steel);
  }
  F.box([0,1.89,-0.285],[w-0.33,3.76,0.22],clay);
  F.box([0,0.42,0.068],[w-0.19,0.81,1.11],tar);
  F.box([0,0.835,0.068],[w,0.094,1.25],pine);
  F.rod([-w/2,4.11,0.63],[w/2,4.11,0.63],0.116,oak,13);
  const n = Math.floor(w/0.313);
  for (let j=1; j<n-1; j++) {
    const x=(j/(n-1)-0.5)*(w-0.73), h=c.R(0.43,0.91)+0.31*sin(j*1.25);
    const dy=1.25+h;
    const rail=F.child([x,4.11,0.647]);
    const loop=rail.ring([0,0,0],0.15,0.038,j%4 ? tar : flax,H,13,5);
    S.fit?.hung.push({what:'wick',of:loop.of,p:rail.world([0,0,0])});
    for (let k=0; k<3; k++) {
      const a=TAU*k/3;
      const points=Array.from({length:22},(_,i)=>{
        const t=i/21, u=a+9.42*t;
        return new T.Vector3(0.048*cos(u)+0.02*t, -0.124-(dy+0.61)*t,0.052*sin(u)-t*0.09);
      });
      rail.put(new T.TubeGeometry(new T.CatmullRomCurve3(points),20,0.045,5,false),[0,0,0],k===1 ? tar : soot);
      rail.rod([0,-dy-0.72,-0.087],[0.073*cos(a),-dy-0.936,-0.073+0.065*sin(a)],0.046,soot,6,0.017);
    }
    for (const h of [0.29,dy+0.6]) rail.rod([0,-h,-0.03*h],[0,-h-0.118,-0.03*h],0.106,flax,10);
  }
}

export function bobbins(c,p,M,x,z,yaw) {
  const F=M.child([x,p.y,z],yaw);
  for (const s of sides) {
    const B=F.child([s*0.54,0,0]), h=s<0 ? 1.31 : 0.827;
    B.rod([0,0,0],[0,h,0],0.157,oak,12);
    for (const t of [0,h-0.21]) B.rod([0,t,0],[0,t+0.09,0],0.505,pine,22);
    B.rod([0,0.085,0],[0,h-0.193,0],0.406,tar,18);
    for (let y=0.142; y<h-0.208; y+=0.069) B.ring([0,y,0],0.393,0.042,soot,[H,0,0],18,5);
  }
  c.solid(x,z,1.042,0.48,yaw);
}

export function wicks(c,p,S,M) {
  for (const e of c.edges(p.id)) {
    if (e.L<12 || e.n[1]>0.5) continue;
    const [x,z]=e.at(0,-1.08), width=e.L-4.04;
    const F=M.child([x,p.y,z],e.yaw);
    curtain(c,S,F,width);
    c.solid(x,z,width/2,0.694,e.yaw);
    const [a,b] = e.at(-width/2-0.785,-1.42);
    c.put('hallLantern',a,b,e.yaw,0.817);
    c.spill(a,b,0.971);
  }
  bobbins(c,p,M,-57,-259.32,0);
  bobbins(c,p,M,-47,-293.5,-0.29);
  bobbins(c,p,M,-43.8,-267.66,H);
  c.put('hallBarrel',-60.47,-260.54,1.4,1.1);
  c.put('hallTable',-63.21,-264.18,1.896,1.034);
  c.put('hallCandelabra',-43.71,-286.91,0.27,1.16);
}
