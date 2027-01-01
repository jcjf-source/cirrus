// High Water. The sheltered yard lies under a second, much higher line
// of stone. Above the outer elbow the wall drops towards the open sea.
import { at, angle, box2, len, lerp, polar, rad } from '../cathedral/blocks.js';
import { made, WORKS } from './made/made.js';
import { S, solid, lamp, rock, plank, cable, chain, bollard, crate, wreck } from './kit.js';
import { boards, frames, rib, shoal } from './east-shore.js';

const slate=0x677274, grey=0x818c8c, wet=0x566569, joint=0x525e62;
const stones=[S.wall,grey,slate,grey,S.stone,grey,S.wall];

// Courses are bonded into the wall behind them. Alternate the starting
// length, retaining full headers at either broken edge of a breach.
const ashlar=made('ashlar',(k,p,a,w,d,y,h,row=0,scale=1)=>{
  const unit=1.83*scale, n=Math.max(1,Math.round(w/unit));
  k.box(p,w,d-.17,y,h,joint,a);
  for(let i=0;i<n;i++) {
    const edge=j=>j===0?0:j===n?w:(j+(row%2 ? .21 : -.21))*w/n;
    const x=edge(i),u=edge(i+1),j=(i*5+row*3)%7;
    k.box(at(p,a,(x+u-w)*.5),u-x-.038,d-.013*j,y+.014,h-.028,stones[j],a,'ashlar');
  }
});

function parapet(k,p,q,h=1.55,d=1.34) {
  const c=lerp(p,q,.5),w=len(p,q),a=angle(p,q);
  const n=Math.max(1,Math.round(h/.83));
  const t=Math.min(.31,.23*h);
  for(let j=0;j<n;j++)ashlar(k,c,a,w,d,(h-t)*j/n,(h-t)/n,j,1.34);
  const blocks=Math.ceil(w/3);
  k.bar(p,q,d+.025,h-t,t-.055,S.wall);
  for(let i=0;i<blocks;i++)
    k.box(lerp(p,q,(i+.5)/blocks),w/blocks-.044,d+.23,h-t+.037,t,S.stone,a);
  solid(k,c,w,d+.18,a);
}

// Salt-streaked masonry flares out at the water, with a coping just
// proud of the thinner shaft. Positive local Z is the exposed face.
function buttress(k,p,a,w,d,y,h) {
  const rect=(u,v)=>box2(at(p,a,0,-(1-v)*d*.5),w*u,d*v,a);
  k.slab(rect(1,1),y,.5*h,wet,rect(.79,.73));
  k.slab(rect(.79,.73),y+.5*h,.39*h,S.wall,rect(.75,.72));
  k.record(p,w,d,y,.89*h,a,S.wall,'buttress');
  for(const [t,v,r] of [[.11,.96,.96],[.49,.76,.82],[.87,.78,.83]])
    k.box(at(p,a,0,d*(v-1)*.5),r*w,v*d,y+h*t,.073*h,S.stone,a);
  k.box(at(p,a,0,-.115*d),w*.91,d*.85,y+.94*h,.06*h,S.pale,a);
  if(h+y>.5)solid(k,p,w,d,a);
}

function archStone(k,p,a,profile,depth,col) {
  const X=profile.map(([x])=>x),Y=profile.map(([,y])=>y);
  const l=Math.min(...X),r=Math.max(...X),b=Math.min(...Y),t=Math.max(...Y);
  k.section(p,a,profile,depth,col);
  k.record(at(p,a,(l+r)*.5),r-l,depth,b,t-b,a,col,'voussoir');
}

// Voussoirs and a recessed iron grate. The same stonework opens up
// into walk-through arches inside the hidden barrel drain.
function arch(k,p,a,r,spring,d,band,closed=false) {
  const pos=(x,z=0)=>at(p,a,x,z);
  for(const s of [-1,1]) {
    const q=pos(s*(r+band*.5));
    k.box(q,band,d,0,spring,grey,a,'jamb');
    k.box(q,band+.19,d+.17,0,.32,S.wall,a);
    k.box(q,band+.16,d+.2,spring-.23,.23,S.stone,a);
    solid(k,q,band+.2,d+.17,a);
  }
  const n=15;
  const arc=(i,v)=>[v*Math.cos(i*Math.PI/n),spring+v*Math.sin(i*Math.PI/n)];
  for(let j=0;j<n;j++) {
    const outer=r+band*(j===7?1.17:1);
    const edge=[arc(j,r),arc(j,outer),arc(j+1,outer),arc(j+1,r)];
    const depth=d+(j===7 ? .24 : j%2 ? .04 : 0),col=j===7?S.pale:j%2?S.stone:grey;
    archStone(k,p,a,edge,depth,col);
  }
  if(!closed)return;
  const edge=Array.from({length:n+1},(_,j)=>arc(j,r+.03));
  k.section(pos(0,-.11*d),a,[[r,0],...edge,[-r,0]],.38*d,0x333e40);
  const m=Math.ceil(2*r/.48);
  for(let j=1;j<m;j++) {
    const x=r*(2*j/m-1);
    const top=spring+Math.sqrt(r*r-x*x);
    k.box(pos(x,d*.21),.122,.15,0,top,S.iron,a,'drain grille');
  }
  for(const y of [spring*.21,spring*.94]) k.box(pos(0,d*.29),r*2+.1,.12,y,.16,S.rust,a);
  if(k.finished) WORKS.sluiceGate(k,p,a,r,spring,d,m);
  solid(k,p,2*r,d*.75,a);
}

function drain(k,p,a,w,h,d,r) {
  const face=at(p,a,0,.5*d-.34);
  const rows=Math.ceil(h/.85);
  for(let j=0;j<rows;j++)ashlar(k,p,a,w,d-.7,h*j/rows,h/rows,j);
  k.box(p,w+.25,d-.31,h-.05,.29,S.stone,a);
  arch(k,face,a,r,r*.87,1.06,r*.19,true);
  solid(k,p,w,d,a);
}

const floodlight=made('floodlight',(k,p,a,h=4.8)=>{
  const q=at(p,a,1.16);
  k.box(p,.84,.84,0,.26,S.iron,a);
  k.drum(p,.19,.26,h-.16,S.tar,8,.123);
  k.box(at(p,a,.46),1.93,.18,h-.36,.17,S.iron,a);
  plank(k,p,at(p,a,.69),.105,h-1,h-.31,.11,S.rust);
  k.drum(p,.24,h-.04,.24,S.brass,8,.09);
  k.drum(q,.054,h-.84,.62,S.tar,6);
  k.drum(q,.33,h-1.04,.31,S.brass,8,.107);
  k.drum(q,.25,h-1.58,.54,S.amber,6);
  k.drum(q,.34,h-1.72,.16,S.iron,8);
  solid(k,p,.85,.85,a);
});

function flotsam(k,p,a,s=1) {
  for(const [x,z,q,w] of [[0,0,.16,4.1],[.56,-.75,0,5.2],[.29,-.29,-.44,3.56]])
    k.box(at(p,a,x*s,z*s),w*s,.4*s,q<0 ? .124 : 0,.13,S.timber,a+q);
  rock(k,at(p,a,-1.43*s,.76*s),a+.33,1.94*s,1.14*s,.63*s);
  rock(k,at(p,a,1.35*s,-1.43*s),a-.12,1.17*s,.83*s,.43*s);
}

// The mason's lewis fits into a dovetailed hole in each of the
// blocks. One stone is still suspended over its wooden transport skid.
function masonryYard(k) {
  const set=(p,a,n,m,tiers)=>{
    for(let j=0;j<tiers;j++)for(let i=0;i<n-j;i++)for(let l=0;l<m;l++) {
      const q=at(p,a,(i-(n-j-1)*.5)*3.78,(l-(m-1)*.5)*2.13);
      k.box(q,3.68,2.05,j*1.68,1.58,(i+j+l)%3===0?S.wall:S.stone,a);
      k.box(q,3.52,1.95,j*1.68+1.57,.11,S.shoal,a);
      k.box(q,.37,.24,(j+1)*1.68,.014,S.iron,a);
    }
    solid(k,p,n*3.78,m*2.13,a);
  };
  set([152,146],-.04,5,2,3);
  set([127,148],.19,3,2,2);
  set([160,169],rad(83),4,2,2);
  set([147,179],-.07,3,2,1);
  const p=[134,174],a=rad(7),q=(u,v=0)=>at(p,a,u,v);
  for(const s of [-1,1]) {
    k.box(q(s*4.8),1.4,6.4,0,.69,S.tar,a);
    solid(k,q(s*4.8),1.4,6.4,a);
    for(const t of [-1,1])plank(k,q(s*4.8,2.82*t),q(s*4.8),.69,.41,8.73,.58,S.oak);
    k.box(q(s*4.8),.92,1.47,7.98,1.19,S.iron,a);
    plank(k,q(s*4.8),q(s*2.7),.45,6.97,8.81,.42,S.timber);
  }
  k.box(p,12.7,.95,8.69,.82,S.timber,a);
  k.box(p,1.08,1.21,8.29,1.47,S.iron,a);
  for(const s of [-1,1])k.box(q(.34*s),.105,.105,4.61,3.79,S.rust,a);
  k.drum(p,.39,4.14,.76,S.iron,8);
  k.box(p,.47,.59,3.34,.82,S.tar,a);
  k.box(p,4.04,2.58,1.58,1.85,S.stone,a,'lift stone');
  for(const s of [-1,1])k.box(q(0,s*1.28),5.31,.52,0,.37,S.timber,a);
  solid(k,p,4.12,3.14,a);
  floodlight(k,[123,171],-.33);
  crate(k,[152,151],.68,1.13);
  flotsam(k,[143,150],.37);
  bollard(k,[124,154]);
}

function inner(k) {
  // Standing buttresses and the crest of the drain on the lee face.
  parapet(k,[-17,116],[20,116],4.13,2.66);
  for(const x of [-15,-4,6,18]) buttress(k,[x,117.69],0,2.67,3.17,0,4.44);
  floodlight(k,[-11,119],.31,5.5);
  for(const s of [-1,1]) {
    const p=[6+s*11.7,151.6];
    drain(k,p,Math.PI,12,4.7,4.45,1.83);
    plank(k,at(p,0,4.1*s,-2.72),at(p,0,-4.8*s,-2.22),.45,.09,3.24,.45,S.timber);
    solid(k,at(p,0,0,-2.48),9.2,1);
  }
  parapet(k,[-25,151],[-11,151],1.37);
  parapet(k,[23,151],[37,151],1.6);
  rock(k,[-24,146],.3,5,3,2);
  flotsam(k,[-21,143],.7,1.21);
  bollard(k,[32,122],.08,1.47);
  boards(k,[28,142],.32,4,4);
}

function sluice(k) {
  for(const side of [-1,1]) {
    const p=[6+side*9,194];
    parapet(k,at(p,rad(90),-7.8),at(p,rad(90),9.54),5.21,2.6);
    k.box([6+side*6.1,194],2.2,15.5,0,.016,S.shoal);
    for(const v of [-1,1]) k.box([6+side*6.1+v,194],.19,15.5,0,.11,S.stone);
  }
  for(const z of [187,194,201]) {
    arch(k,[6,z],0,7.03,3.11,1.31,1.12);
    k.box([6,z],.52,1.57,10.09,.37,S.iron);
  }
  // The rear vault has collapsed over the coffer. An unbroken first
  // bay keeps the entry in shade and leaves a slot for daylight beyond.
  const point=(i,r)=>[r*Math.cos(i*Math.PI/15),3.11+r*Math.sin(i*Math.PI/15)];
  for(const z of [190.5,197.5])for(let i=0;i<15;i++) {
    if(z>194&&i>=4&&i<=10)continue;
    const course=[point(i,7.37),point(i,8.02),point(i+1,8.02),point(i+1,7.37)];
    archStone(k,[6,z],0,course,5.84,i%3?grey:S.wall);
  }
  // A longitudinal iron tie is keyed into every arch crown.
  k.box([6,194],.49,15.7,10.22,.32,S.iron);
  drain(k,[6,204],Math.PI,14.6,9.5,3.28,4.21);
  for(const x of [-3,15])k.box([x,194.9],2.9,16.52,5.17,1.2,S.wall);
  flotsam(k,[-.05,190],rad(107),.73);
  floodlight(k,[1.28,199],0,3.83);
  floodlight(k,[11.31,192],Math.PI,4.1);
  for(let i=-4;i<=4;i++)k.box([6+i*.65,201.74],.41,1.7,0,.041,S.iron);
}

// Cast-iron crown bollards at the exposed corners have their own
// cut-stone plinths. The chain hangs over masonry, never a footpath.
function crown(k,pts,heights) {
  for(let i=0;i<pts.length;i++) {
    const p=pts[i],q=pts[i+1];
    k.drum(p,1.23,0,.55,S.wall,8,1.02);
    k.drum(p,1.01,.53,.98,grey,8,.94);
    k.drum(p,1.17,1.51,.21,S.stone,8);
    k.drum(p,.62,1.7,.77,S.tar,10,.71);
    k.drum(p,.8,2.43,.24,S.iron,10);
    k.drum(p,.67,1.89,.17,S.rust,10);
    solid(k,p,2.33,2.33);
    if(!q)continue;
    parapet(k,p,q,heights[i],1.38);
    if(heights[i]<1.55)chain(k,p,q,2.24,2.24,.69,.31);
  }
}

function outer(k) {
  // The head of a circular bastion has broken away towards the swell.
  const p=[-116,57],arc=[-153,-121,-88,-53,-19].map(d=>polar(p,19.1,d));
  crown(k,arc,[1.36,.86,2.42,1.24]);
  for(const i of [0,1,2]) {
    const q=lerp(p,arc[i],1.16),a=angle(p,q)-rad(90);
    k.footing(q,3.52,5.4,7,a);
    // These three battered tops are inside the broken parapet's
    // walk. Set the caps into the last course of the paving.
    buttress(k,q,a,3.48,5.22,-5.6,5.706);
  }
  for(const s of [-1,1])k.ring(p,15+s*.51,.19,.014,.016,S.stone,213,344,28);
  floodlight(k,[-129,50],.46,5.83);
  parapet(k,[-100,37],[-89,37],1.91);
  parapet(k,[-88,40],[-88,63],1.38);
  lamp(k,[-98,41],4.22);
  flotsam(k,[-121,69],.73,1.37);
  rock(k,[-129,62],.76,3.5,2.1,1.64);
  rock(k,[-125,63],.44,4.7,2.6,1.27);
  boards(k,[-96,58],.38,5.8,6);
}

function storm(k) {
  crown(k,[[-102,-60],[-102,-78],[-88,-78],[-73,-78],[-58,-78],[-46,-78]],[1.2,2.1,1.28,.84,1.34]);
  if(k.finished) WORKS.overtop(k,[-65.5,-78],0,.84);
  for(const x of [-102,-88,-73,-58,-46]) {
    k.footing([x,-82],3.48,5.83,11);
    buttress(k,[x,-82],Math.PI,3.36,5.71,-9,9.42);
  }
  // A rack of waterlogged planks clings to the lee of the parapet.
  for(let i=0;i<4;i++) {
    const x=-98+i*3.8;
    plank(k,[x,-77.6],[x+1.1,-73.64],.59,2.19,0,.25,i===1?S.oak:S.timber);
    solid(k,[x+.55,-75.62],1.45,4);
  }
  floodlight(k,[-94,-71],.26);
  flotsam(k,[-96,-52],rad(37),1.58);
  flotsam(k,[-54,-72],rad(68),1.36);
  parapet(k,[-71,-45],[-52,-45],1.22);
  rock(k,[-48,-48],-.41,7.2,3.2,1.73);
  floodlight(k,[-48,-57],rad(146),4.1);
  boards(k,[-54,-60],rad(-11),5,3);
}

function timber(k) {
  // The raised route crosses a shattered deck wedged into stone.
  frames(k,[64,32],rad(-90),[7.4,10,12.2,11,6.7],5.82,1.7,[[0,4],[1,8],[2,5],[3,3]]);
  const m=[97,29];
  rib(k,m,.38,[[0,0,0,2,2],[2,0,7,1.55,1.5],[4,0,14,1.18,1.3],[6.3,0,20,.94,.96]],S.timber);
  const yard=at(m,.38,4), a=rad(113);
  plank(k,at(yard,a,-10),at(yard,a,8),.58,14.63,13.5,.55,S.tar);
  const peak=at(m,.38,6.25);
  for(const s of [-1,1]) {
    cable(k,peak,at(yard,a,7.8*s),19.73,14.33-s*.48,.44,.093);
    // Torn remnants of the sail lie along one half of the lower yard.
    plank(k,at(yard,a,-8.61,s*.13),at(yard,a,-.13,s*.13),.43,13.89,13.42,.78,S.sand);
  }
  plank(k,at(peak,a,-2.91),at(peak,a,2.38),.42,18.26,18.91,.39,S.tar);
  k.drum(m,1.59,0,.76,S.iron,12);
  solid(k,m,3.25,3.25);
  for(const d of [-1,1]) {
    const q=at(m,a,d*10);
    bollard(k,q,a,1.45);
    cable(k,at(yard,a,d*7.9),q,14.1-d*.45,1.9,.31,.096);
  }
  parapet(k,[89,15],[101,15],5.9,3.8);
  for(const x of [90,95,100])buttress(k,[x,18],0,1.8,3.92,0,6.2);
  for(let i=0;i<3;i++) {
    const p=[91.8+i*.85,16.42],q=[90.81+i*1.48,20.3+Math.sin(i*3.74)];
    plank(k,p,q,.6,4.38-i*.6,2.65-i*.1,.51,i===2?S.tar:S.timber);
  }
  flotsam(k,[76,23],-.48,1.24);
  crate(k,[84,44],-.49,1.7);
  crate(k,[81,44],.12,1.45);
  crate(k,[85,41],.32,1.1);
  boards(k,[77,37],rad(-13),13,8);
  floodlight(k,[72,16],.4);
}

// The central crack is built one displaced course at a time. Timbers
// extend into the stone on both sides, backed by a dark, broken return.
function breachedWall(k) {
  const z=k.c.lay.items.get('z-sea-wall-breach'), p=[z.x,z.y], atWall=(x,v=0)=>at(p,0,x,v);
  k.box(p,z.h,z.w,0,.47,S.wall);
  const gaps=[[-1.8,.5],[-2.14,.28],[-2.75,.73],[-3.32,1.7],[-3.56,2.03],[-4.05,2.66],[-4.55,3.9]];
  for(const [i,[l,r]] of gaps.entries()) {
    const y=.47+i*.74;
    for(const [a,b] of [[-12,l],[r,12]]) ashlar(k,atWall((a+b)/2,-.43),0,b-a,3.14,y,.74,i);
    if(i<5)k.box(atWall((l+r)*.5,-1.71),r-l+.14,.55,y,.74,joint);
  }
  if(k.finished) WORKS.fracture(k,p,gaps);
  for(const [x,w] of [[-8.25,7.5],[8,8]]) k.box(atWall(x,-.34),w,3.26,5.65,.35,S.stone);
  for(const x of [-10.36,10.36]) buttress(k,atWall(x,.87),0,1.98,2.14,0,5.76);
  arch(k,atWall(6.12,1.42),0,1.52,1.63,1.06,.41,true);
  for(const [l,r,d,y,t] of [[-2.5,1,.38,.8,2],[-3.67,2,.19,2.5,1.62],[-4.14,3,-.2,2.1,3.95],
    [-2.15,1.95,-.64,4.83,1.27],[-4.69,3.12,-.95,4.81,3.23],[-4.44,4.47,.16,3.7,5.34],
    [-5.34,1.76,-.44,5.17,5.53]]) {
    if(k.finished) WORKS.trappedTimber(k,atWall(l,d),atWall(r,d+.18),y,t,y>3?'oak':'timber');
    else plank(k,atWall(l,d),atWall(r,d+.18),.59,y,t,.47,y>3?S.oak:S.timber);
  }
  for(const [x,w,h] of [[-1.7,1.73,1.32],[-.2,1.46,.78],[1.51,2.13,.64]])rock(k,atWall(x,1),.28,w,1.53,h);
  for(const x of [-7.58,8.64]) {
    k.box(atWall(x,1.13),.48,.39,4.73,.49,S.rust);
    k.box(atWall(x,1.32),.22,.46,4.79,.17,S.iron);
    chain(k,atWall(x,1.44),atWall(x,1.52),4.89,2.66,.18,.25);
  }
}

function breach(k) {
  breachedWall(k);
  crown(k,[[19,-99],[21,-107],[33,-118]],[1.18,1.43]);
  crown(k,[[63,-118],[74,-108],[78,-101]],[1.66,1.11]);
  parapet(k,[24,-77],[35,-67],1.12);
  parapet(k,[35,-67],[46,-67],.81);
  parapet(k,[65,-72],[73,-79],1.3);
  floodlight(k,[33,-113],.11,4.62);
  floodlight(k,[69,-105],rad(159),5.21);
  flotsam(k,[42,-117],.23,1.42);
  flotsam(k,[61,-115],-.53,1.09);
  flotsam(k,[29,-75],.61,1.06);
  flotsam(k,[72.8,-85],-.15,.83);
  rock(k,[35,-116],.07,3.4,2.7,1.69);
  rock(k,[51,-117.7],.41,3.7,2.4,1.24);
}

function outfall(k) {
  // A storm conduit crosses the terrace. Bars stop the player but
  // the grooves in its sill run out into the swell.
  drain(k,[188,-142],rad(90),21.4,10.72,6,4.82);
  for(const s of [-1,1]) {
    buttress(k,[184,-142+8*s],rad(90),3.22,4.42,0,10.87);
    parapet(k,[164,-142+s*15.5],[189,-142+s*15.5],s===1?2.74:1.14);
  }
  for(const x of [165,171]) {
    k.box([x,-149],1.92,22,.004,.021,slate);
    for(let j=0;j<25;j++)k.box([x,-138.53-j*.87],1.85,.23,.024,.018,S.iron);
    for(const s of [-1,1])k.box([x+s,-149],.24,22,0,.113,S.stone);
  }
  flotsam(k,[157,-154],.28,1.15);
  floodlight(k,[180,-136],rad(174),5.4);
  rock(k,[163,-129],.61,4.7,3,2.4);
  rock(k,[167,-130],-.2,3.7,2.6,1.3);
  bollard(k,[152,-135],-.21,1.13);
}

export const tide={
  'block-yard':masonryYard,'inner-arm':inner,'sluice-casemate':sluice,'outer-corner':outer,
  'storm-walk':storm,'timber-breakwater':timber,'breach':breach,'outfall':outfall,
};

// Long seaward faces scale the walk. The revetment seen from the
// block yard breaks up and recedes below eye level at the top.
function curtain(k,p,q,h,depth=7) {
  const w=len(p,q),a=angle(p,q),c=lerp(p,q,.5),n=Math.ceil(w/12.5);
  k.footing(c,w+.1,depth,6,a);
  const rows=Math.ceil(h/2.33);
  for(let i=0;i<rows;i++)ashlar(k,c,a,w,depth,h*i/rows,h/rows,i,2.58);
  k.box(c,w+.4,depth+.94,h-.18,.74,S.stone,a);
  k.box(c,w,depth+.31,h+.54,.84,grey,a);
  for(let i=0;i<=n;i++) {
    const v=lerp(p,q,i/n);
    buttress(k,at(v,a,0,depth/2+.49),a,3.55,5.86,-1.3,h+1.36);
    k.box(v,2.52,depth+.92,h+1.35,1.51,S.wall,a);
    k.box(v,2.76,depth+1.06,h+2.8,.39,S.stone,a);
  }
}
function tower(k,p,a,h) {
  k.footing(p,17,17,5,a);
  k.box(p,16,16,0,h,S.wall,a);
  for(const y of [1,h*.41,h*.81,h-.6]) k.box(p,16.63,16.63,y,.59,grey,a);
  for(const s of [-1,1]) for(const t of [-1,1])
    buttress(k,at(p,a,s*6.42,t*7.49),a+(t>0?0:Math.PI),3.63,5.17,-1.13,h+1.1);
  k.box(p,17.3,17.3,h-.44,.82,S.stone,a);
  for(let i=0;i<4;i++)for(const j of [-2,-1,0,1]) {
    const b=a+i*rad(90);
    k.box(at(p,b,j*4,7.09),2.52,2.32,h+.36,2.1,S.wall,b);
    k.box(at(p,b,j*4,8),.88,.41,h-5.66,2.67,joint,b);
  }
}

// A navigation light stands out in the swell at each turn of the
// wall. Sloping cage uprights tie its upper gallery to an iron float.
const lightBuoy=made('lightBuoy',(k,p,s)=>{
  k.footing(p,1.95*s,1.95*s,3.8);
  const tier=(y,h,b,t,c)=>k.drum(p,b*s,y*s,h*s,c,12,t*s);
  tier(-1.06,1.27,1.22,1.92,S.tar);
  tier(.2,.4,1.91,1.89,S.rust);
  tier(.59,.44,1.81,1.31,S.iron);
  tier(1.02,.26,1.52,1.52,S.tar);
  tier(1.28,.26,.91,.48,S.rust);
  tier(1.54,2.23,.42,.33,S.iron);
  tier(3.74,.23,1.04,.96,S.tar);
  tier(3.96,.17,.76,.7,S.brass);
  tier(4.12,1.37,.58,.58,S.amber);
  tier(5.45,.22,.86,.83,S.brass);
  tier(5.64,.59,.92,.22,S.iron);
  tier(6.23,.36,.22,.11,S.brass);
  for(let i=0;i<6;i++) {
    const a=rad(i*60), q=at(p,a,.69*s);
    plank(k,at(p,a,1.29*s),q,.13*s,1.22*s,3.84*s,.14*s,S.iron);
    k.box(q,.1*s,.1*s,3.94*s,1.61*s,S.tar,a);
  }
});

// The prow rises into view as the player climbs the outer stairs.
function stormWreck(k) {
  const p=[-76,-98],a=rad(22),s=2.32;
  const q=(x,z)=>at(p,a,x,z);
  shoal(k,p,a,29,25);
  wreck(k,p,a,s);
  rib(k,p,a,[[0,-5,0,1.28,1.44],[-4,-7,12.8,1.04,1.2],[-7,-8,22,.64,.76]],S.timber);
  plank(k,q(-12,-7),q(5,-7),.55,16.12,11.4,.52,S.tar);
  cable(k,q(-7,-8),q(0,6.89),21.8,16.61,1.63,.11);
  cable(k,q(-11.7,-7),q(-6.95,-6.98),16.16,10.06,.71,.094);
  cable(k,q(4.85,-7),q(7.09,-7.12),11.6,8.96,.51,.096);
  rock(k,q(8.71,2.73),-.22,5.24,3.6,1.67);
  rock(k,q(9.74,1.38),.64,3.76,2.89,.97);
}

export function seaWall(k) {
  if(k.finished) WORKS.stormStairs(k);
  curtain(k,[49,112],[88,92],16);
  tower(k,[88,92],rad(-13),23);
  curtain(k,[88,92],[106,109],11.4);
  curtain(k,[-68,68],[-23,88],10);
  curtain(k,[-70,67],[-62,13],21);
  tower(k,[-64,19],rad(12),29);
  curtain(k,[-65,14],[-39,-12],14.2);
  curtain(k,[-41,-12],[-9,-8],8.71);
  curtain(k,[83,-167],[114,-187],9.51);
  tower(k,[105,-182],rad(-31),23.62);
  curtain(k,[126,-193],[176,-221],7.5);
  lightBuoy(k,[-134,26],1.95);
  lightBuoy(k,[-36,-108],1.46);
  lightBuoy(k,[103,-68],1.29);
  stormWreck(k);
  for(const [x,z,d,s] of [[-138,-55,124,.91],[-155,31,146,1.39],[11,-144,-67,1.13],
    [32,42,-102,1.42],[-109,113,35,.96],[82,-27,-35,1.13]]) {
    shoal(k,[x,z],rad(d),10.21*s,9.87*s);
    wreck(k,[x,z],rad(d),s);
  }
}
