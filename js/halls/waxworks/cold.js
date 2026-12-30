// The rooms where the wax has cooled. The banks of small two-piece moulds
// have real negative space cut into their faces and a dark backing board.
import { T, TAU } from '../../gfx.js';
import { H, sides, iron, steel, bronze, brass, oak, pine, tar, clay, ivory, flax, soot } from './forge.js';
import { bench, bundle } from './carpentry.js';
import { blaze } from './molten.js';

const { sin, cos, PI } = Math;

function mould() {
  const shell = new T.Shape();
  shell.moveTo(-0.247,0);
  shell.lineTo(-0.247,0.697);
  shell.lineTo(-0.19,0.855);
  shell.quadraticCurveTo(0,1.049,0.19,0.855);
  shell.lineTo(0.247,0.697);
  shell.lineTo(0.247,0);
  shell.closePath();
  const right = [[0.018,0.44],[0.043,0.081],[0.109,0.081],[0.094,0.22],
    [0.131,0.43],[0.097,0.554],[0.116,0.658],[0.138,0.553],[0.139,0.407],
    [0.183,0.383],[0.184,0.547],[0.161,0.709],[0.139,0.73],[0.047,0.769],
    [0.05,0.787],[0.081,0.827],[0.068,0.883],[0.041,0.903]];
  const loop = [...right,...[...right].reverse().map(([x,y])=>[-x,y])];
  const hollow = new T.Path(loop.map(([a,b])=>new T.Vector2(a,b)));
  hollow.closePath();
  shell.holes.push(hollow);
  return new T.ExtrudeGeometry(shell,{depth:0.109, bevelEnabled:false, curveSegments:5});
}

function rack(c,A,geometry,tiers) {
  const h=1.09*tiers+0.376;
  for (const s of sides) {
    A.box([s*1.892,h*0.5,0],[0.167,h,1.64],oak);
    A.box([s*1.89,0.17,0],[0.222,0.34,1.96],tar);
  }
  A.box([0,h*0.5,-0.658],[3.72,h,0.12],tar);
  for (let j=0; j<=tiers; j++) {
    const y=0.25+j*1.09;
    A.box([0,y,0],[3.92,0.147,1.661],pine);
    A.box([0,y,0.81],[3.95,0.088,0.086],bronze);
    if (j===tiers) break;
    for (let i=0; i<6; i++) {
      const m=A.child([(i-2.5)*0.593,y+0.073,c.R(0.28,0.53)],c.R(-0.09,0.099));
      m.box([0,0.405,-0.105],[0.466,0.81,0.22],(j+i)%7===2 ? ivory : tar,0,0);
      m.put(geometry,[0,0,0],(j+i)%4 ? clay : ivory);
      for (const b of [0.172,0.71]) for (const s of sides)
        m.box([0.239*s,b,-0.018],[0.074,0.066,0.297],steel,0,0);
    }
  }
}

// The broken-off hands on the lower shelf retain their casting collars.
function hand(F, s) {
  F.rod([0,0.107,-0.33],[0,0.107,0.058],0.129,ivory,13,0.159);
  F.ring([0,0.116,-0.271],0.129,0.025,clay,0,15);
  F.put(new T.SphereGeometry(0.177,12,9).scale(1,0.64,1.25),[0,0.11,0.118],ivory);
  for (let i=0; i<4; i++) {
    const x=(i-1.5)*s*0.079, len=[0.178,0.229,0.207,0.149][i];
    F.rod([x,0.093,0.209],[x*1.24,0.13,0.22+len],0.047,ivory,8,0.032);
    F.put(new T.SphereGeometry(0.033,7,5),[x*1.24,0.13,0.22+len],ivory);
  }
  F.rod([-s*0.131,0.093,0.051],[-s*0.258,0.143,0.231],0.066,ivory,9,0.048);
}

export function mouldRoom(c,p,X,M) {
  const g=mould();
  for (let i=1; i<16; i++) {
    const a=TAU*i/16, x=p.x+cos(a)*10.62, z=p.z+sin(a)*10.62, yaw=-H-a;
    const tiers=sin(a)>0.34 || cos(a)>0.7 ? 1 : 3;
    rack(c,M.child([x,p.y,z],yaw),g,tiers);
    c.solid(x,z,1.966,1.116,yaw,{ y:p.y, h:1.09*tiers+0.376 });
  }
  const F=M.child([p.x,p.y,p.z]);
  const table=F.child([-5.4,0,-3],0.798);
  bench(table,3.83,1.49,0.845);
  c.solid(p.x-5.4,p.z-3,1.91,0.74,0.798);
  for (let i=0; i<3; i++) hand(table.child([0.095+i*0.673,0.847,c.R(-0.22,0.07)],c.R(-0.49,0.56)), i%2 ? 1 : -1);
  // A separated mould on the bench. The hinges face the viewer, and
  // the thumb of a half-cast hand lies across the broken clay rim.
  const pair=table.child([-0.971,0.846,0.016],-0.141);
  for(const s of sides) {
    const half=pair.child([s*0.295,0,0.472],s*0.108);
    half.box([0,0.032,-0.472],[0.512,0.063,0.948],tar);
    half.put(g,[0,0.061,0],s===1 ? clay : ivory,[-H,0,0]);
    for(const t of [0.049,0.688]) half.box([s*0.228,0.112,-t],[0.086,0.148,0.062],bronze);
  }
  for (const t of [-0.161,0.27]) pair.rod([0,0.069,t-0.118],[0,0.069,t+0.119],0.064,brass);
  hand(pair.child([0.238,0.163,0.25],0.202),-1);
  const [u,,v]=table.world([-1.221,0,0.821]);
  X.run(u,p.y+0.847,v,[sin(0.798),cos(0.798)],0.819,[[0.284,0.244,0.082],[0,0.73,0.116],[-0.153,0.353,0.079]],
    {join:0.66,deep:0.537,out:0.056});
  c.spill(u,v,0.906);
  c.mark('drops',u+0.59,v,3.743);
  for (const [x,z,h] of [[-1.72,0.24,1.103],[1.671,-0.083,0.84],[0,-1.73,1.42]]) {
    F.rod([x,0,z],[x,0.14,z],0.401,bronze,18,0.338);
    F.ring([x,0.14,z],0.34,0.031,brass);
    X.candle(...F.world([x,0.14,z]),0.194,h,{fire:1.21});
    c.solid(p.x+x,p.z+z,0.401,0.401,0,{ y:p.y,h:h+0.14 });
    c.spill(p.x+x,p.z+z,0.81);
  }
  c.lamp(p.x,1.28,p.z,1.25,0xffbd75,4.12);
}

// Only two fires stand on the cool, open landing. Hand-bound bundles on
// trestles form a stack which is low enough to see and step around.
export function cooling(c,p,S,X,M) {
  for (const [x,z] of [[31.36,-181.29],[52.32,-194.71]]) {
    const F=M.child([x,p.y,z]);
    c.solid(x,z,0.81,0.81);
    F.lathe([0,0,0],[[0,0],[0.776,0],[0.801,0.13],[0.59,0.23],[0.422,0.398],[0.37,0.67],[0.2,0.87],
      [0.194,2.01],[0.416,2.067],[0.38,2.162],[0.73,2.27],[0.828,2.572],[0.86,2.682],[0.72,2.69],[0.605,2.36],[0,2.33]],bronze);
    for (const [r,h] of [[0.411,0.63],[0.255,0.924],[0.229,1.84],[0.646,2.28],[0.867,2.65]]) F.ring([0,h,0],r,0.059,brass);
    for (let i=0; i<8; i++) {
      const arm=F.child([0,0,0],TAU*i/8);
      arm.beam([0,0.123,0.67],[0,1.17,0.14],0.106,0.12,iron);
      arm.rod([0,2.39,0.724],[0,2.878,0.85],0.077,iron,7,0.013);
    }
    blaze(c,x,p.y+2.457,z,0.947);
    c.smoke(x,2.9,z,1.74);
    c.mark('soot',x,z,3.67);
  }
  for (const [x,z,a] of [[33.25,-176.82,0.958],[39.98,-197.33,0.34],[57.12,-180.13,-1.86]]) {
    const table=M.child([x,p.y,z],a);
    bench(table,3.27,1.48,0.94);
    for (const s of sides) for (const d of sides)
      bundle(table.child([s*0.786,0.941,d*0.337],c.R(-0.06,0.06)),c.R()<0.5 ? 3 : 4);
    c.solid(x,z,1.62,0.75,a);
  }
}
