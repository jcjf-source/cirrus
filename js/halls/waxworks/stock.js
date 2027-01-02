// Stock follows the work. Leave the broad fighting lanes, entrances and
// shutters open. The loose pieces sit beside something that could use them.
import { T, TAU } from '../../gfx.js';
import { H, sides, iron, steel, bronze, brass, oak, tar, pine, ivory, flax } from './forge.js';
import { bench, bundle, frameRack, bobbins } from './carpentry.js';
import { drapedPier, shelf, bank, fumes } from './lights.js';
import { pier, rib } from '../gothic.js';
import { wheel, catchBasin } from './sluice.js';
import { warmer } from './furnaces.js';
import { warmths } from '../trodden.js';

const { PI, sin, cos } = Math;

// A fork, dipper, and skimming pan on a peg rack.
function tools(F) {
  for (const s of sides) {
    F.box([s*1.02,1.37,0],[0.143,2.74,0.197],oak);
    F.box([s*1.02,0.081,0],[0.241,0.162,1.03],pine);
    F.beam([s*1.02,0.115,0.42],[s*1.02,0.823,0],0.108,0.117,tar);
  }
  F.box([0,2.47,0],[2.24,0.238,0.149],pine);
  for (let i=0; i<4; i++) {
    const h=0.43+sin(i*4.125)*0.109, A=F.child([(i-1.5)*0.49,0,0.18]);
    A.rod([0,2.47,-0.2],[0,2.47,0.14],0.048,brass);
    A.ring([0,2.41,0],0.109,0.023,bronze,0,13);
    A.rod([0,2.362,0],[0,1.6,0],0.055,oak);
    A.rod([0,1.68,0],[0,h+0.13,0],0.031,steel);
    if (i===1) {
      for (let j=-1;j<=1;j++) A.rod([0,h+0.16,0],[j*0.131,h-0.22,0.071],0.034,steel,7,0.013);
    } else {
      A.rod([0,h,0],[0,h,0.039],0.186,bronze,18);
      A.ring([0,h,0.049],0.183,0.016,brass,0,19);
      if (i===2) for (let j=0; j<7; j++) {
        const a=TAU*j/7;
        A.rod([sin(a)*0.105,h+cos(a)*0.105,0.041],[sin(a)*0.105,h+cos(a)*0.105,0.055],0.024,iron,7);
      }
    }
  }
}

function basket(F,filled) {
  F.lathe([0,0,0],[[0,0],[0.358,0],[0.443,0.671],[0.406,0.666],[0.307,0.061],[0,0.062]],oak,16);
  for (let j=0; j<16; j++) {
    const a=j*TAU/16;
    F.rod([0.344*sin(a),0.043,0.344*cos(a)],[0.437*sin(a),0.737,0.437*cos(a)],0.022,tar,6);
  }
  for (const h of [0.073,0.461,0.621]) F.ring([0,h,0],0.367+h*0.113,0.033,steel);
  for (const s of sides) F.rod([s*0.421,0.591,0],[s*0.478,0.591,0],0.071,bronze);
  F.put(new T.TorusGeometry(0.46,0.028,6,18,PI),[0,0.605,0],iron,[0.456,0,0]);
  if (filled) for (let i=0;i<7;i++) {
    const angle=TAU*i/7, A=F.child([sin(angle)*0.25,0.182,cos(angle)*0.25],angle);
    A.box([0,0.328,0],[0.17,0.653,0.175],ivory,[0.154,0,0]);
  }
}

function rawStock(c,p,S,X,M) {
  const table=M.child([-23.484,p.y,-8.395],0.78);
  bench(table,3.91,1.741,1.078);
  c.solid(-23.484,-8.395,1.96,0.884,0.78);
  for (let i=0;i<4;i++) for (const t of sides)
    table.box([-1.362+0.537*i,1.274,t*0.332],[0.482,0.391,0.61],ivory,0.03*i,0.053);
  table.box([1.192,1.123,0.052],[1.16,0.101,1.17],tar);
  table.box([1.044,1.366,0],[0.418,0.386,0.506],ivory,0.148,0.061);
  table.box([1.382,1.349,0],[0.056,0.392,0.442],steel,[0,0,-0.18]);
  table.rod([1.407,1.504,0.097],[1.415,1.748,0.689],0.063,oak);
  c.put('hallBarrel',-25.986,-6.492,0.67,1.02);
  c.put('hallLantern',-20.266,-11.89,0.141,0.893);
  c.put('hallBarrel',-1.423,-3.12,0.482,1.19);
  c.put('hallDip',-1.363,-0.989,-H,1.057);
  c.put('hallBarrel',-1.053,1.062,-1.79,0.786);
  c.spill(-2.27,-1.143,1.31);
  c.put('hallWickCandles',-6.381,-10.923,-0.788,1.1,0.341);
  c.put('hallTable',-18.1,12.647,PI,0.916);
  for (const [x,z] of [[-26.64,-1.813],[-26.012,5.391],[-3.769,7.361]]) {
    const F=M.child([x,p.y,z],c.R(-0.48,0.48));
    for (let i=0;i<4;i++) F.ring([0,0.073+0.103*i,0],0.508+0.04*sin(i*3),0.073,flax);
    F.rod([0.255,0.236,0.416],[1.046,0.057,0.882],0.048,flax,8);
  }
  // An unlit loading winch on the far wall.
  const winch=M.child([-26.657,p.y,-3.168],H);
  winch.box([0,1.762,0],[1.568,3.531,0.672],tar);
  winch.rod([0,1.907,0.212],[0,1.907,1.12],0.203,steel);
  wheel(winch.child([0,1.907,0.914]),0.836,true);
  c.solid(-26.657,-3.168,0.829,0.806);
  c.lamp(-21.1,1.7,-10.41,0.71,0xffbc73,5.883);
}

function furnaceFloor(c,p,S,X,M) {
  const hearth=p.id==='receiving-hearth';
  const piles=hearth ?
    [[-36.714,-55.426,1.32],[-40.318,-71.748,0.96],[15.573,-60.932,-1.56],[-21.762,-43.824,PI],[-11.907,-86.478,0]] :
    [[-74.33,-164.583,0.13],[-95.713,-126.341,1.51],[-84.63,-111.689,PI],[-41.63,-133.29,-1.71],[-59.684,-112.352,-2.166]];
  for (const [i,[x,z,a]] of piles.entries()) {
    const F=M.child([x,p.y,z],a);
    if (!i || i===2) {
      // The logs have cut ends, dark bark and a retaining frame.
      for (const s of sides) {
        F.box([s*1.474,0.61,0],[0.163,1.22,1.313],oak);
        F.box([s*1.478,0.118,0],[0.198,0.236,1.576],iron);
        F.box([0,0.09,s*0.411],[3.074,0.18,0.228],tar);
      }
      for(let r=0;r<4;r++) for(let k=0;k<7-r;k++) {
        const P=F.child([(k-(6-r)/2)*0.395,0.361+0.334*r,c.R(-0.19,0.048)],c.R(-0.059,0.059));
        P.rod([0,0,-0.606],[0,0,0.604],0.194,tar,11);
        P.rod([0,0,0.606],[0,0,0.619],0.162,pine,11);
        P.rod([0,0,0.619],[0,0,0.625],0.105,oak,10);
      }
      c.solid(x,z,1.571,0.819,a);
    } else if(i===3) {
      tools(F);
      c.solid(x,z,1.127,0.531,a);
    } else c.put('hallTable',x,z,a,1.046);
    const [u,,v]=F.world([2.31,0,0.06]);
    if (c.lay.shapeOf(u,v)===p) c.put('hallBarrel',u,v,a+0.23,0.967);
    const [A,,D]=F.world([0,0,0.943]);
    c.mark('soot',A,D,5.25);
    c.mark('grit',A,D,3.74);
    if (i!==3) c.spill(A,D,1.351);
  }
  const racks=hearth ?
    [[-3.341,-43.55,PI],[-41.452,-68.57,1.234],[12.88,-55.65,-1.78],[-16.2,-86.716,0]] :
    [[-83.64,-161.77,0.013],[-94.94,-145.69,H],[-95.149,-131.204,H],[-61.43,-110.064,PI],[-46.819,-155.064,-0.86]];
  for (const [i,[x,z,a]] of racks.entries()) {
    if (i%2===0) c.put('hallCandelabra',x,z,a,1.098);
    else c.put('hallRack',x,z,a,1.167);
    const F=M.child([x,p.y,z],a);
    const [a1,,b1]=F.world([-1.141,0,0.245]);
    bank(X,a1,p.y,b1,1.349,1.04,0.193,5,{yaw:a,size:0.111});
    c.spill(x,z,1.428);
  }
}

function east(c,p,S,X,M) {
  if (p.id==='dipping-arcade') {
    // Backlight the pale wicks without putting anything across the two exits.
    for (const [x,z,a,k] of [[31.331,-96.813,0.401,0.919],[34.673,-116.661,0.052,0.985],[51.676,-112.261,0,1.24],[54.923,-141.747,-0.89,1.078]]) {
      c.put('hallCandelabra',x,z,a,k);
      c.spill(x,z,1.032);
      bank(X,x+0.614,p.y,z,1.552,1.374,0.25,6,{size:0.113});
    }
    for (const [x,z,a] of [[33.344,-133.128,H],[33.498,-138.26,H],[56.516,-132.62,-H],[34.227,-125.28,1.331]]) {
      const F=M.child([x,p.y,z],a);
      frameRack(c,F,4.384,x>50 ? 1:2);
      c.solid(x,z,2.199,1.077,a);
      c.spill(x,z+1.13,1.366);
      const [u,,v]=F.world([-2.27,0,0.84]);
      c.put('hallBarrel',u,v,-0.483,0.803);
    }
    c.put('hallTub',31.023,-107.27,0.615,0.862);
    c.put('hallMould',51.957,-103.515,-H,1.05);
    c.put('hallTable',33.854,-146.277,H,1.237);
    c.put('hallDip',39.133,-150.423,0,1.053);
    c.put('hallBarrel',53.225,-146.422,0.524,1.119);
    c.put('hallRack',52.733,-94.857,-H,1.118);
    tools(M.child([46.672,p.y,-87.692],-2.454));
    c.solid(46.672,-87.692,1.114,0.528,-2.454);
    const [x,z]=[49.223,-125.33];
    const T=M.child([x,p.y,z],0.441);
    bench(T,3.83,1.427,0.933);
    for (const s of sides) bundle(T.child([s*0.872,0.935,0.14],0.114*s),4);
    c.solid(x,z,1.913,0.704,0.441);
    for (const [a,b] of [[39,-131.3],[36.5,-119.381],[52.113,-107.342],[48.177,-89.313]]) {
      c.mark('drops',a,b,3.875,{y:p.y+0.02});
      c.spill(a,b,0.784);
    }
  } else if (p.id==='crane-perch') {
    const y=p.y+0.038;
    for (const [x,z,angle] of [[44.811,-268.792,0.812],[57.04,-276.295,0.21],[48.439,-260.669,0.071]]) {
      const F=M.child([x,y,z],angle);
      for(let i=0;i<6;i++) F.ring([0,0.059+i*0.097,0],0.668+0.073*sin(i*1.4),0.068,flax,[H,0,0],24,6);
      const tail = new T.CatmullRomCurve3([[0,0.438,0.733],[0.838,0.113,0.781],[1.244,0.057,0.361],[1.941,0.045,0.792]].map(a=>new T.Vector3(...a)));
      F.put(new T.TubeGeometry(tail,16,0.057,6,false),[0,0,0],flax);
    }
    bobbins(c,p,M,53.796,-278.434,-0.16);
    c.put('hallBarrel',51.704,-278.239,-0.246,1.011,0.032);
    c.put('hallBarrel',52.849,-257.883,0.82,0.954,0.032);
    c.put('hallLantern',50.66,-257.984,-0.311,0.731,0.032);
    c.put('hallDip',62.335,-261.887,0.77,0.989,0.032);
    c.put('hallBarrel',62.996,-263.813,0.699,1.156,0.032);
    c.put('hallRack',60.982,-275.409,-0.652,1.07,0.032);
    c.put('hallCandelabra',44.718,-272.481,0.33,0.898,0.032);
    // Two cleats and a bight of thick rope fixed to the deck.
    for(const s of sides) {
      const Q=M.child([58.211,y,-268+s*3.27],0);
      Q.box([0,0.122,0],[0.812,0.249,0.752],iron);
      Q.rod([0,0.191,0],[0,0.642,0],0.221,bronze);
      Q.rod([-0.58,0.521,0],[0.58,0.521,0],0.095,steel);
      for(let i=0;i<3;i++) Q.ring([0,0.271+0.065*i,0],0.254,0.037,flax);
    }
  }
}

// Each stair cheek is a masonry cupboard let up against the screen. The
// outer step is short enough to see over from the foot of the stair.
function stairLights(c,p,S,X,M,s) {
  const x=10.721*s,z=-362.7, y=p.y, F=M.child([x,y,z]);
  for (const [i,[d,h]] of [[0,2.416],[0.889,1.559],[1.62,0.804]].entries()) {
    const w=4.712-i*0.53;
    S.block(x,y+h/2,z+d,w,h,1.067,0,0.41);
    S.block(x,y+h-0.181,z+d,w+0.163,0.121,1.128,0,0.56);
    S.block(x,y+h-0.043,z+d,w+0.22,0.126,1.231,0,0.68);
    const num=10-i*2;
    for (let j=0;j<num;j++) {
      const a=(j/(num-1)-0.5)*w*0.845, depth=c.R(-0.169,0.256);
      X.candle(...F.world([a,h+0.018,d+depth]),c.R(0.104,0.184),c.R(0.216,1.022));
    }
    X.run(x,y+h+0.03,z+d+0.608,[0,1],w*0.78,
      Array.from({length:10},(_,j)=>[w*(j/13-0.34),c.R(0.147,0.718),c.R(0.043,0.109)]),{deep:0.569,out:0.11,join:0.606});
  }
  c.solid(x,z+0.764,2.372,1.391);
  c.put('hallCandelabra',s*14.181,-362.035,0.33*s,1.327);
  bank(X,x+1.81*s,y,z+1.945,1.891,1.669,0.412,8);
  c.spill(x+1.86*s,z+1.878,1.768);
  c.lamp(s*8.894,2.35,z+0.619,4.1,0xffc177,9);
  // A shallow shrine on the otherwise dark return beyond the outer bay.
  const u=s*(s<0 ? 30.51:25.68);
  shelf(c,S,X,M.child([u,y,-363.716]),4.57,3.742,1.728,7);
  for (const v of [-1.445,1.445]) S.block(u+v,y+1.908,-363.687,0.517,3.802,1.442,0,0.45);
  S.block(u,y+1.593,-363.939,3.621,3.214,0.813,0,0.331);
  c.solid(u,-363.687,1.887,0.817);
  c.lamp(u,4.2,-363.1,2,0xffc27c,6.323);
}

function casting(c,p,S,X,M) {
  const y=p.y;
  fumes(c,p,S,X);
  // The fires and the candles on the string course light the long walls too, from the plinth up to where the soot begins
  for (const s of sides) for (let i=0;i<17;i++) (c.washes ??= []).push([s*34.9,y+(i%4===1 ? 6.8:5.4),-361+i*3.2,i%4===1 ? 6:3.2]);
  for (const s of sides) {
    stairLights(c,p,S,X,M,s);
    catchBasin(c,M,12*s,-312,0,2.8,true);
    catchBasin(c,M,12*s,-358,PI,2.8);
    for (const [x,z,w] of [[14.217,-310.087,1.461],[14.633,-358.332,1.887],[8.998,-311.138,1.149]]) {
      bank(X,x*s,y,z+c.R(-0.25,0.31),w,1.276,0.119,7,{size:0.078});
      c.spill(x*s,z,1.213);
    }
  }
  // Between the kettles are the covered brass skimmers, receiving racks
  // and cold wax. They are kept behind the line of the pouring spouts.
  for (const [x,z,a] of [[-33.41,-328.878,1.193],[-33.674,-344.122,1.759],[-32.811,-359.626,0.56]]) {
    c.put('hallBarrel',x,z,a,1.024);
    c.put('hallBarrel',x+0.147,z-1.202,-a,0.891);
    tools(M.child([x-0.163,y,z+1.55],a));
    c.solid(x-0.163,z+1.55,1.134,0.519,a);
    c.mark('soot',x+1.412,z,4.767);
  }
  c.put('hallTable',-32.109,-312.313,H,1.06);
  c.put('hallTub',-32.568,-314.282,H,1.082);
  c.put('hallLantern',-31.052,-310.71,0.791,0.94);
  for (const [x,z,a,k] of [[33.695,-337.169,-H,1.149],[32.791,-353.425,-1.985,1.285],
    [32.723,-318.227,0.436,1.098],[-32.077,-326.147,1.24,0.976]]) {
    c.put('hallCandelabra',x,z,a,k);
    bank(X,x+sin(a)*0.873,y,z+cos(a)*0.873,2.378,1.85,0.319,7,{yaw:a,size:0.114});
    c.spill(x,z,1.529);
  }
  // The isolated column is the buttress of the upper gallery. Tie it
  // back into its bay and carry the wax down over the capital.
  const q=c.lay.items.get('hall-pier-east');
  rib(S,[q.x,y+q.height-0.034,q.y],[36.45,y+q.height-0.033,q.y],
    {n:14,w:0.711,d:0.869,peak:y+13.708,tone:0.561});
  drapedPier(c,S,X,q.x,y,q.y,q.height,q.w/3,-H);
  c.solid(q.x-1.073,q.y,0.78,1.111);
  c.put('hallRack',33.307,-341.239,-H,1.232);
  c.put('hallTub',33.153,-333.812,-H,1.109);
  c.put('hallBarrel',33.357,-332.422,-0.774,0.93);
  c.put('hallTable',32.75,-316.134,-H,1.036);
  c.put('hallDip',32.595,-356.209,-1.964,1.014);
  c.put('hallBarrel',33.782,-321.814,-1.164,1.11);
  // The finished tapers stand in tiers along the open side, behind the rail and between the piers, where the whole hall sees them burn. Their light
  // lies over the floor as far as the channel
  const clipped=c.edge([29,-364],[35,-357],[-0.76,0.65]);
  for (const [i,[a,b,yaw]] of [[35,-351,-H],[35,-335,-H],[35,-319,-H]].entries()) {
    const F=M.child([a,y,b],yaw), n0=[sin(yaw),cos(yaw)];
    for (const [j,[v,h]] of [[0.75,1.3],[1.45,2.05],[2.15,2.8]].entries()) {
      const w=4.1-j*0.3, n=8-j, [x,,z]=F.world([0,0,-v]);
      S.block(x,y+h/2-0.02,z,w,h-0.1,0.72,yaw,0.42); S.block(x,y+h-0.04,z,w+0.14,0.12,0.82,yaw,0.64,{b:0.03});
      for (let k=0;k<n;k++) X.candle(...F.world([((k+c.R(0.3,0.7))/n-0.5)*(w-0.2),h+0.02,-v+c.R(-0.12,0.16)]),c.R(0.1,0.18),c.R(0.3,0.8)*(k%3===i%3 ? 1.5:1),{fire:1.1});
      const [u,,d]=F.world([(i-1.5)*0.3,0,-v+0.41]); X.run(u,y+h+0.03,d,n0,w*0.72,Array.from({length:9},(_,k)=>[w*0.62*(k/8-0.5),c.R(0.25,0.62),c.R(0.05,0.1)]),{deep:0.5,out:0.1,join:0.7});
    }
    const [x,,z]=F.world([0,0,2.4]); c.lamp(x,3.1,z,3.8,0xffbd70,13);
  }
  // In the blind corner the wall comes down close behind the rail. Three shelves stand out from it there, over the head of whoever walks by
  for (const [u,h,w] of [[-3,2.45,2.5],[0,3.75,2.7],[3,2.45,2.5]]) {
    const [x,z]=clipped.at(u,0.12); shelf(c,S,X,M.child([x,y,z],clipped.yaw),w,h,1.1,9); c.lamp(x-0.7,h+0.7,z+0.6,2.2,0xffbd70,8);
  }
  for (const [x,z,k] of [[30,-335,5],[28.6,-357,7],[24,-352,5],[22.5,-343,4.4],[22.5,-330,4],[29,-322,5],[21,-359.5,5]]) (c.washes ??= []).push([x,y+2.7,z,k]);
  // and it climbs the blind wall of the corner behind them
  for (const [u,h,k] of [[-2,4.6,6],[2,4.6,6],[0,7.4,5]]) { const [x,z]=clipped.at(u,0.2); (c.washes ??= []).push([x,y+h,z,k]); }
  warmths(c.w,y,[[27.5,-335,17,46,0.8,0],[23,-351,17,20,0.7],[21,-322,14,18,0.5]],0xffa850);
  // Cold moulds on the southern rim. Nothing here rises above 70 cm.
  for (let i=0;i<3;i++) {
    const F=M.child([-(14.597+i*1.957),y,-307.284-i*0.067],c.R(-0.13,0.15));
    F.box([0,0.083,0],[1.802,0.166,1.36],tar);
    for(const s of sides) {
      F.box([0,0.304,s*0.58],[1.786,0.379,0.161],oak);
      F.box([s*0.813,0.304,0],[0.145,0.383,1.221],oak);
      for(const k of sides) F.box([s*0.578,0.307,k*0.572],[0.125,0.429,0.202],steel);
    }
    for(let j=0;j<5;j++) {
      const h=c.R(0.238,0.301);
      F.rod([-0.7,h,0.187*(j-2)],[0.697,h,0.187*(j-2)],0.097,i===1 ? ivory:bronze);
    }
  }
  for (const [x,z] of [[-11.93,-307.316],[6.098,-308.027],[14.493,-308.374],[28.624,-361.013]]) {
    bank(X,x,y,z,2.156,1.428,0.121,9,{size:0.081});
    c.spill(x,z,1.451);
  }
}

function distribution(c,p,S,X,M) {
  const y=p.y;
  catchBasin(c,M,16,-215,H,2.6);
  catchBasin(c,M,-12,-190,0,2.6);
  warmer(c,M,-44.042,-222.372,1.286,0.347);
  warmer(c,M,-44.139,-207.952,1.163,-0.172);
  for (const [i,[x,z,a]] of [[-43.576,-225.521,1.091],[-43.825,-204.771,2.16],
    [-26.532,-243.564,0.116],[2.773,-243.516,-0.192],[20.416,-221.282,-1.483],
    [18.949,-206.991,-2.287],[-33.97,-193.2,2.54],[-1.763,-186.627,PI]].entries()) {
    if (i===2 || i===5) {
      tools(M.child([x,y,z],a));
      c.solid(x,z,1.129,0.531,a);
    } else if (i===3 || i===6) c.put('hallCandelabra',x,z,a,1.221);
    else if (i===4 || i===7) c.put('hallTable',x,z,a,1.18);
    else {
      c.put('hallBarrel',x,z,a,0.943);
      c.put('hallTub',x+1.43,z,a,0.894);
    }
    c.mark('soot',x,z,3.176);
    c.spill(x,z,1.451);
  }
  for (const [x,z,a] of [[-45.094,-218.724,1.37],[-44.926,-211.51,1.723],[-18.342,-243.583,-0.437],
    [-6.922,-243.252,0.792],[20.746,-217.468,-H],[21.087,-212.751,-1.345],[-14.68,-186.604,2.35]]) {
    bank(X,x,y,z,2.903,1.448,c.R(0.151,0.368),7,{yaw:a,size:0.119});
    c.spill(x,z,1.378);
  }
}

export function stock(c,p,S,X,M) {
  if (p.id==='casting-hall') casting(c,p,S,X,M);
  if (p.id==='sluice-crossing') distribution(c,p,S,X,M);
  east(c,p,S,X,M);
  if (p.id==='tallow-loft') rawStock(c,p,S,X,M);
  if (p.id==='receiving-hearth' || p.id==='rendering-kilns') furnaceFloor(c,p,S,X,M);
}
