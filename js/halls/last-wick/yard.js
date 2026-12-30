// Two working spaces in the open. Wind and sunlight take the first dip
// on the east balcony. The heavy bath is on the far side of the yard.
import { H, tar, bronze, oak, iron } from '../waxworks/forge.js';
import { bobbins } from '../waxworks/carpentry.js';
import { basket, prayers, standard } from './lights.js';
import { cart, benchwork } from './tackle.js';
import { dryingRack } from './drying.js';
import { spindleYaw } from './windlass.js';
import { capstan } from './reels.js';
import { cord, ease, hank } from './cordage.js';

export function yard(c,p,S,X,M) {
  // Only the outer stations are hot. The ash drifts away from the
  // fireboxes towards the break above the central bay.
  for(const [x,z,r] of [[-71.24,-139.58,.914],[-71.19,-151.426,.967],
    [-50.944,-169.163,.973],[-39.568,-169.553,.891],[-24.335,-169.231,1.046],
    [-13.39,-169.424,.917],[7.217,-150.416,.976],[7.221,-142.417,.923],
    [-50.546,-114.666,.796],[-14.678,-114.768,.845]]) basket(c,S,M,x,z,r);
  for(const [x,z,a,n] of [[-68.35,-157.867,.806,6],[-71.996,-146.398,H,9],
    [-44.11,-170.583,0,4],[-27.494,-170.319,.172,7],[-2.351,-165.222,-.712,5],
    [7.784,-152.701,-H,7],[-7.049,-114.231,-.141,6],[-56.717,-113.918,-.031,8]])
    prayers(c,X,x,z,a,n);
  const R=c.R;
  for(let i=0;i<14;i++) {
    const x=R(-36.48,-30.32),z=R(-171.355,-169.61),h=R(.039,.184);
    S.block(x,p.y+h*.395,z,h*2.77,h,h*1.926,R(3.14),R(.399,.608),{pitch:R(-.267,.273)});
  }
  c.put('hallBarrel',-53.741,-169.617,-.281,.934);
  c.put('hallBarrel',-52.783,-170.18,.028,1.083);
  c.put('hallRack',-17.523,-170.951,.024,1.213);
  bobbins(c,p,M,-62.976,-153.263,-.571);
  hank(M.child([-60.847,p.y,-153.975],.41),.827);
  c.mark('dust',-62.388,-153.639,4.295);
  c.mark('soot',-7.873,-158.472,4.345);
  c.put('hallBasin',6.242,-154.621,-.84,1.148);
  c.put('hallBarrel',5.523,-152.747,.214,.971);
  c.mark('drops',5.184,-155.518,2.681);
  // Two cartloads, a full one at the rack and a second waiting for
  // the bronze race to be cleared. Neither intrudes onto a landing.
  cart(c,M,-71.065,-144.267,1.658);
  cart(c,M,-42.554,-114.955,-.093,1);
  hank(M.child([-39.682,p.y,-114.943]),.688,-1,tar);
}

// The small transfer mast has a heel plate and rope stays to both
// ends of its timber. The saddles take the line above the walking deck.
function mast(c,M,x,z,yaw,h) {
  const A=M.child([x,c.base,z],yaw);
  c.solid(x,z,.501,.521,yaw);
  A.box([0,.139,0],[1.011,.279,1.075],iron);
  A.box([0,h/2,0],[.372,h,.383],oak);
  for(const s of [-1,1]) {
    A.beam([s*.433,.224,0],[0,1.617,0],.186,.219,oak);
    A.beam([0,.232,s*.412],[0,1.346,0],.163,.205,oak);
    A.rod([0,h-.446,0],[s*.594,h-.446,0],.073,bronze);
    A.ring([s*.616,h-.442,0],.161,.048,bronze);
  }
  for(const b of [.53,1.641,h-.853,h-.211]) {
    A.box([0,b,0],[.466,.169,.471],iron);
    A.rod([0,b,-.27],[0,b,.273],.061,bronze,7);
  }
  return A;
}

export function balcony(c,p,S,X,M) {
  // Keep the northern view out to Ignace below the hanging line.
  const rack={x:87.852,y:-108.811,w:2.662,h:13.447,height:5.434,angle:167};
  dryingRack(c,p,S,X,M,rack);
  const yaw=spindleYaw(rack);
  c.solid(rack.x,rack.y,rack.h/2,rack.w/2,yaw);
  const F=M.child([rack.x,p.y,rack.y],yaw);
  const far=mast(c,M,77.471,-90.342,-.634,7.318);
  const near=mast(c,M,51.586,-93.677,.192,6.711);
  const lock=mast(c,M,47.041,-107.293,1.113,7.813);
  for(const s of [-1,1]) {
    ease(M,near.world([s*.592,6.253,0]),far.world([s*.593,6.878,0]),1.671+.173*s,.087,tar);
    ease(M,near.world([s*.593,6.253,0]),lock.world([s*.591,7.373,0]),1.665,.078,tar);
  }
  ease(M,far.world([.594,6.878,0]),F.world([6.452,5.188,0]),.713,.081,tar);
  capstan(M.child([54.649,p.y,-93.886],-.319),.861);
  c.solid(54.649,-93.886,1.031,1.021,-.319);
  const L=[[47.063,-106.991,.39],[48.614,-104.399,.082],[49.988,-97.89,.073],
    [53.176,-94.659,.079],[54.498,-94.209,.964],[54.99,-93.961,1.018],[54.811,-93.529,.941],
    [54.29,-93.215,.087],[54.056,-92.143,.074],[55.261,-91.512,.068]];
  cord(M,L.map(([x,z,h])=>[x,p.y+h,z]),.087);
  hank(M.child([55.799,p.y,-91.466]),.714,1,tar);
  cart(c,M,47.126,-99.466,1.371,1);
  cart(c,M,59.937,-123.464,.431);
  hank(M.child([62.311,p.y,-123.458],.717),.712,1,tar);
  capstan(M.child([82.447,p.y,-118.454],.158),.723);
  c.solid(82.447,-118.454,1.022,1.022,.158);
  benchwork(c,M,X,81.033,-103.719,-1.342,1);
  bobbins(c,p,M,83.082,-100.181,.241);
  c.put('hallBarrel',86.891,-99.573,.568,.866);
  c.put('hallBarrel',87.48,-98.609,.268,1.049);
  c.put('hallTable',50.774,-87.165,.051,1.107);
  c.mark('drops',83.426,-110.543,2.913);
  c.mark('grit',53.377,-93.41,3.476);
  hank(M.child([78.909,p.y,-102.33],-.566),.851);
  for(const [x,z,r] of [[53.047,-118.459,.941],[70.614,-124.146,.784],
    [51.255,-96.48,.831],[84.193,-111.852,.912],[79.38,-89.363,.817]]) basket(c,S,M,x,z,r);
  standard(c,S,X,M,47.323,-109.746,1.014,-.691);
  standard(c,S,X,M,83.382,-116.005,1.132,-1.064);
  prayers(c,X,79.118,-106.844,-.626);
  prayers(c,X,47.64,-95.673,.69,8);
  prayers(c,X,64.717,-127.708,.011,4);
}
