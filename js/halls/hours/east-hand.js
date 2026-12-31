// High Water. The three spans of the fixed hand cross a train of gears.
// A weight hangs from the middle axle, two from the great dial overhead.
import {
  H,at,angle,rad,polar,box2,solid,arch,obelisk,clock,wheel,gear,
  rod,glass,motion,hoop,armillary,
} from './kit.js';
import {
  both,axes,course,pier,archTop,arcade,row,dome,pinnacle,regulator,arc,
  girder,planet,hours,threshold,opening,
} from './east-frame.js';
import { chapel,crag,hoist } from './east-chapel.js';
import { tideCase,tideGate,oiler,vault,sight,minutes } from './east-tide.js';
import { pointer,drive,driver,tideWeight } from './east-movement.js';
import { rail,seal } from './west-arcades.js';
import { outcrop,hangingBay,pendant } from './metalwork.js';

// A radius of the register marks the actual usable width of the hand.
// Keep the point flush with the deck. The bronze skirt can flare out
// on either side but the path through the two jewels stays 13.8 m wide.
function hand(k,b) {
  const a=angle(b.A,b.C),L=b.s1-b.s0,u=L*.5;
  const t=axes(at(b.A,a,b.s0),a);
  const spans=[.065,.323,.677,.935].map(v=>L*v);
  // Inset a strip of ivory flags between the rolled edges of the hand.
  const m=Math.ceil(L/3.6);
  for(let i=0;i<m;i++){
    k.box(t(L*(i+.5)/m),L/m-.052,11.54,7.973,.033,i%3?H.pale:H.marble,a);
  }
  for(const s of both) {
    const edge=(b.w+.41)*s;
    k.box(t(u,edge),L,1.33,7.41,.536,H.bronze,a);
    k.box(t(u,edge),L,.74,6.94,1.19,H.bronze,a);
    k.box(t(u,edge),L,.72,7.81,.29,H.brass,a);
    // Lattice parapets and bow-fronted bearing cheeks.
    for(const [l,h] of [[0,u-5.34],[u+5.34,L]]){
      const x=(l+h)/2,n=Math.round((h-l)/2.86);
      k.box(t(x,edge),h-l,.34,8.91,.16,H.brass,a);
      k.box(t(x,edge),h-l,.26,8.23,.11,H.iron,a);
      for(let i=0;i<n;i++) {
        const p=t(l+(h-l)*i/n,edge),q=t(l+(h-l)*(i+1)/n,edge);
        const centre=t(l+(h-l)*(i+.5)/n,edge);
        for(const end of [p,q]){
          rod(k,end,centre,8.623,8.978,.079,H.bronze);
          rod(k,end,centre,8.623,8.306,.079,H.brass);
        }
        k.section(centre,a,[[-.441,8.63],[0,8.303],[.441,8.63],[0,8.958]],.166,H.brass);
        k.section(centre,a,[[-.311,8.63],[0,8.413],[.311,8.63],[0,8.847]],.219,H.bronze);
        if(!(i%3))k.box(p,.45,.56,8,1.14,H.marble,a);
        else k.box(p,.098,.139,8.297,.704,H.bronze,a);
      }
    }
    solid(k,t(0,edge),.45,.56,a);
    const last=t(L,edge);
    k.box(last,.45,.56,8,1.14,H.marble,a);
    solid(k,last,.45,.56,a);
    for(const x of spans) {
      const q=t(x,s*5.87);
      k.box(q,3.9,4.32,-12,11.52,H.stone,a,'pier');
      k.box(q,4.15,4.53,-12.69,.74,H.base,a);
      course(k,q,a,-.59,4.53,4.91,1.03);
      k.box(q,3.17,3.64,.43,6.63,H.pale,a);
      k.box(t(x,7.54*s),1.52,1.02,7.86,1.45,H.marble,a);
      k.box(t(x,7.54*s),1.77,1.19,9.31,.22,H.brass,a);
      k.box(t(x,7.54*s),1.67,1.085,9.51,.139,H.white,a);
      k.box(t(x,7.54*s),1.164,1.17,8.267,.789,H.stone,a);
      k.box(t(x,7.54*s),.99,1.189,8.352,.621,H.marble,a);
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
    // Open brass circles follow the curve of each spandrel.
    for(let i=0;i<3;i++){
      const l=spans[i],r=(spans[i+1]-l)/2;
      for(const d of both)for(const x of [.58,.81]) {
        const base=-.42+7.26*Math.sqrt(1-x*x);
        const size=(7.02-base)*.44;
        const q=t(l+r+d*x*r,7.56*s);
        hoop(k,q,7-size,size,.23,.48,H.bronze,a,0,360,16);
        rod(k,q,q,6.94,7.45,.28,H.brass);
      }
    }
  }
  pointer(k,t,a,L);
  drive(k,t,a,L);
  k.box(t(u),3.4,14.79,5.48,1.73,H.bronze,a);
  motion(k,t(u),5.74,a,'swing',.84,()=>tideWeight(k,t(u),a,5.74,12.6,3.32,true),.91,.35);
}

function train(k,p,y,r,teeth,speed,phase=0) {
  // The bearing is deliberately visible through the open spokes.
  const shaft=r*.097, anchor=[k.part.x,k.part.z];
  k.box(anchor,3.29,3.29,-21.4,21.4,H.base);
  k.bar(p,anchor,2.57,-21.3,1.88,H.iron);
  rod(k,p,anchor,-20.13,-8.15,1.51,H.bronze);
  k.drum(p,shaft,-29,29+y,H.iron,12);
  k.drum(p,shaft*1.55,y-.39*r,.61*r,H.bronze,12);
  motion(k,p,y,0,'turn',speed,()=>{
    gear(k,p,y,r,teeth,H.brass);
    driver(k,p,y,r,teeth);
  },phase);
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
  tideGate(k,p,a,span,15.1,2.32,1.92);
  opening(k,road,t(-span/2),t(span/2));
  const pin=t(0,1.56);
  rod(k,p,pin,14.84,14.84,.72,H.iron);
  wheel(k,pin,14.84,3.29,a,24);
  // Return the two feet into the mechanism above the landing.
  for(const s of both) {
    const q=t(s*span/2);
    course(k,q,a,5.68,2.62,2.93,.56);
    const axle=t(s*span/2,1.68);
    rod(k,q,axle,8.81,8.81,.44,H.iron);
    wheel(k,axle,8.81,2.34,a,19,H.bronze);
  }
  rail(k,[174,119.6],[186,119.6],12.93,1.17);
  pendant(k,[177,119.6],12.23,6.72,.89);
  seal(k,[176,136],4.74,24);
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
  const ledge=row([45,108.31],[69.42,108.31],3);
  arcade(k,ledge,13.56,1.76);
  rail(k,ledge[0],ledge[3],13.56,1.38);
  for(const q of [ledge[0],ledge[3]]){
    const axle=at(q,0,0,1.28);
    rod(k,q,axle,8.26,8.26,.68,H.iron);
    wheel(k,axle,8.26,2.58,0,18,H.brass);
    pinnacle(k,q,13.53,1.69);
  }
  // From this loggia the moving gear train is visible through the
  // arches. Two drums and a hanging globe share one cross shaft.
  const mid=[57.21,108.31];
  k.drum(mid,.84,13.53,1.62,H.bronze);
  armillary(k,mid,18.52,3.53);
  for(const x of [49.07,65.35]) pendant(k,[x,108.31],12.79,6.74,1.05);
  for(const s of both) {
    const end=[64+22.84*s,146.27];
    pier(k,end,0,7.18,2.46,3.08);
    const q=[64+13.23*s,146.27];
    k.bar(q,end,2.52,7.14,.64,H.pale);
    hoop(k,[64+18.035*s,146.27],2.62,4.96,.68,1.92,H.stone,0,-90,90,16);
  }
  const road='p-pin-gear', gate=threshold(k,road,4.2,true);
  const posts=both.map(s=>gate.t(s*7.2));
  opening(k,road,...posts);
  arc(k,gate.p,gate.a,6.24,7.55,6.29,.61,1.14,H.brass);
  for(const q of posts)pier(k,q,gate.a,6.24,1.55,1.73);
  // Keep the rims west of the bridge piers, inside the open gear well.
  trainSet(k,[53,67],-5.2,23.1,40,.082,[[[14,66],31],[[37,34.4],27]]);
}

function oilPan(k) {
  for(const s of both)oiler(k,[64+s*8.44,193.44],s);
  const high=[64,193.44];
  girder(k,high,0,8.53,17.81,1.27,.74,10);
  for(const x of [59.7,68.3]){
    const q=[x,193.44];
    wheel(k,q,8.12,1.81,0,16,H.bronze);
    const hook=[x,192.68];
    rod(k,q,hook,8.12,8.12,.37,H.iron);
    pendant(k,hook,8.12,3.68,.97);
  }
  planet(k,[64,190.6],4.34);
  minutes(k,[64,190.6],4.34);
  arcade(k,row([56,201.67],[72,201.67],2),10.6,1.63);
  // The high winding drum cradles both chains.
  const crown=[64,201.67];
  course(k,crown,0,10.58,9.64,2.48);
  clock(k,[64,200.41],8.64,3.41,Math.PI);
  for(const s of both){
    const axle=[64+s*8.18,201.67],end=[axle[0],193.44];
    rod(k,end,axle,9.42,10.72,.68,H.bronze);
    k.box(axle,2.05,2.19,10.57,.94,H.stone);
    pinnacle(k,axle,11.48,1.06);
  }
}

function cliffWalk(k) {
  // Follow the east cliff edge from [126,-16] to [130,6].
  const bank=row([122,-12],[125,4.5],3);
  arcade(k,bank,14,1.74);
  rail(k,bank[0],bank[3],14,1.28);
  const gallery=row([106.67,-12],[122,-12],2);
  arcade(k,gallery,14,1.72);
  rail(k,gallery[0],gallery[2],14,1.28);
  for(const q of [bank[0],bank[3],gallery[0]]){
    k.drum(q,1.25,14,.56,H.brass,12);
    dome(k,q,14.54,1.84);
  }
  k.drum([118,-6.8],2.7,0,.63,H.stone,16);
  k.drum([118,-6.8],2.39,.62,2.79,H.marble,16,1.19);
  k.drum([118,-6.8],1.72,3.41,.71,H.brass,16);
  solid(k,[118,-6.8],5.4,5.4);
  armillary(k,[118,-6.8],8.21,4.13);
  sight(k,[118,-6.8]);
  outcrop(k,[102,4],k.part.outline,-2.11,19.36);
  regulator(k,[102,-12.25],0,1.03,{works:true});
  for(const v of [90,180,270]){
    const q=polar([102,4],10.7,v);
    planet(k,q,3.02);
    minutes(k,q,3.02);
  }
  for(const s of both)obelisk(k,[102+s*7,20],7.27,1.7);
  train(k,[58.5,6.5],-3.2,17,27,.12);
}

function pivot(k) {
  const p=[-46,56];
  hours(k,p,9.59,1.36);
  seal(k,p,6.67,24);
  k.ring(p,15.43,.24,.028,.006,H.brass,0,360,60);
  k.ring(p,13.03,.44,.029,.006,H.bronze,0,360,60);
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

function doubleWeight(k) {
  const p=[-86,-78],t=axes(p,0),top=30.68;
  for(const s of both) {
    const q=t(s*28.1);
    pier(k,q,0,top,5.68,6.23);
    tideCase(k,q,s);
    for(const v of both){
      const sh=t(28.1*s+v*2.17,2.34);
      k.box(sh,.93,1.4,2.25,top-3.41,H.marble);
      k.box(sh,1.12,1.63,16.28,.51,H.brass);
      pinnacle(k,sh,top+1.87,1.06);
      k.box(sh,1.37,1.6,top-.81,2.69,H.stone);
    }
    k.box(q,5.12,5.48,top,1.97,H.pale);
    dome(k,q,top+1.96,2.73);
    for(const h of [6.1,16.41,23.29])course(k,q,0,h,5.15,5.31,.68);
    const post=t(s*28.1,3.29);
    rod(k,q,post,20.25,20.25,.86,H.bronze);
    clock(k,post,20.25,2.72);
    const shaft=t(s*28.1,3.78);
    k.box(t(s*28.1,2.71),3.48,.41,6.61,9.79,H.shade);
    rod(k,q,shaft,11.84,11.84,.76,H.iron);
    motion(k,shaft,11.84,0,'spin',s*.22,()=>wheel(k,shaft,11.84,3.86,0,24,H.bronze));
    // Each return of the arch has a sprocket on an outboard axle.
    const face=t(s*28.1,4.53);
    rod(k,q,face,26.91,26.91,.87,H.iron);
    wheel(k,face,26.91,3.78,0,24,H.brass);
    const cross=t(s*23.7,1.84);
    rod(k,q,cross,24.76,20.5,.78,H.bronze);
    wheel(k,cross,20.5,3.46,0,20,H.bronze);
  }
  girder(k,p,0,top-.11,60.63,2.18,2.24,26);
  arc(k,p,0,8.47,27.8,23.28,1.77,2.25,H.bronze,-90,90,48);
  arc(k,p,0,8.47,26.1,21.54,.37,2.43,H.brass,-90,90,48);
  arc(k,p,0,8.47,25.29,20.73,.46,2.07,H.bronze,-90,90,48);
  for(let i=-22;i<=22;i++){
    const a=rad(3.8*i),x=26.87*Math.sin(a),h=8.47+22.34*Math.cos(a);
    const q=t(x);
    rod(k,q,t(x,1.35),h,h,i%3?.19:.36,H.brass);
    if(i%2===0){
      const tip=t(25.17*Math.sin(a));
      rod(k,q,tip,h,8.47+20.55*Math.cos(a),.31,H.brass,1.54);
    }
  }
  for(let i=-7;i<=7;i++) {
    const x=i*3.3,q=t(x),y=8.47+23.28*Math.sqrt(1-(x/27.8)**2);
    if(y<top)rod(k,q,q,y-.6,top+.14,.48,H.brass,1.66);
  }
  const axle=t(0,1.93);
  rod(k,p,t(0,3.52),top-.4,top-.4,1.61,H.iron);
  motion(k,axle,top-.4,0,'spin',.13,()=>{
    wheel(k,axle,top-.4,6.62,0,36);
    hoop(k,axle,top-.4,4.63,.28,.54,H.bronze,0,0,360,44);
  });
  // One wheel, two clevises. Offset their planes so even the closest
  // pass of the two weights leaves an air gap.
  for(const [z,l,phase,r] of [[-3.54,18.69,-2.55,2.92],[4.07,21.84,.39,3.36]]) {
    const q=t(0,z);
    rod(k,p,q,top-.4,top-.4,1.38,H.brass);
    motion(k,q,top-.4,0,'swing',Math.sqrt(9.81/l),()=>tideWeight(k,q,0,top-.4,l,r),phase,.538);
  }
}

function wheelCourt(k) {
  chapel(k);
  doubleWeight(k);
  const c=[-86,-78];
  hours(k,c,15.43,2.16);
  outcrop(k,c,k.part.outline,-2.36,26);
  for(const r of [11.71,12.24,20.94,21.41])
    k.ring(c,r,.19,.027,.005,H.bronze,0,360,88);
  for(let i=0;i<12;i++){
    const deg=30*i+15;
    k.bar(polar(c,12.36,deg),polar(c,17.84,deg),.24,.031,.006,H.brass);
  }
  seal(k,c,6.35,24);
  planet(k,[-86,-78],8.91);
  for(const s of both)for(const d of both){
    const q=[-86+s*17.79,-78+d*17.79],mid=polar(c,17.92,s*(d>0?135:45));
    k.bar(mid,q,2.26,.019,.004,H.pale);
    k.bar(mid,q,.13,.022,.009,H.brass);
    k.ring(q,5.86,.36,.028,.004,H.bronze,0,360,48);
    if(s===d)seal(k,q,4.82,20);
    else { planet(k,q,4.68);minutes(k,q,4.68); }
  }
  for(const [i,j] of [[0,1],[2,3],[6,7]]){
    const P=k.part.outline,p=P[i],q=P[j],a=angle(p,q);
    const mid=at([(p[0]+q[0])/2,(p[1]+q[1])/2],a,0,1.1);
    const l=at(mid,a,-10),r=at(mid,a,10);
    rail(k,l,r,0,1.45);
    solid(k,mid,20,.4,a);
    hangingBay(k,at(mid,a,0,-1.04),a+Math.PI,13.3,1.34);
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
  arcade(k,row([3,-91.52],[25.8,-91.52],3),11.85,1.93,2.4);
  regulator(k,[41.73,-105.26],Math.PI/2,.99,{swing:true});
  // Both ranges spring from the capitals. Follow the transverse
  // section of the vault and leave alternating bays open to daylight.
  for(const x of [3,10.6,18.2,25.8]){
    const q=[x,-104.995];
    vault(k,q);
    hoop(k,q,10.71,14.21,1.32,1.89,H.pale,Math.PI/2,-90,90,32);
    hoop(k,q,10.71,13.09,.36,2.12,H.brass,Math.PI/2,-90,90,32);
  }
  for(const x of [6.8,22])
    hoop(k,[x,-104.995],10.71,14.05,.61,7.64,H.stone,Math.PI/2,-84,84,32);
  for(const s of both){
    const q=[18.2,-104.995+6.34*s];
    pendant(k,q,22.48,9.61,1.41);
  }
  rail(k,[25.8,-118.47],[41,-118.47],12.26,1.17);
  for(const x of [8,21.88]){
    planet(k,[x,-104],5.91);
    minutes(k,[x,-104],5.91);
  }
}

function hubGate(k) {
  const centre=[-168,-152], exit=k.c.lay.items.get('ex-h6'), p=[exit.x,exit.y];
  const a=angle(centre,p)+Math.PI/2,span=14;
  arch(k,p,span,15.97,2.2,a,0,1.99);
  tideGate(k,p,a,span,15.97,2.2,1.99);
  k.fit?.openings.push({what:k.part.id,a:centre,b:p,left:at(p,a,-span/2),right:at(p,a,span/2)});
  const crown=axes(p,a);
  for(const j of both) {
    const pin=crown(j*7,1.73);
    rod(k,crown(j*7),pin,11.28,11.28,.62,H.iron);
    wheel(k,pin,11.28,2.81,a,22,H.brass);
    course(k,crown(j*7),a,7.84,2.62,2.83,.64);
  }
  const dial=crown(0,1.48);
  rod(k,p,dial,15.91,15.91,.59,H.bronze);
  clock(k,dial,15.91,3.42,a);
  const q=[-157,-163];
  regulator(k,q,angle(q,centre)-Math.PI/2,.93,{works:true});
  planet(k,centre,6.32,.029,true);
}

export function handBack(k) {
  for(const [x,z,w,d,h] of [
    [-104,-145,27,29,52],[-90,-134,24,26,61],[-78,-132,18,25,67],
    [-63,-132,21,29,51],[-52,-131,19,24,36],[-34,-134,24,28,33],
    [6,-148,29,32,27],[24,-151,17,33,30],[51,-146,29,28,41],
    [142,-36,24,22,35],[135,-54,17,21,21],[148,-19,22,26,27],
  ])crag(k,[x,z],w,d,h,rad(x*3));
  // Leave one full bay between the centre of the hoist and the
  // clock tower, so their two silhouettes separate on the approach.
  const foot=[-62.5,-120.28];
  k.box(foot,97,8.43,-18,22,H.base);
  k.fit?.decks.push({P:box2(foot,97,8.43),y:4});
  course(k,foot,0,3.99,98,8.62,1);
  arcade(k,row([-110,-118],[-15,-118],10),18.36,2.08,4.07,4.92);
  k.box([-20,-115],6.71,10.41,21.78,1.53,H.pale);
  hoist(k,[-20,-112],0,34.76);
}

export const handRooms={
  'pinion-landing':pinion,'gear-gallery':gallery,'oil-pan-vault':oilPan,
  'chapel-cliff-walk':cliffWalk,'hand-pivot':pivot,'swing-wheel-court':wheelCourt,
  'chapel-cloister':cloister,'hub-gate-exit':hubGate,
};
export const handRoads={'p-pivot-dial':hand};
