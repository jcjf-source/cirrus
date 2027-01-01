// Behind the Veil. The broken optics in the keeper's stores repeat the
// dark lens in the lantern room, then stand between the exit and tower.
import { at, angle, box2, len, lerp, polar, rad } from '../cathedral/blocks.js';
import { S, rock, pile, crate, wreck, bollard, rail, lamp, cable, plank, drum } from './kit.js';
import { solid, ribs, arc, spar, skid, coils, keelbed } from './outliers-rig.js';
import { made, WORKS } from './made/made.js';
import { tower, fresnel } from './outliers-lantern.js';

function wall(k,p,q,h,d=1.36) {
  const a=angle(p,q), L=len(p,q), n=Math.ceil(L/3.5);
  solid(k,lerp(p,q,.5),L,d,h,S.wall,a);
  for(let i=0;i<n;i++){
    const v=lerp(p,q,(i+.5)/n);
    k.box(v,L/n-.071,d+.19,h-.12,.31,i%2?S.stone:S.shoal,a);
  }
  for(const v of [p,q]){
    solid(k,v,d+.51,d+.51,h+.32,S.stone,a);
    k.box(v,d+.71,d+.71,h+.28,.26,S.sand,a);
  }
}

// The first landing looks straight over the reef towards the light.
function landing(k) {
  bollard(k,[-199,-104],.24,1.38);
  bollard(k,[-165,-133],.24,1.38);
  crate(k,[-185,-109],-.05,1.39);
  coils(k,[-182,-121],1.13);
  crate(k,[-180,-124],rad(-15),1.26);
  crate(k,[-178.3,-124.4],.32,.89);
  lamp(k,[-166,-124],4.27);
  wall(k,[-182,-101],[-194,-100],1.16);
  wall(k,[-160,-103],[-160,-116],1.27);
  wall(k,[-203,-118],[-203,-131],1.53);
  rock(k,[-185,-132],.23,4.6,3.9,1.93);
  gauge(k,[-185,-106],.26,5.95);
}

function gauge(k,p,a,h) {
  // Cut a level seat for the stone, including the grid cells beneath
  // its corners. The graduated post and collar must stay on one datum.
  if(k.finished)k.heavy.push([...p,2]);
  const q=(x,z=0)=>at(p,a,x,z);
  solid(k,p,1.89,1.72,.62,S.wall,a);
  k.drum(p,.72,.57,.6,S.rust,8,.4);
  k.box(p,.75,.61,1.07,h-1.47,S.shoal,a);
  k.box(q(0,.31),.23,.083,1.33,h-1.96,S.iron,a);
  for(let j=0;j<(h-1.85)*2.5;j++){
    k.box(q(j%5 ? .17 : .04,.36),j%5 ? .33 : .62,.1,1.32+.4*j,.072,S.brass,a);
  }
  for(const y of [h-.48,1.16]) k.box(p,.91,.91,y,.19,S.rust,a);
  k.drum(p,.56,h-.31,.4,S.iron,8,.27);
  k.drum(p,.16,h+.09,.45,S.brass,8,.081);
}

// Travelling hoist above the old service trestle. The wheel is a drum
// with an open centre and the winch axle passes through both supports.
function hoist(k,p,a,s) {
  const pos=(u,v=0)=>at(p,a,u*s,v*s);
  for(const u of [-2.69,2.69]){
    const q=pos(u);
    solid(k,q,2.19*s,2.5*s,.62*s,S.wall,a);
    k.box(q,.92*s,1.16*s,.56*s,6.11*s,S.timber,a);
    for(const t of [-1,1]) plank(k,pos(u,t),q,.33*s,.52*s,2.17*s,.48*s,S.oak);
  }
  k.box(p,7.8*s,1.11*s,6.57*s,.64*s,S.timber,a);
  k.box(p,7.08*s,.34*s,4.62*s,.38*s,S.iron,a);
  for(const t of [-1,1]){
    const q=pos(2.68*t);
    arc(k,q,a+rad(90),4.81*s,1.5*s,.21*s,.43*s,S.rust,0,360,20);
    for(let j=0;j<4;j++){
      const v=j*Math.PI/4;
      const u=1.4*Math.cos(v),h=1.4*Math.sin(v);
      const loc=z=>at(q,a,0,z*s);
      if(j===2) k.box(q,.23*s,.18*s,3.39*s,2.79*s,S.iron,a);
      else plank(k,loc(-u),loc(u),.21*s,(4.69-h)*s,(4.69+h)*s,.19*s,S.iron);
    }
  }
  for(const u of [-.72,.72]) k.box(pos(u),.091*s,.11*s,2.98*s,3.71*s,S.tar,a);
  k.box(p,1.96*s,.69*s,2.89*s,.49*s,S.brass,a);
}

function bridge(k) {
  hoist(k,[-139,16],rad(90),1.46);
  drum(k,[-136,28],2.08,3.21);
  wall(k,[-118,-4],[-103,-4],1.2);
  wall(k,[-132,35],[-106,35],1.24);
  rock(k,[-91,2],.2,5.92,5.02,2.16);
  ribs(k,[-91,4],.24,5,.86,8);
  for(const [x,z,a] of [[-119,1,1.48],[-86,23,1.6]]) gauge(k,[x,z],a,5.33);
  hoist(k,[-93,31],rad(-22),.84);
  crate(k,[-100,31],-.27);
  coils(k,[-103,31],1.27);
  coils(k,[-129,19],1.14);
  lamp(k,[-105,-2],3.72);
  crate(k,[-87,26],.24,1.36);
  crate(k,[-85,26],.11,.88);
  for(const x of [-131,-94]) {
    for(let i=-5;i<=5;i++) k.box([x,16+1.24*i],6.81,1.16,.012,.05,i%2?S.sand:S.oak,.02);
  }
}

function rack(k,p,a,r,broken=false) {
  const q=(u,v=0)=>at(p,a,u,v);
  const y=r+.69;
  solid(k,p,2.54*r,1.25*r,.64,S.tar,a);
  fresnel(k,p,a,y,r,broken);
  for(const s of [-1,1]){
    const u=1.08*r*s;
    k.box(q(u),.19*r,.4*r,.6,y+.08,S.timber,a);
    for(const t of [-1,1]) plank(k,q(u,.51*r*t),q(u),.13*r,.6,y-.53,.38,S.oak);
    k.box(q(u),.23*r,.39*r,y-.21,.42,S.rust,a);
  }
  // The angled braces fill the footprint of the raised plinth.
  for(const s of [-1,1]) k.box(q(0,s*r*.45),2.35*r,.15,.27,.51,S.timber,a);
}

function stores(k) {
  crate(k,[-58,117],.18,.94);
  crate(k,[-56.4,117.6],-.06,1.14);
  coils(k,[-59,119]);
  rack(k,[-46,118],.04,3.89);
  rack(k,[-26,150],rad(208),3.39,true);
  rack(k,[-75.1,126],rad(-56),2.14,true);
  for(const [x,z,a,s] of [[-77,136,.21,1.61],[-79,135,-.19,1.3],[-77,147,-.1,1.18],
    [-36,152,.36,1.66],[-33,154,.08,1.22],[-18,122,-.2,1.48]]) crate(k,[x,z],a,s);
  lamp(k,[-52,152],3.82);
  lamp(k,[-38,120],3.71);
  wall(k,[-53,156],[-38,156],1.37);
  rock(k,[-18,145],.48,4.74,2.65,1.15);
}

const jewel=made('jewel',(k,q,y,h,j)=>{
  k.drum(q,.93,y,h,j%2?S.glass:S.shoal,5,.19);
});

function vault(k) {
  for(const s of [-1,1]){
    const p=[-126,148+s*9];
    solid(k,p,14.76,2.05,2.1,S.timber);
    k.box(p,14.4,2.26,2.09,.16,S.tar);
    for(let j=0;j<5;j++){
      const q=at(p,0,(j-2)*2.43);
      k.box(q,1.93,1.92,2.24,.23,S.rust);
      jewel(k,q,2.47,1.31+(j%3)*.48,j);
    }
  }
  rack(k,[-135,148],rad(-90),3.76);
  crate(k,[-121,142],.11);
  crate(k,[-122,142],-.18,.74);
  lamp(k,[-130,153],3.34);
}

function gaugeShoal(k) {
  if(k.finished) {
    // The sighting marks and the timber bridge carry the same open
    // line from the landing. Let the salt rise behind the gauges.
    const road=k.c.lay.B.find(b=>b.id==='p-shoal-raft');
    const lip=lerp(road.A,road.C,road.s0/road.L);
    const start=[k.part.x+k.part.enter[0],k.part.z+k.part.enter[1]];
    for(let i=0;i<=10;i++) {
      const q=lerp(start,lip,i/10);
      k.heavy.push([...q,5.7]);
      (k.fittings??=[]).push([...q,2.3]);
    }
  }
  const bank=[[-4,.85,5.9],[9,1.5,8.88],[20,2.05,10.51]];
  for(let i=0;i<bank.length;i++) {
    const [x,z,h]=bank[i];
    gauge(k,[x,z],.07,h);
    if(i) {
      const [u,v,H]=bank[i-1];
      cable(k,[u,v],[x,z],H-.5,h-.5,1.56,.074);
    }
  }
  for(const [x,z,d,h] of [[2,29,-116,4.3],[23,27,-140,6.2],[28,24,-128,3.87]]) gauge(k,[x,z],rad(d),h);
  rail(k,[-5,31],[12,31]);
  rock(k,[12,28],.13,5.93,3.1,1.08);
  pile(k,[-4,24],1.62);
  pile(k,[32,5],1.95);
  for(let i=0;i<8;i++) {
    const p=[7+i*2.04,12.28];
    k.box(p,1.97,11.25-i*.43,.014,.038,i%4?S.sand:S.shoal,-.09);
  }
}

function basalt(k,p,a,h) {
  // A low fan of columnar basalt with old tide bands near the bases.
  for(const [i,[x,z,w,d]] of [[0,0,1.96,1],[-2.61,.2,1.5,.65],[2.64,-.2,1.51,.81],
    [1.21,2.31,1.57,.51],[-1.19,2.38,1.28,.32]].entries()){
    const q=at(p,a,x,z), R=w*.95;
    if(k.layer==='surrounds') k.footing(q,w*1.61,w*1.61,3.51,a);
    else k.stop(box2(q,w*2,w*2,a));
    if(k.finished) {
      WORKS.basalt(k,q,a,w,h*d,i);
      continue;
    }
    k.drum(q,w,0,h*d,S.wall,6,R,a);
    k.drum(q,R,h*d-.028,.16,i%3?S.stone:S.shoal,6,R*.95,a);
    k.drum(q,w+.06,.19,.16,S.shoal,6,w,a);
  }
}

function lower(k) {
  basalt(k,[64,111],.04,4.82);
  basalt(k,[112,130],rad(72),3.42);
  basalt(k,[96,145],rad(176),1.87);
  ribs(k,[83,109],.01,7,1.19,38);
  wreck(k,[60.5,137.5],rad(-77),1.06);
  wreck(k,[113,113],rad(133),1.34);
  crate(k,[75,112],.35,1.19);
  coils(k,[72,114],.9);
  rail(k,[71,145],[86,145]);
  lamp(k,[94,110],3.59);
  bollard(k,[110,105],-.11,1.19);
}

function raft(k) {
  const p=[132,-16], q=k.c.lay.items.get('z-fallen-tower');
  tower(k,[q.x,q.y],rad(q.angle));
  // Broken setting-out marks survive at the sixteen bearings of the
  // light. Keep the entire working circle quiet and free of obstacles.
  if(k.finished) k.ring(p,23.04,.3,.03,.012,S.wall,0,360,160);
  for(let i=0;i<16;i++){
    const d=i*22.5;
    k.box(polar(p,22.3,d),.24,1.31,.012,.01,S.stone,rad(d));
    if(!k.finished) k.ring(p,23.04,.17,.014,.008,S.shoal,d-9,d+9,5);
  }
  // The curb runs clockwise as far as the south gangplank.
  const rim=k.c.lay.items.get('z-raft-southrim');
  for(let i=0;i<7;i++){
    const t=142+6.18*i, m=polar(p,31.6,t);
    solid(k,m,3.42,rim.w,.39,S.tar,rad(t));
    k.box(m,3.33,1.27,.38,rim.height-.38,S.timber,rad(t));
  }
  ribs(k,[114,-37],rad(-36),5,.98,6);
  wreck(k,[161,-19],rad(-23),1.14);
  rock(k,[156,-31],.34,5.41,4.59,2.07);
  rock(k,[158,-4],.43,3.88,4.67,1.45);
  rock(k,[106,-24],.06,4.66,4.29,1.24);
  bollard(k,[131,-45],.05,1.12);
  bollard(k,[102,-16],-.13,1.09);
}

function blind(k) {
  // Seen from the exit, the torn back of an old lens frames the return
  // view. Empty central rings align with the approach and the lower reef.
  const p=[156,-137], a=rad(179), r=5.42;
  fresnel(k,p,a,5.94,r,true);
  for(const sign of [-1,1]){
    const q=at(p,a,sign*5.74);
    solid(k,q,1.73,2.15,6.68,S.stone,a);
    k.box(q,2.13,2.46,6.53,.39,S.wall,a);
    k.box(q,2.27,2.54,6.89,.17,S.pale,a);
  }
  solid(k,p,10.2,1.64,1.81,S.wall,a);
  k.box(p,10.26,1.76,1.75,.21,S.stone,a);
  wall(k,[128,-162],[147,-162],1.27);
  wall(k,[165,-159],[171,-148],1.43);
  gauge(k,[133,-151],-.43,6.1);
  crate(k,[167,-143],.17,1.32);
  rock(k,[131,-139],.31,5.28,3.39,1.38);
  for(const x of [137,143]) k.box([x,-150],1.61,6.47,.017,.18,S.shoal,.19);
}

export const reef={
  'keepers-house':landing,'service-bridge':bridge,'lens-stores':stores,
  'fresnel-vault':vault,'tide-gauge-shoal':gaugeShoal,'lower-reef':lower,
  'foundation-raft':raft,'blind-side':blind,
};

export function shoals(k) {
  for(const [x,z,d,h] of [[-143,-64,62,3.82],[-110,-56,-35,6.92],[-42,-61,-21,4.78],
    [31,66,144,6.38],[73,25,-13,4.75],[171,-43,-61,3.44],[177,-28,88,2.42],
    [155,42,23,4.31],[42,99,-23,3.86],[97,-86,46,4.81]]) basalt(k,[x,z],rad(d),h);
  for(const [x,z,d,s] of [[-170,-30,32,1.41],[-47,34,44,1.49],[177,16,139,1.76],
    [79,70,-41,1.38],[96,-45,-37,1.14],[171,-91,11,1.28]]){
    const p=[x,z], a=rad(d);
    if(k.finished && x===96) {
      WORKS.lightship(k,p);
      continue;
    }
    skid(k,p,a,s,z>0);
    ribs(k,p,a,7,s,22);
  }
  for(const [x,z,d,s] of [[-161,58,41,1.49],[132,46,-36,1.36],[203,-71,75,1.86],[-92,-78,-74,1.65]]){
    const p=[x,z];
    keelbed(k,p,rad(d),s);
    wreck(k,p,rad(d),s);
    spar(k,p,rad(d),8.66*s,24);
  }
}
