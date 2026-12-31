// Three Signs. Each approach offers a larger view of one of the three
// cores. On the dial they can be read from a single point, in order.
import {
  H, at, polar, rad, angle, len, lerp, box2, rod, solid, hoop, arch, column,
  armillary, motion, orb, weight, glass, numeral, wheel, gear, clock,
} from './kit.js';
import { luminous, arcade, pier, compass, mount, crown, station, stanchion, threshold, terminal, gateway, opening } from './zenith-instruments.js';

import { openDial } from './zenith-works.js';
import { axes, both, arc, course, archTop, pinnacle } from './east-frame.js';
import { rail, rose, seal } from './west-arcades.js';
import { pendant, needle } from './metalwork.js';

const east=Math.PI/2,south=Math.PI;
const hub=[74,34];

function sun(k,p,y,r,a=0) {
  luminous(k,()=>orb(k,p,y,.62*r,a,H.light));
  hoop(k,p,y,.76*r,.14*r,.27*r,H.gold,a,0,360,24);
  for(let i=0;i<12;i++){
    const t=rad(30*i);
    const v=(u,b)=>[r*(u*Math.sin(t)+b*Math.cos(t)),y+r*(u*Math.cos(t)-b*Math.sin(t))];
    k.section(p,a,[v(.7,-.1),v(.7,.1),v(i%2?.99:1.21,0)],.13*r,H.gold);
  }
}

function moon(k,p,y,r,a=0) {
  // Meet the two horns exactly. The cutout stays open from either
  // side of a hanging crescent and reads as silver against the sky.
  const point=(i,inner)=>{
    const angle=rad(63+234*i/24),t=i*Math.PI/24;
    return inner?[r*Math.sin(rad(63))*Math.cos(t),y+r*(Math.cos(rad(63))-.84*Math.sin(t))]
      :[r*Math.sin(angle),y+r*Math.cos(angle)];
  };
  for(let j=0;j<24;j++) {
    const v=[point(j,false),point(j+1,false)];
    if(j<23)v.push(point(j+1,true));
    if(j>0)v.push(point(j,true));
    k.section(p,a,v,.23*r,H.white);
  }
  hoop(k,p,y,r*.95,.064*r,r*.26,H.glass,a,75,285,26);
}

function bead(k,p,y,r,a=0) {
  orb(k,p,y,.91*r,a,H.ink);
  hoop(k,p,y,.934*r,.08*r,.083*r,H.blue,a,15,328,24,.72);
  orb(k,at(p,a,-.39*r,.72*r),y+.36*r,.124*r,a,H.white);
}
const symbols=[sun,moon,bead];

function sight(k,p,i,a=0) {
  mount(k,p,2.24,2.72,a);
  const y=5.65;
  // The framed sights are teaching models of the three cores.
  k.ring(p,2.84,.13,.024,.008,H.bronze,0,360,32);
  hoop(k,p,y,3.21,.18,.61,H.bronze,a,90,270,24);
  hoop(k,p,y,3.04,.24,.44,H.brass,a);
  hoop(k,p,y,2.74,.14,.18,H.gold,a);
  hoop(k,p,y,2.81,.16,.19,H.bronze,a,0,360,40,rad(62));
  for(let j=-8;j<=8;j++){
    const t=rad(j*10);
    k.box(at(p,a,2.9*Math.sin(t),.24),.078,.13,y-.068+2.9*Math.cos(t),.14,H.gold,a);
  }
  symbols[i](k,p,y,2.07,a);
  rod(k,p,p,2.28,4.63,.21,H.bronze);
  for(const s of both){
    const pivot=at(p,a,s*2.94);
    orb(k,pivot,y,.29,a,H.bronze);
    rod(k,at(p,a,s*2.77),at(p,a,s*3.17),y,y,.24,H.gold);
  }
}

function witness(k,p,i) {
  const a=angle(p,hub)-east,y=3.81;
  // Each sight is mounted on a stepped eight-sided plinth. The centre
  // of the optic, its engraved index and its light ray share one radius.
  for(const [r,h,t,col] of [[2.398,0,.14,H.marble],[2.21,.14,.12,H.stone],
    [2.01,.26,.16,H.marble],[1.64,.42,.13,H.bronze],[1.56,.55,.081,H.gold]]){
    k.drum(p,r,h,t,col,8,r,a+Math.PI/8);
  }
  k.drum(p,1.43,.63,.67,H.bronze,16,.69);
  for(let i=0;i<8;i++){
    const u=a+i*Math.PI/4;
    k.section(p,u,[[.54,.62],[1.49,.62],[.72,1.34],[.49,1.34]],.218,H.brass);
  }
  k.drum(p,.79,1.29,.29,H.gold,20);
  k.drum(p,.71,1.57,.21,H.bronze,20,.64);
  // Trunnions cap the fixed lower saddle. Only the inner cage turns.
  hoop(k,p,y,2.34,.184,.49,H.bronze,a,90,270,28);
  for(const s of both){
    hoop(k,at(p,a,0,s*.226),y,2.33,.062,.084,H.gold,a,90,270,28);
    const pivot=at(p,a,2.22*s);
    rod(k,at(p,a,1.98*s),at(p,a,2.39*s),y,y,.32,H.gold);
    orb(k,pivot,y,.178,a,H.brass);
  }
  hoop(k,p,y,2.155,.106,.191,H.brass,a);
  for(let j=-10;j<=10;j++){
    const tilt=rad(j*8),q=at(p,a,2.115*Math.sin(tilt),.113);
    k.box(q,.043,.063,y+2.114*Math.cos(tilt)-.043,.086,H.ink,a);
  }
  hoop(k,p,y,2.138,.085,.23,H.bronze,a,0,360,48,rad(67));
  hoop(k,p,y,2.139,.036,.249,H.gold,a,0,360,48,rad(67));
  // North and south pin bearings carry the rotating cage. Neither
  // moving hoop cuts the brass saddle or the fixed core.
  rod(k,p,p,1.56,y-.62,.094,H.bronze);
  rod(k,p,p,y+1.55,y+2.16,.091,H.bronze);
  for(const s of both)orb(k,p,y+s*1.918,.119,0,H.brass);
  motion(k,p,y,0,'turn',.136,()=>{
    hoop(k,p,y,1.973,.117,.134,H.brass,a+.38,0,360,48);
    hoop(k,p,y,1.903,.103,.194,H.bronze,a-.54,0,360,48,rad(-39));
    hoop(k,p,y,1.907,.035,.205,H.gold,a-.54,0,360,48,rad(-39));
  },i*.5);
  symbols[i](k,p,y,1.149,a);
  for(const r of [3.32,3.69,4.24])
    k.ring(p,r,r===3.69?.21:.087,.014,.01,H.bronze,0,360,48);
  const mark=lerp(p,hub,.159);
  numeral(k,mark,i+1,1.71,0,.034,H.bronze);
  // Join the three rays above the same lens. A wider pair of pale
  // flanks keeps the brightest central line legible against the paving.
  const L=len(p,hub);
  luminous(k,()=>{
    k.section(p,a+east,[[0,y-.176],[L,.066],[L,.171],[0,y+.176]],.21,0xffcf6b);
    k.section(p,a+east,[[0,y-.081],[L,.097],[L,.14],[0,y+.081]],.32,0xfffaca);
  });
}

function laidOpen(k) {
  openDial(k,hub);
  for(let i=0;i<3;i++){
    const item=k.c.lay.items.get('z-sphere-'+(i+1));
    witness(k,[item.x,item.y],i);
  }
}

function collimator(k) {
  const gate=threshold(k,'p-obs-sun',2.8),{p,a}=gate,span=15.2;
  gateway(k,gate,span,15.12,1.99,1.98);
  rod(k,p,p,13.41,14.94,.24,H.iron);
  motion(k,p,10.09,0,'turn',.114,()=>armillary(k,p,10.09,3.61,a));
  for(const s of [-1,1]){
    const q=at(p,a,s*span/2,2.95);
    pier(k,q,a,3.46,3.7,2.24);
    glass(k,q,2.24,6.31,1.54,s<0?.78:.22,a);
    const post=at(p,a,s*span/2);
    k.box(post,1.94,2.17,6.53,9.95,H.marble,a);
    for(const j of both)column(k,at(post,a,1.18*j,1.06),7.31,.57,0,a);
    course(k,post,a,15.95,3.84,3.76);
    pinnacle(k,post,16.61,1.29,a);
    k.box(at(post,a,0,2.07),3.35,5.11,8.52,.65,H.marble,a);
    archTop(k,at(post,a,0,2.47),a,3.16,12.77,3.66,2.89,1.31);
    for(const j of both)k.box(at(post,a,1.54*j,3.71),.52,1.02,9.09,3.69,H.pale,a);
    course(k,at(post,a,0,2.39),a,12.68,3.94,4.91);
  }
  archTop(k,p,a,span,16.14,1.76,8.47,2.01);
  course(k,p,a,15.96,15.62,2.41);
}

function crescentInlay(k,p,a) {
  for(let i=0;i<30;i++){
    const q=(j,s)=>{
      const t=rad(38+j*284/30), r=3.9-s*(.1+.55*(Math.cos(rad(38))-Math.cos(t)));
      return at(p,a,r*Math.sin(t),-r*Math.cos(t));
    };
    k.slab([q(i,0),q(i+1,0),q(i+1,1),q(i,1)],.029,.009,H.blue);
  }
}

function closet(k) {
  const p=[-158,-82];
  for(let i=-4;i<=4;i++){
    const t=-90+i*29, a=rad(t),q=polar(p,12,t);
    solid(k,q,6.32,1.11,a);
    k.box(q,6.32,1.11,0,9.48,H.shade,a);
    for(const [u,w] of [[0,1.03],[3.13,.21],[8.87,.62]])
      k.box(q,6.43,1.46,u,w,H.bronze,a);
    const lens=at(q,a,0,.75);
    if(i%2===0) {
      hoop(k,lens,6.08,2.51,.24,.42,H.brass,a);
      hoop(k,lens,6.08,2.23,2.22,.19,H.blue,a);
      hoop(k,lens,6.08,1.72,.054,.21,H.glass,a);
      hoop(k,lens,6.08,.93,.054,.21,H.gold,a);
      if(i===0){
        const silver=at(q,a,0,1.02);
        rod(k,q,silver,4.69,4.69,.27,H.bronze);
        rod(k,silver,silver,4.03,4.67,.183,H.brass);
        moon(k,silver,6.2,1.72,a);
        hoop(k,silver,6.08,2.09,.08,.11,H.glass,a);
      }
    }else{
      const pin=at(q,a,0,1.34);
      rod(k,q,pin,6.08,6.08,.38,H.iron);
      motion(k,pin,6.08,a,'spin',Math.sign(i)*.113,()=>wheel(k,pin,6.08,2.12,a,16));
      for(const s of both){
        const c=at(q,a,2.21*s,.68);
        k.box(c,.27,.39,1.09,1.97,H.brass,a);
        k.box(at(q,a,s*1.16,.62),1.92,.21,1.27,1.48,0x47374d,a);
        orb(k,at(q,a,.43*s,.78),1.96,.11,a,H.gold);
      }
    }
    // The radial ribs carry a brass astrolabe over the coffer.
    k.box(q,2.02,1.31,9.32,1.01,H.bronze,a);
    arc(k,p,a-east,9.93,11.83,4.41,.31,.32,H.bronze,13,90,16);
    const half=rad(14.5);
    for(const s of i===-4?[-1,1]:[1])
      column(k,at(q,a,s*(12-.43)*Math.tan(half),.43),9.65,.49,0,a+s*half);
  }
  for(const s of [-1,1])sight(k,[-160,-82+8*s],s+1,east);
  k.ring(p,12.88,6,9.43,.62,H.iron,0,360,40);
  k.ring(p,7.29,.62,9.87,.49,H.brass,0,360,40);
  k.ring(p,2.94,.72,13.98,.48,H.brass,0,360,32);
  k.ring(p,2.29,.24,14.34,.31,H.gold,0,360,32);
  k.ring(p,9.46,.27,.021,.008,H.brass,0,360,64);
  for(let i=0;i<48;i++)k.box(polar(p,8.46,i*7.5),.13,i%4?.41:1.2,.019,.007,H.bronze,rad(i*7.5));
  // Engraved rete and rotating alidade in the roof opening.
  for(const r of [3.71,4.43,5.64,6.77])k.ring(p,r,.146,9.92,.28,H.brass,0,360,48);
  for(let j=0;j<12;j++){
    const t=j*30;
    k.bar(polar(p,1.33,t),polar(p,t===270?11.68:6.94,t),.117,9.91,.24,H.bronze);
  }
  k.drum(p,1.48,9.8,.42,H.bronze,16);
  rod(k,p,p,9.61,10.83,.31,H.iron);
  motion(k,p,10.57,0,'turn',-.15,()=>{
    k.box(p,12.47,.42,10.41,.27,H.gold);
    for(const s of both)k.drum(at(p,0,s*4.71),.47,10.31,.49,H.brass,10);
  });
  rose(k,p,5.78,12);
}

function shaft(k) {
  // The lower threshold is square to the descent. A narrow slit of
  // daylight between the doors points back through the exit marker.
  const gate=terminal(k,6.32),{p,a}=gate,f=axes(p,a),span=13.62;
  opening(k,gate.route,p,a,span);
  const q=f(0,-1.61);
  k.box(q,16.43,2.17,0,18.91,H.ink,a);
  solid(k,q,16.43,2.17,a);
  for(const s of both){
    const support=f(s*span/2);
    pier(k,support,a,4.18,5.62,11.42,0,H.stone);
    k.box(support,3.71,4.63,11.16,7.99,H.slate,a);
    course(k,support,a,18.91,4.64,5.48);
    pinnacle(k,support,19.57,1.62,a);
    for(const side of both){
      const t=at(support,a,side*1.32,2.28);
      column(k,t,11.21,.61,0,a);
      k.box(t,1.08,1.11,11.18,7.81,H.stone,a);
    }
    const door=f(s*2.62,-.26);
    k.box(door,5.06,.67,0,15.63,H.shade,a);
    k.box(door,4.61,.94,1.06,12.63,H.ink,a);
    solid(k,door,5.06,.94,a);
    for(let j=0;j<3;j++)k.box(f(s*(.86+1.41*j),.41),.13,.41,.04,13.73,H.bronze,a);
    for(const h of [1.13,6.71,12.51])k.box(f(s*2.66,.51),4.95,.46,h,.18,H.brass,a);
    const face=at(support,a,0,2.38);
    k.box(face,1.92,.51,1.41,8.12,H.ink,a);
    glass(k,at(face,a,0,.46),1.49,7.92,1.07,s<0?.84:.16,a);
    course(k,face,a,1.17,2.41,3.32,.36);
    solid(k,at(face,a,0,.46),2.54,2.26,a);
  }
  archTop(k,p,a,span,19,4.12,7.26,4.24);
  arc(k,f(0,2.22),a,11.02,5.66,7.18,.48,1.28,H.brass);
  course(k,p,a,18.94,15.93,5.28);
  const axle=f(0,3.84);
  rod(k,p,axle,18.97,18.97,.83,H.bronze);
  motion(k,axle,18.97,a,'spin',.085,()=>wheel(k,axle,18.97,5.08,a,28));
  rod(k,f(0,4.49),axle,18.97,18.97,.89,H.bronze);
  hoop(k,f(0,4.58),18.97,2.72,2.66,.36,H.ink,a);
  hoop(k,f(0,4.58),18.97,2.84,.26,.47,H.brass,a);
  for(const x of [.16,.79,1.42])k.box(f(x,4.87),.21,.17,17.86,2.22,H.gold,a);
  for(const s of both)rod(k,f(-1.66,4.87),f(-.47,4.87),18.97+s*1.13,18.97-s*1.13,.22,H.gold);
  luminous(k,()=>k.box(f(0,.26),.156,.2,.012,14.2,H.light,a));
  k.box(f(0,8.62),10.96,16.2,.012,.009,H.ink,a);
  for(let j=0;j<11;j++){
    const t=f(0,1.21+j*1.44);
    k.box(t,9.88,1.28,.022,.007,j%2?H.shade:H.dark,a);
  }
  numeral(k,f(0,11.16),13,2.97,a,.032,H.gold);
  // The vault below the dial opens into a three-sided clock court.
  for(const [x,z,b] of [[196.72,132.43,0],[211.57,147.34,east]]){
    const mid=[x,z],bays=arcade(k,mid,b,3,8.16,13.49);
    for(const [i,r] of bays.entries()){
      if(i===1){
        const shaft=at(r,b,0,1.37);
        rod(k,r,shaft,12.86,12.86,.69,H.iron);
        motion(k,shaft,12.86,b,'spin',b?.091:-.091,()=>wheel(k,shaft,12.86,4.87,b,28));
      }else{
        const pin=at(r,b,0,-.39);
        rod(k,pin,pin,12.72,9.47,.16,H.bronze);
        pendant(k,pin,9.81,4.81,1.17,b);
      }
    }
  }
  for(const x of [180,192])needle(k,[x,171.3],7.41,2.14,0);
  const floor=[192,152];
  for(const r of [6.73,7.12,9.68])k.ring(floor,r,.14,.027,.007,H.brass,0,360,48);
}

export const rooms={
  'observatory-porch'(k) {
    collimator(k);
    // One bay to each core, read left to right from the entry.
    const bays=arcade(k,[178,-140],0,3,11.64,14.02);
    const origin=[176,-124];
    for(const [i,q] of bays.entries()){
      const t=at(q,0,0,5.08),a=angle(t,origin)-east;
      sight(k,t,i,a);
      numeral(k,at(t,a,0,4.42),i+1,1.71,a,.032,H.bronze);
      k.bar(at(t,a,0,5.77),at(origin,a,0,-2.64),.14,.02,.006,H.brass);
      const pin=at(q,0,0,-1.42);
      rod(k,q,pin,13.44,13.44,.73,H.bronze);
      motion(k,pin,13.44,0,'spin',i%2?.099:-.099,()=>wheel(k,pin,13.44,3.91,0,24));
    }
    for(const x of [166.36,178,189.64])needle(k,[x,-108.4],8.17,1.77);
    rose(k,origin,9.38,12);
    for(const r of [2.19,2.55,8.61,9.82])k.ring(origin,r,.13,.019,.006,H.bronze,0,360,48);
  },

  'sun-instrument-walk'(k) {
    const p=[52,-145];
    arch(k,p,19.6,20.8,2.82,0,0,2.37);
    // Keep the wheel between two fixed planes. The hanging strap
    // attaches behind the spokes and the sun sits proud of the hub.
    const y=11.47,rear=at(p,0,0,-1.07),face=at(p,0,0,3.12);
    hoop(k,rear,y,6.58,.43,.97,H.bronze);
    hoop(k,rear,y,5.84,.23,.68,H.brass);
    rod(k,rear,rear,y-6.44,19.41,.21,H.bronze);
    rod(k,rear,face,y,y,.39,H.bronze);
    motion(k,p,y,0,'spin',.071,()=>wheel(k,p,y,6.37,0,36));
    sun(k,face,y,4.16);
    // The paired piers also carry the gear shaft. The upper crescent
    // of teeth is visible above the smaller side bays.
    for(const side of both){
      const post=at(p,0,9.8*side),port=at(post,0,0,2.56);
      k.box(post,2.56,3.61,9.23,11.86,H.marble);
      course(k,post,0,20.83,3.88,5.21,.79);
      pinnacle(k,post,21.62,1.63,0);
      solid(k,port,4.17,3.51,0);
      course(k,port,0,0,4.17,3.51,1.14);
      glass(k,port,1.14,7.92,1.63,side<0?.32:.68);
      for(const s of both)column(k,at(port,0,s*1.84,1.31),9.27,.52);
      course(k,port,0,9.03,4.94,4.64,.82);
      archTop(k,port,0,3.97,13.12,4.64,2.56,1.02);
      for(const s of both)k.box(at(port,0,s*1.89,1.64),.59,1.04,9.73,2.07,H.pale);
      course(k,port,0,13.07,5.17,5.03);
      const shaft=at(post,0,0,-2.64);
      rod(k,post,shaft,18.32,18.32,.63,H.bronze);
      motion(k,shaft,18.32,0,'spin',side*.106,()=>wheel(k,shaft,18.32,5.04,0,26));
      const t=[52+side*22.1,-145];
      arcade(k,t,0,2,9.4,12.94);
      for(const side of both)pinnacle(k,at(t,0,side*9.4),12.94,1.03,0);
      sight(k,at(t,0,side*3.14,5.41),0,side*.26);
      const q=[52+22*side,-110];
      mount(k,q,1.93,1.82);
      armillary(k,q,4.41,2.59,.69*side);
    }
    const centre=[52,-126];
    compass(k,centre,13.06,16);
    for(const v of [3.63,4.11,10.86,12.38,13.97,15.61])
      k.ring(centre,v,.134,.022,.006,H.bronze,0,360,72);
    for(let i=0;i<16;i++){
      const a=i*22.5;
      k.drum(polar(centre,14.81,a),.278,.023,.008,H.brass,12);
      k.bar(polar(centre,15.61,a),polar(centre,18.22,a),.12,.017,.009,H.brass);
      if(i%4===2)seal(k,polar(centre,18.79,a),2.42);
    }
  },

  'crescent-arcade'(k) {
    const c=[-88,-57.51],step=2*Math.atan(4.1/43.85);
    // Short chord walls turn the northern gallery around the crescent.
    for(let i=-3;i<=3;i++){
      const a=i*step,p=at(c,a,0,-43.85);
      column(k,at(p,a,-4.1),9.67,.65,0,a-step/2);
      if(i===3)column(k,at(p,a,4.1),9.67,.65,0,a+step/2);
      hoop(k,p,9.67,4.73,.94,1.32,H.marble,a,-90,90,18);
      hoop(k,p,9.67,3.94,.13,1.47,H.glass,a,-90,90,18);
      archTop(k,p,a,8.27,14.75,1.09,4.32,1.29);
      course(k,p,a,14.68,8.76,2.83,.66);
      rail(k,at(p,a,-4.16,.93),at(p,a,4.16,.93),15.34,1.12);
      if(i===-3)pinnacle(k,at(p,a,-4.1),15.34,1.1,a);
      pinnacle(k,at(p,a,4.1),15.34,1.1,a);
      if(i%2!==0){
        const pin=at(p,a,0,-1.89);
        rod(k,p,pin,14.74,14.74,.64,H.bronze);
        motion(k,pin,14.74,a,'spin',.104,()=>wheel(k,pin,14.74,3.72,a,22));
      }
      if(i%2===0){
        const q=at(p,a,0,.15);
        for(const s of [-1,1]){
          const eye=at(q,a,s*2.53);
          rod(k,eye,eye,14.33,8.49,.089,H.bronze);
          orb(k,eye,8.52,.176,a,H.gold);
          rod(k,eye,at(q,a,s*2.59),8.56,7.85,.129,H.brass);
        }
        moon(k,q,7.4,2.86,a);
      }
    }
    // Repeat the roof's arc on the paving and place each engraved
    // moon on the radius of its own bay.
    for(const r of [17.21,18.41,27.77,37.12,38.41])k.ring(c,r,.23,.024,.008,H.brass,-37,37,48);
    for(const i of [-2,0,2]){
      const a=i*step,q=at(c,a,0,-27.77);
      k.drum(q,4.87,.026,.003,H.marble,36);
      k.ring(q,4.86,.17,.03,.008,H.bronze,0,360,36);
      crescentInlay(k,q,a);
      k.bar(at(c,a,0,-32.73),at(c,a,0,-42.13),.13,.022,.007,H.bronze);
    }
    const gate=threshold(k,'p-cres-closet',4.6),{a}=gate;
    gateway(k,gate,13.16,15.62,2.4,1.86);
    const mirror=at(gate.p,a,0,1.07);
    hoop(k,mirror,11.1,4.52,.49,1.84,H.brass,a);
    hoop(k,mirror,11.1,4.03,3.99,1.43,H.blue,a);
    moon(k,at(mirror,a,0,.8),11.1,3.36,a);
    for(const s of both){
      const post=at(gate.p,a,s*6.58);
      k.box(post,1.91,2.39,7.89,8.07,H.marble,a);
      course(k,post,a,15.87,2.91,3.43);
      pinnacle(k,post,16.53,1.31,a);
    }
    for(const z of [-73,-91])needle(k,[-111,z],7.6,1.86);
    const wall=at(gate.p,a,0,-.19);
    archTop(k,wall,a,13.16,16.21,1.91,7.45,2.05);
    course(k,gate.p,a,16.01,13.61,2.92);
    sight(k,[-102,-65],1,south);
  },
  'astrolabe-closet':closet,

  'bead-terrace'(k) {
    const c=[k.part.x,k.part.z];
    // The two stairs diverge at this corner. A slender south jamb
    // preserves the second approach as well as the full 12 m stair.
    const gate=threshold(k,'p-bead-dial',6.45),{p,a}=gate;
    gateway(k,gate,15.6,19.41,2.21,2.23);
    const q=at(p,a,0,.29);
    bead(k,q,10.46,3.98,a);
    hoop(k,q,10.46,4.53,.33,.45,H.gold,a);
    // A brass cage turns around the axle of the dark bead, leaving
    // the straight approach and the corner of the side stair clear.
    motion(k,q,10.46,a-east,'spin',.12,()=>{
      hoop(k,q,10.46,4.87,.21,.39,H.brass,a,0,360,40,.81);
      hoop(k,q,10.46,4.87,.21,.39,H.bronze,a,0,360,40,-.81);
    });
    for(const s of both){
      const end=at(p,a,7.8*s),shaft=at(end,a,0,2.42);
      k.box(end,2.32,2.97,10.49,9.81,H.stone,a);
      course(k,end,a,20.18,3.61,4.12);
      pinnacle(k,end,20.84,1.37,a);
      rod(k,end,shaft,16.21,16.21,.59,H.iron);
      wheel(k,shaft,16.21,3.51,a,22);
      rod(k,at(q,a,3.41*s),at(q,a,7.79*s),10.46,10.46,.47,H.brass);
      orb(k,at(q,a,s*5.59),10.46,.64,a,H.bronze);
    }
    archTop(k,p,a,15.6,20.11,1.91,8.73,2.34);
    course(k,p,a,20.07,16.82,3.37);
    // Sight through the centre of the III socket to the bead above
    // the stair. The two models straddle that line at equal offsets.
    const axis=axes(c,a),half=gate.route.w,setback=20.12;
    for(const side of both){
      const v=axis(half*side,setback);
      sight(k,v,2,a-south);
      k.bar(axis(side*(half-2.84),setback),axis(side*.76,setback),.19,.024,.008,H.bronze);
    }
    const mark=axis(0,setback);
    k.ring(mark,.78,.16,.024,.008,H.bronze,0,360,24);
    k.drum(mark,.34,.024,.008,H.brass,16);
    // Set both colonnades out from the same span. The inner row
    // clears the entire engraved circle and its surrounding pavement.
    const span=8.4,depth=6.26,front=c[1]+12.18,rear=front+depth;
    const bays=arcade(k,[c[0],rear],south,3,span,12.68);
    for(const v of [bays[0],bays[2]]){
      const q=at(v,south,0,depth/2);
      mount(k,q,1.97,2.37);
      armillary(k,q,4.55,2.18,south,H.ink);
    }
    for(let i=0;i<4;i++){
      const t=[c[0]+(i-1.5)*span,front];
      column(k,t,7.77,.67);
      k.box(t,1.14,1.49,7.74,4.86,H.stone,south);
      archTop(k,at(t,0,0,depth/2),east,depth,12.32,1.42,depth/2,1.49);
      if(i<3){
        archTop(k,at(t,0,span/2),0,span,12.54,1.32,4.06,1.13);
        rail(k,at(t,0,.49),at(t,0,span-.49),13.15,1.17);
      }
      pinnacle(k,t,13.15,.99,0);
    }
    course(k,[c[0],front+depth/2],south,12.41,3*span+2.62,depth+2.18,.74);
    // The empty socket on the floor is the shadow of the dark bead.
    for(const r of [2.72,4.41,9.94])k.ring(c,r,.16,.029,.009,H.iron,0,360,56);
    for(const r of [3.02,10.36])k.ring(c,r,.14,.029,.009,H.brass,0,360,56);
    for(let i=0;i<36;i++){
      const t=a+rad(i*10);
      k.box(at(c,t,0,-9.27),.161,i%3?.68:1.24,.024,.008,H.brass,t);
    }
    numeral(k,c,3,2.88,a-south,.03,H.bronze);
    for(const side of both){
      const l=axis(.31*side,-10.36),u=axis(.31*side,10.36);
      k.bar(l,axis(.31*side,-len(p,c)),.129,.024,.008,H.brass);
      k.bar(u,axis(.31*side,setback-.72),.129,.024,.008,H.brass);
    }
    for(const t of [a,a+rad(120),a-rad(120)]) {
      const v=at(c,t,0,-7.08);
      k.bar(at(c,t,0,-4.52),v,.19,.017,.007,H.brass);
      k.drum(v,.87,.029,.008,H.dark,16);
      k.ring(v,1.21,.17,.029,.009,H.brass,0,360,16);
    }
  },

  'open-works-dial':laidOpen,
  'thirteenth-shaft':shaft,
};

// The stair rises into a pendulum vault with a smaller glazed bay on
// either side. Its transverse axis is the true upper stair landing.
function solarGate(k,b){
  const [lo]=b.parts.find(v=>v[2]!==v[3]);
  const {p,a,y}=station(b,(lo-8.66-b.s0)/(b.s1-b.s0)),f=axes(p,a);
  const r=10.26;
  opening(k,b,p,a,2*r);
  k.box(p,37.91,16.47,y-2.81,2.68,H.base,a);
  k.box(p,38.47,16.94,y-1.67,.44,H.bronze,a);
  k.box(p,38.72,17.19,y-1.21,1.17,H.marble,a);
  for(const s of both){
    const q=f(r*s),t=f((r+7.72)*s);
    for(const [v,w,h] of [[q,4.36,16.39],[t,2.77,10.38]]){
      k.slab(box2(v,1.45,3.46,a),-23,y+20.28,H.slate,box2(v,w,13.51,a));
      k.record(v,w,13.51,-5.1,y+2.43,a,H.slate,'pier');
      k.box(v,w,13.53,-5.12,2.14,H.marble,a);
      k.box(v,w+.15,12.51,y-3.26,.66,H.pale,a);
      pier(k,v,a,w,8.41,h,y);
      course(k,v,a,y+h-.01,w+.38,8.92);
    }
    const bay=f((r+3.86)*s);
    archTop(k,bay,a,7.72,y+14.67,6.54,3.89,2.94);
    course(k,bay,a,y+14.66,8.54,8.51);
    k.box(t,2.35,7.36,y+10.24,4.66,H.pale,a);
    for(const side of both) {
      const out=at(q,a,-s*1.31,3.67*side);
      column(k,out,15.94,.87,y,a);
      k.box(out,1.94,1.62,y+15.91,10.04,H.pale,a);
      column(k,at(t,a,0,3.58*side),10.54,.75,y,a);
      pinnacle(k,at(t,a,0,3.58*side),y+15.32,1.28,a);
    }
    k.box(q,3.67,7.92,y+16.29,9.59,H.marble,a);
    course(k,q,a,y+25.78,5.09,9.18,.88);
    for(const side of both)pinnacle(k,at(q,a,0,side*3.26),y+26.66,1.49,a);
    const window=at(bay,a,0,-2.58);
    course(k,window,a,y,3.51,3.46,1.74);
    glass(k,window,y+1.74,8.12,1.55,s<0?.28:.72,a);
    const gear=at(q,a,0,-5.49);
    rod(k,q,gear,y+21.51,y+21.51,.75,H.iron);
    motion(k,gear,y+21.51,a,'spin',s*.096,()=>wheel(k,gear,y+21.51,4.41,a,27));
    k.box(f(s*r,0),4.34,13.51,y-5.26,2.98,H.stone,a);
    for(const j of [-1,1])rail(k,f(s*5.96,j*7.76),f(s*18.74,j*7.76),y-.04,1.33);
  }
  archTop(k,p,a,2*r,y+25.96,7.44,9.1,3.62);
  arc(k,p,a,y+16.14,9.13,9.11,.46,8.03,H.brass);
  course(k,p,a,y+25.94,22.35,8.84,.72);
  k.box(p,2.86,3.72,y+23.33,2.49,H.bronze,a);
  motion(k,p,y+23.68,a,'swing',.77,()=>weight(k,p,y+23.68,16.4,3.57,a),.24,.267);
  for(const radius of [3.63,4.42,4.87])k.ring(p,radius,.24,y+.011,.009,H.brass,0,360,40);
}

// Parapets follow the actual start and end of the visible flight.
function trim(k,b){
  const [l,u,y,h]=b.parts.find(v=>v[2]!==v[3]),a=angle(b.A,b.C);
  for(const s of both){
    const v=s*(b.w+.83),q=at(b.A,a,l,v),t=at(b.A,a,u,v);
    k.rake(q,t,1.96,y-5.18,h-5.18,5.6,H.base);
    k.rake(q,t,1.89,y-.42,h-.42,1.13,H.pale);
    k.rake(q,t,2.06,y+.68,h+.68,.159,H.brass);
    k.rake(q,t,2.08,y+.84,h+.84,.32,H.marble);
    for(const [p,z] of [[q,y],[t,h]]){
      k.box(p,2.21,2.31,z-2.18,3.66,H.stone,a);
      course(k,p,a,z+1.48,2.34,2.53,.57);
      k.drum(p,.631,z+2.05,.33,H.bronze,8);
      orb(k,p,z+2.81,.54,a,H.brass);
    }
  }
}

export const roads={
  'p-obs-sun':(k,b)=>crown(k,b,.34,(k,p,y,a)=>sun(k,p,y,.96,a)),
  'p-sun-cres'(k,b) {
    for(const t of [.23,.77]){
      const {p,a,y}=station(b,t);
      opening(k,b,p,a,2*8.43);
      for(const s of [-1,1]) {
        const q=at(p,a,s*8.43);
        stanchion(k,q,a,y,5.8);
        const r=at(q,a,s*5.12);
        rod(k,q,r,y-6,y-6,1.69,H.bronze);
        if(s===1)gear(k,r,y-6,7.52,32);
        else gear(k,r,y-6,8.42,36,H.bronze);
        k.drum(q,2.32,y,1.12,H.marble,8,1.67);
        orb(k,q,y+1.78,.78,a,H.gold);
      }
    }
  },
  'p-cres-bead':(k,b)=>crown(k,b,.42,(k,p,y,a)=>moon(k,p,y,1.43,a)),
  'p-sun-dial'(k,b){
    crown(k,b,.31,(k,p,y,a)=>sun(k,p,y,1.24,a));
    trim(k,b);
    solarGate(k,b);
  },
  'p-bead-dial'(k,b){
    trim(k,b);
    crown(k,b,.51,(k,p,y,a)=>bead(k,p,y,1.41,a));
  },
  'p-dial-shaft'(k,b) {
    // A short upper landing leads straight down into the shaft. Set
    // every support on its own landing and run the brass with the treads.
    trim(k,b);
    for(const t of [.28,.543,.836]){
      const {p,a,y}=station(b,t),r=b.w+2.23;
      opening(k,b,p,a,2*r);
      for(const s of both){
        const q=at(p,a,r*s);
        k.box(q,3.94,3.89,y-7.86,7.86,H.base,a);
        k.bar(q,at(q,a,-2.32*s),3.77,y-1.67,1.68,H.stone);
        course(k,q,a,y-.64,4.08,4.01,.64);
        pier(k,q,a,3.62,3.36,8.66,y,H.stone);
        k.box(q,3.04,3.05,y+8.41,6.93,H.shade,a);
        course(k,q,a,y+15.16,3.82,3.98);
        pinnacle(k,q,y+15.82,1.36,a);
      }
      archTop(k,p,a,2*r,y+15.33,2.49,6.11,3.02);
      course(k,p,a,y+15.32,15.73,3.42,.49);
      arc(k,p,a,y+8.5,r-1,6.05,.33,3.04,H.brass);
      if(t<.5) {
        const top=at(p,a,0,2.29);
        rod(k,p,top,y+15.74,y+15.74,.81,H.iron);
        wheel(k,top,y+15.74,4.75,a,24);
      }
    }
    k.run(b,0,7.86,H.shade);
    for(const s of both)k.run(b,s*3.87,.149,H.brass,.031);
  },
  'p-bead-shaft'(k,b) {
    for(const t of [.21,.72])crown(k,b,t,(k,p,y,a)=>bead(k,p,y,1.48,a));
  },
};

export function beyond(k) {
  // Set the observatories across the gaps, away from the playable
  // stair. Leave daylight through both floors of each support arcade.
  for(const [i,[x,z]] of [[-2,-23],[165,44],[-35,-42]].entries()){
    const p=[x,z],a=angle(p,hub)-east,f=axes(p,a);
    for(const s of both){
      const q=f(s*10.24);
      k.footing(q,4.5,9.84,29,a);
      for(const y of [-24,-4])k.box(q,5.32,11,y,1.12,H.pale,a);
      k.slab(box2(q,2.05,3.17,a),-44,15,H.slate,box2(q,4.47,9.72,a));
      column(k,at(q,a,0,4.82),17.81,1.12,-21,a);
    }
    archTop(k,p,a,20.48,.28,9.14,12.37,4.51);
    course(k,p,a,.21,29.38,11.73,1.08);
    const span=9.11;
    const bays=arcade(k,p,a,3,span,13.83,1.29);
    for(let j=0;j<2;j++)arcade(k,f(0,(j+1)*.17),a,3,span,9.12,15.12+j*9.12,j===1);
    for(const [j,q] of bays.entries()){
      const pin=at(q,a,0,.61);
      if(i===j){
        rod(k,pin,pin,14.73,10.59,.16,H.bronze);
        pendant(k,pin,10.83,4.88,1.63,a);
      }else glass(k,q,1.29,8.2,2.04,.23+.26*j,a);
      if(j===1){
        clock(k,at(q,a,0,1.63),28.52,4.52,a);
      }else wheel(k,at(q,a,0,1.21),28.52,4.08,a,26);
    }
    for(const h of [15.02,24.18]) {
      course(k,p,a,h,30.32,5.82);
      rail(k,f(-14.57,2.58),f(14.57,2.58),h+.66,1.13);
    }
  }
  // A broken lookout on the same axis as the upper-right horizon in
  // the view across the dial. No bridge appears to leave the room here.
  const p=polar(hub,77,42),a=rad(42),f=axes(p,a);
  k.footing(p,18,18,5,a);
  k.drum(p,5.37,-43,26,H.slate,10,14.2,a);
  k.drum(p,14.18,-17,14,H.stone,10,15.93,a);
  k.drum(p,16.46,-3,1.04,H.pale,10,16.46,a);
  k.drum(p,16.06,-1.96,4.28,H.stone,10,16.71,a);
  k.drum(p,16.96,2.32,1.34,H.marble,10,16.96,a);
  for(const s of both){
    const q=f(9.1*s);
    pier(k,q,a,4.35,5.11,12.73,3.66);
    archTop(k,at(q,a,0,.21),a,3.28,14.33,4.69,3.04,1.7);
    arc(k,p,a,16.34,10.8,10.8,3.29,4.3,H.pale,s<0?-90:42,s<0?-23:90,8);
    arc(k,p,a,16.34,8.07,8.07,.41,4.73,H.brass,s<0?-90:42,s<0?-23:90,8);
    const hook=f(8.61*s,16.9);
    k.bar(hook,f(8.61*s,9.48),2.54,1.84,1.82,H.pale);
    rod(k,f(8.61*s,10),hook,-3.75,2.32,.94,H.stone);
    pendant(k,hook,2.21,15,2.24,a);
    needle(k,f(8.61*s,9.48),9.53,1.9,a,3.66);
    column(k,f(9.1*s,2.52),12.87,.97,3.66,a);
    for(const v of [-1,1])column(k,f(9.1*s+1.78*v,-1.73),12.38,.71,3.66,a);
    course(k,q,a,16.21,5.21,7.97,.73);
  }
  for(let j=0;j<10;j++){
    const u=a+rad(18+36*j),q=at(p,u,0,14.31);
    k.box(q,2.56,4.38,-16.78,17.99,H.pale,u);
    k.box(at(q,u,0,2.27),1.42,.31,-14.73,14.97,H.shade,u);
    for(const y of [-13.44,-3.88])course(k,q,u,y,3.31,5.64,.71);
  }
  for(const r of [4.81,6.31,7.13])k.ring(p,r,.23,3.66,.027,H.brass,0,360,48);
}
