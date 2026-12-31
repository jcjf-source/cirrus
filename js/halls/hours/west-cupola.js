// The canopy is an ellipsoid cut back to its meridian ribs. Each
// surviving panel uses the same section, including the ragged ends.
import { H, at, polar, rad, rod, hoop, motion, wheel, armillary, glass, gear } from './kit.js';
import { sides, plinth, seal } from './west-arcades.js';
import { pendant, outcrop } from './metalwork.js';

export const spring=16.48, radius=30.84;
const height=t=>spring+17.41*Math.cos(rad(t));
const site=(o,deg,t)=>polar(o,radius*Math.sin(rad(t)),deg);

// Tall hourglasses seat directly in the stone buttresses at the rim.
// Nothing at player height projects beyond the three metre socket.
export function standard(k,q,a,fill,broken){
  k.drum(q,3,0,.137,H.base,16);
  k.stop(Array.from({length:16},(_,j)=>polar(q,3,j*22.5)));
  plinth(k,q,2.71,1.53,12,.137,a);
  glass(k,q,1.66,14.16,2.72,fill,a);
  k.drum(q,2.79,15.82,.54,H.bronze,24,2.96);
  k.drum(q,3.02,16.36,.24,H.brass,24);
  k.drum(q,2.62,16.6,.51,H.dark,24,1.91);
  k.drum(q,1.94,17.11,.18,H.brass,24);
  for(let i=0;i<12;i++){
    const t=a+rad(i*30);
    k.box(at(q,t,2.906),.167,.28,15.86,.4,H.gold,t);
    k.box(at(q,t,2.62),.13,.23,.64,.46,H.brass,t);
  }
  if(broken){
    for(const s of sides)
      k.box(at(q,a,s*.94),.43,.43,17.25,s<0?1.34:.67,H.stone,a);
    wheel(k,q,17.78,1.86,a,16,H.bronze);
    return;
  }
  k.drum(q,1.62,17.29,.58,H.stone,12,.98);
}

// The diagonal webs end at a cast shoe. Each pair of wheels has an
// axle passing straight through that rib, normal to its vertical plane.
export function rib(k,p,deg,stop,works) {
  const a=rad(deg),pt=t=>site(p,deg,t);
  for(let t=90;t>stop;t-=6){
    const v=Math.max(stop,t-6);
    rod(k,pt(t),pt(v),height(t),height(v),1.42,H.pale,1.74);
    rod(k,pt(t),pt(v),height(t)-.56,height(v)-.56,.39,H.bronze,1.81);
    for(const s of sides)rod(k,at(pt(t),a,s*.89),at(pt(v),a,s*.89),
      height(t),height(v),.34,H.brass,.17);
    if((90-t)%18===0)k.box(pt(t),2.21,1.12,height(t)-.82,1.69,H.bronze,a);
  }
  const q=pt(stop);
  k.box(q,2.11,1.39,height(stop)-.79,1.64,H.brass,a);
  if(stop>14){
    for(const s of sides)rod(k,at(q,a,s*.55),at(pt(stop-(s>0?4:7)),a,s*.55),
      height(stop),height(stop-(s>0?4:7)),.28,H.iron);
  }
  if(!works)return;
  for(const [t,r,n] of [[69,3.29,20],[46,4.16,26],[26,2.99,18]]){
    if(t<=stop+6)continue;
    const q=pt(t),y=height(t),d=s=>at(q,a,s*1.53);
    rod(k,d(-1),d(1),y,y,.73,H.iron);
    motion(k,q,y,a+Math.PI/2,'spin',(t===46?-3.6:3.6)/n,()=>{
      for(const s of sides)wheel(k,d(s),y,r,a+Math.PI/2,n,H.bronze);
    });
  }
}

// Narrow coffered remnants over the fan. Cut the bays off at different
// latitudes but key the end of each stone into both adjacent ribs.
export function coffers(k,p,l,r,cut){
  function point(a,t,h) {
    const [x,z]=site(p,a,t);
    return [x,k.y+height(t)+h,z];
  }
  function block(l,r,t,u,b,w,c){
    const layer=h=>[point(l,t,h),point(l,u,h),point(r,u,h),point(r,t,h)];
    k.shell(layer(b),layer(b+w),c);
  }
  const n=Math.ceil((r-l)/6),delta=(r-l)/n;
  for(let i=0;i<n;i++){
    const a=l+delta*i;
    for(let t=14;t<cut;t+=8){
      const c=i%2?H.stone:H.pale;
      block(a,a+delta,t,t+8,-.12,.46,c);
      block(a+.45,a+delta-.45,t+.75,t+7.25,-.22,.105,H.base);
      block(a+.75,a+delta-.75,t+.99,t+7.01,.339,.085,H.marble);
    }
  }
}

export function orrery(k,p){
  const y=spring+16.41;
  for(const [r,w,d,h,col] of [[8.37,1.69,0,.8,H.bronze],[8.64,1.76,.79,.24,H.brass],
    [7.26,.42,-.19,.19,H.brass]])k.ring(p,r,w,y+d,h,col,0,360,56);
  for(let i=0;i<36;i++){
    const q=polar(p,7.42,i*10);
    k.bar(q,polar(p,7.42,i*10+10),.46,y-.25,.37,H.brass);
    if(i%6===0)rod(k,q,p,y+.26,y-.45,.23,H.brass);
  }
  k.drum(p,1.31,y-1.13,.81,H.bronze,16);
  k.drum(p,.67,y-1.76,.69,H.gold,16);
  const centre=y-7.03;
  motion(k,p,centre,0,'turn',.21,()=>armillary(k,p,centre,6.07,.61,H.gold));
  k.drum(p,.61,y-.41,2.23,H.iron,12);
  motion(k,p,y+1.12,0,'turn',-.096,()=>gear(k,p,y+1.12,6.47,42,H.bronze));
}

// Quiet stone engraving inside the fight. The deeper tiles, dark
// bronze and the spill all lie outside the forty metre diameter.
export function hours(k,p) {
  const band=(r,w,col,y)=>k.ring(p,r,w,y,.005,col,0,360,96);
  for(const r of [3.82,5.31,9.11,10.51,14.09])band(r,.15,H.seam,.025);
  for(let j=0;j<12;j++){
    const t=j*30;
    const l=polar(p,4.06,t-12),r=polar(p,4.06,t+12),tip=polar(p,8.88,t);
    k.slab([l,tip,r],.024,.005,0xcac4b5);
    k.bar(polar(p,10.61,t),polar(p,14.11,t),.117,.028,.004,H.seam);
    k.ring(p,27.57,6.74,.018,.004,j%2?H.marble:0xd6d0c2,t-14.79,t+14.79,10);
    k.bar(polar(p,20.42,t+15),polar(p,27.54,t+15),.31,.024,.006,H.bronze);
    if(j)seal(k,polar(p,24.14,t),2.51,18);
  }
  for(const [r,w,y,col] of [[20.88,.78,.024,H.bronze],[20.41,.11,.031,H.brass],
    [27.94,.44,.025,H.bronze],[28.19,.12,.025,H.brass]])band(r,w,col,y);
  outcrop(k,p,k.part.outline,-2.31,25.43);
  for(const d of [-121,-74,20,92]){
    const p2=polar(p,33.2,d),q=polar(p,37,d);
    k.box(p2,2.13,2.75,-5.66,5.66,H.stone,rad(d));
    k.bar(p2,q,1.93,-1.7,.62,H.bronze);
    rod(k,p2,q,-5.23,-1.45,.7,H.stone,1.23);
    pendant(k,q,-1.52,10.41,1.56,rad(d));
  }
}
