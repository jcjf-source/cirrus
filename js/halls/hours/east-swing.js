// The paired routes play the same interval in reverse. Each has a
// hanging note, a half gallery, and a sight of the other pendulum.
import {
  H,rad,at,polar,angle,rod,hoop,wheel,clock,armillary,obelisk,solid,orb,
  motion,len,column,lerp,turn,
} from './kit.js';
import {
  both,axes,course,pier,archTop,row,dome,pinnacle,regulator,arc,
  girder,planet,hours,viaduct,threshold,opening,
} from './east-frame.js';
import { resonator, fork, westCase } from './east-bells.js';
import { doubleRod } from './east-spindle.js';
import { twinBeam } from './east-twins.js';
import { rail, rose } from './west-arcades.js';
import { hangingBay, outcrop, pendant } from './metalwork.js';

// Round fluted shafts between square terminal piers. The plinths
// still take the full depth of the curved bay, and each capital is
// centred on the bisector of the two adjoining chords.
function colonnade(k,pts,h,w,d=1.95){
  const n=pts.length-1;
  for(const [i,p] of pts.entries()){
    const a=angle(pts[Math.max(0,i-1)],pts[Math.min(i+1,n)]);
    const top=h-.98-.407*len(p,pts[i<n?i+1:i-1]);
    if(i===0||i===n){
      pier(k,p,a,top,w,d);
      for(const s of both){
        const side=at(p,a,0,s*.398*d);
        k.box(side,.342*w,.134,.644*w,top-1.37*w,H.stone,a);
        k.box(side,.297*w,.161,.701*w,top-1.49*w,H.marble,a);
        k.box(side,.091*w,.203,w,top-2*w,H.pale,a);
      }
      k.box(p,w*.947,d*.953,top-.611*w,.107*w,H.brass,a);
    }else{
      k.box(p,w,d,0,.393,H.stone,a,'pier');
      solid(k,p,w,d,a);
      column(k,p,top-.388,w/2.68,.388,a);
      const crown=top-w*.134;
      k.box(p,w,d,crown,.283*w,H.marble,a);
      k.box(p,w*1.047,d*1.031,crown,.069*w,H.brass,a);
    }
    if(!i)continue;
    const q=pts[i-1],mid=lerp(q,p,.5),u=angle(q,p),span=len(q,p);
    archTop(k,mid,u,span,h-.46,d*.78,span*.407,w);
    course(k,mid,u,h-.47,span+.19,d+.11,.47);
    // Corner stones in the spandrels, set back from the keystone.
    for(const s of both){
      const seat=at(mid,u,span*.343*s);
      k.section(seat,u,[[-.329,h-.938],[0,h-1.307],[.329,h-.938],[0,h-.587]],.83*d,H.stone);
      k.section(seat,u,[[-.189,h-.938],[0,h-1.177],[.189,h-.938],[0,h-.697]],.871*d,H.brass);
    }
  }
}

function spindle(k,p,a,phase) {
  const q=at(p,a,0,2.29);
  rod(k,p,q,11.31,11.31,.71,H.bronze);
  wheel(k,at(p,a,0,1.34),11.31,1.91,a,20);
  doubleRod(k,q,11.31,5.16,1.03,a,phase,.49);
}

function vestibule(k) {
  // The two flights part under one lintel, on the approach from
  // the landing. Each small dial picks up one of their bearings.
  const p=[191,0], a=rad(-90), t=axes(p,a);
  const posts=both.map(s=>t(15.11*s));
  k.fit?.openings.push({what:k.part.id,a:[202,0],b:[172,0],left:posts[0],right:posts[1]});
  for(const [i,s] of both.entries()){
    regulator(k,posts[i],a,.94,{works:true});
    spindle(k,t(-6.61*s),a,s>0?0:1.09);
    const road=k.c.lay.road(s>0?'p-hub-south':'p-hub-north');
    const u=angle(road.A,road.C),q=at(road.A,u,15.3);
    planet(k,q,2.56);
    for(let j=0;j<12;j++){
      const r=u+j*Math.PI/6;
      k.box(at(q,r,1.873),.401,.113,.033,.011,H.bronze,r);
    }
    // Each small register lies on a stair bearing. The taper ending
    // at its rim runs back to the corresponding side of the threshold.
    const m=[194,0],b=angle(m,q);
    for(const v of both){
      k.bar(at(m,b,6.17,v*.834),at(q,b,-2.499,v*.577),.169,.024,.007,H.brass);
      k.bar(at(m,b,6.22,v*.568),at(q,b,-2.476,v*.359),.136,.027,.007,H.bronze);
    }
    obelisk(k,[203,s*14.67],6.16,1.83);
  }
  girder(k,p,a,10.77,28.38,1.62,1.65,14);
  arc(k,p,a,5.31,13.12,6.34,.86,1.41,H.bronze,-90,90,32);
  arc(k,p,a,5.31,12.35,5.61,.22,1.49,H.brass,-90,90,32);
  for(const s of both)for(const u of [6.1,7.47,8.84,10.21,11.58]){
    const h=5.31+6.34*Math.sqrt(1-(u/13.12)**2);
    rod(k,t(s*u),t(s*u),h-.53,11.04,.18,H.brass,.92);
  }
  const hub=t(0,3.38);
  rod(k,p,hub,11.42,11.42,.83,H.iron);
  hoop(k,hub,11.42,2.73,.31,1.11,H.bronze,a);
  armillary(k,hub,11.42,2.52,a);
  for(const s of both){
    const heel=t(5.098*s,1.648);
    rod(k,t(2.54*s,3.38),heel,11.391,12.88,.191,H.brass);
    rod(k,t(5.098*s),heel,11.968,12.88,.239,H.bronze);
    rod(k,t(2.54*s,3.38),t(6.61*s,.726),11.401,11.311,.274,H.bronze);
    orb(k,heel,12.874,.277,0,H.gold);
  }
  for(const v of both){
    const q=t(v*12,-12.6);
    k.bar(t(0,-4),q,.41,.022,.004,H.brass);
    rose(k,q,3.41);
  }
  planet(k,[194,0],6.26,.029,true);
}

function counterArc(k) {
  const {x,z}=k.part,s=Math.sign(z);
  const atA=t=>[x+26.1*Math.sin(rad(t)),z+s*18.56*Math.cos(rad(t))];
  const a=s<0?0:Math.PI;
  for(const v of both){
    const pts=[16,34,54,73].map(u=>atA(v*u));
    colonnade(k,pts,12.85,1.94,2.31);
    for(let i=1;i<pts.length;i++){
      const p=pts[i-1],q=pts[i],a=angle(p,q);
      rail(k,p,q,12.85,1.14);
      const r=Math.hypot(p[0]-q[0],p[1]-q[1]);
      const y=11.67-r*.407;
      arc(k,at(p,a,r/2),a,y,r/2-.38,r*.407+.32,.18,2.18,H.brass);
    }
    // The second pier carries the pivot perpendicular to its own
    // chord. Its neighbour on the other arc is an exact reflection.
    const suspended=lerp(pts[0],pts[1],.5);
    const pivot=angle(pts[0],pts[1]);
    rod(k,suspended,suspended,8.011,12.316,.094,H.bronze);
    orb(k,suspended,7.678,.493,0,H.brass);
    hoop(k,suspended,7.678,.753,.097,.149,H.bronze,pivot,0,360,20);
    hoop(k,suspended,7.678,.811,.092,.108,H.brass,pivot,0,360,20,.992*s);
    for(const v of both)k.drum(suspended,.172,7.579+v*.746,.213,H.bronze,8,.124);
    const p=pts[1], face=a+angle(pts[0],pts[2])+(v<0?Math.PI:0);
    const pin=at(p,face,0,2.55);
    rod(k,p,pin,11.19,11.19,.52,H.bronze);
    wheel(k,at(p,face,0,1.43),11.19,2.24,face,17);
    doubleRod(k,pin,11.19,5.63,1.17,face,v>0?.42:1.43,.42);
    planet(k,[x+v*14.61,z+s*6.12],3.38);
    const end=atA(v*73);
    const edge=atA(v*54);
    // A second wheel hangs in the open bay past the pendulum pivot.
    const out=at(edge,face,0,-1.74);
    rod(k,edge,out,8.07,8.07,.63,H.iron);
    wheel(k,out,8.07,3.58,face,22,H.bronze);
    const spoke=at(end,face,0,1.42);
    rod(k,end,spoke,7.17,7.17,.65,H.bronze);
    clock(k,spoke,7.17,1.48,face,false,72*s,126*s);
    dome(k,end,12.85,1.53,face);
  }
  if(s>0){
    // The passage into Beat-box lies under the small regulator.
    const left=atA(-16),right=atA(16),q=[x,left[1]];
    opening(k,'p-south-vault',left,right);
    archTop(k,q,a,right[0]-left[0],12.47,2.09,5.72,2.04);
    course(k,q,a,12.45,16.51,2.51,.72);
    clock(k,at(q,a,0,1.36),11.72,2.66,a);
  } else {
    regulator(k,[86,-104.4],0,.93,{swing:true});
  }
  // Draw the orbits through the same three centres on both terraces.
  // The two smaller registers line up with the bells of the arcade.
  for(const v of both){
    const q=[x+v*14.61,z+s*6.12];
    for(const r of [4.51,5.02,8.16,8.64])
      k.ring(q,r,.17,.019,.004,H.bronze,0,360,52);
    k.bar([x,z],q,.31,.026,.006,H.brass);
    const centre=[x+v*10.23,z-s*10.23];
    k.ring(centre,3.04,.24,.026,.004,H.brass,0,360,28);
    k.ring(centre,2.57,.11,.026,.004,H.bronze,0,360,28);
    k.bar(centre,[x,z],.23,.023,.004,H.bronze);
    k.bar(centre,[x+v*19.63,z-s*19.63],.23,.027,.004,H.bronze);
  }
  for(const r of [6.22,6.77,13.92,14.52])
    k.ring([x,z],r,.21,.024,.004,H.bronze,0,360,80);
  planet(k,[x,z],9.16,.029,true);
  outcrop(k,[x,z],k.part.outline,-2.2,18);
}

function pivotGallery(k) {
  // Each transverse girder lands on the second pair of arcade piers,
  // with the polar bearing held between the two girders.
  const {x,z}=k.part, p=[x,z], bay=8.36, half=15.67;
  for(const s of both){
    const u=x+half*s;
    const pts=row([u,z-2*bay],[u,z+2*bay],4);
    colonnade(k,pts,12.49,1.97,2.21);
    rail(k,pts[0],pts[4],12.48,1.24);
    for(const i of [0,4])pinnacle(k,pts[i],12.49,.87);
  }
  for(const d of both){
    const q=[x,z+bay*d];
    girder(k,q,0,11.11,2*half,2.21,1.97,14);
    for(const s of both)spindle(k,at(q,0,7.61*s),d<0?0:Math.PI,s>0?.67:1.72);
    planet(k,[x+8.28*d,z-2.7*d],5.63);
    rod(k,[x,z+d*5.42],q,12.21,12.21,.62,H.iron);
    rod(k,p,p,12.21+d*4.98,12.21+d*5.48,.33,H.brass);
  }
  // Roof the side aisles. The central oculus is centred exactly on
  // the spindle, leaving daylight on both paths through the gallery.
  for(const s of both){
    const side=[x+s*11.52,z];
    k.box(side,8.88,17.96,12.42,.68,H.marble);
    k.box(side,9.21,18.43,13.08,.21,H.brass);
    // Three long panels over each side aisle, tied back to the
    // capitals by the same battens that bound the skylight.
    for(let i=-1;i<=1;i++){
      const q=at(side,0,0,i*5.93);
      k.box(q,8.58,5.72,13.28,.12,H.bronze);
      k.box(q,8.21,5.36,13.4,.11,H.marble);
      // Six phases, read from one side of the roof to the other.
      k.drum(q,1.843,13.493,.045,H.shade,24);
      k.drum(q,1.314,13.538,.042,H.brass,24,1.259);
      const shadow=at(q,0,.439*s+.266*i);
      k.drum(shadow,.939,13.569,.03,H.shade,24);
      for(let j=0;j<8;j++){
        const a=45*j;
        k.box(polar(q,2.184,a),.163,.481,13.501,.063,H.brass,rad(a));
      }
      k.ring(q,1.91,.18,13.51,.16,H.brass,0,360,28);
      for(const u of both){
        const pin=at(q,0,u*3.72);
        k.bar(pin,q,.19,13.52,.18,H.brass);
        k.drum(pin,.34,13.52,.26,H.bronze,8);
      }
      k.drum(q,.42,13.54,.23,H.bronze);
    }
    for(const t of both){
      const q=[x+t*half,z+s*bay];
      rod(k,q,[x+t*8.1,z+s*bay],8.13,11.4,.68,H.bronze,1.12);
    }
    const top=[x,z+s*7.57];
    k.box(top,14.59,2.79,12.59,.54,H.marble);
    k.box(top,14.9,2.99,13.11,.19,H.brass);
    k.box([x,z+s*8.01],13.66,1.49,13.29,.18,H.marble);
    for(const v of both)k.box([x+v*4.71,z+s*8.01],.26,1.68,13.46,.16,H.bronze);
  }
  // Close the four corners between the round curb and square roof.
  for(let i=0;i<32;i++){
    const edge=(j,r)=>polar(p,r,j*360/32);
    const d=j=>6.62/Math.max(Math.abs(Math.cos(j*Math.PI/16)),Math.abs(Math.sin(j*Math.PI/16)));
    k.slab([edge(i,6.11),edge(i,d(i)+.69),edge(i+1,d(i+1)+.69),edge(i+1,6.11)],12.74,.49,H.pale);
  }
  // Fit a turned soffit against the square roof's inner curb.
  turn(k,p,12.512,[
    [1.044,6.787,H.brass],[.875,6.427,H.marble],[.611,6.119,H.bronze],
    [.416,6.048,H.gold],[.218,6.114,H.brass],[.112,6.433,H.bronze],
    [.116,6.869,H.brass],[.281,7.157],
  ],48);
  hoop(k,p,13.435,7.18,.56,.41,H.bronze,0,0,360,64,Math.PI/2);
  hoop(k,p,13.391,6.719,.485,.144,H.shade,0,0,360,48,Math.PI/2);
  for(let i=0;i<48;i++){
    const a=i*7.5;
    k.box(polar(p,6.419,a),i%4?.113:.243,i%4?.352:.532,13.36,.169,i%4?H.brass:H.bronze,rad(a));
  }
  for(let i=0;i<16;i++){
    const a=22.5*i;
    k.box(polar(p,6.92,a),.32,.71,13.61,.31,H.brass,rad(a));
  }
  k.ring(p,7.36,.23,13.62,.19,H.brass,0,360,48);
  k.ring(p,7.18,.36,.028,.004,H.bronze,0,360,48);
  rose(k,p,3.63);
  hoop(k,p,12.21,5.6,.32,.71,H.bronze,Math.PI/2);
  motion(k,p,12.21,0,'turn',.21,()=>armillary(k,p,12.21,5.15));
}

// Shallow relief below the flush tracks. Filing the tip and root on
// a common pitch lets every pair of teeth meet over the dark ground.
function inlaidGear(k,p,pitch,n,phase){
  const r=pitch*n,large=n>8,w=large?.681:.493;
  const point=(angle,R,y)=>{
    const [x,z]=at(p,angle,0,-R);
    return [x,k.y+y,z];
  };
  const face=[[0,.019],[.052,.033],[null,.033]];
  for(let j=0;j<n;j++){
    let prev;
    for(const [t,h] of [[-.5,-.171],[-.258,-.171],[-.146,.131],[.146,.131],[.258,-.171],[.5,-.171]]){
      const a=phase+(j+t)*2*Math.PI/n;
      const row=face.map(([d,y])=>point(a,d===null?w*r:r+h-d,y));
      if(prev)for(let i=0;i<2;i++)
        k.batch.face([prev[i],prev[i+1],row[i+1],row[i]],i?H.brass:H.bronze,1,'band');
      prev=row;
    }
  }
  const count=large?6:4;
  for(let j=0;j<count;j++){
    const a=phase+j*Math.PI*2/count;
    k.box(at(p,a,0,-r*.413),.086*r,.634*r,.021,.01,H.bronze,a);
    if(large){
      k.box(at(p,a,0,-r*.441),.029*r,.521*r,.03,.005,H.gold,a);
      k.drum(at(p,a,0,-r*.773),.127,.032,.006,H.bronze,8,.102,a);
    }
  }
  k.drum(p,r*.237,.019,.015,H.bronze,16,r*.195);
  k.drum(p,r*.154,.033,.005,H.brass,12,r*.126);
  k.box(p,.169*r,.038*r,.037,.004,H.iron,phase);
}

function register(k,p,a){
  const main=polar(p,8.57,a),phase=rad(a);
  const next=polar(p,8.81,a+32),pitch=len(main,next)/32;
  inlaidGear(k,main,pitch,24,phase);
  for(const s of both){
    const q=polar(p,8.81,a+32*s),t=angle(main,q)+Math.PI/2;
    inlaidGear(k,q,pitch,8,t+Math.PI+(24*(t-phase)-Math.PI)/8);
  }
}

// Set the two recessed tracks across the same axis as the bearings.
// A bright edge eases into each shadow. The playing surface stays flat.
function face(k,p){
  for(const [r,w,c] of [[24.22,.48,H.bronze],[23.66,.13,H.brass],[21.6,.34,H.brass],
    [20.91,.77,H.bronze],[13.52,.43,H.brass],[12.84,.19,H.bronze],[7.61,.57,H.bronze]])
    k.ring(p,r,w,.024,.004,c,0,360,96);
  for(let i=0;i<12;i++){
    const a=30*i;
    k.bar(polar(p,13.7,a),polar(p,19.63,a),.22,.023,.006,H.brass);
    k.box(polar(p,22.48,a+15),3.31,.61,.024,.005,H.pale,rad(a+15));
    for(let j=0;j<6;j++) {
      const th=a+5*j;
      k.box(polar(p,22.57,th),.137,1.67,.026,.006,j?H.stone:H.bronze,rad(th));
    }
  }
  hours(k,p,17.22,2.64,15);
  k.drum(p,12.71,.014,.004,H.shade,80);
  for(let i=0;i<4;i++){
    const a=i*90+45,end=polar(p,24,a);
    register(k,p,a);
    k.bar(polar(p,24.3,a),polar(p,30.35,a),.28,.025,.005,H.brass);
    k.ring(end,3.3,.27,.031,.005,H.bronze,0,360,40);
    rose(k,end,2.71,8,a);
  }
  for(let i=0;i<4;i++){
    const a=90*i;
    for(const [w,y,c] of [[2.73,.044,H.bronze],[2.39,.051,H.gold],
      [1.91,.058,H.iron],[1.21,.065,H.ink],[.24,.072,H.copper]])
      k.bar(p,polar(p,30.5,a),w,y,.005,c);
    for(let j=0;j<17;j++)for(const s of both){
      const q=at(p,rad(a),s*1.083,-3.21-j*1.54);
      k.drum(q,.078,.077,.007,H.bronze,8);
    }
  }
  k.drum(p,3.11,.08,.009,H.bronze,36);
  k.drum(p,2.8,.089,.009,H.brass,36);
  k.drum(p,2.28,.098,.01,H.marble,36);
  k.drum(p,.97,.108,.02,H.bronze,16);
  for(let j=0;j<16;j++){
    const t=j*22.5;
    const pt=(d,r)=>polar(p,r,t+d);
    k.slab([pt(-9,.948),pt(0,j%2?1.523:2.169),pt(9,.948)],.107,.016,j%2?H.brass:H.bronze);
  }
  k.drum(p,.768,.127,.037,H.brass,20,.651);
  k.drum(p,.384,.164,.021,H.bronze,8,.341);
}

function hubDial(k) {
  const p=[k.part.x,k.part.z];
  twinBeam(k,doubleRod);
  face(k,p);
  outcrop(k,p,k.part.outline,-2.23,25);
  // Long bays between the mouths of the four routes. The west exit
  // sits higher around the rim, so its arcade stops one pier earlier.
  for(const s of both) {
    const angles=s===1?[73,83.8,94.6,105.4]:[66,76.8,87.6,98.4];
    const pts=angles.map(a=>polar(p,32.76,a*s));
    colonnade(k,pts,9.7,1.61,1.84);
    for(const [i,q] of pts.entries()){
      if(i)rail(k,pts[i-1],q,9.69,1.12);
      if(i===0||i===pts.length-1){
        const a=angle(pts[0],pts.at(-1));
        dome(k,q,9.68,1.26,a);
        course(k,q,a,4.11,1.91,1.87,.51);
      }
    }
    const r=polar(p,33.67,angles[1]*s);
    hangingBay(k,r,Math.PI+rad(angles[1]*s),13.31,1.71);
  }
  // The last thirty degrees either side of six keep the low curb.
  for(const a of [-145,145]){
    const q=polar(p,32.12,a);
    pier(k,q,rad(a),1.49,1.61,1.68);
    k.drum(q,.73,1.46,.23,H.bronze);
    orb(k,q,2.23,.68,0,H.gold);
    hangingBay(k,polar(p,34.14,a),Math.PI+rad(a),8.73,1.26);
  }
}

// The clock gable is a landmark from the dial. The wings stop before
// the landing of the stair from the south-east and the western exit.
function tower(k) {
  const p=[-144,-78.21],t=axes(p,0);
  k.box(p,10.44,7.6,0,.69,H.stone);
  solid(k,p,10.44,7.6);
  k.box(t(0,-1.23),9.68,4.91,.67,19.81,H.pale);
  k.box(t(0,1.31),5.44,.33,.68,8.36,H.shade);
  archTop(k,t(0,2.68),0,7.71,11.15,2.07,3.29,2.43);
  arc(k,t(0,3.64),0,7.14,3.36,3.49,.46,.31,H.brass,-90,90,24);
  const axle=t(0,2.34);
  rod(k,p,axle,8.74,8.74,.84,H.bronze);
  doubleRod(k,axle,8.74,5.56,1.24,0,.81,.19,1.16);
  for(const s of both) {
    const jamb=t(s*4.01,1.98);
    pier(k,jamb,0,11.26,2.27,3.72);
    archTop(k,t(s*9.26),0,9.27,10.61,3.71,3.42,2.51);
    const q=t(s*13.895);
    pier(k,q,0,6.77,2.53,3.96);
    k.box(q,2.39,3.71,6.64,4.13,H.pale);
    course(k,q,0,10.58,2.69,4.12,.68);
    pinnacle(k,q,11.19,1.11);
    const socket=t(s*7.37,2.78);
    rod(k,t(s*4.48,2.78),socket,14.13,14.13,.84,H.bronze);
    rod(k,t(10.08*s),socket,10.52,14.13,.66,H.iron);
    motion(k,socket,14.13,0,'spin',s*.21,()=>wheel(k,socket,14.13,3.51,0,22));
    rail(k,t(s*5.21),q,10.59,1.37);
    k.box(t(s*4.68,2.89),1.28,1.63,11.02,10.42,H.stone);
    course(k,t(s*4.68,2.89),0,20.97,1.67,2.03,.48);
    pinnacle(k,t(s*4.68,2.89),21.43,1.12);
  }
  course(k,p,0,10.76,11.25,8.32,.72);
  k.box(t(0,1.89),8.86,2.42,11.48,9.38,H.marble);
  clock(k,t(0,3.37),16.05,4.22);
  course(k,p,0,20.36,10.64,7.91,.61);
  k.section(p,0,[[-5.3,20.94],[5.3,20.94],[0,26.28]],7.26,H.pale);
  for(const s of both){
    rod(k,t(5.36*s),p,20.9,26.41,.64,H.bronze,7.83);
    rod(k,t(4.06*s,3.69),t(0,3.69),20.93,25.02,.29,H.brass,.35);
  }
  // The rectangular core under both slopes carries the small rose.
  k.record(p,4,7.26,20.94,3.19,0,H.pale,'gable');
  hoop(k,t(0,3.66),22.63,1.29,.27,.32,H.bronze);
  westCase(k,t);
  pinnacle(k,p,26.11,1.26);
  colonnade(k,row([-162.43,-77.8],[-162.43,-57.33],3),10.4,1.65);
  rail(k,[-162.43,-77.8],[-162.43,-57.33],10.39,1.2);
  planet(k,[-144,-64],6.94,.029,true);
  k.ring([-144,-64],8.02,.3,.024,.006,H.brass,0,360,48);
  obelisk(k,[-134.18,-56.49],4.53,1.85);
  outcrop(k,[-144,-68],k.part.outline,-2.2,22);
}

function escapement(k) {
  const exit=k.c.lay.items.get('ex-h7'),p=[exit.x,exit.y],a=-Math.PI/2,f=axes(p,a);
  k.fit?.openings.push({what:k.part.id,a:[-182,42],b:p,left:f(-10.61),right:f(10.61)});
  for(const s of both) {
    const q=f(10.61*s);
    pier(k,q,a,9.51,2.93,2.46);
    k.box(q,2.47,2.37,9.5,.53,H.pale,a);
    const r=f(10.61*s,1.69);
    rod(k,q,r,8.4,8.4,.74,H.bronze);
    wheel(k,r,8.4,2.02,a,20);
    k.box(q,3.28,2.79,4.31,.36,H.brass,a);
    fork(k,q,a,.997,1.341,2.951,1.204);
    for(const v of both){
      const leg=f(10.61*s+v*.957,.872);
      k.drum(leg,.279,1.183,2.947,H.marble,12,.217,a);
      k.drum(leg,.347,4.113,.226,H.pale,12,.398,a);
      k.drum(leg,.221,4.655,3.388,H.marble,12,.193,a);
    }
  }
  arc(k,p,a,9.72,11.58,10.01,1.95,2.26,H.marble,-90,45,21);
  arc(k,p,a,9.72,10.03,8.45,.27,2.44,H.brass,-90,45,21);
  arc(k,p,a,9.72,11.58,10.01,1.95,2.26,H.marble,60,90,6);
  arc(k,p,a,9.72,10.03,8.45,.27,2.44,H.brass,60,90,6);
  // Bridge the missing sector of the arch with the exposed escape
  // wheel. The unbroken back rib carries the axle through the gap.
  const t=rad(52.5),x=10.49*Math.sin(t),y=9.72+9.06*Math.cos(t);
  arc(k,f(0,-1.16),a,9.72,11.37,9.74,1.4,.84,H.bronze,-90,90,36);
  const pin=f(x,1.67);
  rod(k,f(x,-1.43),pin,y,y,.76,H.iron);
  motion(k,pin,y,a,'spin',-.24,()=>wheel(k,pin,y,3.02,a,22));
  clock(k,f(0,1.16),18.6,3.27,a,true);
  for(let i=0;i<18;i++){
    const t=rad(-85+i*10);
    if(i===14)continue;
    const q=f(10.63*Math.sin(t),1.13),top=9.72+9.12*Math.cos(t);
    k.drum(q,.19,top-.17,.36,H.brass,8);
  }
  const road='p-dial-exit', entry=threshold(k,road,10.4,true);
  const posts=both.map(s=>entry.t(s*10.11));
  opening(k,road,...posts);
  for(const q of posts)obelisk(k,q,5.15,1.53,entry.a);
  planet(k,[-182,42],6.12,.029,true);
  outcrop(k,[-182,42],k.part.outline,-2.21,21);
}

function bridgeWeights(k,b) {
  const a=angle(b.A,b.C),mid=(b.s0+b.s1)/2;
  for(const v of [-16,16]){
    const p=at(b.A,a,mid+v);
    k.box(p,3.1,2*b.w+1.26,5.57,2.35,H.base,a);
    const shaft=at(p,a,0,b.w+1.2);
    rod(k,p,shaft,6.6,6.6,.78,H.iron);
    wheel(k,shaft,6.61,1.94,a,20);
    const pin=at(shaft,a,0,.41);
    rod(k,shaft,pin,6.57,6.57,.51,H.brass);
    pendant(k,pin,6.57,11.47,1.68,a);
  }
}
export function swingBack(k) {
  for(const s of both){
    const p=[54,s*193],a=rad(11*s);
    viaduct(k,p,a,8,90,9.12,5.8,18.26,2.22);
  }
}

export const swingRooms={
  'hub-vestibule':vestibule,'north-arc':counterArc,'south-arc':counterArc,'beat-box-vault':resonator,
  'pivot-gallery':pivotGallery,'hub-dial':hubDial,'west-gate-tower':tower,'escapement-exit':escapement,
};
export const swingRoads={'the-long-swing/p-dial-exit':bridgeWeights};
