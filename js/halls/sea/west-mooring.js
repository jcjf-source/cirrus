// 02 The Mooring. A straight run of cast piers carries the chain out
// over the cut. Its counterweights, the salvaged figureheads, lie low
// in the opposite channels.
import {at, angle, box2, len, lerp, polar, rad} from '../cathedral/blocks.js';
import { made, WORKS } from './made/made.js';
import {S, bollard, cable, chain, crane, crate, lamp, pile, rail, rock, shell} from './kit.js';
import {boards, buriedChain, cask, coil, eye, floatLight, wheel} from './west-goods.js';

const shoulder=7.44;
const bearing=angle([-176.68,.6],[-113,-35.4]);
const post=i=>i<=7?at([-192,-1],bearing,14*i):at(post(7),0,14*(i-7));

function span(k,p,q,sag,a=0,b=0,end) {
  if(k.finished) WORKS.mooringSpan(k,p,q,shoulder,sag,a,b,end);
  else chain(k,p,q,shoulder,end??shoulder,sag);
}

const pier=made('pier',(k,p,a=0,planned=false)=>{
  // Faceted 6 m stone shoe, iron foot with knees, hollow fairlead
  // between the two collars, and an overhanging mushroom cap.
  const outside=k.layer==='surrounds';
  if(k.finished&&planned) k.heavy.push([...p,3.1]);
  if(outside) k.footing(p,5.45,5.45,5,a);
  if(!outside&&!planned) k.stop(Array.from({length:8},(_,i)=>at(p,a+rad(i*45+22.5),3)));
  for(const [r,y,h,col,R=r,sides=8] of [
    [3,0,.43,S.stone,3,8],[3,.43,.21,S.sand,2.82,8],
    [2.28,.64,.29,S.tar],[2.16,.93,.92,S.iron,1.79],
    [1.79,1.85,1.25,S.iron,1.56],[1.75,2.22,.18,S.rust],
    [1.56,3.1,3.45,S.iron,1.22],[1.44,6.54,.21,S.tar],
    [1.27,6.74,1.48,S.iron],[1.46,8.2,.33,S.tar,1.4],
    [1.36,8.53,.38,S.iron,1.04],[1.16,8.92,.14,S.rust],
    [1.05,9.06,.42,S.iron,1.18],[1.32,9.48,.29,S.tar],
    [1.32,9.77,.23,S.iron,.83],
  ]) k.drum(p,r,y,h,col,sides,R,a+rad(22.5));
  for(let j=0;j<8;j++) {
    const t=a+rad(j*45);
    k.section(p,t,[[1.39,.8],[2.39,.8],[2.39,1.22],[1.65,3.27],[1.44,3.28]],.27,S.tar);
    k.section(p,t,[[1.49,3.04],[1.68,3.04],[1.31,6.61],[1.15,6.61]],.1,S.rust);
    k.drum(at(p,t,2.51),.089,.64,.11,S.iron,6);
    if(j%2) continue;
    const ring=at(p,t,1.27);
    wheel(k,ring,t+rad(90),shoulder,.73,.22,S.tar,10);
    eye(k,at(p,t,1.41),t+rad(90),shoulder,.8,.145,.25,S.rust,9);
  }
});

function yard(k) {
  pier(k,post(0),bearing);
  const start=[-211,5];
  span(k,post(0),start,2.45,bearing,0,-.49);
  k.stop(box2(lerp(post(0),start,.55),8.97,1.64,angle(start,post(0))));
  rock(k,[-211,1.9],.23,4.7,2.65,1.1);
  rock(k,[-208.4,1.52],-.5,3.4,1.82,.61);
  boards(k,[-181.41,4],rad(60),8.7,8.1,13);
  for(const p of [[-211,22.1],[-201,25],[-189,25.6],[-178,13]]) bollard(k,p,0,1.46);
  for(const p of [[-210,18.42],[-179,19.31]]) coil(k,p,.8,1.2);
  rail(k,[-217,11],[-217,21]);
  cask(k,[-214.4,19]);
  lamp(k,[-185,21],4,1.08);
  lamp(k,[-181.65,10],3.6);
}

// Closed shells scattered among the outcrops, with a few open
// valves at the water's edge. Keep the middle of the spit bare.
function shingle(k) {
  for(const [x,z,a,s] of [[-126.5,106,-23,1.3],[-115.8,110,23,.84],[-88.3,77,149,1.02]]) {
    shell(k,[x,z],rad(a+180),s);
    for(let i=0;i<6;i++) {
      const q=polar([x,z],s*(4.4+.8*(i%2)),a-65+27*i);
      k.drum(q,.72*s,0,.26*s,i%2?S.pearl:S.sand,6,.28*s);
    }
  }
  rock(k,[-132.21,90.63],-.83,6.7,4.6,2.67);
  rock(k,[-128.45,92],.31,3.84,2.43,1.23);
  rock(k,[-106.7,73.83],.22,8.3,3.87,1.51);
  rock(k,[-99.64,75.12],-.41,4.55,2.14,.68);
  for(const q of [[-119,74],[-84,87],[-85.6,105]]) bollard(k,q,.1,1.5);
  rail(k,[-108,113.8],[-96.6,113.8]);
  boards(k,[-89,97],rad(100),9.74,7.34,12);
  lamp(k,[-90,108],3.5);
}

function north(k) {
  for(let i=7;i<=10;i++) {
    pier(k,post(i),i===7?bearing:0);
    if(i>7) span(k,post(i-1),post(i),2.38,i===8?bearing:0);
  }
  span(k,post(10),[-51,-60],1.84,0,0,-.62);
  k.stop(box2([-57.16,-55.15],5.89,1.63,rad(-38.3)));
  // Lay the timber between the two actual bridge mouths. Narrow the
  // final bay beside the last cast pier, where the salt is worn away.
  const from=k.c.lay.B.find(b=>b.id==='p-yard-pier').C;
  const to=k.c.lay.B.find(b=>b.id==='p-pier-shoal').A;
  const a=angle(from,to), bay=len(from,to)/4;
  for(let i=0;i<4;i++) {
    const p=at(from,a,(i+.5)*bay), last=i===3;
    const count=last?8:12;
    boards(k,p,a,bay,count*.585,count,true);
  }
  const mid=lerp(from,to,.5);
  for(const side of [-1,1]) k.box(at(mid,a,0,side*1.84),4*bay,.17,.035,.041,S.tar,a);
  for(const side of [-1,1]) {
    const p=[-86+side*6.8,-59.4];
    // The buttress and the low end of its stay must share one shelf.
    // Otherwise the bank rises through the rope just beyond the pile.
    if(k.finished) k.heavy.push([...p,3.05]);
    pile(k,p,4.55,.5);
    for(let i=1;i<=3;i++) pile(k,at(p,0,side*i*.96),4-i*.59,.42);
    cable(k,p,post(side===-1?8:9),4.25,6.91,.67,.088);
  }
  crane(k,[-103,-26],rad(84),.94);
  crate(k,[-98,-27.1],.14,1.4);
  crate(k,[-95.4,-27.3],.1,1.46);
  cask(k,[-99.82,-30.37]);
  rail(k,[-81,-22],[-68,-22]);
  coil(k,[-74,-28],.37,1.45);
  lamp(k,[-62.6,-35.7],4.47);
}

function bellRidge(k) {
  const d=k.c.lay.items.get('z-bell-buoy'),p=[d.x,d.y],a=rad(-21);
  // The stranded buoy has a buckled cage. Offset the upper ring
  // while keeping the bell hanging vertically from its axle.
  const top=at(p,a,.68), bell=at(p,a,.56);
  k.drum(p,2.16,0,.25,S.tar,12,2.28);
  k.drum(p,2.3,.25,.23,S.rust,12,2.18);
  k.drum(p,2.18,.48,.35,S.iron,12,1.61);
  k.drum(p,1.64,.83,.26,S.tar);
  for(const side of [-1,1]) for(const z of [-1,1]) {
    const b=at(p,a,side*1.13,z*.96),t=at(top,a,side*.91,z*.76);
    k.rake(b,t,.16,.91,4.11,.25,S.rust);
    k.rake(b,at(top,a,-side*.91,z*.76),.081,.94,4.05,.13,S.iron);
  }
  k.drum(top,1.4,4,.22,S.tar,8,1.4,a);
  if(k.finished) {
    k.heavy.push([...p,2.35]);
    WORKS.buoyLamp(k,top,a);
  } else {
    k.drum(top,.74,4.22,.25,S.brass,8,.6);
    k.drum(top,.43,4.47,.81,S.amber,8,.37);
    k.drum(top,.61,5.28,.43,S.iron,8,.14);
    eye(k,top,a,5.73,.27,.095,.083,S.brass,12);
  }
  k.drum(bell,.09,2.03,2.1,S.tar,8);
  k.drum(bell,.67,2.44,.19,S.brass,12,.58);
  k.drum(bell,.58,2.63,.79,S.brass,12,.42);
  k.drum(bell,.42,3.42,.23,S.brass,12,.19);
  k.drum(bell,.17,2,.24,S.rust,8);
  rock(k,[-93.7,-121.2],.27,6,3.5,1.96);
  rock(k,[-91,-130.52],-.21,5,3.3,1.28);
  rail(k,[-86,-136],[-78.87,-133.21]);
  cask(k,[-80.3,-129],1.22);
  coil(k,[-82.4,-124.3],.8,.83);
}

function tornBank(k) {
  // Both fairleads lie west of the narrow cut. The original eastern
  // shoe was between the two roads and clipped the diagonal landing.
  const west=[-19,92],east=[-4.52,90.59], a=angle(west,east);
  pier(k,west,a);pier(k,east,a);
  span(k,west,east,1.71,a,a);
  span(k,west,[-42,84],3.11,a,0,-1.44);
  k.stop(box2([-28.55,88.68],8.14,1.74,.334));
  rock(k,[-29.5,95.13],-.22,5.33,4.16,2.14);
  rock(k,[-30.7,118.7],.57,6.67,3.8,1.6);
  rock(k,[13.2,119.8],-.95,7.76,3.21,1.93);
  for(const [x,z] of [[-22,126],[-3.6,125.6],[8.9,126.53],[20.41,107.3]])
    bollard(k,[x,z],.21,1.6);
  boards(k,[1.2,97.8],a,9.8,7.48,14);
  // Set the lamp alongside the western shoe, outside the sparring circle.
  lamp(k,at(west,a,5,3.4),4.8);
  coil(k,[5.35,123.2],.76,1.1);
}

// Gilded carvings in the water. A horse's arched neck, curled jaw,
// serrated mane and open bridle identify the serpent from either side.
const seaHorse=made('seaHorse',(k,p,a,s)=>{
  const section=(profile,d,col)=>k.section(p,a,profile.map(([u,y])=>[u*s,y*s]),d*s,col);
  k.footing(at(p,a,-1.5*s),4.25*s,1.6*s,4,a);
  section([[-3.65,-.1],[-1.62,-.1],[-.5,2.5],[-2.04,2.43]],1.54,S.brass);
  section([[-2.04,2.43],[-.5,2.5],[-.64,4.1],[-2.21,4.56]],1.4,S.brass);
  section([[-2.21,4.56],[-.64,4.1],[.02,5.25],[-.54,6.43],[-1.8,5.85]],1.31,S.brass);
  section([[-.54,6.43],[.02,5.25],[1.17,5.33],[.77,6.39]],1.24,S.brass);
  section([[.42,5.35],[1.92,4.16],[2.42,4.98],[.77,6.39]],1.05,S.brass);
  section([[.21,5.21],[1.53,4.09],[1.86,4.2],[.47,5.42]],.74,S.rust);
  section([[-.39,6.39],[-.9,7.37],[.34,6.33]],.29,S.rust);
  for(let i=0;i<6;i++) {
    const x=-2.07+Math.max(0,i-2)*.47,y=3.14+i*.64;
    section([[x+.83,y-.72],[x-1.1,y+.76],[x+.45,y+.17]],.53,S.rust);
  }
  for(const side of [-1,1]) {
    const pt=at(p,a,.43*s,side*.62*s);
    wheel(k,pt,a,5.96*s,.14*s,.09*s,S.tar,8);
    eye(k,at(p,a,1.98*s,side*.55*s),a,4.57*s,.41*s,.08*s,.11*s,S.rust,12);
  }
});

const wingedBust=made('wingedBust',(k,p,a,s)=>{
  const pt=(u,v)=>at(p,a,u*s,v*s);
  k.footing(p,3.9*s,2.68*s,4,a);
  k.drum(p,1.8*s,0,2.34*s,S.brass,8,.94*s);
  k.drum(p,1.16*s,2.32*s,.75*s,S.rust,8,1.92*s);
  k.drum(p,1.98*s,3.07*s,.65*s,S.brass,8,.67*s);
  k.drum(p,.56*s,3.72*s,.62*s,S.brass,8,.85*s);
  k.drum(p,.88*s,4.34*s,.78*s,S.brass,8,.73*s);
  k.drum(p,.79*s,5.12*s,.47*s,S.rust,8,.31*s);
  for(const side of [-1,1]) {
    const wing=(P,d,col)=>k.section(pt(0,-.61),a,P.map(([x,y])=>[x*s*side,y*s]),d*s,col);
    wing([[.62,2.21],[1,3.71],[3.28,4.63],[6.34,5.23],[3.64,3.35]],.64,S.brass);
    for(let i=0;i<7;i++){
      const x=1.06+.65*i, y=2.8+.31*i;
      wing([[x,y],[x+.92,y+.23],[x+1.9,y-.64],[x+1.17,y-1.1]],.41,i%2?S.brass:S.rust);
    }
    k.rake(pt(1.21*side,.56),pt(2.47*side,1.27),.51*s,3.03*s,4.44*s,.63*s,S.brass);
  }
  eye(k,pt(0,-.59),a,4.93*s,1.14*s,.1*s,.19*s,S.brass,18);
});

function shoal(k) {
  // The shallow run beside the rail keeps the gold figurehead and
  // the player's footing in view on the approach.
  if(k.finished) k.heavy.push([12,-48,2.55]);
  const pileLine=[[9.67,-68.8],[18.15,-70],[31.65,-70.55],[42.28,-68.9]];
  for(const [i,p] of pileLine.entries()){
    const h=[2.9,1.9,3.24,2.35][i];
    pile(k,p,h,.38);
    if(i===1) continue;
    bollard(k,at(p,0,-1.91,2.86),0,1.05);
  }
  rail(k,[4.84,-43.76],[10.56,-38.77]);
  buriedChain(k,[8,-66],[35,-57]);
  lamp(k,[23,-65.76],3.8,1.05);
  lamp(k,[47.6,-58.7],4.9,1.27);
  boards(k,[37,-51.6],rad(-78),11.5,8.79,15);
  crate(k,[39.84,-59.7],-.31,1.46);
  cask(k,[42,-59.4]);
  coil(k,[37.23,-59.2],.26,1.35);
  rock(k,[11,-59.6],-.31,5.15,3.21,1.4);
  rock(k,[25.25,-39.4],.64,4.74,3.16,.93);
}

function warping(k) {
  // The two marked piers sit 25 m either side of centre. The chains
  // crest the entrances and do not drop into the fighting floor.
  const ends=['n','s'].map(s=>k.c.lay.items.get('z-chain-pier-'+s)).map(q=>[q.x,q.y]);
  // Turn the end spans in from the cut corners, keeping the same
  // 14 m pitch as the chain pier across the bay.
  const row=[ends[0],at(ends[0],rad(10),14),[122,34],at(ends[1],rad(-10),14),ends[1],[62,34]];
  // Both diagonals must land in separate sockets on each end post.
  // Turning the casting one facet leaves the octagonal foot unchanged.
  const facing=i=>i===2||i===5?rad(k.finished?45:90):0;
  for(const [i,p] of row.entries()) {
    const q=row[(i+1)%row.length];
    pier(k,p,facing(i),ends.includes(p));
    span(k,p,q,i===0||i===3?2.4:3.17,facing(i),facing((i+1)%row.length));
  }
  for(const [x,z,d,w,h] of [[75.8,17.59,-34,10.95,10],[113.8,23,63,11.76,9],[73.1,49,45,10.74,9],
      [99,52,0,14.68,5.68],[115,40.8,90,8.1,6.63],[85.36,13,-4,6.7,5.3]])
    boards(k,[x,z],rad(d),w,h,Math.ceil(h/.56));
  for(const p of [[82,58],[64,27],[114.68,51.3]]) bollard(k,p,.18,1.38);
  crane(k,[81.38,9.6],rad(-121),.88);
  cask(k,[80.7,54.07]);
  cask(k,[77.8,55.14],1.1);
  crate(k,[120,42.37],.14,1.35);
  coil(k,[111.83,50.7],1.41);
  lamp(k,[117.63,29.4],3.96,1.23);
}

function drumSeat(k) {
  const p=[202,-22];
  k.ring(p,6.1,3.05,.008,.11,S.stone,0,360,32);
  k.ring(p,5.83,2.38,.118,.14,S.sand,0,360,32);
  k.ring(p,3.21,.38,.117,.14,S.iron,0,360,32);
  for(let i=0;i<16;i++){
    const a=22.5*i;
    k.box(polar(p,5.06,a),.67,1.08,.01,.293,S.wall,rad(a));
    k.drum(polar(p,4.98,a),.122,.303,.09,S.rust,6);
  }
  for(const [x,z] of [[184,-29],[188,-6],[209,-10]]) bollard(k,[x,z],0,1.7);
  chain(k,[207,-31],[218,-40],-.32,-5.44,1.02);
  chain(k,[188,-6],[181,6],.93,-5.43,.81,.74);
  k.stop(box2([187.64,-5.38],2.57,1.53,rad(-60)));
  rail(k,[188,-35],[198.31,-35]);
  boards(k,[183,-15],rad(-71),12.4,7.66,12);
  coil(k,[191.93,-29.8],-.61);
  lamp(k,[211,-18],3.72);
  rock(k,[196.8,-2.47],.05,6.34,3.65,1.23);
}

export const mooringRooms={
  'anchor-yard':yard,'south-shingle':shingle,'chain-pier':north,'bell-buoy-ridge':bellRidge,
  'torn-bank':tornBank,'sunken-shoal':shoal,'warping-ground':warping,'drum-seat':drumSeat,
};

export function mooringWater(k) {
  // The six middle piers stand in the water, 14 metres on centres,
  // carried on the same bearing as the two ends on land.
  for(let i=1;i<=7;i++){
    if(i!==7) pier(k,post(i),bearing);
    span(k,post(i-1),post(i),2.44,bearing,bearing);
    if(i===2||i===5) span(k,post(i),at(post(i),bearing,2,-15),2.48,bearing,0,-1.53);
  }
  // Successive hanging loops crossing the long cut on the southern route.
  for(const [x,z] of [[9.42,47],[16.77,-7]]){
    const p=[x-11.5,z], q=[x+11.5,z];
    pier(k,p);pier(k,q);
    // Allow for the swell in the plankway. Even the lowest edge
    // of a hanging link must clear a raised sword.
    span(k,p,q,1.8);
    span(k,p,[x-27,z+3],3.09,0,0,-.47);
  }
  seaHorse(k,[-35,-34],rad(26),.87);
  seaHorse(k,[-6,-69],rad(15),1.07);
  wingedBust(k,[22,-80],rad(-12),1.32);
  seaHorse(k,[60,-63],rad(-152),1.12);
  wingedBust(k,[140,26],rad(75),1.4);
  for(const [x,z,s] of [[-165,5,.95],[-134,-9,.83],[-27,-55,.82],[40,-79,1.06],[-93,122,.84],
    [-43,93,1.16],[-7,32,.92],[49,30,1.21],[87,72,1.22],[137,41,.9],[187,10,.97]])
    floatLight(k,[x,z],s);
}
