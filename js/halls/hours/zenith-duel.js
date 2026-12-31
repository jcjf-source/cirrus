// The thirteenth hour. Keep the picture under the player's feet still.
// Moving wheels, weights and meridians live at the edges or overhead.
import { H, at, polar, rad, rod, hoop, solid, motion, wheel, clock, weight,
  numeral, column } from './kit.js';
import { both, axes, course, arc, hours, pinnacle } from './east-frame.js';
import { opening, station, terminal, stanchion, pier } from './zenith-instruments.js';
import { seal, rose, rail } from './west-arcades.js';
import { outcrop, hangingBay, needle } from './metalwork.js';

// Cut brass on a slate field. These are flush, with the counterweights
// of the two hands visible against the darker stone in the middle.
function inlay(k,p,r,n,deg){
  for(const [f,w,c] of [[1,.096,H.brass],[.883,.032,H.bronze],[.24,.15,H.brass]])
    k.ring(p,f*r,w*r,.024,.011,c,0,360,n*2);
  for(let i=0;i<n;i++){
    const a=i*360/n+deg;
    k.box(polar(p,1.039*r,a),r*2.6/n,r*.099,.026,.009,H.brass,rad(a));
    if(i%(n/6)===0)k.bar(polar(p,r*.2,a),polar(p,r*.894,a),r*.074,.027,.01,H.brass);
  }
}

export function dial(k,p) {
  outcrop(k,p,k.part.outline,-2.31,25);
  k.drum(p,13.53,.005,.012,H.dark,96);
  k.ring(p,10.84,2.57,.017,.004,H.iron,0,360,96);
  k.ring(p,6.04,5.98,.017,.004,H.slate,0,360,72);
  for(const [r,w,m] of [[5.49,.08,H.brass],[7.46,.17,H.bronze],[12.91,.13,H.brass],
    [13.59,.61,H.bronze],[13.74,.13,H.brass],[14.11,.18,H.bronze],[18.52,.17,H.bronze],
    [19,.42,H.brass],[20.72,.45,H.bronze],[20.99,.19,H.brass],[29.88,.19,H.bronze]])
    k.ring(p,r,w,.018,.009,m,0,360,96);
  inlay(k,p,5.03,36,0);
  for(const [t,r,n] of [[48,3.68,24],[126,2.21,18],[175,2.94,18],[237,3.61,24],[290,2.28,18],[324,1.54,12]])
    inlay(k,polar(p,5.18+1.04*r,t),r,n,t+180/n);
  for(const [t,l,b,w] of [[57,12.91,4.16,.33],[218,9.63,3.4,.48]]){
    const a=rad(t),tip=polar(p,l,t),heel=polar(p,b,t+180);
    k.bar(heel,tip,w,.039,.009,H.gold);
    k.slab([at(tip,a,0,-.61),at(tip,a,.47,1.37),at(tip,a,-.47,1.37)],.042,.009,H.gold);
    k.ring(heel,.73,.25,.04,.008,H.gold,0,360,20);
  }
  k.drum(p,.88,.034,.019,H.bronze,16);
  k.drum(p,.57,.053,.006,H.gold,16);
  hours(k,p,16.38,3.08);
  for(let i=0;i<12;i++){
    const t=30*i;
    for(const s of both){
      const a=polar(p,20.91,t+s*8.2),b=polar(p,25.46,t+s*1.68);
      k.bar(a,b,.119,.022,.008,H.brass);
    }
    k.bar(polar(p,20.88,t),polar(p,29.82,t),.18,.018,.009,H.bronze);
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

// The long piece bears the gimbal on a bronze trunnion. Empty rings
// follow the three witness globes upstairs. The short stump stays bare.
export function tornCrown(k,p) {
  for(const s of both) {
    const x=31.44*s;
    // The wheels are on the outside of the abutments, clear of the
    // deck. Each bearing is connected to the foot of the broken span.
    const outer=at(p,0,35.81*s);
    k.box(outer,3.88,6.03,-3.4,3.44,H.dark);
    k.bar(at(p,0,30*s),outer,4.61,-1.47,1.34,H.stone);
    const bearing=at(p,0,39.14*s);
    rod(k,at(p,0,x),bearing,-1.09,-1.09,1.82,H.bronze);
    motion(k,bearing,-1.09,Math.PI/2,'spin',-s*.048,()=>{
      wheel(k,bearing,-1.09,7.64,Math.PI/2,36);
    });
  }
  for(const [t,r] of [[-55,4.32],[-27,3.06],[69,3.66]]){
    const q=at(p,0,31.26*Math.sin(rad(t))),y=3.11+31.26*Math.cos(rad(t));
    const axle=at(q,0,0,-2.34);
    rod(k,q,axle,y,y,.86,H.iron);
    motion(k,axle,y,0,'spin',t<0?.104:-.14,()=>wheel(k,axle,y,r,0,24,H.bronze));
  }
  // A broken brass outer race follows the same centre on both sides.
  for(const [start,end] of [[-90,11.13],[65,90]]){
    hoop(k,p,3.11,33.12,.62,2.68,H.bronze,0,start,end,36);
    hoop(k,p,3.11,33.26,.24,2.91,H.brass,0,start,end,36);
    for(let i=Math.ceil(start/7);i<=end/7;i++){
      const t=rad(i*7-1.62),q=at(p,0,31.02*Math.sin(t),1.79);
      const y=3.11+31.02*Math.cos(t);
      hoop(k,q,y,.44,.39,.19,H.bronze,0,0,360,16);
      hoop(k,q,y,.26,.25,.26,H.gold,0,0,360,12);
    }
  }
  const hub=at(p,0,0,10.42),height=31.83;
  const pivot=at(hub,0,0,-8.58);
  rod(k,p,pivot,34.27,height,1.78,H.bronze);
  for(const s of both)rod(k,at(p,0,s*4.3),pivot,33.94,height,.58,H.brass);
  const ring=(a,lean,r,w,d,m)=>hoop(k,hub,height,r,w,d,m,a,0,360,68,lean);
  ring(Math.PI/2,0,9.02,.51,.66,H.bronze);
  ring(.28,1.22,9.48,.55,.67,H.bronze);
  ring(.28,1.22,9.72,.25,.83,H.brass);
  for(let i=0;i<36;i++){
    const t=i*10;
    hoop(k,hub,height,9.91,.83,.89,i%3?H.brass:H.gold,.28,t-.73,t+.73,2,1.22);
  }
  rod(k,hub,hub,height-8.79,height+8.79,.32,H.brass);
  for(const s of both)k.drum(hub,.74,height+s*7.84-.41,.82,H.gold,12);
  motion(k,hub,height,0,'turn',.123,()=>{
    for(const a of [0,Math.PI/2])ring(a,0,7.22,.51,.6,H.brass);
    ring(.52,.61,7.17,.36,.43,H.bronze);
    ring(0,-.91,7.23,.28,.38,H.gold);
    k.drum(hub,.96,height-1.19,2.38,H.bronze,16);
    k.drum(hub,1.18,height-.58,1.16,H.brass,16);
    for(const s of both)rod(k,hub,at(hub,0,6.97*s),height,height,.29,H.gold);
  });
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
      const u=at(p,0,v*s);
      rod(k,at(p,0,(v+.23)*s),u,17.92,22.63,.92,H.iron,2.36);
      const m=at(u,0,0,1.76);
      rod(k,u,m,19.88,19.88,.6,H.bronze);
      wheel(k,m,19.88,2.24,0,17);
    }
  }
  const y=29.64;
  clock(k,p,y,10.94,0,true,299,52);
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

// Two smaller radial arches stand over the approaches. Their stanchions
// are either side of the full crossing, including the stair nosings.
export function hourGate(k,b,t) {
  const {p,a,y}=station(b,t),r=b.w+1.29,f=axes(p,a),h=8.27;
  opening(k,b,p,a,2*r);
  for(const s of both){
    const q=f(s*r);
    stanchion(k,q,a,y,2.76,3.21);
    pier(k,q,a,2.53,2.94,h,y,H.pale);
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
  }
  rod(k,face,face,pivot+2.84,pivot+4.06,.29,H.bronze);
}

export function terrace(k){
  const {p,route,a}=terminal(k,5.28);
  const centre=route.A;
  outcrop(k,centre,k.part.outline,-2.24,20.6);
  opening(k,route,p,a,16.62);
  for(const s of both){
    const q=at(p,a,8.31*s);
    pier(k,q,a,2.58,3.06,8.77);
    hoop(k,p,8.69,9.42,2.07,2.65,H.marble,a,s<0?-90:42,s<0?-27:90,14);
    hoop(k,p,8.69,7.85,.26,2.82,H.brass,a,s<0?-90:39,s<0?-31:90,14);
    for(const [x,z] of [[17.1,-7.54],[13.14,11.78]]){
      const u=at(centre,a,s*x,z);
      needle(k,u,5.91,1.61,a);
    }
    hangingBay(k,at(centre,a,s*21.55),a-s*Math.PI/2,8.6,1.36);
  }
  k.ring(centre,10.27,2.84,.012,.01,H.stone,0,360,72);
  for(const r of [5.14,5.61,7.41,10.41,11.54])k.ring(centre,r,.17,.023,.008,H.brass,0,360,64);
  for(let i=0;i<8;i++){
    const q=polar(centre,8.88,i*45);
    k.drum(q,1.22,.024,.008,H.marble,20);
    k.ring(q,1.27,.17,.032,.012,H.gold,0,360,20);
    if(i===0)continue;
    // Sweep an elliptical terminator across each disc, so the light
    // waxes towards the opening and wanes on the opposite side.
    const terminator=Math.cos(i*Math.PI/4),s=i<=4?1:-1;
    const edge=(j,scale)=>at(q,0,s*scale*1.09*Math.sin(j*Math.PI/18),1.09*Math.cos(j*Math.PI/18));
    for(let j=0;j<18;j++){
      const points=[edge(j,1),edge(j+1,1)];
      if(j<17)points.push(edge(j+1,terminator));
      if(j>0)points.push(edge(j,terminator));
      k.slab(points,.032,.009,H.dark);
    }
  }
  rose(k,centre,4.82,12,15);
}
