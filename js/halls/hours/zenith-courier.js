// The Late Courier. Piles of tied mail and brass-bound cases accumulate
// on the descent. The sundial is pinned to the spindle of the sunken dial.
import {
  H, at, rad, polar, angle, box2, len, lerp, solid, rod, hoop, motion, orb, turn,
  wheel, clock, arch, obelisk, column, weight, glass, numeral, armillary,
} from './kit.js';
import { arcade, pier, station, stanchion, crown, threshold, gateway, terminal, opening } from './zenith-instruments.js';

import { fallen, socket } from './zenith-fracture.js';
import { sortingWalk, departure } from './zenith-gallery.js';
import { parcel, pile, sack, rack, archive, letters, spill, cart, freight } from './zenith-mail.js';
import { bell, dispatch } from './zenith-post.js';
import { both, course, axes, archTop, arc, pinnacle } from './east-frame.js';
import { rail, rose, broken, seal } from './west-arcades.js';
import { outcrop, pendant, hangingBay } from './metalwork.js';

const east=Math.PI/2, south=Math.PI;

function belfry(k,p,a,n,span,h) {
  const bays=arcade(k,p,a,n,span,h);
  for(const [i,q] of bays.entries()) {
    rod(k,q,q,h-.49,h-3,.16,H.bronze);
    bell(k,q,h-2.91,i%2?1.1:1.39);
  }
  return bays;
}

// A pressure tube needs a round bore right through the return bend.
// Sweep its circular section around a quarter circle into the header.
function elbow(k,p,a,s){
  const row=i=>{
    const t=i*Math.PI/20;
    return Array.from({length:12},(_,j)=>{
      const v=j*Math.PI/6,r=1.025+.448*Math.cos(v);
      const [x,z]=at(p,a,s*r*Math.cos(t),.448*Math.sin(v));
      return [x,k.y+4.76+r*Math.sin(t),z];
    });
  };
  let l=row(0);
  for(let i=1;i<=10;i++){
    const r=row(i);
    for(let j=0;j<12;j++){
      const h=(j+1)%12,face=[l[j],r[j],r[h],l[h]];
      k.batch.face(s===1?face:face.reverse(),H.brass,1,'smooth');
    }
    l=r;
  }
  k.record(at(p,a,s*.613),1.728,.896,4.614,1.547,a,H.brass,'tube');
}

// Brass tubes cranked over a rack. The two return bends are in a
// vertical plane so their open sides are visible down the passage.
function chute(k,p,a) {
  solid(k,p,4.73,1.47,a);
  for(const s of [-1,1]) {
    const q=at(p,a,s*1.87);
    k.drum(q,.69,0,.8,H.bronze,12,.47);
    k.drum(q,.46,.8,3.96,H.brass,12,.46,a);
    turn(k,q,.267,[[0,.647,H.copper],[.178,.648,H.bronze],[.327,.623,H.gold],[.377,.608,H.brass],[.481,.506]],12,a);
    for(const y of [.93,1.36,3.9,4.47])k.drum(q,.53,y,.14,H.bronze);
    const t=at(p,a,s*.845);
    elbow(k,t,a,s);
    k.box(t,.222,.99,5.25,1.059,H.bronze,a);
    k.box(t,.092,1.082,5.291,.984,H.gold,a);
    const lever=at(p,a,s*.837,.383);
    rod(k,at(p,a,.878*s),lever,3.143,3.842,.093,H.brass);
    k.box(lever,.349,.136,3.798,.128,H.bronze,a);
  }
  k.section(p,a+east,Array.from({length:12},(_,j)=>[.448*Math.sin(j*Math.PI/6),5.785+.448*Math.cos(j*Math.PI/6)]),
    1.831,H.brass);
  const pillar=at(p,a,0,-.12);
  k.box(pillar,1.076,.653,3.227,2.225,H.bronze,a);
  for(const y of [3.316,4.444])k.box(p,1.29,.939,y,.137,H.brass,a);
  k.box(at(p,a,0,.226),.819,.096,3.515,.842,H.ink,a);
  for(let j=0;j<6;j++)k.box(at(p,a,0,.29),.773,.094,3.581+j*.13,.036,H.brass,a);
  rack(k,p,a,2.14,3.03,0,3,3);
  clock(k,at(p,a,0,.5),5.72,1.03,a);
}

// Stone messengers face into the sorting walk. Carve the flutes of
// the cloak around a bent knee. The wings overlap in seven separate
// flights on each side and the hands clasp the same folded letter.
function messenger(k,p,a,y,turnHead){
  const f=axes(p,a);
  k.box(p,1.023,.935,y,.141,H.pale,a);
  k.box(p,.876,.803,y+.141,.131,H.white,a);
  const ring=(u,v,h,x,z,g)=>Array.from({length:16},(_,i)=>{
    const t=i*Math.PI/8,w=1+g*(i%2?-1:1);
    const [X,Z]=f(u+w*x*Math.cos(t),v+w*z*Math.sin(t));
    return [X,k.y+y+h,Z];
  });
  let skirt=ring(0,0,.267,.421,.379,.091);
  for(const [u,v,h,x,z,g] of [
    [.031,-.018,.413,.436,.376,.144],[.061,.029,.971,.323,.246,.193],
    [-.071,.038,1.382,.248,.221,.127],[-.078,.02,1.579,.224,.191,.064],
    [0,.024,1.829,.326,.204,.073],[0,0,2.083,.389,.199,.041],[0,.088,2.242,.178,.143,.046],
  ]){
    const next=ring(u,v,h,x,z,g);
    for(let i=0;i<16;i++){
      const j=(i+1)%16;
      k.batch.face([skirt[i],next[i],next[j],skirt[j]],H.marble,1,'smooth');
    }
    skirt=next;
  }
  k.record(p,.839,.712,y+.242,2.041,a,H.marble,'courier');
  const face=f(.029*turnHead,.154),t=a-.275*turnHead;
  turn(k,face,y,[[2.127,.127,H.pale],[2.297,.13,H.marble],[2.363,.174,H.marble],
    [2.481,.192,H.pale],[2.593,.172,H.white],[2.641,.104]],12,t,y+2.476);
  for(const s of both){
    rod(k,at(face,t,s*.041,.189),at(face,t,s*.119,.143),y+2.461,y+2.478,.019,H.pale,.032);
    rod(k,at(face,t,s*.051,.178),at(face,t,s*.11,.152),y+2.444,y+2.446,.012,H.stone,.019);
  }
  k.section(face,t+east,[[.149,y+2.369],[.229,y+2.386],[.171,y+2.495]],.052,H.pale);
  // The cowl opens over the face and falls to the shoulders.
  let hood;
  for(const [h,r,v,opening] of [[2.102,.292,-.137,.927],[2.262,.277,-.06,.804],
    [2.48,.264,-.01,.743],[2.596,.227,.021,0],[2.706,.143,-.018,0],[2.741,.016,0,0]]){
    const next=Array.from({length:13},(_,i)=>{
      const w=Math.PI/2+opening+(Math.PI-opening)*i/6;
      const [x,z]=at(face,t,r*Math.cos(w),v+r*Math.sin(w));
      return [x,y+k.y+h,z];
    });
    if(hood)for(let i=0;i<12;i++){
      k.batch.face([hood[i],next[i],next[i+1],hood[i+1]],H.white,1,'smooth');
      if((i===0||i===11)&&h<=2.596){
        const q=i===0?0:12,[x,h,z]=next[q],[u,previousHeight,w]=hood[q];
        rod(k,[u,w],[x,z],previousHeight-k.y,h-k.y,.047,H.pale);
      }
    }
    hood=next;
  }
  k.batch.face(hood.slice(0,12).reverse(),H.white);
  k.record(face,.553,.482,y+2.098,.643,t,H.marble,'cowl');
  for(const s of both){
    let elbow=ring(.412*s,.214,1.561,.104,.116,.032);
    for(const [u,v,h,r,d] of [[.401,.201,1.715,.163,.148],[.374,.109,1.983,.118,.149],
      [.284,.027,2.132,.137,.128],[.247,.016,2.193,.061,.059]]){
      const next=ring(s*u,v,h,r,d,.006);
      for(let i=0;i<16;i+=2){
        const j=(i+2)%16;
        k.batch.face([elbow[i],next[i],next[j],elbow[j]],H.marble,1,'smooth');
      }
      elbow=next;
    }
    k.batch.face(elbow.filter((_,i)=>i%2===0).reverse(),H.marble);
    rod(k,f(.41*s,.211),f(.161*s,.367),y+1.664,y+1.829,.161,H.white,.164);
    orb(k,f(.156*s,.389),y+1.852,.081,a,H.marble);
    for(let j=0;j<7;j++){
      const root=.231+j*.023,h=1.943-.043*j;
      const x=1.087+.31*Math.sin(j*.451),tip=3.32-.257*j;
      const plume=(w,l)=>[s*(root+(x-root)*w-.122*w*(1-w)+l*(tip-h)),y+h+(tip-h)*w-l*(x-root)];
      const q=f(0,-.16+.034*j);
      k.section(q,a,[plume(0,.073),plume(.619,.082),plume(1,0),plume(.71,-.094),plume(.036,-.186)],.109,H.white);
      k.section(q,a,[plume(.132,-.031),plume(1,0),plume(.211,.008)],.161,H.marble);
      k.section(f(0,.086+.011*j),a,[plume(.067,.029),plume(.281,.046),
        plume(.427,-.027),plume(.318,-.091),plume(.031,-.119)],.128,H.pale);
    }
  }
  k.box(f(0,.307),.436,.064,y+1.775,.312,H.pale,a);
  k.section(f(0,.374),a,Array.from({length:8},(_,i)=>[.038*Math.sin(i*Math.PI/4),y+1.946+.038*Math.cos(i*Math.PI/4)]),.029,H.brass);
  k.section(f(0,.352),a,[[-.211,y+2.087],[0,y+1.884],[.211,y+2.087]],.041,H.white);
}

// The returning end faces the blade on the east side of the ring.
// Stop short of the two diagonal approaches and the low south curb.
// The high gallery gives way to open sky above the last two bays.
function balconies(k,c){
  const sill=11.89;
  const bays=sortingWalk(k,{centre:c,radius:34.6,start:49,end:130,count:6,
    sill,depth:4.76,upper:[0,4],figures:[1,4]},messenger);
  for(const [i,bay] of bays.entries()){
    const {f,a,span,head,high}=bay;
    if(i===2||i===4){
      // The train operating the return slots can be seen from the
      // express bridge, in a stepped recess behind the pigeonholes.
      const back=f(0,-.75);
      k.box(back,span-1.04,.93,0,6.98,H.stone,a);
      solid(k,back,span-1.04,.93,a);
      k.box(f(0,-1.239),span-1.35,.16,.716,5.18,H.shade,a);
      k.box(f(0,-1.318),span-1.674,.21,.97,4.72,H.pale,a);
      for(const s of both)k.box(f(s*span*.37,-1.34),.46,.59,.65,6.18,H.marble,a);
      hoop(k,f(0,-1.48),3.45,1.91,.15,.33,H.brass,a);
      wheel(k,f(0,-1.541),3.45,1.66,a,16);
      rack(k,f(0,.14),a,5.83,i===2?5.92:4.51,0,6,4);
      pile(k,f(.15,1.517),a,3,i===2?2:3);
    }else if(i===1){
      chute(k,f(0,.54),a);
      sack(k,f(-2.21,2.186),a);
      spill(k,f(.26,3.113),a+.14);
    }else if(i===3){
      cart(k,f(-.23,1.01),a+.267);
      sack(k,f(2.327,.562),a);
    }else{
      if(i===5)rack(k,f(0,-.12),a,5.68,3.28,0,6,3);
      pile(k,f(-.843,1.31),a,2,2);
      sack(k,f(2.077,1.54),a);
      letters(k,f(1.164,2.712),a-.28,.025,1.24,2);
    }
    freight(k,bay,sill,(i+1)%5);
    if(high&&i!==2)departure(k,bay,head-.42,4.29+.37*i,i===1?1.573:1.286,42+51*i);
    if(i===2){
      rod(k,f(0,0),f(0,1.724),head-.46,head-.46,.52,H.bronze);
      wheel(k,f(0,1.33),head-.46,2.973,a,20);
      clock(k,f(0,1.72),head-.46,1.906,a,false,334,75);
    }
    if(i===4)broken(k,f(-span/2),a,head,3.26,1.46);
  }
}

// Continue each stair's brass edging across its flat apron, stopping
// at the dial. The stamped squares face the actual landing bearings.
function tracks(k,p){
  for(const id of ['p-hall-ring','p-ridge-ring','p-ring-express']){
    const b=k.c.lay.road(id),start=id==='p-ring-express';
    const direction=angle(b.A,b.C),a=direction+(start?south:0);
    const landing=at(b.A,direction,start?b.s0:b.s1),f=axes(landing,a);
    const dx=p[0]-landing[0],dz=p[1]-landing[1];
    const along=dx*Math.cos(a)+dz*Math.sin(a),offset=dz*Math.cos(a)-dx*Math.sin(a);
    const reach=(r,v)=>along-Math.sqrt(r*r-(v-offset)**2);
    for(const s of both){
      for(const [inset,width] of [[1.13,.17],[1.57,.08]]){
        const side=s*(b.w-inset);
        k.bar(f(0,side),f(reach(25.85,side),side),width,.027,.007,H.bronze);
      }
      k.bar(f(0,s*.31),f(reach(20.26,s*.31),s*.31),.13,.036,.007,H.bronze);
    }
    const mid=f(reach(20.26,0)*.4);
    k.box(mid,4.94,4.94,.044,.006,H.bronze,a);
    k.box(mid,4.58,4.58,.05,.005,H.marble,a);
    k.ring(mid,2.06,.24,.056,.006,H.brass,0,360,32);
    for(let i=0;i<4;i++)k.box(mid,3.48,.21,.063,.005,H.bronze,a+rad(i*45));
  }
}

// A sheared marker stands on the projecting bay, beyond the south
// parapet. Keep the lower interception floor open to both landings.
function remnant(k,p,a){
  pier(k,p,a,4.59,3.25,2.63,.58);
  course(k,p,a,3.21,4.76,3.43,.42);
  k.slab(box2(p,3.32,2.84,a),3.63,3.62,H.marble,box2(p,2.94,2.56,a));
  k.section(p,a,[[-1.47,7.25],[1.47,7.25],[1.35,9.44],[.32,10.34],[-1.36,8.16]],2.56,H.pale);
  clock(k,at(p,a,0,-1.65),1.91,1.06,a+south,true,240,95);
}

// The western entrance is also a pendulum housing. The bays are laid
// out from the stair head, so the carrier, weight and floor dial share
// the centreline of the actual route into the sunken court.
function postalArch(k,b) {
  const head=b.parts.find(x=>x[2]!==x[3])[0],span=18.87;
  const {p,a,y}=station(b,(head-5.32-b.s0)/(b.s1-b.s0)),f=axes(p,a);
  opening(k,b,p,a,span);
  for(const s of both){
    const t=f(s*span/2);
    stanchion(k,t,a,y,4.39,6.83);
    pier(k,t,a,4.2,6.47,14.64,y);
    for(const z of [-2.37,2.37]){
      const q=f(s*(span/2-1.52),z);
      column(k,q,13.81,.84,y,a);
      k.box(q,2.1,2.22,y+13.81,3.11,H.pale,a);
    }
    k.box(t,3.41,5.85,y+14.47,8.84,H.pale,a);
    course(k,t,a,y+22.79,4.49,6.84);
    for(const z of [-2.51,2.51])pinnacle(k,at(t,a,0,z),y+23.96,1.48,a);
    const face=a-s*east,side=at(t,a,2*s);
    for(const z of [-2.22,2.22])column(k,at(side,face,z),13.78,.59,y,face);
    k.box(side,3.78,.41,y+1.02,11.92,H.shade,face);
    k.box(at(side,face,0,.21),3.14,.46,y+1.34,11.52,H.pale,face);
    const dial=at(side,face,0,.22);
    clock(k,dial,y+18.16,2.42,face);
    k.box(at(side,face,0,-.43),5.52,1.13,y+14.59,7.38,H.stone,face);
    const hub=at(t,a,0,3.83);
    rod(k,t,hub,y+18.18,y+18.18,.72,H.bronze);
    motion(k,hub,y+18.18,a,'spin',s*.12,
      ()=>wheel(k,hub,y+18.18,3.4,a,20));
  }
  archTop(k,p,a,span,y+23.36,5.27,8.82,3.16);
  arc(k,p,a,y+13.82,8.31,8.68,.38,5.76,H.brass);
  course(k,p,a,y+23.34,23.51,6.99);
  rail(k,f(-9.71,-3.08),f(9.71,-3.08),y+24,1.21);
  k.box(p,2.34,2.85,y+21.18,2.1,H.bronze,a);
  motion(k,p,y+21.5,a,'swing',.7,()=>weight(k,p,y+21.5,14.68,2.94,a),.38,.291);
  for(const r of [3.2,4.12,4.51])k.ring(p,r,.126,y+.012,.009,H.brass,0,360,32);
}

// The two sides of the gateway are gabled clock cases. Their main
// wheels turn around the pins behind the clock, clear of the arch.
function express(k){
  const gate=terminal(k,4.1),{p,a}=gate,f=axes(p,a);
  gateway(k,gate,15,17.8,2.43,2.26);
  for(const s of both){
    const q=f(s*7.5);
    k.footing(q,4.74,5.44,6,a);
    pier(k,q,a,4.73,5.43,20.84);
    const hub=f(s*7.5,3.24);
    rod(k,q,hub,11.26,11.26,.91,H.iron);
    motion(k,hub,11.26,a,'spin',.087*s,()=>wheel(k,hub,11.26,4.72,a,26));
    for(const y of [4.11,18.62])course(k,q,a,y,5.28,5.83);
    for(const u of both)pinnacle(k,at(q,a,1.7*u,.84),20.84,1.02,a);
    k.box(at(q,a,0,2.18),2.78,.39,1.24,10.16,H.shade,a);
    for(const j of [-1,1])rod(k,at(q,a,.86*j,2.57),at(q,a,.86*j,2.57),2.16,9.67,.13,H.brass);
    k.slab(box2(q,4,4.68,a),20.84,3.42,H.bronze,box2(q,.11,.13,a));
  }
  archTop(k,p,a,15,20.37,2.06,5.9,3.2);
  course(k,p,a,20.26,16.68,4.02);
  clock(k,f(0,1.98),18.98,3.68,a,false,306,180);
  arc(k,f(0,1.56),a,18.98,4.12,4.12,.46,1.17,H.marble);
  for(const s of both){
    const hanger=f(4.19*s,1.62);
    rod(k,hanger,hanger,16.12,20.1,.098,H.bronze);
    bell(k,hanger,16.15,.79);
  }
}

function approach(k,b){
  const f=axes(b.A,angle(b.A,b.C));
  const [l,u,y,h]=b.parts.find(q=>q[2]!==q[3]);
  for(const s of both){
    const q=f(l,s*(b.w+1.03)),t=f(u,s*(b.w+1.03));
    k.rake(q,t,2.11,y-4.6,h-4.6,4.52,H.base);
    k.rake(q,t,1.94,y-.39,h-.39,1.19,H.marble);
    k.rake(q,t,2.09,y+.51,h+.51,.13,H.brass);
    k.rake(q,t,2.08,y+.75,h+.75,.33,H.pale);
    for(const [v,j] of [[l,y],[u,h]]){
      const root=f(v,s*(b.w+1.47));
      stanchion(k,root,angle(b.A,b.C),j,2.51);
      k.drum(root,1.15,j,.46,H.pale,8);
      k.drum(root,.93,j+.46,1.47,H.stone,8,.76);
      k.drum(root,.92,j+1.93,.26,H.brass,8);
      orb(k,root,j+2.68,.61);
    }
    k.run(b,s*(b.w-1.13),.14,H.brass);
  }
}

// One dispatch stamp lines up with the covered passage. A smaller wax
// impression repeats inside the hidden archive, beside the numbered cases.
function waxSeal(k,p,a,r){
  const f=(x,z)=>at(p,a,x*r,z*r);
  k.drum(p,r,.027,.021,H.bronze,24);
  k.drum(p,.911*r,.048,.005,0x7e352c,24);
  k.ring(p,.78*r,.046*r,.053,.008,H.brass,0,360,32);
  const q=f(0,-.182);
  k.drum(q,r*.25,.055,.011,H.brass,24);
  k.slab([f(-.086,-.12),f(-.197,.426),f(.197,.426),f(.086,-.12)],.055,.01,H.brass);
  k.drum(q,r*.168,.066,.008,H.ink,20);
  k.slab([f(-.049,-.086),f(-.127,.366),f(.127,.366),f(.049,-.086)],.066,.009,H.ink);
}

function postmarks(k){
  const site=(id,back)=>{
    const road=k.c.lay.road(id),heading=angle(road.A,road.C),a=heading+east;
    const p=at(road.A,heading,road.s0-back);
    return {p,a,f:axes(p,a)};
  };
  const {p,a,f}=site('p-dead-ridge',34);
  k.ring(p,4.61,.178,.028,.007,H.bronze,0,360,64);
  k.drum(p,4.186,.021,.014,0x364e64,64);
  k.ring(p,4.09,.159,.035,.012,H.brass,0,360,64);
  for(const s of both){
    for(let j=0;j<3;j++){
      const x=s*(1.82-.147*j),z=-.676+.534*j;
      k.slab([f(x,z),f(x,z+.371),f(x+s*(1.31-.219*j),z+.113),
        f(x+s*(1.86-.326*j),z-.521)],.037,.012,H.gold);
    }
  }
  k.box(p,3.19,2.19,.036,.012,H.brass,a);
  k.box(p,2.994,2.011,.048,.011,H.marble,a);
  for(const s of both)k.bar(f(0,.29),f(1.471*s,-.986),.124,.059,.009,H.bronze);
  k.drum(f(0,.237),.353,.067,.017,0x94352b,20);
  for(const d of [2.62,5.28,12.89,21.82,30.75]){
    const wide=d===2.62?1.676:1.294;
    for(const s of both)
      k.slab([f(0,-d-.823),f(s*wide,-d+.403),f(s*wide,-d+.883),f(0,-d-.226)],
        .039,.014,d===2.62?H.gold:H.bronze);
  }
  const mark=site('p-dead-vault',12.32);
  for(const r of [3.14,3.489])k.ring(mark.p,r,.107,.024,.008,H.bronze,0,360,48);
  for(const d of [-.65,0,.65])k.bar(at(mark.p,mark.a-.342,-4.14,d),
    at(mark.p,mark.a-.342,4.14,d),.145,.019,.007,H.bronze);
  waxSeal(k,mark.p,mark.a,2.39);
}

export const rooms={
  'minute-station'(k) {
    const bays=belfry(k,[-165,-129],east,3,8.1,13.7);
    for(const q of [bays[0],bays[2]]) {
      pile(k,at(q,east,0,5),east,3,2);
      sack(k,at(q,east,0,7.2),east);
    }
    for(const x of [-194,-184,-174])sack(k,[x,-140]);
    spill(k,[-181.42,-138.17],.173);
    letters(k,[-200.446,-127.114],-.09,.02);
    rack(k,[-199,-139],0,5.82,4.51);
    chute(k,[-190,-111],south);
    obelisk(k,[-202,-111],9.2,2);
    const gate=threshold(k,'p-min-bag',3.16);
    gateway(k,gate,15.37,14.73,2.6,1.94);
    rod(k,gate.p,gate.p,11.02,13.89,.24,H.bronze);
    bell(k,gate.p,11.06,1.46);
    arcade(k,[-184,-143.7],0,4,9.23,10.94);
    for(const q of [[-202,-128],[-202,-119]])pile(k,q,-east,3,2);
    rose(k,[-184,-126],10.2,12);
    k.ring([-184,-126],11.14,.21,.019,.007,H.brass,0,360,48);
  },

  'baggage-terrace'(k) {
    // Swing from the centre of the second opening. The neighbouring
    // clock straps and the upper shafts share the same curved setting.
    const sill=14.38;
    const bays=sortingWalk(k,{centre:[-148.3,-34.4],radius:32.15,start:149,end:211,
      count:5,sill,depth:4.076,upper:[0,5],figures:[1,3]},messenger);
    for(const [i,bay] of bays.entries()){
      const {p,f,a}=bay;
      if(i===1){
        k.box(p,1.03,1.16,12.608,.815,H.bronze,a);
        motion(k,p,13.014,a,'swing',.88,
          ()=>weight(k,p,13.014,6.14,1.402,a),.34,.16);
      }else if(i===3){
        rod(k,p,p,13.29,9.162,.193,H.bronze);
        bell(k,p,9.229,1.21);
      }else departure(k,bay,sill-.936,4.197+.202*i,i===2?1.674:1.334,30+44*i);
      if(i===0){
        pile(k,f(-.191,1.594),a,2,3);
        spill(k,f(.21,2.993),a-.11);
      }else if(i===2){
        rack(k,f(0,-.218),a,4.673,4.11,0,5);
        pile(k,f(.124,1.266),a,2,2,true);
      }else if(i===3){
        cart(k,f(-.612,.671),a-.129);
        sack(k,f(1.862,1.398),a);
      }else pile(k,f(0,1.585),a,2,i===1?2:3);
      freight(k,bay,sill,i);
      if(i%2===0){
        const v=f(0,-1.966);
        rod(k,p,v,sill-.223,sill-.223,.523,H.bronze);
        wheel(k,v,sill-.223,3.31,a,20);
      }
    }
    // The sorting cases face down the ramp. The two end positions
    // stop clear of the door from the minute station.
    for(const q of arcade(k,[-125,-42.67],0,3,8.31,12.46)) {
      k.box(q,1.07,1.93,10.76,1.06,H.bronze);
      pendant(k,q,10.92,3.26,.85);
    }
    for(const z of [-34,-19]) {
      pile(k,[-161,z],-east,4,3);
      sack(k,[-159.42,z-2],-east);
    }
    for(const x of [-131,-119]){
      rack(k,[x,-41],0,6.74,5.68);
      pile(k,[x+1.4,-38.7],0,2,2);
    }
    const bevel=angle([-107,-20],[-118,0]);
    belfry(k,at([-112.5,-10],bevel,0,2.8),bevel,1,6.65,9.27);
    pile(k,[-114,-33],east,3,2);
    spill(k,[-157.386,-32.724],-.45);
    spill(k,[-119.039,-36.205],.58);
    // The two luggage runs close into one oval track.
    for(const r of [5.43,8.14,8.64]){
      const c=r===8.14?H.brass:H.bronze;
      k.ring([-149,-22],r,.13,.029,.009,c,180,360,26);
      k.ring([-127,-22],r,.13,.029,.009,c,0,180,26);
      for(const z of [-22+r-.065,-22-r+.065])k.bar([-149,z],[-127,z],.13,.029,.009,c);
    }
    for(const x of [-149,-127])seal(k,[x,-22],4.33);
    for(let i=0;i<16;i++)for(const s of both){
      const a=i*11.25+(s<0?180:0),o=[-138+s*11,-22];
      k.bar(polar(o,6.02,a),polar(o,7.56,a),.19,.031,.006,H.brass);
    }
    for(const z of [-28.82,-15.18])for(let i=-7;i<=7;i++)
      k.box([-138+i*1.46,z],.19,1.41,.029,.008,H.brass);
  },

  'dead-letter-arc'(k) {
    for(const s of [-1,1]){
      const p=[-72+s*18.6,111.5];
      const bays=arcade(k,p,south,2,9.91,s===1?13:15,0,true);
      for(const [i,q] of bays.entries()){
        const t=at(q,south,0,.99);
        rack(k,t,south,5.65,i?5.56:6.11,0,i?6:4,4,(s<0?1:3)+i);
        pile(k,at(t,south,0,1.93),south,3,i?2:3,true);
      }
      pile(k,[-72+s*5.92,109.18],south,2,3);
      const y=s===1?13:15;
      for(const d of [-9.91,0,9.91]){
        const r=at(p,south,d);
        k.box(r,1.92,2.14,y,1.17,H.pale,south);
        pinnacle(k,r,y+1.17,.98,south);
      }
      const shaft=at(p,south,0,-1.47);
      rod(k,p,shaft,y,y,.54,H.iron);
      motion(k,shaft,y,south,'spin',s*.094,()=>wheel(k,shaft,y,4.16,south,26));
      for(const u of [-4.95,4.95]){
        const tip=at(p,south,u,1.38);
        k.box(tip,1.29,3.12,y-.84,.74,H.bronze,south);
        pendant(k,at(tip,south,0,.89),y-.68,y-8.9,.87,south);
      }
    }
    const gate=threshold(k,'p-dead-vault',2);
    gateway(k,gate,11.18,15,2.16,1.74);
    clock(k,at(gate.p,gate.a,0,1.19),12.41,2.72,gate.a,true);
    pile(k,[-97.81,91],-east,5,2,true);
    for(const x of [-74,-46]) {
      // Double-sided cancellation desks. Frame the back as well,
      // since the route from the sorting hall comes in behind them.
      const q=[x,73.45];
      for(const s of both)pier(k,at(q,0,s*3.46),0,1.04,2.02,5.71);
      k.box(q,6.7,1.09,0,5.68,H.stone);
      solid(k,q,6.74,1.89,0);
      course(k,q,0,5.68,8.19,2.33,.52);
      k.box(at(q,0,0,-.68),5.55,.34,.61,4.48,H.pale);
      wheel(k,at(q,0,0,-.89),2.83,1.88,south,18);
      rack(k,[x,74.44],0,5.52,4.51,0,5,4,x===-74?5:6);
      pile(k,[x,76.56],0,3,2);
    }
    const posts=arcade(k,[-101.6,93],-east,2,10.7,13.24);
    for(const [i,q] of posts.entries())rack(k,at(q,-east,0,1.17),-east,7.61,5.76,0,7,4,7+i);
    for(const s of both)broken(k,[-101.6,93+s*10.7],s*east,13.24,4.43);
    const y=15.13;
    for(const s of both){
      const f=at(gate.p,gate.a,s*5.59);
      k.box(f,1.66,1.73,8.17,6.31,H.marble,gate.a);
      course(k,f,gate.a,14.41,2.23,2.67,.72);
      pinnacle(k,f,y,.93,gate.a);
    }
    arc(k,gate.p,gate.a,8.54,5.86,6.98,.37,2.38,H.brass);
    obelisk(k,[-44,103],8.46,2.1);
    for(const x of [-91,-68,-51])spill(k,[x,105.958],x*.146);
    letters(k,[-95.765,91.273],east+.093,.017,.947);
    postmarks(k);
  },

  'lost-post-vault'(k) {
    const p=[-72,158];
    for(let i=-4;i<=4;i++){
      const t=180+i*29, q=polar(p,11.66,t),a=rad(t);
      const posts=2;
      solid(k,at(q,a,0,-.2),5.46,.76,a);
      archive(k,at(q,a,0,.72),a,i%2?5.15:6.24,i+5);
      for(let j=-posts;j<=posts;j++){
        const f=at(q,a,j*1.29,-.28);
        k.drum(f,.095,0,8.1,H.bronze,8);
      }
      const half=rad(14.5);
      for(const s of i===-4?[-1,1]:[1])
        column(k,at(q,a,s*11.66*Math.tan(half)),8.1,.41,0,a+s*half);
      k.box(q,6.24,1.2,8.06,.49,H.brass,a);
      k.box(q,6.27,1.3,8.55,.33,H.pale,a);
      archTop(k,q,a,6.04,10.72,.77,1.94,.63);
      course(k,q,a,10.66,6.36,1.27,.52);
      for(const s of both)k.box(at(q,a,2.76*s),.54,.77,8.85,1.98,H.pale,a);
      arc(k,p,a-east,11.19,11.68,4.18,.25,.39,H.bronze,16,90,11);
      if(i%2){
        const dial=at(q,a,0,1.176);
        rod(k,at(q,a,0,.372),dial,8.177,8.177,.136,H.bronze);
        hoop(k,dial,7.948,.237,.067,.079,H.brass,a,0,360,12);
        clock(k,dial,6.921,.877,a,false,i*59,163);
      }
      // The inward end of each rib rests on the common roof ring.
      if(Math.abs(i)===2){
        pile(k,at(q,a,0,3.05),a,2,2,true);
        letters(k,at(q,a,0,4.125),a+.476,.012,.83);
      }
    }
    k.ring(p,3.51,.6,14.88,.43,H.brass,0,360,32);
    k.ring(p,3.07,.23,15.31,.19,H.gold,0,360,32);
    k.ring(p,7.14,.13,.019,.005,H.brass,0,360,48);
    rose(k,p,6.5,12);
    waxSeal(k,p,south,1.84);
  },

  'pendulum-sorting-hall'(k) {
    // The keystone holds the pin directly above the crossing. The
    // side clocks and the two jambs share the roof's open crown.
    const gate=threshold(k,'p-hall-ring',8.6),{p,a}=gate,f=axes(p,a);
    const hub=[-9,-18];
    const rib=q=>{
      const r=len(hub,q),bearing=angle(hub,q);
      const cut=Math.asin(3.1/r)*180/Math.PI;
      arc(k,hub,bearing,21.45,r,7.84,.59,.74,H.pale,cut,90,16);
      arc(k,hub,bearing,21.45,r-.51,7.33,.17,.61,H.brass,cut,90,16);
    };
    opening(k,gate.route,p,a,20);
    for(const s of both){
      const q=f(s*10);
      pier(k,q,a,3.96,5.83,13.86);
      k.box(q,3.32,4.59,13.76,10.13,H.marble,a);
      for(const v of both){
        column(k,f(s*8.84,v*2.42),13.28,.61,0,a);
        k.box(f(s*10,v*2.34),1.67,.57,13.93,9.23,H.pale,a);
      }
      course(k,q,a,23.72,4.34,6.22);
      pinnacle(k,q,24.38,1.41,a);
      rib(q);
      // The final two sorting desks stand against the tower feet.
      // Face their counters down the approach, clear of the pendulum.
      const desk=f(s*10,3.84),label=s<0?11:12;
      rack(k,desk,a,4.09,5.03,0,4,4,label);
      const table=at(desk,a,0,1.18);
      k.box(table,4.19,1.27,0,1.08,0x533728,a);
      k.box(table,4.33,1.47,1.08,.149,H.brass,a);
      solid(k,table,4.35,1.47,a);
      for(const offset of [-1.462,0,1.462]){
        const front=at(table,a,offset,.659);
        k.box(front,1.08,.071,.177,.736,H.wood,a);
        k.box(at(front,a,0,.057),.311,.111,.528,.093,H.brass,a);
      }
      parcel(k,at(table,a,s*1.256),a,1.227,1.03,true,true);
      letters(k,at(table,a,-s*.853,.09),a-.21*s,1.227,.859,4);
    }
    archTop(k,p,a,20,23.75,4.41,9.56,3.11);
    arc(k,p,a,13.47,8.87,9.43,.47,5.21,H.brass);
    course(k,p,a,23.69,22.12,5.81);
    k.box(p,3.13,3.76,21.03,2.71,H.bronze,a);
    const dial=f(0,3.44);
    rod(k,p,dial,23.73,23.73,1.52,H.iron);
    clock(k,dial,23.73,4.05,a,false,319,60);
    arc(k,dial,a,23.73,4.77,4.77,.55,1.43,H.marble);
    k.ring(hub,3.72,1.12,28.12,1.11,H.marble,0,360,32);
    k.ring(hub,3.84,1.39,29.23,.19,H.brass,0,360,32);
    motion(k,p,21.61,a,'swing',.81,()=>weight(k,p,21.61,14.18,3.14,a),.11,.23);
    for(const s of [-1,1]){
      const q=[-9,-18+s*16],b=s<0?0:south;
      arch(k,q,13.27,17.82,2.67,b,0,2.33);
      archTop(k,q,b,13.27,19.21,2.31,8.27,2.31);
      for(const side of both){
        const post=at(q,b,side*6.635);
        k.box(post,2.24,2.71,9.88,9.56,H.marble,b);
        for(const t of both)column(k,at(post,b,1.1*side,t*.93),9.94,.42,0,b);
        k.box(at(post,b,1.09*side),.53,1.94,10.63,7.84,H.pale,b);
        course(k,post,b,19.12,2.93,3.09);
        pinnacle(k,post,19.78,1.15,b);
      }
      course(k,q,b,19.12,13.44,3);
      k.box(q,3.92,2.23,19.78,2.18,H.stone,b);
      course(k,q,b,21.87,4.62,2.84);
      rib(q);
      rod(k,q,at(q,b,0,2.5),18.77,18.77,.75,H.iron);
      wheel(k,at(q,b,0,1.97),18.77,4.13,b,24);
      clock(k,at(q,b,0,2.48),18.77,2.85,b);
      // IX and X sit inside the arches, behind the pneumatic chutes.
      // The brass elbows feed the same numbered bay on either side.
      const casework=at(q,b,0,.39),chest=at(q,b,0,2.9);
      rack(k,casework,b,9.58,6.72,0,8,6,s<0?9:10);
      chute(k,chest,b);
      for(const hand of both){
        const tap=at(chest,b,1.87*hand);
        const elbow=at(casework,b,hand*3.593,1.271);
        const inlet=at(casework,b,hand*3.593,.416);
        rod(k,tap,elbow,3.91,3.91,.287,H.brass);
        rod(k,elbow,inlet,3.91,3.91,.291,H.bronze);
        orb(k,elbow,3.91,.344,b,H.gold);
        hoop(k,at(inlet,b,0,.198),3.91,.493,.171,.201,H.brass,b,0,360,16);
      }
      for(const x of [-29,-18.63])sack(k,[x,-18+s*12]);
    }
    pile(k,[-25,-32],0,3,3);
    spill(k,[-24.72,-30.27],-.141);
    const c=[-14,-18];
    for(const r of [7.77,10.93,12.08])k.ring(c,r,.14,.029,.009,H.bronze,0,360,56);
    for(const s of both){
      const q=[-14,-18+s*9.07];
      k.ring(q,1.67,.16,.03,.009,H.brass,0,360,24);
      for(let i=0;i<3;i++)k.box(q,2.7,.16,.041,.006,H.bronze,i*Math.PI/3);
    }
    for(let i=0;i<60;i++){
      k.bar(polar(c,i%5?10.17:9.47,i*6),polar(c,10.86,i*6),.18,.029,.01,H.brass);
    }
  },

  'pigeonhole-ridge'(k) {
    // The central upper arcade steps down into two open receiving
    // platforms. Alternating racks and pneumatic chutes occupy the
    // same bays as the clocks. Keep both ends short of the bridges.
    const sill=13.17;
    const walk=sortingWalk(k,{centre:[54.7,93],radius:32.3,start:-35.4,end:35.4,
      count:5,sill,depth:4.577,upper:[1,4],figures:[0,3]},messenger);
    for(const [i,bay] of walk.entries()){
      const {f,a,high,head}=bay;
      if(i%2){
        rack(k,f(0,.141),a,5.717,5.098,0,6);
        pile(k,f(i===1?.786:-.917,1.763),a,2,i===1?3:2,true);
        sack(k,f(i===1?-2.133:2.047,1.816),a);
        departure(k,bay,sill-.934,i===1?3.442:4.771,1.492,i*67);
      }else{
        chute(k,f(0,.076),a);
        pile(k,f(i===4?-1.63:1.376,1.774),a,2,2);
      }
      freight(k,bay,sill,(i+2)%5);
      if(high)departure(k,bay,head-.412,4.006+.23*i,i===2?1.733:1.244,60*i);
    }
    const end=[88,78];
    chute(k,end,east);
    rack(k,at(end,east,4.82),east,4.11,4,0,4,4);
    pile(k,at(end,east,3.05,2.1),east,2,2);
    spill(k,[53.9,88.913],.523);
    const bays=belfry(k,[64,94],south,4,10.8,12.43);
    for(const [i,q] of bays.entries()){
      const pin=at(q,south,0,-1.1);
      for(const s of both){
        const d=at(q,south,s*4.39,-.61);
        rod(k,d,at(pin,south,s*1.19),12.41,14.11,.32,H.bronze);
      }
      k.box(pin,2.94,1.48,12.42,2.18,H.pale,south);
      rod(k,pin,at(pin,south,0,1.22),14.46,14.46,.65,H.bronze);
      wheel(k,at(pin,south,0,1.22),14.46,2.81,south,18);
      rack(k,at(q,south,0,1.12),south,7.2,6.4,0,6);
      pile(k,at(q,south,0,3.23),south,3,2);
      numeral(k,at(q,south,0,13),10-i,3.6,east,.029,H.brass);
    }
  },

  'dispatch-ring'(k) {
    dispatch(k);
    const {x,z,outline}=k.part,c=[x,z],pivot=[x,z-6];
    socket(k,pivot);
    tracks(k,pivot);
    fallen(k,pivot);
    outcrop(k,c,outline,-2.31,17);
    balconies(k,c);

    // Place the cases, parcel return and projecting bays square to the
    // actual facets. Keep the two angled stair mouths completely open.
    const edge=(i,t,inset=0)=>{
      const from=outline[i],to=outline[(i+1)%outline.length];
      const a=angle(from,to),p=at(lerp(from,to,t),a,0,inset);
      return {p,a};
    };
    const {p:q,a}=edge(2,.74,4.18);
    chute(k,q,a);
    for(const s of both){
      pile(k,at(q,a,s*5.46),a,2,2);
      sack(k,at(q,a,s*3.45,2.02),a);
    }
    for(const [i,t,w] of [[4,.36,3],[5,.73,2],[0,.73,2]]){
      const {p:v,a}=edge(i,t,3.1);
      pile(k,v,a,w,2,i===5);
      sack(k,at(v,a,1.13,1.89),a);
    }
    // The brackets bear directly on each flat face of the plinth.
    for(const [i,t] of [[5,.73],[0,.73],[1,.31],[2,.74],[4,.36]]){
      const {p:h,a}=edge(i,t);
      const q=at(h,a,0,-1.13);
      k.footing(q,6.31,3.44,3.27,a);
      course(k,q,a,-.03,6.65,3.88,.61);
      if(i===1)remnant(k,q,a);
      for(const s of both){
        rod(k,at(h,a,1.42*s,2.51),at(q,a,1.42*s),-8.24,-2.92,.98,H.stone);
        if(i!==1)parcel(k,at(q,a,1.21*s),a,.58,2.12,i===5);
      }
      if(i!==1)rail(k,at(q,a,-3,-1.52),at(q,a,3,-1.52),.58,.94);
    }
    for(const [i,t] of [[7,.18],[7,.82],[0,.31],[1,.76],[3,.23],[4,.78],[5,.3]]){
      const {p,a}=edge(i,t);
      hangingBay(k,p,a+south,10+i%4,1.41);
    }
  },

  'express-pier'(k) {
    express(k);
    for(const s of [-1,1]){
      // End before the swept volume of the two departure gears.
      const q=[s<0?191.72:197,-124+s*14.39];
      belfry(k,q,s<0?0:south,2,8.35,12.45);
      const r=at(q,0,8.35/2);
      pile(k,at(r,0,0,-s*1.9),s<0?0:south,3,2);
    }
    spill(k,[197.255,-113.742],.902);
    chute(k,[184.16,-129.4],-east);
    rose(k,[202,-124],10,12);
    k.ring([202,-124],11.13,.27,.029,.006,H.brass,0,360,48);
  },
};

export const roads={
  'p-min-bag':(k,b)=>crown(k,b,.27),
  'p-bag-dead'(k,b) {
    for(const [t,s] of [[.25,1],[.69,-1],[.87,-1]]){
      const {p,a,y}=station(b,t),q=at(p,a,(b.w+1.18)*s);
      // The old bundles stood in the passage. Recess each stack on
      // an external bracket, its front edge keyed to the parapet.
      stanchion(k,q,a,y,2.34,3.37);
      k.box(q,2.63,3.65,y,.49,H.pale,a);
      parcel(k,q,a-s*east,y+.49,1.96);
      parcel(k,q,a-s*east,y+1.82,1.51,true);
    }
  },
  'p-bag-hall':(k,b)=>crown(k,b,.69),
  'p-dead-ridge'(k,b) {
    const {p,a,y}=station(b,.5),L=b.s1-b.s0-8;
    k.box(p,b.w*2+4.52,L+1.65,y+9.78,.84,H.stone,a);
    k.box(p,b.w*2+4.79,L+1.93,y+10.62,.24,H.pale,a);
    for(const s of [-1,1]){
      for(let i=0;i<=8;i++){
        const centre=at(p,a,0,(i/8-.5)*L);
        if(s===1)opening(k,b,centre,a,2*(b.w+1.15));
        const q=at(centre,a,s*(b.w+1.15));
        stanchion(k,q,a,y,2.18);
        column(k,q,9.8,.67,y,a);
        if(i===8) continue;
        const t=at(q,a,0,L/16);
        rack(k,t,a+east*s,L/8-2.08,5.66,y,6,5);
        k.box(t,1.34,L/8,y-.43,.43,H.base,a);
        clock(k,t,y+8.42,1.64,a+east*s);
      }
    }
    for(let i=0;i<5;i++)numeral(k,at(p,a,0,L*(.4-i*.2)),i+2,2.24,a,y+.031);
  },
  'p-hall-ring'(k,b) {
    approach(k,b);
    postalArch(k,b);
  },
  'p-ridge-ring':approach,
  'p-ring-express'(k,b) {
    approach(k,b);
    crown(k,b,.69);
  },
};

// The two hanging lines carry the dispatch signal to the brass
// sockets under the ring. Space the links by length along each chain.
function cable(k,u,v,drop) {
  const span=len(u,v),a=angle(u,v),height=t=>-1.29-4*drop*t*(1-t);
  const arclength=[0];
  for(let i=1;i<=64;i++)
    arclength.push(arclength[i-1]+Math.hypot(span/64,height(i/64)-height((i-1)/64)));
  const n=2*Math.round(arclength[64]/2.45),step=arclength[64]/n;
  for(let j=1,i=0;i<n;i++){
    const s=(i+.5)*step;
    while(arclength[j]<s)j++;
    const t=(j-1+(s-arclength[j-1])/(arclength[j]-arclength[j-1]))/64;
    const q=lerp(u,v,t),tilt=Math.atan2((8*t-4)*drop,span);
    hoop(k,q,height(t),step*.712,step*.149,step*.192,i%4?H.iron:H.bronze,
      i%2?a+east:a,0,360,16,i%2?tilt-east:0);
  }
}

function signal(k) {
  const p=[92,-97],ring=k.c.lay.at('dispatch-ring');
  const a=angle(p,[ring.x,ring.z])-east,f=axes(p,a);
  const rim=Array.from({length:16},(_,i)=>f(16.6*Math.cos(i*Math.PI/8),10.2*Math.sin(i*Math.PI/8)));
  k.footing(p,24,9,4.1,a);
  k.slab(rim,-2.85,2.61,H.stone);
  k.slab(rim,-.24,.673,H.pale);
  k.record(p,33.2,20.4,-2.85,3.283,a,H.stone,'signal platform');
  k.slab(rim,-.87,.173,H.brass,rim.map(q=>lerp(p,q,1.024)));
  for(const [i,u] of rim.entries()){
    const v=rim[(i+1)%rim.length],r=angle(u,v);
    for(const t of [.25,.75])k.box(lerp(u,v,t),.493,.413,-.694,.454,H.pale,r);
  }
  outcrop(k,p,rim,-2.48,24);
  for(const s of both){
    const pierHead=f(s*11.08);
    pier(k,pierHead,a,4.37,5.17,16.41,.433);
    course(k,pierHead,a,16.84,4.83,5.42);
    obelisk(k,pierHead,8.44,2.42,a,17.5);
    rod(k,pierHead,f(8.32*s),16.04,16.04,.69,H.brass);
    const face=f(s*11.08,2.03);
    k.box(face,2.94,.76,3.23,10.32,H.stone,a);
    k.box(f(s*11.08,2.44),2.33,.176,3.61,9.1,H.shade,a);
    k.box(f(s*11.08,2.56),.218,.13,4.28,7.92,H.brass,a);
    orb(k,f(s*11.08,2.609),4.68,.628,a,H.gold);
    hoop(k,f(s*11.08,2.64),12.93,1.58,.281,.42,H.brass,a,0,360,24);
    clock(k,f(s*11.08,2.63),12.93,1.321,a,false,s===1?59:312,120);
    const index=s===1?5:4,t=s===1?.43:.142;
    const from=f(7.48*s,9.68);
    const b=ring.outline[index],c=ring.outline[index+1],bearing=angle(b,c);
    const heel=lerp(b,c,t),to=at(heel,bearing,0,-1.91);
    k.bar(f(s*7.48,6),from,1.73,-2.21,1.47,H.bronze);
    k.bar(at(heel,bearing,0,1.14),to,1.86,-2.21,1.47,H.bronze);
    for(const eye of [from,to]){
      k.drum(eye,.951,-2.398,1.934,H.iron,12);
      k.drum(eye,.942,-.464,.268,H.brass,12);
    }
    cable(k,from,to,s===1?8.31:5.89);
  }
  hoop(k,p,16.04,11.99,2.42,3.72,H.pale,a,-90,90,30);
  hoop(k,p,16.04,10.14,.721,4.06,H.bronze,a,-90,90,30);
  for(let i=-5;i<=5;i++){
    const t=rad(15*i);
    k.section(p,a,[[9.6,-.018],[11.92,-.031],[11.92,.031],[9.6,.018]].map(
      ([r,v])=>[r*Math.sin(t+v),16.04+r*Math.cos(t+v)]),3.97,H.marble);
  }
  rod(k,p,p,24.71,25.88,.52,H.bronze);
  rod(k,p,p,6.67,7.36,.52,H.bronze);
  armillary(k,p,16.04,8.83,a);
  orb(k,p,6.94,.64,a,H.brass);
  for(let j=-3;j<4;j++){
    const point=i=>f(16.14*Math.sin(i*Math.PI/14),9.87*Math.cos(i*Math.PI/14));
    rail(k,point(j),point(j+1),.433,1.26);
  }
}

export function beyond(k) {
  signal(k);
  for(const [x,z,a] of [[13,-141,-.42],[-183,-53,1.14],[-111,133,-2],[28,43,.42],[203,-53,1.15]]) {
    const p=[x,z];
    k.footing(p,34,10,1.22,a);
    for(const u of [-15.84,-5.28,5.28,15.84]){
      const q=at(p,a,u);
      k.box(q,2.81,10.1,-21,20,H.base,a);
      k.box(q,3.15,10.58,-7.8,.88,H.pale,a);
      const foot=box2(q,4.23,11.14,a);
      k.slab(foot,-21.69,1.08,H.stone);
      outcrop(k,q,foot,-21.47,6.4+2.17*Math.cos(u+x));
    }
    for(const u of [-10.56,0,10.56]){
      const q=at(p,a,u);
      hoop(k,q,-6.64,5.91,1.79,9.71,H.stone,a,-90,90,14);
      hoop(k,q,-6.64,4.42,.41,10.18,H.pale,a,-90,90,14);
    }
    k.box(p,36,11,0,2.2,H.stone,a);
    const bays=arcade(k,p,a,3,10.56,15.1,2.2);
    for(const [i,q] of bays.entries()){
      if(i===1) {
        rod(k,q,q,15.93,23.72,.44,H.bronze);
        clock(k,at(q,a,0,.94),18.66,5.37,a);
        weight(k,q,15.81,7.84,2.38,a);
      } else {
        const r=at(q,a,0,-1.07);
        wheel(k,r,17.73,5.14,a,26);
        glass(k,q,2.2,9.84,2.28);
      }
    }
  }
}
