// The upper galleries have finished tapers, above the smoke of the works.
// There are no other flames beyond the bridge to the final octagon.
import { T, TAU } from '../../gfx.js';
import { pier, rib } from '../gothic.js';
import { links } from '../wax.js';
import { H, sides, bronze, steel, iron, brass, ivory, oak, copper } from './forge.js';
import { drapedPier, bank } from './lights.js';
import { wheel, studs } from './sluice.js';

const { sin, cos, PI } = Math;

function handrail(M,e) {
  const F=M.child([e.x,e.y,e.z],e.yaw), n=Math.round(e.L/6.5);
  for (let i=0;i<n;i++) {
    const B=F.child([((i+0.5)/n-0.5)*e.L,0,0]);
    B.box([0,1.117,0],[e.L/n-0.516,0.086,0.283],bronze);
    for (const s of sides) {
      B.rod([0.272-e.L/n/2,1.14,s*0.135],[e.L/n/2-0.272,1.14,s*0.135],0.035,brass,8);
      B.box([0,0.904,s*0.19],[e.L/n-0.507,0.053,0.057],copper);
    }
  }
  for(let i=0;i<=n;i++) {
    const Q=F.child([(i/n-0.5)*e.L,1.46,0]);
    Q.box([0,0.034,0],[0.642,0.083,0.638],bronze);
    Q.lathe([0,0.065,0],[[0.287,0],[0.208,0.071],[0.184,0.123],[0.121,0.194],[0,0.232]],brass,8);
  }
}

function east(c,p,S,X,M) {
  const y=p.y,x=41.88,z=-384;
  pier(S,x,z,{y,h:7.015,r:0.921,tone:0.58});
  rib(S,[x,y+6.96,z],[47.45,y+6.96,z],{peak:y+10.7,w:0.657,d:0.782,tone:0.63});
  drapedPier(c,S,X,x,y,z,7.015,0.921,-H);
  c.solid(x-1.057,z,0.84,1.164);
  const rack=M.child([40.06,y,-398.347],-0.13);
  rack.box([0,0.318,0],[4.174,0.635,1.191],oak);
  rack.box([0,0.692,0],[4.268,0.15,1.318],bronze);
  for (const s of sides) rack.box([s*1.848,0.382,0],[0.118,0.765,1.241],iron);
  for(let i=0;i<9;i++) X.candle(...rack.world([(i-4)*0.42,0.767,c.R(-0.19,0.19)]),0.129,c.R(0.55,1.725));
  c.solid(40.06,-398.347,2.121,0.651,-0.13);
  c.put('hallDip',44.814,-393.591,-H,1.018);
  c.put('hallTable',44.703,-390.593,-H,1.047);
  c.put('hallLantern',32.127,-376.062,-2.956,0.784);
  for(const [a,b] of [[31.017,-375.517],[44.6,-386.841],[40.994,-397.511]]) {
    bank(X,a,y,b,2.512,1.531,0.177,7,{size:0.099});
    c.spill(a,b,1.401);
  }
  c.mark('drops',41.63,-391.738,4.66);
}

// A chain windlass and its pawl are fixed to the side overlooking the pots.
function west(c,p,S,X,M) {
  const x=-42.747,y=p.y,z=-376.749, F=M.child([x,y,z],H);
  for (const s of sides) {
    F.box([0,0.132,s*0.599],[2.821,0.26,0.338],oak);
    F.box([0,1.05,s*0.586],[0.482,2.117,0.258],oak);
    F.box([0,1.773,s*0.586],[0.549,0.584,0.332],iron);
    for (const t of sides) {
      F.beam([1.172*t,0.141,s*0.575],[0,1.546,s*0.56],0.207,0.224,steel);
      F.rod([1.136*t,0.23,s*0.574],[1.136*t,0.318,s*0.574],0.105,brass,8);
    }
  }
  F.rod([0,1.65,-1.01],[0,1.65,1.417],0.186,iron);
  F.rod([0,1.65,-0.428],[0,1.65,0.428],0.549,oak,18);
  for(let j=0;j<8;j++) F.ring([0,1.65,(j-3.5)*0.11],0.553,0.059,iron,0);
  for(const s of sides) F.ring([0,1.65,0.399*s],0.708,0.103,bronze,0);
  wheel(F.child([0,1.65,1.218]),1.175,true);
  F.rod([0,1.65,1.323],[0,1.65,1.53],0.094,brass);
  F.beam([-1.074,0.156,0.581],[-0.547,1.291,0.465],0.123,0.131,iron);
  F.box([-0.532,1.224,0.445],[0.176,0.189,0.193],bronze);
  links(S,F.world([0.13,0.096,0.307]),F.world([0.474,1.912,0.307]),0.116,0.091);
  for(let j=0;j<5;j++) F.ring([0.213,0.112+0.076*j,0.051],0.454,0.056,iron);
  c.solid(x,z,1.627,1.498,H);
  c.put('hallBarrel',-44.814,-378.968,1.46,0.87);
  c.put('hallCandelabra',-44.651,-382.241,H,1.195);
  c.put('hallTable',-44.69,-391.43,H,1.119);
  c.put('hallRack',-39.224,-398.544,0,1.191);
  c.put('hallMould',-30.921,-375.217,PI,0.931);
  for(const [a,b] of [[-44.49,-383.317],[-41.862,-397.379],[-32.847,-375.144]]) {
    c.spill(a,b,1.36);
    bank(X,a,y,b,1.756,1.418,0.21,7,{size:0.115});
  }
  c.mark('soot',x+1.3,z-0.831,5.13);
  c.mark('ledger',-37.41,-378.791,2.728);
}

// Newly cast, so the wax is straight, mostly clean and much taller
// than the remnants at the working end of the hall.
function candleRow(c,p,S,X,M,x,z,w,n,a,scale) {
  const y=p.y,F=M.child([x,y,z],a);
  for (const [b,h,d,sw,tone] of [[0,0.192,1.63,0.36,0.654],[0.182,0.427,1.348,0,0.461],[0.584,0.152,1.543,0.217,0.728]]) {
    S.block(x,y+b+h/2,z,w+sw,h,d,a,tone);
  }
  c.solid(x,z,w*0.5+0.103,0.758,a);
  const step=(w-1.031)/(n-1);
  F.box([0,0.607,0.684],[w+0.037,0.047,0.162],bronze);
  for(let j=0;j<n;j++) {
    const u=step*(j-(n-1)*0.5), d=c.R(-0.065,0.065);
    const Q=F.child([u,0.735,d]);
    const end=j===0 || j===n-1;
    const h=scale*(end ? 2.48 : c.R(1.34,2.092));
    Q.lathe([0,0,0],[[0,0],[0.394,0],[0.423,0.072],[0.335,0.118],[0.384,0.171],[0.409,0.224],[0,0.224]],bronze,16);
    Q.ring([0,0.207,0],0.401,0.031,brass,[H,0,0],18,5);
    X.candle(...Q.world([0,0.222,0]),0.233,h,{cool:0.63,fire:1.256,flow:end});
    if (j%3===0) {
      const [U,V,W]=F.world([u,0.745,0.759]);
      X.run(U,V,W,[sin(a),cos(a)],0.637,[[-0.2,0.389,0.055],[0,0.618,0.077],[0.13,0.336,0.051]],
        {out:0.133,deep:0.531,join:0.717});
    }
  }
  const [u,,v]=F.world([0,0,1.146]);
  c.spill(u,v,1.134);
  c.lamp(x,2.394,z,1.54,0xffc98b,5.438);
}

function lights(c,p,S,X,M) {
  for(const s of sides) {
    candleRow(c,p,S,X,M,9.18*s,-435.298,6.64,6,0,1);
    candleRow(c,p,S,X,M,17.892*s,-435.509,7.806,8,0,0.817);
    candleRow(c,p,S,X,M,28.527*s,-426.133,7.21,7,-s*H,1.117);
    candleRow(c,p,S,X,M,12.032*s,-414.518,5.826,5,PI,0.78);
    // Stubs of the previous casting at the foot of the plinths.
    for(const [a,b] of [[5.389,-435.232],[15.471,-414.296],[27.898,-421.422]]) {
      bank(X,s*a,p.y,b,1.672,1.44,0.274,6,{size:0.101});
      c.spill(s*a,b,1.172);
    }
    c.mark('drops',s*9.921,-433.901,3.317);
    c.mark('ledger',s*4.716,-416.248,2.781,{yaw:s*0.171});
  }
}

export function galleries(c,p,S,X,M) {
  if (p.id==='first-lights') lights(c,p,S,X,M);
  else if (p.id==='west-gallery') west(c,p,S,X,M);
  else if (p.id==='east-gallery') east(c,p,S,X,M);
  else return;
  const e=c.edges(p.id).find(e=>e.n[1]>0.99 && e.L>15);
  handrail(M,e);
}

export function lastTaper(c,p,S,X,M,q) {
  const {x,y:z}=q,y=p.y,F=M.child([x,y,z]);
  const body=[[0,0],[0.919,0],[0.94,0.114],[0.866,0.172],[0.826,0.19],[0.831,0.217],[0.573,0.463],
    [0.546,0.55],[0.589,0.631],[0.612,0.688],[0.604,0.744],[0.733,0.878],[0.752,0.949],[0.742,0.975],[0,0.975]];
  F.lathe([0,0,0],body,bronze,40);
  for (const [r,h] of [[0.922,0.108],[0.796,0.249],[0.601,0.698],[0.749,0.923]]) F.ring([0,h,0],r,0.036,brass,[H,0,0],40);
  studs(F,0.876,0.172,24,0.041,steel);
  for(let j=0;j<12;j++) {
    const Q=F.child([0,0,0],j*TAU/12);
    Q.rod([0,0.241,0.813],[0,0.51,0.571],0.048,copper,7,0.032);
    Q.rod([0,0.751,0.621],[0,1.074,0.728],0.064,brass,8,0.009);
  }
  X.candle(x,y+0.975,z,0.342,q.height-0.975,{burn:true,flow:true,fire:1.57});
  // A run follows every change of section in the socket down to the flags.
  for(const a of [-0.825,-0.736,-0.639,0.234,0.363,0.458,2.294]) {
    const Q=F.child([0,0,0],a), k=c.R(0.037,0.093);
    const line=[[0,1.126,0.359],[0,1.008,0.523],[0,0.995,0.755],[0,0.871,0.747],
      [0,0.677,0.624],[0,0.528,0.554],[0,0.196,0.852],[0,0.102,0.941],[0,0.046,1.066],[0,0.037,1.275]];
    for(let j=1;j<line.length;j++) {
      Q.rod(line[j-1],line[j],k,ivory,8,j===line.length-1 ? 1.47*k:k);
      Q.put(new T.SphereGeometry(k,7,5),line[j-1],ivory);
    }
  }
  c.spill(x,z+0.783,1.591);
  c.spill(x-0.974,z,0.849);
  c.lamp(x,2.464,z,2.37,0xffc977,6.738);
  // The socket carries the same eight divisions as the floor of the terrace.
  for (const r of [1.424,1.67,2.103]) {
    const g=new T.TorusGeometry(r,0.045,6,56,PI*1.753);
    g.rotateZ(-PI*0.381).rotateX(H);
    F.put(g,[0,0.041,0],r===1.67 ? steel:bronze);
  }
  for(const s of sides) for(let j=0;j<3;j++) {
    const u=s*(3.34-j*0.351),v=-475.35+j*2.361;
    S.block(u,y+0.017,v,1.673,0.09,2.149,0,0.584,{b:0.036});
    c.mark(j===1 ? 'ledger':'crack',u,v,1.591,{y:y+0.069,yaw:s*c.R(0.086,0.441)});
  }
}
