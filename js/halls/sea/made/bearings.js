// Brass survey lamps for Three Signs. The engraved face already shares
// a bearing with the mark in the floor. Build the gearing in that frame.
import { at, polar, rad } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { offshore } from './clearance.js';
import { B, F, W, curve, fire, place, rivet, shade } from './parts.js';

const { PI, sin, cos }=Math;
const brass=B('aged'), bright=B(), oxide=['brass',[.19,.28,.235]], dark=F('black');

// The survey crew's cutter has dragged its chain between two
// approaches to the table. Moor it by the stem, just off the coping.
WORKS.soundingBoat=k=>{
  const table=k.c.lay.P.find(v=>v.id==='sighting-table'), centre=[table.x,table.z];
  const p=polar(centre,44.6,119), a=rad(119-180), pin=polar(centre,35.7,106);
  const stations=curve([[-9,.06,3.91],[-7,1.64,2.96],[-4,2.76,2.21],
    [1,3.21,1.96],[5,2.95,2.16],[8,2.63,2.83],[9,2.34,3.18]],4);
  if(!offshore(k.c.lay,pin,1.61)||
    stations.some(([u,w])=>!offshore(k.c.lay,at(p,a,0,u),w+1.28))) return;
  const boat=k.warp({o:[p[0],-.23,p[1]],a,pitch:-.157,roll:-.082});
  const P=place(boat,p,a), last=stations.length-1;
  const side=(i,f,s,d=0)=>{
    const [u,w,H]=stations[i], beam=w*(.12+.88*Math.sin(f*1.86));
    return P(s*(beam+d),-2+(H+2)*f,u);
  };
  const wood=W('oak'), tar=W('tar'), pine=W('timber');
  for(const s of [-1,1]){
    for(let j=0;j<10;j++) {
      const band=j===5||j===8, d=band?.11:0;
      const colour=band?tar:shade(wood,.65+.24*Math.sin(j*5));
      boat.sheet(stations.map((_,i)=>[side(i,j*.1,s,d),side(i,(j+.993)*.1,s,d)]),
        colour,{both:true,along:true});
    }
    for(let i=1;i<=last;i+=2) {
      const rib=Array.from({length:7},(_,j)=>side(i,.26+j*.123,s,-.11));
      boat.beam(rib,.24,.26,pine,{up:[-sin(a),0,cos(a)]});
    }
    boat.beam(stations.map((_,i)=>side(i,1,s)),.35,.19,tar);
    boat.beam(stations.map((_,i)=>side(i,.947,s,.082)),.077,.083,brass);
    for(const i of [4,8,12,16,20]){
      const v=side(i,.84,s);
      boat.tube([v,side(i,1,s,.31)],.126,pine);
    }
  }
  // Stern board, stem and the transversely planked sole.
  boat.sheet(Array.from({length:11},(_,i)=>[-1,1].map(s=>side(last,i*.1,s))),
    pine,{both:true});
  boat.beam([P(0,-1,-8.8),P(0,4.36,-9.13)],.35,.46,tar,{up:[cos(a),0,sin(a)]});
  for(let i=1;i<last;i++) {
    const [u,w]=stations[i], next=stations[i+1][0];
    boat.box(at(p,a,0,(u+next)/2),1.77*w,next-u-.017,.76,.14,shade(pine,.91+.09*sin(i)),a);
  }
  for(const i of [5,10,15,20]){
    const v=side(i,.81,1), q=side(i,.81,-1);
    boat.beam([q,v],.61,.18,wood);
  }
  for(const t of [-1,1]){
    const foot=P(.57*t,.86,.7*t), top=side(t===1?14:11,.97,t);
    const eye=[top[0]+.5*t,top[1]+.46,top[2]+.4*t];
    boat.spindle(foot,eye,[[.072,0],[.068,.7],[.19,.76],[.19,.97],[0,1]],pine,{n:8});
  }
  const ring=boat.moved(P(0,3.37,-9.1));
  boat.tube([P(-.39,3.43,-9),P(0,3.38,-9.4),P(.39,3.43,-9)],.14,F('rust'));
  k.drum(pin,.66,-1.9,3.13,tar,10,.52,a);
  for(const h of [.12,.73,1.08]) k.drum(pin,.63,h,.14,F('rust'),12);
  WORKS.chain(k,[ring[0],ring[2]],pin,ring[1],.91,1.24,.35);
  for(const v of [-7,0,7]){
    const q=at(p,a,0,v);
    (k.c.wet??=[]).push([...q,4.6]);
    k.c.sea?.shadow(...q,5,6,-a);
  }
  k.c.sea?.shadow(...pin,2,2,0);
};

WORKS.pilotLens=(k,p,a)=>{
  const P=place(k,p,a);
  k.lathe(p,2.53,[[.11,0],[.24,.061],[.24,.102],[.17,.13],[.15,.22],[0,.26]],brass,{n:20});
  for(const s of [-1,1]){
    const rim=Array.from({length:24},(_,i)=>P(.424*cos(i*PI/12),2.03+.424*sin(i*PI/12),.427*s));
    k.tube(rim,.042,bright,{closed:true,n:6});
    fire(k,P(0,2.03,.45*s),.52,{reach:3.75,halo:.34,real:s>0});
  }
};

WORKS.surveyLamp=(k,p,a,order)=>{
  // Leave a full step around the stone foot for the operator at the crank.
  (k.fittings??=[]).push([...p,2.8]);
  const P=place(k,p,a), q=(u,v)=>at(p,a,u,v), forward=[-sin(a),0,cos(a)];
  const ring=(u,y,v,r,w,ink,side=false)=>{
    const rim=Array.from({length:32},(_,i)=>{
      const t=i*PI/16;
      return P(u+(side?0:r*cos(t)),y+r*sin(t),v+(side?r*cos(t):0));
    });
    k.tube(rim,w,ink,{closed:true,n:8});
  };
  // Fluted cap, breathing slots and a weather lip over the shutter.
  k.lathe(p,2.93,[[.28,0],[.36,.036],[.36,.067],[.29,.082],[.29,.205],[.35,.22],
    [.32,.262],[.2,.29],[0,.29]],brass,{n:40,lobes:20,flute:.036});
  for(let i=0;i<16;i++) {
    const t=a+2*PI*i/16;
    k.box(at(p,t,.298),.043,.052,3.023,.108,dark,t);
  }
  for(const s of [-1,1]){
    const v=s*.706;
    ring(0,2.29,v,.542,.046,brass);
    ring(0,2.29,v+.022*s,.508,.012,bright);
    for(let i=0;i<12;i++) {
      const t=i*PI/6;
      rivet(k,P(.636*cos(t),2.29+.636*sin(t),.594*s),forward.map(x=>x*s),.033,bright);
    }
    // Hinge on one edge, latch on the other. The shutters swing on
    // the same pins as the three cut-out signs in the inlay.
    for (const h of [2,2.44]) {
      k.box(q(-.535,v),.14,.082,h,.14,oxide,a);
      k.drum(q(-.606,v),.047,h-.036,.206,bright,12);
    }
    k.box(q(.587,v),.121,.09,2.18,.21,brass,a);
    k.box(q(.63,v),.17,.132,2.267,.052,bright,a);
    for(let j=0;j<order;j++) {
      const t=(j-(order-1)/2)*.105;
      k.box(q(t,v),.047,.062,1.7,.084,bright,a);
    }
    // Bronze trunnion, side bearing and two webs to the pedestal.
    k.spindle(P(s*.625,2.3),P(s*.914,2.3),[[.186,0],[.217,.31],[.217,.7],[.186,.92],[0,1]],oxide,{n:20});
    ring(s*.886,2.3,0,.145,.032,bright,true);
    for(const v0 of [-.134,.134]) {
      k.beam([P(s*.28,1.35,v0),P(s*.72,1.93,v0),P(s*.76,2.26,v0)],.087,.094,brass,{up:forward});
    }
  }
  // A hanging balance weight on the left. The folding handle and
  // toothed handwheel turn the sight from the right.
  k.tube([P(-.92,2.3),P(-.92,1.42)],.047,brass);
  k.lathe(q(-.92,0),1.1,[[0,0],[.132,.035],[.128,.26],[.076,.34],[0,.34]],bright,{n:12});
  k.spindle(P(.436,.98),P(.887,.98),[[.128,0],[.131,.4],[.069,.57],[.069,.87],[.115,.89],[.1,1]],brass,{n:12});
  ring(.838,.98,0,.283,.039,brass,true);
  for(let j=0;j<6;j++){
    const t=j*PI/3;
    k.tube([P(.838,.98),P(.838,.98+.285*sin(t),.285*cos(t))],.018,bright,{n:6});
  }
  k.spindle(P(.838,.98,.283),P(1.095,.98,.283),[[.044,0],[.064,.31],[.055,.95],[0,1]],W('tar'),{n:10});
  // Patinated casing and the inspection plate below the drum.
  k.lathe(p,.57,[[.604,0],[.55,.22],[.51,.55],[.469,.65]],shade(oxide,.8),{n:12,a});
  k.box(q(0,.55),.329,.061,.798,.238,brass,a);
  for(const s of [-1,1]) rivet(k,P(.112*s,.92,.582),forward,.026,bright);
  fire(k,P(0,2.29,.749),.63,{reach:4.6,halo:.33});
  fire(k,P(0,2.29,-.749),.4,{reach:3.9,halo:.28,real:false});
};
