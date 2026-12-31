import { Blocks, C, rad, at, polar, box2 } from './blocks.js';
import { pier, arch, web, arcade, crossing, portal, radialBays, chapel, lowWall, ruin, rubble } from './vault.js';
import { partition } from './decks.js';

// A glazed opening in silhouette. The void between uprights is real,
// so the gallery looks through the screen towards the arrival court.
function screen(k,p,a,count,span) {
  const atU=u=>at(p,a,u), w=span/count;
  k.box(p,span,1.16,0,1.36,C.base,a,'screen');
  k.box(p,span,.98,1.36,.21,C.light,a,'screen');
  k.stop(box2(p,span,1.16,a));
  for(let i=0;i<=count;i++) {
    const u=w*i-span/2, post=atU(u);
    k.box(post,.61,.82,1.55,9.47,C.iron,a,'pier');
    k.box(post,.89,.99,7.23,.32,C.course,a,'pier');
    k.drum(post,.54,11,1,C.iron,4,.06,a+Math.PI/4);
    if(!i) continue;
    arch(k,atU(u-w+.25),atU(u-.25),7.45,3.42,{depth:.4,band:.33,color:C.iron});
    for(let j=0;j<=3;j++){
      const dx=u-w+.28+j*(w-.56)/3;
      if(j>0 && j<3) k.box(atU(dx),.18,.31,1.55,5.92,C.iron,a,'pier');
      if(j) arch(k,atU(dx-(w-.56)/3),atU(dx),6.14,1.58,{depth:.23,band:.16,color:C.iron});
    }
    const mid=atU(u-w/2);
    // A clerestory wheel spans the two centre mullions.
    const r=1.14;
    for(let j=0;j<12;j++) {
      const vertex=(i,ext)=>[ext*Math.cos(rad(i*30)),8.48+ext*Math.sin(rad(i*30))];
      k.section(mid,a,[vertex(j,r),vertex(j+1,r),vertex(j+1,r+.16),vertex(j,r+.16)],.28,C.iron);
    }
  }
  k.box(p,span,.46,10.94,.24,C.iron,a);
}

// The two ends of the transition share this 12 m opening.
export function towerGate(k,p,a) {
  const ends=portal(k,p,a,12,10.5,{width:3.25,depth:3.3,rise:9});
  for(const end of ends) {
    k.box(end,2.6,2.74,10.4,7.88,C.course,a,'pier');
    k.drum(end,1.79,18.28,6.12,C.stone,4,.12,a+rad(45));
  }
}

// The stepped mass in the long view matches the diameter of the drum
// inside the Citadel. Only the opening is modelled on the approach side.
export function tower(k,o=[48,-229]) {
  k.drum(o,17,-24,21,C.bed,16,23);
  k.drum(o,23,-3,3,C.course,32);
  k.fit?.decks.push({y:k.y,P:Array.from({length:32},(_,i)=>polar(o,23,i*360/32))});
  const ring=radialBays(k,o,21,10,10,8,{phase:18,width:2.6,shade:C.stone});
  // Lift the tower over the springers. A recessed core is visible
  // through the front arcade. It is beyond the exit on the plan.
  k.drum(o,15.7,0,19,C.iron,24);
  for(const [i,p] of ring.entries()) k.box(p,2.27,2.55,10,9,C.ash,rad(18+i*36),'pier');
  for(const [j,r] of [21,16.7,12.5,8,4.35].entries()){
    const y=18.7+j*10;
    k.drum(o,r+1.1,y,.92,C.light,32);
    k.drum(o,r,y+.9,9.14,C.stone,32,r*.963);
    const n=[20,16,12,9,6][j];
    for(let i=0;i<n;i++){
      const deg=i*360/n+11*j;
      const pos=polar(o,r-.26,deg);
      k.drum(pos,1.27,y+.8,9.32+(i%3)*.55,C.light,8,1.07);
      k.drum(pos,.79,y+10.1+(i%3)*.55,1.7,C.brass,8,.16);
    }
    k.drum(o,r+.14,y+9.67,.46,C.brass,32);
  }
  k.drum(o,2.8,68.72,9,C.chalk,10,1.88);
  k.drum(o,1.77,77.7,5.5,C.mark,8,.16);
}

function porch(k) {
  portal(k,[-188,89],Math.PI/2,10,8.8,{cut:[.29,.54],width:2.65});
  portal(k,[-171,88],Math.PI/2,11.7,9.6,{width:2.12});
  ruin(k,[-184,78.1],[-173.8,78.1],[4,3.1,1.3,2.2,5.3,7.4]);
  rubble(k,[-183.6,98.7],.27);
  pier(k,[-176,101],3.4,2.4);
}

function aisle(k) {
  // Two identical bay grids. The middle pair of cross-ribs are missing,
  // leaving the long view into the chantry and a diagonal to the stair.
  const n=arcade(k,[-128,65],[-71,65],3,{spring:11,width:3,depth:3.2,trim:true,breaks:{1:[.24,.52]}});
  const s=arcade(k,[-128,109],[-71,109],3,{spring:11,width:3,depth:3.2,trim:true,heights:[11,11,4.4,11]});
  crossing(k,n,s,11,[[0,[.71,.22]],[1,[.34,.41]],[2,[.22,0]],[3,[1,1]]],{rise:22.5,band:1.7});
  aisleRuins(k);
}
function aisleRuins(k) {
  ruin(k,[-121,59.5],[-93,59.5],[12,11,8,6.3,2.1,1,3.3,5.1,4]);
  ruin(k,[-95,114.3],[-76,114.3],[1.3,2.2,3,7,9,7]);
  rubble(k,[-100.4,64.85],.32,1.26);
  rubble(k,[-88,107.6],-.65,1.3);
  rubble(k,[-122,110.2],.86,.88);
  lowWall(k,[-135,75],[-128,68]); lowWall(k,[-61.8,78],[-61.8,84]);
  // A broken transept jamb at the fork.
  pier(k,[-69.8,73.1],4.1,2.25);
  pier(k,[-68.6,80],7.55,2.87);
}

function chantry(k) {
  const l=arcade(k,[-20,79.7],[25,79.7],3,{spring:8.4,width:2.2,trim:true});
  const r=arcade(k,[-20,104],[25,104],3,{spring:8.4,width:2.2,trim:true});
  crossing(k,l,r,8.4,[[0],[1],[2],[3]],{rise:13});
  for(const i of [0,1,2]) {
    web(k,l,r,i,8.4,13,9.9);
    for(const [a,b] of [[l[i],r[i+1]],[r[i],l[i+1]]])
      arch(k,a,b,8.4,13,{depth:.67,band:.66,color:C.light});
  }
  ruin(k,[-24,75.7],[12.7,75.7],[9.8,12.4,13,10,8,8],2.6);
  // Recess for the 5.5 m veiled figure. The offering dish is the only
  // raised shape between it and the entrance.
  const niche=[33.4,94];
  portal(k,niche,rad(90),5.3,4.5,{width:1.4,rise:3.9});
  k.box([35,94],1.3,7.4,0,6.2,C.base,0,'wall');
  k.stop(box2([35,94],1.3,7.4));
  k.drum([33,94],1.04,0,4.69,C.light,8,.54);
  k.drum([33,94],.48,4.66,.84,C.chalk,8,.31);
  k.stop(box2([33,94],2.1,2.1));
  k.drum([31.95,94],.36,2.13,.45,C.brass,10,.86);
  k.bar([-24,91.5],[29,91.5],3.8,.004,.01,C.path);
  partition(k,'kept-secret-door');
}

function sanctuary(k) {
  const p=[4,152];
  const ring=radialBays(k,p,10.63,8,6.4,5.1,{phase:22.5,width:1.42,spandrel:12.32});
  chapel(k,p,ring,7,12.3,17.4);
  for(let j=0;j<4;j++) arch(k,ring[j],ring[j+4],6.4,9.6,{band:.62,depth:.68});
  k.ring(p,7.8,.41,.016,.012,C.light);
  const lamp=[4,158];
  k.drum(lamp,1,0,.34,C.course);
  k.drum(lamp,.43,.33,1.31,C.iron);
  k.drum(lamp,.51,1.6,.46,C.brass,8,.87);
  k.drum(lamp,.54,2.06,.74,C.mark,8,.1);
}

function gallery(k) {
  screen(k,[-56,-12],0,4,37);
  const back=arcade(k,[-75,-12],[-37,-12],4,{spring:12.4,width:1.86,rise:6.92,trim:true});
  const front=arcade(k,[-75,9],[-37,9],4,{spring:12.4,width:1.92,rise:6.92,
    heights:[12.4,5.2,12.4,12.4,3.2],breaks:{2:[.42,.34]}});
  crossing(k,back,front,12.4,[[0],[1,[.31,0]],[2,[.52,.22]],[3,[1,1]],[4,[.28,0]]]);
  rubble(k,[-64.1,10.7],-.28,.84);
  rubble(k,[-42.6,17.4],-.66,1.18);
}

// The earlier forecourt is a distant landmark viewed through the screen.
export function forecourt(c,k=new Blocks(c,{id:'Tithe Door forecourt'},c.lay.at('inner-gallery').y)) {
  k.layer='surrounds';
  const p=[-58,-68], h=-13;
  k.drum(p,10,-34,21,C.bed,8,18);
  k.drum(p,18,h,1,C.course,8);
  const frontCourt=Array.from({length:8},(_,i)=>polar(p,18,i*45));
  k.fit?.decks.push({y:k.y+h+1,P:frontCourt});
  arcade(k,[-70,-71],[-46,-71],3,{spring:12,rise:5.5,y:h+1,heights:[7.1,12,12,4]});
  k.drum(p,3.6,h+1,1.3,C.light,12,3);
  k.drum(p,2.3,h+2.3,2.6,C.brass,10,.28);
  k.flush();
}

function threshold(k) {
  const o=[36,4];
  k.ring(o,12.3,.43,.012,.008,C.light);
  k.ring(o,4.5,.19,.011,.01,C.course);
  for(let i=0;i<8;i++){
    const deg=i*45;
    k.bar(polar(o,12.5,deg),polar(o,19.6,deg),.18,.011,.01,C.ash);
  }
  thresholdRuins(k);
  for(const [x,z] of [[6,-6],[6,13],[65,-6],[65,13],[21,-18],[50,25]]){
    k.drum([x,z],.78,0,1,C.base,8,.58);
    k.drum([x,z],.55,1,.6,C.brass,8,1.16);
    k.stop(box2([x,z],1.76,1.76));
  }
}
function thresholdRuins(k) {
  // Walls fall to parapet height towards the player. Keep the view of
  // the tower open between the two jambs over the northern bridge.
  portal(k,[44.2,-21.75],0,14,9.25,{cut:[.32,.44],width:3.02});
  ruin(k,[10,-21.8],[33.8,-21.8],[4.3,1.4,1.1,1.8,2.9,4.9,7.12]);
  ruin(k,[54.5,-21.8],[62.2,-21.8],[7.7,6.1,4,3.1]);
  ruin(k,[73.5,-9],[73.5,17],[3.2,2.4,5.8,7.4,4,2.6,1.1]);
  ruin(k,[60.2,29.8],[42,29.8],[4,3.3,1.5,1.1,1.3]);
  ruin(k,[10,29.8],[22,29.8],[3.6,2.6,1.45]);
  for(const [x,z,h,a] of [[8,-17,10,45],[64,-16,9,-45],[7,24,3,-45],[65,23,3.8,45]]){
    pier(k,[x,z],h,3.25,rad(a));
    rubble(k,[x+(x<36?3.2:-3.2),z],rad(a+32),1.1);
  }
}

function nave(k) {
  // A side entrance occupies the first bay. The rest is a continuous
  // 12 m high screen, visible both from the nave and from the high walk.
  const g=k.c.lay.items.get('bronze-choir-screen');
  screen(k,[g.x,g.y],rad(90),6,g.h);
  const west=arcade(k,[21.5,-140],[21.5,-88],4,{width:2.52,depth:2.62,spring:12.3,trim:true,spandrel:22.7});
  const east=arcade(k,[74.3,-140],[74.3,-75],5,{width:2.74,depth:2.84,spring:12.3,trim:true,spandrel:22.7,breaks:{2:[.53,.23]}});
  naveRuins(k,{west,east});
  // Low, traversable candle plinths. Pale teeth measure the run, without
  // dressing the study with hundreds of individual lights.
  for(const s of ['w','e']){
    const row=k.c.lay.items.get('nave-candles-'+s), pos=[row.x,row.y];
    k.box(pos,1.38,row.h,.024,.055,C.brass);
    for(let i=0;i<31;i++) {
      const p=at(pos,0,0,i*2-30);
      k.box(p,.61,1.82,.079,.062,C.wax);
      k.drum(p,.172,.14,.14+(i%3)*.047,C.chalk,6);
    }
    const lamp=k.c.lay.items.get('nave-lamp-'+s), x=[lamp.x,lamp.y];
    k.drum(x,1,0,.46,C.iron,8,.72);
    k.drum(x,.36,.45,2.26,C.course,8,.24);
    k.drum(x,.34,2.69,.87,C.iron,10,1);
    k.drum(x,1,3.55,.25,C.brass);
  }
  const dish=k.c.lay.items.get('nave-flame-dish'), p=[dish.x,dish.y];
  k.drum(p,1,0,.7,C.base,10,.64);
  k.drum(p,.65,.67,.48,C.brass,10,1);
  k.drum(p,.86,1.14,.16,C.mark,10);
  k.ring([48,-106],7.2,.19,.022,.01,C.ash,0,360,48);
}

function naveRuins(k,{west,east}) {
  crossing(k,west,east,12.3,[[0,[.28,.17]],[1,[.36,.41]],[2,[.38,.2]],[3,[.76,.43]],[4,[1,1]]],
    {rise:23,band:1.68,depth:2.35});
  // A high second order over the choir screen. The broken opposite
  // wall leaves the whole processional axis open to the sky.
  for(const [row,breaches] of [[west,[1]],[east,[2,3]]]) {
    for(const [i,x] of row.entries()){
      const y=breaches.includes(i) && breaches.includes(i-1)?18.4:22.78;
      k.box(x,2.58,2.56,12.25,y-12.25,C.course,0,'pier');
      if(y<22) continue;
      pier(k,x,5.2,2.44,0,{y:22.7});
      if(!i || row===east && i===4) continue;
      const p=row[i-1], broken=breaches.includes(i-1);
      k.bar(p,x,3.24,22.54,.62,C.light,'gallery');
      arch(k,p,x,27.9,8.3,{depth:1.76,band:.93,trim:true,cut:broken?[.33,.47]:[1,1]});
    }
  }
  const last=[21.5,-68.7];
  pier(k,last,12.3,2.4);
  arch(k,last,west[4],12.3,10,{band:1.1,depth:1.9,trim:true});
  arch(k,last,east[5],12.3,23,{cut:[.62,.39],depth:2.45,band:1.7});
  // A surviving run of the outer aisle, with the roof split at the
  // centre bay. The inner piers all land outside the lamp positions.
  const inner=arcade(k,[69.9,-140],[69.9,-75],5,{width:2.16,spring:7.3,rise:6.3,
    heights:[7.3,7.3,4.1,7.3,7.3,7.3],trim:true});
  for(const i of [0,1,3,4,5]) arch(k,inner[i],east[i],7.3,3.4,{depth:1,band:.65});
  for(const [x,z,a] of [[26,-133,-18],[71,-115,34],[70,-94,-14],[26,-94,28],[63,-138,16]]) rubble(k,[x,z],rad(a),1.14);
  portal(k,[48,-143.15],0,14,10.5,{width:3.2,cut:[.27,.47]});
}

// What stands round the rooms that the finished level furnishes for itself.
export const ruins = { 'aisle-of-unlit':aisleRuins, 'inner-threshold':thresholdRuins, 'unlit-nave':naveRuins };

export const naveRooms = {
  'sunken-porch':porch, 'aisle-of-unlit':aisle, 'veiled-saint':chantry,
  'kept-light':sanctuary, 'inner-gallery':gallery, 'inner-threshold':threshold,
  'unlit-nave':nave,
  'towers-foot'(k) {
    towerGate(k,[48,-204],0);
    tower(k);
  }
};
