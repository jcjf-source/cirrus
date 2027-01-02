// Garden houses across water. Bearings start along each room's key
// sightline and turn with the plan. Gaps leave the full fan of each road
// open. Heights measure from the courtyard, never from the ocean.
import { angle, at, rad, lerp } from '../../hours/kit.js';
import { gap } from '../../realms/siting.js';
import { pick } from '../../sea/made/bench.js';
import { C } from '../flora.js';
import { pad, lily } from './blooms.js';
import { arcade } from './arcades.js';
import { path } from './metalwork.js';
import { fern, banana, sprays } from './plants.js';

// First and last bearing, number of bays, upper terrace and cornice
// heights. The propagation tunnel and the twin pools have their own
// water gardens, at the lower level.
const wings={
  'two-shadows':[
    [-77,-31,3,3.3,17.8,'sun'],[29,73,3,4.5,16.3,'moon'],[74,123,4,1.42,11.78,'loggia'],
    [-144,-118,2,1.5,10.6,'vine'],[128,157,2,1.35,12.1,'moon']],
  'the-hothouse':[
    [-131,-49,6,1.17,12.8,'sun'],[49,131,6,1.17,12.8,'sun'],
    [-42,-18,2,2.65,16.5,'loggia'],[18,42,2,2.65,16.5,'loggia']],
  'keep-it-dark':[
    [-54,-24,2,4.38,18.7,'vine'],[24,51,2,4.38,18.7,'vine'],
    [-126,-86,3,1.62,14.3,'sun'],[94,149,4,2.13,14.5,'vine'],
    [-175,-160,1,1.11,10.4,'loggia']],
  'the-sun-trap':[
    [-57,-34,2,5.12,12.47,'lens'],[35,60,2,5.12,12.47,'lens'],
    [-140,-92,4,2.53,12.3,'loggia'],[98,149,4,1.38,11.8,'loggia']],
  'grafting-beds':[
    [-47,-9,3,1.86,15.97,'vine'],[10,48,3,1.86,15.97,'moon'],
    [50,122,5,2.21,13.3,'loggia'],[-137,-89,4,1.47,13.2,'sun'],
    [123,154,3,1.83,12.6,'vine']],
  'the-sundial':[
    [-86,-47,3,2.42,14.31,'sun'],[-47,-26,2,1.13,10.5,'sun'],
    [23,51,2,2.8,14.27,'spire'],[84,96,1,1.74,14.6,'spire'],
    // Leave the southeast diagonal open to the Meridian Turn rings.
    [-153,-132,2,1.27,10.24,'loggia'],[155,177,2,1.27,10.24,'moon']],
  'the-citadel':[
    [-26,50,6,1.23,13.9,'iris'],[-98,-63,3,1.23,14.2,'iris'],
    [94,146,4,1.23,13.7,'moon'],[-123,-99,2,1.23,13.9,'loggia'],
    [148,184,3,1.23,13.9,'iris']],
  'the-warrant':[
    [-85,-47,3,4.36,17.5,'pergola'],[-8,9,1,3.57,14.6,'loggia'],
    [12,47,3,4.36,15.8,'pergola'],[91,129,3,2.35,13.4,'vine'],
    [-144,-96,4,1.53,12.22,'loggia']],
  'three-signs':[
    [-40,7,3,3.51,16.64,'sun'],[12,49,3,2.37,14.57,'vine'],
    [86,141,4,2.14,14.4,'moon'],[-163,-139,2,1.68,12.13,'sun'],
    [-101,-78,2,2.68,15.56,'iris']],
  'behind-the-veil':[
    [-27,57,6,1.14,21.84,'crypt'],[94,158,5,.39,16.81,'crypt'],
    [-94,-61,3,.77,17.61,'crypt'],[-127,-95,2,.94,18.61,'crypt'],
    [161,197,3,1.13,14.6,'crypt']],
};

const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
// Intersect a ray from the court with the actual outline. This keeps a
// constant width of pool along both the elliptical and the square halls.
function section(room,t) {
  const centre=[room.x,room.z], dir=at([0,0],t,0,-1);
  const outline=room.outline;
  let distance=Infinity;
  for(let i=0;i<outline.length;i++) {
    const l=outline[i],r=outline[(i+1)%outline.length];
    const edge=[r[0]-l[0],r[1]-l[1]], d=cross(dir,edge);
    if(Math.abs(d)<1e-6)continue;
    const from=[l[0]-room.x,l[1]-room.z];
    const u=cross(from,dir)/d,v=cross(from,edge)/d;
    if(u>=-1e-6&&u<=1.000001&&v>0)distance=Math.min(distance,v);
  }
  return depth=>at(centre,t,0,-distance-9.3-depth);
}

// If a plan changes, leave out any bay that would span another island,
// lane or side stair. An opening stays open right out to its shoulders.
function clear(lay,L,R) {
  for(const d of [-7.5,-3,1,6,10]) {
    const l=L(d),r=R(d);
    for(const q of [l,lerp(l,r,.5),r]) {
      if(!q.every(Number.isFinite)||lay.shapeOf(...q)||gap(lay,q)<(d===-7.5?.4:2))return false;
    }
  }
  return true;
}

// Rails on the raised beds stop at a pair of square end posts. The
// back is planted. Leave a clear sightline over the centre of the spout.
function edging(k,L,R,base,toe,stone,edge,style,id) {
  const l=L(toe+.34),r=R(toe+.34),a=angle(l,r);
  for(const [v,H,c] of [[0,.18,stone],[1.07,.18,edge],[1.018,.079,C.bronze]])
    k.bar(l,r,.58,base+v,H,c);
  const count=Math.ceil(Math.hypot(l[0]-r[0],l[1]-r[1])/1.06);
  for(let j=1;j<count;j++){
    const q=lerp(l,r,j/count);
    if(j===1||j===count-1)k.box(q,.63,.675,base,1.32,edge,a);
    else k.lathe(q,base,[[.18,.13],[.178,.31],[.117,.39],[.157,.62],[.116,.91],[.19,1.08]],
      k.coat(edge),{n:5,a});
  }
  if(style==='crypt')return;
  const t=pick(...l,id),b=lerp(l,r,t<.5?.28:.72),p=at(b,a,0,-.93);
  const pot=k.paint('stone',t>.4?0xa7987f:0x786e61);
  k.lathe(p,base,[[1.07,0],[.97,.34],[.78,.45],[1.19,1.27],[1.23,1.51],[0,1.51]],pot,{n:10});
  if(id%3===1)banana(k,p,4.89,a,base+1.49);
  else fern(k,p,style==='pergola'?4.75:3.01+t*1.39,a,base+1.47,C.sage);
  if(t>.54||style==='vine')sprays(k,at(b,a,0,.02),base+1.26,2.77,a,0x809855,true);
}

// A pond shares its retaining wall with the path. Water goes under the
// front coping so no strip of sky shows between the chords of a bend.
function basin(k,bays,{base,pond,sea,seed,style}) {
  const dark=style==='crypt';
  const stone=dark?0x514f51:0x948d7a, edge=dark?0x928b79:0xd8ccb3;
  for(let j=1;j<bays.length;j++){
    const L=bays[j-1],R=bays[j], first=j===1,last=j===bays.length-1;
    const strip=(a,b,y,h,c)=>k.slab([L(a),R(a),R(b),L(b)],y,h,c);
    const stair=(j+seed)%3===1, toe=-2.47;
    strip(toe,9.83,sea-1.62,base-sea+1.18,k.paint('wall',stone,.83));
    strip(toe-.17,10.06,base-.45,.32,C.stone);
    strip(toe-.25,10.14,base-.14,.14,edge);
    strip(9.72,10.19,base,.64,stone);
    if(pond>sea+.05){
      strip(-10.32,0,sea-1.56,pond-sea+1.23,k.paint('wall',0x495448));
      strip(-10.32,0,pond-.36,.36,k.paint('water',0x182c2e));
    }
    for(const [q,end] of [[L,first],[R,last]])if(end) {
      k.bar(q(-9.45),q(toe),.59,sea-1.53,pond-sea+1.82,stone);
      k.bar(q(-8.78),q(toe),.721,pond+.29,.18,edge);
      k.bar(q(toe),q(10),.69,base-.22,.73,stone);
      k.bar(q(toe-.05),q(10.11),.88,base+.51,.18,edge);
    }
    if(stair){
      // Stone steps descend from the side house to the water.
      const n=Math.max(4,Math.round((base-pond)/.314));
      const run=Math.min(5.26,n*.538),step=run/n,rise=(base-pond)/n;
      for(let i=0;i<n;i++) {
        const x=toe-run+step*i,h=(i+1)*rise;
        strip(x,x+step+.001,pond-.26,.18+h,k.paint('stone',stone,i%2?.89:.79));
        strip(x-.042,x+step,pond+h-.08,.08,edge);
      }
      for(const q of [L,R]) {
        const l=q(toe-run),r=q(toe),a=angle(l,r);
        k.rake(l,r,.65,pond-.21,base-.21,.82,stone);
        k.rake(l,r,.82,pond+.61,base+.61,.24,edge);
        for(const [p,y] of [[l,pond],[r,base]]){
          k.box(p,.884,.922,y-.29,1.37,stone,a);
          k.box(p,.984,1.01,y+.98,.24,edge,a);
          k.box(p,.681,.714,y+1.22,.11,C.bronze,a);
        }
        if(style!=='crypt')fern(k,at(l,a,.33,.43),2.17,a,pond+.057,C.sage);
      }
    } else {
      edging(k,L,R,base,toe,stone,edge,style,j+seed);
      strip(toe-.09,toe+.44,pond-.2,.61,stone);
      strip(toe-.21,toe+.47,pond+.407,.17,edge);
      if(base>2.05) {
        const p=lerp(L(toe),R(toe),.5);
        const a=angle(L(toe),R(toe));
        k.box(at(p,a,0,.1),1.69,1.49,pond+.36,base-pond-.36,stone,a);
        k.box(at(p,a,0,.14),1.94,1.83,base-.52,.39,edge,a);
        k.box(at(p,a,0,.54),1.54,1.04,base-.18,.24,C.bronze,a);
        k.slab([[-.76,.86],[.76,.86],[.66,1.31],[-.66,1.31]].map(([x,z])=>at(p,a,x,z)),
          pond-.09,base-pond+.178,k.paint('fall',C.ice));
      }
    }
    for(let i=0;i<(stair?4:10);i++) {
      const t=.12+.76*pick(i,j,seed), d=-8.69+(stair?.57:toe+8.27)*pick(j,seed,i);
      const q=lerp(L(d),R(d),t),a=pick(seed,i,j)*6.28;
      const r=(stair?.59:.87)*(.46+.61*pick(seed,.3+j,i));
      pad(k,q,r,pond+.009*(i%3),a,null,false);
      if(i===2||i===7)lily(k,q,pond+.062,r*.82,style==='sun'?C.cream:C.lilac,8,a);
    }
  }
}

export function galleries(k,room,water) {
  const row=wings[k.folder];
  if(!row)return;
  const old=k.y;
  k.y=room.y;
  const sea=water-k.y, pond=Math.max(sea,-.81);
  for(const [seed,[from,to,n,base,top,style]] of row.entries()) {
    const bays=path(n,f=>section(room,rad(from+f*(to-from))-room.focus.yaw));
    const config={base,top,style,pond,sea,seed};
    let start=0;
    for(let j=1;j<=bays.length;j++) {
      if(j<bays.length&&clear(k.c.lay,bays[j-1],bays[j]))continue;
      if(j>start+1){
        const group=bays.slice(start,j);
        basin(k,group,config);
        arcade(k,group,config);
      }
      start=j;
    }
  }
  k.y=old;
}
