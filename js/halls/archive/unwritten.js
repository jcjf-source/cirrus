// One index letter is absent from the gallery. Beyond that opening the
// walnut, printed cards and bronze line give way to empty linen and stone.
import {piece,C,E,S,W,sides,at,rad,solid,trim,foot,rod,hoop,candle,lit,
  lamp,desk,watchfire,cabinet} from './craft.js';
import {pier,threshold,gate,exit,bank,facade,gantry,hanging,letter,
  truss,well,tiles,enclosure,rib,opening} from './hall.js';
import {rule,corner,passages} from './ways.js';
import {shot} from './views.js';

const lectern=piece('lectern',function(k,p,a,type,count) {
  const q=(x,z=0)=>at(p,a,x,z);
  solid(k,p,6,5,a);
  k.box(p,6,5,0,.25,C.edge,a);
  k.box(p,5.64,4.67,.25,.24,C.bronze,a);
  k.box(p,5.13,4.17,.49,.22,C.stone,a);
  for(const s of sides){
    const t=q(s*1.47);
    k.box(t,.46,2.67,.71,.36,C.wood,a);
    k.box(t,.39,.84,1.07,1.34,C.umber,a);
    rod(k,t,q(s*1.47,-.87),1.32,2.81,.22,C.bronze);
    rod(k,t,q(s*1.47,.81),1.32,2.04,.22,C.bronze);
    const u=q(s*2.14,-1.55);
    k.box(u,.46,.47,.71,1.96,C.bronze,a);
    lamp(k,u,2.67,1.23,a);
  }
  k.box(p,3.14,.53,1.18,.47,C.wood,a);
  k.rake(q(0,-1.5),q(0,1.5),4.47,2.97,1.71,.32,C.oak);
  k.box(q(0,1.45),4.49,.27,1.74,.43,C.brass,a);
  if(type==='book') {
    for(const [w,y,h,c] of [[3.37,2.2,.13,C.linen],[3.11,2.33,.36,C.pale],[3.37,2.69,.13,C.bleached]])
      k.rake(q(0,-1.11),q(0,1.11),w,y+.936,y,h,c);
  }else {
    // A broken leaf has a missing corner. The card beside it has
    // two real rectangular perforations and an otherwise clean edge.
    const leaf=(x,u,l,b,c=C.paper,h=.044,dy=0)=>
      k.rake(q((x+u)/2,l),q((x+u)/2,b),u-x,2.69-.42*l+dy,2.69-.42*b+dy,h,c);
    if(type==='card') {
      leaf(-1.83,-1.6,-1.13,1.13);
      leaf(-1.22,1.83,-1.13,1.13);
      for(const [l,b] of [[-1.13,-.83],[-.46,.46],[.83,1.13]])leaf(-1.6,-1.22,l,b);
    }else{
      leaf(-1.92,-.09,-1.26,1.27);
      leaf(.09,1.93,-1.26,.68);
      leaf(.09,1.31,.68,.88);
      leaf(.09,1.02,.88,1.23);
      for(const s of sides)for(let i=0;i<7;i++){
        const y=-.9+.24*i;
        leaf(s===1?.31:-1.66,s===1?1.68:-.34,y,y+.081,C.print,.02,.04);
      }
    }
  }
  // Follow the rising number of lights, starting with the eastern card.
  for(let j=0;j<count;j++)candle(k,q((j-(count-1)/2)*.67,1.81),.71,.81,.155);
});

const letters=piece('letters',function(k,p,a) {
  for(const s of sides)
    letter(k,at(p,a,14.34*s,.76),a,9.81,4.84,s<0?'I':'K',2.11);
  letter(k,at(p,a,0,.76),a,9.81,4.84,'',2.11);
});

function gallery(k) {
  const {b,p,a}=threshold(k,'p-a11-9',-7);
  opening(k,b,p,a,15.62);
  for(const s of sides) {
    const q=at(p,a,7.81*s),t=at(p,a,14.34*s,-1.85);
    foot(k,t,16.24,7.06,a);
    pier(k,q,a,16.76);
    cabinet(k,t,a,11.32,16.76,3.84,'books',2);
  }
  truss(k,at(p,a,0,.76),a,39.62,16.76);
  letters(k,p,a);
}

const slots=piece('slots',function(k,p) {
  for(const u of [0,45,90,135,180,225,270,315]){
    const a=rad(u),t=at(p,a,0,-18.48);
    trim(k,t,9,1.06,.023,.01,C.iron,a);
    trim(k,t,8.72,.78,.033,.006,C.ink,a);
    for(let i=-5;i<=5;i++)trim(k,at(t,a,i*.79),.12,.84,.039,.008,C.steel,a);
  }
});

// Double-sided low-poly linen, with a catenary-like sag at the top,
// hanging off two end rings. Vary the bottom wave independently.
const veil=piece('veil',function(k,p,a,w,y,h,sag=.57) {
  const n=18;
  const edge=(i,j)=>{
    const u=i/n,x=(u-.5)*w,t=sag*4*u*(1-u);
    const z=(.09+j*.13)*Math.sin(8*S*u+j*.68)+j*.16*Math.sin(3*S*u);
    const [X,Z]=at(p,a,x,z);
    const Y=y-t-j*(h+.14*Math.cos(6*S*u));
    return [X,k.y+Y,Z];
  };
  for(let i=0;i<n;i++) {
    const [q,r,s,t]=[edge(i,0),edge(i+1,0),edge(i+1,1),edge(i,1)];
    for(const v of [[q,r,t],[r,s,t]]) {
      k.batch.face(v,C.bleached);
      k.batch.face(v.slice().reverse(),C.linen);
    }
  }
  k.record(p,w,.54,y-h-sag,h+sag,a,C.bleached,'veil');
  for(const s of sides) {
    const q=at(p,a,s*w/2);
    hoop(k,q,y+.14,.23,.09,.16,C.steel,a,0,360,12);
  }
});

const beam=piece('beam',function(k,p,w,d,y,h) {
  k.box(p,w,d,y,h,C.linen);
});

const loom=piece('loom',function(k,p,a,w,h,n) {
  const span=w/n;
  for(const s of sides)pier(k,at(p,a,s*w/2),a,h,1.68,1.93,0,true);
  k.box(p,w+1.64,.93,h,.54,C.linen,a);
  for(let i=0;i<n;i++){
    const t=at(p,a,span*(i+.5-n/2));
    veil(k,t,a,span*.82,h-.19,h*(i%2?.68:.75));
  }
});

const chandelier=piece('chandelier',function(k,p,a,y) {
  rod(k,p,p,y,y-4.2,.13,C.steel);
  k.drum(p,.46,y-4.67,.56,C.pale,8,.31);
  k.ring(p,2.25,.34,y-4.54,.28,C.pale,0,360,16);
  for(let i=0;i<8;i++){
    const t=at(p,a+i*S/4,2.06);
    rod(k,t,p,y-4.38,y-4.38,.17,C.pale);
    k.drum(t,.17,y-4.26,.67,C.bleached,7);
  }
});

// Two pools under a grating in the hub.
const pool=piece('pool',(k,p,a,w,d)=>well(k,p,a,w,d));

// The red rule of the first landing.
const thin=piece('thin',(k,id,from,turn)=>corner(k,from,id,turn));

// The same for the dark halls: barrels, bales, books, type or a press.
const heap=piece('heap',function(k,p,a,w,d,h,kind) {
  solid(k,p,w,d,a);
  k.box(p,w,d,0,h*.5,kind==='white'?C.pale:C.oak,a);
  k.box(p,w*.7,d*.64,h*.5,h*.5,kind==='barrels'?C.bronze:C.wood,a);
});

// A press as tall as the shelves, on its own footing out in the ink.
const greatpress=piece('greatpress',function(k,p,a) {
  foot(k,p,9.6,8,a);
  solid(k,p,9.6,8,a);
  k.box(p,9.6,8,0,.6,C.edge,a);
  for(const s of sides)k.box(at(p,a,s*3.1),1.05,2.5,.6,12.7,C.iron,a);
  k.box(p,7.6,2.2,11.1,1.7,C.bronze,a);
  k.box(p,5.2,6.6,2.4,.6,C.wood,a);
});

// Whatever stands about and is higher than a knee. The heap keeps to
// the outer three metres of its room, and blocks the way as one box.
const wreck=piece('wreck',function(k,p,a,w,d,h,kind='books') {
  solid(k,p,w,d,a);
  k.box(p,w,d,0,h*.42,kind==='lustre'?C.bronze:C.pale,a);
  k.box(p,w*.62,d*.6,h*.42,h*.58,kind==='lustre'?C.brass:C.linen,a);
});

// Cleared shelves of one bay or two, against the rim.
const empties=piece('empties',function(k,p,a,w,h,d=1.2) {
  solid(k,p,w,d,a);
  k.box(p,w,d*.3,0,h,C.pale,a);
  for(let y=.3;y<h;y+=.95)k.box(p,w,d,y,.07,C.linen,a);
  for(const s of sides)k.box(at(p,a,s*(w-.14)/2),.14,d,0,h,C.linen,a);
});

// Follow the court's north rim with the western arch on the meridian.
// The whole double bay turns as one, clear of the incoming gallery.
const bayRadius=29, halfBay=4.88;
const turn=Math.atan2(halfBay,bayRadius);
const centre=at([-88,74],turn,0,-bayRadius);

const emptyBay=piece('portal',function(k,p,a) {
  foot(k,p,22,10,a);
  solid(k,p,22,10,a);
  k.box(p,22,10,0,.56,C.pale,a);
  k.box(p,21.52,9.62,.56,.28,C.bleached,a);
  k.box(at(p,a,0,-4.12),21.58,1.23,.84,17.35,C.pale,a);
  for(const x of [-9.76,0,9.76]){
    pier(k,at(p,a,x),a,11.44,2.36,8.13,.84,true);
    k.box(at(p,a,x),2.16,8.13,12.28,5.73,C.linen,a);
  }
  for(const s of sides){
    const t=at(p,a,halfBay*s);
    k.box(t,7.72,.89,17.08,1.39,C.linen,a);
    rib(k,at(t,a,0,.91),a,12.28,5.68,7.65,1.41,true);
    lit(k,()=>k.box(at(t,a,0,-3.46),7.34,.19,.84,15.43,C.window,a));
    veil(k,at(t,a,0,-3.03),a,7.06,16.02,13.95,.23);
    // Two brass fixings in each opening with nothing attached.
    for(const d of sides) {
      const hook=at(t,a,d*1.57,2.37);
      k.drum(hook,.13,14.47,2.44,C.bronze,8);
      hoop(k,hook,14.16,.47,.12,.22,C.brass,a,0,360,14);
    }
    const fold=at(t,a,0,4.77);
    veil(k,fold,a,9.38,18.31,.53,1.53);
  }
  k.box(p,22,9.31,17.94,.67,C.pale,a);
  k.box(p,22,9.58,18.61,.39,C.bleached,a);
});

export const rooms={
  'clue-west-quay'(k) {
    heap(k,[-214.4,-49.4],.3,2.9,2.4,1.6,'barrels');
    heap(k,[-214.6,-79],-.2,3,2.2,1.6,'bales');
    heap(k,[-190,-47.4],0,3.4,1.8,1.9,'type');
    facade(k,[-224,-64],W,3,12,23,'drawers');
    for(const s of sides)desk(k,[-202,-64+14*s],s>0?S:0,11.22,3.31,'study');
    gate(k,threshold(k,'p-a11-1',8.6),15.58,16.61,'swing','L');
    thin(k,'p-a11-1',[-204,-68],-195);
  },
  'register-wing'(k) {
    heap(k,[-119.4,-130.6],.2,3.2,2.2,3.6,'press');
    heap(k,[-78,-131.4],-.1,3.6,1.9,1.9,'type');
    heap(k,[-88,-91.4],.1,2.8,2,1.4,'books');
    facade(k,[-98,-141],0,4,12.67,23);
    gantry(k,[-102,-126],0,34,14.61,'struck',4);
    lectern(k,[-101,-131],0,'register',3);
    for(const s of sides)desk(k,[-98+19*s,-107],s*E,8.34,3.56,'study');
    tiles(k,[-98,-112],0,5,4);
    corner(k,'p-a11-1','p-a11-4',-112,true);
  },
  'card-wing'(k) {
    heap(k,[-73,26.4],0,3.6,1.9,1.9,'type');
    heap(k,[-83.4,26],.1,3,2.2,1.6,'bales');
    heap(k,[-67.4,60],1.8,2.8,2.2,1.5,'barrels');
    facade(k,[-126,52],W,2,12,22,'drawers');
    gantry(k,[-111,49],W,24.44,14.64,'blank',3);
    lectern(k,[-112,45],W,'card',1);
    for(const s of sides)bank(k,[-92+11.71*s,63],S,9.74,12.34,1,'holes');
    truss(k,[-92,63],S,18,12.34);
    letter(k,[-92,63],S,6.4,4.14,'',1.8);
    tiles(k,[-92,46],0,5,4);
  },
  'blank-book-vault'(k) {
    heap(k,[-99.5,119.6],.2,2.8,2.1,1.3,'white');
    cabinet(k,[-92,125],S,23.29,9.11,3.34,'holes',3);
    lectern(k,[-86,117],S,'book',2);
    for(const s of sides)loom(k,[-92+s*10.84,111],s*E,14.71,11,2);
  },
  'trident-hub'(k) {
    heap(k,[-10,15.6],.2,2.8,2.4,1.6,'barrels');
    heap(k,[6,15.8],-.2,2.8,2,1.3,'books');
    heap(k,[-22.8,-12.4],E,3.2,2.2,3.6,'press');
    gate(k,threshold(k,'p-a11-6',10.26),15.71,17,'open');
    for(const x of [-8,7])pool(k,[x,-21],0,10.14,4.17);
    lectern(k,[16,-12],E,'book',2);
    tiles(k,[-2,-4],0,5,4);
    rule(k,'p-a11-4',[-2,-4],'p-a11-6');
  },
  'lectern-octagon'(k) {
    heap(k,[138,46],-E,3.2,2.2,3.6,'press');
    heap(k,[121.6,31.8],-.1,3.6,1.9,1.9,'type');
    heap(k,[137.6,69.4],-1.8,2.8,2.2,1.5,'barrels');
    heap(k,[111,84.8],-.1,2.8,2,1.4,'books');
    heap(k,[98,83.6],.1,3,2.2,1.6,'bales');
    slots(k,[112,58]);
    gallery(k);
    facade(k,[116,20.4],0,2,10.4,24,'books');
    facade(k,[70.4,53.4],W,1,12,24,'books');
    greatpress(k,[93.6,11.6],rad(-22));
    facade(k,[141,28],rad(45),2,12,24,'books');
    desk(k,[131.2,39.2],rad(45),5.4,2.2,'desk');
    heap(k,[120,84.4],S,2.4,1.6,1.9,'winder');
    heap(k,[86.2,64.6],W,2.2,1.5,1.9,'winder');
    facade(k,[153,58],E,2,13,24,'drawers');
    facade(k,[105,93],S,2,12.41,21,'drawers');
    lectern(k,[112,34],0,'register',3);
    lectern(k,[134,58],E,'card',1);
    lectern(k,[90,58],W,'book',2);
    for(const x of [96,126])watchfire(k,[x,40]);
    // It stops where the stone of letters begins.
    corner(k,'p-a11-6',[112,51.4],112);
  },
  'veil-clue-exit'(k) {
    heap(k,[175.4,159.6],.6,2.8,2.1,1.2,'white');
    heap(k,[212.4,128.6],-.8,2.8,2.1,1.3,'white');
    gate(k,exit(k,4),15.72,17.77,'white');
    for(const s of sides)loom(k,[194+s*12,144-s*13],s>0?0:S,13.83,15.32,2);
  },

  'unlettered-entry'(k) {
    empties(k,[142.6,-155.7],0,9.6,5.3);
    empties(k,[158.4,-155.7],0,9.6,4.4);
    wreck(k,[169.4,-124.4],W,3.4,1.6,1.05,'table');
    wreck(k,[131.4,-153.6],.4,2.6,2,1.1,'books');
    facade(k,[178,-138],E,3,12,24,'white');
    loom(k,[151,-153],0,32,14.34,3);
    // The first pair of hanging sheets spans the actual white aisle.
    const {p,a,b}=threshold(k,'p-a12-1',4.17);
    opening(k,b,p,a,16);
    loom(k,p,a,16,14.34,2);
    gate(k,threshold(k,'p-a12-2',5.83),15.72,17.22,'white');
  },
  'blank-curtain-hall'(k) {
    empties(k,[151.4,-24.5],E,9.2,4.8);
    empties(k,[151.4,-10],E,9.2,5.6);
    wreck(k,[112,-36],.3,3.2,2.8,1.7,'lustre');
    wreck(k,[148.6,7.4],2.6,3.2,2.4,1.5,'pots');
    wreck(k,[97.6,-17],W,3.4,1.6,1.05,'table');
    facade(k,[159,-14],E,4,11,27,'white');
    loom(k,[145,-14],E,41.4,21.83,4);
    loom(k,[125,7],S,41,17,4);
    loom(k,[124,-14],0,36.18,18.41,3);
  },
  'porcelain-west'(k) {
    wreck(k,[-34.8,-145.6],.5,3.6,3,1.7,'lustre');
    wreck(k,[10.4,-124.8],-.7,3.4,2.6,1.7,'pots');
    wreck(k,[-35.4,-127.4],1.3,3.2,2.4,1.5,'pots');
    wreck(k,[3.4,-152],.2,3.4,2.4,1.6,'pots');
    facade(k,[-45,-137],W,2,12,26,'white');
    for(const s of sides)loom(k,[-12+15*s,-150],0,15.31,16.47,2);
    for(const z of [-137,-122]) {
      const p=[-12,z];
      for(const s of sides)pier(k,at(p,0,s*17),0,15.64,1.74,1.91,0,true);
      beam(k,p,35.67,.81,15.64,.8);
      for(const s of sides)chandelier(k,at(p,0,s*7.35),0,15.64);
    }
  },
  'blank-vault'(k) {
    empties(k,[-19.6,-210.5],0,8.4,5);
    empties(k,[-4.4,-210.5],0,8.4,5);
    wreck(k,[-23.4,-186.8],.9,2.4,1.8,1,'books');
    wreck(k,[-.6,-186.9],-.6,3.2,1.5,1.05,'table');
    loom(k,[-12,-209],0,22.18,13.21,3);
    for(const s of sides)loom(k,[-12+s*10,-196],s*E,18.23,10.52,2);
  },
  'still-water-hub'(k) {
    wreck(k,[27.5,44.6],2.9,3,2.4,1.5,'pots');
    wreck(k,[1.6,15],1.2,3.2,2.8,1.6,'lustre');
    wreck(k,[37.4,31.6],-1.4,2.4,1.8,1,'books');
    for(const s of sides)loom(k,[18,26+s*15.23],s>0?S:0,25.12,15.14,3);
    gate(k,threshold(k,'p-a12-6',7.26),16.38,17.72,'white');
  },
  'unwritten-court'(k) {
    // Along the rim only, well outside the clear circle of the fight.
    for(const [deg,r,w,d,h,kind] of [[38.5,28.8,3.2,2.8,1.6,'lustre'],
        [49,29.1,3.4,2.6,1.7,'pots'],[-68,28.8,3.2,2.8,1.6,'lustre'],[-80,28.9,2.8,2.2,1.4,'pots'],
        [78,28.8,3.2,2.4,1.6,'pots'],[104,29.2,2.6,1.9,1,'books'],[-165,29.2,2.8,2,1.2,'pots']]) {
      const a=rad(deg);
      wreck(k,at([-88,74],a,0,-r),a,w,d,h,kind);
    }
    emptyBay(k,centre,turn);
    facade(k,[-115,33],0,1,10.93,24,'white');
    // Set the west jamb of the rear arcade on the same meridian.
    const span=10.04;
    facade(k,[-88+1.5*span,33],0,3,span,24,'white');
    facade(k,[-126,65],W,3,12.2,26,'white');
    facade(k,[-50,82],E,3,12.2,26,'white');
    for(const s of sides) {
      const a=rad(s<0?-68:91);
      loom(k,at([-88,74],a,0,-27.7),a,13.37,19.51,2);
    }
    // One continuous, unmarked surface, with only the gameplay
    // position rings in the separate planning layer.
    k.slab(k.part.outline,.008,.01,C.bleached);
  },
  'unwritten-exit-sw'(k) {
    empties(k,[-187.9,116.4],W,8.4,4.6);
    wreck(k,[-158.6,144.2],2.9,3.4,2.6,1.6,'pots');
    wreck(k,[-186.6,143.2],.8,2.8,2,1.1,'books');
    wreck(k,[-149.4,133],1.8,3.2,2.8,1.6,'lustre');
    gate(k,exit(k,3.12),16.42,18.21,'white');
    for(const s of sides)loom(k,[-168+s*11,128+s*15],s>0?S:0,14.61,13.56,2);
  },
};

export const back={
  'three-signs':k=>enclosure(k),
  'behind-the-veil':k=>enclosure(k,true),
};
export const edits={
  // Land between the northern register and the western lamp. All
  // three lecterns keep their planned positions on the slotted floor.
  'p-a11-7':{b:{room:'lectern-octagon',x:-7/60,y:-21/58}},
  // Leave the empty double bay intact and meet the north-west rim on
  // the far side of its left-hand pier. The bearing is still direct.
  'z-a12-bay':{x:centre[0],y:centre[1],angle:90+turn*180/S},
  'p-a12-7':{b:{room:'unwritten-court',x:-.301,y:-.323}},
};
export const roads={...passages(11,'PCPBVPPPW'),...passages(12,'WWWWWWWW')};
export const views={
  'clue-west-quay':shot(0,0,-62,-58,17,27,4),
  'register-wing':shot(6,8,21,18,16,35,5),
  'card-wing':shot(5,-5,99,105,17,32,5),
  'blank-book-vault':shot(0,-6,173,170,15,19,3),
  'trident-hub':shot(-7,-6,-126,-139,18,32,5),
  'lectern-octagon':shot(-6,-6,-137,-138,21,49,5,-1,-2,56),
  'veil-clue-exit':shot(-6,-6,-121,-131,16,27,5),
  'unlettered-entry':shot(0,0,87,63,15,26,4),
  'blank-curtain-hall':shot(-6,-9,-138,-151,15,31,6),
  'porcelain-west':shot(7,4,67,39,15,29,5),
  'blank-vault':shot(0,6,0,-12,13,20,4),
  'still-water-hub':shot(6,-6,102,117,15,31,5),
  'unwritten-court':shot(5,9,13,12,13,44,6,0,-7),
  'unwritten-exit-sw':shot(7,-6,123,134,17,29,5),
};
