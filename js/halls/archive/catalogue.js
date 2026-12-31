// A common scale for the catalogue furniture, from individual brass
// drawer pulls to the full-height index of a closing gallery.
import {piece,C,E,S,W,sides,at,polar,rad,solid,trim,foot,ringStop,plinth,frame,
  rod,hoop,candle,lamp,desk,stack,watchfire,cabinet} from './craft.js';
import {pier,threshold,gate,exit,bank,facade,gantry,hanging,
  rail,truss,well,tiles,cupboard,enclosure,letter} from './hall.js';
import {rule,corner,passages} from './ways.js';
import {shot} from './views.js';

function drawer(k,p,a,y,open) {
  const reach=open?2.85:0,face=at(p,a,0,reach);
  if(open) {
    frame(k,at(p,a,0,-.02),a,2.32,.27,y,1.46,C.black,C.iron);
    const tray=at(p,a,0,reach*.5);
    k.box(tray,2.13,reach,y,.17,C.wood,a);
    for(const s of sides)k.box(at(tray,a,s*.994),.17,reach,y+.11,1.21,C.oak,a);
    for(let i=0;i<13;i++)
      k.box(at(p,a,0,.34+i*.162),1.81,.13,y+.17,1.18+.065*(i%3),C.paper,a);
  }
  frame(k,face,a,2.28,.32,y,1.51,C.wood,C.bronze);
  trim(k,at(face,a,0,.18),1.28,.09,y+.76,.48,C.brass,a);
  trim(k,at(face,a,0,.23),.99,.061,y+.85,.29,C.cream,a);
  hoop(k,at(face,a,0,.18),y+.62,.4,.11,.24,C.lightBrass,a,90,270,10);
}

// Twelve flat drawer faces fit each of the three gallery storeys.
// The single extended drawer faces the altar.
const drum=piece('drum',function(k) {
  const p=[142,-34],n=12,phase=S/n;
  const body=(r,y,h,c,t=r)=>k.drum(p,r,y,h,c,n,t,phase);
  ringStop(k,p,6.97,n,phase);
  body(6.97,0,.47,C.edge);
  plinth(k,p,6.82,.47,.79,C.iron,n,6.28);
  body(6.3,1.26,.19,C.lightBrass);
  body(5.91,1.45,15.36,C.umber);
  for(let j=0;j<3;j++){
    const top=6.57+5.12*j;
    body(6.22,top-.42,.28,C.steel,6.91);
    body(6.93,top-.14,.14,C.brass);
  }
  for(let i=0;i<n;i++) {
    const a=2*phase*i,q=at(p,a,0,5.76);
    const edge=at(p,a+phase,0,5.89);
    k.box(edge,.47,.52,1.44,15.37,C.bronze,a+phase);
    k.box(edge,.21,.64,1.44,15.37,C.brass,a+phase);
    for(let j=0;j<3;j++){
      const bottom=1.45+5.12*j;
      for(let v=0;v<3;v++)drawer(k,q,a,bottom+1.56*v,i===3&&j===1&&v===1);
      if(i%2===j%2){
        const t=at(p,a,0,6.32);
        candle(k,t,bottom+5.12,.71);
        for(const s of sides)candle(k,at(t,a,s*.46),bottom+5.12,.47);
      }
    }
    const cap=at(p,a+phase,0,6.09),hub=at(p,a+phase,0,3.68);
    rod(k,cap,hub,16.81,19.36,.36,C.bronze);
    rod(k,cap,at(p,a+phase,0,5.01),.62,2.4,.58,C.iron);
  }
  body(5.92,16.81,1.86,C.oak,3.53);
  body(3.59,18.67,.72,C.iron);
  body(4.04,19.39,.34,C.brass);
  body(3.73,19.73,.27,C.steel);
});

const altar=piece('altar',function(k) {
  const p=[120,-34];
  solid(k,p,5,5);
  for(const [w,y,h,c] of [[5,0,.26,C.edge],[4.51,.26,.19,C.brass],[3.74,.45,.86,C.bronze],
      [3.99,1.31,.16,C.iron],[4.22,1.47,.16,C.lightBrass]])k.box(p,w,w,y,h,c);
  for(const s of sides)for(const t of sides) {
    const q=at(p,0,s*1.72,t*1.72);
    k.drum(q,.4,.45,1,C.iron,8);
    candle(k,q,1.63,.78,.21);
    for(const u of [-.82,0,.82])candle(k,at(p,0,s*1.78,u),1.63,.41);
  }
  trim(k,p,2.42,2.15,1.63,.042,C.paper);
  k.drum(p,.54,1.672,.12,C.wax,12);
  k.ring(p,4.42,.21,.026,.012,C.brass);
});

const gallery=piece('gallery',function(k) {
  const p=[-112,-46];
  foot(k,p,38,14);
  solid(k,p,38,14);
  k.box(p,38,14,0,.62,C.edge);
  k.box(at(p,0,0,-5.88),37.4,2.19,.62,13.76,C.umber);
  for(const s of sides){
    const q=at(p,0,s*17.59);
    pier(k,at(q,0,0,-5.24),0,14.97,2.8,2.64,.62);
    pier(k,at(q,0,0,5.37),0,14.97,2.8,2.64,.62);
    truss(k,q,E,13.62,15.59);
  }
  for(const x of [-16,-5.33,5.33,16]){
    const t=at(p,0,x,-.15);
    k.box(t,.83,10.56,.62,14.97,C.iron);
    for(const z of [-5.2,5.2])trim(k,at(t,0,0,z),1.06,.62,.62,15,C.bronze);
  }
  for(const z of [5.4,-5.4])truss(k,at(p,0,0,z),0,36.19,15.59);
  for(const [i,text] of ['A','Æ','Z'].entries()) {
    const t=at(p,0,(i-1)*32/3);
    cabinet(k,at(t,0,0,-.59),0,10.11,14.52,8.44,'drawers',2,.62);
    const q=at(t,0,0,5.4);
    frame(k,at(q,0,0,-.52),0,7.98,.26,6.01,7.73,C.bronze,C.lightBrass);
    for(const s of sides)k.box(at(q,0,s*2.02,-.42),.24,.26,13.74,1.91,C.iron);
    letter(k,q,0,6.64,6.25,text,2.7);
    for(const s of sides)lamp(k,at(q,0,s*3.36),.62,3.49);
  }
});

// The rail lies outside the floor or disappears below it. The only
// clear lane will be cast in light during the duel.
const rails=piece('rails',function(k,p,r,start,end) {
  const n=Math.ceil((end-start)*r/160);
  k.ring(p,r+2.27,4.54,-6.2,3.99,C.shale,start,end,n);
  for(let i=0;i<n;i++){
    const u=start+(i+.5)*(end-start)/n;
    const q=polar(p,r,u);
    trim(k,q,.49,4.26,-2.21,.26,C.oak,rad(u));
  }
  for(const s of sides) {
    k.ring(p,r+s*1.32+.14,.28,-1.95,.31,C.iron,start,end,n);
    k.ring(p,r+s*1.32+.17,.34,-1.64,.11,C.brass,start,end,n);
  }
});

// One letter hung over a gate or a bank.
const sort=piece('sort',function(k,p,a,y,size,text,fall,swing) {letter(k,p,a,y,size,text,fall,swing);});
function lettered(k,place,span,h,style,text) {
  gate(k,place,span,h,style);
  sort(k,place.p,place.a,h-6.15,4.17,text,1.38,style==='swing');
}

// Furniture a clerk or a porter left out. A plain box carries the
// contact; the finished form is chosen by its kind.
const prop=piece('prop',function(k,p,a,w,d,h,kind) {
  solid(k,p,w,d,a);
  k.box(p,w,d,0,h,C.oak,a);
});

// The same well, with a rail round it once it is finished.
const pool=piece('pool',function(k,p,a,w,d) {well(k,p,a,w,d);});

export const rooms={
  'drawer-entry'(k) {
    facade(k,[-160,-163],0,3,13,23,'drawers');
    bank(k,[-178,-138],W,33,11.3,3,'drawers');
    for(const s of sides)watchfire(k,[-160+s*11.4,-149]);
    lettered(k,threshold(k,'p-a3-1',5),15,16,'swing','I');
    rule(k,[-160,-146],'p-a3-1');
    prop(k,[-145.4,-152.6],0.3,2.6,1.4,1.2,'crate');
    prop(k,[-142.6,-147.4],E,1.9,0.95,1.1,'barrel');
    prop(k,[-170.8,-154.2],0,2.4,1.1,1.5,'trolley');
    prop(k,[-141.8,-122.4],-E,2.8,1.3,1.2,'chest');
  },
  'slip-sorting-hall'(k) {
    facade(k,[-189,16],W,4,12.67,23,'drawers');
    for(const z of [-3,16,35])desk(k,[-175,z],W,8.83,3.44,'sort');
    for(const x of [-162,-149])pool(k,[x,38],0,8,4.36);
    bank(k,[-132,25],E,11.4,11.34,1,'drawers');
    gantry(k,[-147,1],0,28.4,14.82,'struck',3);
    tiles(k,[-154,16],0,5,5);
    corner(k,'p-a3-1','p-a3-2',16,true);
    prop(k,[-137.4,-8.4],0,3.4,1.3,1.2,'chest');
    prop(k,[-128.4,-3.6],-E,2.4,1.1,1.5,'trolley');
    prop(k,[-135,34.6],-E,1.2,2.4,3.4,'steps');
    prop(k,[-168.6,-8.2],0.2,2.2,1.4,1.1,'crate');
    prop(k,[-179.6,26],-.3,0.9,0.9,2,'candelabrum');
  },
  'card-bridge-deck'(k) {
    facade(k,[-38,105],0,1,12,19,'barred');
    for(const s of sides){
      pool(k,[-42+s*15.4,151],0,9.64,5.72);
      bank(k,[-42+s*13.5,146],S,10.24,9.46,1,'drawers');
    }
    gantry(k,[-48,112.6],0,27,13.7,'blank',3);
    tiles(k,[-42,134],0,4,4);
    corner(k,'p-a3-2','p-a3-3',133,true);
    prop(k,[-52,113.6],0.2,2.4,1.1,1.5,'trolley');
    prop(k,[-38,113.6],0,3.4,1.3,1.2,'chest');
    prop(k,[-47.2,113.4],0,0.9,0.9,2,'candelabrum');
    prop(k,[-17,122.6],-E,1.9,0.95,1.1,'barrel');
    prop(k,[-66.4,127.4],E,2.2,1.4,1.1,'crate');
  },
  'tab-vault'(k) {
    cupboard(k,[-42,211],S);
    for(const s of sides)watchfire(k,[-42+s*6.72,204]);
  },
  'drum-overlook'(k) {
    facade(k,[144,112],E,3,13.26,26,'drawers');
    bank(k,[134,112],E,36,15.52,4,'drawers',3.47,1);
    lettered(k,threshold(k,'p-a3-6',5.8),16,17,'open','R');
    for(const x of [99,114])desk(k,[x,130],S,10.34,3.89,'sort');
    tiles(k,[112,112],0,4,4);
    corner(k,'p-a3-3','p-a3-6',112,true);
    prop(k,[93.8,92.4],0.2,2.6,1.4,1.2,'crate');
    prop(k,[129,96],E,2.4,1.1,1.5,'trolley');
    prop(k,[127.6,130.6],-E+.3,1.5,1.2,1.7,'lectern');
    prop(k,[89.4,98],E,1.9,0.95,1.1,'barrel');
    prop(k,[129.6,104.6],0,0.9,0.9,2,'candelabrum');
  },
  'altar-rotunda'(k) {
    facade(k,[156,-34],E,5,12.64,30,'barred');
    for(const s of sides){
      facade(k,[s>0?147:139,-34+s*39],s>0?S:0,1,13.5,27,'books'); // the south one stands aside: the overlook sees the drum
      for(const t of sides)watchfire(k,[120+s*13,-34+t*23]);
    }
    for(const z of [-51,-17])pool(k,[139,z],E,7.26,5.58);
    drum(k);
    altar(k);
    prop(k,[101.5,-54.5],-.62,3.2,3.5,4.2,'press');
    prop(k,[145.3,-47.6],E,2.2,2,2.5,'winch');
    prop(k,[97.4,-37.4],E,.9,.9,2,'candelabrum');
    prop(k,[111.2,-62.4],0,.9,.9,2,'candelabrum');
    prop(k,[128.8,-62.4],0,.9,.9,2,'candelabrum');
    prop(k,[146,-23.4],.4,1.9,1.3,1.1,'crate');
    gate(k,threshold(k,'p-a3-8',5.6),16,17,'open');
    rule(k,'p-a3-6',[120,-23],[120,-32]);
    rule(k,[120,-36],'p-a3-8');
  },
  'index-exit'(k) {
    lettered(k,exit(k,5),15.32,16.22,'open','I');
    for(const s of sides) {
      bank(k,[s*17+120,-158],s*E,29.64,12.51,3,'drawers');
      watchfire(k,[120+s*13,-151]);
    }
    rule(k,'p-a3-8',[120,-169]);
    prop(k,[106.2,-168],0.2,2.4,1.4,1.2,'crate');
    prop(k,[133.6,-167],-E,2.4,1.1,1.5,'trolley');
    prop(k,[107.4,-144.4],E,1.9,0.95,1.1,'barrel');
    prop(k,[130.6,-173.6],0,0.9,0.9,2,'candelabrum');
    prop(k,[109.4,-173.6],0,0.9,0.9,2,'candelabrum');
  },
  'alpha-entry'(k) {
    facade(k,[230,42],E,3,11.72,24,'drawers');
    bank(k,[219,42],E,32.34,13.74,3,'drawers');
    lettered(k,threshold(k,'p-a4-1',9.33),15.72,17,'swing','A');
    const mouth=k.thresholds?.get('p-a4-1')??[190,42];
    rule(k,[210,42],[196,42],[196,mouth[1]],'p-a4-1');
    prop(k,[204,25.4],0,3.4,1.3,1.2,'chest');
    prop(k,[194,25.6],0.2,2.4,1.4,1.2,'crate');
    prop(k,[213.6,29.4],E,1.9,0.95,1.1,'barrel');
    prop(k,[210,58.2],0,0.9,0.9,2,'candelabrum');
    prop(k,[214.6,54.6],E,2.4,1.1,1.5,'trolley');
  },
  'filing-gallery-s'(k) {
    facade(k,[110,125],S,4,13.2,25,'drawers');
    bank(k,[110,114],S,48.46,14.6,5,'drawers',3.26,1);
    bank(k,[133,102],E,13.37,12,1,'drawers');
    gantry(k,[125,91],E,25.65,13.78,'struck',3);
    tiles(k,[110,96],0,4,5);
    corner(k,'p-a4-1','p-a4-4',96,true);
    prop(k,[112.8,75.7],0.15,2.6,1.4,1.2,'crate');
    prop(k,[93.4,75.5],0,3.4,1.3,1.2,'chest');
    prop(k,[134.8,91],-E,2.4,1.1,1.5,'trolley');
    prop(k,[86.4,109.4],E,1.2,2.4,3.4,'steps');
    prop(k,[118,75.4],0,0.9,0.9,2,'candelabrum');
  },
  'index-loft-n'(k) {
    facade(k,[126,-69],E,2,12,21,'drawers');
    for(const s of sides) {
      bank(k,[92+s*16.82,-80],0,16.54,12.71,2,'drawers');
      desk(k,[92+s*17.43,-70],0,7.21,3.72,'sort');
    }
    truss(k,[92,-80],0,22,12.71);
    sort(k,[92,-80],0,7,3.65,'Z',2.06);
    prop(k,[116,-53.4],E,2.4,1.1,1.5,'trolley');
    prop(k,[67.4,-67.4],E,2.4,1.4,1.2,'crate');
    prop(k,[116.4,-59.4],0,0.9,0.9,2,'candelabrum');
    prop(k,[105,-75.4],0,1.2,2.4,3.4,'steps');
    prop(k,[80.6,-76.6],0.2,1.9,0.95,1.1,'barrel');
    tiles(k,[92,-62],0,4,4);
  },
  'card-vault'(k) {
    cupboard(k,[92,-141],0);
    for(const s of sides)stack(k,[92+6.84*s,-132],0,1.82,2.24,true);
    for(const s of sides)prop(k,[92+s*7.2,-124.6],s*E,2.4,1.3,1.2,'chest');
    prop(k,[99,-137.6],0,0.9,0.9,2,'candelabrum');
    prop(k,[85,-137.6],0,0.9,0.9,2,'candelabrum');
  },
  'tab-vestibule'(k) {
    bank(k,[6,-.19],0,16.83,11.79,2,'drawers');
    cabinet(k,[4.5,35],S,20.71,8.64,3,'drawers',2);
    lettered(k,threshold(k,'p-a4-6',6.2),16,17,'swing','T');
    for(const x of [-3,8])watchfire(k,[x,31]);
    corner(k,'p-a4-4','p-a4-6',6);
    prop(k,[-10.4,29.4],.5,2.4,1.1,1.5,'trolley');
    prop(k,[-7.4,3.4],.3,2.4,1.4,1.2,'crate');
    prop(k,[24.8,24],-E,1.5,1.2,1.7,'lectern');
    prop(k,[24.2,12],0,0.9,0.9,2,'candelabrum');
  },
  'index-court'(k) {
    gallery(k);
    facade(k,[-112,-62],0,4,11.65,28,'barred');
    for(const s of sides){
      facade(k,[-112+s*29,-51],0,1,13,25,'drawers');
      hanging(k,[-112+s*29,-49.36],0,25,5.31,8.23);
      facade(k,[-112+s*44,-40],s*E,2,12,26,'drawers');
      watchfire(k,[-112+s*24,-31]);
    }
    rails(k,[-112,-16],36,63,298);
    for(const x of [-128,-112])watchfire(k,[x,9]);
    prop(k,[-139.6,-26.4],-.42,2.2,2,2.5,'winch');
    prop(k,[-84.4,-25.6],.42+Math.PI,2.2,2,2.5,'winch');
  },
  'margins-west-exit'(k) {
    gate(k,exit(k,5),15.2,16.43,'open');
    for(const s of sides) {
      cabinet(k,[-216,-16+s*15],s>0?S:0,31.63,9.74,3.24,'drawers',3);
      desk(k,[-203,-16+s*10],s>0?S:0,7.42,3.68,'sort');
    }
    rule(k,'p-a4-8',[-224,-16]);
    prop(k,[-221,-27.4],0.1,2.4,1.1,1.5,'trolley');
    prop(k,[-231,-27.2],0.2,2.4,1.4,1.2,'crate');
    prop(k,[-214,-27.2],0,1.2,2.4,3.4,'steps');
    prop(k,[-228,-5],0,1.9,0.95,1.1,'barrel');
    prop(k,[-235.4,-22.6],0,0.9,0.9,2,'candelabrum');
  },
};

export const back={
  'keep-it-dark':k=>enclosure(k),
  'the-catalogue'(k) {
    enclosure(k);
    rails(k,[158,-18],40,44,225);
    rails(k,[62,36],46,-138,142);
    rails(k,[62,36],51,-138,142);
  },
};

export const roads={...passages(3,'DPCBVCDV'),...passages(4,'DDBDPLCV')};
export const views={
  'drawer-entry':shot(0,0,175,-159,19,21,4),
  'slip-sorting-hall':shot(-4,-9,-139,-129,19,35,5),
  'card-bridge-deck':shot(-8,-3,-105,-156,18,33,5),
  'tab-vault':shot(0,-6,180,-167,14,19,3),
  'drum-overlook':shot(-8,3,-27,-29,15,34,5),
  'altar-rotunda':shot(-7,7,-63,-64,19,42,6,6),
  'index-exit':shot(0,8,0,-14,14,25,5),
  'alpha-entry':shot(0,0,114,127,19,20,4,0,0,54,8),
  'filing-gallery-s':shot(-3,7,138,-132,16,35,6),
  'index-loft-n':shot(-6,8,-31,-29,16,35,6),
  'card-vault':shot(0,6,0,15,15,19,3),
  'tab-vestibule':shot(7,6,63,43,17,32,5),
  'index-court':shot(6,8,11,12,15,43,6,0,-8),
  'margins-west-exit':shot(7,0,90,73,16,27,4),
};
