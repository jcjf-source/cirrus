// Admiralty Pier. A powder quay and a prize quay converge before the
// crossed guns. The aperture narrows only at the two severed sterns.
import { at, angle } from '../cathedral/blocks.js';
import { S, bollard, lamp, pile, wreck, drum, rail, crane, cable, chain, plank, solid } from './kit.js';
import { made, WORKS } from './made/made.js';
import { barrel } from './vessels.js';
import { cask, shot, gun, signal, hold, stores, grating } from './fleet-cargo.js';

const sides=[-1,1];

const stern=made('gilt-stern',(k,s)=>{
  const w0=1.72,p=[s*11.1,-130],pos=(x,z)=>[p[0]+s*x*w0,p[1]+z];
  const box=(x,z,w,d,y,h,c)=>k.box(pos(x,z),w*w0,d,y,h,c);
  // Hollow-looking tumblehome and the keel. The two hulls share a
  // level top, but the break in the planking is different on each.
  box(0,0,3,7.76,-5.8,6.42,S.tar);
  const belt=(b,w,t,W,d,c)=>k.section(p,0,[[-w*w0,b],[w*w0,b],[W*w0,t],[-W*w0,t]],d,c);
  belt(-1,1.22,4.1,2.85,7.44,S.timber);
  belt(3.98,2.85,6.83,2.72,7.51,S.tar);
  belt(6.72,2.72,10.93,2.44,7.32,S.timber);
  belt(10.93,2.42,12.91,.12,7.21,S.oak);
  box(0,0,4.84,7.25,1.61,9.14,S.timber);
  for(const h of [1.29,2.41,3.44,4.17,6.8,9.12,10.82]) {
    const w=h<4?2.86+h*.7:h>7?5.49:5.93;
    box(0,0,w,7.96,h,.23,h<4?S.tar:S.brass);
  }
  for(const h of [4.48,7.17,9.48]){
    for(let j=-2;j<=2;j++) {
      const t=h>9?1.02:1.66;
      box(j*.97,3.74,.77,.27,h,t,S.tar);
      box(j*.97,3.89,.095,.14,h+.06,t-.08,S.oak);
      box(j*.97,3.92,.76,.14,h+t*.69,.088,S.brass);
    }
  }
  for(const v of sides){
    plank(k,pos(v*1.09,3.8),pos(v*2.67,3.8),.24,.07,4.11,.24,S.tar);
    plank(k,pos(v*2.71,3.72),pos(v*2.38,3.72),.37,4.12,10.94,.44,S.oak);
    plank(k,pos(v*2.71,3.72),pos(0,3.72),.35,10.94,12.79,.27,S.brass);
    lamp(k,pos(v*2.24,3.21),2.21,.7,11.04);
    box(0,v*2.87,5.26,.51,6.98,3.81,S.tar);
    box(0,v*2.89,5.52,.69,8.6,.46,S.oak);
  }
  box(0,3.56,.68,.68,10.88,2.21,S.tar);
  lamp(k,pos(0,3.54),1.18,.68,12.79);
  // The guns pass on opposite sides, leaving real air between them.
  const z=-s*2.04;
  box(-1.92,z,2.04,2.33,7.48,1.67,S.tar);
  barrel(k,pos(0,z),[-7.4*s,-130+z],8.79,18.65,1.42);
  for(let i=0;i<3;i++){
    const x=s*(10.61+1.67*i),l=[x,-133.52],r=[x+2.2*s,-137.22];
    k.footing(l,1.16,1.22,6.2);
    plank(k,l,r,.84,-.53,5.14+((i+s+1)%3)*1.13,.83,S.tar);
    solid(k,l,1.61,1.74);
  }
});

function gate(k) {
  for(const s of sides) {
    stern(k,s);
    if(k.finished)WORKS.bedStraps(k,s*11.1,[-125.1,-123.22],8.84);
    const x=s*24;
    signal(k,[x,-118.8],s*.15,8.2);
    for(const z of [-112,-103,-94]) grating(k,[s*27,z],4,5);
    rail(k,[s*33.32,-113.5],[s*33.32,-94.7]);
    stores(k,[s*19,-84],s*-.57);
    for(const z of [-118,-109,-100])bollard(k,[s*30,z]);
    lamp(k,[s*11.39,-78.41],4.54);
    k.bar([s*5.27,-125],[s*5.27,-132],.17,.009,.017,S.brass);
    // Champion positions sit on inset iron plates flush with the yard.
    k.ring([s*4,-104],2.24,.14,.004,.016,S.brass,0,360,32);
  }
}

function approach(k) {
  for(const s of sides){
    for(let i=0;i<6;i++){
      const anchor=[s*(4.1+i*4.45),180];
      if(i%2)lamp(k,anchor,3.72);else bollard(k,anchor);
    }
    stores(k,[s*24.5,206],s*.52);
    signal(k,[s*28,199],s*-.31,7.26);
    // Follow the centre of each ramp back onto the salt. Keep the
    // wreck and the drum on the outer shoulders of the two slipways.
    const road=k.c.lay.B.find(b=>b.id===(s<0?'p-twin-mag':'p-twin-prize'));
    const a=angle(road.A,road.C);
    for(const side of sides) {
      const way=t=>at(road.A,a,t,side*1.12);
      k.bar(way(-36),way(-.06),.26,.002,.015,S.shoal);
    }
    const shoulder=at(road.A,a,-11.25,s*8.9);
    if(s>0)wreck(k,shoulder,a+Math.PI/2,.96);
    else drum(k,shoulder,2,2.8);
  }
  chain(k,[-32,191],[-10,184],-.78,-.78,0,.91);
}
function magazine(k) {
  const tray=[-113,70.9], scale=1.19;
  crane(k,[tray[0],tray[1]+7.37*scale],-Math.PI/2,scale);
  stores(k,[-118,98],-1.52);
  // Load from either shoulder of the nine metre road to the spur.
  // Keep the west tray under the jib and the east pair clear of the
  // diagonal to Muster bridge, including their collision footprints.
  for (const p of [tray,[-94,70.9],[-94,76.2]]) shot(k,p);
  for(const i of [-1,0,1]){
    const v=i*6.7;
    cask(k,[-121,108+v]);
    cask(k,[-118.9,108+v]);
  }
  for(const x of [-103,-96])gun(k,[x,116],1.59,1.24);
  shot(k,[-110,116]);
  for(const z of [74,100,115])lamp(k,[-122,z],4.03);
  rail(k,[-124,91],[-124,116]);
  signal(k,[-76,109],-.27,6.3);
}
function prize(k) {
  for(let j=0;j<3;j++){
    const x=93+j*10,y=7.3+(j===1?2.4:0),z=75;
    for(const s of sides){
      const l=[x+s*3.57,z];
      pile(k,l,y,.44);
      plank(k,l,[x+s*1.08,z],.44,y-3.7,y-.39,.41,S.oak);
    }
    k.box([x,z],8.58,.69,y-.34,.66,S.tar);
    const p=[x,z],b=y-5.71;
    k.drum(p,.182,b+2.22,3.29,S.iron,8);
    k.drum(p,.38,b+.01,.93,S.iron,8);
    for(const [v,r,t,h,c] of [[.71,2.16,1.54,.54,S.brass],[1.25,1.54,1.36,2,S.oak],
      [3.25,1.36,.73,.93,S.brass],[3.94,.84,.84,.42,S.tar]])
      k.drum(p,r,b+v,h,c,12,t);
    k.box(p,.66,.52,b+4.25,1.43,S.iron);
    solid(k,p,4.27,4.27);
  }
  for(const x of [87,93,111])lamp(k,[x,119],4.1);
  const l=[87,116],q=[116,113];
  plank(k,l,q,1.59,0,1.42,1.61,S.timber);
  k.stop([[86,115],[117,112],[117,114],[86,117]]);
  for(const x of [88,102,114]) {
    const p=[x,116-(x-87)*.103];
    k.box(p,.59,1.75,0,1.79+(x-87)*.049,S.iron,-.103);
  }
  stores(k,[119,105],1.49);
  drum(k,[115,90]);
}
function muster(k) {
  for(const s of sides) {
    signal(k,[s*13,-5],0,8.2);
    grating(k,[s*24,11],5,8);
    crane(k,[s*38,15],s<0?3.16:.04,.97);
    stores(k,[s*26,-4],s*-.061);
    rail(k,[s*45,9],[s*45,24]);
    for(const x of [6,14,22])bollard(k,[x*s,34]);
    cable(k,[s*6,34],[s*14,34],.39,.39,.23);
    if(!k.finished)for(const z of [1,9,17,25])k.box([s*5.61,z],.31,6,.009,.013,S.brass);
  }
}
function spur(k) {
  for(let i=0;i<3;i++){
    const p=[-107+i*9,-55];
    gun(k,p,-Math.PI/2,1.23);
    if(i<2)shot(k,[p[0]+4,-54]);
  }
  stores(k,[-111,-39],Math.PI/2);
  signal(k,[-78,-31],.57);
  lamp(k,[-113,-27],3.2);
  drum(k,[-81,-41]);
  grating(k,[-95,-38],7,5);
}
function gangway(k) {
  for(const s of sides){
    rail(k,[s*13,-218],[s*13,-179]);
    for(const z of [-216,-205,-194,-181]) {
      bollard(k,[s*10.5,z]);
      grating(k,[s*7,z],3,6);
    }
    k.bar([s*4.84,-218],[s*4.84,-176],.28,.002,.019,S.brass);
    lamp(k,[s*8.9,-217],4.29);
    pile(k,[s*1.6,-216],2.46,.36);
  }
  k.box([0,-216],4.24,1.37,0,.49,S.iron);
  k.box([0,-216],1.69,.88,.46,.38,S.brass);
  solid(k,[0,-216],4.3,1.39);
}
export const admiralty={
  'twin-landings':approach,'magazine-pier':magazine,'prize-pier':prize,
  'powder-hulk':k=>hold(k,[164,96]),'muster-bridge':muster,'gunners-spur':spur,
  'muster-yard':gate,'last-gangway':gangway
};

// A torn side of each stern still hangs over the flooded cut. Port
// has lost the upper gun deck and starboard still carries a mizzen.
function tornQuarter(k,s) {
  const pt=(x,z)=>[s*x,-134-z];
  const beam=(x,z,u,v,y,h,w,col)=>plank(k,pt(x,z),pt(u,v),w,y,h,w,col);
  const heights=s<0?[13.4,11.5,8.4,7,9.8,6.2]:[13.7,14.3,10.8,12.4,9.3,8.2];
  const frames=[];
  for(const [j,h] of heights.entries()) {
    const x=10.03+1.77*j,z=1.41+3.29*j;
    const u=x+1+j*.46,v=z+.7;
    beam(x-1.8,z,x,z,-3,5,.78,S.tar);
    beam(x,z,u,v,4.71,h*.69,.71,S.timber);
    beam(u,v,u-.84,v+.25,h*.69-.15,h,.65,S.oak);
    if(j===0||j===3)beam(x,z,x-3.17,z+2,1.15,h-2,.7,S.tar);
    frames.push([x,z,u,v]);
  }
  for(let j=0;j<frames.length-1;j++){
    const [x,z,u,v]=frames[j],[X,Z,U,V]=frames[j+1];
    beam(x,z,X,Z,3.1,3.08,.96,S.timber);
    beam(x,z,X,Z,4,4.02,.61,S.tar);
    if(s===1&&j===3||s===-1&&j===1)continue;
    for(let t=0;t<(s>0?4:2);t++)
      beam(u,v,U,V,heights[j]*.64+t*.72,heights[j+1]*.64+t*.72,.78,t===2?S.tar:S.timber);
  }
  const base=pt(13,11),head=pt(s>0?16:10,14),top=s>0?25.9:18.3;
  plank(k,base,head,1.03,-1.91,top,1.09,S.timber);
  beam(10,3,17,16,1.51,1.69,2.01,S.tar);
  cable(k,pt(9,0),head,14.74,top,.9,.107);
  cable(k,head,pt(25,23),top-.46,-1.2,1.61,.092);
  if(s>0){
    beam(10,12,22,16,20.9,22.67,.51,S.oak);
    for(const [x,z,y] of [[10,12,21.2],[22,16,22.82]])cable(k,head,pt(x,z),25.7,y,.47,.077);
  } else {
    beam(9.4,13.5,23,19,17.86,8.51,.77,S.oak);
    chain(k,pt(16,8),pt(28,19),7.92,-.31,2.06,.76);
  }
  k.c.sea?.shadow(...pt(15,11),12,7,s*.89);
}

export function dockyards(k) {
  for(const s of sides) {
    // The finished hull is lofted with open gun decks in scenes.js.
    if(!k.finished) tornQuarter(k,s);
    else k.c.sea?.shadow(s*15,-145,12,7,s*.89);
    const wrecks=s<0?[[43,-169,1.44,.72],[67,23,1.87,-.38],[55,131,1.62,.58],[29,144,1.18,.19],[132,26,1.94,.98]]:
      [[36,-185,1.66,1.77],[62,29,1.76,.44],[58,128,1.17,1.37],[132,26,1.2,1.04]];
    for(const [x,z,h,a] of wrecks) {
      const p=[x*s,z];
      k.footing(p,4,7.27*h,3.8,a);
      wreck(k,p,a,h);
    }
    chain(k,[s*11,-151],[s*25.79,-154],-.36,-.42,-1.61,.75);
  }
}
