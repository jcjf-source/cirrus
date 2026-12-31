// 11. The foundry scales are ordered by silhouette. Each pan has its
// own trolley. The north one runs on a crossbeam over the stair.
import {
  F,angle,apron,at,axis,frame,hoop,opening,pier,plinth,
  polar,rad,rod,routeGate,sides,
} from './works.js';
import {channel,grille,hub,pit,run,tram} from './deck.js';
import {furnace,pan,plume,stock} from './forge.js';
import {cache,gallery,hook,slotted,trestle,walkway,works} from './yards.js';

function scale(k,p,id,load){
  let a;
  if(load==='feathers'){
    const b=k.c.lay.road(id),d=angle(b.A,b.C);
    const u=(p[0]-b.A[0])*Math.cos(d)+(p[1]-b.A[1])*Math.sin(d);
    const q=at(b.A,d,u);a=d+Math.PI/2;
    const posts=frame(k,q,a,17.88,12,1.83,2.46);
    opening(k,id,...posts);
  }else{
    // Cantilevers on the radial line avoid putting uprights between
    // the three loads. Their heels have a continuous return below.
    const s=load==='coal'?-1:1;
    const q=[p[0]+s*5.48,p[1]+3.22];
    a=angle(q,p);
    k.y-=.037;apron(k,q,a,6.82,6.74,7.21);k.y+=.037;
    pier(k,q,a,12,2.71,3.39);
    k.bar(q,at(p,a,.84),1.43,10.88,1.05,F.iron);
    k.bar(q,at(p,a,.91),1.62,11.63,.21,F.bronze);
    rod(k,q,at(p,a,-1.56),7.78,11.08,.59,F.bronze,.83);
  }
  const t=axis(p,a);
  k.box(p,2.27,2.42,10.03,.91,F.iron,a);
  for(const s of sides)hoop(k,t(0,s*1.11),10.57,.45,.17,.4,F.brass,a,0,360,13);
  // Keep the full passage free. The dish stops above the tallest
  // player pose and none of its chains run down to the paving.
  const face=Math.atan2(p[0]-74,34-p[1]);
  pan(k,p,face,10.21,3.29,load);
  for(const [r,w,c] of [[3.34,.21,F.black],[2.92,.104,F.bronze]])
    k.ring(p,r,w,.028,.009,c,0,360,32);
  if(load==='coal')plume(k,p,4.44,1.61,4.73,true);
}

function pans(k) {
  // Clockwise from the north station the loads are feathers, ingots,
  // coals. The planned sequence visits the first, third, then second.
  scale(k,[74,8],'p-fs-tp','feathers');
  scale(k,[97,46],null,'steel');
  scale(k,[51,46],null,'coal');
  hub(k,12.49,{steel:true,core:false});
}

function tare(k,p,a,s=1){
  plinth(k,p,a,4.18*s,4.16*s,.68*s);
  k.drum(p,1.77*s,.68*s,2.27*s,F.bronze,10,1.46*s,a);
  k.drum(p,1.51*s,2.95*s,.38*s,F.brass,10);
  hoop(k,p,3.26*s,.84*s,.3*s,.36*s,F.iron,a,-90,90,12);
}

export const loads={
  folder:'three-signs',
  rooms:{
    'assay-gate'(k){
      routeGate(k,'p-ag-fs',6.81,false,15);
      gallery(k,[184,-139],0,3,11.82,17.83);
      for(const x of [172.18,184,195.82])hook(k,[x,-139],0,18.1,6.42);
      run(k,'p-ag-fs',33.84);
      for(const x of [172,184,196])tare(k,[x,-112],0,.84);
    },
    'feather-scale-hall'(k){
      gallery(k,[56,-143.87],0,4,13.7,17.6,true);
      for(const x of [35.45,49.15,62.85,76.55]){
        hook(k,[x,-143.87],0,17.91,6.72);
        stock(k,[x,-142],0,5.81,'feathers');
      }
      run(k,'p-ag-fs',23.61,true);
      run(k,'p-fs-is',23.27);
      hub(k,9.25,{steel:true});
      tare(k,[39,-112],0,1.07);
    },
    'ingot-store'(k){
      cache(k,'p-is-vault','steel',4.9);
      for(const x of [-104,-94,-84,-74])stock(k,[x,-99],0,6.57,'steel');
      frame(k,[-89,-99],0,39.51,13.64);
      for(const x of [-104,-94,-84,-74])hook(k,[x,-99],0,11.82,6.31);
      run(k,'p-fs-is',17.12,true);
      for(const x of [-105,-95])tare(k,[x,-67],0);
      grille(k,[-88,-82],0,16.26,5.39);
    },
    'tare-weight-vault'(k){
      for(const a of [0,45,135,180,225,270,315])tare(k,polar([-158,-82],10,a),rad(a),.87);
      grille(k,[-155,-82],Math.PI/2,7.42,5.61);
    },
    'coal-bunker-walk'(k){
      furnace(k,[-84,62],-Math.PI/2,.88);
      channel(k,[-78,62],[-71,62]);
      channel(k,[-71,62],[-71,73]);
      pit(k,[-62,74],0,14.96,5.73,false,2.87);
      plume(k,[-62,74],-2.61,2.41,7.81,true);
      frame(k,[-62,74],0,18.71,13.64);
      pan(k,[-62,74],0,11.68,4.18,'coal');
      stock(k,[-53,50],0,6.51,'coal');
      grille(k,[-64,59],0,11.87,6.39,true);
    },
    'three-pans-court':pans,
    'scrap-return-drop'(k){
      routeGate(k,'p-tp-drop',18.24,true,11.48,true);
      gallery(k,[213,142],Math.PI/2,2,12.74,11.82,true);
      grille(k,[198,144],0,17.23,5.28);
      stock(k,[202,131],0,5.98,'scrap');
      for(const z of [138,150])channel(k,[192,z],[207,z],.72);
    },
  },
  roads:{
    'p-ag-fs':tram,
    'p-fs-is':tram,
    'p-is-cb':slotted,
    'p-fs-tp'(k,b){walkway(k,b);trestle(k,b,.34,15,true);},
    'p-cb-tp':walkway,
    'p-tp-drop':walkway,
    'p-cb-drop'(k,b){
      slotted(k,b);
      for(const f of [.19,.4,.61,.82])trestle(k,b,f,12.84,true);
    },
  },
  views:{
    'assay-gate':[[8,0,86,10,11],[32,24,[184,8,-124],42,52]],
    'feather-scale-hall':[[8,4,16,8,11],[15,23,[56,9,-129],53,53]],
    'ingot-store':[[5,6,10,9,11],[18,24,[-88,4,-84],51,54]],
    'tare-weight-vault':[[5,0,90,10,9],[72,25,[-158,2,-82],25,53]],
    'coal-bunker-walk':[[4,-5,126,8,11],[132,21,[-66,6,62],47,52]],
    'three-pans-court':[[0,11,0,5,12],[0,28,[74,5,34],66,53]],
    'scrap-return-drop':[[0,2,-75,10,10],[29,23,[194,0,142],43,53]],
  },
  back(k){
    works(k,[184,-185],0,{bays:3,h:34,y:-3,kind:'stacks'});
    works(k,[49,-189],0,{bays:5,h:32,y:-1,stacks:2});
    works(k,[-103,-144],0,{bays:4,h:31,y:-6,kind:'stacks'});
    works(k,[-124,72],-Math.PI/2,{bays:4,h:31,y:-6,kind:'pours'});
    works(k,[128,-22],0,{bays:4,h:33,y:-4,kind:'loft',stacks:2});
    works(k,[232,133],Math.PI/2,{bays:3,h:24,y:-11});
  },
};
