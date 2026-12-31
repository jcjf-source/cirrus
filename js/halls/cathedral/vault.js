// Structural masses only. A missing span leaves a stub at each springer.
// Work in plan [east,south] pairs and heights above the local floor.
import { C, rad, at, lerp, angle, len, box2, polar } from './blocks.js';

export function pier(k,p,h,w=2.1,a=0,opts={}) {
  const {y=0,depth=w,solid=true,shade=C.stone}=opts;
  // A finished level (./carver.js) builds its own from here on.
  if(k.carve) {
    if(!y) { k.footing(p,w*1.26,depth*1.26,1.25,a); if(solid && h>.55) k.stop(box2(p,w,depth,a)); }
    return k.pier(p,h,w,a,opts);
  }
  const skirt=Math.min(.54,h*.17), cap=Math.min(.37,h*.14);
  if(!y) {
    k.footing(p,w*1.26,depth*1.26,1.25,a);
    if(solid && h>.55) k.stop(box2(p,w,depth,a));
  }
  k.box(p,w,depth,y,skirt,C.course,a,'pier');
  k.box(p,w*.82,depth*.82,y+skirt,w*.1,C.light,a,'pier');
  k.box(p,w*.68,depth*.71,y+skirt,h-skirt-cap*.76,shade,a,'pier');
  if(h>4) for(const s of [-1,1]) {
    const q=at(p,a,s*w*.28,depth*.28);
    k.drum(q,w*.105,y+skirt,h-skirt-cap*.9,C.light,8,w*.105,a,'pier');
  }
  k.box(p,w*.81,depth*.84,y+h-1.66*cap,.7*cap,C.course,a,'pier');
  k.box(p,w*.97,depth*.98,y+h-cap,cap,C.light,a,'pier');
  k.fit?.stands.push({what:'pier',p:[p[0],k.y+y,p[1]],r:.1});
}

// Two circular arcs meet at a point. Both edges of the section end
// exactly on the middle plane, even for a very narrow lancet.
export function arch(k,p,q,spring,rise,opt={}) {
  if(k.carve) return k.arch(p,q,spring,rise,opt);
  const {band=.78,depth=1.45,cut=[1,1],color=C.stone,trim=false,offset=0}=opt;
  const a=angle(p,q), mid=at(lerp(p,q,.5),a,0,offset), half=len(p,q)/2;
  // A shallow crossing is a compressed pointed arch. A plain circular
  // segment would turn downward and make a dip at the keystone.
  const vault=Math.max(rise,half*1.3), lift=rise/vault;
  const R=(vault*vault+half*half)/(2*half), cx=R-half;
  const layer=k.layer;
  if(spring>=4 && layer==='structure') k.layer='vaults';
  const ray=(s,t,w)=>{
    const r=R+w, alpha=Math.acos(cx/r)*t;
    return [s*(r*Math.cos(alpha)-cx),spring+lift*r*Math.sin(alpha)];
  };
  for(let j=0;j<2;j++) {
    const s=j?1:-1, f=cut[j];
    if(f<=0) continue;
    const n=Math.max(2,Math.ceil(f*(half>6?10:half>3?7:5)));
    const xz=at(mid,a,s*(half+band/2));
    k.fit?.feet.push({what:'rib',p:[xz[0],k.y+spring,xz[1]],reach:band*.5+.12});
    for(let i=0;i<n;i++){
      const t=i/n*f, u=(i+1)/n*f;
      const section=(lo,hi,d,tone)=>k.section(mid,a,[ray(s,t,lo),ray(s,u,lo),ray(s,u,hi),ray(s,t,hi)],d,tone);
      section(0,band,depth,color);
      if(opt.spandrel && f===1) {
        const va=ray(s,t,band*.84), vb=ray(s,u,band*.84);
        const top=opt.spandrel;
        k.section(mid,a,[va,vb,[vb[0],top],[va[0],top]],depth*.77,opt.back??C.ash);
      }
      if(trim) section(.06*band,.28*band,depth+Math.min(.26,.36*band),C.light);
      const v=ray(s,t,band/2), w=ray(s,u,band/2);
      k.record(at(mid,a,(v[0]+w[0])/2),len(v,w)+.06,depth,(v[1]+w[1]-band)/2,band,a,color,'rib',angle(v,w));
    }
  }
  k.layer=layer;
}

// Piers sit on bay lines. A broken pier only receives a truncated spring.
export function arcade(k,p,q,count,{width=2,depth=width,y=0,spring=8,rise,breaks={},heights=[],
  caps=false,spandrel=0,trim=false,solid=true,band=width*.36,skip=[],shade=C.stone}={}) {
  const a=angle(p,q), points=Array.from({length:count+1},(_,i)=>lerp(p,q,i/count));
  const h=i=>heights[i]??spring;
  points.forEach((x,i)=>{
    if(!skip.includes(i) && h(i)>0) pier(k,x,h(i),width,a,{depth,y,solid,shade,snapped:h(i)<spring});
  });
  for(let i=0;i<count;i++) {
    const left=points[i],right=points[i+1], cut=breaks[i]??[1,1];
    const intact=h(i)>=spring && h(i+1)>=spring;
    const ends=intact?cut:[h(i)<spring?0:Math.min(.43,cut[0]),h(i+1)<spring?0:Math.min(.32,cut[1])];
    const top=rise??(len(left,right)*.66);
    arch(k,at(left,a,band*.52),at(right,a,-band*.52),spring+y,top,
      {band,depth:depth*.7,trim,cut:ends,spandrel:Math.min(...ends)===1?spandrel:0,color:shade});
    if(caps && Math.min(...ends)===1) k.bar(left,right,depth*.86,spring+y+top+band*.99,.5,C.course,'coping');
  }
  return points;
}

export function portal(k,p,a,span,spring,{rise=span*.66,width=2.4,depth=width,top=false,cut,solid=true}={}) {
  const [left,right]=[-1,1].map(s=>at(p,a,s*(span+width)/2));
  const piers=arcade(k,left,right,1,{width,depth,spring,rise,trim:true,solid,breaks:{0:cut}});
  if(top) for(const end of piers){
    k.box(end,width*.71,depth*.73,spring,5.4,C.course,a,'pier');
    k.drum(end,width*.51,spring+5.4,5.1,C.light,4,.09,a+Math.PI/4);
  }
  return piers;
}

// Square-ended ribs in two directions give the surviving bays real depth.
export function crossing(k,ps,qs,spring,which,opts={}) {
  for(const [i,cut] of which) {
    const p=ps[i],q=qs[i];
    arch(k,p,q,spring,opts.rise??len(p,q)*.58,{depth:opts.depth??1.12,
      band:opts.band??.98,cut,trim:opts.trim??true});
  }
}

export function rubble(k,p,a,size=1) {
  if(k.carve) return k.rubble(p,a,size);
  // One fallen section, with its capital still on the end. The base
  // footprint is solid. Only low fragments spill outside it.
  const w=3.6*size,d=1.64*size;
  k.box(p,w,d,0,.79*size,C.base,a,'fallen');
  k.box(at(p,a,-.38*size),w*.68,d*.8,.65*size,.51*size,C.stone,a+.08,'fallen');
  k.box(at(p,a,1.24*size),w*.25,d*1.03,.62*size,.96*size,C.light,a-.1,'fallen');
  k.stop(box2(p,w,d*1.07,a));
  for(const [u,v,s] of [[1,-1.13,.78],[-1.8,1.42,.6],[-1.35,-1.02,.86],[.1,1.2,.45]]){
    const point=at(p,a,u*size,v*size);
    if(k.c.lay.shapeOf(...point)) k.box(point,s*size,.64*size,0,.36*s,C.course,a+v);
  }
}

export function lowWall(k,p,q,h=1.03,d=.62) {
  if(k.carve) { k.stop(box2(lerp(p,q,.5),len(p,q),d,angle(p,q))); return k.lowWall(p,q); }
  k.bar(p,q,d,0,h*.8,C.course,'wall');
  k.bar(p,q,d+.08,h*.8,h*.2,C.light,'coping');
  if(h>.52) k.stop(box2(lerp(p,q,.5),len(p,q),d,angle(p,q)));
}

// A ruin is built up from a continuous footing. Stepped losses run
// towards a single breach, instead of holes cut in arbitrary courses.
export function ruin(k,p,q,heights,depth=2.2) {
  const a=angle(p,q), L=len(p,q)/heights.length;
  if(k.carve) {
    heights.forEach((h,i)=>{ if(h>.5) k.stop(box2(at(p,a,(i+.5)*L),L,depth,a)); });
    return k.ruin(p,q,heights,depth);
  }
  k.footing(lerp(p,q,.5),len(p,q)+.25,depth+.42,1.65,a);
  for(let i=0;i<heights.length;i++) {
    const h=heights[i], mid=at(p,a,(i+.5)*L);
    k.box(mid,L+.002,depth,0,h,C.ash,a,'wall');
    if(h>.5) k.stop(box2(mid,L,depth,a));
    if(h>=3.4) k.box(mid,L,depth+.18,h,.24,C.stone,a,'coping');
  }
}

export function radialBays(k,p,r,n,spring,rise,{phase=0,width=1.55,y=0,breaks={},skip=[],shade,trim=true,spandrel=0}={}) {
  const points=Array.from({length:n},(_,i)=>polar(p,r,phase+i*360/n));
  points.forEach((q,i)=>{
    pier(k,q,spring,width,rad(phase+i*360/n),{y,shade});
    if(!skip.includes(i)) arch(k,q,points[(i+1)%n],spring+y,rise,{depth:width*.75,band:width*.39,cut:breaks[i],trim,color:shade,spandrel});
  });
  return points;
}

// A surviving groin vault. The higher of two perpendicular pointed
// sections forms the soffit, so all four corners spring from the capitals.
// The web has a closed upper face and exposed edges at a broken bay.
export function web(k,l,r,i,spring,rise,side,breach=false) {
  if(k.carve) return k.web(l,r,i,spring,rise,side,breach);
  const [a,b,c,d]=[l[i],l[i+1],r[i+1],r[i]];
  const pos=(u,v)=>lerp(lerp(a,b,u),lerp(d,c,u),v);
  const profile=(t,w,h)=>{
    const R=(h*h+w*w)/(2*w), dx=R-w+Math.abs(2*t-1)*w;
    return Math.sqrt(Math.max(0,R*R-dx*dx));
  };
  const h=(u,v)=>spring+k.y+.29+Math.max(profile(u,len(a,b)/2,side),profile(v,len(a,d)/2,rise));
  const N=10, layer=k.layer;
  k.layer='vaults';
  const pt=(i,j)=>{
    const u=(1-Math.cos(i*Math.PI/N))/2, v=(1-Math.cos(j*Math.PI/N))/2;
    const [x,z]=pos(u,v);
    return [x,h(u,v),z];
  };
  for(let m=0;m<N;m++) for(let n=0;n<N;n++) {
    if(breach && m>=Math.abs(n-5)+2+(n%3)) continue;
    const points=[pt(m,n),pt(m+1,n),pt(m+1,n+1),pt(m,n+1)];
    if((b[0]-a[0])*(d[1]-a[1])<(b[1]-a[1])*(d[0]-a[0])) points.reverse();
    k.shell(points,points.map(([x,y,z])=>[x,y+.73,z]),C.ash);
  }
  k.layer=layer;
}

// Two protected chambers survive under the ruins. Alternate blind and
// open bays below a faceted stone roof, with an oculus at its crown.
export function chapel(k,o,ring,entrance,sill,peak) {
  const layer=k.layer, vent=entrance===7?1.9:2.83;
  for(const [i,p] of ring.entries()) {
    const q=ring[(i+1)%ring.length],mid=lerp(p,q,.5),a=angle(p,q),L=len(p,q);
    // Recess the wall behind the shafts so the full bearing can be
    // read from inside. Carry its outside corners down to the rock.
    const x=at(mid,a,0,-1.04);
    if(i!==entrance) {
      const h=i%2===1?sill:entrance===7?2.7:3.6;
      k.box(x,L+.58,2.41,-2.38,2.12,C.bed,a,'footing');
      k.box(x,L+.25,2.05,-.35,h+.35,C.base,a,'wall');
      k.box(x,L+.31,2.21,h-.24,.27,C.course,a,'coping');
      k.stop(box2(x,L+.25,2.05,a));
    }
    k.layer='vaults';
    // Caps wrap the outer corners and trap the lower edge of the roof.
    k.box(p,1.52,1.78,sill-5.8,6.12,C.stone,rad(i*45+22.5),'pier');
    k.bar(p,q,2.58,sill-.08,.58,C.light,'coping');
    const pt=(v,r,h)=>{
      const [x,z]=lerp(o,v,r/len(o,v));return [x,k.y+h,z];
    };
    const foot=len(o,p)+.68;
    const bottom=[pt(p,foot,sill+.13),pt(q,foot,sill+.13),pt(q,vent,peak),pt(p,vent,peak)];
    k.shell(bottom,bottom.map(([x,y,z])=>[x,y+.72,z]),C.ash);
    const u=pt(p,vent+.2,peak),v=pt(q,vent+.2,peak);
    k.bar([u[0],u[2]],[v[0],v[2]],.6,peak-.13,1.1,C.light,'coping');
    // Register a strip down the centre of this roof facet for the
    // support test. The actual stone is a tapered closed prism.
    const [x0,,z0]=lerp(bottom[0],bottom[1],.5),[x1,,z1]=lerp(bottom[2],bottom[3],.5);
    const from=[x0,z0],to=[x1,z1],span=len(from,to),rise=peak-sill-.13;
    k.record(lerp(from,to,.5),Math.hypot(span,rise),1.1,sill+.13+rise/2,.72,angle(from,to),C.ash,'web',Math.atan2(rise,span));
    k.layer=layer;
  }
}
