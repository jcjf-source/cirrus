// One hourglass for each station on the way around the western rim.
// On the last dial the three readings can be compared side by side.
import { dialWorks, crescent, crown, reveal, parapet, coffers, balcony, hourglass } from './west-glass.js';
import { hangingBay, outcrop } from './metalwork.js';
import { H, at, polar, box2, rad, glass, solid, wheel, gear, clock, hoop, weight,
  armillary, numeral, rod, arch, motion, turn, column } from './kit.js';
import { sides, arcade, line, curve, plinth, rose, pier, rail, roadFrame,
  broken, globe, lintel } from './west-arcades.js';

// Blown sand is flush with the paving. Several staggered edges make a
// tapering tail, with a darker ridge where sand is still falling.
export function drift(k,p,a,l=5,w=1.8) {
  const pt=(x,z=0)=>at(p,a,l*x,w*z);
  k.slab([pt(-.13),pt(-.09,-.64),pt(.16,-.91),pt(.62,-.49),pt(1,-.11),
    pt(.67,.39),pt(.34,.67),pt(-.057,.53)],.029,.004,H.sand);
  k.slab([pt(-.036,-.21),pt(.085,-.47),pt(.47,-.36),pt(.71,-.22),pt(.115,.021)],.033,.005,H.brass);
  for(let j=0;j<11;j++) {
    const q=pt(.23+j*.071,((j%2)*2-1)*(.53+.27*Math.cos(4.51*j)));
    k.box(q,l*(.041+.016*(j%3)),w*(.067+.018*(j%4)),.034,.006,H.sand,a+.21*Math.sin(j*6.11));
  }
}

// One continuous low ridge, swept downwind and worn away in the lee.
// Keep the centre of the floor quiet. Even at a spout the crest is below
// a boot sole, and at either long edge the sand sinks into the paving.
function trail(k,p,a,l=5,w=1.8) {
  const phase=p[0]*.46+p[1]*.31+a;
  const drift=t=>.147*Math.sin(phase+7*t)+.087*Math.sin(13*t-phase);
  const outline=(t,s)=>Math.sin(t*Math.PI)**.57*(.719-.243*t+
    .135*Math.sin(20*t+phase*s)+.072*Math.sin(49*t-s));
  const vertex=(u,v,y)=>{
    const [x,z]=at(p,a,l*(u*1.084-.099),w*v);
    return [x,k.y+y,z];
  };
  const n=Math.min(32,Math.ceil(l*1.38)+10),m=6;
  let last;
  for(let i=0;i<=n;i++) {
    const t=(i+.012)/(n+.024);
    const ridge=.058+.025*Math.cos(t*6-1.58);
    const edge=Array.from({length:m+1},(_,j)=>{
      const s=j*2/m-1;
      const v=drift(t)+s*outline(t,Math.sign(s));
      return vertex(t,v,ridge*(1-s*s)*Math.sin(t*Math.PI)**.42-.003);
    });
    if(last)for(let j=0;j<m;j++) {
      const c=.925+.044*Math.sin(i*.63+phase)+.066*Math.cos(j);
      k.batch.face([last[j],last[j+1],edge[j+1],edge[j]],H.sand,c);
    }
    last=edge;
  }
  // Small islands of sand just beyond the continuous edge.
  for(let j=0;j<n;j++) {
    const t=(j+.55)/n,s=j%2?1:-1;
    const v=drift(t)+s*(outline(t,s)+.102+.081*Math.sin(phase+4*j));
    const width=.024+.016*Math.sin(phase+9*j);
    const u=.086/l*(1.5+Math.cos(17*j));
    const tip=vertex(t,v,.042);
    const low=[vertex(t-u,v,-.003),vertex(t,v-width,0),vertex(t+u,v,0),vertex(t,v+width,0)];
    for(let i=0;i<4;i++)k.batch.face([low[(i+1)%4],low[i],tip],H.sand);
  }
}

// An arched drain in the stone bracket under each balcony. The surface
// leaves the mouth horizontally, then fans out into two low drifts.
function spill(k,p,a,y) {
  const h=.42*y;
  k.box(p,.879,.61,0,h+.275,H.stone,a);
  k.slab(box2(p,.881,.614,a),h+.243,y*.769-h-.243,H.pale,box2(p,1.144,.686,a));
  k.box(p,1.215,.741,y*.755,.148,H.marble,a);
  k.box(p,.979,.642,y*.755-.113,.118,H.bronze,a);
  const q=at(p,a,0,.314);
  hoop(k,q,h,.361,.148,.115,H.bronze,a,-90,90,16);
  hoop(k,q,h,.369,.072,.135,H.marble,a,-90,90,16);
  k.section(q,a,[[0,0],[.181,h],[-.181,h]],.074,H.ink);
  hoop(k,q,h,.215,.191,.068,H.ink,a,-90,90,16);
  for(const s of sides)k.box(at(q,a,s*.29),.146,.118,0,h,H.pale,a);
  const edge=(t,j)=>{
    const u=j/5-.5,w=.319-.14*Math.sin(t*Math.PI)+.406*t**6;
    const [x,z]=at(q,a,w*u,.111*Math.sin(t*1.55)+.25*t**4+.044*Math.sin(j*.628));
    return [x,k.y+h*(1.06-1.067*t*t),z];
  };
  for(let i=0;i<9;i++)for(let j=0;j<5;j++){
    const t=i/9,v=(i+1)/9;
    k.batch.face([edge(t,j),edge(v,j),edge(v,j+1),edge(t,j+1)],H.sand,j===2?1.157:.947);
  }
  for(const s of sides)trail(k,at(q,a,s*.12,.293),a+Math.PI/2-s*.411,4.135,1.145);
}

// Balcony for a single seven-metre glass. Its pipe empties at the foot
// of the marble below. Both returns of the low rail follow the curve.
function measure(k,p,a,fill,y=2.1,shelf=false) {
  // Scalloped returns tuck beneath the overhang of the gallery.
  const foot=at(p,a,0,shelf?-1.28:0);
  const w=shelf?5.38:5.85;
  k.box(foot,w,w,0,.53*y,H.stone,a);
  k.box(foot,w+.39,w+.39,0,.14*y,H.pale,a);
  solid(k,foot,w+.39,w+.39,a);
  const ring=(o,r)=>Array.from({length:24},(_,i)=>at(o,a+rad(15*i),r));
  k.slab(ring(foot,w/2),y*.46,y*.24,H.stone,ring(p,3.21));
  // These ribs carry the circular lip on the square foundation.
  for(const s of sides){
    const q=at(p,a,s*1.12,2.55);
    rod(k,at(foot,a,s*1.12,w*.44),q,y*.28,y*.73,.39,H.pale,.61);
  }
  for(const [low,h,r,R,col] of [[.66,.1,3.19,3.31,H.pale],[.76,.07,3.34,3.28,H.brass],
    [.83,.17,3.37,3.45,H.marble]])k.drum(p,r,y*low,y*h,col,24,R,a);
  k.drum(p,2.43,y,.18,H.bronze,24,2.29,a);
  hourglass(k,p,a,y+.18,2.13,fill);
  balcony(k,p,a,y);
  spill(k,at(p,a,0,3.24),a,y);
  solid(k,at(p,a,0,3.13),1.01,1.19,a);
}

// Thin brass divisions break up each successive rim. The face of
// the stone remains readable between them, especially under the sand.
function graduations(k,p,r,a=0) {
  for(let i=0;i<60;i++) {
    const t=a+rad(i*6),major=i%5===0;
    const pt=(x,z)=>{
      const [X,Z]=at(p,t,x,-r+z);
      return [X,k.y+.048,Z];
    };
    const w=major?.099:.053,l=(major?.09:.043)*r;
    k.batch.face([pt(-w,0),pt(-w,l),pt(w,l),pt(w,0)],major?H.bronze:H.brass);
    if(major){
      const q=pt(0,l+.334),m=pt(0,l+.103);
      k.batch.face([pt(-.138,l+.145),q,m],H.bronze);
      k.batch.face([pt(.138,l+.145),m,q],H.brass);
    }
  }
}

function glassBays(k,pts,h,r,d) {
  arcade(k,pts,h,r,d);
  parapet(k,pts,h,d);
}

function porch(k) {
  const p=[138.625,141.45],a=0;
  measure(k,p,a,.965,1.53);
  glassBays(k,line([127,136.68],[158,136.68],4),12.71,.87,2.7);
  const q=[157.72,165.11];
  globe(k,q,2.45,1.57,a);
  k.ring([139,152],7.56,.17,.03,.005,H.brass);
  graduations(k,[139,152],7.407);
  numeral(k,[139,152],7,4.36,-Math.PI/2);
  trail(k,[146,164],rad(190),11.58,1.72);
}

// The grille is directly beneath the first glass. The bronze tray
// spans the opening, leaving the door and its full approach intact.
function first(k) {
  const p=[26,175.9];
  for(const s of sides) {
    const q=at(p,0,5.27*s);
    pier(k,q,0,5.36,2.77,3.53);
    const arc=curve([26,146.4],29.48,180-s*14.2,180-s*54.4,3);
    glassBays(k,arc,7.81,.71,1.71);
    trail(k,at(q,0,s*.78,-2.08),s<0?rad(-136):rad(-31),10.79,2.86);
    rod(k,at(q,0,0,-1.64),at(p,0,s*2.75,-1.8),4.21,5.56,.43,H.brass);
  }
  k.box(p,12.38,4.39,5.33,.52,H.stone);
  k.box(p,12.72,4.59,5.8,.31,H.marble);
  k.drum(p,3.07,5.97,.39,H.brass,16);
  hourglass(k,p,0,6.36,2.35,.87);
  for(const s of sides) {
    const q=at(p,0,s*6.44,-1.46);
    column(k,q,9.34,1.08);
    wheel(k,at(p,0,s*6.37,-.43),10.45,2.39,0,17,H.bronze);
  }
  const spring=lintel(k,[19.56,174.44],[32.44,174.44],16.45,1.11,3.62);
  parapet(k,[[19.56,174.44],[32.44,174.44]],16.45,3.62,true);
  coffers(k,[26,174.44],0,spring,6.44-.82*1.11,3.62);
  hoop(k,[26,172.52],9.3,5.95,.25,.34,H.brass,0,-90,90,24);
  k.drum(p,3.41,5.61,.35,H.marble,24,3.7);
  k.drum(p,3.73,5.96,.19,H.bronze,24);
  for(const s of sides){
    const pts=curve(p,3.59,s*19,s*92,5);
    for(let j=1;j<pts.length;j++)rail(k,pts[j-1],pts[j],6.15,.94);
  }
  for(const s of sides)k.box(at(p,0,s*5.55,-.19),.79,1.01,5.88,3.35,H.pale);
  rose(k,[26,156],11.59,12,15);
  graduations(k,[26,156],11.257,rad(15));
  rise(k,[41.86,137.63],0);
}

function rise(k,p,a) {
  pier(k,p,0,7.69,4.21,2.9,a);
  const q=at(p,a,0,1.61);
  clock(k,q,5.23,1.94,a);
  hoop(k,p,7.56,2.54,.52,3.11,H.pale,a,-90,90,16);
  wheel(k,p,8.64,1.82,a,17);
}

// A heap in a ribbed collecting bowl. The lee side of the sand takes
// the shape of its sieve. Only the centre one is still being filled.
function sieve(k,p,r,y,drifted) {
  plinth(k,p,r,y);
  const n=20;
  const pt=(i,j)=>{
    const t=j/6,a=i*Math.PI*2/n;
    const R=.9*r*(1-t)*(1+.049*Math.sin(a*7+p[0])+.033*Math.sin(a*3+t*4));
    const [x,z]=at(p,a+(drifted?.08:0)*t,R);
    const h=1.34*(1-(1-t)**1.182);
    return [x+(drifted?.209:0)*t,k.y+y+h-.052,z-(drifted?.364:0)*t];
  };
  for(let i=0;i<n;i++)for(let j=0;j<6;j++) {
    const face=[pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j)];
    if(j===5)face.splice(2,1);
    k.batch.face(face,H.sand,.951+.034*Math.sin(i*1.641+j*.39),'smooth');
  }
  const h=y*.76;
  turn(k,p,h,[[-.027,.916*r,H.bronze],[.061,.937*r,H.brass],[.121,.928*r,H.bronze],
    [.137,.891*r]],12,Math.PI/12);
  for(let i=0;i<12;i++){
    const a=rad(30*i);
    k.box(at(p,a,.844*r),.071,.243,y*.323,y*.512,H.bronze,a);
  }
}

function chute(k) {
  const p=[26,218];
  for(const s of sides) {
    const q=at(p,0,s*7.35);
    arch(k,q,12.24,10.64,1.86,Math.PI/2,0,1.53);
    rail(k,at(q,0,0,-5.99),at(q,0,0,5.99),10.58);
    k.box(q,1.84,14.18,10.12,.51,H.stone);
    const v=at(p,0,s*6.36,4.96);
    sieve(k,v,2.13,1.77,true);
    trail(k,v,-s*.76,4.45);
  }
  for(const z of [-2,2])k.box(at(p,0,0,z),16,1,9.48,.93,H.brass);
  // An inverted hopper feeds a ring of five sieves behind the reliquary.
  const q=[26,227.65];
  for(const s of sides) {
    const x=26+s*3.75;
    k.box([x,222.4],.66,14.61,9.65,.6,H.bronze);
    pier(k,[x,227.21],0,9.78,1.41,2.51);
  }
  for(let j=0;j<5;j++){
    const r=1.32+j*.58;
    k.drum(q,r,6.13+.77*j,.73,H.bronze,12,r+.52);
    k.drum(q,r+.61,6.81+.77*j,.15,H.brass,12);
  }
  for(let i=0;i<12;i++) {
    const a=rad(i*30);
    rod(k,at(q,a,1.286),at(q,a,4.183),6.197,9.91,.117,H.brass,.153);
  }
  turn(k,q,5.51,[[.018,.195,H.brass],[.092,.494,H.bronze],[.321,.585,H.brass],
    [.624,1.35,H.bronze],[.799,1.451,H.brass],[.853,1.403]],12);
  turn(k,q,1.761,[[0,.634,H.sand],[.659,.221,H.sand],[1.547,.146,H.sand],
    [3.182,.163,H.sand],[3.855,.242]],12);
  sieve(k,q,2.08,.82,false);
  rose(k,[26,222],3.1);
  trail(k,[27.69,226.7],-1.14,5.8,1.17);
}

function second(k) {
  const p=[-98,96];
  const outer=curve([-84,96],42,-117,-63,5),inner=curve([-84,96],32,-117,-63,5);
  glassBays(k,outer,15.42,.87,2.28);
  glassBays(k,inner,15.42,.79,2.17);
  for(let j=1;j<outer.length;j++){
    k.slab([inner[j-1],outer[j-1],outer[j],inner[j]],14.86,.59,H.stone);
    k.slab([inner[j-1],outer[j-1],outer[j],inner[j]],15.44,.18,H.marble);
    // Transverse ribs tie the inner and outer curves across the aisle.
    const v=inner[j],u=outer[j];
    k.bar(u,v,1.74,14.15,.73,H.pale);
    k.bar(u,v,1.83,14.08,.14,H.brass);
    if(j===1){
      k.bar(inner[0],outer[0],1.74,14.15,.73,H.pale);
      k.bar(inner[0],outer[0],1.83,14.08,.14,H.brass);
    }
  }
  const a=-Math.PI/2;
  measure(k,[-120.68,96],a,.475,2.13);
  for(const s of sides) {
    const q=[-121.25,96+s*12.65];
    wheel(k,q,7.1,3.47,a,22,H.bronze);
    pier(k,[q[0]-.66,q[1]],0,7.34,1.98,1.97);
  }
  rose(k,p,9.4);
  graduations(k,p,9.141);
  trail(k,[-113.5,96],.24,12.39,2.1);
  globe(k,[-99.21,114.44],2.65,2.48);
}

function works(k) {
  k.drum([4,34],2.41,-1.78,1.78,H.stone,10);
  for(const [x,z,r,y,speed] of [[36,34,12,-2.71,.26],[27,18.34,7.3,-2.83,-.426],
    [-23.82,26.38,8.96,-2.13,-.29],[-32.64,17.97,4.49,-2.16,.577]]) {
    const p=[x,z];
    motion(k,p,y,0,'turn',speed,()=>gear(k,p,y,r,r>8?32:22));
    k.drum(p,.82,y-14.5,15.54,H.iron,10);
    k.drum(p,1.67,y+1.04,.38,H.brass);
    rod(k,p,[4,34],y-8.4,-1.2,1.32,H.base,2.81);
  }
  // The two cheeks of the key slot face the exposed gear train.
  for(const s of sides){
    const q=[18.24,34+s*11.7];
    pier(k,q,0,4.1,2.49,2.25);
    k.drum(q,.88,4.07,.77,H.bronze,12);
    k.drum(q,.57,4.83,1.06,H.brass,10,.04);
    k.bar(q,[25.56,34+s*6.07],.48,3.42,.42,H.bronze);
  }
  const p=[25.56,34],a=Math.PI/2;
  for(const s of sides)pier(k,[p[0],34+6.07*s],0,5.11,1.76,2.04);
  // Leave a slot between the braces so the vertical wheel can actually
  // run through. Two matched cheeks and their collar carry its axle.
  const q=[25.74,34];
  for(const s of sides) {
    const beam=at(q,a,0,s*.837);
    k.box(beam,14.26,.794,4.36,.81,H.bronze,a);
    for(const y of [4.307,5.115])k.box(beam,14.36,.929,y,.089,H.brass,a);
    const cheek=at(q,a,0,s*1.096);
    k.section(cheek,a,[[-2.64,4.417],[2.64,4.417],[.799,7.034],[-.799,7.034]],.504,H.bronze);
    hoop(k,cheek,6.32,1.224,.371,.726,H.brass,a,0,360,24);
    hoop(k,cheek,6.32,1.096,.057,.806,H.bronze,a,0,360,24);
    for(const wing of sides)for(let j=0;j<9;j++) {
      const v=at(beam,a,wing*(2.619+.371*j));
      k.box(v,.166,.867,4.586,.354,H.brass,a);
    }
  }
  for(const [r,d,n,c] of [[.881,2.972,24,H.iron],[.632,3.198,16,H.bronze],[.386,3.367,8,H.brass]]) {
    const pin=Array.from({length:n},(_,j)=>[r*Math.cos(j*2*Math.PI/n),6.32+r*Math.sin(j*2*Math.PI/n)]);
    k.section(q,a,pin,d,c);
  }
  motion(k,q,6.32,a,'spin',.26,()=>wheel(k,q,6.32,5.27,a,25));
  k.box(q,10.46,1.47,0,.47,H.stone,a);
  solid(k,q,10.46,1.49,a);
  rose(k,[6.33,34],11.25);
  graduations(k,[6.33,34],10.931);
}

function third(k) {
  const p=[-159.26,-28],a=-Math.PI/2;
  const bays=curve([-134,-28],29.54,-128,-52,5);
  glassBays(k,bays,14.31,.93,2.41);
  broken(k,bays[0],1.02,14.31);
  broken(k,bays.at(-1),-1.02,14.31);
  measure(k,p,a,.064,2.46);
  trail(k,[-154,-26],.56,12.8,2.13);
  trail(k,[-150.25,-27.96],.19,13.8,1.09);
  rise(k,[-120,-11.31],Math.PI);
  k.ring([-137,-28],8.77,.21,.031,.005,H.brass);
  graduations(k,[-137,-28],8.567);
  numeral(k,[-137,-28],9,5.66,a);
  globe(k,[-119.68,-32.14],3.28,1.77);
}

// One line of travel through the two arches, from the centre of the
// dial to the far side of Nine. The terrace uses this same local frame.
export function axis(doc) {
  const get=id=>doc.items.find(q=>q.id===id);
  const from=get('bare-works-dial'),to=get('pendulum-gate-exit');
  const a=Math.atan2(to.x-from.x,from.y-to.y);
  const [x,y]=at([to.x,to.y],a,0,-10.5);
  return {a,exit:{x,y}};
}

// One shaft carries a wheel on each face. Use equal pitch along the
// whole train. Each adjacent wheel turns through the same number of
// teeth in the opposite direction, starting half a tooth out of phase.
function shaft(k,p,a,y,n,hand) {
  const pitch=.15*n,r=pitch+.155;
  const side=s=>at(p,a,0,s*4.28);
  rod(k,side(-1),side(1),y,y,.55,H.iron);
  motion(k,p,y,a,'spin',hand*7.2/n,()=>{
    for(const s of sides)wheel(k,side(s),y,r,a,n,n===24?H.brass:H.bronze);
  },hand<0?Math.PI/n:0);
}

// The bright convex core is the original spherical weight. A band of
// chased diamonds rides on a cast bezel on each of its two shoulders.
function bob(k,p,a,Y) {
  const y=6.1,n=32;
  weight(k,p,Y,Y-y,2.16,a);
  for(const s of sides) {
    const pos=(i,r,d)=>{
      const t=i*2*Math.PI/n;
      const [x,z]=at(p,s>0?a:a+Math.PI,r*Math.sin(t),d);
      return [x,k.y+y+r*Math.cos(t),z];
    };
    const profile=[[2.13,.37,H.bronze],[2.147,.666,H.gold],[2.106,.727,H.bronze],
      [2.007,1.113,H.brass],[1.884,1.558,H.bronze],[1.759,1.553,H.gold],
      [1.717,1.604,H.brass],[1.585,1.604,H.bronze],[1.555,1.446]];
    for(let i=0;i<n;i++){
      const atR=(f,j)=>pos(i+f,profile[j][0],profile[j][1]);
      for(let j=1;j<profile.length;j++)
        k.batch.face([atR(0,j-1),atR(0,j),atR(1,j),atR(1,j-1)],profile[j-1][2],1,'band');
      const rim=[pos(i+.5,2.092,.777),pos(i+.061,1.995,1.161),
        pos(i+.5,1.895,1.518),pos(i+.939,1.995,1.161)];
      const centre=pos(i+.5,2.053,1.194);
      for(let j=0;j<4;j++)
        k.batch.face([rim[j],rim[(j+1)%4],centre],j<2?H.brass:H.bronze,1,'smooth');
    }
    const q=at(p,a,s*.37);
    rod(k,q,q,7.8,Y-.18,.13,H.brass);
    const shoulder=[[.285,9.236],[.486,9.236],[.621,8.601],[.396,8.579]];
    const foot=[shoulder[3],shoulder[2],[1.073,8.059],[.768,8.031]];
    for(const band of [shoulder,foot])k.section(p,a,band.map(([x,h])=>[x*s,h]),.305,H.bronze);
  }
  for(const h of [9.14,13.63,Y-1.1]){
    k.box(p,1.036,.4,h,.24,H.brass,a);
    for(const i of [0,.216])k.box(p,1.106,.432,h+i,.061,H.bronze,a);
  }
  hoop(k,p,Y-.436,.678,.169,.531,H.bronze,a,0,360,20);
  hoop(k,p,Y-.436,.638,.047,.584,H.brass,a,0,360,20);
}

function pendulum(k,p,a,road,exit) {
  const foot=s=>at(p,a,s*9),cy=21.6;
  k.fit?.openings.push({what:k.part.called,a:road.A,b:road.C,left:foot(-1),right:foot(1)});
  const spring=lintel(k,foot(-1),foot(1),cy,2.2,5.2);
  crown(k,p,a,spring,cy);
  for(const s of sides) {
    const q=foot(s);
    pier(k,q,0,spring+.14,4.2,5.41,a);
    reveal(k,at(q,a,-s*2.1),a+s*Math.PI/2,spring);
    for(const face of sides)for(const x of [7.7,10.3])
      column(k,at(p,a,x*s,2.91*face),spring,.68,0,a);
    k.box(q,4.42,5.42,spring,cy-spring+1.6,H.pale,a);
    k.box(q,4.88,5.95,cy+1.6,.34,H.marble,a);
    k.box(q,4.28,5.32,cy+1.94,.22,H.brass,a);
    shaft(k,q,a,16.6,24,s);
    shaft(k,q,a,22.6,16,-s);
    if(exit) {
      // In Nine the watch runs on into an open bay either side of
      // the portal. No leg lands in the third glass stair mouth.
      const end=at(p,a,s*19);
      const rise=lintel(k,q,end,14.4,1.5,3.66);
      pier(k,end,0,rise+.12,3.02,3.87,a);
      k.box(at(p,a,s*15),1.74,2.46,14.4,2.55,H.slate,a);
      k.box(at(p,a,s*15),2.3,2.95,16.95,.27,H.brass,a);
      shaft(k,at(p,a,s*15),a,16.6,16,-s);
      for(const face of sides)column(k,at(end,a,0,face*1.93),rise,.7,0,a);
    }
  }
  k.box(p,13.6,5.38,cy,2.37,H.pale,a);
  k.box(p,14,5.83,cy+2.37,.42,H.marble,a);
  for(const face of sides) {
    const v=at(p,a,0,face*2.89);
    clock(k,v,cy+.84,3.31,face>0?a:a+Math.PI,false,270,0);
  }
  // The bob clears the deck by 3.88 m even at the bottom of its arc.
  // Its outside edge stays inside the jambs at both extremes.
  const Y=cy-2.66;
  rod(k,p,p,Y,cy,.42,H.bronze);
  rod(k,at(p,a,0,-.98),at(p,a,0,.98),Y,Y,.66,H.iron);
  motion(k,p,Y,a,'swing',.98,()=>{
    bob(k,p,a,Y);
  },exit?.4:Math.PI+.4,.297);
}

function dial(k) {
  const p=[k.part.x,k.part.z],b=k.c.lay.road('p-dial-gate');
  const a=Math.atan2(b.d[0],-b.d[1]),bearing=a*180/Math.PI;
  dialWorks(k,p);
  const west=bearing-70;
  const bays=crescent(k,p,bearing,measure);
  const north=curve(p,31.59,bearing+25,55,6);
  glassBays(k,north,14.37,.96,2.32);
  const q=at(north[1],0,(north[2][0]-north[1][0])/2,(north[2][1]-north[1][1])/2);
  const tilt=Math.atan2(north[2][1]-north[1][1],north[2][0]-north[1][0]);
  rod(k,q,q,12.05,13.85,.26,H.brass);
  motion(k,q,12.05,tilt,'swing',1.2,()=>weight(k,q,12.05,7.42,1.37,tilt));
  const gate=at(p,a,0,-28.45);
  pendulum(k,gate,a,b,false);
  for(const side of sides) {
    const jamb=at(gate,a,side*9);
    const tip=side<0?bays.at(-1):north[0];
    k.bar(jamb,tip,2.81,13.3,1.06,H.stone);
    k.bar(jamb,tip,3.17,14.36,.27,H.marble);
  }
  // A second depth of machinery seen through the two open side bays.
  for(const i of [2,4]){
    const u=north[i],v=north[i+1],t=Math.atan2(v[1]-u[1],v[0]-u[0]);
    const c=at([(u[0]+v[0])/2,(u[1]+v[1])/2],t,0,-1.91);
    k.bar(u,v,1.04,5.11,.51,H.bronze);
    rod(k,c,at(c,t,0,2.38),5.36,5.36,.68,H.iron);
    motion(k,c,5.36,t,'spin',.21,()=>wheel(k,c,5.36,4.18,t,24,H.bronze));
  }
  outcrop(k,p,k.part.outline,-2.6,23);
  for(const deg of [96,140,west])hangingBay(k,polar(p,33.84,deg),rad(deg+180),9,1.23);
  const v=polar(p,31.12,69),t=rad(69),hub=at(v,t,0,1.89);
  pier(k,v,0,8.3,2.65,2.23,t);
  rod(k,v,hub,7.58,7.58,.57,H.bronze);
  motion(k,hub,7.58,t,'spin',.22,()=>wheel(k,hub,7.58,5.61,t,28));
  rose(k,polar(p,25.11,125),2.31);
  trail(k,polar(p,21,west),rad(west+90),10.05,2.18);
  trail(k,polar(p,21,west+18),rad(west+108),9.51,1.75);
  trail(k,polar(p,20,56),-2.72,7.13,1.11);
  // A low gallery returns to the mouths of the two incoming bridges.
  // Keep its rail and its projecting feet outside the combat circle.
  for(const [u,v] of [[81,108],[108,139],[-20,12],[12,45]]){
    const pts=curve(p,28.42,u,v,5);
    for(const [j,t] of pts.entries()){
      if(!j)continue;
      const q=pts[j-1],d=Math.hypot(t[0]-q[0],t[1]-q[1]);
      const m=[(q[0]+t[0])/2,(q[1]+t[1])/2];
      const yaw=Math.atan2(t[1]-q[1],t[0]-q[0]);
      k.bar(q,t,1.47,0,.83,H.stone);
      k.bar(q,t,1.68,.83,.26,H.marble);
      solid(k,m,d+.09,1.63,yaw);
      rail(k,q,t,1.09,.93);
    }
    pier(k,pts[0],0,3.06,1.76,1.91,rad(u));
    if(v===139||v===45)pier(k,pts.at(-1),0,3.06,1.76,1.91,rad(v));
  }
  for(const [u,v] of [[-25,144],[-162,-135]]) {
    for(const r of [20.45,21.25,22.57])k.ring(p,r,.122,.034,.006,H.bronze,u,v,Math.ceil((v-u)/4));
    for(let j=u+2;j<v;j+=4)k.box(polar(p,21.89,j),.45,1.24,.034,.007,H.seam,rad(j));
  }
  for(const s of sides)k.bar(at(p,a,s*4.5,-19.6),at(p,a,s*4.5,-34),.19,.029,.006,H.brass);
}

function nine(k) {
  const b=k.c.lay.road('p-dial-gate'),q=b.C,a=Math.atan2(b.d[0],-b.d[1]);
  pendulum(k,q,a,b,true);
  for(const s of sides) {
    k.bar(at(q,a,s*4.5,17),at(q,a,s*4.5,-15.5),.19,.029,.006,H.brass);
    rose(k,at(q,a,s*16,-9.44),4.7,8,a*180/Math.PI);
  }
  outcrop(k,q,k.part.outline,-2.6,23);
  for(const s of sides){
    hangingBay(k,at(q,a,s*19.2,-16.88),a+Math.PI,13.1,1.59);
    const v=at(q,a,7.67*s,-13.38);
    plinth(k,v,1.91,1.21,12,0,a);
    glass(k,v,1.21,6.06,1.56,.029,a);
  }
  for(const r of [3.75,4.14,6.83,7.24])k.ring(q,r,.138,.031,.005,H.brass,0,360,48);
  graduations(k,q,6.725,a);
  numeral(k,q,9,4.38,a,.038);
}

export const rooms={
  'seven-porch':porch,'first-glass-bay':first,'sand-chute-vault':chute,
  'second-glass-arc':second,'inner-gear-walk':works,'third-glass-bend':third,
  'bare-works-dial':dial,'pendulum-gate-exit':nine,
};

function sandLane(k,b) {
  const {L,a,pt}=roadFrame(b);
  for(const s of sides) {
    trail(k,pt(L*.21,2.29*s),a-s*.22,L*.34,1.24);
    trail(k,pt(L*.74,s*3.56),a-s*.03,L*.21,1.71);
  }
}

function track(k,b) {
  const {pt,L,y}=roadFrame(b);
  for(const s of sides)k.bar(pt(0,s*4.5),pt(L,s*4.5),.19,y+.029,.006,H.brass);
}

function gallery(k,b) {
  const {L,a,y,pt}=roadFrame(b);
  const n=6,step=L/(n+1);
  for(const s of sides) {
    const row=line(pt(step,s*(b.w+1.23)),pt(L-step,s*(b.w+1.23)),n-1);
    k.bar(row[0],row.at(-1),3.62,y-2.21,2.2,H.stone);
    for(let i=1;i<n;i++) {
      const spring=lintel(k,row[i-1],row[i],y+12.1,.82,1.87);
      if(i===1)column(k,row[0],spring-y,.82,y,a);
      column(k,row[i],spring-y,.82,y,a);
    }
    for(const i of [0,2,4])glass(k,pt(step*(i+1.5),s*(b.w+1.47)),y,6.28,1.38,.32,a);
  }
  for(const t of [step,step*3,step*6])
    k.box(pt(t),1.26,2*b.w+4.14,y+11.62,.57,H.pale,a);
}

export const roads={
  'p-seven-first':sandLane, 'p-second-third':gallery, 'p-dial-gate':track,
  'p-second-gear'(k,b) {
    const {pt,L,y,a}=roadFrame(b);
    for(const s of sides) {
      const q=pt(L*.41,s*(b.w+4.31));
      motion(k,q,y-2.46,0,'turn',s*.48,()=>gear(k,q,y-2.46,8.46,27));
      rod(k,q,pt(L*.41),y-2.88,y-1.31,.86,H.slate,1.34);
    }
  },
};

// Sunlit through the upper openings of the arcade, well behind the
// surviving route to nine. A broken, unloaded bearing near the gate.
export function beyond(k) {
  const p=[-48,-185];
  k.fit?.decks.push({P:box2(p,25,25),y:1.74});
  k.drum(p,6.63,-35,28,H.base,8,13);
  k.drum(p,13.1,-7,6.87,H.stone,8,17.3);
  k.drum(p,17.7,-.13,1.87,H.marble);
  plinth(k,p,6.92,8.68,12,1.74);
  k.drum(p,3.4,10.1,8.77,H.bronze,12,1.67);
  armillary(k,p,30.6,13.7,.79,null);
  const q=[-184,-198];
  k.fit?.decks.push({P:box2(q,17,17),y:8.37});
  k.drum(q,2.47,-18,24.4,H.base,8,11);
  k.drum(q,10.8,6.37,2,H.pale,10);
  for(const s of sides) {
    const v=at(q,.4,s*5);
    pier(k,v,8.24,10.65,2,2,.4);
    hoop(k,q,18.84,5.56,1.16,1.82,H.marble,.4,s<0?-90:24,s<0?-11:90,12);
  }
}
