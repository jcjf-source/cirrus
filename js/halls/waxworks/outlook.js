// A single landmark seen from two sides. The arcade looks north-east
// across the cloud to its lantern. The gallery looks back to the south.
import { closeArea } from '../pack.js';
import { T, TAU } from '../../gfx.js';
import { boulder } from '../stone.js';
import { pier, rib } from '../gothic.js';
import { islet } from '../ruins.js';
import { cloud as bank, mist as vapour } from '../air.js';

const { sin, cos } = Math;

export function watchtower(c) {
  const name='east candle tower', { S,X }=c.area(name);
  const x=134.272, z=-236.51, y=-18.447;
  const stone=[0.331,0.32,0.343];
  S.part('adrift',()=>{
    boulder(S,[x,y-18,z],[15.73,25.44,13.871],96,stone,{detail:8});
    boulder(S,[x+6.501,y-12,z+6.12],[9.88,16.531,9.087],88,stone,{detail:6});
  });
  const drum=(a,b,r0,r1,tone=0.49,n=12)=>{
    S.add(new T.CylinderGeometry(r1,r0,b-a,n),[x,(a+b)*0.5+y,z],{tone,size:5.3});
  };
  drum(-6,0,8,10);
  drum(-0.1,1,10.44,10.44);
  drum(1,15,8.117,6.613,0.37);
  drum(14.5,15.6,7.26,7.612,0.51);
  drum(15.6,27.4,5.914,5.375,0.41);
  drum(26.7,27.6,5.658,7.057,0.446);
  drum(27.6,28.5,7.182,7.182,0.575);
  // Flying buttresses and the eight arches of the lantern.
  const count=8, points=[];
  for (let i=0;i<count;i++) {
    const a=TAU*i/count;
    const at=(r,h)=>[x+sin(a)*r,y+h,z+cos(a)*r];
    const [u,,v]=at(5.693,28.5), top=y+35.713;
    pier(S,u,v,{y:y+28.5,h:7.3,r:0.611,n:4,yaw:a,tone:0.53});
    points.push([u,top,v]);
    const [a0,,b0]=at(8.314,1);
    S.block(a0,y+6.783,b0,2.34,11.629,2.18,a,0.395);
    S.block(...at(8.328,12.702),2.635,0.57,2.463,a,0.561);
    S.add(new T.CylinderGeometry(0.073,1.262,5.493,6),at(8.328,15.684),{tone:0.412});
    S.block(...at(6.267,20.112),1.066,12.724,1.539,a,0.391,{pitch:-0.142});
    S.block(...at(6.804,15.183),1.187,7.82,1.76,a,0.472,{pitch:-0.563});
    X.candle(...at(4.764,28.5),0.494,c.R(2.761,4.582),{flow:false,fire:2.572});
    X.candle(x+sin(a+TAU/16)*6.532,y+15.6,z+cos(a+TAU/16)*6.532,0.246,c.R(0.988,1.946),{flow:false,fire:1.89});
    const [mx,my,mz]=at(5.423,32.031);
    c.halo(mx,my-c.base,mz,5.9,0xffb04d);
  }
  for (let i=0;i<count;i++) {
    rib(S,points[i],points[(i+1)%count],{peak:y+39.216,d:0.754,w:0.939,n:12,q:0.697});
  }
  drum(38.747,39.431,6.645,6.861,0.461);
  drum(39.403,40.142,6.351,5.662,0.619);
  drum(40.098,44.618,5.662,3.191,[0.231,0.198,0.172],8);
  drum(44.47,45.125,3.42,3.232,0.542,8);
  drum(45.02,56.037,3.11,0.183,0.31,8);
  drum(55.89,58.678,0.313,0.08,0.55);
  closeArea(c,name);
}

// Dark second walls, fallen stairs and patches of vapour. Give each group
// its own bounds so rocks at the start are culled by the final gallery.
const remains=[
  [-64,-12,-18,0.744,14.28,14.732,0],[42,-8.387,-26,-0.246,8.069,11.418,3],
  [-103,-6,-55,1.07,19.21,21.53,1],[75,-10.531,-69,-0.741,11.881,15.91,0],
  [-119,-16,-203,0.752,16.63,23.249,0],[97,-11.786,-165,-0.821,13.796,10.726,2],
  [28,-15,-231,-0.672,9.878,10.481,3],[-89,-17,-248,0.32,15.066,19.446,1],
  [95,-8.468,-307,-0.471,18.076,18.697,0],[-87,-6.794,-334,1.119,11.021,16.81,2],
  [78,-11.13,-367,-1.17,10.061,15.369,1],[125,-5.071,-401,-0.928,16.874,27.712,0],
  [-74,-14.256,-421,0.402,12.812,15.156,3],[-39,-16.381,-522,0.51,13.64,16.735,1],
  [65,-14.553,-480,-1.374,15.713,18.835,2],[26,-9,-559,-0.327,20.631,22.938,0],
];

// The opaque cloud sea is at -30 m. Keep every feathered edge above it
// or the sea cuts a straight horizontal line across the mist.
function cloud(c,x,y,z,w,h,colour,opacity) {
  bank(c,x,y,z,w,Math.min(h,2*(y+29.4)),colour,opacity);
}
function mist(c,x,y,z,w,h,colour,opacity) {
  vapour(c,x,y,z,w,Math.min(h,2*(y+29.4)),colour,opacity);
}

export function islets(c,sites) {
  const { R }=c;
  for (const [j,[x,y,z,yaw,w,h,kind]] of sites.entries()) {
    const id='last walls '+j, {S}=c.area(id);
    islet(c,S,x,y,z,yaw,{w,h,kind,k:R(1.127,1.71),seed:61+j,tone:0.364});
    if (j%3) S.part('adrift',()=>{
      const d=R(2.14,5.87);
      boulder(S,[x+w*R(0.53,1.12),y-R(0,9),z+R(4,13)],[d,d*R(1.01,2.368),d*R(0.85,1.41)],
        98+j,0.322,{detail:5});
    });
    closeArea(c,id);
    if (!c.w.fit) {
      cloud(c,x,y-4.943,z+3.168,w*R(2.814,3.479),h*1.371,0x7987a3,0.66);
      mist(c,x+R(-9,9),y-1.113,z+4.16,w*2.547,h*1.131,0x6a80a7,0.34);
    }
  }
}

export function horizon(c) {
  const { R }=c;
  islets(c,remains);
  if (c.w.fit) return;
  // Layer translucent banks so a clear edge has depth when moving.
  for (let i=0;i<=14;i++) {
    const z=12-39.687*i;
    const a=i%2 ? -1:1;
    for (const side of [-1,1]) {
      const x=side*R(53,84)-((z<-80&&z>-207) ? 13:0);
      cloud(c,x,R(-13,-7),z+R(-10,10),R(64,121),R(21,39),
        side===a ? 0x96acc6:0x72839e,side===a ? 0.61:0.48);
    }
    if (i%2) mist(c,R(-48,42),-14.71,z,134,28.47,0x697b9b,0.47);
  }
  for (const [x,z,w] of [[98,-209,69],[103,-257,87],[117,-295,65],[-23,-504,71],[8,-544,87],[20,-514,59]]) {
    cloud(c,x,R(-10.1,-3.037),z,w,R(20.7,32.418),0xa5bed3,0.57);
  }
}
