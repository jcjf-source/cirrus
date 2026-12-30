// The direction of work is legible in the ground. Broad stone barrows
// run down the aisles. The thinner bronze races carry the dark braid.
import { age } from '../ground.js';
import { cartway, grate, panel, stamp, cover } from '../waxworks/paving.js';
import { H, sides, bronze, steel, tar } from '../waxworks/forge.js';
import { groove, rose } from './inlay.js';
import { cord } from './cordage.js';
import { polar } from './court.js';

const { hypot, atan2, PI, sin, cos }=Math;
const paths={
  'stair-foot':[[136,10.69,131,-1,4.211],[130.75,-1.02,118.72,-6.491,4.784]],
  'first-winding':[[89.861,-19.575,56,-28,6.048],[56,-28,22.052,-30.21,5.621],
    [56,-28,60.377,-51.944,4.844],[56,-28,45.29,-7.548,3.83]],
  'rope-gallery':[[-9.255,-31.787,-96.771,-31.748,5.846],[-96.604,-31.492,-103.47,-43.287,4.678]],
  'waxed-spool':[[-58,10,-58,16.509,2.936],[-58,20,-58,27.538,3.24]],
  'western-winch':[[-122,-80,-126,-98,4.709],[-126,-98,-111.324,-108.42,4.371],
    [-126,-98,-142.072,-98,3.68]],
  'drying-balcony':[[63.492,-83.11,66,-105,4.1],[66,-105,41.911,-116.184,5.396],
    [66,-105,82.447,-118.454,3.043],[66,-105,77.471,-90.342,3.016]],
  'tower-gallery':[[53.289,-186.562,66,-192,4.722],[66,-192,55.77,-201.607,5.407],
    [66,-192,74,-192,3.491]],
  'west-winder-hall':[[-89.52,-194.11,-96.4,-214,4.215],[-96.4,-214,-78.313,-228.249,6.027],
    [-96.4,-214,-117.886,-213.74,4.789]],
  'nave-return-gate':[[-66.27,-321.919,-81.33,-344,5.033]],
};
const rims={
  'stair-foot':[[131,-1,4.923]], 'first-winding':[[56,-28,8.78]],
  'waxed-spool':[[-58,22,6.985]], 'western-winch':[[-126,-98,9.647]],
  'drying-balcony':[[66,-105,5.529],[82.447,-118.454,4.121]],
  'tower-gallery':[[66,-192,9.825]], 'west-winder-hall':[[-96.4,-214,7.878]],
};
const passages={
  'rope-yard':[['yard-to-tower',4.478],['yard-to-winder',4.118],
    ['winch-to-yard',5.276],['balcony-to-yard',5.138]],
  'sister-wick-court':[[-35.5,-285.73,5.312],[5.37,-248.809,5.471],[-41.94,-249.724,5.175]],
};
function walk(M,path,y,r=.078) {
  cord(M,path.map(([x,z,h])=>[x,y+(h??.032),z]),r,tar);
}

function circles(c,p,S,M) {
  const yard=p.id==='rope-yard', { x,y,z }=p;
  const r=yard?14.02:11.91;
  if(yard) {
    // A run changes direction just inside the stair mouth. Its two
    // halves are taken off the same landing point as the bridge cable.
    for(const [id,w] of passages[p.id]) {
      const b=c.lay.road(id);
      const out=c.lay.P[b.a]===p, s=out?b.s0:b.s1, elbow=out?b.A:b.C;
      const end=b.A.map((q,i)=>q+s*b.d[i]);
      const f=atan2(elbow[0]-x,elbow[1]-z), dx=sin(f), dz=cos(f);
      const start=[x+dx*(r+.041),z+dz*(r+.041)];
      cartway(S,[x+dx*(r-.161),z+dz*(r-.161)],elbow,w,y,{tone:.47});
      cartway(S,elbow,end,w,y,{tone:.47});
      groove(M,start,elbow,y,.362);
      groove(M,elbow,end,y,.43);
      cover(M,elbow[0],y+.043,elbow[1],.571,f);
      const ferrule=M.child([start[0],y,start[1]],f);
      ferrule.box([0,.051,.203],[.841,.086,.388],steel);
      for(const t of sides) ferrule.rod([t*.315,.081,.204],[t*.315,.112,.204],.046,bronze,7);
    }
  } else for(const [a,b,w] of passages[p.id]) {
    const f=atan2(a-x,b-z);
    cartway(S,[a,b],[x+sin(f)*(r-.187),z+cos(f)*(r-.187)],w,y,{tone:.47});
  }
  rose(c,p,S,M,yard);
  if (yard) {
    // The old channels are capped at the rose, so no bar crosses the inlay.
    for(const s of sides) {
      const v=z+s*(r+.053);
      cartway(S,[x,v],[x,z+s*28.68],3.09,y,{tone:.416});
      groove(M,[x,v],[x,z+s*28.543],y,.531);
      for(const a of [-1,1]) {
        const X=x+s*17.591,Z=z+a*18.521;
        panel(S,X,Z,y,4.85,5.668,1.746);
        grate(M,X+s*1.372,y,Z-a*.713,H,2.46,1.118);
        c.mark('ledger',X-s*1.176,Z-a*1.102,2.384,{yaw:s*.127});
        c.mark('grit',X+1.861,Z+2.066,3.736);
      }
      for(const t of [-1,1]) {
        const X=x+s*30.27, Z=z+t*4.127;
        cover(M,X,y,Z,t>0?1.152:.872,s);
        c.mark('crack',X-1.713,Z,4.941);
      }
    }
    panel(S,x,z,y,26.82,24.631,9.41);
    panel(S,x,z,y,27.138,24.949,9.601);
    groove(M,[-59.021,-142],[-46.055,-142],y,.283);
    groove(M,[-17.945,-142],[-5,-142],y,.283);
  } else {
    // The main terrace is made of concentric courses with separate
    // joints from the round inlay. Two drain keys in each quadrant.
    for (const u of [16.087,16.57,24.319,24.673]) {
      for(let j=0;j<64;j++) {
        const a=360*(j+.5)/64;
        if([-38.5,122,-121].some(t=>Math.abs(((a-t+540)%360)-180)<174/u)) continue;
        const [b,,d]=polar(p,a,u);
        S.block(b,y-.036,d,2*u*Math.tan(PI/64)-.012,.111,.161,-a*PI/180,.369,{b:.01});
      }
    }
    for (const a of [-163,-91,-15,24,73,103,154]) {
      const [b,,d]=polar(p,a,20.526);
      const f=-a*PI/180;
      grate(M,b,y,d,f,1.567,.747);
      c.mark('crack',b+.682,d-.273,4.573);
      c.mark('dust',b-.8,d+.531,6.631);
    }
    walk(M,[[6.181,-266.18],[4.022,-266.513],[2.751,-265.342],[3.329,-262.948],
      [1.225,-260.513],[-2.614,-259.863],[-2.372,-256.442],[-.338,-254.575],[2.628,-251.61],[4.87,-249.248]],y,.091);
  }
}

function aisle(c,p,S,M) {
  const y=p.y;
  for(const [x,d,n] of [[-22.761,4.117,12],[-48.923,3.561,9],[-85.117,5.075,16]]) {
    stamp(S,x,y,-31.771,d,n);
    cover(M,x,y+.017,-31.771,d*.211,n);
  }
  for(const [a,b] of [[-9.496,-20.736],[-24.871,-47.017],[-50.781,-82.475],[-87.655,-96.372]]) {
    for (const s of sides) groove(M,[a,-31.77],[b,-31.77],y,.216,s*1.676);
  }
  // The feeder tracks converge at the western return, then take the
  // stair. The last span is visible against the darker floor of the bay.
  const joint=[-97.374,-32.14], end=[-103.717,-43.428];
  for(const s of sides) groove(M,[-96.372,-31.77+s*1.676],joint,y,.247);
  groove(M,joint,end,y,.43);
  cover(M,joint[0],y+.042,joint[1],.718,0);
  walk(M,[[-94.737,-33.432],[-96.652,-33.116],[-97.493,-32.709],
    [-98.916,-34.884],[-101.219,-39.053],end],y+.021,.088);
  for (let i=0;i<9;i++) {
    const x=-94+i*9;
    for (const s of sides) {
      const z=s<0?-37.366:-25.93;
      panel(S,x,z,y,4.119,2.497,.926);
      if(i%2===(s<0?1:0)) {
        c.mark('ledger',x-.38,z,2.018,{yaw:H});
        c.mark('dust',x+1.325,z-.616,4.793);
      } else grate(M,x+c.R(-1.25,1.421),y,z,H,1.87,.8);
    }
    c.mark('drops',x+c.R(-1.383,1.722),-35.084,3.021,{y:y+.014});
  }
  walk(M,[[-9.38,-29.881],[-17.265,-29.643],[-21.782,-28.572],[-24.428,-29.228],
    [-30.831,-30.173],[-47.615,-29.594],[-48.728,-28.136],[-50.686,-27.671],[-51.415,-29.946],
    [-55.342,-30.383],[-66.871,-29.174],[-71.219,-27.337],[-75.189,-27.745]],y,.084);
}

function lower(c,p,S,M) {
  const y=p.y;
  panel(S,56,-28,y,21.23,16.814,6.64);
  panel(S,56,-28,y,21.663,17.258,6.831);
  panel(S,56,-28,y,12.117,10.76,3.463);
  for(const [x,z,t] of [[39.1,-19.5,H],[55.53,-14.191,-.14],[70.57,-18.836,.593],
    [69.725,-41.488,-.38],[50.57,-40.891,.117],[35.534,-35.231,H]]) {
    grate(M,x,y,z,t,2.397,1.076);
    c.mark('drops',x+1.183,z+.763,3.764);
    c.mark('crack',x-1.66,z,4.875);
  }
  for(const [a,b] of [[[22.22,-30.301],[51.58,-28.697]],[[60.278,-27.101],[89.816,-19.617]],
    [[56.832,-32.288],[60.277,-51.944]]]) groove(M,a,b,y,.472);
  walk(M,[[89.817,-18.371],[84.366,-16.491],[81.654,-13.721],[78.361,-10.637,.711],
    [77.842,-10.57,1.093],[77.521,-11,.948],[77.722,-11.41,.723],[76.382,-14.174],
    [70.823,-20.311],[62.597,-24.851],[60.446,-27.35],[59.738,-30.528],[59.363,-35.061],
    [59.638,-44.481],[60.276,-51.955]],y,.083);
  cover(M,56,y,-28,1.538,1);
  for(const [x,z,w] of [[28.613,-26.647,1.107],[74.87,-24.944,.84],[56.587,-36.773,.681]]) cover(M,x,y,z,w,x);
}

export function flags(c,p,S,M) {
  const {id,x,y,z}=p, discs=rims[id]??[];
  const skip=(x,z)=>discs.some(([a,b,d])=>hypot(a-x,b-z)<d*.5-.04);
  if(passages[id]) circles(c,p,S,M);
  for(const [a,b,u,v,w] of paths[id]??[]) cartway(S,[a,b],[u,v],w,y,{tone:id==='rope-gallery'?.784:.491,skip});
  for(const [a,b,w] of discs) stamp(S,a,y,b,w,Math.round(w*2.706));
  if(id==='first-winding') lower(c,p,S,M);
  if(id==='rope-gallery') aisle(c,p,S,M);
  if(id==='stair-foot') {
    panel(S,x,z,y,10.053,10.821,4.944);
    cover(M,131,y,-1,1.087,1.612);
    grate(M,126.167,y,4.079,.689,2.193,.805);
    c.mark('ledger',136.6923,.63,2.941,{yaw:.446});
    c.mark('drops',134.127,-6.927,3.619);
  }
  if(id==='drying-balcony') {
    for (const [a,b,t] of [[55,-104,1.203],[72.5,-94,.056],[76,-112,-.52],[61,-122,H]]) {
      grate(M,a,y,b,t,2.745,.852);
      c.mark('ledger',a+1.804,b+.635,1.845,{yaw:t});
    }
    panel(S,66,-105,y,17.051,15.846,6.635);
    panel(S,66,-105,y,16.663,15.517,6.422);
    groove(M,[63.567,-83.217],[65.591,-102.344],y);
    groove(M,[63.316,-106.272],[41.797,-116.303],y);
    cover(M,66,y,-105,.737,2);
    cover(M,82.447,y,-118.454,1.157,5);
    groove(M,[68.277,-106.837],[81.512,-117.696],y,.202);
    groove(M,[67.7,-102.817],[77.121,-90.807],y,.217);
  }
  if(id==='western-winch') {
    panel(S,x,z,y,12.816,13.219,6.008);
    for(const s of sides) {
      grate(M,x+s*7.922,y,z+s*7.348,H,2.6,1.077);
      c.mark('ledger',x+s*8.641,z-s*4.386,2.473,{yaw:H*s});
    }
    groove(M,[-122.078,-80.13],[-124.973,-93.29],y);
    groove(M,[-122.031,-100.758],[-111.404,-108.437],y);
    cover(M,x,y,z,1.633,3);
  }
  if(id==='west-winder-hall') {
    for(const s of sides) {
      grate(M,-96.656+s*7,y,-214.185+s*4.741,.81,2.714,.988);
      c.mark('ledger',-96+s*2.292,-215.61+s*9.775,2.512);
    }
    panel(S,-98,-214,y,13.055,13.113,3.371);
    groove(M,[-89.53,-194.069],[-95.082,-210.273],y,.373);
    groove(M,[-93.344,-216.438],[-78.348,-228.176],y,.418);
  }
  if(id==='tower-gallery') {
    cover(M,66,y,-192,1.321,5);
    for(const s of sides) c.mark('ledger',64+s*5.673,-192+s*5.744,2.439,{yaw:-.761});
  }
  if(id==='waxed-spool') {
    for(const s of sides) {
      c.mark('ledger',-58+s*4.032,20,2.012,{yaw:s*.53});
      c.mark('drops',-58+s*1.139,26.41,2.418);
    }
    cover(M,x,y,z,.747,0);
  }
  age(c,p,{each:52,much:.79,keep:passages[id]?[[x,z,13]]:[]});
}
