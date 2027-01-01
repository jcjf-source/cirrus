// The white track splits at six. A black meridian connects its terraces
// and continues through the two halves of the gnomon's shoe.
import { H, rad, at, angle, len, lerp, polar, box2, turn, obelisk, arch, rod, hoop, wheel, clock,
  numeral, motion, armillary, weight } from './kit.js';
import { westTrain, eastHours, registerFace, hourFloor, spurs, skerrySpurs, sweep, rimStair } from './west-horizons.js';
import { gnomon } from './west-gnomon.js';
import { needle, hangingBay, pendant, outcrop } from './metalwork.js';
import { sides, line, curve, arcade as colonnade, broken, lintel, pier, plinth, rose, roadFrame, globe, seal, rail } from './west-arcades.js';

function meridian(k,p,q,y=0) {
  const a=angle(p,q);
  k.bar(p,q,.84,y+.029,.006,H.shade);
  for(const s of sides)
    k.bar(at(p,a,0,s*.53),at(q,a,0,s*.53),.092,y+.029,.006,H.brass);
}

// Register graduations, cast into the bezels of the horizontal dials.
// These are veneers on solid stone, with no extra backs below the floor.
function bezel(k,p,r,w,y,n) {
  const arc=(d,t,h=y)=>{const [x,z]=polar(p,d,t);return [x,k.y+h,z];};
  for(let i=0;i<n;i++) {
    const a=i*360/n,b=(i+1)*360/n,t=i%4?.047:.102;
    const mark=t/r*180/Math.PI;
    k.batch.face([arc(r,a),arc(r-w,a),arc(r-w,b),arc(r,b)],H.slate);
    k.batch.face([arc(r,a-mark,y+.005),arc(r-w,a-mark,y+.005),
      arc(r-w,a+mark,y+.005),arc(r,a+mark,y+.005)],H.brass);
  }
}

function lozenge(k,p,a,l,w,y=.024) {
  for(const [s,d,c] of [[1,0,H.bronze],[.897,.005,H.brass],[.797,.011,H.slate]]) {
    const P=[at(p,a,0,l*s),at(p,a,w*s),at(p,a,0,-l*s),at(p,a,-w*s)];
    k.slab(P,y+d,.006,c);
  }
}

// Each inclined rack is fixed at two points through the obelisk. Its
// teeth follow the very same ellipse when seen in plan.
function rack(k,p,y,r,w,d,a,lean) {
  hoop(k,p,y,r,w,d,H.brass,a,0,360,48,lean);
  hoop(k,p,y,r-.047,w*.43,d+.061,H.bronze,a,0,360,48,lean);
  for(const side of sides) {
    rod(k,p,at(p,a,side*(r-w*.5)),y,y,.156,H.bronze,.219);
    k.drum(at(p,a,side*(r-w*.48)),.115,y-d*.62,d*1.24,H.brass,8);
  }
  const tooth=(t,z)=>[[-2.64,-.048],[-1.86,.173],[1.86,.173],[2.64,-.048]].map(([b,dr])=>{
    const h=(r+dr)*Math.cos(rad(t+b)),u=(r+dr)*Math.sin(rad(t+b));
    const [x,v]=at(p,a,u,h*Math.sin(lean)+z*Math.cos(lean));
    return [x,k.y+y+h*Math.cos(lean)-z*Math.sin(lean),v];
  });
  for(let i=0;i<32;i++)k.shell(tooth(i*11.25,-d*.396),tooth(i*11.25,d*.396),H.brass);
}

function sundialPost(k,p,h,w,a=0) {
  needle(k,p,h,w,a);
  const foot=h*.181,rise=h*.702;
  for(let i=0;i<4;i++) {
    const t=a+i*Math.PI/2;
    // A fan-shaped cut around the socket echoes the clocks at the fork.
    const q=at(p,t,0,w*.548),y=foot*.61;
    for(let j=0;j<8;j++) {
      const ray=(d,x)=>{
        const b=rad(45*j);
        return [w*(d*Math.sin(b)+x*Math.cos(b)),y+w*(d*Math.cos(b)-x*Math.sin(b))];
      };
      k.section(q,t,[ray(.025,0),ray(.102,-.013),ray(.102,.013)],w*.048,H.brass);
    }
    for(const s of sides) {
      const from=at(p,t,s*w*.413,w*.512);
      k.box(from,w*.065,w*.06,foot*.343,foot*.51,H.bronze,t);
    }
    const x=(u,f,d)=> {
      const [x,z]=at(p,t,w*(.38-.215*f)*u,w*(.454-.215*f)+d);
      return [x,k.y+foot+rise*f,z];
    };
    // A split cutting through a side of the shaft. The narrow sloping
    // planes differ on adjacent faces but meet at the same height.
    const seam=b=>.49+.219*(.5+.5*Math.sin(2*b+p[0]*.46));
    const l=seam((i+1)%4),r=seam(i);
    const path=[[-1,l],[-.62,l+.039],[-.246,l-.019],[.23,r-.066],[.471,r-.017],[1,r]];
    for(let j=1;j<path.length;j++) {
      const [u,b]=path[j-1],[v,f]=path[j];
      k.batch.face([x(u,b-.006,.009),x(v,f-.007,.009),x(v,f+.004,.009),x(u,b+.005,.009)],H.ink);
      k.batch.face([x(u,b+.005,.009),x(v,f+.004,.009),x(v,f+.008,.003),x(u,b+.01,.003)],H.base);
    }
  }
}

// Small lengths of the gallery moulding broken away at the open ends.
function spalls(k,p,a) {
  for(let i=0;i<14;i++) {
    const r=(i===0?.754:.308/Math.sqrt(i))*(1+.42*Math.cos(p[0]+3*i));
    const q=at(p,a,.387*Math.sin(7*i)+i*.108,.74*Math.cos(5*i));
    const poly=f=>[[-1,-.341],[-.36,-.592],[1,-.43],[.798,.272],[.21,.52],[-.82,.38]]
      .map(([x,z])=>at(q,a+.82*i,x*r*f,z*r*f));
    k.slab(poly(1),0,.234*r,i%3?H.pale:H.stone,poly(.822));
  }
}

// A continuous frieze, stopped at the same bay lines as the columns.
// Small diamond bosses pin each return, with a longer one at the key.
function arcade(k,pts,h,r,d=1.85) {
  colonnade(k,pts,h,r,d);
  if(k.layer==='surrounds')return;
  for(let j=1;j<pts.length;j++) {
    const l=pts[j-1],q=pts[j],a=angle(l,q),m=lerp(l,q,.5),w=len(l,q)/2;
    const boss=(x,y,s,t,z)=>{
      const lozenge=f=>[[x,y-t*f],[x+s*f,y],[x,y+t*f],[x-s*f,y]];
      k.section(m,a,lozenge(1),d+z,H.bronze);
      k.section(m,a,lozenge(.731),d+z+.047,H.brass);
      k.section(m,a,lozenge(.335),d+z+.076,H.stone);
    };
    boss(0,h-.923,.282,.463,.42);
    for(const side of sides) {
      boss(side*(w-.796),h-1.159,.423,.461,.133);
      const skin=at(m,a,0,side*(d/2+.031));
      k.box(skin,2*w-.57,.084,h-.702,.133,H.bronze,a);
      k.box(skin,2*w-.74,.09,h-.743,.055,H.brass,a);
    }
  }
}

// A four-faced, stepped watch pillar rather than a habitable tower.
function register(k,p,h,a=0) {
  pier(k,p,0,h-4,3.3,3.3,a);
  k.box(p,3.85,3.85,h-4,3.86,H.shade,a);
  for(let j=0;j<4;j++) {
    const t=a+j*Math.PI/2;
    clock(k,at(p,t,0,1.94),h-2.09,1.55,t);
    const post=at(p,t,0,1.714);
    const neck=h-6.415;
    hoop(k,post,neck,.782,.153,.22,H.bronze,t,-90,90,14);
    k.section(post,t,[[-.651,1.436],[.651,1.436],[.651,neck],[-.651,neck]],.17,H.shade);
    k.section(post,t,[[-.403,neck],[0,1.616],[.403,neck],[0,neck+.48]],.236,H.iron);
    k.section(post,t,[[0,1.93],[.092,neck],[0,neck+.265],[-.092,neck]],.307,H.brass);
    for(const s of sides)k.box(at(post,t,s*.704),.12,.249,1.3,neck-1.3,H.brass,t);
    k.box(at(p,t,1.78,1.78),.42,.42,h-4,4,H.brass,t);
  }
  k.box(p,4.36,4.36,h-.17,.33,H.pale,a);
  k.drum(p,1.75,h+.16,1.07,H.bronze,8,.37,a);
  k.drum(p,.25,h+1.2,1.38,H.brass,6,.035,a);
  for(const t of [0,Math.PI/2])hoop(k,p,h+.53,1.403,.149,.147,H.brass,t+a,-90,90,16);
}

function six(k) {
  for(const s of sides) {
    const a=0,p=[s*11.65,176.8];
    sundialPost(k,p,10.45,2.8,a);
    rack(k,p,4.38,2.39,.204,.28,a+.53,1.09);
    k.drum(p,1.84,4.23,.27,H.bronze,8);
    const q=[s*15.69,188];
    plinth(k,q,1.61,1.37,8);
    broken(k,q,s*Math.PI/2,7.6,2.79);
    spalls(k,at(q,s*Math.PI/2,2.638),s*Math.PI/2);
    k.drum(q,.92,1.36,3.89,H.white,10,.77);
    k.drum(q,1.16,4.68,.47,H.brass,10);
  }
  // Two brackets below the arrival terrace echo the larger pair
  // hanging from the sundial at the end of the approach.
  for(const s of sides)hangingBay(k,[s*20,186],-s*Math.PI/2,12.7,1.31);
  meridian(k,[0,169],[0,201.7]);
  for(const r of [6.35,6.86])k.ring([0,181],r,.113,.035,.005,H.brass,0,360,48);
  bezel(k,[0,181],6.743,.382,.03,48);
  numeral(k,[0,181],6,5,0,.034,H.bronze);
  for(const s of sides) {
    lozenge(k,[s*9.53,181],Math.PI/2,2.787,1.467);
    k.bar([s*5.21,170.04],[s*5.21,176.839],.116,.024,.006,H.brass);
    k.bar([s*5.21,185.316],[s*5.21,201.57],.116,.024,.006,H.brass);
  }
}

function apron(k) {
  for(const s of sides) {
    const row=curve([0,108],29.48,70*s,124*s,5);
    arcade(k,row,8.4,.86,2.03);
    const p=[14.78*s,90.78];
    register(k,p,11.16);
    sweep(k,s,p,row);
    // A high loggia on either side of the central span. The outer
    // corners are kept open where the two diagonal stairs land.
    const l=[s*7.45,p[1]];
    pier(k,l,0,9.6,1.98,2.3);
    lintel(k,l,p,9.6,.94,2.24);
    rail(k,l,p,9.6,.95);
    const globePos=[s*11,p[1]];
    k.drum(globePos,1.22,9.64,.54,H.bronze,12,.76);
    armillary(k,globePos,12.54,2.42);
    seal(k,[s*18,95.72],3.62);
    const q=[s*21.4,118.43];
    globe(k,q,2.17,1.44,s*.34);
    rose(k,[s*20,105],5.64);
    k.ring([0,108],16,.36,.033,.005,H.brass,s<0?-156:20,s<0?-20:156,26);
  }
  meridian(k,[0,87],[0,129]);
  for(const r of [6.5,10.47,11.21])k.ring([0,108],r,r*.027,.035,.005,H.bronze,0,360,56);
  for(let i=0;i<12;i++) {
    const t=i*30;
    const l=polar([0,108],6.5,t+15),r=polar([0,108],10.47,t+15);
    k.bar(l,r,i%3?.096:.255,.025,.01,H.bronze);
    numeral(k,polar([0,108],8.46,t),i||12,1.71,rad(t),.034,H.bronze);
  }
  rose(k,[0,108],5.83,12);
  bezel(k,[0,108],10.897,.451,.028,72);
}

// The IX and III terraces carry matching full-size instruments. Centre
// each face on the short edge of the walk, between the two diagonal
// stair mouths. The 24 m combat circle and the meridian stay open.
function rimBlade(k,side) {
  const room=k.part;
  const p=[room.x-side*15.75,room.z],mark=[room.x+side*3,room.z];
  gnomon(k,p);
  const ring=(r,w,y,c)=>k.ring(p,r,w,y,.005,c,0,360,72);
  ring(9.94,.23,.022,H.bronze);
  ring(8.91,.16,.023,H.brass);
  ring(6.51,2.8,.017,H.slate);
  for(const r of [3.76,5.12,6.6])ring(r,.114,.023,H.brass);
  for(let i=0;i<48;i++){
    const t=i*7.5;
    k.ring(p,8.74,1.96,.018,.006,i%2?H.marble:H.pale,t+.16,t+7.34,3);
    k.box(polar(p,9.34,t),i%4?.087:.278,i%4?.33:.71,.027,.007,H.bronze,rad(t));
    if(i%4===0){
      k.bar(polar(p,3.71,t),polar(p,6.45,t),.108,.03,.005,H.brass);
      if(i%24)numeral(k,polar(p,7.69,t),i/4,1.33,rad(t),.029,H.bronze);
    }
  }
  // The slot in the shoe leads to XII on both flanks, even where
  // the incoming stairs meet the room from different bearings.
  for(const s of sides){
    const end=s<0?-18.87:17.07;
    meridian(k,at(p,0,0,8*s),at(p,0,0,end));
    for(const x of sides)k.bar(at(p,0,x*1.45,10.1*s),at(p,0,x*1.45,end),.14,.037,.005,H.brass);
  }
  for(const r of [6.58,7.43,7.92])k.ring(mark,r,.146,.032,.005,H.bronze,0,360,48);
  for(let i=0;i<12;i++)k.box(polar(mark,6.93,i*30),.133,.59,.032,.005,H.brass,rad(i*30));
  bezel(k,mark,7.764,.324,.021,48);
  hourFloor(k,mark,side);
  spurs(k,[room.x,room.z],room.outline,26);
}

// The western housing faces the afternoon sun. A second, cut section
// on the terrace frames the door to the small escapement below.
function west(k) {
  const a=rad(90);
  for(const s of sides) {
    const p=[-115.7,24+s*7.63];
    sundialPost(k,p,s<0?14.63:11.38,3.08,a);
    rack(k,p,6.55,2.63,.21,.33,a+s*.39,1.03);
  }
  const row=curve([-98,24],17.68,-55,14,3);
  arcade(k,row,11.4,.93);
  westTrain(k,row);
  rimBlade(k,-1);
  rose(k,[-104.3,37.1],4.26);
  globe(k,[-90,39.04],2.43,1.58);
}

function niche(k) {
  const p=[-162,24],a=rad(-90);
  spurs(k,p,k.part.outline,21);
  arcade(k,curve(p,12.25,172,368,5),9.88,.75);
  const v=[-171.57,24];
  pier(k,[-172.5,24],0,6.85,4.5,2.31,a);
  for(const [z,y,r,n] of [[24,6.6,4.36,26],[29.56,3.78,2.03,14],[18.4,3.12,2.16,14]]){
    const q=[v[0]+.36,z];
    motion(k,q,y,a,'spin',z===24?.27:-.54,()=>wheel(k,q,y,r,a,n,z===24?H.brass:H.bronze));
    if(z!==24)pier(k,[v[0]-.86,z],0,3.25,2.08,1.69,a);
  }
  k.box([-171,24],16.2,1.96,11.21,.66,H.stone,a);
  k.box([-171,24],16.73,2.27,11.75,.34,H.pale,a);
  rod(k,[-171.7,16.4],[-171.7,31.6],11.18,11.18,.14,H.brass);
  // The fixed half of a chapter ring sits in front of the wheel.
  // Its inner edge is a quarter metre clear of the tallest tooth.
  const brow=[-170.18,24];
  hoop(k,brow,6.6,5.18,.556,.55,H.bronze,a,-90,90,36);
  hoop(k,brow,6.6,5.207,.111,.71,H.brass,a,-90,90,36);
  hoop(k,brow,6.6,4.991,.239,.615,H.iron,a,-90,90,36);
  for(let i=-12;i<=12;i++) {
    const t=7.31*i;
    hoop(k,brow,6.6,5.066,i%3?.244:.405,.67,H.brass,a,t-.838,t+.838,2);
  }
  for(const s of sides) {
    const q=[-169.2,24+s*7.69];
    pier(k,q,0,11.27,1.65,2.16);
    const face=at(q,a,0,.841);
    k.section(face,a,[[-.697,1.36],[.697,1.36],[.697,9.739],[0,10.038],[-.697,9.739]],.16,H.pale);
    k.section(face,a,[[0,1.786],[.436,8.577],[0,9.623],[-.436,8.577]],.199,H.shade);
    k.section(face,a,[[0,2.438],[.162,8.072],[0,8.836],[-.162,8.072]],.236,H.brass);
    hoop(k,face,8.54,.498,.101,.277,H.bronze,a,0,360,20);
    rod(k,at(brow,a,s*4.872),at(q,a,0,-.612),6.68,7.36,.379,H.bronze,.458);
    k.drum(at(brow,a,s*4.89),.496,6.36,.289,H.brass,12);
    rod(k,q,[-171,24+s*7.69],10.22,11.37,.53,H.bronze);
  }
  rose(k,[-166,24],3.86,8,20);
  bezel(k,[-166,24],4.562,.375,.026,52);
  for(const s of sides)lozenge(k,[-161,24+s*6.71],a,4.56,1.423);
}

function east(k) {
  // A preview of Clock Street, straight through an open triple arcade.
  for(const s of sides) {
    const row=line([86,24+s*17.21],[115,24+s*17.21],4);
    arcade(k,row,11.12,.84);
    if(s<0)eastHours(k,row);
  }
  const a=Math.PI/2;
  arch(k,[114,24],17.25,16.45,2.7,a,0,2.04);
  for(const s of sides) {
    const p=[111.17,24+s*8.6];
    register(k,p,10.11,a);
  }
  rod(k,[114,24],[114,24],13.32,15.45,.24,H.brass);
  motion(k,[114,24],13.32,a,'swing',.93,()=>weight(k,[114,24],13.32,6.25,1.35,a));
  rimBlade(k,1);
}

function span(k) {
  const o=[0,18];
  spurs(k,o,k.part.outline,23);
  meridian(k,[0,24.54],[0,35]);
  for(const s of sides) {
    const p=[s*9.03,7.64],q=[s*9.92,28.8];
    sundialPost(k,p,17.1,3.26);
    rack(k,p,7.2,2.96,.31,.49,s*.41,1.21);
    hoop(k,p,7.2,2.96,.19,.41,H.bronze,Math.PI/2-s*.31,0,360,28,1.02);
    obelisk(k,q,6.81,2.48);
    // Rejoin each bridge at the same bearing as its central stripe.
    const {pt,L}=roadFrame(k.c.lay.road(s<0?'p-west-obelisk':'p-east-obelisk'));
    const m=[s*13.17,18],r=3.38;
    registerFace(k,m,s,r);
    const a=angle(m,pt(L));
    meridian(k,[s*7,18],at(m,0,-s*r));
    meridian(k,at(m,a,r),pt(L));
    k.ring(m,r+.14,.12,.026,.006,H.bronze);
    // A pair of divided, bevelled needles point to IX and III.
    const xy=(x,z)=>[s*x,18+z];
    for(const t of sides){
      k.slab([xy(.85,0),xy(1.78,3.16*t),xy(6.19,0)],.022,.005,t<0?H.bronze:H.brass);
      k.slab([xy(1.22,0),xy(1.94,2.55*t),xy(5.39,0)],.029,.005,t<0?H.shade:H.slate);
    }
    k.bar(xy(1.18,0),xy(5.42,0),.102,.034,.005,H.gold);
  }
  k.ring([0,18],7.23,.195,.036,.005,H.bronze);
  bezel(k,[0,18],6.981,.45,.024,48);
  k.drum(o,1.22,.029,.007,H.bronze,32);
  k.drum(o,.97,.036,.005,H.brass,32);
  k.drum(o,.58,.041,.004,H.dark,24);
}

// The axle centres sit on a common arc. Solve for the chord between
// neighbouring wheels using the sum of the two pitch radii. Each wheel
// turns the same number of teeth per second as the next, in reverse.
function crownTrain(k,p,y,side) {
  const R=12.6, pitch=.15;
  let angle=rad(24),prev;
  for(const [i,n] of [18,22,16].entries()) {
    if(prev)angle+=2*Math.asin((n+prev.n)*pitch/(2*R));
    const r=n*pitch+.158;
    const x=side*R*Math.sin(angle),h=y+R*Math.cos(angle);
    const point=at(p,0,x,-1.38);
    // Carry the spindle on a radial outrigger behind the cast band.
    const anchor=at(p,0,x*.81,-.53);
    rod(k,anchor,at(p,0,x,-.53),y+(h-y)*.81,h,.69,H.bronze,.56);
    rod(k,at(p,0,x,-.47),at(p,0,x,-1.85),h,h,.38,H.iron);
    let phase=0;
    if(prev){
      const line=Math.atan2(x-prev.x,h-prev.h);
      phase=(Math.PI-prev.n*(line+prev.phase))/n-line-Math.PI;
    }
    motion(k,point,h,0,'spin',side*(i===1?-1:1)*5.4/n,()=>{
      wheel(k,point,h,r,0,n,i===1?H.bronze:H.brass);
    },phase);
    prev={n,x,h,phase};
  }
}

// The arch has two independent curved rails. The narrow ribs line up
// with the pins on the front, leaving daylight between the castings.
function dawnRing(k,p,y,s) {
  const start=s<0?-90:11, end=s<0?-11:90;
  const arc=(r,w,d,c)=>hoop(k,p,y,r,w,d,c,0,start,end,32);
  arc(11.64,1.59,1.68,H.bronze);
  arc(11.66,.212,1.98,H.brass);
  arc(11.37,.081,1.85,H.iron);
  arc(10.47,.113,1.89,H.iron);
  arc(10.27,.213,2,H.brass);
  const radius=(t,r,w)=>{
    const a=rad(t*s);
    return [r*Math.sin(a)+w*Math.cos(a),y+r*Math.cos(a)-w*Math.sin(a)];
  };
  const plate=(t,profile,depth,c)=>k.section(p,0,profile.map(([r,w])=>radius(t,r,w)),depth,c);
  for(const t of [13,32,51,70,89]) {
    plate(t,[[8.69,-.333],[8.69,.333],[10.42,.24],[10.42,-.24]],1.03,H.bronze);
    plate(t,[[8.81,-.13],[8.81,.13],[10.08,.089],[10.08,-.089]],1.11,H.brass);
    plate(t,[[10.31,0],[10.85,.375],[11.42,0],[10.85,-.375]],1.805,H.brass);
    plate(t,[[10.52,0],[10.85,.212],[11.18,0],[10.85,-.212]],1.835,H.iron);
    plate(t,[[10.698,0],[10.85,.104],[11.002,0],[10.85,-.104]],1.909,H.brass);
  }
  for(let j=0;j<4;j++) {
    const t=22.5+j*19;
    const a=s*t-7.9;
    hoop(k,p,y,11.276,.788,1.753,j%2?H.brass:H.copper,0,a,a+15.8,7);
    for(const side of sides) {
      const [x,h]=radius(t,10.86,.84*side);
      hoop(k,at(p,0,x),h,.279,.075,1.855,H.bronze,0,0,360,12);
      plate(t,[[10.526,side*.56],[10.758,side*.613],[11.182,side*.054],[11.057,side*.023]],
        1.81,H.bronze);
      plate(t,[[10.52,side*1.35],[11.19,side*1.302],[11.09,side*1.405],[10.5,side*1.41]],
        1.818,H.bronze);
    }
    plate(t,[[10.47,0],[10.698,.141],[11.053,0],[10.698,-.141]],1.852,H.iron);
  }
  plate(15.8,[[11.58,-.39],[11.58,.39],[12.54,0]],1.533,H.bronze);
  plate(15.8,[[11.59,-.157],[11.59,.157],[12.417,0]],1.63,H.brass);
  // The cut end of each casting turns back over the rim.
  hoop(k,p,y,11.73,1.754,2.051,H.brass,0,s*11.6-.673,s*11.6+.673,2);
}

// Marble pilasters with a gilded return and a pair of turned columns
// under the spring. The narrow register in the middle faces the dial.
function dawnPier(k,p,y) {
  pier(k,p,0,y,4.4,3.22);
  for(const side of sides) {
    const post=at(p,0,side*1.23,1.59);
    k.drum(post,.409,.72,y-1.53,H.white,16,.359);
    turn(k,post,.72,[[0,.519,H.brass],[.17,.544,H.bronze],[.29,.509,H.brass],
      [.376,.439,H.marble],[.515,.464,H.white],[.609,.403]],16);
    turn(k,post,y-1.966,[[0,.35,H.bronze],[.12,.457,H.brass],[.222,.434,H.bronze],
      [.823,.575,H.brass],[.976,.594,H.marble],[1.09,.473]],16);
    for(let i=-2;i<=2;i++){
      const t=rad(i*34),q=at(post,t,0,.448);
      const u=at(post,t,0,.577);
      rod(k,q,u,y-1.765,y-1.269,.121,H.brass,.157);
    }
    const face=at(p,0,0,1.716);
    k.box(at(face,0,side*.656),.081,.083,1.97,y-3.61,H.brass);
    k.box(face,1.39,.11,side===1?1.887:y-1.67,.088,H.bronze);
  }
  const face=at(p,0,0,1.753);
  k.section(face,0,[[-.402,y-2.07],[.402,y-2.07],[.56,y-2.73],[0,2.382],[-.56,y-2.73]],.058,H.white);
  hoop(k,face,y-3.03,.528,.089,.15,H.bronze,0,0,360,24);
  for(let i=0;i<4;i++) {
    const t=rad(90*i),x=.372*Math.sin(t),h=.372*Math.cos(t);
    k.section(face,0,[[x,y-3.03+h],[h*.288,y-3.03-x*.288],[-h*.288,y-3.03+x*.288]],.176,H.brass);
  }
  k.box(p,5.44,4.25,y-.37,.42,H.bronze);
  k.box(p,5.15,4.07,y+.05,.29,H.marble);
  k.slab(box2(p,5.29,4.16),y-.624,.256,H.white,box2(p,5.457,4.26));
  for(let j=-4;j<=4;j++) {
    const x=j*.55;
    k.section(p,0,[[x,y-.339],[x+.26,y-.158],[x,y+.02],[x-.26,y-.158]],4.303,H.brass);
    k.section(p,0,[[x,y-.266],[x+.123,y-.158],[x,y-.05],[x-.123,y-.158]],4.335,H.bronze);
  }
}

function dawnGlobe(k,p) {
  const a=.36+rad(57),y=13.06;
  armillary(k,p,y,4.79,.36,null);
  const sun=Array.from({length:17},(_,i)=>{
    const t=rad(-86+i*172/16);
    return [Math.sin(t)*1.244,Math.cos(t)*1.244,H.gold];
  });
  turn(k,p,y,sun,32);
  // A stepped ecliptic, tilted to follow the oblique gold meridian.
  for(const [r,w,d,c] of [[5.3,.746,.207,H.bronze],[5.31,.123,.302,H.brass],
    [4.802,.154,.275,H.brass]])hoop(k,p,y,r,w,d,c,a,0,360,64,rad(53));
  for(let i=0;i<36;i++){
    const t=i*10;
    hoop(k,p,y,5.167,i%3?.198:.36,.262,H.brass,a,t-.718,t+.718,2,rad(53));
  }
  turn(k,p,y,[[-5.67,.025,H.brass],[-4.977,.278,H.bronze],[-4.902,.285,H.brass],
    [-4.754,.175,H.bronze],[-4.436,.112]],8);
  k.drum(p,1.283,y-.057,.114,H.bronze,32);
  hoop(k,p,y,1.268,.063,.124,H.brass,.36,0,360,32,rad(-36));
}

// A broken annulus with a continuous inner race. The suspension pin
// bears on the inner race, so there is daylight through the lost hour.
function crown(k) {
  const p=[0,-124.82],y=11.64;
  const b=k.c.lay.road('p-dial-sight'),jamb=s=>at(p,0,s*10.18);
  k.fit?.openings.push({what:'Dawn arch',a:b.A,b:b.C,left:jamb(-1),right:jamb(1)});
  for(const s of sides){
    const base=jamb(s);
    dawnPier(k,base,y);
    dawnRing(k,p,y,s);
    crownTrain(k,p,y,s);
    const pts=curve([0,-96],30,s*28,s*74,4).map(([x,z])=>[x*1.34,z]);
    const post=[s*14.88,pts[0][1]];
    pier(k,post,0,10.95,2.3,2.8);
    const face=at(post,0,0,1.505);
    k.section(face,0,[[-.661,1.69],[.661,1.69],[.661,8.716],[0,9.36],[-.661,8.716]],.13,H.bronze);
    k.section(face,0,[[-.562,1.8],[.562,1.8],[.562,8.65],[0,9.213],[-.562,8.65]],.16,H.marble);
    k.section(face,0,[[0,2.034],[.37,8.374],[0,8.908],[-.37,8.374]],.178,H.pale);
    k.box(post,3.01,3.553,9.313,.357,H.bronze);
    for(let j=-2;j<=2;j++){
      const x=.516*j;
      k.section(post,0,[[x,9.323],[x+.22,9.5],[x,9.659],[x-.22,9.5]],3.591,H.brass);
    }
    const a=at(p,0,s*12.28,1.03);
    k.bar(a,post,2.01,9.11,1.82,H.pale);
    k.bar(a,post,2.28,10.46,.24,H.brass);
    // A quarter wheel winds below each side gallery on an axle run
    // out of the jamb. It stays outside the headroom of the stair.
    const hub=at(p,0,s*12.27,-2.52);
    rod(k,hub,at(p,0,s*12.27,1.2),6.53,6.53,.78,H.bronze);
    wheel(k,hub,6.53,4.59,0,28,H.bronze);
    lintel(k,post,pts[0],9.1,.8,1.79);
    arcade(k,pts,9.1,.8,1.79);
    const q=pts.at(-1);
    for(let i=1;i<pts.length;i++)k.bar(pts[i-1],pts[i],1.97,9.16,.14,H.white);
    broken(k,q,s===1?1.42:1.72,9.1);
    spalls(k,at(q,1.57,2.38,s*.77),s*1.86);
    const q2=[s*18.5,-69.44];
    sundialPost(k,q2,s===1?14.1:12.72,3.1);
    rack(k,q2,5.54,2.58,.29,.31,s*.34,1.19);
    hangingBay(k,[s*42,-96],-s*Math.PI/2,14.5,2.1);
  }
  hoop(k,p,y,8.85,.98,1.47,H.bronze,0,-90,90,48);
  hoop(k,p,y,8.61,.16,1.74,H.brass,0,-90,90,48);
  hoop(k,p,y,8.12,.24,1.78,H.gold,0,-90,90,48);
  hoop(k,p,y,8.88,.126,1.81,H.brass,0,-90,90,48);
  for(let i=-16;i<=16;i++) {
    const t=5.37*i;
    hoop(k,p,y,8.456,i%3?.171:.336,1.681,H.brass,0,t-.379,t+.379,2);
  }
  // The suspension shoe straddles the missing hour on the inner rail.
  k.section(p,0,[[-.481,19.26],[.481,19.26],[.59,20.793],[0,21.398],[-.59,20.793]],2.019,H.bronze);
  k.section(p,0,[[-.209,19.27],[.209,19.27],[.369,20.776],[0,21.085],[-.369,20.776]],2.111,H.brass);
  k.section(p,0,[[0,19.328],[.142,20.139],[0,20.811],[-.142,20.139]],2.188,H.iron);
  rod(k,p,p,17.4,19.74,.34,H.brass);
  turn(k,p,17.729,[[0,.168,H.brass],[.305,.266,H.bronze],[.61,.21,H.brass],
    [1.08,.532,H.bronze],[1.184,.542,H.brass],[1.391,.408,H.iron],[1.574,.372]],16);
  motion(k,p,13.06,0,'turn',.21,()=>dawnGlobe(k,p));
}

function terrace(k) {
  const p=[k.part.x,k.part.z];
  // An inlaid bearing locks the split foot to the clock face. Keep
  // the dark meridian off the numeral band so VI and XII both read.
  const rim=(r,w,y,c)=>k.ring(p,r,w,y,.006,c,0,360,72);
  // The outer table is a fitted pavement. The slate ray panels
  // and the four gear inlays sit between the long octagonal bands.
  const edge=f=>k.part.outline.map(([x,z])=>[x*f,p[1]+(z-p[1])*f]);
  for(const [f,w,c] of [[.855,.21,H.bronze],[.873,.54,H.stone],[.889,.15,H.brass]]){
    const ring=edge(f);
    ring.forEach((a,i)=>k.bar(a,ring[(i+1)%8],w,.009,.007,c));
  }
  for(let i=0;i<48;i++) {
    const t=7.5*i;
    const panel=(r,R,l,u)=>[polar(p,r,l),polar(p,R,l),polar(p,R,u),polar(p,r,u)];
    k.slab(panel(8.78,12.85,t+.16,t+7.34),.003,.007,i%2?H.pale:H.marble);
    if(i%4===2)k.slab(panel(11.27,12.76,t-1.94,t+1.94),.011,.008,H.brass);
    if(i%2===0)k.slab(panel(18.18,19.16,t-5,t+5),.006,.007,H.pale);
  }
  rim(19.22,.13,.017,H.bronze);
  bezel(k,p,12.747,.709,.034,96);
  bezel(k,p,18.883,.681,.031,96);
  rim(12.05,.116,.03,H.brass);
  rim(18.997,.115,.029,H.brass);
  rim(8.71,5.19,.008,H.slate);
  rim(7.17,1.94,.016,H.iron);
  for(const r of [3.62,5.27,7.19,8.7,12.93,17.82])rim(r,.18,.022,H.brass);
  for(let j=0;j<12;j++) {
    const t=j*30;
    numeral(k,polar(p,15.39,t),j||12,2.61,rad(t),.034,H.bronze);
    k.bar(polar(p,3.57,t),polar(p,8.65,t),.11,.021,.006,H.brass);
    k.bar(polar(p,8.71,t),polar(p,12.91,t),.1,.018,.008,H.stone);
    const a=t+15,v=polar(p,18.23,a);
    if(j%3===1) {
      const v=polar(p,22.8,a);
      seal(k,v,3.52,20);
      for(const side of sides)seal(k,polar(p,24.39,a+side*11.36),1.6,14);
    } else {
      const slab=(w,r)=>[polar(p,18.21,a-w),polar(p,r,a-w),polar(p,r,a+w),polar(p,18.21,a+w)];
      const long=Math.abs(Math.sin(rad(a)))>.88,r=long?34.79:26.51;
      k.slab(slab(5.09,r),.002,.006,H.bronze);
      k.slab(slab(4.48,r-.212),.009,.006,H.slate);
      k.bar(v,polar(p,r-.263,a),.109,.016,.006,H.brass);
      for(const d of sides)k.bar(polar(p,19.021,a),polar(p,21.725,a+4.48*d),.103,.017,.006,H.brass);
    }
  }
  for(const s of sides) {
    lozenge(k,polar(p,28.75,90*s),Math.PI/2,4.245,3.551);
    k.bar(polar(p,18.21,90*s),polar(p,37.82,90*s),1.44,.002,.006,H.pale);
    for(const d of sides)k.bar([18.21*s,.8*d-96],[37.82*s,.8*d-96],.12,.012,.006,H.brass);
  }
  k.box([0,-112.23],1.8,6.34,.022,.007,H.iron);
  meridian(k,[0,-125.5],[0,-114.18]);
  meridian(k,[0,-108.93],[0,-104.38]);
  meridian(k,[0,-77.73],[0,-66.51]);
  gnomon(k,p);
  crown(k);
  outcrop(k,p,k.part.outline);
  spurs(k,p,k.part.outline,34);
  for(const s of sides)hangingBay(k,[s*13,-65],0,9.2,1.45);
}

function sight(k) {
  meridian(k,[0,-203.8],[0,-187.2]);
  meridian(k,[0,-180.8],[0,-172]);
  for(const s of sides) {
    const x=s*18;
    arcade(k,line([x,-200.37],[x,-177],3),9.85,.85);
    sundialPost(k,[s*10.37,-200.72],7.7,2.28);
    rose(k,[s*10.36,-187.49],4.21,8,23);
  }
  for(let i=0;i<12;i++) {
    const t=30*i;
    k.bar(polar([0,-184],4.37,t),polar([0,-184],5.45,t),i%3?.13:.25,.034,.008,H.brass);
  }
  for(const r of [4.33,5.54])k.ring([0,-184],r,.14,.026,.007,H.bronze,0,360,60);
  numeral(k,[0,-184],12,4.13,0,.034);
  for(const s of sides) {
    k.bar([s*5.7,-203.8],[s*5.7,-172],.146,.021,.007,H.brass);
    lozenge(k,[s*10.36,-195],0,2.736,1.759);
  }
}

// A few numerals are set into the walkway rather than standing across
// it. At the flights the two lines terminate on the same marble riser.
function trace(k,b) {
  const {pt}=roadFrame(b);
  for(const [a,z,y,h] of b.parts) {
    if(y===h)meridian(k,pt(a-b.s0+.15),pt(z-b.s0-.15),y);
  }
}

function verge(k,b) {
  const {pt,a,L,y}=roadFrame(b);
  meridian(k,pt(),pt(L),y);
  for(const s of sides) {
    const q=pt(L*(s===1?.36:.62),s*(b.w+1.27));
    const m=pt(L*(s===1?.36:.62),s*(b.w+.1));
    k.box(m,2.56,2.13,y-5.88,5.15,H.stone,a);
    k.box(m,3.01,2.54,y-.88,.53,H.brass,a);
    motion(k,q,y-.94,a,'spin',s*.26,()=>wheel(k,q,y-.94,4.14,a,27));
    rod(k,q,pt(L*(s===1?.36:.62),0),y-5.49,y-1.1,.79,H.pale);
  }
}

function weights(k,b) {
  const {pt,L,a,y}=roadFrame(b);
  for(const s of sides){
    const q=pt(.48*L,s*(b.w+.96));
    k.box(q,1.98,2.16,y-1.38,1.31,H.base,a);
    rod(k,q,pt(.48*L),y-1.01,y-.76,.52,H.brass);
    pendant(k,q,y-1.29,10.6,1.79,a);
  }
}

export const roads={
  'p-six-apron'(k,b) {
    const {pt,L}=roadFrame(b);
    trace(k,b);
    for(const s of sides)for(let j=1;j<=5;j++)numeral(k,pt(j*L/6,s*3.27),6+s*j,1.62);
  },
  'p-apron-west':rimStair,'p-apron-east':rimStair,
  'p-apron-obelisk':trace,
  'p-west-obelisk':verge,'p-east-obelisk':verge,
  'p-west-dial':weights,'p-east-dial':weights,
  'p-dial-sight':trace,
};
export const rooms={
  'six-landing':six,'gnomon-apron':apron,'west-rim-walk':west,
  'escapement-niche':niche,'east-rim-walk':east,'obelisk-span':span,
  'first-dial-court':terrace,'noon-sightline':sight,
};

// The gap of noon stays directly behind the open crown when seen from
// the quays. The paired arcades in the east foreshadow Clock Street.
export function beyond(k) {
  k.c.skerrySpurs=skerrySpurs;
  const p=[0,-304];
  k.fit?.decks.push({P:box2(p,50,50),y:4.96});
  k.drum(p,8.22,-53,48,H.base,9,32.6);
  k.drum(p,31.5,-5,8.26,H.stone,12,35.89);
  k.drum(p,36,3.25,1.71,H.pale,12);
  outcrop(k,p,Array.from({length:12},(_,j)=>polar(p,36,j*30)),3.27,32);
  for(const s of sides) {
    const x=s*15.8;
    pier(k,[x,p[1]],4.95,39,11.84,12);
    clock(k,[x,p[1]+6.2],35,5.07,0,true);
    obelisk(k,[x,p[1]],11.8,4.72,0,43.95);
    hoop(k,p,34,17.37,3.04,4.7,H.marble,0,s<0?-92:18,s<0?-18:92,16);
    hoop(k,p,34,16.35,.86,4.91,H.brass,0,s<0?-92:16,s<0?-16:92,16);
    obelisk(k,[s*26.13,-299.55],19.9,4,0,4.94);
    const z=24+s*10.79;
    const row=line([173,z],[260,z],6);
    arcade(k,row,24.67,1.89,3.9);
    k.bar(row[0],row.at(-1),5.6,-1.91,1.91,H.stone);
    for(let j=0;j<row.length;j++) {
      const q=row[j];
      k.drum(q,1.18,-23-(j%3)*2.64,21.2+(j%3)*2.64,H.base,7,2.51);
      if(j)hoop(k,at(q,0,-7.25),-9.56,8.38,1.45,2.96,H.pale,0,-90,90,12);
    }
    k.fit?.decks.push({P:box2([216.5,z],92,7),y:0});
  }
  arch(k,[248,24],21.52,31,4.58,Math.PI/2,0,3.4);
  weight(k,[248,24],27.1,16.3,3.1,Math.PI/2);
}
