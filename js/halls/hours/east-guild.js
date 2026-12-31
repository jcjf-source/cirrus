// A section of Clock Street measures eight metres from joint to joint.
// The galleries are three storeys high. A few clock towers project past
// the cornice and the girders bear on pairs of ground-floor piers.
import { H, at, rad, solid, rod, hoop, clock, wheel, weight, motion } from './kit.js';
import { both, axes, pier, archTop, arc, course, pinnacle, girder } from './east-frame.js';

export const bay=8;
const half=bay/2;
const east=rad(90);

// A dark recess, two arched lights and a balcony. The bearing of the
// cornice is the same on a gallery and on its cut end.
function loggia(k,p,a,y,top){
  const t=axes(p,a),h=top-y;
  k.box(t(0,-.96),6.77,2.81,y,h,H.pale,a);
  k.box(t(0,.48),6.07,.23,y+.12,h-.72,H.shade,a);
  for(const j of [-1,0,1]){
    const u=t(j*3.03,1.3);
    k.box(u,.54,1.76,y,h-1.77,H.marble,a);
    k.box(u,.74,1.97,y+h-2.13,.36,H.stone,a);
    k.box(u,.71,1.95,y,.31,H.white,a);
  }
  for(const s of both)
    archTop(k,t(1.515*s,1.34),a,3.03,top,1.66,1.14,.62);
  k.box(t(0,2.28),6.84,.59,y,.23,H.stone,a);
  k.box(t(0,2.36),6.77,.51,y+.87,.17,H.marble,a);
  for(let j=-6;j<=6;j++)
    k.box(t(j*.501,2.35),j%6?.174:.39,.27,y+.22,.68,H.white,a);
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
    wheel(k,face,12.44,2.58,a,24,H.brass);
    const pin=t(1.42,1.82);
    rod(k,t(1.42),pin,9.18,9.18,.27,H.bronze);
    wheel(k,pin,9.18,1.23,a,12,H.copper);
    rod(k,t(-1.33,1.68),t(-1.33,1.68),7.47,10.87,.27,H.brass);
  }else{
    clock(k,t(0,2.47),12.44,2.62,a);
    for(const s of both)k.box(t(s*.87,1.92),.22,.31,7.46,2.95,H.brass,a);
    wheel(k,t(0,1.91),9.38,1.61,a,16,H.bronze);
    const pin=t(0,.47);
    weight(k,pin,6.43,4.27,.95,a);
    solid(k,pin,2.08,2.01,a);
  }
  k.box(t(0,2.19),5.85,.72,7.42,.29,H.bronze,a);
  for(let j=-5;j<=5;j++)k.box(t(.52*j,2.45),.18,.22,7.69,.83,H.brass,a);
  k.box(t(0,2.42),5.71,.36,8.5,.16,H.gold,a);
}

// A single raised clock on the important returns. No roof over the
// rest of the street, just the balustrade and the cut line of the sky.
function turret(k,p,a){
  const t=axes(p,a);
  k.box(p,5.14,4.29,17,5.26,H.stone,a);
  for(const s of both){
    k.box(t(2.36*s,1.86),.56,1.02,17,5.13,H.marble,a);
    pinnacle(k,t(2.31*s,1.84),22.45,.57,a);
  }
  clock(k,t(0,2.27),19.52,2.07,a);
  course(k,p,a,21.95,5.72,4.86,.56);
  k.section(p,a,[[-2.76,22.5],[2.76,22.5],[0,24.46]],4.52,H.marble);
  k.record(p,5.52,4.52,22.5,1.96,a,H.marble,'pediment');
  for(const s of both)rod(k,t(2.87*s),p,22.53,24.56,.28,H.brass,4.66);
  pinnacle(k,p,24.48,.69,a);
}

function frontage(k,p,a,kind){
  const t=axes(p,a);
  for(const s of both){
    pier(k,t(s*3.34),a,3.97,1.32,4.82);
    const post=t(s*3.55);
    k.box(post,.9,4.72,7.42,9.08,H.pale,a);
    k.box(t(s*3.55,2.28),.56,.41,7.53,8.83,H.marble,a);
    k.box(t(s*3.55,2.23),.79,.59,15.86,.49,H.brass,a);
  }
  archTop(k,p,a,6.68,7.04,4.51,2.48,1.63);
  arc(k,t(0,2.33),a,3.84,3.11,2.8,.12,.18,H.brass);
  course(k,p,a,7.01,bay,4.98,.46);
  if(kind===0){
    loggia(k,p,a,7.47,11.79);
    course(k,p,a,11.77,6.44,4.77,.31);
    loggia(k,p,a,12.08,16.4);
  }else workshop(k,p,a,kind===2);
  course(k,p,a,16.39,bay,4.99,.61);
  if(kind===1)turret(k,p,a);
  else{
    k.box(t(0,2),bay,.52,17,.87,H.pale,a);
    k.box(t(0,2),bay,.67,17.84,.18,H.marble,a);
    for(const s of both)pinnacle(k,t(3.43*s,2),17.99,.51,a);
  }
}

export function fronts(k,x,z,s,n){
  const a=s<0?0:Math.PI;
  for(let i=0;i<n;i++)frontage(k,[x+i*bay,z],a,[0,1,0,2][i%4]);
  // The cut ends show the inner train behind the upper galleries.
  for(const dir of both){
    const q=[x+(dir>0?n*bay:0)-half,z],face=-east*dir,t=axes(q,face);
    k.box(q,3.82,.24,7.54,8.71,H.dark,face);
    for(const j of both) k.box(t(j*2.06,.11),.38,.38,7.51,8.88,H.marble,face);
    wheel(k,t(0,.26),13.43,1.78,face,18);
    for(const j of both)k.box(t(j*.59,.21),.13,.17,7.54,4.55,H.brass,face);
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
    weight(k,pivot,centre,length,bob,east);
    for(const s of both){
      const q=at(pivot,east,s*bob*.34);
      k.box(q,.163,.22,centre-length+bob*.73,length-bob*.73,H.brass,east);
    }
    k.box(pivot,bob*.82,.57,centre-.26,.51,H.brass,east);
    for(const d of [.12,.63])k.box(pivot,bob*.91,.41,centre-length*d,.41,H.bronze,east);
  },phase,large?.58:.53);
}
