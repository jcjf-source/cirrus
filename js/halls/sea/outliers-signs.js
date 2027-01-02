// Three Signs. A line of soundings becomes a set of optical bearings.
// All the instruments point to the same cage on the western horizon.
import { at, angle, box2, len, lerp, polar, rad } from '../cathedral/blocks.js';
import { WORKS } from './made/made.js';
import { S, crate, rock, wreck, bollard, pile, lamp, rail, plank, cable } from './kit.js';
import { solid, arc, ribs, buoy, spar, skid, coils, keelbed } from './outliers-rig.js';
import { tower } from './outliers-lantern.js';

const light=[-265,-171], exit=[-196,-120];
const bearing=p=>angle(light,p)-rad(90);

// Same silhouettes in the shutter and its projection on the table.
// The icon is made of convex strokes so it can be laid flat or upright.
function emblem(id,ink) {
  const pen=(m,n,w,v=w)=>{
    const a=angle(m,n)+rad(90);
    ink([at(m,a,-w),at(n,a,-v),at(n,a,v),at(m,a,w)]);
  };
  const disc=(c,r,n=12)=>ink(Array.from({length:n},(_,i)=>polar(c,r,i*360/n)));
  if(id==='fluke'){
    pen([0,-.72],[0,.55],.08);
    pen([-.46,.34],[.46,.34],.083);
    disc([0,.63],.14);
    for(const s of [-1,1]){
      pen([0,-.69],[s*.43,-.49],.102,.12);
      pen([s*.4,-.5],[s*.61,-.26],.12,.087);
      ink([[s*.69,.03],[s*.73,-.41],[s*.37,-.19]]);
    }
  } else if(id==='shell'){
    const foot=[0,-.53];
    for(let i=-3;i<=3;i++){
      const a=90+i*19;
      const q=(d,r)=>at(foot,rad(a+d),r-.041*Math.abs(i));
      ink([q(-7.1,.15),q(-7.1,1.14),q(0,1.22),q(7.1,1.14),q(7.1,.15)]);
    }
    ink([[-.36,-.6],[.36,-.6],[.13,-.36],[-.13,-.36]]);
  } else {
    disc([0,0],.33,18);
    for(let i=0;i<16;i++) {
      const a=22.5*i;
      const q=(d,r)=>at([0,0],rad(a+d),r);
      ink([q(-8,.4),q(0,i===3 ? .55 : i%2 ? .67 : .88),q(8,.4)]);
    }
  }
}

function disc(k,p,a,y,r,d,c,n=16) {
  k.section(p,a,Array.from({length:n},(_,i)=>at([0,y],rad(360*i/n),r)),d,c);
  k.record(p,2*r,d,y-r,2*r,a,c,'survey drum');
}

function signal(k,id,order) {
  const zone=k.c.lay.items.get('z-lamp-'+id), p=[zone.x,zone.y], o=[-92,-32];
  const a=angle(p,o)-rad(90);
  const q=(u,v=0)=>at(p,a,u,v);
  // The octagonal stone sits inside the plan's circular reservation.
  k.drum(p,1.18,0,.17,S.stone,12);
  if(k.finished) {
    // Raise the three sights together. The fixed socket and the mark
    // on the table stay on their shared bearing and the hand crank
    // stays inside the 2.4 m pad.
    k.fittings??=[];
    k=k.warp({o:[p[0],-.017,p[1]],scale:[1.055,1.126,1.055]});
  }
  for(const [r,h,H,c,t] of [
    [.85,.14,.14,S.brass,.78],[.76,.28,.22,S.iron,.62],[.62,.48,.76,S.shoal,.43],
    [.62,.47,.09,S.brass,.62],[.52,1.23,.14,S.brass,.52],[.42,1.35,.18,S.iron,.4],
    [.26,2.91,.17,S.brass,.26],[.29,3.08,.12,S.iron,.19],
  ]) k.drum(p,r,h,H,c,10,t);
  for(const s of [-1,1]) {
    plank(k,q(s*.23),q(s*.77),.14,1.39,1.94,.17,S.iron);
    k.box(q(s*.76),.13,.18,1.95,.49,S.brass,a);
    disc(k,q(s*.75),a+rad(90),2.3,.14,.28,S.brass,10);
  }
  disc(k,p,a,2.29,.67,.93,S.iron);
  for(const s of [-1,1]){
    disc(k,q(0,s*.5),a,2.29,.685,.19,S.brass);
    disc(k,q(0,s*.62),a,2.29,.572,.1,S.tar);
    disc(k,q(0,s*.68),a,2.29,.51,.05,S.amber,20);
    emblem(id,P=>k.section(q(0,s*.712),a,P.map(([x,y])=>[x*.51,2.29+y*.51]),.026,S.tar));
  }
  if(k.finished) WORKS.surveyLamp(k,p,a,order);
  return {a,distance:len(p,o)};
}

function projection(k,id,{a,distance},order) {
  const o=[-92,-32], p=at(o,a,0,-6);
  const end=distance-6-1.18;
  for(const side of [-1,1]) k.bar(at(p,a,side*.18,-2.11),at(p,a,side*.18,-end),.1,.022,.004,S.brass);
  k.drum(p,2.13,.017,.01,S.iron,32);
  k.drum(p,2.01,.026,.003,S.brass,32);
  k.drum(p,1.77,.028,.003,S.chalk,32);
  emblem(id,P=>k.slab(P.map(([x,y])=>at(p,a,x*1.59,-y*1.59)),.03,.003,S.tar));
  for(let i=0;i<order;i++){
    const q=at(p,a,(i-(order-1)/2)*.49,-2.49);
    k.box(q,.27,.54,.027,.006,S.iron,a);
  }
}

function table(k) {
  const o=[-92,-32];
  if(k.finished) WORKS.rose(k,o,18.6);
  else for(const [r,w,c] of [[27.26,.48,S.stone],[26.35,.13,S.sand],[22.4,.17,S.shoal],
    [19.73,.34,S.wall],[18.48,.14,S.brass],[16.92,.23,S.sand],[11.43,.14,S.shoal]]) {
    k.ring(o,r,w,.013,.004,c,0,360,128);
  }
  if(!k.finished) for(let i=0;i<128;i++){
    const d=i*360/128;
    k.box(polar(o,19.01,d),i%8 ? .083 : .22,i%4 ? .49 : .76,.014,.004,i%8?S.shoal:S.iron,rad(d));
    if(i%8)continue;
    const m=polar(o,1.25,d), n=polar(o,i%32?i%16?9.85:13.85:16.24,d);
    for(const s of [-1,1]){
      const u=polar(o,i%16?2.8:3.25,d+s*15.6);
      k.slab([m,u,n],.013,i%16 ? .005 : .007,s<0?S.sand:S.shoal);
    }
  }
  k.drum(o,1.48,.019,.003,S.iron,32);
  k.drum(o,1.24,.021,.003,S.sand,32);
  k.ring(o,.9,.17,.023,.003,S.brass,0,360,32);
  for(const [id,order] of [['fluke',2],['shell',1],['ray',3]]){
    const sight=signal(k,id,order);
    projection(k,id,sight,order);
  }
  // Courses stop on either side of the two walks and the rising stair.
  for(const [lo,hi] of [[-27,59],[96,134],[176,293]]) {
    const n=Math.ceil((hi-lo)/9);
    for(let i=0;i<n;i++){
      const t=lo+(hi-lo)*(i+.5)/n, q=polar(o,29.23,t);
      const w=2*28.83*Math.tan(rad((hi-lo)/n*.5));
      // The coping is a step and has no parapet above it.
      const h=k.finished?.217:.39;
      k.box(q,w,1.6,0,h,S.stone,rad(t));
      k.box(q,w,1.48,h-.002,.1,S.pale,rad(t));
    }
  }
  for(const t of [13,52,107,195,269,287]) bollard(k,polar(o,27.94,t),rad(t),1.09);
}

function weight(k,p,h=2.4,s=1) {
  // Knotted sounding rope with a pointed brass plummet.
  k.drum(p,.044*s,h-1.6*s,1.6*s,S.tar,6);
  for(let j=0;j<3;j++) k.drum(p,.09*s,h-(.29+j*.4)*s,.091*s,S.oak,7);
  k.drum(p,.046*s,h-2.06*s,.48*s,S.brass,8,.226*s);
  k.drum(p,.23*s,h-1.58*s,.24*s,S.iron,8,.08*s);
}

function line(k,p,q,n,h=2.45,s=1) {
  const a=angle(p,q);
  for(let i=0;i<=n;i++){
    const v=lerp(p,q,i/n);
    pile(k,v,h+.16,.17*s);
    if(!i) continue;
    const u=lerp(p,q,(i-1)/n);
    cable(k,u,v,h,h,.34*s,.061*s,S.oak);
    weight(k,lerp(u,v,.5),h-.33*s,.81*s);
  }
  k.stop(box2(lerp(p,q,.5),len(p,q),.39*s,a));
}

function tripod(k,p,s=1) {
  const a=bearing(p);
  for(const i of [0,1,2]){
    const q=at(p,a+rad(120*i),0,-1.05*s);
    plank(k,q,p,.15*s,0,2.16*s,.22*s,S.timber);
  }
  k.stop(box2(p,2*s,2.16*s,a));
  k.drum(p,.43*s,2.02*s,.24*s,S.brass,10);
  k.box(p,.24*s,.27*s,2.25*s,.34*s,S.iron,a);
  disc(k,p,a,2.64*s,.24*s,1.84*s,S.brass,12);
  disc(k,at(p,a,0,-.83*s),a,2.64*s,.36*s,.4*s,S.iron,12);
  disc(k,at(p,a,0,-1.06*s),a,2.64*s,.26*s,.08*s,S.glass,12);
  disc(k,at(p,a,0,.99*s),a,2.64*s,.17*s,.27*s,S.tar,12);
}

function dial(k,p,r) {
  const a=bearing(p);
  if(k.finished) {
    // Expose the full inlay. The lead line also has two long sights
    // and a starting position directly behind the eastern sight.
    const pad=k.part.id==='lead-line' ? 10.7 : r+.92;
    k.heavy.push([...p,pad]);
    (k.fittings??=[]).push([...p,r+.45]);
    (k.inlays??=[]).push([...p,r+.4]);
    if(k.part.surface==='wood') {
      // The chart is inlaid in timber. Use bone for the outer scale,
      // with the same north mark as its three counterparts on salt.
      k.ring(p,r*.992,.049*r,.02,.008,S.pale,0,360,88);
      k.ring(p,r*.605,.031*r,.02,.008,S.brass,0,360,72);
      for(let i=0;i<16;i++) {
        const q=at(p,a+rad(i*22.5),r*.881);
        k.box(q,.29,.072,.027,.008,i%4===0 ? S.pale : S.brass,a+rad(i*22.5));
      }
    }
  }
  for(const [R,w,c] of [[1,.041,S.iron],[.81,.025,S.brass],[.59,.014,S.shoal]]) k.ring(p,R*r,w*r,.012,.005,c,0,360,64);
  for(let i=0;i<48;i++) k.box(at(p,a+rad(7.5*i),r*.88),r*(i%4 ? .058 : .121),.1,.013,.005,S.shoal,a+rad(7.5*i));
  const far=at(p,a,0,-r*.91);
  k.bar(far,at(p,a,0,r*.71),.24,.018,.004,S.brass);
  for(const sign of [-1,1]) k.slab([far,at(p,a,sign*r*.15,-r*.32),p],.017,.004,sign<0?S.iron:S.brass);
}

// The fixed lamps are smaller than the shuttered sights at the table.
// All three share a centreline and face back along it towards the quay.
function pilot(k,p,a) {
  k.stop(box2(p,1.34,1.34,a));
  if(k.finished) k.heavy.push([...p,1.61]);
  k.drum(p,.78,0,.14,S.stone,10);
  for(const [r,y,h,top,ink] of [
    [.59,.14,.14,.58,S.brass],[.47,.28,.3,.32,S.iron],
    [.31,.58,.7,.24,S.brass],[.37,1.23,.12,.35,S.iron],
    [.28,1.35,.26,.2,S.brass],[.19,2.54,.16,.11,S.brass],
  ])k.drum(p,r,y,h,ink,12,top);
  disc(k,p,a,2.03,.57,.67,S.brass,20);
  for(const side of [-1,1]) {
    const atDepth=d=>at(p,a,0,d*side);
    disc(k,atDepth(.35),a,2.03,.49,.06,S.tar);
    disc(k,atDepth(.4),a,2.03,.407,.055,S.amber,20);
    const q=at(p,a,side*.63);
    plank(k,at(p,a,side*.18),q,.11,1.25,1.8,.15,S.iron);
    k.box(q,.13,.16,1.77,.35,S.iron,a);
    disc(k,at(p,a,side*.59),a+rad(90),2.03,.13,.32,S.brass,10);
  }
  if(k.finished)WORKS.pilotLens(k,p,a);
}

function lead(k) {
  line(k,[205,39],[184,35],3,2.92,1.3);
  line(k,[206,57],[183,62],4);
  tripod(k,[190,42],1.23);
  dial(k,[194,48],4.4);
  const o=[194,48],a=bearing(o);
  for(const v of [-5.15,5.15]) {
    const p=at(o,a,v);
    k.box(p,18,.15,.012,.014,S.timber,a+rad(90));
  }
  for(const t of [-7.5,0,7.5]) pilot(k,at(o,a,-5.15,t),a);
  coils(k,[203,54.5],1.13);
  wreck(k,[211,38],rad(124),1.06);
  crate(k,[207,39],-.11,1.16);
  bollard(k,[176,48]);
  rock(k,[179,54],.05,3.7,2.6,1.41);
}

function first(k) {
  dial(k,[102,112],8.22);
  ribs(k,[80,93],-.09,5,1.02,4);
  ribs(k,[114,92],.1,4,.83,2);
  tripod(k,[88,98],1.25);
  tripod(k,[122,104],1.42);
  line(k,[115,132],[124,130],2,2.08,.92);
  rail(k,[78,132],[94,132]);
  rock(k,[79,122],-.1,6.4,3.6,1.22);
  lamp(k,[83,131],3.6);
  crate(k,[119,127],.32,1.27);
}

function screen(k,p,q,h) {
  const a=angle(p,q),mid=lerp(p,q,.5);
  pile(k,p,h+.12,.21); pile(k,q,h+.12,.21);
  k.bar(p,q,.16,h-.22,.19,S.timber);
  k.stop(box2(mid,len(p,q),.43,a));
  for(let i=0;i<9;i++){
    const u=lerp(p,q,(i+.5)/9);
    k.box(at(u,a,0,.13*Math.sin(i*.83)),len(p,q)/9+.026,.16,.06,h-.14,i%4?S.sand:S.pale,a);
  }
  cable(k,p,q,h-.93,h-.93,.64,.086,S.oak);
}

function field(k) {
  for(const s of [-1,1]){
    screen(k,[64+s*3.3,-64],[64+s*16,-63],4.34);
    screen(k,[64+s*16,-63],[64+s*23,-59],3.7);
    if(s<0) line(k,[47,-34],[38,-49],3,2.42,.94);
    else line(k,[81,-50],[94,-57],3,2.42,.94);
  }
  for(const [x,z,s] of [[33,-54,.74],[58,-50,1.14],[73,-34,.83],[92,-56,1.03]]){
    const p=[x,z];
    k.drum(p,.19,0,1.36*s,S.brass,8,.15);
    k.drum(p,.29,1.34*s,.12,S.iron,8);
    k.stop(box2(p,.44,.44));
    k.ring(p,1.14*s,.116,.015,.026,S.sand,0,360,16);
  }
  tripod(k,[44,-55],1.29);
  crate(k,[77,-60],-.3,1.22);
  crate(k,[79,-59],.09);
  coils(k,[46,-37],1.35);
  tripod(k,[51,-39],1.17);
  line(k,[49,-56],[58,-56],2,2.29,1.08);
  line(k,[70,-56],[77,-56],2,2.29,1.08);
  rock(k,[56,-31],.13,3.4,3.2,1.62);
  wreck(k,[99,-47],rad(-147),1.21);
}

function chartDeck(k) {
  // The wind screens still hide this spur from the main route.
  // Plumb lines frame the chest with open sea behind the survey gear.
  line(k,[57,-121],[71,-121],4,3.04,1.22);
  dial(k,[64,-110],3.44);
  const bench=[59,-113];
  solid(k,bench,2.32,5.79,1.16,S.oak,.08);
  k.box(bench,1.94,3.86,1.15,.048,S.chalk,.15);
  k.ring(bench,.73,.05,1.2,.011,S.brass,0,360,24);
  k.box(bench,.07,2.82,1.21,.014,S.shoal,.15);
  coils(k,[60,-108],.82);
  tripod(k,[69,-114],1.06);
  crate(k,[69,-110],.11,1.12);
  lamp(k,[57,-107],3.33);
}

function last(k) {
  if(k.finished){
    const {x,z,enter}=k.part;
    k.heavy.push([x+enter[0],z+enter[1],2.7]);
  }
  dial(k,[-42,108],5.87);
  const p=[-57,97], a=bearing(p);
  const l=at(p,a,-6),r=at(p,a,6);
  for(const q of [l,r]){
    solid(k,q,2.3,2.38,.56,S.stone,a);
    k.drum(q,.45,.47,5.3,S.timber,10,.36);
    k.drum(q,.54,5.44,.34,S.brass,10);
  }
  k.bar(l,r,.38,5.32,.41,S.timber);
  cable(k,l,r,4.91,4.91,.23,.056,S.brass);
  weight(k,p,4.68,1.19);
  k.box(p,8.7,2.34,0,.84,S.stone,a);
  k.stop(box2(p,8.7,2.34,a));
  k.box(p,9.23,2.47,.82,.18,S.oak,a);
  k.bar(at(p,a,0,-1.23),at(p,a,0,1.23),.19,.99,.049,S.brass);
  tripod(k,[-49,91],1.17);
  line(k,[-68,126],[-47,128],4);
  ribs(k,[-26,88],.09,7,1.16,25);
  rock(k,[-69,113],.32,6,5.4,1.31);
  lamp(k,[-67,94],3.78);
}

function slit(k) {
  const a=bearing(exit), p=at(exit,a,0,-10.5);
  for(const s of [-1,1]){
    const q=at(p,a,3.84*s);
    solid(k,q,1.92,2.55,.73,S.stone,a);
    k.box(q,1.49,1.59,.71,4.65,S.timber,a);
    k.box(at(q,a,-.63*s,.8),.19,.23,.77,4.65,S.brass,a);
    for(const y of [1.29,4.82]) k.box(q,1.71,1.92,y,.23,S.iron,a);
    k.drum(q,.94,5.31,.29,S.brass,12);
    k.drum(q,.68,5.58,.53,S.shoal,12,.39);
  }
  // A broken brass scale surrounds the sightline. The upper slit is
  // open all the way to the distant cage, including from the exit ring.
  for(const [u,v] of [[-48,56],[124,228]]){
    arc(k,p,a,3.4,4.68,.39,.48,S.brass,u,v,18);
    arc(k,p,a,3.4,4.37,.17,.52,S.iron,u,v,18);
  }
  k.bar(at(exit,a,0,-11.32),at(exit,a,0,12.17),.16,.017,.012,S.brass);
  for(let i=-7;i<=7;i++) {
    const q=at(exit,a,0,1.79*i);
    k.box(q,i%3?1.06:2.53,.11,.014,.013,i%3?S.timber:S.brass,a);
  }
  coils(k,[-193,-111],1.18);
  tripod(k,[-186,-124],1.42);
  crate(k,[-176,-129],-.08);
  line(k,[-205,-102],[-188,-102],3,2.13,.86);
  rail(k,[-203,-132],[-178,-130]);
  bollard(k,[-209,-111],.52,1.46);
}

export const bearings={
  'lead-line':lead,'first-bearing':first,'sounding-field':field,'chart-shack':chartDeck,
  'last-bearing':last,'sighting-table':table,'observation-slit':slit,
};

export function horizon(k) {
  tower(k,light,bearing(exit),false);
  for(const [x,z,d,s] of [[-248,-179,-77,.8],[-278,-159,57,1.15],[-137,-6,124,1.18],
    [-91,-114,-117,1.37],[-37,-4,18,1.51],[-94,56,-74,.98],[6,56,122,1.41],
    [146,25,54,1.16],[15,-11,-32,1.07]]) {
    const a=rad(d);
    skid(k,[x,z],a,s,x<-51);
    ribs(k,[x,z],a,6,s,9);
  }
  for(const [x,z,d,s] of [[-142,-41,89,1.98],[-51,-63,168,1.57],[138,-26,-123,1.5],[-117,134,121,1.67]]) {
    const p=[x,z];
    keelbed(k,p,rad(d),s);
    wreck(k,p,rad(d),s);
    spar(k,p,rad(d),s*11,19);
  }
  for(const p of [[-116,-65],[-127,-18],[-54,-11],[-99,31],[37,61],[140,58]]) {
    if(k.finished && p[0]===-54) WORKS.soundingBoat(k);
    else buoy(k,p);
  }
}
