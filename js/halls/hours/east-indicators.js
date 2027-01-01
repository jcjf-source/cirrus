// The chapel clock tells the time. This gauge tells the player where
// the weights are while the arch is above the camera's field of view.
import { H, at, polar, rad, motion } from './kit.js';
import { framedWell, pinion } from './escapement.js';
import { race } from './zenith-works.js';

export const rise=3.2;
export const pendulums=[
  {z:-3.54,length:18.69+rise,phase:-2.49,r:2.92},
  {z: 4.07,length:21.84+rise,phase:  .54,r:3.36},
].map(q=>({...q,speed:Math.sqrt(9.81/q.length),arc:.226}));

// At the two extremes each hand stops on the broad brass index.
// Both move to the right when their weight moves to the right, even
// though the far hand reads the other half of the dial.
function indicator(k,p,b){
  const s=Math.sign(b.z),y=s<0?-.72:-.45,a=s<0?0:180;
  const point=(r,x=0)=>at(p,0,x,s*r);
  // A 4:1 sector gear magnifies the sweep below the glass.
  const scale=b.arc*4;
  for(let i=-12;i<=12;i++) {
    const d=a+scale*i*15/Math.PI,major=i%4===0;
    k.bar(polar(p,major?5.381:5.82,d),polar(p,6.64,d),
      major?.172:.092,-1.123,.118,major?H.ink:H.bronze);
    if(major)k.drum(polar(p,6.929,d),.134,-1.128,.111,H.brass,8);
  }
  const pointer=motion(k,p,y,0,'swing',b.speed,()=>{
    const lo=y-.08;
    k.record(point(3.144),.774,4.856,lo,.16,0,H.bronze,'hand');
    k.record(p,1.874,1.874,lo-.03,.211,0,H.gold,'hand socket');
    k.slab([point(.716,-.387),point(.716,.387),point(5.572,.13),point(5.572,-.13)],lo,.16,H.bronze);
    k.slab([point(4.78),point(5.482,.549),point(6.521),point(5.482,-.549)],lo,.16,H.ink);
    k.slab([point(4.896),point(5.482,.393),point(6.248),point(5.482,-.393)],lo+.154,.051,H.gold);
    k.bar(point(.76),point(5.439),.099,lo+.155,.048,H.gold);
    const jewel=point(3.528);
    k.drum(jewel,b.r*.221,lo,.17,H.brass,24);
    k.drum(jewel,b.r*.186,lo+.16,.058,s<0?H.ink:H.copper,24);
    k.drum(jewel,.189,lo+.211,.027,H.gold,12);
    race(k,p,.937,.456,lo-.03,.211,H.gold,36);
  },b.phase,s*scale);
  pointer.vertical=true;
}

export function weightBed(k) {
  const p=[k.part.x,k.part.z];
  framedWell(k,p,7.993);
  // A single light-coloured scale over the open wheel. Its outer
  // retainers seat on the wall ribs directly below the glass.
  pinion(k,p,-2.065,40,.162,2.9,0,12);
  for(const [r,w,c] of [[7.99,.529,H.iron],[7.514,.343,H.gold],
    [7.186,1.99,H.marble],[5.237,.199,H.brass],[5.066,.223,H.bronze]])
    race(k,p,r,w,-1.535,.414,c);
  // race emits the faces directly. Record its annular footprint in
  // short segments so the placement check sees the seat of every index
  // without filling in the central opening above the gear.
  if(k.fit)for(let i=0;i<48;i++) {
    const a=7.5*i;
    k.record(polar(p,6.416,a),.84,3.147,-1.535,.414,rad(a),H.marble,'graduated ring');
  }
  for(const s of [-1,1]){
    const q=at(p,0,6.127*s);
    k.drum(q,.801,-1.128,.172,H.brass,24);
    k.drum(q,.665,-.962,.083,H.ink,24);
    k.drum(q,.416,-.882,.064,H.gold,12);
  }
  for(const b of pendulums)indicator(k,p,b);
  k.drum(p,.474,-1.822,1.53,H.iron,16);
  k.drum(p,.599,-.35,.105,H.brass,24,.507);
  k.drum(p,.247,-.25,.056,H.gold,12);
}
