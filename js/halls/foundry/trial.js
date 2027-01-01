// 10. The damaged launch assembly. The playable part is still flush
// to the east edge and the torn lengths turn away only beyond the lip.
import {made} from './made/made.js';
import {
  F,apron,at,frame,hoop,plinth,
  rod,routeGate,sides,solid,truss,
} from './works.js';
import {grille,hub,rails,run,tram} from './deck.js';
import {stock} from './forge.js';
import {suspended} from './wing.js';
import {vane} from './sky.js';
import {gallery,hook,trestle,walkway,works} from './yards.js';

function ballast(k,p,a,layers=3){
  plinth(k,p,a,5.6,4.71,.84);
  for(let j=0;j<layers;j++){
    const y=.84+1.02*j;
    k.box(p,4.98,3.98,y,1.02,F.iron,a);
    k.box(p,5.07,4.13,y+.83,.19,F.black,a);
    for(const s of sides)k.box(at(p,a,1.91*s),.33,4.41,y+.06,.91,F.bronze,a);
  }
  hoop(k,p,.84+1.02*layers,.83,.33,.47,F.steel,a,-90,90,12);
}

const tornRail=made('tornRail',function tornRail(k,p,s){
  // Two channels buckle in opposite directions after the last tie.
  // Build every flange between the same cross-sections, including
  // its twist, so there is no daylight at the joints of the web.
  const length=s===1?15.64:19.82;
  const profile=[[-.51,-.29],[.51,-.29],[.51,-.11],[.13,-.11],
    [.13,.26],[.49,.26],[.49,.43],[-.49,.43],[-.49,.26],[-.13,.26],[-.13,-.11],[-.51,-.11]];
  const point=t=>{
    const x=p[0]+length*(t-.23*t*t*t),z=p[1]+s*(1.4*t*t+1.2*t*t*t);
    const y=.26+s*(6.27*t*t*t+1.84*t*t);
    return [x,z,y];
  };
  const slice=t=>{
    const [x,z,y]=point(t),a=1.31*s*t*t;
    return profile.map(([u,v])=>[x,k.y+y+v*Math.cos(a)+u*Math.sin(a),z+u*Math.cos(a)-v*Math.sin(a)]);
  };
  let prev=slice(0);
  for(let i=1;i<=13;i++) {
    const next=slice(i/13);
    for(let j=0;j<profile.length;j++){
      const l=(j+1)%profile.length;
      k.batch.face([prev[j],next[j],next[l],prev[l]],j===6?F.steel:j%3?F.iron:F.bronze);
    }
    const [x,z,y]=point((i-1)/13),[u,v,h]=point(i/13);
    k.record([(x+u)/2,(z+v)/2],Math.hypot(x-u,z-v,y-h),.91,(h+y-.68)/2,.68,
      Math.atan2(v-z,u-x),F.iron,'sheared rail',Math.atan2(h-y,Math.hypot(x-u,z-v)));
    prev=next;
  }
  for(const idx of [[0,1,2,11],[10,3,4,9],[8,5,6,7]])k.batch.face(idx.map(i=>prev[i]).reverse(),F.copper);
  // The torn cross cable remains anchored to the first and last tie.
  const start=point(.08),end=point(.89);
  let q=start;
  for(let i=1;i<=7;i++){
    const v=i/7,u=start.map((x,j)=>x+(end[j]-x)*v);
    u[2]-=3.97*Math.sin(v*Math.PI);
    rod(k,q.slice(0,2),u.slice(0,2),q[2],u[2],.137,F.copper);
    q=u;
  }
});

// the blast is led away under the deck through four of these
const vent=made('vent',function vent(k,q){
  k.ring(q,2.97,.28,.027,.014,F.black,0,360,32);
  k.ring(q,2.48,.23,.031,.014,F.bronze,0,360,32);
  k.drum(q,2.13,.023,.011,F.lead,12);
  k.drum(q,1.16,.034,.012,F.iron,12);
  for(const d of sides)k.box([q[0]+d*1.58,q[1]],.42,1.26,.034,.01,F.steel);
});
const wreck=made('wreck',function wreck(k,p){
  k.box(p,9.4,3.6,0,.4,F.iron);
  for(const s of sides)k.box([p[0]+s*3.2,p[1]],2.1,2.6,.4,1.3,F.black);
});

function prototype(k) {
  const p=[132,-62];
  for(const s of sides){
    const q=at(p,0,18.25*s);
    k.y-=.039;apron(k,q,0,7.26,11.73,9);k.y+=.039;
  }
  frame(k,p,0,36.5,22,3.54,6.8);
  suspended(k,p,0,19.84,14.22,{open:true,flap:true,metal:F.bronze,edge:F.steel});
  // The visible bearing is fixed to the lift block. Both wing roots
  // move on the horizontal axis normal to the hanging frame.
  hoop(k,p,19.84-.732*14.22,2.23,.41,1.07,F.copper,0,0,360,22);
  for(const s of sides)rod(k,[132+s*.41,-62],[132+s*1.61,-62],9.43,10.91,.44,F.steel);
  rails(k,[101,-32],[168.96,-32],6.84);
  // What is left of an earlier trial, dragged to the south edge.
  solid(k,[132,-4.9],9.4,3.6);
  wreck(k,[132,-4.9]);
  for(const s of sides){
    const z=-32+s*3.42;
    k.box([169,z],1.14,1.67,-.29,.93,F.iron);
    solid(k,[169,z],1.14,1.67);
    tornRail(k,[169.12,z],s);
    for(const x of [118,146]){
      const q=[x,-32+11*s];
      vent(k,q);
    }
    grille(k,[132,-32+16*s],0,11.87,5.93);
  }
}

export const trial={
  folder:'the-warrant',
  rooms:{
    'trial-hangar'(k){
      routeGate(k,'p-th-wt',8.81,false,15.06,true);
      gallery(k,[-184,-139],0,3,11.64,16.21,true);
      for(const x of [-184,-172.36])stock(k,[x,-133],0,6.73,'scrap');
      grille(k,[-171,-119],Math.PI/2,13,5.9);
      ballast(k,[-199,-114],0,2);
    },
    'wind-tunnel-deck'(k){
      for(const x of [-154,-138,-122]){
        frame(k,[x,-20],Math.PI/2,32,16,2.38,2.8);
        for(const z of [-36,-4])vane(k,[x,z],0,17.76,1.68,true);
      }
      for(const z of [-36,-4])truss(k,[-138,z],0,32,16,1.76);
      grille(k,[-138,-20],0,27.6,9.26);
      // the model that they blow on
      suspended(k,[-138,-20],Math.PI/2,13.8,6.9,{open:true});
    },
    'ballast-walk'(k){
      for(const x of [-92,-82,-62,-52])ballast(k,[x,110],0);
      for(const x of [-73,-64])ballast(k,[x,78],0,2);
      run(k,'p-bal-cat',19.71);
      hub(k,10.69,{steel:true,core:false});
    },
    'prototype-vault'(k){
      for(const x of [-79,-61])ballast(k,[x,161],0,2);
      frame(k,[-70,168],0,12,10.16);
      hook(k,[-70,168],0,8.79,5.26);
      grille(k,[-70,157],0,10.26,4.83);
    },
    'anemometer-spur'(k){
      for(const s of sides){
        const q=[-12,-16+s*14.22];
        plinth(k,q,0,5.42,5.31,1.73);
        k.drum(q,.76,1.73,7.86,F.bronze,8,.49);
        vane(k,q,0,9.59,3.57,true);
      }
      grille(k,[-12,-16],0,25.06,9.51);
      for(const z of [-7,-25])stock(k,[-30,z],0,4.12,'scrap');
    },
    'catapult-ramp'(k){
      run(k,'p-bal-cat',25,true);
      run(k,'p-cat-deck',20.15);
      hub(k,8.74,{steel:true});
      for(const x of [53,79])ballast(k,[x,91],0);
      stock(k,[54,66],0,6.02,'scrap');
      routeGate(k,'p-cat-deck',6.72,false,15.17,true);
    },
    'broken-launch-deck':prototype,
    'bent-rail-tip'(k){
      grille(k,[206,-124],0,18.2,6.78);
      for(const z of [-112,-136])stock(k,[209,z],0,7.39,'scrap');
      ballast(k,[192,-134],0);
      frame(k,[221,-124],Math.PI/2,16,14.11);
      suspended(k,[221,-124],Math.PI/2,12.26,5.34,{open:true});
    },
  },
  roads:{
    'p-th-wt':walkway,
    'p-wt-bal':walkway,
    'p-wt-anem'(k,b){walkway(k,b);trestle(k,b,.58,13.5);},
    'p-bal-anem':walkway,
    'p-bal-cat':tram,
    'p-anem-deck':walkway,
    'p-cat-deck':tram,
    'p-deck-tip':walkway,
  },
  views:{
    'trial-hangar':[[-8,-4,-137,8,11],[-152,23,[-184,9,-124],42,51]],
    'wind-tunnel-deck':[[-6,1,-90,7,11],[-76,19,[-138,10,-20],49,53]],
    'ballast-walk':[[-7,-3,-109,10,10],[-142,23,[-70,4,94],52,52]],
    'prototype-vault':[[0,-6,180,9,9],[156,23,[-70,2,160],25,53]],
    'anemometer-spur':[[-6,0,-96,8,11],[-62,19,[-12,9,-16],45,52]],
    'catapult-ramp':[[-8,2,-56,8,11],[-22,21,[66,5,78],49,52]],
    'broken-launch-deck':[[-3,8,-12,4,12],[-24,23,[138,11,-35],69,52]],
    'bent-rail-tip':[[0,4,-76,8,10],[-51,21,[206,9,-124],42,52]],
  },
  back(k){
    works(k,[-178,-175],0,{bays:4,h:28,y:-3,kind:'stacks'});
    works(k,[-207,-14],-Math.PI/2,{bays:4,h:35,y:-5,kind:'loft'});
    works(k,[-143,123],-Math.PI/2,{bays:4,h:25,y:-10,kind:'stacks'});
    works(k,[33,146],Math.PI,{bays:4,h:37,y:-9});
    works(k,[88,-113],0,{bays:5,h:34,y:-12,kind:'loft',stacks:3});
  },
};
