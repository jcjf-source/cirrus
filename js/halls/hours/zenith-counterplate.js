// The underside of noon. The wall behind the duel carries the movement
// exposed, and the same slit of daylight widens into the way out.
import {
  H, at, box2, polar, rad, rod, solid, hoop, column, motion, orb,
  weight, glass, numeral, wheel, gear, turn,
} from './kit.js';
import { arc, both, course, pinnacle } from './east-frame.js';
import { rail, seal } from './west-arcades.js';
import { chain, hangingBay, outcrop } from './metalwork.js';
import { line, iris, index } from './zenith-inlay.js';
import { castings, arbor, notches } from './zenith-casting.js';
import { scrolls, shear, stamp, plummet } from './zenith-gimbal.js';
import { coil, tornSpan, brokenPin, fallenRib, relicPanel, reliquary, rim } from './zenith-recoil.js';
import { dial, dialSpan, tornCrown, clockTower, hourGate, terrace } from './zenith-duel.js';
import { arcade, luminous, pier, mount, station, stanchion, threshold, gateway, opening } from './zenith-instruments.js';
import { brokenLight, noonLight } from './zenith-slit.js';

const east=Math.PI/2,south=Math.PI;
const center=[64,-84];

function groove(k,p,a,y,h,w,color) {
  const r=.5*w;
  k.box(p,w,.12,y+r,h-w,color,a);
  for(const s of [-1,1])hoop(k,p,s<0?y+r:y+h-r,r,r*.992,.124,color,a,s<0?90:-90,s<0?270:90,12);
}

// A turned, horizontal pivot projects from the wall towards the gallery.
function pin(k,p,a,y,r,d) {
  const t=z=>at(p,a,0,z);
  rod(k,p,t(d),y,y,r*.98,H.bronze);
  for(const [z,b,w,c] of [[0,1,.46,H.brass],[d*.16,.78,.24,H.iron],[d*.9,.62,.29,H.brass]]){
    hoop(k,t(z),y,r*b,r*b*.97,r*w,c,a,0,360,10);
  }
  orb(k,t(d),y,r*.39,a,H.brass);
}

function bearing(k,p,a,y,r,speed,n,phase=0) {
  const t=at(p,a,0,.1*r);
  motion(k,t,y,a,'spin',speed,()=>wheel(k,t,y,r,a,n),phase);
  pin(k,p,a,y,r*.25,r*.44);
}

// A torn arch keeps its full section right up to the fractured teeth.
// Both halves still bear on stone. The gap is off centre to the right.
function broken(k,p,a,r,route) {
  const s=r/31, {spring:y,bearing}=dialSpan;
  const [tip,gap]=route?[10,45]:dialSpan.cuts;
  if(route)opening(k,route,p,a,2*(r-1.03*s));
  for(const side of [-1,1]){
    const q=at(p,a,(r-1.03*s)*side);
    pier(k,q,a,4.74*s,5.7*s,3.37,0,H.iron);
    k.box(q,4.22*s,5.4*s,3.37,.5,H.bronze,a);
    const left=side===-1;
    for(const [off,w,d,c,breakage] of [
      [0,2.58,2.79,H.bronze,0],[.36,1.87,3.22,H.iron,2.5],
      [.08,.25,3.41,H.brass,-1.4],[2.17,.36,3.44,H.brass,1.4],
    ]){
      const edge=left?tip+breakage:gap-breakage;
      hoop(k,p,y,r-off*s,w*s,d*s,c,a,left?-90:edge,left?edge:90,left?44:22);
      const v=(z,t)=>[(r-z*s)*Math.sin(rad(t)),y+(r-z*s)*Math.cos(rad(t))];
      k.section(p,a,[v(off,edge),v(off+w,edge),v(off+w*.35,edge-side*2.37)],d*s,c);
    }
    shear(k,p,a,y,r,left?tip:gap,-side);
    const start=left?-85:gap+4,end=left?tip-1:89;
    for(let i=start;i<end;i+=7){
      const t=rad(i), v=(R,w)=>[R*Math.sin(t)+w*Math.cos(t),y+R*Math.cos(t)-w*Math.sin(t)];
      k.section(p,a,[v(r,-.13),v(r,.13),v(r-2.48*s,.13),v(r-2.48*s,-.13)],3.51*s,H.brass);
      if(route&&i+3.5<end)stamp(k,p,y,a,r,rad(i+3.5));
      if(!route&&i+3.5<end){
        const b=rad(i+3.5),R=r-1.26*s,q=at(p,a,R*Math.sin(b),1.66*s);
        const h=y+R*Math.cos(b);
        scrolls(k,p,y,r,b);
        hoop(k,q,h,.44,.39,.19,H.bronze,a,0,360,16);
        hoop(k,q,h,.26,.25,.26,H.gold,a,0,360,12);
      }
    }
    const front=at(q,a,0,s*2.62);
    pin(k,front,a,bearing,.86*s,.68*s);
    solid(k,at(q,a,0,3.08*s),1.83*s,1.32*s,a);
  }
}

// The central light is a real slot in both the masonry and collision.
// Its 4.2 m opening leads straight through the case onto the bridge.
function plate(k) {
  const p=[64,-112],route=k.c.lay.road('p-dial-slot'),gap=route.w;
  opening(k,route,p,0,gap*2);
  const foot=12-gap;
  for(const s of [-1,1]){
    const side=x=>64+x*s,u=[side(gap+foot/2),p[1]];
    k.footing(u,foot,8,4.9);
    solid(k,u,foot,8);
    k.box(u,foot,8,0,.49,H.dark);
    k.box(u,foot,8,.49,.28,H.bronze);
    k.box([u[0],-113.64],foot,4.3,.77,16.43,H.iron);
    k.box([side(4.82),-111.31],5.38,.55,.77,16.4,H.ink);
    const x=side(9.81);
    k.box([x,-111.87],4.38,6.4,.77,16.4,H.stone);
    k.box([x,-111.74],4.38,7.108,.77,3.34,H.slate);
    k.box([x,-111.68],4.28,7.26,4.11,.44,H.dark);
    k.box([x,-108.62],2.66,.54,5.04,8.71,H.pale);
    for(const i of [-1,1]){
      const q=[x+i*1.57,-108.54];
      k.box(q,.67,.81,4.53,12.32,H.marble);
      k.section([x,-108.54],0,[[i*1.49,13.18],[i*1.49,13.96],[0,15.9],[0,15.13]],.77,H.marble);
    }
    k.section([x,-108.59],0,[[-1.31,13.74],[1.31,13.74],[0,15.36]],.53,H.pale);
    for(const y of [4.63,16.84])k.box([x,-110.48],4.38,4.77,y,.3,H.bronze);
    for(const dx of [gap+.24,7.37]){
      k.box([side(dx),-110.41],.48,1.8,.77,16.4,H.bronze);
      k.box([side(dx),-110.47],.38,2.12,.77,16.4,H.iron);
    }
    // Each side of the slot carries two pinions driven by a pair
    // of large wheels. They share tooth pitch and tangential speed.
    const pitch=.097, teeth=26+12, spacing=(teeth-1.14)*pitch;
    const slope=4*Math.PI/teeth, dx=spacing*Math.sin(slope);
    for(const [i,offset] of [0,dx,0,-dx].entries()){
      const q=[side(4.97+offset),-109.47],y=3.94+i*spacing*Math.cos(slope);
      const n=i%2?12:26,r=n*pitch;
      rod(k,[q[0],-111.65],q,y,y,.35,H.iron);
      bearing(k,q,0,y,r,(i%2?-s:s)*.3/r,n,i%2?Math.PI/n:0);
    }
    castings(k,s,gap);
    // The return face exposes the cross-braces on the back of the
    // detail sheet. The cover over the actual passage is continuous.
    k.box([side(gap+.13),-112],.26,7.88,.74,16.43,H.dark);
    for(const z of [-115.79,-108.21]){
      k.box([side(gap+.17),z],.34,.42,.78,14.6,H.brass);
      luminous(k,()=>k.box([side(gap+.12),z+.216],.084,.056,.78,14.62,H.light));
    }
    for(const y of [1.73,6.54,11.41,16.77])orb(k,[side(gap+.19),-108.08],y,.136,0,H.brass);
    for(const left of [gap,7.16]){
      const a=[side(left+.19),-115.735],b=[side(left+4.55),-115.735];
      for(let i=0;i<3;i++){
        const y=.73+5.54*i;
        rod(k,a,b,y,y+5.45,.25,H.bronze,.26);
        rod(k,a,b,y+5.45,y,.25,H.bronze,.26);
        k.bar(a,b,.33,y,.27,H.brass);
      }
      for(const m of [a,b])k.box(m,.29,.35,.72,16.45,H.dark);
    }
  }
  noonLight(k,p,gap);
  k.box(p,24,7.73,17.17,.49,H.slate);
  k.box(p,24,8,17.66,.34,H.bronze);
  hoop(k,p,15.31,gap+.42,.42,7.94,H.bronze,0,-90,90,28);
  hoop(k,p,15.31,gap+.27,.18,8,H.brass,0,-90,90,28);
  luminous(k,()=>hoop(k,p,15.31,gap+.13,.079,8.01,H.light,0,-90,90,28));
}

function backOfNoon(k) {
  plate(k);
  broken(k,center,0,dialSpan.radius);
  tornCrown(k,center);
  dial(k,center);
  clockTower(k);
}

function triggerSpring(k) {
  const p=[-24,136];
  for(const s of [-1,1]){
    const q=at(p,0,s*9.1);
    pier(k,q,0,4.94,4.2,9.74,0,H.stone);
    const a=s<0?0:south;
    coil(k,at(q,a,1.58),a,6.3,s<0?6:4,1.65);
    const end=at(q,a,1.58+(s<0?6:4)*14*.061);
    const wire=at(end,a,s<0?1.16:1.73,-.53);
    rod(k,end,wire,7.95,7.48,.29,H.brass);
    rod(k,wire,at(wire,a,.77,.23),7.48,6.62,.26,H.copper);
    const gear=at(q,0,0,-2.66);
    rod(k,q,gear,9.91,9.91,.51,H.iron);
    motion(k,gear,9.91,0,'spin',s*.24,()=>wheel(k,gear,9.91,2.94,0,20,H.bronze));
    const shelf=at(q,0,0,2.8);
    rod(k,q,shelf,4.45,4.45,.87,H.iron);
    chain(k,shelf,4.45,2.46,0,.37);
    pin(k,at(q,0,0,-1.55),south,6.1,1.17,1.31);
  }
}

function pinWall(k,p,a,n) {
  const span=7.21*n;
  const bays=arcade(k,p,a,n,7.21,10.63,15.54,true);
  for(const [i,q] of bays.entries()){
    const v=at(q,a,0,1.32);
    rod(k,at(q,a,0,-.87),v,20.41,20.41,.37,H.bronze);
    if(i%2)bearing(k,v,a,20.41,2.83,.146,20);
    else wheel(k,v,20.41,2.47,a,18,H.bronze);
    rail(k,at(q,a,-3,1.22),at(q,a,3,1.22),15.54,1.06,a);
  }
  course(k,p,a,26.16,span+2.14,2.83);
  for(const s of both)pinnacle(k,at(p,a,s*span/2),26.82,1.28,a);
  for(let i=0;i<n;i++){
    const q=at(p,a,7.21*(i-(n-1)/2));
    k.box(q,7.21,1.94,0,14.93,H.iron,a);
    solid(k,q,7.21,1.94,a);
    for(const y of [.23,2.17,8.13,14.62])k.box(q,7.21,2.32,y,.31,H.bronze,a);
    for(const s of [-1,1])k.box(at(q,a,s*3.19),.66,2.54,0,15.04,H.base,a);
    k.box(q,7.28,2.72,14.93,.63,H.stone,a);
    const t=at(q,a,0,.96);
    for(const j of [0,1]){
      const y=5.24+5.91*j;
      hoop(k,t,y,2.49,.37,.62,H.bronze,a);
      arbor(k,t,a,y,1.57,2.06+((i*3+j*2)%5)*.97);
      notches(k,t,a,y);
    }
  }
}

function vault(k) {
  const p=[-24,184];
  for(let i=-5;i<=5;i++){
    const t=180+25*i,a=rad(t),q=polar(p,12.33,t);
    k.box(q,5.6,1.94,0,10.37,H.iron,a);
    solid(k,q,5.6,1.94,a);
    k.box(q,5.72,2.13,.12,.36,H.brass,a);
    k.box(q,5.72,2.39,9.95,.51,H.bronze,a);
    const half=rad(12.5);
    for(const s of i===-5?[-1,1]:[1])
      column(k,at(q,a,s*(12.33-.82)*Math.tan(half),.82),10.64,.52,0,a+s*half);
    // The spring housing shares the angle of each radial bay.
    const front=at(q,a,0,1.04);
    hoop(k,front,6.51,2.56,.27,.46,H.bronze,a,-90,90,22);
    for(const s of both){
      const base=at(front,a,s*2.4);
      k.box(base,.3,.39,.53,6.13,H.brass,a);
    }
    if(i===0)continue;
    relicPanel(k,front,a,i);
    if(i%2) {
      hoop(k,front,6.27,2.06,.19,.2,H.brass,a);
      arbor(k,front,a,6.27,1.45,.74);
    } else {
      const u=at(front,a,0,.44);
      rod(k,q,u,6.24,6.24,.44,H.bronze);
      motion(k,u,6.24,a,'spin',i>0?.098:-.098,()=>wheel(k,u,6.24,1.91,a,18,H.brass));
    }
    k.box(front,4.72,.36,2.11,.26,H.brass,a);
    k.box(front,3.78,.47,2.37,.23,H.slate,a);
    if(i%2){
      k.box(front,.43,.37,2.48,1.96,H.bronze,a);
      luminous(k,()=>groove(k,at(front,a,0,.206),a,2.71,1.31,.21,H.sand));
    }
  }
  k.ring(p,13.55,10.98,10.43,.65,H.iron,37,323,30);
  k.ring(p,3.54,.79,10.37,.56,H.gold,0,360,28);
  // The last hanging spring sits inside a shallow, ribbed oculus.
  k.ring(p,3.39,.33,9.87,.52,H.bronze,0,360,40);
  for(let i=-5;i<=5;i++){
    const angle=180+25*i;
    k.bar(polar(p,3.26,angle),polar(p,11.76,angle),.34,10.08,.39,H.brass);
  }
  const q=[-24,192.15];
  const back=at(q,0,0,1.92);
  hoop(k,back,4.81,4.19,.46,.63,H.bronze,south,0,360,40);
  hoop(k,back,4.81,3.84,.14,.72,H.gold,south,0,360,40);
  k.box(back,8.54,.41,1.08,.38,H.brass);
  for(const s of both){
    const post=at(q,0,s*3.55,1.97);
    k.drum(post,.51,0,1.18,H.bronze,12,.34);
    solid(k,post,1.09,1.09);
  }
  mount(k,q,2.22,2.21,0);
  glass(k,q,2.21,6.37,1.87,.04,0);
  reliquary(k,q);
  rim(k,p);
  for(const s of both){
    const t=[-24+s*6.86,184];
    seal(k,t,1.52,14);
  }
  numeral(k,[-24,182],13,3.49,south);
  for(const r of [4.97,5.51,8.84,9.27])line(k,p,r,.21,.038,H.bronze,56);
  for(let i=0;i<60;i++){
    const a=rad(i*6);
    k.box(at(p,a,0,8.09),.106,i%5?.47:1.04,.026,.013,H.brass,a);
  }
}

// Directly below the city's dial, the two halves of the old crossing
// end in layers of torn plating. Springs wind back to the wall anchors.
function brokenBridge(k,p) {
  const r=25.27;
  opening(k,k.c.lay.road('p-pit-vault'),p,south,r*2);
  for(const s of both){
    const post=at(p,0,s*r),a=s<0?0:south;
    const along=(x,z=0)=>at(post,a,x,z);
    const reach=s<0?20.26:17.37;
    pier(k,post,0,5.87,6.21,23.68,0,H.slate);
    for(const y of [5.66,14.87,19.12])course(k,post,0,y,6.12,6.47);
    k.drum(post,2.54,23.67,2.84,H.bronze,16,1.88);
    k.drum(post,2.5,26.51,1.02,H.brass,16);
    const trunnion=at(post,0,0,-3.86);
    rod(k,post,trunnion,18.61,18.61,1.07,H.iron);
    bearing(k,trunnion,south,18.61,5.49,s*.108,30);
    pin(k,at(post,0,0,-2.69),south,7.02,1.66,1.77);
    // Loads transfer into the buttress through the deep curved web.
    const web=along(reach);
    arc(k,web,a,5.68,reach,12.96,1.58,2.93,H.bronze,-90,-4.6,26);
    arc(k,web,a,5.68,reach-.36,12.57,.42,3.18,H.brass,-90,-5,26);
    for(const [x,y,d] of [[0,17.82,2.93],[.29,18.47,3.78],[-.56,18.94,4.41]]){
      const t=reach+x,h=y<18?.77:.52;
      k.bar(post,along(t),d,y,h,H.iron);
      // A short broken end on each side of the upper seam.
      for(const v of both){
        const u=along(t,v*d*.39);
        k.section(u,a,[[-.38,y],[v>0?1.41:.68,y+.16],[.21,y+h],[-.38,y+h]],.61,H.brass);
      }
    }
    for(const x of [4.89,9.64,13.71]){
      const q=along(x);
      const lo=5.68+12.96*Math.sqrt(1-((reach-x)/reach)**2);
      rod(k,q,q,lo-.43,18.06,.37,H.brass,2.26);
    }
    tornSpan(k,post,a,reach,s<0);
    const source=along(1.63);
    coil(k,source,a,22.29,8,1.52);
    const cut=along(1.63+8*14*.061);
    rod(k,cut,along(reach-3.33),23.81,19.38,.34,H.bronze);
    k.drum(along(reach-3.33),.91,19.39,.56,H.brass,12,.45);
    const outer=along(-2.64,-12.51);
    rod(k,post,outer,19.01,19.01,1.38,H.bronze);
    rod(k,post,outer,12.22,18.88,.77,H.brass);
    // Pendulums are above the side of the pit, beyond the 26 m disc.
    const axle=along(-2.64,-13.39);
    rod(k,outer,axle,19.01,19.01,.94,H.iron);
    motion(k,axle,19.01,a,'swing',Math.sqrt(9.81/11.87),()=>{
      weight(k,axle,19.01,11.87,2.28,a);
    },s*1.42,.276);
  }
}

// Twin enamel lines lead round the ivory rim and split at the two
// outgoing bridges. Each seal and its pointer share the bridge axis.
function fork(k,p){
  for(const main of [true,false]){
    // Set the eastern badge back along its axis. Its tip still meets
    // the sill, but its arch clears the near pier in the Play camera.
    const tail=main?0:2.36;
    const {p:q,a}=threshold(k,main?'p-pit-dial':'p-pit-ledge',5.18+tail);
    const f=(u,v)=>at(q,a,u,-v),ink=main?H.ink:H.blue;
    const edge=main?H.brass:H.silver,tint=main?H.sand:0xc2eaff;
    const r=main?17.41:16.58;
    const theta=Math.atan2(q[0]-p[0],p[1]-q[1])*180/Math.PI;
    const elbow=polar(p,r,theta);
    line(k,p,r+.287,.574,.012,ink,64,-58,theta);
    line(k,p,r+.113,.226,.016,tint,64,-58,theta);
    k.bar(elbow,q,.574,.006,.008,ink);
    k.bar(elbow,q,.226,.014,.005,tint);
    for(const u of [-58,theta]){
      const v=polar(p,r,u);
      k.drum(v,.363,.011,.009,edge,16);
      k.drum(v,.214,.02,.006,tint,16);
    }
    k.drum(q,3.19,.009,.014,ink,48);
    line(k,q,3.18,.24,.027,edge,48);
    line(k,q,2.79,.078,.028,tint,48);
    if(main){
      numeral(k,q,13,2.49,a,.027,tint);
    }else{
      // Repeat the two truncated arches of Broken Span Ledge.
      for(const s of both){
        k.box(f(s*1.78,-.54),.43,1.56,.023,.019,tint,a);
        k.box(f(s*1.78,-1.28),.83,.31,.023,.021,tint,a);
        for(let i=0;i<7;i++){
          const foot=(j,d)=>f(s*d*Math.cos(rad(10*j)),.21+d*.83*Math.sin(rad(10*j)));
          k.slab([foot(i,1.56),foot(i,2),foot(i+.94,2),foot(i+.94,1.56)],.023,.018,tint);
        }
      }
    }
    if(tail){
      k.bar(f(0,3.17),f(0,tail+4.21),.81,.006,.008,ink);
      k.bar(f(0,3.17),f(0,tail+4.27),.37,.014,.007,tint);
    }
    for(const s of both){
      k.slab([f(0,tail+5.037),f(s*1.47,tail+3.07),f(0,tail+3.75)],.009,.016,tint);
      k.bar(f(s*.67,tail+3.14),f(0,tail+3.57),.12,.014,.012,edge);
    }
  }
}

function pit(k) {
  const p=[-24,118];
  brokenBridge(k,p);
  triggerSpring(k);
  // A pair of severed pins sit under the lip of the bridge.
  for(const x of [-30,-18]){
    const q=[x,98.47];
    pier(k,q,0,4.88,3.55,2.32,0,H.iron);
    k.drum(q,1.14,2.32,.91,H.bronze,12);
    k.drum(q,.88,3.23,.45,H.brass,12);
    brokenPin(k,q,x===-18?.42:2.013);
    hangingBay(k,[x,96.16],south,15.4,1.87);
  }
  fork(k,p);
  brokenLight(k);
  const ax=[-24,135.2];
  line(k,ax,4.29,.32,.032,H.bronze,26,270,450);
}

// A pair of service hatches stand over the stair. The centre of each
// spindle lines up with the lower end of its reinforcing strut.
function jamb(k,p,a){
  k.box(p,1.992,.233,2.37,5.216,H.shade,a);
  hoop(k,p,7.556,.996,.986,.244,H.shade,a,-90,90,16);
  hoop(k,p,7.556,1.011,.137,.335,H.brass,a,-90,90,16);
  for(const s of both)k.box(at(p,a,.937*s),.143,.369,2.431,5.166,H.brass,a);
  for(const h of [2.311,2.579,5.436])k.box(p,2.127,.397,h,.161,H.bronze,a);
  arbor(k,p,a,7.051,.692,.812);
  for(const h of [3.257,3.791,4.324,4.857])k.box(p,1.53,.391,h,.107,H.brass,a);
}

function shaftLanding(k) {
  const wall=[-192.45,-124];
  pinWall(k,wall,-east,3);
  const gate=threshold(k,'p-shaft-pin',8),{p,a}=gate,f=(x,z=0)=>at(p,a,x,z);
  gateway(k,gate,18.41,20.58,3.42,2.83);
  // A common header carries the drive and both pivots. Stagger the
  // faces so that the pendulum rods always pass behind the wheel.
  k.box(f(0,1.51),18.43,1.43,16.76,1.29,H.iron,a);
  for(const s of both){
    rod(k,f(s*9.2),f(s*6,1.51),10.76,17.12,.74,H.bronze);
    jamb(k,f(s*9.2,1.714),a);
    const r=f(s*5.52,2.66);
    rod(k,f(s*5.52),r,17.41,17.41,.68,H.brass);
    motion(k,r,17.41,a,'swing',Math.sqrt(9.81/11.42),()=>{
      weight(k,r,17.41,11.42,1.55,a);
    },s*1.57,.126);
  }
  const q=f(0,3.58);
  rod(k,p,q,17.41,17.41,.83,H.bronze);
  bearing(k,q,a,17.41,5.73,.18,30);
  hoop(k,f(0,1.72),9.94,10.34,.28,.46,H.bronze,a,-90,90,36);
  for(const z of [-132,-122]){
    const u=[-158.8,z],v=[-161.73,z];
    pier(k,u,east,4.08,4.37,12.5,0,H.stone);
    rod(k,u,v,8,8,.84,H.bronze);
    bearing(k,v,east,8,3.82,z<-125?.16:-.16,20);
    pinnacle(k,u,12.5,1.87);
    hangingBay(k,[-154.83,z],-east,12.71,1.62);
  }
  arc(k,[-158.8,-127],east,7.11,5.89,5.29,1.41,2.25,H.marble);
  const c=f(0,11.1);
  iris(k,c,a);
  numeral(k,c,13,4.16,a,.031,H.sand);
  for(const r of [5.47,6.06,8.77])line(k,c,r,.17,.031,H.brass,64);
  for(let i=0;i<12;i++){
    const b=a+i*Math.PI/6;
    k.box(at(c,b,0,-7.41),i%3?.177:.36,i%3?.86:1.75,.017,.015,H.bronze,b);
  }
  for(const s of both)k.bar(f(s*2.74,4.5),f(s*2.74,-7),.14,.022,.012,H.bronze);
}

// Winding handles turn the capstan at its waist, below the upper lip.
// The drive underneath the drum remains on its own axle.
function capstan(k,p){
  turn(k,p,0,[[5.782,1.587,H.bronze],[5.853,1.621,H.iron],[6.671,1.611,H.bronze],
    [6.761,1.637,H.gold],[6.891,1.613]],16);
  turn(k,p,0,[[7.227,1.417,H.bronze],[7.335,2.208,H.gold],[7.424,2.226,H.bronze],
    [7.624,2.193,H.brass],[7.797,2.176,H.ink],[7.911,2.181,H.brass],[8.035,2.011]],20);
  hoop(k,p,6.237,2.873,.233,.236,H.brass,0,0,360,36,east);
  for(let j=0;j<6;j++){
    const a=rad(60*j+30),v=r=>at(p,a,r);
    rod(k,v(1.361),v(2.782),6.079,6.237,.207,H.bronze);
    k.drum(v(2.757),.218,6.037,.447,H.gold,8);
    k.drum(v(2.757),.151,6.441,.53,H.bronze,8,.109);
    k.drum(v(2.757),.166,6.925,.179,H.brass,8,.141);
  }
}

function pinGallery(k) {
  pinWall(k,[-125.4,-11.18],0,4);
  pinWall(k,[-163,8],-east,5);
  const gate=threshold(k,'p-pin-dial',7),{p,a}=gate;
  gateway(k,gate,14.71,16.41,2.32,2.16);
  const trunnion=at(p,a,0,1.81);
  rod(k,p,trunnion,15.45,15.45,.78,H.bronze);
  wheel(k,trunnion,15.45,3.68,a,21,H.bronze);
  motion(k,p,15.45,a,'swing',Math.sqrt(9.81/8.44),()=>weight(k,p,15.45,8.44,1.86,a));
  // Paired capstans on the guard side. The raised collars turn on
  // vertical pins instead of intruding on the combat floor.
  for(const [i,x] of [-148,-130].entries()){
    const v=[x,26],b=i?1:-1;
    pier(k,v,0,6.87,4.7,4.26,0,H.stone);
    k.drum(v,1.44,4.26,3.08,H.bronze,16);
    k.drum(v,2.16,7.34,.68,H.brass,20);
    motion(k,v,4.93,0,'turn',b*.22,()=>gear(k,v,4.93,3.41,24,H.bronze));
    for(let j=0;j<6;j++)k.drum(polar(v,1.75,60*j),.162,8.02,.088,H.gold,8);
    k.drum(v,1.04,8.02,.33,H.bronze,16,.86);
    for(const y of [5.58,6.76])k.drum(v,1.67,y,.24,H.gold,16);
    capstan(k,v);
    hangingBay(k,[x,29.87],0,17,2.17);
  }
  const c=[-134,8];
  line(k,c,7.72,2.36,.022,H.stone);
  index(k,c);
  for(const r of [4.92,5.42,7.36,8.1,11.72,12.21])line(k,c,r,.17,.03,H.bronze);
  for(let i=0;i<12;i++)k.drum(polar(c,6.52,i*30),.84,.023,.009,H.marble,20);
  for(const s of both) {
    k.bar([c[0]+s*7.61,8],[c[0]+s*26.66,8],2.12,.018,.006,H.stone);
    const q=[c[0]+s*17.33,8];
    k.drum(q,5.11,.024,.004,H.marble,40);
    seal(k,q,4.89,24);
    for(const dx of [-3.33,0,3.33]){
      const z0=Math.sqrt(8.11**2-dx**2),z1=dx?17:18;
      k.bar([c[0]+dx,8+s*z0],[c[0]+dx,8+s*z1],dx?.114:.41,.027,.007,H.brass);
    }
  }
}

export const rooms={
  'shaft-landing':shaftLanding,
  'pin-gallery':pinGallery,
  'counterweight-pit':pit,
  'forgotten-tick-vault':vault,

  'broken-span-ledge'(k) {
    const c=[98,46];
    pinWall(k,[123,48],east,4);
    const {p,a,route}=threshold(k,'p-ledge-dial',11.4),r=19.2;
    const f=(u,z=0)=>at(p,a,u,z);
    broken(k,p,a,r,route);
    fallenRib(k,p,a,r);
    outcrop(k,c,k.part.outline,-2.37,14);
    for(const s of both){
      const q=[98+s*11,62.17];
      mount(k,q,2.5,2.72);
      glass(k,q,2.72,5.16,1.54,s<0?.82:.17);
      hangingBay(k,[q[0],65.81],0,8.44,1.31);
      const root=f(s*r*(1-1.03/31)),m=f(s*r*(1-1.03/31),-1.92);
      rod(k,root,m,3.03,3.03,.73,H.bronze);
      bearing(k,m,a+south,3.03,3.47,s*.221,22);
      solid(k,m,6.94,1.16,a);
    }
    const west=f(-r*(1-1.03/31));
    const stump=[west[0],54],h=5.76;
    pier(k,stump,0,3.22,3.78,h,0,H.pale);
    const v=[stump[0],west[1]+1.46];
    arc(k,[stump[0],.5*(v[1]+54)],east,3.21,(54-v[1])*.56,4.91,
      .94,1.95,H.pale,-90,90,24);
    k.box(stump,3.14,3.91,h,.68,H.bronze);
    k.box(stump,1.88,2.1,h+.68,1.21,H.stone);
    // The broken ring, scar and indicator all have the same origin
    // and bearing as the long stair, right through to the dial.
    const origin=f(0,9.14);
    const heading=a*180/Math.PI;
    for(const t of [0,90,180,270]){
      const b=heading+t;
      line(k,origin,12.04,.32,.03,H.bronze,24,b+5,b+85);
      line(k,origin,9.64,.21,.037,H.iron,20,b+11,b+79);
      for(const sign of both){
        const start=b+45+19*sign;
        line(k,origin,11.72,1.927,.027,H.shade,12,start-7,start+7);
        for(let j=-2;j<=2;j++){
          const t=start+j*2.58;
          k.bar(polar(origin,j?10.748:9.897,t),polar(origin,11.513,t),.114,.027,.008,H.sand,rad(t));
        }
      }
      seal(k,polar(origin,10.67,b+45),2.06,16);
    }
    for(const s of both) {
      k.bar(f(2.61*s,-10.28),f(2.61*s,2.78),.21,.022,.012,H.bronze);
      k.bar(f(2.83*s,15.76),f(2.83*s,23.37),.21,.022,.012,H.brass);
    }
    line(k,origin,6.55,.29,.04,H.brass,56);
    for(let i=0;i<24;i++){
      const t=a+rad(i*15);
      k.box(at(origin,t,0,-5.79),i%3?.14:.21,i%3?.44:.73,.021,.014,H.bronze,t);
    }
    k.slab([f(0,1.46),f(1.15,9.23),f(0,12.56),f(-1.15,9.23)],.032,.011,H.iron);
    k.bar(f(0,1.54),f(0,12.06),.126,.043,.013,H.brass);
    k.drum(origin,.91,.044,.011,H.brass,16);
    k.drum(origin,.58,.055,.006,H.bronze,16);
    const axle=f(0,-1.61);
    rod(k,p,axle,21.42,21.42,.84,H.iron);
    motion(k,axle,21.42,a,'spin',-.123,()=>wheel(k,axle,21.42,4.46,a,24));
    const edge=f(-6.11,1.98);
    rod(k,f(-6.11),edge,19.94,19.94,.56,H.brass);
    chain(k,edge,19.98,14.57,a);
    hoop(k,edge,13.47,1.22,.18,.19,H.brass,a,0,360,20);
    plummet(k,edge,13.47,a);
  },

  'thirteenth-dial':backOfNoon,

  'thirteenth-slot-exit':terrace,
};

// A deep rim and transverse ribs carry the concealed return stair.
// There are no moving hazards in either of the two long crossings.
function brace(k,b,t) {
  const {p,a,y}=station(b,t),r=b.w+1.41;
  opening(k,b,p,a,2*r);
  for(const s of [-1,1]){
    const q=at(p,a,s*r);
    stanchion(k,q,a,y,3.12);
    k.box(q,2.68,2.78,y,12.42,H.iron,a);
    for(const h of [.44,1.71,8,11.98])k.box(q,2.93,3.08,y+h,.35,H.bronze,a);
    for(const u of [6.01,10])arbor(k,at(q,a,0,1.41),a,y+u,1.1,1.57);
  }
  hoop(k,p,y+8.18,r+.96,2.07,2.6,H.iron,a,-90,90,20);
  hoop(k,p,y+8.18,r+.88,.18,2.72,H.brass,a,-90,90,20);
  hoop(k,p,y+8.18,r-.77,.27,2.74,H.bronze,a,-90,90,20);
}

function passage(k,b) {
  // The slot is in the plate itself. Past it a pair of shafts at
  // the first pier ties the underside of the bridge to the tower.
  const {p,a}=station(b,.23),span=2*(b.w+1.83);
  opening(k,b,p,a,span);
  for(const s of [-1,1]){
    const q=at(p,a,s*span/2);
    stanchion(k,q,a,0,3.67);
    k.box(q,3.21,3.31,.01,1.02,H.slate,a);
    k.drum(q,1.58,1.01,.43,H.bronze,16);
    k.drum(q,1.22,1.44,.72,H.iron,16,.72);
    k.drum(q,1.02,2.15,.16,H.brass,16);
    turn(k,q,1.38,[[0,1.517,H.brass],[.09,1.483,H.bronze],[.153,1.219,H.iron],
      [.412,1.069,H.bronze],[.433,1.114,H.brass],[.561,.991,H.iron],[.804,.746]],16);
    k.drum(q,.677,2.303,.047,H.ink,16);
    k.drum(q,.542,2.343,.187,H.bronze,8,.453,a);
    k.box(q,.713,.104,2.529,.008,H.ink,a+s*.48);
    const axle=at(q,a,2.16*s);
    rod(k,q,axle,-4.72,-4.72,.72,H.iron);
    motion(k,axle,-4.72,a+east,'spin',s*.114,()=>wheel(k,axle,-4.72,6,a+east,30));
  }
  // Thirteen pairs of recessed studs bind the bridge to its runners.
  // The gold from the slot gives way to silver on the last few.
  for(let j=0;j<13;j++){
    const m=station(b,(j+.5)/13).p;
    for(const s of both){
      const q=at(m,a,s*(b.w-.89)),c=j<10?H.brass:H.silver;
      k.drum(q,.176,-.017,.028,H.bronze,10);
      k.drum(q,.104,.011,.012,c,8);
      for(const u of both)
        k.slab([at(q,a,-.081,u*.151),at(q,a,.081,u*.151),at(q,a,0,u*.692)],-.014,.021,c);
    }
  }
  numeral(k,at(p,a,0,6),13,1.47,a,.011,H.brass);
}

export const roads={
  'p-shaft-pin'(k,b) {
    for(const t of [.18,.34,.69,.84])brace(k,b,t);
  },
  'p-pin-pit'(k,b) {
    for(const t of [.29,.78])brace(k,b,t);
  },
  'p-pit-ledge':(k,b)=>brace(k,b,.33),
  'p-pin-dial'(k,b) {
    for(const t of [.16,.31,.81])brace(k,b,t);
  },
  'p-ledge-dial':(k,b)=>hourGate(k,b,.788),
  'p-pit-dial'(k,b) {
    hourGate(k,b,.979);
    for(const t of [.18,.59,.78]){
      const {p,a}=station(b,t);
      opening(k,b,p,a,2*7.6);
      for(const s of [-1,1]){
        const q=at(p,a,s*7.6);
        stanchion(k,q,a,0,5.43);
        k.drum(q,1.96,0,1.37,H.bronze);
        k.drum(q,1.63,1.37,2.72,H.iron);
        k.drum(q,1.95,4.09,.38,H.brass);
        const hub=at(q,a,s*3.43);
        rod(k,q,hub,-5.64,-5.64,.82,H.bronze);
        wheel(k,hub,-5.64,7.87,a+east,26);
      }
    }
  },
  'p-dial-slot':passage,
};

// Leave air beneath the crossings. Give the wall bays, wheel housings
// and arcade piers a stone sill cut to the width of their own footing.
function foundation(k,p,a,w,d){
  k.box(p,w,d,-51.3,3.39,H.slate,a,'adrift');
  k.box(p,w*.97,d*.98,-48.07,.88,H.base,a);
  outcrop(k,p,box2(p,w*.975,d*.964,a),-51.24,Math.min(19,w*.8));
}

// The walls descend far enough to lose the bottom of the shaft. All
// this shell belongs to the cutaway layer, leaving the route readable
// in plan. Daylight reaches the inside only at breaks in the plates.
function casing(k,p,a,count) {
  const width=20;
  // Two tiers of deep reveals carry a narrow maintenance gallery.
  // Each tier shares its stone jamb with the following bay.
  const stone=H.stone;
  for(let i=0;i<count;i++){
    const q=at(p,a,(i-(count-1)/2)*20);
    foundation(k,at(q,a,0,1.5),a,width-.06,10.7);
    k.box(q,width,3.77,-49,94,H.ink,a);
    k.box(at(q,a,0,1.74),17.5,.72,-34,74,H.shade,a);
    const mid=at(q,a,0,3.77);
    for(const y of [-23,2.41,26.61,43.41]){
      k.box(at(q,a,0,1.4),width,8.81,y-1.37,1.37,H.slate,a);
      k.box(at(q,a,0,1.55),width,8.97,y-.62,.24,H.brass,a);
      k.box(at(q,a,0,1.63),width,9.18,y-.38,.38,H.pale,a);
    }
    for(const y of [-12.37,12.22,32.61]){
      const r=y<26?9.88:8.31;
      hoop(k,mid,y,r,1.54,3.72,stone,a,-90,90,14);
      hoop(k,mid,y,r-.78,.56,4.16,H.pale,a,-90,90,14);
      const top=y+r;
      k.box(mid,1.23,4.46,top-1.74,1.88,H.marble,a);
      for(const t of i?[10]:[-10,10]){
        const u=at(mid,a,t);
        k.box(u,3.31,4.32,y-11,11,H.base,a);
        k.box(u,3.87,4.81,y-.93,1.03,H.pale,a);
        if(y<26)k.box(at(u,a,0,2.11),1.73,1.56,y-9.96,9.06,stone,a);
      }
    }
    for(const u of i?[10]:[-10,10]){
      k.box(at(q,a,u,2.69),3.21,4.41,-44,89,H.slate,a);
      k.box(at(mid,a,u),4.63,5.66,43.36,2.44,H.stone,a);
    }
    if(i%3===1){
      const slit=at(q,a,0,2.18);
      luminous(k,()=>groove(k,slit,a,3,14.45,.38,H.light));
    }
    if(i%3!==2) {
      const left=at(q,a,-8.61,5.73),right=at(q,a,8.61,5.73);
      k.bar(left,right,.47,4.13,.52,H.marble);
      for(let j=-6;j<=6;j++)k.box(at(mid,a,j*1.24,1.91),.51,.48,2.41,1.81,H.pale,a);
    }
  }
}

function train(k,p,a,s) {
  // Each pier descends from the casing to its own socket in the rock.
  // The wheels stand proud of the backboard, with iron arbors set into it.
  const along=(u,v=0)=>at(p,a,u,v);
  const width=23.6*s;
  foundation(k,along(0,-2.29),a,width+1.8,10.6);
  k.box(along(0,-3.94),width,4.28,-48,89.7,H.dark,a);
  for(const j of both){
    const v=along(10.24*j*s,-1.35);
    k.box(v,3.06,6.09,-48,90,H.base,a);
    k.box(along(10.24*j*s,1.69),1.73,.61,-43,82,H.slate,a);
    for(const y of [-38,-19,0,19,38])k.box(v,3.47,7.01,y-1.05,2.1,H.bronze,a);
  }
  for(const y of [-45.2,40.4])k.box(along(0,-1.97),width+.77,9.1,y-1.24,2.48,H.stone,a);

  // A complete run of five wheels. Move each small centre sideways by
  // half a tooth on the line of centres. Both neighbours then meet a
  // gap, and the tops of the teeth fall short of the opposite rim.
  const pitch=.327*s,run=(20+12)*pitch,lean=Math.PI/(20+12);
  const dx=run*Math.sin(lean)/2,dy=run*Math.cos(lean);
  for(let j=-2;j<=2;j++){
    const small=Math.abs(j)===1,x=small?dx:-dx,y=j*dy,n=small?12:20;
    const r=(n+.60)*pitch,t=along(x);
    k.box(along(x,-1.57),3.44,1.06,y-1.72,3.44,H.iron,a);
    rod(k,along(x,-2.34),along(x,1.36),y,y,.75,H.iron);
    wheel(k,t,y,r,a,n,small?H.brass:H.bronze);
    hoop(k,t,y,r*.76,r*.029,r*.119,H.brass,a,0,360,24);
  }
}

// The cutaways meet the two portal galleries and the vault at right
// angles. Elsewhere, set out each opposite pair from its own bridge.
function wheelhouses(k){
  for(const [id,near,far,gap,s] of [
    ['p-shaft-pin',.23,.64,34,1.25],
    ['p-pin-pit',.68,.28,32,1.17],
    ['p-pit-ledge',.64,.24,27,1.08],
  ]){
    const road=k.c.lay.road(id);
    for(const sign of both){
      const {p,a}=station(road,sign<0?near:far);
      train(k,at(p,a,sign*gap),a+sign*east,s);
    }
  }
  const vault=k.c.lay.at('forgotten-tick-vault');
  for(const sign of both)train(k,[vault.x+34*sign,vault.z],sign*east,1.06);
  // The east edge of the last intact ceiling panel above the shaft.
  train(k,[-20,-100],-east,1.28);
}

export function beyond(k) {
  casing(k,[-227,21],-east,20);
  casing(k,[-107,-178],0,12);
  casing(k,[-47,220],south,18);
  casing(k,[140,110],east,11);
  // The two missing panels let sunlight reach the thirteenth hour.
  // Arches hold the last intact gallery above the broken lip.
  for(const [x,z,a] of [[-2,-144,-east],[140,-39,east]]){
    const q=[x,z];
    for(const dx of [-36,-18,0,18,36]){
      const u=at(q,a,dx);
      foundation(k,u,a,8.44,9.72);
      k.box(u,5.61,6.92,-48,49.83,H.slate,a);
      for(const y of [-9.18,.34])course(k,u,a,y,6.63,7.46,1.54);
    }
    for(const dx of [-27,-9,9,27])arc(k,at(q,a,dx),a,-6.21,10.37,8.01,1.73,5.94,H.pale,-90,90,12);
    k.box(q,78.13,7.87,1.78,1.93,H.stone,a);
    const bays=arcade(k,q,a,4,18,22.61,3.69);
    for(const m of bays)rail(k,at(m,a,-8,1.3),at(m,a,8,1.3),3.69,1.61,a);
    const top=at(q,a,0,-1.6);
    k.box(top,74.55,5.22,26.27,1.42,H.slate,a);
    for(const d of both)pinnacle(k,at(top,a,d*36),27.67,2.26,a);
  }
  wheelhouses(k);

  // Finish the north roof over the last gear housing at x = -20.
  // This opens the sightline across the broken rib to the clock.
  for(const [x,z,w,d] of [[-131,16,180,398],[36,113,147,203],[-28,-79.5,26,182],[118,111,16,201]]){
    k.box([x,z],w,d,41.6,3.41,H.iron,0,'adrift');
    for(let i=-2;i<=2;i++)k.box([x+i*w*.194,z],2.44,d,39.5,2.12,H.bronze);
  }
  for(const [q,y,r] of [[[-74,31],36.4,62],[[-36,130],39.74,64]]){
    k.ring(q,r,3.6,y,3.03,H.bronze,0,360,64);
    k.ring(q,r-4.3,1.32,y+.17,2.96,H.dark,0,360,64);
  }
}
