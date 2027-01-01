// The slit in the dial case above the pit throws light through the tear
// in the crossing. Its shape is repeated by the way out, at human scale.
import { Color } from '../../three.js';
import { H, at, rad, rod, hoop, wheel, lerp } from './kit.js';
import { luminous } from './zenith-instruments.js';
import { rail } from './west-arcades.js';
import { dust, pool } from './zenith-radiance.js';

const amber=0xffc376, sun=0xffebbd, vertical=Math.PI/2;

// Rows follow the axis of the ray. The vertical fan carries the shape
// of the slot. The second, thinner sheet gives the light width overhead.
function shaft(k,p,q,rows,color){
  const b=dust(k),c=new Color(color);
  const profile=[[-1,0],[-.69,.17],[-.41,.61],[-.13,.91],[0,1],
    [.13,.96],[.41,.61],[.69,.17],[1,0]];
  const n=profile.length;
  for(const vertical of [true,false]){
    for(const [i,[t,y,w,h,power]] of rows.entries()){
      const v=lerp(p,q,t);
      for(const [j,[u,strength]] of profile.entries()){
        const r=b.point(at(v,0,vertical?0:w*u),k.y+y+(vertical?h*u:0),
          c,power*strength*(vertical?1:.62));
        if(i&&j)b.indices.push(r-n-1,r-n,r,r-n-1,r,r-1);
      }
    }
  }
}

// The bearing is in two castings. Raised marks get progressively shorter
// towards the slit to give the tear a clean silhouette against the light.
function face(k,p,y){
  const r=8.79;
  for(const s of [-1,1]){
    const t=(R,w,d,c,gap)=>{
      const edge=Math.asin(gap/(R-w))*180/Math.PI;
      hoop(k,p,y,R,w,d,c,0,s>0?edge:edge-180,s>0?180-edge:-edge,32);
    };
    t(r,7.61,.41,H.ink,.115);
    t(r,.63,.83,H.iron,.78);
    t(r-.13,.16,.97,H.brass,.82);
    t(r-.84,.16,.63,H.bronze,.76);
    t(5.54,.44,.76,H.bronze,.8);
    t(5.43,.09,.9,H.brass,.82);
    t(4.9,.12,.59,H.brass,.84);
    t(2.97,1.61,.74,H.dark,.47);
    t(2.93,.17,.81,H.bronze,.84);
    for(let i=1;i<30;i++){
      const a=rad(6*i*s),u=Math.sin(a),v=Math.cos(a);
      const thick=i%5===0;
      const l=thick?5.83:7.21,h=7.72;
      rod(k,at(p,0,l*u,-.28),at(p,0,h*u,-.28),y+v*l,y+v*h,
        thick?.27:.091,thick?H.brass:H.bronze,.18);
      if(!thick)continue;
      const q=at(p,0,3.97*u,-.25);
      hoop(k,q,y+3.97*v,.81,.17,.359,H.iron,0,0,360,12);
      hoop(k,q,y+3.97*v,.49,.438,.32,H.bronze,0,0,360,12);
    }
    k.box(at(p,0,s*.774,-.36),.38,.74,y-9.03,18.06,H.iron);
    k.box(at(p,0,s*.586,-.68),.09,.23,y-8.63,17.26,H.gold);
  }
  luminous(k,()=>{
    k.box(at(p,0,0,-.49),1.093,.13,y-8.31,16.62,0xfffbe3);
    for(const s of [-1,1]){
      const a=s<0?90:-90;
      hoop(k,at(p,0,0,-.49),y+s*8.31,.546,.54,.13,H.light,0,a,a+180,10);
    }
  });
}

// Two storeys follow the jambs of the broken crossing. The end bays
// wrap at right angles, leaving both the south vault and the stair
// along the open north edge clear. The sprung arches share one pitch.
const bay=10.56, width=5.18;
function galleryBay(k,c,a,open,landing){
  const loc=(x,z=0)=>at(c,a,x,z),z=open?13.13:-44;
  k.box(loc(0,3.67),bay,2.15,z,41.6-z,H.ink,a);
  for(const h of [7.91,24.72]){
    const q=loc(0,-.62);
    hoop(k,q,h,5.45,1.14,4.01,H.slate,a,-90,90,18);
    hoop(k,q,h,4.66,.19,4.26,H.stone,a,-90,90,18);
    hoop(k,q,h,4.42,.13,4.41,H.bronze,a,-90,90,18);
    k.box(loc(0,-2.58),.94,1.33,h+4.1,1.32,H.pale,a);
    k.box(c,bay,6.61,h+5.12,.84,H.slate,a);
    k.box(c,bay,6.94,h+5.94,.23,H.pale,a);
    if(!landing||h>8)rail(k,loc(-4.69,-3.07),loc(4.69,-3.07),h+6.17,1.23);
  }
}
function jamb(k,p,a){
  k.box(p,2.1,5.04,-44,85.6,H.dark,a);
  k.box(at(p,a,0,-2.31),1.07,1.36,-43,84.6,H.slate,a);
  for(const h of [7.91,24.72]){
    k.box(p,2.56,6.37,h-.44,.55,H.stone,a);
    k.box(p,2.62,6.44,h-.22,.135,H.bronze,a);
    k.box(at(p,a,0,-2.79),1.43,.65,h-1.18,.76,H.slate,a);
    k.box(at(p,a,0,-2.83),1.56,.71,h-.66,.18,H.pale,a);
  }
}

// The remains of the high crossing descend to the two gallery doors.
// Each stringer and balustrade follows the actual flight at its edge.
function returnStair(k,corner,s){
  const top=19.46,base=14.08,rise=top-base,count=32;
  const post=-24+s*25.27,x=corner[0]-s*6.41;
  const z0=120.41,z1=corner[1]-6.81,half=width/2;
  const q=(u,t)=>[x+u,z0+t*(z1-z0)],h=t=>top-t*rise;
  const outer=x+s*half;
  // A landing connects the bridgehead to the first tread.
  const start=post+s*2.35;
  const centre=[(start+outer)/2,118];
  const span=Math.abs(start-outer);
  k.box(centre,span,4.82,top-1.26,1.09,H.dark);
  k.box(centre,span,4.82,top-.17,.17,H.stone);
  k.bar([start,118],[outer,118],1.17,top-1.87,.62,H.bronze);
  rail(k,[start,115.86],[outer,115.86],top,1.23);
  rail(k,[outer,115.86],[outer,z0],top,1.23);
  // The lower landing meets the return of the gallery over its arch.
  const join=corner[1]-3.47;
  k.box([x,(join+z1)/2],width,join-z1,base-.96,.96,H.stone);
  k.rake(q(0,0),q(0,1),width,top-1.31,base-1.31,.89,H.dark);
  for(let i=0;i<count;i++){
    const t=(i+.5)/count,y=h((i+1)/count);
    k.box(q(0,t),width,(z1-z0)/count,y-.63,.63,i%4?H.stone:H.pale);
    k.bar(q(-half,(i+.85)/count),q(half,(i+.85)/count),.087,y,.021,H.brass);
  }
  for(const sign of [-1,1]){
    const edge=sign*(half-.19);
    for(const [w,y,d,col] of [[.41,-.34,.55,H.pale],[.48,1.04,.23,H.marble],[.33,.94,.13,H.bronze]])
      k.rake(q(edge,0),q(edge,1),w,top+y,base+y,d,col);
    for(let i=0;i<=count;i++){
      const w=i%8?.161:.42;
      k.box(q(edge,i/count),w,w,h(i/count)+.16,.94,H.pale);
    }
    rail(k,q(edge,1),[x+edge,join],base,1.23);
  }
}

function galleries(k,p){
  for(const s of [-1,1]){
    const n=s<0?4:2;
    for(let i=0;i<n;i++){
      const c=at(p,0,s*(9.1+bay*(i+.5)));
      galleryBay(k,c,0,s<0&&!i,i===n-1);
      jamb(k,at(c,0,s*bay/2),0);
    }
    const corner=at(p,0,s*(9.1+bay*n)),a=-s*Math.PI/2;
    for(let j=0;j<3;j++){
      const c=at(corner,0,0,-bay*(j+.5));
      galleryBay(k,c,a,false,false);
      jamb(k,at(c,0,0,-bay/2),a);
    }
    returnStair(k,corner,s);
  }
}

export function brokenLight(k){
  // The case stands just east of the secret door. Its left pilaster
  // clears the concealed bridge, even at the foot of the moulding.
  const p=[-10.03,146.47],y=24.42;
  galleries(k,p);
  k.box(at(p,0,0,2.62),18.86,4.64,-44,85.6,H.dark);
  k.box(at(p,0,0,2.22),17.47,4.38,-38,78.17,H.ink);
  for(const s of [-1,1]){
    const q=at(p,0,s*9.1);
    k.box(q,1.96,4.37,-45,86.6,H.slate);
    k.box(at(q,0,0,-2.28),1.04,.49,-42,81.4,H.dark);
    for(const h of [-36,-18,-1,12.83,24,38.22]){
      k.box(q,2.51,5.67,h,.93,H.iron);
      k.box(q,2.64,5.79,h+.69,.14,H.brass);
    }
    for(const [h,r] of [[10.59,3.52],[4.96,2.29],[-2.0,4.73],[-10.19,3.3]]){
      const c=at(p,0,s*(r>4?4.89:r>3?4.22:2.81),-.72);
      rod(k,at(c,0,0,1.23),at(c,0,0,-.81),h,h,.68,H.iron);
      wheel(k,c,h,r,0,r>3?24:16,H.bronze);
    }
  }
  hoop(k,p,y,10.27,1.28,3.36,H.slate,0,-90,90,36);
  hoop(k,p,y,9.47,.22,3.52,H.bronze,0,-90,90,36);
  face(k,p,y);
  const slot=at(p,0,0,-.87),toe=[-14.77,112.6];
  pool(k,slot,y,0,5.12,11.28,amber,.48,vertical);
  pool(k,slot,y,0,1.65,10.37,sun,.84,vertical);
  shaft(k,slot,toe,[[0,y,.73,8.54,.31],[.18,20.19,1.52,8.35,.23],
    [.58,10.6,3.32,7.79,.144],[.85,4.3,4.17,4.18,.068],[1,2.42,4.84,2.39,0]],sun);
  pool(k,toe,.067,-.31,3.78,7.39,amber,.18);
  // The reflection extends to the fork between the two bridges.
  // Both pools sit on the walk, clear of the torso and face.
  pool(k,[-8.12,107.88],.071,-2.07,4.04,6.84,sun,.38);
}

export function noonLight(k,p,gap){
  // Leave the passage fully open below the elevated flare. The thin
  // strips sit against each reveal instead of crossing the threshold.
  for(const s of [-1,1]){
    const q=at(p,0,s*(gap+.12),4.09);
    pool(k,q,9.91,0,.416,6.19,sun,.63,vertical);
    pool(k,q,10.23,0,2.43,6.51,amber,.24,vertical);
  }
  const source=at(p,0,0,-.39),end=at(p,0,0,14.9);
  pool(k,at(p,0,0,4.14),11.23,0,4.11,7.43,amber,.37,vertical);
  pool(k,source,10.64,0,2.57,6.93,0xfff5d4,.72,vertical);
  shaft(k,source,end,[[0,11.1,2.08,5.58,.24],[.29,10.44,2.16,5.87,.23],
    [.72,7.21,2.92,3.66,.102],[1,4.96,3.79,1.46,0]],sun);
  pool(k,at(p,0,0,7.96),.083,0,3.79,8.84,amber,.35);
  pool(k,at(p,0,0,4.79),.084,0,1.79,7.71,sun,.29);
}
