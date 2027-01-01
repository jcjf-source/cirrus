// From the propagating benches to the grafting yoke. The glass pots are
// repeated along the drying walk, and the clamp on the little white cutting
// is the same two-colour repair used to hold the great trunks together.
import { at, angle, len, lerp, hoop, polar } from '../../hours/kit.js';
import { C, S, cut, lantern, leaf, lily, root, sprays } from '../flora.js';
import { finial, loop, path, stud, upright } from './metalwork.js';
import { pad } from './blooms.js';

const {PI,cos,sin}=Math;

// A water arch between the last growing bench and the lily trough.
// The spandrels land on existing furniture. Its lamp hangs over the
// actual exit, where two narrow channels empty into the black water.
export function outlet(k,p) {
  const l=at(p,0,15,-5),r=at(p,0,0,13),a=angle(l,r),q=lerp(l,r,.5);
  const accent=k.coat(C.brass),R=len(l,r)*.5;
  for(const b of [l,r]) {
    const v=at(b,a,0,-.67);
    k.lathe(v,b===r?1:1.4,[[.461,0],[.39,.42],[.19,.71],[.185,3.23],[.35,3.89],[.41,4.16]],
      k.coat(C.copper),{n:10});
    k.drum(v,.438,5.06,.258,C.brass,10);
    finial(k,v,5.31,1.84,a);
  }
  const m=at(q,a,0,-.67),h=5.22;
  hoop(k,m,h,R,.47,.69,C.iron,a,-90,90,32);
  for(const s of S) {
    hoop(k,m,h,R+.21*s,.131,.73,C.brass,a,-90,90,32);
    sprays(k,at(m,a,s*R*.687),h+R*.73,4.14,a,s<0?C.pearl:C.lilac);
  }
  for(let j=-6;j<=6;j++) {
    const t=PI*j/16,u=at(m,a,R*sin(t));
    stud(k,k.v(at(u,a,0,.312),h+R*cos(t)),.234,accent);
  }
  const {x,y}=k.c.lay.plan.items.find(item=>item.parent===k.part.id&&item.type==='exit');
  const end=[x,y],top=h+R;
  k.tube([k.v(m,top),k.v(end,top-1.37),k.v(end,top-4.08)],.076,accent);
  lantern(k,end,top-7.39,3.45,C.ice,a);
  const t=angle(p,end),start=at(p,t,-10);
  for(const s of S) {
    const u=at(start,t,0,s*2.56),v=at(end,t,0,s*2.56);
    k.bar(u,v,1.34,.009,.005,k.paint('water',C.pool));
    for(const d of S)k.bar(at(u,t,0,d*.67),at(v,t,0,d*.67),.085,.016,.009,C.bronze);
    k.drum(u,1.19,.015,.01,k.paint('water',C.pool),32);
    k.ring(u,1.23,.14,.023,.014,C.brass,0,360,32);
    for(let j=-3;j<=3;j++) {
      const f=at(u,t,j*.263);
      k.box(f,.079,2.24-.068*j*j,.026,.019,C.iron,t);
    }
    for(let j=0;j<7;j++) {
      const q=at(u,t,2.54+1.96*j+.47*sin(5*j+s),.26*sin(2*j+s));
      pad(k,q,.23+.09*cos(4*j),.014,j+t,null,false);
    }
  }
  k.drum(end,4.61,.019,.011,k.paint('water',C.pool),54);
  for(const d of [4.62,4.21,2.68])k.ring(end,d,.082,.033,.009,C.brass);
}

export function pottingBench(k,p,a,c) {
  const q=(x,z=0)=>at(p,a,x,z);
  k.box(p,6.91,1.89,1.09,.13,C.copper,a);
  k.box(p,6.79,1.84,1.22,.16,C.iron,a);
  k.box(p,6.85,1.87,1.38,.083,C.brass,a);
  for(const j of [-1,0,1]) {
    const b=q(j*2.21);
    const rim=[[.41,0],[.49,.03],[.52,.117],[.46,.19],[.56,.29],[.76,.49],[.77,.69],
      [.85,.74],[.85,.91],[.733,.91],[.72,.81]];
    k.lathe(b,1.44,rim,k.paint('metal',j?0x96573e:0x587773),{n:16,a,flute:.068,lobes:8});
    k.drum(b,.74,2.21,.105,k.paint('stone',0x392d2c),14);
    k.ring(b,.857,.12,2.26,.064,C.brass,0,360,16);
    k.box(q(j*2.21,.79),.437,.08,1.803,.305,C.lime,a);
    if(c)cut(k,b,2.31,j?1.01:.84,c,a+.4*j);
    if(j)continue;
    // Blown glass held in a lipped seat, with a single knob at the crown.
    k.lathe(b,2.34,[[.87,0],[.912,.048],[.916,.14],[.847,.2],[.86,1.38],[.826,1.61],
      [.68,1.88],[.431,2.1],[.226,2.18],[.112,2.31]],k.paint('glass',c||C.slate),{n:18});
    k.drum(b,.23,4.51,.132,C.bronze,8,.119);
    stud(k,k.v(b,4.71),.154,k.coat(C.brass));
    if(c)k.lustre(b,3.18,2.86,c,.4);
  }
}

export function gallery(k,p,a,c) {
  const q=(x,z=0)=>at(p,a,x,z),U=upright(k,q(0,2.52),a);
  for(const h of [10.82,11.28,13.81])k.box(q(0,2.42),7.48,.32,h,.203,C.bronze,a);
  for(const e of S){
    const u=q(e*3.36,2.54);
    k.tube([U(e*3.36,6.41),U(e*3.36,13.86)],.114,k.coat(C.copper));
    for(const t of [7.41,10.88,13.57])k.drum(u,.19,t,.314,C.brass,8);
    // A drain at the foot of the glazing turns down into the trough.
    k.tube([U(e*3.36,6.63),U(e*3.23,6.41),U(e*3.2,6.41,-2.71),
      U(e*3.18,6.23,-2.93),U(e*3.18,1.46,-2.93)],.093,k.coat(C.copper));
  }
  if(!c){
    // The shuttered bay has no iridescent flower or light of its own.
    for(const s of S)k.tube([U(2.93*s,1.53,-4.32),U(-2.93*s,9.11,-4.32)],.164,k.coat(C.copper),{n:5});
    return;
  }
  for(const j of [-1,0,1]){
    const x=j*1.83,y=j?8.92:7.94;
    k.tube([U(x,11.21),U(x,y+1.31)],.035,k.coat(C.bronze),{n:5});
    lantern(k,q(x,2.52),y,1.4,c,a);
    k.tube(path(12,t=>U(x+.91*cos(PI*t),11.26+1.42*sin(PI*t))),.078,k.coat(C.brass));
  }
  root(k,p,a,[[-3.2,15.84,2.42,.164],[-2.88,13.67,2.7,.145],[-1.71,12.7,2.84,.092],
    [-.97,11.53,2.52,.067],[.77,11.38,2.26,.016]],C.bark,6);
  sprays(k,q(2.76,2.51),12.96,4.13,a,c);
}

export function willowBasket(k,p,y) {
  const U=upright(k,p,0,y);
  for(let i=0;i<12;i++) {
    const t=i*PI/6;
    k.tube([U(.84*sin(t),-.68,.84*cos(t)),U(1.33*sin(t),-.27,1.33*cos(t)),
      U(1.56*sin(t),.07,1.56*cos(t))],.061,k.coat(C.bronze),{n:5});
  }
  for(const [h,r] of [[-.71,1.12],[-.42,1.29],[-.25,1.56],[.04,1.57]]) {
    k.tube(loop(18,t=>U(r*cos(t),h,r*sin(t))),.051,k.coat(C.brass),{closed:true,n:5});
  }
}

export function graftBed(k,p,a) {
  const U=upright(k,p,a);
  for(const s of S){
    const q=at(p,a,5.06*s),c=s<0?C.pearl:C.lilac;
    root(k,p,a,[[5.06*s,2.38,0,.76],[5.04*s,3.21,0,.66],[5.28*s,3.87,.1,.36]],C.jade);
    root(k,p,a,[[s*5,2.49,0,.64],[s*4.16,4.26,-.46,.51],
      [s*2.54,5.27,-.31,.433],[s*1.63,5.37,.024,.341],[0,5.21,0,.28]],C.white);
    // The cuttings have not taken yet. Separate fibres wind across
    // the mouth of each basin before the brass joining ferrules.
    for(const e of S) {
      root(k,p,a,[[s*3.87,2.48,e*.21,.256],[s*3.19,3.61,e*.71,.234],
        [s*2.34,4.21,e*.88,.192],[s*1.86,5.01,-.22*e,.147],[s*.55,5.32,0,.081]],e<0?C.bark:C.white);
    }
    for(let j=0;j<8;j++) {
      const t=j*PI/4;
      leaf(k,q,t,2.51,j%2?3.38:2.76,1.5,j%2?.66:1.42,j%2?C.leaf:C.sage,C.jade);
    }
    lily(k,q,3.72,2.87,c,9);
    for(const j of S) {
      leaf(k,at(p,a,1.37*s),a+(s<0?PI:0)+j*.84,5.28,1.57,.67,j<0?.21:.53,C.sage,C.jade);
    }
    k.lustre(q,4.05,4.33,c,.62);
  }
  // The fresh bud has emerged between two lengths of violet cloth.
  for(const s of S) {
    k.tube(path(32,t=>U(s*(.29+1.03*t),5.28+.51*sin(4*PI*t),.51*cos(4*PI*t))),
      .123,k.paint('cloth',s<0?C.violet:C.plum),{face:[1,0,0],wide:1.74});
    hoop(k,at(p,a,s*.46),5.31,.651,.141,.214,C.brass,a+PI/2,0,360,24);
  }
  k.tube([U(-1.46,5.33,.549),U(1.46,5.33,.549)],.108,k.coat(C.bronze),{n:5});
  for(const x of [-1.1,1.1])stud(k,U(x,5.33,.65),.185,k.coat(C.brass));
  root(k,p,a,[[0,5.16,0,.24],[.17,5.61,.044,.17],[-.14,6.07,.042,.103]],C.white);
  for(const s of S)leaf(k,p,a+(s<0?PI:0),5.79,1.24,.69,s===1?.44:.71,C.sage,C.jade);
  stud(k,U(-.14,6.09,.042),.133,k.paint('glow',C.honey));
}

export function siphon(k,p,a) {
  const U=upright(k,p,a);
  for(const s of S) {
    finial(k,at(p,a,5.14*s),9.18,1.87);
    k.tube([U(5.17*s,1.02,1.04),U(5.17*s,8.46,1.04)],.138,k.coat(C.copper));
  }
  for(let j=0;j<6;j++) {
    const t=j*PI/3;
    k.tube([U(2.18*cos(t),4.89+2.18*sin(t),1.23),
      U(2.78*cos(t),4.89+2.78*sin(t),1.32)],.113,k.coat(C.copper));
    stud(k,U(2.78*cos(t),4.89+2.78*sin(t),1.32),.227,k.coat(C.brass));
  }
  k.spindle(U(0,4.89,1.11),U(0,4.89,1.93),[[.61,0],[.61,.39],[.448,.5],[.53,.73],[.51,.91],[.36,1],[0,1]],
    k.coat(C.brass),{n:12});
}

export function reeds(k,p,r,t,h,w) {
  const a=t*PI/180,b=polar(p,r-w*.19,t);
  for(const s of S)leaf(k,b,a+1.16*s,h+.056,.34*w,.124*w,.236*w,C.sage,C.jade);
  k.drum(polar(p,r-w*.48,t),.163*w,h+.039,.061,k.paint('leaf',C.jade),10);
}

// A sharpened bevel on one edge, a deep spine on the other. The loops
// are offset fore and aft so the two blades actually cross on the pin.
export function secateurs(k,p,a,m) {
  const U=upright(k,p,a,0,m);
  if(k.part.id==='shears-vault')return toolRack(k,p,a,m);
  const open=k.part.id==='grafter-court';
  for(const s of S) {
    const handle=t=>U(s*(1.34+1.06*cos(t)-.27*sin(t)),3.1+1.34*sin(t),s*.218);
    k.tube(loop(25,handle),t=>m*(.247-.048*cos(4*PI*t)),k.coat(C.bronze),{n:8,closed:true});
    k.tube(loop(25,t=>{
      const [x,y,z]=handle(t);
      return [x-m*.18*sin(a),y,z+m*.18*cos(a)];
    }),m*.049,k.coat(C.gold),{n:5,closed:true});
    k.tube(path(11,t=>U(s*(1.17-.39*sin(PI*t)-t*1.76),4.37+t*2.56,s*.218)),
      t=>m*(.234+.089*t),k.coat(C.bronze),{n:7});
    const cut=path(13,t=>{
      const y=6.54+t*4.16,x=-s*(.43+(open?1.59:.79)*t+.37*sin(t*PI));
      const w=.19*(1-t)+.47*sin(t*PI)**.64+.009;
      return [[-1,0],[-.61,.16],[.52,.23],[1,0],[.52,-.23],[-.61,-.16]]
        .map(([b,z])=>U(x-b*s*w,y,s*.218+z*(1-.7*t)));
    });
    for(let j=0;j<6;j++){
      const coat=k.paint('metal',j===0||j===5?0xd4dedb:j===2||j===3?0x988164:0x6d7076);
      k.sheet(cut.map(row=>[row[j],row[(j+1)%6]]),coat,{flip:s<0});
    }
    k.tube([U(-s*.11,6.24,.337*s),U(-s*.52,7.02,.244*s),U(-s*.71,7.52,.243*s)],
      t=>m*(.24-.17*t),k.coat(C.brass));
    k.spindle(U(0,6.21,.121*s),U(0,6.21,.721*s),
      [[.69*m,0],[.74*m,.53],[.63*m,.66],[.58*m,.86],[.43*m,1],[0,1]],k.coat(C.brass),{n:18});
    stud(k,U(0,6.21,.718*s),m*.271,k.paint('metal',0x5d7b75));
    if(open)for(let j=0;j<8;j++) {
      const t=PI*j/4;
      stud(k,U(.503*sin(t),6.21+.503*cos(t),.662*s),.074*m,k.coat(C.copper));
    }
    k.box(at(p,a,s*1.47*m,.21*s*m),1.48*m,.84*m,1.58*m,.31*m,C.copper,a);
  }
}

// A vault stores the pruning blades point down, separated from their
// boxwood grips. A coil of binding wire hangs from the open tool rail.
function toolRack(k,p,a,m) {
  const U=upright(k,p,a,0,m),brass=k.coat(C.brass);
  const bronze=k.coat(C.bronze),iron=k.coat(C.iron);
  const right=p[0]>k.part.x;
  for(const s of S) {
    const q=at(p,a,2.11*s*m);
    k.drum(q,.521*m,1.58*m,.381*m,C.copper,10,.444*m);
    k.tube([U(2.11*s,1.89),U(2.11*s,7.81)],.149*m,bronze);
    finial(k,q,7.58*m,1.44*m,a);
    k.tube(path(9,t=>U(2.11*s*cos(t*PI/2),5.97+1.53*sin(t*PI/2))),.117*m,brass);
  }
  for(const y of [2.4,5.31,7.52])k.box(p,4.91*m,.346*m,y*m,.31*m,C.iron,a);
  for(const s of S) {
    const u=1.07*s;
    const ring=loop(24,t=>U(u+.739*cos(t),6.11+1.09*sin(t),.31));
    k.tube(ring,.174*m,right?bronze:brass,{closed:true});
    k.tube([U(u,5.33,-.26),U(u,5.33,.52),U(u,5.63,.52)],.116*m,iron);
    const knife=(t,d)=>U(u+s*(.31*sin(t*PI)+d*(.11+.37*sin(t*PI))*(1-t**3)),4.99-2.67*t,.28+.16*d);
    k.sheet(path(16,t=>[-1,0,1].map(d=>knife(t,d))),k.paint('metal',right?0xbeb9a5:0x9faab1),{both:true});
    k.tube(path(13,t=>knife(t,1)),.049*m,brass);
  }
  for(let j=0;j<4;j++)hoop(k,at(p,a,right?1.86*m:-1.86*m,(.48+.13*j)*m),4.23*m,
    (1.21-.029*j)*m,.11*m,.113*m,C.copper,a,0,360,24);
  k.tube([U(right?1.86:-1.86,5.31),U(right?1.86:-1.86,5.31,1.01)],.091*m,brass);
}

export function yoke(k,p) {
  const U=upright(k,p);
  for(const s of S) {
    // One handle faces the court, its mate has turned almost edge on.
    const yaw=s<0?.24:1.03;
    const grip=t=>U(s*(9.79+1.98*cos(t)*cos(yaw)),12.3+2.69*sin(t),1.98*cos(t)*sin(yaw));
    k.tube(loop(32,grip),.284,k.coat(C.bronze),{n:9,closed:true});
    k.tube(loop(32,t=>{
      const [x,y,z]=grip(t);
      return [x-.25*s*sin(yaw),y,z+.25*cos(yaw)];
    }),.067,k.coat(C.brass),{n:5,closed:true});
    for(const h of [11.57,13.02])k.ring(at(p,0,5.21*s),2.29,.28,h,.182,C.brass,0,360,24);
    for(const h of [11.93,12.74]){
      k.tube([U(5.28*s,h,2.41),U(.32*s,h,2.04)],.087,k.coat(C.brass));
      for(let j=0;j<4;j++)stud(k,U((5.13-1.53*j)*s,h,2.41-.12*j),.139,k.coat(C.gold));
    }
    // Living, flowering ends curl away from the splint.
    for(const e of S) {
      const side=6.49*e;
      root(k,p,0,[[16.75*s,18.25,side,.342],[17.63*s,19.31,side-.61,.213],
        [17.56*s,20.68,side-1.03,.148],[19.11*s,21.39,side-1.36,.051]],C.white);
      root(k,p,0,[[17.63*s,19.31,side-.61,.123],[19.16*s,19.81,side-.19,.091],
        [19.68*s,20.66,side+.04,.016]],C.bark);
      root(k,p,0,[[12.97*s,15.92,4.19*e,.246],[11.87*s,17.28,3.53*e,.213],
        [10.17*s,18.73,3.98*e,.124],[10.64*s,20.18,3.31*e,.034]],C.bark);
    }
    for(const [i,x,h,z] of [[1,16.77,18.29,6.49],[2,13.68,19.74,3.46],[3,5.67,21.28,4.36]]){
      const q=at(p,0,s*x,z);
      for(let j=0;j<6;j++)leaf(k,q,PI*j/3,h,2.38,1.14,.88+.5*sin(i+j),C.sage,C.jade);
      sprays(k,q,h,3.11+i*.61,s*.37,s>0?C.cream:C.lilac);
    }
    const cut=U(7.24*s,8.58,1.51);
    k.spindle(cut,U(7.63*s,8.9,2.38),[[1.21,0],[1.32,.26],[1.1,.8],[1.15,.93],[1.04,1],[0,1]],
      k.paint('bark',0xd1aa80),{n:17,flute:.04,lobes:6});
    for(let j=0;j<3;j++){
      const r=.291+j*.288;
      hoop(k,at(p,0,s*7.63,2.36),8.91,r,.049,.112,C.copper,0,0,360,18);
    }
  }
  k.spindle(U(0,12.33,.17),U(0,12.33,2.53),
    [[.63,0],[.61,.65],[1.13,.76],[1.22,.87],[.96,.95],[.76,1],[0,1]],k.coat(C.brass),{n:20});
  stud(k,U(0,12.33,2.44),.58,k.paint('metal',0x584939));
  hoop(k,at(p,0,0,2.61),12.33,.67,.105,.118,C.gold,0,0,360,18);
}
