// A single landmark seen from two sides. The arcade looks north-east
// across the cloud to its lantern. The gallery looks back to the south.
import { closeArea } from '../pack.js';
import { boulder } from '../stone.js';
import { islet } from '../ruins.js';
import { cloud as bank, mist as vapour } from '../air.js';

const { sin, cos } = Math;

export function watchtower(c) {
  // Ignace's Candle Tower, the model of its own turnaround. It is turned so
  // the arcade and the east gallery both see its lit tiers from one side.
  const name='east candle tower', { S }=c.area(name);
  const x=134.272, z=-236.51, y=-18.447, k=2.05, yaw=-1.1;
  const at=(a,b,d)=>[x+k*(cos(yaw)*a+sin(yaw)*d),y+k*b,z+k*(cos(yaw)*d-sin(yaw)*a)];
  const stone=[0.331,0.32,0.343];
  S.part('adrift',()=>{
    boulder(S,[x,y-10.2,z],[24,22,24],96,stone,{detail:8});
    for(const s of [-1,1]) {
      const [a,,d]=at(s*10.6,0,0);
      boulder(S,[a,y-6.9,d],[13.6,15.8,13.2],92+s*4,stone,{detail:6});
    }
  });
  c.put('lampTower',x,z,yaw,k,y-c.base);
  for(const s of [-1,1]) {
    const [a,,d]=at(s*4.7,0,0);
    c.put('lampFlank',a,d,yaw+(s<0?Math.PI:0),k,y-c.base);
  }
  c.far.push([x,z,37]);
  for(const [a,h,d,r] of [[0,24.4,2.4,8],[-1,19.6,3.4,8],[1.6,15.6,4.6,10],[-2.4,12,6,9],[3.4,9.4,7.4,11],[-4.4,8,8,8],[.4,7,9,11]]) {
    const [u,v,w]=at(a,h,d);
    c.halo(u,v-c.base,w,r,0xffaa52);
  }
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
