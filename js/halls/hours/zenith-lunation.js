// A lunation runs around the Ecliptic pavement. Three glass cases
// lift the waxing, full and waning moons above the same court.
import { H, at, rad, angle, lerp, len, hoop, glass, column, rod } from './kit.js';
import { both, arc, archTop, course, pinnacle } from './east-frame.js';
import { lunarStation } from './zenith-dial.js';
import { pier } from './zenith-instruments.js';

// A marble limb against a dark blue enamel plate. Crossing the
// terrace shows the reverse phase on the back of the casting.
function moon(k,p,a,y,side) {
  const n=16;
  for(let i=0;i<n;i++){
    const atLimb=(j,u)=>{
      const t=rad(j*180/n-90);
      return [1.446*u*Math.cos(t),y+1.446*Math.sin(t)];
    };
    const strip=(l,r,col)=>{
      const points=[atLimb(i,l),atLimb(i+1,l)];
      if(i<n-1)points.push(atLimb(i+1,r));
      if(i)points.push(atLimb(i,r));
      // The rims close both faces. Keep the joint between successive
      // slices smooth so a shadow line follows only the lit limb.
      for(const s of both) {
        const face=points.map(([u,v])=>{
          const [x,z]=at(p,a,u,.105*s);
          return [x,k.y+v,z];
        });
        k.batch.face(s>0?face.reverse():face,col,1,'smooth');
      }
    };
    if(!side)strip(-1,1,H.white);
    else {
      strip(-1,.226*side,side<0?H.white:H.blue);
      strip(.226*side,1,side>0?H.white:H.blue);
    }
  }
  hoop(k,p,y,1.58,.168,.313,H.bronze,a,0,360,32);
  hoop(k,p,y,1.538,.066,.36,H.gold,a,0,360,32);
  hoop(k,p,y,1.928,.121,.231,H.brass,a,0,360,32);
  for(let j=0;j<8;j++){
    const t=rad(j*45),mark=(r,w)=>[r*Math.sin(t)+w*Math.cos(t),y+r*Math.cos(t)-w*Math.sin(t)];
    k.section(p,a,[mark(1.5,0),mark(1.849,.164),mark(j%2?2.13:2.44,0),mark(1.849,-.164)],.25,H.gold);
  }
  for(const s of both) {
    rod(k,at(p,a,2.03*s),at(p,a,1.333*s),y-1.77,y-1.306,.174,H.bronze);
    k.drum(at(p,a,2.03*s),.236,y-1.954,.37,H.brass,8,.189);
  }
}

// Each open lantern stands entirely on the existing hourglass foot.
// Keep the spring line continuous with the pendulum gallery to the west.
function lantern(k,p,a,side) {
  const offset=2.04,spring=10.41;
  pier(k,p,a,4.96,4.71,2.53);
  glass(k,p,2.53,8.29,2.14,(p[0]+103)/86,a);
  for(const x of both)for(const z of both){
    const q=at(p,a,x*offset,z*offset);
    column(k,q,spring-2.53,.338,2.53,a);
    k.drum(q,.347,3.183,.11,H.brass,12);
    k.drum(q,.307,9.59,.124,H.brass,12);
    pinnacle(k,q,14.16,.612,a);
  }
  for(let i=0;i<4;i++) {
    const face=a+i*Math.PI/2,q=at(p,face,0,offset);
    archTop(k,q,face,4.76,13.54,.696,2.41,.967);
    arc(k,q,face,spring,1.992,2.357,.123,.928,H.brass,-90,90,12);
    k.box(at(q,face,0,.326),3.74,.123,13.21,.208,H.shade,face);
    for(const side of both)
      k.box(at(q,face,side*1.792,.37),.19,.161,13.21,.212,H.brass,face);
  }
  course(k,p,a,13.52,5.26,5.26,.65);
  k.drum(p,1.172,14.17,.257,H.bronze,12,.96);
  k.drum(p,.431,14.427,.229,H.brass,12,.322);
  moon(k,p,a,16.11,side);
}

export function lunarCourt(k) {
  const bevel=Math.atan2(44,70),west=[-86,53],east=[-35.8,34];
  lantern(k,[-64,23],0,0);
  lantern(k,east,bevel,1);
  lantern(k,west,bevel,-1);
  lunarStation(k,[-87.48,42],west,-1);
  lunarStation(k,[-40.52,42],east,1);
  // Tie the last canopy into the corner capital of the arcade.
  const l=[-94,52.29],r=at(west,bevel,-2.04,2.04);
  const mid=lerp(l,r,.5),a=angle(l,r),span=len(l,r);
  archTop(k,mid,a,span,13.55,.91,2.42,.98);
  course(k,mid,a,13.52,span+.64,1.42,.65);
}
