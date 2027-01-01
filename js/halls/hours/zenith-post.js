// The post office is a working desk. The same cases, packets, sorting
// racks and bells recur on the terraces along the delivery route.
import { H, at, rod, hoop, orb, motion, wheel, column, clock, turn } from './kit.js';
import { axes, both, course, arc, archTop } from './east-frame.js';
import { pier } from './zenith-instruments.js';
import { chain } from './metalwork.js';
import { parcel, rack, letters } from './zenith-mail.js';

// The mouths are open beneath the casting. The striking ball hangs
// below the rolled lip where it can still be seen from the platform.
export function bell(k,p,y,r) {
  const cast=rows=>turn(k,p,y,rows.map(([h,w,c])=>[h*r,w*r,c]),14);
  cast([[-1.326,.834,H.bronze],[-1.326,.98,H.gold],[-1.272,1,H.brass],
    [-1.213,.95,H.bronze],[-1.184,.867,H.brass],[-.933,.69,H.gold],
    [-.89,.686,H.bronze],[-.868,.652,H.brass],[-.318,.555,H.gold],
    [-.27,.565,H.bronze],[-.233,.529,H.brass],[-.088,.431,H.bronze],[0,.136]]);
  const inner=(j,h,u)=>{
    const [x,z]=at(p,j*Math.PI/7,u*r);
    return [x,k.y+y+r*h,z];
  };
  const throat=[];
  for(let i=0;i<14;i++){
    const rim=j=>inner(j,-1.326,.834),wall=j=>inner(j,-.884,.524);
    k.batch.face([rim(i),rim(i+1),wall(i+1),wall(i)],H.bronze,.63,'smooth');
    throat.push(wall(i));
  }
  k.batch.face(throat,H.ink);
  k.record(p,2*r,2*r,y-1.326*r,1.326*r,0,H.brass,'bell');
  k.drum(p,r*.145,y-.084*r,.16*r,H.bronze,8);
  k.drum(p,r*.071,y-1.44*r,.57*r,H.iron,6);
  k.drum(p,r*.226,y-1.48*r,.144*r,H.bronze,9,.142*r);
  k.drum(p,r*.106,y-1.659*r,.179*r,H.brass,9,.226*r);
}

function stud(k,p,y,r,d,n=10){
  for(const [R,z,c] of [[1,1,H.bronze],[.78,1.12,H.gold],[.49,1.24,H.brass]]){
    const face=Array.from({length:n},(_,i)=>{
      const t=i*2*Math.PI/n;
      return [r*R*Math.cos(t),y+r*R*Math.sin(t)];
    });
    k.section(p,0,face,z*d,c);
  }
}

// An iron finger carries a hinged, folded brass feather. Six points
// around each section describe two creases and a raised central rib.
// Two cuts in the thin trailing edge split the silhouette near its tip.
function quill(k,elbow,s,x,h,i){
  const L=Math.hypot(x-2.86,h-6.94),cos=(x-2.86)/L,sin=(h-6.94)/L;
  const pos=(v,w=0)=>[s*(v*cos-w*sin),6.94+v*sin+w*cos];
  const start=L*(.385-.009*i),[u,b]=pos(start),pin=at(elbow,0,u);
  rod(k,elbow,pin,6.94,b,i===0?.162:.081,H.iron,.121);
  stud(k,pin,b,.098,.263,8);
  // Short overlapping coverts protect the joint of the long, split
  // flights. Along each crease one edge catches light, one stays dark.
  const base=at(elbow,0,0,.115);
  const plates=[pos(.136,-.031),pos(start*.741,-.115),pos(start+.22,.012),
    pos(start*.79,.093),pos(start*.33,.078)];
  k.section(base,0,plates,.086,i%2?H.bronze:H.brass);
  k.section(at(base,0,0,.046),0,[pos(.238,-.027),pos(start*.734,-.056),
    pos(start+.191,.012),pos(start*.698,.026)],.016,H.gold);
  const point=(t,v,d)=>{
    const [u,y]=pos(start+t*(L-start),v);
    return [elbow[0]+u,k.y+y,elbow[1]+d];
  };
  const stations=[[0,.038,.057],[.14,.079,.158],[.46,.107,.223],[.63,.105,.214],
    [.655,.103,.071],[.679,.102,.208],[.772,.095,.18],[.788,.093,.088],
    [.81,.087,.168],[.917,.067,.102],[1,.006,.006]];
  const colors=[H.gold,H.brass,H.gold,H.brass,H.bronze,H.brass];
  let previous;
  for(const [t,upper,lower] of stations){
    const v=t>.79?.093-(t-.79)*.256:.093;
    const cross=[point(t,0,v),point(t,upper,.028),point(t,upper,-.028),
      point(t,0,-v),point(t,-lower,-.024),point(t,-lower,.024)];
    if(previous){
      for(let j=0;j<6;j++){
        const l=(j+1)%6;
        const face=[previous[j],cross[j],cross[l],previous[l]];
        k.batch.face(s>0?face:face.reverse(),colors[j],1,'smooth');
      }
    }else k.batch.face(s>0?cross:cross.slice().reverse(),H.bronze);
    if(t===1)k.batch.face(s>0?cross.slice().reverse():cross,H.gold);
    previous=cross;
  }
  k.section(elbow,0,[pos(start,.036),pos(start+.79*(L-start)),pos(start,-.028)],.216,H.gold);
  k.record(at(elbow,0,s*(x-2.86)/2),L,.232,(6.94+h-.13)/2,.13,0,H.gold,
    'feather',Math.atan2(sin,s*cos));
}

function wing(k,p,s){
  const f=axes(p,0),root=f(s*2.48,-.49),elbow=f(s*2.86,-.49);
  rod(k,root,elbow,5.36,6.94,.352,H.bronze,.358);
  rod(k,root,elbow,5.36,6.94,.217,H.iron,.436);
  rod(k,f(s*1.71,-.44),elbow,5.64,6.94,.134,H.iron,.176);
  stud(k,f(s*2.617,-.49),5.909,.228,.481,14);
  stud(k,elbow,6.94,.329,.513,16);
  const crest=(row,z,color)=>k.section(elbow,0,row.map(([x,y])=>[s*x,6.94+y]),z,color);
  crest([[-.52,-.136],[-.402,.192],[-.204,.33],[.248,.429],[.126,.248],[-.24,.015]],.44,H.brass);
  crest([[.029,.347],[.29,.466],[.87,.692],[.676,.474],[.214,.23]],.297,H.gold);
  crest([[-.512,-.143],[-.356,.214],[.039,.536],[-.127,.255]],.512,H.gold);
  const fan=[[5.96,8.89],[5.98,8.31],[5.89,7.74],[5.78,7.16],
    [5.39,6.56],[5.12,6.04],[4.66,5.63],[4.28,5.29],[3.97,5.13]];
  for(const [i,[x,h]] of fan.entries()){
    quill(k,elbow,s,x,h,i);
    if(i<4||i%2)continue;
    // The fixed cheek pin stands ahead of the quill. Its hanging
    // links and bell rock about that same pin as a single assembly.
    const pivot=f(s*x,.22),y=h-.045;
    rod(k,f(s*x,-.49),pivot,y,y,.09,H.bronze);
    stud(k,f(s*x,-.49),y,.104,.143,8);
    stud(k,pivot,y,.103,.157);
    motion(k,pivot,y,0,'swing',1.43,()=>{
      chain(k,pivot,y,y-1.427,.51*s,.124);
      bell(k,pivot,y-1.44,i===6?.21:i===8?.302:.339);
    },.7*s,.105);
  }
  // Two slack stays return to the shoulder, behind the free links.
  const stay=(X,Y,U,V,sag)=>{
    let q=f(s*X,-.155),h=Y;
    for(let j=1;j<=10;j++){
      const t=j*.1,next=f(s*(X+t*(U-X)),-.155);
      const y=Y+t*(V-Y)-sag*4*t*(1-t);
      rod(k,q,next,h,y,.054,H.bronze);
      h=y;q=next;
    }
  };
  const catchPin=f(s*5.12,-.155);
  rod(k,catchPin,f(s*5.12,-.48),7.65,7.65,.086,H.bronze);
  stud(k,catchPin,7.65,.085,.116);
  stay(5.12,7.65,2.86,6.94,.664);
  stay(5.12,7.65,3.97,5.085,.541);
}

// Each shutter has its own carriage lamp under a projecting hook.
function lamp(k,p){
  const q=at(p,0,0,.39),root=at(p,0,0,.081);
  rod(k,root,q,3.79,3.898,.059,H.brass);
  rod(k,root,root,3.51,3.921,.119,H.bronze);
  hoop(k,q,3.801,.094,.029,.046,H.brass,0,0,360,10);
  turn(k,q,3.14,[[.356,.214,H.gold],[.382,.214,H.bronze],[.44,.185,H.brass],
    [.54,.107,H.bronze],[.554,.083,H.gold],[.572,.072,H.bronze],[.604,.033]],8);
  k.drum(q,.138,3.076,.425,H.light,8,.189);
  for(let i=0;i<8;i++){
    const t=i*Math.PI/4;
    rod(k,at(q,t,.132),at(q,t,.191),3.078,3.504,.024,H.bronze);
  }
  turn(k,q,3.076,[[-.129,.022,H.bronze],[-.045,.153,H.gold],[.021,.16,H.bronze],[.047,.151]],8);
  k.record(q,.31,.31,2.948,.145,0,H.bronze,'lamp foot');
  orb(k,q,2.95,.048,0,H.brass);
}

function cornice(k,f){
  for(const s of both){
    k.box(f(s*2.369,1.92),2.31,.196,4.81,.731,H.marble);
    k.box(f(s*2.369,2.015),2.319,.083,4.89,.572,H.ink);
    for(const h of [4.91,5.412])k.box(f(s*2.368,2.062),2.316,.047,h,.035,H.brass);
    for(const [x,r] of [[1.561,.194],[1.942,.174],[2.611,.218],[3.061,.218]]){
      const q=f(s*x,2.09);
      hoop(k,q,5.178,r,.043,.096,H.brass,0,0,360,12);
      for(let i=0;i<4;i++){
        const t=i*Math.PI/4,u=r*.77*Math.cos(t),v=r*.77*Math.sin(t);
        rod(k,at(q,0,-u),at(q,0,u),5.178-v,5.178+v,.036,H.bronze,.114);
      }
      stud(k,q,5.178,.058,.145,8);
    }
    for(const x of [2.104,3.294]){
      const q=f(s*x,1.923);
      k.box(q,.394,.567,4.644,.987,H.marble);
      k.box(f(s*x,2.202),.294,.07,4.835,.609,H.stone);
      k.box(f(s*x,2.236),.215,.043,4.881,.516,H.pale);
      for(const h of [4.694,5.506,5.712])k.box(q,.453,.65,h,.124,H.white);
      k.drum(q,.192,5.836,.076,H.brass,8,.149);
      orb(k,q,6.032,.152,0,H.marble);
    }
    k.box(f(2.69*s,1.873),.822,.087,3.581,.691,H.dark);
    for(let i=0;i<3;i++)k.box(f(2.69*s,1.86),.793,.174,3.903+i*.137,.069,H.slate);
    for(const u of both)k.box(f(2.69*s+.394*u,1.957),.046,.077,1.098,3.169,H.bronze);
    k.box(f(2.69*s,1.966),.284,.085,1.153,.073,H.brass);
    lamp(k,f(s*2.063,1.871));
  }
  hoop(k,f(0,1.83),5.47,1.447,.21,.314,H.marble,0,-90,90,28);
  hoop(k,f(0,1.987),5.47,1.405,.062,.084,H.white,0,-90,90,28);
  hoop(k,f(0,2.018),5.47,1.321,.065,.148,H.gold,0,0,360,40);
  k.section(f(0,2.084),0,[[-.116,3.943],[.116,3.943],[.22,4.31],[-.22,4.31]],.16,H.white);
  k.section(f(0,2.156),0,[[-.069,3.991],[.069,3.991],[.135,4.194],[-.135,4.194]],.053,H.brass);
}

// An open register with a dipped quill and the next dispatch.
function counter(k,f){
  k.box(f(0,1.621),4.545,1.477,1.647,.013,0x74412c);
  for(let i=-1;i<=1;i++){
    k.box(f(i*1.21,2.314),.958,.093,.743,.494,H.marble);
    k.box(f(i*1.21,2.369),.264,.059,1.069,.073,H.brass);
  }
  const register=f(-1.112,1.813);
  k.box(register,.996,.712,1.66,.049,0x773827,-.093);
  for(const s of both){
    const page=(u,y)=>[u*s,y];
    k.section(register,-.093,[page(.014,1.703),page(.482,1.703),page(.482,1.788),
      page(.159,1.822),page(.014,1.766)],.683,H.marble);
    for(let i=-2;i<=2;i++){
      rod(k,at(register,-.093,s*.181,i*.112),at(register,-.093,s*.421,i*.112),
        1.822,1.794,.013,H.iron,.014);
    }
  }
  k.record(register,.975,.694,1.709,.113,-.093,H.marble,'ledger');
  const ink=f(-.392,1.474);
  k.record(ink,.241,.241,1.66,.206,0,H.ink,'inkwell');
  turn(k,ink,1.66,[[0,.104,H.brass],[.022,.131,H.ink],[.133,.124,H.blue],
    [.179,.071,H.brass],[.191,.083,H.gold],[.212,.076,H.ink],[.218,.041]],10);
  k.drum(ink,.064,1.842,.019,H.ink,10);
  rod(k,ink,at(ink,0,-.404),1.852,2.712,.034,H.brass);
  k.section(ink,0,[[-.411,2.722],[-.318,2.396],[-.147,2.154],[-.118,2.43],[-.174,2.612]],.026,H.white);
  letters(k,f(.352,1.766),.207,1.66,.693,2);
  parcel(k,f(1.222,1.563),.14,1.66,.924,true,true);
}

// A transverse roller and paired forked levers drive the wings.
// The two meshing wheels pass under the barrel on the rear wall.
function roller(k,f){
  const pin=f(0,-2.119);
  const axle=(u,r,d,c)=>{
    const ring=Array.from({length:16},(_,j)=>[r*Math.cos(j*Math.PI/8),5.542+r*Math.sin(j*Math.PI/8)]);
    k.section(f(u,-2.119),Math.PI/2,ring,d,c);
  };
  k.record(pin,3.386,.506,5.224,.646,0,H.bronze,'roller');
  axle(0,.211,3.386,H.bronze);
  axle(0,.331,1.348,H.brass);
  for(const s of both){
    axle(s*.541,.359,.062,H.gold);
    axle(s*.721,.31,.106,H.bronze);
    axle(s*1.359,.287,.481,H.brass);
    axle(s*1.661,.259,.121,H.bronze);
    const mount=f(s*1.369,-2.119),knee=f(s*1.709,-1.205),hub=f(s*2.617,-.49);
    rod(k,mount,knee,5.54,6.073,.254,H.bronze,.292);
    rod(k,knee,hub,6.073,5.909,.181,H.iron,.181);
    stud(k,knee,6.073,.187,.249,12);
    k.box(f(s*1.369,-1.916),.484,.373,5.151,.319,H.iron);
    k.box(f(s*2.851,-1.858),.391,.218,.872,4.334,H.marble);
    for(const y of [.826,4.961])k.box(f(s*2.851,-1.866),.483,.261,y,.23,H.white);
  }
  k.drum(pin,.073,5.844,1.339,H.bronze,10);
  for(const y of [6.679,7.077])k.drum(pin,.114,y,.084,H.gold,10);
  k.drum(pin,.112,7.161,.327,H.brass,10,.013);
  rod(k,at(pin,0,-1.026),at(pin,0,1.024),6.926,6.926,.051,H.gold);
  k.section(pin,0,[[.702,6.753],[1.218,6.926],[.702,7.109],[.767,6.926]],.07,H.brass);
  for(const s of both)k.section(pin,0,[[-1.062,6.926],[-.473,6.926],
    [-.664,6.926+s*.156],[-1.243,6.926+s*.156]],.078,H.brass);
}

// The twelve by five metre stone counter carries the whole mechanism.
// The footprint and the frontal clock are square to the post's plan axis.
export function dispatch(k){
  const z=k.c.lay.items.get('z-dispatch-post'),p=[z.x,z.y],f=axes(p,0);
  k.slab([f(-6,-2.5),f(6,-2.5),f(6,1.4),f(4.9,2.5),f(-4.9,2.5),f(-6,1.4)],0,.12,H.base);
  k.box(p,7.62,4.92,0,.21,H.pale);
  course(k,p,0,.21,7.27,4.79,.33);
  k.box(f(0,-.91),6.97,1.48,.54,4.88,H.stone);
  rack(k,f(0,.05),0,4.06,3.68,.54,7,5);
  for(const s of both){
    const q=f(2.69*s);
    pier(k,q,0,1.61,3.71,5.16,.54);
    k.box(at(q,0,0,1.66),.84,.31,1.11,3.15,H.shade);
    for(let i=0;i<10;i++)k.box(at(q,0,0,1.86),.79,.17,1.32+i*.258,.091,H.slate);
    arc(k,at(q,0,0,1.72),0,4.26,.57,.78,.14,.43,H.marble);
    for(const side of both){
      column(k,at(q,0,side*.609,1.79),3.79,.179,.79);
      k.box(at(q,0,.62*side,1.81),.28,.34,4.48,.72,H.marble);
    }
    const shelf=f(s*4.62,.14);
    k.box(shelf,2.15,2.31,.12,.34,H.stone);
    parcel(k,shelf,0,.46,1.92);
    parcel(k,f(s*4.54,.18),-.07*s,1.76,1.4,true,true);
    letters(k,f(s*4.593,1.52),s*.23,.12,.731);
    parcel(k,f(s*4.68,-1.54),.03*s,.12,1.65,true);
    wing(k,p,s);
  }
  course(k,p,0,5.22,7.34,3.92,.54);
  // Recessed pigeonholes, stone shutters and a deep projecting sill.
  archTop(k,f(0,1.08),0,4.6,5.28,.97,1.45,1.26);
  for(const s of both)k.box(f(1.86*s,1.09),.38,1.01,1.37,2.04,H.pale);
  k.box(f(0,1.52),4.24,1.42,.54,.91,H.pale);
  for(const i of [-1,0,1])k.box(f(1.21*i,2.23),1.04,.13,.69,.61,H.stone);
  k.box(f(0,1.61),4.59,1.52,1.45,.21,H.bronze);
  k.box(f(0,1.42),1.44,1.02,5.26,.86,H.bronze);
  clock(k,f(0,1.99),5.47,1.28,0,false,300,60);
  // The larger consignments are lashed behind the clock. Leave the
  // upper half of its enamel face clear against the sky.
  parcel(k,f(-1.794,.092),-.137,5.76,1.41,true);
  parcel(k,f(-1.73,.071),.035,6.564,1.047,true,true);
  parcel(k,f(-.127,-.061),.043,5.76,1.523);
  parcel(k,f(1.728,.312),.117,5.76,1.649,true);
  parcel(k,f(1.624,.328),-.13,6.7,.948,true);
  for(const s of both){
    letters(k,f(s*3.02,.481),-.32*s,5.76,.688);
    parcel(k,f(s*2.847,1.338),.077*s,5.76,.69,true);
  }
  cornice(k,f);
  counter(k,f);
  // Two counter-rotating wheels and a roller occupy the back, above
  // the return slot. Keep both moving faces proud of the stone.
  k.box(f(0,-1.76),4.84,.22,1.26,.69,H.ink);
  k.box(f(0,-1.88),5.26,.68,1.23,.16,H.brass);
  for(const s of both){
    const hub=f(1.32*s,-2.14);
    rod(k,hub,f(1.32*s,-1.18),3.7,3.7,.36,H.iron);
    motion(k,hub,3.7,0,'spin',s*.17,()=>wheel(k,hub,3.7,1.32*18/17.2,0,18),
      s<0?-Math.PI/2:Math.PI/2+Math.PI/18);
  }
  letters(k,f(-1.483,-1.982),.16,1.39,.682,4);
  letters(k,f(.282,-1.975),-.19,1.39,.721);
  roller(k,f);
}
