// Brass survey lamps for Three Signs. The engraved face already shares
// a bearing with the mark in the floor. Build the gearing in that frame.
import { at } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { B, F, W, fire, place, rivet, shade } from './parts.js';

const { PI, sin, cos }=Math;
const brass=B('aged'), bright=B(), oxide=['brass',[.19,.28,.235]], dark=F('black');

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
  fire(k,P(0,2.29,.749),.48,{reach:4.35,halo:.28});
};
