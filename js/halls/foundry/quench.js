// 07. Build each copper trough up to the actual side of the crossing.
// Three grilles follow their incoming bridges. The fourth is the local
// service crossing on the north-west quadrant of the ring.
import {made} from './made/made.js';
import {
  F,angle,apron,at,axis,frame,len,lerp,plinth,rad,routeGate,sides,
} from './works.js';
import {channel,grille,hub,pit,run,tram} from './deck.js';
import {plume} from './forge.js';
import {hood,manifold} from './pipes.js';
import {suspended} from './wing.js';
import {trestle,trestleLine,walkway,works} from './yards.js';

const shutter=made('shutter',function shutter(k,p,a,w=9.2) {
  const t=axis(p,a);
  plinth(k,p,a,w,3.54,.91);
  k.box(p,w-.21,2.91,.89,8.78,F.iron,a);
  k.box(t(0,1.45),w-1,.12,1.3,7.31,F.pool,a);
  for(let i=0;i<7;i++){
    const y=1.71+i*.971;
    k.section(t(0,1.63),a+Math.PI/2,[[-.22,y+.37],[.28,y-.22],[.4,y-.16],[-.1,y+.49]],w-1.35,F.glass);
  }
  for(const s of sides)k.box(t(s*(w/2-.39),1.31),.76,.89,.91,8.71,F.copper,a);
  k.box(p,w,3.32,9.46,.61,F.teal,a);
  k.box(p,w+.36,3.57,10.03,.31,F.bronze,a);
});

// Intersect a signed offset from the approach centreline with each
// concentric edge. Oblique crossings then keep their full width even
// at the inner edge, where a radial piece of deck would be too narrow.
function troughs(k,p) {
  const inside=21.83,outside=26.86;
  const mouth=(a,offset,half)=>{
    const angle=(r,d=0)=>a+Math.PI/2+Math.asin((offset+d)/r);
    const point=(r,d=0)=>at(p,a,Math.sqrt(r*r-(offset+d)**2),offset+d);
    return {left:r=>angle(r,-half),right:r=>angle(r,half),point,half};
  };
  const routes=['p-qc-exit','p-nv-qc','p-gh-qc'].map(id=>{
    const b=k.c.lay.road(id),a=angle(b.A,b.C)+(id==='p-qc-exit'?0:Math.PI);
    const offset=(b.A[1]-p[1])*Math.cos(a)-(b.A[0]-p[0])*Math.sin(a);
    const q=mouth(a,offset,b.w+.37);
    k.fit?.approaches.push({what:id+' / water grating',a:q.point(inside),b:q.point(outside),width:3});
    return q;
  });
  routes.push(mouth(rad(221),0,5.95));
  routes.forEach(({point,half,right},i)=>{
    const next=routes[(i+1)%routes.length],count=32;
    for(let j=0;j<=count;j++){
      const d=(2*j/count-1)*(half-.19);
      k.bar(point(inside,d),point(outside,d),j%8?.13:.29,.026,.012,F.iron);
    }
    for(const s of sides)k.bar(point(inside,s*(half-.37)),point(outside,s*(half-.37)),.14,.038,.007,F.bronze);
    const pos=(r,t)=>{
      const a=right(r),b=next.left(r)+(i===3?Math.PI*2:0);
      return at(p,a+t*(b-a),0,-r);
    };
    const n=Math.ceil((next.left(inside)+(i===3?Math.PI*2:0)-right(inside))*10);
    for(let j=0;j<n;j++){
      const v=j/n,u=(j+1)/n;
      const panel=(a,b)=>[pos(a,v),pos(b,v),pos(b,u),pos(a,u)];
      k.slab(panel(inside,outside),0,.13,F.iron);
      k.stop(panel(inside,outside));
      const old=k.layer;
      k.layer='water';k.slab(panel(inside+.28,outside-.28),.13,.114,F.pool);k.layer=old;
      for(const r of [inside,outside-.38]){
        k.slab(panel(r,r+.38),.12,.31,F.steel);
        k.slab(panel(r+.13,r+.25),.42,.057,F.copper);
        const l=pos(r+.19,v),q=pos(r+.19,u);
        k.record(lerp(l,q,.5),len(l,q),.38,0,.477,angle(l,q),F.steel,"trough rim");
      }
      if(j%4===1)k.bar(pos(inside,v),pos(outside,v),.29,.24,.16,F.iron);
    }
    for(const t of [0,1])k.bar(pos(inside,t),pos(outside,t),.41,.12,.32,F.slate);
    for(const t of [.25,.75])plume(k,pos(24.18,t),.24,1.84,6.64);
  });
}

function quenchCourt(k) {
  const p=[-12,-74];
  hub(k,19.96,{sectors:20,steel:true,core:false});
  troughs(k,p);
  // Extend the foundry ledge beneath all three hoods. Their flared
  // skirts and the three water pipes clear the turntable and its grilles.
  k.y-=.04;apron(k,[-12,-107],0,42,11,12);k.y+=.04;
  for(const x of [-26,-12,2]){
    hood(k,[x,-106],0);
    channel(k,[x,-102.1],[x,-101.1],1.54,false);
  }
}

export const quench={
  folder:'cooling-ponds',
  rooms:{
    'copper-vestibule'(k){
      manifold(k,[-164,149],Math.PI,{n:4});
      shutter(k,[-181,134],-Math.PI/2,10.67);
      grille(k,[-165,142],0,17.23,4.41);
      grille(k,[-165,126],0,17.23,4.41);
      routeGate(k,'p-cv-sv',5.17,false,14.36,true);
    },
    'south-vent-aisle'(k){
      for(const x of [-54,-42,-30])shutter(k,[x,119],0,10.16);
      for(const x of [-50,-34])shutter(k,[x,153],Math.PI,7.12);
      grille(k,[-42,126],0,29.6,4.24);
      channel(k,[-61,145],[-23,145],1.41,false);
      hub(k,8,{steel:true});
    },
    'chill-duct-vault'(k){
      shutter(k,[-42,211],Math.PI);
      for(const s of sides)manifold(k,[-42+s*9,202],s*Math.PI/2,{n:3,steam:false});
      grille(k,[-42,199],0,8.69,6.11);
    },
    'north-vent-aisle'(k){
      for(const x of [79,108]){
        pit(k,[x,82.71],0,11.83,5.63,true,3.91,.27);
        plume(k,[x,82.71],-.68,2.78,7.42);
      }
      hood(k,[119,63],Math.PI/2,.86);
      grille(k,[96,68],0,16.34,7.84);
      grille(k,[91,53],0,9.7,4.5);
      channel(k,[81,75],[111,75],1.12,false);
    },
    'grille-hub'(k){
      const p=[-114,12];
      for(const s of sides)for(const v of sides){
        const q=at(p,0,s*9.41,v*7.02);
        grille(k,q,0,12.43,7.72,s===1);
        if(s===1)plume(k,q,0,1.99,5.84);
      }
      shutter(k,[-133,12],-Math.PI/2,13.3);
      manifold(k,[-94,12],Math.PI/2,{n:4,hot:true});
    },
    'quench-court':quenchCourt,
    'launch-line-exit'(k){
      frame(k,[123,-154],0,27.3,15.76);
      suspended(k,[123,-154],0,13.56,10.24,{state:'sewn',metal:F.steel,edge:F.pale});
      grille(k,[123,-154],0,17,6.12);
      run(k,'p-qc-exit',19,true);
      manifold(k,[142,-143],Math.PI/2,{n:4,steam:false});
    },
  },
  roads:{
    'p-cv-sv':walkway,
    'p-cv-gh':walkway,
    'p-sv-nv'(k,b){walkway(k,b);trestle(k,b,.43,11.62);},
    'p-sv-gh':walkway,
    'p-nv-qc'(k,b){walkway(k,b);trestle(k,b,.65,12.41);},
    'p-gh-qc':walkway,
    'p-qc-exit':tram,
    'p-nv-exit'(k,b){
      walkway(k,b);
      // Keep both bays equally long around the suspended hook.
      const centre=trestleLine(b,.51);
      for(const j of [-1,0,1])trestle(k,b,centre+j*.28,13.52,j===0);
    },
  },
  views:{
    'copper-vestibule':[[-8,0,-48,10,10],[-42,24,[-164,4,134],41,51]],
    'south-vent-aisle':[[-4,6,-1,10,11],[17,23,[-42,8,135],47,52]],
    'chill-duct-vault':[[0,-6,180,8,10],[169,22,[-42,7,202],25,52]],
    'north-vent-aisle':[[-6,4,-67,10,11],[-43,23,[96,8,68],49,53]],
    'grille-hub':[[-5,8,-52,12,10],[-31,27,[-114,7,12],41,52]],
    'quench-court':[[1,7,0,7,12],[16,26,[-12,5,-79],65,50]],
    'launch-line-exit':[[-4,4,-16,7,10],[18,19,[124,6,-145],43,52]],
  },
  back(k){
    works(k,[-213,137],-Math.PI/2,{bays:3,h:27,y:-7,kind:'stacks'});
    works(k,[-42,76],0,{bays:2,h:31,y:-5,kind:'loft',stacks:2});
    works(k,[92,136],Math.PI,{bays:4,h:29,y:-6,kind:'forge'});
    works(k,[-182,7],-Math.PI/2,{bays:4,h:31,y:-9,kind:'stacks'});
    works(k,[-12,-154],0,{bays:5,h:28,y:-16,kind:'loft',stacks:3});
    works(k,[123,-208],0,{bays:3,h:28,y:-9,kind:'stacks'});
  },
};
