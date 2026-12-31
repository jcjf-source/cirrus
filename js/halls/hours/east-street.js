// Clock Street. The bright pin at the end of the avenue lies almost
// exactly on the line that joins the four causeways, 430 m from Three.
import {
  H,at,rad,angle,lerp,solid,clock,arch,obelisk,armillary,hoop,wheel,
  weight,motion,rod,
} from './kit.js';
import {
  both,axes,course,pier,archTop,arcade,row,viaduct,dome,pinnacle,regulator,arc,
  girder,planet,hours,pad,threshold,opening,
} from './east-frame.js';

const east=rad(90);

// Clockmakers' fronts on 8 m centres. The taller clock projects over
// the walk. A pendulum can be seen through its open lower arch.
function settingDial(k,p,a,y,r) {
  for(const [v,c,d] of [[1,H.brass,.25],[.85,H.pale,.3]]) {
    const face=Array.from({length:16},(_,i)=>[Math.sin(i*Math.PI/8)*r*v,y+Math.cos(i*Math.PI/8)*r*v]);
    k.section(p,a,face,d,c);
  }
  k.record(p,2*r,.30,y-r,2*r,a,H.brass,"dial");
  const f=axes(p,a),h=f(0,.19);
  for(const s of both) {
    k.box(f(0,.17),.092*r,.05,y+(.72*s-.085)*r,.17*r,H.iron,a);
    k.box(f(.72*s*r,.17),.17*r,.05,y-.046*r,.092*r,H.iron,a);
  }
  rod(k,f(-.49*r,.19),h,y+.45*r,y,.14,H.iron);
  rod(k,f(.46*r,.19),h,y+.22*r,y,.16,H.bronze);
}
function frontage(k,p,a,kind) {
  const atP=axes(p,a);
  const box=(x,z,w,d,y,h,c)=>k.box(atP(x,z),w,d,y,h,c,a);
  for(const s of both) {
    const post=atP(3.34*s);
    k.box(post,1.32,4.86,0,.62,H.stone,a,'pier');
    solid(k,post,1.32,4.86,a);
    k.box(post,1.07,4.55,.61,3.39,H.pale,a);
    box(3.34*s,2.29,.75,.24,.64,3.32,H.marble);
    box(3.34*s,0,1.25,4.89,3.72,.34,H.brass);
  }
  archTop(k,p,a,6.68,7.04,4.53,2.48,1.63);
  course(k,p,a,7.01,8,4.91,.46);
  box(0,-.23,7.92,4.06,7.45,5.58,H.pale);
  for(const s of both){
    box(3.56*s,.11,.76,4.16,7.4,5.48,H.white);
    box(2.61*s,1.89,.78,.22,8.25,2.27,H.slate);
    k.section(atP(2.61*s,1.89),a,[[-.39,10.5],[.39,10.5],[0,11.17]],.22,H.slate);
    pinnacle(k,atP(3.56*s,1.73),13.44,.54,a);
  }
  course(k,p,a,12.94,7.99,4.92,.52);
  if(kind===2) {
    // The open side of a dismantled bay exposes its pinion and shaft.
    box(0,1.94,3.75,.38,7.48,5.39,H.shade);
    wheel(k,atP(0,2.17),10.64,1.92,a,17);
    wheel(k,atP(1.08,2.2),8.52,.86,a,10,H.copper);
  }else{
    box(0,2.07,3.62,.82,8.13,4.68,H.bronze);
    box(0,2.49,3.27,.17,8.37,4.15,H.slate);
    for(const s of both) box(s*1.66,2.5,.13,.29,8.12,4.76,H.brass);
    if(kind===1)clock(k,atP(0,2.59),10.57,1.63,a);
    else settingDial(k,atP(0,2.59),a,10.57,1.63);
    if(kind===1){
      weight(k,atP(0,.58),6.17,4.18,.93,a);
      solid(k,atP(0,.58),2.02,1.94,a);
    }
  }
  box(0,1.02,3.21,2.91,13.42,1.93,H.white);
  if(kind===1) settingDial(k,atP(0,2.51),a,14.46,.98);
  else box(0,2.52,.76,.16,13.77,1.21,H.shade);
  box(0,1.02,3.44,3,15.3,.18,H.brass);
  k.drum(atP(0,1),1.9,15.48,1.14,H.blue,4,.86,rad(45)+a);
  box(0,1,1.36,1.33,16.62,.38,H.brass);
}

function fronts(k,x,z,s,n) {
  for(let i=0;i<n;i++)frontage(k,[x+i*8,z],s<0?0:Math.PI,[0,1,0,2][i%4]);
  // An exposed drive on each west return identifies the interrupted runs.
  const p=[x-4,z];
  k.box(p,3.27,.31,7.52,5.41,H.slate,east);
  wheel(k,[x-4.31,z],10.4,1.75,east,18);
  for(const v of both)k.box([x-4.11,z+1.98*v],.47,.37,7.45,5.56,H.marble,east);
}

// The brass trusses span the entire street. Keeping the actual swinging
// weights high leaves an uninterrupted line from Three to the globe.
function bridgeClock(k,p,w,phase) {
  const t=axes(p,east), y=13.67;
  girder(k,p,east,y,w,1.84,1.23,Math.round(w/2.25));
  for(const s of both){
    const q=t(s*(w*.5-5.8));
    const range=s>0?[0,90]:[-90,0];
    arc(k,q,east,y-5.25,6.02,5.71,.56,1.12,H.bronze,...range,10);
    arc(k,q,east,y-5.25,5.58,5.25,.19,.93,H.brass,...range,10);
  }
  const q=t(0,1.01);
  rod(k,p,q,y+.12,y+.12,.51,H.bronze);
  wheel(k,t(0,.7),y+.12,1.89,east,20,H.bronze);
  motion(k,q,y+.12,east,'swing',1.36,()=>weight(k,q,y+.12,5,1.04,east),phase,.47);
}

function track(k,p,q,n,r) {
  const a=angle(p,q);
  for(const s of both)k.bar(at(p,a,0,s*(r+.58)),at(q,a,0,s*(r+.58)),.14,.029,.009,H.brass);
  for(let i=0;i<n;i++)planet(k,lerp(p,q,(i+.5)/n),r);
}
function overpass(k,b) {
  const a=angle(b.A,b.C);
  const left=at(b.A,a,b.s0+.3),right=at(b.A,a,b.s1-.3);
  track(k,left,right,3,4.65);
}

function three(k) {
  const road='p-three-main', {p,a,t}=threshold(k,road,12);
  const posts=both.map(s=>t(12.8*s));
  opening(k,road,...posts);
  for(const q of posts)regulator(k,q,a,.92,{works:true});
  for(const s of both)obelisk(k,[-209,14*s],6.6,1.83);
  girder(k,p,a,10.78,23.17,1.75,2.2,12);
  clock(k,t(0,1.42),11.61,2.87,a);
  planet(k,[-202,0],6.31,.029,true);
  track(k,t(0,3),t(0,-12),1,3.12);
}

function rowHall(k) {
  fronts(k,-134,-21.5,-1,8);
  // The pair missing on the eastern end opens on the winding stair.
  fronts(k,-134,13.5,1,6);
  bridgeClock(k,[-106,-4],35,.94);
  track(k,[-139,-3.73],[-73,-4.38],5,5.7);
  for(const x of [-123,-90]){
    for(const z of [-13,5])planet(k,[x,z],2.64);
  }
  for(const [x,z,l] of [[-88.6,11.4,1.6],[-87.1,10.55,.74],[-88.43,14.36,.86]]){
    k.box([x,z],l,l*.86,0,l*.32,H.pale,rad(15));
    if(l>1.2)solid(k,[x,z],l,l*.86,rad(15));
  }
}

function archway(k) {
  fronts(k,-20,-26.7,-1,8);
  fronts(k,-20,6.7,1,2);
  fronts(k,12,6.7,1,4);
  bridgeClock(k,[-16,-10],33.4,-.78);
  bridgeClock(k,[26,-10],33.4,1.96);
  track(k,[-25,-9.58],[41,-10.29],5,5.87);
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
      planet(k,p,3.93);
      k.bar([p[0],p[1]-u*3.99],[p[0],-14],.2,.029,.009,H.brass);
    }
  }
  hours(k,[124,-14],14.84,2);
  planet(k,[124,-14],9.91);
  for(const s of both)k.bar([101,-14+s*.57],[147,-14+s*.57],.19,.029,.006,H.brass);
  bridgeClock(k,[140,-14],50,-1.25);
}

function terrace(k) {
  const p=[226,-14],t=axes(p,east), y=19.8;
  // The bronze yoke seats on the pier heads. Only the polar pins touch
  // the rotating globe, leaving its equatorial bands free to travel.
  const posts=both.map(s=>t(14.5*s));
  opening(k,'p-globe-terr',...posts);
  for(const [i,s] of both.entries()){
    const q=posts[i];
    pad(k,q,4.92,6.6,east);
    pier(k,q,east,y,4.2,5.8);
    dome(k,q,y,2.2,east);
    k.box(t(s*13.94),2.08,2.4,y-1.08,1.22,H.brass,east);
    rod(k,p,p,y+s*12.56,y+s*12.98,.61,H.brass);
    for(const v of both) {
      const start=t(s*14,v*2.27),end=t(s*10.8,v*8.56);
      rod(k,start,end,10.1,.66,1.11,H.stone,1.35);
      k.box(end,2.24,2.21,0,.77,H.pale,east);
      solid(k,end,2.3,2.28,east);
      const r=t(s*11.56,v*7.23);
      solid(k,r,1.55,3.05,east+(s*v)*rad(25));
    }
  }
  hoop(k,p,y,13.16,.55,1.06,H.bronze,east,0,360,64);
  motion(k,p,y,east,'turn',.129,()=>armillary(k,p,y,12.74,east,H.gold));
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
  arcade(k,row([-45,82],[-45,102],3),9.83,1.63);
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
  planet(k,[-18,162],3.24);
}

function overlook(k) {
  arcade(k,row([81.89,100.61],[121.89,100.61],5),11.8,1.58);
  const q=[121.86,76.81];
  regulator(k,q,angle(q,[102,86])-Math.PI/2,1.14,{works:true});
  for(const x of [82.33,92.39])obelisk(k,[x,70.43],5.9,1.55);
  for(const x of [92,109])planet(k,[x,86],6.12);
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
