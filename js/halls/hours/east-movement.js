// High Water. Lay out every element of the long hand in the local
// frame of the crossing, including the bearings under the three spans.
import { H, rad, polar, hoop, rod, motion, wheel } from './kit.js';
import { both } from './east-frame.js';
import { rail } from './west-arcades.js';

// Two outboard wheels and an idler. Their contact lines lie in the
// same vertical plane, a quarter-span apart. The centre tooth faces
// a gap on each neighbour at time zero.
export function drive(k,t,a,L){
  const pitch=L/(4*(28+18)),y=-14.7,z=12.64;
  for(const [i,n] of [28,18,28].entries()){
    const x=(i+1)*L/4,axle=t(x,z),socket=t(x,5.87);
    const r=pitch*(n+.88);
    k.box(socket,2.61,2.41,y-5.68,12.39-y,H.slate,a);
    for(const h of [y-2.08,3.94])
      k.box(socket,3.44,3.52,h,1.1,H.bronze,a);
    rod(k,socket,t(x,z+1.84),y,y,1.42,H.iron);
    for(const s of both) {
      const base=t(x+s*2.55,5.87);
      rod(k,socket,base,y+5.39,6.62,.97,H.bronze);
    }
    // 28 teeth put a tooth on the horizontal, 18 put a gap there.
    motion(k,axle,y,a,'spin',(i===1?-5.4:5.4)/n,()=>{
      wheel(k,axle,y,r,a,n,i===1?H.bronze:H.brass);
      hoop(k,axle,y,.63*r,.04*r,.07*r,H.bronze,a,0,360,36);
    });
  }
}

function bow(k,t,a,u,s){
  // The extra bearing is outside the straight clear lane. The rail
  // returns to the long edge on a tangent to the two end posts.
  const q=t(u,7.31*s),r=5.34;
  const pts=[];
  for(let i=-6;i<=6;i++) {
    const v=i*Math.PI/12;
    pts.push(t(u+r*Math.sin(v),s*(7.31+r*Math.cos(v))));
  }
  k.drum(q,r,6.42,1.18,H.bronze,24,r+.21,a);
  k.drum(q,r+.21,7.6,.22,H.brass,24,r+.31,a);
  k.drum(q,r+.31,7.82,.147,H.marble,24,r+.31,a);
  for(let i=1;i<pts.length;i++)rail(k,pts[i-1],pts[i],7.95,1.21);
  for(const end of [pts[0],pts.at(-1)]) {
    k.box(end,.63,.65,7.91,1.39,H.stone,a);
    k.box(end,.74,.73,9.3,.13,H.brass,a);
  }
  // The cast bracket carries the overhanging crescent. Two gussets
  // meet the underside either side of the transverse pendulum pin.
  const pin=t(u,10.72*s);
  rod(k,t(u),pin,5.54,5.54,.91,H.iron);
  for(const side of both){
    const q=t(u+3.55*side,5.96*s),out=t(u+3.55*side,10.17*s);
    rod(k,q,out,3.27,6.66,.69,H.bronze);
    k.box(q,.99,.87,3.16,3.59,H.brass,a);
  }
  wheel(k,pin,5.54,1.74,a,16);
}

// A pierced spear on a recessed field, with the gilded edge picked
// out against darker bronze. Successive planes are a few mm apart.
export function pointer(k,t,a,L){
  const u=L/2,tip=L-.39;
  for(const s of both)bow(k,t,a,u,s);
  for(const s of both){
    const panels=[
      [[1,6.53],[tip-11.32,6.53],[tip,0],[tip-11.48,5.84],[1,5.84]],
      [[u+3.91,1.53],[tip-14,1.14],[tip-15.46,0],[u+3.91,0]],
      [[tip-15.46,0],[tip-11,3.62],[tip,0],[tip-9.91,1.26]],
      [[u-16,0],[u-5,1.53],[u-2,0]],
    ];
    for(const [i,coords] of panels.entries()){
      const P=coords.map(([x,z])=>t(x,s*z));
      if(i===0){
        k.slab(P.slice(0,2).concat(P.slice(3)),8.025,.011,H.bronze);
        k.slab(P.slice(1,4),8.025,.011,H.bronze);
      }else if(i===2) {
        k.slab([P[0],P[1],P[3]],8.03,.011,H.bronze);
        k.slab([P[1],P[2],P[3]],8.03,.011,H.bronze);
      }else k.slab(P,8.03,.011,H.bronze);
      for(let j=1;j<(i===0?4:3);j++)
        k.bar(P[j-1],P[j],i===0?.17:.31,8.041,.009,H.gold);
    }
    for(let j=0;j<15;j++){
      const p=t(1.65+j*(L-15.5)/14,6.18*s);
      k.drum(p,.145,8.036,.072,H.brass,8);
    }
  }
  for(const [x,r] of [[u-23.41,4.92],[u,5.83]]) {
    const p=t(x);
    for(const [f,w,c] of [[1,.61,H.bronze],[.88,.26,H.brass],[.51,.17,H.iron]])
      k.ring(p,r*f,w,8.051,.009,c,0,360,48);
    for(let j=0;j<24;j++) {
      const theta=j*15;
      k.box(polar(p,.755*r,theta),.29,.71,8.059,.012,H.brass,rad(theta));
      if(!(j%3))k.bar(p,polar(p,r*.79,theta),.42,8.075,.006,H.bronze);
    }
    k.drum(p,r*.36,8.083,.078,H.brass,24,r*.34);
    k.drum(p,r*.23,8.161,.017,H.iron,24);
    k.drum(p,r*.13,8.178,.013,H.gold,12);
  }
}
