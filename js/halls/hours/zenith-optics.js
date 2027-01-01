// The Three Signs, modelled in the same local frame as their engraved
// circles. The small examples and the working instruments share a die.
import { H, at, rad, hoop, orb, turn } from './kit.js';
import { both } from './east-frame.js';
import { luminous } from './zenith-instruments.js';

// Sweep a folded metal profile around the limb of the moon, or out
// along a flame. A single point closes the tip without a flat triangle.
function skin(k,rows,colors){
  const n=colors.length;
  for(let j=1;j<rows.length;j++){
    const l=rows[j-1],r=rows[j];
    for(let i=0;i<n;i++){
      const h=(i+1)%n;
      const from=l.length===1?l:[l[i],l[h]],to=r.length===1?r:[r[h],r[i]];
      k.batch.face([...from,...to],colors[i],1,'smooth');
    }
  }
}

function frame(k,p,y,r,a){
  return (u,v,d)=>{
    const [x,z]=at(p,a,u*r,d*r);
    return [x,k.y+y+v*r,z];
  };
}

export function sun(k,p,y,r,a=0) {
  const pt=frame(k,p,y,r,a);
  luminous(k,()=>orb(k,p,y,.62*r,a,H.light));
  hoop(k,p,y,.739*r,.148*r,.279*r,H.bronze,a,0,360,32);
  hoop(k,p,y,.716*r,.087*r,.336*r,H.gold,a,0,360,32);
  hoop(k,p,y,1.211*r,.059*r,.097*r,H.brass,a,0,360,32);
  for(const s of both)k.record(at(p,a,s*.952*r),.491*r,.148*r,y-.144*r,.288*r,a,H.gold,'solar ray');
  for(let i=0;i<16;i++){
    const t=rad(22.5*i),c=Math.cos(t),s=Math.sin(t);
    const v=(u,w,d)=>pt(u*s+w*c,u*c-w*s,d);
    const flame=(u,b,w,l)=>[v(u,b-w,.023),v(u,b,l),v(u,b+w,.023),
      v(u,b+w,-.023),v(u,b,-l),v(u,b-w,-.023)];
    skin(k,[flame(.719,.023,.088,.078),flame(.823,.057,.097,.081),
      flame(.969,-.023,.064,.068),flame(1.062,-.042,.036,.053),[v(1.191,.027,0)]],
      [H.gold,H.brass,H.bronze,H.brass,H.gold,H.bronze]);
  }
}

export function moon(k,p,y,r,a=0,tilt=0) {
  // Keep both horns level for the suspended moons. In a socket the
  // polished crescent tips towards the source of the light.
  const point=frame(k,p,y,r,a),s=Math.sin(tilt),c=Math.cos(tilt);
  const pt=(u,v,d)=>point(c*u+s*v,c*v-s*u,d);
  const rows=[];
  for(let i=0;i<=36;i++){
    const t=i*Math.PI/36,arc=rad(63+234*i/36);
    const x=Math.sin(arc),z=Math.cos(arc);
    if(!i||i===36){
      rows.push([pt(x,z,0)]);
      continue;
    }
    const u=Math.sin(rad(63))*Math.cos(t),v=Math.cos(rad(63))-.84*Math.sin(t);
    const crest=d=>pt(x*.7+u*.3,z*.7+v*.3,d);
    const depth=.031+.124*Math.sin(t);
    rows.push([pt(x,z,-.021),pt(x,z,.021),crest(depth),
      pt(u,v,.047),pt(u,v,-.047),crest(-depth)]);
  }
  skin(k,rows,[H.glass,H.silver,H.silver,H.silver,H.silver,H.silver]);
  k.record(p,1.86*r,.306*r,y-r,1.47*r,a,H.silver,'crescent');
}

export function bead(k,p,y,r,a=0) {
  // A clear jacket takes the grazing reflection of the sky around a
  // blue-black core. Keep the centre dark at every viewing angle.
  const ball=(radius,c)=>{
    const sides=r>3?44:r>1.8?32:24,n=sides/2;
    const rows=Array.from({length:n+1},(_,i)=>{
      const t=(i-n/2)*Math.PI/(n+.197);
      return [radius*Math.sin(t),radius*Math.cos(t),c];
    });
    turn(k,p,y,rows,sides,a,y);
    for(const side of both){
      const [h,R]=rows[side<0?0:n];
      const cap=Array.from({length:sides},(_,i)=>{
        const [x,z]=at(p,a+i*Math.PI/n,R);
        return [x,k.y+y+h,z];
      });
      k.batch.face(side>0?cap.reverse():cap,c,1,'smooth',[p[0],k.y+y,p[1]]);
    }
  };
  ball(.91*r,H.ink);
  k.record(p,1.82*r,1.82*r,y-.91*r,1.82*r,a,H.ink,'globe');
  const layer=k.layer;
  k.layer='crystal';
  ball(.925*r,H.glass);
  k.layer=layer;
  hoop(k,p,y,.993*r,.082*r,.126*r,H.brass,a,90,270,24);
  hoop(k,p,y,.999*r,.085*r,.12*r,H.bronze,a+Math.PI/2,128,232,16);
  for(const s of both){
    orb(k,at(p,a,s*.958*r),y,.077*r,a,H.gold);
    orb(k,at(p,a,0,s*.762*r),y-.595*r,.069*r,a,H.brass);
  }
}

// A midnight enamel scale let into both sides of the brass limb. The
// strokes are measured in the tangent plane at each division so the
// hour marks remain upright when the whole scale is inclined.
const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
export function limb(k,p,y,a,r,w,d,lean=0){
  hoop(k,p,y,r,w,d,H.brass,a,0,360,60,lean);
  hoop(k,p,y,r-.112*w,.776*w,d*1.073,H.blue,a,0,360,60,lean);
  const c=Math.cos(lean),s=Math.sin(lean);
  for(const side of both)for(let j=0;j<72;j++){
    const t=rad(j*5),u=Math.sin(t),v=Math.cos(t),depth=side*(d*.537+.003);
    const pt=(x,h)=>{
      const R=r+w*(h-.5),X=x*w*side,b=R*v-X*u;
      const [px,pz]=at(p,a,R*u+X*v,b*s+depth*c);
      return [px,k.y+y+b*c-depth*s,pz];
    };
    const line=(x,h,X,H1)=>{
      const scale=.038/Math.hypot(X-x,H1-h),dx=scale*(H1-h),dy=scale*(x-X);
      k.batch.face([pt(x+dx,h+dy),pt(X+dx,H1+dy),pt(X-dx,H1-dy),pt(x-dx,h-dy)],H.sand,1,'smooth');
    };
    if(j%6){
      line(0,-.359,0,j%3?-.084:.273);
      continue;
    }
    const value=roman[(12+side*j/6)%12];
    for(let m=0;m<value.length;m++){
      const x=.453*(m-(value.length-1)/2);
      if(value[m]==='I')line(x,-.266,x,.266);
      else{
        const v=value[m]==='V'?.003:.151;
        line(x-.151,.266,x+v,-.266);
        line(x+.151,.266,x-v,-.266);
      }
    }
  }
}

// The fore pin ends in a sighting arrow, the other in a counterpoise.
// They stay within the square traced by the lower octagonal plinth.
export function alidade(k,p,y,a,lean){
  const plane=a+Math.PI/2;
  const pt=(x,v=0)=>[x*Math.sin(lean)+v*Math.cos(lean),y+x*Math.cos(lean)-v*Math.sin(lean)];
  for(const s of both){
    k.section(p,plane,[pt(s*2.099,-.038),pt(s*2.326,-.038),pt(s*2.326,.038),pt(s*2.099,.038)],.079,H.bronze);
    k.section(p,plane,[pt(s*2.157,-.077),pt(s*2.217,-.077),pt(s*2.217,.077),pt(s*2.157,.077)],.157,H.gold);
  }
  const [z,h]=pt(-2.337);
  orb(k,at(p,a,0,z),h,.156,a,H.brass);
  k.section(p,plane,[pt(2.266,-.11),pt(2.547),pt(2.266,.11)],.077,H.gold);
  k.section(p,plane,[pt(2.266,-.026),pt(2.547),pt(2.266,.026)],.101,H.brass);
}

// Gilded upper and lower collars, an enamel bell, eight rebated ribs
// and an eight-pointed setting flush with the top marble step.
export function socket(k,p,a){
  k.record(p,2.86,2.86,.63,.667,a,H.bronze,'witness socket');
  turn(k,p,.63,[[0,1.43,H.brass],[.064,1.448,H.bronze],[.16,1.411,H.gold],
    [.201,1.399,H.brass],[.252,1.163,H.blue],[.358,.961,H.blue],
    [.479,.842,H.blue],[.589,.786,H.bronze],[.613,.821,H.gold],[.669,.821]],24,a);
  for(let i=0;i<8;i++){
    const t=a+i*Math.PI/4;
    const profile=[[1.431,.627],[1.431,.83],[1.163,.881],[.963,.988],[.842,1.109],[.784,1.321]];
    const point=(j,u)=>[profile[j][0]+u,profile[j][1]];
    for(let j=1;j<profile.length;j++){
      k.section(p,t,[point(j-1,-.041),point(j-1,.086),point(j,.086),point(j,-.041)],.172,H.brass);
    }
    const edge=(x,r)=>at(p,t,x,-r);
    k.slab([edge(-.434,1.59),edge(0,1.836),edge(.434,1.59)],.42,.008,H.bronze);
    k.slab([edge(-.089,1.61),edge(0,1.797),edge(.089,1.61)],.428,.007,H.gold);
    for(let j=1;j<6;j++){
      const u=t+j*Math.PI/24;
      k.box(at(p,u,1.439),.044,.072,.703,.071,H.gold,u);
    }
  }
}

export function bearing(k,p,y,a){
  for(let i=1;i<16;i++){
    const t=rad(90+180*i/16),u=2.238*Math.sin(t),h=y+2.238*Math.cos(t);
    const ring=Array.from({length:7},(_,j)=>[.037*Math.sin(j*2*Math.PI/7),h+.037*Math.cos(j*2*Math.PI/7)]);
    k.section(at(p,a,u),a,ring,.552,H.gold);
  }
  for(const s of both){
    for(const [x,r,d,c] of [[2.166,.209,.136,H.bronze],[2.253,.199,.099,H.brass],
      [2.322,.164,.081,H.gold],[2.37,.115,.048,H.bronze]]){
      const profile=Array.from({length:12},(_,j)=>[r*Math.cos(j*Math.PI/6),y+r*Math.sin(j*Math.PI/6)]);
      k.section(at(p,a,s*x),a+Math.PI/2,profile,d,c);
    }
  }
}
