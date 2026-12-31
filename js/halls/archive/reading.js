// The low sightline between the study benches ends in a high window.
// On the opposite bank the same leaves are folded and sewn, never yet
// printed. Desk, frame and cord are drawn in each machine's own axes.
import {piece,C,E,S,W,sides,at,solid,trim,foot,ringStop,plinth,
  rod,hoop,lit,page,desk,stack,watchfire,cabinet} from './craft.js';
import {pier,threshold,gate,exit,bank,facade,gantry,hanging,
  truss,well,tiles,cupboard,enclosure} from './hall.js';
import {rule,corner,passages} from './ways.js';
import {shot} from './views.js';

// Opposed writing slopes, two curled scrolls and three pool lights.
const table=piece('table',function table(k,p,a) {
  const q=(x,z=0)=>at(p,a,x,z);
  solid(k,p,8,5,a);
  k.box(p,8,5,0,.18,C.edge,a);
  for(const s of sides){
    const t=q(s*3.36);
    k.box(t,.73,3.11,.18,1.39,C.oak,a);
    k.box(t,.99,3.27,.18,.24,C.wood,a);
    k.box(t,.89,3.24,1.24,.17,C.brass,a);
    k.section(p,a+E,[[0,1.43],[0,2.13],[s*1.96,1.43]],7.84,C.umber);
    k.rake(q(0),q(0,s*2.04),8,2.12,1.43,.17,C.wood);
    trim(k,q(0,s*1.93),8,.19,1.54,.18,C.bronze,a);
    const u=q(s*2.13);
    k.rake(u,q(s*2.13,2.09),1.39,2.32,1.68,.066,C.paper);
    page(k,q(s*2.13,2.09),a,.48,1.39,1.26,'blank');
    rod(k,q(s*2.13-.77,2.19),q(s*2.13+.77,2.19),.47,.47,.43,C.paper);
    for(const d of sides)
      hoop(k,q(s*2.13+d*.76,2.19),.47,.228,.092,.08,C.cream,a+E,0,360,12);
    const arm=q(s*3.79);
    k.box(arm,.18,.18,2.26,1.96,C.brass,a);
    hoop(k,q(s*3.09),4.22,.78,.16,.19,C.brass,a,s<0?-90:0,s<0?0:90,8);
  }
  k.box(p,6.84,.54,.77,.26,C.wood,a);
  k.box(p,8,.32,2.09,.25,C.bronze,a);
  k.box(p,6.22,.19,4.84,.16,C.brass,a);
  for(const x of [-2.23,0,2.23]){
    const t=q(x);
    k.drum(t,.071,4.47,.39,C.bronze,6);
    k.drum(t,.53,4.08,.39,C.bronze,12,.21);
    lit(k,()=>k.drum(t,.43,3.98,.11,C.flame,12,.48));
  }
  k.rake(q(0,.25),q(0,1.57),1.79,2.26,1.79,.031,C.cream);
  k.rake(q(-.23,-.25),q(-.23,-1.71),2.1,2.26,1.74,.031,C.linen);
});

// The low rise of the transverse vault leaves a long clerestory visible
// at either side. Every voussoir shares its joint with the next.
const naveZ=74,halfSpan=26.46;
const vault=piece('vault',function vault(k,x) {
  const p=[x,naveZ],a=E,span=halfSpan,spring=12.3,rise=16.48;
  for(const s of sides)pier(k,at(p,a,s*span),a,spring,2.29,2.11);
  const arch=(t,r)=>[(span+r)*Math.sin(t),spring+(rise+r)*Math.cos(t)];
  for(let i=-14;i<14;i++){
    const t=i*S/28,u=(i+1)*S/28;
    for(const [r,v,d,c] of [[-1,.98,1.74,C.edge],[-.94,-.66,1.92,C.ash],[.59,.84,1.92,C.stone]]) {
      k.section(p,a,[arch(t,r),arch(t,v),arch(u,v),arch(u,r)],d,c);
    }
    const [l,y]=arch(t,0),[b,z]=arch(u,0);
    k.record(at(p,a,(l+b)/2),Math.hypot(b-l,z-y),1.74,(y+z)/2-1,2,a,C.edge,'rib',Math.atan2(z-y,b-l));
  }
  for(const s of sides){
    const t=at(p,a,s*19.55);
    const y=spring+rise*Math.sqrt(1-(19.55/span)**2);
    hanging(k,t,a,y,4.86,9.37,'struck',1.48);
  }
});

const sewingFrame=piece('sewingFrame',function sewingFrame(k,p,a) {
  const q=(x,z=0)=>at(p,a,x,z);
  solid(k,p,16,6,a);
  k.box(p,16,6,0,.26,C.edge,a);
  for(const s of sides){
    const x=s*6.41,t=q(x);
    k.box(t,2.09,5.8,.26,.45,C.wood,a);
    k.box(t,1.19,1.57,.71,11.79,C.oak,a);
    k.box(t,.72,1.64,.71,11.68,C.wood,a);
    for(const y of [.71,1.94,7.64,11.05])k.box(t,1.43,1.87,y,.34,C.iron,a);
    for(const d of sides)rod(k,q(x,d*2.45),t,.67,3.89,.51,C.wood);
    rod(k,t,q(s*3.45),8.27,11.37,.57,C.wood);
    for(const z of [-1.68,1.68]){
      const v=q(s*3.73,z);
      k.box(v,.56,.59,.25,2.94,C.umber,a);
      k.box(v,.64,.68,2.71,.25,C.brass,a);
    }
  }
  k.box(p,15.54,1.44,11.16,1.29,C.wood,a);
  k.box(p,11.97,1.19,1.11,1.07,C.wood,a);
  k.box(p,9.56,4.29,3.14,.35,C.wood,a);
  for(let i=-4;i<=4;i++){
    const t=q(.94*i);
    k.drum(t,.135,2.1,10.87,C.cord,8);
    k.drum(t,.163,3.48,7.69,C.red,8);
    for(const y of [2.32,10.71,12.41])k.drum(t,.244,y,.29,C.brass,8);
    k.drum(t,.189,12.69,.31,C.bronze,8);
  }
  for(const s of sides) {
    const v=q(s*1.89,1.02);
    stack(k,v,a,2.6,.87,true,3.49);
    const t=q(s*2.82,0),rail=q(s*2.82,.78);
    rod(k,t,rail,9.08,9.08,.18,C.bronze);
    k.box(rail,2.41,.22,9,.16,C.wood,a);
    hanging(k,rail,a,9.08,2.39,2.61,'blank',.42);
  }
  hanging(k,q(0,.55),a,11.16,2.18,2.77,'blank',.6);
  const axis=q(-6.41,1.28);
  rod(k,q(-6.41),axis,3.18,3.18,.42,C.iron);
  hoop(k,axis,3.18,1.32,.212,.24,C.bronze,a,0,360,24);
  for(let i=0;i<6;i++){
    const t=i*S/3;
    rod(k,axis,at(axis,a,1.2*Math.sin(t)),3.18,3.18+1.2*Math.cos(t),.133,C.brass);
  }
});

const vats=piece('vats',function vats(k,p,a) {
  ringStop(k,p,2.26,12,S/12);
  plinth(k,p,2.26,0,1.21,C.iron,12,1.94);
  k.drum(p,2.08,1.21,.21,C.brass,12);
  k.drum(p,1.91,1.42,.18,C.cream,12);
  k.ring(p,2.09,.3,1.42,.38,C.bronze,0,360,12);
  for(const s of sides)hoop(k,at(p,a,s*2),1.54,.61,.17,.22,C.bronze,a,-90,90,12);
  rod(k,p,at(p,a,1.76,.31),1.44,4.01,.23,C.wood);
  lit(k,()=>k.drum(p,2.22,.26,.21,C.coal,12,2.15));
});

export const rooms={
  'quiet-porch'(k) {
    facade(k,[-192,-151],0,3,11.7,22,'window');
    for(const x of [-201,-188])table(k,[x,-141],0);
    bank(k,[-210,-123],W,25.32,11.34,3);
    gate(k,threshold(k,'p-a5-2',7),15,16.24,'swing','R');
    corner(k,[-200,-132],'p-a5-2',-190);
  },
  'west-sight-bay'(k) {
    facade(k,[-139,-40],W,2,12.4,24,'open');
    for(const s of sides) {
      table(k,[-125,-39+s*6.21],W);
      desk(k,[-110,-42+s*19.5],s>0?S:0,9.63,3.7,'study');
    }
    tiles(k,[-106,-42],0,4,4);
  },
  'clerestory-balcony'(k) {
    for(const s of sides) {
      facade(k,[-48+s*17.38,-165],0,1,12.87,27,'window');
      table(k,[-48+s*15.64,-154],0);
    }
    desk(k,[-27,-144],E,9.84,3.74,'study');
    gantry(k,[-48,-144],0,29.82,14.13,'struck',3);
    tiles(k,[-48,-138],0,4,4);
    corner(k,'p-a5-2','p-a5-5',-48);
  },
  'scroll-vault'(k) {
    cupboard(k,[-48,-215],0,'holes');
    for(const s of sides)table(k,[-48+s*6.22,-209],0);
  },
  'lamp-crossing'(k) {
    facade(k,[16,-47],0,1,12,23,'window');
    bank(k,[36,-21],E,27.19,13.6,3);
    for(const x of [2,16])watchfire(k,[x,1]);
    for(const x of [14,26])well(k,[x,-36],0,7.22,4.76);
    tiles(k,[14,-18],0,5,5);
    corner(k,'p-a5-5','p-a5-6',-18,true);
  },
  'great-reading-nave'(k) {
    facade(k,[139,62],E,3,12.19,29,'window');
    facade(k,[92,38],0,2,12.14,27,'window');
    facade(k,[102,109],S,3,13.26,28);
    for(const x of [85,96,107])vault(k,x);
    // Centre both fires on the ink well's axis. The first uses the
    // north vault line, leaving the oblique clerestory stair clear.
    const east=k.part.x+k.c.lay.items.get(k.part.id).w/2-2.5,inkZ=64;
    const vaultLine=naveZ-halfSpan;
    for(const s of sides){
      for(const x of [90.5,101.5,112.5])table(k,[x,74+s*23.54],s===1?S:0);
      for(const x of [90.5,101.5,112.5])desk(k,[x,74+s*19.38],s===1?S:0,8.13,2.94,'study');
      watchfire(k,[east,inkZ+s*(inkZ-vaultLine)]);
      truss(k,[96,naveZ+s*halfSpan],0,23.81,12.3);
    }
    well(k,[east,inkZ],E,13.73,4.17);
    corner(k,'p-a5-6',[102,74],74,true);
    corner(k,[102,74],'p-a5-9',74,true);
  },
  'bindery-arch'(k) {
    gate(k,exit(k,3.3),15.51,17,'open','T');
    for(const s of sides)bank(k,[194+s*9,134-s*14],s>0?0:S,15.12,11.12,2);
    corner(k,'p-a5-9',[202,140],194);
  },

  'folio-pier'(k) {
    facade(k,[0,-231],0,3,12,21,'books');
    for(const s of sides)desk(k,[s*14,-215],s*E,8.61,3.27,'sort');
    gantry(k,[0,-205],S,31,14.54,'blank',4);
    corner(k,[0,-214],'p-a6-1',-202,true);
  },
  'thread-west'(k) {
    facade(k,[-126,-102],W,4,11.83,25,'barred');
    sewingFrame(k,[-114,-102],W);
    for(const z of [-120,-84]){
      desk(k,[-107,z],W,8.24,3.72,'sort');
      stack(k,[-113,z],W,3.41,4.31,true);
    }
    tiles(k,[-92,-102],0,4,4);
    corner(k,'p-a6-1','p-a6-4',-102,true);
  },
  'glue-east'(k) {
    facade(k,[126,-105],E,1,13.21,23,'drawers');
    for(const s of sides) {
      for(const x of [95,105])vats(k,[x,-88+s*19],-s*E);
      bank(k,[116,-88+15*s],E,17.65,12.45,2,'holes');
    }
    desk(k,[73,-100],W,8.59,3.26,'sort');
    tiles(k,[92,-88],0,4,4);
  },
  'thread-vault'(k) {
    cupboard(k,[175,-88],E,'holes');
    for(const s of sides) {
      stack(k,[165,-88+s*6],E,2.86,2.33,true);
      vats(k,[158,-88+s*7],E);
    }
  },
  'signature-hub'(k) {
    for(const s of sides) {
      const p=[21*s,2],a=s*E;
      cabinet(k,p,a,13.94,12.73,3.61,'holes',2);
      truss(k,at(p,a,0,1.9),a,14.2,12.23);
      for(const i of [-1,0,1])
        hanging(k,at(p,a,4.31*i,1.94),a,12.23,3.57,5.83,'blank',1.32);
    }
    well(k,[0,-16],0,10.83,4.19);
    tiles(k,[0,2],0,4,4);
    corner(k,'p-a6-4','p-a6-8',2,true);
  },
  'sewing-frame-court'(k) {
    facade(k,[-37,124],W,4,11,27,'books');
    for(const s of sides)facade(k,[s*18.72,153],S,1,12,23,'window');
    sewingFrame(k,[-25,118],W);
    gantry(k,[-29,123],W,32.31,20.34,'blank',2);
    for(const z of [107,129])watchfire(k,[-23,z],W);
    for(const x of [-14,14]) {
      well(k,[x,140],0,8.51,4.47);
      watchfire(k,[x,96]);
    }
    for(const z of [113,123,133])vats(k,[25,z],E);
    tiles(k,[0,118],0,9,9,3.86);
    rule(k,'p-a6-8','p-a6-9');
  },
  'bindery-court-exit'(k) {
    gate(k,exit(k,5),16.44,17.41,'open','L');
    for(const s of sides) {
      bank(k,[17.62*s,206],s*E,26.11,14.72,3,'holes');
      stack(k,[13.43*s,212],s*E,2.33,4.32,true);
    }
    rule(k,'p-a6-9',[0,216]);
  },
};

export const back={
  'the-reading-room'(k) {
    enclosure(k);
    // A pair of arches near the west study looks into the tall Stacks.
    facade(k,[-167,-40],W,3,12.4,29);
    const p=[-158,-40];
    foot(k,p,11,36);
    k.box(p,11,36,0,.84,C.wood);
    for(const z of [-51,-29])watchfire(k,[-158,z],W,.84);
  },
  'high-water':k=>enclosure(k),
};
export const edits={
  // Land on the clear east end of the desk row.
  'p-a5-8':{b:{room:'great-reading-nave',x:.419,y:-.34}},
};
export const roads={...passages(5,'LVLCCVBPV'),...passages(6,'BLPVLLPCP')};
export const views={
  'quiet-porch':shot(0,0,-102,-127,15,21,3.8,-2,-1,54,9),
  'west-sight-bay':shot(6,5,81,76,14,34,5),
  'clerestory-balcony':shot(-8,3,-39,-24,18,34,5),
  'scroll-vault':shot(0,6,0,14,15,19,3),
  'lamp-crossing':shot(-6,-7,-144,-118,18,32,5),
  'great-reading-nave':shot(-8,1,-89,-88,12,38,6),
  'bindery-arch':shot(-6,-5,-122,-138,17,29,5),
  'folio-pier':shot(0,0,174,162,17,28,4),
  'thread-west':shot(6,-5,109,118,19,35,5),
  'glue-east':shot(-8,4,-67,-46,18,34,5),
  'thread-vault':shot(-6,0,-90,-73,15,18,3),
  'signature-hub':shot(-6,-7,-133,-124,18,32,5),
  'sewing-frame-court':shot(7,-5,107,113,15,39,5,-8),
  'bindery-court-exit':shot(0,-7,177,-164,15,29,5),
};
