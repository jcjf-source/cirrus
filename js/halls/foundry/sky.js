// 08. Follow the long centreline of the launch bridge right through
// the lamp towers. Their feet are eight metres either side of the rail.
import { made } from './made/made.js';
import {
  F,approach,at,axis,frame,hoop,lamp,light,motion,opening,orb,
  plinth,rod,routeGate,sides,
} from './works.js';
import {channel,grille,hub,rails,run,tram} from './deck.js';
import {furnace,stock} from './forge.js';
import {manifold} from './pipes.js';
import {suspended} from './wing.js';
import {gallery,hook,slotted,trestle,walkway,works} from './yards.js';

export const vane=made('vane',function vane(k,p,a,y,r=3,cups=false){
  const h=y+1.1;
  k.drum(p,.11*r,y,1.03,F.iron,8,.061*r);
  orb(k,p,h,.117*r,a,F.copper);
  motion(k,p,h,a,'turn',cups?.81:.098,()=>{
    if(cups)for(let i=0;i<3;i++){
      const b=a+i*Math.PI*2/3,q=at(p,b,r);
      rod(k,p,q,h,h,.043*r,F.iron);
      orb(k,q,h,r*.19,b,F.brass);
      hoop(k,at(q,b,0,r*.027),h,.21*r,.038*r,.07*r,F.copper,b,0,360,12);
    }
    else{
      rod(k,at(p,a,-.92*r),at(p,a,.8*r),h,h,.073*r,F.brass);
      const profile=[[.64,-.18],[1.28,0],[.64,.18]];
      k.section(p,a,profile.map(([u,v])=>[u*r,h+v*r]),.097*r,F.gold);
      for(const s of sides)k.section(p,a,[[-1.08,0],[-.88,.211],[-.45,.211],[-.61,0]]
        .map(([u,v])=>[u*r,h+s*v*r]),.076*r,F.brass);
    }
  });
});

const tower=made('tower',function tower(k,p,a){
  // The projecting plinth and four corner legs share one square.
  // The tower tapers from a broad plinth to the octagonal lantern seat.
  const t=axis(p,a);
  plinth(k,p,a,8,8,1.54);
  k.box(p,6.41,6.41,1.54,1.72,F.slate,a);
  k.box(p,6.78,6.78,3.26,.48,F.steel,a);
  const width=y=>2.66-(y-3.7)*.076;
  for(const s of sides)for(const v of sides){
    const q=y=>t(s*width(y),v*width(y));
    rod(k,q(3.72),q(13.06),3.72,13.06,.46,F.black);
    for(let j=0;j<3;j++){
      const u=3.74+j*3.08,b=u+3.08;
      const end=t(s*width(b),-v*width(b));
      rod(k,q(u),end,u,b,.196,F.copper);
      const back=t(-s*width(b),v*width(b));
      rod(k,q(u),back,u,b,.174,F.iron);
      k.bar(q(b),end,.27,b-.23,.29,F.black);
      k.bar(q(b),back,.27,b-.23,.29,F.black);
    }
  }
  k.drum(p,3.56,12.91,.39,F.iron,8);
  k.drum(p,3.71,13.3,.17,F.copper,8);
  k.drum(p,2.13,13.47,.45,F.iron,8);
  light(k,()=>k.drum(p,1.59,13.92,3.33,F.hot,8,1.59,a));
  for(let j=0;j<8;j++){
    const q=at(p,a+j*Math.PI/4,1.69);
    k.drum(q,.159,13.74,3.56,F.black,8);
  }
  k.drum(p,1.86,15.41,.14,F.bronze,8);
  k.drum(p,2.43,17.22,.23,F.iron,8);
  k.drum(p,2.53,17.45,1.07,F.bronze,8,.31,a);
  vane(k,p,a,18.49,3.16);
});

const launchMark=made('launchMark',function launchMark(k,p){
  k.ring(p,11.75,.36,.026,.008,F.iron,0,360,48);
  k.ring(p,11.34,.104,.035,.005,F.bronze,0,360,48);
});

function launch(k){
  const {t,a}=approach(k,'p-lr-sky',5);
  const posts=sides.map(s=>t(12*s));
  for(const q of posts)tower(k,q,a);
  opening(k,'p-lr-sky',...posts);
  rails(k,[-139,0],[-77,0],7.4);
  for(const s of sides){
    const z=19*s;
    furnace(k,[-83,z],Math.PI/2,.94);
    channel(k,[-89,z],[-123,z],1.43);
    grille(k,[-107,z],0,11,4.33,true);
    gallery(k,[-115.5,39.18*s],0,3,10.5,17.88);
    for(const x of [-126,-105])hook(k,[x,s*39.18],0,18.05,6.5);
    grille(k,[-122,9.23*s],0,9.17,4.66);
  }
  // Flush mark on the lateral champions' approach.
  launchMark(k,[-108,0]);
}

const launchRail=made('launchRail',function launchRail(k,b){
  for(const s of sides){
    k.run(b,s*3.7,.57,F.black,.025);
    k.run(b,s*3.7,.31,F.steel,.034);
    k.run(b,s*5.31,.17,F.bronze,.03);
  }
});

export const sky={
  folder:'the-launch-rails',
  rooms:{
    'line-merge-yard'(k){
      furnace(k,[212,-13],Math.PI/2,.83);
      furnace(k,[212,13],Math.PI/2,.83);
      frame(k,[180,0],Math.PI/2,25.32,16.44);
      hook(k,[180,0],Math.PI/2,14.31,6.51);
      hub(k,9.14,{steel:true});
      for(const id of ['p-lm-nd','p-lm-sw'])run(k,id,18.04);
    },
    'north-dry-spur'(k){
      frame(k,[98,-114],0,33.22,18.31);
      suspended(k,[98,-114],0,16.14,13.23,{state:'sewn'});
      grille(k,[98,-114],0,23.12,5.8);
      run(k,'p-lm-nd',16,true);
      run(k,'p-nd-lr',19.66);
      hub(k,10.21,{steel:true});
      stock(k,[119,-106],0,4.72,'ingots');
    },
    'south-wet-spur'(k){
      furnace(k,[86,82],0,.79);
      furnace(k,[110,82],0,.79);
      channel(k,[86,87.11],[110,87.11],1.29);
      for(const s of sides)stock(k,[98+s*7.81,115],0,4.77,'ingots');
      run(k,'p-lm-sw',16,true);
      run(k,'p-sw-lr',19.66);
      grille(k,[98,98],0,12,4.08,true);
    },
    'vane-house-vault'(k){
      for(const x of [90,106]){
        plinth(k,[x,165],0,4.29,4.29,2.61);
        vane(k,[x,165],0,2.61,2.06,true);
      }
      manifold(k,[98,173],Math.PI,{n:3,steam:false});
      grille(k,[98,161],0,6,8);
    },
    'furnace-apron'(k){
      for(const s of sides){
        const z=11*s;
        furnace(k,[33,z],Math.PI/2,.95);
        channel(k,[26,z],[22,z],1.42);
        channel(k,[22,z],[22,23.6*s],1.42);
        grille(k,[12,29*s],0,12.44,6.94,true);
      }
      hub(k,12.83,{steel:true});
      routeGate(k,'p-fa-lr',4.89,false,20.87);
      run(k,'p-fa-lr',15.53,false,7.4);
    },
    'launch-rails-court':launch,
    'sky-rail-bridgehead'(k){
      rails(k,[-245,0],[-202,0],7.4);
      for(const z of [-11,11]){
        for(const x of [-242,-229,-216])lamp(k,[x,z],0,5.44);
        grille(k,[-223,z],0,9.2,4.18);
      }
    },
  },
  roads:{
    'p-lm-nd':tram,
    'p-lm-sw'(k,b){tram(k,b);slotted(k,b);},
    'p-nd-fa':walkway,
    'p-sw-fa':slotted,
    'p-nd-lr'(k,b){tram(k,b);trestle(k,b,.26,12.17,true);},
    'p-sw-lr':tram,
    'p-fa-lr':launchRail,
    'p-lr-sky':launchRail,
  },
  views:{
    'line-merge-yard':[[8,0,84,7,11],[58,23,[196,5,0],48,52]],
    'north-dry-spur':[[4,7,7,7,11],[16,19,[98,11,-102],49,52]],
    'south-wet-spur':[[4,6,9,9,11],[13,21,[98,6,95],49,51]],
    'vane-house-vault':[[0,-6,180,11,9],[166,24,[98,3,164],26,52]],
    'furnace-apron':[[0,5,-73,9,11],[-57,22,[14,10,0],58,52]],
    'launch-rails-court':[[6,2,84,6,12],[46,22,[-115,11,1],73,52]],
    'sky-rail-bridgehead':[[-4,0,-90,7,11],[-57,17,[-222,7,0],38,53]],
  },
  back(k) {
    works(k,[252,0],Math.PI/2,{bays:4,h:34,y:3,stacks:2});
    works(k,[86,-155],0,{bays:4,h:36,y:1,kind:'loft'});
    works(k,[39,166],Math.PI,{bays:3,h:27,y:-7,kind:'pours'});
    works(k,[78,0],Math.PI/2,{bays:3,h:40,y:-7,stacks:2});
    works(k,[-78,-102],0,{bays:4,h:28,y:-3,kind:'forge'});
  },
};
