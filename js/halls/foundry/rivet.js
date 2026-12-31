// 04. The six presses are independent of the live floor targets. All
// their shoes sit on the same curved plinth beyond the turntable.
import {
  F,angle,approach,arcade,chain,frame,len,lerp,opening,plinth,
  polar,rad,routeGate,sides,truss,
} from './works.js';
import {grille,hub,run,tram} from './deck.js';
import {hammer,stock} from './forge.js';
import {keg,manifold} from './pipes.js';
import {feather,suspended} from './wing.js';
import {gallery,hook,trestle,walkway,works} from './yards.js';

function stageArc(k,p){
  const step=12.5,r=42.4;
  const posts=[];
  for(let j=-3;j<=3;j++){
    const a=j*step;
    posts.push(polar(p,49,a));
    if(j===3)break;
    const q=polar(p,r,a+step/2);
    // The outermost press must also clear the road to the east. Extending
    // the floor behind the original north rim keeps all six in one arc.
    const strip=(u,v)=>[polar(p,u,a),polar(p,u,a+step),polar(p,v,a+step),polar(p,v,a)];
    k.slab(strip(33,52),-1.48,1.46,F.stone);
    k.slab(strip(34,46),-9.8,8.34,F.slate,strip(33,51));
    k.fit?.decks.push({P:strip(33,52),y:k.y});
    k.bar(polar(p,51,a),polar(p,51,a+step),.47,-.13,.83,F.iron);
    hammer(k,q,rad(a+step/2),{press:true,phase:(j+3)*Math.PI/3});
  }
  arcade(k,posts,28,2.81);
  for(let j=0;j<6;j++){
    const l=posts[j],u=posts[j+1],q=lerp(l,u,.5),a=angle(l,u);
    truss(k,q,a,len(l,u),24.27,1.49);
    if(j===0||j===5)suspended(k,q,a,24.48,4.06,{state:'sewn',metal:F.steel,edge:F.pale});
    else hook(k,q,a,24.36,17.03);
  }
}

function plate(k) {
  const p=[44,-92];
  hub(k,20.34,{steel:true,sectors:24});
  // Two unlit rings of fixed rivets. The cast heads are dull steel even
  // where the furnaces behind the presses are at full heat.
  for(let i=0;i<12;i++){
    const a=30*i;
    for(const r of [11.86,19.26]){
      const q=polar(p,r,a);
      k.drum(q,.48,.041,.007,F.black,8);
      k.drum(q,.31,.048,.004,F.steel,8);
    }
    if(i%2===1){
      const q=polar(p,24.71,a);
      grille(k,q,rad(a),8.58,2.87);
    }
  }
  stageArc(k,p);
}

export const riveter={
  folder:'the-die',
  rooms:{
    'staple-gate'(k){
      routeGate(k,'p-sg-ba',5.79,false,14.33,true);
      frame(k,[-177,118],0,21.43,11.77,2.31,3.31);
      for(const x of [-183,-171])chain(k,[x,118],10.11,4.21,.163);
      feather(k,[-177,118],0,4.17,17.54,'sewn',false,F.steel);
      plinth(k,[-177,118],0,17.71,4.31,1.74);
      for(const s of sides)keg(k,[-177+s*8.1,140],0);
      run(k,'p-sg-ba',30.2);
    },
    'bolting-aisle'(k){
      gallery(k,[-76,152],0,4,13.4,17,true);
      for(const x of [-96.1,-82.7,-69.3,-55.9])manifold(k,[x,149.87],Math.PI);
      manifold(k,[-89,117],0,{n:5,hot:true});
      run(k,'p-sg-ba',21.36,true);
      run(k,'p-ba-pg',22.58);
      grille(k,[-76,134],0,16,7);
    },
    'press-gallery'(k){
      hammer(k,[39,102],0,{press:true});
      hammer(k,[70,102],0,{press:true,phase:Math.PI});
      for(const s of sides)keg(k,[52+s*6.77,135],0);
      hub(k,11.95,{steel:true});
      routeGate(k,'p-pg-rot',6.62,false,17.46,true);
      run(k,'p-pg-rot',10);
      run(k,'p-ba-pg',19.79,true);
    },
    'rivet-keg-vault'(k){
      for(let j=0;j<=4;j++){
        const q=polar([52,184],10,90+j*45);
        keg(k,q,rad(90+j*45),j%2!==0);
      }
      grille(k,[52,181],0,11.84,5.46,true);
      frame(k,[52,189],0,11.7,10.45);
      hook(k,[52,189],0,8.94,5.21);
    },
    'chain-hanger-walk'(k){
      for(const id of ['p-ba-ch','p-pg-ch']){
        const {p,a}=approach(k,id,22.5,true);
        const posts=frame(k,p,a,16.36,19.93);
        opening(k,id,...posts);
        suspended(k,p,a,17.78,6.33,{state:'sewn',metal:F.pale,edge:F.gold,dark:F.steel});
      }
      grille(k,[-22,16],0,37,7);
      for(const x of [-35,-9])stock(k,[x,4],0,4.26,'scrap');
    },
    'rivet-rotunda':plate,
    'dry-line-exit'(k){
      routeGate(k,'p-rot-exit',10.26,true,16.42);
      run(k,'p-rot-exit',24,true);
      frame(k,[161,-141],0,18.74,16.29);
      suspended(k,[161,-141],0,14.23,7.19,{state:'sewn'});
      manifold(k,[150,-165],0,{n:4});
      grille(k,[161,-141],0,12,5);
    },
  },
  roads:{
    'p-sg-ba'(k,b){tram(k,b);trestle(k,b,.52,11.81,true);},
    'p-ba-pg':tram,
    'p-ba-ch':walkway,
    'p-pg-ch':walkway,
    'p-pg-rot'(k,b){
      tram(k,b);
      for(const f of [.24,.51,.78])trestle(k,b,f,13.42,f!==.51);
    },
    'p-ch-rot':walkway,
    'p-rot-exit':tram,
  },
  views:{
    'staple-gate':[[-8,0,-44,9,11],[17,22,[-176,8,125],39,52]],
    'bolting-aisle':[[-7,-4,-152,10,11],[156,23,[-76,8,135],54,53]],
    'press-gallery':[[0,6,-4,10,11],[19,23,[52,13,115],49,52]],
    'rivet-keg-vault':[[0,-6,180,10,9],[157,24,[52,10,184],25,52]],
    'chain-hanger-walk':[[0,9,27,5,11],[14,17,[-22,16,16],47,52]],
    'rivet-rotunda':[[1,8,1,6,12],[17,23,[44,16,-100],73,51]],
    'dry-line-exit':[[-6,-3,-132,7,11],[-156,19,[152,14,-151],44,52]],
  },
  back(k){
    works(k,[-175,76],0,{bays:3,y:-3,h:28,kind:'stacks'});
    works(k,[-82,190],Math.PI,{bays:4,y:1,h:30,stacks:1});
    works(k,[119,118],Math.PI/2,{bays:3,y:1,h:27});
    works(k,[-95,25],-Math.PI/2,{bays:4,y:-6,h:33,kind:'stacks'});
    works(k,[-17,-125],-Math.PI/2,{bays:4,y:-4,h:34,stacks:2});
    works(k,[47,-183],0,{bays:5,y:-3,h:45,kind:'stacks',stacks:5});
    works(k,[156,-203],0,{bays:4,y:-3,h:31});
  },
};
