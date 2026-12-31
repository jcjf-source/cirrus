// Keep It Dark. The guardable altar is well forward of the painted
// retable, on the crossing of the nave rather than up against the rail.
import { made } from './made/made.js';
import { C,at,angle,len,lerp,pi,signs,post,spike,rail,base,brazier,lancet,arcade,line,curve,
  gate,roadFrame,runner,carpetBridge,grate } from './stone.js';
import { rank,guard } from './regalia.js';
import { niche,viaduct } from './avenue.js';
import { chapelDoor } from './parade.js';

// Pale daylight between the mullions, stone tracery and a hood over
// the narrow lights. The case and the arms meet the same impost.
export const windowWall=made('windowWall',function windowWall(k,row,height=19) {
  const sill=height*.16,spring=height*.637;
  arcade(k,row,{w:2.23,spring,rise:height-spring-.76,fret:true});
  for(let i=1;i<row.length;i++) {
    const p=row[i-1],q=row[i],a=angle(p,q),m=lerp(p,q,.5),span=len(p,q);
    base(k,m,a,span,2.21,sill);
    k.bar(p,q,.23,sill-.02,spring-sill+.05,0xd6dce0);
    for(let j=1;j<=3;j++)k.box(lerp(p,q,j/4),.183,.49,sill-.01,spring-sill+.04,C.ash,a);
    for(const f of [.33,.62])k.bar(p,q,.38,sill+(spring-sill)*f,.147,C.stone);
  }
});

function narthex(k) {
  windowWall(k,line([-198,-126],[-166,-126],4),15.12);
  rank(k,[-195,-103],-pi/2,3);
  for(const x of [-189,-173])brazier(k,[x,-121.35],.98);
  const {pt}=roadFrame(k.c.lay.road('p-nar-wtran'));
  runner(k,pt(-26),pt());
}

function west(k) {
  for(const z of [-34.4,2.4]){
    const row=line([-108.6,z],[-82.4,z],2);
    arcade(k,row,{spring:13,rise:9.81,flags:z<0?1:-1});
    for(const x of [-102.05,-88.95])brazier(k,[x,z],1.14);
  }
  const niche=[-123.3,-16];
  gate(k,'p-wtran-vestry',false,5.7,{spring:10,rise:10,span:13.63,flags:1});
  for(const s of signs){
    const q=at(niche,0,0,s*11.86);
    base(k,q,0,4.2,4.2,1.86);
    guard(k,q,-pi/2,1.86,1.17);
  }
  rank(k,[-70.55,-13],pi/2,4);
  grate(k,[-111.55,-16],pi/2);
}

const candles=made('candles',function candles(k,p,a,i) {
  base(k,p,a,4.19,2.64,1.19);
  for(let j=-2;j<=2;j++){
    const q=at(p,a,j*.66),h=.84+((i+j+5)%3)*.69;
    k.drum(q,.246,1.17,h,C.bone,8);
    k.drum(q,.139,h+1.16,.32,C.fire,5,.026);
  }
});

function south(k) {
  const row=line([-41.06,113.12],[1.67,113.12],3);
  arcade(k,row,{spring:10,rise:8,balcony:true,flags:-1,fret:true});
  for(const s of signs){
    rank(k,[-18+s*20,96],s*pi/2,3);
    brazier(k,[-18+s*14,83],1.26);
  }
  grate(k,[-19,79],0,5.13,4.92);
}

function north(k) {
  // Leave a sightline from the north triforium across the nave.
  const row=line([5,-101.11],[49,-101.11],4);
  arcade(k,row,{spring:10,rise:10.32,fret:true,lights:'alternate'});
  rank(k,[26,-95],0,4);
  grate(k,[11,-87],0,4.75,4.75);
  const {pt}=roadFrame(k.c.lay.road('p-north-chapel'));
  runner(k,pt(-18),pt(),4.72);
}

const altar=made('altar',function altar(k,p) {
  k.drum(p,1.75,0,.26,C.slate,12);
  k.drum(p,1.66,.26,.24,C.bronze,12,1.34);
  k.drum(p,1.28,.5,.93,C.ash,8,1.16);
  k.drum(p,1.49,1.43,.26,C.gold,12,1.65);
  k.drum(p,1.62,1.69,.19,C.chalk,12);
  k.drum(p,.89,1.88,.31,C.iron,10,.71);
  k.drum(p,.62,2.19,.055,C.gilt,10);
  k.stop(curve(p,1.75,0,330,11));
  for(const r of [2.59,3.26,11.78])k.ring(p,r,.128,.037,.006,C.bronze,0,360,48);
});

function chapel(k) {
  const p=[112,12];
  // Three deep bays wrap the apse. Its south shoulder is drawn back
  // from the sacristy passage, preserving one uninterrupted triptych.
  const wall=curve([121.44,12],17.36,55,125,3);
  windowWall(k,wall);
  for(const [i,q] of wall.entries()) {
    const a=angle([121.44,12],q)+pi/2;
    const v=at(q,a,0,1.97);
    base(k,v,a,2.79,2.91,3.05);
    guard(k,v,a,3.05,.74);
    spike(k,q,12.08,8.73,i===0||i===3?2.43:1.72,a);
  }
  for(const s of signs) {
    const row=line([101.7,12+s*28.16],[123.42,12+s*28.16],2);
    arcade(k,row,{spring:9.55,rise:7.31,fret:true,balcony:true,flags:-s,lights:true});
    rank(k,[112.56,12+s*22.31],s<0?0:pi,5);
    brazier(k,[86.74,12+s*11.3],1.14);
  }
  for(const [x,z] of [[132.1,-9.87],[132.1,33.87]]) {
    const q=[x,z];post(k,q,0,13.34,3.35);spike(k,q,13.34,7.81,3.27);
  }
  // A high cross-gallery divides the two quiet side aisles.
  lancet(k,[101.7,-16.16],[101.7,40.16],9.55,17,1.17,2.26,28.11);
  rail(k,[101.7,-16.16],[101.7,40.16],28.11);
  runner(k,[79,12],[109.38,12]);runner(k,[114.62,12],[132.29,12]);
  altar(k,p);
}

function sacristy(k) {
  const {a,pt,L}=roadFrame(k.c.lay.road('p-chapel-sac'));
  const q=pt(L+29.76);
  runner(k,pt(L),q);
  chapelDoor(k,pt(L+36.76),a+pi/2,12.5);
  windowWall(k,line([190.7,-1],[211.5,-1],3),14);
  rank(k,[212.68,24.41],pi,4);
}

export const rooms={
  'quiet-narthex':narthex,'west-transept-walk':west,
  'reliquary-vestry':k=>niche(k,[-164,-16],-pi/2,{trophy:candles}),
  'south-cloister':south,'north-gallery':north,'chapel-nave':chapel,'apse-passage':sacristy,
};
export const roads={
  'p-nar-wtran':(k,b)=>viaduct(k,b,{flags:true}),
  'p-south-north':(k,b)=>viaduct(k,b,{red:false,flags:false,n:5}),
  'p-north-chapel':carpetBridge,'p-chapel-sac':carpetBridge,
};
export const edits={
  // Slip past the south shoulder of the apse to the sacristy. Preserve
  // the altar on its planned mark and the whole ring around it.
  'p-chapel-sac':{a:{room:'chapel-nave',x:21/66,y:17/64},b:{room:'apse-passage',x:8/42,y:0},width:8},
  'z-apse-windows-n':{x:132.1,y:-9.87,w:3.35,h:3.35},
  'z-apse-windows-s':{x:132.1,y:33.87,w:3.35,h:3.35},
};
export const views={
  'quiet-narthex':[[-6,-4,-137,8,9],[-21,14,[-181,3,-116],31,54]],
  'west-transept-walk':[[6,2,81,9,10],[63,16,[-102,5,-16],48,54]],
  'reliquary-vestry':[[5,0,90,8,6],[83,15,[-167,2.76,-16],18,57]],
  'south-cloister':[[1,-8,165,8,9],[152,18,[-18,10,99],45,55]],
  'north-gallery':[[-8,3,-125,10,10],[-35,13,[27,9,-90],43,55]],
  'chapel-nave':[[-13,0,-90,9,10],[-94,13,[115,6,12],56,52]],
  'apse-passage':[[-8,5,-77,9,8],[-65,14,[210,5,11],35,56]],
};
