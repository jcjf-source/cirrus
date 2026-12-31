// Binding and printing meet at the last corner. A high, open folio
// becomes a marked proof caught between two sets of geared rollers.
import {C,E,S,W,sides,at,rad,piece,solid,trim,foot,ringStop,plinth,
  motion,wheel,rod,page,stack,watchfire,cabinet} from './craft.js';
import {pier,threshold,gate,exit,bank,facade,gantry,hanging,
  truss,well,tiles,cupboard,enclosure} from './hall.js';
import {rule,corner,passages} from './ways.js';
import {shot} from './views.js';
import {press} from './presshouse.js';

// A round horizontal arbor. The solid ends and the hollow gear share
// one axis, so the rim rotates in its bearing instead of orbiting it.
function shaft(k,p,a,y,r,d,c,n=20) {
  k.section(p,a,Array.from({length:n},(_,i)=>{
    const t=i*2*S/n;
    return [r*Math.cos(t),y+r*Math.sin(t)];
  }),d,c);
  k.record(p,r*2,d,y-r,r*2,a,c,'roller');
}

const bobbin=piece('bobbin',function(k,p,r=2.52,h=9) {
  ringStop(k,p,r,16);
  plinth(k,p,r,0,.86,C.wood,16,r,0);
  k.drum(p,r*.68,.86,h-1.72,C.cord,16);
  const n=Math.ceil(h/.48),dy=(h-1.72)/n;
  for(let i=0;i<n;i++)
    k.drum(p,r*(.8-.04*Math.cos(4*i)),.86+i*dy,dy+.01,i%2?C.red:C.cord,16,r*.82);
  k.drum(p,r,h-.86,.56,C.wood,16);
  k.drum(p,r*.89,h-.3,.3,C.brass,16);
  k.drum(p,r*.24,h,.87,C.iron,10);
});

// Turn the spine toward the centre of each shelf. The fore-edge and
// all raised bands wrap around the book's front, back and spine.
const volumes=piece('volumes',function(k,p,a,heights=[10,13,11],w=2.6,d=4.9) {
  const width=w*heights.length;
  solid(k,p,width,d,a);
  k.box(p,width,d,0,.46,C.edge,a);
  heights.forEach((h,i)=>{
    const t=at(p,a,w*(i-(heights.length-1)/2)),z=d*.4;
    const c=[C.oak,C.leather,C.umber][i%3];
    k.box(t,w*.82,d*.83,.46,h-.57,C.cream,a);
    for(const s of sides)k.box(at(t,a,s*.446*w),w*.09,d,.46,h-.46,c,a);
    k.box(at(t,a,0,z),w*.98,d*.2,.46,h-.46,c,a);
    for(const v of [.12,.23,.65,.83,.91]){
      const y=.47+(h-.77)*v;
      trim(k,t,w*.995,d*1.02,y,.29,C.bronze,a);
      trim(k,t,w,d*1.025,y+.07,.083,C.brass,a);
    }
    const plate=at(t,a,0,d*.5);
    trim(k,plate,w*.71,.13,h*.68,h*.137,C.bronze,a);
    trim(k,at(plate,a,0,.066),w*.59,.09,h*.7,h*.091,C.oak,a);
  });
});

const codex=piece('codex',function(k) {
  const p=[-100,-135],spine=at(p,0,0,-.31);
  foot(k,p,18,7);
  solid(k,p,18,7);
  k.box(p,18,7,0,.57,C.edge);
  k.box(p,17.27,6.62,.57,.36,C.bronze);
  for(const s of sides) {
    const arm=at(p,0,s*5.61);
    k.box(arm,1.14,6.04,.93,.64,C.iron);
    for(const d of sides)
      rod(k,at(arm,0,0,d*2.76),arm,1.43,3.42,.57,C.iron);
    rod(k,arm,at(arm,0,0,-2.33),1.27,11.49,.58,C.steel);
    rod(k,at(arm,0,0,-2.3),at(arm,0,0,-1.23),11.35,11.35,.44,C.bronze);
    const hub=at(arm,0,0,-2.37);
    wheel(k,hub,8.82,1.82,0,18,C.bronze);
    rod(k,at(arm,0,0,-3.11),at(arm,0,0,-.62),8.82,8.82,.7,C.iron);
    // The two leaves meet at their fold. Their loaded trays share
    // a datum with the high point of the iron cradle.
    const a=rad(s*16.2),q=(x,z=0)=>at(spine,a,s*x,z);
    k.box(q(4,-1.14),8.28,.71,3.26,13.74,C.leather,a);
    k.box(q(4,-.02),8.57,3.23,2.79,.49,C.iron,a);
    k.box(q(4,.03),8.63,3.36,3.12,.17,C.brass,a);
    for(let i=0;i<5;i++){
      const w=7.92-i*.109,y=3.43+i*.047;
      k.box(q(w/2,-.679+i*.238),w,.26,y,13.12-i*.092,i%2?C.cream:C.paper,a);
    }
    page(k,at(spine,a,s*3.76,.441),a,3.72,7.49,12.58,s<0?'blank':'white');
    for(const y of [4.06,15.83]) {
      const corner=q(7.84,.09);
      trim(k,corner,.61,1.04,y,.62,C.bronze,a);
    }
    for(let i=0;i<18;i++) {
      const l=i%5===4?4.11:5.35-.19*(i%3);
      if(i%5!==0)trim(k,q(1.21+l/2,.481),l,.027,14.78-i*.556,.061,C.print,a);
    }
  }
  for(const s of sides){
    const bearing=at(p,0,s*8.11,1.11);
    k.box(bearing,.83,1.33,.93,7.21,C.iron);
    rod(k,at(p,0,s*8.11,.76),at(p,0,s*8.11,2.74),7.42,7.42,.42,C.bronze);
    wheel(k,at(p,0,s*8.11,2.46),7.42,1.09,0,16,C.brass);
  }
  // Feed the red cord down through the centre of the book and let
  // it break over the lip of the same stand that carries the covers.
  const v=at(spine,0,0,.66),lip=at(spine,0,0,1.82);
  k.drum(spine,.82,3.29,13.67,C.leather,16);
  rod(k,v,v,16.96,4.22,.72,C.red,.45);
  rod(k,v,lip,4.25,3.38,.47,C.red,.72);
  k.box(lip,.72,.29,1.44,1.97,C.red);
  trim(k,lip,.74,.31,1.67,.19,C.brass);
  k.section(lip,0,[[-.36,1.49],[0,1.49],[-.36,1.08]],.31,C.red);
  k.section(lip,0,[[.36,1.49],[0,1.49],[.36,1.08]],.31,C.red);
});

const rollers=piece('rollers',function(k,p,a,n=3) {
  const q=(x,z=0)=>at(p,a,x,z);
  const d=22,w=10,spacing=4.37,h=3.43+(n-1)*spacing+3.83;
  const teeth=20,r=spacing/(2-2.68/teeth);
  solid(k,p,w,d,a);
  k.box(p,w,d,0,.59,C.edge,a);
  k.box(p,9.73,21.71,.59,.34,C.iron,a);
  for(const s of sides){
    const z=s*8.21,t=q(0,z);
    k.box(t,9.37,1.52,.93,.64,C.steel,a);
    for(const side of sides) {
      const v=q(side*3.54,z);
      k.box(v,.76,1.39,1.57,h-2.43,C.iron,a);
      trim(k,v,.36,1.41,1.59,h-2.48,C.steel,a);
    }
    k.box(t,8.62,1.61,h-.86,.86,C.bronze,a);
    rod(k,q(-3.53,z),q(0,z),h-.91,h-2.46,.48,C.iron);
    rod(k,q(3.53,z),q(0,z),h-.91,h-2.46,.48,C.iron);
  }
  for(const x of [-3.54,3.54])truss(k,q(x),a+E,17.41,h-1.13,1.12);
  for(let i=0;i<n;i++){
    const y=3.43+spacing*i;
    for(const s of sides) {
      const t=q(0,8.21*s);
      k.box(t,7.07,1.39,y-.25,.5,C.iron,a);
      shaft(k,t,a,y,1.24,1.73,C.steel,12);
      shaft(k,t,a,y,.79,1.88,C.bronze,12);
    }
    motion(k,p,y,a,'spin',i%2?.52:-.52,()=>{
      shaft(k,p,a,y,.43,20.97,C.steel,12);
      shaft(k,p,a,y,2.09,14.68,C.ink,24);
      for(const s of sides){
        shaft(k,q(0,s*7.19),a,y,2.14,.37,C.bronze);
        shaft(k,q(0,s*6.71),a,y,2.11,.14,C.steel);
        const u=q(0,s*9.61);
        wheel(k,u,y,r,a,teeth,C.bronze);
        shaft(k,u,a,y,.44,.84,C.brass,12);
      }
      for(let j=0;j<3;j++) {
        const t=2*S*j/3;
        trim(k,q(2.06*Math.sin(t)),.18,12.81,y+2.06*Math.cos(t)-.064,.126,C.dark,a);
      }
    },i%2?S/teeth:0);
  }
});

// No passage here. Only a thin line of sight between shutter leaves,
// across deep water to a flywheel and a ram in the adjoining hall.
const shutter=piece('shutter',function(k) {
  const p=[-24,-27];
  for(const s of sides){
    const q=at(p,0,s*4.21);
    cabinet(k,q,0,6.97,13.2,3.13,'holes',1);
    k.box(at(p,0,s*1.01),.55,3.38,0,13.19,C.iron);
  }
  solid(k,p,15.4,3.13);
  k.box(p,15.62,3.51,11.37,1.91,C.iron);
  k.box(p,15.62,3.51,0,.8,C.bronze);
});

// Whatever a visitor finds in use along the rims: presses, benches,
// crates. The grey box holds the ground the finished thing stands on.
const prop=piece('prop',function(k,kind,p,a,w,d,h) {
  solid(k,p,w,d,a);
  k.box(p,w,d,0,h,C.wood,a);
});

const trough=piece('trough',well);

const cords=piece('cords',function(k,t) {
  for(const d of [-.44,0,.44])rod(k,at(t,0,0,d),[28,111+d],8.34+d,8.34+d,.161,C.red);
});

const drip=piece('drip',function(k,s) {
  for(const x of [-207,-197]){
    pier(k,[x,92+s*16.43],0,8.19,1.97);
    const t=[x,92+s*12.81];
    rod(k,[x,92+s*16.43],t,7.43,7.43,.92,C.iron);
    k.drum(t,.67,4.12,3.78,C.iron);
    k.drum(t,.76,4.12,.31,C.bronze);
    k.drum(t,.13,.26,3.86,C.ink);
  }
});

const proofs=piece('proofs',function(k) {
  for(const s of sides){
    hanging(k,[92+s*14.61,-84],0,15.89,8.68,8.46,'struck',1.28);
    hanging(k,[92+s*8,-84],0,15.89,3.89,5.24,'blank',1.11);
  }
});

export const rooms={
  'bobbin-quay'(k) {
    facade(k,[206,152],E,3,12,22,'books');
    for(const z of [141,161])bobbin(k,[195,z],2.81,10.42);
    for(const x of [166,181])stack(k,[x,167],S,3.82,3.37);
    prop(k,'awls',[191,135.2],0,8,1.6,5.8);
    prop(k,'leather',[158.9,164],-E,6.6,2.4,1.5);
    prop(k,'crates',[197.6,151],0,3,3.4,2);
    gate(k,threshold(k,'p-a7-1',7.4),16.47,17.31,'swing','K');
    corner(k,[186,158],'p-a7-1',152,true);
  },
  'trestle-east'(k) {
    facade(k,[182,28],E,4,12.7,25);
    for(const z of [14,28,42])volumes(k,[171,z],E,[9,11,15,14],2.82,5.72);
    for(const x of [136,154])bobbin(k,[x,5]);
    prop(k,'press',[145,4.7],0,4.9,3.8,7.7);
    prop(k,'leather',[122.3,27],-E,6.6,2.4,1.5);
    prop(k,'crates',[173.2,52.2],0,3.2,2.6,1.6);
    gantry(k,[145,23],0,37.8,18.3,'blank',3);
    tiles(k,[148,28],0,5,4);
    corner(k,'p-a7-1','p-a7-4',28,true);
  },
  'cord-loft'(k) {
    facade(k,[10,79],0,1,12,24,'barred');
    for(const s of sides){
      volumes(k,[28+12.72*s,126],S);
      const t=[28+s*19.72,111];
      bobbin(k,t,2.36,9.42);
      cords(k,t);
    }
    prop(k,'sewing',[2.2,119],-E,5.4,2.3,1.5);
    prop(k,'crates',[53.3,105.5],0,2.9,3.4,1.9);
    tiles(k,[28,108],0,4,4);
  },
  'awl-vault'(k) {
    cupboard(k,[28,187],S);
    for(const s of sides)bobbin(k,[28+6.22*s,179],1.54,4.67);
  },
  'spine-landing'(k) {
    facade(k,[24,-54],0,3,12,26);
    bank(k,[44,-32],E,21.27,14.35,2,'books',3,1);
    for(const x of [11,27])volumes(k,[x,-43],0,[10,13,12]);
    prop(k,'press-low',[1.2,-20.5],-E,3.2,2.6,4.6);
    prop(k,'spools',[9.5,-6.6],0,4.6,2.2,1.5);
    tiles(k,[22,-26],0,4,4);
    corner(k,'p-a7-4','p-a7-6',22);
  },
  'bookbinder-court'(k) {
    codex(k);
    facade(k,[-100,-145],0,4,12.24,26,'barred');
    facade(k,[-139,-138],W,2,12.1,24,'books');
    facade(k,[-61,-118],E,3,12.1,24,'books');
    for(const s of sides) {
      const a=rad(s*42);
      volumes(k,at([-100,-108],a,0,-26.88),a,[12,16,13,14],2.74,5.61);
      watchfire(k,[-100+s*13,-127]);
    }
    prop(k,'reel-low',[-88.8,-82.4],rad(20),3.4,2.2,1.9);
    prop(k,'sewing-low',[-117.6,-84],rad(-34),5,2.1,1.5);
    volumes(k,[-73,-110],E,[11,13,12]);
    volumes(k,[-124,-98],rad(-112.5),[11,14,12]);
  },
  'margins-nw-exit'(k) {
    gate(k,exit(k,4.5),15,16,'open');
    for(const s of sides) {
      volumes(k,[-189,-124+s*14],s>0?S:0,[10,13,12,9]);
      bobbin(k,[-207,-124+13*s],2.3,7);
    }
    corner(k,'p-a7-8',[-204,-126],-193);
  },

  'margin-entry'(k) {
    facade(k,[-200,67],0,3,12.17,23,'barred');
    for(const s of sides){
      trough(k,[-202,92+s*13],0,14.76,4.21);
      drip(k,s);
    }
    gate(k,threshold(k,'p-a8-1',7),15.89,16.77,'swing','I');
    rule(k,[-208,92],'p-a8-1');
  },
  'brayer-yard'(k) {
    facade(k,[-106,122],S,3,12.55,23,'barred');
    rollers(k,[-104,73.05],E,2);
    for(const s of sides)stack(k,[-104+12*s,109],S,3.19,2.94,true);
    prop(k,'barrels',[-126.6,72.4],0,4.2,3,2.4);
    prop(k,'ink',[-75.6,91],E,6.4,2.3,1.5);
    tiles(k,[-102,92],0,4,4);
    corner(k,'p-a8-1','p-a8-2',-94);
  },
  'galley-south'(k) {
    facade(k,[-45,150],W,2,11,21,'books');
    gantry(k,[-12,155],S,40,17.13,'struck',5);
    for(const s of sides){
      trough(k,[-12+18*s,144],0,6.82,4.63);
      stack(k,[-12+16*s,161],S,2.67,3.14,true);
    }
    prop(k,'ink',[-36.2,151],-E,6,2.3,1.5);
    prop(k,'barrels',[12.4,147],0,3.2,3.2,2.4);
    tiles(k,[-12,146],0,4,4);
    // One square corner, clear of the two ink troughs
    corner(k,'p-a8-2','p-a8-4',-12);
  },
  'ink-vat-vault'(k) {
    cupboard(k,[-12,223],S,'holes');
    for(const s of sides)trough(k,[-12+s*5.27,213],0,4.34,6.48);
  },
  'slit-lookout'(k) {
    shutter(k);
    bank(k,[-36,-13],W,18.47,12.52,2);
    trough(k,[6,4],0,6.41,5.62);
    prop(k,'barrels-low',[-31,12],0,4.2,3,1.6);
    prop(k,'bales',[9.2,-13],E,4,2.6,2.6);
    tiles(k,[-14,-8],0,4,4);
    corner(k,'p-a8-4','p-a8-5',-8,true);
  },
  'roller-gauntlet'(k) {
    truss(k,[92,-84],0,48.12,15.89);
    // Keep both end bearings under the common truss. The two-metre
    // stagger leaves the upper aisle open past the west foot and the
    // far arch jamb clear of the east foot.
    for(const s of sides){
      rollers(k,[92+s*25,-84+s*2],0);
    }
    proofs(k);
    for(const s of sides)watchfire(k,[92+s*15,-103.2]);
    facade(k,[92,-122],0,3,11.24,24,'barred');
    gate(k,threshold(k,'p-a8-8',12.1),15.38,17.42,'white');
    tiles(k,[92,-84],0,7,8,4.14);
    corner(k,'p-a8-5','p-a8-8',92);
  },
  'press-room-door'(k) {
    facade(k,[182,-183],0,2,12,24,'window');
    gate(k,exit(k,4.21),17,19,'white');
    for(const s of sides)watchfire(k,[176+9*s,-158+13*s]);
    prop(k,'bales',[161,-174.6],0,6,2.8,2.6);
    prop(k,'gears',[193.4,-148],E,5,2.6,3.6);
    corner(k,'p-a8-8',[184,-164],-158,true);
  },
};

export const back={
  'the-bindery':k=>enclosure(k),
  'the-margins'(k){
    enclosure(k);
    // Only the shutter looks into this dark bay. Its side walls stop
    // a clear view of the press from the two raised approaches.
    const p=[-24,-72];
    foot(k,p,36,29);
    k.box(p,36,29,0,.51,C.shale);
    k.box(at(p,0,0,-13.26),36,2.46,.51,26,C.umber);
    for(const s of sides){
      k.box(at(p,0,16.82*s),2.36,28.36,.51,26,C.umber);
      k.box(at(p,0,10.46*s,13.23),14.84,2.51,.51,26,C.umber);
      pier(k,at(p,0,3.87*s,13.25),0,26,1.72,2.83,.51);
    }
    k.box(at(p,0,0,13.23),35.91,2.59,20.41,6.1,C.iron);
    press(k,p,0);
  },
};
export const edits={
  'z-a8-roll-w':{y:-86},'z-a8-roll-e':{y:-82},
  // Approach the north-west corner across its free diagonal, keeping
  // the return aisle out of the western roller's bearing.
  'p-a8-7':{a:{room:'slit-lookout',x:.32,y:-.412},b:{room:'roller-gauntlet',x:-.424,y:-.432}},
};
// The red rule lies flat on what is walked on. In the finished hall it
// has to stay when things before the camera go away.
const lies=draw=>(k,b)=>{
  if(!k.firm)return draw(k,b);
  const run=k.run;
  k.run=(...q)=>k.firm(()=>run.apply(k,q));
  try{return draw(k,b);}finally{delete k.run;}
};
export const roads=Object.fromEntries(Object.entries(
  {...passages(7,'BLBVCPVC'),...passages(8,'LCLPVLCV')})
  .map(([id,draw])=>[id,lies(draw)]));
export const views={
  'bobbin-quay':shot(0,0,21,13,16,25,4),
  'trestle-east':shot(-7,5,-73,-64,16,35,5),
  'cord-loft':shot(6,-6,154,162,15,29,5),
  'awl-vault':shot(0,-6,180,164,14,19,3),
  'spine-landing':shot(7,5,34,43,17,32,5),
  'bookbinder-court':shot(-4,9,-9,-9,14,42,6,0,-8),
  'margins-nw-exit':shot(8,2,79,76,16,27,4),
  'margin-entry':shot(0,0,-90,-79,17,26,4),
  'brayer-yard':shot(-7,4,-29,-28,17,28,4),
  'galley-south':shot(-6,-5,-152,-155,17,33,5),
  'ink-vat-vault':shot(0,-6,180,163,15,18,3),
  'slit-lookout':shot(-10,5,0,-12,15,31,5,-5),
  'roller-gauntlet':shot(-4,10,-8,-13,13,44,6),
  'press-room-door':shot(-7,5,-53,-51,15,28,5),
};
