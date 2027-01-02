// 03 Keep It Dark. The altar stays low and central. From the causeway
// the high lantern and its two stocks read over the top of the altar.
import {at, box2, polar, rad} from '../cathedral/blocks.js';
import { WORKS } from './made/made.js';
import {S, bollard, cable, chain, crane, crate, lamp, pile, rail, rock} from './kit.js';
import {boards, cask, coil, eye, flukes, floatLight, ribs, wheel, windlass} from './west-goods.js';

// The side anchors have a wider span. Each base beneath the yoke
// steps back slightly from the tips, leaving a full 5 m passage.
function anchor(k,p,a,lean,w=1.75) {
  const q=(u,v=0)=>at(p,a,u,v), top=q(lean), stock=q(.86*lean);
  const foot=w===1.75?3.38:4.1;
  k.box(p,foot,4.74,0,.31,S.stone,a);
  k.slab(box2(p,foot,4.74,a),.3,.21,S.pale,box2(p,foot*.78,4.28,a));
  k.stop(box2(p,foot,4.74,a));
  if(w>2) k.stop(box2(p,w*1.76,.8,a));
  flukes(k,p,a,w,w===1.75?3.66:4.52);
  k.rake(p,top,.61,.39,8.84,.6,S.tar);
  k.section(p,a,[[-.59,.43],[.59,.43],[lean+.35,8.73],[lean-.35,8.73]],.73,S.iron);
  for(const sign of [-1,1]) {
    const leg=q(0,sign*2);
    k.box(leg,.74,.69,.31,.46,S.tar,a);
    k.rake(leg,q(.54*lean),.31,.6,4.75,.52,S.timber);
    k.section(q(0,.365*sign),a,[[-.11,.53],[.11,.53],[lean+.06,8.7],[lean-.06,8.7]],.042,S.rust);
    wheel(k,q(lean*.86,sign*2.26),a,7.33,.42,.25,S.iron,10);
    k.box(q(lean*.86,sign*1.72),.69,.24,6.99,.68,S.rust,a);
  }
  k.box(stock,.63,4.57,7.03,.6,S.timber,a);
  k.box(stock,.99,1.08,6.87,.92,S.tar,a);
  k.box(top,.9,.93,8.21,.41,S.rust,a);
  eye(k,top,a,9.28,.96,.28,.48,S.iron,20);
  eye(k,top,a,9.28,.72,.08,.52,S.rust,20);
  return top;
}

function lantern(k,p,a) {
  if(k.finished) return WORKS.anchorLantern(k,p,a);
  const ring=(r,y,h,col,R=r)=>k.drum(p,r,y,h,col,12,R,a);
  // One continuous pendant through the ceiling rose, the domed
  // cage and the lower finial. The brightest colour is inside the bars.
  ring(.083,8.02,2.56,S.iron);
  ring(.13,4.75,.46,S.brass,.92);
  ring(1.01,5.2,.21,S.tar);
  ring(.71,5.41,2.13,S.amber,.65);
  for(let j=0;j<8;j++){
    const b=at(p,a+rad(j*45),.92);
    k.drum(b,.061,5.38,2.32,S.iron,6);
  }
  for(const y of [5.46,6.34,7.27,7.57]) ring(.98,y,.095,S.brass);
  ring(1.03,7.64,.19,S.tar);
  ring(.97,7.83,.48,S.brass,.58);
  ring(.58,8.31,.18,S.brass,.2);
  eye(k,p,a,8.64,.25,.083,.1,S.iron,10);
}

function yoke(k) {
  const item=k.c.lay.items.get('z-twin-anchors');
  const p=[item.x,item.y],a=rad(item.angle-90),q=(u,v=0)=>at(p,a,u,v);
  const eyes=[];
  for(const sign of [-1,1]) {
    const top=anchor(k,q(4.25*sign),a,-1.08*sign);
    eyes.push(top);
    // Crossed oak arms terminate in iron-bound end grain.
    const arm=(x,z)=>q(x*sign,z*sign);
    k.rake(arm(3.45,.33),arm(-3.53,.33),.68,8.87,11.32,.63,S.timber);
    for(const u of [2.67,.87,-1.47,-2.88]){
      k.box(arm(u,.33),.21,.78,9.96-.35*u,.82,S.iron,a);
    }
    if(k.finished) WORKS.yokeChain(k,p,a,sign);
    else {
      chain(k,top,p,7.42,9.87,2.1,.225);
      chain(k,q(3.15*sign,-.75),q(3.18*sign,-.82),7.35,5.16,.05,.24);
    }
  }
  wheel(k,p,a,10.46,.59,1.62,S.iron,12);
  wheel(k,p,a,10.46,.32,1.73,S.brass,12);
  lantern(k,p,a);
  return eyes;
}

function altar(k) {
  const d=k.c.lay.items.get('z-dark-altar'),p=[d.x,d.y];
  // The altar is only 2.2 m high, with room to circle it on all sides.
  if(k.finished) WORKS.beaconDais(k,p);
  else {
    for(const [r,y,h,col,R=r] of [
      [1.75,0,.23,S.wall],[1.65,.23,.19,S.stone,1.41],[1.25,.42,.18,S.iron],
      [1.06,.6,.66,S.pale,.88],[1.08,1.26,.19,S.tar],[1.1,1.45,.27,S.brass,1.36],
      [1.36,1.72,.15,S.iron],[1.19,1.87,.09,S.brass],[.77,1.96,.24,S.amber,.55]
    ]) k.drum(p,r,y,h,col,12,R);
    for(let j=0;j<6;j++) {
      const a=60*j;
      k.rake(polar(p,1.24,a),polar(p,1,a),.23,.38,1.49,.22,S.wall);
      k.drum(polar(p,1.29,a),.12,1.74,.42,S.brass,6,.075);
    }
  }
  k.ring(p,5.57,.32,.004,.018,S.sand,0,360,96);
  for(let j=0;j<12;j++){
    const a=j*30-3.44;
    k.ring(p,5.17,3.46,.003,.017,j%2?S.pale:S.chalk,a+.62,a+29.38,6);
    if(!k.finished) k.ring(p,7.78,.22,.004,.018,S.sand,a+2,a+28,5);
  }
  // Four massive anchors, all beyond the outermost wave. The chains
  // follow the rim above the arrivals, never across the altar.
  const ends=yoke(k);
  for(const [j,deg] of [-54,89].entries()) {
    const b=polar(p,27.6,deg);
    const eye=anchor(k,b,rad(deg),j?-.67:.67,3.7);
    chain(k,eye,ends[j],9.22,9.22,4.2,.8);
    chain(k,eye,polar(p,41,deg+(j?12:-14)),9.24,-1.7,1.84,.81);
  }
  for(const deg of [137,158,196,223]) {
    const b=polar(p,28.91,deg);
    k.box(b,2.45,2.23,0,.78,S.stone,rad(deg));
    k.box(b,2.6,2.32,.78,.22,S.pale,rad(deg));
    k.stop(box2(b,2.56,2.35,rad(deg)));
  }
  // A clear arc opposite the yoke provides the long altar view.
  for(const [a,b] of [[-159,-119],[-65,-40],[46,72],[129,163]]) {
    if(!k.finished) k.ring(p,28.8,.34,.003,.024,S.wall,a,b,14);
    if(!k.finished) k.ring(p,27.82,.48,.003,.023,S.sand,a,b,14);
  }
}

function towpath(k) {
  for(const z of [112,121.5,134]){
    const p=[-193.3,z];
    bollard(k,p,0,1.71);
    chain(k,p,[-204,z-2],1.2,-1,.62,.57);
    k.stop(box2([-194.76,z-.3],3.46,1.09,.18));
  }
  windlass(k,[-168,135.57],rad(14),1.4);
  coil(k,[-172.87,136.64],-.8,1.34);
  cask(k,[-163.3,135.86]);
  boards(k,[-167.6,113.8],rad(31),8.8,6.32,11);
  lamp(k,[-176.6,112.7],4.4,1.18);
  rail(k,[-161,120],[-161,127.6]);
  rock(k,[-183,112],.28,5.5,3.11,1.87);
}

function stores(k) {
  // The oil quay stays open to the water. Two runs of worn decking
  // lead from the rows of casks to the hoisting points at the edge.
  boards(k,[-132.8,30.43],rad(86),8.8,5.1,9);
  boards(k,[-117.76,25.58],rad(86),6.8,4.2,7);
  for(const x of [-138.3,-127.4,-113.3]) bollard(k,[x,25],0,1.31);
  coil(k,[-130.5,27.1],.19,1.26);
  for(const [x,z,s] of [[-136,36.94,1.16],[-133.32,36.85,1],[-136.38,39.49,.91],
    [-139,47.53,1.17],[-140.35,49.06,.9],[-137.4,48.7,1.09],[-121.01,30.88,.82]])
    cask(k,[x,z],s);
  for(const [x,z] of [[-91,28],[-94.9,28.66],[-90.2,31.53],[-87.25,28.94]]) crate(k,[x,z],.21,1.36);
  crate(k,[-91,28],.21,1.36,1.78);
  lamp(k,[-90,25.4],3.73);
  lamp(k,[-126.6,36.05],3.49,.89);
  crane(k,[-92,49.34],-.29,.87);
  boards(k,[-89.6,40.3],rad(86),9.26,9.66,16);
  rock(k,[-118,59],.34,8.62,3.44,1.05);
  rail(k,[-104.3,61],[-95.17,60.71]);
  coil(k,[-94.34,53],.4);
}

function cellar(k) {
  const p=[-178,42];
  // The barrel vault has lost most of its roof. The two hoops over
  // the casks continue down to the iron band around the floor.
  for(let j=-4;j<=4;j++) {
    const deg=270+j*19, q=polar(p,11.78,deg), h=3.84-.24*Math.abs(j);
    k.box(q,4.03,1.87,0,h,S.wall,rad(deg));
    k.box(q,4.18,1.97,h-.25,.42,S.iron,rad(deg));
    k.stop(box2(q,4.08,1.92,rad(deg)));
  }
  for(const side of [-1,1]){
    for(const x of [-181,-176.5]){
      k.box([x,42+side*7.2],.62,.8,0,3.6,S.timber);
      k.stop(box2([x,42+side*7.2],.62,.8));
    }
    for(const x of [-184,-182.23,-180.56,-178.92]) cask(k,[x,42+side*5],1.06,true);
    k.stop(box2([-181.46,42+side*5],6.48,1.4));
    lamp(k,[-186.22,42+side*3.38],3.37,.76);
  }
  for(const x of [-181,-176.5])
    eye(k,[x,42],rad(90),3.55,7.46,.43,.47,S.iron,18,0,180);
  if(k.finished) WORKS.cellarLights(k,[-178.75,42]);
  for(const z of [39.1,44.9]) k.box([-179,z],10,.25,.01,.16,S.rust);
  boards(k,[-178,42],rad(90),5.72,9.95,17);
  crate(k,[-173,48.73],.1,1.1);
}

function cape(k) {
  // The exposed rock ridge frames the signal mast.
  for(const [x,z,w,d,h] of [[-98,-73,9.8,7.1,4.6],[-95,-68,5.6,3.8,2.43],
    [-73,-86,11,6.4,4.23],[-65.31,-88.33,8.54,6.3,3.83],[-56.4,-83,8,4.81,2.08],
    [-45.25,-66.58,4.59,2.67,1.13]]) rock(k,[x,z],.32,w,d,h);
  // Keep both paths out of the signal mast's guy triangle. The high
  // shoulder belongs behind the rig, clear of the view round the turn.
  if(k.finished) {
    for(const p of [[-79,-70],[-74,-70],[-68,-71],[-57,-70],[-51,-69],[-46,-73],[-40,-77],
      [-51,-64],[-50,-59]]) k.heavy.push([...p,3.42]);
  }
  const mast=[-64,-63.3];
  pile(k,mast,10.27,.43);
  k.rake([-69,-63.3],[-59,-63.3],.33,8.89,7.46,.4,S.timber);
  if(k.finished) WORKS.signalLight(k,mast);
  for(const p of [[-74,-59],[-57,-58],[-61,-73.2]]) {
    pile(k,p,2.22,.35);
    cable(k,mast,p,9.97,2.01,.6,.067);
    k.stop(box2(p,1.02,1.02));
  }
  windlass(k,[-76,-76],.3,.97);
  cask(k,[-93,-79.2]);
  coil(k,[-71.9,-75],1.1);
  rail(k,[-51.2,-92.15],[-42,-92.15]);
  lamp(k,[-42.64,-85.67],4.02,1.17);
}

function stair(k) {
  const p=[66.3,-71.13],a=rad(-20);
  for(const s of [-1,1]) {
    const q=at(p,a,s*8.4);
    k.box(q,3.26,3.26,0,.78,S.wall,a);
    k.box(q,2.9,2.9,.78,2.24,S.stone,a);
    k.box(q,3.21,3.21,3.02,.43,S.pale,a);
    const n=s<0?2:3, end=-1.84-n*2.88;
    k.stop([[-1.63,1.63],[1.63,1.63],[1.63,-1.63],[.72,-1.63],[.72,end],[-.72,end],
      [-.72,-1.63],[-1.63,-1.63]].map(([u,v])=>at(q,a,u,v)));
    lamp(k,q,3.36,1.04,3.45);
    for(let i=0;i<n;i++){
      const b=at(q,a,0,-3.27-2.88*i);
      k.box(b,1.14,2.9,0,.81,S.stone,a);
      k.box(b,1.43,2.88,.81,.28,S.pale,a);
    }
  }
  rock(k,[48,-101.35],.17,10,5.36,2.33);
  rock(k,[71,-94.4],-.65,14.66,7.4,3.87);
  rock(k,[65,-90.3],.21,7.21,4.41,1.71);
  bollard(k,[33,-71.24],a,1.66);
  chain(k,[33,-71.24],[30,-54],1.35,-5.06,1.36,.72);
  k.stop(box2([32.8,-69.7],1.34,3.84,.17));
  rail(k,[16,-68.27],[27,-68.27]);
  crate(k,[23.08,-93.11],.3,1.29);
}

function causeway(k) {
  const p=[-4,22],a=rad(-14);
  // A dismounted third stock leans away from the low road.
  k.box(p,4.88,2.75,0,.38,S.stone,a);
  k.stop(box2(p,5.1,2.75,a));
  flukes(k,p,a,2.96,3.31);
  const t=at(p,a,6.4);
  k.rake(p,t,.68,.305,5.56,.67,S.iron);
  k.box(at(p,a,4.64),.59,4.03,4.33,.44,S.timber,a);
  eye(k,t,a,6.18,.83,.24,.46,S.iron);
  chain(k,t,[11,15],6.21,-1.41,1.23,.67);
  k.stop(box2([7.04,17.53],5.18,1.42,-.555));
  rock(k,[10.31,21.35],-.35,5.23,3.5,2.22);
  ribs(k,[3.34,46.2],rad(-174),[3.9,7.28,8.25,6.92,5.4,2.8],3.77);
  bollard(k,[-25.84,45],0,1.32);
  boards(k,[9.72,34],rad(82),8.62,7.68,13);
  lamp(k,[6.68,27.47],4.3,1.07);
  coil(k,[-22,40],.17,1.2);
}

function service(k) {
  const p=[194,58];
  for(const i of [-1,0,1]) boards(k,at(p,0,i*9),rad(90),16.23,8.98,15);
  crane(k,[204.63,49],rad(-119),1.18);
  for(const [x,z] of [[197,49.3],[200,47.65],[210,56]]) crate(k,[x,z],.03,1.42);
  cask(k,[207.01,54.31],1.2);
  cask(k,[209.77,52.82],1.13);
  coil(k,[193.5,49.6],.32,1.19);
  windlass(k,[185.2,66.29],rad(-34),1.1);
  rail(k,[194,71.74],[210,71.74]);
  bollard(k,[178,64.2],0,1.47);
  lamp(k,[182,46.41],3.8,1.08);
}

export const anchorRooms={
  'towpath':towpath,'lamp-stores':stores,'oil-cellar':cellar,'the-capes':cape,
  'keepers-stair':stair,'fluke-causeway':causeway,'lantern-foot':altar,'service-platform':service,
};

export function anchorWater(k) {
  for(const [x,z,s] of [[-131,82,.88],[-87,4,1.1],[-56,28,.87],[-29,-24,1.04],
    [44,41,1.15],[69,-26,1.1],[114,62,.89],[147,34,1.1],[184,34,.88]])
    floatLight(k,[x,z],s);
}
