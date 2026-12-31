// Clock Street. The bright pin at the end of the avenue lies almost
// exactly on the line that joins the four causeways, 430 m from Three.
import {
  H,at,rad,polar,angle,lerp,solid,clock,arch,obelisk,armillary,hoop,wheel,
  weight,motion,rod,
} from './kit.js';
import {
  both,axes,course,pier,arcade,row,viaduct,dome,pinnacle,regulator,arc,
  girder,planet,hours,pad,threshold,opening,
} from './east-frame.js';
import { hangingBay, outcrop, pendant } from './metalwork.js';
import { seal, rail } from './west-arcades.js';
import { bay, fronts, bridgeClock } from './east-guild.js';

const east=rad(90);

// Set each paving dial between the two rails of the same street.
// Four kite-shaped inlays pick up the corners of the stone panel.
function streetDial(k,p,r,a,numbered){
  planet(k,p,r,.03,numbered);
  k.ring(p,r*.95,.021*r,.035,.004,H.brass,0,360,36);
  const t=axes(p,a);
  for(const s of both)for(const v of both){
    const pt=(x,z)=>t(r*s*x,r*v*z);
    k.slab([pt(.91,.91),pt(.31,.98),pt(.774,.774)],.025,.004,H.stone);
    k.slab([pt(.91,.91),pt(.774,.774),pt(.98,.31)],.025,.004,H.stone);
    k.bar(pt(.93,.93),pt(.74,.74),.083,.031,.006,H.brass);
    k.drum(pt(.88,.88),.081*r,.035,.006,H.bronze,10);
  }
  for(let i=0;i<24;i++){
    const t=rad(i*15);
    const d=(i%2?.062:.107)*r;
    k.box(at(p,t,0,-(.557*r-d/2)),.112,d,.032,.006,i%2?H.stone:H.brass,t);
  }
}

function track(k,p,q,n,r) {
  const a=angle(p,q);
  for(const s of both)k.bar(at(p,a,0,s*(r+.58)),at(q,a,0,s*(r+.58)),.14,.029,.009,H.brass);
  for(let i=0;i<n;i++)streetDial(k,lerp(p,q,(i+.5)/n),r,a,i%2===0&&r>5);
}

// The arch feet sit out on individual corbels, so the twelve metres
// between bridge kerbs stay open. Only whole bays fit between the
// landings. One open side gives a view through to Missing Bay Alley.
function passage(k,b,a){
  const midpoint=(b.s0+b.s1)/2;
  const n=Math.floor((b.s1-b.s0-3)/bay),x=midpoint-n*bay/2;
  const t=axes(b.A,a),width=b.w+1.86;
  for(const s of b.id==='p-main-pend'?[-1]:both){
    const pts=row(t(x,width*s),t(x+n*bay,width*s),n);
    for(const [i,q] of pts.entries()){
      const foot=t(x+i*bay,(b.w-.76)*s);
      k.bar(foot,q,2.41,-1.07,1.07,H.pale);
      rod(k,foot,q,-4.69,-.68,1.04,H.stone,1.54);
      k.box(q,2.34,2.4,-1.47,1.47,H.stone,a);
      k.box(q,2.4,2.47,-.41,.41,H.brass,a);
    }
    arcade(k,pts,15.11,1.9,2.04);
    for(let i=0;i<n;i++){
      rail(k,pts[i],pts[i+1],15.11,1.27);
      if(i%2===0){
        const mid=lerp(pts[i],pts[i+1],.5);
        pendant(k,mid,14.38,5.91,1.04,a);
      }
    }
    for(const p of [pts[0],pts[n]])pinnacle(k,p,15.11,1.69,a);
  }
}
function overpass(k,b) {
  const a=angle(b.A,b.C);
  const left=at(b.A,a,b.s0+.3),right=at(b.A,a,b.s1-.3);
  track(k,left,right,3,4.65);
  if(b.id==='p-main-pend'||b.id==='p-pend-globe')passage(k,b,a);
  if(b.id==='p-globe-terr'){
    for(const s of both){
      const [p,q]=[left,right].map(v=>at(v,a,0,(b.w-.21)*s));
      rail(k,p,q,0,1.32);
    }
  }
}

function three(k) {
  const road='p-three-main', {p,a,t}=threshold(k,road,12);
  const posts=both.map(s=>t(12.8*s));
  opening(k,road,...posts);
  for(const q of posts)regulator(k,q,a,.92,{works:true});
  for(const s of both)obelisk(k,[-209,14*s],6.6,1.83);
  girder(k,p,a,10.78,23.17,1.75,2.2,12);
  clock(k,t(0,1.42),11.61,2.87,a);
  for(const d of both) {
    const anchor=t(d*11,0);
    const q=t(d*8.7,0);
    rod(k,anchor,q,9.02,10.83,.58,H.brass,1.1);
  }
  streetDial(k,[-202,0],6.31,a-east,true);
  track(k,t(0,3),t(0,-12),1,3.12);
}

function rowHall(k) {
  fronts(k,-134,-21.5,-1,8);
  // The pair missing on the eastern end opens on the winding stair.
  fronts(k,-134,13.5,1,6);
  bridgeClock(k,[-106,-4],35,.94);
  track(k,[-139,-4],[-73,-4],5,5.7);
  for(const x of [-123,-90]){
    for(const z of [-13,5])planet(k,[x,z],2.64);
  }
  // Show the stub of the broken bay above the south stair.
  const end=[-90,13.5];
  for(const [y,h] of [[3.84,2.74],[8.84,2.12],[13.27,2.15]]){
    arc(k,at(end,0,3.07),0,y,3.5,h,.68,3.11,H.pale,-90,-51,6);
    arc(k,at(end,0,3.07),0,y,3.61,h+.13,.14,3.34,H.brass,-90,-61,4);
  }
  for(const y of [7.01,11.77,16.39])
    k.box(at(end,0,.72),1.61,4.86,y,.46,H.stone);
  for(const [x,z,l] of [[-88.6,11.4,1.6],[-87.1,10.55,.74],[-88.43,14.36,.86]]){
    k.box([x,z],l,l*.86,0,l*.32,H.pale,rad(15));
    if(l>1.2)solid(k,[x,z],l,l*.86,rad(15));
  }
}

function archway(k) {
  fronts(k,-20,-26.7,-1,8);
  fronts(k,-20,6.7,1,2);
  fronts(k,12,6.7,1,4);
  bridgeClock(k,[-16,-10],33.4,-2.84);
  bridgeClock(k,[24,-10],33.4,.51);
  track(k,[-25,-10],[41,-10],5,5.87);
}

function causeway(k) {
  // The four returns cantilever slightly over the chamfered plaza.
  for(const s of both)for(const v of both)pad(k,[124+s*16,-14+v*25],8.6,5.34);
  fronts(k,108,-39,-1,5);
  fronts(k,108,11,1,1);
  fronts(k,132,11,1,2);
  for(const s of both){
    for(const u of both){
      const p=[124+23*s,-14+14*u];
      seal(k,p,4.34,21);
      k.bar([p[0],p[1]-u*3.99],[p[0],-14],.2,.029,.009,H.brass);
    }
  }
  hours(k,[124,-14],14.84,2);
  seal(k,[124,-14],7.37,24);
  const c=[124,-14];
  for(const r of [8.42,10.73,11.51])k.ring(c,r,.19,.026,.005,H.bronze,0,360,64);
  for(let j=0;j<12;j++){
    const deg=j*30;
    k.slab([polar(c,8.61,deg-7),polar(c,10.54,deg),polar(c,8.61,deg+7)],.025,.005,H.brass);
    k.bar(polar(c,13.46,deg+15),polar(c,17.53,deg+15),.21,.024,.004,H.brass);
  }
  for(const [i,j] of [[0,1],[2,3],[4,5],[6,7]]){
    const P=k.part.outline;
    const atEdge=f=>lerp(c,lerp(P[i],P[j],f),.959);
    rail(k,atEdge(.09),atEdge(.91),0,1.08);
    const m=atEdge(.5);
    solid(k,m,Math.hypot(P[j][0]-P[i][0],P[j][1]-P[i][1])*.81,.43,angle(P[i],P[j]));
  }
  outcrop(k,c,k.part.outline,-2.28,18);
  for(const s of both)k.bar([101,-14+s*.57],[147,-14+s*.57],.19,.029,.006,H.brass);
  bridgeClock(k,[136,-14],50,-2.66);
}

function terrace(k) {
  const p=[228,-14],t=axes(p,east),y=22.54,r=16.48;
  // The bronze yoke seats on the pier heads. Only the polar pins touch
  // the rotating globe, leaving its equatorial bands free to travel.
  const posts=both.map(s=>t((r+1.56)*s));
  opening(k,'p-globe-terr',...posts);
  for(const [i,s] of both.entries()){
    const q=posts[i];
    pad(k,q,5.18,6.85,east);
    pier(k,q,east,y,4.2,5.8);
    for(const v of both) {
      const face=t(s*(r+1.56),v*2.93);
      k.box(t(s*(r+1.56),v*2.46),3.76,.87,16.87,4.16,H.stone,east);
      clock(k,face,18.83,1.72,v>0?east:-east);
      const line=t(s*(r+1.56),v*3.14);
      k.box(line,.81,.74,5.07,11.84,H.bronze,east);
      rod(k,q,line,11.88,11.88,.61,H.bronze);
      wheel(k,line,11.88,2.39,east,24,H.brass);
    }
    course(k,q,east,y,5.42,6.42,.77);
    dome(k,q,y+.76,2.74,east);
    k.box(t(s*(r+.86)),2.56,2.41,y-1.08,1.72,H.brass,east);
    rod(k,p,p,y+s*(r-.52),y+s*(r+.42),.73,H.brass);
    rod(k,q,t(0,0),-5.63,-.57,1.46,H.base,3.27);
    k.box(q,3.91,4.71,-6.26,5.32,H.stone,east);
    for(const v of both) {
      const start=t(s*(r+1.29),v*2.27),end=t(s*12.54,v*8.77);
      rod(k,start,end,10.1,.66,1.11,H.stone,1.35);
      k.box(end,2.24,2.21,0,.77,H.pale,east);
      solid(k,end,2.3,2.28,east);
      solid(k,lerp(end,start,.139),2.61,1.49,angle(end,start));
    }
  }
  hoop(k,p,y,r+.48,.65,1.17,H.bronze,east,0,360,80);
  hoop(k,p,y,r+.63,.21,1.35,H.brass,east,0,360,80);
  for(let i=0;i<60;i++){
    const a=rad(6*i),x=(r+.47)*Math.sin(a),h=(r+.47)*Math.cos(a);
    const q=t(x);
    rod(k,q,t(x*1.027),y+h,y+h*1.027,i%5?.146:.48,H.gold,1.29);
  }
  motion(k,p,y,east,'turn',.129,()=>armillary(k,p,y,r,east,H.gold));
  outcrop(k,p,k.part.outline,-2.11,20);
  hangingBay(k,t(0,-20.67),-east,14.2,1.6);
  planet(k,p,8.06,.029,true);
}

function winder(k) {
  // A stopped regulator forms the portal. Keep the actual hidden door
  // clear of the face, even when the clock is open.
  const p=[-18,115.49];
  const span=10.4;
  arch(k,p,span,10.5,2.15,Math.PI,0,1.76);
  opening(k,'p-alley-vault',at(p,Math.PI,-span/2),at(p,Math.PI,span/2));
  k.box(p,9.42,2.2,9.74,4.2,H.slate);
  course(k,p,0,13.86,9.96,2.6);
  for(const s of both){
    const q=[-18+s*4.34,115.49];
    k.box(q,.88,2.76,9.35,4.52,H.marble);
    pinnacle(k,q,14.52,.96);
  }
  dome(k,p,14.51,1.52);
  clock(k,[-18,114.2],11.33,3.21,Math.PI);
  for(const s of both){
    const x=-18+12.41*s;
    regulator(k,[x,113.62],Math.PI,.82,{works:s>0});
    dropSpring(k,[x+7.7*s,109.1],1.03);
    planet(k,[x,105],2.05);
  }
  const run=row([-45,82],[-45,102],3);
  arcade(k,run,9.83,1.63);
  arcade(k,run,6.98,1.63,1.95,9.83);
  rail(k,run[0],run[3],16.81,1.19);
  const wing=[5.71,96];
  for(const s of both) {
    const q=at(wing,east,s*10.77);
    pier(k,q,east,8.94,2.26,2.27);
    pinnacle(k,q,8.94,1.16,east);
    const mid=at(wing,east,s*4.77);
    arc(k,mid,east,5.42,6,.65*6,.81,1.86,H.pale,s<0?-90:22,s<0?-24:90);
  }
  planet(k,[-18,96],8.11,.029,true);
}

function dropSpring(k,p,s,a=0) {
  // A coil of rectangular spring strip wound around a square tang.
  k.box(p,3.36*s,3.32*s,0,.53*s,H.stone,a);
  k.box(p,2.84*s,2.83*s,.52*s,.23*s,H.iron,a);
  k.box(p,.38*s,.37*s,.74*s,1.11*s,H.bronze,a);
  const strip=i=>at(p,a+i*.393,(.18+i*.03)*s);
  for(let i=0;i<38;i++) k.bar(strip(i),strip(i+1),.105*s,.74*s,.88*s,H.brass);
  solid(k,p,3.37*s,3.33*s,a);
}

function vault(k) {
  for(const s of both){
    dropSpring(k,[-18+s*6.74,162],1.42);
    dropSpring(k,[-18+s*4.91,170.72],1,s*Math.atan2(4.91,8.72));
  }
  for(const s of both) arcade(k,[-36,0,36].map(a=>at([-18,162],rad(a),s*11.83)),8.92,1.5);
  const p=[-18,172.55];
  pier(k,p,Math.PI,4.72,3.44,2.63);
  const q=[-18,171.53];
  wheel(k,q,5.46,2.86,Math.PI,20);
  // The vaulted return follows the exposed spring, with a broken
  // section directly over the hinged door so the coils catch light.
  const o=[-18,162];
  hoop(k,o,6.11,12.44,.84,1.92,H.pale,0,-78,78,27);
  hoop(k,o,6.11,11.78,.27,2.13,H.brass,0,-78,78,27);
  const tangent=[-18,172.94];
  for(const s of both) {
    const u=at(tangent,0,s*3.17);
    k.box(u,1.19,1.87,0,11.74,H.pale);
    solid(k,u,1.19,1.87);
    rod(k,u,p,9.74,4.25,.66,H.stone);
    pinnacle(k,u,11.74,.92);
  }
  course(k,tangent,0,11.51,7.94,2.31,.68);
  k.box(tangent,5.22,2.39,8.12,3.52,H.shade);
  clock(k,[-18,171.65],10.04,2.22,Math.PI);
  rod(k,[-18,173],q,5.46,5.46,.58,H.bronze);
  planet(k,[-18,162],3.24);
}

function overlook(k) {
  fronts(k,86,101,1,5);
  for(const s of both) {
    const q=[102+s*12,101];
    k.box(q,2,2,17,5.59,H.pale);
    course(k,q,0,22.41,2.36,2.42,.45);
  }
  girder(k,[102,101],0,22.83,24,1.67,1.25,12);
  for(const x of [98,106]){
    const q=[x,98];
    rod(k,[x,101],q,23.32,23.32,.51,H.brass);
    pendant(k,q,23.33,9.54,1.47);
  }
  const q=[121.86,76.81];
  regulator(k,q,east,1.14,{works:true});
  for(const x of [82.33,92.39])obelisk(k,[x,70.43],5.9,1.55);
  for(const x of [92,109])streetDial(k,[x,86],6.12,0,true);
  dropSpring(k,[115.7,95.89],.87);
}

function link(k,b) {
  const a=angle(b.A,b.C), t=axes(b.A,a);
  const start=b.s0+3,end=b.s1-3;
  const offset=b.w+.41;
  const sides=both.map(s=>row(t(start,offset*s),t(end,offset*s),6));
  for(const pts of sides) {
    arcade(k,pts,9.6,1.21,1.32,4);
    for(const q of pts){
      // Corbels carry the column foot out over the spandrel so the
      // gallery returns do not bite into the usable walking width.
      k.box(q,1.5,1.74,2.54,1.46,H.stone,a);
      solid(k,q,1.21,1.32,a);
    }
  }
  for(let j=0;j<=6;j+=2) {
    opening(k,b.id,sides[0][j],sides[1][j]);
    const u=start+(end-start)*j/6;
    k.box(t(u),.86,12.33,13,1.4,H.white,a);
    const point=t(u,4.26);
    weight(k,point,13,4.32,.68,a+Math.PI/2);
  }
}

export function streetBack(k) {
  // The backs of two projecting galleries visible beyond the missing
  // bay. Their colonnades continue at the same pitch as the street.
  for(const [x,z,count] of [[-166,-37,6],[-66,-49,8],[30,-52,7],[156,-54,6],[155,26,5]]){
    const mid=[x,z],w=count*8;
    viaduct(k,mid,0,count,w,8.2,0,17.7,2.09);
    const cap=[x-w*.5,z];
    dome(k,cap,17.7,2.44);
  }
}

export const streetRooms={
  'three-gate':three,'mainspring-row':rowHall,'missing-bay-alley':winder,
  'mainspring-vault':vault,'pendulum-archway':archway,'guild-overlook':overlook,
  'globe-causeway':causeway,'armillary-terrace':terrace,
};
export const streetRoads={
  'p-three-main':overpass,'p-main-pend':overpass,'p-pend-globe':overpass,
  'p-globe-terr':overpass,'p-alley-overlook':link,
};
