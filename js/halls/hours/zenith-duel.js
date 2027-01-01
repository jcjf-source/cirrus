// The thirteenth hour. Keep the picture under the player's feet still.
// Moving wheels, weights and meridians live at the edges or overhead.
import { H, at, angle, lerp, turn, polar, rad, rod, hoop, solid, motion, wheel, clock, weight,
  numeral, column } from './kit.js';
import { both, axes, course, arc, hours, pinnacle } from './east-frame.js';
import { opening, station, terminal, stanchion, pier } from './zenith-instruments.js';
import { seal, rose, rail } from './west-arcades.js';
import { outcrop, hangingBay, needle } from './metalwork.js';
import { suspension, spindle, registerWheel } from './zenith-gimbal.js';
import { porcelain } from './zenith-casting.js';
import { chapter, line } from './zenith-inlay.js';

// Five facets of the back rim on either side of the winding stairs.
// Keep the near rim low, so the approach and the whole dash stay visible.
function gallery(k) {
  const baluster=[[0,.197,H.pale],[.096,.198,H.white],[.178,.129,H.pale],
    [.373,.173,H.marble],[.533,.139,H.white],[.727,.082,H.marble],[.834,.109,H.pale],
    [.902,.179,H.white],[.978,.161,H.stone],[1.061,.203]];
  const bowl=[[0,.351,H.bronze],[.102,.316,H.brass],[.179,.186,H.bronze],
    [.283,.147,H.brass],[.366,.364,H.bronze],[.496,.489,H.brass],[.691,.579,H.gold],
    [.749,.626,H.brass],[.837,.592,H.gold],[.837,.512]];
  for(const side of both){
    const edge=j=>k.part.outline[(30+side*(4+j))%k.part.outline.length];
    for(let i=0;i<=5;i++){
      const p=edge(i),a=angle(edge(i-1),edge(i+1));
      k.box(p,.713,.561,.543,1.341,H.pale,a);
      k.box(p,.818,.587,.61,.147,H.stone,a);
      k.box(p,.79,.579,1.83,.067,H.bronze,a);
      k.box(p,.841,.612,1.897,.184,H.marble,a);
      if(i%2===0){
        turn(k,p,2.073,bowl,16);
        k.record(p,1.25,1.25,2.073,.837,a,H.brass,'bowl');
        const inner=(t,r,h)=>{
          const [x,z]=at(p,rad(t),r);
          return [x,k.y+h,z];
        };
        for(let j=0;j<16;j++){
          const t=j*22.5;
          k.batch.face([inner(t,.512,2.91),inner(t,.284,2.619),
            inner(t+22.5,.284,2.619),inner(t+22.5,.512,2.91)],H.bronze,1,'band');
        }
        k.drum(p,.297,2.58,.044,H.ink,16);
      }
      if(i===5)break;
      const q=edge(i+1);
      k.bar(p,q,.422,1.536,.101,H.bronze);
      k.bar(p,q,.52,1.637,.196,H.marble);
      for(let j=1;j<=5;j++)turn(k,lerp(p,q,j/6),.543,baluster,8);
    }
  }
}

export function dial(k,p) {
  outcrop(k,p,k.part.outline,-2.31,25);
  gallery(k);
  chapter(k,p);
  hours(k,p,16.38,3.08);
  for(let i=0;i<12;i++){
    const t=30*i;
    if(i)k.bar(polar(p,22.13,t),polar(p,29.82,t),.18,.018,.009,H.bronze);
    k.drum(polar(p,20.46,t+15),.146,.027,.007,H.gold,10);
  }
  for(const t of [60,120,180,240,300]){
    const q=polar(p,29.1,t);
    k.drum(q,3.37,.026,.004,H.pale,32);
    seal(k,q,3.2,20);
  }
  numeral(k,polar(p,22.48,0),13,1.94,0,.028,H.bronze);
  for(const a of [59,117,241,307])hangingBay(k,polar(p,34,a),rad(a+180),14.6,1.53);
}

// The stepped break, brass edging and bearings share the same arc.
export const dialSpan={radius:32.52,spring:3.11,bearing:2.02,cuts:[27,67]};

export function tornCrown(k,p) {
  const {radius:r,spring,bearing,cuts:[tip,stump]}=dialSpan;
  const R=r-1.03*r/31;
  for(const s of both) {
    // The pin on the front of each pier marks the wheel's axle.
    // Expose the bearing above the deck with a short return below it.
    const x=u=>at(p,0,s*u),a=Math.PI/2;
    const foot=x(35.36),hub=x(38.45);
    k.box(foot,3.08,5.54,-3.4,3.46,H.dark);
    k.bar(x(30),foot,4.61,-1.47,1.34,H.stone);
    k.box(foot,2.92,3.4,.06,1.98,H.stone);
    rod(k,x(R),hub,bearing,bearing,1.34,H.iron);
    hoop(k,foot,bearing,1.65,1.63,3.02,H.bronze,a);
    for(const u of [34.28,36.74])hoop(k,x(u),bearing,1.8,.44,.36,H.brass,a);
    spindle(k,hub,s,bearing);
    motion(k,hub,bearing,a,'spin',-s*.048,()=>{
      wheel(k,hub,bearing,7.64,a,36);
      registerWheel(k,hub,bearing,a);
    });
  }
  for(const [t,radius] of [[-55,4.32],[-27,3.06],[17,3.43],[78,3.66]]){
    const q=at(p,0,R*Math.sin(rad(t))),y=spring+R*Math.cos(rad(t));
    const axle=at(q,0,0,-2.78);
    rod(k,q,axle,y,y,.86,H.iron);
    motion(k,axle,y,0,'spin',t<0?.104:-.14,()=>wheel(k,axle,y,radius,0,24,H.bronze));
  }
  for(const [start,end] of [[-90,tip+1.13],[stump+3,90]]){
    hoop(k,p,spring,r+.60,.62,2.68,H.bronze,0,start,end,36);
    hoop(k,p,spring,r+.74,.24,2.91,H.brass,0,start,end,36);
  }
  suspension(k,p,spring+R);
}

// The maintenance stairs rise from the outside of the case to the
// two raised winding balconies. A marble rail separates each from the
// arena. The only through path is the slot between the pinions.
function windingStair(k,s){
  const x=64+s*15.61,near=-116.7,end=-127.26;
  k.box([x,-118.8],7.58,17.4,-24,23.94,H.slate);
  const p=[x,-113.53];
  k.box(p,7.29,6.38,-.09,4.13,H.base);
  solid(k,p,7.29,6.38);
  course(k,p,0,3.43,7.54,6.69);
  for(let i=0;i<22;i++){
    const z=end+.24+i*.48;
    k.box([x,z],6.41,.48,-.12,(i+1)*.191+.12,H.pale);
    k.box([x,z],6.46,.51,(i+1)*.191-.076,.076,H.marble);
  }
  for(const v of both) {
    const u=x+v*3.14;
    const a=[u,end],b=[u,near];
    k.rake(a,b,.51,-.34,3.85,.48,H.stone);
    k.rake(a,b,.44,1.02,5.21,.24,H.marble);
    for(let i=0;i<=11;i++)k.box([u,end+i*.96],.25,.25,.09+.38*i,.97,H.pale);
    rail(k,b,[u,-110.56],4.09,1.15);
  }
  rail(k,[x-3.14,-110.56],[x+3.14,-110.56],4.09,1.15);
  // A suspended regulator spans each landing.
  for(const j of both){
    const a=[x+j*3.14,-112.46];
    column(k,a,14.81,.84,4.09);
    course(k,a,0,18.84,2.46,2.46);
    pinnacle(k,a,19.5,1.53);
  }
  arc(k,[x,-112.46],0,14.24,3.78,5.1,1.34,1.98,H.marble,-90,90,20);
  const pivot=[x,-112.46];
  const q=[x,-110.77];
  rod(k,pivot,q,18.38,18.38,.69,H.iron);
  wheel(k,q,18.38,3.47,0,24,H.bronze);
  motion(k,pivot,17.82,0,'swing',Math.sqrt(9.81/8.74),()=>{
    weight(k,pivot,17.82,8.74,1.29);
  },s*Math.PI/2,.145);
}

// The cracked clock is on the crown of the actual plate. Daylight
// shows through the broken sector as well as the open slot below.
export function clockTower(k) {
  const p=[64,-112];
  for(const s of both){
    windingStair(k,s);
    const q=at(p,0,10.34*s);
    pier(k,q,0,3.23,5.51,18.33,18,H.stone);
    const col=at(q,0,.22*s,2.61);
    column(k,col,16.62,1.08,18);
    pinnacle(k,q,36.33,2);
    const t=at(q,0,1.18*s,-3.31);
    rod(k,q,t,29.7,29.7,1.22,H.bronze);
    motion(k,t,29.7,0,'spin',-.136*s,()=>wheel(k,t,29.7,6.04,0,32,H.bronze));
    for(const v of [2.31,7.31]){
      // The winding arbor sits behind the porcelain. Its lower
      // shoulders must not project through the numerals at VI.
      const u=at(p,0,v*s,-1.131);
      rod(k,at(p,0,(v+.23)*s,-1.131),u,17.92,22.63,.92,H.iron,2.36);
      const m=at(p,0,v*s,1.76);
      rod(k,u,m,19.88,19.88,.6,H.bronze);
      wheel(k,m,19.88,2.24,0,17);
    }
  }
  const y=29.64;
  clock(k,p,y,10.94,0,true,299,52);
  porcelain(k,p,y);
  for(const [r,w,d,c] of [[11.94,1.12,2.41,H.iron],[11.61,.44,2.63,H.brass],[12.07,.22,2.69,H.bronze]])
    hoop(k,p,y,r,w,d,c,0,13,347,72);
  for(const s of both) {
    const cut=s>0?1:-1;
    const coords=[[2.66,10.38],[1.67,6.88],[.77,4.45],[2.55,2.37],[1.74,.96]];
    const line=coords.map(([x,z])=>[x*cut,y+z]);
    for(let i=1;i<line.length;i++){
      const [x,h]=line[i-1],[u,t]=line[i];
      rod(k,at(p,0,x,.493),at(p,0,u,.493),h,t,.156,H.ink,.124);
    }
  }
}

// The split on the clockcase repeats as a narrow brass lancet on the
// two thresholds and again on the surviving piers of the morning arch.
function lancet(k,p,a,y,d){
  const panel=(u,h=0)=>at(p,a,u,d+h);
  k.box(panel(0),1.336,.167,y+1.253,4.916,H.base,a);
  k.section(panel(0),a,[[-.668,y+6.138],[0,y+7.06],[.668,y+6.138]],.167,H.base);
  for(const s of both){
    const q=panel(s*.57,.073);
    k.box(q,.147,.174,y+1.296,4.837,H.pale,a);
    rod(k,q,panel(0,.073),y+6.122,y+6.932,.151,H.pale,.174);
    const b=panel(.36*s,.081);
    k.section(b,a,[[0,y+2.172],[-.109,y+4.176],[0,y+5.913],[.109,y+4.176]],.128,H.brass);
  }
  for(const h of [1.156,6.147])k.box(panel(0,.094),1.436,.174,y+h,.138,H.marble,a);
}

function compassPoints(k,p,y,a){
  for(let j=0;j<8;j++){
    const t=rad(45*j),d=j%2?.367:j%4?.896:1.249;
    const pt=(r,w)=>[r*Math.sin(t)+w*Math.cos(t),y+r*Math.cos(t)-w*Math.sin(t)];
    for(const s of both)k.section(p,a,[pt(2.971,0),pt(3.169,s*.239),pt(3.062+d,0)],.219,
      s>0?H.brass:H.bronze);
  }
  hoop(k,p,y,.851,.152,1.318,H.bronze,a,0,360,24);
  hoop(k,p,y,.631,.108,1.363,H.gold,a,0,360,24);
  const hub=Array.from({length:8},(_,i)=>[.391*Math.cos(i*Math.PI/4),y+.391*Math.sin(i*Math.PI/4)]);
  k.section(p,a,hub,1.476,H.brass);
}

// Two smaller radial arches stand over the approaches. Their stanchions
// are either side of the full crossing, including the stair nosings.
export function hourGate(k,b,t) {
  const {p,a,y}=station(b,t),r=b.w+1.29,f=axes(p,a),h=8.27;
  opening(k,b,p,a,2*r);
  for(const s of both){
    const q=f(s*r);
    stanchion(k,q,a,y,2.76,3.21);
    pier(k,q,a,2.53,2.94,h,y,H.pale);
    for(const side of both)lancet(k,q,a+(side<0?Math.PI:0),y,1.181);
    pinnacle(k,q,y+h,1.29,a);
  }
  for(const [w,d,c] of [[1.22,1.48,H.bronze],[.49,1.69,H.brass]])
    hoop(k,p,y+h-.38,r+w*.52,w,d,c,a,-90,90,26);
  const pivot=y+h+r-.38,face=f(0,.98);
  rod(k,f(0,-1.15),f(0,1.98),pivot,pivot,.62,H.bronze);
  for(const s of both){
    const q=f(0,1.13*s);
    hoop(k,q,pivot,3.12,.27,.39,H.bronze,a,0,360,32);
    hoop(k,q,pivot,2.79,.12,.35,H.gold,a,0,360,32);
    for(let i=0;i<4;i++){
      const x=rad(i*45),dx=2.92*Math.sin(x),dy=2.92*Math.cos(x);
      rod(k,at(q,a,dx),at(q,a,-dx),pivot+dy,pivot-dy,.139,H.brass);
    }
    hoop(k,q,pivot,.8,.79,1.26,H.brass,a,0,360,16);
    compassPoints(k,q,pivot,a);
  }
  rod(k,face,face,pivot+2.84,pivot+4.06,.29,H.bronze);
}

function brokenLight(k,p,a,s){
  const q=at(p,a,s*8.31);
  for(const side of both)lancet(k,q,a+(side<0?Math.PI:0),0,1.239);
  const cut=s<0?27:42,steps=s<0?9:7;
  const arc=(r,w,d,c,start)=>hoop(k,p,8.69,r,w,d,c,a,
    s<0?-90:start,s<0?-start:90,steps*2);
  arc(9.61,.339,2.737,H.stone,cut+1.38);
  arc(9.493,.109,2.814,H.brass,cut+1.497);
  arc(7.62,.162,2.733,H.stone,cut+2.43);
  // Cut the last few voussoirs into separate front and rear fragments.
  // The cracks turn through the thickness of the stones.
  const pt=(t,r)=>[r*Math.sin(rad(t))*s,8.69+r*Math.cos(rad(t))];
  for(let j=0;j<steps;j++){
    const A=cut+j*(90-cut)/steps+.084,B=cut+(j+1)*(90-cut)/steps-.084;
    k.section(p,a,[pt(A,7.892),pt(B,7.892),pt(B,9.221),pt(A,9.221)],
      2.696+(j%3)*.013,j%2?H.marble:H.pale);
  }
  for(const side of both){
    const end=at(p,a,0,side*.682);
    const l=s*side<0?1.312:2.519;
    for(const [u,v,r,c] of [[7.424,8.179,7.849,H.stone],[8.131,9.317,8.669,H.pale]]){
      k.section(end,a,[pt(cut+.64,u),pt(cut+.51,v),pt(cut-l,r)],1.362,c);
    }
    const facing=at(p,a,0,side*1.373);
    const path=[[cut+3,9.415],[cut+4.571,8.785],[cut+4.1,8.376],[cut+6.123,7.759]];
    for(let i=1;i<path.length;i++){
      const [t,r]=path[i-1],[T,R]=path[i];
      k.section(facing,a,[pt(t-.23,r),pt(t+.19,r),pt(T+.13,R),pt(T-.174,R)],.051,H.base);
    }
  }
  const pin=at(p,a,Math.sin(rad(cut+2.314))*s*7.757,1.403);
  const h=8.69+Math.cos(rad(cut+2.314))*7.757;
  rod(k,pin,at(pin,a,-.297*s),h,h-.467,.114,H.bronze);
  rod(k,at(pin,a,-.297*s),at(pin,a,-.388*s),h-.467,h-(s<0?1.36:.867),.108,H.brass);
  // Chips at the bases have the same profile as the fallen voussoirs.
  // Low flakes stay below the player's feet outside the old jambs.
  for(let j=0;j<17;j++){
    const angle=a+j*2.17,v=1.113+j*.27;
    const chip=at(q,a,s*v,.543+Math.sin(j*8.16)*1.937),w=.21+Math.sin(j*2.77)**2*.557;
    const section=(l,u)=>[[-.6,-.32],[-.1,-.48],[.61,.19],[.21,.57],[-.45,.26]]
      .map(([x,z])=>at(chip,angle,w*(x*l+u),z*l*w));
    k.slab(section(1,0),.001,.159*w,j%3?H.pale:H.stone,section(.582,.106));
  }
}

export function terrace(k){
  const {p,route,a}=terminal(k,5.28);
  const centre=route.A;
  outcrop(k,centre,k.part.outline,-2.24,20.6);
  opening(k,route,p,a,16.62);
  for(const s of both){
    const q=at(p,a,8.31*s);
    pier(k,q,a,2.58,3.06,8.77);
    brokenLight(k,p,a,s);
    hoop(k,p,8.69,9.42,2.07,2.65,H.marble,a,s<0?-90:42,s<0?-27:90,14);
    hoop(k,p,8.69,7.85,.26,2.82,H.brass,a,s<0?-90:39,s<0?-31:90,14);
    for(const [x,z] of [[17.1,-7.54],[13.14,11.78]]){
      const u=at(centre,a,s*x,z);
      needle(k,u,5.91,1.61,a);
    }
    hangingBay(k,at(centre,a,s*21.55),a-s*Math.PI/2,8.6,1.36);
  }
  line(k,centre,10.27,2.84,.022,H.slate);
  for(const r of [7.831,9.91])line(k,centre,r,.079,.025,H.silver);
  for(let j=0;j<96;j++){
    if(j%12<3||j%12>9)continue;
    const t=j*3.75;
    k.bar(polar(centre,j%6?9.442:8.029,t),polar(centre,9.866,t),.091,.022,.006,H.brass,rad(t));
  }
  for(const r of [5.14,5.61,7.41,10.41,11.54])line(k,centre,r,.17,.031,H.brass);
  for(let i=0;i<8;i++){
    const q=polar(centre,8.88,i*45);
    k.drum(q,1.22,.024,.008,H.marble,20);
    line(k,q,1.27,.17,.044,H.gold,24);
    if(i===0)continue;
    // Sweep an elliptical terminator across each disc, so the light
    // waxes towards the opening and wanes on the opposite side.
    const terminator=Math.cos(i*Math.PI/4),s=i<=4?1:-1;
    const edge=(j,scale)=>at(q,0,s*scale*1.09*Math.sin(j*Math.PI/18),1.09*Math.cos(j*Math.PI/18));
    for(let j=0;j<18;j++){
      const points=[edge(j,1),edge(j+1,1)];
      if(j<17)points.push(edge(j+1,terminator));
      if(j>0)points.push(edge(j,terminator));
      const phase=points.map(([x,z])=>[x,k.y+.041,z]);
      k.batch.face(s>0?phase:phase.reverse(),H.ink,1,'smooth');
    }
  }
  rose(k,centre,4.82,12,15);
}
