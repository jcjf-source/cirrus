// High Water. Lay out every element of the long hand in the local
// frame of the crossing, including the bearings under the three spans.
import { H, at, rad, polar, hoop, rod, turn, motion, wheel } from './kit.js';
import { both } from './east-frame.js';
import { rail } from './west-arcades.js';

// A water scroll is chased into the flat annulus of the bob. The
// return of each crest curls back into the following wave. Three
// sections across a stroke give the inlay its raised centre ridge.
function scroll(k,p,a,y,r) {
  const lane=(u,w,z)=>{
    const [x,v]=at(p,a,r*w*Math.sin(u),r*z);
    return [x,k.y+y+r*w*Math.cos(u),v];
  };
  const waves=16,pitch=2*Math.PI/waves;
  for(let i=0;i<waves;i++){
    let last;
    for(let j=0;j<=16;j++){
      const t=j/16,u=rad(407*t),d=.116-.091*t;
      const edge=[-.012,0,.012].map((b,n)=>{
        const w=d+b;
        const x=(i+.22)*pitch+w*Math.sin(u);
        return lane(x,.839+.633*w*Math.cos(u),n===1?.157:.128);
      });
      if(last)for(let n=0;n<2;n++)
        k.batch.face([last[n],edge[n],edge[n+1],last[n+1]],H.gold,1,'smooth');
      last=edge;
    }
  }
}

// The view from the hand shows daylight through eight small eyes.
// Their pitch puts them in contact with both rings and one another.
function openBob(k,p,a,y,r) {
  hoop(k,p,y,r,.266*r,.194*r,H.brass,a,0,360,48);
  hoop(k,p,y,.983*r,.041*r,.234*r,H.bronze,a,0,360,48);
  hoop(k,p,y,.782*r,.053*r,.225*r,H.gold,a,0,360,48);
  hoop(k,p,y,.331*r,.067*r,.184*r,H.brass,a,0,360,24);
  for(let i=0;i<8;i++){
    const u=rad(22.5+45*i);
    const q=at(p,a,.529*r*Math.sin(u));
    hoop(k,q,y+.529*r*Math.cos(u),.207*r,.054*r,.152*r,H.brass,a,0,360,20);
  }
}

function dish(k,p,a,y,r){
  const t=(x,z=0)=>at(p,a,x*r,z*r);
  const profile=[
    [.074,.402,H.gold],[.139,.382,H.brass],[.383,.347,H.gold],[.571,.271,H.brass],
    [.647,.204,H.brass],[.674,.181,H.bronze],[.695,.222,H.gold],[.725,.218,H.brass],
    [.742,.14,H.bronze],[.911,.14,H.bronze],[.925,.181,H.gold],[.969,.164,H.brass],
    [1,.115,H.gold],[1,-.115,H.bronze],[.968,-.163,H.brass],[.929,-.179,H.gold],
    [.905,-.125,H.bronze],[.745,-.125,H.brass],[.704,-.207,H.bronze],[.611,-.245,H.gold],
    [.418,-.337,H.brass],[.172,-.38,H.brass],[.093,-.4,H.gold],
  ];
  let prev;
  for(const [R,z,c] of profile){
    const axis=t(0,-Math.sign(z)*.682);
    const centre=R<=.65?[axis[0],k.y+y,axis[1]]:null;
    const side=Array.from({length:48},(_,j)=>{
      const u=rad(j*7.5),[x,v]=t(R*Math.sin(u),z);
      return [x,k.y+y+r*R*Math.cos(u),v];
    });
    if(prev)for(let j=0;j<side.length;j++){
      const l=(j+1)%side.length;
      k.batch.face([prev[l],side[l],side[j],prev[j]],c,1,centre?'smooth':'band',centre);
    }
    else k.batch.face(side.slice().reverse(),c);
    prev=side;
  }
  k.batch.face(prev,H.gold);
  k.record(p,2*r,.806*r,y-r,2*r,a,H.brass,'weight');
  scroll(k,p,a,y,r);
  for(const s of both){
    k.section(p,a,[[s*.95*r,y+.109*r],[s*1.243*r,y],[s*.95*r,y-.109*r]],.173*r,H.brass);
    k.section(t(0,.094),a,[[s*.968*r,y+.047*r],[s*1.163*r,y],[s*.968*r,y-.047*r]],.034*r,H.gold);
  }
}

// Every suspension, from the clevis down to the threaded adjustment,
// turns about the corresponding wheel's transverse axle.
export function tideWeight(k,p,a,pin,length,r,under=false){
  const y=pin-length,t=(x,z=0)=>at(p,a,x*r,z*r);
  if(under)openBob(k,p,a,y,r);
  else dish(k,p,a,y,r);
  k.drum(p,.018*r,y-1.301*r,.256*r,H.brass,8,.102*r,a);
  k.drum(p,.092*r,y-1.087*r,.124*r,H.bronze,12,.168*r,a);
  const low=y+1.295*r,high=pin-.655*r;
  for(const j of [-1,0,1]){
    const q=t(j*.197);
    k.drum(q,(j?.031:.047)*r,y+.948*r,length-.952*r,j?H.brass:H.bronze,10);
    turn(k,q,y,[[.934*r,.079*r,H.brass],[1.103*r,.067*r,H.bronze],
      [1.19*r,.047*r,H.brass],[1.241*r,.086*r,H.brass],[1.281*r,.088*r]],10,a);
  }
  for(const h of [low,(high+low)/2,high]) {
    k.box(p,.583*r,.195*r,h-.059*r,.118*r,H.bronze,a);
    k.box(p,.595*r,.212*r,h-.032*r,.054*r,H.brass,a);
    for(const s of both)for(const v of both)
      k.box(t(.209*s,.104*v),.046*r,.042*r,h-.024*r,.048*r,H.gold,a);
  }
  k.section(p,a,[[-.298*r,high],[.298*r,high],[.121*r,pin],[-.121*r,pin]],.188*r,H.brass);
  hoop(k,p,pin,.28*r,.21*r,.316*r,H.bronze,a,0,360,24);
  hoop(k,p,pin,.235*r,.124*r,.383*r,H.brass,a,0,360,24);
}

// The steel key and boss rotate with a horizontal gear. The stationary
// spindle ends in the recess below the cap.
export function driver(k,p,y,r,n){
  const count=n%6===0?6:8,shaft=.154*r;
  turn(k,p,y,[
    [.082*r,shaft,H.bronze],[.131*r,.214*r,H.brass],[.139*r,.212*r,H.bronze],
    [.169*r,.151*r,H.brass],[.214*r,.175*r,H.gold],[.237*r,.144*r],
  ],24);
  k.record(p,.428*r,.428*r,y+.082*r,.155*r,0,H.brass,'collar');
  k.drum(p,.146*r,y+.236*r,.011*r,H.bronze,24,.135*r);
  k.drum(p,.083*r,y+.247*r,.026*r,H.iron,8,.076*r);
  k.box(p,.09*r,.014*r,y+.271*r,.006*r,H.brass,Math.PI/4);
  for(let i=0;i<count;i++){
    const a=i*2*Math.PI/count;
    k.box(at(p,a,0,-.477*r),.029*r,.51*r,y+.036*r,.011*r,H.bronze,a);
    k.drum(at(p,a,0,-.181*r),.019*r,y+.136*r,.014*r,H.iron,6,.016*r,a);
    const q=at(p,a,0,-.689*r);
    k.drum(q,.031*r,y+.042*r,.013*r,H.brass,8,.024*r,a);
  }
}

// Two outboard wheels and an idler. Their contact lines lie in the
// same vertical plane, a quarter-span apart. The centre tooth faces
// a gap on each neighbour at time zero.
export function drive(k,t,a,L){
  // These outboard wheels can rise almost to the bronze skirt of the
  // crossing. Keep the top of every tooth below the walking surface.
  const pitch=L/(4*(28+18)),y=6.61-pitch*(28+.88),z=12.64;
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
      const count=n%6===0?6:8;
      for(let j=0;j<count;j++){
        const u=j*2*Math.PI/count;
        const point=(l,d)=>t(x+l*r*Math.sin(u),z+d);
        const height=l=>y+l*r*Math.cos(u);
        for(const d of [-.039*r,.039*r])
          rod(k,point(.231,d),point(.741,d),height(.231),height(.741),.029*r,H.bronze,.026*r);
        hoop(k,point(.634,0),height(.634),.046*r,.032*r,.131*r,H.brass,a,0,360,10);
      }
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

// The same hooked diamond is let into the four marble panels and
// the two semicircular dark-blue cheeks of the bearing.
function diamond(k,p,a,r,y){
  const shape=s=>[[1,0],[0,.736],[-1,0],[0,-.736]].map(([x,z])=>at(p,a,s*r*x,s*r*z));
  k.slab(shape(1),y,.018,H.bronze,shape(.864));
  k.slab(shape(.794),y+.016,.013,H.brass,shape(.618));
}

function inlay(k,t,a,u,s) {
  const cheek=Array.from({length:25},(_,i)=>t(u+5.076*Math.cos(rad(i*7.5)),s*(7.29+5.076*Math.sin(rad(i*7.5)))));
  k.slab(cheek,7.96,.026,H.shade);
  k.record(t(u,9.683*s),7.523,4.846,7.96,.026,a,H.shade,'inlay');
  for(let i=1;i<cheek.length;i++)k.bar(cheek[i-1],cheek[i],.119,7.984,.016,H.brass);
  diamond(k,t(u,9.846*s),a,.906,7.985);
  for(const side of both){
    const p=t(u+side*2.077,9.48*s);
    const swirl=(r,phase)=>at(p,a+phase,side*r,0);
    // As on the rim of the weights, a long tail runs into a curl.
    let prev=t(u+side*4.444,7.646*s);
    for(let j=0;j<=20;j++){
      const angle=rad((18+j*19)*s*side),r=.99-.0375*j;
      const q=swirl(r,angle);
      k.bar(prev,q,.071,7.983,.016,H.brass);
      prev=q;
    }
  }
}

// Leave the shaft open between two raised rails. The profile is
// measured from the shoulders of the spear, the same on either side.
function spear(k,t,u,tip,s) {
  const path=[[u+1.13,0],[u+4.394,1.673],[tip-16.121,.778],[tip-13.81,.292],
    [tip-11.021,3.082],[tip-.971,0]];
  const points=path.map(([x,z])=>t(x,z*s));
  for(let j=1;j<points.length;j++){
    const p=points[j-1],q=points[j];
    k.bar(p,q,.817,8.021,.042,H.bronze);
    k.bar(p,q,.623,8.044,.068,H.bronze);
    k.bar(p,q,.466,8.111,.026,H.brass);
    k.bar(p,q,.153,8.135,.014,H.gold);
  }
  for(const q of points.slice(1,-1)){
    k.drum(q,.34,8.081,.053,H.brass,12,.294);
    k.drum(q,.171,8.133,.023,H.bronze,8,.137);
  }
}

// A pierced spear on a recessed field, with the gilded edge picked
// out against darker bronze. Successive planes are a few mm apart.
export function pointer(k,t,a,L){
  const u=L/2,tip=L-.39;
  for(const s of both)bow(k,t,a,u,s);
  for(const s of both){
    inlay(k,t,a,u,s);
    spear(k,t,u,tip,s);
    const panels=[
      [[1,6.53],[tip-11.32,6.53],[tip,0],[tip-11.48,5.84],[1,5.84]],
      [[tip-15.46,0],[tip-11,3.62],[tip,0],[tip-9.91,1.26]],
      [[u-16,0],[u-5,1.53],[u-2,0]],
    ];
    for(const [i,coords] of panels.entries()){
      const P=coords.map(([x,z])=>t(x,s*z));
      if(i===0){
        k.slab(P.slice(0,2).concat(P.slice(3)),8.025,.011,H.shade);
        k.slab(P.slice(1,4),8.025,.011,H.shade);
      }else if(i===1) {
        k.slab([P[0],P[1],P[3]],8.03,.011,H.bronze);
        k.slab([P[1],P[2],P[3]],8.03,.011,H.bronze);
      }else k.slab(P,8.03,.011,H.bronze);
      for(let j=1;j<(i===0?4:3);j++)
        k.bar(P[j-1],P[j],i===0?.17:.31,8.041,.009,H.gold);
    }
    for(let j=0;j<44;j++){
      const x=1+j*(tip-12.48)/44,d=(tip-12.48)/44;
      for(const v of both)k.bar(t(x,6.18*s-v*.285),t(x+d,6.18*s+v*.285),.044,8.033,.011,H.brass);
    }
    for(let j=0;j<15;j++){
      const p=t(1.65+j*(L-15.5)/14,6.18*s);
      k.drum(p,.145,8.036,.072,H.brass,8);
    }
  }
  for(const x of [6.61,u-10.811,tip-13.577])diamond(k,t(x),a,1.522,8.059);
  for(const [x,r] of [[u-23.41,4.92],[u,5.83]]) {
    const p=t(x);
    k.drum(p,r*.92,8.002,.053,x===u?H.marble:H.shade,48);
    for(const [f,w,c] of [[1,.61,H.bronze],[.88,.26,H.brass],[.51,.17,H.iron]])
      hoop(k,p,8.056,r*f,w,.011,c,0,0,360,48,Math.PI/2);
    for(let j=0;j<24;j++) {
      const theta=j*15+a*180/Math.PI;
      k.box(polar(p,.755*r,theta),.29,.71,8.059,.012,H.brass,rad(theta));
      if(!(j%3))k.bar(p,polar(p,r*.79,theta),.42,8.075,.006,H.bronze);
    }
    k.drum(p,r*.406,8.06,.096,H.bronze,32,r*.392);
    k.drum(p,r*.36,8.083,.078,H.brass,32,r*.34);
    k.drum(p,r*.23,8.161,.017,H.iron,24);
    k.drum(p,r*.13,8.178,.013,H.gold,12);
  }
}
