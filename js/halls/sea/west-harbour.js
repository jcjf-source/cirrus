// 01 Salt Harbour. The two shoulders of the slip reappear as bare
// runners at the far end of the level. Keep the channel between them
// open and the middle of the harbour low for the broadside view.
import {at, angle, box2, lerp, rad} from '../cathedral/blocks.js';
import {S, bollard, cable, chain, crane, crate, lamp, pile, rail, rock, wreck} from './kit.js';
import {boards, buriedChain, cask, coil, eye, floatLight, ribs, windlass} from './west-goods.js';
import { WORKS } from './made/made.js';

function stall(k,p,a,cloth) {
  const q=(u,v)=>at(p,a,u,v);
  // A fish slab facing the quay, with three shallow sorting trays.
  k.box(p,6.6,2.75,0,.78,S.wall,a);
  k.box(p,7,3,.78,.21,S.chalk,a);
  k.stop(box2(p,7,3,a));
  for(const x of [-2.28,0,2.28]) {
    k.box(q(x,.36),2.11,1.54,.99,.18,S.timber,a);
    k.box(q(x,.36),1.96,1.39,1.17,.05,x?S.shoal:S.sand,a);
  }
  for(const u of [-3.25,3.25]) {
    k.box(q(u,-1.18),.32,.32,.98,3.88,S.tar,a);
    k.box(q(u,1.17),.32,.32,.98,2.64,S.timber,a);
    k.rake(q(u,-1.65),q(u,1.89),.27,4.6,3.12,.18,S.tar);
  }
  for(let j=-3;j<=3;j++) {
    const u=j*1.03;
    k.rake(q(u,-1.82),q(u,1.95),1.02,4.83,3.27,.11,j%2?cloth:S.sand);
    k.box(q(u,1.94),1.02,.09,2.94,.4,j%2?cloth:S.sand,a);
  }
}

function market(k) {
  stall(k,[-28,185],rad(-90),S.shoal);
  stall(k,[3.5,193],rad(90),S.oak);
  crate(k,[-26.2,191],.17,1.36);
  crate(k,[-28.75,191.4],-.18);
  cask(k,[-25.6,181],1.2);
  cask(k,[1.8,188.2],.92);
  coil(k,[1.3,197.4],.7);
  rail(k,[-33,196],[-33,201]);
  rail(k,[8.9,183],[8.9,191]);
  // Ring stone and weathered parapet. The standing part of the chain
  // falls from the +4 m bluff into the cut below.
  const p=[-26,173], end=[-22.7,134], a=angle(p,end)+rad(90);
  if(k.finished) WORKS.marketStone(k,p,a);
  else {
    for(let j=0;j<4;j++)
      k.box(p,4.6-j*.22,4.6-j*.22,.78*j,.78,j%2?S.wall:S.stone,a);
    k.box(p,4.34,4.34,3.12,.41,S.sand,a);
    eye(k,p,a,4.26,1.29,.38,.44,S.iron,18);
  }
  k.stop(box2(p,4.6,4.6,a));
  // The first link passes through the eye above the cap. Keep the far
  // end submerged outside the west stringer of the market bridge.
  chain(k,p,end,4.89,-5.4,.29,.83);
  for(const side of [-1,1]) {
    const x=-12+side*8.45;
    k.box([x,174.38],1.65,6.24,0,.77,S.stone);
    k.stop(box2([x,174.38],1.93,6.24));
    for(let i=0;i<4;i++) k.box([x,172.04+i*1.56],1.92,1.53,.77,.26,S.pale);
    bollard(k,[x,179.55],0,1.1);
  }
  lamp(k,[-1.2,176.3],4.35,1.22);
  boards(k,[4.1,180],rad(24),7.2,4.9,8);
}

function keelBlock(k,p,a,h) {
  k.slab(box2(p,2.53,2.14,a),0,h-.26,S.wall,box2(p,1.65,1.64,a));
  k.box(p,2.15,1.91,h-.26,.26,S.timber,a);
  k.box(p,1.6,1.52,0,h-.22,S.stone,a);
  for(const v of [-1,1])
    k.rake(at(p,a,1.22*v),at(p,a,.68*v),.37,.04,h-.44,.21,S.rust);
  k.stop(box2(p,2.48,2.14,a));
}

function dryDock(k) {
  // Preserve the view from the market apron to the ferry bridge
  // between the two bollards at the eastern lip.
  if(k.finished) k.heavy.push([5,106,1.8],[8,103,2.25]);
  for(const [x,z,a] of [[-29,90,0],[-8,90,0],[-42,109,82],[10.5,113,97]]) {
    for(let i=-1;i<=1;i++) keelBlock(k,at([x,z],rad(a),3.4*i),rad(a),1.64+i*.17);
  }
  for(const [x,z] of [[-37,94],[-41,119],[-30,124],[-3,125],[11,103],[1,90]])
    bollard(k,[x,z],.1,1.34);
  chain(k,[-41,119],[-46,121],1.08,-.78,.54,.65);
  k.stop(box2([-41.84,119.33],2.8,.94,rad(-22)));
  rail(k,[-39,125.6],[-34.2,125.85]);
  rail(k,[1.52,124.6],[10.3,122.7]);
  coil(k,[6.2,120.7],1.06,1.14);
  lamp(k,[-34,92.8],3.85);
  rock(k,[-24.5,125.2],.21,5.4,2.6,.72);
}

// The split is a clear 8 m lane, with two 4 m shoulders. One has a
// staggered masonry bond. On the other, the winch stands on open trestles.
function slip(k) {
  // Grade the landing between the dock bridge and the winch.
  if(k.finished) k.heavy.push([-78.8,29,2.8],[-74.3,32.5,1.6]);
  const item=k.c.lay.items.get('z-split-slip'), p=[item.x,item.y], a=rad(item.angle-90);
  const q=(x,z)=>at(p,a,x,z);
  for(const s of [-1,1]) k.stop(box2(q(s*6,0),4,8,a));
  for(let j=0;j<4;j++){
    const n=j%2?4:3;
    for(let i=0;i<n;i++)
      k.box(q(-6,-4+(i+.5)*8/n),3.92,8/n-.025,j*.634,.63,(i+j)%3?S.stone:S.wall,a);
  }
  for(let i=0;i<6;i++)
    k.box(q(-6,-3.33+1.33*i),4,1.3,2.52,.42,i%2?S.pale:S.sand,a);
  const l=q(-6,-2.83),r=q(-6,2.83);
  for(const b of [l,r]) {
    k.box(b,.8,.8,2.94,.67,S.tar,a);
    eye(k,b,a,3.63,.34,.09,.13,S.iron,12);
  }
  chain(k,l,r,3.62,3.62,.42,.37);
  for(const x of [4.35,7.65]) {
    for(const z of [-3.55,0,3.55]) k.box(q(x,z),.56,.56,0,3.07,S.tar,a);
    k.box(q(x,0),.48,8,2.43,.34,S.timber,a);
    for(const z of [-3.55,0]) for(const s of [-1,1]){
      const u=x+.16*s;
      k.rake(q(u,z),q(u,z+3.55),.29,s>0 ? .15 : 2.37,s>0?2.37:.15,.28,S.oak);
    }
  }
  for(const z of [-3.55,0,3.55])
    k.box(q(6,z),4,.47,2.42,.31,S.tar,a);
  for(const j of [0,1,2,3,4,7,10,11,12]) k.box(q(6,-3.67+.61*j),4,.57,2.76,.18,S.oak,a);
  windlass(k,q(6,-2),a,.72,2.94);
  for(const x of [5.36,6.64]) k.box(q(x,0),.39,7.68,.01,.3,S.timber,a);
  k.box(p,7.96,11,.002,.024,S.chalk,a);
  for(const x of [-1.9,1.9]) k.box(q(x,1.2),.28,13,.026,.117,S.timber,a);
  for(let i=-1;i<=3;i++) k.box(q(0,2.1*i),3.78,.23,.026,.09,S.oak,a);
  if(k.finished) WORKS.fairwayGear(k,p,a);
  // The iron goes underground for the full width of the slipway.
  buriedChain(k,[-116,15],[-72,11],{centre:p,bearing:a,half:4});
  crane(k,[-110,8],.62,.97);
  for(const pos of [[-114,12],[-106,31],[-83,32],[-66,23]]) bollard(k,pos,.17,1.3);
  boards(k,[-108,30],rad(13),11.94,6.2,10);
  for(const i of [0,1,2]) keelBlock(k,[-115+4*i,29],.16,1.3);
  cask(k,[-104.2,8.8]);
  crate(k,[-102.2,8.25],.2,1.35);
  rail(k,[-118,7],[-122,17]);
  rock(k,[-117,22],1,6.7,3.62,1.73);
  lamp(k,[-76,2],4.94,1.2);
  lamp(k,[-89.5,34],3.56);
}

// A broken ferry lists to starboard. The remaining mast and two high
// stays mark its outline without putting any rigging through the arena.
function ferry(k) {
  const p=[90,24];
  pile(k,p,15.1,.63);
  k.box(p,2.82,2.82,0,.82,S.tar);
  k.stop(box2(p,2.82,2.82));
  k.rake([81.8,23.64],[96.1,24.27],.49,9.54,11.06,.54,S.timber);
  k.box(p,1.53,1.53,10.05,.71,S.iron);
  for(const q of [[78,12.8],[97,29.1],[89,46.4]]) {
    pile(k,q,4.56,.42);
    cable(k,p,q,14.71,4.22,.82,.097);
  }
  for(const x of [68,73.9,79.8]) boards(k,[x,32],0,5.9,31,47,true);
  for(const [x,z,w] of [[54,27,11.8],[93.2,36.7,14]]) {
    boards(k,[x,z],0,w,10,16);
    for(let i=0;i<2;i++)
      k.box([x,z+3.7*(i?1:-1)],w+.12,.31,.031,.11,S.tar);
  }
  ribs(k,[84,13.1],rad(29),[3.7,6.8,8.4,8.9,7.1,5.2],3.78);
  ribs(k,[96,45.7],rad(156),[5.23,4.3,2.94,5.62],3.42);
  rail(k,[48.17,24],[52.3,14.8]);
  rail(k,[52.3,14.8],[55.71,14.8]);
  windlass(k,[53.5,22.2],-.46,1.12);
  lamp(k,[56.2,16.4],3.76);
  cask(k,[50.5,29.5],1.13);
  cask(k,[52.1,30.6],.9);
  crate(k,[50,32],-.2,1.37);
  coil(k,[93,31],-.47);
  // Loose boarding and timber frames to either side of the hatch.
  for(const [x,z] of [[101,27],[99.1,43.6]]) {
    k.box([x,z],1.13,5.86,0,2.1,S.tar,.14);
    k.stop(box2([x,z],1.15,5.86,.14));
    k.box([x,z],1.35,6.07,2.1,.33,S.oak,.14);
  }
}

function bowCove(k) {
  wreck(k,[146.9,38],rad(92));
  ribs(k,[134,30],-.27,[2.5,4.25,6.37],3.5);
  rock(k,[134.3,47.4],.27,5.6,3.25,1.49);
  cask(k,[140,33.3]);
  crate(k,[143.6,44],-.26,1.03);
  lamp(k,[138.74,42],2.56,.84);
  coil(k,[136.73,34.64],.22,.8);
}

function saltBar(k) {
  ribs(k,[-59.5,-90.1],rad(178),[4.6,7.55,11.75,14.1,12.48,10.21,8.74],4.12);
  ribs(k,[-95,-81.3],rad(85),[10.85,9.2,5.7,4.37],4.76);
  rock(k,[-86.18,-83.6],-.42,8,4.3,2.63);
  rock(k,[-81,-83.5],.23,4.1,2.65,1.23);
  rock(k,[-68.9,-62],.29,7,4.28,1.19);
  for(const p of [[-90,-63.6],[-57.65,-73]]) {
    pile(k,p,5.26,.23);
    cable(k,p,at(p,0,1.2),4.8,4.68,0,.11,S.timber);
    k.box(at(p,0,1.18),.58,.58,3.88,.85,S.amber);
    k.box(at(p,0,1.18),.77,.74,4.68,.16,S.iron);
  }
  boards(k,[-63,-78],rad(-18),8,4.36,8);
  coil(k,[-66,-66],1.31);
}

function launchBed(k) {
  if(k.finished) WORKS.harbourFenders(k);
  const winch=k.c.lay.items.get('z-harbour-winch'), p=[winch.x,winch.y];
  k.box(p,8,4,0,.26,S.wall);
  k.box(p,7.9,3.8,.26,.24,S.timber);
  windlass(k,p,0,.9,.5);
  for(const sign of [-1,1]) {
    k.box(at(p,0,sign*3),1,3.55,.49,.37,S.oak);
    k.box(at(p,0,sign*3),.36,3.6,.85,.13,S.iron);
  }
  for(const [x,z] of [[-3.6,-117],[5,-128],[13.6,-134],[34.5,-134],[51.5,-113],[51,-99],[26,-82],[10.7,-85],[1,-93]])
    bollard(k,[x,z],0,1.43);
  for(const [q,r] of [[[5,-128],[13.6,-134]],[[34.5,-134],[39,-129]],[[10.7,-85],[18,-88]]]) {
    chain(k,q,r,.63,-.43,.47,.47);
    k.stop(box2(lerp(q,r,.09),2.1,.82,angle(q,r)));
  }
  windlass(k,[.5,-111],rad(93),1.18);
  windlass(k,[46.5,-95.56],rad(-49),.95);
  for(const [x,z,a,w,d] of [[24,-128,0,11.8,6],[1.1,-101.2,71,9,8],[41.77,-88.6,-26,8.9,6.72],[44,-126,56,9,7.53]])
    boards(k,[x,z],rad(a),w,d,Math.ceil(d/.58));
  cask(k,[5.5,-110.6],1.09);
  cask(k,[4.4,-112.1]);
  coil(k,[31.9,-130],.16);
  lamp(k,[44.38,-115.9],5.03,1.33);
  lamp(k,[-3.73,-106.44],4.64,1.2);
  rail(k,[12,-81.5],[20.5,-81.5],.88);
}

function tongue(k) {
  if(k.finished) WORKS.launchChain(k);
  const p=[102,-170.4],a=rad(-36), q=(u,v)=>at(p,a,u,v);
  boards(k,p,a+rad(90),11,31,49);
  // A missing length of each northern runner leaves the exit clear.
  for(const [v,L] of [[-4.26,22.9],[-1.5,21.8],[1.5,31],[4.26,31]]){
    const base=q((L-31)/2,v);
    k.box(base,L,.46,.026,.155,S.tar,a);
    k.box(base,L-.06,.22,.18,.044,S.oak,a);
  }
  for(const i of [-2,-1,0,1,2,3]){
    const b=q(4.1*i,-6);
    pile(k,b,i===1?2.33:1.3,.39);
    if(i>0) chain(k,q(4.1*(i-1),-6),b,1,1,.49,.32);
  }
  k.stop(box2(q(6,-6),12.4,.34,a));
  lamp(k,[115.5,-186.7],4.3);
  bollard(k,[89,-174],a,1.45);
  bollard(k,[115,-173],a,1.4);
  cask(k,[107.8,-159.87]);
  coil(k,[89.4,-170],1.16,1.1);
  k.rake([111,-169],[115,-170],.64,.07,.09,.27,S.timber);
}

export const harbourRooms={
  'fish-market':market,'dry-dock':dryDock,'split-fairway':slip,'old-ferry':ferry,
  'wrecked-bow-cove':bowCove,'salt-bar':saltBar,'launch-bed':launchBed,'launch-tongue':tongue,
};

export function harbourWater(k) {
  // The exposed starboard ribs frame the flagship from above.
  const p=[2.35,160.3],a=rad(-71),h=[4.8,7.65,11.6,14.73,13.5,10.86,6.8];
  k.footing(at(p,a,12),26,1.57,4.5,a);
  ribs(k,p,a,h,4);
  for(const [x,z,s] of [[-29,142,1.05],[30,90,.94],[40,66,.88],[-70,-39,.93],[-39,-79,.82],
    [-15,-117,1.2],[3,-72,1.18],[32,-68,1],[58,-91,1.14],[61,-119,1.36],[81,-184,.9]])
    floatLight(k,[x,z],s);
}
