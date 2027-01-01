// The smaller houses around the Gardeners and the Sundial. The beds
// sit outboard of the balustrades, on their own masonry in the pool.
import { at, hoop, rod } from '../../hours/kit.js';
import { C, S, layer, lily, root } from '../flora.js';
import { banana, fern, sprays } from './plants.js';
import { loop, path, upright, stud, finial } from './metalwork.js';
import { cabinet } from './specimens.js';

const { PI, sin, cos }=Math;
const half=PI/2;

function sill(k,p,a,w,d,y) {
  k.box(p,w,d,-k.y-.7,y+k.y+.13,C.slate,a);
  k.box(p,w+.48,d+.46,y-.59,.34,C.stone,a);
  k.box(p,w+.56,d+.57,y-.27,.14,C.bronze,a);
  k.box(p,w+.39,d+.42,y-.14,.14,C.lime,a);
  for(const s of S)k.box(at(p,a,s*(w*.5-.49),d*.5),1.15,.81,-k.y-.7,k.y+y+.12,C.base,a);
}

// A run of bowed lean-to glass. The long brass drip is carried by
// cast brackets at the returns. Positive local z is the open side.
function awning(k,p,a,w,d,h,rise,n,c) {
  const U=upright(k,p,a),r=w*.5,front=at(p,a,0,d);
  const point=(x,t)=>U(x,h+rise*(1-t*t),t*d);
  const arc=x=>path(6,t=>point(x,t));
  const rib=k.coat(C.iron),trim=k.coat(C.brass);
  for(let j=0;j<=n;j++) {
    const x=w*j/n-r;
    if(j<n)k.sheet([arc(x),arc(x+w/n)],k.paint('glass',c,j%2?.76:1),{along:true});
    k.tube(arc(x),j%2?.061:.113,j%2?rib:trim,{n:5});
  }
  for(const t of [0,.5,.833,1]) {
    const q=at(p,a,0,d*t),high=h+rise*(1-t*t);
    k.box(q,w+.42,t===1?.42:.13,high-.12,t===1?.28:.16,t===1?C.bronze:C.iron,a);
  }
  k.box(front,w+.29,.49,h-.08,.075,C.brass,a);
  for(const s of S) {
    const x=s*r;
    k.tube(path(9,t=>U(x,h-2.13*(1-t)**2,d*t)),.149,rib,{n:6});
    k.tube(path(10,t=>U(x,h-2.13*(1-t)**2+.24,d*t)),.064,trim,{n:5});
    finial(k,at(front,a,x),h+.1,1.48,a);
  }
}

function fernBed(k,p,a,w,c,height=1) {
  sill(k,p,a,w,3.7,.48);
  k.box(p,w-.19,3.37,.48,.11,C.deep,a);
  for(const s of S) {
    const q=at(p,a,s*.3*w);
    banana(k,q,(s<0?4.76:3.14)*height,a+s*.8,.59);
    fern(k,at(q,a,0,.62),2.31,a+s*1.6,.59,C.sage);
  }
  fern(k,p,2.86,a,.59,C.leaf);
  sprays(k,at(p,a,w*.22,1.69),.62,2.73,a,c);
}

// Sheltered cuttings under a high rear light. The two exposed bays
// look into the open court. The tall centre is a cool fan of lilac glass.
function returnHouse(k,p,a,w,h,c) {
  const cool=c===C.lilac,d=cool?7.21:6.34,back=at(p,a,0,-d*.5),front=at(p,a,0,d*.5);
  const U=upright(k,back,a),step=w/3,r=step*.5;
  sill(k,p,a,w+.53,d+.61,.68);
  k.box(p,w,d,.681,.17,C.deep,a);
  const glass=k.paint('sash',cool?0x96b9df:0xb1ae79);
  const top=h+3.2;
  k.sheet([.68,top].map(y=>[-w/2,w/2].map(x=>U(x,y))),glass,
    {flip:true,uv:(i,j)=>[j*w*.17,i*top*.18]});
  for(let j=0;j<=3;j++){
    const x=step*(j-1.5);
    const u=at(back,a,x),v=at(front,a,x);
    k.box(u,.63,.61,.68,top-.65,C.lime,a);
    k.box(v,.36,.47,.68,h-.62,C.iron,a);
    for(const y of [.68,h-r-.37,h-r]){
      k.box(v,.61,.63,y,.22,C.brass,a);
      k.box(u,.92,.82,y,.22,C.bronze,a);
    }
    if(j===3)break;
    const q=at(front,a,x+r),b=at(p,a,x+r);
    hoop(k,q,h-r,r+.15,.29,.41,C.bronze,a,-90,90,15);
    for(const s of S)hoop(k,at(q,a,s*r*.5),h-r,r*.5,.117,.19,C.brass,a,-90,90,9);
    k.box(q,step,.34,h-r-.13,.24,C.copper,a);
    banana(k,at(b,a,.16,-.61),h*(j===1?1.04:.79),a+j*2.07,.85);
    fern(k,at(b,a,-r*.31,1.3),4.03+.42*j,a+j,.85,C.sage);
    for(const s of S){
      const v=at(q,a,s*r*.46,-.68),to=at(v,a,.47*s,.11);
      const y=2.87+s*.66+j*.28;
      rod(k,v,to,.84,y,.131,C.leaf);
      lily(k,to,y,.94,j===1?C.cream:c,7,j+s);
    }
    sprays(k,at(q,a,r*.61),h-.62,j===1?2.76:4.74,a,c);
  }
  awning(k,back,a,w,d,h,3.2,12,c);
  if(cool) {
    const v=at(back,a,0,.03),r=w*.366;
    hoop(k,v,top,r,.42,.53,C.bronze,a,-90,90,17);
    hoop(k,v,top,r*.51,.22,.36,C.brass,a,-90,90,13);
    const tip=(t,d=r)=>U(d*sin(t),top+d*cos(t));
    k.sheet(path(16,t=>[tip((t-.5)*PI,.15),tip((t-.5)*PI)]),k.paint('glass',c));
    for(let j=-3;j<=3;j++)k.tube([U(0,top),tip(j*PI/8)],.091,k.coat(C.brass),{n:5});
    finial(k,v,top+r,1.75,a);
  }
}

// A transverse axle and a cast fork connect the armillary to its foot.
// The wings open out from the surveyed stone only above head height.
function fork(k,p,a,r,y,c) {
  const U=upright(k,p,a,y,r),bronze=k.coat(C.copper);
  for(const s of S) {
    const toe=at(p,a,s*.38*r),q=at(p,a,s*1.044*r);
    k.drum(toe,.17*r,y,.086*r,C.copper,12,.14*r);
    k.drum(toe,.156*r,y+.079*r,.032*r,C.brass,12);
    const arm=t=>.38+.67*(1-(1-t)**1.74);
    const bow=t=>.064+.866*(t+.071*sin(PI*t));
    k.tube(path(9,t=>U(s*arm(t),bow(t))),t=>r*(.095-.055*sin(PI*t)),bronze,{n:8});
    k.tube(path(10,t=>U(s*(arm(t)-.077),bow(t)+.048)),r*.02,k.coat(C.brass),{n:6});
    k.tube([U(.84*s,.927),U(1.16*s,.927)],.055*r,k.coat(C.brass),{n:8});
    stud(k,k.v(q,y+.927*r),.134*r,bronze,10);
    stud(k,U(1.154*s,.927),.072*r,k.paint('glow',c,.53),9);
  }
  k.lathe(p,y,[[r*.275,0],[r*.28,r*.063],[r*.171,r*.134],[r*.103,r*.16],[0,r*.16]],
    k.coat(C.bronze),{n:16});
}

export function amberArc(k,p) {
  layer(k,'canopy',()=>{
    awning(k,at(p,0,0,19),PI,48.97,5.26,14.22,2.49,18,C.amber);
  });
  layer(k,'surrounds',()=>{
    returnHouse(k,at(p,0,36.15,9.6),half,23.6,10.77,C.honey);
    for(const s of S)fernBed(k,at(p,0,s*16.77,29.23),PI,13.74,C.honey,1.72);
    fernBed(k,at(p,0,-24.53,-29.35),0,9.04,C.cream);
  });
}

export function lilacArc(k,p) {
  layer(k,'surrounds',()=>{
    returnHouse(k,at(p,0,-35.63,1.94),-half,17.26,11.19,C.lilac);
    fernBed(k,at(p,0,33.2,-2.33),half,13.1,C.lilac);
  });
}

export function cradles(k,p) {
  for(const s of S)fork(k,at(p,0,s*13,-9),half,4.23,1.21,s<0?C.honey:C.lilac);
  layer(k,'canopy',()=>{
    awning(k,at(p,0,0,-18),0,39,10.17,11.33,2.22,16,C.ice);
    for(const s of S) {
      const q=at(p,0,9.75*s,-18);
      rod(k,q,at(q,0,0,9.94),7.96,11.33,.25,C.bronze);
      sprays(k,at(q,0,s*7.05,10.23),11.39,3.29,0,s<0?C.honey:C.lilac);
    }
  });
  layer(k,'surrounds',()=>{
    for(const s of S)fernBed(k,at(p,0,s*10.17,-28.56),0,16.3,s<0?C.honey:C.lilac,1.63);
  });
}

// The spare counterweights, in graduated sizes, hang in pairs under
// the shelf. Above them stand the unused rings for the sighting drum.
function toolRack(k,p,a,c) {
  const w=24,d=5.87,h=10.91;
  const back=at(p,a,0,-d*.5),front=at(p,a,0,d*.5);
  sill(k,p,a,w+.6,d+.68,.54);
  k.box(back,w,.56,.54,h+1.75,C.slate,a);
  for(const y of [.58,5.55,10.52]) {
    k.box(p,w,d,y,.24,C.iron,a);
    k.box(front,w,.36,y+.13,.14,C.brass,a);
    k.box(at(front,a,0,-.43),w-.1,.21,y-.08,.091,k.paint('glow',C.amber,.67),a);
  }
  for(let j=0;j<=4;j++) {
    const x=6*j-12,u=at(front,a,x);
    k.box(at(back,a,x),.71,.91,.53,h+1.75,C.base,a);
    k.box(u,.47,.49,.51,h-.29,C.iron,a);
    for(const y of [.58,5.55,10.51])k.box(u,.76,.72,y,.28,C.bronze,a);
    if(j===4)break;
    const q=at(p,a,x+3),v=at(back,a,x+3,.311);
    k.box(v,5.36,.17,.92,h-.04,k.paint('glazing',c),a);
    hoop(k,q,8.04,2.24,.26,.42,C.bronze,a,0,360,21);
    hoop(k,q,8.04,1.66,.136,.34,C.brass,a,0,360,18);
    for(const s of S)rod(k,at(q,a,1.59),at(q,a,-1.59),8.04+s*1.59,8.04-s*1.59,.18,C.copper);
    stud(k,k.v(q,8.04),.38,k.coat(C.brass));
    for(let i=-1;i<=1;i++){
      const t=at(q,a,i*1.49),y=1.26+.57*cos(j+i*2.06);
      k.drum(t,.093,y,5.57-y,C.brass,6);
      k.lathe(t,y,[[0,0],[.55,.095],[.6,.26],[.51,.35],[.51,1.43],[.59,1.52],
        [.54,1.68],[.23,1.87],[.12,2.16]],k.coat(C.copper),{n:9});
      k.drum(t,.567,y+.44,.18,C.brass,9);
    }
  }
  awning(k,back,a,w,d,h,2.08,12,c);
}

export function windlassHouse(k,p) {
  for(const s of S) {
    const q=at(p,0,0,s*8),a=s<0?0:PI,c=s<0?C.honey:C.lilac;
    const bar=at(q,a,0,-2.34);
    for(const i of S) {
      const u=at(bar,a,6.63*i),v=at(q,a,i*5);
      k.drum(u,.56,1.81,.42,C.copper,12,.36);
      k.drum(u,.29,2.17,5.85,C.iron,12);
      for(const y of [2.26,5.91,7.64])k.drum(u,.395,y,.213,C.brass,12);
      k.bar(at(bar,a,i*5),v,.357,7.09,.441,C.bronze);
      k.drum(v,.25,6.17,1.64,C.bronze,10);
      k.drum(v,.54,7.22,.3,C.brass,12,.41);
      finial(k,v,7.79,.93,a);
      rod(k,u,at(bar,a,3.64*i),5.67,7.34,.228,C.bronze);
    }
    k.box(bar,13.72,.56,7.16,.48,C.copper,a);
    k.box(bar,13.81,.66,7.45,.136,C.brass,a);
    hoop(k,bar,7.49,4.61,.24,.39,C.bronze,a,-90,90,19);
    hoop(k,bar,7.49,3.87,.14,.39,C.brass,a,-90,90,19);
    for(let j=-5;j<=5;j++){
      const t=j*PI/12;
      rod(k,at(bar,a,sin(t)*3.83),at(bar,a,sin(t)*4.6),7.49+cos(t)*3.83,
        7.49+cos(t)*4.6,.137,C.brass);
    }
    layer(k,'surrounds',()=>toolRack(k,at(p,0,0,20.56*s),a,c));
  }
  layer(k,'surrounds',()=>fernBed(k,at(p,0,-19.23,.5),-half,14.25,C.lilac));
}

// A glimpse of the three specimens on the far side of the departure.
// Their order runs from seed to bloom when looking through the arch.
export function signsBeyond(k,p) {
  for(const s of S)fork(k,at(p,0,3,s*12),0,3.51,2.24,s<0?C.honey:C.lilac);
  layer(k,'surrounds',()=>{
    const a=-.547,q=at(p,0,-22.67,-44.68);
    fernBed(k,at(p,0,-28.1,7.3),-half,11.12,C.lilac,1.32);
    sill(k,q,a,29,9.63,1.27);
    for(const j of [-1,0,1]) {
      const c=[C.sage,C.honey,C.lilac][j+1];
      const t=at(q,a,j*9.68),h=j?11.12:15.36;
      const U=upright(k,t,a),r=3.58;
      cabinet(k,t,a,7.08,1.28,h,c);
      for(let i=0;i<4;i++){
        const b=a+i*half,u=at(t,b,0,r);
        k.box(at(t,b,r,r),.362,.38,1.28,h,C.bronze,b);
        k.sheet([1.28,1.28+h].map(y=>[-r,r].map(x=>k.v(at(u,b,x),y))),k.paint('glass',c));
      }
      k.box(t,7.87,7.87,1.24+h,.41,C.copper,a);
      k.box(t,7.96,7.96,1.64+h,.15,C.brass,a);
      const cap=(v,b)=>U(r*cos(v)*sin(b),h+1.78+2.63*sin(v),r*cos(v)*cos(b));
      k.sheet(path(6,t=>path(16,j=>cap(1.44*t,2*PI*j))),k.paint('glass',c));
      for(let i=0;i<8;i++)k.tube(path(6,t=>cap(1.44*t,i*PI/4)),.097,k.coat(C.copper),{n:5});
      finial(k,t,h+4.35,2.36,a);
      for(const s of S)fern(k,at(t,a,s*3.18,3.61),3.34,a+s,1.27,C.leaf);
    }
  });
}

// A wheel of curled leaves fills the suspended violet hoops on the
// Sundial's cold walk. The same outline is cut into each stone gable.
function rose(k,p,a,y,r) {
  const U=upright(k,p,a,y,r),bone=k.coat(C.lime),rim=k.coat(C.bronze);
  const petal=(t,u)=>{
    const x=.57+.37*cos(u),h=.174*sin(u)*(1-.23*cos(u));
    return U(x*sin(t)+h*cos(t),x*cos(t)-h*sin(t));
  };
  hoop(k,p,y,r,.068*r,.26*r,C.bronze,a,0,360,24);
  hoop(k,p,y,r*.31,.073*r,.28*r,C.brass,a,0,360,18);
  for(let j=0;j<8;j++) {
    const shape=loop(12,u=>petal(PI*j/4,u));
    k.polygon(shape,k.paint('glass',j%2?C.ice:C.lilac));
    k.tube(shape,.039*r,j%2?rim:bone,{n:5,closed:true});
  }
  stud(k,U(0,0),r*.211,k.paint('glow',C.lilac,.55),10);
}

// Three lancets to a bay, with the mullions bundled into the buttresses.
// Pale stone catches the light on this side of the dial.
function lancets(k,p,a,w,y,h) {
  const U=upright(k,p,a),step=w/3;
  k.box(p,w,.68,y,h,0x949092,a);
  const pane=k.paint('sash',0x666d9c,.64);
  for(const j of [-1,0,1]) {
    const x=j*step,r=step*.44;
    const crown=y+h*(j?.83:.97),spring=crown-1.93*r;
    const tip=(s,t,d=.47)=>U(x+s*r*(1-t*t),spring+1.93*r*t,d);
    const profile=[U(x-r,y+.53,.41),...path(6,t=>tip(-1,t,.41)),
      ...path(6,t=>tip(1,1-t,.41)).slice(1),U(x+r,y+.53,.41)];
    k.polygon(profile,pane);
    for(const s of S){
      const line=[U(x+s*r,y+.41,.53),...path(6,t=>tip(s,t,.53))];
      k.tube(line,.143,k.coat(C.lime),{n:5});
      k.tube([U(x,y+.46,.47),U(x,spring-r*.69,.47),tip(s,.08)],.047,k.coat(C.bronze),{n:5});
    }
  }
  for(const b of [y,y+h-.34])k.box(p,w+.53,1.48,b,.39,C.lime,a);
  const q=at(p,a,w*.5,.32);
  k.box(q,.73,1.47,y,h,C.base,a);
  k.box(at(q,a,0,.71),.49,.51,y+.47,h-.61,C.lime,a);
  k.box(q,1.13,1.81,y+h-.62,.35,C.chalk,a);
  k.box(q,1.04,1.86,y+h-.33,.13,C.bronze,a);
  k.drum(q,.49,y+h,2.44,C.lime,6,.059,a);
}

function gable(k,p,a) {
  const u=at(p,a,0,2.28),v=at(p,a,0,-2.28);
  k.box(p,7.67,4.68,.13,8.87,C.base,a);
  lancets(k,u,a,7.56,.82,8.36);
  k.section(p,a,[[-3.84,9.08],[0,13.36],[3.84,9.08]],4.59,C.stone);
  const edge=(q,t)=>k.v(at(q,a,t*4.13),13.42-4.53*Math.abs(t));
  for(const s of S){
    lancets(k,at(p,a,s*3.74),a-s*half,4.39,.82,8.29);
    k.sheet([u,v].map(q=>[edge(q,0),edge(q,s)]),k.paint('sash',0x747392));
    for(let j=0;j<=4;j++) {
      const q=at(u,a,0,-1.14*j);
      k.tube([edge(q,0),edge(q,s)],j?.092:.28,k.coat(j?C.iron:C.lime),{n:5});
    }
  }
  rose(k,at(u,a,0,.31),a,10.59,1.29);
  finial(k,u,13.32,1.76,a);
}

// The ribs of the roof are left standing where the leaded glass has
// fallen away. The uneven edge of the surviving lights reads against sky.
function brokenDome(k,p,a) {
  const r=7.72,h=18.79,n=24;
  const reach=[3,1,2,4,5,4,4,2,3,4,4,4,3,2,1,2,4,3,4,5,5,3,3,2];
  const point=(i,j)=>{
    const t=.205*j;
    return k.v(at(p,a+i*2*PI/n,0,r*cos(t)),h+7.63*sin(t));
  };
  for(let i=0;i<n;i++){
    const hi=reach[i];
    k.sheet(Array.from({length:hi+1},(_,j)=>[point(i,j),point(i+1,j)]),
      k.paint('sash',0x7283a1,.81),{uv:(u,v)=>[v*.52,u*.29]});
    const end=Math.max(hi,reach[(i+n-1)%n],i%3===0?7:3);
    k.tube(path(end,t=>point(i,end*t)),i%3?.079:.184,k.coat(i%3?C.iron:C.bronze),{n:6});
    if(i%2)k.polygon([point(i,hi),point(i+1,hi),point(i,hi+.72)],k.paint('glass',C.ice));
    for(let j=2;j<=hi;j+=2)
      k.tube([point(i,j),point(i+1,j)],.082,k.coat(C.iron),{n:5});
  }
}

export function coldChapel(k,p) {
  for(const s of S){
    const q=at(p,0,s*18,-4);
    rose(k,q,half,16.88,2.32);
    for(const i of S){
      const t=i*s*.91,v=at(q,half,10*sin(t));
      sprays(k,v,8.42+10*cos(t),i===s?4.55:3.1,half,i===s?C.lilac:C.pearl);
    }
  }
  layer(k,'surrounds',()=>{
    const q=at(p,0,38.32,-43.41),a=.848;
    sill(k,q,a,21.24,21.24,.42);
    k.drum(q,8.33,.42,10.67,C.base,8,8.08,a+PI/8);
    k.drum(q,8.66,10.48,.57,C.lime,8,8.41,a+PI/8);
    k.drum(q,7.99,10.95,7.72,C.slate,8,7.99,a+PI/8);
    k.drum(q,8.72,18.21,.46,C.lime,8,8.72,a+PI/8);
    k.drum(q,8.35,18.67,.17,C.bronze,8,8.35,a+PI/8);
    for(let j=0;j<8;j++){
      const b=a+j*PI/4;
      lancets(k,at(q,b,0,7.34),b,6.09,11.02,7.27);
      if(j%2)lancets(k,at(q,b,0,7.78),b,6.46,.44,10.14);
      else gable(k,at(q,b,0,8.01),b);
    }
    brokenDome(k,q,a);
    for(const s of S) {
      const u=at(q,a,s*7.05,8.7);
      fern(k,u,4.74,a+s,.41,C.sage);
      root(k,u,a,[[0,7.14,-3.11,.27],[s*.78,3.24,-3.17,.39],
        [.47,1.36,-1.38,.54],[s*.35,.57,.62,.62],[s*.13,.25,2.1,.48],
        [-s*.63,-1.97,2.51,.34],[s*.69,-k.y-.42,2.76,.17]],C.white);
    }
    fernBed(k,at(p,0,32.41,13.07),half,12.63,C.lilac);
    fernBed(k,at(p,0,-32.51,-14.35),-half,10.82,C.pearl);
  });
}
