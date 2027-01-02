// One tower, seen first at the far end of the survey line. The 25°
// heel applies to every course, gallery bracket, pane and lightning rod.
import { at, polar, rad } from '../cathedral/blocks.js';
import { made, WORKS } from './made/made.js';
import { S, plank } from './kit.js';
import { inclined, arc, crook } from './outliers-rig.js';

const O=[0,0], side=(a,r)=>polar(O,r,a);

function masonry(b,near) {
  const radius=y=>3.92-.115*y;
  b.drum(O,3.37,0,12.6,S.wall,16,2.1);
  // A well inside the outer wall leaves the windows deeply recessed.
  for(let j=0;j<9;j++) {
    const y=1.4*j;
    for(let i=0;i<16;i++) {
      if((j===5||j===6) && i%4===0 || j===8 && (i===10||i===11)) continue;
      const ring=t=>{
        const r=radius(t), a=i*22.5-11.2;
        return [side(a,r-.67),side(a,r),side(a+22.4,r),side(a+22.4,r-.67)];
      };
      if(b.finished && near && (j===2&&i===6 || j===3&&i===6 || j===4&&i===5 || j===4&&i===10)) {
        // The bitten edges of a blown-out course leave the recessed
        // inner cylinder visible. Keep one jamb and a strip of the sill in bond.
        const l=ring(y), r=ring(y+1.38);
        const mid=(loop,t)=>loop.map(([x,z],i)=>{
          const [u,v]=loop[3-i];
          return [x+(u-x)*t,z+(v-z)*t];
        });
        const broken=mid(l,.32), top=mid(r,.13);
        // Saw a sloping notch through the upper arris.
        b.slab(l,y,.46,S.sand,l);
        b.slab([l[0],l[1],broken[1],broken[0]],y+.46,.92,S.stone,
          [r[0],r[1],top[1],top[0]]);
        continue;
      }
      const block=b.finished ? WORKS.towerCourse(i,j) : (i+3*j)%11 ? S.pale : S.sand;
      b.slab(ring(y),y,1.38,block,ring(y+1.38));
    }
  }
  for(const [r,y,h,c,R] of [[4.18,0,.6,S.stone,4.04],[4.02,.6,.4,S.chalk,3.94],
    [3.54,4.17,.15,S.stone,3.53],[2.77,11.8,.44,S.stone,2.85],
    [2.88,12.23,.37,S.wall,3.04]]) b.drum(O,r,y,h,c,16,R,rad(11.25));
  for(let i=0;i<4;i++) {
    const a=rad(i*90),q=side(i*90,2.42);
    b.box(q,1.05,.28,7,2.8,S.tar,a);
    b.box(side(i*90,3.05),1.48,.4,6.86,.21,S.stone,a);
    if(near) for(const dx of [-.25,.25]) b.box(at(q,a,dx,-.16),.09,.1,6.9,2.93,S.iron,a);
  }
  // Remains of an external ladder bolted to the lee side.
  if(near) {
    for(const x of [-.36,.36]) plank(b,[x,3.77],[x,2.67],.11,2.7,12.35,.16,S.iron);
    for(let i=0;i<19;i++) b.box([0,3.76-.057*i],.86,.14,2.83+i*.5,.09,S.rust);
  }
}

function gallery(b,near) {
  for(let i=0;i<16;i++){
    const a=i*22.5, foot=side(a,2.49), lip=side(a,3.89);
    plank(b,foot,lip,.32,11.27,12.54,.33,S.iron);
    b.box(lip,.12,.13,12.81,i===3 ? .55 : 1.47,S.iron,rad(a));
    if(i===2||i===3) continue;
    for(const h of [13.44,14.13]) b.bar(lip,side(a+22.5,3.89),.14,h,.13,S.rust);
  }
  for(const [r,y,h,c,t] of [
    [4.15,12.53,.32,S.iron,4.24],[4.2,12.84,.22,S.shoal,4.2],
    [2.69,13,.35,S.rust,2.63],[2.52,13.32,2.62,S.shoal,2.41],
    [2.62,15.71,.23,S.rust,2.66],[2.83,15.94,.24,S.iron,2.9],
  ]) b.drum(O,r,y,h,c,16,t);
  for(let i=0;i<12;i++){
    const a=i*30, p=side(a,2.46);
    b.box(p,.17,.23,13.25,2.48,i%3?S.iron:S.rust,rad(a));
    if(near) b.box(side(a+15,2.44),.85,.1,13.88,1.33,S.wall,rad(a+15));
  }
}

const lantern=made('beacon-lantern',(b,near)=>{
  // Muted glass, no bright lamp. The south-east half of the Fresnel
  // lens has fallen out and the approach is visible through the cage.
  for(let i=0;i<12;i++){
    const a=i*30, p=side(a,2.29), q=side(a+30,2.29);
    const torn=i===4||i===5;
    b.box(p,.17,.18,16.12,torn?1.24:4.58,S.iron,rad(a));
    if(!torn&&i!==3) for(const y of [17.32,19.46]) b.bar(p,q,.1,y,.12,S.rust);
    if(!near || i===0||i===1||i>=3&&i<=6||i===11) continue;
    b.drum(side(a,1.29),.121,16.47,3.53,S.iron,8);
    for(let j=0;j<6;j++) {
      const z=16.6+.56*j;
      const r=1.45-.045*(j-2.5)**2;
      b.bar(side(a,r),side(a+30,r),.21,z,.44,j%2?S.shoal:S.wall);
      b.bar(side(a,r+.08),side(a+30,r+.08),.34,z+.35,.13,S.glass);
    }
  }
  b.drum(O,1.72,16.14,.37,S.rust,16,1.48);
  b.drum(O,1.57,19.89,.57,S.iron,16,1.76);
  b.drum(O,2.69,20.44,.23,S.iron,16);
  b.drum(O,2.85,20.66,.22,S.rust,16,2.8);
  const dome=[[20.86,2.69],[21.61,2.35],[22.31,1.56],[22.76,.53]];
  for(let i=0;i<16;i++) {
    const a=i*22.5;
    for(let j=1;j<dome.length;j++){
      const [y,r]=dome[j-1],[Y,R]=dome[j];
      const sector=(u,v)=>[side(a,u-v),side(a,u),side(a+22.5,u),side(a+22.5,u-v)];
      if(i!==5&&i!==6) b.slab(sector(r,.46),y,Y-y,i%3?S.shoal:S.glass,sector(R,.46));
      plank(b,side(a,r),side(a,R),.1,y,Y,.105,S.rust);
    }
  }
  b.drum(O,.65,22.7,.3,S.rust,12,.43);
  b.drum(O,.31,23,.41,S.brass,8,.22);
  crook(b,O,0,[[0,23.36,.16],[.28,23.93,.14],[.04,24.5,.043]],.13,S.tar);
});

const foot=made('tower-foot',()=>{});
export function tower(k,p,a=0,near=true) {
  if(near) foot(k,p,a);
  k.footing(p,10,10,4,a);
  k.box(p,10,10,0,.67,S.wall,a);
  k.drum(p,5,.6,.75,S.stone,12,4.75,a);
  k.drum(p,4.73,1.34,1.12,S.pale,12,3.84,a);
  const b=inclined(k,p,a,.87,rad(25));
  masonry(b,near);
  if(k.finished&&near) WORKS.towerBands(b);
  gallery(b,near);
  lantern(b,near);
  for(const s of [-1,1]) for(const x of [-3.95,0,3.95]){
    const heel=at(p,a,x,s*4.55), head=at(p,a,x*.54+1.96,s*(x?2.3:3.1));
    k.box(heel,.91,.7,.56,.72,S.wall,a);
    plank(k,heel,head,.45,.94,x<0?6.62:4.81,.62,S.timber);
  }
}

// A vertical wheel of prismatic ridges. The depot has intact pieces on
// their racks. Its shattered counterpart frames the view back at the exit.
export const fresnel=made('fresnel',(k,p,a,y,r,broken=false)=>{
  arc(k,p,a,y,r,.11*r,.24*r,S.iron,0,360,32);
  arc(k,p,a,y,.96*r,.047*r,.29*r,S.brass,0,360,32);
  for(let i=0;i<8;i++) {
    if(broken && [1,2,4,5].includes(i)) continue;
    for(let j=0;j<5;j++) {
      if(broken && j<3-i%2) continue;
      const R=(.3+j*.15)*r;
      arc(k,p,a,y,R,.15*r,(.28-.033*j)*r,j%2?S.glass:S.shoal,i*45,i*45+45,4);
      arc(k,p,a,y,R,.033*r,(.32-.033*j)*r,S.foam,i*45,i*45+45,4);
    }
  }
  if(!broken) arc(k,p,a,y,.157*r,.151*r,.315*r,S.foam,0,360,16);
  for(const s of [-1,1]) {
    const q=at(p,a,s*.83*r);
    k.box(q,.1*r,.27*r,y-.05*r,.125*r,S.rust,a);
    k.bar(q,at(p,a,s*r),.28*r,y-.064*r,.13*r,S.brass);
  }
  // The annulus has a matching polygon of narrow bearing surfaces.
  for(let i=0;i<32;i++) {
    const t=rad((i+.5)*11.25), q=at(p,a,r*.95*Math.cos(t));
    k.record(q,.193*r,.24*r,y+r*.95*Math.sin(t)-.065*r,.13*r,a,S.iron,'lens rim',t+rad(90));
  }
});
