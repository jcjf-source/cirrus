// Colonnades, dial instruments and ornamental paving of the western track.
// Build the spandrel separately so neighbours can share a single shaft.
import { H, at, polar, angle, len, lerp, rad, solid, column, hoop, armillary, motion } from './kit.js';

export const sides=[-1,1];
export const line=(p,q,n)=>Array.from({length:n+1},(_,i)=>lerp(p,q,i/n));
export const curve=(p,r,start,end,n)=>Array.from({length:n+1},(_,i)=>polar(p,r,start+(end-start)*i/n));

// The depth of the arch can grow to the full depth of a covered aisle.
// The near and far reveals project the same distance from the wall.
export function lintel(k,p,q,h,r=.8,d=1.74,col=H.pale) {
  const L=len(p,q),a=angle(p,q),m=lerp(p,q,.5),w=L/2;
  const R=w-r*.82, spring=h-R-Math.min(1.62,h*.15);
  const n=12;
  for(let i=0;i<n;i++){
    const u=Math.PI*i/n,v=Math.PI*(i+1)/n;
    const l=-Math.cos(u)*R,t=-Math.cos(v)*R;
    k.section(m,a,[[l,spring+Math.sin(u)*R],[t,spring+Math.sin(v)*R],[t,h],[l,h]],d,col);
  }
  for(const s of sides) {
    const end=at(m,a,s*(w+R)/2);
    k.box(end,w-R+.012,d,spring,h-spring,col,a);
  }
  hoop(k,m,spring,R+.19,.234,d+.16,H.marble,a,-90,90,n);
  hoop(k,m,spring,R+.26,.071,d+.19,H.brass,a,-90,90,n);
  k.section(m,a,[[-.39,h-.21],[.39,h-.21],[.235,spring+R-.26],[-.235,spring+R-.26]],d+.38,H.white);
  k.box(m,L+.12,d+.28,h-.56,.17,H.stone,a);
  k.box(m,L+.09,d+.31,h-.35,.125,H.brass,a);
  k.box(m,L+.21,d+.58,h-.224,.29,H.marble,a);
  return spring;
}

export function arcade(k,pts,h=10,r=.77,d=1.85) {
  let y;
  for(let j=1;j<pts.length;j++){
    const s=lintel(k,pts[j-1],pts[j],h,r,d);
    if(j===1)column(k,pts[0],s+.05,r,0,angle(pts[0],pts[1]));
    column(k,pts[j],Math.max(y??s,s)+.055,r,0,angle(pts[j-1],pts[j+1]??pts[j]));
    y=s;
  }
}

// A freestanding cut end, showing the concentric courses in a broken bay.
export function broken(k,p,a,h,reach=3.6,d=2) {
  const cy=h-reach-1.32,m=at(p,a,reach);
  hoop(k,m,cy,reach+.56,.86,d,H.pale,a,-90,-26,7);
  hoop(k,m,cy,reach-.25,.18,d+.18,H.white,a,-90,-24,7);
  hoop(k,m,cy,reach+.56,.1,d+.12,H.brass,a,-90,-32,6);
  k.section(p,a,[[-.52,h-1.01],[.02,cy],[.98,cy+reach*.74],[2.49,h-.9],[2.06,h]],d,H.stone);
  k.box(at(p,a,.79),2.95,d+.28,h-.23,.285,H.marble,a);
  k.box(at(p,a,.29),1.11,d+.041,h-1.19,.99,H.stone,a);
  k.box(at(p,a,-.27),.5,d+.08,cy-.11,h-cy-.89,H.pale,a);
}

// Toothed pedestal, sized for the instrument carried on its top plate.
export function plinth(k,p,r,h=1.24,n=12,y=0,a) {
  for(const [v,b,t,c,R=v] of [[1,0,.19,H.stone],[.976,.19,.15,H.pale,.91],[.87,.34,.43,H.slate],
      [.91,.75,.1,H.brass],[.96,.85,.15,H.marble]])
    k.drum(p,r*v,y+h*b,h*t,c,n,r*R,a??Math.PI/n);
  if(!y) {
    k.box(p,2*r,2*r,0,.137,H.base,a);
    solid(k,p,2*r,2*r,a);
  }
}

export function globe(k,p,r=2.8,h=2.4,a=0,turn=false) {
  plinth(k,p,r*.87,h,8);
  k.drum(p,r*.38,h,.5,H.bronze,10,r*.22);
  const y=h+.38+r,draw=()=>armillary(k,p,y,r,a,H.gold);
  if(turn)motion(k,p,y,0,'turn',.16,draw);else draw();
}

// Small rail sections along the high balconies. They never cross a path.
export function rail(k,p,q,y,h=.87,a=angle(p,q)) {
  const l=len(p,q),n=Math.ceil(l/.69);
  k.bar(p,q,.39,y,.17,H.pale);
  k.bar(p,q,.32,y+h-.15,.17,H.marble);
  for(let i=0;i<=n;i++){
    const w=i===0||i===n?.34:.156;
    k.box(lerp(p,q,i/n),w,w,y+.11,h-.18,H.white,a);
  }
}

// A compass rose is a floor inlay, never an upstanding obstacle.
export function rose(k,p,r=4,n=8,deg=0) {
  for(const [size,w,col,y] of [[1,.031,H.bronze,.029],[.83,.014,H.brass,.031],[.39,.022,H.brass,.033]])
    k.ring(p,r*size,r*w,y,.004,col,0,360,n*3);
  for(let i=0;i<n;i++) {
    const a=deg+i*360/n,t=polar(p,r*(i%2?.66:.92),a);
    const l=polar(p,r*.3,a-102/n),m=polar(p,r*.176,a),q=polar(p,r*.3,a+102/n);
    k.slab([l,m,t],.037,.006,H.brass);
    k.slab([m,q,t],.037,.006,H.bronze);
  }
  k.drum(p,r*.15,.035,.007,H.bronze,12);
  k.drum(p,r*.098,.042,.003,H.brass,12);
}

// Coordinates along and across the exposed part of a crossing. Keep the
// offsets relative to the lip when an approach is cut at an oblique angle.
export function roadFrame(b) {
  const a=angle(b.A,b.C),L=b.s1-b.s0;
  return {a,L,pt:(d=0,v=0)=>at(b.A,a,b.s0+d,v),y:b.parts[0][2],h:b.parts.at(-1)[3]};
}

export function pier(k,p,y,h,w=3.6,d=w,a=0) {
  k.box(p,w,d,y,h,H.stone,a);
  for(const [low,high,breadth,col] of [[0,.53,.78,H.pale],[.52,.79,.49,H.brass],
    [h-.97,h-.63,.47,H.brass],[h-.62,h,.86,H.marble]])
    k.box(p,w+breadth,d+breadth,y+low,high-low,col,a);
  for(const s of sides) {
    k.box(at(p,a,0,s*(d/2+.025)),w*.72,.072,y+1.05,h-2.32,H.seam,a);
    k.box(at(p,a,0,s*(d/2+.078)),w*.64,.085,y+1.31,h-2.83,H.pale,a);
  }
  if(!y)solid(k,p,w+.8,d+.8,a);
}
// Low-relief gear medallions. These thin inlays have one visible face
// and no underside. Their bearings sit below the standing witnesses.
export function seal(k,p,r,teeth=16) {
  const ring=(outer,inner,c,y,n=teeth*2)=>{
    for(let i=0;i<n;i++){
      const f=(j,d)=>{const [x,z]=polar(p,r*d,j*360/n);return [x,k.y+y,z];};
      k.batch.face([f(i,outer),f(i,inner),f(i+1,inner),f(i+1,outer)],c);
    }
  };
  ring(1,.976,H.bronze,.033);
  ring(.777,.68,H.brass,.034);
  ring(.687,.653,H.bronze,.035);
  for(let j=0;j<teeth;j++){
    const t=360*j/teeth;
    k.box(polar(p,.802*r,t),r*2.72/teeth,.121*r,.033,.003,H.brass,rad(t));
  }
  for(let i=0;i<4;i++)k.box(p,1.35*r,.061*r,.035,.003,H.bronze,rad(45*i));
  k.drum(p,.19*r,.036,.004,H.brass,12);
  k.drum(p,.108*r,.04,.004,H.bronze,10);
}
