// High Water. The three spans of the fixed hand cross a train of gears.
// A weight hangs from the middle axle, two from the great dial overhead.
import {
  H,at,angle,rad,polar,box2,solid,arch,column,obelisk,clock,wheel,gear,
  rod,glass,weight,motion,
} from './kit.js';
import {
  both,axes,course,pier,archTop,arcade,row,dome,pinnacle,regulator,arc,
  girder,planet,hours,drop,threshold,opening,
} from './east-frame.js';

// A radius of the register marks the actual usable width of the hand.
// Keep the point flush with the deck. The bronze skirt can flare out
// on either side but the path through the two jewels stays 13.8 m wide.
function hand(k,b) {
  const a=angle(b.A,b.C), L=b.s1-b.s0, y=8, u=L*.5;
  const t=axes(at(b.A,a,b.s0),a);
  const line=(x,z,v,w,width,c)=>k.bar(t(x,z),t(v,w),width,y+.029,.011,c);
  const tip=L-.51;
  const spans=[.065,.323,.677,.935].map(v=>L*v);
  // Inset a strip of ivory flags between the rolled edges of the hand.
  const m=Math.ceil(L/3.6);
  for(let i=0;i<m;i++){
    k.box(t(L*(i+.5)/m),L/m-.052,11.54,7.973,.033,i%3?H.pale:H.marble,a);
  }
  for(const s of both) {
    const edge=(b.w+.34)*s;
    k.box(t(u,edge),L,.74,6.94,1.19,H.bronze,a);
    k.box(t(u,edge),L,.72,7.81,.29,H.brass,a);
    // Lattice parapets and bow-fronted bearing cheeks.
    k.box(t(u,edge),L,.34,8.91,.16,H.brass,a);
    k.box(t(u,edge),L,.26,8.23,.11,H.iron,a);
    const n=Math.round(L/2.86);
    for(let i=0;i<n;i++){
      const p=t(L*i/n,edge),q=t(L*(i+1)/n,edge);
      rod(k,p,q,8.28,8.98,.099,H.bronze);
      rod(k,p,q,8.98,8.28,.099,H.brass);
      if(!(i%3)) k.box(p,.45,.56,8,1.14,H.marble,a);
      // Only the end posts project onto the wider pivot landing.
      if(!i) solid(k,p,.45,.56,a);
    }
    const last=t(L,edge);
    k.box(last,.45,.56,8,1.14,H.marble,a);
    solid(k,last,.45,.56,a);
    for(const x of spans) {
      const q=t(x,s*5.87);
      k.box(q,3.9,4.32,-12,11.52,H.stone,a,'pier');
      k.box(q,4.15,4.53,-12.69,.74,H.base,a);
      course(k,q,a,-.59,4.53,4.91,1.03);
      k.box(q,3.17,3.64,.43,6.63,H.pale,a);
      k.box(t(x,7.43*s),1.52,1.02,7.86,1.45,H.marble,a);
      k.box(t(x,7.43*s),1.77,1.19,9.31,.22,H.brass,a);
    }
    for(let i=0;i<3;i++) {
      const start=spans[i], end=spans[i+1], r=(end-start)*.5, q=t(start+r,5.91*s);
      arc(k,q,a,-.42,r,7.26,1.49,3.37,H.pale,-90,90,24);
      arc(k,q,a,-.42,r-1.25,6.01,.33,3.62,H.brass,-90,90,24);
      for(const j of both)for(let n=1;n<=5;n++){
        const h=.46+n/5*(r-1.77),pt=t(start+r+j*h,6.97*s);
        const foot=-.42+7.26*Math.sqrt(1-(h/r)**2);
        rod(k,pt,pt,foot-.26,7.25,.43,H.bronze,.55);
      }
    }
    const p=t(u,7.1*s);
    k.drum(p,3.1,6.63,1.18,H.bronze,14,3.78);
    k.drum(p,3.78,7.81,.18,H.brass,14);
    const axis=t(u,7.81*s);
    rod(k,t(u),axis,5.74,5.74,.46,H.iron);
    wheel(k,axis,5.74,1.61,a,14);
    line(.6,s*6.11,tip-11,s*6.11,.31,H.brass);
    line(tip-11,s*6.11,tip,0,.31,H.brass);
    line(u+5,s*.94,tip-14,s*.72,.32,H.dark);
  }
  // The pointer climbs over the recessed counterweight and divides to
  // leave an open diamond before it meets the point.
  for(const v of [-1,1]){
    const strip=[[u-15,0],[u-6,v*1.1],[u,v*2.58],[u+6,v*1.1],[tip-16,v*1.11],[tip-12,v*2.43],[tip,0]];
    for(let i=1;i<strip.length;i++)line(...strip[i-1],...strip[i],.61,H.gold);
  }
  for(const [x,r] of [[u-23,4.56],[u,5.72]]) {
    const p=t(x);
    for(const [f,w,c] of [[1,.46,H.brass],[.84,.19,H.bronze],[.51,.34,H.iron]])k.ring(p,r*f,w,8.029,.01,c,0,360,30);
    k.drum(p,r*.35,8.03,.015,H.gold,20);
  }
  k.box(t(u),3.4,14.79,5.48,1.73,H.bronze,a);
  motion(k,t(u),5.74,a,'swing',.84,()=>weight(k,t(u),5.74,12.6,3.32,a),.91,.35);
}

function train(k,p,y,r,teeth,speed,phase=0) {
  // The bearing is deliberately visible through the open spokes.
  const shaft=r*.097, anchor=[k.part.x,k.part.z];
  k.box(anchor,3.29,3.29,-21.4,21.4,H.base);
  k.bar(p,anchor,2.57,-21.3,1.88,H.iron);
  rod(k,p,anchor,-20.13,-8.15,1.51,H.bronze);
  k.drum(p,shaft,-29,29+y,H.iron,12);
  k.drum(p,shaft*1.55,y-.39*r,.61*r,H.bronze,12);
  motion(k,p,y,0,'turn',speed,()=>gear(k,p,y,r,teeth,H.brass),phase);
}

// All wheels in a train share a tooth pitch. Locate the follower on
// the line of centres and time a gap to meet each passing tooth.
function trainSet(k,p,y,r,teeth,speed,followers) {
  // The kit uses broad rectangular teeth. Their flat tips need room
  // to turn through the gap, with 0.6 pitch units beyond each pitch circle.
  const pitch=r/(teeth+.6);
  train(k,p,y,r,teeth,speed);
  for(const [towards,n] of followers) {
    const a=angle(p,towards), t=a+Math.PI/2;
    const q=at(p,a,pitch*(teeth+n));
    const phase=((Math.PI-teeth*t-n*(t+Math.PI))/n)%(2*Math.PI/n);
    train(k,q,y,pitch*(n+.6),n,-speed*teeth/n,phase);
  }
}

function pinion(k) {
  planet(k,[176,136],9.33,.029,true);
  arcade(k,row([174,119.6],[186,119.6],2),12.93,1.62);
  const road='p-pin-gear', {p,a,t}=threshold(k,road,4.6), span=15.51;
  arch(k,p,span,15.1,2.32,a,0,1.92);
  opening(k,road,t(-span/2),t(span/2));
  const pin=t(0,1.56);
  rod(k,p,pin,14.84,14.84,.72,H.iron);
  wheel(k,pin,14.84,3.29,a,24);
  for(const s of both)obelisk(k,[176+s*5.6,152.72],6.61,1.65);
  // Both gears turn in the opening east of the cliff stair.
  trainSet(k,[182,94],-7.1,19.7,34,.118,[[[163,72],18]]);
}

function gallery(k) {
  const p=[64,128];
  planet(k,p,10.86,.029,true);
  for(const s of both) {
    regulator(k,[64+s*13.23,146.27],Math.PI,.73,{works:true});
    const g=[64+s*5.68,147.8];
    pier(k,g,0,9.41,2.35,2.76);
    pinnacle(k,g,9.39,.85);
  }
  opening(k,'p-gear-oil',[64-5.68,147.8],[64+5.68,147.8]);
  const overhead=[64,147.8];
  archTop(k,overhead,0,11.36,11.56,2.32,4.38,2.36);
  course(k,overhead,0,11.56,14.2,2.95);
  clock(k,[64,146.34],10.13,2.16,Math.PI);
  arcade(k,row([45,108.31],[69.42,108.31],3),13.56,1.76);
  const road='p-pin-gear', gate=threshold(k,road,4.2,true);
  const posts=both.map(s=>gate.t(s*7.2));
  opening(k,road,...posts);
  arc(k,gate.p,gate.a,6.24,7.55,6.29,.61,1.14,H.brass);
  for(const q of posts)pier(k,q,gate.a,6.24,1.55,1.73);
  // Keep the rims west of the bridge piers, inside the open gear well.
  trainSet(k,[53,67],-5.2,23.1,40,.082,[[[14,66],31],[[37,34.4],27]]);
}

function oilPan(k) {
  for(const s of both) {
    const p=[64+s*8.44,193.44];
    k.drum(p,2.09,0,.61,H.stone,12);
    k.drum(p,1.78,.58,1.41,H.bronze,12,2.4);
    k.drum(p,2.06,1.97,.18,H.ink,12);
    solid(k,p,4.84,4.84);
    k.drum(p,.21,2.01,7.13,H.brass,8);
  }
  const high=[64,193.44];
  girder(k,high,0,8.53,17.81,1.27,.74,10);
  for(const x of [59.7,68.3]){
    const q=[x,193.44];
    wheel(k,q,8.12,1.81,0,16,H.bronze);
    drop(k,q,8.12,2.28,.77);
  }
  planet(k,[64,190.6],4.34);
  arcade(k,row([56,201.67],[72,201.67],2),10.6,1.63);
}

function cliffWalk(k) {
  // Follow the east cliff edge from [126,-16] to [130,6].
  arcade(k,row([122,-12],[125,4.5],3),14,1.74);
  regulator(k,[102,-12.25],0,1.03,{works:true});
  for(const v of [90,180,270])planet(k,polar([102,4],10.7,v),3.02);
  for(const s of both)obelisk(k,[102+s*7,20],7.27,1.7);
  train(k,[58.5,6.5],-3.2,17,27,.12);
}

function pivot(k) {
  const p=[-46,56];
  hours(k,p,9.59,1.36);
  // The round hand bearing is flush with the deck.
  for(let i=0;i<24;i++) {
    const a=rad(i*15);
    k.box(at(p,a,14.25),1.68,1.53,.029,.013,H.bronze,a);
  }
  const road='p-pivot-dial', {a,t}=threshold(k,road,6.25);
  const posts=both.map(s=>t(10.14*s));
  opening(k,road,...posts);
  for(const post of posts) {
    pier(k,post,a,7.21,2.82);
    glass(k,post,7.21,4.97,1.17,.5,a);
  }
  arcade(k,row([-58,72.86],[-34,72.86],3),10.26,1.84);
  // A horizontal pinion just beyond the leading edge of the dial.
  const left=[-29,17];
  train(k,left,-9.5,15.04,34,.112);
}

function chapel(k) {
  const p=[-86,-106],f=axes(p,0);
  k.box(p,18.73,7.43,0,.67,H.stone,0,'chapel');
  solid(k,p,18.73,7.43);
  k.box(f(0,-1.18),16.92,4.76,.65,10.42,H.pale);
  k.box(f(0,1.19),6.64,.54,.66,8.56,H.shade);
  for(const s of both) {
    const q=f(5.16*s,1.09);
    pier(k,q,0,10.7,3.1,4.56);
    column(k,f(3.92*s,2.8),7.61,.65);
    pinnacle(k,q,10.66,1.19);
    wheel(k,f(9.07*s,-.55),7.42,4.77,0,26,H.copper);
  }
  archTop(k,f(0,2.07),0,8.61,9.1,1.83,3.65,2.15);
  course(k,p,0,10.31,14.05,7.33,.88);
  k.section(f(0,.26),0,[[-6,11.17],[6,11.17],[0,14.3]],5.33,H.marble);
  k.record(f(0,.26),10,5.33,11.17,2.58,0,H.marble,'gable');
  clock(k,f(0,3.58),10.63,3.08,0);
  for(const s of both)rod(k,f(s*6,3.04),f(0,3.04),11.32,14.43,.42,H.brass);
}

function doubleWeight(k) {
  const p=[-86,-78],t=axes(p,0),top=26.26;
  for(const s of both) {
    const q=t(s*28.1);
    pier(k,q,0,top,5.16,5.37);
    dome(k,q,top+1.96,2.73);
    for(const h of [8.2,17.63])course(k,q,0,h,5.15,5.31,.68);
    clock(k,t(s*28.1,2.69),19.81,2.21);
    rod(k,q,t(s*28.1,2.71),12.73,12.73,.58,H.iron);
    wheel(k,t(s*28.1,2.71),12.73,3.29,0,23,H.copper);
  }
  girder(k,p,0,top-.11,60.63,2.18,2.24,26);
  arc(k,p,0,8.47,27.8,18.88,1.32,2.25,H.bronze,-90,90,36);
  arc(k,p,0,8.47,26.56,17.63,.31,2.4,H.brass,-90,90,36);
  for(let i=-7;i<=7;i++) {
    const x=i*3.3,q=t(x),y=8.47+18.88*Math.sqrt(1-(x/27.8)**2);
    if(y<top)rod(k,q,q,y-.6,top+.14,.48,H.brass,1.66);
  }
  const axle=t(0,1.6);
  rod(k,p,t(0,3.52),top-.4,top-.4,1.61,H.iron);
  motion(k,axle,top-.4,0,'spin',.13,()=>wheel(k,axle,top-.4,5.83,0,32));
  // One wheel, two clevises. Offset their planes so even the closest
  // pass of the two weights leaves an air gap.
  for(const [z,l,phase,r] of [[-2.87,15.72,-2.4,2.65],[3.51,18.67,.32,3.12]]) {
    const q=t(0,z);
    rod(k,p,q,top-.4,top-.4,1.38,H.brass);
    motion(k,q,top-.4,0,'swing',.804,()=>{
      weight(k,q,top-.4,l,r);
      for(const s of both)rod(k,t(s*.47,z),t(s*.47,z),top-1,top-l+.69,.19,H.brass);
      for(const h of [1.17,l*.52,l-3.12])k.box(q,1.33,.68,top-h,.45,H.bronze);
    },phase,.488);
  }
}

function wheelCourt(k) {
  chapel(k);
  doubleWeight(k);
  hours(k,[-86,-78],15.43,2.16);
  planet(k,[-86,-78],8.91);
  for(const s of both)for(const d of both){
    const q=[-86+s*16.63,-78+d*15.91];
    planet(k,q,4.39);
  }
  for(const x of [-106.8,-65.2]){
    const p=[x,-56.3];
    k.drum(p,1.89,0,.76,H.pale,10,1.55);
    glass(k,p,.74,4.78,1.27,.59);
    solid(k,p,3.88,3.88);
  }
}

function cloister(k) {
  arcade(k,row([3,-118.47],[41,-118.47],5),12.26,2.03,2.4);
  arcade(k,row([3,-91.52],[26.65,-91.52],3),11.85,1.93,2.4);
  regulator(k,[41.73,-105.26],Math.PI/2,.99,{swing:true});
  for(const x of [8,21.88])planet(k,[x,-104],5.91);
}

function hubGate(k) {
  const centre=[-168,-152], exit=k.c.lay.items.get('ex-h6'), p=[exit.x,exit.y];
  const a=angle(centre,p)+Math.PI/2,span=14;
  arch(k,p,span,15.97,2.2,a,0,1.99);
  k.fit?.openings.push({what:k.part.id,a:centre,b:p,left:at(p,a,-span/2),right:at(p,a,span/2)});
  const q=[-157,-163];
  regulator(k,q,angle(q,centre)-Math.PI/2,.93,{works:true});
  planet(k,centre,6.32,.029,true);
}

function crag(k,p,w,d,h,a) {
  // The seams between the rock columns follow their own long axes.
  const ring=(scale,x,z)=>Array.from({length:8},(_,i)=>{
    const u=i*Math.PI/4;
    return at(at(p,a,x,z),a,w*.5*scale*Math.cos(u),d*.5*scale*Math.sin(u));
  });
  const foot=ring(.61,-w*.09,0),ledge=ring(1,0,0),cap=ring(.68,w*.14,-1);
  k.slab(foot,-25,31,H.base,ledge);
  k.slab(ledge,6,h-7.6,H.stone,cap);
  k.slab(cap,h-1.6,1.6,H.pale,ring(.54,w*.14,-1));
}
export function handBack(k) {
  for(const [x,z,w,d,h] of [
    [-104,-145,27,29,35],[-90,-134,24,26,42],[-78,-132,18,25,47],
    [-63,-132,21,29,39],[-52,-125,19,24,26],[-34,-134,24,28,33],
    [6,-148,29,32,27],[24,-151,17,33,30],[51,-146,29,28,41],
    [142,-36,24,22,35],[135,-54,17,21,21],[148,-19,22,26,27],
  ])crag(k,[x,z],w,d,h,rad(x*3));
  const foot=[-72,-120.28];
  k.box(foot,78,8.43,-18,22,H.base);
  k.fit?.decks.push({P:box2(foot,78,8.43),y:4});
  course(k,foot,0,3.99,79,8.62,1);
  arcade(k,row([-110,-118],[-34,-118],8),18.36,2.08,4.07,4.92);
  // One shaft under each arch. Keep the wheel planes parallel to the
  // bridge and their bearing pins normal to its actual centreline.
  const b=k.c.lay.road('p-pivot-dial'), a=angle(b.A,b.C);
  for(const f of [.25,.5,.75]) {
    const t=b.s0+(b.s1-b.s0)*f,p=at(b.A,a,t,11),q=at(b.A,a,t,5.87);
    k.box(p,2.1,2.1,-39,18,H.iron,a);
    rod(k,p,q,-21,-21,1.6,H.bronze);
    rod(k,q,q,-21,6.91,1.77,H.iron);
    wheel(k,p,-21,9.38,a,27);
  }
}

export const handRooms={
  'pinion-landing':pinion,'gear-gallery':gallery,'oil-pan-vault':oilPan,
  'chapel-cliff-walk':cliffWalk,'hand-pivot':pivot,'swing-wheel-court':wheelCourt,
  'chapel-cloister':cloister,'hub-gate-exit':hubGate,
};
export const handRoads={'p-pivot-dial':hand};
