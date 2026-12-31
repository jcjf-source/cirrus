// One flagship in three views. The wheel is 4 m across; the two 6 m
// companionways flank an 18 m middle. Its forward mast survives, the
// main is snapped and the crown is split all the way down to the helm.
import { at, angle, box2, len, lerp } from '../cathedral/blocks.js';
import { made } from './made/made.js';
import { S, cable, plank, lamp, solid } from './kit.js';

const sides=[-1,1];

// A solid of revolution with its axis running from p to q, possibly
// inclined. Radii and stations are metres measured along the barrel.
export const barrel=made('barrel',(k,p,q,y0,y1,r,ornate=true)=>{
  const a=angle(p,q),L=len(p,q),slope=Math.atan2(y1-y0,L);
  const C=Math.cos(slope),H=Math.sin(slope),D=Math.hypot(L,y1-y0);
  const ring=(t,R)=>Array.from({length:12},(_,j)=>{
    const v=R*r*Math.cos(j*Math.PI/6),w=-R*r*Math.sin(j*Math.PI/6);
    const [x,z]=at(p,a,t*L-H*v,w);
    return [x,k.y+y0+t*(y1-y0)+C*v,z];
  });
  const tube=(l,b,r,h,c)=>k.shell(ring(l,b),ring(r,h),c);
  tube(0,.94,.09,1.19,S.iron);
  tube(.09,1.19,.91,.86,S.iron);
  tube(.91,.86,1,1.06,S.wall);
  if(ornate)for(const [t,R] of [[.09,1.27],[.27,1.22],[.69,1.06],[.92,1.03],[.985,1.14]]) {
    tube(t-.015,R,t+.012,R,t===.985||t===.27?S.brass:S.tar);
  }
  tube(.999,.79,1.004,.79,0x20292d);
  k.record(lerp(p,q,.5),D,r*2,(y0+y1)/2-r,2*r,a,S.iron,'gun',slope);
});

const wheel=made('helm-wheel',(k,p,a,y)=>{
  const pos=(i,r)=>[Math.cos(i*Math.PI/12)*r,y+Math.sin(i*Math.PI/12)*r];
  for(let i=0;i<24;i++) {
    const band=(R,r,d,c)=>k.section(p,a,[pos(i,R),pos(i+1,R),pos(i+1,r),pos(i,r)],d,c);
    band(1.67,1.38,.32,S.brass);
    band(1.72,1.64,.3,S.tar);
    band(.37,.035,.59,S.brass);
    if(!(i%2)) {
      const spoke=(t,r)=>[r*Math.cos(i*Math.PI/12)-t*Math.sin(i*Math.PI/12),y+r*Math.sin(i*Math.PI/12)+t*Math.cos(i*Math.PI/12)];
      k.section(p,a,[spoke(.086,.06),spoke(-.086,.06),spoke(-.086,2),spoke(.086,2)],.22,S.oak);
    }
  }
});

export const gallery=made('gallery',(k,p,a=0,y=0)=>{
  const pos=(x,z)=>at(p,a,x,z);
  const box=(x,z,w,d,b,h,c)=>k.box(pos(x,z),w,d,y+b,h,c,a);
  const spar=(x,z,u,v,b,h,d,c)=>plank(k,pos(x,z),pos(u,v),d,y+b,y+h,d,c);
  // In the walkable shot the face starts 24 m from the boss centre.
  solid(k,p,30,10,a);
  box(0,-.1,18,9.78,0,6.25,S.timber);
  box(0,-.41,17.79,9.15,6.23,.52,S.tar);
  for(const h of [0,3.49,6.11])box(0,4.76,18.28,.63,h,.32,S.oak);
  for(let i=-2;i<=2;i++) {
    const x=i*3.48;
    box(x,4.85,2.63,.24,.33,2.86,S.tar);
    box(x,5.01,.11,.18,.39,2.8,S.brass);
    box(x,4.91,2.67,.23,4,1.98,S.iron);
    for(const s of sides)box(x+s*.66,5.04,.12,.17,4,1.97,S.oak);
    box(x,5.03,2.72,.14,5.52,.14,S.brass);
    for(const s of sides) {
      box(x+s*1.47,4.93,.29,.49,0,6.5,S.timber);
      spar(x+s*1.42,5.03,x+s*.75,5.03,2.42,3.13,.29,S.oak);
    }
  }
  // Recessed helm deck and an open rail. Its central bay is low
  // enough for the wheel to read through the guns at Admiralty Pier.
  box(0,3.8,18,2.34,6.43,.41,S.oak);
  for(const s of sides) {
    for(let j=0;j<6;j++){
      const x=s*(1.68+j*1.38);
      box(x,4.69,.24,.26,6.76,1.32,j%5?S.timber:S.tar);
      if(j%5===0)box(x,4.69,.44,.45,8.04,.21,S.brass);
    }
    box(5.05*s,4.68,7.18,.32,7.85,.21,S.brass);
    box(5.05*s,4.69,7.18,.24,7.16,.19,S.timber);
    lamp(k,pos(s*7.82,3.61),2.91,.93,y+6.84);
  }
  box(0,4.63,3.23,.47,6.74,.34,S.tar);
  box(0,4.63,3.31,.49,7.04,.14,S.brass);
  box(0,-3.1,17.9,3.72,6.54,1.44,S.oak);
  box(0,-3.05,17.95,3.96,7.95,.34,S.brass);
  // Wheel socket and axle, visible from the end of the pier.
  box(0,-.32,2.12,1.64,6.7,.84,S.iron);
  box(0,-.29,.75,.9,7.5,3.58,S.timber);
  box(0,.29,.53,1.3,10.08,.61,S.iron);
  wheel(k,pos(0,1.09),a,y+10.4);
  for(const s of sides){
    const x=s*12;
    box(x,-4.26,6,1.48,0,6.58,S.timber);
    box(x,-3.92,6.18,2.15,6.52,.25,S.oak);
    for(let i=0;i<21;i++) {
      const z=4.8-i*.384, h=(i+1)*.317;
      box(x,z,5.84,.396,0,h,S.timber);
      box(x,z,5.74,.409,h-.045,.078,S.oak);
    }
    for(const side of sides) {
      const u=x+side*2.68;
      spar(u,4.92,u,-3.36,.18,6.8,.37,S.tar);
      spar(u,4.92,u,-3.39,1.29,7.91,.26,S.brass);
      for(let i=0;i<=6;i++) box(u,4.8-i*1.36,.22,.24,.28+i*1.095,1.12,S.oak);
    }
    for(const u of [s*5.44,s*8.84,s*14.7]) lamp(k,pos(u,-3.92),3.18,.84,y+6.79);
    // The crown turns in above the wheel. Alternate broken ends
    // with complete ribs, leaving a deep split through the centre.
    const heights=s>0?[15.83,14.93,11.34,12.52]:[15.91,13.84,14.49,10.71];
    for(const [i,h] of heights.entries()) {
      const x=14.11-3.24*i,z=-3.24-.4*i,top=9.61+(h-9.6)*.51;
      const c=i%2?S.timber:S.oak;
      spar(s*x,z,s*(x+.34),z-.4,6.17,9.79,.78,c);
      spar(s*(x+.34),z-.4,s*(x-.32),z-.17,9.63,top,.7,c);
      spar(s*(x-.32),z-.17,s*(x-(h>12?2.56:1.12)),z+.65,top-.17,h-.47,.58,c);
      if(i>0) {
        spar(s*(x-.16),z-.29,s*(x+3.45),z+.03,9.41,9.41,.43,S.tar);
        if(h>12)spar(s*(x-.23),z-.34,s*(x+3.12),z+.01,top-.41,top-.16,.37,S.timber);
      }
    }
    cable(k,pos(11.8*s,-2.76),pos(14.46*s,3.69),y+15.47,y+8.41,.92,.091);
    cable(k,pos(14.69*s,-3.39),pos(5.37*s,-4.49),y+12.7,y+9.46,.82,.083);
    // Two return ribs following the slope of the stair.
    spar(s*14.3,-1.68,s*14.85,.13,4.65,10.99,.68,S.timber);
    spar(s*14.85,.13,s*13.02,1.01,10.99,14.52,.62,S.oak);
    spar(s*14.32,2.86,s*14.93,3.78,1.44,7.81,.77,S.timber);
    spar(s*14.93,3.78,s*13.9,3.95,7.72,10.61,.64,S.oak);
    spar(s*14.67,-3.59,s*14.8,3.78,9.39,7.69,.54,S.brass);
    spar(s*14.3,-4.89,s*14.88,3.86,6.58,1.92,.49,S.iron);
  }
});

// Mast, two cross-trees and the stays that fan out to the channels.
export const mast=made('mast',(k,p,a,base,H,spread=1)=>{
  const r=H/34;
  const pos=(u,v)=>at(p,a,u*r,v*spread);
  k.drum(p,1.19*r,base,1.36*r,S.iron,10,1.02*r);
  k.drum(p,.91*r,base+1.35*r,H*.98-r,S.timber,10,.44*r);
  k.drum(p,2.28*r,base+.58*H,1.04*r,S.tar,10,2.95*r);
  if(!base)solid(k,p,2.39*r,2.39*r);
  for(const f of [.22,.49,.69,.89]) k.drum(p,(1.03-.5*f)*r,base+H*f,.47*r,S.iron,10);
  for(const [f,L] of [[.52,15],[.79,10]]) {
    const l=pos(-L,-.48*L),q=pos(L,.48*L),h=base+H*f;
    plank(k,l,q,f<.6 ? .67*r : .46*r,h-r,h+r,.49*r,S.oak);
    for(const [v,s] of [[l,-1],[q,1]])cable(k,p,v,h+5.81*r,h+s*r,.58*r,.087*r);
  }
  for(const s of sides)for(let i=-1;i<=1;i++) {
    const foot=pos(i*(base?5.15:3.25),s*16.2);
    cable(k,p,foot,base+H*.59,base?base+.2:1.83,.81*r,.082*r);
    if(!base) {
      k.box(foot,.58,.58,0,2.07,S.iron,a);
      solid(k,foot,.59,.59,a);
    }
  }
});

export const portsAlong=made('portsAlong',(k,p,q,y,h,sign=1,count=Math.floor(len(p,q)/5.13))=>{
  const a=angle(p,q);
  for(let i=0;i<count;i++) {
    const t=(i+.5)/count, u=lerp(p,q,t),Y=y+(h-y)*t;
    k.box(u,1.96,.63,Y-.74,1.63,S.tar,a);
    k.box(at(u,a,0,.48*sign),2.1,1.33,Y+.82,.24,S.oak,a);
    barrel(k,u,at(u,a,0,1.63*sign),Y,Y,.34,false);
  }
});

const castle=made('castle',(k,p,a,s)=>{
  const q=at(p,a,43*s);
  k.box(q,19*s,26*s,9.5*s,5.8*s,S.timber,a);
  k.box(q,20*s,27*s,15.24*s,.69*s,S.oak,a);
});
const loft=made('loft',(k,p,a,s,hero,L)=>{
  const pos=(x,z)=>at(p,a,x*s,z*s);
  const pair=([x,w,h],u,v,y)=>sides.map(side=>{
    const [X,Z]=pos(x*u,w*v*side);
    return [X,k.y+y(h)*s,Z];
  });
  // Loft between adjacent pairs. A single triangle fan across the
  // entire rim would bridge the sheer and bury the snapped mainmast.
  for(let i=1;i<L.length;i++){
    const band=(x,w,Y)=>{
      const [l,r]=pair(L[i-1],x,w,Y),[q,v]=pair(L[i],x,w,Y);
      return [l,q,v,r];
    };
    const keel=band(.67,.16,()=>-5.1),bilge=band(.89,.79,()=>-1.34);
    const waist=band(.97,.97,h=>h*.39-.7),rim=band(1,1,h=>h);
    k.shell(keel,bilge.slice(),S.tar);
    k.shell(bilge,waist.slice(),S.iron);
    k.shell(waist,rim,S.timber);
    if(hero) {
      const [x,d,h]=L[i-1],[u,e,y]=L[i],N=Math.ceil((u-x)/1.32);
      for(let j=0;j<N;j++) {
        const pt=t=>[x+(u-x)*t,d+(e-d)*t,h+(y-h)*t];
        const edge=f=>{
          const [l,r]=pair(pt(j/N),1,.99,H=>H+f),[q,v]=pair(pt((j+.96)/N),1,.99,H=>H+f);
          return [l,q,v,r];
        };
        k.shell(edge(-.17),edge(.098),j%3===0?0x937f6a:0xa28b6f);
      }
    }
  }
});

// The low strakes are lofted between corresponding stations to keep
// the sheer line continuous down either flank and over the transom.
function ship(k,p,a,s,hero) {
  // Seen from the arenas the fleet stands tall in the water, and each has settled a little to one side.
  if(k.finished&&!hero) k=k.warp({o:[p[0],0,p[1]],a,scale:[.64,1.08,.6],roll:.16*Math.sin(p[0]),pitch:.05*Math.sin(p[1])});
  const pos=(x,z)=>at(p,a,x*s,z*s);
  const L=[[-55,.7,14],[-46,13.2,11],[-29,22,8.1],[-7,25,8],[16,24,8.04],[36,21,9.6],[48,18.4,10],[55,15.4,10]];
  loft(k,p,a,s,hero,L);
  k.footing(p,65*s,3*s,5.38*s,a);
  k.box(p,72*s,3.6*s,-4*s,11.91*s,S.tar,a,'keel');
  // Deck faces can slope. Record each gun line as a support at its
  // actual height, as well as the deck under the mast and gallery.
  for(let i=1;i<L.length;i++) {
    const [x,w,h]=L[i-1],[X,W,H]=L[i];
    const mid=pos((x+X)/2,0);
    k.fit?.decks.push({y:(h+H)*s/2,P:box2(mid,1.02*(X-x)*s,(W+w)*s,a)});
    // Register the actual loft here: the generic block recorder cannot
    // infer a bearing surface from a shell with a varying sheer.
    k.record(mid,(X-x)*s,(W+w)*s,-1.23*s,(Math.min(h,H)+1.22)*s,a,S.timber,'hull');
    for(const side of sides) {
      const l=pos(x,w*side),q=pos(X,W*side);
      k.record(lerp(l,q,.5),len(l,q),1.82*s,1.92*s,(Math.max(h,H)-2)*s,angle(l,q),S.timber,'strake');
      for(const [v,dh,d,c] of [[1,-.33,.53,S.oak],[.974,-4,.49,S.tar]]) {
        const u=pos(x*v,w*side*v),b=pos(X*v,W*side*v);
        plank(k,u,b,d*s,(h+dh)*s,(H+dh)*s,.52*s,c);
      }
      if(hero){
        const below=Y=>Y*.39-.56;
        plank(k,pos(x*.97,w*side*.97),pos(X*.97,W*side*.97),.46,below(h),below(H),.59,S.oak);
        portsAlong(k,pos(x*.987,w*side*.987),pos(X*.987,W*side*.987),h-2,H-2,side);
        plank(k,l,q,.41,h+1.03,H+1.03,.29,S.oak);
        const n=Math.ceil(len(l,q)/4.83);
        for(let j=0;j<=n;j++) k.box(lerp(l,q,j/n),.38,.38,h-1.33+(H-h)*j/n,2.43,S.timber,a);
      }
    }
  }
  // Surviving foremast, a stump, then the forked stern.
  mast(k,pos(-24,0),a,8*s,30*s,s);
  if(k.finished&&!hero) mast(k,pos(6,0),a,8*s,40*s,s);
  if(k.finished&&hero){mast(k,pos(9,0),a,8*s,38*s,s);mast(k,pos(33,0),a,9*s,27*s,.8*s);}
  k.drum(pos(13,0),1.49*s,7.59*s,4.89*s,S.timber,9,1.23*s);
  k.drum(pos(13,0),1.58*s,10.79*s,.49*s,S.iron,9);
  plank(k,pos(-45,0),pos(-66,0),.94*s,10*s,18*s,.94*s,S.oak);
  cable(k,pos(-65,0),pos(-24,0),18.34*s,36*s,1.96*s,.114*s);
  cable(k,pos(-24,0),pos(13,0),36*s,12.36*s,1.31*s,.11*s);
  if(hero) {
    gallery(k,pos(49,0),a+Math.PI/2,10);
    for(const v of sides){
      for(const x of [-13,3,18]) {
        k.box(pos(x,9*v),7,6,7.91,.62,S.tar,a);
        for(let j=-3;j<=3;j++) k.box(pos(x+j,9*v),.35,6.15,8.47,.26,S.oak,a);
        for(let j=-2;j<=2;j++) k.box(pos(x,9*v+j),6.75,.41,8.47,.25,S.timber,a);
      }
      for(let i=0;i<4;i++) {
        const x=-28+7*i,z=(22+i*.68)*v;
        plank(k,pos(x*.89,z*.77),pos(x,z),.83,-.3,9.69,.78,S.tar);
        if(i===0||i===3)plank(k,pos(x,z),pos(x+1,z-1.37*v),.67,9.42,13.63,.65,S.oak);
      }
      for(const x of [-19,-12,-5,4,11,18,25]) {
        const z=v*(x>12?20.65:21.96),h=x>20?9.23:8.15;
        k.box(pos(x,z),2.33,3.01,h-.39,1.57,S.tar,a);
        barrel(k,pos(x,z-2*v),pos(x,z+3.81*v),h+1.14,h+1.61,.51);
      }
      k.box(pos(44,17*v),14,1.63,9.96,3.48,S.timber,a);
      for(const h of [10.62,13.4])k.box(pos(44,17*v),14.21,1.87,h,.22,S.brass,a);
      for(let j=0;j<5;j++)k.box(pos(39+j*2.5,17.84*v),1.53,.21,10.96,1.98,S.tar,a);
    }
    plank(k,pos(9,2),pos(-9,-18),1.27,8.37,8.16,1.43,S.oak);
    cable(k,pos(13,0),pos(25,22),12.38,10.37,1.57,.188);
    for(const v of sides){
      cable(k,pos(-24,0),pos(37,19*v),25,10,3.5,.109);
      for(let i=0;i<4;i++) {
        const x=29+6*i,z=(22-i*1.6)*v;
        plank(k,pos(x*.91,z*.81),pos(x,z),1.07,.09,10.64,.96,S.tar);
      }
    }
  } else {
    castle(k,p,a,s);
    if(s>.71 || s<.5) {
      mast(k,pos(25,0),a,8.6*s,22*s,.85*s);
      cable(k,pos(-24,0),pos(25,0),35*s,29*s,4.5*s,.15*s);
    } else {
      plank(k,pos(28,0),pos(8,7),1.5*s,8.98*s,23*s,1.3*s,S.tar);
      cable(k,pos(-24,0),pos(8,7),35*s,23*s,6.75*s,.18*s);
    }
  }
  k.c.sea?.shadow(...p,77*s,37*s,-a);
}

export const flagship=(k,p,a)=>ship(k,p,a,1,true);
export const hulk=(k,p,a,s)=>ship(k,p,a,s,false);
