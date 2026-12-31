// Timberwork shared by the wrecks and survey crew.
import * as T from '../../three.js';
import { made } from './made/made.js';
import { stone } from '../fit.js';
import { at, angle, box2, len, lerp, rad } from '../cathedral/blocks.js';
import { S, cable, plank } from './kit.js';

export function solid(k,p,w,d,h,c,a=0) {
  k.box(p,w,d,0,h,c,a);
  k.stop(box2(p,w,d,a));
}

// Extend the block kit into a pitched frame. Both rendering and fit use
// the same rigid transform. Positive heel sends the crown to local right.
export function inclined(k,p,a,y,heel) {
  const b=Object.create(k), m=new T.Matrix4().makeRotationY(-a);
  m.multiply(new T.Matrix4().makeRotationZ(-heel)).setPosition(p[0],k.y+y,p[1]);
  const pos=q=>new T.Vector3(...q).applyMatrix4(m).toArray();
  b.y=0;
  b.v=(q,h)=>pos([q[0],h,q[1]]);
  b.shell=(P,Q,c)=>k.shell(P.map(pos),Q.map(pos),c);
  b.record=(o,w,d,h,H,A,tone,what='timber',tilt=0)=>{
    if(!k.fit) return;
    const r=new T.Matrix4().makeRotationFromEuler(new T.Euler(0,-A,tilt,'YXZ')).premultiply(m);
    stone(k.fit,[-w/2,-H/2,-d/2],[w/2,H/2,d/2],r.elements,pos([o[0],h+H/2,o[1]]),
      {what,tone,of:k.part.id+'-'+k.fit.stones.length});
  };
  return b;
}

// An upright annular sector. Leave real gaps in the lens and shutter.
export function arc(k,p,a,y,r,w,d,c,lo=0,hi=360,n=24) {
  const v=(t,R)=>[R*Math.cos(rad(t)),y+R*Math.sin(rad(t))];
  for(let i=0;i<n;i++){
    const u=lo+(hi-lo)*i/n,t=lo+(hi-lo)*(i+1)/n;
    k.section(p,a,[v(u,r-w),v(u,r),v(t,r),v(t,r-w)],d,c);
  }
}

// Crooked timber running in a vertical plane. Each joint is mitred
// against the next. Use the last, narrowing segment for a split end.
export const crook=made('crook',(k,p,a,path,depth,color=S.timber)=>{
  const ends=path.map(([u,y,w],i)=>{
    const m=path[Math.max(0,i-1)], n=path[Math.min(i+1,path.length-1)];
    const b=angle(m,n)+Math.PI/2;
    return [at([u,y],b,-w/2),at([u,y],b,w/2)];
  });
  for(let i=1;i<ends.length;i++){
    const [l,r]=ends[i-1],[x,z]=ends[i], m=path[i-1], n=path[i];
    k.section(p,a,[l,x,z,r],depth,color);
    const mid=lerp(m,n,.5), w=Math.max(m[2],n[2]);
    k.record(at(p,a,mid[0]),len(m,n),depth,mid[1]-w/2,w,a,color,'timber',angle(m,n));
  }
});

export const cage=made('cage',(k,p,y,s=1)=>{
  const ring=(r,h,w,c,t=r)=>k.drum(p,r*s,y+h*s,w*s,c,8,t*s);
  ring(.19,0,.24,S.iron,.48);
  ring(.51,.22,.095,S.brass);
  ring(.34,.31,.75,S.amber,.37);
  for(let i=0;i<8;i++) k.drum(at(p,rad(45*i),.41*s),.036*s,y+.26*s,.84*s,S.tar,5);
  ring(.51,1.04,.12,S.brass);
  ring(.51,1.16,.32,S.iron,.18);
  ring(.2,1.45,.17,S.brass,.09);
});

export const buoy=made('buoy',(k,p,r=1)=>{
  const y=k.c.water-k.y;
  k.footing(p,.16,.16,6.5);
  k.drum(p,r*1.06,y-1.3,1.54,S.tar,10,r);
  k.drum(p,r*.97,y+.2,.45*r,S.rust,10,r*.6);
  k.drum(p,r*.65,y+.2+.44*r,.16*r,S.iron,10);
  cage(k,p,y+.2+.6*r,1.24*r);
});

// A rack of concave frames cut from one hull. Its ends curl up, the
// keel and two strakes still tie the frames together. Local +Z is open.
export const ribs=made('torn-ribs',(k,p,a,n,s=1,broken=0)=>{
  const l=(n-1)*1.24*s;
  const path=[[0,0,1.2],[.58,2.35,1.03],[2.28,4.4,.86],[4.6,5.9,.67],[5.6,6.27,.14]];
  const pt=(i,v=0)=>at(p,a,i*2.48*s-l,v*s);
  const far=pt(n-1);
  k.bar(pt(0),far,2.2*s,0,.62*s,S.tar);
  k.bar(pt(0),far,1.62*s,.59*s,.58*s,S.timber);
  k.stop(box2(p,2*l+1.25*s,2.65*s,a));
  for(let i=0;i<n;i++) {
    const foot=pt(i), lift=1+Math.pow(i/(n-1)-.5,2)*1.1;
    const end=broken&(1<<i)?3:5;
    crook(k,foot,a+rad(90),path.slice(0,end).map(([u,y,w])=>[u*s,(y*lift+.38)*s,w*s]),.79*s,i%3?S.timber:S.oak);
    k.box(foot,1.26*s,2.6*s,0,.39*s,S.iron,a);
  }
  k.bar(pt(0,.24),pt(n-1,.24),.33*s,1.26*s,.53*s,S.oak);
  k.bar(pt(0,.34),pt(n-1,.34),.35*s,1.86*s,.44*s,S.timber);
});

// Loose triangle of shrouds. The snapped spar and its yard are one
// tilted assembly with independent taut lines running to deck cleats.
export function spar(k,p,a,h,lean,cloth=false) {
  const s=h/13, b=inclined(k,p,a,0,rad(lean));
  const tip=(u,v)=>at(p,a,u*Math.cos(rad(lean))+v*Math.sin(rad(lean)));
  const up=(u,v)=>v*Math.cos(rad(lean))-u*Math.sin(rad(lean));
  solid(k,p,2.25*s,2.2*s,.6*s,S.tar,a);
  b.drum([0,0],.62*s,0,h,S.timber,10,.26*s);
  for(const i of [1,3,8,11]) b.drum([0,0],(.69-i*.023)*s,i*s,s*.22,S.iron,10);
  b.box([0,.35*s],12*s,.4*s,8.18*s,.38*s,S.oak);
  b.drum([0,0],.38*s,h-.48*s,.5*s,S.iron,8);
  for(const sign of [-1,1]){
    const cleat=at(tip(sign*5.27*s,8.35*s),a,0,.35*s);
    cable(k,tip(0,h-.4*s),cleat,up(0,h-.4*s),up(sign*5.27*s,8.35*s),.29*s,.085*s);
    b.box([sign*5.27*s,.35*s],.23*s,.56*s,8.09*s,.54*s,S.iron);
    if(!cloth || sign<0) continue;
    for(let i=0;i<6;i++){
      const u=(.49+.76*i)*s,t=8.33*s,w=.78*s,bottom=(3+i*.42+(i%2 ? .13 : 0))*s;
      b.section([0,.46*s],0,[[u,t],[u+w,t],[u+w*.95,bottom+.3*s],[u,bottom]],.072*s,i%2?S.shoal:S.sand);
    }
  }
}

export const hatch=made('hatch',(k,p,a,s=1)=>{
  k.box(p,6.22*s,4.3*s,.015,.13,S.timber,a);
  k.box(p,5.76*s,3.77*s,.134,.03,S.tar,a);
  for(let i=-6;i<=6;i++) k.box(at(p,a,i*.42*s),.12*s,3.83*s,.155,.058,S.oak,a);
  for(let j=-4;j<=4;j++) k.box(at(p,a,0,j*.42*s),5.8*s,.1*s,.163,.06,S.oak,a);
  for(const d of [-1,1]) k.box(at(p,a,d*2.99*s),.29*s,4.31*s,.14,.14,S.iron,a);
});

// An old runner remains wedged between the ribs. The ends rise clear of
// the water, the middle still sits on the shoal. Use this under the
// wider wrecks so their grounded keels don't read as little square rafts.
export const skid=made('skid',(k,p,a,s,paired=false)=>{
  const pt=(x,z)=>at(p,a,x*s,z*s);
  const pos=pt(0,1.76);
  k.footing(p,15.6*s,1.49*s,2.7,a);
  const corners=[[-11,1.32],[-8,-.93],[4,-1.26],[9,-.24],[10.98,1.1],[7.6,3.52],[-6,4.4],[-10,2.86]];
  const loop=(u,v)=>corners.map(([x,z])=>pt(x*u,z*v));
  k.slab(loop(1.08,1.17),-1.2,1.17,S.shoal,loop(1,1));
  k.slab(loop(1,1),-.08,.29,S.tar,loop(.93,.94));
  for(let i=-4;i<=4;i++) k.box(pt(i*1.75,1.38),1.69*s,(4.7-.116*i*i)*s,.18,.16,S.timber,a);
  for(const sign of [-1,1]){
    plank(k,pt(6.87*sign,.86),pt(11.5*sign,1.17),.66*s,.04,2.68*s,.59*s,S.timber);
    plank(k,pt(5*sign,1.41),pt(9.8*sign,1.45),.28*s,.08,1.29*s,.26*s,S.oak);
  }
  if(paired){
    for(const [i,h] of [[-3,2.34],[-2,2.67],[0,3.19],[1,2.57],[2,1.36],[3,2.88]]){
      crook(k,pt(2.1*i,3.25),a-rad(90),[[0,.05,.58*s],[-.6*s,1.1*s,.66*s],
        [-.4*s,h*s,.53*s],[.32*s,(h+.58)*s,.072*s]],.42*s);
    }
    k.bar(pt(-7.2,3.9),pt(7.2,3.9),.32*s,.91*s,.47*s,S.timber);
  }
  k.c.sea?.shadow(...pos,7.9*s,6.83*s);
});

export const coils=made('coils',(k,p,s=1)=>{
  for(let i=0;i<4;i++) {
    const q=at(p,rad(i*63),.05*s);
    k.ring(q,(.54+i*.17)*s,.132*s,.018,.119*s,i===3?S.timber:S.sand,-37-i*12,250+i*16,20);
  }
});

// A stranded bow bears on its keel, with salt rising between the timbers.
// The submerged support stays narrower than the keel at the waterline.
export const keelbed=made('keelbed',(k,p,a,s)=>{
  k.footing(p,.93*s,5.7*s,3,a);
  const loop=(w,d)=>Array.from({length:9},(_,i)=>{
    const b=rad(40*i), r=(i%2 ? .86 : 1)*s;
    return at(p,a,Math.cos(b)*w*r,Math.sin(b)*d*r);
  });
  k.slab(loop(5.4,5.9),-1.33,1.21,S.shoal,loop(4.01,4.71));
  k.slab(loop(4.03,4.72),-.13,.31,S.wall,loop(2.33,3.18));
  k.c.sea?.shadow(...p,4.8*s,4.8*s);
});
