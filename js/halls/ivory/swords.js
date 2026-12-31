// The armoury. A sword hangs point down under its own crosspiece. Even
// when a whole row is missing, its hooks still stand out against the sky.
import { made } from './made/made.js';
import { C,at,angle,len,loc,pi,signs,rail,base,brazier,lancet,arcade,line,gate,roadFrame,
  runner,carpetBridge,grate,solid,box2,rod } from './stone.js';
import { rank } from './regalia.js';
import { niche,viaduct } from './avenue.js';
import { locker } from './parade.js';

export const sword=made('sword',function sword(k,p,a,y,h,w=.6) {
  const u=h*.77;
  const face=(s,c)=>k.section(p,a,[[0,y],[s*w*.43,y+h*.193],[s*w*.52,y+u],[0,y+u]],.106,c);
  face(-1,C.silver);face(1,C.ash);
  k.box(p,w*1.63,.243,y+u-.02,h*.043,C.gold,a);
  k.box(p,w*.31,.21,y+u,h*.173,C.hide,a);
  k.drum(p,w*.275,y+h*.93,h*.069,C.gold,6,.09,a);
});

const screen=made('screen',function screen(k,p,a=0,{w=14,h=15,missing=-1,y=0}={}) {
  const pt=loc(p,a),rows=2,n=Math.max(3,Math.floor(w/1.52)),bay=(w-2.54)/n;
  if(!y)solid(k,p,w,3.97,a);
  base(k,p,a,w,3.97,.72,y,C.slate,false);
  for(const t of [-1,0,1]) {
    const v=pt(t*(w/2-.72));
    k.box(v,1.21,2.36,y+.64,h-.67,C.iron,a);
    for(const z of signs)k.drum(pt(t*(w/2-.72),z*1.29),.39,y+.7,h-.71,C.ash,8,.33,a);
  }
  for(let j=0;j<rows;j++) {
    const bottom=y+.72+(h-.72)*j/rows,dy=(h-.72)/rows;
    const head=bottom+dy-.57;
    k.box(p,w,3.6,head,.57,C.stone,a);
    k.box(p,w,3.73,head+.19,.15,C.bronze,a);
    for(const z of signs) {
      k.box(pt(0,z*.69),w,.34,head-dy*.212,.14,C.bronze,a);
      k.box(pt(0,z*.71),w,.23,bottom+.79,.14,C.bronze,a);
      for(let i=0;i<n;i++){
        const x=(i-(n-1)/2)*bay;
        k.box(pt(x,z*.86),.158,.62,head-dy*.212,.19,C.gold,a);
        if(j!==missing)sword(k,pt(x,z*1.03),a,bottom+.45,dy-1,.49);
      }
      // Vertical rods stand clear of the blades and pass through the
      // sill, rather than hanging from the crossguard.
      for(let i=0;i<=n;i++)k.box(pt((i-n/2)*bay,z*1.46),.093,.125,bottom,dy-.53,C.iron,a);
    }
  }
  const row=line(pt(-w/2+.72),pt(w/2-.72),2);
  arcade(k,row,{spring:3.36,rise:4.28,w:1.38,y:y+h});
  rail(k,row[0],row[2],y+h,1.28);
});

function portal(k) {
  const b=roadFrame(k.c.lay.road('p-arm-up'));
  runner(k,[-212,-72],b.pt());
  for(const s of signs) {
    screen(k,[-187,-72+12*s],s<0?0:pi,{w:15});
    rank(k,[-204,-72+13*s],s<0?0:pi,3);
  }
  gate(k,'p-arm-up',false,4.94,{spring:11,rise:8.24,span:17.68});
}

function upper(k) {
  screen(k,[-116,-92.12],0,{w:18});
  screen(k,[-92,-92.12],0,{w:18,missing:1});
  screen(k,[-107,-56.16],pi,{w:19});
  rank(k,[-72,-61.46],pi/2,3);
  runner(k,[-131,-72],[-78,-72]);
  for(const z of [-63.74,-83.23])grate(k,[-115.23,z],0);
}

function gap(k) {
  for(const i of [-1,0,1])screen(k,[-8+14*i,-126.65],0,{missing:i===0?0:1});
  for(const x of [-20,4])brazier(k,[x,-121],1.32);
  rank(k,[-16.8,-97.29],pi,4);
  grate(k,[-9,-106],0,6.28,5.17);
}

// The upper walk passes over the route. Its soffit and thin stone
// handrail run all the way to the two cross-sections of the cage.
const walk=made('walk',function walk(k,l,r,y) {
  const a=angle(l,r);
  k.bar(l,r,4.62,y-.78,.79,C.stone);
  k.bar(l,r,4.78,y-.34,.16,C.bronze);
  for(const s of signs){
    const u=at(l,a,0,s*2.08),v=at(r,a,0,s*2.08);
    rail(k,u,v,y,1.31);
    const rise=Math.min(y*.62,len(l,r)*.22);
    lancet(k,u,v,y-rise-.64,rise,.71,.74,y);
  }
});

function lower(k) {
  const b=roadFrame(k.c.lay.road('p-low-blade'));
  runner(k,[-81.5,52],b.pt());
  for(const s of signs)screen(k,[-54+11.43*s,62.14],pi,{w:12.14,h:11.31});
  screen(k,[-42.57,27.38],0,{w:12.14,h:11.31});
  walk(k,[-42.57,27.38],[-42.57,62.14],11.31);
  gate(k,'p-low-vault',false,3.87,{span:10.67,spring:9,rise:7.14,w:1.8});
  rank(k,[-30.9,27.65],0,3);
}

// The winding stair is part of a sealed upper service walk, above a
// gated plinth. Tread corners and handrail posts share one helical grid.
const spiral=made('spiral',function spiral(k,p,a=0,height=15,r=5) {
  const n=54,twist=2.13*2*pi;
  base(k,p,a,r*2,r*2,1.15);
  k.drum(p,1.31,1.07,height-1.03,C.slate,12,.886,a);
  const q=(i,d)=>at(p,a+twist*(i/n-1),d);
  const Y=i=>1.15+i*(height-1.15)/n;
  for(let i=0;i<n;i++){
    const P=[q(i,.8),q(i,r),q(i+1,r),q(i+1,.8)];
    k.slab(P,Y(i+1)-.39,.39,i%3?C.stone:C.ash);
    const u=q(i,r-.16),v=q(i+1,r-.16);
    rod(k,u,v,Y(i)+1.52,Y(i+1)+1.52,.25,C.bronze);
    rod(k,u,u,Y(i)-.06,Y(i)+1.53,.176,C.iron);
  }
  k.drum(p,1.21,height-.47,.47,C.ash,10);
  spikeCrown(k,p,a,height);
});
function spikeCrown(k,p,a,y) {
  k.drum(p,.51,y,.62,C.gold,8);
  k.drum(p,.39,y+.59,1.38,C.ash,8,.018,a);
}

function landing(k) {
  const p=[64,5.91];
  spiral(k,p,pi/2,13.8);
  screen(k,[64,30.87],pi,{h:13.8});
  walk(k,p,[64,30.87],13.8);
  for(const x of [47.42,80.58])brazier(k,[x,16],1.34);
}

function blades(k) {
  const {pt,L}=roadFrame(k.c.lay.road('p-low-blade'));
  const exit=roadFrame(k.c.lay.road('p-blade-exit'));
  runner(k,pt(L),[177.87,52]);
  runner(k,[176.47,52],exit.pt(),5.97,.036);
  const north=[157.12,21.09],south=[157.12,74.81];
  for(const [v,a] of [[north,0],[south,pi]])screen(k,v,a);
  walk(k,north,south,15);
  screen(k,[188.61,45.91],pi/2,{w:18,missing:1});
  const v=[177.42,30.12];
  spiral(k,v,pi,15,4.63);
  walk(k,v,north,15);
  rank(k,[135.14,62.37],-pi/2,3);
  for(const s of signs)grate(k,[157.12+s*10,39],pi/2,4.36,4.51);
}

function approach(k) {
  const b=roadFrame(k.c.lay.road('p-blade-exit'));
  runner(k,b.pt(b.L),[246,134]);
  arcade(k,line([220,140.31],[240,140.31],2),{spring:10,rise:7.12,flags:-1});
  locker(k,[254,126],pi/2,11.17,8.7);
  rank(k,[243.18,115.24],0,4);
  brazier(k,[248.37,123.94],1.12);
}

function crossing(k,b) {
  carpetBridge(k,b);
  const {a,pt,L}=roadFrame(b),half=b.w+2.61;
  for(const t of [.25,.69]){
    const d=t*L;
    k.box(pt(d),15.4,2*half+4.42,-2.9,2.9,C.slate,a);
    for(const s of signs){
      const p=pt(d,s*half);
      screen(k,p,s===1?a+pi:a,{missing:t>.5&&s<0?1:-1});
      k.slab(box2(pt(d,s*(b.w-.78)),6.31,3.27,a),-9.43,6.53,C.grey,box2(p,14.38,4.18,a));
    }
    const left=pt(d,-half),right=pt(d,half);
    walk(k,left,right,15);
    k.fit?.openings.push({what:'Sword bridge '+t,a:b.A,b:b.C,left,right});
  }
}

export const rooms={
  'armory-gate':portal,'upper-blade-walk':upper,'missing-row-bay':gap,'lower-carpet-aisle':lower,
  'hilt-smith-vault':k=>niche(k,[-54,110],pi,{trophy:(k,p,a)=>locker(k,p,a,4.33,5.47)}),
  'spiral-landing':landing,'blade-hall':blades,'lists-approach':approach,
};
export const roads={
  'p-arm-up':(k,b)=>viaduct(k,b,{red:true,n:2}),
  // Split the span into three full bays and two half bays. The first
  // pier then stands beyond the fork with the east cage stair.
  'p-miss-spir':(k,b)=>viaduct(k,b,{red:false,n:3,setback:roadFrame(b).L/8}),
  'p-low-blade':crossing,'p-blade-exit':carpetBridge,
};
export const edits={
  'p-arm-up':{b:{room:'upper-blade-walk',x:-.45,y:2/44}},
  'p-miss-blade':{b:{room:'blade-hall',x:0,y:0}},
  'p-low-blade':{a:{room:'lower-carpet-aisle',x:.44,y:8/44},b:{room:'blade-hall',x:0,y:4/62}},
  'p-blade-exit':{a:{room:'blade-hall',x:18.47/70,y:4/62},b:{room:'lists-approach',x:8/44,y:6/34}},
  'z-blade-screen-n':{x:157.12,y:21.09,h:14},'z-blade-screen-s':{x:157.12,y:74.81,h:14},
};
export const views={
  'armory-gate':[[-8,0,-90,9,9],[-85,14,[-192,9,-72],34,56]],
  'upper-blade-walk':[[-10,2,-75,10,10],[-81,14,[-98,8,-75],48,54]],
  'missing-row-bay':[[-5,4,-5,9,10],[13,16,[-8,10,-117],38,54]],
  'lower-carpet-aisle':[[-6,1,-84,9,9],[-73,12,[-54,5,45],43,53]],
  'hilt-smith-vault':[[0,-6,180,9,7],[157,14,[-54,3,112],18,55]],
  'spiral-landing':[[11,0,75,9,9],[68,18,[63,11,16],36,56]],
  'blade-hall':[[-12,4,-87,8,11],[-73,13,[156,6.41,49],52,57]],
  'lists-approach':[[-8,-7,-130,8,9],[-147,16,[239,4,127],38,55]],
};
