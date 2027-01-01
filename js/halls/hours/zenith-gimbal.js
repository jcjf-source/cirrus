// Noon, seen from behind. The fixed horizon is read from below, while
// the brass earth, its meridians and its tilted ecliptic turn together.
import { H, at, rad, rod, hoop, motion, turn } from './kit.js';
import { both } from './east-frame.js';

const half=Math.PI/2;

function earth(k,p,y){
  // The bands of the casting share one spherical surface. Leave a hole
  // at each pole for the spindle collars to pass through.
  const r=2.53,latitude=[-81,-75,-69,-63,-57,-51,-45,-39,-33,-27,-24,-22,-16,-10,-5,
    -2,2,5,10,16,22,24,27,33,39,45,51,57,63,69,75,81];
  const rows=latitude.map(t=>{
    const c=t===-2?H.gold:t===-24||t===22?H.bronze:H.brass;
    return [r*Math.sin(rad(t)),r*Math.cos(rad(t)),c];
  });
  turn(k,p,y,rows,48,0,y);
  k.record(p,r*2,r*2,y-r,r*2,0,H.brass,'earth');
  const point=(bearing,j)=>{
    const [h,R]=rows[j],[x,z]=at(p,bearing,R+.006);
    return [x,k.y+y+h,z];
  };
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    for(let j=1;j<rows.length;j++){
      if(latitude[j]===2)continue;
      const strip=[point(a-.009,j-1),point(a-.009,j),point(a+.009,j),point(a+.009,j-1)];
      k.batch.face(strip,i%3?H.bronze:H.gold,1,'smooth');
    }
  }
  for(const s of both){
    const profile=[[2.366,.79,H.bronze],[2.469,.67,H.gold],[2.546,.66,H.brass],
      [2.632,.413,H.bronze],[2.83,.311,H.brass],[2.91,.412,H.gold],[3.02,.412,H.brass],[3.123,.147]];
    if(s<0)profile.reverse();
    turn(k,p,y,profile.map(([h,w,c],i)=>[h*s,w,s>0?c:profile[i+1]?.[2]]),16);
    rod(k,p,at(p,0,s*6.93),y,y+s*2.21,.172,H.brass);
  }
}

// Calibrate the narrow outside edge of a ring. The engraved field and
// its divisions share the tilt of the casting even at the pole.
function limb(k,p,y,a,lean,r,w,d,metal,n=120){
  hoop(k,p,y,r,w,d,metal,a,0,360,68,lean);
  hoop(k,p,y,r+.009,.049,d*.62,H.ink,a,0,360,68,lean);
  const c=Math.cos(lean),s=Math.sin(lean);
  const point=(t,b)=>{
    const u=(r+.015)*Math.sin(t),v=(r+.015)*Math.cos(t);
    const [x,z]=at(p,a,u,v*s+b*c);
    return [x,k.y+y+v*c-b*s,z];
  };
  for(let i=0;i<n;i++){
    const t=i*2*Math.PI/n,w=i%5?.005:.011,h=d*(i%5?.168:.266);
    k.batch.face([point(t-w,-h),point(t-w,h),point(t+w,h),point(t+w,-h)],H.gold,1,'smooth');
  }
}

// The fixed upper pin terminates well outside the swept sphere. The
// pointed drop below the southern pole marks the true centre of XIII.
export function suspension(k,p,crown) {
  const y=crown-12.18,top=y+9.02;
  k.drum(p,1.26,top-.24,crown-top+.24,H.bronze,16);
  for(const s of both)rod(k,at(p,0,s*4.36),p,crown-.64,top,.59,H.brass);
  k.drum(p,1.74,top+.09,.48,H.brass,20);
  k.drum(p,2.06,top+1.34,.61,H.iron,20);
  turn(k,p,top,[[.06,1.321,H.bronze],[.17,1.896,H.gold],[.297,1.816,H.brass],[.596,1.65,H.bronze],
    [.839,1.416,H.bronze],[1.237,1.666,H.gold],[1.469,2.112,H.brass],[1.668,2.136,H.bronze],[1.837,1.931]],20);
  limb(k,p,y,half,0,9.02,.51,.66,H.bronze);
  hoop(k,p,y,9.76,.55,.67,H.bronze,0,0,360,68,half);
  limb(k,p,y,0,half,10,.25,.83,H.brass,180);
  hoop(k,p,y,9.327,.174,.862,H.gold,0,0,360,68,half);
  for(let i=0;i<36;i++){
    const t=i*10;
    hoop(k,p,y,10.21,.91,.89,i%3?H.brass:H.gold,0,t-.73,t+.73,2,half);
  }
  rod(k,p,p,y-8.79,y+8.79,.32,H.brass);
  for(const s of both){
    k.drum(p,.74,y+s*7.84-.41,.82,H.gold,12);
    const q=at(p,0,0,s*9.1);
    rod(k,at(p,0,0,s*8.7),at(p,0,0,s*9.6),y,y,.56,H.gold);
    hoop(k,q,y,.73,.72,.44,H.brass,0,0,360,16);
    const outer=at(p,0,0,s*10.072);
    hoop(k,outer,y,.824,.633,.391,H.bronze,0,0,360,20);
    hoop(k,outer,y,.731,.096,.464,H.gold,0,0,360,20);
    const facet=Array.from({length:8},(_,i)=>[.398*Math.cos(i*Math.PI/4),y+.398*Math.sin(i*Math.PI/4)]);
    k.section(outer,0,facet,1.202,H.brass);
  }
  turn(k,p,y,[[-10.33,.014,H.gold],[-9.346,.298,H.bronze],[-9.129,.631,H.brass],
    [-8.971,.802,H.gold],[-8.826,.823,H.bronze],[-8.416,.61,H.brass],[-8.217,.426]],16);
  motion(k,p,y,0,'turn',.123,()=>{
    for(const a of [0,half])limb(k,p,y,a,0,7.22,.51,.6,H.brass);
    limb(k,p,y,0,-.91,6.42,.38,.43,H.bronze);
    for(const s of both)rod(k,p,at(p,0,6.97*s),y,y,.29,H.gold);
    earth(k,p,y);
  });
}

// Two opposed scrolls are raised from the iron web of each arch panel.
// Take the tangent at every bend so the little arrises catch the light.
export function scrolls(k,p,y,r,t){
  const R=r-1.26*r/31,d=1.61*r/31;
  const path=[[.24,-.196,.083],[.58,-.472,.116],[.967,-.563,.112],[1.294,-.47,.097],
    [1.514,-.25,.089],[1.564,.04,.088],[1.491,.3,.081],[1.27,.486,.076],
    [1.019,.529,.066],[.821,.45,.061],[.717,.271,.05],[.743,.11,.044],
    [.868,.006,.049],[1.024,.021,.067],[1.11,.137,.081]];
  for(const s of both){
    const rows=path.map(([x,h,w],i)=>{
      const [l,u]=path[Math.max(i-1,0)],[v,q]=path[Math.min(path.length-1,i+1)];
      const m=w/Math.hypot(v-l,q-u);
      return [-1,0,1].map(b=>{
        const a=t+s*(x+b*m*(u-q))/R,r=R+s*(h+b*m*(v-l));
        return [p[0]+r*Math.sin(a),k.y+y+r*Math.cos(a),p[1]+d+(b?-.047:.103)];
      });
    });
    for(let i=1;i<rows.length;i++){
      const l=rows[i-1],q=rows[i];
      for(let j=0;j<2;j++)k.batch.face([l[j],q[j],q[j+1],l[j+1]],j?H.brass:H.bronze,1,'smooth');
    }
  }
}

// A split passes through several plates. The overlaps peel away at
// different distances, leaving sharp glints on the two torn ends.
export function shear(k,p,a,y,r,edge,s){
  const scale=r/31;
  const point=(x,v)=>{
    const h=rad(edge+x*s),R=r-scale*v;
    return [R*Math.sin(h),y+R*Math.cos(h)];
  };
  const strip=(d,w,c,...cuts)=>{
    const pos=at(p,a,0,d*scale);
    for(let j=1;j<cuts.length;j++){
      const [x,l,h]=cuts[j-1],[u,v,q]=cuts[j];
      k.section(pos,a,[point(x,l),point(u,v),point(u,q),point(x,h)],w*scale,c);
    }
  };
  strip(1.617,.217,H.iron,[-1,.43,.98],[1.27,.372,1.132],[3.037,.54,1.03],[4.131,.976,1.06]);
  strip(1.677,.134,H.brass,[-1.9,2.1,2.35],[.62,2.17,2.541],[2.34,2.36,2.61],[3.39,2.29,2.363]);
  strip(1.499,.389,H.bronze,[.73,1.133,1.65],[2.427,1.317,1.774],[3.73,1.527,1.65]);
  strip(.99,.572,H.brass,[-.54,.138,.52],[1.031,.227,.514],[2.57,.68,.767]);
  // The outer cap has peeled away from the iron core. The bright
  // edge of the inner fillet hangs down from its last crimp.
  strip(-.447,1.891,H.bronze,[-1.73,-.132,.128],[1.36,-.306,.124],[3.03,-.038,.331],[4.96,.487,.529]);
  strip(1.178,.842,H.brass,[-.83,-.153,.111],[.992,-.184,.137],[2.576,.121,.266],[3.57,.473,.532]);
  strip(-.573,1.428,H.iron,[1.79,.854,2.211],[3.831,1.161,2.371],[5.141,1.964,2.136],[5.731,2.23,2.264]);
  strip(1.477,.423,H.bronze,[1.367,2.173,2.491],[3.591,2.307,2.604],[4.628,2.981,3.478],[5.083,3.951,4.391]);
  if(s>0){
    strip(1.634,.137,H.gold,[1.123,2.299,2.474],[3.514,2.476,2.588],
      [4.646,3.213,3.423],[5.083,4.211,4.391],[5.743,4.734,4.809]);
    strip(.329,.777,H.brass,[2.481,1.752,2.012],[4.69,1.692,2.151],[6.392,1.857,1.968]);
  } else {
    strip(-1.19,.352,H.brass,[1.78,1.712,2.011],[3.698,1.946,2.176],[5.974,3.298,3.375]);
  }
  // The crack runs obliquely from a torn corner to the strap below.
  const scar=[[2.179,2.21],[1.566,1.778],[.956,1.867],[.489,1.471],[-.234,1.392],[-.712,.762]];
  for(let j=1;j<scar.length;j++){
    const [x,l]=scar[j-1],[u,h]=scar[j];
    k.section(at(p,a,0,1.63*scale),a,[point(x,l-.07),point(u,h-.059),point(u,h+.059),point(x,l+.07)],.107*scale,H.ink);
  }
}

// A spear-shaped bearing plate and a turned cap on the OUTSIDE of the
// wheel. Only its cylindrical axle crosses the plane of the teeth.
export function spindle(k,p,s,y) {
  const a=-s*half,q=at(p,a,0,1.696),out=d=>at(p,a,0,d);
  rod(k,p,out(2.542),y,y,1.23,H.bronze);
  k.record(q,17.692,.826,y-.424,.848,a,H.bronze,'bearing plate');
  for(const side of both){
    const pt=(u,h)=>[u*side,y+h];
    k.section(q,a,[pt(0,-.661),pt(6.93,-.308),pt(8.851,0),pt(6.93,.308),pt(0,.661)],.676,H.bronze);
    k.section(q,a,[pt(0,-.213),pt(8.713,0),pt(0,.213)],.829,H.brass);
    k.section(q,a,[pt(5.34,0),pt(6.831,-.527),pt(8.811,0),pt(6.831,.527)],.756,H.brass);
    hoop(k,at(q,a,side*6.816),y,.296,.274,.887,H.bronze,a,0,360,12);
  }
  for(const [d,r,w,c] of [[1.442,1.428,.534,H.brass],[1.94,1.247,.86,H.iron],
    [2.109,1.221,.167,H.brass],[2.317,.889,.542,H.bronze],[2.61,.737,.301,H.gold]])
    hoop(k,out(d),y,r,r-.13,w,c,a,0,360,24);
  const bolt=Array.from({length:8},(_,i)=>[.446*Math.sin(i*Math.PI/4),y+.446*Math.cos(i*Math.PI/4)]);
  k.section(out(2.713),a,bolt,.632,H.bronze);
}

export function registerWheel(k,p,y,a){
  for(const [r,w,d,c] of [[4.612,.419,.613,H.bronze],[4.362,.123,.715,H.gold],[2.028,.451,.694,H.brass]])
    hoop(k,p,y,r,w,d,c,a,0,360,48);
  for(let j=0;j<48;j++){
    const t=rad(j*7.5),pt=(r,w)=>[r*Math.sin(t)+w*Math.cos(t),y+r*Math.cos(t)-w*Math.sin(t)];
    k.section(p,a,[pt(4.512,-.167),pt(4.837,-.128),pt(4.837,.128),pt(4.512,.167)],.471,H.brass);
  }
}

// The smaller rib over the approach is stamped with the same keyed
// lozenge as the compass on the paving. Both faces can be seen.
export function stamp(k,p,y,a,r,t){
  const scale=r/31,v=(u,w)=>[(r-u*scale)*Math.sin(t)+w*Math.cos(t),
    y+(r-u*scale)*Math.cos(t)-w*Math.sin(t)];
  const outline=(x,h)=>[v(1.25-h,0),v(1.25,x),v(1.25+h,0),v(1.25,-x)];
  k.section(p,a,outline(.81,.854),3.283*scale,H.bronze);
  k.section(p,a,outline(.663,.693),3.354*scale,H.brass);
  const [u,h]=v(1.25,0);
  const pin=Array.from({length:6},(_,j)=>[u+.191*Math.sin(Math.PI*j/3),h+.191*Math.cos(Math.PI*j/3)]);
  k.section(p,a,pin,3.47*scale,H.iron);
}

// An index survives on a length of the broken chain. It points down
// under gravity, in contrast with the fixed needle below.
export function plummet(k,p,y,a) {
  k.record(p,.622,.227,y-1.836,2.922,a,H.brass,'plumb bob');
  hoop(k,p,y,1.113,.058,.204,H.gold,a,0,360,32);
  hoop(k,p,y,.782,.126,.179,H.bronze,a,0,360,24);
  for(const s of both){
    const q=at(p,a,s*.697);
    rod(k,q,at(p,a,s*1.19),y,y,.166,H.brass);
    k.section(p,a,[[0,y+1.086],[.311*s,y+.028],[0,y-1.836]],.227,s>0?H.gold:H.brass);
  }
  k.section(p,a,[[0,y-.34],[.241,y],[0,y+.265],[-.241,y]],.379,H.bronze);
  hoop(k,p,y,.163,.158,.472,H.brass,a,0,360,12);
  for(let j=0;j<12;j++){
    const t=rad(30*j);
    rod(k,at(p,a,.892*Math.sin(t)),at(p,a,1.07*Math.sin(t)),y+.892*Math.cos(t),
      y+1.07*Math.cos(t),.073,H.gold);
  }
}
