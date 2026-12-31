// Clock Street. Turn the cases on the same centre as the dial or bob.
// The profile runs from the front centre outwards to the rim, across
// the edge and back in. Sharing those edges keeps even the thin bands
// continuous in the close view up the street.
import {H,at,rad,rod,hoop,solid,turn,armillary,orb} from './kit.js';
import {both,axes} from './east-frame.js';

function turned(k,p,a,y,r,profile,n,domed=false){
  const band=(R,d)=>Array.from({length:n},(_,i)=>{
    const u=2*Math.PI*i/n;
    const [x,z]=at(p,a,r*R*Math.sin(u),r*d);
    return [x,k.y+y+r*R*Math.cos(u),z];
  });
  // The raised front and back of a weight are shallow spherical
  // caps. Their centres lie behind the opposite face of the case.
  const cap=d=>{
    const [x,z]=at(p,a,0,-Math.sign(d)*.65*r);
    return [x,k.y+y,z];
  };
  let prev;
  for(const [R,d,c] of profile){
    const centre=domed&&R<=.65?cap(d):null;
    const next=band(R,d);
    if(!prev)k.batch.face(next.slice().reverse(),c);
    else for(let i=0;i<n;i++){
      const j=(i+1)%n;
      k.batch.face([prev[j],next[j],next[i],prev[i]],c,1,centre?'smooth':'band',centre);
    }
    prev=next;
  }
  k.batch.face(prev,profile.at(-1)[2]);
}

// The dial has ivory chapter marks round a blue enamel centre.
// Leave the black and copper hands free on their original spindles.
export function enamel(k,p,a,y,r) {
  turned(k,p,a,y,r,[
    [.17,.05,H.bronze],[.22,.047,H.brass],[.46,.044,H.shade],
    [.48,.05,H.brass],[.56,.044,H.blue],[.6,.052,H.brass],[.6,.03,H.bronze],
  ],24);
  const q=at(p,a,0,.045*r);
  for(let i=0;i<6;i++){
    const u=rad(30*i),x=.56*r*Math.sin(u),h=.56*r*Math.cos(u);
    rod(k,at(q,a,-x),at(q,a,x),y-h,y+h,.02*r,H.brass,.012*r);
  }
}

// Lenticular brass weights. The two flanges meet at the seam round
// the edge. The bosses on the rim double as the suspension collar
// and the threaded nut for fine adjustment.
export function regulatorBob(k,p,a,centre,length,r,large) {
  const y=centre-length;
  turned(k,p,a,y,r,[
    [.13,.404,H.gold],[.39,.36,H.gold],[.6,.26,H.brass],[.65,.19,H.gold],
    [.69,.2,H.bronze],[.72,.25,H.gold],[.78,.25,H.brass],[.94,.175,H.brass],
    [.96,.19,H.bronze],[1,.12,H.gold],[1,-.12,H.bronze],[.95,-.19,H.brass],
    [.71,-.23,H.bronze],[.62,-.29,H.brass],[.39,-.36,H.brass],[.14,-.401,H.gold],
  ],40,true);
  k.record(p,r*2,r*.82,y-r,2*r,a,H.brass,'bob');
  const t=axes(p,a);
  for(let i=0;i<32;i++){
    const u=i*Math.PI/16,pt=(l,d)=>[l*Math.sin(u)+d*Math.cos(u),l*Math.cos(u)-d*Math.sin(u)];
    const pts=[[.76,0],[.86,.035],[.926,0],[.86,-.035]].map(([l,d])=>{
      const [x,h]=pt(l*r,d*r);
      return [x,y+h];
    });
    k.section(t(0,.217*r),a,pts,.078*r,i%4?H.bronze:H.gold);
  }
  const n=large?.35:.11;
  k.drum(p,.024*r,y-(1+n)*r,(n+.045)*r,H.brass,8,.144*r,a);
  const f=centre-length*.12;
  k.section(p,a,[[-.38*r,f],[.38*r,f],[.142*r,f+.26*r],[-.142*r,f+.26*r]],.21*r,H.brass);
  for(const s of both){
    const q=t(s*.34*r);
    k.drum(q,.19*r,y+.84*r,.39*r,H.brass,8,.079*r,a);
    for(const h of [f+.2,centre-length*.63+.205])
      k.box(t(s*.34*r,.24),.123,.157,h-.074,.148,H.gold,a);
  }
  turned(k,p,a,centre,r,[
    [.102,.246,H.gold],[.188,.212,H.bronze],[.227,.242,H.gold],[.27,.176,H.brass],[.27,-.138,H.bronze],
  ],20);
}

// A tapered armoured sleeve around the line between two joints.
// Work in the vertical plane of the limb so the cuffs stay square
// to the inclined forearm and the hammer handle.
function sleeve(k,p,q,y,h,profile){
  const a=Math.atan2(q[1]-p[1],q[0]-p[0]);
  const run=Math.hypot(q[1]-p[1],q[0]-p[0]),l=Math.hypot(run,h-y);
  const d=2*Math.max(...profile.map(v=>v[1]));
  k.record(at(p,a,run*.5),l,d,(y+h-d)/2,d,a,profile[0][2],'sleeve',Math.atan2(h-y,run));
  let prev;
  for(const [t,r,c] of profile) {
    const next=Array.from({length:8},(_,i)=>{
      const u=r*Math.cos(i*Math.PI/4),v=r*Math.sin(i*Math.PI/4);
      const [x,z]=at(p,a,t*run+u*(h-y)/l,v);
      return [x,k.y+y+t*(h-y)-u*run/l,z];
    });
    if(!prev)k.batch.face(next,c);
    else for(let i=0;i<8;i++){
      const j=(i+1)%8;
      k.batch.face([prev[i],next[i],next[j],prev[j]],c,1,'band');
    }
    prev=next;
  }
  k.batch.face(prev.reverse(),profile.at(-1)[2]);
}

// Pairs of bell strikers face the procession. The wrists share the
// hammer shaft but sit at different heights. A separate cuisse, knee
// pin and greave let the advancing foot take the maker's weight.
export function striker(k,p,a,hand) {
  const t=(x,z=0)=>at(p,a,hand*x,z);
  k.box(p,1.94,1.68,0,.29,H.stone,a);
  k.box(p,1.72,1.54,.28,1.22,H.marble,a);
  k.box(p,1.87,1.67,1.49,.17,H.brass,a);
  k.box(p,1.82,1.61,1.66,.12,H.iron,a);
  solid(k,p,1.94,1.68,a);
  k.box(t(0,.766),1.423,.09,.401,.945,H.stone,a);
  k.box(t(0,.816),1.313,.047,.463,.816,H.marble,a);
  turned(k,t(0,.851),a,.887,.346,[[.26,.21,H.brass],[.69,.081,H.bronze],[.83,.16,H.brass],[.96,-.058,H.bronze]],12);
  for(const s of both){
    const hip=t(s*.287),foot=t(s*.359,s*.173),knee=t(s*.337,s*.153+.147);
    const toes=t(s*.392,s*.173+.234);
    k.drum(toes,.232,1.78,.12,H.bronze,8,.214,a);
    k.drum(foot,.234,1.785,.238,H.brass,8,.162,a);
    sleeve(k,foot,knee,1.914,2.79,[
      [0,.133,H.bronze],[.17,.149,H.brass],[.56,.207,H.brass],[.84,.185,H.brass],[1,.174,H.bronze],
    ]);
    k.drum(knee,.198,2.662,.312,H.iron,8,.171,a);
    turned(k,at(knee,a,0,.146),a,2.819,.206,[[.56,.44,H.gold],[.92,.176,H.brass],[1,-.25,H.bronze]],10);
    sleeve(k,knee,hip,2.908,3.794,[
      [0,.16,H.bronze],[.121,.196,H.bronze],[.62,.276,H.brass],[.73,.267,H.bronze],[1,.221,H.brass],
    ]);
    k.drum(hip,.273,3.587,.143,H.bronze,8,.315,a);
  }
  k.drum(p,.409,3.54,.56,H.iron,10,.421,a);
  k.drum(p,.512,3.629,.3,H.bronze,10,.45,a);
  k.drum(p,.479,3.94,.12,H.brass,10);
  k.drum(p,.456,4.035,.796,H.brass,10,.607,a);
  k.drum(p,.615,4.801,.255,H.bronze,10,.337,a);
  k.drum(p,.249,5.015,.26,H.iron,8);
  k.drum(p,.387,5.012,.085,H.brass,10,.34,a);
  k.section(t(0,.472),a,[[0,3.42],[.292,3.936],[-.292,3.936]],.117,H.brass);
  k.section(t(0,.518),a,[[0,3.539],[.146,3.871],[-.146,3.871]],.083,H.bronze);
  const helm=t(0,.047);
  k.drum(helm,.228,5.186,.299,H.brass,10,.342,a);
  k.drum(helm,.353,5.477,.086,H.ink,10);
  k.drum(helm,.389,5.558,.234,H.bronze,10,.287,a);
  k.drum(helm,.299,5.785,.164,H.brass,10,.051,a);
  k.box(t(0,.389),.065,.084,5.294,.368,H.gold,a);
  k.drum(helm,.398,5.573,.041,H.gold,10,.385,a);
  turned(k,t(0,.554),a,4.652,.234,[
    [.156,.362,H.gold],[.347,.328,H.bronze],[.59,.175,H.brass],[.77,.267,H.gold],[1,.21,H.bronze],[1,-.156,H.iron],
  ],16);
  const base=t(.117,.636),head=t(1.04,.91);
  sleeve(k,base,head,2.15,5.64,[
    [0,.115,H.brass],[.047,.065,H.brass],[.896,.069,H.bronze],[.964,.112,H.brass],[1,.089,H.bronze],
  ]);
  sleeve(k,at(head,a,-.492),at(head,a,.492),5.594,5.594,[
    [0,.159,H.brass],[.065,.209,H.gold],[.16,.214,H.bronze],[.24,.173,H.brass],
    [.754,.173,H.brass],[.83,.214,H.brass],[.934,.214,H.bronze],[1,.159,H.gold],
  ]);
  for(const s of both){
    const shoulder=t(.61*s),elbow=t((s>0?.884:.697)*s,.256),h=s>0?4.54:4.118,
      u=(h-2.15)/3.49,grip=t(.117+.923*u,.636+.274*u);
    const hinge=s>0?4.074:3.863;
    sleeve(k,shoulder,elbow,4.744,hinge,[
      [0,.176,H.iron],[.28,.205,H.bronze],[.57,.183,H.brass],[.982,.135,H.brass],
    ]);
    turn(k,shoulder,4.593,[[-.012,.125,H.bronze],[0,.331,H.brass],[.077,.354,H.bronze],[.26,.316,H.brass],[.383,.198,H.brass],[.418,.02]],10,a);
    k.drum(elbow,.198,hinge-.115,.242,H.iron,10);
    sleeve(k,elbow,grip,hinge,h,[
      [.06,.127,H.bronze],[.196,.189,H.bronze],[.27,.194,H.brass],[.872,.112,H.brass],[.975,.131,H.bronze],
    ]);
    k.drum(grip,.139,h-.139,.269,H.bronze,8);
    for(const d of [-.085,0,.085])k.drum(grip,.182,h+d-.034,.063,H.brass,8,.164,a);
  }
}

// Latitude lines and six great circles revolve with the inner sphere.
// Keep all these bands inside the fixed, graduated bronze yoke.
export function meridians(k,p,a,y,r){
  armillary(k,p,y,r,a,null);
  const R=.26*r;
  turn(k,p,y,Array.from({length:19},(_,i)=>{
    const u=rad(i*10-90);
    return [R*Math.sin(u),Math.max(.02,R*Math.cos(u)),H.gold];
  }),36,a,y);
  for(let i=0;i<6;i++)
    hoop(k,p,y,R+.045,.092,.08,H.bronze,a+rad(i*30),0,360,36);
  for(const i of [-2,-1,0,1,2]){
    const u=rad(i*30);
    hoop(k,p,y+R*Math.sin(u),R*Math.cos(u)+.069,.133,i?.076:.181,H.bronze,a,0,360,36,Math.PI/2);
  }
  for(const s of both){
    const h=y+s*R;
    k.drum(p,.716,h-.287,.574,H.bronze,16);
    k.drum(p,.782,h-.068,.136,H.brass,16);
  }
  // Thin raised borders on the oblique ecliptic band. Retain the
  // original number of divisions to keep all the edges concentric.
  for(const f of [.903,.952])
    hoop(k,p,y,r*f,r*.009,r*.047,H.bronze,a+rad(57),0,360,36,rad(53));
}

// A sighting pin aligned with a minute mark on the fixed yoke.
export function pole(k,p,a,y,r,degrees){
  const u=rad(degrees),point=(l,w=0)=>[l*Math.sin(u)+w*Math.cos(u),l*Math.cos(u)-w*Math.sin(u)];
  const mount=point(r+.53);
  orb(k,at(p,a,mount[0]),y+mount[1],.972,a,H.brass);
  const corner=(l,w,d=0)=>{
    const [x,h]=point(r+l,w);
    const [X,Z]=at(p,a,x,d);
    return [X,k.y+y+h,Z];
  };
  const shoulder=[corner(1.21,-.842),corner(1.21,0,.516),corner(1.21,.842),corner(1.21,0,-.516)];
  for(let i=0;i<4;i++){
    const l=shoulder[i],b=shoulder[(i+1)%4];
    k.batch.face([l,b,corner(3.62,0)],H.gold);
    k.batch.face([b,l,corner(.48,0)],H.bronze);
  }
}
