// The open pointers must still cast the pair of calculated shadows.
// The engraved face therefore has no raised work at their meeting point.
import { at, gear, hoop, motion, polar, rad } from '../../hours/kit.js';
import { C, S } from '../flora.js';
import { loop, path, stud, upright } from './metalwork.js';

const {PI,cos,sin}=Math;

// A full-size sister of the paired gnomons, silhouetted behind the court.
// The openwork sights shrink towards the tip between the two straight rails.
export function sight(k,p,a,h) {
  // The giant remains a skyline marker. Its weathered open ironwork
  // lets the amber light through behind the two polished working sights.
  h*=.72;
  const U=upright(k,p,a,3,h-3),H=h-3;
  for(const s of S){
    const l=.29*s,finish=.2;
    k.section(p,a,[[l*H,3],[(l-s*.038)*H,3],[(finish-s*.012)*H,h],[finish*H,h]],2.36,C.iron);
    k.section(p,a,[[(l+s*.007)*H,3],[(l-s*.007)*H,3],[(finish-s*.006)*H,h+.81],
      [(finish+s*.006)*H,h+.81]],2.83,C.bronze);
    for(let j=1;j<20;j++){
      const v=j/20,x=l*(1-v)+finish*v;
      k.tube([U(x, v, 1.42/H),U(x-s*(j%5?.028:.056), v, 1.42/H)],.106,k.coat(C.copper),{n:4});
    }
  }
  for(const [v,r] of [[.18,.188],[.493,.128],[.697,.075],[.829,.058]]) {
    const x=.2*v+.011,b=at(p,a,x*H),y=3+H*v;
    hoop(k,b,y,H*r,H*r*.116,1.91,C.iron,a,0,360,32);
    hoop(k,b,y,H*r*.938,H*r*.037,2.23,C.bronze,a,0,360,32);
    if(v>.6) continue;
    for(const s of S){
      const u=at(b,a,s*r*.447*H);
      hoop(k,u,y,r*H*.466,r*H*.066,1.89,C.copper,a,0,360,21);
    }
    const R=H*r;
    k.spindle(U(x,v,-1.8/H),U(x,v,1.8/H),[[0,0],[.24*R,0],[.29*R,.24],[.29*R,.78],
      [.24*R,1],[0,1]],k.coat(C.brass),{n:18});
    stud(k,U(x,v,1.83/H),.177*R,k.paint('glass',v<.4?C.honey:C.lilac,.83),12);
    for(const s of S)k.tube([U(x,v,.009),U(x,v+s*r*.91,.009)],.29,k.coat(C.copper));
  }
  for(const [scale,d,y,b,c] of [[.646,8.39,2.27,.44,C.brass],[.61,8.56,2.74,.37,C.bronze],[.588,7,3.04,.41,C.copper]]) {
    k.box(p,h*scale,d,y,b,c,a);
  }
}

export function scale(k,q,s,tip) {
  const U=upright(k,q);
  // A solid cheek above the two apertures gives the shadow a continuous
  // point. The last cross section lands exactly on the surveyed tip.
  const x=(tip-9)*s;
  k.section(q,0,[[-.41*s,5.16],[2.03*s,5.16],[x,8]],.78,C.bronze);
  for(const d of S) {
    k.section(at(q,0,0,.407*d),0,[[-.29*s,5.24],[.791*s,5.24],[x,7.951]],.056,C.copper);
    k.tube([U(s*.824,5.2,.438*d),U(x,7.937,.438*d)],t=>.077-.043*t,k.coat(C.brass));
    for(let i=0;i<5;i++) {
      const t=i/5,base=U(s*(.79+.63*t),5.36+2.23*t,.446*d);
      stud(k,base,.073,k.coat(C.gold));
    }
  }
  for(const z of [-.311,.311]) {
    for(const [y,x,r] of [[2.43,.17,1.39],[4.37,.61,.82]]){
      const ring=t=>U(s*(x+r*cos(t)),y+r*sin(t),z);
      k.tube(loop(25,ring),.071,k.coat(C.brass),{n:6,closed:true});
      for(let j=0;j<6;j++)stud(k,ring(PI*j/3),.103,k.coat(C.copper));
    }
    for(const x of [-1.78,1.58]){
      k.tube([U(s*x,1.19,z),U(s*(tip-9),7.87,z)],.057,k.coat(C.brass));
    }
    k.tube(path(10,t=>U(s*(.94+1.24*t+.47*sin(t*PI)),5.04-3.29*t,z)),
      t=>.045+.069*sin(t*PI),k.coat(C.bronze));
  }
  // Equidistant marks along the sloping sight edge, below the tip.
  for(let j=1;j<=20;j++){
    const t=j/24,x=s*(-2.79*(1-t)+(tip-9)*t),h=1.09+6.84*t;
    k.tube([U(x,h,.343),U(x+s*(j%5?.187:.38),h-.12,.343)],.032,k.coat(C.gold),{n:4});
  }
  const b=at(q,0,s*.61);
  hoop(k,b,4.37,.432,.115,.43,s<0?C.brass:C.copper,0,0,360,22);
  stud(k,U(.61*s,4.37),.211,k.paint('glow',s<0?0xffac47:0xb67bff,.84));
  k.box(q,5.89,1.27,1.09,.19,C.iron);
  k.box(q,5.93,1.34,1.263,.059,C.brass);
  for(const u of [-2.09,1.977]) {
    const b=at(q,0,s*u);
    k.lathe(b,1.31,[[.807,0],[.83,.066],[.762,.146],[.541,.219],[.441,.491],[.278,.561]],
      k.coat(C.copper),{n:16,lobes:8,flute:.091});
    k.drum(b,.811,1.383,.08,C.brass,16);
  }
}

export function engraving(k,p,r) {
  const main=k.part.id==='sundial-court';
  const band=(ro,ri,h,c)=>k.ring(p,r*ro,(ro-ri)*r,h,.004,c,0,360,144);
  band(1,.728,.014,0x595452);
  band(.923,.738,.018,main?0x786955:0x443f3c);
  if(main) {
    // Plain, honed limestone receives both real shadows. The engraved
    // rays on the outer course are shaded cuts in the same stone.
    const face=(lo,hi,c)=>k.sheet(path(120,t=>[lo,hi].map(u=>k.v(polar(p,r*u,360*t),.018))),
      k.paint('mosaic',c),{uv:(_i,_j,q)=>[q[0],q[2]]});
    k.polygon(loop(120,t=>k.v(at(p,-t,r*.353),.018)),k.paint('mosaic',0xd7ccaf));
    face(.353,.698,0xbeb299);
    face(.698,.73,0x978974);
  } else band(.673,.347,.014,0x92846b);
  band(.98,.977,.019,C.brass);
  band(.902,.897,.021,C.bronze);
  band(.765,.758,.021,C.brass);
  band(.69,.681,.021,C.brass);
  band(.38,.374,.021,C.bronze);
  for(let j=0;j<12;j++) {
    const t=30*j+15;
    const pin=polar(p,r*.831,t);
    for(const [scale,w,c] of [[.034,.006,C.bronze],[.018,.016,C.brass]])k.ring(pin,r*scale,r*w,.027,.004,c,0,360,14);
    for(const s of S){
      // Solar rays undulate between the two inner circumferences.
      const point=(d,a)=>k.v(polar(p,r*(.391+.268*d),t+3*sin(d*PI)+s*a),.026);
      const edge=u=>(main?3.54:5.73)*(1-u)**.82+.04;
      const metal=main?k.paint('mosaic',s>0?0xa89878:0xd1bb8f):k.paint('inlay',s>0?0xae8041:0xe3bf78);
      k.sheet(path(10,u=>[point(u,0),point(u,edge(u))]),metal,
        {flip:s>0});
      const ring=k.paint('inlay',C.brass);
      k.sheet(path(9,u=>{
        const f=rad(t),x=s*r*(.044+.049*u),z=r*(.042*sin(PI*u)-.011);
        return [z,z+r*.005].map(v=>k.v(at(pin,f,x,v),.026));
      }),ring,{flip:s>0});
    }
  }
}

// At the Citadel the left and right instruments turn in opposite senses.
// Their dark limbs stay fixed on the shaft. The inclined bands carry the
// small orbiting beads and turn within the cradle's clear bore.
export function orrery(k,p,s) {
  // Both feet stay in their surveyed sockets. The arms flare outwards
  // above head height, giving each moving ring a clear span of its own.
  const a=PI/2,foot=p,offset=s*4.06,lean=4.1,colour=s<0?0xffaa48:0xba96ff;
  const glow=k.paint('glow',colour,.98);
  k.lathe(p,1.64,[[2.56,0],[2.63,.17],[2.38,.33],[2.13,.42],[1.81,.81],[1.49,1.42],[1.72,1.61],
    [2.11,1.94],[2.24,2.1],[2.26,2.37],[2.01,2.53],[0,2.53]],
    k.coat(C.iron),{n:36,lobes:12,flute:.095});
  for(const [r,y] of [[2.56,1.82],[2.05,2.12],[1.69,2.96],[2.28,3.86]])
    k.drum(p,r,y,.139,C.brass,24);
  p=at(foot,a,offset,lean);
  const U=upright(k,p,a);
  const fork=(t,e,z=0)=>{
    const rise=sin(PI*t/2),splay=rise*rise;
    return U(e*(1.61+3.76*rise**1.29)-offset*(1-splay),2.34+7.66*t,z-lean*(1-splay));
  };
  for(const e of S) {
    const arm=path(21,t=>fork(t,e));
    k.tube(arm,t=>.611-.251*t,k.coat(C.copper),{n:10,wide:1.19});
    for(const z of [-.49,.49]) {
      const tines=path(18,t=>fork(t,e,z));
      k.tube(tines,.093,k.coat(C.brass));
    }
    k.spindle(U(e*4.85,10),U(e*6.24,10),
      [[.41,0],[.49,.33],[.69,.42],[.72,.64],[.56,.73],[.42,.96],[.31,1],[0,1]],k.coat(C.brass));
    stud(k,U(e*6.24,10),.284,glow);
  }
  // Gilded struts carry the outboard side of the cradle back to its
  // heel. The polished bosses are visible from both galleries.
  for(const z of [-.71,.71]) {
    const elbow=fork(.54,s,z);
    const heel=U(s*-2.69,3.57,z-lean);
    const brace=path(15,t=>heel.map((v,i)=>v+(elbow[i]-v)*t-(i===1?.89*sin(t*PI):0)));
    k.tube(brace,t=>.21-.083*t,k.coat(C.bronze));
    stud(k,elbow,.31,k.coat(C.brass),10);
  }

  const ring=(radius,z,w,coat)=>k.tube(loop(64,t=>U(radius*sin(t),10+radius*cos(t),z)),w,coat,{n:7,closed:true});
  ring(5.24,0,.283,k.coat(C.iron));
  ring(5.32,.27,.085,k.coat(C.brass));
  ring(5.05,.212,.091,glow);
  // A gap in the scale behind each moving bead repeats the missing pin.
  hoop(k,p,10,4.78,.151,.66,C.brass,a,s<0?-71:100,s<0?260:431,56);
  for(let i=0;i<48;i++){
    const t=i*PI/24;
    const q=r=>U(r*sin(t),10+r*cos(t),.296);
    k.tube([q(i%4?5.17:4.98),q(5.44)],i%4?.044:.085,k.coat(C.brass),{n:5});
  }
  k.lathe(p,10,path(18,t=>[1.67*sin(PI*t),-1.67*cos(PI*t)]),k.paint('metal',s<0?0x654223:0x332447),{n:36});
  ring(1.74,0,.176,glow);
  ring(2.065,-.12,.052,k.coat(C.brass));
  for(const b of [a,a+PI/2])hoop(k,p,10,3.21,.156,.223,C.brass,b,0,360,48,.42*s);
  k.tube([U(-5.1,10),U(5.1,10)],.101,k.coat(C.brass));
  k.tube([U(0,5.1),U(0,14.9)],.087,k.coat(C.bronze));
  // Keep the corona clear of the dark disk and marks off the walking surface.
  motion(k,p,10,a,'turn',s*.193,()=>{
    for(const d of S)hoop(k,p,10,3.96+d*.271,.149,.201,d>0?C.gold:C.bronze,a+d*.56,0,360,54,d*.923);
    for(const d of S) {
      const q=at(p,a+.56,4.19*d);
      stud(k,k.v(q,10),.318,glow,12);
      k.tube([k.v(at(p,a+.56,3.78*d),10),k.v(q,10)],.091,k.coat(C.brass));
    }
  },s*.88);
  k.lustre(at(p,a,0,1.56),10,7.34,colour,.86);
}

// The spare winders in the hinge vault. Pitch radii of three and two
// metres put the 18-tooth wheel in mesh with both 12-tooth pinions.
export function windlass(k,p,s) {
  const speed=.143*s,y=2.24,colour=s<0?C.honey:C.lilac;
  motion(k,p,y,0,'turn',speed,()=>{
    gear(k,p,y,3.18,18,C.bronze);
    k.ring(p,2.58,.12,y+.182,.052,C.brass,0,360,32);
    for(let j=0;j<6;j++){
      const t=PI*j/3;
      for(const h of S) {
        k.tube(path(10,u=>k.v(at(p,t,.576*h*sin(PI*u),-.556-1.918*u),y)),.065,
          k.coat(C.brass),{n:5});
      }
    }
  });
  k.lathe(p,1.804,[[.829,0],[.847,.118],[.228,.207],[.213,.91],
    [.483,.968],[.528,1.11],[.402,1.26],[.149,1.42],[0,1.42]],k.coat(C.copper),{n:16});
  stud(k,k.v(p,3.241),.174,k.paint('glow',colour,.716));
  for(const t of S){
    const q=at(p,0,5*t),U=upright(k,q);
    k.drum(q,1.307,1.81,.261,C.iron,16,1.16);
    motion(k,q,y,0,'turn',-1.5*speed,()=>{
      gear(k,q,y,2.119,12,C.copper);
      k.lathe(q,2.28,[[.416,0],[.516,.212],[1.043,.283],[1.356,.43],[1.36,.58],
        [1.273,.676],[1.034,.78],[.92,1.04],[.867,2.38],[.961,2.61],
        [1.312,2.91],[1.414,3.08],[1.388,3.25],[1.212,3.37],[.779,3.45],[.642,3.66],[0,3.66]],
        k.coat(C.bronze),{n:24,lobes:12,flute:.038});
      for(const [r,h] of [[1.327,2.717],[1.27,2.93],[1.096,3.108],[1.222,5.047],[1.423,5.39]]){
        k.drum(q,r,h,.097,C.brass,24);
      }
      // The coloured tape follows the slots in a helical brass sleeve.
      for(const d of S){
        k.tube(path(42,v=>U(.994*sin(7*PI*v+d*PI/2),3.16+1.89*v,.994*cos(7*PI*v+d*PI/2))),
          d>0?.083:.113,k.coat(d>0?C.brass:C.copper),{n:6});
      }
      k.drum(q,.953,3.219,1.693,k.paint('cloth',s>0?C.plum:0xaf733c),24);
      for(let j=0;j<8;j++){
        const b=at(q,j*PI/4,1.034);
        k.drum(b,.097,5.565,.142,C.copper,6);
      }
      k.box(q,2.7,.492,5.86,.189,C.copper,PI/7);
      k.drum(at(q,PI/7,1.171),.146,5.87,.749,C.brass,10);
      stud(k,k.v(at(q,PI/7,1.171),6.612),.204,k.coat(C.iron));
    });
    k.drum(q,.391,5.98,.163,C.iron,14);
    stud(k,k.v(q,6.117),.233,k.paint('glow',colour,.77),12);
  }
}
