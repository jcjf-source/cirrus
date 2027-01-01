// A section of Clock Street measures eight metres from joint to joint.
// The galleries are three storeys high. A few clock towers project past
// the cornice and the girders bear on pairs of ground-floor piers.
import { H, at, rad, solid, rod, hoop, clock, wheel, weight, motion, turn } from './kit.js';
import { enamel, regulatorBob } from './east-chasing.js';
import { both, axes, pier, archTop, arc, course, pinnacle, girder } from './east-frame.js';

import { breach } from './east-fracture.js';

export const bay=8;
const half=bay/2;
const east=rad(90);

// Every ground arch has a pair of enamel spandrels set just outside
// the brass archivolt. The little six-spoked wheels are inlaid in
// these plates. Their feet are clear of the curve of the opening.
function spandrels(k,t,a){
  for(const s of both){
    const u=t(s*3.34,1.972);
    turn(k,u,0,[
      [.52,.344,H.stone],[.68,.294,H.brass],[.765,.257,H.white],
      [3.067,.227,H.bronze],[3.18,.258,H.brass],[3.36,.33,H.brass],[3.53,.35],
    ],8,a);
    k.box(u,.72,.77,3.488,.152,H.marble,a);
    const corner=(z,x,y,r,c)=>k.section(t(0,z),a,[[x*s,y],[(x-r)*s,y],[x*s,y-r]],.094,c);
    corner(2.283,3.323,6.94,1.932,H.bronze);
    corner(2.331,3.228,6.857,1.597,H.shade);
    const m=t(s*2.763,2.398);
    const disk=r=>Array.from({length:8},(_,i)=>[r*Math.cos(rad(i*45)),6.385+r*Math.sin(rad(i*45))]);
    k.section(m,a,disk(.39),.095,H.brass);
    k.section(at(m,a,0,.048),a,disk(.316),.039,H.slate);
    k.record(t(s*2.763,2.335),.78,.23,5.995,.78,a,H.brass,'spandrel');
    for(const u of [0,60,120]){
      const x=.337*Math.cos(rad(u)),h=.337*Math.sin(rad(u));
      rod(k,at(m,a,-x,.063),at(m,a,x,.063),6.385-h,6.385+h,.065,H.brass,.058);
    }
    // The lancet on the high pier continues through both storeys.
    k.section(t(3.55*s,2.473),a,[[-.164,7.95],[.164,7.95],[.164,15.05],[0,15.56],[-.164,15.05]],.071,H.stone);
  }
}

// Continuous moulding around the windows. Each section folds from
// the marble above the reveal over a chamfer and back to the glass.
// Close the end of the moulding against the capital of its mullion.
function light(k,p,a,top,back=.416){
  const y=top-1.86,t=axes(p,a);
  let prev;
  for(let i=-5;i<=5;i++){
    const u=Math.sin(rad(18*i)),v=Math.cos(rad(18*i));
    const point=(r,h,d)=>{
      const [x,z]=t(r*u,d);
      return [x,k.y+h,z];
    };
    const edge=[point(1.515,top,back),point(1.515,top,2.171),point(1.515,y+1.29*v,2.171),
      point(1.305,y+1.113*v,2.289),point(1.224,y+1.036*v,2.17),point(1.224,y+1.036*v,back)];
    if(prev)for(let j=0;j<edge.length;j++){
      const b=(j+1)%edge.length;
      k.batch.face([prev[j],prev[b],edge[b],edge[j]],j===2?H.white:j===3?H.brass:H.pale);
    }
    if(Math.abs(i)===5){
      const [A,B,C,D,E,F]=edge;
      const cap=pts=>k.batch.face(i<0?pts.slice().reverse():pts,H.pale);
      cap([A,B,C]);cap([A,C,F]);cap([F,C,E]);cap([C,D,E]);
    }
    prev=edge;
  }
  k.section(t(0,2.245),a,[[-.111,top-.91],[.111,top-.91],[.254,top],[-.254,top]],.245,H.brass);
  k.record(t(0,1.34),3.03,1.84,top-.65,.65,a,H.pale,'arch head');
}

const baluster=[[0,.157,H.white],[.177,.13,H.marble],[.45,.081,H.marble],[.698,.152]];

// A broad opening marks the workshop beside each clock. The paired
// arches of the ordinary bays return one storey below it.
function lunette(k,p,a){
  const t=axes(p,a);
  for(const s of both){
    const q=t(2.92*s);
    k.box(q,.41,4.33,12.08,2,H.marble,a);
    k.box(q,.74,4.53,13.65,.34,H.stone,a);
    k.box(t(0,2.05*s),5.91,.435,12.08,.791,H.pale,a);
    k.box(t(0,2.05*s),6,.53,12.869,.123,H.brass,a);
  }
  archTop(k,p,a,6.2,16.4,4.33,1.756,1.16);
  for(const s of both)arc(k,t(0,2.276*s),a,13.924,2.848,1.826,.105,.115,H.brass,-90,90,10);
}

// A dark recess, two arched lights and a balcony. The bearing of the
// cornice is the same on a gallery and on its cut end.
function loggia(k,p,a,y,top,through){
  const t=axes(p,a),h=top-y;
  // The outer wall of an open gallery has the same twin arches.
  // Return the vault over the centre line and guard the rear edge.
  if(through){
    for(const s of both)light(k,t(1.515*s),a+Math.PI,top,0);
    k.box(t(0,-1.86),6.74,.42,y,.77,H.stone,a);
    k.box(t(0,-1.86),6.8,.51,y+.76,.13,H.white,a);
  }else{
    k.box(t(0,-.96),6.77,2.81,y,h,H.pale,a);
    k.box(t(0,.48),6.07,.23,y+.12,h-.72,H.shade,a);
  }
  for(const j of [-1,0,1]){
    if(through){
      k.box(t(j*3.03,-1.29),.54,1.77,y,h-1.77,H.pale,a);
      k.box(t(j*3.03,-1.29),.74,1.97,top-2.13,.36,H.stone,a);
      k.box(t(j*3.03),.54,.87,y,h,H.pale,a);
    }
    const u=t(j*3.03,1.3);
    k.box(u,.54,1.76,y,h-1.77,H.marble,a);
    k.box(u,.74,1.97,y+h-2.13,.36,H.stone,a);
    k.box(u,.71,1.95,y,.31,H.white,a);
  }
  for(const s of both)
    light(k,t(1.515*s),a,top,through?0:.416);
  k.box(t(0,2.28),6.84,.59,y,.23,H.stone,a);
  k.box(t(0,2.36),6.77,.51,y+.87,.17,H.marble,a);
  for(let j=-6;j<=6;j++){
    const q=t(j*.501,2.35);
    if(j%6)turn(k,q,y+.205,baluster,5,a);
    else k.box(q,.39,.27,y+.22,.68,H.white,a);
  }
  if(through)return;
  for(const s of both){
    const q=t(1.515*s,.635);
    k.box(q,.084,.167,y+.31,h-.89,H.brass,a);
    k.box(q,2.646,.117,y+1.714,.075,H.bronze,a);
  }
}

function workshop(k,p,a,open){
  const t=axes(p,a);
  k.box(t(0,-.74),6.67,3.28,7.47,8.9,H.stone,a);
  k.box(t(0,.97),5.65,.31,7.5,7.63,H.ink,a);
  archTop(k,t(0,1.69),a,6.38,16.44,1.61,2.83,1.01);
  for(const s of both){
    const u=t(2.96*s,1.74);
    k.box(u,.56,1.45,7.44,5.47,H.marble,a);
    k.box(u,.81,1.56,12.49,.44,H.brass,a);
  }
  // Axles run back through the opening to the inner wall.
  const face=t(0,1.82);
  rod(k,p,t(0,2.49),12.44,12.44,.37,H.bronze);
  if(open){
    // Clock Street's open workshops pair a 24-tooth wheel with a 12-tooth pinion. Measure
    // the contact line in the local frame of each opposed gallery.
    const x=1.32,y=9.05,pin=t(x,1.82),contact=Math.atan2(x,y-12.44);
    rod(k,t(x),pin,y,y,.27,H.bronze);
    motion(k,face,12.44,a,'spin',.29,()=>wheel(k,face,12.44,2.47,a,24,H.brass),-contact);
    motion(k,pin,y,a,'spin',-.58,()=>wheel(k,pin,y,1.29,a,12,H.copper),Math.PI/12-contact-Math.PI);
    // The sleeve at the back of the case clears the moving spokes.
    rod(k,t(-1.33,1.34),t(-1.33,1.34),7.47,10.87,.27,H.brass);
  }else{
    clock(k,t(0,2.47),12.44,2.62,a);
    enamel(k,t(0,2.47),a,12.44,2.62);
    for(const s of both)k.box(t(s*.87,1.92),.22,.31,7.46,2.95,H.brass,a);
    wheel(k,t(0,1.91),9.38,1.61,a,16,H.bronze);
    const pin=t(0,.47);
    // The axle now spans the air between the crown stones, with a
    // pendant bearing tying its middle back to the gallery overhead.
    rod(k,t(0,-1.85),t(0,1.86),6.68,6.68,.251,H.bronze);
    k.box(pin,.297,.389,6.391,.698,H.brass,a);
    weight(k,pin,6.43,4.27,.95,a);
    solid(k,pin,2.08,2.01,a);
  }
  // The bronze oriel bows out over the arch on two cut brackets.
  // Every rod lands on the same arc as the rim of the sill.
  const rail=x=>t(x,3.196-.111*x*x);
  k.box(t(0,2.18),5.81,.66,7.42,.29,H.stone,a);
  for(const s of both){
    const q=t(1.992*s,2.219);
    k.section(q,a+east,[[.091,6.48],[.82,7.234],[.82,7.5],[-.31,7.5],[-.31,6.48]],.31,H.bronze);
  }
  for(let i=-6;i<=6;i++){
    const x=.462*i,q=rail(x);
    k.drum(q,.091,7.63,.93,H.brass,6,.061,a);
    if(i===6)continue;
    const v=rail(x+.462);
    k.slab([t(x,2.17),q,v,t(x+.462,2.17)],7.378,.248,H.bronze);
    k.bar(q,v,.299,7.554,.152,H.brass);
    k.bar(q,v,.252,8.442,.164,H.brass);
  }
}

// A single raised clock on the important returns. No roof over the
// rest of the street, just the balustrade and the cut line of the sky.
function turret(k,p,a){
  const t=axes(p,a);
  k.box(p,5.14,4.29,17,5.26,H.marble,a);
  // A dark pitched cap behind the white pediment, with brass ribs
  // terminating in a jack rail between the two ridge finials.
  const roof=t(0,-.23);
  k.section(roof,a,[[-2.52,22.43],[2.52,22.43],[1.62,24.82],[-1.62,24.82]],3.95,H.shade);
  k.box(roof,3.46,4.02,24.79,.14,H.brass,a);
  for(const s of both){
    for(const z of [-2,-.82,.36,1.54])
      rod(k,t(s*2.51,z),t(s*1.62,z),22.53,24.82,.102,H.bronze);
    pinnacle(k,t(s*1.56,1.57),24.86,.41,a);
    const g=at(p,a,s*2.559);
    k.section(g,a+east,[[-.74,17.24],[.74,17.24],[.74,20.39],[0,21.38],[-.74,20.39]],.132,H.shade);
    k.box(g,.21,.111,17.46,3.46,H.brass,a);
  }
  for(const s of both){
    k.box(t(2.36*s,1.86),.56,1.02,17,5.13,H.marble,a);
    pinnacle(k,t(2.31*s,1.84),22.45,.57,a);
  }
  clock(k,t(0,2.27),19.52,2.07,a);
  course(k,p,a,21.95,5.72,4.86,.56);
  k.section(t(0,2.05),a,[[-2.76,22.5],[2.76,22.5],[0,24.46]],.54,H.marble);
  k.section(t(0,2.34),a,[[-1.87,22.75],[1.87,22.75],[0,24.08]],.08,H.stone);
  k.record(p,5.52,4.52,22.5,1.96,a,H.marble,'pediment');
  for(const s of both)rod(k,t(2.87*s,2.07),t(0,2.07),22.53,24.56,.28,H.brass,.67);
  pinnacle(k,t(0,2.05),24.48,.69,a);
}

// Two colonnades carry the gallery. Each truss lands on four separate
// shoes at the joint. A transverse arch leaves the aisle open between
// the inner and outer lines, even where the bridge bears on the wall.
function aisle(k,p,a,spring){
  const t=axes(p,a);
  for(const s of both){
    const q=t(0,s*1.826);
    for(const u of both)k.box(t(u*.66,s*1.826),1.32,1.168,0,.285,H.stone,a,'pier');
    solid(k,q,2.64,1.168,a);
    k.box(q,2.49,1.11,.28,.16,H.white,a);
    k.box(q,2.31,1.055,.431,.125,H.bronze,a);
    if(spring){
      // Round tapered drums in the winding hall.
      turn(k,q,.54,[[0,.537,H.marble],[.22,.517,H.brass],[.29,.487,H.pale],
        [2.63,.427,H.brass],[2.74,.457,H.marble],[2.983,.602]],12,a);
    }else{
      k.box(q,1.21,.92,.54,2.98,H.marble,a);
      for(const u of both)k.box(t(u*.42,s*2.284),.117,.078,.54,2.93,H.bronze,a);
      k.box(q,1.41,1.066,3.217,.313,H.stone,a);
    }
    k.box(q,2.32,1.176,3.49,.194,H.white,a);
    k.box(q,2.53,1.214,3.68,.182,H.brass,a);
  }
  // A pair of haunches rises from the outer capitals, with a gilt
  // line on the soffit seen from the long axis of the street.
  arc(k,p,a+east,3.53,1.519,1.166,.28,1.48,H.marble,-90,90,8);
  arc(k,p,a+east,3.53,1.29,.93,.093,1.56,H.brass,-90,90,8);
  for(const s of both){
    k.box(t(0,1.788*s),1.46,1.09,3.847,3.187,H.pale,a);
    k.box(t(0,1.788*s),1.527,1.143,3.861,.21,H.stone,a);
  }
  k.box(p,1.34,2.72,6.586,.45,H.stone,a);
  k.box(p,.77,2.72,6.505,.092,H.brass,a);
}

function frontage(k,p,a,kind,upper){
  const t=axes(p,a);
  for(const s of both){
    const post=t(s*3.55);
    k.box(post,.9,4.72,7.42,9.08,H.pale,a);
    k.box(t(s*3.55,2.28),.56,.41,7.53,8.83,H.marble,a);
    k.box(t(s*3.55,2.23),.79,.59,15.86,.49,H.brass,a);
  }
  // Separate front and rear arches allow a view along the full aisle
  // above eye level too. The clock weight hangs between the two spans.
  archTop(k,t(0,1.711),a,6.68,7.04,1.088,2.48,1.63);
  arc(k,t(0,-1.81),a,3.84,3.156,3.203,.503,.977,H.marble,-90,90,10);
  arc(k,t(0,-1.81),a,3.84,2.756,2.79,.119,1.093,H.bronze,-90,90,10);
  spandrels(k,t,a);
  arc(k,t(0,2.33),a,3.84,3.11,2.8,.12,.18,H.brass);
  course(k,p,a,7.01,bay,4.98,.46);
  if(kind===0){
    loggia(k,p,a,7.47,11.79,true);
    course(k,p,a,11.77,6.44,4.77,.31);
    if(upper==='lunette')lunette(k,p,a);
    else loggia(k,p,a,12.08,16.4,upper==='open');
  }else workshop(k,p,a,kind===2);
  course(k,p,a,16.39,bay,4.99,.61);
  if(kind===1)turret(k,p,a);
  else{
    k.box(t(0,2),bay,.52,17,.87,H.pale,a);
    k.box(t(0,2),bay,.67,17.84,.18,H.marble,a);
    for(const s of both)pinnacle(k,t(3.43*s,2),17.99,.51,a);
  }
}

export function fronts(k,x,z,s,n,spring=false,brokenEnd=0){
  const a=s<0?0:Math.PI;
  const rhythm=spring?[2,0,2,0,0,2,1,0]:[0,1,0,2];
  for(let i=0;i<n;i++){
    if(i)aisle(k,[x+i*bay-half,z],a,spring);
    const upper=spring?'open':i%4===0?'lunette':'glazed';
    frontage(k,[x+i*bay,z],a,rhythm[i%rhythm.length],upper);
  }
  // The cut ends show the inner train behind the upper galleries.
  for(const dir of both){
    const q=[x+(dir>0?n*bay:0)-half,z],face=-east*dir,t=axes(q,face);
    const toe=at(q,0,-dir*.66);
    pier(k,toe,a,3.97,1.32,4.82);
    k.box(at(q,0,-dir*.33),.66,4.42,3.95,3.08,H.pale,a);
    if(dir===brokenEnd){
      breach(k,q,face,dir<0);
      continue;
    }
    k.box(q,3.82,.24,7.54,8.71,H.dark,face);
    for(const j of both) k.box(t(j*2.06,.11),.38,.38,7.51,8.88,H.marble,face);
    wheel(k,t(0,.26),13.43,1.78,face,18);
    rod(k,q,t(0,.692),13.43,13.43,.36,H.iron);
    for(const j of both){
      const u=t(j*.59,.21);
      k.box(u,.13,.17,7.54,4.55,H.brass,face);
      const h=(dir*j>0?9.65:8.48);
      k.drum(u,.308,h,.886,H.copper,8,.264);
      k.drum(u,.333,h+.17,.167,H.brass,8);
    }
    // Deeply sunk marble back to the exposed lower pier.
    k.box(t(0,-.155),3.36,.208,.78,2.394,H.stone,face);
    k.box(t(0,-.049),2.992,.164,.961,2.076,H.marble,face);
    k.section(t(0,.073),face,[[0,1.268],[.612,1.981],[0,2.694],[-.612,1.981]],.109,H.brass);
  }
}

// Braced pendulum truss with a bearing on each face. Two shallow
// concentric arches have their feet in the gallery cross-walls.
export function bridgeClock(k,p,w,phase){
  const t=axes(p,east),large=w>40;
  const y=large?26.74:18.31,span=w-3.68;
  const rise=large?7.24:5.22,r=span/2;
  for(const s of both){
    const q=t(s*(w/2)),inner=t(s*r),h=y-17;
    // Half-bays butt together here. The pier above the joint continues
    // both shafts up to a common bronze cap, under the girder.
    k.box(q,3.41,3.07,17,h+.09,H.pale,east);
    k.box(inner,.88,2.17,y-rise-.29,rise+.41,H.bronze,east);
    if(large){
      k.box(t(s*(w/2-1.59)),.45,2.99,17,h,H.marble,east);
      for(const v of both)clock(k,t(s*w/2,v*1.63),y-4.73,1.53,v>0?east:-east);
    }
    // A paired strap fastens the steel springing to the truss.
    for(const d of [-1.12,1.12]){
      const foot=t(s*r,d);
      k.box(foot,.728,.207,y-rise-.25,1.963,H.brass,east);
      hoop(k,foot,y-rise+.582,.322,.127,.362,H.bronze,east,0,360,12);
    }
    course(k,q,east,y-.41,4.14,3.52,.65);
    k.box(q,2.69,2.72,y+.19,1.7,H.stone,east);
    pinnacle(k,q,y+1.84,1.28,east);
  }
  girder(k,p,east,y,w,1.84,1.23,Math.round(w/2.25));
  arc(k,p,east,y-rise,r+.52,rise+.44,.69,1.72,H.bronze,-90,90,36);
  arc(k,p,east,y-rise,r-.36,rise-.43,.21,1.64,H.brass,-90,90,36);
  for(const j of [-6,-5,-4,-3,-2,2,3,4,5,6]){
    const a=rad(12*j),q=t(r*Math.sin(a));
    k.box(q,.27,.88,y-rise+(rise-.52)*Math.cos(a),rise-(rise-.52)*Math.cos(a)+.08,H.brass,east);
  }
  const centre=y+.43,bob=large?2.71:1.94,length=large?14.82:10.56;
  const pivot=t(0,2.04);
  rod(k,t(0,-1.78),pivot,centre,centre,.74,H.bronze);
  for(const s of both){
    const face=t(0,s*1.22);
    wheel(k,face,centre,large?3.01:2.33,east,24,H.bronze);
    hoop(k,face,centre,large?2.37:1.83,.21,.37,H.brass,east,0,360,30);
  }
  motion(k,pivot,centre,east,'swing',Math.sqrt(9.81/length),()=>{
    rod(k,pivot,pivot,centre-length+.87*bob,centre,.137*bob,H.bronze);
    regulatorBob(k,pivot,east,centre,length,bob,large);
    for(const s of both){
      const q=at(pivot,east,s*bob*.34);
      k.box(q,.163,.22,centre-length+bob*.73,length-bob*.73,H.brass,east);
    }
    k.box(pivot,bob*.82,.57,centre-.26,.51,H.brass,east);
    for(const d of [.12,.63])k.box(pivot,bob*.91,.41,centre-length*d,.41,H.bronze,east);
  },phase,large?.58:.53);
}
