// 09. The last wing assembly is completed beneath the broken dome.
// The crane, furnace arch and dark exit all use the same through axis.
import {
  F,at,box2,frame,plinth,polar,
  rad,rod,routeGate,sides,truss,
} from './works.js';
import {channel,grille,hub,run,tram} from './deck.js';
import {fall,furnace,plume,stock} from './forge.js';
import {rulerHall} from './dome.js';
import {suspended} from './wing.js';
import {gallery,reserve,slotted,trestle,walkway,works} from './yards.js';

function bellows(k,p,a) {
  const t=(u,v=0)=>at(p,a,u,v);
  plinth(k,p,a,17.16,6.36,.87);
  k.box(p,16,5.36,.87,.53,F.copper,a);
  for(let j=0;j<10;j++){
    const b=j%2?.97:.86;
    k.slab(box2(p,b*15,b*5,a),1.4+j*.53,.54,j%2?F.rust:F.iron,box2(p,(1.83-b)*15,(1.83-b)*5,a));
    k.record(p,13.2,4.3,1.4+j*.53,.54,a,F.rust,'bellows fold');
  }
  k.box(p,15.64,5.12,6.68,.73,F.bronze,a);
  for(const s of sides){
    k.box(t(6.14*s),1.33,1.54,7.36,4.76,F.iron,a);
    k.box(t(6.14*s),1.63,1.73,10.72,.39,F.copper,a);
    for(const v of sides)k.box(t(5.7*s,v*2.46),.51,.62,1.36,5.34,F.bronze,a);
  }
  truss(k,p,a,13.59,11.44,1.68,2.11);
  rod(k,t(0,2.3),t(0,4.59),3.97,4.44,1.34,F.copper,2.06);
  plume(k,t(0,4.68),4.49,1.84,4.96);
}

function rotunda(k){
  hub(k,22.47,{steel:true,sectors:24,core:false});
  const p=[16,-142];
  // An immobile iron race, with wing-guard stations at either side.
  for(const [r,w] of [[14.44,.26],[7.61,.17],[5.58,.47]])k.ring(p,r,w,.029,.008,F.iron,0,360,64);
  for(const x of [8,24]){
    k.ring([x,-142],1.14,.18,.041,.009,F.bronze,0,360,24);
    k.drum([x,-142],.76,.032,.007,F.iron,12);
  }
  for(const a of [67,90,113,247,270,293])
    grille(k,polar(p,30,a),rad(a),7.42,4.16);
  rulerHall(k);
}

export const oria={
  folder:'the-citadel',
  rooms:{
    'turntable-entry'(k){
      routeGate(k,'p-te-cn',5.62,false,17.49);
      gallery(k,[-158,158],0,3,11.13,16.81);
      run(k,'p-te-cn',34.72);
      for(const x of [-169,-147])stock(k,[x,186],0,5.82,'ingots');
    },
    'crucible-nave'(k){
      gallery(k,[-36,187.21],0,3,20.58,23.86);
      for(const x of [-56.58,-36,-15.42]){
        if(x===-36){
          furnace(k,[x,185.81],Math.PI,.69,{pour:false});
          fall(k,[x,182.69],Math.PI,3.78,.03,.93,.37);
        }else furnace(k,[x,180.87],Math.PI,.74);
        channel(k,[x,x===-36?182.41:176.21],[x,159.8],1.46);
        grille(k,[x,166],Math.PI/2,6.29,4.83,true);
      }
      run(k,'p-te-cn',10,true);
      routeGate(k,'p-cn-bt',6.61,false,16.84,true);
    },
    'wing-assembly-loft'(k){
      for(const s of sides){
        const p=[96,94+s*16.84];
        frame(k,p,0,29.62,18.94);
        suspended(k,p,0,16.73,11.72,{state:'sewn'});
        grille(k,p,0,19,5.18);
      }
      routeGate(k,'p-wa-vault',6.3,false,10.63,true,1.88);
      hub(k,10.8,{steel:true});
    },
    'master-staple-vault'(k){
      reserve(k,[172,94],Math.PI/2,'ingots');
      for(const z of [86,102])stock(k,[164,z],0,5.28,'feathers');
      grille(k,[161,94],Math.PI/2,6.82,5.42);
    },
    'bellows-transept'(k){
      bellows(k,[-92,42],-Math.PI/2);
      bellows(k,[-39.5,40.28],Math.PI/2);
      hub(k,12.23,{steel:true,core:false});
      grille(k,[-46,39],Math.PI/2,14.71,4.13);
    },
    'west-dome-balcony'(k){
      routeGate(k,'p-wd-oria',13.56,false,19.62);
      grille(k,[-87,-53],Math.PI/2,18.16,6.05);
      gallery(k,[-104,-54],Math.PI/2,2,13.22,22.88);
      stock(k,[-95,-64],0,5.11,'feathers');
    },
    'oria-turntable':rotunda,
    'furnace-back-exit'(k){
      routeGate(k,'p-oria-back',5.22,true,16.44,true);
      gallery(k,[16,-254],0,3,14.78,18.46);
      for(const x of [2,30])reserve(k,[x,-244],0,'ingots');
      grille(k,[16,-240],Math.PI/2,9.37,4.72);
    },
  },
  roads:{
    'p-te-cn':tram,
    'p-cn-wa':slotted,
    'p-cn-bt':walkway,
    'p-wa-bt'(k,b){walkway(k,b);trestle(k,b,.34,14.64,true);},
    'p-bt-wd':walkway,
    'p-wa-oria'(k,b){
      walkway(k,b);
      for(const f of [.18,.43,.68])trestle(k,b,f,15.24);
    },
    'p-bt-oria'(k,b){slotted(k,b);trestle(k,b,.32,16.36);},
    'p-wd-oria':walkway,
    'p-oria-back':walkway,
  },
  views:{
    'turntable-entry':[[-8,0,-82,9,11],[-42,23,[-158,5,174],42,52]],
    'crucible-nave':[[6,-8,167,6,12],[161,19,[-36,12,170],56,52]],
    'wing-assembly-loft':[[7,4,18,5,11],[56,14,[96,15,92],52,52]],
    'master-staple-vault':[[-6,0,-90,9,9],[-110,22,[164,10,94],25,52]],
    'bellows-transept':[[6,-4,120,8,11],[126,21,[-65,13,42],54,52]],
    'west-dome-balcony':[[-4,5,-45,7,11],[-29,18,[-85,19,-54],45,52]],
    'oria-turntable':[[0,10,0,1,12],[-9,15,[16,32,-151],79,58]],
    'furnace-back-exit':[[0,7,0,10,11],[34,19,[16,17,-240],46,52]],
  },
  back(k){
    works(k,[-157,117],0,{bays:3,h:34,y:1,stacks:2});
    works(k,[-54,231],Math.PI,{bays:5,h:36,y:-4,kind:'pours'});
    works(k,[131,32],0,{bays:3,h:30,y:3,kind:'loft',stacks:1});
    works(k,[-148,28],-Math.PI/2,{bays:5,h:31,y:-3,stacks:2});
    works(k,[-71,-165],-Math.PI/2,{bays:4,h:38,y:1,kind:'stacks'});
    works(k,[105,-168],Math.PI/2,{bays:4,h:34,y:1});
    works(k,[16,-296],0,{bays:5,h:34,y:-6,kind:'loft',stacks:3});
  },
};
