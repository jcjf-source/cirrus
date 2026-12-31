// Admissions and The Stacks. The punched sheet emerges in front of
// the barred panel, then travels overhead through the book canyon.
import {piece,C,E,W,S,sides,at,angle,lerp,len,solid,trim,rod,desk,stack,
  cabinet,watchfire,page,foot,lamp,frame} from './craft.js';
import {pier,threshold,gate,exit,bank,facade,gantry,hanging,ladder,
  rail,rib,truss,well,tiles,cupboard,enclosure} from './hall.js';
import {rule,corner,passages} from './ways.js';
import {WELLS} from './made/arrival-wells.js';

// Shelves across the water. For a visitor they are drawn anew.
const bookwall=piece('bookwall',(k,...a)=>facade(k,...a));
const pool=piece('pool',(k,...a)=>well(k,...a));
const wells=(k)=>{
  for(const [x,z,a,w,d,rails] of WELLS[k.part.id])pool(k,[x,z],a,w,d,rails);
};

// What stands about at the edge of a floor: a table, a heap of books,
// crates, tubs of scrolls, a trolley, a small press, a winding engine.
const SIZE={table:[2.9,2.5,1.2],heap:[3.2,2.1,.9],crates:[3,2,1.2],tubs:[2.5,1.7,1.1],cart:[2.5,1.1,1.3],press:[2.3,1.7,2.4],engine:[4.6,2.3,6]};
const prop=piece('prop',function(k,p,a,kind) {
  const [w,d,h]=SIZE[kind];
  solid(k,p,w,d,a);
  k.box(p,w,d,0,h,C.oak,a);
});
// Candles left along a railing. The path runs clockwise round the room,
// so that the bed lies to its right, on the floor.
const vigil=piece('vigil',function(k,path,w=.9) {
  for(let i=1;i<path.length;i++){
    const p=path[i-1],q=path[i],a=angle(p,q),l=len(p,q);
    const c=at(lerp(p,q,.5),a,0,w/2-.3); // close up to the posts
    solid(k,c,l,w,a);
    k.box(c,l,w,0,.3,C.cream,a);
  }
});

// Three arched recesses, 18 × 13 × 7 in total. A black grille is all
// that can be seen of the machinery behind the central brass slot.
const intake=piece('intake',function(k,p) {
  const q=(x,z=0)=>at(p,0,x,z);
  solid(k,p,18,7);
  k.box(p,18,7,0,.57,C.edge);
  k.box(q(0,-1.72),18,3.52,.57,11.74,C.shale);
  k.box(p,18,7,12.31,.69,C.ash);
  for(const x of [-8.43,-3.14,3.14,8.43])pier(k,q(x,1.71),0,11.74,1.14,3.58,.57);
  for(const s of sides){
    const t=q(s*5.79,1.7);
    cabinet(k,t,0,4.36,8.76,3.23,'holes',1,.57);
    rib(k,t,0,9.37,2.97,3.29,.69);
    for(let i=-3;i<=3;i++)k.box(at(t,0,i*.49),.126,.36,9.24,2.36,C.iron);
  }
  const centre=q(0,1.68);
  rib(k,centre,0,8.97,3.46,3.34,.73);
  frame(k,q(0,1.03),0,5.38,1.96,.57,8.51,C.recess,C.iron);
  for(let i=-5;i<=5;i++)trim(k,q(i*.48,2.22),.13,.25,.56,4.78,C.iron);
  for(const y of [1.4,2.78,4.16])trim(k,q(0,2.33),5.32,.18,y,.15,C.steel);
  k.box(q(0,2.56),5.21,1.61,5.16,1.83,C.bronze);
  frame(k,q(0,3.42),0,4.89,.36,5.31,1.45,C.brass,C.lightBrass);
  k.box(q(0,3.62),4.4,.14,5.73,.63,C.ink);
  k.rake(q(0,3.66),q(0,4.52),4.15,6.07,5.76,.094,C.paper);
  page(k,q(0,4.52),0,2.41,4.15,3.37,'blank');
  for(const x of [-5.78,5.78])watchfire(k,q(x,5.21),0,0,.84);
  for(const x of [-5.79,0,5.79]) {
    const t=q(x,-3.54);
    frame(k,t,S,4.51,.26,2.33,7.41,C.iron,C.edge);
    for(const y of [3.1,5.66,8.22])trim(k,t,4.63,.47,y,.18,C.bronze);
  }
});

const rollingShelves=piece('rollingShelves',function(k,p,a,s) {
  const face=at(p,a,0,2.5);
  // Four 9.25 m bays share the same upper and lower corner posts.
  cabinet(k,p,a,37,17.5,5,'books',4);
  for(const j of [-2,-1,0,1,2]) {
    const q=at(face,a,9.25*j,-.34);
    pier(k,q,a,17.5,1.04,1.21,0);
    if(j===2)continue;
    const t=at(q,a,4.625);
    rib(k,t,a,13.21,4.67,.89,.58);
  }
  for(const z of [0,1.62])k.box(at(face,a,0,z),37,.47,8.35,.39,C.bronze,a);
  k.box(at(face,a,0,.78),37,1.9,8.18,.36,C.oak,a);
  rail(k,at(face,a,-18.31,1.63),at(face,a,18.31,1.63),8.73);
  for(const j of [-1,1]){
    const q=at(face,a,j*9.25);
    rod(k,at(q,a,0,1.5),q,8.29,6.4,.31,C.bronze);
    ladder(k,at(q,a,4.625*s,1.66),a,0,8.71,1.64);
  }
});

export const rooms={
  'intake-quay'(k) {
    const p=[-204,0];
    bookwall(k,[-204,-23],0,4,11,22);
    desk(k,[-206,-11],0,9.4,3.34,'sort');
    bank(k,[-222,0],W,26,10.78,3,'holes');
    gantry(k,[-194,0],E,27,13.87,'struck',3);
    for(const x of [-219,-207,-196])watchfire(k,[x,16],S);
    tiles(k,p,0,4,3);
    rule(k,[-206,-11],[-206,0],'p-a1-1');
    vigil(k,[[-190,-18.6],[-182.5,-18.6],[-182.5,-8.5]]);
    prop(k,[-184.1,17.4],0,'crates');
    prop(k,[-223.9,17.5],0,'heap');
    prop(k,[-211.6,-11],E,'tubs');
  },
  'ledger-well'(k) {
    bookwall(k,[-120,-27],0,3,11,23,'drawers');
    gantry(k,[-114,-19],0,32,15.22,'struck',3);
    wells(k);
    desk(k,[-115,21],S,8.8,2.83,'sort');
    tiles(k,[-112,0],0,5,5,3.12);
    corner(k,'p-a1-1','p-a1-2',-100);
    vigil(k,[[-142.5,-8.5],[-142.5,-22.5],[-132.5,-22.5]]);
    vigil(k,[[-81.5,-19],[-81.5,-5]]);
    prop(k,[-82.7,6.1],E,'table');
    prop(k,[-130.4,6.4],-E,'table');
    prop(k,[-134.3,21.5],0,'heap');
    prop(k,[-127.1,-21.6],0,'crates');
  },
  'pigeon-north'(k) {
    facade(k,[-22,-121],0,4,12.1,24,'barred');
    bank(k,[-21,-113],0,39,12.6,4,'holes',3.16,2);
    bank(k,[-44,-99],W,18.2,9.71,2,'holes');
    desk(k,[-20,-77.4],S,8.46,3.61,'sort');
    watchfire(k,[-33,-79]);
    watchfire(k,[-7,-79]);
    tiles(k,[-20,-96],0,4,3);
    corner(k,'p-a1-2','p-a1-4',-96,true);
    wells(k);
    prop(k,[.2,-112.6],0,'table');
    prop(k,[-40.3,-87.7],E,'tubs');
    prop(k,[4.4,-107],E+.2,'table');
    prop(k,[-42.2,-114.4],0,'heap');
    vigil(k,[[-9.5,-75.5],[-14.5,-75.5]]);
    vigil(k,[[-25.5,-75.5],[-30.5,-75.5]]);
  },
  'stamp-south'(k) {
    bookwall(k,[-20,70],0,2,11.2,21,'drawers');
    for(const s of sides){
      desk(k,[-20+17*s,102],s*E,9.6,3.9,'sort');
      cabinet(k,[-20+s*15,114],S,19.11,8.31,3,'holes',2);
    }
    wells(k);
    desk(k,[-20,77.3],0,9.4,3.1,'sort');
    tiles(k,[-20,96],0,4,3);
    prop(k,[-12.9,77.4],0,'press');
    vigil(k,[[-33,75.5],[-26,75.5]]);
    vigil(k,[[-14,75.5],[0,75.5]]);
    prop(k,[-46.6,89.1],E,'tubs');
  },
  'slip-vault'(k) {
    cupboard(k,[-20,173],S,'holes');
    for(const s of sides)stack(k,[-20+6*s,164],S,1.86,2.57,true);
    prop(k,[-30.6,151.6],-.2,'table');
    prop(k,[-9.6,151.4],.3,'heap');
  },
  'corner-letter-a'(k) {
    gate(k,threshold(k,'p-a1-6',7),16,18,'swing','A');
    bank(k,[64,-17],0,18,10.84,2,'drawers');
    wells(k);
    tiles(k,[64,0],0,4,4);
    // the red line breaks off at the great letter and goes on behind it
    corner(k,'p-a1-4',[55.6,0],54);
    rule(k,[72.4,0],'p-a1-6');
    vigil(k,[[76,-20.5],[86.5,-20.5],[86.5,-10.5]]);
    vigil(k,[[86.5,10.5],[86.5,20.5],[76,20.5]]);
    prop(k,[43.4,0],-E,'table');
    prop(k,[53.4,-17.4],0,'crates');
    prop(k,[58.3,19.5],0,'heap');
  },
  'admissions-court'(k) {
    bookwall(k,[158,-34],0,4,12.35,27,'drawers');
    facade(k,[192,-22],E,2,11,26,'window');
    truss(k,[158,-32.39],0,48,27);
    for(const s of sides)hanging(k,[158+17.6*s,-32.39],0,27,4.65,7.4);
    intake(k,[158,-23.5]);
    gate(k,threshold(k,'p-a1-9',5.5),16,17.54);
    for(const s of sides){
      desk(k,[s>0?175.3:147,25.1],S,7.32,3.17,'sort');
    }
    wells(k);
    gantry(k,[182,17.53],E,12.32,16.2,'struck',2);
    tiles(k,[158,0],0,7,5,3.42);
    rule(k,'p-a1-6',[158,0],[158,-20]);
    rule(k,[158,0],'p-a1-9');
    vigil(k,[[170,-27.5],[188.5,-27.5],[188.5,-11]],1);
    vigil(k,[[188.5,13],[188.5,27.5],[171,27.5]],1);
    vigil(k,[[127.5,-8],[127.5,-20]],1);
    vigil(k,[[151,27.5],[142,27.5]]);
    prop(k,[128.7,10.4],-E,'table');
    prop(k,[129.5,-14],-E,'table');
    prop(k,[185.8,9.2],E,'table');
    prop(k,[169.4,26.2],S,'table');
    prop(k,[186.9,-12.6],E,'tubs');
    prop(k,[128.5,13.6],-E,'heap');
    prop(k,[153,26.5],S,'crates');
  },
  'spiral-split'(k) {
    gate(k,exit(k,6),14,15,'open');
    for(const s of sides){
      const a=s<0?0:S;
      cabinet(k,[246,s*15],a,27,8.4,3,'books',3);
      desk(k,[246,s*11.6],a,8.27,3.11,'study');
    }
    rule(k,'p-a1-9',[260,0]);
    vigil(k,[[267.5,-17.5],[267.5,-9]]);
    vigil(k,[[267.5,9],[267.5,17.5]]);
    prop(k,[226,-17.6],0,'heap');
    prop(k,[225.9,17.6],0,'crates');
  },

  'folio-entry'(k) {
    bookwall(k,[0,233],S,3,12,21);
    for(const s of sides)bank(k,[19*s,215],s*E,19,14.63,2);
    const p=[0,202];
    gantry(k,p,S,18,15,'blank');
    tiles(k,[0,210],0,3,4);
    corner(k,[0,220],'p-a2-1',198,true);
    vigil(k,[[21.5,228.5],[11,228.5]]);
    vigil(k,[[-11,228.5],[-21.5,228.5]]);
    prop(k,[-7,192.4],0,'heap');
    prop(k,[6.6,192.2],0,'tubs');
    prop(k,[16.2,222.4],E,'table');
  },
  'west-aisle'(k) {
    bookwall(k,[-120,120],W,4,13.2,32);
    bank(k,[-111,120],W,43,22.2,5,'books',3.83,2);
    for(const s of sides)bank(k,[-66,115+s*14.8],E,13.87,18.57,2);
    for(const z of [101,132])desk(k,[-102,z],W,7.84,3.42);
    tiles(k,[-88,120],0,3,6);
    corner(k,'p-a2-1','p-a2-3',120,true);
    vigil(k,[[-94,148.5],[-114.5,148.5],[-114.5,143]]);
    prop(k,[-108.3,113],E,'cart');
    prop(k,[-113,92.7],0,'heap');
    prop(k,[-62.4,145.4],-E,'crates');
    prop(k,[-73,92.2],0,'tubs');
  },
  'sightline-bay'(k) {
    // Two open bays, on the same chord as the Reading Room beyond.
    facade(k,[103,124],S,2,12.4,23,'open');
    for(const s of sides) {
      bank(k,[114,92+s*13],E,17.22,12.42,2,'books',3.14,s<0?1:-1);
      desk(k,[104,92+16*s],s*E,7.85,3,'study');
    }
    bank(k,[72,70],0,11,15,1);
    tiles(k,[92,92],0,4,4);
    vigil(k,[[101,65.5],[118.5,65.5]]);
    prop(k,[66.4,79],E,'heap');
    prop(k,[106.6,116.6],.1,'crates');
    prop(k,[97,66],0,'cart');
  },
  'ladder-vault'(k) {
    cupboard(k,[173,92],E,'books');
    ladder(k,[170.93,85],E,0,9.3);
    ladder(k,[170.93,99],E,0,9.3);
    prop(k,[151.6,81.6],-.2,'table');
    prop(k,[151.6,102.4],.3,'heap');
  },
  'upper-catwalk-hall'(k) {
    bookwall(k,[-108,-24],W,3,13,24);
    bank(k,[-99,-24],W,39,16.7,4,'books',3.4,1);
    gantry(k,[-78,-39],0,24,17,'struck',2);
    wells(k);
    tiles(k,[-76,-24],0,5,3);
    corner(k,'p-a2-3','p-a2-7',-24,true);
    vigil(k,[[-49.5,-46],[-49.5,-31]]);
    prop(k,[-96,-46.6],0,'heap');
    prop(k,[-66,-1.7],S,'table');
    prop(k,[-92,-.9],0,'cart');
  },
  'cross-index-deck'(k) {
    gate(k,threshold(k,'p-a2-8',10),15.9,16.71,'open','G');
    bank(k,[91,-32],E,32,13,3,'drawers');
    desk(k,[62,-14],S,8.1);
    tiles(k,[72,-32],0,4,4);
    vigil(k,[[70,-53.5],[94.5,-53.5]]);
    prop(k,[91.4,-14.4],E,'table');
    prop(k,[51,-11.5],0,'heap');
    prop(k,[84.6,-52],0,'cart');
  },
  'stacks-crossing'(k) {
    for(const s of sides){
      rollingShelves(k,[26*s,-138],s*E,s);
      bookwall(k,[s*20,-170],0,2,11.5,26);
      hanging(k,[s*13,-150],0,17.5,4.4,6.28,'struck',1.11);
      bookwall(k,[s*35,-144],s*E,3,12.36,33);
      for(const z of [-158,-120])watchfire(k,[s*20.6,z]);
    }
    truss(k,[0,-150],0,48.45,17.5);
    gate(k,threshold(k,'p-a2-9',4.5),16,16.88,'open');
    tiles(k,[0,-138],0,4,4);
    corner(k,'p-a2-7','p-a2-9',-138,true);
    for(const s of sides){
      prop(k,[27*s,-162],s*E*.5,'engine');
      prop(k,[14.6*s,-159.9],0,s>0?'cart':'crates');
      prop(k,[27.6*s,-111.7],0,s>0?'table':'heap');
    }
    wells(k);
    vigil(k,[[18.6,-165.5],[24,-165.5]]);
    vigil(k,[[-24,-165.5],[-18.6,-165.5]]);
  },
  'catalogue-approach'(k) {
    gate(k,exit(k,6),14.42,15.26,'open');
    for(const s of sides){
      cabinet(k,[s*17,-218],s*E,26,10,3,'drawers',3);
      lamp(k,[17*s,-218],10,3.18);
    }
    rule(k,'p-a2-9',[0,-230]);
    vigil(k,[[12,-235.5],[21.5,-235.5],[21.5,-232]]);
    vigil(k,[[-21.5,-232],[-21.5,-235.5],[-12,-235.5]]);
    prop(k,[13,-201.1],0,'cart');
    prop(k,[-13.4,-201.6],0,'heap');
  },
};

// The red rule belongs to the way: on a stair that climbs towards the camera
// the cutaway must not take it out of the treads it lies on.
const ruled=(roads)=>Object.fromEntries(Object.entries(roads).map(([id,draw])=>[id,(k,b)=>{
  if(!k.firm)return draw(k,b);
  const run=k.run,box=k.box;
  k.run=(...a)=>k.firm(()=>run.apply(k,a));
  // The bronze plinth of a shelf gallery stays when the case on it is cut
  // away: a bare gold slab three metres wide. In dark wood it is quiet.
  k.box=(p,w,d,y,h,c,...r)=>box.call(k,p,w,d,y,h,w===3.41&&d===9.22?C.umber:c,...r);
  try{draw(k,b);}finally{delete k.run;delete k.box;}
}]));
export const roads=ruled({...passages(1,'LPBPPCDBV'),...passages(2,'BCLLBLPVV')});

export const back={
  'admissions':k=>enclosure(k),
  'the-stacks'(k) {
    enclosure(k);
    // The open bay looks into the lamp aisle of the other route.
    facade(k,[103,177],S,3,14,28,'window');
    const p=[103,162];
    foot(k,p,33,18);
    k.box(p,33,18,0,1.2,C.oak);
    for(const x of [-9,0,9])for(const z of [-4,4])
      lamp(k,at(p,0,x,z),1.2,4.24);
  },
};

export const edits={
  // The two original diagonals landed behind the foot of the stacks.
  // Arrive as a matched pair on the open southern edge of the court.
  'p-a2-7':{b:{room:'stacks-crossing',x:-.19,y:.3}},
  'p-a2-8':{b:{room:'stacks-crossing',x:.19,y:.3}},
};


import {shot} from './views.js';

export const views={
  'intake-quay':shot(-8,0,-82,-39,14,24,4,0,0,54,9),
  'ledger-well':shot(-9,4,-42,-31,19,35,5),
  'pigeon-north':shot(-8,6,-34,-21,13,34,6),
  'stamp-south':shot(-8,-6,-128,-149,17,34,4),
  'slip-vault':shot(0,-6,180,166,13,19,3),
  'corner-letter-a':shot(-7,4,-68,-65,15,31,5),
  'admissions-court':shot(-7,9,-23,-23,16,40,6,0,-4),
  'spiral-split':shot(-7,1,-84,-79,14,29,4),
  'folio-entry':shot(0,8,8,13,14,20,4),
  'west-aisle':shot(8,10,14,24,19,39,7),
  'sightline-bay':shot(-7,-6,-157,-155,17,36,6),
  'ladder-vault':shot(-6,0,-90,-78,14,18,3),
  'upper-catwalk-hall':shot(-4,8,-25,34,16,37,6),
  'cross-index-deck':shot(8,7,22,25,13,31,6),
  'stacks-crossing':shot(-3,11,3,-9,16,41,7,0,-4),
  'catalogue-approach':shot(0,8,1,16,14,28,5),
};
